# TAKI Animate

Phần mềm làm phim hoạt hình giải thích bằng code và AI agent. Mọi hình vẽ bằng canvas 2D từ mã, không dùng model tạo ảnh hay tạo video, nên phim chạy được trên máy, sửa được từng chi tiết và xuất MP4 đúng như khung xem trước.

## Chạy trên máy

Cần: Node 20 trở lên, ffmpeg, máy Mac, trình duyệt không giao diện của Playwright cho trạm dựng tự động.

Giọng đọc: VieNeu-TTS cài ở `~/projects/VieNeu-TTS` (24 giọng người, chạy trên máy, phần mềm tự bật máy chủ ở cổng 8124 lần đầu lồng tiếng, nhật ký ở `du-lieu/vieneu.log`). Không có VieNeu thì dùng giọng Linh của macOS. Soát lời sau khi lồng dùng `mlx_whisper` với model whisper-large-v3-turbo có sẵn trên máy. Đặt chỗ khác trong `.env`: `TAKI_VIENEU_THU_MUC`, `TAKI_VIENEU_URL`, `TAKI_WHISPER`, `TAKI_WHISPER_MODEL`.

```bash
npm install
npx playwright install chromium-headless-shell
npm run dev
```

Mở http://localhost:4200. Lưu ý: dùng `localhost`, không dùng `127.0.0.1`, vì bản dev của Next chặn nạp mã khi vào bằng địa chỉ số.

AI: để trống `.env` thì phần mềm gọi AI qua gói Claude đã đăng nhập trên máy (Claude Code). Điền `ANTHROPIC_API_KEY` vào `.env` thì chuyển sang API. Chép `.env.example` thành `.env` rồi điền. Không dán khóa vào mã hay vào chat.

## Các phòng (thanh menu trái)

| Phòng | Làm gì |
|---|---|
| Điều phối AI | Dây chuyền 10 trạm: săn đề tài, tra cứu, biên kịch (viết 2 bản theo 2 góc kể, giữ bản cao hơn, sửa tối đa 4 lần, cổng 85 điểm), soát sự thật, đạo diễn, diễn viên và đồ vật, ảnh thật, lồng tiếng, dựng và soát hình, đóng gói. Chạy thẳng hoặc dừng 2 điểm chờ duyệt. |
| Kênh | Template kênh: phong cách, kiểu vẽ, công thức, nhạc, khổ, mẫu tiêu đề, hashtag, lịch đăng. Chọn kênh, đưa đề tài, giao cho dây chuyền. |
| Kịch bản | Lời cả phim trên một trang: người nói, cảm xúc, chữ trên hình, tốc độ đọc từng cảnh. |
| Phòng dựng | Xem phim, sửa từng cảnh, timeline 5 làn, hoàn tác bằng Ctrl Z. |
| Phong cách | 20 gói phong cách, 8 chất nét (phấn, khắc gỗ lệch bản, bút lông, bút chì gạch bóng, nét kỹ thuật, neon, chấm in lưới, nét trơn), bảng màu, chữ, cách kể, chiều sâu 2.5D. |
| Diễn viên | Đoàn diễn viên: tạo từ mô tả, từ ảnh, từ kịch bản; cổng chấm thang 10; 20 kiểu vẽ nhân vật trên một khung xương; 30 kiểu tóc, 24 phụ kiện, đồ đeo cổ; 13 động tác có cưỡi ngựa; tóc dài và váy đung đưa theo động tác. |
| Kho hình | Đồ vật có sẵn và đồ AI vẽ (giám khảo chấm, sổ tay tay nghề), bối cảnh, ảnh thật có giấy phép mở. |
| Công thức | 24 mẫu cảnh, 7 công thức phim (thêm Vì sao, Chuyện con vật, Vụ án và hồ sơ, Truyện ngắn có thoại), sao chép công thức từ video mẫu (chỉ lấy cấu trúc và nhịp). |
| Phòng thu | Phân vai giọng, chọn giọng VieNeu cho từng vai, lồng tiếng, nghe lại bằng Whisper để bắt câu đọc sai và lấy mốc từng từ cho phụ đề chạy theo lời, tiếng động và âm nền tự đặt theo hình và bối cảnh (kho 46 tiếng tự tổng hợp, giấy phép MIT), nhạc nền, xuất MP4 chuẩn âm lượng -14 LUFS. |
| Bộ não AI | Chọn model cho từng vai, nhật ký từng lần gọi AI, luật tay nghề vẽ. |
| Xuất, đăng | Video đã xuất, bản Shorts 9:16, ảnh bìa có chữ, gói đăng bài, dịch phim sang 6 ngôn ngữ. |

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

- Giấy phép thương mại của model VieNeu v3 Turbo chưa rõ (tài liệu dự án ghi dùng cá nhân trên máy, lệch với Apache 2.0 của mã): hỏi tác giả trước khi đăng video kiếm tiền.
- Soát lời bằng Whisper chỉ bắt câu lệch nhiều (ngưỡng khớp 75%); Whisper cũng nghe nhầm, nên câu bị đánh dấu cần người nghe lại, không tự sửa.
- Biên kịch mới (2 góc kể, giám khảo nhất quán) chưa được đo với AI thật; 4 công thức phim mới cũng chưa chạy thật. Cần đăng nhập lại Claude trên máy rồi chạy `tsx scripts/thu-bien-kich.mts <việc cũ> <tên mới>`.
- Ảnh thật lấy từ Wikimedia Commons (Openverse dự phòng); hai kho này giới hạn số lần tìm khi gọi dồn.
