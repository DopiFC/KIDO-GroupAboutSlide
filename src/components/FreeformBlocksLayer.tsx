import React, { useEffect, useRef, useState } from 'react';
import { GripVertical, Maximize2, Pencil, Plus, Minus, Trash2 } from 'lucide-react';
import type {
  ChartKind,
  FreeformBlock,
  FreeformTableData,
  ImageAssetKey,
  SlideData,
} from '../types/presentation';
import type { CollaboratorPresenceRecord } from '../firebase/rbac';
import { snapToGrid } from '../utils/editorHelpers';
import { AnimatedChart } from './AnimatedChart';
import { EditableImageFrame } from './EditableImageFrame';
import { ExecutiveIcon } from './ExecutiveIcons';

interface FreeformBlocksLayerProps {
  slide: SlideData;
  isEditMode: boolean;
  isLocked: boolean;
  canEdit?: boolean;
  activeSlidePeers?: CollaboratorPresenceRecord[];
  customImages: Partial<Record<ImageAssetKey, string>>;
  onUpdateSlide?: (updated: SlideData) => void;
  onReplaceImage: (key: ImageAssetKey, dataUrl: string) => void;
  onResetImage: (key: ImageAssetKey) => void;
  onDraggingChange?: (dragging: boolean) => void;
  onReportActivity?: (fieldKey: string | null, customLabel?: string) => void;
}

const CHART_KIND_OPTIONS: { kind: ChartKind; label: string }[] = [
  { kind: 'grouped-bar', label: 'Cột nhóm' },
  { kind: 'line', label: 'Đường xu hướng' },
  { kind: 'donut', label: 'Donut tỷ trọng' },
  { kind: 'horizontal-bar', label: 'Cột ngang' },
  { kind: 'waterfall', label: 'Thác nước' },
];

const SERIES_COLORS = ['#C8102E', '#D9A441', '#15803D', '#8F1026'] as const;

