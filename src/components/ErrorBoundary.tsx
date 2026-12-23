import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra lỗi không mong muốn trong quá trình hiển thị.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#FAF6F0] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E8E1D9] rounded-2xl shadow-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#D99B26]/15 text-[#B87D14] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-lg font-bold text-[#1E293B]">
              Phiên làm việc gặp sự cố tạm thời
            </h1>
            <p className="text-sm text-[#475569] mt-2 leading-relaxed">
              Vui lòng tải lại trang để tiếp tục trình chiếu hoặc kiểm tra quyền truy cập tài khoản.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tải lại ứng dụng</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
