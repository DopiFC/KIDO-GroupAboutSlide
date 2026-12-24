import type { SlideData } from '../types/presentation';
import { sanitizeSlideData } from '../utils/textSanitizer';

export const FIXED_ADMIN_EMAIL = 'nhgb2605@gmail.com';
export const PROVISIONED_USER_DOMAIN = 'fpt-deck.app';

export type UserRole = 'admin' | 'editor' | 'viewer';
export type EditorAuthMethod = 'password';

export interface MinimalAuthUser {
  uid?: string;
  email?: string | null;
  emailVerified?: boolean;
  providerData?: Array<{ providerId?: string | null }>;
}

export interface CollaboratorPresenceRecord {
  uid: string;
  deckId: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'admin' | 'editor';
  currentSlideId: number;
  isEditing: boolean;
  activeField: string;
  activeLabel: string;
  cursorX: number;
  cursorY: number;
  accentColor: string;
  lastActiveMs: number;
}

const COLLABORATOR_PALETTE = [
  '#D99B26', // KIDO Golden Crust
  '#15803D', // QC Pass Green
  '#5C3A21', // Bakery Warm Brown
  '#7C3AED', // Violet
  '#0891B2', // Cyan
  '#EA580C', // Warm Amber
] as const;

export function pickCollaboratorColor(seed: string, role?: 'admin' | 'editor'): string {
  if (role === 'admin') return '#C8102E'; // KIDO Crimson Red for Admin
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return COLLABORATOR_PALETTE[hash % COLLABORATOR_PALETTE.length];
}

export function describeEditingField(fieldKey: string | null | undefined): string {
  const key = (fieldKey ?? '').trim();
  if (!key) return '';
  if (key === 'title') return 'Đang sửa Tiêu đề slide';
  if (key === 'subtitle') return 'Đang sửa Phụ đề';
  if (key === 'kicker') return 'Đang sửa Nhãn đầu mục';
  if (key.startsWith('kpi')) return 'Đang sửa Chỉ số KPI';
  if (key.startsWith('tab')) return 'Đang sửa Nội dung Tab';
  if (key.startsWith('quote')) return 'Đang sửa Trích dẫn';
  if (key.startsWith('timeline')) return 'Đang sửa Mốc thời gian';
  if (key.startsWith('compare') || key.startsWith('col')) return 'Đang sửa Bảng so sánh';
  if (key.startsWith('drag:')) return 'Đang kéo vị trí khối';
  if (key.startsWith('resize:')) return 'Đang đổi kích thước khối';
  if (key.startsWith('free:') || key.startsWith('block')) return 'Đang sửa Khối nội dung';
  if (key === 'drawer:chart') return 'Đang chỉnh Biểu đồ & Số liệu';
  if (key === 'drawer:table') return 'Đang chỉnh Bảng dữ liệu';
  if (key === 'drawer:notes') return 'Đang sửa Ghi chú diễn giả';
  if (key.startsWith('drawer:')) return 'Đang chỉnh Số liệu chi tiết';
  if (key.startsWith('image:')) return 'Đang thay Hình ảnh';
  return 'Đang chỉnh nội dung';
}

export function shouldAcceptRemoteSlideUpdate(
  remoteUpdatedBy: string | undefined,
  localNormalizedEmail: string | null,
  localDirtyUntilMs: number,
  nowMs: number = Date.now()
): boolean {
  const remoteEmail = remoteUpdatedBy ? normalizeEmail(remoteUpdatedBy) : '';
  // Edits from ANOTHER collaborator always apply immediately (never suppressed by local echo guard)
  if (remoteEmail && localNormalizedEmail && remoteEmail !== localNormalizedEmail) {
    return true;
  }
  if (!localNormalizedEmail) {
    return true;
  }
  return nowMs >= localDirtyUntilMs;
}

