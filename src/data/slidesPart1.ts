import type { SlideData } from '../types/presentation';

export const slidesPart1: SlideData[] = [
  /* ============================================================
   * SLIDE 1 — BÌA ĐỀ TÀI (~0,5 phút trong Ghi chú)
   * ============================================================ */
  {
    id: 1,
    chapterNumber: 0,
    chapterTitle: 'Mở đầu & Tổng kết',
    layout: 'cover',
    theme: 'light',
    kicker: 'HỌC PHẦN QUẢN TRỊ VẬN HÀNH & CHUỖI CUNG ỨNG · NHÓM 6',
    title: 'QUẢN TRỊ CHẤT LƯỢNG TRONG CHUỖI CUNG ỨNG NGÀNH HÀNG BÁNH TẠI CÔNG TY CỔ PHẦN TẬP ĐOÀN KIDO',
    subtitle: 'Nghiên cứu tại Nhà máy Tân Thới Hiệp, khu vực Quận 12 (cũ)',
    visualImages: [
      {
        id: 'cover-kido-products',
        imageKey: 'aiFactory',
        customUrl: './images/kido_pdf/kido_cover_products.jpg',
        caption: "Bộ sản phẩm bánh tươi KIDO's Bakery",
        fit: 'contain',
      },
    ],
    coverMeta: {
      university: 'TRƯỜNG ĐẠI HỌC VĂN LANG',
      course: 'Quản trị Vận hành & Chuỗi cung ứng',
      courseCode: 'KIDO · Nhóm 6',
      instructor: 'TS. Nguyễn Lan Hương',
      group: 'Nhóm 6 (6 thành viên)',
      date: '12/2026',
      ticker: 'HOSE: KDC · Nhà máy Tân Thới Hiệp',
      members: [
        'Mai Thanh Hoàng',
        'Phạm Thị Thắm',
        'Đặng Anh Thư',
        'Nguyễn Hồ Gia Bảo',
        'Huỳnh Công Thành',
        'Huỳnh Quang Thành',
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~0,5 phút.',
      'Kính chào TS. Nguyễn Lan Hương và cả lớp. Nhóm 6 gồm 6 thành viên xin trình bày đề tài Quản trị chất lượng trong chuỗi cung ứng ngành hàng bánh tại Tập đoàn KIDO, nghiên cứu trọng tâm tại Nhà máy Tân Thới Hiệp.',
      'Chúng tôi tiếp cận chất lượng theo toàn chuỗi từ nguồn cung đến thị trường, gắn với lộ trình thí điểm 90 ngày.',
    ],
  },

  /* ============================================================
   * SLIDE 2 — BỐI CẢNH CẤP THIẾT, MỤC TIÊU & CẤU TRÚC (~1 phút)
   * ============================================================ */
  {
    id: 2,
    chapterNumber: 0,
    chapterTitle: 'Mở đầu & Tổng kết',
    layout: 'big-kpi',
    theme: 'muted',
    kicker: 'BỐI CẢNH CẤP THIẾT · MỤC TIÊU & CẤU TRÚC BÁO CÁO',
    title: 'Áp lực an toàn thực phẩm & 3 quyết định quản trị chất lượng',
    subtitle:
      'Thị trường bánh kẹo tăng trưởng nhưng yêu cầu an toàn ngày càng khắt khe — chất lượng phải được quản trị xuyên suốt theo lô',
    hideMediaStrip: true,
    kpis: [
      {
        label: 'Ngộ độc thực phẩm 2025 & Q1/2026',
        value: '84 vụ / 36 vụ',
        delta: '2.301 người mắc · Q1/2026 +20 vụ',
        detail: 'Nguy cơ sự cố ATTP gia tăng mạnh, đòi hỏi phòng ngừa sớm thay vì xử lý sau sự cố.',
        accent: 'blue',
      },
      {
        label: 'Tỷ lệ cơ sở vi phạm ATTP',
        value: '6,21%',
        delta: '20.791 / 334.764 cơ sở',
        detail: 'Khoảng trống tuân thủ trên thị trường tạo áp lực kiểm soát chặt nhà cung cấp đầu vào.',
        accent: 'orange',
      },
      {
        label: 'Thị trường bánh kẹo Việt Nam',
        value: '~1,77 tỷ USD',
        delta: '+6,81%/năm (2025–2030)',
        detail: '~4/5 người tiêu dùng ưu tiên bánh ít đường, không chất bảo quản, đẩy cao chuẩn kỹ thuật.',
        accent: 'green',
      },
      {
        label: 'Áp lực mùa vụ Trung thu',
        value: '~300 tấn',
        delta: 'Sản lượng cao điểm ngắn hạn',
        detail: 'Nhu cầu tăng vọt trong thời gian ngắn dễ gây quá tải kiểm nhận nguyên liệu và vận hành.',
        accent: 'navy',
      },
    ],
    executiveBrief: {
      decisions: [
        'Điều kiện chấp nhận nguyên liệu khi thay đổi nguồn cung hoặc tiêu chuẩn kỹ thuật.',
        'Thời điểm và căn cứ can thiệp quá trình để tránh chỉnh máy sai hoặc lãng phí ngầm.',
        'Đối chiếu chất lượng với chi phí chất lượng để quyết định duy trì hay mở rộng.',
      ],
      methodNote:
        'Kết hợp đối chiếu xuôi (từ nguồn cung → sản xuất → nhà phân phối) và đối chiếu ngược (từ phản ánh khách hàng → mã lô → ca sản xuất & mẫu lưu).',
      chapters: [
        {
          index: 'Chương 1',
          title: 'Cơ sở lý luận',
          scope: 'Garvin, SCQM, SERVQUAL, ISO 22000, PRP 2025, PDCA, SPC & COQ.',
          accent: 'blue',
        },
        {
          index: 'Chương 2',
          title: "Thực trạng KIDO's Bakery",
          scope: 'Nhà máy Tân Thới Hiệp, QCMS, 7 làn vận hành, định biên, 5S & 4 KPI.',
          accent: 'orange',
        },
        {
          index: 'Chương 3',
          title: 'Đánh giá rủi ro & ưu tiên',
          scope: 'Ishikawa sai lệch khối lượng, chuyển mã 5S, COQ & 4 nguy cơ cốt lõi.',
          accent: 'green',
        },
        {
          index: 'Chương 4',
          title: 'Giải pháp & Lộ trình 90 ngày',
          scope: '6 giải pháp theo chuỗi, thí điểm 4 giai đoạn và 2 biểu mẫu kiểm chứng.',
          accent: 'navy',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Năm 2025 ghi nhận 84 vụ ngộ độc thực phẩm với 2.301 người mắc; Quý I/2026 lên 36 vụ, tăng 20 vụ cùng kỳ; 6,21% trong 334.764 cơ sở vi phạm. Thị trường bánh kẹo VN đạt ~1,77 tỷ USD, tăng 6,81%/năm đến 2030, với ~4/5 người tiêu dùng chuộng ít đường, không chất bảo quản, cộng áp lực Trung thu ~300 tấn.',
      'Từ bối cảnh đó, đề tài giải quyết 3 quyết định cốt lõi: chấp nhận NVL khi đổi nguồn cung, xác định thời điểm can thiệp quá trình, và đối chiếu chất lượng với chi phí, bằng phương pháp đối chiếu 2 chiều theo mã lô xuyên suốt 4 chương báo cáo.',
    ],
  },

  /* ============================================================
   * SLIDE 3 — MỞ CHƯƠNG 1: CƠ SỞ LÝ LUẬN (~10–15 giây chuyển chương)
   * ============================================================ */
  {
    id: 3,
    chapterNumber: 1,
    chapterTitle: 'Chương 1. Cơ sở lý luận',
    layout: 'section-divider',
    theme: 'light',
    kicker: 'CHƯƠNG 1 · KHUNG LÝ THUYẾT & CHUẨN MỰC QUỐC TẾ',
    title: 'Cơ sở lý luận về Quản trị Chất lượng Chuỗi Cung ứng Thực phẩm',
    subtitle:
      'Xây dựng hệ quy chiếu chuẩn từ chất lượng sản phẩm, liên thông chuỗi cung ứng và dịch vụ hậu mãi đến hệ thống an toàn thực phẩm, kiểm soát quá trình và chi phí chất lượng.',
    sectionMeta: {
      chapterIndex: '01',
      sectionBadge: 'Nền tảng lý thuyết & Công cụ',
      topics: [
        '8 phương diện chất lượng Garvin đặt trên nền tảng An toàn thực phẩm',
        'Quản trị chất lượng chuỗi cung ứng (SCQM) & 5 tiêu chí SERVQUAL',
        'Chu trình PDCA, ISO 22000:2018, PRP 2025, SPC, COQ, Ishikawa & 5S',
      ],
    },
    speakerNotes: [
      'Chuyển chương (~10–15 giây).',
      'Bước vào Chương 1, nhóm tổng hợp nhanh khung lý thuyết và chuẩn mực quốc tế làm thước đo phân tích hệ thống quản trị chất lượng của KIDO ở các phần tiếp theo.',
    ],
  },

  /* ============================================================
   * SLIDE 4 — CHƯƠNG 1: NỀN TẢNG CHẤT LƯỢNG & CHUỖI CUNG ỨNG (~1 phút)
   * ============================================================ */
  {
    id: 4,
    chapterNumber: 1,
    chapterTitle: 'Chương 1. Cơ sở lý luận',
    layout: 'comparison-grid',
    theme: 'light',
    layoutDensity: 'compact',
    kicker: 'CHƯƠNG 1 · CƠ SỞ LÝ LUẬN CHẤT LƯỢNG & CHUỖI CUNG ỨNG',
    title: 'Nền tảng Chất lượng Ngành bánh: Garvin, SCQM & SERVQUAL',
    subtitle:
      'Chất lượng sản phẩm bánh đặt trên nền bắt buộc là An toàn thực phẩm, vận hành liên thông qua 3 khâu đối chiếu và khép vòng tại dịch vụ hậu mãi',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: '8 Phương diện Garvin',
          subheading: 'Đặt trên nền bắt buộc: An toàn thực phẩm',
          accent: 'blue',
          rows: [
            {
              label: 'Hiệu năng & Đặc tính bổ sung',
              value: 'Cốt lõi',
              note: 'Hương vị, cấu trúc mềm ẩm, vị nhân xốt và lựa chọn ít đường, bao bì tiện lợi.',
            },
            {
              label: 'Độ tin cậy & Sự phù hợp',
              value: 'Ổn định',
              note: 'Đồng nhất giữa các lô, đúng khối lượng tịnh, đúng công thức và quy chuẩn ATTP.',
            },
            {
              label: 'Độ bền & Khả năng phục vụ',
              value: 'Hạn dùng',
              note: 'Giữ chất lượng suốt hạn sử dụng; đổi trả, tiếp nhận và xử lý phản ánh nhanh.',
            },
            {
              label: 'Thẩm mỹ & Chất lượng cảm nhận',
              value: 'Thương hiệu',
              note: 'Màu nướng, tạo hình nguyên vẹn, bao bì sắc nét và niềm tin vào thương hiệu KIDO.',
            },
          ],
        },
        {
          heading: 'Quản trị Chất lượng Chuỗi (SCQM)',
          subheading: 'Trách nhiệm liên thông tại 3 khâu đối chiếu',
          accent: 'orange',
          rows: [
            {
              label: 'Khâu 1: Đặt mua — Kiểm nhận',
              value: 'Đầu vào',
              note: 'Chuẩn hóa quy cách mua hàng, đối chiếu COA/chứng từ và kiểm soát lô nguyên liệu mới.',
            },
            {
              label: 'Khâu 2: Sản xuất — Kiểm tra',
              value: 'Trong nhà máy',
              note: 'Gắn kết vận hành dây chuyền với QC công đoạn, tránh đứt gãy thông số theo ca và máy.',
            },
            {
              label: 'Khâu 3: Giao hàng — Phản ánh',
              value: 'Đầu ra',
              note: 'Kết nối điều kiện bảo quản, phân phối với mẫu lưu và truy xuất ngược theo mã lô.',
            },
          ],
        },
        {
          heading: '5 Tiêu chí SERVQUAL',
          subheading: 'Chuẩn giải quyết phản ánh khách hàng',
          accent: 'green',
          rows: [
            {
              label: 'Tin cậy & Đảm bảo',
              value: 'Cam kết',
              note: 'Xử lý đúng hẹn, đúng nguyên nhân gốc, minh bạch kết quả kiểm chứng mẫu lưu.',
            },
            {
              label: 'Đáp ứng nhanh chóng',
              value: 'Tốc độ',
              note: 'Phản hồi kịp thời cho NPP/điểm bán, tách rõ hỗ trợ đổi hàng với điều tra kỹ thuật.',
            },
            {
              label: 'Đồng cảm & Phương tiện hữu hình',
              value: 'Trải nghiệm',
              note: 'Lắng nghe thiệt hại của khách hàng; bao bì, biên bản tiếp nhận và hồ sơ rõ ràng.',
            },
          ],
        },
      ],
      keyTakeaway:
        'Trong ngành bánh tươi, An toàn thực phẩm là điều kiện tiên quyết không thể đánh đổi; Garvin định nghĩa chuẩn sản phẩm, SCQM giữ mạch trách nhiệm dọc chuỗi và SERVQUAL bảo vệ uy tín khi có phản ánh.',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Chương 1 đặt nền tảng trên ba trụ cột. Một là 8 phương diện chất lượng Garvin cho ngành bánh — hiệu năng, đặc tính bổ sung, độ tin cậy, sự phù hợp, độ bền, khả năng phục vụ, thẩm mỹ và cảm nhận — tất cả đặt trên nền bắt buộc là An toàn thực phẩm.',
      'Hai là SCQM gắn trách nhiệm liên thông tại 3 khâu đối chiếu: đặt mua – kiểm nhận, sản xuất – kiểm tra, và giao hàng – tiếp nhận phản ánh. Ba là 5 tiêu chí SERVQUAL (tin cậy, đáp ứng, đảm bảo, đồng cảm, phương tiện hữu hình) giúp xử lý khiếu nại vừa giữ uy tín, vừa truy ngược đúng lô.',
    ],
  },

  /* ============================================================
   * SLIDE 5 — CHƯƠNG 1: HỆ THỐNG ATTP, KIỂM SOÁT QUÁ TRÌNH & CÔNG CỤ (~1 phút)
   * ============================================================ */
  {
    id: 5,
    chapterNumber: 1,
    chapterTitle: 'Chương 1. Cơ sở lý luận',
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: 'CHƯƠNG 1 · HỆ THỐNG ATTP, KIỂM SOÁT QUÁ TRÌNH & CẢI TIẾN',
    title: 'Chu trình PDCA, ISO 22000:2018, PRP 2025 & Bộ công cụ QC',
    subtitle:
      'Kết hợp hệ thống phòng ngừa an toàn thực phẩm với công cụ kiểm soát biến động và chi phí chất lượng để ra quyết định dựa trên dữ liệu',
    diagram: {
      layoutMode: 'split',
      items: [
        {
          id: 'diag-pdca',
          imageUrl: './images/kido_pdf/hinh_1_1_pdca.png',
          caption: 'Chu trình cải tiến liên tục PDCA (Plan – Do – Check – Act)',
          sourcePage: '',
          badge: 'Chu trình PDCA',
        },
      ],
      highlights: [
        {
          label: 'ISO 22000:2018 & 5 yêu cầu PRP 2025',
          text: '4 yếu tố cốt lõi ISO 22000 (truyền thông, hệ thống, PRP, HACCP/CCP/OPRP, truy xuất & thu hồi). PRP 2025 siết 5 điểm: quản lý NCC theo mối nguy, dị ứng nguyên, sản phẩm tái chế (rework), vận chuyển – xuất hàng, phòng vệ & chống gian lận thực phẩm.',
          accent: 'blue',
        },
        {
          label: 'SPC & Chi phí chất lượng (COQ)',
          text: 'SPC phân biệt giới hạn kiểm soát (độ ổn định quá trình) với giới hạn kỹ thuật (yêu cầu đạt chuẩn). COQ đối chiếu phòng ngừa – thẩm định với sai hỏng nội bộ – bên ngoài trước khi đầu tư.',
          accent: 'orange',
        },
        {
          label: 'Biểu đồ xương cá & 5S tại hiện trường',
          text: 'Ishikawa giúp hệ thống hóa giả thuyết nguyên nhân 5M1E trước khi chỉnh máy; 5S duy trì kỷ luật sắp xếp, vệ sinh và tách bạch vật tư khi chuyển mã sản phẩm.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Để vận hành hệ thống, chu trình PDCA là khung cải tiến cốt lõi cho mọi thí điểm có kiểm soát. Về ATTP, ISO 22000:2018 kết hợp 4 yếu tố cốt lõi, HACCP phân định CCP với OPRP cùng truy xuất và thu hồi; đặc biệt PRP phiên bản 2025 siết 5 yêu cầu: quản lý NCC theo mối nguy, dị ứng nguyên, sản phẩm tái chế rework, vận chuyển – xuất hàng, và phòng vệ chống gian lận thực phẩm.',
      'Về công cụ phân tích, SPC phân biệt giới hạn kiểm soát với giới hạn kỹ thuật; COQ cân đối phòng ngừa với sai hỏng; còn Ishikawa và 5S hỗ trợ khoanh vùng nguyên nhân và giữ kỷ luật hiện trường.',
    ],
  },

  /* ============================================================
   * SLIDE 6 — MỞ CHƯƠNG 2: THỰC TRẠNG KIDO'S BAKERY (~10–15 giây chuyển chương)
   * ============================================================ */
  {
    id: 6,
    chapterNumber: 2,
    chapterTitle: "Chương 2. Quản trị chất lượng tại KIDO's Bakery",
    layout: 'section-divider',
    theme: 'light',
    kicker: "CHƯƠNG 2 · HIỆN TRẠNG HỆ THỐNG TẠI NHÀ MÁY TÂN THỚI HIỆP",
    title: "Quản trị Chất lượng trong Chuỗi Cung ứng tại KIDO's Bakery",
    subtitle:
      'Khảo sát toàn diện quy mô hai nhánh bánh, kiến trúc QCMS hai chiều, luồng vận hành 7 làn, định biên nhân sự QA/QC, thực hành 5S – tài liệu ATTP và 4 chỉ tiêu chất lượng hiện hành.',
    sectionMeta: {
      chapterIndex: '02',
      sectionBadge: 'Nhà máy Tân Thới Hiệp',
      topics: [
        "Quy mô KIDO's Bakery, Thọ Phát & Cơ cấu sản phẩm từ bột",
        'Mô hình QCMS hai chiều & Phân định nhiệm vụ QA – QC',
        'Sơ đồ vận hành 7 làn, 4 khâu truy xuất & Định biên 14/16',
        'Thực hành 5S, Tháp tài liệu ATTP – DMS & 4 chỉ tiêu chất lượng',
      ],
    },
    speakerNotes: [
      'Chuyển chương (~10–15 giây).',
      "Sang Chương 2, nhóm đi vào bức tranh thực trạng hệ thống quản trị chất lượng tại KIDO's Bakery và Nhà máy Tân Thới Hiệp dựa trên toàn bộ sơ đồ và hồ sơ công bố.",
    ],
  },

  /* ============================================================
   * SLIDE 7 — CHƯƠNG 2: TỔNG QUAN KIDO'S BAKERY & NHÀ MÁY TTH (~1 phút)
   * ============================================================ */
  {
    id: 7,
    chapterNumber: 2,
    chapterTitle: "Chương 2. Quản trị chất lượng tại KIDO's Bakery",
    layout: 'data-chart',
    theme: 'light',
    kicker: "CHƯƠNG 2 · TỔNG QUAN KIDO'S BAKERY & NHÀ MÁY TÂN THỚI HIỆP",
    title: 'Quy mô hai nhánh bánh & Cơ cấu sản phẩm tại Tân Thới Hiệp',
    subtitle:
      'Bánh mì (46%) và Dorayaki (38%) chiếm 84% tỷ trọng thành phẩm từ bột — giữ nguyên số liệu công bố tổng 101% do làm tròn',
    hideMediaStrip: true,
    chart: {
      config: {
        kind: 'horizontal-bar',
        labels: ['Bánh mì', 'Dorayaki', 'Bánh trung thu', 'Bánh bông lan'],
        yAxisUnit: '%',
        decimals: 0,
        footnote:
          'Cơ cấu thành phẩm bánh từ bột tại Nhà máy Tân Thới Hiệp (giữ nguyên số liệu công bố tổng 101% do làm tròn từng nhóm).',
        series: [
          {
            name: 'Tỷ trọng sản lượng bánh từ bột (%)',
            values: [46, 38, 9, 8],
            color: '#C8102E',
            unit: '%',
          },
        ],
      },
      insights: [
        {
          label: 'Lịch sử & Vị thế tài chính Tập đoàn',
          value: '9.054 tỷ đ (+8,7%)',
          text: 'KIDO thành lập 1993, trở lại ngành bánh 10/2021, mua chi phối 51% Thọ Phát (2023). Doanh thu thuần 2025 đạt 9.054 tỷ; dầu ăn >80% nên ngành bánh phải tối ưu ngân sách chất lượng.',
          accent: 'blue',
        },
        {
          label: 'Mạng lưới 2 nhánh & Năng lực chuỗi lạnh',
          value: '~450.000 điểm bán',
          text: "KIDO's Bakery hướng tới ~450.000 điểm bán; Thọ Phát >10.000 điểm bán & 300 miniBAO. Chuỗi lạnh 0–5°C giúp bánh giò tăng hạn dùng từ 20 lên 30 ngày.",
          accent: 'orange',
        },
        {
          label: 'Công suất Nhà máy Tân Thới Hiệp',
          value: '19.044 tấn/năm',
          text: 'Quy mô sản lượng lớn, đa mã sản phẩm theo mùa (bánh tươi hằng ngày + Trung thu) đòi hỏi năng lực chuyển mã nhanh và kiểm soát đồng đều.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Mở đầu Chương 2: KIDO thành lập năm 1993, trở lại ngành bánh tháng 10/2021 và mua chi phối 51% Thọ Phát năm 2023. Doanh thu thuần 2025 đạt 9.054 tỷ đồng (+8,7%), nhưng dầu ăn vẫn chiếm trên 80%, buộc ngành bánh phải tối ưu ngân sách chất lượng rất chặt.',
      "Mạng lưới hai nhánh gồm KIDO's Bakery hướng tới ~450.000 điểm bán, Thọ Phát trên 10.000 điểm bán và 300 cửa hàng miniBAO, tận dụng chuỗi lạnh 0–5°C giúp bánh giò tăng hạn dùng từ 20 lên 30 ngày. Nhà máy Tân Thới Hiệp đạt 19.044 tấn/năm, cơ cấu dẫn đầu là bánh mì 46% và Dorayaki 38%, Trung thu 9%, bông lan 8% (giữ nguyên tổng công bố 101%).",
    ],
  },

  /* ============================================================
   * SLIDE 8 — CHƯƠNG 2: MÔ HÌNH QCMS & TRÁCH NHIỆM QA/QC (~1 phút)
   * ============================================================ */
  {
    id: 8,
    chapterNumber: 2,
    chapterTitle: "Chương 2. Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: 'CHƯƠNG 2 · KIẾN TRÚC QUẢN TRỊ CHẤT LƯỢNG (QCMS)',
    title: 'Mô hình QCMS hai chiều & Phân định nhiệm vụ QA – QC',
    subtitle:
      'Bấm vào từng sơ đồ để phóng to chi tiết — hiệu quả toàn hệ thống phụ thuộc khả năng khớp mã sản phẩm, mã lô và thời điểm kiểm tra',
    diagram: {
      layoutMode: 'dual',
      items: [
        {
          id: 'diag-qcms',
          imageUrl: './images/kido_pdf/hinh_2_2_qcms.png',
          caption: 'Mô hình hệ thống QCMS: Dòng sản phẩm xuôi & Dòng phản hồi ngược',
          sourcePage: '',
          badge: 'Mô hình QCMS',
        },
        {
          id: 'diag-qa-qc',
          imageUrl: './images/kido_pdf/hinh_2_3_qa_qc.png',
          caption: 'Phân định nhiệm vụ toàn chuỗi giữa QA và QC',
          sourcePage: '',
          badge: 'Nhiệm vụ QA – QC',
        },
      ],
      highlights: [
        {
          label: 'Vai trò QA — Bao phủ toàn chuỗi',
          text: 'Đánh giá NCC, xây dựng hệ thống tài liệu, HACCP, thẩm tra định kỳ và xử lý chất lượng ngoài thị trường.',
          accent: 'blue',
        },
        {
          label: 'Vai trò QC — Kiểm soát sâu tại nhà máy',
          text: 'Kiểm soát NVL nhập kho, theo dõi lưu kho, kiểm tra công đoạn, thành phẩm, quản lý mẫu lưu và hàng trả về.',
          accent: 'orange',
        },
        {
          label: 'Điều kiện để QCMS vận hành thông suốt',
          text: 'Phải ghép chính xác 3 khóa dữ liệu xuyên suốt dòng xuôi – ngược: mã sản phẩm, mã lô và thời điểm kiểm tra.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Hai sơ đồ thể hiện kiến trúc chất lượng cốt lõi của KIDO — có thể bấm phóng to để đọc chi tiết từng đầu mục. Mô hình QCMS kết nối chặt chẽ dòng sản phẩm xuôi từ nhà cung cấp đến khách hàng với dòng thông tin phản hồi ngược.',
      'Bảng phân định nhiệm vụ cho thấy QA bao phủ toàn chuỗi từ đánh giá NCC, hệ thống tài liệu, HACCP, thẩm tra đến chất lượng thị trường; còn QC bám sâu trong nhà máy từ NVL nhập, lưu kho, công đoạn, thành phẩm đến mẫu lưu và hàng trả về. Hệ thống chỉ vận hành thực chất khi khớp đúng mã sản phẩm, mã lô và thời điểm kiểm tra.',
    ],
  },
];
