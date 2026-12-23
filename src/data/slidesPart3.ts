import type { SlideData } from '../types/presentation';

export const slidesPart3: SlideData[] = [
  // SLIDE 30 — CHƯƠNG 4 SECTION DIVIDER
  {
    id: 30,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'section-divider',
    theme: 'dark',
    kicker: 'CHƯƠNG 4 · ĐỀ XUẤT CẢI TIẾN CÓ KIỂM CHỨNG & LỘ TRÌNH 90 NGÀY (TR. 26–33 PDF)',
    title: 'Giải pháp Quản trị Chất lượng và Tổ chức Thực hiện Thí điểm',
    subtitle:
      'Bảy giải pháp liên hoàn gắn chặt với hồ sơ hiện hữu tại Nhà máy Tân Thới Hiệp — thí điểm gọn trên 1 mã bánh, 1 vấn đề xác nhận, đo lường trước–sau theo PDCA và COQ.',
    sectionMeta: {
      chapterIndex: '04',
      sectionBadge: 'Trang 26 – 33 PDF',
      topics: [
        '4.1. Chọn vấn đề thí điểm từ đối chiếu hồ sơ (Bảng 4.1)',
        '4.2. Lựa chọn NCC theo chi phí trên một bánh đạt (Bảng 4.2)',
        '4.3. Thí điểm PDCA giảm biến động khối lượng (Bảng 4.3)',
        '4.4–4.5. Gắn 5S với chuyển mã & Chuẩn hóa phản hồi đa kênh (Bảng 4.4)',
        '4.6–4.7. Quyết định đầu tư COQ (Bảng 4.5, 4.6) & Lộ trình 90 ngày (Bảng 4.7)',
      ],
    },
    speakerNotes: [
      'Chương 4 chuyển toàn bộ phân tích rủi ro ở Chương 3 thành 7 nhóm giải pháp thực thi cụ thể, đi từ rà soát hồ sơ chọn vấn đề, quản lý đầu vào, thí điểm PDCA tại dây chuyền, gắn 5S với chuyển mã, chuẩn hóa phản hồi thị trường đến bài toán kinh tế COQ và lộ trình 90 ngày.',
      'Toàn bộ giải pháp và lịch trình ở Chương 4 là đề xuất của Nhóm 6, chưa phải kế hoạch đã được KIDO phê duyệt.',
    ],
  },

  // SLIDE 31 — 4.1 BẢNG 4.1 CHỌN VẤN ĐỀ THÍ ĐIỂM (Tr. 26 PDF)
  {
    id: 31,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: '4.1. CHỌN VẤN ĐỀ THÍ ĐIỂM TỪ HỒ SƠ SẢN XUẤT VÀ PHẢN HỒI (TR. 26 PDF)',
    title: 'Bảng 4.1 — Quyết định xử lý sau khi đối chiếu hồ sơ lô lỗi và lô đối chứng',
    subtitle:
      'QA phối hợp Sản xuất và Kinh doanh đối chiếu cả lô có phản ánh/KPH, lô đối chứng cùng mã và ít nhất 1 lô có phản ánh từ kênh phân phối.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Kết quả rà soát hồ sơ', 'Đề xuất xử lý', 'Điều kiện chuyển bước'],
        rows: [
          [
            'Không ghép được phản ánh với lô giao.',
            'Kinh doanh và QA bổ sung thông tin nhận diện, kiểm tra liên kết chứng từ.',
            'Có thể truy ngược 1 vụ việc và truy xuôi từ lô đến nơi nhận trong phạm vi hồ sơ sẵn có.',
          ],
          [
            'Dữ liệu đo thiếu nhất quán.',
            'QC và Kỹ thuật xác nhận phương pháp đo và tình trạng thiết bị đo.',
            'Kết quả đo đủ tin cậy để so sánh giữa các thời điểm.',
          ],
          [
            'Sai lệch tập trung theo nguồn nguyên liệu.',
            'QA, R&D và Mua hàng (OM) đánh giá nguồn cung theo mục 4.2.',
            'Phân biệt được lỗi giao hàng với hạn chế của tiêu chuẩn mua.',
          ],
          [
            'Sai lệch tập trung sau khi đổi mã hoặc trên một máy.',
            'Thí điểm PDCA và 5S theo mục 4.3 và 4.4.',
            'Có giả thuyết cụ thể, dữ liệu ban đầu và biện pháp được phê duyệt.',
          ],
        ],
        footnote:
          'Bảng 4.1 (tr. 26 PDF). Phải có lô đối chứng để tránh xem đặc điểm phổ biến của mọi lô là nguyên nhân lỗi; tần suất cao không tự động là rủi ro lớn nhất.',
      },
      summaryPoints: [
        'Phân biệt rõ "dữ liệu đã có ở bộ phận khác" với "chưa được ghi nhận" để tránh đẻ thêm biểu mẫu khi vấn đề chỉ là quyền tra cứu.',
        'Đầu ra giai đoạn 4.1 là quyết định phạm vi thí điểm có thể giải trình (cân nhắc đồng thời chi phí khắc phục, ảnh hưởng khách hàng và khả năng ngăn tái diễn).',
      ],
    },
    speakerNotes: [
      'Đề xuất đầu tiên ở mục 4.1 (tr. 26 PDF) là tổ chức đối chiếu chéo hồ sơ trên một số lô đã hoàn tất: bắt buộc phải có cả lô lỗi/có phản ánh lẫn lô đối chứng cùng mã trong điều kiện tương đương, đồng thời có ít nhất một lô phản ánh từ kênh phân phối.',
      'Bảng 4.1 vạch rõ 4 nhánh quyết định sau rà soát: nếu đứt liên kết chứng từ thì nối nhận diện trước; nếu số đo không tin cậy thì hiệu chỉnh thiết bị/phương pháp đo trước; nếu tập trung theo nguyên liệu thì chuyển sang mục 4.2; nếu tập trung lúc đổi mã hoặc 1 máy thì thí điểm mục 4.3 và 4.4.',
    ],
  },

  // SLIDE 32 — 4.2 LỰA CHỌN NCC & BẢNG 4.2 (Tr. 26–28 PDF)
  {
    id: 32,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'ecosystem-matrix',
    theme: 'muted',
    kicker: '4.2. LỰA CHỌN NHÀ CUNG CẤP THEO CHI PHÍ TRÊN SẢN PHẨM ĐẠT (TR. 26–28 PDF)',
    title: 'Quy trình chọn NCC 2 bước, Công thức chi phí/bánh đạt & Bảng 4.2 kiểm soát',
    subtitle:
      'Chi phí so sánh trên một bánh đạt = Tổng chi phí liên quan của mẻ / Số bánh đạt — tách điều kiện chất lượng/ATTP bắt buộc trước khi so sánh giá.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Tình trạng nguồn cung (Bảng 4.2)', 'Cách tổ chức kiểm soát đề xuất', 'Căn cứ điều chỉnh mức kiểm soát'],
        rows: [
          [
            'Nguồn mới hoặc nguyên liệu thay đổi',
            'R&D và QA xác định đặc tính cần thử, phạm vi áp dụng và cách xử lý tồn kho cũ.',
            'Kết quả thử đáp ứng yêu cầu đã duyệt và có thể truy xuất mẻ thử.',
          ],
          [
            'Nguồn ổn định',
            'Duy trì kiểm soát theo kế hoạch, định kỳ đối chiếu với kết quả sản xuất.',
            'Kết quả giao và sử dụng ổn định qua các lần đánh giá theo quy định.',
          ],
          [
            'Sai lệch tái diễn có liên hệ với nguồn',
            'Mua hàng yêu cầu NCC điều tra và khắc phục. QA kiểm tra các lô đến sau.',
            'Chỉ điều chỉnh mức giám sát khi xác nhận biện pháp phát huy tác dụng.',
          ],
        ],
        footnote:
          'Bảng 4.2 (tr. 27–28 PDF): Đề xuất của nhóm. Tần suất lấy mẫu và mức chấp nhận phải tuân thủ kế hoạch kiểm soát đã duyệt.',
      },
      summaryPoints: [
        'Bước 1 (Bắt buộc): QA & R&D đánh giá chất lượng, ATTP, truy xuất và kỹ thuật — giá thấp không bù được thiếu bằng chứng an toàn. Bước 2 mới so sánh chi phí trên 1 bánh đạt.',
        'Nguyên tắc tính công thức (tr. 27): gồm vật tư thực dùng, vận chuyển, kiểm nhận, điều chỉnh/xử lý trừ giá trị thu hồi hợp lệ — KHÔNG cộng trùng giá trị vật tư trong phế phẩm.',
        'Kiểm soát áp dụng thay đổi: R&D ghi chuẩn cũ/mới & xử lý tồn cũ; QA đánh giá mối nguy/hạn dùng/nhãn; nếu phiếu cấp phát lệch lệnh SX thì tạm dừng chuyển lô để xác minh.',
      ],
    },
    speakerNotes: [
      'Mục 4.2 (tr. 26–28 PDF) giải quyết quyết định quản trị thứ nhất về lựa chọn nguồn cung theo 2 bước: chỉ những nhà cung cấp vượt qua vòng chất lượng và an toàn thực phẩm mới được đưa vào so sánh kinh tế.',
      'Công thức Chi phí so sánh trên một bánh đạt = Tổng chi phí liên quan của mẻ / Số bánh đạt giúp OM nhìn vượt ra ngoài đơn giá/kg. Lưu ý kế toán quan trọng: nếu đã tính toàn bộ vật tư đưa vào mẻ thì tuyệt đối không cộng thêm lần nữa giá trị vật tư nằm trong phế phẩm.',
      'Bảng 4.2 phân tầng 3 mức kiểm soát cho nguồn mới/thay đổi, nguồn ổn định và nguồn có sai lệch tái diễn, kèm chốt chặn tạm dừng cấp phát nếu thông tin phiếu cấp lệch lệnh sản xuất.',
    ],
  },

  // SLIDE 33 — 4.3 THÍ ĐIỂM PDCA & BẢNG 4.3 (Tr. 28–29 PDF)
  {
    id: 33,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: '4.3. THÍ ĐIỂM PDCA ĐỂ GIẢM BIẾN ĐỘNG KHỐI LƯỢNG BÁNH (TR. 28–29 PDF)',
    title: 'Vận hành PDCA xác nhận mẻ đầu (I–MR / X̄–R) & Bảng 4.3 đọc kết quả thí điểm',
    subtitle:
      'Chọn 1 mã bánh trên 1 dây chuyền; giữ ổn định các yếu tố khác khi thử xác nhận mẻ đầu sau đổi mã để xác định đúng tác dụng biện pháp.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Kết quả thí điểm (giả định)', 'Cách diễn giải', 'Quyết định đề xuất (Bảng 4.3)'],
        rows: [
          [
            'Độ phân tán giảm, SP đạt tăng và chi phí trên bánh đạt giảm.',
            'Có cơ sở cho thấy xác nhận mẻ đầu giúp hạn chế sai lệch.',
            'Thử lại ở ca khác trước khi chuẩn hóa cho các mã tương tự.',
          ],
          [
            'FPD giảm nhưng lượng bột trên bánh đạt tăng.',
            'Có thể đang bù sai lệch bằng cách tăng định lượng.',
            'Kiểm tra mức trung bình, hao hụt và chi phí nguyên liệu trước khi duyệt.',
          ],
          [
            'Tỷ lệ lỗi giảm nhưng kỳ sau ít đổi mã hơn.',
            'Chênh lệch có thể do thay đổi cơ cấu sản xuất.',
            'So sánh lại theo từng lần đổi cùng loại mã.',
          ],
          [
            'Kết quả hai kỳ không thể so sánh.',
            'Biện pháp chưa được kiểm chứng.',
            'Bổ sung dữ liệu theo cách đo thống nhất và tiếp tục theo dõi.',
          ],
        ],
        footnote:
          'Bảng 4.3 (tr. 29 PDF): Các trường hợp giả định do nhóm xây dựng, không phải số liệu kết quả thực tế của KIDO.',
      },
      summaryPoints: [
        'PLAN: QC thống nhất điểm lấy mẫu, thời gian sau làm nguội, trừ bì; Kỹ thuật kiểm cân & máy chia; dùng biểu đồ I–MR (1 số đo/lần) hoặc X̄–R (nhóm mẫu) gắn mốc đổi mã/lô.',
        'DO: Thử xác nhận mẻ đầu sau đổi mã (đối chiếu mã & thông số → QC kiểm → người có thẩm quyền cho chạy tiếp); không đổi đồng thời NCC để tránh nhiễu nguyên nhân.',
        'CHECK & ACT: So sánh các lần đổi cùng nhóm mã (không so tổng sản lượng hai tháng); nếu chỉ có ích ở 1 máy thì giới hạn phạm vi ở máy đó trước khi mở rộng.',
      ],
    },
    speakerNotes: [
      'Mục 4.3 (tr. 28–29 PDF) cụ thể hóa chu trình PDCA cho bài toán khối lượng bánh: Plan thiết lập biểu đồ kiểm soát I–MR hoặc X̄–R phù hợp với cách lấy mẫu; Do thử nghiệm chốt xác nhận mẻ đầu sau mỗi lần đổi mã trong khi giữ ổn định các yếu tố khác; Check so sánh đúng các lần đổi cùng nhóm mã thay vì so tổng sản lượng hai tháng vốn dễ bị nhiễu bởi cơ cấu mã.',
      'Bảng 4.3 mô phỏng 4 tình huống đọc kết quả để tránh kết luận vội: đặc biệt cảnh giác trường hợp FPD giảm nhưng thực chất chỉ do tăng lượng bột mỗi bánh, hoặc kỳ sau có ít lần đổi mã hơn.',
    ],
  },

  // SLIDE 34 — 4.4 5S CHUYỂN MÃ & 4.5 BẢNG 4.4 PHẢN HỒI THỊ TRƯỜNG (Tr. 29–30 PDF)
  {
    id: 34,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'ecosystem-matrix',
    theme: 'muted',
    kicker: '4.4. GẮN 5S VỚI CHUYỂN ĐỔI SẢN PHẨM & 4.5. DÙNG PHẢN HỒI THỊ TRƯỜNG NGĂN LỖI (TR. 29–30 PDF)',
    title: 'Tích hợp 5S bàn giao ca & Bảng 4.4 Chuẩn hóa hồ sơ phản ánh đa kênh',
    subtitle:
      'Tách hai trạng thái hoàn tất (Kinh doanh: dịch vụ vs QA: điều tra & khắc phục) và đối chiếu cách ghi nhận trước khi sửa biểu mẫu.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Trường dữ liệu (Bảng 4.4)', 'Ví dụ minh họa (giả định)', 'Ý nghĩa khi xử lý & tổng hợp'],
        rows: [
          [
            'Lần liên hệ và vụ việc',
            'Một cuộc gọi và một email bổ sung ảnh cho cùng vụ.',
            'Gộp đúng vụ, giữ lịch sử trao đổi để thực hiện cam kết với KH.',
          ],
          [
            'Sản phẩm được phản ánh',
            'Bốn gói được khách hàng nêu trong cùng một lô.',
            'Dùng cho công thức theo đơn vị sản phẩm sau khi đối chiếu quy tắc ghi nhận.',
          ],
          [
            'Sản phẩm xác nhận lỗi',
            'Chưa xác định trong lúc chờ điều tra.',
            'Không mặc định cả bốn gói là lỗi sản xuất. Không ghi số chưa biết thành số 0.',
          ],
          [
            'Hỗ trợ và khắc phục',
            'Có thể đã đổi hàng trong khi QA còn theo dõi.',
            'Phân biệt hoàn tất dịch vụ với xác nhận biện pháp phòng ngừa tái diễn.',
          ],
        ],
        footnote:
          'Bảng 4.4 (tr. 30 PDF): Tình huống minh họa cho Hình 2.8, con số chỉ mang ý nghĩa diễn giải. Nếu chưa có mã lô vẫn lưu thời gian, nơi mua và hình ảnh.',
      },
      summaryPoints: [
        '4.4 Gắn 5S vào chuyển mã: người giao ca thu hồi vật tư mã cũ, người nhận ca đối chiếu lệnh SX & dụng cụ; dùng thẻ đỏ ghi rõ nguyên nhân + ảnh trước/sau + kiểm chứng qua nhiều ca đổi người.',
        '4.5 Khoanh vùng thông minh: nhiều điểm bán cùng phản ánh 1 lô → ưu tiên kiểm mẫu lưu, hồ sơ SX & tuyến chung; nhiều lô chỉ lỗi ở 1 điểm bán → ưu tiên kiểm bảo quản/giao nhận điểm đó.',
        'Mọi dấu hiệu an toàn thực phẩm kích hoạt ngay cơ chế thông báo, truy xuất và xử lý theo thẩm quyền.',
      ],
    },
    speakerNotes: [
      'Mục 4.4 (tr. 29–30 PDF) không tách 5S thành phong trào riêng mà lồng trực tiếp kiểm tra khu vực làm việc vào bước xác nhận chuyển mã hiện có, tận dụng thẻ đỏ và quan sát lặp lại qua nhiều ca, kể cả khi đổi người vận hành.',
      'Mục 4.5 và Bảng 4.4 (tr. 30 PDF) giải quyết triệt để độ lệch đơn vị đo ở Hình 2.8 bằng 4 trường chuẩn hóa — lưu ý nguyên tắc cực kỳ quan trọng về chất lượng dữ liệu: tuyệt đối không ghi giá trị "chưa xác định" thành số 0, và luôn tách hoàn tất hỗ trợ dịch vụ khỏi hoàn tất điều tra phòng ngừa của QA.',
    ],
  },

  // SLIDE 35 — 4.6 BẢNG 4.5 SO SÁNH 2 PHƯƠNG ÁN COQ & CÔNG THỨC NGƯỠNG (Tr. 30–31 PDF)
  {
    id: 35,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'ecosystem-matrix',
    theme: 'light',
    kicker: '4.6. CHI PHÍ CHẤT LƯỢNG VÀ QUYẾT ĐỊNH ĐẦU TƯ PHÒNG NGỪA (TR. 30–31 PDF)',
    title: 'Bảng 4.5 — So sánh hai phương án theo 4 nhóm COQ & Ngưỡng tiết kiệm đổi mã',
    subtitle:
      'Ngưỡng tiết kiệm bình quân mỗi lần đổi mã = Chi phí tăng thêm trong kỳ / Số lần đổi mã trong kỳ (chỉ áp dụng giữa các phương án cùng đạt yêu cầu bắt buộc).',
    hideMediaStrip: true,
    matrix: {
      table: {
        highlightCol: 2,
        headers: ['Nhóm chi phí COQ', 'Phương án 1: Tăng kiểm tra cuối dây chuyền', 'Phương án 2: Xác nhận mẻ đầu khi đổi mã'],
        rows: [
          [
            'Phòng ngừa',
            'Rà soát hướng dẫn phân loại và nhận diện sai lệch.',
            'Chuẩn hóa cách thiết lập, đào tạo và kiểm soát phiên bản.',
          ],
          [
            'Đánh giá',
            'Thêm thời gian lấy mẫu, kiểm tra và ghi nhận sau đóng gói.',
            'Phát sinh thời gian xác nhận cho mỗi lần chuyển mã.',
          ],
          [
            'Sai hỏng nội bộ',
            'Lỗi phát hiện muộn có thể đã tiêu hao bao bì và công đoạn hoàn thiện.',
            'Có thể giảm lượng hàng phải xử lý nếu lỗi bắt đầu ngay sau chuyển mã.',
          ],
          [
            'Sai hỏng bên ngoài',
            'Có thể giảm số lỗi lọt đến khách hàng nếu phép kiểm phát hiện đúng lỗi.',
            'Giảm rủi ro do thiết lập đầu mẻ nhưng vẫn cần kiểm soát sai lệch giữa ca.',
          ],
        ],
        footnote:
          'Bảng 4.5 (tr. 31 PDF): Nhóm vận dụng mô hình COQ của KIDO (Hình 3.2) và ASQ.',
      },
      summaryPoints: [
        'Cách dùng ngưỡng tiết kiệm: nếu chi phí sai hỏng trước cải tiến trên mỗi lần đổi mã vốn đã thấp hơn ngưỡng → phương án chưa tự bù chi phí, cần thu hẹp vào các cặp mã rủi ro cao hoặc thiết kế lại bước xác nhận.',
        'Kỷ luật kế toán: số lần đổi mã lấy từ nhật ký thực tế; thời gian dừng máy chỉ quy thành chi phí cơ hội khi có căn cứ mất sản lượng hoặc nguồn lực thực tế.',
      ],
    },
    speakerNotes: [
      'Mục 4.6 (tr. 30–31 PDF) đặt hai lựa chọn quản trị lên bàn cân COQ ở Bảng 4.5: Tăng kiểm tra sau đóng gói giúp chặn lỗi lọt ra thị trường nhưng chịu tổn thất bao bì và công đoạn hoàn thiện; trong khi Xác nhận mẻ đầu khi đổi mã giúp giảm sai hỏng nội bộ sớm nhưng vẫn cần kiểm soát biến động giữa ca.',
      'Để hỗ trợ ban lãnh đạo quyết định đầu tư phòng ngừa, nhóm đề xuất Kế toán phối hợp QA tính Ngưỡng tiết kiệm bình quân mỗi lần đổi mã = Chi phí tăng thêm trong kỳ / Số lần đổi mã trong kỳ.',
      'Nếu mức tổn thất sai hỏng trung bình trước cải tiến đã nhỏ hơn ngưỡng này thì phương án chưa tự hoàn vốn trong phạm vi đang xét và cần thu hẹp vào các cặp mã rủi ro cao hơn.',
    ],
  },

  // SLIDE 36 — 4.6 ĐIỀU KIỆN KINH TẾ & BẢNG 4.6 MỞ RỘNG PHẠM VI (Tr. 31–32 PDF)
  {
    id: 36,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'ecosystem-matrix',
    theme: 'muted',
    kicker: '4.6. ĐIỀU KIỆN KẾT LUẬN KINH TẾ & QUY TẮC MỞ RỘNG (TR. 31–32 PDF)',
    title: 'Bảng 4.6 — Căn cứ đề xuất mở rộng phạm vi sau giai đoạn thí điểm',
    subtitle:
      'So sánh trước–sau phải quy về cùng loại chuyển mã, mặt bằng giá, quy mô hoạt động và đủ thời gian quan sát phản ánh sau giao hàng.',
    hideMediaStrip: true,
    matrix: {
      table: {
        headers: ['Tình huống kết quả sau thí điểm', 'Quyết định nhóm đề xuất (Bảng 4.6)'],
        rows: [
          [
            'Chất lượng cải thiện và lợi ích ròng dương qua các kỳ so sánh phù hợp.',
            'Mở rộng từng bước cho nhóm mã có nguyên nhân và điều kiện tương tự.',
          ],
          [
            'Chất lượng cải thiện nhưng chưa bù chi phí.',
            'Đánh giá tác động tới cam kết khách hàng, thiết kế lại cách kiểm tra hoặc giới hạn phạm vi. Báo cáo riêng phần lợi ích chưa lượng hóa.',
          ],
          [
            'Chi phí giảm nhưng thiếu bằng chứng về chất lượng hoặc an toàn.',
            'Chưa chấp nhận phương án. Bổ sung kiểm chứng và tuân thủ đầy đủ các kiểm soát bắt buộc.',
          ],
          [
            'Kết quả chưa nhất quán giữa ca hoặc thiết bị.',
            'Điều tra điều kiện khác biệt và tiếp tục thí điểm trong phạm vi đã xác định.',
          ],
        ],
        footnote:
          'Bảng 4.6 (tr. 32 PDF): Chỉ là đề xuất của nhóm. Chưa có căn cứ thực tế để nêu mức tiết kiệm bằng tiền của KIDO.',
      },
      summaryPoints: [
        'Cảnh giác sai lệch đo lường (tr. 31–32): giá trị hàng trả về chưa phải toàn bộ thiệt hại (cần tính giá trị thu hồi và chi phí xử lý riêng).',
        'Độ trễ thị trường: lô mới xuất bán có ít khiếu nại hơn có thể chỉ vì thời gian quan sát ngắn hơn — phải tách riêng lợi ích bên ngoài cho đến khi đủ thời gian theo dõi.',
      ],
    },
    speakerNotes: [
      'Để kết luận một biện pháp có lợi về mặt kinh tế, kế toán cần quy chiếu cùng loại chuyển mã, mặt bằng giá và quy mô hoạt động, đồng thời chờ đủ thời gian lưu thông của các lô sau cải tiến trước khi so sánh khiếu nại thị trường.',
      'Bảng 4.6 (tr. 32 PDF) lập ma trận 4 kịch bản quyết định mở rộng rõ ràng: đặc biệt nhấn mạnh rằng dù chi phí giảm nhưng thiếu bằng chứng chất lượng hoặc an toàn thì tuyệt đối chưa được chấp nhận.',
    ],
  },

  // SLIDE 37 — 4.7 BẢNG 4.7 LỘ TRÌNH THÍ ĐIỂM 90 NGÀY (Tr. 32–33 PDF)
  {
    id: 37,
    chapterNumber: 4,
    chapterTitle: 'Giải pháp và tổ chức thực hiện',
    layout: 'process-timeline',
    theme: 'light',
    kicker: '4.7. LỘ TRÌNH THÍ ĐIỂM VÀ TRÁCH NHIỆM RA QUYẾT ĐỊNH (TR. 32–33 PDF)',
    title: 'Bảng 4.7 — Lộ trình thí điểm đề xuất 90 ngày (1 mã bánh · 1 vấn đề xác nhận)',
    subtitle:
      'Không triển khai đồng loạt nhiều thay đổi từ đầu để giữ khả năng xác định chính xác biện pháp nào thực sự tạo ra hiệu quả.',
    hideMediaStrip: true,
    timeline: {
      steps: [
        {
          marker: 'NGÀY 1–15',
          title: 'Hoạch định (Plan)',
          subtitle:
            'QA chủ trì truy xuất lô; QC kiểm tra phép đo; Kế toán xác định chi phí nền; SX chọn đối tượng. Căn cứ: vấn đề rõ, số liệu so sánh được, kế hoạch duyệt.',
          metric: '15 ngày',
          accent: 'blue',
        },
        {
          marker: 'NGÀY 16–45',
          title: 'Thực hiện (Do)',
          subtitle:
            'Sản xuất thử biện pháp đã duyệt; QC ghi kết quả; Kỹ thuật, R&D hoặc OM tham gia theo nguyên nhân. Căn cứ: nhật ký ghi rõ thay đổi, thời điểm & lô ảnh hưởng.',
          metric: '30 ngày',
          accent: 'orange',
        },
        {
          marker: 'NGÀY 46–75',
          title: 'Kiểm tra (Check)',
          subtitle:
            'QA và Kế toán đối chiếu kết quả theo ca, lần đổi mã & chi phí; Kinh doanh bổ sung phản hồi liên quan. Căn cứ: tách tác động biện pháp khỏi sản lượng/nguồn cung.',
          metric: '30 ngày',
          accent: 'blue',
        },
        {
          marker: 'NGÀY 76–90',
          title: 'Hành động (Act)',
          subtitle:
            'Lãnh đạo nhà máy xem xét đề xuất của QA, SX và Kế toán → quyết định chuẩn hóa, thử tiếp, điều chỉnh hay dừng; ghi rõ lý do và trách nhiệm theo dõi.',
          metric: '15 ngày',
          accent: 'green',
        },
      ],
      footerNote:
        'Bảng 4.7 (tr. 32–33 PDF — đề xuất của nhóm, chưa phải kế hoạch KIDO phê duyệt): Mốc 90 ngày là điểm xem xét quyết định; nếu ít đổi mã hoặc thiếu thời gian theo dõi sau giao hàng, cần kéo dài pha Kiểm tra. Báo cáo tổng kết phải nêu rõ: nguyên nhân có bằng chứng, cách biện pháp tác động, chi phí từng bộ phận và điều kiện phải duy trì.',
    },
    speakerNotes: [
      'Bảng 4.7 (tr. 32 PDF) thiết kế lộ trình thí điểm 90 ngày chia đúng 4 pha PDCA: Ngày 1–15 Hoạch định, Ngày 16–45 Thực hiện, Ngày 46–75 Kiểm tra, và Ngày 76–90 Hành động ra quyết định.',
      'Phạm vi cố ý giữ gọn trong 1 mã sản phẩm và 1 vấn đề đã xác minh từ hồ sơ để tránh nhiễu nguyên nhân. Nếu dây chuyền ít đổi mã hoặc chưa đủ thời gian quan sát phản ánh sau xuất bán, tiếp tục thu thập bằng chứng có giá trị hơn việc công bố cải thiện quá sớm.',
      'Báo cáo kết thúc gửi lãnh đạo nhà máy (tr. 33 PDF) phải trả lời 4 câu hỏi: nguyên nhân nào có bằng chứng, biện pháp tác động ra sao, chi phí phát sinh ở bộ phận nào và điều kiện nào phải giữ ổn định.',
    ],
  },

  // SLIDE 38 — PHỤ LỤC A: PHIẾU A1 & PHIẾU A2 (Tr. 35 PDF)
  {
    id: 38,
    chapterNumber: 0,
    chapterTitle: 'Phụ lục A — Công cụ triển khai',
    layout: 'comparison-grid',
    theme: 'muted',
    kicker: 'PHỤ LỤC A · PHIẾU ĐỐI CHIẾU LÔ VÀ CHI PHÍ THÍ ĐIỂM (TR. 35 PDF)',
    title: 'Bộ công cụ ghi nhận thực tế: Phiếu A1 (Truy xuất lô) & Phiếu A2 (So sánh COQ)',
    subtitle:
      'Phiếu đề xuất dùng khi rà soát hồ sơ thí điểm — ghi mã tham chiếu nếu dữ liệu đã có trên hệ thống để tránh sao chép trùng lặp.',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: 'Phiếu A1 — Truy xuất một lô & phạm vi xử lý',
          subheading: '7 nhóm nội dung nối xuyên suốt từ đầu vào đến xác nhận sau xử lý',
          accent: 'blue',
          rows: [
            {
              label: '1. Nhận diện & 2. Đầu vào',
              value: 'Mã lô & NCC',
              note: 'Mã bánh, lô, ca, ngày, dây chuyền · NCC, mã lô NVL, phiên bản tiêu chuẩn, phiếu cấp phát.',
            },
            {
              label: '3. Sản xuất & 4. Lưu thông',
              value: 'Cân & Mẫu lưu',
              note: 'Thời điểm đổi mã, mã cân, KQ đầu/cuối công đoạn, người xác nhận · Nơi nhận, thời điểm giao, mẫu lưu, giao nhận.',
            },
            {
              label: '5. Phản ánh & 6. Điều tra',
              value: 'Mã vụ & Giả thuyết',
              note: 'Mã vụ, số lần liên hệ, số gói phản ánh, số gói KPH · Giả thuyết giữ/loại, bằng chứng, phạm vi lô, biện pháp.',
            },
            {
              label: '7. Xác nhận hiệu quả',
              value: 'Đóng vòng PDCA',
              note: 'Ngày phản hồi khách, người kiểm tra hiệu quả, lô kiểm tra sau và quyết định.',
            },
          ],
        },
        {
          heading: 'Phiếu A2 — So sánh chi phí Trước / Sau xác nhận mẻ đầu',
          subheading: '5 khoản mục quy về cùng phạm vi chuyển mã để đối chiếu kinh tế',
          accent: 'green',
          rows: [
            {
              label: '1. Số lần chuyển cùng nhóm mã',
              value: 'Đơn vị: lần',
              note: 'Lấy từ nhật ký/kế hoạch thực tế của cùng nhóm mã bánh giữa kỳ Trước và Sau.',
            },
            {
              label: '2. Chi phí phòng ngừa & kiểm tra liên quan',
              value: 'Đơn vị: đồng',
              note: 'Chi phí chuẩn hóa, đào tạo phân bổ và thời gian xác nhận mẻ đầu phát sinh.',
            },
            {
              label: '3. Chi phí sai hỏng nội bộ sau thu hồi',
              value: 'Đơn vị: đồng',
              note: 'Vật tư không thu hồi, gia công lại, kiểm tra lại đã trừ phần thu hồi hợp lệ.',
            },
            {
              label: '4. Sai hỏng bên ngoài & 5. Tổng chi phí/lần đổi mã',
              value: 'đồng · đồng/lần',
              note: 'Chỉ tổng hợp sai hỏng bên ngoài khi đủ thời gian quan sát; quy đổi thành Tổng chi phí liên quan trên mỗi lần đổi mã (đồng/lần).',
            },
          ],
        },
      ],
      keyTakeaway:
        'Các ô số liệu trong Phiếu A1 và Phiếu A2 được để trống dành riêng cho dữ liệu vận hành phát sinh tại Nhà máy Tân Thới Hiệp trong đợt thí điểm 90 ngày (tr. 35 PDF).',
    },
    speakerNotes: [
      'Phụ lục A (tr. 35 PDF) cung cấp hai mẫu phiếu sẵn sàng triển khai tại hiện trường cho lộ trình 90 ngày.',
      'Phiếu A1 chuẩn hóa 7 nhóm trường thông tin truy xuất một lô sản phẩm từ nhận diện, đầu vào, sản xuất, lưu thông, phản ánh, điều tra đến xác nhận lô kế tiếp — ưu tiên ghi mã tham chiếu thay vì sao chép lại dữ liệu đã có trên phần mềm.',
      'Phiếu A2 chuẩn hóa 5 dòng so sánh chi phí Trước và Sau khi áp dụng xác nhận mẻ đầu, quy về cùng chỉ số Tổng chi phí liên quan trên mỗi lần đổi mã (đồng/lần).',
    ],
  },

  // SLIDE 39 — PHỤ LỤC B1: HÌNH B.1 & HÌNH B.2 HỒ SƠ QA (Tr. 36 PDF)
  {
    id: 39,
    chapterNumber: 0,
    chapterTitle: 'Phụ lục B — Hồ sơ QA & 5S',
    layout: 'diagram-showcase',
    theme: 'light',
    kicker: 'PHỤ LỤC B1 · CƠ SỞ ĐỐI CHIẾU TIÊU CHUẨN, QUY TRÌNH VÀ HƯỚNG DẪN (TR. 36 PDF)',
    title: 'Hình B.1 (Tháp 5 tầng CL & ATTP) & Hình B.2 (Phân loại tài liệu DMS)',
    subtitle:
      'Hai sơ đồ nền tảng giúp xác định toàn bộ nhóm tài liệu bị ảnh hưởng mỗi khi thay đổi nguyên liệu hoặc tiêu chuẩn kỹ thuật.',
    diagram: {
      layoutMode: 'dual',
      items: [
        {
          id: 'hinh-b1-thap-attp',
          imageUrl: './images/kido_pdf/hinh_b1_thap_attp.png',
          caption: 'Hình B.1. Các tầng quản lý chất lượng và an toàn thực phẩm (GMP → SSOP → Quality Procedure → EMP/Allergen → HACCP)',
          sourcePage: 'Nguồn: KIDO (2023a), trang chiếu 13 · Trang 36 PDF',
          badge: 'Hình B.1',
        },
        {
          id: 'hinh-b2-tai-lieu',
          imageUrl: './images/kido_pdf/hinh_b2_phan_loai_tai_lieu.png',
          caption: 'Hình B.2. Phân loại tài liệu chất lượng & hệ thống quản lý tài liệu (DMS)',
          sourcePage: 'Nguồn: Tài liệu QA/QC KIDO · Trang 36 PDF',
          badge: 'Hình B.2',
        },
      ],
      highlights: [
        {
          label: 'Tháp 5 tầng CL & ATTP (Hình B.1)',
          text: 'Nền móng GMP–Zoning & SSOP–Sanitation → giữa là Quality Procedure & Risk Management (An ninh/Gian lận TP) → đỉnh là EMP/Allergen và HACCP.',
          accent: 'blue',
        },
        {
          label: 'Hệ thống kiểm soát tài liệu DMS (Hình B.2)',
          text: 'Từ Chính sách CL → Sổ tay CL → Quy trình KS tài liệu phân thành 4 nhánh: Quy trình/Quy định, HACCP & FS, GMP/HDCV và Tiêu chuẩn (NVL, TP, SOP).',
          accent: 'green',
        },
      ],
      footerNote:
        'Ứng dụng khi thay đổi nguyên liệu (tr. 36 PDF): dùng Hình B.1 & B.2 rà soát đủ các tầng tài liệu bị tác động, cập nhật đồng bộ cả hướng dẫn hiện trường và căn cứ QC kiểm nhận lô mới.',
    },
    speakerNotes: [
      'Phụ lục B1 (tr. 36 PDF) trình bày hai sơ đồ gốc cực kỳ rõ ràng từ hồ sơ QA của KIDO.',
      'Hình B.1 là Tháp 5 tầng quản lý chất lượng và an toàn thực phẩm, cho thấy KIDO đã đặt các chủ đề EMP, chất gây dị ứng (Allergen), an ninh và gian lận thực phẩm vào kiến trúc hệ thống — là cơ sở cho nhận định đối chiếu ISO/TS 22002-1:2025 ở mục 3.7.',
      'Hình B.2 mô tả hệ thống phân loại tài liệu DMS: mỗi khi R&D thay đổi một nguyên liệu, nhóm phụ trách dựa vào hai sơ đồ này để cập nhật đồng bộ từ hồ sơ HACCP, SOP hiện trường đến tiêu chuẩn kiểm nhận của QC.',
    ],
  },

  // SLIDE 40 — PHỤ LỤC B2: HÌNH B.3, B.4, B.5 THỰC HÀNH 5S S3–S5 (Tr. 37 PDF)
  {
    id: 40,
    chapterNumber: 0,
    chapterTitle: 'Phụ lục B — Hồ sơ QA & 5S',
    layout: 'diagram-showcase',
    theme: 'muted',
    kicker: 'PHỤ LỤC B2 · VỆ SINH VÀ DUY TRÌ THỰC HÀNH 5S HẰNG NGÀY (TR. 37 PDF)',
    title: 'Hình B.3 (S3 Sạch sẽ), Hình B.4 (S4 3S hằng ngày) & Hình B.5 (S5 Đánh giá định kỳ)',
    subtitle:
      'Bằng chứng đào tạo 5S năm 2023 của KIDO đã tích hợp cơ chế phân công hằng ngày, thẻ đỏ và đánh giá khen thưởng hằng tháng.',
    diagram: {
      layoutMode: 'triple',
      items: [
        {
          id: 'hinh-b3-s3',
          imageUrl: './images/kido_pdf/hinh_b3_5s_sach_se.jpg',
          caption: 'Hình B.3. Ví dụ trước và sau vệ sinh khu vực làm việc (S3 – Sạch sẽ)',
          sourcePage: 'KIDO (2023b), slide 41 · Tr. 37 PDF',
          badge: 'S3 · Hình B.3',
        },
        {
          id: 'hinh-b4-s4',
          imageUrl: './images/kido_pdf/hinh_b4_5s_san_soc.jpg',
          caption: 'Hình B.4. Hướng dẫn thực hành 5 phút làm 3S mỗi ngày (S4 – Săn sóc)',
          sourcePage: 'KIDO (2023b), slide 43 · Tr. 37 PDF',
          badge: 'S4 · Hình B.4',
        },
        {
          id: 'hinh-b5-s5',
          imageUrl: './images/kido_pdf/hinh_b5_5s_san_sang.jpg',
          caption: 'Hình B.5. Đánh giá định kỳ hằng tháng, thẻ đỏ và hành động cải tiến (S5 – Sẵn sàng)',
          sourcePage: 'KIDO (2023b), slide 48 · Tr. 37 PDF',
          badge: 'S5 · Hình B.5',
        },
      ],
      highlights: [
        {
          label: 'S3 – Sạch sẽ (Hình B.3)',
          text: 'Ảnh trước/sau thể hiện rõ tiêu chuẩn mặt bằng sạch, không tích tụ vật dụng thừa xung quanh thiết bị.',
          accent: 'blue',
        },
        {
          label: 'S4 – 5 phút 3S mỗi ngày (Hình B.4)',
          text: 'Xác định rõ "cái gì cần làm" và "ai làm", niêm yết trực quan trên bảng theo dõi trong ngày hoặc cuối ca.',
          accent: 'orange',
        },
        {
          label: 'S5 – Đánh giá & Thẻ đỏ (Hình B.5)',
          text: 'Chấm điểm hằng tháng gắn dán thẻ đỏ, họp lập kế hoạch hành động khắc phục và khen thưởng khu vực duy trì tốt nhất.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Phụ lục B2 (tr. 37 PDF) bổ sung hoàn chỉnh bức tranh chương trình đào tạo 5S năm 2023 của KIDO tiếp nối Hình 2.6 (S2 – Sắp xếp).',
      'Ba hình gốc B.3, B.4 và B.5 lần lượt cho thấy tiêu chuẩn S3 – Sạch sẽ trước/sau, cơ chế S4 dành 5 phút làm 3S mỗi ngày với bảng phân công rõ người/rõ việc, và cơ chế S5 đánh giá định kỳ hằng tháng gắn với thẻ đỏ và kế hoạch hành động.',
      'Giải pháp ở mục 4.4 tận dụng chính công cụ thẻ đỏ và lịch đánh giá sẵn có này để lồng ghép trực tiếp vào khâu chuyển đổi mã bánh.',
    ],
  },

  // SLIDE 41 — KẾT LUẬN VÀ BÀI HỌC QUẢN TRỊ (Tr. 33 PDF)
  {
    id: 41,
    chapterNumber: 0,
    chapterTitle: 'Kết luận',
    layout: 'quote',
    theme: 'light',
    kicker: 'KẾT LUẬN VÀ BÀI HỌC QUẢN TRỊ (TR. 33 PDF)',
    title: 'Hiệu lực của hệ thống đa điểm phụ thuộc vào khả năng đối chiếu đúng lô, đúng thời điểm và đúng chuẩn',
    subtitle:
      'Kết quả có ý nghĩa nhất sau đợt thí điểm 90 ngày là một quyết định có căn cứ thực nghiệm về biện pháp nào nên duy trì, ở dòng bánh nào và trong điều kiện nào.',
    hideMediaStrip: true,
    quote: {
      statement:
        '“Ưu điểm của mô hình KIDO là có nhiều cơ hội phát hiện sai lệch sớm và nhiều nguồn thông tin điều tra — nhưng kết luận về nguyên nhân thực tế, mức giảm sai lỗi và lợi ích bằng tiền chỉ được xác lập khi đối chiếu đúng lô qua dữ liệu vận hành thí điểm.”',
      attribution:
        'Tổng kết nghiên cứu tại Nhà máy Tân Thới Hiệp · Tiểu luận Nhóm 6, trang 33 PDF',
      pillars: [
        {
          title: '1. Chuẩn hóa truy xuất & số liệu trước cải tiến',
          detail:
            'Làm rõ độ lệch giữa "số sản phẩm" (công thức) và "số vụ" (nguồn Kinh doanh), tách phản ánh dịch vụ/phân phối khỏi lỗi SX và kiểm tra truy xuất ngay trên hồ sơ sẵn có.',
          accent: 'blue',
        },
        {
          title: '2. Quyết định theo chi phí trên đơn vị đạt & gốc sai lệch',
          detail:
            'Chọn NCC theo chi phí trên một bánh đạt; với sai lệch khối lượng, luôn xác minh cân đo trước rồi đối chiếu đầu–cuối công đoạn để phân biệt lỗi NVL, thiết bị hay chuyển mã.',
          accent: 'orange',
        },
        {
          title: '3. Can thiệp đúng thời điểm & đo bằng COQ',
          detail:
            'Xác nhận mẻ đầu chỉ phát huy hiệu quả tối ưu nếu lỗi phát sinh lúc đổi mã; dùng ngưỡng tiết kiệm COQ và đủ thời gian theo dõi thị trường trước khi mở rộng.',
          accent: 'green',
        },
      ],
    },
    speakerNotes: [
      'Phần Kết luận (tr. 33 PDF) tổng hợp ba bài học quản trị cốt lõi rút ra từ nghiên cứu tại Nhà máy Tân Thới Hiệp.',
      'Thứ nhất, trước khi đầu tư công cụ mới, cần kiểm tra khả năng truy xuất trên hồ sơ sẵn có và chuẩn hóa sự khác biệt giữa số sản phẩm với số vụ trong chỉ tiêu khiếu nại.',
      'Thứ hai, cả quyết định mua nguyên liệu lẫn xử lý biến động sản xuất đều phải bám vào chi phí trên mỗi bánh đạt và trình tự kiểm chứng khoa học (kiểm cân trước, so đầu–cuối công đoạn sau).',
      'Thứ ba, chọn đúng thời điểm can thiệp và chỉ công bố mức giảm sai lỗi hay lợi ích bằng tiền sau khi có dữ liệu vận hành từ lộ trình thí điểm 90 ngày.',
    ],
  },

  // SLIDE 42 — TÀI LIỆU THAM KHẢO (ĐẦY ĐỦ 15 NGUỒN, TR. 34 PDF) & CẢM ƠN
  {
    id: 42,
    chapterNumber: 0,
    chapterTitle: 'Tài liệu tham khảo & Q&A',
    layout: 'closing-qa',
    theme: 'dark',
    kicker: 'TÀI LIỆU THAM KHẢO (15 NGUỒN · TR. 34 PDF) & THẢO LUẬN Q&A',
    title: 'Trân trọng cảm ơn Giảng viên & Các bạn đã lắng nghe!',
    subtitle:
      "Nhóm 6 — Tiểu luận Quản trị Chất lượng trong Chuỗi Cung ứng Ngành hàng Bánh tại Tập đoàn KIDO (Nhà máy Tân Thới Hiệp).",
    closing: {
      actionPillars: [
        {
          title: 'Trung thực tuyệt đối với hồ sơ gốc',
          detail:
            'Đầy đủ 16 hình/sơ đồ gốc (gồm Xương cá Ishikawa, QCMS, Sơ đồ vận hành 7 làn, COQ, 5S, Tháp ATTP) và 13 bảng tổng hợp.',
          accent: 'blue',
        },
        {
          title: 'Phân tách rõ 3 lớp căn cứ',
          detail:
            'Rành mạch giữa bằng chứng thiết kế quy trình KIDO, tình huống giả định phân tích rủi ro và giải pháp thí điểm đề xuất.',
          accent: 'orange',
        },
        {
          title: 'Sẵn sàng kiểm chứng trong 90 ngày',
          detail:
            'Trang bị sẵn Phiếu A1 (truy xuất lô), Phiếu A2 (so sánh COQ) và ngưỡng quyết định mở rộng có kiểm soát.',
          accent: 'green',
        },
      ],
      references: [
        'KIDO (2021, 19/10). KIDO bán bánh kẹo trở lại sau 6 năm ngưng kinh doanh (Thi Hà, VnExpress / kdc.vn).',
        'KIDO (2023b). Chương trình đào tạo 5S. Tệp 5S_2023.pptx (các trang chiếu 32, 41, 43 và 48).',
        'KIDO (2026). Báo cáo thường niên KIDO Group 2025 (20260420_KDC_AR2025_VN.pdf).',
        'KIDO. Câu chuyện KIDO (https://www.kdc.vn/gioi-thieu/cau-chuyen-kido).',
        'ASQ. Control chart (https://asq.org/quality-resources/control-chart).',
        'ASQ. Cost of quality (https://asq.org/quality-resources/cost-of-quality).',
        'ASQ. PDCA cycle (https://asq.org/quality-resources/pdca-cycle).',
        'ISO (2018). ISO 22000:2018 — Food safety management systems (Requirements for any organization in the food chain).',
        'Akyurt, İ. Z. (2020). Statistical process control in food sector: Industrial bread production plant application. Erzincan Univ. J. Sci. Tech., 13(1).',
        'Duong, L., Kumar, V., & Binh, T. V. (2024). Supply chain collaboration in the food industry: A literature review. Future Food Systems, pp. 203–218, Academic Press.',
        'Foster, S. T., Jr. (2008). Towards an understanding of supply chain quality management. Journal of Operations Management, 26(4), 461–467.',
        'Garvin, D. A. (1987). Competing on the eight dimensions of quality. Harvard Business Review, Nov–Dec.',
        'Jacobs, F. R., & Chase, R. B. (2015). Quản trị vận hành và chuỗi cung ứng (Ấn bản 14, dịch & hiệu đính UEH). NXB Kinh tế TP. Hồ Chí Minh.',
        'Luning, P. A., Bango, L., Kussaga, J., Rovira, J., & Marcelis, W. J. (2008). Comprehensive analysis and differentiated assessment of food safety control systems. Trends in Food Sci. & Tech., 19(10), 522–534.',
        'Parasuraman, A., Zeithaml, V. A., & Berry, L. L. (1988). SERVQUAL: A multiple-item scale for measuring consumer perceptions of service quality. Journal of Retailing, 64(1), 12–40.',
      ],
      teamMembers: [
        'Mai Thanh Hoàng',
        'Phạm Thị Thắm',
        'Đặng Anh Thư',
        'Nguyễn Hồ Gia Bảo',
        'Huỳnh Công Thành',
        'Huỳnh Quang Thành',
      ],
      contactNote: 'GVHD: TS Nguyễn Lan Hương · ĐH Văn Lang · 12/2026',
    },
    speakerNotes: [
      'Trên màn hình là danh mục đầy đủ 15 tài liệu tham khảo chính thức trích từ trang 34 của tiểu luận, gồm 4 nhóm hồ sơ/công bố KIDO, 4 tiêu chuẩn/phương pháp ASQ và ISO, cùng 7 công trình nghiên cứu và giáo trình (bên cạnh các trích dẫn bổ trợ ISO/TS 22002-1 & 100:2025, Robinson & Malhotra 2005 và nguồn báo chí dẫn trực tiếp trong bài).',
      'Nhóm 6 xin chân thành cảm ơn TS Nguyễn Lan Hương và các bạn đã lắng nghe. Nhóm rất mong nhận được câu hỏi và góp ý để hoàn thiện nghiên cứu!',
    ],
  },
];
