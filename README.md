# TAKI Animate

Phần mềm làm phim hoạt hình giải thích bằng code và AI agent. Mọi hình vẽ bằng canvas 2D từ mã, không dùng model tạo ảnh hay tạo video, nên phim chạy được trên máy, sửa được từng chi tiết và xuất MP4 đúng như khung xem trước.

## Chạy trên máy

Cần: Node 20 trở lên, ffmpeg, máy Mac (giọng đọc mặc định dùng giọng có sẵn của macOS), trình duyệt không giao diện của Playwright cho trạm dựng tự động.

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
| Điều phối AI | Dây chuyền 10 trạm: săn đề tài, tra cứu, biên kịch (cổng 85 điểm), soát sự thật, đạo diễn, diễn viên và đồ vật, ảnh thật, lồng tiếng, dựng và soát hình, đóng gói. Chạy thẳng hoặc dừng 2 điểm chờ duyệt. |
| Kênh | Template kênh: phong cách, kiểu vẽ, công thức, nhạc, khổ, mẫu tiêu đề, hashtag, lịch đăng. Chọn kênh, đưa đề tài, giao cho dây chuyền. |
| Kịch bản | Lời cả phim trên một trang: người nói, cảm xúc, chữ trên hình, tốc độ đọc từng cảnh. |
| Phòng dựng | Xem phim, sửa từng cảnh, timeline 5 làn, hoàn tác bằng Ctrl Z. |
| Phong cách | 20 gói phong cách, bộ nét, bảng màu, chữ, cách kể, chiều sâu 2.5D. |
| Diễn viên | Đoàn diễn viên: tạo từ mô tả, từ ảnh, từ kịch bản; cổng chấm thang 10; 20 kiểu vẽ nhân vật trên một khung xương; mũ, khăn, đồ đeo cổ. |
| Kho hình | Đồ vật có sẵn và đồ AI vẽ (giám khảo chấm, sổ tay tay nghề), bối cảnh, ảnh thật có giấy phép mở. |
| Công thức | 24 mẫu cảnh, 3 công thức phim, sao chép công thức từ video mẫu (chỉ lấy cấu trúc và nhịp). |
| Phòng thu | Phân vai giọng, lồng tiếng, nhạc nền, xuất MP4 chuẩn âm lượng -14 LUFS. |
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

- Giọng mặc định là giọng máy Mac, đủ để nghe thử và căn hình. Bản bán nên gắn máy chủ giọng riêng (`TAKI_GIONG_URL`) hoặc ElevenLabs.
- Chưa đọc lại tiếng bằng nhận dạng giọng: cần tải model Whisper.
- Ảnh thật lấy từ Wikimedia Commons (Openverse dự phòng); hai kho này giới hạn số lần tìm khi gọi dồn.
