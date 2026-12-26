export type SlideLayout =
  | 'cover'
  | 'section-divider'
  | 'big-kpi'
  | 'split-image'
  | 'interactive-tabs'
  | 'process-timeline'
  | 'data-chart'
  | 'comparison-grid'
  | 'ecosystem-matrix'
  | 'audience-quiz'
  | 'quote'
  | 'closing-qa'
  | 'bento-gallery'
  | 'photo-showcase'
  | 'diagram-showcase'
  | 'ishikawa-fishbone'
  | 'blank';

export type SlideTheme = 'light' | 'muted' | 'dark';

export type TransitionMode = 'flip' | 'slide' | 'fade' | 'zoom';

export type ChartKind =
  | 'grouped-bar'
  | 'line'
  | 'stacked-bar'
  | 'stacked-100'
  | 'waterfall'
  | 'horizontal-bar'
  | 'donut-bar'
  | 'donut';

export interface ChartSeries {
  name: string;
  color: string;
  values: number[];
  unit?: string;
}

export interface ChartConfig {
  kind: ChartKind;
  labels: string[];
  series: ChartSeries[];
  yAxisUnit: string;
  footnote?: string;
  highlightNote?: string;
  decimals?: number;
}

export interface KpiMetric {
  label: string;
  value: string;
  delta?: string;
  detail: string;
  accent: 'blue' | 'orange' | 'green' | 'navy';
}

export interface TabItem {
  id: string;
  label: string;
  metricValue: string;
  metricLabel: string;
  summary: string;
  bullets: string[];
  accent: 'blue' | 'orange' | 'green';
  imageKey?: ImageAssetKey;
  customImageUrl?: string;
}

export interface TimelineStep {
  marker: string;
  title: string;
  subtitle: string;
  metric?: string;
  accent: 'blue' | 'orange' | 'green';
}

export interface ComparisonColumn {
  heading: string;
  subheading?: string;
  accent: 'blue' | 'orange' | 'green' | 'navy';
  rows: { label: string; value: string; note?: string }[];
}

export interface MatrixTable {
  headers: string[];
  rows: string[][];
  highlightCol?: number;
  highlightRows?: number[];
  numericCols?: number[];
  footnote?: string;
  compact?: boolean;
}

export interface QuizConfig {
  prompt: string;
  context: string;
  options: {
    id: string;
    label: string;
    detail: string;
    isCorrect: boolean;
    simulatedVotes: number;
  }[];
  explanation: string;
}

export type ImageAssetKey =
  | 'campus'
  | 'aiFactory'
  | 'digitalTransform'
  | 'telecomDataCenter'
  | 'education'
  | 'boardroom'
  | 'globalEngineers'
  | 'semiconductorCloud';

export type ImageFitMode = 'cover' | 'contain';

export interface SlideImageSlot {
  id: string;
  imageKey: ImageAssetKey;
  customUrl?: string;
  caption: string;
  fit?: ImageFitMode;
}

export interface BlockTransform {
  dx: number;
  dy: number;
  widthDelta?: number;
  heightDelta?: number;
}

export interface InlineTextStyle {
  fontSize?: 'sm' | 'md' | 'lg' | 'xl';
  bold?: boolean;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export type ExecutiveIconKey =
  | 'growth-trend'
  | 'bar-chart'
  | 'risk-alert'
  | 'ai-chip'
  | 'globe-network'
  | 'shield-check'
  | 'cash-flow'
  | 'target-goal'
  | 'building-corp'
  | 'award-star';

export type BoxStyleVariant =
  | 'kpi-highlight'
  | 'insight-callout'
  | 'structured-card'
  | 'comparison-risk'
  | 'financial-table';

export interface FreeformTableData {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface FreeformBlock {
  id: string;
  kind: 'text' | 'image' | 'chart' | 'icon' | 'gif' | 'table';
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  textStyle?: InlineTextStyle;
  imageKey?: ImageAssetKey;
  customImageUrl?: string;
  imageCaption?: string;
  imageFit?: ImageFitMode;
  chartConfig?: ChartConfig;
  tableData?: FreeformTableData;
  iconKey?: ExecutiveIconKey;
  iconColor?: string;
  iconAnimated?: boolean;
  iconLabel?: string;
  gifUrl?: string;
}

export interface SlideData {
  id: number;
  chapterNumber: number; // 0 for cover/intro, 1..5 for chapters
  chapterTitle: string;
  layout: SlideLayout;
  theme: SlideTheme;
  kicker: string;
  title: string;
  subtitle?: string;
  speakerNotes: string[];

