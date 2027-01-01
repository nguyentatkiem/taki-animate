# TAKI Animate

Phần mềm làm phim hoạt hình giải thích bằng code và AI agent. Mọi hình vẽ bằng canvas 2D từ mã, không dùng model tạo ảnh hay tạo video, nên phim chạy được trên máy, sửa được từng chi tiết và xuất MP4 đúng như khung xem trước.

![Nhà](docs/anh/20-nha.jpg)

| | |
|---|---|
| ![Phim đang làm](docs/anh/01-dieu-phoi-ai.jpg) | ![Dựng phim](docs/anh/05-phong-dung.jpg) |
| ![Chọn nét mặt bằng hình](docs/anh/21-chon-net-mat.jpg) | ![Nhờ đạo diễn](docs/anh/24-nho-dao-dien.jpg) |
| ![Phim 3D](docs/anh/26-phim-3d.jpg) | ![Chọn nhân vật 3D](docs/anh/27-phim-3d-nhan-vat.jpg) |
| ![Diễn viên](docs/anh/07-dien-vien.jpg) | ![Tiếng](docs/anh/10-phong-thu.jpg) |

Hướng dẫn sử dụng từng màn kèm ảnh: [docs/HUONG-DAN.md](docs/HUONG-DAN.md).

## Chạy trên máy

Cần: Node 20 trở lên, ffmpeg, máy Mac, trình duyệt không giao diện của Playwright cho trạm dựng tự động.

Giọng đọc: VieNeu-TTS cài ở `~/projects/VieNeu-TTS` (24 giọng người, chạy trên máy, phần mềm tự bật máy chủ ở cổng 8124 lần đầu lồng tiếng, nhật ký ở `du-lieu/vieneu.log`). Không có VieNeu thì dùng giọng Linh của macOS. Soát lời sau khi lồng dùng `mlx_whisper` với model whisper-large-v3-turbo có sẵn trên máy. Đặt chỗ khác trong `.env`: `TAKI_VIENEU_THU_MUC`, `TAKI_VIENEU_URL`, `TAKI_WHISPER`, `TAKI_WHISPER_MODEL`.

```bash
npm install
npx playwright install chromium-headless-shell
npm run dev
```

Mở http://localhost:4200. Lưu ý: dùng `localhost`, không dùng `127.0.0.1`, vì bản dev của Next chặn nạp mã khi vào bằng địa chỉ số.

AI: để trống `.env` thì phần mềm gọi AI qua gói Claude đã đăng nhập trên máy (Claude Code). Điền `ANTHROPIC_API_KEY` vào `.env` thì chuyển sang API. Chép `.env.example` thành `.env` rồi điền. Không dán khóa vào mã hay vào chat. Khóa dự phòng `TAKI_KHOA_DU_PHONG`: chỉ dùng khi đăng nhập gói hết hạn hoặc hết hạn mức, nhật ký ghi rõ lượt nào chạy bằng khóa này.

## Các màn (nút lớn bên trái, tab ở đầu trang)

Tám nút lớn: Nhà, Làm phim, Truyện, Nhân vật, Dựng cảnh, Tiếng, Xuất phim, Cài đặt. Người mới đọc mục "Làm phim đầu tiên trong 6 bước" ở [hướng dẫn](docs/HUONG-DAN.md).