export interface AllowedEditorRecord {
  email: string;
  username: string;
  displayName: string;
  authMethod: EditorAuthMethod;
  provisionedUid: string;
  addedBy: string;
  addedAtMs: number | null;
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmailAddress(raw: string): boolean {
  const normalized = normalizeEmail(raw);
  if (normalized.length < 5 || normalized.length > 160) return false;
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(normalized);
}

/**
 * Chấp nhận cả tên đăng nhập ngắn (vd: kido_lan) lẫn email đầy đủ (vd: lan@gmail.com).
 * Tên đăng nhập ngắn tự quy đổi thành `<user>@fpt-deck.app` để tương thích với tài khoản Firebase Auth hiện có.
 */
export function resolveLoginIdentifierToEmail(
  rawInput: string
): { email: string; username: string } | null {
  const cleaned = rawInput.trim().toLowerCase();
  if (!cleaned) return null;

  if (cleaned.includes('@')) {
    if (!isValidEmailAddress(cleaned)) return null;
    const suffix = `@${PROVISIONED_USER_DOMAIN}`;
    const shortName = cleaned.endsWith(suffix) ? cleaned.slice(0, -suffix.length) : cleaned;
    return { email: cleaned, username: shortName };
  }

  // Short username: 3..40 chars, lowercase letters, digits, dot, underscore, hyphen
  if (!/^[a-z0-9][a-z0-9._-]{1,38}[a-z0-9]$/.test(cleaned) && !/^[a-z0-9]{3,40}$/.test(cleaned)) {
    return null;
  }

  const email = `${cleaned}@${PROVISIONED_USER_DOMAIN}`;
  if (!isValidEmailAddress(email)) return null;
  return { email, username: cleaned };
}

export function validateProvisionedPassword(password: string): {
  ok: boolean;
  message?: string;
} {
  if (password.length < 6) {
    return { ok: false, message: 'Mật khẩu phải có tối thiểu 6 ký tự.' };
  }
  if (password.length > 128) {
    return { ok: false, message: 'Mật khẩu không được vượt quá 128 ký tự.' };
  }
  return { ok: true };
}

export function generateStrongPassword(length = 10): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%';
  const targetLen = Math.max(8, Math.min(24, length));
  const bytes = new Uint8Array(targetLen);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < targetLen; i += 1) {
      bytes[i] = (i * 37 + 19) % 256;
    }
  }
  let out = '';
  for (let i = 0; i < targetLen; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function isPasswordAuthProvider(user: MinimalAuthUser | null): boolean {
  if (!user?.providerData || user.providerData.length === 0) return false;
  return user.providerData.some((p) => p.providerId === 'password');
}

/**
 * Xác định vai trò 3 cấp (Firebase Email & Password Authentication):
 * - Admin cố định: nhgb2605@gmail.com đăng nhập qua Email/Mật khẩu Firebase Auth
 * - Editor: đăng nhập qua Email/Mật khẩu Firebase Auth và có mặt trong collection allowed_editors/{email}
 * - Viewer / Guest: chưa đăng nhập hoặc không có quyền trong allowed_editors
 */
export function resolveUserRole(
  user: MinimalAuthUser | null,
  isInAllowedEditors: boolean
): UserRole {
  if (!user || !user.email) {
    return 'viewer';
  }
  const email = normalizeEmail(user.email);
  const isPasswordUser = isPasswordAuthProvider(user);

  // Chấp nhận tài khoản Email/Mật khẩu Firebase Auth (hoặc email đã xác thực)
  if (!isPasswordUser && user.emailVerified !== true) {
    return 'viewer';
  }

  if (email === FIXED_ADMIN_EMAIL) {
    return 'admin';
  }

  if (isInAllowedEditors) {
    return 'editor';
  }

  return 'viewer';
}

export function canUserEdit(role: UserRole): boolean {
  return role === 'admin' || role === 'editor';
}

export function canManageEditors(role: UserRole): boolean {
  return role === 'admin';
}

/**
 * Loại bỏ đệ quy mọi thuộc tính undefined để tương thích tuyệt đối với Firestore native Map/List.
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (val !== undefined) {
      out[key] = stripUndefinedDeep(val);
    }
  }
  return out as T;
}

const NESTED_ARRAY_MARKER = '__fsNestedArray';

function sanitizeAndEncodeValue(value: unknown, insideArray: boolean): unknown {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }
  if (Array.isArray(value)) {
    const encodedItems = value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeAndEncodeValue(item, true));
    // Firestore strictly rejects nested arrays (Array directly inside Array, e.g. string[][] table rows).
    // Wrap inner arrays in a native Map so tables and matrix rows sync losslessly without JSON strings.
    if (insideArray) {
      return {
        [NESTED_ARRAY_MARKER]: true,
        items: encodedItems,
      };
    }
    return encodedItems;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = sanitizeAndEncodeValue(val, false);
      }
    }
    return out;
  }
  return String(value);
}

function decodeFirestoreValue(value: unknown): unknown {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => decodeFirestoreValue(item));
  }
  const rec = value as Record<string, unknown>;
  if (rec[NESTED_ARRAY_MARKER] === true && Array.isArray(rec.items)) {
    return rec.items.map((item) => decodeFirestoreValue(item));
  }
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(rec)) {
    out[key] = decodeFirestoreValue(val);
  }
  return out;
}

/**
 * Chuẩn hóa SlideData trước khi ghi lên Firestore:
 * - Bọc mảng lồng nhau (rows: string[][] trong Bảng & Ma trận) thành Map hợp lệ cho Firestore
 * - Loại bỏ undefined, chuẩn hóa NaN/Infinity thành 0
 * - Đảm bảo title <= 500 ký tự và layout hợp lệ theo firestore.rules
 */
export function encodeSlideForFirestore(slide: SlideData): Record<string, unknown> {
  const safeSlide: SlideData = {
    ...slide,
    title: typeof slide.title === 'string' ? slide.title.slice(0, 500) : '',
    layout: (typeof slide.layout === 'string' && slide.layout.trim() ? slide.layout.trim() : 'blank').slice(
      0,
      40
    ) as SlideData['layout'],
  };
  return sanitizeAndEncodeValue(safeSlide, false) as Record<string, unknown>;
}

/**
 * Giải mã SlideData từ Firestore về đúng cấu trúc gốc (khôi phục string[][] cho Bảng & Ma trận).
 * Tương thích 100% với các document cũ chưa bọc __fsNestedArray.
 */
export function decodeSlideFromFirestore(raw: unknown): SlideData {
  return decodeFirestoreValue(raw) as SlideData;
}

/** Kiểm tra đệ quy xem object có chứa mảng lồng nhau (Array trực tiếp bên trong Array) hay không. */
export function hasNestedArrays(value: unknown, insideArray = false): boolean {
  if (value === null || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    if (insideArray) return true;
    return value.some((item) => hasNestedArrays(item, true));
  }
  return Object.values(value as Record<string, unknown>).some((v) => hasNestedArrays(v, false));
}

/** Ước lượng dung lượng UTF-8 (byte) của payload trước khi ghi Firestore (giới hạn 1 MiB / doc). */
export function estimateFirestoreDocBytes(payload: unknown): number {
  try {
    const str = JSON.stringify(payload);
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str).length;
    }
    return str.length * 2;
  } catch {
    return 0;
  }
}

