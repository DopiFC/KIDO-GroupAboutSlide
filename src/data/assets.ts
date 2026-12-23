import type { ImageAssetKey, SlideData, SlideImageSlot } from '../types/presentation';

export interface DefaultImageAsset {
  src: string;
  alt: string;
  title: string;
}

export const DEFAULT_IMAGE_ASSETS: Record<ImageAssetKey, DefaultImageAsset> = {
  campus: {
    src: './images/kido_bakery_qc_lab.jpg',
    alt: 'Phòng kiểm soát chất lượng (QC/QA) ngành hàng bánh tại nhà máy thực phẩm hiện đại',
    title: 'Phòng Kiểm định Chất lượng (QC/QA) Ngành hàng Bánh',
  },
  aiFactory: {
    src: './images/kido_bakery_production.jpg',
    alt: 'Dây chuyền sản xuất và nướng bánh công nghiệp tự động hóa đạt chuẩn vệ sinh',
    title: 'Dây chuyền Sản xuất Bánh Công nghiệp Chuẩn GMP',
  },
  digitalTransform: {
    src: './images/kido_supply_chain_logistics.jpg',
    alt: 'Trung tâm kho vận và phân phối chuỗi cung ứng thực phẩm kiểm soát nhiệt độ',
    title: 'Kho vận & Phân phối Chuỗi cung ứng Thực phẩm',
  },
  telecomDataCenter: {
    src: './images/kido_raw_ingredients_qc.jpg',
    alt: 'Kiểm tra nguyên liệu đầu vào ngành hàng bánh: bột mì, bơ, trứng và độ ẩm',
    title: 'Kiểm soát Chất lượng Nguyên liệu Đầu vào (IQC)',
  },
  education: {
    src: './images/kido_bakery_qc_lab.jpg',
    alt: 'Đội ngũ chuyên viên kiểm định cảm quan và an toàn thực phẩm ngành hàng bánh',
    title: 'Đội ngũ Kiểm định & An toàn Thực phẩm',
  },
  boardroom: {
    src: './images/kido_supply_chain_logistics.jpg',
    alt: 'Hệ thống điều phối kho bãi và truy xuất nguồn gốc chuỗi cung ứng bánh',
    title: 'Điều phối Chuỗi cung ứng & Truy xuất Nguồn gốc',
  },
  globalEngineers: {
    src: './images/kido_bakery_production.jpg',
    alt: 'Giám sát thông số vận hành và kiểm tra bán thành phẩm trên băng chuyền sản xuất bánh',
    title: 'Kiểm soát Chất lượng Trong Quá trình (IPQC)',
  },
  semiconductorCloud: {
    src: './images/kido_raw_ingredients_qc.jpg',
    alt: 'Đo lường độ ẩm, định lượng và tiêu chuẩn hóa nguyên liệu làm bánh',
    title: 'Tiêu chuẩn hóa & Đo lường Nguyên liệu',
  },
};

export const ALL_IMAGE_KEYS: ImageAssetKey[] = [
  'campus',
  'aiFactory',
  'digitalTransform',
  'telecomDataCenter',
  'boardroom',
  'globalEngineers',
  'semiconductorCloud',
  'education',
];

/**
 * Deterministically assigns curated KIDO bakery & supply-chain QC photography
 * based on chapter, topic, and layout while keeping every slot independently replaceable.
 */
