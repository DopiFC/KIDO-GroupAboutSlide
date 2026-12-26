import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { ImageAssetKey, SlideData } from '../types/presentation';
import {
  ADMIN_EMAIL,
  auth,
  db,
  DECK_ID,
  DEFAULT_DECK_TITLE,
  getProvisionerAuth,
  isFirebaseConfigured,
  LEGACY_DECK_IDS,
  testFirestoreConnection,
} from './config';
import { logFirestoreError, OperationType } from './errorHandler';
import {
  canManageEditors,
  canUserEdit,
  decodeSlideFromFirestore,
  describeEditingField,
  encodeSlideForFirestore,
  estimateFirestoreDocBytes,
  isPasswordAuthProvider,
  isPresenceFresh,
  isValidEmailAddress,
  mergeCloudSlidesWithOrder,
  normalizeEmail,
  pickCollaboratorColor,
  resolveLoginIdentifierToEmail,
  resolveUserRole,
  shouldAcceptRemoteSlideUpdate,
  stripUndefinedDeep,
  validateProvisionedPassword,
  type AllowedEditorRecord,
  type CollaboratorPresenceRecord,
  type UserRole,
} from './rbac';

export type CloudSyncState = 'idle' | 'syncing' | 'saved' | 'offline' | 'error';

export interface AuthUserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
}

export interface ProvisionedCredentialsSummary {
  username: string;
  email: string;
  password: string;
  displayName: string;
}

interface UseCollaborativeDeckOptions {
  defaultSlides: SlideData[];
  currentSlideId: number;
  isEditMode: boolean;
  onCloudStateApplied: (payload: {
    slides: SlideData[];
    customLogoUrl: string | null;
    customImages: Partial<Record<ImageAssetKey, string>>;
  }) => void;
  onStatusFlash: (msg: string) => void;
}

const SLIDE_DEBOUNCE_MS = 350;
const PRESENCE_HEARTBEAT_MS = 25_000;
const PRESENCE_TTL_MS = 75_000;
const CURSOR_THROTTLE_MS = 240;
const MAX_FIRESTORE_SLIDE_BYTES = 950_000;
const SEED_BATCH_CHUNK_SIZE = 15;

interface PendingSlideWrite {
  slide: SlideData;
  allSlides: SlideData[];
  logoUrl: string | null;
  customImages: Partial<Record<ImageAssetKey, string>>;
}

function formatSyncErrorMessage(err: unknown): string {
  const code = String((err as { code?: string })?.code ?? '').toLowerCase();
  const msg = String((err as { message?: string })?.message ?? err ?? '');
  const lowerMsg = msg.toLowerCase();

  if (code.includes('permission-denied') || lowerMsg.includes('missing or insufficient permissions')) {
    return 'Tài khoản chưa được cấp quyền ghi hoặc phiên đăng nhập đã hết hạn. Hãy đăng xuất và đăng nhập lại bằng Email & Mật khẩu.';
  }
  if (code.includes('resource-exhausted') || lowerMsg.includes('quota')) {
    return 'Hạn mức đồng bộ Cloud trong ngày đã chạm ngưỡng. Dữ liệu vẫn được giữ trên máy, hãy thử lại sau.';
  }
  if (code.includes('unavailable') || lowerMsg.includes('offline') || lowerMsg.includes('network')) {
    return 'Mất kết nối mạng tới máy chủ Cloud. Kiểm tra Internet rồi bấm Thử lại.';
  }
  if (lowerMsg.includes('exceeds the maximum allowed size') || lowerMsg.includes('1048576') || lowerMsg.includes('quá 1mb')) {
    return 'Slide vượt quá dung lượng tối đa 1 MB của Cloud (thường do quá nhiều ảnh/GIF lớn). Hãy giảm bớt ảnh tải lên.';
  }
  if (lowerMsg.includes('nested arrays')) {
    return 'Định dạng bảng dữ liệu chưa hợp lệ khi lưu Cloud. Vui lòng thử lại.';
  }
  return 'Không thể đồng bộ dữ liệu lên Cloud. Vui lòng bấm Thử lại.';
}