const TIMELINE_METRIC_REPLACEMENTS: Record<string, string> = {
  'Mục 1.1 – 1.3': 'Nền tảng & Quy mô',
  'Mục 2.1 – 2.3': 'Cơ cấu & Xu hướng',
  'Mục 3.1 – 3.7': '6 Nhóm Chỉ tiêu',
  'Mục 4.1 – 4.6': 'Ngành & Cập nhật 2026',
  'Mục 5.1 – 5.8': 'Rủi ro & Hành động',
};

/**
 * Lược bỏ tiền tố đánh số tiểu mục dạng "3.1.", "4.1.1.", "3.1 & 3.2.", "5.3 – 5.5."
 * mà vẫn giữ nguyên tuyệt đối tên Bảng/Biểu đồ (VD: "Bảng 3.1") và toàn bộ số liệu tài chính.
 */
export function stripSectionNumberPrefix(raw: string): string {
  if (!raw) return raw;
  const trimmed = raw.trim();
  if (TIMELINE_METRIC_REPLACEMENTS[trimmed]) {
    return TIMELINE_METRIC_REPLACEMENTS[trimmed];
  }
  return raw
    // Leading "3.1. ", "4.1.1. ", "3.1 & 3.2. ", "5.3 – 5.5. "
    .replace(
      /^\s*[1-5]\.\d+(?:\.\d+)?(?:\s*(?:&|–|-)\s*[1-5]\.\d+(?:\.\d+)?)?\.?\s+/u,
      ''
    )
    // Mid-string after "& " or "· " (e.g., "& 4.6. Kết luận Câu 4")
    .replace(
      /([&·]\s*)[1-5]\.\d+(?:\.\d+)?\.\s+/gu,
      '$1'
    )
    .replace(/\bĐ đặc thù\b/g, 'Đặc thù')
    .trim();
}

