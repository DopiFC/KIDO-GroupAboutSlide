import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  ClipboardPaste,
  Download,
  LayoutTemplate,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  BoxStyleVariant,
  ChartKind,
  SlideData,
  SlideLayout,
  SlideTheme,
} from '../types/presentation';
import { BOX_STYLE_OPTIONS } from './BoxStyleHelpers';
import { parseDeckOverridesJson } from '../utils/presentation';
import {
  analyzeFinancialData,
  analyzeMatrixTable,
  analyzeSlideComposition,
  FPT_SERIES_PALETTE,
  parseTabularPaste,
  recommendChartKinds,
  type GeneratedInsight,
} from '../utils/smartSlideEngine';

interface SlideEditorDrawerProps {
  isOpen: boolean;
  canEdit?: boolean;
  slide: SlideData;
  slideIndex?: number;
  totalSlides?: number;
  isCustomized: boolean;
  editedCount: number;
  allOverrides: Record<number, SlideData>;
  onUpdateSlide: (updated: SlideData) => void;
  onResetSlide: (slideId: number) => void;
  onResetAll: () => void;
  onImportOverrides: (overrides: Record<number, SlideData>) => void;
  onSwitchLayout?: (
    layout: SlideLayout,
    imagePosition?: 'left' | 'right',
    hideMediaStrip?: boolean
  ) => void;
  onAutoBalanceSlide?: () => void;
  onReportActivity?: (fieldKey: string | null, customLabel?: string) => void;
  onClose: () => void;
}

type EditorTab = 'general' | 'content' | 'notes';

const INPUT_CLASS =
  'w-full rounded-lg border border-[#E8E1D9] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15';

const LABEL_CLASS = 'block text-xs font-semibold text-[#475569] mb-1';

