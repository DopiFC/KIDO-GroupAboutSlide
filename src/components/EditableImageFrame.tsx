import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Link2, Maximize, Minimize, RotateCcw, Trash2, X } from 'lucide-react';
import type { ImageAssetKey, ImageFitMode } from '../types/presentation';
import { ALL_IMAGE_KEYS, DEFAULT_IMAGE_ASSETS } from '../data/assets';
import { compressImageFileToDataUrl } from '../utils/editorHelpers';
import { useCanvasEditor } from './CanvasEditorContext';

interface EditableImageFrameProps {
  imageKey: ImageAssetKey;
  customUrl?: string;
  caption: string;
  fit?: ImageFitMode;
  compact?: boolean;
  onReplaceImage: (key: ImageAssetKey, dataUrl: string) => void;
  onResetImage: (key: ImageAssetKey) => void;
  onChangeFit?: (fit: ImageFitMode) => void;
  onChangeAssetKey?: (key: ImageAssetKey) => void;
  onRemoveSlot?: () => void;
  className?: string;
}

export const EditableImageFrame: React.FC<EditableImageFrameProps> = ({
  imageKey,
  customUrl,
  caption,
  fit = 'cover',
  compact = false,
  onReplaceImage,
  onResetImage,
  onChangeFit,
  onChangeAssetKey,
  onRemoveSlot,
  className = '',
}) => {
  const ctx = useCanvasEditor();
  const canEditImage = ctx ? ctx.canEdit : true;
  const inputRef = useRef<HTMLInputElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [localFit, setLocalFit] = useState<ImageFitMode>(fit);

  const effectiveFit = !canEditImage || onChangeFit ? fit : localFit;
  const defaultAsset = DEFAULT_IMAGE_ASSETS[imageKey] ?? DEFAULT_IMAGE_ASSETS.campus;
  const resolvedSrc = customUrl || defaultAsset.src;

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canEditImage) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 720, 0.72, 175_000);
      setImgFailed(false);
      onReplaceImage(imageKey, dataUrl);
      setMenuOpen(false);
    } catch {
      // Ignore read errors
    }
    e.target.value = '';
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditImage) return;
    const cleaned = urlDraft.trim();
    if (!cleaned || !/^https?:\/\/|^data:image\//i.test(cleaned)) return;
    setImgFailed(false);
    onReplaceImage(imageKey, cleaned);
    setUrlDraft('');
    setMenuOpen(false);
  };

  const toggleFit = () => {
    if (!canEditImage) return;
    const nextFit: ImageFitMode = effectiveFit === 'cover' ? 'contain' : 'cover';
    if (onChangeFit) onChangeFit(nextFit);
    else setLocalFit(nextFit);
  };

  return (
    <figure className={`flex flex-col h-full min-h-0 ${className}`}>
      <div
        className={`relative flex-1 min-h-0 ${
          compact ? 'min-h-[92px]' : 'min-h-[180px]'
        } rounded-2xl overflow-hidden bg-[#FAF6F0] border border-[#E8E1D9] shadow-xs group`}
      >
        {canEditImage ? (
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={`Tùy chỉnh hình ảnh: ${defaultAsset.title}`}
            className="relative block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] focus-visible:ring-offset-2 cursor-pointer"
          >
            {!imgFailed ? (
              <img
                src={resolvedSrc}
                alt={defaultAsset.alt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`absolute inset-0 w-full h-full ${
                  effectiveFit === 'contain' ? 'object-contain bg-[#FFFDF9] p-1.5' : 'object-cover'
                } transition-transform duration-300 ease-out group-hover:scale-[1.02]`}
              />
            ) : (
              <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#5C3A21] via-[#C8102E] to-[#D99B26] text-white">
                <ImagePlus className="w-8 h-8 mb-2 opacity-85" />
                <p className="font-display font-semibold text-sm">{defaultAsset.title}</p>
                <p className="text-xs text-white/80 mt-1">Nhấp để chọn ảnh hoặc dán link</p>
              </div>
            )}

            {/* Subtle hover upload prompt (Editors & Admin only) */}
            {!menuOpen && (
              <div className="absolute inset-0 bg-[#2A1810]/0 group-hover:bg-[#2A1810]/35 transition-colors duration-200 flex items-end justify-between p-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 text-[#1E293B] text-xs font-semibold shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                  <ImagePlus className="w-3.5 h-3.5 text-[#C8102E]" />
                  {compact ? 'Đổi ảnh' : 'Tải ảnh / Dán link / Tỷ lệ'}
                </span>
              </div>
            )}
          </button>
        ) : (
          <div
            className="relative block w-full h-full select-none"
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          >
            {!imgFailed ? (
              <img
                src={resolvedSrc}
                alt={defaultAsset.alt}
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`absolute inset-0 w-full h-full pointer-events-none select-none ${
                  effectiveFit === 'contain' ? 'object-contain bg-[#FFFDF9] p-1.5' : 'object-cover'
                }`}
              />
            ) : (
              <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#5C3A21] via-[#C8102E] to-[#D99B26] text-white">
                <p className="font-display font-semibold text-sm">{defaultAsset.title}</p>
              </div>
            )}
          </div>
        )}

        {/* Direct Image Action Popover (Upload, Paste URL, Cover/Contain, KIDO Gallery, Delete) */}
        {canEditImage && menuOpen && (
          <div
            role="dialog"
            aria-label="Tùy chọn khung hình ảnh"
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-2 z-20 rounded-xl bg-white/98 backdrop-blur-md border border-[#E8E1D9] shadow-xl p-3 flex flex-col justify-between gap-2 overflow-y-auto text-slate-800"
          >
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
              <span className="text-xs font-bold text-[#1E293B] truncate">
                Tùy chỉnh khung ảnh
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Đóng tùy chọn ảnh"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs font-semibold cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Tải từ máy
              </button>

              <button
                type="button"
                onClick={toggleFit}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#F3ECE2] text-[#5C3A21] text-xs font-semibold cursor-pointer"
              >
                {effectiveFit === 'cover' ? (
                  <Minimize className="w-3.5 h-3.5" />
                ) : (
                  <Maximize className="w-3.5 h-3.5" />
                )}
                {effectiveFit === 'cover' ? 'Cover' : 'Contain'}
              </button>

              {customUrl && (
                <button
                  type="button"
                  onClick={() => {
                    onResetImage(imageKey);
                    setImgFailed(false);
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Mặc định
                </button>
              )}

              {onRemoveSlot && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onRemoveSlot();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa khung
                </button>
              )}
            </div>

            {/* Paste Image URL */}
            <form onSubmit={handleApplyUrl} className="flex items-center gap-1.5">
              <div className="relative flex-1 min-w-0">
                <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="Dán link ảnh https://..."
                  aria-label="Dán đường dẫn ảnh"
                  className="w-full pl-7 pr-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:border-[#C8102E] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-[#D99B26] hover:bg-[#B87D14] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Áp dụng
              </button>
            </form>

            {/* Quick pick from built-in KIDO bakery QC photos */}
            {onChangeAssetKey && (
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1">
                  Hoặc chọn nhanh ảnh chủ đề KIDO:
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {ALL_IMAGE_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        onChangeAssetKey(key);
                        setImgFailed(false);
                        setMenuOpen(false);
                      }}
                      title={DEFAULT_IMAGE_ASSETS[key].title}
                      className={`h-9 rounded-md overflow-hidden border-2 cursor-pointer transition-all ${
                        key === imageKey ? 'border-[#C8102E]' : 'border-transparent hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={DEFAULT_IMAGE_ASSETS[key].src}
                        alt={DEFAULT_IMAGE_ASSETS[key].title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />
      </div>
      {caption && !compact && (
        <figcaption className="mt-2 text-xs text-slate-500 leading-snug line-clamp-2">
          {canEditImage
            ? caption
            : caption.replace(/\s*[–—-]\s*Nhấp vào ảnh.*$/i, '').trim()}
        </figcaption>
      )}
    </figure>
  );
};
