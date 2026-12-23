import type { SlideData } from '../types/presentation';

export const slidesPart2: SlideData[] = [
  // SLIDE 15 — HÌNH 2.2 MÔ HÌNH QCMS (Tr. 12 PDF)
  {
    id: 15,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: '2.2. CÁCH KIDO TỔ CHỨC KIỂM SOÁT CHẤT LƯỢNG TỪ NGUỒN CUNG ĐẾN THỊ TRƯỜNG (TR. 12 PDF)',
    title: 'Hình 2.2 — Phạm vi quản lý của QA và QC trong mô hình QCMS',
    subtitle:
      'Quality Chain Management System mô tả đồng thời dòng sản phẩm xuôi (NCC → Khách hàng) và dòng phản hồi ngược từ thị trường về nhà máy.',
    diagram: {
      layoutMode: 'wide',
      items: [
        {
          id: 'hinh-2-2-qcms',
          imageUrl: './images/kido_pdf/hinh_2_2_qcms.png',
          caption: 'Hình 2.2. Phạm vi quản lý của QA và QC trong mô hình QCMS (Quality Chain Management System)',
          sourcePage: 'Nguồn: Tài liệu QA/QC KIDO (19/4/2023) · Trang 12 PDF',
          badge: 'Hình 2.2',
        },
      ],
      highlights: [
        {
          label: 'Phạm vi toàn chuỗi của QA',
          text: 'Kéo dài từ Nhà cung cấp, tìm chọn NCC, hợp đồng NCC, xuyên suốt nhà máy đến vận chuyển và Khách hàng.',
          accent: 'blue',
        },
        {
          label: 'Phạm vi hiện trường của QC',
          text: 'Tập trung 6 mắt xích nội bộ: NVL nhập kho → Lưu kho NVL → Sơ chế NL → Các công đoạn SX → Thành phẩm → Lưu kho Thành phẩm.',
          accent: 'orange',
        },
        {
          label: 'Giá trị của đường phản hồi ngược',
          text: 'Thông tin phản hồi từ khách hàng chỉ có giá trị khi nhà máy đối chiếu được đúng sản phẩm, lô hàng và kết quả kiểm tra tại thời điểm sản xuất.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hình 2.2 (tr. 12 PDF) trích từ tài liệu QCMS của KIDO thể hiện rõ kiến trúc kiểm soát theo chuỗi.',
      'Phạm vi của QA trải dài suốt chuỗi cung ứng từ khâu tìm chọn nhà cung cấp đến tận khâu vận chuyển và khách hàng. Trong khi đó, QC tập trung vào 6 khâu cốt lõi bên trong nhà máy từ nguyên vật liệu nhập kho đến lưu kho thành phẩm.',
      'Mũi tên màu vàng phía dưới biểu thị chiều ngược của phản hồi khách hàng — giá trị quản trị của đường phản hồi này phụ thuộc hoàn toàn vào khả năng nối ngược về đúng lô sản xuất và kết quả kiểm tra của QC.',
    ],
  },

  // SLIDE 16 — HÌNH 2.3 NHIỆM VỤ QA & QC (Tr. 13 PDF)
  {
    id: 16,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: '2.3. TRÁCH NHIỆM CỦA QA, QC VÀ CÁC BỘ PHẬN LIÊN QUAN (TR. 13 PDF)',
    title: 'Hình 2.3 — Nhiệm vụ chi tiết của QA và QC từ nguyên liệu đến phân phối',
    subtitle:
      'Phân công rõ vai trò xây dựng hệ thống – thẩm tra của QA và kiểm tra trực tiếp, lưu mẫu, hiệu chuẩn thiết bị của QC.',
    diagram: {
      layoutMode: 'split',
      items: [
        {
          id: 'hinh-2-3-qa-qc',
          imageUrl: './images/kido_pdf/hinh_2_3_qa_qc.png',
          caption: 'Hình 2.3. Nhiệm vụ QA và QC từ nguyên liệu đến phân phối',
          sourcePage: 'Nguồn: Tài liệu QA/QC KIDO · Trang 13 PDF',
          badge: 'Hình 2.3',
        },
      ],
      highlights: [
        {
          label: 'Trách nhiệm cốt lõi của QA',
          text: 'Đánh giá & theo dõi NCC, xây dựng chính sách/quy trình CL–ATTP, phân tích HACCP/PRPs/SSOP/GMP, thẩm định–thẩm tra, đào tạo CNV, hướng dẫn bảo quản NPP và phối hợp giải quyết KNKH.',
          accent: 'blue',
        },
        {
          label: 'Trách nhiệm trực tiếp của QC',
          text: 'Kiểm tra NVL nhập & lưu kho, giám sát công đoạn & 5S/GMP, hiệu chuẩn cân/nhiệt kế/brix kế, kiểm tra TP, lưu mẫu theo shelf-life, kiểm tra xe giao hàng và hàng trả về.',
          accent: 'orange',
        },
        {
          label: 'Ưu thế & điều kiện đối chiếu',
          text: 'Nhiều nguồn bằng chứng (hồ sơ công đoạn, mẫu lưu, kho/giao nhận) khi bánh bị phản ánh khô; nhưng phải cùng mã SP–lô–thời gian, tránh kết luận từ một kết quả riêng lẻ.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hình 2.3 (tr. 13 PDF) chi tiết hóa nhiệm vụ của hai khối QA và QC (bấm nút Phóng to ở góc phải hình để đọc từng gạch đầu dòng).',
      'Ưu điểm đáng chú ý của thiết kế này là nhà máy có nhiều cơ hội đối chiếu bằng chứng khi điều tra phản ánh: ví dụ nếu khách phản ánh bánh khô hơn bình thường, hồ sơ công đoạn cho biết trạng thái lúc sản xuất, mẫu lưu cho biết sản phẩm trong điều kiện lưu chuẩn, còn hồ sơ kho và giao nhận phản ánh quá trình lưu thông.',
      'Tuy nhiên, ngay cả khi mẫu lưu đạt yêu cầu, QA vẫn phải đánh giá độ đại diện của mẫu, tình trạng bao bì và điều kiện bảo quản thực tế để không xử lý sai khâu.',
    ],
  },

  // SLIDE 17 — HÌNH 2.4 CƠ CẤU TỔ CHỨC QA & QC ONLINE (Tr. 14 PDF)
  {
    id: 17,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: '2.3. TỔ CHỨC ĐỘI NGŨ QA VÀ QC TRỰC TIẾP TRÊN DÂY CHUYỀN (TR. 14 PDF)',
    title: 'Hình 2.4 — Cơ cấu tổ chức QA và các nhóm QC online theo dòng bánh',
    subtitle:
      'Chuyên môn hóa QC trực tiếp theo 4 dòng sản phẩm song song với các chức năng QA NVL, Hệ thống/Luật, LAB và Thành phẩm.',
    diagram: {
      layoutMode: 'split',
      items: [
        {
          id: 'hinh-2-4-co-cau-qa',
          imageUrl: './images/kido_pdf/hinh_2_4_co_cau_qa.png',
          caption: 'Hình 2.4. Cơ cấu QA và các nhóm QC trực tiếp trên dây chuyền (tổng 14/16 nhân sự QA)',
          sourcePage: 'Nguồn: Sơ đồ tổ chức QA KIDO · Trang 14 PDF',
          badge: 'Hình 2.4',
        },
      ],
      highlights: [
        {
          label: '4 nhóm QC Online chuyên biệt',
          text: 'Bánh mì (2/2), Dorayaki (2/2), Bông lan – miniBAO (1/1) và Nhân xốt (1/1) → hiểu sâu đặc tính kỹ thuật từng dòng bánh.',
          accent: 'blue',
        },
        {
          label: 'Liên kết ngang khi dùng chung NVL',
          text: 'Khi một lô nguyên liệu cấp cho nhiều mã bánh, mỗi nhóm QC chỉ thấy thay đổi nhỏ → QA NVL cần tổng hợp dữ liệu xuyên dây chuyền.',
          accent: 'orange',
        },
        {
          label: 'Điểm khuyết định biên nổi bật',
          text: 'QA Thị trường Miền Nam (0/1) và Miền Bắc (0/1) đều đang trống — sẽ được phân tích định lượng rủi ro tại Bảng 3.4 (Chương 3).',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hình 2.4 (tr. 14 PDF) cho thấy cơ cấu tổ chức dưới Giám đốc QA (1/1) chia thành 3 nhánh: Hệ thống/Luật QA (gồm QA NVL-NCC 1/1 và QA Hệ thống 1/1), Phó phòng QA phụ trách LAB (2/2), QA Thành phẩm (1/1) và 4 nhóm QC Online (6 người), cùng nhánh QA Thị trường gồm 2 vị trí Miền Nam và Miền Bắc hiện đều đang 0/1.',
      'Cách chia QC theo dòng bánh giúp nhân sự hiểu sâu từng công đoạn, nhưng đòi hỏi QA NVL phải tổng hợp thông tin đa dòng khi nhiều sản phẩm dùng chung một lô nguyên liệu để phân biệt lỗi nguyên liệu chung với lỗi riêng của một thiết bị.',
    ],
  },

  // SLIDE 18 — HÌNH 2.5 SƠ ĐỒ VẬN HÀNH NHÀ MÁY QUẬN 12 (Tr. 15–16 PDF)
  {
    id: 18,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: '2.4. CÁC KHÂU QUYẾT ĐỊNH CHẤT LƯỢNG TẠI NHÀ MÁY TÂN THỚI HIỆP (TR. 15–16 PDF)',
    title: "Hình 2.5 — Sơ đồ vận hành Nhà máy KIDO's Bakery Quận 12 (7 làn phối hợp)",
    subtitle:
      'Toàn cảnh dòng quy trình liên phòng ban từ Chiến lược ngành hàng, R&D, Supply Planning, OM, QA, Warehouse đến Sản xuất – Kỹ thuật và Nhà phân phối.',
    diagram: {
      layoutMode: 'wide',
      items: [
        {
          id: 'hinh-2-5-so-do-van-hanh',
          imageUrl: './images/kido_pdf/hinh_2_5_so_do_van_hanh.png',
          caption: "Hình 2.5. Sơ đồ vận hành Nhà máy KIDO's Bakery Quận 12 (7 làn chức năng — bấm 'Phóng to' để đọc chi tiết)",
          sourcePage: 'Nguồn: Tài liệu vận hành KIDO · Trang 15 PDF',
          badge: 'Hình 2.5 · Toàn trang',
        },
      ],
      highlights: [
        {
          label: 'Tiêu chuẩn NVL chi phối OM & QA',
          text: 'R&D xây dựng tiêu chuẩn NVL/TP, BOM, SOP và chuyển đồng thời cho OM (mua hàng) và QA (phân tích HACCP) — đổi chuẩn tác động trực tiếp cả hai.',
          accent: 'blue',
        },
        {
          label: 'Tách kiểm tra nhập kho vs lưu kho',
          text: 'Bước nhập kho xác nhận lô giao đạt yêu cầu mua; bước kiểm tra lưu kho xác nhận NVL còn đủ điều kiện dùng khi SX yêu cầu cấp phát.',
          accent: 'orange',
        },
        {
          label: 'Liên kết SX – Kho TP – Phản hồi NPP',
          text: 'KHSX gửi trước 15h hôm trước; kiểm soát quá trình đạt mới nhập kho TP; sự cố thị trường nối về KNKH, HACCP, khắc phục và thu hồi SP.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hình 2.5 (tr. 15 PDF) là sơ đồ vận hành khổ ngang toàn trang cực kỳ quan trọng của Nhà máy KIDO’s Bakery Quận 12 gồm 7 làn chức năng: BOD–BU–MKT–SALE, R&D, Supply Planning, OM, QA, Warehouse và Sản xuất – Kỹ thuật. Trong quá trình trình chiếu, ta có thể bấm trực tiếp nút Phóng to để quan sát rõ từng mũi tên và quyết định.',
      'Ba điểm chốt quản trị đọc ra từ sơ đồ (tr. 16 PDF): (1) Tiêu chuẩn NVL của R&D chi phối đồng thời OM khi mua và QA khi phân tích HACCP; (2) Sơ đồ phân biệt rành mạch kiểm tra trước nhập kho với kiểm tra trong lưu kho trước khi xuất cấp phát; (3) Đường xử lý sự cố thị trường nối thẳng tới giải quyết KNKH, thẩm định lại HACCP sản phẩm và quy trình thu hồi.',
    ],
  },

  // SLIDE 19 — BẢNG 2.1 HỒ SƠ TRUY XUẤT TẠI 4 KHÂU BÀN GIAO (Tr. 16 PDF)
  {
    id: 19,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'ecosystem-matrix',
    theme: 'muted',
    kicker: '2.4. ĐỌC SƠ ĐỒ VẬN HÀNH HAI CHIỀU ĐỂ THIẾT LẬP TRUY XUẤT (TR. 16 PDF)',
    title: 'Bảng 2.1 — Hồ sơ phục vụ truy xuất tại bốn khâu bàn giao trọng yếu',
    subtitle:
      'Tổng hợp từ Hình 2.3 và Hình 2.5: xác định chính xác thông tin cần đối chiếu để hỗ trợ quyết định chất lượng tại từng giao điểm liên phòng ban.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Khâu bàn giao', 'Thông tin hồ sơ cần đối chiếu', 'Quyết định quản trị được hỗ trợ'],
        rows: [
          [
            'R&D và Mua hàng (OM)',
            'Mã vật tư, yêu cầu kỹ thuật và ngày áp dụng (phiên bản hiệu lực).',
            'Đơn mua có phù hợp với sản phẩm dự kiến sản xuất hay chưa.',
          ],
          [
            'QC, Kho và Sản xuất',
            'Kết quả kiểm nhận, mã lô, điều kiện lưu kho, phiếu cấp phát.',
            'Lô có được phép đưa vào sản xuất tại thời điểm cấp hay không.',
          ],
          [
            'Sản xuất và QA/QC',
            'Ca, thiết bị, mã thành phẩm và thời điểm kiểm tra công đoạn.',
            'Khoảng sản xuất nào cần được xem xét khi có bất thường.',
          ],
          [
            'Kinh doanh và QA',
            'Mã lô, nội dung phản ánh, chứng từ giao nhận, mẫu lưu.',
            'Phạm vi điều tra và bộ phận có khả năng xử lý nguyên nhân gốc.',
          ],
        ],
        footnote: 'Bảng 2.1 (tr. 16 PDF): Nhóm phân tích từ Hình 2.3 và Hình 2.5.',
      },
      summaryPoints: [
        'Bốn khâu bàn giao tạo thành xương sống truy xuất hai chiều — thiếu mắt xích ở bất kỳ giao điểm nào cũng làm đứt chuỗi chứng cứ.',
        'Khâu 1–2 ngăn sai lệch trước sản xuất; khâu 3 khoanh vùng phạm vi lô khi có bất thường; khâu 4 phân tách lỗi nội xưởng với lỗi lưu thông.',
      ],
    },
    speakerNotes: [
      'Từ việc đọc hai chiều Hình 2.3 và Hình 2.5, nhóm lập Bảng 2.1 (tr. 16 PDF) hệ thống hóa hồ sơ phục vụ truy xuất tại 4 khâu bàn giao then chốt.',
      'Chú ý logic nối kết: tại R&D–OM phải chốt ngày hiệu lực tiêu chuẩn; tại QC–Kho–SX phải gắn mã lô với điều kiện lưu kho và phiếu cấp phát; tại SX–QA/QC phải lưu ca, thiết bị và thời điểm kiểm tra; còn tại Kinh doanh–QA phải ghép được mã lô phản ánh với chứng từ giao nhận và mẫu lưu.',
    ],
  },

  // SLIDE 20 — 2.5 HÌNH 2.6 CHƯƠNG TRÌNH 5S (S2 – SẮP XẾP) (Tr. 17 PDF)
  {
    id: 20,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: '2.5. VAI TRÒ CỦA 5S TRONG DUY TRÌ ĐIỀU KIỆN SẢN XUẤT (TR. 17 PDF)',
    title: 'Hình 2.6 — Cách sắp xếp và nhận diện dụng cụ trong tài liệu 5S (S2 – Sắp xếp)',
    subtitle:
      'Chương trình 5S năm 2023 hỗ trợ sàng lọc, sắp xếp, vệ sinh và đánh giá định kỳ — thể hiện rõ nhất khi bàn giao ca hoặc chuyển đổi mã bánh.',
    diagram: {
      layoutMode: 'wide',
      items: [
        {
          id: 'hinh-2-6-5s',
          imageUrl: './images/kido_pdf/hinh_2_6_5s_sap_xep.jpg',
          caption: 'Hình 2.6. Cách sắp xếp và nhận diện dụng cụ trong tài liệu 5S (S2 – Sắp xếp)',
          sourcePage: 'Nguồn: KIDO (2023b), 5S_2023.pptx · Trang 17 PDF',
          badge: 'Hình 2.6 · 5S',
        },
      ],
      highlights: [
        {
          label: 'Nhận diện sai vị trí trực quan',
          text: 'Sắp xếp chuẩn (phải) tách riêng cân điện tử, dụng cụ đo, sổ ghi chép — tránh để lẫn cân với vật dụng khác trong rổ nhựa hay kệ lộn xộn (trái/giữa).',
          accent: 'blue',
        },
        {
          label: 'Phân biệt Vị trí vs Điều kiện vệ sinh',
          text: 'Dụng cụ nằm đúng vị trí vẫn có thể chưa hoàn thành quy trình vệ sinh → cần tách riêng xác nhận vị trí với xác nhận đủ điều kiện sử dụng.',
          accent: 'orange',
        },
        {
          label: 'Duy trì qua nhiều ca bận rộn',
          text: 'Một bức ảnh chụp ngay sau sắp xếp chưa chứng minh được tính bền vững — cần kiểm tra lặp lại cùng vị trí qua nhiều ca và giờ cao điểm (xem Phụ lục B).',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hình 2.6 (tr. 17 PDF) minh họa tiêu chuẩn S2 – Sắp xếp trong chương trình đào tạo 5S năm 2023 của KIDO: hai ảnh bên trái đánh dấu X do cân, sổ ghi chép, găng tay và bao bì để lẫn lộn; ảnh bên phải đánh dấu đạt khi cân điện tử và hồ sơ được bố trí gọn theo từng ngăn inox.',
      'Nhóm rút ra hai nhận định quản trị quan trọng: thứ nhất, không đồng nhất việc dụng cụ để đúng vị trí với việc đã đạt điều kiện vệ sinh an toàn thực phẩm; thứ hai, năng lực duy trì 5S phải được kiểm chứng qua nhiều lần bàn giao ca bận rộn chứ không chỉ qua một ảnh chụp sau dọn dẹp.',
    ],
  },

  // SLIDE 21 — 2.6 HÌNH 2.7 & HÌNH 2.8 BỐN CHỈ TIÊU CHẤT LƯỢNG (Tr. 18–19 PDF)
  {
    id: 21,
    chapterNumber: 2,
    chapterTitle: "Quản trị chất lượng tại KIDO's Bakery",
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: '2.6. Ý NGHĨA CỦA CÁC CHỈ TIÊU CHẤT LƯỢNG HIỆN CÓ (TR. 18–19 PDF)',
    title: 'Hình 2.7 & Hình 2.8 — Bốn chỉ tiêu chất lượng & Phát hiện chênh lệch đơn vị đo',
    subtitle:
      'Bốn chỉ tiêu bổ sung cho nhau, nhưng cần đọc gắn với nơi phát hiện, mã lô và sự khác biệt giữa "số sản phẩm" với "số vụ".',
    diagram: {
      layoutMode: 'dual',
      items: [
        {
          id: 'hinh-2-7-fpd',
          imageUrl: './images/kido_pdf/hinh_2_7_fpd_su_co.png',
          caption: 'Hình 2.7. Tỷ lệ sản phẩm lỗi (% FPD) và Sự cố chất lượng (Quality Incident)',
          sourcePage: 'Nguồn: Tài liệu QA/QC KIDO · Trang 18 PDF',
          badge: 'Hình 2.7 · Chỉ tiêu 1 & 2',
        },
        {
          id: 'hinh-2-8-knkh',
          imageUrl: './images/kido_pdf/hinh_2_8_khieu_nai_tra_hang.png',
          caption: 'Hình 2.8. Khiếu nại khách hàng (Customer Complaint) và Hàng trả về (Return Product)',
          sourcePage: 'Nguồn: Tài liệu QA/QC KIDO · Trang 19 PDF',
          badge: 'Hình 2.8 · Chỉ tiêu 3 & 4',
        },
      ],
      highlights: [
        {
          label: 'Nghịch lý FPD vs Sự cố CL (Hình 2.7)',
          text: 'Chặn sớm lô NVL KPH tạo ra 1 vụ sự cố nhưng ngăn phát sinh bánh lỗi → số vụ tăng cùng lúc % FPD giảm là bình thường, tránh đánh giá thấp việc chặn sớm.',
          accent: 'blue',
        },
        {
          label: 'Chênh lệch trọng tâm ở Hình 2.8',
          text: 'Công thức Khiếu nại dùng "Tổng số sản phẩm bị KH than phiền", nhưng nguồn dữ liệu phòng Kinh doanh lại ghi "Số vụ khiếu nại" — cần tách số lần liên hệ, số vụ và số sản phẩm.',
          accent: 'orange',
        },
        {
          label: 'Gộp phạm vi & Tác động giá bán',
          text: 'Khiếu nại gộp cả chất lượng, phân phối và dịch vụ (giao chậm ≠ lỗi SX); tỷ lệ Hàng trả về (Giá trị / Doanh số) bị biến động theo cơ cấu giá bán dù lượng trả không đổi.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hai hình 2.7 (tr. 18) và 2.8 (tr. 19) trình bày nguyên văn 4 chỉ tiêu chất lượng trong tài liệu QA/QC của KIDO: % FPD, Sự cố chất lượng, Khiếu nại khách hàng và Hàng trả về.',
      'Ở Hình 2.7, một lô nguyên liệu không đạt bị giữ ngay lúc kiểm nhận tạo ra 1 vụ sự cố nhưng giúp giảm bánh lỗi thành phẩm — nếu chỉ nhìn số vụ tăng mà phê bình bộ phận kiểm tra sẽ làm sai lệch động lực phát hiện sớm.',
      'Ở Hình 2.8 là phát hiện thực chứng rất đắt giá: công thức tính tỷ lệ khiếu nại dùng TỔNG SỐ SẢN PHẨM bị than phiền, nhưng phần Nguồn số liệu lại ghi SỐ VỤ khiếu nại từ phòng Kinh doanh, đồng thời phạm vi tiếp nhận gộp chung chất lượng, phân phối và dịch vụ. Ngoài ra, chỉ tiêu Hàng trả về tính theo giá trị trên doanh số nên có thể thay đổi chỉ vì cơ cấu giá bán thay đổi.',
    ],
  },

  // SLIDE 22 — CHƯƠNG 3 SECTION DIVIDER
  {
    id: 22,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'section-divider',
    theme: 'dark',
    kicker: 'CHƯƠNG 3 · PHÂN TÍCH RỦI RO VẬN HÀNH & KHOẢNG TRỐNG NGUỒN LỰC (TR. 20–25 PDF)',
    title: 'Đánh giá Rủi ro Chất lượng và Lựa chọn Thứ tự Ưu tiên',
    subtitle:
      'Phân tích các tình huống sai lệch điển hình (nguyên liệu, khối lượng bánh, 5S chuyển mã, khiếu nại đa kênh), cấu trúc COQ và phân bổ nhân sự QA dọc chuỗi.',
    sectionMeta: {
      chapterIndex: '03',
      sectionBadge: 'Trang 20 – 25 PDF',
      topics: [
        '3.1–3.2. Điểm mạnh/giới hạn hệ thống & Rủi ro thay đổi nguyên liệu (Bảng 3.2)',
        '3.3. Biểu đồ Xương cá Ishikawa sai lệch khối lượng & Bảng 3.3 (Hình 3.1)',
        '3.4–3.5. Duy trì 5S khi chuyển mã & Phân biệt khiếu nại dịch vụ với lỗi SX',
        '3.6. Chi phí phát hiện muộn theo COQ (Hình 3.2) & thứ tự ưu tiên cải tiến',
        '3.7–3.8. Phân bổ nhân sự QA (Bảng 3.4), PRP 2025 & Thành công/Nguy cơ (Bảng 3.5)',
      ],
    },
    speakerNotes: [
      'Chương 3 đi sâu đánh giá những quyết định quản trị có thể bị sai lệch nếu thiếu liên kết hồ sơ theo lô và thiếu nguồn lực ở các mắt xích ngoài nhà máy.',
      'Mọi tình huống phân tích trong Chương 3 (như thay bột giá thấp, sai lệch khối lượng hay 1 vụ 4 gói bánh) đều được nhóm nêu rõ là tình huống giả định xây dựng trên sơ đồ thực tế của KIDO, kết hợp với dữ liệu thực từ sơ đồ định biên QA và sơ đồ COQ nội bộ.',
    ],
  },

  // SLIDE 23 — 3.1 & 3.2 RỦI RO THAY ĐỔI NGUYÊN LIỆU (Bảng 3.2, Tr. 20–21 PDF)
  {
    id: 23,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: '3.1. ĐIỂM MẠNH/GIỚI HẠN & 3.2. RỦI RO THAY ĐỔI NGUYÊN LIỆU, NCC (TR. 20–21 PDF)',
    title: 'Bảng 3.2 — Phân biệt ba nguồn phát sinh sai lệch ở đầu vào (tình huống giả định)',
    subtitle:
      'Tình huống giả định: NCC đề nghị thay loại bột giá thấp hơn — giá/kg dễ tính nhưng tác động tới chia bột đều, tiêu hao và số bánh đạt/mẻ mới quyết định hiệu quả.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Dấu hiệu (giả định)', 'Căn cứ hồ sơ cần so sánh', 'Hướng xử lý tương ứng'],
        rows: [
          [
            'Lô giao không đạt yêu cầu đã duyệt',
            'Đơn mua, tiêu chuẩn có hiệu lực, kết quả lấy mẫu và kiểm nhận.',
            'Giữ lô theo quy định, yêu cầu nhà cung cấp xử lý và kiểm tra lần giao sau.',
          ],
          [
            'Lô đạt nhưng nhiều mẻ dùng cùng lô đều biến động',
            'Đặc tính đầu vào, kết quả các mẻ đối chứng, điều kiện thiết bị và ca.',
            'R&D và QA đánh giá lại mức dung sai hoặc đặc tính kỹ thuật cần kiểm soát.',
          ],
          [
            'Chỉ một máy có sai lệch khi cùng dùng một lô',
            'Lịch sử bảo trì, thiết lập, phương pháp đo và kết quả trên máy khác.',
            'Kiểm tra nguyên nhân tại thiết bị trước khi thay đổi điều kiện mua hàng.',
          ],
        ],
        footnote:
          'Bảng 3.2 (tr. 21 PDF): Tình huống phân tích của nhóm dựa trên phân công tại Hình 2.3 và 2.5 (chưa có bộ hồ sơ vụ việc xuyên suốt để xếp hạng tần suất lỗi).',
      },
      summaryPoints: [
        'Điểm mạnh hiện hữu (3.1): cùng 1 yêu cầu được kiểm ở nhiều thời điểm (nhập kho, lưu kho, công đoạn, TP, mẫu lưu, hàng trả về); nhưng mỗi điểm dùng 1 hồ sơ riêng nên cần nối cùng lô–thời gian.',
        'Tránh 2 sai lầm: quy nhầm lỗi thiếu tiêu chuẩn cho NCC (đổi NCC vẫn lỗi) hoặc để xưởng tự chỉnh máy bù cho NVL giao sai quy cách.',
        'Rủi ro tồn kho vật tư cũ: phê duyệt tiêu chuẩn mới phải ghi rõ phạm vi áp dụng theo lô và cách xử lý lượng vật tư tồn cũ trong kho.',
      ],
    },
    speakerNotes: [
      'Mục 3.1 ghi nhận ưu thế kiểm tra đa điểm của KIDO nhưng chỉ ra giới hạn là mỗi điểm giữ một hồ sơ riêng và bộ tài liệu chưa có vụ việc xuyên suốt để đo tần suất lỗi.',
      'Mục 3.2 dùng tình huống giả định nhà cung cấp chào loại bột rẻ hơn để phân tích Bảng 3.2 (tr. 21 PDF): nhà quản trị phải phân biệt 3 khả năng hoàn toàn khác nhau — NCC giao sai quy cách, tiêu chuẩn mua chưa bao quát hết đặc tính dây chuyền cần, hay lỗi nằm ở riêng một thiết bị.',
      'Ngoài ra, khi đổi tiêu chuẩn nguyên liệu, quyết định phê duyệt bắt buộc phải quy định cách xử lý tồn kho vật tư cũ và gắn rõ lô dùng cho mã bánh nào.',
    ],
  },

  // SLIDE 24 — 3.3 HÌNH 3.1 BIỂU ĐỒ XƯƠNG CÁ ISHIKAWA (Tr. 21 PDF)
  {
    id: 24,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'ishikawa-fishbone',
    theme: 'muted',
    kicker: '3.3. PHÂN TÍCH TÌNH HUỐNG KHỐI LƯỢNG BÁNH DAO ĐỘNG (TR. 21 PDF)',
    title: 'Hình 3.1 — Biểu đồ Xương cá (Ishikawa): Sáu nhóm giả thuyết sai lệch khối lượng bánh',
    subtitle:
      'Khối lượng được chọn minh họa vì đo lặp lại được ở nhiều thời điểm và gắn trực tiếp với tiêu hao nguyên liệu (QC phụ trách kiểm tra công đoạn & hiệu chuẩn cân theo Hình 2.3).',
    ishikawa: {
      effectTitle: 'Sai lệch khối lượng bánh',
      effectSubtitle: '6 nhóm giả thuyết (5M1E)',
      caption: 'Hình 3.1. Các giả thuyết về nguyên nhân sai lệch khối lượng bánh (Biểu đồ Ishikawa của Nhóm 6)',
      sourcePage: 'Nguồn: Tiểu luận Nhóm 6 · Trang 21 PDF',
      originalImageUrl: './images/kido_pdf/hinh_3_1_ishikawa.png',
      topBranches: [
        {
          category: 'NGUYÊN LIỆU',
          accent: 'blue',
          causes: ['Đặc tính lô bột/nhân', 'Độ đồng nhất đầu vào'],
        },
        {
          category: 'THIẾT BỊ',
          accent: 'orange',
          causes: ['Bộ chia định lượng', 'Tình trạng cân, bảo trì'],
        },
        {
          category: 'PHƯƠNG PHÁP',
          accent: 'blue',
          causes: ['Thông số/SOP', 'Thay đổi mã sản phẩm'],
        },
      ],
      bottomBranches: [
        {
          category: 'CON NGƯỜI',
          accent: 'green',
          causes: ['Thao tác giữa các ca', 'Năng lực xử lý lệch'],
        },
        {
          category: 'ĐO LƯỜNG',
          accent: 'orange',
          causes: ['Hiệu chuẩn, cách lấy mẫu', 'Ghi nhận thiếu nhất quán'],
        },
        {
          category: 'MÔI TRƯỜNG',
          accent: 'green',
          causes: ['Điều kiện khu vực', 'Bố trí, vệ sinh dụng cụ'],
        },
      ],
      takeaway:
        'Biểu đồ xương cá mở rộng phạm vi xem xét nhưng KHÔNG tự chỉ ra nhánh nào đúng — các nhánh là giả thuyết cần kiểm chứng tại nhà máy, bắt đầu từ độ tin cậy của phép đo (cân, trừ bì, lấy mẫu).',
    },
    speakerNotes: [
      'Hình 3.1 (tr. 21 PDF) là Biểu đồ Xương cá (Ishikawa) do Nhóm 6 xây dựng cho tình huống sai lệch khối lượng bánh với đầy đủ 6 nhánh 5M1E: Nguyên liệu, Thiết bị, Phương pháp, Con người, Đo lường và Môi trường (có nút chuyển nhanh để xem cả sơ đồ nâng cấp chuẩn KIDO lẫn hình gốc trích từ PDF).',
      'Một chiếc bánh nhẹ hơn dự kiến khi ra lò có thể do nhẹ ngay từ bộ chia bột, do hao hụt tăng ở công đoạn nướng/làm nguội, hoặc do số đo hai thời điểm không so sánh được vì cân/trừ bì sai.',
      'Thứ tự xác minh khoa học bắt buộc đi từ nhánh Đo lường trước — vì nếu cân không chuẩn mà vội chỉnh bộ chia bột sẽ làm tăng tiêu hao nguyên liệu và che khuất nguyên nhân thật.',
    ],
  },

  // SLIDE 25 — 3.3 CÔNG THỨC HAO HỤT & BẢNG 3.3 HƯỚNG ĐIỀU TRA (Tr. 22 PDF)
  {
    id: 25,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: '3.3. ĐỐI CHIẾU CÙNG MỘT MẺ Ở HAI THỜI ĐIỂM & GIỚI HẠN CỦA FPD (TR. 22 PDF)',
    title: 'Bảng 3.3 — Sử dụng kết quả cân chọn hướng điều tra & Công thức hao hụt tương đối',
    subtitle:
      'Hao hụt tương đối (%) = (Khối lượng đầu − Khối lượng cuối) / Khối lượng đầu × 100 — áp dụng khi ghép mẫu cùng cơ sở cân (không bổ sung nhân/lớp phủ giữa hai lần cân).',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Kết quả quan sát (giả định)', 'Điều cần xác minh', 'Quyết định cần tránh'],
        rows: [
          [
            'Cùng mẫu nhưng hai cân cho kết quả khác nhau.',
            'Kiểm tra thiết bị, trừ bì, đơn vị và cách thao tác. Đánh giá lô từng đo bằng cân nghi ngờ.',
            'Không chỉnh máy chia bột dựa trên số đo chưa đáng tin cậy.',
          ],
          [
            'Khối lượng đầu dao động, tỷ lệ hao hụt tương đối ổn định.',
            'Kiểm tra bộ chia, tính đồng nhất của bột và thời điểm chuyển mã.',
            'Không thay đổi chế độ nướng chỉ để bù sai lệch đầu vào.',
          ],
          [
            'Khối lượng đầu ổn định, mức hao hụt tăng theo một khoảng thời gian.',
            'Đối chiếu điều kiện công đoạn và thời điểm cân sau làm nguội với hồ sơ đã duyệt.',
            'Không tự tăng định lượng hoặc thay đổi thông số liên quan an toàn.',
          ],
          [
            'Hai kết quả đều ổn định nhưng vẫn có phản ánh.',
            'Xem lại độ đại diện của mẫu, mã lô, cách đóng gói và cách khách hàng xác định lượng bánh.',
            'Không loại trừ phản ánh chỉ vì mẫu nội bộ đạt.',
          ],
        ],
        footnote:
          'Bảng 3.3 (tr. 22 PDF): Nhóm xây dựng theo logic kiểm soát quá trình từ sơ đồ vận hành KIDO. Một phần hao hụt trong chế biến là bình thường, cần so với giới hạn phê duyệt.',
      },
      summaryPoints: [
        'Hao hụt tương đối (%) chỉ dùng để điều tra theo mẻ; nếu sản phẩm có bổ sung nhân/lớp phủ giữa hai điểm cân, phải tính riêng phần bổ sung hoặc đổi vị trí cân.',
        'Giới hạn nếu chỉ theo dõi FPD: tăng lượng bột mỗi bánh có thể làm giảm tỷ lệ bánh thiếu cân (% FPD đẹp hơn) nhưng làm tăng tổng tiêu hao nguyên liệu trên mỗi bánh đạt.',
      ],
    },
    speakerNotes: [
      'Sau khi xác nhận cân đáng tin cậy, mục 3.3 (tr. 22 PDF) đề xuất ghép mẫu cùng mẻ từ sau chia bột đến sau nướng và làm nguội để tính Hao hụt tương đối (%) = (Khối lượng đầu − Khối lượng cuối) / Khối lượng đầu × 100.',
      'Bảng 3.3 chỉ ra 4 kịch bản quan sát tương ứng với 4 hành động xác minh và 4 quyết định sai lầm cần tránh — chẳng hạn không được chỉnh chế độ nướng để bù sai lệch chia bột, cũng không được bác bỏ khiếu nại khách hàng chỉ vì mẫu nội bộ đạt.',
      'Điểm sâu sắc về kinh tế vận hành: nếu chỉ tối ưu chỉ tiêu FPD bằng cách đổ thừa bột thì FPD giảm nhưng chi phí nguyên liệu trên mỗi bánh đạt lại tăng.',
    ],
  },

  // SLIDE 26 — 3.4 DUY TRÌ 5S CHUYỂN MÃ & 3.5 PHÂN BIỆT KHIẾU NẠI (Tr. 22–23 PDF)
  {
    id: 26,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'comparison-grid',
    theme: 'muted',
    kicker: '3.4. DUY TRÌ 5S KHI CHUYỂN MÃ & 3.5. PHÂN BIỆT KHIẾU NẠI DỊCH VỤ – LỖI SX (TR. 22–23 PDF)',
    title: 'Rủi ro tại điểm giao ca – chuyển mã & Tách bạch trạng thái hồ sơ khiếu nại',
    subtitle:
      'Hai điểm nghẽn vận hành dễ làm mất dấu nguyên nhân gốc hoặc mở rộng phạm vi lô phải kiểm tra lại.',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: '3.4. Duy trì 5S khi chuyển mã & bàn giao ca',
          subheading: 'Nhiều yếu tố thay đổi đồng thời dưới áp lực tiến độ ca',
          accent: 'orange',
          rows: [
            {
              label: 'Dụng cụ thường xuyên đặt sai chỗ',
              value: 'Quan sát thao tác',
              note: 'Có thể do vị trí quá xa, ký hiệu khó phân biệt hoặc thiếu người xác nhận đổi ca — nhắc nhở suông ít tác dụng nếu nguyên nhân là bố trí.',
            },
            {
              label: 'Vật tư bao gói mã cũ còn sót lại',
              value: 'Phát hiện trước chạy máy',
              note: 'Phát hiện trước chạy máy cho phép thu hồi & đối chiếu ngay; phát hiện sau đóng gói phải kiểm tra toàn bộ SP từ lần xác nhận gần nhất.',
            },
            {
              label: 'Nghi ngờ nhãn / dị ứng nguyên',
              value: 'Quy trình ATTP',
              note: 'Khi có nghi ngờ về nhãn hoặc chất gây dị ứng, QA buộc phải xử lý ngay theo quy trình an toàn thực phẩm tương ứng.',
            },
          ],
        },
        {
          heading: '3.5. Phân biệt khiếu nại dịch vụ với sai lỗi sản xuất',
          subheading: 'Ví dụ giả định: 1 khách gọi điện + gửi email ảnh về 4 gói bánh cùng lô',
          accent: 'blue',
          rows: [
            {
              label: 'Số lần liên hệ vs Số vụ việc',
              value: '2 liên hệ · 1 vụ',
              note: '1 cuộc gọi + 1 email ảnh thuộc cùng 1 vụ việc — tránh đếm trùng thành 2 vụ khiếu nại.',
            },
            {
              label: 'Số gói phản ánh vs Xác nhận KPH',
              value: '4 gói · Chờ điều tra',
              note: 'Số sản phẩm xác nhận không đạt sau điều tra có thể khác 4 — mỗi con số phục vụ một quyết định riêng.',
            },
            {
              label: 'Rủi ro gộp trạng thái "đã giải quyết"',
              value: 'Mất dấu điều tra QA',
              note: 'Kinh doanh cần biết đã đổi hàng/hỗ trợ KH; QA cần biết mã lô & dấu hiệu an toàn; SX cần biết công đoạn cần chỉnh — không được gộp chung 1 trạng thái.',
            },
          ],
        },
      ],
      keyTakeaway:
        'Phát hiện sai sót 5S trước khi chạy máy và tách trạng thái "hoàn tất hỗ trợ dịch vụ" khỏi "hoàn tất điều tra QA" giúp chặn tổn thất lan rộng và giữ nguyên dấu vết khắc phục.',
    },
    speakerNotes: [
      'Mục 3.4 (tr. 22–23 PDF) phân tích rủi ro 5S tại thời điểm chuyển mã bánh và bàn giao ca: nếu sót bao bì mã cũ mà phát hiện sau khi đã đóng gói, phạm vi kiểm tra có thể phình to thành toàn bộ lô kể từ lần xác nhận phù hợp gần nhất, đặc biệt nguy hiểm nếu liên quan nhãn hoặc dị ứng nguyên.',
      'Mục 3.5 (tr. 23 PDF) minh họa bằng ví dụ giả định: một khách gọi điện rồi gửi thêm email kèm ảnh về 4 gói bánh cùng lô. Hồ sơ phải tách rạch ròi 2 lần liên hệ, 1 vụ việc, 4 sản phẩm phản ánh và số sản phẩm thực sự xác nhận lỗi sau điều tra — tuyệt đối không đóng hồ sơ QA ngay khi bộ phận Kinh doanh vừa đổi hàng xong.',
    ],
  },

  // SLIDE 27 — 3.6 HÌNH 3.2 CHI PHÍ CHẤT LƯỢNG COQ (Tr. 23–24 PDF)
  {
    id: 27,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: '3.6. CHI PHÍ PHÁT HIỆN MUỘN VÀ THỨ TỰ ƯU TIÊN CẢI TIẾN (TR. 23–24 PDF)',
    title: 'Hình 3.2 — Các nhóm Chi phí chất lượng (COQ) trong tài liệu của KIDO',
    subtitle:
      'Cùng một sai lệch vật tư bao gói, chi phí leo thang mạnh từ trước khi dùng → sau khi đóng gói → sau khi đã phân phối ra thị trường.',
    diagram: {
      layoutMode: 'split',
      items: [
        {
          id: 'hinh-3-2-coq',
          imageUrl: './images/kido_pdf/hinh_3_2_coq.png',
          caption: 'Hình 3.2. Các nhóm chi phí chất lượng (Sai hỏng bên trong, Sai hỏng bên ngoài, Thẩm định, Phòng ngừa)',
          sourcePage: 'Nguồn: Tài liệu QA/QC KIDO · Trang 23 PDF',
          badge: 'Hình 3.2 · COQ',
        },
      ],
      highlights: [
        {
          label: 'Leo thang chi phí theo thời điểm',
          text: 'Trước khi dùng: chỉ xác minh & đổi vật tư. Sau đóng gói: giữ hàng, kiểm lại, hủy bao bì. Đã phân phối: truy nơi giao, thu hồi và hỗ trợ KH.',
          accent: 'blue',
        },
        {
          label: 'Ưu tiên số 1 (chưa có dữ liệu tần suất)',
          text: 'Kiểm tra khả năng truy xuất lô & tính thống nhất số liệu bằng hồ sơ hiện hữu để chọn đúng đối tượng thí điểm.',
          accent: 'orange',
        },
        {
          label: 'Phân nhánh ưu tiên & Ngoại lệ ATTP',
          text: 'Lỗi tập trung lúc đổi mã → ưu tiên xác nhận đầu ca/mẻ đầu; lỗi theo nhiều lô 1 NCC → ưu tiên đầu vào. Riêng dấu hiệu ATTP luôn xử lý ngay.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Hình 3.2 (tr. 23 PDF) trích từ tài liệu KIDO phân tách 4 nhóm chi phí chất lượng: Chi phí sai hỏng bên trong (lãng phí, phế phẩm, gia công lại, kiểm tra lại, thứ phẩm, phân tích sai hỏng), Chi phí sai hỏng bên ngoài (bảo hành, khiếu nại, hàng trả lại, trách nhiệm pháp lý), Chi phí thẩm định và Chi phí phòng ngừa.',
      'Chính mức chênh lệch chi phí giữa phát hiện sớm và phát hiện muộn là cơ sở định lượng giá trị kinh tế của giải pháp phòng ngừa ở Chương 4.',
      'Khi chưa có số liệu tần suất lỗi, thứ tự ưu tiên hợp lý nhất là chuẩn hóa truy xuất lô và độ thống nhất số liệu trước; riêng mọi dấu hiệu an toàn thực phẩm luôn ưu tiên xử lý ngay theo quy trình hiện hành.',
    ],
  },

  // SLIDE 28 — 3.7 BẢNG 3.4 PHÂN BỔ NGUỒN LỰC QA & PRP 2025 (Tr. 24–25 PDF)
  {
    id: 28,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'ecosystem-matrix',
    theme: 'muted',
    kicker: '3.7. PHÂN BỔ NGUỒN LỰC QA DỌC CHUỖI CUNG ỨNG & RÀ SOÁT PRP 2025 (TR. 24–25 PDF)',
    title: 'Bảng 3.4 — Nhân sự QA theo mắt xích: Khoảng trống 0/2 tại khâu Thị trường',
    subtitle:
      'Đếm định biên từ Hình 2.4 (không tính COO, Giám đốc SBU và Trợ lý SBU): nguồn lực tập trung nội xưởng (10/10) nhưng giảm mạnh ở hai đầu chuỗi.',
    hideMediaStrip: true,
    matrix: {
      table: {
        highlightCol: 2,
        highlightRows: [3, 4],
        numericCols: [2],
        headers: ['Mắt xích chuỗi cung ứng', 'Vị trí trên sơ đồ tổ chức QA (Hình 2.4)', 'Có người / Định biên'],
        rows: [
          ['Đầu vào', 'QA nguyên vật liệu – nhà cung cấp', '1/1'],
          ['Hệ thống', 'Giám đốc QA; trưởng nhóm Hệ thống/Luật QA; QA hệ thống', '3/3'],
          ['Sản xuất', 'Phó phòng QA; LAB; QC online (bánh mì, Dorayaki, bông lan–miniBAO, nhân xốt); QA thành phẩm', '10/10'],
          ['Thị trường', 'QA thị trường miền Nam (0/1); QA thị trường miền Bắc (0/1)', '0/2'],
          ['Tổng cộng', 'Toàn bộ khối QA Nhà máy theo sơ đồ tổ chức (KIDO, n.d.)', '14/16'],
        ],
        footnote:
          'Bảng 3.4 (tr. 24 PDF): Nhóm tổng hợp từ Hình 2.4. Nhận định quá tải mùa vụ Trung thu cần kiểm chứng thêm bằng phỏng vấn cán bộ QA do chưa có dữ liệu khối lượng công việc thực tế.',
      },
      summaryPoints: [
        'Khoảng trống QA thị trường (0/2): thiếu người chuyên trách theo dõi bảo quản ở điểm bán → sai lệch lưu thông chỉ lộ ra qua khiếu nại, đặc biệt rủi ro với bánh tươi hạn ngắn.',
        'Đầu vào mỏng (1/1): 1 nhân sự bao quát bột, trứng, sữa, nhân kem, hạt, bao bì — chịu áp lực lớn khi thay NVL hoặc vào mùa vụ Trung thu.',
        'Rà soát ISO/TS 22002-1:2025: Hình B.1 đã có EMP, dị ứng nguyên và gian lận TP ở cấp hệ thống, nhưng bộ tài liệu tiếp cận chưa thấy quy trình riêng cho kiểm soát dị ứng nguyên khi chuyển mã và sản phẩm tái chế (rework).',
      ],
    },
    speakerNotes: [
      'Bảng 3.4 (tr. 24 PDF) thống kê trực tiếp từ sơ đồ tổ chức Hình 2.4: tổng khối QA có 14 trên 16 định biên. Trong khi khâu Sản xuất đủ 10/10 và Hệ thống 3/3, toàn bộ khâu Đầu vào chỉ có 1/1 và đặc biệt khâu Thị trường Miền Nam – Miền Bắc đều đang 0/1 (tổng 0/2).',
      'Điều này tạo ra độ vênh rõ rệt với mô hình QCMS (Hình 2.2) và phân công QA (Hình 2.3): không có QA thị trường chuyên trách khiến thông tin điểm bán chủ yếu chỉ tới sau khi khách khiếu nại, thiếu dữ liệu phía NPP để tách lỗi sản xuất với lỗi lưu thông.',
      'Ngoài ra, đối chiếu với Bảng 1.3 (ISO/TS 22002-1:2025), nhóm lưu ý hai điểm cần rà soát khi nhiều mã bánh chạy chung dây chuyền: quy trình kiểm soát dị ứng nguyên lúc chuyển mã và quy trình quản lý sản phẩm tái chế (rework).',
    ],
  },

  // SLIDE 29 — 3.8 BẢNG 3.5 YẾU TỐ THÀNH CÔNG & NGUY CƠ THẤT BẠI (Tr. 25–26 PDF)
  {
    id: 29,
    chapterNumber: 3,
    chapterTitle: 'Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'comparison-grid',
    theme: 'light',
    kicker: '3.8. TỔNG HỢP ĐÁNH GIÁ HỆ THỐNG QUẢN TRỊ CHẤT LƯỢNG (TR. 25–26 PDF)',
    title: 'Bảng 3.5 — Ba yếu tố thành công nền tảng & Bốn nguy cơ thất bại chính',
    subtitle:
      'Tổng hợp từ Chương 2 và Chương 3 để định hướng phạm vi mẫu thí điểm ngay ở bước đầu Chương 4.',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: '3 Yếu tố thành công hỗ trợ hệ thống',
          subheading: 'Nền tảng thiết kế và năng lực sẵn có trong Tập đoàn KIDO',
          accent: 'green',
          rows: [
            {
              label: 'Hệ thống được thiết kế theo chuỗi',
              value: 'Hình 2.2 & 2.3',
              note: 'Mô hình QCMS bao phủ từ nguồn cung đến thị trường; phân công vai trò QA/QC rõ ràng.',
            },
            {
              label: 'Nhiều điểm kiểm tra bổ sung cho nhau',
              value: 'Mục 3.1',
              note: 'Kiểm nhận, lưu kho, công đoạn, mẫu lưu và hàng trả về cùng cung cấp bằng chứng chéo hỗ trợ điều tra.',
            },
            {
              label: 'Năng lực chuỗi lạnh trong Tập đoàn',
              value: 'Mục 2.1',
              note: 'Thọ Phát kéo dài hạn dùng bánh giò từ 20 lên 30 ngày nhờ chuỗi lạnh 0–5°C và khay nhựa tiêu chuẩn.',
            },
          ],
        },
        {
          heading: '4 Nguy cơ thất bại cần kiểm soát',
          subheading: 'Các khoảng trống có thể làm giảm hiệu lực thực thi',
          accent: 'blue',
          rows: [
            {
              label: 'Khoảng trống QA thị trường (0/2)',
              value: 'Mục 3.7',
              note: 'Sai lệch tại điểm bán chủ yếu chỉ được phát hiện muộn thông qua khiếu nại của khách hàng.',
            },
            {
              label: 'Quá tải theo mùa vụ',
              value: 'Mục 2.1 & 3.7',
              note: 'Sản lượng mùa Trung thu tăng mạnh trong khi định biên QA cố định (đặc biệt đầu vào 1/1).',
            },
            {
              label: 'Chỉ tiêu chưa đọc được theo lô',
              value: 'Mục 2.6 & 3.5',
              note: 'Chỉ tiêu khiếu nại và hàng trả về đang gộp nhiều nguyên nhân (chất lượng, phân phối, dịch vụ).',
            },
            {
              label: 'Phân mảnh sau mua bán, sáp nhập (M&A)',
              value: 'Mục 2.1',
              note: "KIDO's Bakery và Thọ Phát cùng bán qua miniBAO; chưa có tài liệu cho thấy quy trình chất lượng chung.",
            },
          ],
        },
      ],
      keyTakeaway:
        'Các nguy cơ này không làm đổi thứ tự ưu tiên (truy xuất lô vẫn đi trước), nhưng mẫu rà soát ở mục 4.1 cần đưa vào ít nhất một lô có phản ánh từ kênh phân phối để đánh giá đúng khâu đang thiếu nhân sự QA (0/2).',
    },
    speakerNotes: [
      'Bảng 3.5 (tr. 25 PDF) khép lại Chương 3 bằng đối sánh trực diện 3 yếu tố thành công với 4 nguy cơ thất bại.',
      'Ba điểm tựa lớn là thiết kế chuỗi QCMS rõ ràng, mạng lưới điểm kiểm tra đa tầng hỗ trợ đối chiếu, và năng lực chuỗi lạnh của Thọ Phát trong cùng Tập đoàn.',
      'Bốn nguy cơ chính gồm khoảng trống 0/2 QA thị trường, quá tải mùa vụ Trung thu, chỉ tiêu khiếu nại/hàng trả về chưa đọc được theo lô, và nguy cơ phân mảnh quy trình chất lượng sau M&A khi KIDO’s Bakery cùng Thọ Phát tích hợp bán hàng tại hệ thống miniBAO.',
    ],
  },
];