| Màn | Làm gì |
|---|---|
| Phim đang làm | Dây chuyền 10 trạm: săn đề tài, tra cứu, biên kịch (viết 2 bản theo 2 góc kể, giữ bản cao hơn, sửa tối đa 4 lần, cổng 85 điểm; 3 phương án câu mở chấm riêng 3 giây đầu; chống lặp câu mở, mẫu cảnh, nhạc theo 10 phim gần nhất của kênh), chấm cả phim thang 100 cổng 90 (AI 73 điểm, máy đo 27 điểm: đa dạng, tiếng, ảnh thật), soát sự thật, đạo diễn, diễn viên và đồ vật, ảnh thật, lồng tiếng, dựng và soát hình, đóng gói. Chạy thẳng hoặc dừng 2 điểm chờ duyệt. |
| Kho mẫu | 133 hình động mẫu (ẩn dụ, biểu đồ, chữ, nền chuyển động, chuyển cảnh): xem chạy thử, sửa chữ, thêm thẳng vào phim. Vào **Theo mẫu → YouTube** để xem 5 bản dựng theo kênh, chọn cảnh, xem dàn vai và mở bản dài hoặc ngắn. [Mở kho trên máy](http://localhost:4200/#youtube). Để tạo mẫu riêng, kéo một tập phim (tệp phim hoặc video) vào để giải mã thành template: thứ tự cảnh, mẫu cảnh, độ dài, máy quay, phong cách, không giữ lời và chữ gốc. Nạp template từ repo GitHub có giấy phép mở (HyperFrames, editly, leclap). Viết phim mới theo template bằng Biên kịch, hoặc mở khung trống không cần AI. |
| Phim dài | Phim 3 đến 15 phút: dàn ý theo chương, viết từng chương, giám khảo chỉ nêu cảnh hỏng và chỉ vá cảnh đó, duyệt từng cảnh, quay từng chương rồi ghép. Hiện token thật từng trạm. Cổng kịch bản 85: chưa đạt chỉ ra bản nháp. |
| Theo kênh | Template kênh: phong cách, kiểu vẽ, công thức, nhạc, khổ, mẫu tiêu đề, hashtag, lịch đăng. Chọn kênh, đưa đề tài, giao cho dây chuyền. |
| Lời thoại | Lời cả phim trên một trang: người nói, cảm xúc, chữ trên hình, tốc độ đọc từng cảnh. |
| Dựng phim | Thư viện nhiều phim (nút Phim của tôi: phim trống mới, nhân bản, mở, chuyển vào thùng rác), phim tới 400 cảnh chia chương bằng cảnh Thẻ chương. Xem phim với tốc độ 0,5 đến 2 lần, lặp cảnh, xem toàn màn hình, lưu ảnh khung PNG, màu phụ đề; nền tối. Bảng trái 5 tab (Cảnh, Vai, Nơi, Đồ, Lời), chọn bằng hình; bảng phải 3 tab (Cảnh này, Cả phim, Ghi chú). Timeline có ảnh nhỏ từng cảnh, kéo mép phải để đổi độ dài (hút mép vào nửa giây và chỗ hết tiếng), vừa khung, thu gọn làn, Tách, Nhân bản, Xóa, Thêm cảnh; hiệu ứng mở và kết mờ dần; hoàn tác bằng Ctrl Z. Nhân vật tự diễn theo lời (tay, nét mặt, gật lắc, người nghe quay về người nói). |
| Kiểu hình | 20 gói phong cách, 20 chất nét (thêm gạch chéo, sáp màu, mực nho, nét đứt, chấm tròn, nét đôi, cắt giấy, vuông góc, mảnh, đậm truyện tranh, phác nhiều nét, viền màu nước), bảng màu, chữ, cách kể, chiều sâu 2.5D. |
| Diễn viên | Đoàn diễn viên: tạo từ mô tả, từ ảnh, từ cả thư mục ảnh (tên nhóm và ý kiến chung cho cả lô), từ kịch bản; cổng chấm thang 10; 21 kiểu vẽ nhân vật trên một khung xương (kiểu Dẻo biểu cảm có 20 nét mặt, mắt biết liếc, tay cong mềm); 30 kiểu tóc, 28 phụ kiện, đồ đeo cổ; 13 động tác có cưỡi ngựa; tóc dài và váy đung đưa theo động tác. |
| Đồ vật, bối cảnh | Đồ vật có sẵn và đồ AI vẽ (thường khung 60, chi tiết khung 120 cho máy móc và công trình; giám khảo chấm, sổ tay tay nghề), chú thích có mũi tên chỉ vào đồ vật, tiêu đề chữ nghệ thuật, bối cảnh, ảnh thật có giấy phép mở. |
| Mẫu cảnh | 40 mẫu cảnh, 10 công thức phim (thêm Vì sao, Chuyện con vật, Vụ án và hồ sơ, Truyện ngắn có thoại, Top danh sách, Hai phe tranh luận, Sai lầm và cách đúng), sao chép công thức từ video mẫu (chỉ lấy cấu trúc và nhịp). |
| Tiếng | Phân vai giọng, chọn giọng VieNeu cho từng vai, lồng tiếng, nghe lại bằng Whisper để bắt câu đọc sai và lấy mốc từng từ cho phụ đề chạy theo lời, tiếng động và âm nền tự đặt theo hình và bối cảnh (kho 46 tiếng tự tổng hợp, giấy phép MIT), nhạc nền đổi theo đoạn (mở, cao trào, kết), nhấn từ khóa khi đọc, xuất MP4 chuẩn âm lượng -14 LUFS. |
| AI | Chọn model và mức nỗ lực cho từng vai, khóa dự phòng, nhật ký từng lần gọi AI, luật tay nghề vẽ, video mẫu chuẩn để hiệu chỉnh giám khảo chấm phim. |
| Video đã xong | Nơi lưu và dung lượng trống, mở thư mục, chép bản xong ra thư mục bạn chọn; video đã xuất, bản Shorts 9:16, ảnh bìa có chữ, gói đăng bài, dịch phim sang 6 ngôn ngữ. |

Phần mềm không tự đăng lên mạng xã hội. Người dùng tải video, chép gói đăng bài và tự đăng.

## Cấu trúc mã

- `lib/schema.ts`: cấu trúc tệp phim. Mọi thay đổi (người sửa, AI sửa, tệp nạp) đi qua `kiemPhim()` và bộ lệnh `lib/ops.ts`, nên kiểm được và hoàn tác được.
- `lib/engine/`: bộ vẽ khung hình (bối cảnh, nhân vật, hình thông tin, ảnh thật, máy quay, 2.5D).
- `lib/may-chu/`: phần chạy trên máy chủ: dây chuyền, giọng, xuất, ảnh thật, vẽ đồ vật, sao chép công thức, dịch, bộ não AI.
- `app/`: giao diện Studio và các API.
- `du-lieu/`: phim mẫu, nhạc CC0 (đưa vào git); tiếng, video, ảnh, đồ AI vẽ (sinh ra khi chạy, không đưa vào git).
- `kiem-thu/`: kiểm thử `npm test`.
- `scripts/do-nhan-vat-tu-anh.mjs`: đo tiêu chí tạo nhân vật từ ảnh qua đúng luồng của Studio. Đo ngày 15/12/2026 với 9 chân dung giấy phép mở, giám khảo Opus: hai lần liên tiếp 9/9 nhân vật đạt từ 6 điểm.

## Giới hạn đang có

- Phim dài: đo ngày 22/12/2026 trên một phim 89 cảnh, dài 6 phút 51 giây, 10 chương. Điểm cổng 85 là điểm chấm có nhớ góp ý cũ; chấm mới hoàn toàn thì cùng kịch bản được 70 đến 77 (hai tập ngắn từng qua cổng được 71 và 75). Vẫn cần người duyệt cảnh, nhất là chỗ có số liệu.
- Phim dài tự dàn hình bằng luật máy (cỡ cảnh, góc nền, động tác, hiệu ứng), không gọi AI. Luật dựa vào cảm xúc và từ khóa trong lời, nên có thể chọn hiệu ứng chưa trúng ý; chỉnh tay trong màn Dựng phim.
- Kiểu Dẻo biểu cảm, đo ngày 22/12/2026 trên 90 giây của phim thử (lấy 4 hình mỗi giây): mức đổi hình trung vị 3,72, trước đó 3,05; cả hai bản đều 48 lần cắt mạnh. Chưa có giám khảo chấm điểm hình.
- Phim dài chưa có giám khảo chấm hình như phim ngắn; người duyệt trên lưới cảnh thay cho cổng phim 90.
- Giấy phép thương mại của model VieNeu v3 Turbo chưa rõ (tài liệu dự án ghi dùng cá nhân trên máy, lệch với Apache 2.0 của mã): hỏi tác giả trước khi đăng video kiếm tiền.
- Soát lời bằng Whisper chỉ bắt câu lệch nhiều (ngưỡng khớp 75%); Whisper cũng nghe nhầm, nên câu bị đánh dấu cần người nghe lại, không tự sửa.
- Biên kịch mới (2 góc kể, giám khảo nhất quán) chưa được đo với AI thật; 4 công thức phim mới cũng chưa chạy thật. Cần đăng nhập lại Claude trên máy rồi chạy `tsx scripts/thu-bien-kich.mts <việc cũ> <tên mới>`.
- Cổng chấm phim 90 và giám khảo chưa được hiệu chỉnh với video mẫu thật: cần nạp khoảng 5 video mẫu ở màn Bộ não AI rồi bấm cho giám khảo chấm thử.
- Ảnh thật lấy từ Wikimedia Commons (Openverse dự phòng); hai kho này giới hạn số lần tìm khi gọi dồn.