export function useCollaborativeDeck({
  defaultSlides,
  currentSlideId,
  isEditMode,
  onCloudStateApplied,
  onStatusFlash,
}: UseCollaborativeDeckOptions) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);

  // Chế độ Demo Nội bộ chỉ kích hoạt khi chưa cấu hình Firebase
  const [isLocalDemoMode, setIsLocalDemoMode] = useState<boolean>(!isFirebaseConfigured);
  const [demoRole, setDemoRole] = useState<UserRole>('viewer');
  const [demoEditors, setDemoEditors] = useState<AllowedEditorRecord[]>([
    {
      email: 'kido_editor@fpt-deck.app',
      username: 'kido_editor',
      displayName: 'Cộng tác viên KIDO',
      authMethod: 'password',
      provisionedUid: 'demo-uid-1',
      addedBy: ADMIN_EMAIL,
      addedAtMs: Date.now(),
    },
  ]);

  // Trạng thái quyền từ Firestore allowed_editors/{email}
  const [isEmailAllowed, setIsEmailAllowed] = useState<boolean>(false);
  const [allowedEditors, setAllowedEditors] = useState<AllowedEditorRecord[]>([]);

  // Trạng thái đồng bộ Cloud
  const [deckDocChecked, setDeckDocChecked] = useState<boolean>(!isFirebaseConfigured);
  const [isCloudSeeded, setIsCloudSeeded] = useState<boolean>(false);
  const [syncState, setSyncState] = useState<CloudSyncState>(
    isFirebaseConfigured ? 'idle' : 'offline'
  );
  const [syncErrorDetail, setSyncErrorDetail] = useState<string | null>(null);
  const [isSeedingCloud, setIsSeedingCloud] = useState<boolean>(false);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState<boolean>(false);
  const [presenceList, setPresenceList] = useState<CollaboratorPresenceRecord[]>([]);

  // Bộ đệm snapshot từ Firestore để hợp nhất slides + slideOrder mà không tạo vòng lặp ghi
  const cloudMetaRef = useRef<{
    slideOrder: string[] | null;
    logoUrl: string | null;
    customImages: Partial<Record<ImageAssetKey, string>>;
    exists: boolean;
  }>({
    slideOrder: null,
    logoUrl: null,
    customImages: {},
    exists: false,
  });
  const cloudSlidesMapRef = useRef<Record<string, SlideData>>({});
  const slidesInitialLoadedRef = useRef<boolean>(false);
  const autoBootstrapInFlightRef = useRef<boolean>(false);
  const pendingSlideTimersRef = useRef<Map<string, number>>(new Map());
  const pendingSlidePayloadsRef = useRef<Map<string, PendingSlideWrite>>(new Map());
  const inFlightSlideWritesRef = useRef<Set<string>>(new Set());
  const activeSlideDirtyUntilRef = useRef<Map<string, number>>(new Map());
  const inFlightDeckWriteRef = useRef<boolean>(false);
  const deckDirtyUntilRef = useRef<number>(0);
  const lastFailedActionRef = useRef<(() => Promise<void>) | null>(null);
  const normalizedUserEmailRef = useRef<string | null>(null);
  const canEditRef = useRef<boolean>(false);
  const currentSlideIdRef = useRef<number>(currentSlideId);
  currentSlideIdRef.current = currentSlideId;
  const presenceListRef = useRef<CollaboratorPresenceRecord[]>([]);
  const activeFieldRef = useRef<string>('');
  const activeLabelRef = useRef<string>('');
  const cursorPosRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });
  const activityTimerRef = useRef<number | null>(null);
  const lastCursorPushMsRef = useRef<number>(0);
  const cursorTrailingTimerRef = useRef<number | null>(null);
  const pushPresenceNowRef = useRef<() => void>(() => {});
  const onCloudStateAppliedRef = useRef(onCloudStateApplied);
  onCloudStateAppliedRef.current = onCloudStateApplied;

  const onStatusFlashRef = useRef(onStatusFlash);
  onStatusFlashRef.current = onStatusFlash;

  // 1. Kiểm tra kết nối Firestore 1 lần duy nhất khi khởi động
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    testFirestoreConnection().then((ok) => {
      if (!ok) {
        setSyncState('offline');
      }
    });
  }, []);

  // 2. Lắng nghe trạng thái đăng nhập (Firebase Auth — Email & Mật khẩu)
  useEffect(() => {
    if (!auth || isLocalDemoMode) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setIsEmailAllowed(false);
        setAllowedEditors([]);
        setPresenceList([]);
      }
    });
    return () => unsub();
  }, [isLocalDemoMode]);

  const normalizedUserEmail = useMemo(() => {
    if (isLocalDemoMode) {
      if (demoRole === 'admin') return ADMIN_EMAIL;
      if (demoRole === 'editor') return 'kido_editor@fpt-deck.app';
      return null;
    }
    return firebaseUser?.email ? normalizeEmail(firebaseUser.email) : null;
  }, [firebaseUser, isLocalDemoMode, demoRole]);
  normalizedUserEmailRef.current = normalizedUserEmail;

  // 3. Kiểm tra realtime tài liệu allowed_editors/{email} của chính người dùng đang đăng nhập
  useEffect(() => {
    if (isLocalDemoMode || !db || !firebaseUser?.email) {
      setIsEmailAllowed(false);
      return;
    }
    const email = normalizeEmail(firebaseUser.email);
    const isPasswordUser = isPasswordAuthProvider(firebaseUser);

    if (email === ADMIN_EMAIL && (isPasswordUser || firebaseUser.emailVerified)) {
      setIsEmailAllowed(true);
      return;
    }
    if (!isPasswordUser && !firebaseUser.emailVerified) {
      setIsEmailAllowed(false);
      return;
    }

    const editorRef = doc(db, 'allowed_editors', email);
    const unsub = onSnapshot(
      editorRef,
      (snap) => {
        if (!snap.exists()) {
          setIsEmailAllowed(false);
          return;
        }
        const data = snap.data();
        const provisionedUid =
          typeof data?.provisionedUid === 'string' ? data.provisionedUid.trim() : '';
        // Nếu bản ghi có provisionedUid thì kiểm tra khớp UID; nếu Admin thêm theo email có sẵn thì chỉ cần tồn tại bản ghi
        const valid = !provisionedUid || provisionedUid === firebaseUser.uid;
        setIsEmailAllowed(valid);
      },
      (err) => {
        logFirestoreError(err, OperationType.GET, `allowed_editors/${email}`);
        setIsEmailAllowed(false);
      }
    );
    return () => unsub();
  }, [firebaseUser, isLocalDemoMode]);

  // Vai trò hiệu lực 3 cấp
  const role: UserRole = useMemo(() => {
    if (isLocalDemoMode) return demoRole;
    return resolveUserRole(firebaseUser, isEmailAllowed);
  }, [isLocalDemoMode, demoRole, firebaseUser, isEmailAllowed]);

  const canEdit = canUserEdit(role);
  canEditRef.current = canEdit;
  const isAdmin = canManageEditors(role);

  const userProfile: AuthUserProfile | null = useMemo(() => {
    if (isLocalDemoMode) {
      if (demoRole === 'viewer') return null;
      return {
        uid: demoRole === 'admin' ? 'demo-admin' : 'demo-editor',
        email: demoRole === 'admin' ? ADMIN_EMAIL : 'kido_editor@fpt-deck.app',
        displayName: demoRole === 'admin' ? 'Admin KIDO (Demo)' : 'Cộng tác viên KIDO (Demo)',
        photoURL: '',
      };
    }
    if (!firebaseUser || !firebaseUser.email) return null;
    return {
      uid: firebaseUser.uid,
      email: normalizeEmail(firebaseUser.email),
      displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0] || 'Thành viên',
      photoURL: firebaseUser.photoURL || '',
    };
  }, [isLocalDemoMode, demoRole, firebaseUser]);

  // Helper áp dụng trạng thái từ Cloud ra UI
  const applyMergedCloudState = useCallback(() => {
    if (!cloudMetaRef.current.exists && Object.keys(cloudSlidesMapRef.current).length === 0) {
      return;
    }
    const merged = mergeCloudSlidesWithOrder(
      cloudSlidesMapRef.current,
      cloudMetaRef.current.slideOrder,
      defaultSlides
    );
    onCloudStateAppliedRef.current({
      slides: merged,
      customLogoUrl: cloudMetaRef.current.logoUrl,
      customImages: cloudMetaRef.current.customImages,
    });
  }, [defaultSlides]);

  // 4. Lắng nghe realtime metadata `presentations/${DECK_ID}`
  useEffect(() => {
    if (isLocalDemoMode || !db) return;
    const deckRef = doc(db, 'presentations', DECK_ID);
    const unsub = onSnapshot(
      deckRef,
      (snap) => {
        setDeckDocChecked(true);
        setIsRealtimeConnected(true);
        if (!snap.exists()) {
          cloudMetaRef.current.exists = false;
          setIsCloudSeeded(false);
          return;
        }
        const raw = snap.data();
        const myEmail = normalizedUserEmailRef.current;
        const remoteBy = typeof raw.updatedBy === 'string' ? normalizeEmail(raw.updatedBy) : '';
        const isFromOtherUser = Boolean(remoteBy && myEmail && remoteBy !== myEmail);
        const isLocalDeckWriteActive =
          inFlightDeckWriteRef.current || Date.now() < deckDirtyUntilRef.current;

        // Tránh tự ghi đè lại thứ tự slide cũ khi chính client này đang gửi batch thêm/xóa/sắp xếp slide
        if (isLocalDeckWriteActive && !isFromOtherUser) {
          cloudMetaRef.current.exists = true;
          setIsCloudSeeded(true);
          return;
        }

        const prevMeta = cloudMetaRef.current;
        const nextSlideOrder = Array.isArray(raw.slideOrder) ? raw.slideOrder.map(String) : null;
        const nextLogoUrl =
          typeof raw.logoUrl === 'string' && raw.logoUrl.length > 0 ? raw.logoUrl : null;
        const nextCustomImages =
          raw.customImages && typeof raw.customImages === 'object'
            ? (raw.customImages as Partial<Record<ImageAssetKey, string>>)
            : {};

        const metaChanged =
          prevMeta.exists &&
          (JSON.stringify(prevMeta.slideOrder) !== JSON.stringify(nextSlideOrder) ||
            prevMeta.logoUrl !== nextLogoUrl ||
            JSON.stringify(prevMeta.customImages) !== JSON.stringify(nextCustomImages));

        cloudMetaRef.current = {
          exists: true,
          slideOrder: nextSlideOrder,
          logoUrl: nextLogoUrl,
          customImages: nextCustomImages,
        };
        setIsCloudSeeded(true);
        // Chỉ áp dụng ra UI sau khi snapshot subcollection slides đã tải lần đầu (tránh nhấp nháy mất slide tùy chỉnh)
        if (slidesInitialLoadedRef.current) {
          applyMergedCloudState();
          if (metaChanged && !canEditRef.current && !snap.metadata.fromCache) {
            onStatusFlashRef.current('Bài trình chiếu vừa được cập nhật trực tiếp');
          }
        }
      },
      (err) => {
        setDeckDocChecked(true);
        setIsRealtimeConnected(false);
        logFirestoreError(err, OperationType.GET, `presentations/${DECK_ID}`);
      }
    );
    return () => unsub();
  }, [isLocalDemoMode, applyMergedCloudState]);

  // 4B. Tự động khởi tạo tài liệu gốc `presentations/${DECK_ID}` ngay khi Admin hoặc Cộng tác viên kết nối.
  // Riêng Admin sẽ nạp đồng thời toàn bộ 18 slide chuẩn lên Firestore để khách xem và cộng tác viên đồng bộ sạch ngay lập tức.
  useEffect(() => {
    if (
      isLocalDemoMode ||
      !db ||
      !canEdit ||
      !normalizedUserEmail ||
      !deckDocChecked ||
      isCloudSeeded ||
      autoBootstrapInFlightRef.current
    ) {
      return;
    }
    autoBootstrapInFlightRef.current = true;
    const firestore = db;
    const slideOrder = defaultSlides.map((s) => String(s.id));
    const deckRef = doc(firestore, 'presentations', DECK_ID);

    const runBootstrap = async () => {
      await setDoc(deckRef, {
        title: DEFAULT_DECK_TITLE,
        logoUrl: cloudMetaRef.current.logoUrl ?? '',
        customImages: stripUndefinedDeep(cloudMetaRef.current.customImages ?? {}),
        slideOrder,
        isPublic: true,
        updatedAt: serverTimestamp(),
        updatedBy: normalizedUserEmail,
      });

      if (isAdmin) {
        const encodedPairs = defaultSlides.map((slide) => ({
          sid: String(slide.id),
          slide,
          encoded: encodeSlideForFirestore(slide),
        }));
        for (let i = 0; i < encodedPairs.length; i += SEED_BATCH_CHUNK_SIZE) {
          const chunk = encodedPairs.slice(i, i + SEED_BATCH_CHUNK_SIZE);
          const batch = writeBatch(firestore);
          for (const { sid, slide, encoded } of chunk) {
            cloudSlidesMapRef.current[sid] = slide;
            activeSlideDirtyUntilRef.current.set(sid, Date.now() + 2000);
            batch.set(doc(firestore, 'presentations', DECK_ID, 'slides', sid), {
              slideId: sid,
              deckId: DECK_ID,
              data: encoded,
              isPublic: true,
              updatedAt: serverTimestamp(),
              updatedBy: normalizedUserEmail,
            });
          }
          await batch.commit();
        }
      }

      cloudMetaRef.current.exists = true;
      cloudMetaRef.current.slideOrder = slideOrder;
      setIsCloudSeeded(true);
      setSyncErrorDetail(null);
      setSyncState('saved');
      if (isAdmin) {
        onStatusFlashRef.current(`Đã tự động nạp ${defaultSlides.length} slide chuẩn lên Firebase`);
      }
    };

    void runBootstrap()
      .catch((err) => {
        logFirestoreError(err, OperationType.CREATE, `presentations/${DECK_ID}`);
      })
      .finally(() => {
        autoBootstrapInFlightRef.current = false;
      });
  }, [
    isLocalDemoMode,
    canEdit,
    isAdmin,
    normalizedUserEmail,
    deckDocChecked,
    isCloudSeeded,
    defaultSlides,
  ]);

  // 5. Lắng nghe realtime từng document slide `presentations/${DECK_ID}/slides`
  useEffect(() => {
    if (isLocalDemoMode || !db) return;
    slidesInitialLoadedRef.current = false;
    const slidesQuery = query(
      collection(db, 'presentations', DECK_ID, 'slides'),
      where('isPublic', '==', true),
      limit(150)
    );
    const unsub = onSnapshot(
      slidesQuery,
      (snap) => {
        const now = Date.now();
        const myEmail = normalizedUserEmailRef.current;
        const nextMap: Record<string, SlideData> = {};

        snap.forEach((docSnap) => {
          const payload = docSnap.data();
          if (payload && payload.data && typeof payload.data === 'object') {
            const sid = String(payload.slideId ?? docSnap.id);
            const dirtyUntil = activeSlideDirtyUntilRef.current.get(sid) ?? 0;
            const remoteBy = typeof payload.updatedBy === 'string' ? payload.updatedBy : undefined;
            const remoteEmail = remoteBy ? normalizeEmail(remoteBy) : '';
            const isFromOtherUser = Boolean(remoteEmail && myEmail && remoteEmail !== myEmail);
            const hasLocalPendingOrInFlight =
              pendingSlideTimersRef.current.has(sid) || inFlightSlideWritesRef.current.has(sid);

            // Chỉnh sửa từ cộng tác viên khác luôn được áp dụng ngay lập tức;
            // Chỉnh sửa đang chờ debounce/đang gửi lên Cloud của chính mình không bị snapshot cũ ghi đè.
            const acceptRemote =
              isFromOtherUser ||
              (!hasLocalPendingOrInFlight &&
                shouldAcceptRemoteSlideUpdate(remoteBy, myEmail, dirtyUntil, now));

            if (!acceptRemote && cloudSlidesMapRef.current[sid]) {
              nextMap[sid] = cloudSlidesMapRef.current[sid];
            } else {
              nextMap[sid] = decodeSlideFromFirestore(payload.data);
            }
          }
        });

        // Giữ nguyên các slide mới tạo cục bộ đang chờ hoặc đang ghi lên Cloud chưa kịp xuất hiện trong snapshot
        for (const pendingSid of [
          ...pendingSlideTimersRef.current.keys(),
          ...inFlightSlideWritesRef.current.values(),
        ]) {
          if (!nextMap[pendingSid] && cloudSlidesMapRef.current[pendingSid]) {
            nextMap[pendingSid] = cloudSlidesMapRef.current[pendingSid];
          }
        }

        setIsRealtimeConnected(true);

        // Thông báo trực tiếp khi slide thay đổi trên Cloud (tách riêng hiển thị cho Cộng tác viên vs Khách xem không lộ PII)
        if (slidesInitialLoadedRef.current && !snap.metadata.fromCache) {
          const docChanges = snap.docChanges();
          if (canEditRef.current) {
            for (const change of docChanges) {
              if (change.type === 'added' || change.type === 'modified') {
                const payload = change.doc.data();
                const remoteBy =
                  typeof payload?.updatedBy === 'string' ? normalizeEmail(payload.updatedBy) : '';
                if (remoteBy && myEmail && remoteBy !== myEmail) {
                  const sid = String(payload.slideId ?? change.doc.id);
                  const peer = presenceListRef.current.find(
                    (p) => normalizeEmail(p.email) === remoteBy
                  );
                  const actorName = peer?.displayName || remoteBy.split('@')[0];
                  onStatusFlashRef.current(`${actorName} vừa đồng bộ Slide ${sid}`);
                  break;
                }
              }
            }
          } else if (docChanges.length > 0) {
            const activeSid = String(currentSlideIdRef.current);
            const activeSlideUpdated = docChanges.some((change) => {
              if (change.type !== 'added' && change.type !== 'modified') return false;
              const payload = change.doc.data();
              return String(payload?.slideId ?? change.doc.id) === activeSid;
            });
            const hasAddOrMod = docChanges.some(
              (c) => c.type === 'added' || c.type === 'modified'
            );
            const hasRemoval = docChanges.some((c) => c.type === 'removed');

            if (activeSlideUpdated) {
              onStatusFlashRef.current('Slide đang xem vừa được cập nhật trực tiếp');
            } else if (hasAddOrMod) {
              onStatusFlashRef.current('Slide vừa được cập nhật trực tiếp');
            } else if (hasRemoval) {
              onStatusFlashRef.current('Danh sách slide vừa được cập nhật trực tiếp');
            }
          }
        }
        slidesInitialLoadedRef.current = true;

        cloudSlidesMapRef.current = nextMap;
        if (Object.keys(nextMap).length > 0 || cloudMetaRef.current.exists) {
          applyMergedCloudState();
        }
      },
      (err) => {
        setIsRealtimeConnected(false);
        logFirestoreError(err, OperationType.LIST, `presentations/${DECK_ID}/slides`);
      }
    );
    return () => unsub();
  }, [isLocalDemoMode, applyMergedCloudState]);

  // 6. Chỉ Admin mới subscribe danh sách `allowed_editors`
  useEffect(() => {
    if (isLocalDemoMode) {
      setAllowedEditors(demoEditors);
      return;
    }
    if (!db || !isAdmin) {
      setAllowedEditors([]);
      return;
    }
    const editorsQuery = query(
      collection(db, 'allowed_editors'),
      where('addedBy', '==', ADMIN_EMAIL),
      limit(100)
    );
    const unsub = onSnapshot(
      editorsQuery,
      (snap) => {
        const list: AllowedEditorRecord[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          const ts = data.addedAt instanceof Timestamp ? data.addedAt.toMillis() : null;
          list.push({
            email: String(data.email ?? docSnap.id),
            username: String(data.username ?? ''),
            displayName: String(data.displayName ?? ''),
            authMethod: 'password',
            provisionedUid: String(data.provisionedUid ?? ''),
            addedBy: String(data.addedBy ?? ADMIN_EMAIL),
            addedAtMs: ts,
          });
        });
        list.sort((a, b) => a.email.localeCompare(b.email));
        setAllowedEditors(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, 'allowed_editors');
      }
    );
    return () => unsub();
  }, [isLocalDemoMode, demoEditors, isAdmin]);

  // 7. Lắng nghe Presence UI kiểu Canva (chỉ kích hoạt cho Admin & Editor để bảo vệ PII)
  useEffect(() => {
    if (isLocalDemoMode || !db || !canEdit || !isCloudSeeded) {
      presenceListRef.current = [];
      setPresenceList([]);
      return;
    }
    const presenceQuery = query(
      collection(db, 'presentations', DECK_ID, 'presence'),
      where('deckId', '==', DECK_ID),
      limit(50)
    );
    const unsub = onSnapshot(
      presenceQuery,
      (snap) => {
        const now = Date.now();
        const active: CollaboratorPresenceRecord[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          const lastActiveMs =
            data.lastActive instanceof Timestamp ? data.lastActive.toMillis() : now;
          if (isPresenceFresh(lastActiveMs, now, PRESENCE_TTL_MS)) {
            const peerRole: 'admin' | 'editor' = data.role === 'admin' ? 'admin' : 'editor';
            const peerEmail = String(data.email ?? '');
            const peerUid = String(data.uid ?? docSnap.id);
            active.push({
              uid: peerUid,
              deckId: DECK_ID,
              email: peerEmail,
              displayName: String(data.displayName ?? 'Cộng tác viên'),
              photoURL: String(data.photoURL ?? ''),
              role: peerRole,
              currentSlideId: Number(data.currentSlideId ?? 1),
              isEditing: Boolean(data.isEditing),
              activeField: typeof data.activeField === 'string' ? data.activeField : '',
              activeLabel: typeof data.activeLabel === 'string' ? data.activeLabel : '',
              cursorX: typeof data.cursorX === 'number' ? data.cursorX : -1,
              cursorY: typeof data.cursorY === 'number' ? data.cursorY : -1,
              accentColor:
                typeof data.accentColor === 'string' && data.accentColor.length >= 4
                  ? data.accentColor
                  : pickCollaboratorColor(peerEmail || peerUid, peerRole),
              lastActiveMs,
            });
          }
        });
        presenceListRef.current = active;
        setPresenceList(active);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, `presentations/${DECK_ID}/presence`);
      }
    );

    // Tự động lọc các phiên đã đóng tab quá thời gian TTL
    const pruneTimer = window.setInterval(() => {
      const now = Date.now();
      const filtered = presenceListRef.current.filter((p) =>
        isPresenceFresh(p.lastActiveMs, now, PRESENCE_TTL_MS)
      );
      if (filtered.length !== presenceListRef.current.length) {
        presenceListRef.current = filtered;
        setPresenceList(filtered);
      }
    }, 15_000);

    return () => {
      unsub();
      window.clearInterval(pruneTimer);
    };
  }, [isLocalDemoMode, canEdit, isCloudSeeded]);

  // Reset activeField & con trỏ khi chuyển sang slide khác hoặc tắt Edit Mode
  useEffect(() => {
    activeFieldRef.current = '';
    activeLabelRef.current = '';
    cursorPosRef.current = { x: -1, y: -1 };
  }, [currentSlideId, isEditMode]);

  // 8. Gửi Presence heartbeat + trạng thái trường đang sửa + tọa độ con trỏ kiểu Canva
  useEffect(() => {
    if (isLocalDemoMode || !db || !canEdit || !isCloudSeeded || !userProfile) {
      pushPresenceNowRef.current = () => {};
      return;
    }
    const firestore = db;
    const presenceRef = doc(firestore, 'presentations', DECK_ID, 'presence', userProfile.uid);
    const presenceRole: 'admin' | 'editor' = isAdmin ? 'admin' : 'editor';
    const myColor = pickCollaboratorColor(userProfile.email || userProfile.uid, presenceRole);

    const pushPresence = () => {
      const cx = cursorPosRef.current.x;
      const cy = cursorPosRef.current.y;
      setDoc(presenceRef, {
        uid: userProfile.uid,
        deckId: DECK_ID,
        email: userProfile.email,
        displayName: userProfile.displayName.slice(0, 120),
        photoURL: userProfile.photoURL.slice(0, 500),
        role: presenceRole,
        currentSlideId: Math.max(1, Math.floor(currentSlideId)),
        isEditing: isEditMode,
        activeField: activeFieldRef.current.slice(0, 120),
        activeLabel: activeLabelRef.current.slice(0, 160),
        cursorX: Number.isFinite(cx) ? Math.max(-1, Math.min(100, Math.round(cx * 10) / 10)) : -1,
        cursorY: Number.isFinite(cy) ? Math.max(-1, Math.min(100, Math.round(cy * 10) / 10)) : -1,
        accentColor: myColor,
        lastActive: serverTimestamp(),
      }).catch((err) => {
        logFirestoreError(
          err,
          OperationType.WRITE,
          `presentations/${DECK_ID}/presence/${userProfile.uid}`
        );
      });
    };

    pushPresenceNowRef.current = pushPresence;
    pushPresence();

    const timer = window.setInterval(pushPresence, PRESENCE_HEARTBEAT_MS);
    const handlePageHide = () => {
      void deleteDoc(presenceRef).catch(() => {});
    };
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [isLocalDemoMode, canEdit, isCloudSeeded, userProfile, isAdmin, currentSlideId, isEditMode]);

  // Báo cáo tức thời phần tử/khối đang chỉnh sửa (tiêu đề, KPI, kéo thả, bảng số liệu...)
  const reportEditingActivity = useCallback(
    (fieldKey: string | null, customLabel?: string) => {
      if (isLocalDemoMode || !canEdit || !isCloudSeeded) return;
      const nextField = (fieldKey ?? '').trim().slice(0, 120);
      const nextLabel = (customLabel ?? describeEditingField(nextField)).trim().slice(0, 160);
      if (activeFieldRef.current === nextField && activeLabelRef.current === nextLabel) return;

      activeFieldRef.current = nextField;
      activeLabelRef.current = nextLabel;

      if (activityTimerRef.current !== null) {
        window.clearTimeout(activityTimerRef.current);
      }
      activityTimerRef.current = window.setTimeout(() => {
        activityTimerRef.current = null;
        pushPresenceNowRef.current();
      }, 70);
    },
    [isLocalDemoMode, canEdit, isCloudSeeded]
  );

  // Báo cáo tọa độ con trỏ chuột kiểu Canva (chỉ ghi khi có ít nhất 1 cộng tác viên khác cùng online trên slide)
  const reportCanvasPointer = useCallback(
    (xPct: number, yPct: number) => {
      if (isLocalDemoMode || !canEdit || !isCloudSeeded || !userProfile) return;
      const clampedX = xPct < 0 ? -1 : Math.max(0, Math.min(100, Math.round(xPct * 10) / 10));
      const clampedY = yPct < 0 ? -1 : Math.max(0, Math.min(100, Math.round(yPct * 10) / 10));

      const hasPeerOnSameSlide = presenceListRef.current.some(
        (p) => p.uid !== userProfile.uid && p.currentSlideId === currentSlideId
      );
      if (!hasPeerOnSameSlide) {
        cursorPosRef.current = { x: clampedX, y: clampedY };
        return;
      }

      const prev = cursorPosRef.current;
      const leavingCanvas = clampedX < 0 || clampedY < 0;
      if (
        !leavingCanvas &&
        Math.abs(prev.x - clampedX) < 1.5 &&
        Math.abs(prev.y - clampedY) < 1.5
      ) {
        return;
      }

      cursorPosRef.current = { x: clampedX, y: clampedY };

      const now = Date.now();
      const elapsed = now - lastCursorPushMsRef.current;
      if (leavingCanvas || elapsed >= CURSOR_THROTTLE_MS) {
        if (cursorTrailingTimerRef.current !== null) {
          window.clearTimeout(cursorTrailingTimerRef.current);
          cursorTrailingTimerRef.current = null;
        }
        lastCursorPushMsRef.current = now;
        pushPresenceNowRef.current();
      } else if (cursorTrailingTimerRef.current === null) {
        cursorTrailingTimerRef.current = window.setTimeout(() => {
          cursorTrailingTimerRef.current = null;
          lastCursorPushMsRef.current = Date.now();
          pushPresenceNowRef.current();
        }, CURSOR_THROTTLE_MS - elapsed);
      }
    },
    [isLocalDemoMode, canEdit, isCloudSeeded, userProfile, currentSlideId]
  );

  const clearMyPresence = useCallback(async () => {
    if (isLocalDemoMode || !db || !userProfile || !canEdit) return;
    try {
      await deleteDoc(doc(db, 'presentations', DECK_ID, 'presence', userProfile.uid));
    } catch {
      // Bỏ qua lỗi khi đã mất phiên đăng nhập
    }
  }, [isLocalDemoMode, userProfile, canEdit]);

  // 9. Đăng nhập bằng Email & Mật khẩu (Firebase Auth — hỗ trợ cả Admin cố định & Cộng tác viên)
  const signInWithCredentials = useCallback(
    async (
      rawIdentifier: string,
      password: string
    ): Promise<{ ok: boolean; message: string }> => {
      const resolved = resolveLoginIdentifierToEmail(rawIdentifier);
      if (!resolved) {
        return {
          ok: false,
          message:
            'Email hoặc tên đăng nhập không hợp lệ. Vui lòng kiểm tra lại định dạng email.',
        };
      }
      if (!password) {
        return { ok: false, message: 'Vui lòng nhập mật khẩu.' };
      }

      if (isLocalDemoMode) {
        if (resolved.email === ADMIN_EMAIL) {
          setDemoRole('admin');
          onStatusFlashRef.current('Chế độ Demo: Đã đăng nhập Quản trị viên (Admin)');
        } else {
          setDemoRole('editor');
          onStatusFlashRef.current('Chế độ Demo: Đã đăng nhập Cộng tác viên (Editor)');
        }
        return { ok: true, message: 'Đăng nhập thành công!' };
      }

      if (!auth || !db) {
        return { ok: false, message: 'Hệ thống xác thực chưa sẵn sàng. Vui lòng tải lại trang.' };
      }

      setIsSigningIn(true);
      setAuthError(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, resolved.email, password);
        const signedInEmail = cred.user.email ? normalizeEmail(cred.user.email) : resolved.email;

        // Tài khoản Quản trị viên cố định (nhgb2605@gmail.com) — tự động nhận quyền ADMIN
        if (signedInEmail === ADMIN_EMAIL) {
          setIsEmailAllowed(true);
          onStatusFlashRef.current('Đăng nhập Quản trị viên (Admin) thành công');
          return { ok: true, message: 'Đăng nhập Admin thành công!' };
        }

        // Tài khoản Cộng tác viên — kiểm tra quyền trên Firestore allowed_editors/{email}
        const editorSnap = await getDoc(doc(db, 'allowed_editors', signedInEmail));
        const editorData = editorSnap.exists() ? editorSnap.data() : null;
        const provisionedUid =
          typeof editorData?.provisionedUid === 'string' ? editorData.provisionedUid.trim() : '';
        const isGranted = Boolean(
          editorData && (!provisionedUid || provisionedUid === cred.user.uid)
        );

        if (!isGranted) {
          await firebaseSignOut(auth);
          return {
            ok: false,
            message:
              'Tài khoản này chưa được Admin cấp quyền chỉnh sửa hoặc đã bị thu hồi.',
          };
        }

        const label =
          (typeof editorData?.displayName === 'string' && editorData.displayName.trim()) ||
          resolved.username;
        onStatusFlashRef.current(`Chào mừng ${label} — Đã bật quyền chỉnh sửa`);
        return { ok: true, message: 'Đăng nhập thành công!' };
      } catch (err) {
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/wrong-password') {
          return {
            ok: false,
            message: 'Mật khẩu không chính xác. Vui lòng kiểm tra lại.',
          };
        }
        if (code === 'auth/user-not-found') {
          return {
            ok: false,
            message: 'Không tìm thấy tài khoản với email này trên hệ thống.',
          };
        }
        if (code === 'auth/invalid-credential') {
          return {
            ok: false,
            message: 'Email hoặc mật khẩu không chính xác, hoặc tài khoản chưa được cấp quyền.',
          };
        }
        if (code === 'auth/invalid-email') {
          return {
            ok: false,
            message: 'Địa chỉ email không đúng định dạng.',
          };
        }
        if (code === 'auth/user-disabled') {
          return {
            ok: false,
            message: 'Tài khoản này đã bị vô hiệu hóa bởi Quản trị viên.',
          };
        }
        if (code === 'auth/too-many-requests') {
          return {
            ok: false,
            message: 'Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau ít lát.',
          };
        }
        if (code === 'auth/network-request-failed') {
          return {
            ok: false,
            message: 'Lỗi kết nối mạng tới máy chủ Firebase. Vui lòng kiểm tra internet.',
          };
        }
        return {
          ok: false,
          message: 'Không thể đăng nhập lúc này. Vui lòng kiểm tra lại Email và Mật khẩu.',
        };
      } finally {
        setIsSigningIn(false);
      }
    },
    [isLocalDemoMode]
  );

  const commitSlideWrite = useCallback(
    async (sid: string, pending: PendingSlideWrite): Promise<void> => {
      if (isLocalDemoMode || !db || !canEdit || !normalizedUserEmail) return;
      const firestore = db;
      const encodedSlide = encodeSlideForFirestore(pending.slide);
      const estimatedBytes = estimateFirestoreDocBytes(encodedSlide);

      if (estimatedBytes > MAX_FIRESTORE_SLIDE_BYTES) {
        const sizeMsg =
          'Slide vượt quá dung lượng tối đa 1 MB của Cloud (hãy giảm bớt ảnh hoặc dùng link URL ảnh).';
        setSyncState('error');
        setSyncErrorDetail(sizeMsg);
        onStatusFlashRef.current(sizeMsg);
        return;
      }

      inFlightSlideWritesRef.current.add(sid);
      setSyncState('syncing');
      try {
        if (!cloudMetaRef.current.exists) {
          const slideOrder = pending.allSlides.map((s) => String(s.id));
          inFlightDeckWriteRef.current = true;
          deckDirtyUntilRef.current = Date.now() + 2600;
          cloudMetaRef.current = {
            exists: true,
            slideOrder,
            logoUrl: pending.logoUrl,
            customImages: pending.customImages,
          };

          const batch = writeBatch(firestore);
          batch.set(doc(firestore, 'presentations', DECK_ID), {
            title: DEFAULT_DECK_TITLE,
            logoUrl: (pending.logoUrl ?? '').slice(0, 350_000),
            customImages: stripUndefinedDeep(pending.customImages),
            slideOrder,
            isPublic: true,
            updatedAt: serverTimestamp(),
            updatedBy: normalizedUserEmail,
          });
          batch.set(doc(firestore, 'presentations', DECK_ID, 'slides', sid), {
            slideId: sid,
            deckId: DECK_ID,
            data: encodedSlide,
            isPublic: true,
            updatedAt: serverTimestamp(),
            updatedBy: normalizedUserEmail,
          });
          await batch.commit();
          inFlightDeckWriteRef.current = false;
          deckDirtyUntilRef.current = Date.now() + 1200;
          setIsCloudSeeded(true);
        } else {
          const slideRef = doc(firestore, 'presentations', DECK_ID, 'slides', sid);
          await setDoc(slideRef, {
            slideId: sid,
            deckId: DECK_ID,
            data: encodedSlide,
            isPublic: true,
            updatedAt: serverTimestamp(),
            updatedBy: normalizedUserEmail,
          });
        }

        activeSlideDirtyUntilRef.current.set(sid, Date.now() + 1200);
        setSyncErrorDetail(null);
        lastFailedActionRef.current = null;
      } catch (err) {
        inFlightDeckWriteRef.current = false;
        logFirestoreError(err, OperationType.WRITE, `presentations/${DECK_ID}/slides/${sid}`);
        const friendly = formatSyncErrorMessage(err);
        setSyncErrorDetail(friendly);
        setSyncState('error');
        lastFailedActionRef.current = () => commitSlideWrite(sid, pending);
        onStatusFlashRef.current(friendly);
      } finally {
        inFlightSlideWritesRef.current.delete(sid);
        if (
          pendingSlideTimersRef.current.size === 0 &&
          inFlightSlideWritesRef.current.size === 0 &&
          !inFlightDeckWriteRef.current
        ) {
          setSyncState((prev) => (prev === 'error' ? prev : 'saved'));
        }
      }
    },
    [isLocalDemoMode, canEdit, normalizedUserEmail]
  );

  const flushPendingSlideWrites = useCallback(async () => {
    const entries = Array.from(pendingSlidePayloadsRef.current.entries());
    pendingSlideTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    pendingSlideTimersRef.current.clear();
    pendingSlidePayloadsRef.current.clear();
    if (entries.length === 0) return;
    await Promise.allSettled(entries.map(([sid, pending]) => commitSlideWrite(sid, pending)));
  }, [commitSlideWrite]);

  const signOutUser = useCallback(async () => {
    if (isLocalDemoMode) {
      setDemoRole('viewer');
      onStatusFlashRef.current('Chế độ Demo: Đã chuyển về Khách xem');
      return;
    }
    await flushPendingSlideWrites();
    await clearMyPresence();
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
      onStatusFlashRef.current('Đã đăng xuất tài khoản');
    } catch {
      // ignore
    }
  }, [isLocalDemoMode, flushPendingSlideWrites, clearMyPresence]);

  // 10. Khởi tạo / Đồng bộ toàn bộ bộ slide lên Cloud (Admin, chia lô 15 slide tránh chạm trần 10MB)
  const seedSlidesToCloud = useCallback(
    async (
      slidesToSeed: SlideData[],
      logoUrl: string | null,
      customImages: Partial<Record<ImageAssetKey, string>>,
      silent = false
    ): Promise<boolean> => {
      if (isLocalDemoMode) {
        if (!silent) onStatusFlashRef.current(`Chế độ Demo: Đã lưu cục bộ ${slidesToSeed.length} slide`);
        return true;
      }
      if (!db || !isAdmin || !normalizedUserEmail) {
        if (!silent) onStatusFlashRef.current('Chỉ Admin mới có quyền khởi tạo Cloud');
        return false;
      }
      const firestore = db;
      setIsSeedingCloud(true);
      setSyncState('syncing');
      setSyncErrorDetail(null);
      inFlightDeckWriteRef.current = true;
      deckDirtyUntilRef.current = Date.now() + 4000;

      try {
        const slideOrder = slidesToSeed.map((s) => String(s.id));
        const deckRef = doc(firestore, 'presentations', DECK_ID);

        // Kiểm tra & mã hóa toàn bộ slide trước khi ghi
        const encodedPairs = slidesToSeed.map((slide) => {
          const sid = String(slide.id);
          const encoded = encodeSlideForFirestore(slide);
          if (estimateFirestoreDocBytes(encoded) > MAX_FIRESTORE_SLIDE_BYTES) {
            throw new Error(`Slide ${sid} vượt quá 1MB`);
          }
          return { sid, slide, encoded };
        });

        // 1. Ghi metadata deck trước (đảm bảo exists() hợp lệ cho mọi subcollection write)
        await setDoc(deckRef, {
          title: DEFAULT_DECK_TITLE,
          logoUrl: (logoUrl ?? '').slice(0, 350_000),
          customImages: stripUndefinedDeep(customImages),
          slideOrder,
          isPublic: true,
          updatedAt: serverTimestamp(),
          updatedBy: normalizedUserEmail,
        });

        cloudMetaRef.current = {
          exists: true,
          slideOrder,
          logoUrl,
          customImages,
        };

        // 2. Quét cả Firestore lẫn cache cục bộ để xóa sạch mọi slide cũ dư thừa (VD: slide 19..42)
        // Lưu ý: chỉ xóa subcollection presentations/{DECK_ID}/slides — tuyệt đối không chạm vào allowed_editors hay Firebase Auth
        const targetIdSet = new Set(slideOrder);
        const existingIdSet = new Set<string>(Object.keys(cloudSlidesMapRef.current));
        try {
          const existingSnap = await getDocs(
            query(
              collection(firestore, 'presentations', DECK_ID, 'slides'),
              where('isPublic', '==', true),
              limit(150)
            )
          );
          existingSnap.forEach((docSnap) => {
            existingIdSet.add(docSnap.id);
          });
        } catch {
          // Tiếp tục xóa theo cache realtime nếu truy vấn phụ không khả dụng
        }
        const staleIds = Array.from(existingIdSet).filter(
          (existingId) => !targetIdSet.has(existingId)
        );
        for (let i = 0; i < staleIds.length; i += SEED_BATCH_CHUNK_SIZE) {
          const batch = writeBatch(firestore);
          for (const staleId of staleIds.slice(i, i + SEED_BATCH_CHUNK_SIZE)) {
            delete cloudSlidesMapRef.current[staleId];
            batch.delete(doc(firestore, 'presentations', DECK_ID, 'slides', staleId));
          }
          await batch.commit();
        }

        // 3. Ghi từng lô 15 slide (tránh lỗi 10MB batch limit khi có nhiều ảnh tùy chỉnh)
        for (let i = 0; i < encodedPairs.length; i += SEED_BATCH_CHUNK_SIZE) {
          const chunk = encodedPairs.slice(i, i + SEED_BATCH_CHUNK_SIZE);
          const batch = writeBatch(firestore);
          for (const { sid, slide, encoded } of chunk) {
            cloudSlidesMapRef.current[sid] = slide;
            activeSlideDirtyUntilRef.current.set(sid, Date.now() + 2000);
            batch.set(doc(firestore, 'presentations', DECK_ID, 'slides', sid), {
              slideId: sid,
              deckId: DECK_ID,
              data: encoded,
              isPublic: true,
              updatedAt: serverTimestamp(),
              updatedBy: normalizedUserEmail,
            });
          }
          await batch.commit();
        }

        // 4. Dọn sạch các bản slide cũ (v3-18slides / v2) — tuyệt đối không chạm allowed_editors hay Auth
        for (const legacyDeckId of LEGACY_DECK_IDS) {
          if (!legacyDeckId || (legacyDeckId as string) === (DECK_ID as string)) continue;
          try {
            const legacySnap = await getDocs(
              query(
                collection(firestore, 'presentations', legacyDeckId, 'slides'),
                where('isPublic', '==', true),
                limit(150)
              )
            );
            if (!legacySnap.empty) {
              const legacyIds = legacySnap.docs.map((d) => d.id);
              for (let i = 0; i < legacyIds.length; i += SEED_BATCH_CHUNK_SIZE) {
                const batch = writeBatch(firestore);
                for (const oldId of legacyIds.slice(i, i + SEED_BATCH_CHUNK_SIZE)) {
                  batch.delete(doc(firestore, 'presentations', legacyDeckId, 'slides', oldId));
                }
                await batch.commit();
              }
            }
          } catch {
            // Không ảnh hưởng quá trình đồng bộ deck chính
          }
        }

        inFlightDeckWriteRef.current = false;
        deckDirtyUntilRef.current = Date.now() + 1200;
        setIsCloudSeeded(true);
        setSyncErrorDetail(null);
        lastFailedActionRef.current = null;
        setSyncState('saved');
        if (!silent) {
          onStatusFlashRef.current(`Đã đồng bộ ${slidesToSeed.length} slide lên Cloud`);
        }
        return true;
      } catch (err) {
        inFlightDeckWriteRef.current = false;
        logFirestoreError(err, OperationType.WRITE, `presentations/${DECK_ID}`);
        const friendly = formatSyncErrorMessage(err);
        setSyncErrorDetail(friendly);
        setSyncState('error');
        lastFailedActionRef.current = async () => {
          await seedSlidesToCloud(slidesToSeed, logoUrl, customImages, false);
        };
        if (!silent) {
          onStatusFlashRef.current(friendly);
        }
        return false;
      } finally {
        setIsSeedingCloud(false);
      }
    },
    [isLocalDemoMode, isAdmin, normalizedUserEmail]
  );

  // 11. Lưu riêng 1 slide đã chỉnh sửa (tự động khởi tạo deck nếu chưa có, debounce 350ms mượt như Canva)
  const syncSingleSlide = useCallback(
    (
      updatedSlide: SlideData,
      allCurrentSlides: SlideData[],
      logoUrl: string | null,
      customImages: Partial<Record<ImageAssetKey, string>>
    ) => {
      if (isLocalDemoMode || !db || !canEdit || !normalizedUserEmail) return;

      const sid = String(updatedSlide.id);
      const pending: PendingSlideWrite = {
        slide: updatedSlide,
        allSlides: allCurrentSlides,
        logoUrl,
        customImages,
      };
      cloudSlidesMapRef.current[sid] = updatedSlide;
      pendingSlidePayloadsRef.current.set(sid, pending);
      activeSlideDirtyUntilRef.current.set(sid, Date.now() + 2600);

      const prevTimer = pendingSlideTimersRef.current.get(sid);
      if (prevTimer !== undefined) {
        window.clearTimeout(prevTimer);
      }

      setSyncState('syncing');
      const timerId = window.setTimeout(() => {
        pendingSlideTimersRef.current.delete(sid);
        const latestPending = pendingSlidePayloadsRef.current.get(sid) ?? pending;
        pendingSlidePayloadsRef.current.delete(sid);
        void commitSlideWrite(sid, latestPending);
      }, SLIDE_DEBOUNCE_MS);

      pendingSlideTimersRef.current.set(sid, timerId);
    },
    [isLocalDemoMode, canEdit, normalizedUserEmail, commitSlideWrite]
  );

  // 12. Đồng bộ metadata deck (slideOrder, logoUrl, customImages) + thêm/xóa/hoàn tác nhiều slide
  const syncDeckStructure = useCallback(
    async (payload: {
      slides: SlideData[];
      logoUrl: string | null;
      customImages: Partial<Record<ImageAssetKey, string>>;
      createdOrUpdatedSlide?: SlideData;
      deletedSlideId?: number;
      updatedSlides?: SlideData[];
      deletedSlideIds?: number[];
    }) => {
      if (isLocalDemoMode || !db || !canEdit || !normalizedUserEmail) return;
      const firestore = db;

      const slidesToWriteMap = new Map<string, SlideData>();
      if (payload.createdOrUpdatedSlide) {
        slidesToWriteMap.set(String(payload.createdOrUpdatedSlide.id), payload.createdOrUpdatedSlide);
      }
      if (payload.updatedSlides) {
        for (const s of payload.updatedSlides) {
          slidesToWriteMap.set(String(s.id), s);
        }
      }

      const deleteIdSet = new Set<string>();
      if (payload.deletedSlideId !== undefined) {
        deleteIdSet.add(String(payload.deletedSlideId));
      }
      if (payload.deletedSlideIds) {
        for (const id of payload.deletedSlideIds) {
          deleteIdSet.add(String(id));
        }
      }

      const slideOrder = payload.slides.map((s) => String(s.id));
      const encodedUpdates: Array<{ sid: string; slide: SlideData; encoded: Record<string, unknown> }> = [];
      for (const [sid, slide] of slidesToWriteMap.entries()) {
        const encoded = encodeSlideForFirestore(slide);
        if (estimateFirestoreDocBytes(encoded) > MAX_FIRESTORE_SLIDE_BYTES) {
          const sizeMsg = `Slide ${sid} vượt quá dung lượng tối đa 1 MB của Cloud. Hãy giảm bớt ảnh tải lên.`;
          setSyncErrorDetail(sizeMsg);
          setSyncState('error');
          onStatusFlashRef.current(sizeMsg);
          return;
        }
        encodedUpdates.push({ sid, slide, encoded });
      }

      // Cập nhật lạc quan (optimistic) để snapshot đến giữa chừng không bật ngược lại trạng thái cũ
      inFlightDeckWriteRef.current = true;
      deckDirtyUntilRef.current = Date.now() + 2600;
      cloudMetaRef.current = {
        exists: true,
        slideOrder,
        logoUrl: payload.logoUrl,
        customImages: payload.customImages,
      };
      for (const { sid, slide } of encodedUpdates) {
        cloudSlidesMapRef.current[sid] = slide;
        inFlightSlideWritesRef.current.add(sid);
        activeSlideDirtyUntilRef.current.set(sid, Date.now() + 2600);
        const timer = pendingSlideTimersRef.current.get(sid);
        if (timer !== undefined) {
          window.clearTimeout(timer);
          pendingSlideTimersRef.current.delete(sid);
          pendingSlidePayloadsRef.current.delete(sid);
        }
      }
      for (const delId of deleteIdSet) {
        delete cloudSlidesMapRef.current[delId];
      }

      setSyncState('syncing');
      try {
        const deckRef = doc(firestore, 'presentations', DECK_ID);
        const totalSubOps = encodedUpdates.length + deleteIdSet.size;

        if (totalSubOps <= SEED_BATCH_CHUNK_SIZE) {
          const batch = writeBatch(firestore);
          batch.set(deckRef, {
            title: DEFAULT_DECK_TITLE,
            logoUrl: (payload.logoUrl ?? '').slice(0, 350_000),
            customImages: stripUndefinedDeep(payload.customImages),
            slideOrder,
            isPublic: true,
            updatedAt: serverTimestamp(),
            updatedBy: normalizedUserEmail,
          });

          for (const { sid, encoded } of encodedUpdates) {
            batch.set(doc(firestore, 'presentations', DECK_ID, 'slides', sid), {
              slideId: sid,
              deckId: DECK_ID,
              data: encoded,
              isPublic: true,
              updatedAt: serverTimestamp(),
              updatedBy: normalizedUserEmail,
            });
          }

          for (const delId of deleteIdSet) {
            batch.delete(doc(firestore, 'presentations', DECK_ID, 'slides', delId));
          }

          await batch.commit();
        } else {
          // Chia lô khi hoàn tác nhiều slide cùng lúc
          await setDoc(deckRef, {
            title: DEFAULT_DECK_TITLE,
            logoUrl: (payload.logoUrl ?? '').slice(0, 350_000),
            customImages: stripUndefinedDeep(payload.customImages),
            slideOrder,
            isPublic: true,
            updatedAt: serverTimestamp(),
            updatedBy: normalizedUserEmail,
          });
          for (let i = 0; i < encodedUpdates.length; i += SEED_BATCH_CHUNK_SIZE) {
            const batch = writeBatch(firestore);
            for (const { sid, encoded } of encodedUpdates.slice(i, i + SEED_BATCH_CHUNK_SIZE)) {
              batch.set(doc(firestore, 'presentations', DECK_ID, 'slides', sid), {
                slideId: sid,
                deckId: DECK_ID,
                data: encoded,
                isPublic: true,
                updatedAt: serverTimestamp(),
                updatedBy: normalizedUserEmail,
              });
            }
            await batch.commit();
          }
          const deleteArr = Array.from(deleteIdSet);
          for (let i = 0; i < deleteArr.length; i += SEED_BATCH_CHUNK_SIZE) {
            const batch = writeBatch(firestore);
            for (const delId of deleteArr.slice(i, i + SEED_BATCH_CHUNK_SIZE)) {
              batch.delete(doc(firestore, 'presentations', DECK_ID, 'slides', delId));
            }
            await batch.commit();
          }
        }

        deckDirtyUntilRef.current = Date.now() + 1200;
        for (const { sid } of encodedUpdates) {
          activeSlideDirtyUntilRef.current.set(sid, Date.now() + 1200);
        }
        setIsCloudSeeded(true);
        setSyncErrorDetail(null);
        lastFailedActionRef.current = null;
        setSyncState('saved');
      } catch (err) {
        logFirestoreError(err, OperationType.WRITE, `presentations/${DECK_ID}`);
        const friendly = formatSyncErrorMessage(err);
        setSyncErrorDetail(friendly);
        setSyncState('error');
        lastFailedActionRef.current = () => syncDeckStructure(payload);
        onStatusFlashRef.current(friendly);
      } finally {
        inFlightDeckWriteRef.current = false;
        for (const { sid } of encodedUpdates) {
          inFlightSlideWritesRef.current.delete(sid);
        }
      }
    },
    [isLocalDemoMode, canEdit, normalizedUserEmail]
  );

  const retryLastSync = useCallback(async () => {
    if (lastFailedActionRef.current) {
      const action = lastFailedActionRef.current;
      lastFailedActionRef.current = null;
      await action();
      return;
    }
    await flushPendingSlideWrites();
  }, [flushPendingSlideWrites]);

  // 13A. Admin cấp tài khoản User & Mật khẩu cho Cộng tác viên (dùng secondary Firebase Auth)
  const provisionPasswordEditor = useCallback(
    async (params: {
      usernameOrEmail: string;
      password: string;
      displayName?: string;
    }): Promise<{
      ok: boolean;
      message: string;
      credentials?: ProvisionedCredentialsSummary;
    }> => {
      const resolved = resolveLoginIdentifierToEmail(params.usernameOrEmail);
      if (!resolved) {
        return {
          ok: false,
          message:
            'Tên đăng nhập không hợp lệ (dùng 3–40 ký tự chữ thường, số, ., _, - hoặc email hợp lệ).',
        };
      }
      if (resolved.email === ADMIN_EMAIL) {
        return { ok: false, message: 'Email này đã là Admin cố định của hệ thống.' };
      }
      const pwCheck = validateProvisionedPassword(params.password);
      if (!pwCheck.ok) {
        return { ok: false, message: pwCheck.message || 'Mật khẩu không hợp lệ.' };
      }

      const displayName = (params.displayName?.trim() || resolved.username).slice(0, 120);

      if (isLocalDemoMode) {
        const record: AllowedEditorRecord = {
          email: resolved.email,
          username: resolved.username,
          displayName,
          authMethod: 'password',
          provisionedUid: `demo-${Date.now()}`,
          addedBy: ADMIN_EMAIL,
          addedAtMs: Date.now(),
        };
        setDemoEditors((prev) => [...prev.filter((e) => e.email !== resolved.email), record]);
        return {
          ok: true,
          message: `Đã cấp tài khoản "${resolved.username}" thành công!`,
          credentials: {
            username: resolved.username,
            email: resolved.email,
            password: params.password,
            displayName,
          },
        };
      }

      if (!db || !isAdmin) {
        return { ok: false, message: 'Chỉ Admin mới có quyền cấp tài khoản cho người dùng.' };
      }

      const provisionerAuth = getProvisionerAuth();
      if (!provisionerAuth) {
        return { ok: false, message: 'Không thể khởi tạo dịch vụ cấp tài khoản.' };
      }

      try {
        let uid = '';
        let reactivated = false;
        try {
          const cred = await createUserWithEmailAndPassword(
            provisionerAuth,
            resolved.email,
            params.password
          );
          uid = cred.user.uid;
          await updateProfile(cred.user, { displayName }).catch(() => {});
          await firebaseSignOut(provisionerAuth).catch(() => {});
        } catch (authErr) {
          const code = (authErr as { code?: string })?.code ?? '';
          if (code === 'auth/email-already-in-use') {
            // Thử đăng nhập bằng chính mật khẩu vừa nhập để khôi phục quyền nếu tài khoản đã từng tạo
            try {
              const existingCred = await signInWithEmailAndPassword(
                provisionerAuth,
                resolved.email,
                params.password
              );
              uid = existingCred.user.uid;
              reactivated = true;
              await firebaseSignOut(provisionerAuth).catch(() => {});
            } catch {
              return {
                ok: false,
                message:
                  'Tên đăng nhập này đã tồn tại trên hệ thống với mật khẩu khác. Hãy chọn tên đăng nhập mới (ví dụ thêm số phía sau) hoặc nhập lại đúng mật khẩu cũ để khôi phục.',
              };
            }
          } else if (code === 'auth/weak-password') {
            return { ok: false, message: 'Mật khẩu quá yếu. Vui lòng nhập tối thiểu 6 ký tự.' };
          } else {
            return {
              ok: false,
              message: 'Không thể tạo tài khoản lúc này. Vui lòng kiểm tra kết nối và thử lại.',
            };
          }
        }

        await setDoc(doc(db, 'allowed_editors', resolved.email), {
          email: resolved.email,
          username: resolved.username.slice(0, 64),
          displayName,
          authMethod: 'password',
          provisionedUid: uid,
          addedAt: serverTimestamp(),
          addedBy: ADMIN_EMAIL,
        });

        return {
          ok: true,
          message: reactivated
            ? `Đã khôi phục quyền chỉnh sửa cho tài khoản "${resolved.username}".`
            : `Đã cấp tài khoản "${resolved.username}" và mở quyền chỉnh sửa thành công!`,
          credentials: {
            username: resolved.username,
            email: resolved.email,
            password: params.password,
            displayName,
          },
        };
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `allowed_editors/${resolved.email}`);
        return {
          ok: false,
          message: 'Không thể lưu quyền tài khoản lên Cloud. Vui lòng thử lại.',
        };
      }
    },
    [isLocalDemoMode, isAdmin]
  );

  // 13B. Admin cấp quyền cho Email cộng tác viên (đã có tài khoản Email/Mật khẩu trên Firebase Auth)
  const addAllowedEditor = useCallback(
    async (rawEmail: string): Promise<{ ok: boolean; message: string }> => {
      const email = normalizeEmail(rawEmail);
      if (!isValidEmailAddress(email)) {
        return { ok: false, message: 'Địa chỉ email không đúng định dạng.' };
      }
      if (email === ADMIN_EMAIL) {
        return { ok: false, message: 'Email này đã là Admin cố định của hệ thống.' };
      }
      if (allowedEditors.some((e) => e.email === email)) {
        return { ok: false, message: 'Email này đã có trong danh sách cộng tác viên.' };
      }

      if (isLocalDemoMode) {
        setDemoEditors((prev) => [
          ...prev,
          {
            email,
            username: email,
            displayName: email.split('@')[0] || '',
            authMethod: 'password',
            provisionedUid: '',
            addedBy: ADMIN_EMAIL,
            addedAtMs: Date.now(),
          },
        ]);
        return { ok: true, message: `Đã cấp quyền chỉnh sửa cho ${email}` };
      }

      if (!db || !isAdmin) {
        return { ok: false, message: 'Bạn không có quyền quản lý cộng tác viên.' };
      }

      try {
        await setDoc(doc(db, 'allowed_editors', email), {
          email,
          username: email.slice(0, 64),
          displayName: email.split('@')[0]?.slice(0, 120) || '',
          authMethod: 'password',
          provisionedUid: '',
          addedAt: serverTimestamp(),
          addedBy: ADMIN_EMAIL,
        });
        return { ok: true, message: `Đã cấp quyền chỉnh sửa cho email ${email}` };
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `allowed_editors/${email}`);
        return { ok: false, message: 'Không thể thêm cộng tác viên. Vui lòng thử lại.' };
      }
    },
    [allowedEditors, isLocalDemoMode, isAdmin]
  );

  const removeAllowedEditor = useCallback(
    async (rawEmail: string): Promise<{ ok: boolean; message: string }> => {
      const email = normalizeEmail(rawEmail);
      if (isLocalDemoMode) {
        setDemoEditors((prev) => prev.filter((item) => item.email !== email));
        return { ok: true, message: `Đã gỡ quyền chỉnh sửa của ${email}` };
      }
      if (!db || !isAdmin) {
        return { ok: false, message: 'Bạn không có quyền quản lý cộng tác viên.' };
      }
      try {
        await deleteDoc(doc(db, 'allowed_editors', email));
        return { ok: true, message: `Đã gỡ quyền chỉnh sửa của ${email}` };
      } catch (err) {
        logFirestoreError(err, OperationType.DELETE, `allowed_editors/${email}`);
        return { ok: false, message: 'Không thể gỡ quyền. Vui lòng thử lại.' };
      }
    },
    [isLocalDemoMode, isAdmin]
  );

  useEffect(() => {
    return () => {
      pendingSlideTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      pendingSlideTimersRef.current.clear();
      if (activityTimerRef.current !== null) {
        window.clearTimeout(activityTimerRef.current);
      }
      if (cursorTrailingTimerRef.current !== null) {
        window.clearTimeout(cursorTrailingTimerRef.current);
      }
    };
  }, []);

  const otherPeers = useMemo(() => {
    if (!userProfile) return [];
    return presenceList.filter((p) => p.uid !== userProfile.uid);
  }, [presenceList, userProfile]);

  const activeSlidePeers = useMemo(() => {
    return otherPeers.filter((p) => p.currentSlideId === currentSlideId);
  }, [otherPeers, currentSlideId]);

  const peersBySlideId = useMemo(() => {
    const grouped: Record<number, CollaboratorPresenceRecord[]> = {};
    for (const peer of otherPeers) {
      if (!grouped[peer.currentSlideId]) {
        grouped[peer.currentSlideId] = [];
      }
      grouped[peer.currentSlideId].push(peer);
    }
    return grouped;
  }, [otherPeers]);

  return {
    authReady,
    isSigningIn,
    authError,
    isLocalDemoMode,
    setIsLocalDemoMode,
    demoRole,
    setDemoRole,
    userProfile,
    role,
    canEdit,
    isAdmin,
    isCloudSeeded,
    isSeedingCloud,
    isRealtimeConnected,
    syncState,
    syncErrorDetail,
    allowedEditors,
    presenceList,
    otherPeers,
    activeSlidePeers,
    peersBySlideId,
    reportEditingActivity,
    reportCanvasPointer,
    signInWithCredentials,
    signOutUser,
    seedSlidesToCloud,
    syncSingleSlide,
    syncDeckStructure,
    retryLastSync,
    provisionPasswordEditor,
    addAllowedEditor,
    removeAllowedEditor,
  };
}