export function getSlideVisualImages(slide: SlideData): SlideImageSlot[] {
  if (slide.hideMediaStrip) return [];
  if (slide.visualImages && slide.visualImages.length > 0) {
    return slide.visualImages;
  }

  if (slide.layout === 'split-image' && slide.splitMedia) {
    return [
      {
        id: `split-${slide.id}`,
        imageKey: slide.splitMedia.imageKey,
        customUrl: slide.splitMedia.customImageUrl,
        caption: slide.splitMedia.imageCaption,
        fit: slide.splitMedia.imageFit ?? 'cover',
      },
    ];
  }

  if (slide.layout === 'bento-gallery' && slide.bento?.images.length) {
    return slide.bento.images;
  }

  if (slide.layout === 'photo-showcase' && slide.photoShowcase?.images.length) {
    return slide.photoShowcase.images;
  }

  if (slide.layout === 'interactive-tabs' && slide.tabs) {
    const tabImgs = slide.tabs
      .filter((t) => Boolean(t.imageKey))
      .slice(0, 3)
      .map((t, i) => ({
        id: `tab-img-${slide.id}-${i}`,
        imageKey: t.imageKey!,
        caption: t.label,
        fit: 'cover' as const,
      }));
    if (tabImgs.length > 0) return tabImgs;
  }

  if (
    slide.layout === 'audience-quiz' ||
    slide.layout === 'blank' ||
    slide.layout === 'diagram-showcase' ||
    slide.layout === 'ishikawa-fishbone'
  ) {
    return [];
  }

  const textHint = `${slide.title} ${slide.kicker} ${slide.subtitle ?? ''}`.toLowerCase();

  if (slide.layout === 'cover') {
    return [
      {
        id: `cover-bg-${slide.id}`,
        imageKey: 'aiFactory',
        customUrl: './images/kido_pdf/kido_cover_products.jpg',
        caption: "Bộ sản phẩm bánh tươi KIDO's Bakery (Trang bìa PDF)",
        fit: 'cover',
      },
    ];
  }

  if (slide.layout === 'section-divider') {
    const chapterBg: Record<number, ImageAssetKey> = {
      1: 'campus',
      2: 'telecomDataCenter',
      3: 'aiFactory',
      4: 'digitalTransform',
      5: 'boardroom',
    };
    const key = chapterBg[slide.chapterNumber] ?? 'campus';
    return [
      {
        id: `sec-bg-${slide.id}`,
        imageKey: key,
        caption: DEFAULT_IMAGE_ASSETS[key].title,
        fit: 'cover',
      },
    ];
  }

  if (slide.layout === 'closing-qa') {
    return [
      {
        id: `close-bg-${slide.id}`,
        imageKey: 'campus',
        caption: DEFAULT_IMAGE_ASSETS.campus.title,
        fit: 'cover',
      },
    ];
  }

  const pickPrimaryPair = (): [ImageAssetKey, ImageAssetKey] => {
    if (textHint.includes('nguyên liệu') || textHint.includes('đầu vào') || textHint.includes('iqc')) {
      return ['telecomDataCenter', 'campus'];
    }
    if (textHint.includes('sản xuất') || textHint.includes('nhà máy') || textHint.includes('dây chuyền')) {
      return ['aiFactory', 'campus'];
    }
    if (textHint.includes('kho') || textHint.includes('vận tải') || textHint.includes('phân phối') || textHint.includes('logistics')) {
      return ['digitalTransform', 'aiFactory'];
    }
    if (textHint.includes('kiểm định') || textHint.includes('haccp') || textHint.includes('iso') || textHint.includes('chất lượng')) {
      return ['campus', 'telecomDataCenter'];
    }
    const byChapter: Record<number, [ImageAssetKey, ImageAssetKey]> = {
      0: ['campus', 'aiFactory'],
      1: ['campus', 'telecomDataCenter'],
      2: ['telecomDataCenter', 'aiFactory'],
      3: ['aiFactory', 'digitalTransform'],
      4: ['digitalTransform', 'campus'],
      5: ['campus', 'digitalTransform'],
    };
    return byChapter[slide.chapterNumber] ?? ['campus', 'aiFactory'];
  };

  const [primary, secondary] = pickPrimaryPair();

  if (slide.layout === 'big-kpi') {
    return [
      {
        id: `kpi-img-1-${slide.id}`,
        imageKey: primary,
        caption: DEFAULT_IMAGE_ASSETS[primary].title,
        fit: 'cover',
      },
      {
        id: `kpi-img-2-${slide.id}`,
        imageKey: secondary,
        caption: DEFAULT_IMAGE_ASSETS[secondary].title,
        fit: 'cover',
      },
    ];
  }

  if (
    slide.layout === 'ecosystem-matrix' &&
    (slide.matrix?.table.rows.length ?? 0) >= 6
  ) {
    return [];
  }

  if (
    slide.layout === 'comparison-grid' &&
    (slide.comparison?.columns.some((c) => c.rows.length >= 5) ?? false)
  ) {
    return [];
  }

  if (
    slide.layout === 'process-timeline' ||
    slide.layout === 'quote' ||
    slide.layout === 'comparison-grid' ||
    slide.layout === 'ecosystem-matrix'
  ) {
    return [
      {
        id: `strip-img-1-${slide.id}`,
        imageKey: primary,
        caption: DEFAULT_IMAGE_ASSETS[primary].title,
        fit: 'cover',
      },
      {
        id: `strip-img-2-${slide.id}`,
        imageKey: secondary,
        caption: DEFAULT_IMAGE_ASSETS[secondary].title,
        fit: 'cover',
      },
    ];
  }

  if (slide.layout === 'data-chart') {
    return [
      {
        id: `chart-img-${slide.id}`,
        imageKey: primary,
        caption: DEFAULT_IMAGE_ASSETS[primary].title,
        fit: 'cover',
      },
    ];
  }

  return [];
}