  // Optional visual editor customizations (all persisted to localStorage, Firebase & JSON)
  visualImages?: SlideImageSlot[];
  blockTransforms?: Record<string, BlockTransform>;
  textStyles?: Record<string, InlineTextStyle>;
  freeBlocks?: FreeformBlock[];
  hiddenElements?: string[];
  positionsLocked?: boolean;
  hideMediaStrip?: boolean;
  layoutDensity?: 'comfortable' | 'compact';
  boxStyle?: BoxStyleVariant;

  // Layout-specific payloads
  coverMeta?: {
    university: string;
    course: string;
    courseCode: string;
    instructor: string;
    group: string;
    date: string;
    ticker: string;
    members?: string[];
  };
  sectionMeta?: {
    chapterIndex: string;
    topics: string[];
    sectionBadge?: string;
  };
  kpis?: KpiMetric[];
  executiveBrief?: {
    decisions: string[];
    methodNote: string;
    chapters: {
      index: string;
      title: string;
      scope: string;
      accent: 'blue' | 'orange' | 'green' | 'navy';
    }[];
  };
  splitMedia?: {
    imageKey: ImageAssetKey;
    imageCaption: string;
    imagePosition?: 'left' | 'right';
    imageFit?: ImageFitMode;
    customImageUrl?: string;
    bullets: { heading: string; text: string }[];
    callout?: { label: string; value: string; accent: 'blue' | 'orange' | 'green' };
  };
  tabs?: TabItem[];
  timeline?: {
    steps: TimelineStep[];
    footerNote?: string;
    teamList?: { name: string; mssv: string; role?: string }[];
    formsSummary?: {
      title: string;
      badge: string;
      text: string;
      accent: 'blue' | 'orange' | 'green';
    }[];
  };
  chart?: {
    config: ChartConfig;
    insights: { label: string; value: string; text: string; accent: 'blue' | 'orange' | 'green' }[];
  };
  comparison?: {
    columns: ComparisonColumn[];
    keyTakeaway: string;
  };
  matrix?: {
    table: MatrixTable;
    summaryPoints: string[];
  };
  quiz?: QuizConfig;
  quote?: {
    statement: string;
    attribution: string;
    pillars: { title: string; detail: string; accent: 'blue' | 'orange' | 'green' }[];
  };
  bento?: {
    cards: { title: string; metric?: string; text: string; accent: 'blue' | 'orange' | 'green' }[];
    images: SlideImageSlot[];
  };
  photoShowcase?: {
    images: SlideImageSlot[];
    highlights: { label: string; text: string; accent: 'blue' | 'orange' | 'green' }[];
  };
  diagram?: {
    layoutMode?: 'wide' | 'split' | 'dual' | 'triple' | 'gallery-tabs';
    items: {
      id: string;
      imageUrl: string;
      caption: string;
      sourcePage: string;
      badge?: string;
      group?: string;
    }[];
    compactTable?: {
      title: string;
      headers: string[];
      rows: {
        label: string;
        detail: string;
        value: string;
        pct: number;
        alert?: boolean;
      }[];
      summary?: string;
    };
    highlights: { label: string; text: string; accent: 'blue' | 'orange' | 'green' }[];
    footerNote?: string;
  };
  ishikawa?: {
    effectTitle: string;
    effectSubtitle?: string;
    caption: string;
    sourcePage: string;
    originalImageUrl?: string;
    topBranches: {
      category: string;
      accent: 'blue' | 'orange' | 'green';
      causes: string[];
    }[];
    bottomBranches: {
      category: string;
      accent: 'blue' | 'orange' | 'green';
      causes: string[];
    }[];
    sideNotes?: {
      label: string;
      badge?: string;
      text: string;
      accent: 'blue' | 'orange' | 'green';
    }[];
    takeaway: string;
  };
  closing?: {
    actionPillars: { title: string; detail: string; accent: 'blue' | 'orange' | 'green' }[];
    references: string[];
    teamMembers: string[];
    contactNote: string;
  };
}

export interface ProjectSaveState {
  version: 2;
  savedAt: string;
  slides: SlideData[];
  customLogoUrl: string | null;
  customImages: Partial<Record<ImageAssetKey, string>>;
}
