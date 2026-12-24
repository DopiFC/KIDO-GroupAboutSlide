import type { SlideData } from '../types/presentation';
import { sanitizeDeck } from '../utils/textSanitizer';
import { slidesPart1 } from './slidesPart1';
import { slidesPart2 } from './slidesPart2';
import { slidesPart3 } from './slidesPart3';

export interface ChapterMeta {
  number: number;
  title: string;
  shortTitle: string;
}

export const CHAPTERS: readonly ChapterMeta[] = [
  { number: 0, title: 'Mở đầu, Phụ lục & Tổng kết', shortTitle: 'Mở đầu & Tổng kết' },
  { number: 1, title: 'Chương 1. Cơ sở lý luận', shortTitle: 'C1. Cơ sở lý luận' },
  { number: 2, title: "Chương 2. Quản trị chất lượng tại KIDO's Bakery", shortTitle: "C2. KIDO's Bakery" },
  { number: 3, title: 'Chương 3. Đánh giá rủi ro và lựa chọn ưu tiên', shortTitle: 'C3. Rủi ro & Ưu tiên' },
  { number: 4, title: 'Chương 4. Giải pháp và tổ chức thực hiện', shortTitle: 'C4. Giải pháp & 90 ngày' },
] as const;

const RAW_SLIDES_DATA: SlideData[] = [
  ...slidesPart1,
  ...slidesPart2,
  ...slidesPart3,
];

const SANITIZED_INITIAL_DECK = sanitizeDeck(RAW_SLIDES_DATA);

export const INITIAL_DECK_SANITIZE_STATS = {
  totalRemoved: SANITIZED_INITIAL_DECK.totalRemoved,
  affectedSlides: SANITIZED_INITIAL_DECK.affectedSlides,
} as const;

export const slidesData: SlideData[] = SANITIZED_INITIAL_DECK.slides;