export const FreeformBlocksLayer: React.FC<FreeformBlocksLayerProps> = ({
  slide,
  isEditMode,
  isLocked,
  canEdit = false,
  activeSlidePeers = [],
  customImages,
  onUpdateSlide,
  onDraggingChange,
  onReportActivity,
}) => {
  const blocks = slide.freeBlocks ?? [];
  const [liveBlock, setLiveBlock] = useState<FreeformBlock | null>(null);
  const [editingChartId, setEditingChartId] = useState<string | null>(null);
  const textTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = textTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    if (!isEditMode) setEditingChartId(null);
  }, [isEditMode, slide.id]);

  if (blocks.length === 0) return null;

  const updateBlock = (nextBlock: FreeformBlock) => {
    if (!canEdit || !onUpdateSlide) return;
    const nextBlocks = blocks.map((b) => (b.id === nextBlock.id ? nextBlock : b));
    onUpdateSlide({ ...slide, freeBlocks: nextBlocks });
  };

  const removeBlock = (id: string) => {
    if (!canEdit || !onUpdateSlide) return;
    if (editingChartId === id) setEditingChartId(null);
    const nextBlocks = blocks.filter((b) => b.id !== id);
    onUpdateSlide({ ...slide, freeBlocks: nextBlocks });
  };

  const updateTableData = (block: FreeformBlock, tableData: FreeformTableData) => {
    updateBlock({ ...block, tableData });
  };

  const scheduleDebouncedCommit = (timerKey: string, commitFn: () => void) => {
    const prev = textTimersRef.current.get(timerKey);
    if (prev !== undefined) window.clearTimeout(prev);
    const tId = window.setTimeout(() => {
      textTimersRef.current.delete(timerKey);
      commitFn();
    }, 320);
    textTimersRef.current.set(timerKey, tId);
  };

  const clearDebouncedCommit = (timerKey: string) => {
    const prev = textTimersRef.current.get(timerKey);
    if (prev !== undefined) {
      window.clearTimeout(prev);
      textTimersRef.current.delete(timerKey);
    }
  };

  const startDrag = (block: FreeformBlock, e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isEditMode || isLocked) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    onDraggingChange?.(true);
    onReportActivity?.(`drag:free:${block.id}`, 'Đang kéo khối tự do');
    let latest = { ...block };

    const onMove = (ev: PointerEvent) => {
      latest = {
        ...block,
        x: Math.max(0, snapToGrid(block.x + (ev.clientX - startX))),
        y: Math.max(0, snapToGrid(block.y + (ev.clientY - startY))),
      };
      setLiveBlock(latest);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      onDraggingChange?.(false);
      onReportActivity?.(null);
      setLiveBlock(null);
      updateBlock(latest);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResize = (block: FreeformBlock, e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isEditMode || isLocked) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    onDraggingChange?.(true);
    onReportActivity?.(`resize:free:${block.id}`, 'Đang đổi kích thước khối tự do');
    let latest = { ...block };
    const minW = block.kind === 'icon' || block.kind === 'gif' ? 108 : block.kind === 'table' ? 320 : 180;
    const minH = block.kind === 'icon' || block.kind === 'gif' ? 96 : block.kind === 'table' ? 140 : 84;

    const onMove = (ev: PointerEvent) => {
      latest = {
        ...block,
        width: Math.max(minW, Math.min(1180, snapToGrid(block.width + (ev.clientX - startX)))),
        height: Math.max(minH, Math.min(620, snapToGrid(block.height + (ev.clientY - startY)))),
      };
      setLiveBlock(latest);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      onDraggingChange?.(false);
      onReportActivity?.(null);
      setLiveBlock(null);
      updateBlock(latest);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      {blocks.map((rawBlock) => {
        const block = liveBlock?.id === rawBlock.id ? liveBlock : rawBlock;
        const editingPeer = canEdit
          ? activeSlidePeers.find(
              (p) =>
                p.activeField === `free:${block.id}` ||
                p.activeField === `drag:free:${block.id}` ||
                p.activeField === `resize:free:${block.id}`
            )
          : undefined;

        const kindLabel =
          block.kind === 'text'
            ? 'Ô văn bản'
            : block.kind === 'image'
              ? 'Khung ảnh'
              : block.kind === 'icon'
                ? 'Icon KIDO'
                : block.kind === 'gif'
                  ? 'Ảnh GIF động'
                  : block.kind === 'table'
                    ? 'Bảng dữ liệu'
                    : 'Biểu đồ';

        const isEditingThisChart = isEditMode && block.kind === 'chart' && editingChartId === block.id;

        return (
          <div
            key={block.id}
            data-testid={`free-block-${block.kind}`}
            data-export-freeblock={block.id}
            onContextMenu={(e) => {
              if (!canEdit) e.preventDefault();
            }}
            style={{
              left: block.x,
              top: block.y,
              width: block.width,
              height: block.height,
              ...(editingPeer ? { boxShadow: `0 0 0 2px ${editingPeer.accentColor}` } : {}),
            }}
            className={`pointer-events-auto absolute rounded-2xl bg-white/97 backdrop-blur-xs border shadow-md flex flex-col ${
              isEditMode
                ? 'border-[#C8102E]/55 ring-2 ring-[#C8102E]/15'
                : 'border-[#E9E2E3]'
            }`}
          >
            {editingPeer && (
              <span
                style={{ backgroundColor: editingPeer.accentColor }}
                className="pointer-events-none select-none absolute -top-5 left-2 z-30 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-sm whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>
                  {editingPeer.displayName} · {editingPeer.activeLabel || 'đang sửa'}
                </span>
              </span>
            )}

            {isEditMode && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1 bg-[#8F1026] text-white rounded-t-2xl text-[11px] shrink-0">
                <button
                  type="button"
                  disabled={isLocked}
                  onPointerDown={(e) => startDrag(block, e)}
                  aria-label="Kéo khối tự do"
                  className="inline-flex items-center gap-1 font-semibold cursor-grab active:cursor-grabbing disabled:opacity-50 shrink-0"
                >
                  <GripVertical className="w-3.5 h-3.5 text-[#F3C669]" />
                  <span>{kindLabel}</span>
                </button>

                {/* Inline Table Row/Col Controls */}
                {block.kind === 'table' && block.tableData && (
                  <div className="flex items-center gap-1 ml-auto mr-1">
                    <button
                      type="button"
                      data-testid="table-add-row-btn"
                      onClick={() => {
                        const td = block.tableData!;
                        const nextRowIdx = td.rows.length + 1;
                        const newRow = td.headers.map((h, ci) =>
                          ci === 0 && /^stt$/i.test(h.trim()) ? String(nextRowIdx) : ''
                        );
                        updateTableData(block, { ...td, rows: [...td.rows, newRow] });
                      }}
                      title="Thêm hàng mới"
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[10px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      Hàng
                    </button>
                    <button
                      type="button"
                      disabled={block.tableData.rows.length <= 1}
                      onClick={() => {
                        const td = block.tableData!;
                        if (td.rows.length <= 1) return;
                        updateTableData(block, { ...td, rows: td.rows.slice(0, -1) });
                      }}
                      title="Xóa hàng cuối"
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/25 disabled:opacity-35 text-[10px] font-semibold cursor-pointer"
                    >
                      <Minus className="w-2.5 h-2.5" />
                      Hàng
                    </button>
                    <button
                      type="button"
                      data-testid="table-add-col-btn"
                      onClick={() => {
                        const td = block.tableData!;
                        const nextHeaders = [...td.headers, `Cột ${td.headers.length + 1}`];
                        const nextRows = td.rows.map((r) => [...r, '']);
                        updateTableData(block, { ...td, headers: nextHeaders, rows: nextRows });
                      }}
                      title="Thêm cột mới"
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[10px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      Cột
                    </button>
                    <button
                      type="button"
                      disabled={block.tableData.headers.length <= 2}
                      onClick={() => {
                        const td = block.tableData!;
                        if (td.headers.length <= 2) return;
                        updateTableData(block, {
                          ...td,
                          headers: td.headers.slice(0, -1),
                          rows: td.rows.map((r) => r.slice(0, -1)),
                        });
                      }}
                      title="Xóa cột cuối"
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/25 disabled:opacity-35 text-[10px] font-semibold cursor-pointer"
                    >
                      <Minus className="w-2.5 h-2.5" />
                      Cột
                    </button>
                  </div>
                )}

                {/* Inline Chart Data Editor Toggle */}
                {block.kind === 'chart' && block.chartConfig && (
                  <button
                    type="button"
                    data-testid="free-chart-edit-data-btn"
                    onClick={() =>
                      setEditingChartId((cur) => (cur === block.id ? null : block.id))
                    }
                    className={`ml-auto mr-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                      isEditingThisChart
                        ? 'bg-[#D9A441] text-white'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    <Pencil className="w-2.5 h-2.5" />
                    <span>{isEditingThisChart ? 'Xem biểu đồ' : 'Sửa số liệu'}</span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid={`delete-free-block-${block.id}`}
                  onClick={() => removeBlock(block.id)}
                  aria-label="Xóa khối này"
                  title="Xóa phần tử này (Ctrl+Z để hoàn tác)"
                  className="p-0.5 rounded hover:bg-red-500/80 text-white/80 hover:text-white cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex-1 min-h-0 p-3 overflow-auto flex flex-col">
              {block.kind === 'text' &&
                (isEditMode ? (
                  <div
                    contentEditable
                    suppressContentEditableWarning
                    spellCheck={false}
                    onFocus={() => onReportActivity?.(`free:${block.id}`, 'Đang gõ ô văn bản tự do')}
                    onInput={(e) => {
                      const txt = (e.currentTarget.textContent ?? '').trim();
                      if (!txt) return;
                      scheduleDebouncedCommit(`text:${block.id}`, () => {
                        if (txt !== block.text) {
                          updateBlock({ ...block, text: txt });
                        }
                      });
                    }}
                    onBlur={(e) => {
                      clearDebouncedCommit(`text:${block.id}`);
                      const txt = (e.currentTarget.textContent ?? '').trim();
                      if (txt && txt !== block.text) {
                        updateBlock({ ...block, text: txt });
                      }
                      onReportActivity?.(null);
                    }}
                    style={{
                      color: block.textStyle?.color ?? '#1E293B',
                      fontWeight: block.textStyle?.bold ? 700 : 500,
                      textAlign: block.textStyle?.align ?? 'left',
                    }}
                    className="w-full h-full text-base leading-relaxed outline-none cursor-text"
                  >
                    {block.text}
                  </div>
                ) : (
                  <div
                    style={{
                      color: block.textStyle?.color ?? '#1E293B',
                      fontWeight: block.textStyle?.bold ? 700 : 500,
                      textAlign: block.textStyle?.align ?? 'left',
                    }}
                    className="w-full h-full text-base leading-relaxed whitespace-pre-wrap"
                  >
                    {block.text}
                  </div>
                ))}

              {block.kind === 'image' && (
                <EditableImageFrame
                  imageKey={block.imageKey ?? 'boardroom'}
                  customUrl={
                    block.customImageUrl !== undefined
                      ? block.customImageUrl
                      : block.imageKey
                        ? customImages[block.imageKey]
                        : undefined
                  }
                  caption={block.imageCaption ?? ''}
                  fit={block.imageFit ?? 'cover'}
                  compact
                  onReplaceImage={(_, dataUrl) =>
                    updateBlock({ ...block, customImageUrl: dataUrl })
                  }
                  onResetImage={() => {
                    updateBlock({ ...block, customImageUrl: '' });
                  }}
                  onChangeFit={(fit) => updateBlock({ ...block, imageFit: fit })}
                  onChangeAssetKey={(imageKey) =>
                    updateBlock({ ...block, imageKey, customImageUrl: '' })
                  }
                  onRemoveSlot={isEditMode ? () => removeBlock(block.id) : undefined}
                />
              )}

              {block.kind === 'table' && block.tableData && (
                <div className="flex-1 min-h-0 flex flex-col gap-2">
                  {(block.tableData.title || isEditMode) &&
                    (isEditMode ? (
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        spellCheck={false}
                        onFocus={() =>
                          onReportActivity?.(`free:${block.id}`, 'Đang sửa tiêu đề bảng')
                        }
                        onInput={(e) => {
                          const title = (e.currentTarget.textContent ?? '').trim();
                          scheduleDebouncedCommit(`tbl-title:${block.id}`, () => {
                            if (title !== (block.tableData?.title ?? '')) {
                              updateTableData(block, { ...block.tableData!, title });
                            }
                          });
                        }}
                        onBlur={(e) => {
                          clearDebouncedCommit(`tbl-title:${block.id}`);
                          const title = (e.currentTarget.textContent ?? '').trim();
                          if (title !== (block.tableData?.title ?? '')) {
                            updateTableData(block, { ...block.tableData!, title });
                          }
                          onReportActivity?.(null);
                        }}
                        className="font-display font-bold text-sm text-[#1E293B] outline-none px-1 cursor-text"
                      >
                        {block.tableData.title || 'Tiêu đề bảng'}
                      </div>
                    ) : (
                      <div className="font-display font-bold text-sm text-[#1E293B] px-1">
                        {block.tableData.title}
                      </div>
                    ))}

                  <div className="flex-1 min-h-0 overflow-auto rounded-xl border border-[#C8102E]/25">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#C8102E] text-white">
                          {block.tableData.headers.map((header, colIdx) => (
                            <th
                              key={`th-${colIdx}`}
                              className="px-2.5 py-2 text-left font-bold border-r border-white/15 last:border-r-0 whitespace-nowrap"
                            >
                              {isEditMode ? (
                                <div
                                  contentEditable
                                  suppressContentEditableWarning
                                  spellCheck={false}
                                  onFocus={() =>
                                    onReportActivity?.(
                                      `free:${block.id}`,
                                      'Đang sửa tiêu đề cột bảng'
                                    )
                                  }
                                  onInput={(e) => {
                                    const nextVal = (e.currentTarget.textContent ?? '').trim();
                                    scheduleDebouncedCommit(`tbl-h:${block.id}:${colIdx}`, () => {
                                      if (nextVal !== header) {
                                        const headers = block.tableData!.headers.map((h, i) =>
                                          i === colIdx ? nextVal : h
                                        );
                                        updateTableData(block, { ...block.tableData!, headers });
                                      }
                                    });
                                  }}
                                  onBlur={(e) => {
                                    clearDebouncedCommit(`tbl-h:${block.id}:${colIdx}`);
                                    const nextVal = (e.currentTarget.textContent ?? '').trim();
                                    if (nextVal !== header) {
                                      const headers = block.tableData!.headers.map((h, i) =>
                                        i === colIdx ? nextVal : h
                                      );
                                      updateTableData(block, { ...block.tableData!, headers });
                                    }
                                    onReportActivity?.(null);
                                  }}
                                  className="outline-none min-w-[28px] cursor-text"
                                >
                                  {header}
                                </div>
                              ) : (
                                <div className="min-w-[28px]">{header}</div>
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {block.tableData.rows.map((row, rowIdx) => (
                          <tr
                            key={`tr-${rowIdx}`}
                            className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-[#F8F7F7]/90'}
                          >
                            {block.tableData!.headers.map((_, colIdx) => {
                              const cellVal = row[colIdx] ?? '';
                              const commitCell = (nextVal: string) => {
                                if (nextVal === cellVal) return;
                                const nextRows = block.tableData!.rows.map((r, rI) => {
                                  if (rI !== rowIdx) return r;
                                  const padded = [...r];
                                  while (padded.length < block.tableData!.headers.length) {
                                    padded.push('');
                                  }
                                  padded[colIdx] = nextVal;
                                  return padded;
                                });
                                updateTableData(block, { ...block.tableData!, rows: nextRows });
                              };
                              return (
                                <td
                                  key={`td-${rowIdx}-${colIdx}`}
                                  className={`px-2.5 py-1.5 border-r border-[#E9E2E3]/80 last:border-r-0 align-top text-slate-800 ${
                                    colIdx === 0 ? 'font-mono font-semibold text-[#1E293B] w-10' : ''
                                  } ${colIdx === 2 ? 'font-mono tabular-nums' : ''}`}
                                >
                                  {isEditMode ? (
                                    <div
                                      contentEditable
                                      suppressContentEditableWarning
                                      spellCheck={false}
                                      onFocus={() =>
                                        onReportActivity?.(
                                          `free:${block.id}`,
                                          'Đang nhập dữ liệu bảng'
                                        )
                                      }
                                      onInput={(e) => {
                                        const nextVal = (e.currentTarget.textContent ?? '').trim();
                                        scheduleDebouncedCommit(
                                          `tbl-c:${block.id}:${rowIdx}:${colIdx}`,
                                          () => commitCell(nextVal)
                                        );
                                      }}
                                      onBlur={(e) => {
                                        clearDebouncedCommit(
                                          `tbl-c:${block.id}:${rowIdx}:${colIdx}`
                                        );
                                        const nextVal = (e.currentTarget.textContent ?? '').trim();
                                        commitCell(nextVal);
                                        onReportActivity?.(null);
                                      }}
                                      className="outline-none min-h-[18px] leading-snug cursor-text focus:bg-red-50/70 rounded px-0.5"
                                    >
                                      {cellVal}
                                    </div>
                                  ) : (
                                    <div className="min-h-[18px] leading-snug">{cellVal}</div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {block.kind === 'chart' && block.chartConfig && (
                isEditingThisChart ? (
                  <div className="flex-1 min-h-0 flex flex-col gap-2 text-xs overflow-auto">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1 font-semibold text-[#1E293B]">
                        <span>Loại:</span>
                        <select
                          value={block.chartConfig.kind}
                          onChange={(e) =>
                            updateBlock({
                              ...block,
                              chartConfig: {
                                ...block.chartConfig!,
                                kind: e.target.value as ChartKind,
                              },
                            })
                          }
                          className="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
                        >
                          {CHART_KIND_OPTIONS.map((opt) => (
                            <option key={opt.kind} value={opt.kind}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex items-center gap-1 font-semibold text-[#1E293B]">
                        <span>Đơn vị:</span>
                        <input
                          type="text"
                          value={block.chartConfig.yAxisUnit}
                          onChange={(e) =>
                            updateBlock({
                              ...block,
                              chartConfig: {
                                ...block.chartConfig!,
                                yAxisUnit: e.target.value,
                              },
                            })
                          }
                          className="w-24 px-2 py-1 rounded border border-slate-300 text-xs"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const cfg = block.chartConfig!;
                          const nextLabels = [...cfg.labels, `Mốc ${cfg.labels.length + 1}`];
                          const nextSeries = cfg.series.map((s) => ({
                            ...s,
                            values: [...s.values, 0],
                          }));
                          updateBlock({
                            ...block,
                            chartConfig: { ...cfg, labels: nextLabels, series: nextSeries },
                          });
                        }}
                        className="px-2 py-1 rounded bg-[#C8102E]/10 text-[#C8102E] font-semibold hover:bg-[#C8102E]/20 cursor-pointer"
                      >
                        + Mốc
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const cfg = block.chartConfig!;
                          const color = SERIES_COLORS[cfg.series.length % SERIES_COLORS.length];
                          const nextSeries = [
                            ...cfg.series,
                            {
                              name: `Chuỗi ${cfg.series.length + 1}`,
                              color,
                              values: cfg.labels.map(() => 0),
                              unit: cfg.yAxisUnit,
                            },
                          ];
                          updateBlock({
                            ...block,
                            chartConfig: { ...cfg, series: nextSeries },
                          });
                        }}
                        className="px-2 py-1 rounded bg-[#15803D]/10 text-[#15803D] font-semibold hover:bg-[#15803D]/20 cursor-pointer"
                      >
                        + Chuỗi
                      </button>
                    </div>

                    <div className="overflow-auto rounded-lg border border-slate-200">
                      <table className="w-full border-collapse text-[11px]">
                        <thead>
                          <tr className="bg-[#F8F7F7] text-[#1E293B]">
                            <th className="p-1.5 text-left font-bold border-r border-slate-200">
                              Chuỗi dữ liệu
                            </th>
                            {block.chartConfig.labels.map((lbl, lIdx) => (
                              <th key={`cl-${lIdx}`} className="p-1 border-r border-slate-200">
                                <input
                                  type="text"
                                  value={lbl}
                                  onChange={(e) => {
                                    const cfg = block.chartConfig!;
                                    const labels = cfg.labels.map((x, i) =>
                                      i === lIdx ? e.target.value : x
                                    );
                                    updateBlock({ ...block, chartConfig: { ...cfg, labels } });
                                  }}
                                  className="w-16 px-1 py-0.5 rounded border border-slate-300 bg-white text-center font-semibold"
                                />
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {block.chartConfig.series.map((s, sIdx) => (
                            <tr key={`cs-${sIdx}`} className="border-t border-slate-200">
                              <td className="p-1 border-r border-slate-200">
                                <input
                                  type="text"
                                  value={s.name}
                                  onChange={(e) => {
                                    const cfg = block.chartConfig!;
                                    const series = cfg.series.map((item, i) =>
                                      i === sIdx ? { ...item, name: e.target.value } : item
                                    );
                                    updateBlock({ ...block, chartConfig: { ...cfg, series } });
                                  }}
                                  className="w-28 px-1 py-0.5 rounded border border-slate-300 font-semibold"
                                />
                              </td>
                              {block.chartConfig!.labels.map((_, vIdx) => (
                                <td key={`cv-${sIdx}-${vIdx}`} className="p-1 border-r border-slate-200">
                                  <input
                                    type="number"
                                    step="any"
                                    value={s.values[vIdx] ?? 0}
                                    onChange={(e) => {
                                      const num = Number.parseFloat(e.target.value);
                                      const cfg = block.chartConfig!;
                                      const series = cfg.series.map((item, i) => {
                                        if (i !== sIdx) return item;
                                        const vals = [...item.values];
                                        vals[vIdx] = Number.isNaN(num) ? 0 : num;
                                        return { ...item, values: vals };
                                      });
                                      updateBlock({ ...block, chartConfig: { ...cfg, series } });
                                    }}
                                    className="w-16 px-1 py-0.5 rounded border border-slate-300 font-mono text-right"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <AnimatedChart
                    config={block.chartConfig}
                    isEditMode={isEditMode}
                    onUpdateConfig={(chartConfig) => updateBlock({ ...block, chartConfig })}
                  />
                )
              )}

              {block.kind === 'icon' && (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                  <div
                    className="rounded-2xl p-3 flex items-center justify-center"
                    style={{
                      backgroundColor: `${block.iconColor ?? '#C8102E'}14`,
                      border: `1px solid ${block.iconColor ?? '#C8102E'}30`,
                    }}
                  >
                    <ExecutiveIcon
                      iconKey={block.iconKey ?? 'growth-trend'}
                      color={block.iconColor ?? '#C8102E'}
                      size={Math.max(32, Math.min(72, Math.round(Math.min(block.width, block.height) * 0.4)))}
                      animated={block.iconAnimated ?? true}
                    />
                  </div>
                  {(block.iconLabel || isEditMode) &&
                    (isEditMode ? (
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        spellCheck={false}
                        onInput={(e) => {
                          const txt = (e.currentTarget.textContent ?? '').trim();
                          scheduleDebouncedCommit(`icon:${block.id}`, () => {
                            if (txt !== (block.iconLabel ?? '')) {
                              updateBlock({ ...block, iconLabel: txt });
                            }
                          });
                        }}
                        onBlur={(e) => {
                          clearDebouncedCommit(`icon:${block.id}`);
                          const txt = (e.currentTarget.textContent ?? '').trim();
                          if (txt !== (block.iconLabel ?? '')) {
                            updateBlock({ ...block, iconLabel: txt });
                          }
                        }}
                        className="text-xs font-bold text-[#1E293B] leading-tight outline-none px-1 cursor-text"
                      >
                        {block.iconLabel || 'Nhãn Icon'}
                      </div>
                    ) : (
                      <div className="text-xs font-bold text-[#1E293B] leading-tight px-1">
                        {block.iconLabel}
                      </div>
                    ))}
                </div>
              )}

              {block.kind === 'gif' && (
                <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-1.5">
                  {block.gifUrl ? (
                    <img
                      src={block.gifUrl}
                      alt={block.imageCaption || 'GIF minh họa KIDO'}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onContextMenu={(e) => {
                        if (!canEdit) e.preventDefault();
                      }}
                      className="w-full flex-1 min-h-0 object-contain rounded-xl select-none"
                    />
                  ) : (
                    <div className="w-full flex-1 rounded-xl bg-[#F8F7F7] border border-dashed border-[#E9E2E3] flex items-center justify-center text-xs text-slate-500">
                      Chưa có URL GIF
                    </div>
                  )}
                  {block.imageCaption && (
                    <p className="text-[11px] font-medium text-slate-600 text-center truncate w-full">
                      {block.imageCaption}
                    </p>
                  )}
                </div>
              )}
            </div>

            {isEditMode && !isLocked && (
              <button
                type="button"
                onPointerDown={(e) => startResize(block, e)}
                aria-label="Kéo thay đổi kích thước khối"
                className="absolute -bottom-2 -right-2 w-5 h-5 rounded-md bg-[#D9A441] text-white flex items-center justify-center shadow-sm cursor-nwse-resize"
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