export function normalizeCloudSlideHeadings(slide: SlideData): SlideData {
  const { slide: sanitized } = sanitizeSlideData(slide);
  let changed = sanitized !== slide;
  const base = sanitized;
  const nextKicker = base.kicker ? stripSectionNumberPrefix(base.kicker) : base.kicker;
  if (nextKicker !== base.kicker) changed = true;

  let nextSectionMeta = base.sectionMeta;
  if (base.sectionMeta?.topics?.length) {
    const cleanedTopics = base.sectionMeta.topics.map((t) => stripSectionNumberPrefix(t));
    if (cleanedTopics.some((t, i) => t !== base.sectionMeta!.topics[i])) {
      nextSectionMeta = { ...base.sectionMeta, topics: cleanedTopics };
      changed = true;
    }
  }

  let nextTabs = base.tabs;
  if (base.tabs?.length) {
    const cleanedTabs = base.tabs.map((tab) => {
      const cleanedLabel = stripSectionNumberPrefix(tab.label);
      const cleanedBullets = tab.bullets.map((b) => b.replace(/\bĐ đặc thù\b/g, 'Đặc thù'));
      const tabChanged =
        cleanedLabel !== tab.label ||
        cleanedBullets.some((b, i) => b !== tab.bullets[i]);
      if (!tabChanged) return tab;
      changed = true;
      return { ...tab, label: cleanedLabel, bullets: cleanedBullets };
    });
    if (changed) nextTabs = cleanedTabs;
  }

  let nextTimeline = base.timeline;
  if (base.timeline?.steps?.length) {
    let stepsChanged = false;
    const cleanedSteps = base.timeline.steps.map((st) => {
      if (!st.metric) return st;
      const cleanedMetric = stripSectionNumberPrefix(st.metric);
      if (cleanedMetric === st.metric) return st;
      stepsChanged = true;
      return { ...st, metric: cleanedMetric };
    });
    if (stepsChanged) {
      nextTimeline = { ...base.timeline, steps: cleanedSteps };
      changed = true;
    }
  }

  if (!changed) return slide;
  return {
    ...base,
    kicker: nextKicker,
    ...(nextSectionMeta ? { sectionMeta: nextSectionMeta } : {}),
    ...(nextTabs ? { tabs: nextTabs } : {}),
    ...(nextTimeline ? { timeline: nextTimeline } : {}),
  };
}

/**
 * Ghép danh sách slide từ Firestore subcollection với mảng slideOrder của deck metadata.
 */
export function mergeCloudSlidesWithOrder(
  cloudSlidesById: Record<string, SlideData>,
  slideOrder: string[] | null,
  fallbackSlides: SlideData[]
): SlideData[] {
  const cloudEntries = Object.values(cloudSlidesById);
  if (cloudEntries.length === 0 && (!slideOrder || slideOrder.length === 0)) {
    return fallbackSlides;
  }

  const fallbackById = new Map<string, SlideData>(
    fallbackSlides.map((s) => [String(s.id), s])
  );

  const orderedIds =
    slideOrder && slideOrder.length > 0
      ? slideOrder
      : Object.keys(cloudSlidesById).sort((a, b) => Number(a) - Number(b));

  const seen = new Set<string>();
  const result: SlideData[] = [];

  for (const rawId of orderedIds) {
    const id = String(rawId);
    if (seen.has(id)) continue;
    const matched = cloudSlidesById[id] ?? fallbackById.get(id);
    if (matched) {
      seen.add(id);
      result.push(normalizeCloudSlideHeadings(matched));
    }
  }

  for (const [id, slide] of Object.entries(cloudSlidesById)) {
    if (!seen.has(id)) {
      seen.add(id);
      result.push(normalizeCloudSlideHeadings(slide));
    }
  }

  return result.length > 0 ? result : fallbackSlides;
}

/**
 * Tạo liên kết chỉ xem (xóa query param nội bộ không cần thiết, giữ URL sạch).
 */
export function buildViewOnlyShareUrl(currentHref: string): string {
  try {
    const url = new URL(currentHref);
    url.searchParams.delete('demoRole');
    url.searchParams.delete('mode');
    url.hash = '';
    return url.toString();
  } catch {
    return currentHref;
  }
}

export function isPresenceFresh(
  lastActiveMs: number,
  nowMs: number = Date.now(),
  ttlMs: number = 120_000
): boolean {
  if (!Number.isFinite(lastActiveMs) || lastActiveMs <= 0) return true;
  return nowMs - lastActiveMs <= ttlMs;
}

/**
 * Giữ nguyên slide mà người xem đang đứng khi Admin/Editor chèn thêm hoặc đổi thứ tự slide khác.
 * Nếu slide hiện tại không còn tồn tại (đã bị xóa), tự kẹp an toàn về phạm vi danh sách mới.
 */
export function resolvePreservedSlideIndex(
  prevSlides: SlideData[],
  nextSlides: SlideData[],
  currentIndex: number
): number {
  if (nextSlides.length === 0) return 0;
  const activeSlide = prevSlides[currentIndex];
  if (activeSlide) {
    const matchedIdx = nextSlides.findIndex((s) => s.id === activeSlide.id);
    if (matchedIdx >= 0) return matchedIdx;
  }
  return Math.max(0, Math.min(currentIndex, nextSlides.length - 1));
}
