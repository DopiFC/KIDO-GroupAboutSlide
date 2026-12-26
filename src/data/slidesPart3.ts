import type { SlideData } from '../types/presentation';

export const slidesPart3: SlideData[] = [
  /* ============================================================
   * SLIDE 16 — CHƯƠNG 3: YẾU TỐ THÀNH CÔNG & 4 NGUY CƠ CỐT LÕI (~1 phút)
   * ============================================================ */
  {
    id: 16,
    chapterNumber: 3,
    chapterTitle: 'Chương 3. Đánh giá rủi ro và lựa chọn ưu tiên',
    layout: 'comparison-grid',
    theme: 'light',
    layoutDensity: 'compact',
    kicker: 'CHƯƠNG 3 · TỔNG HỢP ĐÁNH GIÁ & LỰA CHỌN ƯU TIÊN',
    title: '3 Yếu tố thành công nền tảng & 4 Nguy cơ ưu tiên xử lý',
    subtitle:
      'Khai thác nền tảng QCMS và chuỗi lạnh sẵn có để khắc phục dứt điểm 4 khoảng trống trọng yếu trong vận hành và hậu M&A',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: '3 Yếu tố thành công nền tảng',
          subheading: 'Điểm tựa cần giữ vững và phát huy',
          accent: 'green',
          rows: [
            {
              label: '1. Hệ thống QCMS thiết kế theo chuỗi',
              value: 'Rõ vai trò',
              note: 'Phân định minh bạch trách nhiệm QA bao phủ toàn chuỗi và QC kiểm soát sâu trong nhà máy.',
            },
            {
              label: '2. Nhiều điểm kiểm tra bổ trợ lẫn nhau',
              value: 'Đa tầng',
              note: 'Kiểm soát từ NVL nhập kho, lưu kho, công đoạn sản xuất, thành phẩm, mẫu lưu đến hàng trả về.',
            },
            {
              label: '3. Năng lực chuỗi lạnh sẵn có trong Tập đoàn',
              value: '0–5°C',
              note: 'Hạ tầng lạnh Thọ Phát hỗ trợ phân phối bánh tươi, kéo dài hạn sử dụng và ổn định chất lượng cảm quan.',
            },
          ],
        },
        {
          heading: '4 Nguy cơ cần ưu tiên xử lý',
          subheading: 'Rủi ro cốt lõi cần giải quyết ở Chương 4',
          accent: 'blue',
          rows: [
            {
              label: '1. Khoảng trống QA thị trường',
              value: '0 / 2',
              note: 'Khuyết cả chuyên viên QA miền Nam và miền Bắc, thiếu đầu mối xác minh lỗi tại NPP và điểm bán.',
            },
            {
              label: '2. Quá tải nguồn lực QA mùa Trung thu',
              value: 'Mùa vụ',
              note: '1 chuyên viên QA NVL–NCC gánh áp lực tăng sản lượng ngắn hạn (~300 tấn), dễ sót kiểm nhận.',
            },
            {
              label: '3. Chỉ tiêu chưa liên kết theo mã lô',
              value: 'Đứt mạch',
              note: 'FPD, KPH, khiếu nại và hàng trả về đo rời rạc, lệch đơn vị, chưa nối thẳng về từng mẻ/ca.',
            },
            {
              label: '4. Phân mảnh sau M&A & yêu cầu PRP 2025',
              value: 'miniBAO',
              note: "Bán chung KIDO's Bakery & Thọ Phát tại miniBAO dễ lệch chuẩn; cần rà soát quy trình riêng cho dị ứng nguyên khi chuyển mã & rework theo PRP 2025.",
            },
          ],
        },
      ],
      keyTakeaway:
        'Ưu tiên số một không phải đầu tư dàn trải thiết bị mới, mà là nối lại mạch truy xuất theo mã lô, lấp khoảng trống thị trường – mùa vụ và chuẩn hóa dị ứng nguyên, rework theo PRP 2025.',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Tổng kết Chương 3, KIDO có ba điểm tựa vững chắc cần phát huy: hệ thống QCMS thiết kế theo chuỗi phân định rõ vai trò QA/QC; nhiều điểm kiểm tra bổ trợ lẫn nhau từ nhập kho đến mẫu lưu và hàng trả về; cùng hạ tầng chuỗi lạnh sẵn có của Thọ Phát.',
      'Ngược lại, bốn nguy cơ ưu tiên xử lý gồm: khuyết hoàn toàn 0/2 QA thị trường; quá tải QA đầu vào mùa Trung thu; chỉ tiêu chưa liên kết xuyên suốt theo mã lô; và rủi ro phân mảnh quy trình sau M&A khi bán chung qua miniBAO, kèm yêu cầu cấp thiết rà soát quy trình riêng cho dị ứng nguyên khi chuyển mã và rework theo PRP 2025.',
    ],
  },

  /* ============================================================
   * SLIDE 17 — MỞ CHƯƠNG 4: GIẢI PHÁP & TỔ CHỨC THỰC HIỆN (~10–15 giây)
   * ============================================================ */
  {
    id: 17,
    chapterNumber: 4,
    chapterTitle: 'Chương 4. Giải pháp và tổ chức thực hiện',
    layout: 'section-divider',
    theme: 'light',
    kicker: 'CHƯƠNG 4 · ĐỀ XUẤT CẢI TIẾN CÓ KIỂM CHỨNG & LỘ TRÌNH 90 NGÀY',
    title: 'Giải pháp Quản trị Chất lượng và Tổ chức Thực hiện Thí điểm',
    subtitle:
      'Chuyển hóa 4 nguy cơ ưu tiên thành 6 giải pháp liên hoàn gắn sát hồ sơ hiện hữu tại Nhà máy Tân Thới Hiệp — thí điểm gọn trên 1 mã bánh theo PDCA, COQ và lộ trình 90 ngày.',
    sectionMeta: {
      chapterIndex: '04',
      sectionBadge: '6 Giải pháp & Lộ trình 90 ngày',
      topics: [
        'Khởi đầu bằng truy xuất lô & Chọn NCC theo chi phí trên 1 bánh đạt',
        'Thí điểm PDCA giảm biến động khối lượng & Gắn 5S vào chuyển mã',
        'Chuẩn hóa khiếu nại 2 trạng thái & Đầu tư phòng ngừa theo COQ',
        'Lộ trình thí điểm 4 giai đoạn (90 ngày) & 2 biểu mẫu kiểm chứng',
      ],
    },
    speakerNotes: [
      'Chuyển chương (~10–15 giây).',
      'Bước vào Chương 4, nhóm chuyển toàn bộ phát hiện rủi ro thành 6 giải pháp thực thi đồng bộ kèm lộ trình thí điểm 90 ngày và 2 biểu mẫu đo kiểm trước – sau.',
    ],
  },

  /* ============================================================
   * SLIDE 18 — CHƯƠNG 4: GIẢI PHÁP 1 & 2 — TRUY XUẤT & CHỌN NCC (~1 phút)
   * ============================================================ */
  {
    id: 18,
    chapterNumber: 4,
    chapterTitle: 'Chương 4. Giải pháp và tổ chức thực hiện',
    layout: 'comparison-grid',
    theme: 'muted',
    layoutDensity: 'compact',
    kicker: 'CHƯƠNG 4 · GIẢI PHÁP 1 & 2 — NỀN TẢNG DỮ LIỆU & ĐẦU VÀO',
    title: 'Khởi đầu bằng truy xuất lô & Chọn NCC theo chi phí trên 1 bánh đạt',
    subtitle:
      'Khóa chặt mạch dữ liệu từ nguồn cung đến dây chuyền sản xuất trước khi ra quyết định mua hàng hoặc điều chỉnh kỹ thuật',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: 'Giải pháp 1: Khởi đầu bằng Truy xuất lô',
          subheading: 'Đối chiếu song song lô lỗi vs. lô đạt tương đương',
          accent: 'blue',
          rows: [
            {
              label: 'Hướng 1: Bổ sung liên kết chứng từ',
              value: 'Hồ sơ',
              note: 'Nếu mất dấu mã lô NVL, ca sản xuất hoặc phiếu xuất kho — vá ngay lỗ hổng ghi nhận.',
            },
            {
              label: 'Hướng 2: Hiệu chuẩn phép đo',
              value: 'Đo lường',
              note: 'Nếu sai lệch phát sinh từ cân hoặc cách lấy mẫu không đồng nhất giữa các ca.',
            },
            {
              label: 'Hướng 3: Đánh giá lại nguồn cung',
              value: 'Đầu vào',
              note: 'Nếu lô lỗi trùng khớp thời điểm thay đổi NCC, lô nguyên liệu hoặc quy cách bao bì.',
            },
            {
              label: 'Hướng 4: Thí điểm cải tiến đổi mã / thiết bị',
              value: 'Quá trình',
              note: 'Nếu lỗi lặp lại ngay sau chuyển mã hoặc tập trung tại một dây chuyền/máy cụ thể.',
            },
          ],
        },
        {
          heading: 'Giải pháp 2: Lựa chọn NCC 2 bước & 3 chế độ',
          subheading: 'Chi phí so sánh / 1 bánh đạt = Tổng CP liên quan của mẻ / Số bánh đạt',
          accent: 'orange',
          rows: [
            {
              label: 'Bước 1 — Lọc ngưỡng bắt buộc',
              value: 'Đạt / Loại',
              note: 'An toàn thực phẩm, khả năng truy xuất nguồn gốc và thông số kỹ thuật đạt chuẩn trước khi xét giá.',
            },
            {
              label: 'Bước 2 — So sánh kinh tế theo mẻ',
              value: 'CP / bánh đạt',
              note: 'Áp dụng công thức: Tổng chi phí liên quan của mẻ (NVL + hao hụt + kiểm tra + xử lý lỗi) / Số bánh đạt.',
            },
            {
              label: '3 chế độ kiểm soát nguồn cung',
              value: 'Linh hoạt',
              note: 'Nguồn mới hoặc thay đổi (siết chặt) · Nguồn ổn định (định kỳ) · Sai lệch tái diễn (tăng tần suất/cảnh báo).',
            },
            {
              label: 'Chốt chặn cấp phát kho — sản xuất',
              value: 'Tạm dừng',
              note: 'Tạm dừng cấp phát ngay lập tức nếu phiếu xuất kho lệch mã vật tư hoặc lô trên lệnh sản xuất.',
            },
          ],
        },
      ],
      keyTakeaway:
        'Truy xuất lô loại bỏ phỏng đoán khi xử lý lỗi; chọn NCC theo chi phí trên 1 bánh đạt tránh bẫy "nguyên liệu giá rẻ nhưng đẩy cao hao hụt và FPD".',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Bước sang Chương 4 với 6 giải pháp đồng bộ theo chuỗi. Giải pháp 1 khởi đầu mọi điều tra bằng truy xuất lô: đối chiếu song song lô lỗi và lô đạt tương đương để quyết định đúng 1 trong 4 hướng — vá chứng từ, hiệu chuẩn đo lường, đánh giá lại nguồn cung hay thí điểm cải tiến đổi mã và thiết bị.',
      'Giải pháp 2 nâng chuẩn chọn NCC theo 2 bước: lọc cứng ATTP, truy xuất và kỹ thuật trước khi xét giá; sau đó so sánh bằng công thức Chi phí so sánh trên 1 bánh đạt bằng Tổng chi phí liên quan của mẻ chia Số bánh đạt. Kèm theo là 3 chế độ kiểm soát nguồn cung linh hoạt và chốt chặn tạm dừng cấp phát ngay nếu phiếu kho lệch lệnh sản xuất.',
    ],
  },

  /* ============================================================
   * SLIDE 19 — CHƯƠNG 4: GIẢI PHÁP 3 & 4 — PDCA & 5S CHUYỂN MÃ (~1 phút)
   * ============================================================ */
  {
    id: 19,
    chapterNumber: 4,
    chapterTitle: 'Chương 4. Giải pháp và tổ chức thực hiện',
    layout: 'comparison-grid',
    theme: 'light',
    layoutDensity: 'compact',
    kicker: 'CHƯƠNG 4 · GIẢI PHÁP 3 & 4 — KIỂM SOÁT QUÁ TRÌNH & HIỆN TRƯỜNG',
    title: 'Thí điểm PDCA giảm biến động khối lượng & Gắn 5S vào chuyển mã',
    subtitle:
      'Can thiệp trúng điểm phát sinh biến động đầu mẻ trên 1 mã bánh – 1 dây chuyền và khóa chặt vật tư cũ khi đổi mã',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: 'Giải pháp 3: Thí điểm PDCA khối lượng',
          subheading: 'Phạm vi kiểm soát: 1 mã bánh trên 1 dây chuyền',
          accent: 'blue',
          rows: [
            {
              label: 'Plan — Chuẩn hóa đo lường & SPC',
              value: 'I-MR / X̄-R',
              note: 'Cố định cách lấy mẫu, kiểm tra độ tin cậy cân và thiết lập biểu đồ kiểm soát SPC (I-MR hoặc X̄-R).',
            },
            {
              label: 'Do — Xác nhận mẻ đầu khi đổi mã',
              value: 'Mẻ đầu',
              note: 'Bổ sung bước xác nhận thông số mẻ đầu ngay sau mỗi lần đổi mã; giữ ổn định các yếu tố còn lại.',
            },
            {
              label: 'Check — Đối chiếu đúng nhóm mã',
              value: 'Cảnh giác bột',
              note: 'So sánh đúng các lần đổi cùng nhóm mã; kiểm tra tiêu hao bột để tránh FPD giảm nhờ tăng định lượng ngầm.',
            },
            {
              label: 'Act — Quyết định theo dữ liệu đa ca',
              value: 'Chuẩn hóa',
              note: 'Chuẩn hóa nếu hiệu quả nhất quán qua nhiều ca; giới hạn hoặc điều chỉnh nếu lợi ích chưa bù chi phí.',
            },
          ],
        },
        {
          heading: 'Giải pháp 4: Gắn 5S vào bước chuyển mã',
          subheading: 'Chuyển 5S từ phong trào hình thức sang chốt chặn rủi ro',
          accent: 'green',
          rows: [
            {
              label: '1. Thu hồi dứt điểm vật tư mã cũ',
              value: 'Trước chạy mới',
              note: 'Dọn sạch bao bì, nhãn, bán thành phẩm mã cũ khỏi dây chuyền trước khi cấp vật tư mã mới.',
            },
            {
              label: '2. Kiểm soát khắc phục bằng thẻ đỏ',
              value: '3 trường chuẩn',
              note: 'Mỗi thẻ đỏ bắt buộc ghi đủ: nguyên nhân bất thường — người chịu trách nhiệm sửa — kết quả kiểm tra lại.',
            },
            {
              label: '3. Khóa rủi ro dị ứng nguyên khi đổi mã',
              value: 'PRP 2025',
              note: 'Kiểm chứng trạng thái vệ sinh đạt chuẩn trước khi chuyển từ mã chứa dị ứng nguyên sang mã khác.',
            },
            {
              label: '4. Chứng minh duy trì qua nhiều ca',
              value: 'Đổi nhân sự',
              note: 'Đánh giá hiệu quả qua nhiều ca có thay đổi kíp vận hành, không đánh giá dựa trên 1 lần kiểm tra đơn lẻ.',
            },
          ],
        },
      ],
      keyTakeaway:
        'Kết hợp "Xác nhận mẻ đầu" theo PDCA với "Thu hồi vật tư mã cũ" theo 5S giúp chặn đồng thời lỗi khối lượng, lỗi nhầm bao bì và rủi ro dị ứng nguyên ngay tại điểm đổi mã.',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Trong xưởng sản xuất, Giải pháp 3 thí điểm PDCA giảm biến động khối lượng trên đúng 1 mã bánh và 1 dây chuyền: Plan cố định cách lấy mẫu, kiểm tra cân và lập biểu đồ SPC I-MR hoặc X̄-R; Do bổ sung bước Xác nhận mẻ đầu sau mỗi lần đổi mã; Check so đúng các lần đổi cùng nhóm mã và cảnh giác trường hợp FPD giảm nhưng tiêu hao bột tăng; Act chỉ chuẩn hóa khi hiệu quả nhất quán qua nhiều ca.',
      'Song hành là Giải pháp 4 gắn 5S trực tiếp vào chuyển mã: thu hồi sạch vật tư mã cũ trước khi chạy mã mới, dùng thẻ đỏ ghi rõ nguyên nhân, người sửa, kết quả kiểm tra lại, và chứng minh khả năng duy trì xuyên suốt nhiều ca thay đổi nhân sự.',
    ],
  },

  /* ============================================================
   * SLIDE 20 — CHƯƠNG 4: GIẢI PHÁP 5 & 6 — KHIẾU NẠI & ĐẦU TƯ COQ (~1 phút)
   * ============================================================ */
  {
    id: 20,
    chapterNumber: 4,
    chapterTitle: 'Chương 4. Giải pháp và tổ chức thực hiện',
    layout: 'comparison-grid',
    theme: 'muted',
    layoutDensity: 'compact',
    kicker: 'CHƯƠNG 4 · GIẢI PHÁP 5 & 6 — PHẢN HỒI THỊ TRƯỜNG & QUYẾT ĐỊNH COQ',
    title: 'Chuẩn hóa khiếu nại 2 trạng thái & Đầu tư phòng ngừa theo COQ',
    subtitle:
      'Khép vòng phản hồi từ thị trường về mẫu lưu và chỉ phê duyệt mở rộng khi lợi ích ròng dương qua đủ thời gian quan sát',
    hideMediaStrip: true,
    comparison: {
      columns: [
        {
          heading: 'Giải pháp 5: Chuẩn hóa phản hồi thị trường',
          subheading: 'Tách bạch chăm sóc khách hàng với điều tra kỹ thuật',
          accent: 'blue',
          rows: [
            {
              label: 'Trạng thái 1 — Kinh doanh (Hỗ trợ khách)',
              value: 'Đổi / Bồi hoàn',
              note: 'Đóng trạng thái hỗ trợ nhanh theo SERVQUAL ngay khi đã tiếp nhận và xử lý quyền lợi NPP/khách.',
            },
            {
              label: 'Trạng thái 2 — QA (Điều tra & Khắc phục)',
              value: 'Độc lập',
              note: 'Giữ mở hồ sơ kỹ thuật đến khi xác minh nguyên nhân gốc và hoàn tất hành động phòng ngừa tái diễn.',
            },
            {
              label: 'Đối chiếu mẫu lưu theo quy luật lỗi',
              value: 'Lô vs. Điểm bán',
              note: 'Phân loại lỗi tập trung theo mã lô (nguyên nhân nhà máy) hay tập trung theo điểm bán (bảo quản/vận chuyển).',
            },
            {
              label: 'Thống nhất 4 lớp đơn vị đo khiếu nại',
              value: 'Chuẩn hóa',
              note: 'Tách rõ số lần liên hệ, số vụ việc, số sản phẩm phản ánh và số sản phẩm xác nhận lỗi để tính KPI chính xác.',
            },
          ],
        },
        {
          heading: 'Giải pháp 6: So sánh kinh tế & Đầu tư COQ',
          subheading: 'Ngưỡng tiết kiệm / lần đổi mã = CP tăng thêm trong kỳ / Số lần đổi mã',
          accent: 'orange',
          rows: [
            {
              label: 'Phương án A: Tăng kiểm tra cuối dây chuyền',
              value: 'Phát hiện muộn',
              note: 'Tốn thêm nhân công kiểm tra, bánh đã đóng gói vẫn hỏng màng bao và tốn chi phí xử lý lại.',
            },
            {
              label: 'Phương án B: Xác nhận mẻ đầu khi đổi mã',
              value: 'Phòng ngừa sớm',
              note: 'Tăng nhẹ chi phí phòng ngừa/đánh giá đầu mẻ nhưng chặn lỗi trước khi chạy hàng loạt và đóng gói.',
            },
            {
              label: 'Công thức ngưỡng hoàn vốn đổi mã',
              value: 'Ngưỡng COQ',
              note: 'Ngưỡng tiết kiệm bình quân mỗi lần đổi mã = Chi phí tăng thêm trong kỳ / Số lần đổi mã trong kỳ.',
            },
            {
              label: '4 nguyên tắc phê duyệt mở rộng',
              value: 'Kỷ luật vốn',
              note: '(1) Cải thiện chất lượng thật; (2) Lợi ích ròng dương; (3) Duy trì ổn định đủ thời gian quan sát; (4) Không phát sinh lãng phí ngầm.',
            },
          ],
        },
      ],
      keyTakeaway:
        'Đặt ngưỡng tiết kiệm trên mỗi lần đổi mã giúp Ban lãnh đạo KIDO quyết định mở rộng đầu tư phòng ngừa dựa trên bằng chứng kinh tế thay vì cảm tính.',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Giải pháp 5 chuẩn hóa khiếu nại bằng cách tách độc lập 2 trạng thái trên cùng hồ sơ: Hoàn tất hỗ trợ khách của Kinh doanh và Hoàn tất điều tra khắc phục của QA; đồng thời đối chiếu mẫu lưu xem lỗi tập trung theo mã lô hay theo điểm bán.',
      'Giải pháp 6 so sánh kinh tế COQ giữa tăng kiểm tra cuối dây chuyền (phát hiện muộn, hỏng bao bì) với xác nhận mẻ đầu khi đổi mã (tăng nhẹ phòng ngừa nhưng chặn lỗi sớm). Công thức quyết định là Ngưỡng tiết kiệm bình quân mỗi lần đổi mã bằng Chi phí tăng thêm chia Số lần đổi mã, kèm 4 nguyên tắc chỉ mở rộng khi chất lượng cải thiện thật và lợi ích ròng dương.',
    ],
  },

  /* ============================================================
   * SLIDE 21 — CHƯƠNG 4: LỘ TRÌNH THÍ ĐIỂM 90 NGÀY & BIỂU MẪU (~1 phút)
   * ============================================================ */
  {
    id: 21,
    chapterNumber: 4,
    chapterTitle: 'Chương 4. Giải pháp và tổ chức thực hiện',
    layout: 'process-timeline',
    theme: 'light',
    kicker: 'CHƯƠNG 4 · TỔ CHỨC THỰC HIỆN & KIỂM CHỨNG THỰC TẾ',
    title: 'Lộ trình thí điểm 90 ngày & 2 Biểu mẫu vận hành kiểm chứng',
    subtitle:
      'Thí điểm có kiểm soát trên 1 mã bánh — 1 vấn đề xác nhận qua hồ sơ trước khi quyết định chuẩn hóa hay nhân rộng toàn nhà máy',
    hideMediaStrip: true,
    timeline: {
      steps: [
        {
          marker: 'Ngày 1–15',
          title: 'Hoạch định (Plan)',
          metric: 'Chốt dữ liệu nền',
          subtitle:
            'QA truy xuất lô, QC xác minh độ tin cậy phép đo cân, Kế toán chốt chi phí nền, Sản xuất chọn đúng 1 mã bánh & dây chuyền thí điểm.',
          accent: 'blue',
        },
        {
          marker: 'Ngày 16–45',
          title: 'Thực hiện (Do)',
          metric: 'Chạy thử có kiểm soát',
          subtitle:
            'Áp dụng biện pháp xác nhận mẻ đầu & 5S chuyển mã đã phê duyệt; ghi nhật ký thay đổi chi tiết theo từng mã lô và từng ca sản xuất.',
          accent: 'orange',
        },
        {
          marker: 'Ngày 46–75',
          title: 'Kiểm tra (Check)',
          metric: 'Đối chiếu đa chiều',
          subtitle:
            'QA & Kế toán đối chiếu kết quả theo ca, theo số lần đổi mã và chi phí thực phát sinh; Kinh doanh bổ sung dữ liệu phản hồi thị trường.',
          accent: 'green',
        },
        {
          marker: 'Ngày 76–90',
          title: 'Hành động (Act)',
          metric: 'Quyết định mở rộng',
          subtitle:
            'Ban lãnh đạo ra quyết định: chuẩn hóa nhân rộng, tiếp tục thử nghiệm, điều chỉnh biện pháp hoặc dừng — kéo dài quan sát nếu chưa đủ mẫu.',
          accent: 'blue',
        },
      ],
      formsSummary: [
        {
          title: 'Phiếu truy xuất lô (7 trường chuẩn)',
          badge: 'Truy xuất 2 chiều',
          text: 'Liên thông 7 trường: (1) Nhận diện mã bánh/lô; (2) NVL & chứng từ nhập; (3) Cấp phát kho; (4) Thông số ca/máy SX; (5) Kết quả QC/phép cân; (6) Mẫu lưu & phản hồi thị trường; (7) Xác nhận nguyên nhân & hướng xử lý.',
          accent: 'blue',
        },
        {
          title: 'Phiếu so sánh chi phí trước – sau / lần đổi mã',
          badge: 'Kiểm chứng COQ',
          text: 'Ghi nhận song song kỳ nền và kỳ thí điểm: số lần đổi mã, chi phí phòng ngừa/kiểm tra tăng thêm, hao hụt bột, FPD & bao bì hỏng, xử lý lại — tính trực tiếp lợi ích ròng trên từng lần đổi mã.',
          accent: 'orange',
        },
      ],
      footerNote:
        'Nguyên tắc kỷ luật thí điểm: chỉ đánh giá hiệu quả bằng tiền sau khi thu thập đủ số lần đổi mã qua nhiều ca, tuyệt đối không suy diễn sớm.',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~1 phút.',
      'Để triển khai an toàn, nhóm thiết kế lộ trình thí điểm 90 ngày trên đúng 1 mã bánh và 1 vấn đề xác nhận qua hồ sơ. Ngày 1–15 hoạch định: QA truy xuất lô, QC kiểm tra cân, Kế toán chốt chi phí nền, Sản xuất chọn dây chuyền. Ngày 16–45 thực hiện thử nghiệm và ghi nhật ký theo lô, ca.',
      'Ngày 46–75 kiểm tra: QA và Kế toán đối chiếu theo ca, lần đổi mã và chi phí; Kinh doanh bổ sung phản hồi thị trường. Ngày 76–90 hành động: lãnh đạo quyết định chuẩn hóa, điều chỉnh hay dừng, hoặc kéo dài nếu chưa đủ mẫu. Đi kèm là Phiếu truy xuất lô 7 trường và Phiếu so sánh chi phí trước – sau mỗi lần đổi mã.',
    ],
  },

  /* ============================================================
   * SLIDE 22 — KẾT LUẬN, BÀI HỌC QUẢN TRỊ & CẢM ƠN (~0,5 phút)
   * ============================================================ */
  {
    id: 22,
    chapterNumber: 0,
    chapterTitle: 'Mở đầu & Tổng kết',
    layout: 'closing-qa',
    theme: 'dark',
    kicker: 'KẾT LUẬN · BÀI HỌC QUẢN TRỊ & PHIÊN HỎI ĐÁP (Q&A)',
    title: '4 Bài học Quản trị Chất lượng Chuỗi cung ứng & Trân trọng Cảm ơn',
    subtitle:
      'Trân trọng cảm ơn TS. Nguyễn Lan Hương và các anh chị đã lắng nghe — Nhóm 6 sẵn sàng trao đổi và tiếp nhận câu hỏi (Q&A)',
    closing: {
      actionPillars: [
        {
          title: '1. Đối chiếu xuyên suốt theo mã lô',
          detail:
            'Giá trị thực của hệ thống kiểm soát nằm ở khả năng khớp nối dữ liệu xuyên suốt từ NVL đến phản ánh theo mã lô, thay vì các điểm kiểm tra rời rạc.',
          accent: 'blue',
        },
        {
          title: '2. Mua hàng theo chi phí / bánh đạt',
          detail:
            'Đánh giá nhà cung cấp dựa trên tổng chi phí trên mỗi sản phẩm đạt chất lượng thay vì chỉ so sánh đơn giá nguyên liệu đầu vào.',
          accent: 'orange',
        },
        {
          title: '3. Can thiệp đúng điểm phát sinh lỗi',
          detail:
            'Xác nhận mẻ đầu và gắn 5S ngay tại bước đổi mã mang lại hiệu quả kinh tế – kỹ thuật cao hơn việc tăng kiểm tra cuối dây chuyền.',
          accent: 'green',
        },
        {
          title: '4. Minh bạch phạm vi & Kiểm chứng 90 ngày',
          detail:
            'Hiệu quả tiết kiệm bằng tiền cần được đo đạc, đối chiếu thực tế qua lộ trình thí điểm 90 ngày trước khi quyết định nhân rộng.',
          accent: 'blue',
        },
      ],
      references: [
        'Tập đoàn KIDO (2023) — Hồ sơ Hệ thống Quản trị Chất lượng Ngành hàng Bánh (QCMS) & Định biên QA/QC Tân Thới Hiệp.',
        'Tập đoàn KIDO (2025) — Báo cáo kết quả kinh doanh hợp nhất & Chiến lược mở rộng hệ sinh thái bánh tươi – Thọ Phát – miniBAO.',
        'ISO 22000:2018 & Bộ tiêu chuẩn PRP phiên bản 2025 về kiểm soát mối nguy NCC, dị ứng nguyên, rework và phòng vệ thực phẩm.',
        'Garvin (1987), Parasuraman et al. (SERVQUAL), Crosby & Juran (Mô hình Chi phí Chất lượng COQ & Kiểm soát quá trình SPC).',
      ],
      teamMembers: [
        'Mai Thanh Hoàng',
        'Phạm Thị Thắm',
        'Đặng Anh Thư',
        'Nguyễn Hồ Gia Bảo',
        'Huỳnh Công Thành',
        'Huỳnh Quang Thành',
      ],
      contactNote: 'GVHD: TS. Nguyễn Lan Hương · Học phần Quản trị Vận hành & Chuỗi cung ứng · ĐH Văn Lang — 12/2026',
    },
    speakerNotes: [
      'Thời lượng gợi ý: ~0,5 phút.',
      'Khép lại bài trình bày, Nhóm 6 đúc kết 4 bài học quản trị: đối chiếu xuyên suốt theo mã lô; mua hàng theo chi phí trên 1 sản phẩm đạt; can thiệp trúng điểm phát sinh lỗi như xác nhận mẻ đầu khi đổi mã; và kiểm chứng hiệu quả tiền tệ qua thí điểm 90 ngày trước khi nhân rộng.',
      'Xin cảm ơn TS. Nguyễn Lan Hương và cả lớp, kính mời cô và các bạn đặt câu hỏi.',
    ],
  },
];
