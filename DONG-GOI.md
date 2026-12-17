# Đóng gói TAKI Animate để bán: phần đã làm và phần chờ quyết định

Tài liệu này tách hai loại việc: phần kỹ thuật đã có sẵn (không cần ai quyết), và các câu hỏi chỉ chủ sản phẩm trả lời được. Chưa câu nào ở mục 2 được chốt, nên không đưa tên, giá hay điều khoản nào ra ngoài.

## 1. Đã có sẵn

| Việc | Lệnh hoặc chỗ | Ghi chú |
|---|---|---|
| Kiểm máy người dùng trước khi cài | `npm run kiem-may` | Chỉ đọc. Báo Node, ffmpeg, trình duyệt quay phim, VieNeu, giọng Linh, Whisper, Claude Code, `.env`. Thoát mã 1 nếu thiếu mục bắt buộc. |
| Kê giấy phép mọi thành phần đi kèm | `npm run giay-phep` | Ghi ra `du-lieu/GIAY-PHEP-TONG.md`: thư viện npm chạy thật, nhạc, tiếng động, phông chữ, ảnh thật đã tải. Mục nào cần xem thì đánh dấu **CẦN XEM**. |
| AI chạy bằng tài khoản của chính người dùng | `.env`: để trống dùng gói Claude trên máy họ, hoặc điền `ANTHROPIC_API_KEY` | Phần mềm không giữ khóa của TAKI, nên không phát sinh tiền AI phía TAKI. |
| Dữ liệu của người dùng nằm trên máy họ | thư mục `du-lieu/` | Phim, kênh, skill, sổ ý tưởng, clip Flow, ảnh thật. Không gửi lên máy chủ nào. |
| Nội dung đi kèm có giấy phép dùng lại | `du-lieu/nhac/LICENSES.txt`, `du-lieu/tieng-dong/GIAY-PHEP.txt` | Nhạc CC0, tiếng động máy tự tổng hợp (MIT), phông chữ OFL-1.1. |

## 2. Chờ chủ sản phẩm quyết

1. **Tên bán ra.** Giữ "TAKI Animate" hay đặt tên khác.
2. **Cách thu phí.** Bán đứt một lần, thuê bao theo tháng, hay đi kèm khóa học như một quyền lợi. Mỗi cách kéo theo phần kỹ thuật khác nhau: bán đứt chỉ cần bản cài; thuê bao cần mã kích hoạt và máy chủ kiểm mã; đi kèm khóa học có thể chỉ cần danh sách học viên.
3. **Giọng đọc VieNeu.** Mã nguồn VieNeu-TTS ghi Apache 2.0, nhưng trên máy không có thẻ mô hình để đối chiếu giấy phép trọng số và quyền giọng của 24 giọng mẫu. Cần hỏi tác giả trước khi bán bản có kèm VieNeu. Phương án dự phòng không cần hỏi: bản bán ra chỉ dùng giọng Linh của macOS, người dùng tự cài VieNeu nếu muốn.
4. **Thư viện Claude Agent SDK.** Bản kê ghi giấy phép "SEE LICENSE IN README.md", tức theo điều khoản thương mại của Anthropic. Cần đọc điều khoản đó trước khi phân phối bản cài có kèm thư viện này.
5. **Nền tảng.** Hiện chỉ chạy trên máy Mac (giọng Linh, mlx_whisper, đường dẫn trình duyệt quay). Có làm bản Windows hay không.
6. **Hình thức giao.** Giao mã nguồn (repo riêng tư), giao bản cài đóng sẵn, hay cài hộ trên máy khách.
7. **Hỗ trợ sau bán.** Ai trả lời khi khách cài lỗi, và kênh nào.

## 2b. Phương án kỹ thuật đề xuất cho từng câu (chưa phải quyết định)

Mỗi câu có một phương án mặc định, chọn theo tiêu chí ít rủi ro pháp lý và ít việc kỹ thuật nhất để bán được sớm. Chủ sản phẩm gạch hoặc sửa trực tiếp dòng nào không đồng ý. Không có giá hay con số kinh doanh nào ở đây.

| Câu | Phương án đề xuất | Vì sao | Việc kỹ thuật kéo theo |
|---|---|---|---|
| 1. Tên | Giữ "TAKI Animate" khi bán thử nội bộ; đặt tên chính thức trước khi bán rộng | Đổi tên chỉ là sửa chữ ở giao diện và tài liệu, không chặn việc gì | Khoảng nửa ngày khi có tên |
| 2. Thu phí | Đi kèm khóa học như một quyền lợi ở giai đoạn đầu | Không cần máy chủ kiểm mã, không xử lý thanh toán; người mua là học viên có người hướng dẫn cài | Gần như không có; sau này muốn thuê bao thì thêm mã kích hoạt |
| 3. VieNeu | Bản bán ra chỉ dùng giọng Linh của macOS; VieNeu để người dùng tự cài và tự bật | Tránh rủi ro quyền giọng của 24 giọng mẫu cho tới khi tác giả trả lời | Tắt dò VieNeu mặc định, thêm công tắc ở Phòng thu |
| 4. Agent SDK | Không đóng gói kèm thư viện; người dùng tự cài Claude Code bằng tài khoản của họ | Phần mềm chỉ gọi công cụ người dùng đã cài, không phân phối lại mã của bên thứ ba; vẫn phải đọc điều khoản trước khi bán | Viết trang hướng dẫn cài Claude Code; `npm run kiem-may` đã kiểm mục này |
| 5. Nền tảng | Chỉ Mac ở bản đầu | Giọng Linh, mlx_whisper đều chỉ có trên Mac; làm Windows là thay cả giọng đọc lẫn nhận lời | Không có |
| 6. Hình thức giao | Repo riêng tư mời theo tài khoản GitHub, kèm buổi cài hộ | Cập nhật bằng một lệnh, không phải làm bản cài đóng sẵn; buổi cài hộ chặn lỗi máy | Viết tệp CAI-DAT.md từng bước |
| 7. Hỗ trợ | Một nhóm chat học viên, kèm `npm run kiem-may` dán kết quả vào khi báo lỗi | Kết quả kiểm máy cho biết ngay thiếu gì, giảm hỏi qua lại | Không có |

## 3. Việc kỹ thuật sẽ làm sau khi có quyết định

- Thu phí thuê bao: thêm màn nhập mã kích hoạt, máy chủ kiểm mã, chế độ dùng thử.
- Bản cài đóng sẵn: gói Node, ffmpeg, trình duyệt quay phim thành một ứng dụng Mac, có trình tự cập nhật.
- Bỏ VieNeu khỏi bản bán: tắt dò VieNeu mặc định, để người dùng tự bật.
