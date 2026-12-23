import type { SlideData } from '../types/presentation';

export interface ChapterMeta {
  number: number;
  title: string;
  shortTitle: string;
  firstSlideId: number;
}

export const CHAPTERS: ChapterMeta[] = [
  { number: 0, title: 'Trang bìa', shortTitle: 'Bìa', firstSlideId: 1 },
  { number: 1, title: 'Khung nội dung mẫu', shortTitle: 'Slide mẫu', firstSlideId: 2 },
];

/**
 * Clean Slate Starter Deck for Tập đoàn KIDO — Ngành hàng Bánh.
 * Zero fabricated business facts or metrics: users edit directly or add new slides
 * using the built-in real-time visual editor, layout switcher, tables, and charts.
 */
export const slidesData: SlideData[] = [
  {
    id: 1,
    chapterNumber: 0,
    chapterTitle: 'Trang bìa',
    layout: 'cover',
    theme: 'light',
    kicker: 'BÀI THUYẾT TRÌNH · QUẢN TRỊ CHẤT LƯỢNG CHUỖI CUNG ỨNG',
    title:
      'QUẢN TRỊ CHẤT LƯỢNG TRONG CHUỖI CUNG ỨNG NGÀNH HÀNG BÁNH TẠI CÔNG TY CỔ PHẦN TẬP ĐOÀN KIDO',
    subtitle:
      'Khung trình chiếu chuẩn nhận diện Tập đoàn KIDO — Bật chế độ Chỉnh sửa để cập nhật trực tiếp thông tin nhóm, đề cương và dữ liệu nghiên cứu.',
    coverMeta: {
      university: '[Tên Trường / Khoa / Đơn vị]',
      course: 'Quản trị Chất lượng Chuỗi cung ứng',
      courseCode: '[Mã học phần / Mã lớp]',
      instructor: '[Họ tên Giảng viên hướng dẫn]',
      group: '[Nhóm / Người thuyết trình]',
      date: '[Địa điểm, Tháng / Năm]',
      ticker: 'TẬP ĐOÀN KIDO · NGÀNH HÀNG BÁNH',
    },
    speakerNotes: [
      'Giới thiệu đề tài: Quản trị chất lượng trong chuỗi cung ứng ngành hàng bánh tại Công ty Cổ phần Tập đoàn KIDO.',
      'Bật chế độ Chỉnh sửa ở thanh trên cùng để cập nhật trực tiếp tên nhóm, giảng viên, ngày trình bày hoặc thay logo tùy chỉnh.',
      'Sử dụng nút + Slide mới hoặc + Slide trắng để xây dựng các chương nội dung từ tài liệu nghiên cứu của nhóm.',
    ],
  },
  {
    id: 2,
    chapterNumber: 1,
    chapterTitle: 'Khung nội dung mẫu',
    layout: 'split-image',
    theme: 'light',
    kicker: 'SLIDE MẪU · KHUNG NỘI DUNG CHUẨN KIDO',
    title: 'Khung nội dung mẫu — Nhấp trực tiếp để soạn thảo',
    subtitle:
      'Thiết kế nền sáng tương phản cao chuẩn FMCG, hỗ trợ đổi 11 mẫu bố cục, 5 kiểu Box, chèn bảng, ảnh, biểu đồ động và đồng bộ thời gian thực.',
    splitMedia: {
      imageKey: 'campus',
      imagePosition: 'right',
      imageCaption:
        'Ảnh minh họa kiểm soát chất lượng ngành hàng bánh — Nhấp ảnh để thay ảnh thực tế của nhóm',
      bullets: [
        {
          heading: 'Khung ý chính 01 — Kiểm soát đầu vào & Tiêu chuẩn',
          text: 'Nhấp trực tiếp vào đoạn văn bản này ở chế độ Chỉnh sửa để nhập nội dung nghiên cứu thực tế về nguyên liệu, nhà cung cấp hoặc tiêu chuẩn chất lượng.',
        },
        {
          heading: 'Khung ý chính 02 — Vận hành & Trực quan hóa dữ liệu',
          text: 'Dùng thanh công cụ phía trên để thêm bảng danh sách nhóm, dán bảng số liệu từ Word/Excel, tạo biểu đồ động hoặc chuyển đổi bố cục chỉ với 1 chạm.',
        },
        {
          heading: 'Khung ý chính 03 — Cộng tác & Xuất file trình chiếu',
          text: 'Mọi chỉnh sửa được đồng bộ trực tiếp theo thời gian thực giữa Admin, Cộng tác viên và Khách xem; hỗ trợ hoàn tác Ctrl + Z và xuất PowerPoint / PDF.',
        },
      ],
      callout: {
        label: 'Gợi ý biên tập nhanh',
        value: 'Bật Chỉnh sửa để nhập nội dung thực tế',
        accent: 'orange',
      },
    },
    speakerNotes: [
      'Đây là slide mẫu chuẩn nền sáng của bộ giao diện KIDO để trình bày chữ kết hợp hình ảnh minh họa.',
      'Bạn có thể giữ lại slide này làm chương 1 bằng cách sửa trực tiếp chữ và ảnh, hoặc bấm Đổi bố cục để chuyển sang KPI, Bảng ma trận hay Biểu đồ.',
    ],
  },
];
