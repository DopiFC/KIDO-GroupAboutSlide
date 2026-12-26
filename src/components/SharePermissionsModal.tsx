import React, { useState } from 'react';
import {
  Check,
  CloudUpload,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Link2,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase/config';
import {
  buildViewOnlyShareUrl,
  generateStrongPassword,
  type AllowedEditorRecord,
} from '../firebase/rbac';
import type { ProvisionedCredentialsSummary } from '../firebase/useCollaborativeDeck';

interface SharePermissionsModalProps {
  isOpen: boolean;
  allowedEditors: AllowedEditorRecord[];
  isCloudSeeded: boolean;
  isSeedingCloud: boolean;
  isLocalDemoMode: boolean;
  totalSlides: number;
  seedSlideCount?: number;
  onProvisionPasswordEditor: (params: {
    usernameOrEmail: string;
    password: string;
    displayName?: string;
  }) => Promise<{
    ok: boolean;
    message: string;
    credentials?: ProvisionedCredentialsSummary;
  }>;
  onAddEditor: (email: string) => Promise<{ ok: boolean; message: string }>;
  onRemoveEditor: (email: string) => Promise<{ ok: boolean; message: string }>;
  onSeedOriginalSlides: () => Promise<boolean>;
  onClose: () => void;
}

export const SharePermissionsModal: React.FC<SharePermissionsModalProps> = ({
  isOpen,
  allowedEditors,
  isCloudSeeded,
  isSeedingCloud,
  isLocalDemoMode,
  totalSlides,
  seedSlideCount = totalSlides,
  onProvisionPasswordEditor,
  onAddEditor,
  onRemoveEditor,
  onSeedOriginalSlides,
  onClose,
}) => {
  const [grantTab, setGrantTab] = useState<'password' | 'existing-email'>('password');

  // Form Cấp Email/User & Mật khẩu
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(true);
  const [lastProvisioned, setLastProvisioned] = useState<ProvisionedCredentialsSummary | null>(
    null
  );
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Form Cấp quyền cho Email đã có tài khoản Firebase Auth
  const [emailInput, setEmailInput] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmReseed, setConfirmReseed] = useState(false);
  const [removingEmail, setRemovingEmail] = useState<string | null>(null);

  if (!isOpen) return null;

  const shareUrl =
    typeof window !== 'undefined' ? buildViewOnlyShareUrl(window.location.href) : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setFeedback({ ok: false, text: 'Không thể sao chép tự động. Vui lòng bôi đen đường dẫn.' });
    }
  };

  const handleCopyCredentials = async () => {
    if (!lastProvisioned) return;
    const text = `Thông tin đăng nhập chỉnh sửa slide KIDO:\n- Link: ${shareUrl}\n- Email/User: ${lastProvisioned.email}\n- Password: ${lastProvisioned.password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCreds(true);
      window.setTimeout(() => setCopiedCreds(false), 2600);
    } catch {
      // ignore
    }
  };

  const handleProvisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword || submitting) return;
    setSubmitting(true);
    setFeedback(null);
    setLastProvisioned(null);
    const res = await onProvisionPasswordEditor({
      usernameOrEmail: newUsername,
      password: newPassword,
      displayName: newDisplayName,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      if (res.credentials) setLastProvisioned(res.credentials);
      setNewUsername('');
      setNewDisplayName('');
      setNewPassword('');
    }
    setSubmitting(false);
  };

  const handleAddEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || submitting) return;
    setSubmitting(true);
    setFeedback(null);
    const res = await onAddEditor(emailInput);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setEmailInput('');
    }
    setSubmitting(false);
  };

  const handleRemove = async (email: string) => {
    setRemovingEmail(email);
    setFeedback(null);
    const res = await onRemoveEditor(email);
    setFeedback({ ok: res.ok, text: res.message });
    setRemovingEmail(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      data-testid="share-permissions-modal"
      className="fixed inset-0 z-50 bg-[#241D1E]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-xl border border-[#E9E2E3] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#F8F7F7] border-b border-[#E9E2E3] text-[#241D1E] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#C8102E] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 id="share-modal-title" className="font-display text-base font-bold truncate">
                Chia sẻ &amp; Phân quyền Cộng tác (Email/Mật khẩu)
              </h2>
              <p className="text-xs text-[#71676A] truncate">
                Admin cố định: {ADMIN_EMAIL}
                {isLocalDemoMode ? ' (Chế độ Demo cục bộ)' : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chia sẻ"
            className="p-1.5 rounded-lg text-[#71676A] hover:text-[#241D1E] hover:bg-[#F8F7F7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* 1. Sao chép link chỉ xem */}
          <section className="rounded-lg bg-[#F8F7F7] border border-[#E9E2E3] p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#241D1E]">
                <Link2 className="w-4 h-4 text-[#C8102E]" />
                <span>Liên kết Chỉ xem &amp; Thuyết trình (Khách / Khán giả)</span>
              </div>
              <span className="text-[11px] font-semibold text-[#C8102E]">Khóa sửa &amp; tải</span>
            </div>
            <p className="text-xs text-[#71676A] mb-3 leading-relaxed">
              Người nhận link mở ngay toàn bộ {totalSlides} slide để trình chiếu, xem biểu đồ động và
              nhận cập nhật realtime. Toàn bộ chức năng chỉnh sửa, in ấn và tải file bị khóa tuyệt đối.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Đường dẫn chỉ xem"
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white border border-[#E9E2E3] text-xs font-mono text-[#3A2E2B]"
              />
              <button
                type="button"
                data-testid="copy-view-link-btn"
                onClick={handleCopyLink}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  copiedLink
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#C8102E] hover:bg-[#680B18] text-white'
                }`}
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Đã sao chép!' : 'Sao chép link chỉ xem'}</span>
              </button>
            </div>
          </section>

          {/* 2. Cấp tài khoản & Quản lý danh sách Cộng tác viên */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cấp quyền Cộng tác viên ({allowedEditors.length})
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Firestore RBAC
              </span>
            </div>

            {/* Mode Switch: Create new Email/Password vs Authorize existing Firebase Email */}
            <div
              role="tablist"
              aria-label="Hình thức cấp quyền"
              className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F8F7F7] border border-[#E9E2E3]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={grantTab === 'password'}
                onClick={() => {
                  setGrantTab('password');
                  setFeedback(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  grantTab === 'password'
                    ? 'bg-[#C8102E] text-white shadow-xs'
                    : 'text-[#71676A] hover:text-[#241D1E]'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Tạo Email &amp; Mật khẩu mới</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={grantTab === 'existing-email'}
                onClick={() => {
                  setGrantTab('existing-email');
                  setFeedback(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  grantTab === 'existing-email'
                    ? 'bg-[#C8102E] text-white shadow-xs'
                    : 'text-[#71676A] hover:text-[#241D1E]'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Cấp quyền Email có sẵn</span>
              </button>
            </div>

            {grantTab === 'password' ? (
              <form
                onSubmit={handleProvisionSubmit}
                className="rounded-lg border border-[#E9E2E3] bg-[#F8F7F7] p-3.5 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Tên đăng nhập (User) *
                    </label>
                    <input
                      type="text"
                      required
                      data-testid="provision-username-input"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="vd: kido_thanhvien"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E9E2E3] text-xs text-slate-800 focus:border-[#C8102E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Tên hiển thị (tùy chọn)
                    </label>
                    <input
                      type="text"
                      data-testid="provision-displayname-input"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      placeholder="vd: Nguyễn Minh Anh"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E9E2E3] text-xs text-slate-800 focus:border-[#C8102E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Mật khẩu cấp cho User (tối thiểu 6 ký tự) *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setNewPassword(generateStrongPassword(10));
                        setShowNewPassword(true);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8102E] hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Tạo mật khẩu ngẫu nhiên
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        data-testid="provision-password-input"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Nhập mật khẩu để gửi cho cộng tác viên"
                        className="w-full pl-3 pr-9 py-2 rounded-lg bg-white border border-[#E9E2E3] text-xs font-mono text-slate-800 focus:border-[#C8102E] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((s) => !s)}
                        aria-label={showNewPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showNewPassword ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <button
                      type="submit"
                      data-testid="provision-submit-btn"
                      disabled={submitting || !newUsername.trim() || newPassword.length < 6}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D9A441] hover:bg-[#A67626] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <UserPlus className="w-3.5 h-3.5" />
                      )}
                      <span>Cấp tài khoản</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAddEmailSubmit} className="flex items-center gap-2">
                <input
                  type="email"
                  required
                  data-testid="add-editor-email-input"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Nhập Email cộng tác viên (vd: thanhvien@gmail.com)"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#E9E2E3] text-xs text-[#241D1E] focus:border-[#C8102E] focus:outline-none"
                />
                <button
                  type="submit"
                  data-testid="add-editor-submit-btn"
                  disabled={submitting || !emailInput.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D9A441] hover:bg-[#A67626] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5" />
                  )}
                  <span>Thêm Email</span>
                </button>
              </form>
            )}

            {/* Temporary Credentials Copy Card right after provisioning */}
            {lastProvisioned && (
              <div className="rounded-xl bg-[#15803D]/10 border border-[#15803D]/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#15803D]">
                    Tài khoản vừa cấp (hãy sao chép gửi ngay cho Cộng tác viên):
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyCredentials}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#15803D] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    {copiedCreds ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCreds ? 'Đã sao chép!' : 'Sao chép Email/Pass'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-white/80 rounded-lg px-3 py-2 border border-[#15803D]/20">
                  <div>
                    <span className="text-slate-500">Email: </span>
                    <span className="font-bold text-[#1E293B]">{lastProvisioned.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Pass: </span>
                    <span className="font-bold text-[#1E293B]">{lastProvisioned.password}</span>
                  </div>
                </div>
              </div>
            )}

            {feedback && (
              <p
                role="status"
                className={`text-xs font-medium px-3 py-2 rounded-lg border ${
                  feedback.ok
                    ? 'bg-[#15803D]/10 border-[#15803D]/30 text-[#15803D]'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {feedback.text}
              </p>
            )}

            {/* Authorized Users List */}
            <div className="rounded-xl border border-[#E9E2E3] divide-y divide-slate-100 max-h-48 overflow-y-auto">
              {/* Fixed Admin row */}
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-[#F8F7F7]/70">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1E293B] truncate">{ADMIN_EMAIL}</p>
                  <p className="text-[11px] text-slate-500">Toàn quyền chỉnh sửa, xuất file &amp; phân quyền</p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[#C8102E] text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
                  Admin cố định
                </span>
              </div>

              {allowedEditors.length === 0 ? (
                <div className="px-4 py-5 text-center text-xs text-slate-500">
                  Chưa có tài khoản cộng tác viên nào được cấp. Hãy tạo Email/Mật khẩu hoặc thêm
                  Email cộng tác viên phía trên.
                </div>
              ) : (
                allowedEditors.map((editor) => (
                  <div
                    key={editor.email}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white hover:bg-[#F8F7F7]/50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {editor.email}
                        </p>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 bg-[#C8102E]/10 text-[#C8102E]">
                          Email/Pass
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {editor.displayName ? `${editor.displayName} · ` : ''}
                        Quyền Cộng tác viên chỉnh sửa &amp; xuất file
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={removingEmail === editor.email}
                      onClick={() => handleRemove(editor.email)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {removingEmail === editor.email ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                      <span>Gỡ quyền</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* 3. Khởi tạo / Đồng bộ toàn bộ slide gốc lên Cloud */}
          <section className="rounded-lg border border-[#E9E2E3] p-4 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#241D1E]">
                  Đồng bộ {seedSlideCount} slide tinh gọn chuẩn lên Cloud Firestore
                </p>
                <p className="text-[11px] text-[#71676A] mt-0.5 leading-relaxed">
                  {isCloudSeeded && totalSlides !== seedSlideCount
                    ? `Cloud hiện đang chứa ${totalSlides} slide cũ. Bấm để ghi đè sạch bằng bộ ${seedSlideCount} slide mới (giữ nguyên xác thực & danh sách phân quyền cộng tác viên).`
                    : isCloudSeeded
                      ? `Bộ ${seedSlideCount} slide đã đồng bộ trên Cloud (tách riêng từng document). Bấm nếu cần khôi phục lại bộ ${seedSlideCount} slide chuẩn mà không mất phân quyền.`
                      : `Khởi tạo dữ liệu ban đầu gồm ${seedSlideCount} slide chuẩn lên Firestore để cộng tác viên bắt đầu đồng bộ realtime.`}
                </p>
              </div>

              {!confirmReseed ? (
                <button
                  type="button"
                  data-testid="seed-cloud-btn"
                  disabled={isSeedingCloud}
                  onClick={() => {
                    if (isCloudSeeded) {
                      setConfirmReseed(true);
                    } else {
                      void onSeedOriginalSlides();
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#241D1E] hover:bg-[#3A2E2B] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSeedingCloud ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CloudUpload className="w-3.5 h-3.5 text-[#E8C680]" />
                  )}
                  <span>
                    {isSeedingCloud
                      ? 'Đang đồng bộ...'
                      : isCloudSeeded
                        ? `Nạp đè ${seedSlideCount} slide chuẩn`
                        : `Khởi tạo ${seedSlideCount} slide lên Cloud`}
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      setConfirmReseed(false);
                      await onSeedOriginalSlides();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#C8102E] text-white text-xs font-bold cursor-pointer"
                  >
                    Xác nhận ghi đè ({seedSlideCount} slide)
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReseed(false)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
