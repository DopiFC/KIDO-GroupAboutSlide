import React, { useRef, useState } from 'react';
import { Film, Link2, Sparkles, Upload, X } from 'lucide-react';
import type { ExecutiveIconKey, FreeformBlock } from '../types/presentation';
import {
  EXECUTIVE_ICON_CATALOG,
  ExecutiveIcon,
  FPT_ICON_COLORS,
} from './ExecutiveIcons';
import { createGifFreeformBlock, createIconFreeformBlock } from '../utils/editorHelpers';

interface IconGifPickerModalProps {
  isOpen: boolean;
  onInsertBlock: (block: FreeformBlock) => void;
  onClose: () => void;
}

const MAX_GIF_BYTES = 550 * 1024; // 550KB raw (~733KB base64) so Firestore 1MB doc limit is never exceeded

export const IconGifPickerModal: React.FC<IconGifPickerModalProps> = ({
  isOpen,
  onInsertBlock,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'icons' | 'gif'>('icons');
  const [selectedIcon, setSelectedIcon] = useState<ExecutiveIconKey>('growth-trend');
  const [selectedColor, setSelectedColor] = useState<string>('#C8102E');
  const [iconAnimated, setIconAnimated] = useState<boolean>(true);
  const [iconLabel, setIconLabel] = useState<string>('');

  const [gifUrl, setGifUrl] = useState<string>('');
  const [gifCaption, setGifCaption] = useState<string>('');
  const [gifError, setGifError] = useState<string | null>(null);
  const gifInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleInsertIcon = () => {
    const meta = EXECUTIVE_ICON_CATALOG.find((i) => i.key === selectedIcon);
    const block = createIconFreeformBlock({
      iconKey: selectedIcon,
      iconColor: selectedColor,
      iconAnimated,
      iconLabel: iconLabel.trim() || meta?.label || '',
    });
    onInsertBlock(block);
    onClose();
  };

  const handleGifFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGifError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_GIF_BYTES) {
      setGifError('File GIF/WebP vượt quá 550 KB (giới hạn đồng bộ Cloud). Hãy chọn file gọn hơn hoặc dán link URL GIF.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setGifUrl(reader.result);
        if (!gifCaption.trim()) {
          setGifCaption(file.name.replace(/\.[^.]+$/, ''));
        }
      }
    };
    reader.onerror = () => setGifError('Không thể đọc file GIF/WebP đã chọn.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleInsertGif = () => {
    const trimmed = gifUrl.trim();
    if (!trimmed) {
      setGifError('Vui lòng tải lên file .gif/.webp hoặc dán đường dẫn URL GIF hợp lệ.');
      return;
    }
    if (!/^data:image\//i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
      setGifError('Đường dẫn GIF phải bắt đầu bằng https:// hoặc được tải trực tiếp từ máy tính.');
      return;
    }
    const block = createGifFreeformBlock({
      gifUrl: trimmed,
      imageCaption: gifCaption.trim(),
    });
    onInsertBlock(block);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chèn Icon động & GIF KIDO"
      data-testid="icon-gif-picker-modal"
      className="fixed inset-0 z-50 bg-[#2A1810]/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#E8E1D9] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FFFDF9] border-b border-[#E8E1D9] text-[#1E293B] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#C8102E]/10 border border-[#C8102E]/25 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#C8102E]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base">Chèn Icon động &amp; GIF KIDO</h2>
              <p className="text-xs text-slate-500">
                Thư viện Icon SVG chuẩn doanh nghiệp &amp; chèn GIF động kéo thả tự do
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chèn Icon và GIF"
            className="p-2 rounded-lg text-slate-500 hover:text-[#1E293B] hover:bg-[#FAF6F0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2 Tabs */}
        <div className="px-6 pt-4 pb-0 border-b border-[#E8E1D9] flex items-center gap-2 bg-[#FAF6F0]">
          <button
            type="button"
            data-testid="tab-executive-icons"
            onClick={() => setActiveTab('icons')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'icons'
                ? 'border-[#C8102E] text-[#C8102E] bg-white rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-[#1E293B]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Icon Doanh nghiệp KIDO (10 mẫu)</span>
          </button>
          <button
            type="button"
            data-testid="tab-gif-upload"
            onClick={() => setActiveTab('gif')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'gif'
                ? 'border-[#D99B26] text-[#B87D14] bg-white rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-[#1E293B]'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Tải lên GIF / WebP hoặc URL</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'icons' ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {EXECUTIVE_ICON_CATALOG.map((item) => {
                  const isActive = selectedIcon === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-testid={`pick-icon-${item.key}`}
                      onClick={() => {
                        setSelectedIcon(item.key);
                        setSelectedColor(item.defaultColor);
                      }}
                      title={item.description}
                      className={`p-3 rounded-xl border text-center flex flex-col items-center gap-2 transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#C8102E] bg-[#C8102E]/[0.06] ring-2 ring-[#C8102E]/20'
                          : 'border-[#E8E1D9] bg-white hover:border-[#D99B26]/60 hover:bg-[#FAF6F0]/60'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] flex items-center justify-center">
                        <ExecutiveIcon
                          iconKey={item.key}
                          color={isActive ? selectedColor : item.defaultColor}
                          size={26}
                          animated={iconAnimated}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#1E293B] leading-tight">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Customization Bar */}
              <div className="rounded-xl bg-[#FAF6F0] border border-[#E8E1D9] p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-4">
                  <p className="text-[11px] font-bold text-slate-600 mb-2">Màu thương hiệu KIDO</p>
                  <div className="flex items-center gap-2">
                    {FPT_ICON_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setSelectedColor(c.hex)}
                        title={c.label}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                          selectedColor === c.hex
                            ? 'ring-2 ring-offset-2 ring-[#D99B26] scale-110'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <p className="text-[11px] font-bold text-slate-600 mb-2">Hiệu ứng</p>
                  <button
                    type="button"
                    onClick={() => setIconAnimated((v) => !v)}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      iconAnimated
                        ? 'bg-[#15803D]/12 border-[#15803D] text-[#15803D]'
                        : 'bg-white border-slate-300 text-slate-600'
                    }`}
                  >
                    {iconAnimated ? 'Đang bật (Động)' : 'Tĩnh (Static)'}
                  </button>
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                    Nhãn ngắn kèm icon (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={iconLabel}
                    onChange={(e) => setIconLabel(e.target.value)}
                    placeholder="VD: Kiểm soát HACCP / ISO 22000..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-[#1E293B] focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-slate-500">
                  Khi xuất PDF/PPTX, Icon động tự động giữ khung hình vector sắc nét không bị mờ.
                </p>
                <button
                  type="button"
                  data-testid="confirm-insert-icon-btn"
                  onClick={handleInsertIcon}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Chèn Icon vào Slide</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Upload local GIF / WebP */}
                <div className="rounded-xl border-2 border-dashed border-[#C8102E]/35 bg-[#FAF6F0]/70 p-4 flex flex-col items-center justify-center text-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E8E1D9] flex items-center justify-center">
                    <Upload className="w-5 h-5 text-[#C8102E]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1E293B]">Tải file .GIF / .WebP từ máy</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Tối đa 550 KB · Tự động đồng bộ Firebase
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => gifInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs font-semibold cursor-pointer"
                  >
                    Chọn file GIF / WebP
                  </button>
                  <input
                    ref={gifInputRef}
                    type="file"
                    accept="image/gif,image/webp,image/png"
                    onChange={handleGifFileChange}
                    className="hidden"
                  />
                </div>

                {/* Paste GIF URL */}
                <div className="rounded-xl border border-[#E8E1D9] bg-white p-4 space-y-3">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#1E293B] mb-1.5">
                      <Link2 className="w-3.5 h-3.5 text-[#C8102E]" />
                      <span>Hoặc dán đường dẫn URL GIF / WebP</span>
                    </label>
                    <input
                      type="url"
                      data-testid="gif-url-input"
                      value={gifUrl.startsWith('data:') ? '' : gifUrl}
                      onChange={(e) => {
                        setGifError(null);
                        setGifUrl(e.target.value);
                      }}
                      placeholder="https://media.giphy.com/.../animation.gif"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-[#1E293B] focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Chú thích nhỏ (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={gifCaption}
                      onChange={(e) => setGifCaption(e.target.value)}
                      placeholder="VD: Minh họa quy trình đóng gói"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-[#1E293B] focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                </div>
              </div>

              {/* Preview */}
              {gifUrl && (
                <div className="rounded-xl bg-[#FAF6F0] border border-[#E8E1D9] p-3 flex items-center gap-4">
                  <div className="w-24 h-20 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={gifUrl}
                      alt={gifCaption || 'Xem trước GIF'}
                      crossOrigin="anonymous"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1E293B]">Xem trước GIF đã sẵn sàng</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {gifUrl.startsWith('data:') ? 'Ảnh GIF/WebP đã tải từ máy tính' : gifUrl}
                    </p>
                  </div>
                </div>
              )}

              {gifError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-medium text-red-700"
                >
                  {gifError}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-slate-500">
                  Khi xuất PDF/PPTX, khung hình đại diện của GIF được chụp sắc nét mà không bị khoảng trắng.
                </p>
                <button
                  type="button"
                  data-testid="confirm-insert-gif-btn"
                  onClick={handleInsertGif}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99B26] hover:bg-[#B87D14] text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
                >
                  <Film className="w-4 h-4" />
                  <span>Chèn GIF vào Slide</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
