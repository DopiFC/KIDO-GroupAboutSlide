/**
 * Firebase Initialization (Authentication + Cloud Firestore)
 *
 * Cấu hình được nạp trực tiếp từ `/firebase-applet-config.json` (do AI Studio tự động cấp phát).
 * Nếu bạn tự triển khai ra ngoài (self-host), chỉ cần thay thế các giá trị trong
 * `firebase-applet-config.json` bằng cấu hình Web App từ Firebase Console của bạn.
 * Nếu để trống hoặc chứa placeholder, ứng dụng sẽ tự động chuyển sang Chế độ Demo Nội bộ
 * để bạn vẫn xem trước và kiểm thử phân quyền 3 cấp mượt mà.
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  inMemoryPersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import rawFirebaseConfig from '../../firebase-applet-config.json';

export const ADMIN_EMAIL = 'nhgb2605@gmail.com';
export const DECK_ID = 'kido-bakery-qc-nhom6-v4-22slides';
export const LEGACY_DECK_ID = 'kido-bakery-qc-nhom6-v2';
export const LEGACY_DECK_IDS = [
  'kido-bakery-qc-nhom6-v3-18slides',
  'kido-bakery-qc-nhom6-v2',
] as const;
export const DEFAULT_DECK_TITLE =
  'Quản trị Chất lượng Chuỗi Cung ứng Ngành hàng Bánh — KIDO GROUP (Nhà máy Tân Thới Hiệp · Nhóm 6)';

interface FirebaseAppletConfig {
  projectId?: string;
  appId?: string;
  apiKey?: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

const firebaseConfig = rawFirebaseConfig as FirebaseAppletConfig;

function hasRealValue(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return (
    !trimmed.startsWith('YOUR_') &&
    !trimmed.startsWith('MY_') &&
    !trimmed.includes('REPLACE_ME')
  );
}

export const isFirebaseConfigured = Boolean(
  hasRealValue(firebaseConfig.apiKey) &&
    hasRealValue(firebaseConfig.projectId) &&
    hasRealValue(firebaseConfig.appId)
);

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let provisionerAuthInstance: Auth | null = null;

if (isFirebaseConfigured) {
  appInstance = getApps().find((a) => a.name === '[DEFAULT]') ?? initializeApp(firebaseConfig);
  authInstance = getAuth(appInstance);
  // Luôn truyền firestoreDatabaseId từ firebase-applet-config.json để trỏ đúng Named Database
  dbInstance = firebaseConfig.firestoreDatabaseId
    ? getFirestore(appInstance, firebaseConfig.firestoreDatabaseId)
    : getFirestore(appInstance);
}

/**
 * Firebase Auth độc lập (inMemoryPersistence) dùng riêng cho Admin khi tạo tài khoản Email/Mật khẩu mới,
 * đảm bảo phiên đăng nhập hiện tại của Admin hoàn toàn không bị ảnh hưởng hay đăng xuất.
 */
export function getProvisionerAuth(): Auth | null {
  if (!isFirebaseConfigured) return null;
  if (provisionerAuthInstance) return provisionerAuthInstance;
  const secondaryApp =
    getApps().find((a) => a.name === 'kido-provisioner') ??
    initializeApp(firebaseConfig, 'kido-provisioner');
  try {
    provisionerAuthInstance = initializeAuth(secondaryApp, {
      persistence: inMemoryPersistence,
    });
  } catch {
    provisionerAuthInstance = getAuth(secondaryApp);
  }
  return provisionerAuthInstance;
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;

let connectionTested = false;

/**
 * Kiểm tra kết nối Firestore ngay khi khởi động ứng dụng.
 * Nếu gặp lỗi "the client is offline", cảnh báo rõ ràng cho việc kiểm tra cấu hình.
 */
export async function testFirestoreConnection(): Promise<boolean> {
  if (!db || connectionTested) return Boolean(db);
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error(
        'Vui lòng kiểm tra lại cấu hình Firebase: Firestore đang ở trạng thái offline.'
      );
      return false;
    }
    // Permission denied trên test/connection là hành vi bảo mật bình thường, chứng tỏ server phản hồi OK
    return true;
  }
}
