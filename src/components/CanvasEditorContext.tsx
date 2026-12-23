import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { GripVertical, Maximize2, Trash2 } from 'lucide-react';
import type { BlockTransform, InlineTextStyle, SlideData } from '../types/presentation';
import type { CollaboratorPresenceRecord } from '../firebase/rbac';
import { hideSlideElement, snapToGrid } from '../utils/editorHelpers';

export interface CanvasEditorContextValue {
  canEdit: boolean;
  isEditMode: boolean;
  isLocked: boolean;
  slide: SlideData;
  activeStyleKey: string | null;
  activeSlidePeers?: CollaboratorPresenceRecord[];
  setActiveStyleKey: (key: string | null) => void;
  onUpdateSlide: (updated: SlideData) => void;
  onDraggingChange?: (dragging: boolean) => void;
  onReportActivity?: (fieldKey: string | null, customLabel?: string) => void;
}

export const CanvasEditorContext = createContext<CanvasEditorContextValue | null>(null);

export function useCanvasEditor(): CanvasEditorContextValue | null {
  return useContext(CanvasEditorContext);
}

const FONT_SIZE_SCALE: Record<NonNullable<InlineTextStyle['fontSize']>, string> = {
  sm: '0.88em',
  md: '1em',
  lg: '1.14em',
  xl: '1.28em',
};

const LIVE_TYPING_COMMIT_MS = 320;

interface EditableTextProps {
  value: string;
  onCommit: (nextValue: string) => void;
  styleKey: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
}

export const EditableText: React.FC<EditableTextProps> = ({
  value,
  onCommit,
  styleKey,
  as = 'p',
  className = '',
}) => {
  const ctx = useCanvasEditor();
  const ref = useRef<HTMLElement>(null);
  const inputTimerRef = useRef<number | null>(null);
  const lastCommittedRef = useRef<string>(value);
  const isEditing = Boolean(ctx?.isEditMode);
  const savedStyle = ctx?.slide.textStyles?.[styleKey];

  const editingPeer = ctx?.canEdit
    ? ctx.activeSlidePeers?.find((p) => p.activeField === styleKey)
    : undefined;

  useEffect(() => {
    lastCommittedRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (inputTimerRef.current !== null) {
        window.clearTimeout(inputTimerRef.current);
      }
    };
  }, []);

  // Keep DOM text synchronized when slide changes or another collaborator edits live
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el && el.textContent !== value) {
      el.textContent = value;
    }
  }, [value, ctx?.slide.id]);

  const inlineCss = {
    ...(savedStyle?.fontSize ? { fontSize: FONT_SIZE_SCALE[savedStyle.fontSize] } : {}),
    ...(savedStyle?.bold !== undefined ? { fontWeight: savedStyle.bold ? 800 : 400 } : {}),
    ...(savedStyle?.color ? { color: savedStyle.color } : {}),
    ...(savedStyle?.align ? { textAlign: savedStyle.align } : {}),
    ...(editingPeer ? { '--peer-color': editingPeer.accentColor } : {}),
  } as React.CSSProperties;

  const peerLabel = editingPeer ? `${editingPeer.displayName} đang sửa` : undefined;
  const Tag = as as React.ElementType;

  if (!isEditing) {
    return (
      <Tag className={className} style={inlineCss} data-peer-editor={peerLabel}>
        {value}
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-editable-key={styleKey}
      data-peer-editor={peerLabel}
      onFocus={() => {
        ctx?.setActiveStyleKey(styleKey);
        ctx?.onReportActivity?.(styleKey);
      }}
      onInput={(e: React.FormEvent<HTMLElement>) => {
        const nextText = (e.currentTarget.textContent ?? '').trim();
        if (!nextText) return;
        if (inputTimerRef.current !== null) {
          window.clearTimeout(inputTimerRef.current);
        }
        inputTimerRef.current = window.setTimeout(() => {
          inputTimerRef.current = null;
          if (nextText !== lastCommittedRef.current) {
            lastCommittedRef.current = nextText;
            onCommit(nextText);
          }
        }, LIVE_TYPING_COMMIT_MS);
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        if (inputTimerRef.current !== null) {
          window.clearTimeout(inputTimerRef.current);
          inputTimerRef.current = null;
        }
        const nextText = (e.currentTarget.textContent ?? '').trim();
        if (nextText !== lastCommittedRef.current && nextText.length > 0) {
          lastCommittedRef.current = nextText;
          onCommit(nextText);
        } else if (nextText.length === 0) {
          e.currentTarget.textContent = value;
        }
        ctx?.onReportActivity?.(null);
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Escape') {
          if (inputTimerRef.current !== null) {
            window.clearTimeout(inputTimerRef.current);
            inputTimerRef.current = null;
          }
          e.currentTarget.textContent = value;
          e.currentTarget.blur();
        }
      }}
      className={`${className} editable-inline cursor-text`}
      style={inlineCss}
    >
      {value}
    </Tag>
  );
};

