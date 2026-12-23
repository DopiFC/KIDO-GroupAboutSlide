import type { SlideData } from '../types/presentation';

export const slidesPart1: SlideData[] = [
  // SLIDE 1 — TRANG BÌA (Tr. 1 PDF)
  {
    id: 1,
    chapterNumber: 0,
    chapterTitle: 'Trang bìa',
    layout: 'cover',
    theme: 'light',
    kicker: 'TIỂU LUẬN NHÓM · HỌC PHẦN QUẢN TRỊ VẬN HÀNH VÀ CHUỖI CUNG ỨNG',
    title:
      'Quản trị Chất lượng trong Chuỗi Cung ứng Ngành hàng Bánh tại Công ty Cổ phần Tập đoàn KIDO',
    subtitle:
      'Nghiên cứu tại Nhà máy Tân Thới Hiệp, khu vực Quận 12 (cũ) — Đối chiếu sơ đồ vận hành, phân công QA/QC, chương trình 5S với lý thuyết SCQM, kiểm soát quá trình (SPC/PDCA) và chi phí chất lượng (COQ).',
    coverMeta: {
      university: 'TRƯỜNG ĐẠI HỌC VĂN LANG · KHOA QUẢN TRỊ KINH DOANH',
      course: 'Quản trị Vận hành và Chuỗi cung ứng',
      courseCode: "KIDO's Bakery · Nhà máy Tân Thới Hiệp",
      instructor: 'TS Nguyễn Lan Hương',
      group: 'Nhóm 6 (6 thành viên)',
      date: 'TP. Hồ Chí Minh, tháng 12 năm 2026',
      ticker: 'HOSE: KDC · NGÀNH HÀNG BÁNH',
    },
    speakerNotes: [
      'Kính chào cô TS Nguyễn Lan Hương và các bạn. Hôm nay Nhóm 6 trình bày tiểu luận: Quản trị chất lượng trong chuỗi cung ứng ngành hàng bánh tại Công ty Cổ phần Tập đoàn KIDO, nghiên cứu tại Nhà máy Tân Thới Hiệp, khu vực Quận 12 (cũ).',
      'Nghiên cứu phân tích dựa trên tài liệu thứ cấp nội bộ KIDO (hồ sơ QA/QC ngày 19/4/2023, sơ đồ tổ chức QA, tài liệu đào tạo 5S năm 2023, Báo cáo thường niên 2025) đối chiếu với khung lý thuyết SCQM, ISO 22000:2018, SPC, PDCA và COQ.',
      'Toàn bộ báo cáo phân tách rạch ròi ba lớp căn cứ: bằng chứng thiết kế quy trình trong hồ sơ KIDO, tình huống giả định để phân tích rủi ro, và giải pháp – lộ trình thí điểm do Nhóm 6 đề xuất.',
    ],
  },

  // SLIDE 2 — TÓM TẮT NGHIÊN CỨU & DANH SÁCH NHÓM 6 (Tr. 1–3 PDF)
  {
    id: 2,
    chapterNumber: 0,
    chapterTitle: 'Tổng quan & Nhóm 6',
    layout: 'process-timeline',
    theme: 'muted',
    kicker: 'TÓM TẮT NGHIÊN CỨU & CẤU TRÚC BÁO CÁO (TR. 1–3 PDF)',
    title: 'Từ truy xuất hồ sơ hiện hữu đến lộ trình thí điểm cải tiến 90 ngày',
    subtitle:
      'Một lô bánh đạt yêu cầu khi xuất xưởng vẫn có thể không đồng nhất khi đến tay khách hàng — doanh nghiệp cần truy xuất xuyên suốt từ nguyên liệu đến phân phối.',
    timeline: {
      steps: [
        {
          marker: 'CHƯƠNG 1',
          title: 'Cơ sở lý luận',
          subtitle:
            '8 phương diện Garvin, SCQM, 5 tiêu chí SERVQUAL, SPC, ISO 22000:2018 & PRP 2025, COQ, PDCA, Xương cá và 5S.',
          metric: 'Tr. 7–10',
          accent: 'blue',
        },
        {
          marker: 'CHƯƠNG 2',
          title: "Thực trạng KIDO's Bakery",
          subtitle:
            'Nhà máy Tân Thới Hiệp (19.044 tấn/năm), mô hình QCMS, phân công QA/QC, sơ đồ vận hành 7 làn, 5S và 4 chỉ tiêu CL.',
          metric: 'Tr. 11–19',
          accent: 'orange',
        },
        {
          marker: 'CHƯƠNG 3',
          title: 'Đánh giá rủi ro & Ưu tiên',
          subtitle:
            'Rủi ro đổi nguyên liệu, biểu đồ xương cá sai lệch khối lượng, khoảng trống QA thị trường (0/2), phân mảnh sau M&A.',
          metric: 'Tr. 20–25',
          accent: 'blue',
        },
        {
          marker: 'CHƯƠNG 4',
          title: 'Giải pháp & Lộ trình 90 ngày',
          subtitle:
            'Truy xuất lô, chọn NCC theo chi phí/bánh đạt, PDCA xác nhận mẻ đầu, 5S chuyển mã, chuẩn hóa khiếu nại và ngưỡng COQ.',
          metric: 'Tr. 26–33',
          accent: 'green',
        },
      ],
      teamList: [
        { name: 'Mai Thanh Hoàng', mssv: 'Thành viên', role: 'Nhóm 6' },
        { name: 'Phạm Thị Thắm', mssv: 'Thành viên', role: 'Nhóm 6' },
        { name: 'Đặng Anh Thư', mssv: 'Thành viên', role: 'Nhóm 6' },
        { name: 'Nguyễn Hồ Gia Bảo', mssv: 'Thành viên', role: 'Nhóm 6' },
        { name: 'Huỳnh Công Thành', mssv: 'Thành viên', role: 'Nhóm 6' },
        { name: 'Huỳnh Quang Thành', mssv: 'Thành viên', role: 'Nhóm 6' },
      ],
    },
    speakerNotes: [
      'Bài thuyết trình của Nhóm 6 gồm 6 thành viên: Mai Thanh Hoàng, Phạm Thị Thắm, Đặng Anh Thư, Nguyễn Hồ Gia Bảo, Huỳnh Công Thành và Huỳnh Quang Thành.',
      'Tóm tắt cốt lõi (tr. 2 PDF): KIDO đã phân công kiểm soát NVL đầu vào, giám sát công đoạn, lưu mẫu và tiếp nhận phản hồi. Tuy nhiên công thức khiếu nại dùng số sản phẩm trong khi nguồn dữ liệu phòng Kinh doanh ghi số vụ — cần đối chiếu mã lô để xác định đúng phạm vi ảnh hưởng.',
      'Do chưa có bộ số liệu thực tế theo lô trước và sau cải tiến, nghiên cứu không suy đoán hay tự ước lượng số tiền tiết kiệm mà tập trung xác lập điều kiện chọn phương án và lộ trình thí điểm 90 ngày theo chu trình PDCA kết hợp COQ.',
    ],
  },

  // SLIDE 3 — DANH MỤC TỪ VIẾT TẮT (Tr. 4 PDF)
  {
    id: 3,
    chapterNumber: 0,
    chapterTitle: 'Danh mục từ viết tắt',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: 'QUY ƯỚC THUẬT NGỮ TRONG NGHIÊN CỨU (TR. 4 PDF)',
    title: 'Danh mục 19 ký hiệu & từ viết tắt xuyên suốt bài báo cáo',
    subtitle:
      'Thống nhất hệ thuật ngữ theo hồ sơ nội bộ KIDO và chuẩn mực quốc tế ISO/ASQ.',
    hideMediaStrip: true,
    matrix: {
      table: {
        compact: true,
        headers: ['Ký hiệu', 'Ý nghĩa trong nghiên cứu', 'Ký hiệu', 'Ý nghĩa trong nghiên cứu'],
        rows: [
          [
            'QA',
            'Đảm bảo chất lượng: xây dựng và đánh giá hệ thống kiểm soát.',
            'HACCP',
            'Phân tích mối nguy và điểm kiểm soát tới hạn.',
          ],
          [
            'QC',
            'Kiểm soát chất lượng: kiểm tra nguyên liệu, công đoạn và thành phẩm.',
            '5S',
            'Sàng lọc, sắp xếp, sạch sẽ, săn sóc và sẵn sàng.',
          ],
          [
            'QCMS',
            'Quality Chain Management System — mô hình quản lý CL theo chuỗi của KIDO.',
            'SPC',
            'Kiểm soát quá trình bằng thống kê.',
          ],
          [
            'SCQM',
            'Supply Chain Quality Management — quản trị chất lượng chuỗi cung ứng.',
            'PDCA',
            'Hoạch định, thực hiện, kiểm tra và hành động cải tiến.',
          ],
          [
            'R&D',
            'Nghiên cứu và phát triển sản phẩm.',
            'FPD',
            'Tỷ lệ sản phẩm lỗi theo ký hiệu trên tài liệu QA/QC của KIDO.',
          ],
          [
            'OM',
            'Bộ phận thực hiện tìm nguồn và mua hàng trên sơ đồ của KIDO.',
            'COQ',
            'Cost of Quality — chi phí chất lượng.',
          ],
          [
            'BOM',
            'Danh mục, định mức nguyên vật liệu cấu thành sản phẩm.',
            'KPH',
            'Không phù hợp với yêu cầu đã quy định.',
          ],
          [
            'SOP',
            'Quy trình thao tác chuẩn.',
            'NCC / NPP',
            'Nhà cung cấp / Nhà phân phối.',
          ],
          [
            'GMP',
            'Thực hành sản xuất tốt.',
            'NVL / TP',
            'Nguyên vật liệu / Thành phẩm.',
          ],
          [
            'SSOP',
            'Quy trình thao tác vệ sinh chuẩn.',
            'Ghi chú địa điểm',
            "Sơ đồ gốc ghi 'Nhà máy KIDO's Bakery Quận 12'; bài viết gọi 'Nhà máy Tân Thới Hiệp'.",
          ],
        ],
        footnote:
          'Nguồn: Danh mục từ viết tắt, trang 4 PDF tiểu luận Nhóm 6. Giữ nguyên tên Nhà máy KIDO’s Bakery Quận 12 trên các sơ đồ nội bộ gốc.',
      },
      summaryPoints: [
        'Phân biệt rõ QA (hệ thống từ NCC đến thị trường) với QC (kiểm tra NVL nhập kho, công đoạn SX và TP lưu kho).',
        'Trong toàn bài, ký hiệu OM dùng đúng theo sơ đồ vận hành của KIDO để chỉ bộ phận tìm nguồn và mua hàng.',
        'Sơ đồ gốc nội bộ ghi Nhà máy KIDO’s Bakery Quận 12; tên gọi Nhà máy Tân Thới Hiệp chỉ cùng một cơ sở nghiên cứu.',
      ],
    },
    speakerNotes: [
      'Trang 4 của tiểu luận chuẩn hóa 19 ký hiệu và từ viết tắt để thống nhất cách đọc sơ đồ vận hành của KIDO và khung lý thuyết học phần.',
      'Lưu ý một chi tiết dễ nhầm: trên sơ đồ vận hành KIDO, chữ OM ký hiệu bộ phận tìm nguồn và mua hàng (tách riêng với Sản xuất).',
      'Tương tự, tên Nhà máy KIDO’s Bakery Quận 12 được giữ nguyên trong sơ đồ gốc nội bộ, còn trong lời phân tích nhóm gọi là Nhà máy Tân Thới Hiệp để chỉ cùng cơ sở.',
    ],
  },

  // SLIDE 4 — MỞ ĐẦU: LÝ DO CHỌN ĐỀ TÀI (Tr. 5 PDF)
  {
    id: 4,
    chapterNumber: 0,
    chapterTitle: 'Mở đầu',
    layout: 'big-kpi',
    theme: 'muted',
    kicker: 'MỞ ĐẦU · 1. LÝ DO CHỌN ĐỀ TÀI (TR. 5 PDF)',
    title: 'Áp lực an toàn thực phẩm, thị trường bánh tươi & quy mô mùa vụ tại KIDO',
    subtitle:
      'Khoảng cách giữa thời điểm phát sinh và thời điểm phát hiện sai lỗi khiến quản trị chất lượng trở thành bài toán của cả chuỗi cung ứng.',
    hideMediaStrip: true,
    kpis: [
      {
        label: 'Ngộ độc thực phẩm cả nước 2025',
        value: '84 vụ',
        delta: '2.301 người mắc · Q1/2026: 36 vụ (+20 vụ)',
        detail:
          'Năm 2025 ngành y tế kiểm tra 334.764 cơ sở, phát hiện 20.791 cơ sở vi phạm (6,21%) (Báo Văn Hóa, 2026). Quản lý chuyển sang toàn chuỗi.',
        accent: 'blue',
      },
      {
        label: 'Thị trường bánh kẹo VN 2025',
        value: '1,77 tỷ USD',
        delta: 'Dự báo +6,81%/năm (2025–2030)',
        detail:
          'Số liệu Statista dẫn lại trên Doanh nhân – Pháp luật (2025): tăng trưởng cao đòi hỏi ổn định chất lượng trên quy mô lớn.',
        accent: 'green',
      },
      {
        label: 'Xu hướng tiêu dùng bánh tươi',
        value: '~4/5 NTD',
        delta: 'Ít đường · Không chất bảo quản',
        detail:
          'Ưu tiên nguyên liệu tự nhiên đồng nghĩa kiểm soát vi sinh, hạn dùng và điều kiện bảo quản sau xuất xưởng phải chặt chẽ hơn.',
        accent: 'orange',
      },
      {
        label: 'Áp lực mùa vụ tại KIDO',
        value: '~300 tấn',
        delta: 'Kế hoạch bánh trung thu 2022',
        detail:
          'Quy mô mùa vụ ngắn ngày (VnBusiness, 2022) dồn áp lực đồng thời lên nhà cung cấp, nhân lực QA/QC và kho bãi.',
        accent: 'navy',
      },
    ],
    speakerNotes: [
      'Người tiêu dùng dễ nhận ra sự khác biệt giữa hai lần mua bánh qua độ mềm, lượng nhân hay hương vị, nhưng nhà sản xuất rất khó truy nguyên nếu không nối dữ liệu từ nguyên liệu đến phân phối.',
      'Nếu phát hiện sai lỗi sau khi đóng gói, tổn thất đã gồm nguyên liệu, nhân công, năng lượng và bao bì; nếu khách hàng phát hiện, doanh nghiệp còn phải rà soát lô liên quan, xử lý hàng phân phối và khôi phục niềm tin.',
      'Bối cảnh thực tế (tr. 5 PDF): năm 2025 có 84 vụ ngộ độc với 2.301 người mắc, quý I/2026 đã tăng thêm 20 vụ lên 36 vụ; tỷ lệ vi phạm là 6,21% (20.791/334.764 cơ sở). Trong khi đó thị trường bánh kẹo 1,77 tỷ USD tăng 6,81%/năm và 4/5 người tiêu dùng chuộng ít đường, không chất bảo quản.',
    ],
  },

  // SLIDE 5 — MỤC TIÊU, PHƯƠNG PHÁP & PHẠM VI (Tr. 5–6 PDF)
  {
    id: 5,
    chapterNumber: 0,
    chapterTitle: 'Mở đầu',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: 'MỞ ĐẦU · 2. MỤC TIÊU & 3. PHẠM VI, PHƯƠNG PHÁP NGHIÊN CỨU (TR. 5–6 PDF)',
    title: 'Ba quyết định quản trị trọng tâm & Bảng M.1 Phạm vi nguồn tài liệu',
    subtitle:
      'Nghiên cứu tình huống định tính tại Nhà máy Tân Thới Hiệp — đọc sơ đồ vận hành theo hai chiều (xuôi từ tiêu chuẩn → NPP; ngược từ phản ánh → lô SX & NVL).',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Nguồn tài liệu (Bảng M.1)', 'Nội dung khai thác trong nghiên cứu'],
        rows: [
          [
            'Tài liệu QA/QC ngày 19/4/2023',
            'Phân công trách nhiệm, sơ đồ vận hành, định nghĩa 4 chỉ tiêu và sơ đồ chi phí chất lượng (COQ).',
          ],
          [
            'Sơ đồ QA và tài liệu 5S (2023)',
            'Tổ chức kiểm tra QC online theo nhóm bánh, định biên QA, hướng dẫn thực hành và đánh giá 5S.',
          ],
          [
            'Thông tin KIDO và Báo cáo năm 2025',
            'Quá trình phát triển ngành bánh, công suất Nhà máy Tân Thới Hiệp (19.044 tấn/năm) và cơ cấu sản phẩm.',
          ],
          [
            'Nghiên cứu và hướng dẫn chuyên môn',
            'Lựa chọn công cụ phân tích (SPC, ISO 22000/PRP 2025, PDCA, Ishikawa, COQ), cách kiểm tra giả thuyết và đánh giá hiệu quả.',
          ],
        ],
        footnote:
          'Bảng M.1 (tr. 6 PDF). Phân tách căn cứ: nội dung trên sơ đồ = bằng chứng thiết kế quy trình; tình huống vận hành = giả thuyết; giải pháp & lộ trình = đề xuất của nhóm.',
      },
      summaryPoints: [
        '3 quyết định mục tiêu: (1) Điều kiện chấp nhận NVL khi đổi nguồn/tiêu chuẩn; (2) Thời điểm can thiệp SX & căn cứ chọn biện pháp; (3) Duy trì/mở rộng/điều chỉnh sau đối chiếu chất lượng – chi phí.',
        'Đọc sơ đồ hai chiều giúp nhận diện đúng thông tin cần lưu giữ tại các khâu bàn giao để giải thích sai lệch.',
        'Giới hạn cốt lõi: chưa có bộ số liệu theo lô để tính tỷ lệ lỗi thực tế, xếp hạng tần suất nguyên nhân hay ước tính thiệt hại bằng tiền.',
      ],
    },
    speakerNotes: [
      'Mục tiêu nghiên cứu xoay quanh ba quyết định thực tế của nhà quản trị chất lượng: chấp nhận nguyên liệu khi thay đổi nguồn cung/tiêu chuẩn; chọn thời điểm và biện pháp can thiệp quá trình; và quyết định mở rộng sau khi cân đối chất lượng với chi phí.',
      'Về phương pháp (tr. 6 PDF), nhóm áp dụng nghiên cứu tình huống định tính và đọc sơ đồ vận hành theo hai chiều: chiều xuôi theo dòng vật liệu từ tiêu chuẩn tới nhà phân phối, chiều ngược từ phản ánh khách hàng lần về lô sản xuất và nguyên liệu.',
      'Nhóm giữ nguyên tắc trung thực khoa học: không biến giả thuyết thành kết luận thực tế vì hồ sơ thứ cấp chưa có dữ liệu vận hành theo lô.',
    ],
  },

  // SLIDE 6 — CHƯƠNG 1 SECTION DIVIDER
  {
    id: 6,
    chapterNumber: 1,
    chapterTitle: 'Cơ sở lý luận',
    layout: 'section-divider',
    theme: 'dark',
    kicker: 'CHƯƠNG 1 · KHUNG LÝ THUYẾT & CHUẨN MỰC QUỐC TẾ (TR. 6–10 PDF)',
    title: 'Cơ sở lý luận về Quản trị Chất lượng Chuỗi Cung ứng Thực phẩm',
    subtitle:
      'Kết hợp lý thuyết vận hành, chất lượng dịch vụ, kiểm soát quá trình bằng thống kê (SPC), hệ thống an toàn thực phẩm ISO 22000:2018 / PRP 2025 và Chi phí chất lượng (COQ).',
    sectionMeta: {
      chapterIndex: '01',
      sectionBadge: 'Trang 6 – 10 PDF',
      topics: [
        '1.1. Chất lượng sản phẩm & 8 phương diện Garvin (1987)',
        '1.2. Quản trị chất lượng chuỗi cung ứng (SCQM) & 5 tiêu chí SERVQUAL',
        '1.3. Kiểm soát quá trình (SPC), ISO 22000:2018 & PRP phiên bản 2025',
        '1.4. Chi phí chất lượng (COQ) theo ASQ & lựa chọn phương án cải tiến',
        '1.5. Vai trò của chu trình PDCA, biểu đồ xương cá (Ishikawa) và 5S',
      ],
    },
    speakerNotes: [
      'Chuyển sang Chương 1: Cơ sở lý luận. Nhóm tổng hợp 5 trụ cột lý thuyết làm thước đo đánh giá thiết kế hệ thống của KIDO ở Chương 2 và phân tích rủi ro ở Chương 3.',
      'Các nền tảng này gồm: Jacobs & Chase (2015), Garvin (1987), Robinson & Malhotra (2005), Foster (2008), Duong và cộng sự (2024), SERVQUAL (1988), Akyurt (2020), ISO 22000:2018, bộ PRP 2025 và các hướng dẫn ASQ.',
    ],
  },

  // SLIDE 7 — 1.1 GARVIN 8 PHƯƠNG DIỆN CHẤT LƯỢNG (Bảng 1.1, Tr. 6–7 PDF)
  {
    id: 7,
    chapterNumber: 1,
    chapterTitle: 'Cơ sở lý luận',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: '1.1. CHẤT LƯỢNG SẢN PHẨM VÀ GIÁ TRỊ ĐỐI VỚI KHÁCH HÀNG (TR. 6–7 PDF)',
    title: 'Bảng 1.1 — Tám phương diện chất lượng theo Garvin (1987) trong ngành bánh',
    subtitle:
      'Jacobs & Chase (2015): dây chuyền đạt sản lượng nhưng phải giữ hàng phân loại vẫn không giao đủ đúng hạn — cần quản lý số sản phẩm đạt và chi phí đi kèm.',
    hideMediaStrip: true,
    matrix: {
      table: {
        compact: true,
        headers: ['Phương diện (Garvin)', 'Biểu hiện ở sản phẩm bánh', 'Quyết định quản trị tương ứng'],
        rows: [
          ['Hiệu năng', 'Độ mềm, cấu trúc ruột và hương vị đặc trưng.', 'Xác định yêu cầu cảm quan khi phát triển công thức.'],
          ['Đặc tính bổ sung', 'Loại nhân, lớp phủ và sự tiện dụng của gói bánh.', 'Lựa chọn nguyên liệu, kết cấu và bao bì phù hợp.'],
          ['Độ tin cậy', 'Sự đồng đều giữa các lần mua cùng mã bánh.', 'Theo dõi khác biệt giữa lô, ca và thiết bị.'],
          ['Sự phù hợp', 'Đáp ứng quy cách, khối lượng và yêu cầu ghi nhãn.', 'Xác định mức chấp nhận và phương pháp kiểm tra.'],
          ['Độ bền', 'Duy trì đặc tính trong thời hạn sử dụng đã công bố.', 'Thẩm định thời hạn sử dụng và điều kiện bảo quản.'],
          ['Khả năng phục vụ', 'Khách hàng được hỗ trợ khi sản phẩm có vấn đề.', 'Quy định cách tiếp nhận và giải quyết phản ánh.'],
          ['Thẩm mỹ', 'Hình dáng, màu sắc và cách trình bày sản phẩm.', 'Thống nhất mẫu đối chiếu và tiêu chí cảm quan.'],
          ['Chất lượng cảm nhận', 'Niềm tin hình thành từ thương hiệu và trải nghiệm.', 'Thực hiện nhất quán cam kết với khách hàng.'],
        ],
        footnote:
          'Bảng 1.1 (tr. 7 PDF): Nhóm vận dụng từ Garvin (1987). Điều kiện tiên quyết: An toàn thực phẩm là bắt buộc — hương vị ngon hay ngoại hình đẹp không đủ để kết luận sản phẩm an toàn.',
      },
      summaryPoints: [
        'Tám phương diện giúp chuyển cảm nhận quen thuộc của người tiêu dùng thành yêu cầu kỹ thuật đo lường được.',
        'An toàn thực phẩm là điều kiện bắt buộc, không thể đánh đổi lấy ngoại hình hay chi phí.',
      ],
    },
    speakerNotes: [
      'Theo Jacobs và Chase (2015), năng lực cạnh tranh không chỉ nằm ở tổng sản lượng mà ở số sản phẩm đạt yêu cầu giao được cho khách cùng chi phí tạo ra chúng.',
      'Bảng 1.1 chuyển hóa 8 phương diện chất lượng của Garvin (1987) vào ngành bánh: từ Hiệu năng (độ mềm, cấu trúc ruột) đến Độ tin cậy (đồng đều giữa các lần mua), Sự phù hợp (khối lượng, ghi nhãn) và Độ bền (duy trì chất lượng suốt hạn dùng).',
      'Điểm cốt lõi phải nhấn mạnh: An toàn thực phẩm là điều kiện bắt buộc — mọi chỉ tiêu cảm quan hay ngoại hình đều đứng sau yêu cầu an toàn.',
    ],
  },

  // SLIDE 8 — 1.2 SCQM & BẢNG 1.2 SERVQUAL (Tr. 7–8 PDF)
  {
    id: 8,
    chapterNumber: 1,
    chapterTitle: 'Cơ sở lý luận',
    layout: 'ecosystem-matrix',
    theme: 'muted',
    kicker: '1.2. QUẢN TRỊ CHẤT LƯỢNG TRONG CHUỖI CUNG ỨNG (SCQM) & SERVQUAL (TR. 7–8 PDF)',
    title: 'Ba khâu đối chiếu thông tin SCQM & Bảng 1.2 Vận dụng SERVQUAL',
    subtitle:
      'Robinson & Malhotra (2005), Foster (2008), Duong, Kumar & Binh (2024): đầu ra của bộ phận này là đầu vào của bộ phận kế tiếp.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Tiêu chí SERVQUAL (Bảng 1.2)', 'Biểu hiện có thể quan sát khi giải quyết phản ánh về bánh'],
        rows: [
          ['Tin cậy', 'Phản hồi đúng thời điểm và thực hiện đúng cam kết với khách hàng.'],
          ['Đáp ứng', 'Tiếp nhận kịp thời và chuyển vụ việc đến bộ phận đủ thẩm quyền.'],
          ['Đảm bảo', 'Nhân viên giải thích rõ kết quả đã xác minh và phần còn đang điều tra.'],
          ['Đồng cảm', 'Ghi nhận hoàn cảnh cụ thể, hạn chế yêu cầu khách hàng cung cấp lại thông tin.'],
          ['Phương tiện hữu hình', 'Điểm giao nhận, phương tiện và trang thiết bị phục vụ ở tình trạng phù hợp.'],
        ],
        footnote:
          'Bảng 1.2 (tr. 8 PDF): Nhóm vận dụng từ Parasuraman, Zeithaml & Berry (1988). Câu trả lời nhanh chỉ có giá trị khi chính xác với kết quả xác minh.',
      },
      summaryPoints: [
        'Rủi ro lệch phiên bản tài liệu: NCC giao đúng đơn mua và QC kiểm đúng chuẩn cũ vẫn tạo ra NVL không phù hợp công thức mới — tăng mẫu kiểm không giải quyết được.',
        '3 khâu đối chiếu trọng yếu cho KIDO (từ Duong, Kumar & Binh, 2024): (1) Đặt mua – Kiểm nhận; (2) Sản xuất – Kiểm tra; (3) Giao hàng – Tiếp nhận phản ánh.',
        'Vận dụng SERVQUAL gắn trực tiếp tốc độ chăm sóc khách hàng với tính minh bạch của kết quả điều tra kỹ thuật từ QA.',
      ],
    },
    speakerNotes: [
      'Cách tiếp cận SCQM của Robinson & Malhotra (2005) và Foster (2008) nhấn mạnh ranh giới bàn giao giữa các phòng ban. Nếu đơn mua hàng và tiêu chuẩn kiểm nhận của QC lệch ngày hiệu lực, cả hai bên đều làm đúng phần việc nhưng nguyên liệu vẫn không khớp công thức sản xuất.',
      'Áp dụng tổng quan của Duong, Kumar & Binh (2024), nhóm chọn 3 khâu đối chiếu thông tin trọng tâm tại KIDO: đặt mua – kiểm nhận, sản xuất – kiểm tra, và giao hàng – tiếp nhận phản ánh.',
      'Bảng 1.2 vận dụng 5 tiêu chí SERVQUAL (Parasuraman và cộng sự, 1988) vào khâu giải quyết phản ánh khách hàng: phản hồi nhanh chỉ thực sự có giá trị khi dựa trên kết quả xác minh chính xác.',
    ],
  },

  // SLIDE 9 — 1.3 KIỂM SOÁT QUÁ TRÌNH (SPC) & ISO 22000:2018 / HACCP (Tr. 8–10 PDF)
  {
    id: 9,
    chapterNumber: 1,
    chapterTitle: 'Cơ sở lý luận',
    layout: 'comparison-grid',
    theme: 'light',
    kicker: '1.3. KIỂM SOÁT QUÁ TRÌNH (SPC) VÀ HỆ THỐNG AN TOÀN THỰC PHẨM (TR. 8–10 PDF)',
    title: 'Phân biệt QA–QC, SPC kiểm soát biến động & Khung ISO 22000:2018 / HACCP',
    subtitle:
      'Kiểm soát quá trình trong nhà máy bánh phải đặt trong khung quản lý an toàn thực phẩm nhiều tầng.',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: 'Kiểm soát quá trình & SPC (ASQ; Akyurt, 2020)',
          subheading: 'Phát hiện sớm xu hướng lệch trước khi vượt dung sai',
          accent: 'blue',
          rows: [
            {
              label: 'Phân vai QA và QC',
              value: 'Bổ trợ nhau',
              note: 'QC kiểm tra sự phù hợp NVL/BTP/TP; QA xây dựng, duy trì và đánh giá hệ thống.',
            },
            {
              label: 'Giới hạn kiểm soát vs kỹ thuật',
              value: 'Khác bản chất',
              note: 'GH kiểm soát phản ánh biến động dữ liệu; GH kỹ thuật là yêu cầu SP. Quá trình ổn định vẫn có thể lệch tâm hoặc phân tán lớn.',
            },
            {
              label: 'Nghiên cứu Akyurt (2020)',
              value: '10 dây chuyền / 3 NM',
              note: 'Lấy mẫu bánh mì sau nướng, gắn số đo khối lượng với đúng dây chuyền và thời điểm phát sinh (giữ riêng thông số gốc).',
            },
            {
              label: 'Chẩn đoán hệ thống ATTP',
              value: 'Luning và cs. (2008)',
              note: 'Hiệu quả phụ thuộc đồng thời: kiểm soát cốt lõi, hoạt động đảm bảo (thẩm tra/hồ sơ) và rủi ro bối cảnh (bánh tươi dễ hư hỏng).',
            },
          ],
        },
        {
          heading: 'Hệ thống ATTP ISO 22000:2018 & HACCP',
          subheading: 'Khung bắt buộc cho mọi tổ chức trong chuỗi thực phẩm',
          accent: 'green',
          rows: [
            {
              label: '4 yếu tố cốt lõi & PDCA 2 cấp',
              value: 'ISO 22000:2018',
              note: 'Trao đổi thông tin tương tác, quản lý hệ thống, PRP và nguyên tắc HACCP; PDCA cấp hệ thống & cấp vận hành.',
            },
            {
              label: 'Sai lệch tại CCP / OPRP',
              value: 'Điều 8.9.4',
              note: 'Khác lỗi ngoại hình/khối lượng: sai lệch CCP hoặc OPRP buộc xử lý sản phẩm liên quan như sản phẩm có khả năng không an toàn.',
            },
            {
              label: 'Kiểm soát chuỗi bên ngoài',
              value: 'Điều 7.1.6 & 7.4.2',
              note: 'Kiểm soát quá trình/sản phẩm do bên ngoài cung cấp và trao đổi thông tin với NCC, khách hàng, cơ quan quản lý.',
            },
            {
              label: 'Truy xuất & Thu hồi định kỳ',
              value: 'Điều 8.3 & 8.9.5',
              note: 'Nhận diện NVL từ NCC trực tiếp và giai đoạn phân phối đầu tiên, đồng thời phải thử nghiệm truy xuất định kỳ.',
            },
          ],
        },
      ],
      keyTakeaway:
        'Việc chọn khối lượng bánh làm tình huống minh họa tại KIDO kế thừa logic gắn số đo với nơi và thời điểm phát sinh (Akyurt, 2020), còn truy xuất theo lô bám sát Điều 8.3 ISO 22000:2018.',
    },
    speakerNotes: [
      'Mục 1.3 (tr. 8–9 PDF) làm rõ hai trụ cột: Kiểm soát quá trình bằng thống kê (SPC) và Hệ thống quản lý an toàn thực phẩm ISO 22000:2018.',
      'Một sản phẩm đạt dung sai chỉ phản ánh kết quả tại thời điểm đo; nếu trung bình liên tục dịch chuyển về một phía, SPC giúp phát hiện sớm biến động trước khi tạo hàng lỗi.',
      'Về ISO 22000:2018, cần đặc biệt phân biệt: sai lệch tại CCP hoặc OPRP (Điều 8.9.4) buộc xử lý sản phẩm như sản phẩm có khả năng không an toàn. Đồng thời, Điều 8.3 yêu cầu truy xuất được cả nguyên liệu từ NCC trực tiếp lẫn giai đoạn phân phối đầu tiên và thử nghiệm định kỳ.',
    ],
  },

  // SLIDE 10 — BẢNG 1.3 YÊU CẦU PRP PHIÊN BẢN 2025 (Tr. 9 PDF)
  {
    id: 10,
    chapterNumber: 1,
    chapterTitle: 'Cơ sở lý luận',
    layout: 'ecosystem-matrix',
    theme: 'muted',
    kicker: '1.3. TÁI CẤU TRÚC TIÊU CHUẨN CHƯƠNG TRÌNH TIÊN QUYẾT (PRP) NĂM 2025 (TR. 9 PDF)',
    title: 'Bảng 1.3 — Năm yêu cầu PRP phiên bản 2025 liên hệ trực tiếp sản xuất bánh',
    subtitle:
      'ISO tách yêu cầu chung toàn chuỗi vào ISO/TS 22002-100:2025 và giữ yêu cầu riêng cho sản xuất thực phẩm trong ISO/TS 22002-1:2025.',
    hideMediaStrip: true,
    matrix: {
      table: {
        highlightCol: 1,
        headers: ['Yêu cầu PRP (2025)', 'Điều khoản chuẩn mực', 'Ý nghĩa đối với nhà máy sản xuất bánh'],
        rows: [
          [
            'Quản lý nhà cung cấp dựa trên mối nguy',
            'ISO/TS 22002-100, điều 10',
            'Tần suất kiểm tra và đánh giá nhà cung cấp tương ứng mức rủi ro của nguyên liệu như trứng, sữa, nhân kem.',
          ],
          [
            'Kiểm soát dị ứng nguyên',
            'ISO/TS 22002-1, điều 12.3',
            'Trình tự sản xuất, vệ sinh khi chuyển đổi dây chuyền và cảnh báo trên nhãn khi dùng chung thiết bị.',
          ],
          [
            'Sản phẩm tái chế (rework)',
            'ISO/TS 22002-1, điều 17',
            'Quy định loại, lượng và cách truy xuất vụn bánh, nhân dư được đưa lại vào sản xuất.',
          ],
          [
            'Vận chuyển và xuất hàng',
            'ISO/TS 22002-100, điều 11',
            'Kiểm tra phương tiện trước khi xếp hàng và lưu hồ sơ điều kiện vận chuyển.',
          ],
          [
            'Phòng vệ thực phẩm & phòng ngừa gian lận',
            'ISO/TS 22002-100, điều 16',
            'Đánh giá mối đe dọa và điểm dễ tổn thương, nhất là với nguyên liệu có giá trị cao.',
          ],
        ],
        footnote:
          'Bảng 1.3 (tr. 9 PDF): Nhóm tổng hợp từ ISO/TS 22002-1:2025 và ISO/TS 22002-100:2025 (bản dịch tiếng Việt).',
      },
      summaryPoints: [
        'Bánh tươi có nguy cơ vi sinh cao hơn bánh khô và đi qua nhiều kênh phân phối — chịu tác động trực tiếp từ cả 5 yêu cầu PRP 2025.',
        'Hai điều khoản 12.3 (dị ứng nguyên khi chuyển mã) và 17 (rework) là cơ sở trực tiếp để rà soát khoảng trống tài liệu tại KIDO ở mục 3.7.',
      ],
    },
    speakerNotes: [
      'Năm 2025, ISO tái cấu trúc bộ tiêu chuẩn chương trình tiên quyết (PRP) thành ISO/TS 22002-100:2025 (chung toàn chuỗi) và ISO/TS 22002-1:2025 (riêng sản xuất thực phẩm).',
      'Bảng 1.3 tóm tắt 5 yêu cầu liên quan mật thiết nhất với nhà máy bánh: quản lý NCC theo rủi ro nguyên liệu nhạy cảm (trứng, sữa, nhân kem), kiểm soát dị ứng nguyên khi dùng chung dây chuyền, quản lý truy xuất hàng tái chế (rework), kiểm soát vận chuyển và phòng ngừa gian lận thực phẩm.',
    ],
  },

  // SLIDE 11 — 1.4 COQ & 1.5 HÌNH 1.1 CHU TRÌNH PDCA (Tr. 10 PDF)
  {
    id: 11,
    chapterNumber: 1,
    chapterTitle: 'Cơ sở lý luận',
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: '1.4. CHI PHÍ CHẤT LƯỢNG (COQ) & 1.5. VAI TRÒ PDCA, XƯƠNG CÁ, 5S (TR. 10 PDF)',
    title: 'Hình 1.1 — Chu trình PDCA và khung kết hợp Xương cá, 5S, COQ trong nghiên cứu',
    subtitle:
      'Mỗi vấn đề được xem xét từ khâu phát sinh đến khâu phát hiện sớm nhất, đối chiếu chi phí tại hai thời điểm trước khi quyết định biện pháp.',
    diagram: {
      layoutMode: 'wide',
      items: [
        {
          id: 'hinh-1-1-pdca',
          imageUrl: './images/kido_pdf/hinh_1_1_pdca.png',
          caption: 'Hình 1.1. Chu trình PDCA trong nghiên cứu (PLAN → DO → CHECK → ACT)',
          sourcePage: 'Nguồn: ASQ & Nhóm 6 · Trang 10 PDF',
          badge: 'Hình 1.1',
        },
      ],
      highlights: [
        {
          label: 'Chi phí chất lượng COQ (ASQ)',
          text: '4 nhóm: Phòng ngừa, Đánh giá, Sai hỏng nội bộ (trước giao) và Sai hỏng bên ngoài (sau giao) — cho phép so sánh phương án cùng mục tiêu nhưng khác nguồn lực.',
          accent: 'blue',
        },
        {
          label: 'Xương cá + Dữ liệu + 5S',
          text: 'Biểu đồ xương cá sắp xếp giả thuyết; dữ liệu theo lô/ca/thiết bị loại trừ giả thuyết sai; 5S cải thiện điều kiện làm việc và bàn giao ca.',
          accent: 'orange',
        },
        {
          label: 'So sánh thời điểm can thiệp',
          text: 'Tăng kiểm tra cuối dây chuyền vs xác nhận cài đặt ngay mẻ đầu: cần biết số SP bị ảnh hưởng, chi phí phát sinh và mức độ lặp lại để lựa chọn.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Mục 1.4 trình bày mô hình 4 nhóm Chi phí chất lượng (COQ) của ASQ: Phòng ngừa, Đánh giá, Sai hỏng nội bộ và Sai hỏng bên ngoài. Mô hình này giúp so sánh kinh tế giữa việc tăng kiểm tra cuối dây chuyền với việc xác nhận cài đặt ngay từ mẻ đầu khi đổi mã.',
      'Mục 1.5 và Hình 1.1 (tr. 10 PDF) chỉ rõ sự phối hợp công cụ: Biểu đồ xương cá liệt kê giả thuyết, dữ liệu lô/ca giúp sàng lọc, 5S cải thiện môi trường thao tác, còn PDCA dẫn dắt toàn bộ vòng thử nghiệm từ Hoạch định, Thực hiện, Kiểm tra đến Chuẩn hóa hoặc mở lại vòng cải tiến nếu chưa đạt.',
    ],
  },

  // SLIDE 12 — CHƯƠNG 2 SECTION DIVIDER
  {
    id: 12,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'section-divider',
    theme: 'dark',
    kicker: "CHƯƠNG 2 · HIỆN TRẠNG HỆ THỐNG TẠI NHÀ MÁY TÂN THỚI HIỆP (TR. 11–19 PDF)",
    title: "Quản trị Chất lượng trong Chuỗi Cung ứng tại KIDO's Bakery",
    subtitle:
      'Phân tích mô hình QCMS, nhiệm vụ QA/QC, sơ đồ nhân sự, sơ đồ vận hành 7 làn, thực hành 5S năm 2023 và 4 chỉ tiêu chất lượng hiện hành.',
    sectionMeta: {
      chapterIndex: '02',
      sectionBadge: 'Trang 11 – 19 PDF',
      topics: [
        "2.1. Từ bánh kẹo đến thương hiệu KIDO's Bakery, Thọ Phát & Nhà máy Tân Thới Hiệp",
        '2.2. Mô hình QCMS từ nhà cung cấp đến khách hàng (Hình 2.2)',
        '2.3. Trách nhiệm QA/QC & cơ cấu QC online trên dây chuyền (Hình 2.3, 2.4)',
        '2.4. Sơ đồ vận hành 7 làn & hồ sơ truy xuất 4 khâu bàn giao (Hình 2.5, Bảng 2.1)',
        '2.5. Chương trình 5S năm 2023 & 2.6. Ý nghĩa 4 chỉ tiêu chất lượng (Hình 2.6–2.8)',
      ],
    },
    speakerNotes: [
      'Chương 2 trình bày bức tranh thực trạng thiết kế hệ thống quản trị chất lượng tại Nhà máy Tân Thới Hiệp (KIDO’s Bakery) dựa trên toàn bộ hồ sơ nội bộ và công bố chính thức của Tập đoàn KIDO.',
      'Các hình sơ đồ gốc (Hình 2.1 đến Hình 2.8) được giữ nguyên vẹn tỷ lệ và đầy đủ chú thích nguồn để đảm bảo tính minh bạch và khả năng đối chiếu.',
    ],
  },

  // SLIDE 13 — 2.1 QUY MÔ KINH DOANH, MẠNG LƯỚI & NHÀ MÁY TÂN THỚI HIỆP (Tr. 11 PDF)
  {
    id: 13,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'big-kpi',
    theme: 'muted',
    kicker: "2.1. TỪ LĨNH VỰC BÁNH KẸO ĐẾN THƯƠNG HIỆU KIDO'S BAKERY (TR. 11 PDF)",
    title: 'Quy mô Tập đoàn KIDO, hai nhánh ngành bánh & Nhà máy Tân Thới Hiệp',
    subtitle:
      'Thành lập 1993; tháng 10/2021 trở lại bánh kẹo sau 6 năm (bánh mì hoa cúc, bánh trân châu lava trứng muối, bánh chà bông xốt Singapore).',
    hideMediaStrip: true,
    kpis: [
      {
        label: 'Doanh thu thuần Tập đoàn 2025',
        value: '9.054 tỷ đ',
        delta: '+8,7% so với 2024 · Chưa đạt KH',
        detail:
          'Dầu ăn vẫn chiếm hơn 80% doanh thu (TTTC-TT, 2026) → ngành bánh vừa đa dạng hóa vừa phải cạnh tranh ngân sách chất lượng.',
        accent: 'blue',
      },
      {
        label: "Kênh phủ KIDO's Bakery",
        value: '~450.000',
        delta: 'Điểm bán truyền thống + hiện đại + TMĐT',
        detail:
          'ĐHĐCĐ 2026 giao phân khúc trung thu cao cấp & quà tặng; mạng lưới rộng mở rộng phạm vi hệ thống CL phải bao phủ (Nhà Đầu Tư, 2021).',
        accent: 'orange',
      },
      {
        label: 'Thương hiệu Thọ Phát (51% T8/2023)',
        value: '300 miniBAO',
        delta: '>10.000 điểm bán · Hạn bánh giò 20→30 ngày',
        detail:
          'Mua 25% (T6/2023) → 51% (T8/2023), thành lập 1987; chuỗi lạnh 0–5°C và khay nhựa chuẩn kéo dài hạn dùng (Index.vn, 2026).',
        accent: 'green',
      },
      {
        label: 'Công suất NM Tân Thới Hiệp',
        value: '19.044 tấn',
        delta: 'Công bố / năm (BCTN 2025)',
        detail:
          'Cơ sở sản xuất bánh từ bột tại KCN Tân Thới Hiệp. Đánh giá rủi ro từng đợt phải dùng sản lượng thực tế, không chia đều công suất năm.',
        accent: 'navy',
      },
    ],
    speakerNotes: [
      'KIDO thành lập năm 1993 và chính thức trở lại thị trường bánh kẹo từ tháng 10/2021 sau 6 năm gián đoạn với 3 dòng bánh tươi tiêu biểu: bánh mì hoa cúc, bánh trân châu lava trứng muối và bánh chà bông xốt Singapore.',
      'Ngành bánh hiện vận hành hai nhánh: KIDO’s Bakery (trung thu cao cấp, quà tặng; định hướng khoảng 450.000 điểm bán truyền thống cộng kênh hiện đại và TMĐT) và Thọ Phát (mua chi phối 51% tháng 8/2023; hơn 10.000 điểm bán, 300 cửa hàng miniBAO; chuỗi lạnh 0–5°C giúp nâng hạn dùng bánh giò từ 20 lên 30 ngày).',
      'Bối cảnh tài chính 2025: doanh thu thuần Tập đoàn đạt 9.054 tỷ đồng (+8,7% nhưng chưa đạt kế hoạch), dầu ăn vẫn chiếm trên 80% doanh thu. Do đó đầu tư phòng ngừa chất lượng ngành bánh cần chứng minh rõ tính kinh tế. Nhà máy Tân Thới Hiệp có công suất công bố 19.044 tấn/năm theo BCTN 2025.',
    ],
  },

  // SLIDE 14 — HÌNH 2.1 CƠ CẤU THÀNH PHẨM BÁNH TỪ BỘT (Tr. 12 PDF)
  {
    id: 14,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'data-chart',
    theme: 'light',
    kicker: '2.1. PHẠM VI NGHIÊN CỨU TẠI NHÀ MÁY TÂN THỚI HIỆP (TR. 12 PDF)',
    title: 'Hình 2.1 — Cơ cấu thành phẩm bánh từ bột theo công bố của KIDO',
    subtitle:
      'Bánh mì và Dorayaki chiếm tỷ trọng lớn nhất; tổng 4 tỷ lệ công bố bằng 101% — nhóm giữ nguyên số liệu gốc theo nguồn.',
    hideMediaStrip: true,
    chart: {
      config: {
        kind: 'horizontal-bar',
        labels: ['Bánh mì', 'Dorayaki', 'Bánh trung thu', 'Bánh bông lan'],
        series: [
          {
            name: 'Tỷ trọng thành phẩm công bố (%)',
            color: '#C8102E',
            values: [46, 38, 9, 8],
            unit: '%',
          },
        ],
        yAxisUnit: '% tỷ trọng công bố',
        decimals: 0,
        highlightNote: 'Tổng 4 tỷ lệ theo nguồn công bố = 101% (giữ nguyên, không tự điều chỉnh)',
        footnote:
          'Nguồn: Hình 2.1 (tr. 12 PDF) — Cơ cấu thành phẩm bánh từ bột theo công bố của KIDO (Báo cáo thường niên 2025).',
      },
      insights: [
        {
          label: 'Nhóm chủ lực sản xuất thường xuyên',
          value: '46% & 38%',
          text: 'Bánh mì (46%) và Dorayaki (38%) chiếm tỷ trọng lớn nhất trong danh mục bánh từ bột tại Nhà máy Tân Thới Hiệp.',
          accent: 'blue',
        },
        {
          label: 'Tính trung thực dữ liệu nguồn',
          value: 'Tổng 101%',
          text: 'Bốn tỷ lệ công bố (46 + 38 + 9 + 8) cộng lại thành 101%. Nhóm giữ nguyên từng con số theo nguồn, không tự chỉnh hay quy đổi thành sản lượng từng dòng.',
          accent: 'orange',
        },
        {
          label: 'Hàm ý chọn đối tượng thí điểm',
          value: 'Chỉ là căn cứ đầu',
          text: 'Tỷ trọng giúp định vị nhóm bánh quy mô lớn, nhưng để chọn mã thí điểm phải đối chiếu thêm dữ liệu lỗi thực tế, tần suất đổi mã và rủi ro khách hàng.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hình 2.1 (tr. 12 PDF) phản ánh cơ cấu thành phẩm bánh từ bột theo công bố của KIDO: Bánh mì 46%, Dorayaki 38%, Bánh trung thu 9% và Bánh bông lan 8%.',
      'Một điểm thể hiện kỷ luật dữ liệu rất quan trọng của nhóm: tổng bốn con số công bố là 101% (có thể do làm tròn từ tài liệu gốc). Nhóm giữ nguyên tuyệt đối theo nguồn, không tự ý sửa thành 100% và cũng không lấy tỷ trọng này nhân với công suất năm 19.044 tấn để suy diễn sản lượng từng dòng.',
      'Để lựa chọn đối tượng thí điểm cải tiến ở Chương 4, tỷ trọng chỉ là căn cứ ban đầu; quyết định phải kết hợp với hồ sơ sai lệch và phản ánh thực tế.',
    ],
  },
];
