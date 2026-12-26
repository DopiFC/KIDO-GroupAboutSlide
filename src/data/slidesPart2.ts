import type { SlideData } from '../types/presentation';

export const slidesPart2: SlideData[] = [
  /* ============================================================
   * SLIDE 9 — CHƯƠNG 2: SƠ ĐỒ VẬN HÀNH 7 LÀN & 4 KHÂU TRUY XUẤT (~1 phút)
   * ============================================================ */
  {
    id: 9,
    chapterNumber: 2,
    chapterTitle: "Chương 2. Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: 'CHƯƠNG 2 · LUỒNG VẬN HÀNH LIÊN PHÒNG BAN TẠI NHÀ MÁY TÂN THỚI HIỆP',
    title: 'Sơ đồ vận hành 7 làn & 4 khâu bàn giao quyết định truy xuất',
    subtitle:
      '7 làn chức năng (BOD/MKT-Sale, R&D, Supply Planning, OM, QA, Warehouse, Sản xuất – Kỹ thuật) — bấm vào sơ đồ để phóng to đọc chi tiết',
    diagram: {
      layoutMode: 'wide',
      items: [
        {
          id: 'diag-7-lanes',
          imageUrl: './images/kido_pdf/hinh_2_5_so_do_van_hanh.png',
          caption: 'Sơ đồ vận hành 7 làn liên phòng ban tại Nhà máy Tân Thới Hiệp',
          sourcePage: '',
          badge: 'Sơ đồ 7 làn · Nhấp phóng to',
        },
      ],
      highlights: [
        {
          label: '1. R&D & Mua hàng',
          text: 'Chốt rõ phiên bản tiêu chuẩn kỹ thuật và ngày hiệu lực khi đổi công thức hay vật tư mới.',
          accent: 'blue',
        },
        {
          label: '2. QC, Kho & Sản xuất',
          text: 'Tách biệt kiểm tra trước nhập kho với kiểm tra lưu kho trước khi cấp phát ra dây chuyền.',
          accent: 'orange',
        },
        {
          label: '3. Sản xuất & QA/QC',
          text: 'Ghi khớp ca làm việc, mã máy và thời điểm kiểm tra trên cùng hồ sơ mẻ sản xuất.',
          accent: 'green',
        },
        {
          label: '4. Kinh doanh & QA',
          text: 'Liên kết mã lô, chứng từ giao nhận và mẫu lưu để truy ngược nguyên nhân khi có phản ánh.',
          accent: 'blue',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Sơ đồ 7 làn mô tả luồng phối hợp tại Nhà máy Tân Thới Hiệp từ BOD, Kinh doanh, R&D, Kế hoạch, OM, QA, Kho đến Sản xuất – Kỹ thuật; có thể bấm phóng to để xem chi tiết.',
      'Nhóm xác định 4 điểm bàn giao quyết định khả năng truy xuất: R&D với Mua hàng chốt phiên bản tiêu chuẩn và ngày hiệu lực; QC, Kho với Sản xuất tách kiểm tra nhập kho khỏi kiểm tra lưu kho trước cấp phát; Sản xuất với QA/QC ghi khớp ca, máy, thời điểm đo; Kinh doanh với QA nối mã lô, chứng từ giao nhận và mẫu lưu. Đứt một khâu sẽ khiến điều tra lỗi rơi vào suy đoán.',
    ],
  },

  /* ============================================================
   * SLIDE 10 — CHƯƠNG 2: CƠ CẤU NHÂN SỰ QA/QC & KHOẢNG TRỐNG (~1 phút)
   * ============================================================ */
  {
    id: 10,
    chapterNumber: 2,
    chapterTitle: "Chương 2. Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: 'CHƯƠNG 2 · CƠ CẤU TỔ CHỨC & PHÂN BỔ NGUỒN LỰC QA/QC',
    title: 'Cơ cấu QA/QC online & Định biên 14/16 nhân sự dọc chuỗi',
    subtitle:
      'Nguồn lực tập trung mạnh tại khâu sản xuất (10/10), mỏng ở đầu vào (1/1) và trống hoàn toàn ở khâu thị trường (0/2)',
    diagram: {
      layoutMode: 'split',
      items: [
        {
          id: 'diag-org-qa',
          imageUrl: './images/kido_pdf/hinh_2_4_co_cau_qa.png',
          caption: 'Sơ đồ cơ cấu tổ chức QA và 4 nhóm QC online (Bánh mì, Dorayaki, Bông lan/miniBAO, Nhân xốt)',
          sourcePage: '',
          badge: 'Cơ cấu QA & QC online',
        },
      ],
      compactTable: {
        title: 'Phân bổ định biên theo 4 mắt xích',
        headers: ['Mắt xích', 'Định biên'],
        summary: 'Tổng: 14 / 16 (87,5%)',
        rows: [
          {
            label: 'Đầu vào (QA NVL – NCC)',
            detail: '1 chuyên viên phụ trách đa nhóm NVL & NCC',
            value: '1 / 1',
            pct: 100,
          },
          {
            label: 'Hệ thống & Luật định',
            detail: 'Giám đốc QA, Trưởng nhóm HT/Luật, QA hệ thống',
            value: '3 / 3',
            pct: 100,
          },
          {
            label: 'Sản xuất & Phòng LAB',
            detail: 'Phó phòng QA, LAB (2), QA TP (1), 4 nhóm QC online (6)',
            value: '10 / 10',
            pct: 100,
          },
          {
            label: 'Thị trường (Bắc & Nam)',
            detail: 'Chuyên viên miền Nam (0/1) · Miền Bắc (0/1)',
            value: '0 / 2',
            pct: 0,
            alert: true,
          },
        ],
      },
      highlights: [
        {
          label: 'Mỏng đầu vào — Áp lực mùa vụ',
          text: 'Chỉ 1 nhân sự QA NVL–NCC gánh đa nhóm rủi ro nguyên liệu/bao bì, rất dễ quá tải khi sản lượng Trung thu tăng đột biến.',
          accent: 'orange',
        },
        {
          label: 'Khoảng trống 0/2 tại thị trường',
          text: 'Khuyết cả hai vị trí QA thị trường Nam – Bắc khiến tín hiệu từ NPP/điểm bán thiếu đầu mối thẩm tra kỹ thuật độc lập.',
          accent: 'blue',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Về nhân sự, phòng QA cùng 4 nhóm QC online bám sát dây chuyền Bánh mì, Dorayaki, Bông lan – miniBAO và Nhân xốt. Định biên hiện đạt 14/16 người theo 4 mắt xích.',
      'Khâu hệ thống đủ 3/3 và sản xuất đủ 10/10, tạo thế mạnh kiểm soát trong xưởng. Tuy nhiên lộ rõ hai điểm nghẽn: đầu vào chỉ có 1 chuyên viên QA nguyên liệu – nhà cung cấp gánh đa nhóm rủi ro nên dễ quá tải mùa Trung thu; còn thị trường đang trống hoàn toàn 0/2 ở cả hai miền Nam – Bắc, thiếu đầu mối thẩm tra độc lập khi hàng rời nhà máy.',
    ],
  },

  /* ============================================================
   * SLIDE 11 — CHƯƠNG 2: THỰC HÀNH 5S & HỆ THỐNG TÀI LIỆU ATTP (~1 phút)
   * ============================================================ */
  {
    id: 11,
    chapterNumber: 2,
    chapterTitle: "Chương 2. Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: 'CHƯƠNG 2 · HIỆN TRƯỜNG 5S & KIẾN TRÚC TÀI LIỆU AN TOÀN THỰC PHẨM',
    title: 'Thực hành 5S tại nhà máy & Hệ thống tài liệu ATTP – DMS',
    subtitle:
      'Chọn tab lọc hoặc bấm trực tiếp vào từng hình để phóng to so sánh — hiệu quả 5S phải được kiểm chứng xuyên suốt các ca cao điểm',
    diagram: {
      layoutMode: 'gallery-tabs',
      items: [
        {
          id: 'img-5s-s2',
          imageUrl: './images/kido_pdf/hinh_2_6_5s_sap_xep.jpg',
          caption: 'S2 — Sắp xếp dụng cụ và găng tay theo vị trí định danh',
          sourcePage: '',
          badge: '5S · S2 Sắp xếp',
          group: 'Thực hành 5S',
        },
        {
          id: 'img-5s-s3',
          imageUrl: './images/kido_pdf/hinh_b3_5s_sach_se.jpg',
          caption: 'S3 — Sạch sẽ hiện trường sản xuất (Đối chiếu Trước – Sau)',
          sourcePage: '',
          badge: '5S · S3 Sạch sẽ',
          group: 'Thực hành 5S',
        },
        {
          id: 'img-5s-s4',
          imageUrl: './images/kido_pdf/hinh_b4_5s_san_soc.jpg',
          caption: 'S4 — Duy trì 5 phút làm 3S hằng ngày theo ca sản xuất',
          sourcePage: '',
          badge: '5 phút làm 3S',
          group: 'Thực hành 5S',
        },
        {
          id: 'img-5s-s5',
          imageUrl: './images/kido_pdf/hinh_b5_5s_san_sang.jpg',
          caption: 'S5 — Đánh giá 5S định kỳ và công khai kết quả theo khu vực',
          sourcePage: '',
          badge: 'Đánh giá 5S định kỳ',
          group: 'Thực hành 5S',
        },
        {
          id: 'img-thap-attp',
          imageUrl: './images/kido_pdf/hinh_b1_thap_attp.png',
          caption: 'Tháp 5 tầng tài liệu ATTP: GMP/Zoning → SSOP → QP/Risk → EMP/Allergen → HACCP',
          sourcePage: '',
          badge: 'Tháp tài liệu ATTP',
          group: 'Tài liệu ATTP & DMS',
        },
        {
          id: 'img-dms',
          imageUrl: './images/kido_pdf/hinh_b2_phan_loai_tai_lieu.png',
          caption: 'Sơ đồ phân loại và kiểm soát phiên bản tài liệu DMS',
          sourcePage: '',
          badge: 'Phân loại DMS',
          group: 'Tài liệu ATTP & DMS',
        },
      ],
      highlights: [
        {
          label: 'Phân biệt "đúng vị trí" với "đủ điều kiện sử dụng"',
          text: 'Dụng cụ treo đúng chỗ (S2) chưa đồng nghĩa đã hoàn thành vệ sinh, đạt chuẩn vi sinh hay sẵn sàng chạy mã bánh kế tiếp.',
          accent: 'blue',
        },
        {
          label: 'Kiểm chứng xuyên suốt các lần bàn giao ca',
          text: 'Ảnh chụp tại một thời điểm chỉ phản ánh trạng thái tức thời; kỷ luật 5S thực chất phải giữ ổn định qua các ca cao điểm và lúc chuyển mã.',
          accent: 'orange',
        },
        {
          label: 'Kết nối 5 tầng ATTP & DMS xuống thao tác',
          text: 'Tầng EMP/Allergen và HACCP chỉ phát huy hiệu lực khi phiên bản tài liệu trên DMS đồng nhất với bảng hướng dẫn ngay tại chuyền.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Slide tập hợp trọn bộ tư liệu hiện trường 5S và kiến trúc tài liệu ATTP, hỗ trợ lọc tab và phóng to. Nhóm ảnh 5S gồm S2 sắp xếp dụng cụ, S3 sạch sẽ trước – sau, 5 phút làm 3S hằng ngày và đánh giá định kỳ. Bên cạnh là tháp 5 tầng tài liệu ATTP từ GMP/Zoning, SSOP, QP/Risk, EMP/Allergen đến HACCP và sơ đồ phân loại DMS.',
      'Ý nghĩa quản trị cốt lõi là phải tách bạch "đúng vị trí" với "đã vệ sinh sạch và đủ điều kiện dùng", đồng thời kiểm chứng tính duy trì xuyên suốt các lần bàn giao ca cao điểm chứ không chỉ qua một bức ảnh đơn lẻ.',
    ],
  },

  /* ============================================================
   * SLIDE 12 — CHƯƠNG 2: 4 CHỈ TIÊU CHẤT LƯỢNG & BẤT CẬP (~1 phút)
   * ============================================================ */
  {
    id: 12,
    chapterNumber: 2,
    chapterTitle: "Chương 2. Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: 'CHƯƠNG 2 · HỆ THỐNG ĐO LƯỜNG & CHỈ TIÊU CHẤT LƯỢNG HIỆN HÀNH',
    title: '4 Chỉ tiêu chất lượng KIDO & 3 phát hiện phản biện đo lường',
    subtitle:
      'Bộ 4 công thức (% FPD, Sự cố chất lượng, % Khiếu nại khách hàng, % Hàng trả về) còn lệch đơn vị đo và chưa liên kết theo mã lô',
    diagram: {
      layoutMode: 'dual',
      items: [
        {
          id: 'diag-kpi-12',
          imageUrl: './images/kido_pdf/hinh_2_7_fpd_su_co.png',
          caption: 'Chỉ tiêu nội bộ: % FPD (lỗi sau đóng gói) & Sự cố chất lượng (vụ KPH NVL – BTP – TP)',
          sourcePage: '',
          badge: '% FPD & Sự cố KPH',
        },
        {
          id: 'diag-kpi-34',
          imageUrl: './images/kido_pdf/hinh_2_8_khieu_nai_tra_hang.png',
          caption: 'Chỉ tiêu thị trường: % Khiếu nại khách hàng & % Hàng trả về theo giá trị',
          sourcePage: '',
          badge: '% Khiếu nại & Hàng trả về',
        },
      ],
      highlights: [
        {
          label: '1. Nghịch lý giữa Sự cố KPH và % FPD',
          text: 'Khi QC chặn chặt NVL đầu vào, số vụ KPH tăng lên nhưng lại là tín hiệu phòng ngừa tích cực giúp kéo giảm mạnh % FPD cuối chuyền.',
          accent: 'green',
        },
        {
          label: '2. Lệch đơn vị đo ở % Khiếu nại',
          text: 'Công thức tính theo số sản phẩm bị than phiền / tổng sản phẩm xuất bán × 100, nhưng thực tế ghi nhận theo số vụ và gộp cả lỗi dịch vụ, phân phối.',
          accent: 'blue',
        },
        {
          label: '3. Nhiễu cơ cấu giá ở % Hàng trả về',
          text: 'Tính theo giá trị hàng bị từ chối / doanh số × 100 khiến biến động cơ cấu SKU cao giá – thấp giá làm sai lệch tín hiệu lỗi kỹ thuật thực.',
          accent: 'orange',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'KIDO đang điều hành theo 4 chỉ tiêu chất lượng chính: tỷ lệ lỗi sau đóng gói % FPD, số vụ sự cố không phù hợp của NVL – BTP – TP, % khiếu nại khách hàng và % hàng trả về.',
      'Nhóm rút ra ba phản biện quan trọng. Thứ nhất, số vụ KPH tăng khi chặn sớm nguyên liệu lỗi lại là tín hiệu tốt giúp giảm FPD cuối chuyền, nên không thể đọc rời rạc. Thứ hai, công thức khiếu nại quy định tính theo số sản phẩm nhưng dữ liệu thực lại ghi theo số vụ và gộp lẫn lỗi dịch vụ, phân phối. Thứ ba, % hàng trả về tính theo giá trị doanh số dễ bị nhiễu bởi cơ cấu giá bán từng dòng bánh.',
    ],
  },

  /* ============================================================
   * SLIDE 13 — MỞ CHƯƠNG 3: ĐÁNH GIÁ RỦI RO & ƯU TIÊN (~10–15 giây)
   * ============================================================ */
  {
    id: 13,
    chapterNumber: 3,
    chapterTitle: 'Chương 3. Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'section-divider',
    theme: 'light',
    kicker: 'CHƯƠNG 3 · PHÂN TÍCH RỦI RO VẬN HÀNH & KHOẢNG TRỐNG NGUỒN LỰC',
    title: 'Đánh giá Rủi ro Chất lượng và Lựa chọn Thứ tự Ưu tiên',
    subtitle:
      'Mổ xẻ các tình huống sai lệch điển hình từ đầu vào, sai lệch khối lượng, chuyển mã 5S đến phản hồi thị trường để nhận diện đúng chi phí phát hiện muộn và 4 nguy cơ cần ưu tiên.',
    sectionMeta: {
      chapterIndex: '03',
      sectionBadge: 'Rủi ro vận hành & Ưu tiên',
      topics: [
        'Rủi ro thay đổi NVL & Biểu đồ Xương cá sai lệch khối lượng bánh',
        'Kỷ luật 5S chuyển mã, phân tách hồ sơ khiếu nại & 4 nhóm COQ',
        '3 yếu tố thành công nền tảng & 4 nguy cơ cần ưu tiên xử lý',
      ],
    },
    speakerNotes: [
      'Chuyển chương (~10–15 giây).',
      'Bước sang Chương 3, nhóm phân tích các điểm phát sinh rủi ro dọc chuỗi từ nguyên liệu, khối lượng bánh, chuyển mã 5S đến chi phí phát hiện muộn theo COQ và chốt thứ tự ưu tiên.',
    ],
  },

  /* ============================================================
   * SLIDE 14 — CHƯƠNG 3: RỦI RO ĐẦU VÀO & ISHIKAWA KHỐI LƯỢNG (~1 phút)
   * ============================================================ */
  {
    id: 14,
    chapterNumber: 3,
    chapterTitle: 'Chương 3. Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'ishikawa-fishbone',
    theme: 'light',
    kicker: 'CHƯƠNG 3 · RỦI RO ĐẦU VÀO & PHÂN TÍCH SAI LỆCH KHỐI LƯỢNG BÁNH',
    title: 'Biểu đồ Xương cá 6 nhánh & Logic điều tra sai lệch khối lượng',
    subtitle:
      'Xác minh độ tin cậy phép cân trước, đối chiếu cùng mẻ trước – sau công đoạn để tránh chỉnh máy sai hoặc tăng bột gây lãng phí ngầm',
    ishikawa: {
      caption: 'Biểu đồ Xương cá (Ishikawa) 6 nhóm giả thuyết nguyên nhân sai lệch khối lượng bánh',
      sourcePage: '',
      originalImageUrl: './images/kido_pdf/hinh_3_1_ishikawa.png',
      effectTitle: 'Sai lệch khối lượng bánh',
      effectSubtitle: '6 nhóm giả thuyết (5M1E)',
      topBranches: [
        {
          category: 'NGUYÊN LIỆU',
          accent: 'blue',
          causes: ['Độ ẩm, độ nở bột dao động', 'Tỷ trọng, độ đặc nhân thay đổi'],
        },
        {
          category: 'THIẾT BỊ',
          accent: 'orange',
          causes: ['Mòn bộ chia bột, bơm nhân', 'Nhiệt độ lò nướng không đều'],
        },
        {
          category: 'PHƯƠNG PHÁP',
          accent: 'green',
          causes: ['Thời gian ủ & nướng chưa đều', 'Thiếu xác nhận mẻ đầu đổi mã'],
        },
      ],
      bottomBranches: [
        {
          category: 'CON NGƯỜI',
          accent: 'blue',
          causes: ['Chỉnh máy theo kinh nghiệm', 'Thao tác giao ca chưa đồng đều'],
        },
        {
          category: 'ĐO LƯỜNG',
          accent: 'orange',
          causes: ['Cân kiểm tra chưa hiệu chuẩn', 'Điểm & tần suất lấy mẫu lệch'],
        },
        {
          category: 'MÔI TRƯỜNG',
          accent: 'green',
          causes: ['Nhiệt độ, độ ẩm xưởng biến đổi', 'Ảnh hưởng lên men & thoát ẩm'],
        },
      ],
      sideNotes: [
        {
          label: 'Rủi ro thay đổi NVL / NCC — Phân biệt 3 nguyên nhân',
          badge: 'Đầu vào & Tồn kho cũ',
          text: '(1) NCC giao sai quy cách; (2) Tiêu chuẩn mua hàng chưa đủ chặt; (3) Lỗi thiết bị vận hành. Đồng thời phải tách biệt và kiểm soát tồn kho vật tư cũ khi đổi chuẩn.',
          accent: 'blue',
        },
        {
          label: 'Logic điều tra & Công thức hao hụt tương đối',
          badge: '(KL đầu − KL cuối) / KL đầu × 100',
          text: 'Hao hụt tương đối (%) = (KL đầu − KL cuối) / KL đầu × 100. Phải kiểm chứng cân trước, rồi đối chiếu cùng mẻ trước/sau công đoạn để tránh chỉnh sai máy hoặc tăng bột bù gây lãng phí ngầm dù FPD giảm.',
          accent: 'orange',
        },
      ],
      takeaway:
        'Biểu đồ Xương cá là bản đồ giả thuyết để khoanh vùng đúng điểm kiểm tra, không thay thế bước đo kiểm chứng theo từng mẻ sản xuất.',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Ở rủi ro đầu vào khi đổi nguyên liệu hay NCC, cần phân biệt 3 nguyên nhân: NCC giao sai chuẩn, tiêu chuẩn mua chưa đủ chặt, hay lỗi thiết bị, đồng thời tách sạch tồn kho vật tư cũ.',
      'Với sai lệch khối lượng bánh, biểu đồ Ishikawa hệ thống đủ 6 nhóm 5M1E — có thể bấm xem sơ đồ gốc. Logic điều tra dựa trên công thức Hao hụt tương đối bằng hiệu khối lượng đầu trừ cuối chia khối lượng đầu nhân 100%. Phải kiểm chứng độ chính xác cân trước rồi đối chiếu cùng mẻ trước – sau nướng, tránh chỉnh sai máy hoặc tăng bột bù gây lãng phí ngầm dù FPD giảm.',
    ],
  },

  /* ============================================================
   * SLIDE 15 — CHƯƠNG 3: RỦI RO CHUYỂN MÃ, KHIẾU NẠI & COQ (~1 phút)
   * ============================================================ */
  {
    id: 15,
    chapterNumber: 3,
    chapterTitle: 'Chương 3. Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: 'CHƯƠNG 3 · CHI PHÍ PHÁT HIỆN MUỘN & PHÂN TÁCH HỒ SƠ KHIẾU NẠI',
    title: 'Mô hình 4 nhóm Chi phí chất lượng (COQ) & Rủi ro chuyển mã',
    subtitle:
      'Cùng một lỗi bao bì hoặc vật tư, phát hiện muộn ở cuối dây chuyền hay thị trường làm chi phí leo thang gấp nhiều lần',
    diagram: {
      layoutMode: 'split',
      items: [
        {
          id: 'diag-coq',
          imageUrl: './images/kido_pdf/hinh_3_2_coq.png',
          caption: 'Sơ đồ 4 nhóm Chi phí chất lượng (COQ) tại KIDO: Phòng ngừa – Thẩm định – Sai hỏng nội bộ – Sai hỏng bên ngoài',
          sourcePage: '',
          badge: '4 nhóm COQ · KIDO',
        },
      ],
      highlights: [
        {
          label: 'Leo thang chi phí do phát hiện muộn',
          text: 'Lỗi bao bì/vật tư chặn trước khi chạy máy chỉ tốn đổi vật tư; lọt sang sau đóng gói hoặc thị trường kéo theo giữ lô, thu hồi, rủi ro dị ứng nguyên và mất uy tín thương hiệu.',
          accent: 'blue',
        },
        {
          label: 'Rủi ro chuyển mã gắn với kỷ luật 5S',
          text: 'Nếu vật tư mã cũ còn sót lại trên chuyền lúc đổi mã, nguy cơ đóng nhầm bao bì hoặc lẫn thành phần dị ứng nguyên tăng vọt ngay đầu ca.',
          accent: 'orange',
        },
        {
          label: 'Phân tách 4 lớp số liệu khiếu nại',
          text: 'Số lần liên hệ ≠ Số vụ việc ≠ Số sản phẩm phản ánh ≠ Số sản phẩm xác nhận lỗi — tránh đóng hồ sơ sớm khi Kinh doanh mới đổi hàng cho khách.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Sơ đồ COQ của KIDO chia chi phí chất lượng thành 4 nhóm: phòng ngừa, thẩm định, sai hỏng nội bộ và sai hỏng bên ngoài.',
      'Điểm đáng chú ý là chi phí phát hiện muộn khi chuyển mã 5S: cùng một lỗi bao bì hay vật tư, chặn trước khi chạy máy chỉ tốn công đổi vật tư; lọt qua đóng gói sẽ hỏng cả bánh lẫn màng bao; ra thị trường còn kéo theo giữ lô, thu hồi, xử lý dị ứng nguyên và mất uy tín. Ngoài ra, hồ sơ khiếu nại phải tách rõ: số lần liên hệ, số vụ việc, số sản phẩm phản ánh và số sản phẩm xác nhận lỗi, tránh đóng hồ sơ sớm khi mới đổi hàng.',
    ],
  },
];