interface DraggableResizableBoxProps {
  blockId: string;
  label?: string;
  className?: string;
  children: React.ReactNode;
}

export const DraggableResizableBox: React.FC<DraggableResizableBoxProps> = ({
  blockId,
  label = 'Khối nội dung',
  className = '',
  children,
}) => {
  const ctx = useCanvasEditor();
  const isEditMode = Boolean(ctx?.isEditMode);
  const isLocked = Boolean(ctx?.isLocked || ctx?.slide.positionsLocked);
  const isHidden = Boolean(ctx?.slide.hiddenElements?.includes(blockId));
  const saved: BlockTransform = ctx?.slide.blockTransforms?.[blockId] ?? { dx: 0, dy: 0 };

  const [liveTransform, setLiveTransform] = useState<BlockTransform | null>(null);
  const activeTransform = liveTransform ?? saved;

  if (isHidden) {
    return null;
  }

  const handleDeleteBlock = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!ctx || !ctx.isEditMode) return;
    ctx.onUpdateSlide(hideSlideElement(ctx.slide, blockId));
  };

  const editingPeer = ctx?.canEdit
    ? ctx.activeSlidePeers?.find(
        (p) =>
          p.activeField === `drag:${blockId}` ||
          p.activeField === `resize:${blockId}` ||
          p.activeField === blockId
      )
    : undefined;

  const commitTransform = (next: BlockTransform) => {
    if (!ctx) return;
    const prevTransforms = ctx.slide.blockTransforms ?? {};
    ctx.onUpdateSlide({
      ...ctx.slide,
      blockTransforms: {
        ...prevTransforms,
        [blockId]: next,
      },
    });
  };

  const startDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isEditMode || isLocked) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initDx = activeTransform.dx;
    const initDy = activeTransform.dy;
    ctx?.onDraggingChange?.(true);
    ctx?.onReportActivity?.(`drag:${blockId}`, `Đang kéo ${label}`);

    let latest: BlockTransform = { ...activeTransform };

    const onMove = (ev: PointerEvent) => {
      latest = {
        ...activeTransform,
        dx: snapToGrid(initDx + (ev.clientX - startX)),
        dy: snapToGrid(initDy + (ev.clientY - startY)),
      };
      setLiveTransform(latest);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      ctx?.onDraggingChange?.(false);
      ctx?.onReportActivity?.(null);
      setLiveTransform(null);
      commitTransform(latest);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResize = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isEditMode || isLocked) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initW = activeTransform.widthDelta ?? 0;
    const initH = activeTransform.heightDelta ?? 0;
    ctx?.onDraggingChange?.(true);
    ctx?.onReportActivity?.(`resize:${blockId}`, `Đang đổi kích thước ${label}`);

    let latest: BlockTransform = { ...activeTransform };

    const onMove = (ev: PointerEvent) => {
      latest = {
        ...activeTransform,
        widthDelta: Math.max(-180, Math.min(280, snapToGrid(initW + (ev.clientX - startX)))),
        heightDelta: Math.max(-120, Math.min(240, snapToGrid(initH + (ev.clientY - startY)))),
      };
      setLiveTransform(latest);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      ctx?.onDraggingChange?.(false);
      ctx?.onReportActivity?.(null);
      setLiveTransform(null);
      commitTransform(latest);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const hasMove = activeTransform.dx !== 0 || activeTransform.dy !== 0;
  const hasResize =
    Boolean(activeTransform.widthDelta && activeTransform.widthDelta !== 0) ||
    Boolean(activeTransform.heightDelta && activeTransform.heightDelta !== 0);

  const wrapperStyle: React.CSSProperties = {
    ...(hasMove ? { transform: `translate3d(${activeTransform.dx}px, ${activeTransform.dy}px, 0)` } : {}),
    ...(activeTransform.widthDelta
      ? { width: `calc(100% + ${activeTransform.widthDelta}px)` }
      : {}),
    ...(activeTransform.heightDelta
      ? { minHeight: `calc(100% + ${activeTransform.heightDelta}px)` }
      : {}),
    ...(liveTransform ? { zIndex: 30 } : {}),
    ...(editingPeer && !liveTransform
      ? { boxShadow: `0 0 0 2px ${editingPeer.accentColor}` }
      : {}),
  };

  return (
    <div
      data-block-id={blockId}
      style={wrapperStyle}
      className={`relative group/block ${
        isEditMode && !isLocked
          ? 'hover:ring-2 hover:ring-[#C8102E]/45 hover:ring-offset-1 rounded-2xl transition-shadow'
          : editingPeer
            ? 'rounded-2xl transition-shadow'
            : ''
      } ${liveTransform ? 'ring-2 ring-[#D99B26] shadow-lg' : ''} ${className}`}
    >
      {editingPeer && (
        <span
          data-testid="peer-block-badge"
          style={{ backgroundColor: editingPeer.accentColor }}
          className="pointer-events-none select-none absolute -top-3 right-2 z-30 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-sm whitespace-nowrap"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span>
            {editingPeer.displayName} · {editingPeer.activeLabel || 'đang chỉnh'}
          </span>
        </span>
      )}

      {children}

      {isEditMode && (
        <button
          type="button"
          onClick={handleDeleteBlock}
          aria-label={`Xóa ${label}`}
          title={`Xóa phần tử "${label}" khỏi slide (Ctrl+Z để hoàn tác)`}
          data-testid={`delete-block-${blockId}`}
          className="absolute -top-2.5 right-2 z-20 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold shadow-sm opacity-0 group-hover/block:opacity-100 focus:opacity-100 cursor-pointer transition-opacity"
        >
          <Trash2 className="w-3 h-3" />
          <span>Xóa</span>
        </button>
      )}

      {isEditMode && !isLocked && (
        <>
          <button
            type="button"
            onPointerDown={startDrag}
            aria-label={`Kéo di chuyển ${label}`}
            title={`Kéo để di chuyển ${label} (tự động căn lưới)`}
            data-testid={`drag-handle-${blockId}`}
            className="absolute -top-2.5 left-2 z-20 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#C8102E] text-white text-[10px] font-bold shadow-sm opacity-0 group-hover/block:opacity-100 focus:opacity-100 cursor-grab active:cursor-grabbing transition-opacity"
          >
            <GripVertical className="w-3 h-3" />
            <span>Kéo</span>
          </button>

          <button
            type="button"
            onPointerDown={startResize}
            aria-label={`Thay đổi kích thước ${label}`}
            title={`Kéo góc để phóng to / thu nhỏ ${label}`}
            data-testid={`resize-handle-${blockId}`}
            className="absolute -bottom-2 -right-2 z-20 w-5 h-5 rounded-md bg-[#D99B26] text-white flex items-center justify-center shadow-sm opacity-0 group-hover/block:opacity-100 focus:opacity-100 cursor-nwse-resize transition-opacity"
          >
            <Maximize2 className="w-3 h-3" />
          </button>

          {(hasMove || hasResize) && (
            <span className="pointer-events-none absolute -top-2.5 right-16 z-20 px-1.5 py-0.5 rounded bg-[#1E293B]/85 text-white font-mono text-[10px] opacity-0 group-hover/block:opacity-100">
              {activeTransform.dx},{activeTransform.dy}
            </span>
          )}
        </>
      )}
    </div>
  );
};