export const SlideEditorDrawer: React.FC<SlideEditorDrawerProps> = ({
  isOpen,
  canEdit = false,
  slide,
  slideIndex,
  totalSlides = 2,
  isCustomized,
  editedCount,
  allOverrides,
  onUpdateSlide,
  onResetSlide,
  onResetAll,
  onImportOverrides,
  onSwitchLayout,
  onAutoBalanceSlide,
  onReportActivity,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('content');
  const [selectedTabItemIdx, setSelectedTabItemIdx] = useState<number>(0);
  const [confirmResetAll, setConfirmResetAll] = useState<boolean>(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [pasteBoxOpen, setPasteBoxOpen] = useState<boolean>(false);
  const [pasteText, setPasteText] = useState<string>('');
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedTabItemIdx(0);
    setConfirmResetAll(false);
    setImportMessage(null);
    setPasteFeedback(null);
    setPasteText('');
    setPasteBoxOpen(false);
  }, [slide.id]);

  const composition = useMemo(() => analyzeSlideComposition(slide), [slide]);

  const smartDataContext = useMemo(() => {
    if (slide.layout === 'data-chart' && slide.chart) {
      const analysis = analyzeFinancialData(slide.chart.config);
      const recs = recommendChartKinds(slide.chart.config);
      return {
        source: 'chart' as const,
        chartConfig: slide.chart.config,
        analysis,
        recommendations: recs,
      };
    }
    if (slide.layout === 'ecosystem-matrix' && slide.matrix?.table) {
      const { chartConfig, analysis } = analyzeMatrixTable(slide.matrix.table);
      const recs = chartConfig ? recommendChartKinds(chartConfig) : [];
      return {
        source: 'matrix' as const,
        chartConfig,
        analysis,
        recommendations: recs,
      };
    }
    return null;
  }, [slide]);

  useEffect(() => {
    if (!onReportActivity) return;
    if (!isOpen) {
      onReportActivity(null);
      return;
    }
    if (activeTab === 'notes') {
      onReportActivity('drawer:notes', 'Đang sửa Ghi chú diễn giả');
    } else if (activeTab === 'general') {
      onReportActivity('drawer:general', 'Đang sửa Tiêu đề & Giao diện');
    } else if (slide.layout === 'data-chart') {
      onReportActivity('drawer:chart', 'Đang chỉnh Biểu đồ & Số liệu');
    } else if (slide.layout === 'ecosystem-matrix' || slide.layout === 'comparison-grid') {
      onReportActivity('drawer:table', 'Đang chỉnh Bảng dữ liệu');
    } else {
      onReportActivity('drawer:content', 'Đang chỉnh Số liệu chi tiết');
    }
  }, [isOpen, activeTab, slide.layout, onReportActivity]);

  if (!isOpen) return null;

  const updateField = <K extends keyof SlideData>(key: K, value: SlideData[K]) => {
    onUpdateSlide({ ...slide, [key]: value });
  };

  const handleInsertInsight = (ins: GeneratedInsight) => {
    if (slide.layout === 'data-chart' && slide.chart) {
      const existing = slide.chart.insights;
      const newCard = {
        label: ins.label,
        value: ins.value,
        text: ins.text,
        accent: ins.accent,
      };
      const alreadyExists = existing.some(
        (item) => item.label === newCard.label && item.value === newCard.value
      );
      if (alreadyExists) {
        setPasteFeedback('Nhận định này đã có trong slide.');
        return;
      }
      const nextInsights =
        existing.length < 4 ? [...existing, newCard] : [...existing.slice(0, 3), newCard];
      updateField('chart', { ...slide.chart, insights: nextInsights });
      setPasteFeedback(`Đã chèn nhận định "${ins.label}" vào slide.`);
      return;
    }

    if (slide.layout === 'ecosystem-matrix' && slide.matrix) {
      const formatted = `${ins.label} (${ins.value}): ${ins.text}`;
      if (slide.matrix.summaryPoints.includes(formatted)) {
        setPasteFeedback('Nhận định này đã có trong bảng tổng hợp.');
        return;
      }
      const nextPoints =
        slide.matrix.summaryPoints.length < 4
          ? [...slide.matrix.summaryPoints, formatted]
          : [...slide.matrix.summaryPoints.slice(0, 3), formatted];
      updateField('matrix', { ...slide.matrix, summaryPoints: nextPoints });
      setPasteFeedback(`Đã chèn nhận định "${ins.label}" vào chân bảng.`);
      return;
    }

    if (slide.layout === 'split-image' && slide.splitMedia) {
      const nextBullets = [
        ...slide.splitMedia.bullets,
        { heading: `${ins.label} (${ins.value})`, text: ins.text },
      ];
      updateField('splitMedia', { ...slide.splitMedia, bullets: nextBullets });
      setPasteFeedback(`Đã thêm luận điểm "${ins.label}" vào slide.`);
    }
  };

  const handleApplyAllInsights = (insights: GeneratedInsight[]) => {
    if (insights.length === 0) return;
    if (slide.layout === 'data-chart' && slide.chart) {
      updateField('chart', {
        ...slide.chart,
        insights: insights.slice(0, 3).map((g) => ({
          label: g.label,
          value: g.value,
          text: g.text,
          accent: g.accent,
        })),
      });
      setPasteFeedback(`Đã cập nhật ${Math.min(3, insights.length)} thẻ nhận định từ số liệu mới.`);
    } else if (slide.layout === 'ecosystem-matrix' && slide.matrix) {
      updateField('matrix', {
        ...slide.matrix,
        summaryPoints: insights.slice(0, 3).map((g) => `${g.label} (${g.value}): ${g.text}`),
      });
      setPasteFeedback(`Đã cập nhật ${Math.min(3, insights.length)} gạch đầu dòng nhận định cho bảng.`);
    }
  };

  const handleSelectRecommendedChart = (kind: ChartKind) => {
    if (slide.layout === 'data-chart' && slide.chart) {
      updateField('chart', {
        ...slide.chart,
        config: { ...slide.chart.config, kind },
      });
      setPasteFeedback('Đã đổi loại biểu đồ giữ nguyên 100% số liệu.');
      return;
    }

    if (slide.layout === 'ecosystem-matrix' && smartDataContext?.chartConfig) {
      const autoInsights = smartDataContext.analysis?.insights ?? [];
      onUpdateSlide({
        ...slide,
        layout: 'data-chart',
        theme: slide.theme === 'dark' ? 'light' : slide.theme,
        chart: {
          config: {
            ...smartDataContext.chartConfig,
            kind,
            footnote:
              slide.matrix?.table.footnote ??
              'Nguồn: Chuyển đổi trực tiếp từ bảng dữ liệu.',
          },
          insights:
            autoInsights.length > 0
              ? autoInsights.slice(0, 3).map((g) => ({
                  label: g.label,
                  value: g.value,
                  text: g.text,
                  accent: g.accent,
                }))
              : (slide.matrix?.summaryPoints ?? []).slice(0, 3).map((pt, i) => ({
                  label: `Nhận định 0${i + 1}`,
                  value: `0${i + 1}`,
                  text: pt,
                  accent: (['blue', 'orange', 'green'] as const)[i % 3],
                })),
        },
      });
      setPasteFeedback('Đã chuyển bảng số liệu sang Biểu đồ động tương ứng.');
    }
  };

  const handleApplyTabularPaste = (targetMode: 'chart' | 'matrix') => {
    const parsed = parseTabularPaste(pasteText);
    if (!parsed) {
      setPasteFeedback(
        'Chưa nhận diện được bảng hợp lệ. Hãy dán ít nhất 2 dòng (tiêu đề cột + số liệu) phân tách bằng Tab, dấu | hoặc dấu ;.'
      );
      return;
    }

    const analysis = analyzeFinancialData(parsed.chartConfig);
    const autoInsights = analysis.insights.slice(0, 3);

    if (targetMode === 'chart') {
      onUpdateSlide({
        ...slide,
        layout: 'data-chart',
        theme: slide.theme === 'dark' ? 'light' : slide.theme,
        chart: {
          config: {
            ...parsed.chartConfig,
            footnote:
              slide.chart?.config.footnote ??
              'Nguồn: Dữ liệu phân tích tự động từ bảng số liệu nhập mới.',
          },
          insights:
            autoInsights.length > 0
              ? autoInsights.map((g) => ({
                  label: g.label,
                  value: g.value,
                  text: g.text,
                  accent: g.accent,
                }))
              : slide.chart?.insights ?? [],
        },
      });
      setPasteFeedback(
        `Đã nạp ${parsed.chartConfig.series.length} chuỗi × ${parsed.chartConfig.labels.length} kỳ và tự động chọn biểu đồ phù hợp nhất.`
      );
      setPasteBoxOpen(false);
    } else {
      onUpdateSlide({
        ...slide,
        layout: 'ecosystem-matrix',
        theme: slide.theme === 'dark' ? 'light' : slide.theme,
        hideMediaStrip: parsed.matrixTable.rows.length >= 6 ? true : slide.hideMediaStrip,
        matrix: {
          table: {
            ...parsed.matrixTable,
            compact: parsed.matrixTable.rows.length >= 8,
            footnote: slide.matrix?.table.footnote,
          },
          summaryPoints:
            autoInsights.length > 0
              ? autoInsights.map((g) => `${g.label} (${g.value}): ${g.text}`)
              : slide.matrix?.summaryPoints ?? ['Đã cập nhật bảng dữ liệu mới.'],
        },
      });
      setPasteFeedback(
        `Đã nạp bảng ${parsed.matrixTable.rows.length} dòng × ${parsed.matrixTable.headers.length} cột và sinh sẵn nhận định.`
      );
      setPasteBoxOpen(false);
    }
  };

  const handleExportJson = () => {
    if (!canEdit) return;
    const blob = new Blob([JSON.stringify(allOverrides, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kido-presentation-edits.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const parsed = parseDeckOverridesJson(reader.result);
      if (!parsed) {
        setImportMessage('File JSON không hợp lệ. Vui lòng chọn đúng file đã xuất từ bài trình chiếu.');
        return;
      }
      onImportOverrides(parsed);
      const count = Object.keys(parsed).length;
      setImportMessage(`Đã nhập thành công chỉnh sửa cho ${count} slide.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <aside
      aria-label="Trình chỉnh sửa nội dung slide"
      data-testid="slide-editor-drawer"
      className="fixed lg:static inset-y-0 right-0 z-40 w-full max-w-md lg:w-[410px] lg:shrink-0 bg-white text-slate-900 border-l border-slate-200 flex flex-col shadow-2xl lg:shadow-none"
    >
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#E8E1D9] bg-[#FAF6F0] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-[#C8102E] shrink-0" />
            <h2 className="font-display font-bold text-sm text-[#1E293B] truncate">
              Sửa Slide {slideIndex !== undefined ? slideIndex + 1 : slide.id} / {totalSlides}
            </h2>
            {isCustomized && (
              <span className="text-[11px] font-semibold text-[#15803D] whitespace-nowrap">
                · Đã tùy chỉnh
              </span>
            )}
          </div>
          <p className="text-xs text-[#475569] mt-0.5 truncate">
            Thay đổi hiển thị trực tiếp và tự lưu trình duyệt
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng trình chỉnh sửa slide"
          className="p-1.5 rounded-lg text-slate-500 hover:bg-[#E8E1D9]/60 hover:text-[#1E293B] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Sub-tabs */}
      <div className="px-4 py-2 border-b border-[#E8E1D9] bg-white flex items-center gap-1">
        {(
          [
            { id: 'content', label: 'Dữ liệu & Nội dung' },
            { id: 'general', label: 'Tiêu đề & Giao diện' },
            { id: 'notes', label: 'Ghi chú & Sao lưu' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#C8102E] text-white'
                : 'text-[#475569] hover:bg-[#FAF6F0] hover:text-[#1E293B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {activeTab === 'general' && (
          <>
            <div>
              <label htmlFor="editor-kicker" className={LABEL_CLASS}>
                Nhãn mục (Kicker)
              </label>
              <input
                id="editor-kicker"
                type="text"
                value={slide.kicker}
                onChange={(e) => updateField('kicker', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="editor-title" className={LABEL_CLASS}>
                Tiêu đề chính Slide
              </label>
              <textarea
                id="editor-title"
                rows={3}
                value={slide.title}
                onChange={(e) => updateField('title', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="editor-subtitle" className={LABEL_CLASS}>
                Mô tả phụ (Subtitle)
              </label>
              <textarea
                id="editor-subtitle"
                rows={3}
                value={slide.subtitle ?? ''}
                onChange={(e) => updateField('subtitle', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="editor-theme" className={LABEL_CLASS}>
                  Nền Slide
                </label>
                <select
                  id="editor-theme"
                  value={slide.theme}
                  onChange={(e) => updateField('theme', e.target.value as SlideTheme)}
                  className={INPUT_CLASS}
                >
                  <option value="light">Trắng tinh gọn (#FFFFFF)</option>
                  <option value="muted">Kem sáng ấm (#FAF6F0)</option>
                  <option value="dark">Nâu đậm KIDO (#2A1810)</option>
                </select>
              </div>

              <div>
                <label htmlFor="editor-density" className={LABEL_CLASS}>
                  Mật độ bố cục
                </label>
                <select
                  id="editor-density"
                  value={slide.layoutDensity ?? 'comfortable'}
                  onChange={(e) =>
                    updateField(
                      'layoutDensity',
                      e.target.value as 'comfortable' | 'compact'
                    )
                  }
                  className={INPUT_CLASS}
                >
                  <option value="comfortable">Thoáng chuẩn (KIDO Light)</option>
                  <option value="compact">Cô đọng (nhiều số liệu)</option>
                </select>
              </div>
            </div>

            {/* 5 Corporate Box Styles Selector */}
            <div className="rounded-xl border border-[#E8E1D9] bg-white p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E293B]">
                  Kiểu Box nội dung chuẩn KIDO (5 mẫu)
                </span>
                {slide.boxStyle && (
                  <button
                    type="button"
                    onClick={() => updateField('boxStyle', undefined)}
                    className="text-[11px] font-semibold text-[#C8102E] hover:underline cursor-pointer"
                  >
                    Mặc định
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {BOX_STYLE_OPTIONS.map((opt) => {
                  const active = slide.boxStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('boxStyle', opt.id as BoxStyleVariant)}
                      className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8102E] bg-[#C8102E]/6'
                          : 'border-[#E8E1D9] hover:border-[#C8102E]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E293B]">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: opt.previewAccent }}
                          />
                          {opt.label}
                        </span>
                        {active && (
                          <span className="text-[10px] font-bold text-[#C8102E]">Đang chọn</span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                        {opt.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Smart Layout Composition & Auto-Balance */}
            <div className="rounded-xl border border-[#C8102E]/20 bg-[#FAF6F0] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E]">
                  <LayoutTemplate className="w-3.5 h-3.5 text-[#D99B26]" />
                  Gợi ý bố cục cân đối
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-[#E8E1D9] text-[10px] font-semibold text-[#1E293B]">
                  {composition.profileLabel}
                </span>
              </div>

              {onSwitchLayout && (
                <div className="grid grid-cols-1 gap-1.5">
                  {composition.recommendations.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() =>
                        onSwitchLayout(rec.layout, rec.imagePosition, rec.hideMediaStrip)
                      }
                      className="text-left p-2 rounded-lg bg-white border border-[#E8E1D9] hover:border-[#C8102E] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold text-[#1E293B]">{rec.label}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#D99B26]/15 text-[#9A6708] text-[10px] font-bold shrink-0">
                          {rec.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                        {rec.reason}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {onAutoBalanceSlide && (
                <button
                  type="button"
                  data-testid="drawer-auto-balance-btn"
                  onClick={onAutoBalanceSlide}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#15803D] hover:bg-[#116830] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Cân bằng bố cục tự động (cỡ chữ, lề & tỷ lệ ảnh)
                </button>
              )}
            </div>
          </>
        )}

        {activeTab === 'content' && (
          <div className="space-y-4">
            {/* Quick title shortcut at top of content tab */}
            <div>
              <label htmlFor="editor-quick-title" className={LABEL_CLASS}>
                Tiêu đề Slide (sửa nhanh)
              </label>
              <input
                id="editor-quick-title"
                type="text"
                value={slide.title}
                onChange={(e) => updateField('title', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            {/* SMART DATA & CHART ASSISTANT (Active for Data-Chart, Matrix Tables, or on-demand Paste) */}
            {(smartDataContext || slide.layout === 'split-image' || slide.layout === 'big-kpi' || slide.layout === 'comparison-grid') && (
              <div
                data-testid="smart-data-assistant"
                className="rounded-xl border border-[#C8102E]/20 bg-[#FAF6F0] p-3 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E]">
                    <Sparkles className="w-3.5 h-3.5 text-[#D99B26]" />
                    Phân tích số liệu & Đề xuất biểu đồ
                  </span>
                  <button
                    type="button"
                    data-testid="toggle-paste-table-btn"
                    onClick={() => setPasteBoxOpen((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      pasteBoxOpen
                        ? 'bg-[#C8102E] text-white border-[#C8102E]'
                        : 'bg-white text-[#1E293B] border-[#E8E1D9] hover:border-[#C8102E]'
                    }`}
                  >
                    <ClipboardPaste className="w-3 h-3" />
                    <span>Dán từ Word/Excel</span>
                  </button>
                </div>

                {/* Word / Excel Tabular Paste Area */}
                {pasteBoxOpen && (
                  <div className="rounded-lg bg-white border border-[#E8E1D9] p-2.5 space-y-2">
                    <p className="text-[11px] text-[#475569] leading-snug">
                      Dán trực tiếp bảng số liệu từ Word hoặc Excel (dòng đầu là tiêu đề kỳ/chỉ tiêu, các cột phân tách bằng Tab, <code>|</code> hoặc <code>;</code>):
                    </p>
                    <textarea
                      data-testid="tabular-paste-textarea"
                      rows={5}
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      placeholder={'Chỉ tiêu\tQ1\tQ2\tQ3\tQ4\nTỷ lệ đạt chuẩn (%)\t96,5\t97,2\t98,0\t98,6\nTỷ lệ lỗi đóng gói (%)\t1,8\t1,4\t1,1\t0,8'}
                      className={`${INPUT_CLASS} font-mono text-[11px] leading-relaxed`}
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        data-testid="parse-tabular-chart-btn"
                        onClick={() => handleApplyTabularPaste('chart')}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white text-[11px] font-bold cursor-pointer"
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        Tạo Biểu đồ & Nhận định
                      </button>
                      <button
                        type="button"
                        data-testid="parse-tabular-matrix-btn"
                        onClick={() => handleApplyTabularPaste('matrix')}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5C3A21] hover:bg-[#472C19] text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Table2 className="w-3.5 h-3.5" />
                        Nạp Bảng số liệu
                      </button>
                    </div>
                  </div>
                )}

                {pasteFeedback && (
                  <p
                    data-testid="smart-assistant-feedback"
                    className="text-[11px] font-medium text-[#C8102E] bg-white border border-[#C8102E]/20 rounded-lg px-2.5 py-1.5"
                  >
                    {pasteFeedback}
                  </p>
                )}

                {/* Recommended Chart Types (2-3 suggestions) */}
                {smartDataContext && smartDataContext.recommendations.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold text-[#1E293B]">
                        {smartDataContext.source === 'chart'
                          ? 'Đổi nhanh loại biểu đồ đề xuất (không mất số liệu):'
                          : 'Chuyển bảng số liệu sang Biểu đồ đề xuất:'}
                      </p>
                      {smartDataContext.source === 'chart' && onSwitchLayout && (
                        <button
                          type="button"
                          onClick={() => onSwitchLayout('ecosystem-matrix', undefined, true)}
                          className="text-[10px] font-semibold text-[#C8102E] hover:underline cursor-pointer"
                        >
                          Xem dạng Bảng
                        </button>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {smartDataContext.recommendations.map((rec) => {
                        const isActive =
                          smartDataContext.source === 'chart' &&
                          slide.chart?.config.kind === rec.kind;
                        return (
                          <button
                            key={rec.kind}
                            type="button"
                            data-testid={`drawer-chart-rec-${rec.kind}`}
                            onClick={() => handleSelectRecommendedChart(rec.kind)}
                            className={`w-full text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#C8102E] text-white border-[#C8102E]'
                                : 'bg-white text-[#1E293B] border-[#E8E1D9] hover:border-[#C8102E]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-[11px] font-bold">{rec.label}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                                  isActive
                                    ? 'bg-white/20 text-white'
                                    : 'bg-[#D99B26]/15 text-[#9A6708]'
                                }`}
                              >
                                {rec.badge}
                              </span>
                            </div>
                            <p
                              className={`text-[10px] mt-0.5 leading-snug ${
                                isActive ? 'text-white/85' : 'text-[#475569]'
                              }`}
                            >
                              {rec.reason}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Auto-Analyzed Trend Insights (CAGR, %, Peak/Trough, Share, +/-) */}
                {smartDataContext?.analysis && smartDataContext.analysis.insights.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-[#E8E1D9]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold text-[#1E293B]">
                        Nhận định tự động (Δ, %, CAGR, Đỉnh/Đáy):
                      </p>
                      <button
                        type="button"
                        data-testid="apply-all-insights-btn"
                        onClick={() =>
                          handleApplyAllInsights(smartDataContext.analysis!.insights)
                        }
                        className="text-[10px] font-bold text-[#15803D] hover:underline cursor-pointer"
                      >
                        Áp dụng tất cả
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {smartDataContext.analysis.insights.map((ins) => (
                        <div
                          key={ins.id}
                          data-testid="smart-insight-item"
                          className="rounded-lg bg-white border border-[#E8E1D9] p-2 flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-1.5 py-0.5 rounded bg-[#C8102E]/10 text-[#C8102E] text-[9px] font-bold">
                                {ins.tag}
                              </span>
                              <span className="text-[11px] font-bold text-[#1E293B]">
                                {ins.label}
                              </span>
                              <span className="text-[11px] font-mono font-bold text-[#B87D14]">
                                {ins.value}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#475569] mt-0.5 leading-snug">
                              {ins.text}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleInsertInsight(ins)}
                            className="px-2 py-1 rounded-md bg-[#FAF6F0] hover:bg-[#C8102E] hover:text-white text-[#C8102E] text-[10px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                          >
                            + Chèn
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* COVER */}
            {slide.layout === 'cover' && slide.coverMeta && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Thông tin Trang bìa</p>
                {(
                  [
                    ['university', 'Trường / Tổ chức'],
                    ['course', 'Môn học / Chủ đề'],
                    ['courseCode', 'Mã lớp / Mã báo cáo'],
                    ['instructor', 'Giảng viên hướng dẫn'],
                    ['group', 'Nhóm thực hiện'],
                    ['date', 'Thời gian'],
                    ['ticker', 'Nhãn thương hiệu / Ngành hàng'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className={LABEL_CLASS}>{label}</label>
                    <input
                      type="text"
                      value={slide.coverMeta?.[field] ?? ''}
                      onChange={(e) =>
                        updateField('coverMeta', {
                          ...slide.coverMeta!,
                          [field]: e.target.value,
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* SECTION DIVIDER */}
            {slide.layout === 'section-divider' && slide.sectionMeta && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Nội dung Chương / Phần</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL_CLASS}>Số phần / chương</label>
                    <input
                      type="text"
                      value={slide.sectionMeta.chapterIndex}
                      onChange={(e) =>
                        updateField('sectionMeta', {
                          ...slide.sectionMeta!,
                          chapterIndex: e.target.value,
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Nhãn phạm vi</label>
                    <input
                      type="text"
                      value={slide.sectionMeta.sectionBadge ?? ''}
                      placeholder="VD: 3 Mục trọng tâm · Chuỗi cung ứng"
                      onChange={(e) =>
                        updateField('sectionMeta', {
                          ...slide.sectionMeta!,
                          sectionBadge: e.target.value,
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className={LABEL_CLASS}>Các mục chính trong phần này</label>
                  {slide.sectionMeta.topics.map((topic, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={topic}
                      onChange={(e) => {
                        const next = [...slide.sectionMeta!.topics];
                        next[idx] = e.target.value;
                        updateField('sectionMeta', { ...slide.sectionMeta!, topics: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* BIG KPI */}
            {slide.layout === 'big-kpi' && slide.kpis && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Các thẻ chỉ số KPI</p>
                {slide.kpis.map((kpi, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <p className="text-[11px] font-bold text-slate-500">Thẻ KPI #{idx + 1}</p>
                    <input
                      type="text"
                      aria-label={`Nhãn KPI ${idx + 1}`}
                      value={kpi.label}
                      placeholder="Tên chỉ số"
                      onChange={(e) => {
                        const next = slide.kpis!.map((k, i) =>
                          i === idx ? { ...k, label: e.target.value } : k
                        );
                        updateField('kpis', next);
                      }}
                      className={INPUT_CLASS}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        aria-label={`Giá trị KPI ${idx + 1}`}
                        value={kpi.value}
                        placeholder="Số liệu chính"
                        onChange={(e) => {
                          const next = slide.kpis!.map((k, i) =>
                            i === idx ? { ...k, value: e.target.value } : k
                          );
                          updateField('kpis', next);
                        }}
                        className={`${INPUT_CLASS} font-mono font-semibold`}
                      />
                      <input
                        type="text"
                        aria-label={`Biến động KPI ${idx + 1}`}
                        value={kpi.delta ?? ''}
                        placeholder="Biến động / YoY"
                        onChange={(e) => {
                          const next = slide.kpis!.map((k, i) =>
                            i === idx ? { ...k, delta: e.target.value } : k
                          );
                          updateField('kpis', next);
                        }}
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <textarea
                      rows={2}
                      aria-label={`Diễn giải KPI ${idx + 1}`}
                      value={kpi.detail}
                      onChange={(e) => {
                        const next = slide.kpis!.map((k, i) =>
                          i === idx ? { ...k, detail: e.target.value } : k
                        );
                        updateField('kpis', next);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* SPLIT IMAGE */}
            {slide.layout === 'split-image' && slide.splitMedia && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Nội dung phân tích & Hình ảnh</p>
                <div>
                  <label className={LABEL_CLASS}>Chú thích ảnh</label>
                  <input
                    type="text"
                    value={slide.splitMedia.imageCaption}
                    onChange={(e) =>
                      updateField('splitMedia', {
                        ...slide.splitMedia!,
                        imageCaption: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                {slide.splitMedia.bullets.map((b, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <p className="text-[11px] font-bold text-slate-500">Ý chính 0{idx + 1}</p>
                    <input
                      type="text"
                      value={b.heading}
                      onChange={(e) => {
                        const bullets = slide.splitMedia!.bullets.map((item, i) =>
                          i === idx ? { ...item, heading: e.target.value } : item
                        );
                        updateField('splitMedia', { ...slide.splitMedia!, bullets });
                      }}
                      className={INPUT_CLASS}
                    />
                    <textarea
                      rows={2}
                      value={b.text}
                      onChange={(e) => {
                        const bullets = slide.splitMedia!.bullets.map((item, i) =>
                          i === idx ? { ...item, text: e.target.value } : item
                        );
                        updateField('splitMedia', { ...slide.splitMedia!, bullets });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
                {slide.splitMedia.callout && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                    <p className="text-[11px] font-bold text-slate-500">Thanh điểm nhấn dưới cùng</p>
                    <input
                      type="text"
                      value={slide.splitMedia.callout.label}
                      onChange={(e) =>
                        updateField('splitMedia', {
                          ...slide.splitMedia!,
                          callout: { ...slide.splitMedia!.callout!, label: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={slide.splitMedia.callout.value}
                      onChange={(e) =>
                        updateField('splitMedia', {
                          ...slide.splitMedia!,
                          callout: { ...slide.splitMedia!.callout!, value: e.target.value },
                        })
                      }
                      className={`${INPUT_CLASS} font-mono font-semibold`}
                    />
                  </div>
                )}
              </div>
            )}

            {/* INTERACTIVE TABS */}
            {slide.layout === 'interactive-tabs' && slide.tabs && slide.tabs.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Chỉnh sửa từng Tab tương tác</p>
                <div className="flex flex-wrap gap-1.5">
                  {slide.tabs.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTabItemIdx(idx)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                        selectedTabItemIdx === idx
                          ? 'bg-[#C8102E] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                {(() => {
                  const tab = slide.tabs[selectedTabItemIdx] ?? slide.tabs[0];
                  const tIdx = slide.tabs[selectedTabItemIdx] ? selectedTabItemIdx : 0;
                  const updateTab = (patch: Partial<typeof tab>) => {
                    const nextTabs = slide.tabs!.map((item, i) =>
                      i === tIdx ? { ...item, ...patch } : item
                    );
                    updateField('tabs', nextTabs);
                  };
                  return (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                      <div>
                        <label className={LABEL_CLASS}>Tên Tab</label>
                        <input
                          type="text"
                          value={tab.label}
                          onChange={(e) => updateTab({ label: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={LABEL_CLASS}>Nhãn số liệu</label>
                          <input
                            type="text"
                            value={tab.metricLabel}
                            onChange={(e) => updateTab({ metricLabel: e.target.value })}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Số liệu chính</label>
                          <input
                            type="text"
                            value={tab.metricValue}
                            onChange={(e) => updateTab({ metricValue: e.target.value })}
                            className={`${INPUT_CLASS} font-mono font-semibold`}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Tóm tắt</label>
                        <textarea
                          rows={2}
                          value={tab.summary}
                          onChange={(e) => updateTab({ summary: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className={LABEL_CLASS}>Các ý chi tiết</label>
                        {tab.bullets.map((bullet, bIdx) => (
                          <textarea
                            key={bIdx}
                            rows={2}
                            value={bullet}
                            onChange={(e) => {
                              const bullets = tab.bullets.map((b, i) =>
                                i === bIdx ? e.target.value : b
                              );
                              updateTab({ bullets });
                            }}
                            className={INPUT_CLASS}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* PROCESS TIMELINE */}
            {slide.layout === 'process-timeline' && slide.timeline && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Các mốc tiến trình</p>
                {slide.timeline.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={step.marker}
                        placeholder="Mốc"
                        onChange={(e) => {
                          const steps = slide.timeline!.steps.map((s, i) =>
                            i === idx ? { ...s, marker: e.target.value } : s
                          );
                          updateField('timeline', { ...slide.timeline!, steps });
                        }}
                        className={`${INPUT_CLASS} font-mono`}
                      />
                      <input
                        type="text"
                        value={step.metric ?? ''}
                        placeholder="Chỉ số phụ"
                        onChange={(e) => {
                          const steps = slide.timeline!.steps.map((s, i) =>
                            i === idx ? { ...s, metric: e.target.value } : s
                          );
                          updateField('timeline', { ...slide.timeline!, steps });
                        }}
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => {
                        const steps = slide.timeline!.steps.map((s, i) =>
                          i === idx ? { ...s, title: e.target.value } : s
                        );
                        updateField('timeline', { ...slide.timeline!, steps });
                      }}
                      className={INPUT_CLASS}
                    />
                    <textarea
                      rows={2}
                      value={step.subtitle}
                      onChange={(e) => {
                        const steps = slide.timeline!.steps.map((s, i) =>
                          i === idx ? { ...s, subtitle: e.target.value } : s
                        );
                        updateField('timeline', { ...slide.timeline!, steps });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
                {slide.timeline.footerNote !== undefined && (
                  <div>
                    <label className={LABEL_CLASS}>Ghi chú tổng kết cuối slide</label>
                    <textarea
                      rows={2}
                      value={slide.timeline.footerNote}
                      onChange={(e) =>
                        updateField('timeline', {
                          ...slide.timeline!,
                          footerNote: e.target.value,
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                )}
              </div>
            )}

            {/* DATA CHART */}
            {slide.layout === 'data-chart' && slide.chart && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#C8102E]">
                    Dữ liệu Biểu đồ (cập nhật trực tiếp)
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const nextLabel = `Kỳ ${slide.chart!.config.labels.length + 1}`;
                        updateField('chart', {
                          ...slide.chart!,
                          config: {
                            ...slide.chart!.config,
                            labels: [...slide.chart!.config.labels, nextLabel],
                            series: slide.chart!.config.series.map((s) => ({
                              ...s,
                              values: [...s.values, 0],
                            })),
                          },
                        });
                      }}
                      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-semibold text-slate-700 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Kỳ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = slide.chart!.config.series.length;
                        updateField('chart', {
                          ...slide.chart!,
                          config: {
                            ...slide.chart!.config,
                            series: [
                              ...slide.chart!.config.series,
                              {
                                name: `Chuỗi ${idx + 1}`,
                                color: FPT_SERIES_PALETTE[idx % FPT_SERIES_PALETTE.length],
                                values: slide.chart!.config.labels.map(() => 0),
                                unit: slide.chart!.config.yAxisUnit,
                              },
                            ],
                          },
                        });
                      }}
                      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-semibold text-slate-700 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Chuỗi
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={LABEL_CLASS}>Loại biểu đồ</label>
                    <select
                      value={slide.chart.config.kind}
                      onChange={(e) =>
                        updateField('chart', {
                          ...slide.chart!,
                          config: {
                            ...slide.chart!.config,
                            kind: e.target.value as ChartKind,
                          },
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="grouped-bar">Cột nhóm / Âm-dương</option>
                      <option value="stacked-bar">Cột chồng tổng hợp</option>
                      <option value="stacked-100">Cột chồng 100%</option>
                      <option value="line">Đường đa tuyến</option>
                      <option value="donut">Tròn Donut</option>
                      <option value="horizontal-bar">Cột ngang độ nhạy</option>
                      <option value="waterfall">Thác nước (Waterfall)</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Đơn vị trục Y</label>
                    <input
                      type="text"
                      value={slide.chart.config.yAxisUnit}
                      onChange={(e) =>
                        updateField('chart', {
                          ...slide.chart!,
                          config: { ...slide.chart!.config, yAxisUnit: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                {/* Labels */}
                <div>
                  <label className={LABEL_CLASS}>Nhãn trục X ({slide.chart.config.labels.length} điểm)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {slide.chart.config.labels.map((lbl, idx) => (
                      <input
                        key={idx}
                        type="text"
                        aria-label={`Nhãn cột ${idx + 1}`}
                        value={lbl}
                        onChange={(e) => {
                          const labels = slide.chart!.config.labels.map((l, i) =>
                            i === idx ? e.target.value : l
                          );
                          updateField('chart', {
                            ...slide.chart!,
                            config: { ...slide.chart!.config, labels },
                          });
                        }}
                        className={INPUT_CLASS}
                      />
                    ))}
                  </div>
                </div>

                {/* Numeric Series Values */}
                {slide.chart.config.series.map((s, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-[3px] shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <input
                        type="text"
                        aria-label={`Tên chuỗi ${sIdx + 1}`}
                        value={s.name}
                        onChange={(e) => {
                          const series = slide.chart!.config.series.map((item, i) =>
                            i === sIdx ? { ...item, name: e.target.value } : item
                          );
                          updateField('chart', {
                            ...slide.chart!,
                            config: { ...slide.chart!.config, series },
                          });
                        }}
                        className={`${INPUT_CLASS} font-semibold`}
                      />
                      {slide.chart!.config.series.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateField('chart', {
                              ...slide.chart!,
                              config: {
                                ...slide.chart!.config,
                                series: slide.chart!.config.series.filter((_, i) => i !== sIdx),
                              },
                            })
                          }
                          aria-label={`Xóa chuỗi ${s.name}`}
                          className="p-1.5 rounded text-slate-400 hover:text-[#C8102E] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {s.values.map((val, vIdx) => (
                        <div key={vIdx}>
                          <label className="block text-[11px] text-slate-500 mb-0.5 truncate">
                            {slide.chart!.config.labels[vIdx] ?? `Điểm ${vIdx + 1}`}
                          </label>
                          <input
                            type="number"
                            step="any"
                            aria-label={`${s.name} - ${slide.chart!.config.labels[vIdx] ?? vIdx + 1}`}
                            value={val}
                            onChange={(e) => {
                              const parsed = Number.parseFloat(e.target.value);
                              if (!Number.isFinite(parsed)) return;
                              const series = slide.chart!.config.series.map((item, i) => {
                                if (i !== sIdx) return item;
                                const values = item.values.map((v, j) =>
                                  j === vIdx ? parsed : v
                                );
                                return { ...item, values };
                              });
                              updateField('chart', {
                                ...slide.chart!,
                                config: { ...slide.chart!.config, series },
                              });
                            }}
                            className={`${INPUT_CLASS} font-mono tabular-nums`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Footnote */}
                <div>
                  <label className={LABEL_CLASS}>Nguồn / Ghi chú chân biểu đồ</label>
                  <textarea
                    rows={2}
                    value={slide.chart.config.footnote ?? ''}
                    onChange={(e) =>
                      updateField('chart', {
                        ...slide.chart!,
                        config: { ...slide.chart!.config, footnote: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                {/* Right-side Insights */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#C8102E]">
                    Các thẻ nhận định bên phải ({slide.chart.insights.length})
                  </p>
                  {slide.chart.insights.map((ins, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                    >
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={ins.label}
                          onChange={(e) => {
                            const insights = slide.chart!.insights.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            );
                            updateField('chart', { ...slide.chart!, insights });
                          }}
                          className={INPUT_CLASS}
                        />
                        <input
                          type="text"
                          value={ins.value}
                          onChange={(e) => {
                            const insights = slide.chart!.insights.map((item, i) =>
                              i === idx ? { ...item, value: e.target.value } : item
                            );
                            updateField('chart', { ...slide.chart!, insights });
                          }}
                          className={`${INPUT_CLASS} font-mono font-semibold`}
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={ins.text}
                        onChange={(e) => {
                          const insights = slide.chart!.insights.map((item, i) =>
                            i === idx ? { ...item, text: e.target.value } : item
                          );
                          updateField('chart', { ...slide.chart!, insights });
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COMPARISON GRID */}
            {slide.layout === 'comparison-grid' && slide.comparison && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Bảng so sánh 2 cột</p>
                {slide.comparison.columns.map((col, cIdx) => (
                  <div
                    key={cIdx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <input
                      type="text"
                      value={col.heading}
                      onChange={(e) => {
                        const columns = slide.comparison!.columns.map((c, i) =>
                          i === cIdx ? { ...c, heading: e.target.value } : c
                        );
                        updateField('comparison', { ...slide.comparison!, columns });
                      }}
                      className={`${INPUT_CLASS} font-semibold`}
                    />
                    {col.rows.map((row, rIdx) => (
                      <div key={rIdx} className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          type="text"
                          value={row.label}
                          onChange={(e) => {
                            const columns = slide.comparison!.columns.map((c, i) => {
                              if (i !== cIdx) return c;
                              const rows = c.rows.map((r, j) =>
                                j === rIdx ? { ...r, label: e.target.value } : r
                              );
                              return { ...c, rows };
                            });
                            updateField('comparison', { ...slide.comparison!, columns });
                          }}
                          className={`${INPUT_CLASS} col-span-7`}
                        />
                        <input
                          type="text"
                          value={row.value}
                          onChange={(e) => {
                            const columns = slide.comparison!.columns.map((c, i) => {
                              if (i !== cIdx) return c;
                              const rows = c.rows.map((r, j) =>
                                j === rIdx ? { ...r, value: e.target.value } : r
                              );
                              return { ...c, rows };
                            });
                            updateField('comparison', { ...slide.comparison!, columns });
                          }}
                          className={`${INPUT_CLASS} col-span-5 font-mono`}
                        />
                      </div>
                    ))}
                  </div>
                ))}
                <div>
                  <label className={LABEL_CLASS}>Hàm ý quản trị</label>
                  <textarea
                    rows={2}
                    value={slide.comparison.keyTakeaway}
                    onChange={(e) =>
                      updateField('comparison', {
                        ...slide.comparison!,
                        keyTakeaway: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}

            {/* ECOSYSTEM MATRIX */}
            {slide.layout === 'ecosystem-matrix' && slide.matrix && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#C8102E]">
                    Bảng ma trận & Số liệu ({slide.matrix.table.rows.length} dòng)
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const newRow = slide.matrix!.table.headers.map((_, idx) =>
                        idx === 0 ? 'Chỉ tiêu mới' : '0'
                      );
                      updateField('matrix', {
                        ...slide.matrix!,
                        table: {
                          ...slide.matrix!.table,
                          rows: [...slide.matrix!.table.rows, newRow],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-semibold text-slate-700 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Thêm hàng
                  </button>
                </div>

                {/* Editable Column Headers */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-1.5">
                  <p className="text-[11px] font-bold text-slate-500">Tiêu đề cột</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {slide.matrix.table.headers.map((h, hIdx) => (
                      <input
                        key={hIdx}
                        type="text"
                        value={h}
                        onChange={(e) => {
                          const headers = slide.matrix!.table.headers.map((col, i) =>
                            i === hIdx ? e.target.value : col
                          );
                          updateField('matrix', {
                            ...slide.matrix!,
                            table: { ...slide.matrix!.table, headers },
                          });
                        }}
                        className={`${INPUT_CLASS} text-xs font-semibold`}
                      />
                    ))}
                  </div>
                </div>

                {slide.matrix.table.rows.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold text-slate-500">Hàng #{rIdx + 1}</p>
                      {slide.matrix!.table.rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateField('matrix', {
                              ...slide.matrix!,
                              table: {
                                ...slide.matrix!.table,
                                rows: slide.matrix!.table.rows.filter((_, i) => i !== rIdx),
                              },
                            })
                          }
                          aria-label={`Xóa hàng ${rIdx + 1}`}
                          className="p-1 rounded text-slate-400 hover:text-[#C8102E] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {row.map((cell, cIdx) => (
                      <div key={cIdx}>
                        <label className="block text-[10px] text-slate-400">
                          {slide.matrix!.table.headers[cIdx]}
                        </label>
                        <input
                          type="text"
                          value={cell}
                          onChange={(e) => {
                            const rows = slide.matrix!.table.rows.map((r, i) =>
                              i === rIdx
                                ? r.map((val, j) => (j === cIdx ? e.target.value : val))
                                : r
                            );
                            updateField('matrix', {
                              ...slide.matrix!,
                              table: { ...slide.matrix!.table, rows },
                            });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    ))}
                  </div>
                ))}
                <div className="space-y-1.5">
                  <label className={LABEL_CLASS}>
                    Nhận định tổng hợp ({slide.matrix.summaryPoints.length})
                  </label>
                  {slide.matrix.summaryPoints.map((pt, idx) => (
                    <textarea
                      key={idx}
                      rows={2}
                      value={pt}
                      onChange={(e) => {
                        const summaryPoints = slide.matrix!.summaryPoints.map((p, i) =>
                          i === idx ? e.target.value : p
                        );
                        updateField('matrix', { ...slide.matrix!, summaryPoints });
                      }}
                      className={INPUT_CLASS}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* AUDIENCE QUIZ */}
            {slide.layout === 'audience-quiz' && slide.quiz && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Câu hỏi tương tác khán giả</p>
                <div>
                  <label className={LABEL_CLASS}>Câu hỏi chính</label>
                  <textarea
                    rows={2}
                    value={slide.quiz.prompt}
                    onChange={(e) =>
                      updateField('quiz', { ...slide.quiz!, prompt: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Gợi ý ngữ cảnh</label>
                  <input
                    type="text"
                    value={slide.quiz.context}
                    onChange={(e) =>
                      updateField('quiz', { ...slide.quiz!, context: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                {slide.quiz.options.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500">Đáp án #{idx + 1}</span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={opt.isCorrect}
                          onChange={(e) => {
                            const options = slide.quiz!.options.map((o, i) =>
                              i === idx ? { ...o, isCorrect: e.target.checked } : o
                            );
                            updateField('quiz', { ...slide.quiz!, options });
                          }}
                        />
                        Đáp án đúng
                      </label>
                    </div>
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) => {
                        const options = slide.quiz!.options.map((o, i) =>
                          i === idx ? { ...o, label: e.target.value } : o
                        );
                        updateField('quiz', { ...slide.quiz!, options });
                      }}
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={opt.detail}
                      onChange={(e) => {
                        const options = slide.quiz!.options.map((o, i) =>
                          i === idx ? { ...o, detail: e.target.value } : o
                        );
                        updateField('quiz', { ...slide.quiz!, options });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
                <div>
                  <label className={LABEL_CLASS}>Giải thích đáp án</label>
                  <textarea
                    rows={3}
                    value={slide.quiz.explanation}
                    onChange={(e) =>
                      updateField('quiz', { ...slide.quiz!, explanation: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}

            {/* QUOTE */}
            {slide.layout === 'quote' && slide.quote && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Trích dẫn & 3 Trụ cột</p>
                <div>
                  <label className={LABEL_CLASS}>Câu trích dẫn</label>
                  <textarea
                    rows={3}
                    value={slide.quote.statement}
                    onChange={(e) =>
                      updateField('quote', { ...slide.quote!, statement: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Nguồn trích dẫn</label>
                  <input
                    type="text"
                    value={slide.quote.attribution}
                    onChange={(e) =>
                      updateField('quote', { ...slide.quote!, attribution: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                {slide.quote.pillars.map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <input
                      type="text"
                      value={p.title}
                      onChange={(e) => {
                        const pillars = slide.quote!.pillars.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        );
                        updateField('quote', { ...slide.quote!, pillars });
                      }}
                      className={`${INPUT_CLASS} font-semibold`}
                    />
                    <textarea
                      rows={2}
                      value={p.detail}
                      onChange={(e) => {
                        const pillars = slide.quote!.pillars.map((item, i) =>
                          i === idx ? { ...item, detail: e.target.value } : item
                        );
                        updateField('quote', { ...slide.quote!, pillars });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* CLOSING QA */}
            {slide.layout === 'closing-qa' && slide.closing && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-[#C8102E]">Trang kết thúc & Tài liệu</p>
                {slide.closing.actionPillars.map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <input
                      type="text"
                      value={p.title}
                      onChange={(e) => {
                        const actionPillars = slide.closing!.actionPillars.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        );
                        updateField('closing', { ...slide.closing!, actionPillars });
                      }}
                      className={`${INPUT_CLASS} font-semibold`}
                    />
                    <textarea
                      rows={2}
                      value={p.detail}
                      onChange={(e) => {
                        const actionPillars = slide.closing!.actionPillars.map((item, i) =>
                          i === idx ? { ...item, detail: e.target.value } : item
                        );
                        updateField('closing', { ...slide.closing!, actionPillars });
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
                <div>
                  <label className={LABEL_CLASS}>Ghi chú Q&A</label>
                  <textarea
                    rows={2}
                    value={slide.closing.contactNote}
                    onChange={(e) =>
                      updateField('closing', { ...slide.closing!, contactNote: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#C8102E]">Ghi chú diễn giả Slide {slide.id}</p>
                <button
                  type="button"
                  onClick={() =>
                    updateField('speakerNotes', [
                      ...slide.speakerNotes,
                      'Ý trình bày mới...',
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8102E] hover:text-[#5C3A21] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm ý
                </button>
              </div>
              {slide.speakerNotes.map((note, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => {
                      const next = slide.speakerNotes.map((n, i) =>
                        i === idx ? e.target.value : n
                      );
                      updateField('speakerNotes', next);
                    }}
                    className={INPUT_CLASS}
                  />
                  {slide.speakerNotes.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'speakerNotes',
                          slide.speakerNotes.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label={`Xóa ghi chú ${idx + 1}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#C8102E] hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Backup & Reset */}
            <div className="pt-4 border-t border-[#E8E1D9] space-y-3">
              <p className="text-xs font-bold text-[#1E293B]">
                Sao lưu & Khôi phục ({editedCount} slide đã chỉnh sửa)
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  disabled={editedCount === 0}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Xuất JSON
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#FAF6F0] hover:bg-[#E8E1D9]/60 text-[#1E293B] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Nhập JSON
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>

              {importMessage && (
                <p className="text-xs text-[#C8102E] bg-[#C8102E]/10 rounded-lg px-3 py-2">
                  {importMessage}
                </p>
              )}

              {editedCount > 0 && (
                <div>
                  {!confirmResetAll ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetAll(true)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#C8102E]/40 text-[#C8102E] hover:bg-[#C8102E]/10 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Khôi phục toàn bộ {totalSlides} slides về mẫu khởi tạo
                    </button>
                  ) : (
                    <div className="rounded-lg border border-[#C8102E] bg-[#C8102E]/8 p-3 space-y-2">
                      <p className="text-xs font-semibold text-[#1E293B]">
                        Xác nhận xóa toàn bộ {editedCount} slide đã chỉnh sửa?
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetAll();
                            setConfirmResetAll(false);
                          }}
                          className="flex-1 py-1.5 rounded-md bg-[#C8102E] text-white text-xs font-semibold cursor-pointer"
                        >
                          Xác nhận khôi phục
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetAll(false)}
                          className="flex-1 py-1.5 rounded-md bg-white border border-[#E8E1D9] text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-[#E8E1D9] bg-[#FAF6F0] flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#475569]">
          {isCustomized ? 'Đã lưu thay đổi' : 'Đang dùng khung khởi tạo chuẩn KIDO'}
        </span>
        {isCustomized && (
          <button
            type="button"
            onClick={() => onResetSlide(slide.id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-[#E8E1D9] hover:border-[#C8102E] hover:text-[#C8102E] text-xs font-semibold text-[#1E293B] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Khôi phục slide này
          </button>
        )}
      </div>
    </aside>
  );
};
