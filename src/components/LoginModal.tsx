import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { FptLogo } from './FptLogo';

interface LoginModalProps {
  isOpen: boolean;
  isSigningIn: boolean;
  onLoginWithCredentials: (
    emailOrUsername: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  isSigningIn,
  onLoginWithCredentials,
  onClose,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittingForm, setSubmittingForm] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      window.setTimeout(() => emailInputRef.current?.focus(), 40);
    } else {
      setPassword('');
      setShowPassword(false);
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const busy = submittingForm || isSigningIn;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setErrorMsg(null);
    setSubmittingForm(true);
    try {
      const res = await onLoginWithCredentials(email, password);
      if (res.ok) {
        setEmail('');
        setPassword('');
        onClose();
      } else {
        setErrorMsg(res.message);
      }
    } finally {
      setSubmittingForm(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      data-testid="login-modal"
      className="fixed inset-0 z-50 bg-[#241D1E]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-xl border border-[#E9E2E3] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top KIDO Wine Crimson & Bakery Gold Accent Strip */}
        <div
          className="h-1 w-full"
          style={{
            background: 'linear-gradient(90deg, #C8102E 0%, #C8102E 58%, #D9A441 100%)',
          }}
        />

        {/* Header */}
        <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-4 border-b border-[#E9E2E3]/80">
          <div>
            <FptLogo size="sm" onDark={false} />
            <h2
              id="login-modal-title"
              className="font-display text-lg font-bold text-[#241D1E] mt-2.5"
            >
              Đăng nhập Quản trị &amp; Cộng tác
            </h2>
            <p className="text-xs text-[#71676A] mt-0.5">
              Xác thực Email &amp; Mật khẩu qua Firebase Authentication
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại đăng nhập"
            className="p-1.5 rounded-lg text-[#786862] hover:text-[#241D1E] hover:bg-[#F8F7F7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div
            data-testid="login-access-note"
            className="rounded-lg bg-[#F8F7F7] border border-[#E9E2E3] px-3.5 py-2.5 flex items-start gap-2.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[#241D1E]">
              <p className="font-semibold">
                Dành riêng cho Quản trị viên (Admin) và Cộng tác viên được phân quyền.
              </p>
              <p className="text-[#71676A] mt-0.5">
                Khách chỉ xem có thể đóng cửa sổ này để xem và thuyết trình trực tuyến mà không cần đăng nhập.
              </p>
            </div>
          </div>

          {/* Email & Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email đăng nhập
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={emailInputRef}
                  id="login-email"
                  name="email"
                  type="text"
                  inputMode="email"
                  required
                  autoComplete="username"
                  data-testid="login-username-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập Email Admin hoặc Cộng tác viên"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E9E2E3] bg-[#F8F7F7] focus:bg-white text-sm text-[#241D1E] placeholder:text-[#786862] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15 transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#3A2E2B] mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#786862] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  data-testid="login-password-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-[#E9E2E3] bg-[#F8F7F7] focus:bg-white text-sm text-[#241D1E] placeholder:text-[#786862] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15 transition-colors"
                />
                <button
                  type="button"
                  data-testid="toggle-password-visibility"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#786862] hover:text-[#241D1E] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                data-testid="login-error-alert"
                className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-start gap-2 text-xs font-medium text-red-700 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              data-testid="login-password-submit"
              disabled={busy || !email.trim() || !password}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C8102E] hover:bg-[#680B18] disabled:opacity-50 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              {submittingForm ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>{submittingForm ? 'Đang xác thực...' : 'Đăng nhập bằng Email'}</span>
            </button>
          </form>

          <p className="text-[11px] text-slate-500 text-center pt-1">
            Trình duyệt hỗ trợ lưu mật khẩu an toàn cho các lần đăng nhập tiếp theo.
          </p>
        </div>
      </div>
    </div>
  );
};
