# Hướng dẫn sử dụng TAKI Animate

Tài liệu này dành cho người làm phim, không cần biết code. Ảnh chụp từ bản chạy trên máy ngày 17/12/2026, khổ màn hình 1440 x 900.

## 1. Bật phần mềm

1. Mở Terminal, vào thư mục dự án rồi chạy:

   ```bash
   npm run dev
   ```

2. Mở trình duyệt ở địa chỉ http://localhost:4200 (dùng `localhost`, không dùng `127.0.0.1`).
3. Phần mềm gọi AI qua gói Claude đang đăng nhập trên máy. Nếu báo hết hạn mức, xem mục 6.

Màn hình chia 3 vùng: thanh menu trái (các phòng), vùng làm việc ở giữa, và khung Agent bên phải. Khung Agent nhận lệnh bằng lời, ví dụ "đổi cảnh 3 sang bối cảnh quán cà phê", và mọi thay đổi đều hoàn tác được bằng Ctrl Z.

## 2. Cách nhanh nhất: Phim 1 chạm

![Phim 1 chạm](anh/00-phim-1-cham.jpg)

1. Gõ ý tưởng vào ô "Bạn muốn làm phim gì?", ví dụ "Khoản vay nhà thành bom nổ chậm toàn cầu".
2. Chọn khổ (9:16 cho Reels, TikTok; 16:9 cho YouTube) và chế độ chạy.
3. Bấm nút gửi. Phần mềm đi qua 6 bước: Chat, Đề xuất, Thiết kế, Dựng, Chấm, Xuất.
4. Bảng "Sổ đủ điểm 1 chạm" ở dưới ghi điểm kịch bản, điểm phim, số lượt AI đã dùng của từng phim.

Phim chỉ được xuất khi qua cổng kịch bản 85 điểm và cổng phim 90 điểm. Phim chưa qua cổng vẫn xem được, kèm góp ý của giám khảo để sửa.

## 2b. Phim dài 3 đến 15 phút

![Phim dài](anh/18-phim-dai.jpg)

1. Mở "Phim dài", bấm "+ Phim dài mới", gõ đề tài, chọn kiểu phim, độ dài, khổ, phong cách.
2. Phần mềm tra cứu nguồn, chia chương và lập đoàn vai rồi dừng cho bạn duyệt dàn ý. Sửa ở bước này rẻ nhất vì chưa viết cảnh nào.
3. Biên kịch viết từng chương. Máy soát câu quá dài, câu lặp, số không có trong nguồn. Giám khảo chấm cả phim và chỉ nêu cảnh cần sửa; chỉ những cảnh đó được viết lại, tối đa 2 vòng.
4. Duyệt trên lưới cảnh: bấm một cảnh để xem lời, rồi "Ưng", "Sửa tay lời" (không tốn token) hoặc "Ghi góp ý". Góp ý được gom lại, bấm "Gửi" một lần cho nhiều cảnh. Cảnh đã ưng thì agent không đụng vào nữa.
5. Bấm "Lồng tiếng và xuất". Câu đã đọc và chương không đổi được dùng lại, nên sửa một cảnh không phải làm lại cả phim.

Bấm "Đổi tên" cạnh tên chương để sửa thẻ chương. Nếu giám khảo báo lỗi kết cấu, bấm "Làm lại dàn ý": phần mềm dùng lại nguồn đã tra, không vá từng cảnh nữa.

Kịch bản dưới 85 điểm chỉ xuất được bản nháp để xem, tên tệp bắt đầu bằng "ban-nhap". Mỗi ô quy trình ghi số lượt gọi AI và token thật của trạm đó.

![Duyệt từng cảnh](anh/19-duyet-canh.jpg)

### Dàn hình tự động

Phần mềm tự dàn hình cho phim dài theo lời và cảm xúc của từng câu, không gọi AI nên không tốn token:

- Cỡ cảnh: toàn, trung, cận. Cảnh nhiều câu thì cắt theo người nói; cảnh một câu dài từ 3,4 giây thì cắt một nhát giữa câu.
- Góc nền: 6 góc xoay vòng, hai cảnh liền nhau trong chương không trùng góc.
- Động tác theo cảm xúc: giật mình, run, đấm tay, rũ người, rung vai cười. Tay chuyển mềm khi đổi tư thế.
- Hiệu ứng quanh người nói: vã mồ hôi, dấu hỏi, chấm than, xì khói, mây mưa, lấp lánh, bóng đèn, tiền mọc cánh bay, sao quay, vật rơi trúng đầu. Mỗi hiệu ứng có tiếng động riêng.
- Vật nhỏ nằm trong tay người nói, vật lớn đặt dưới đất, xe chạy vào khung.

Kiểu vẽ "Dẻo biểu cảm" là mặc định của phim dài mới, dựng để diễn được nhiều hơn:

- 20 nét mặt, nét mặt đổi giữa câu; người nghe cũng có phản ứng riêng.
- Mắt có lòng trắng nên liếc được; hai người nói chuyện thì quay mặt vào nhau; cận mặt thì thấy lưng người nghe ở mép khung.
- Bê thùng, đếm tiền, gõ máy, gọi điện theo đồ vật nhắc trong lời; có bàn đặt đồ trước mặt nhân vật.
- Mỗi nơi một bảng màu riêng, có luồng sáng; số lớn màu vàng nổi khối; thẻ chương nền đen chữ hiện từng tiếng.

Phim dài làm từ trước: mở phim, chọn "Dẻo biểu cảm" ở ô kiểu vẽ cạnh nút "Mở ở Phòng dựng", rồi bấm xuất. Phần mềm chỉ dựng lại hình, không gọi AI, không đổi lời và giọng.

Muốn chỉnh tay: bấm "Mở ở Phòng dựng", chọn cảnh rồi đổi "Cỡ cảnh", "Góc nền", "Nền nhấn", "Hiệu ứng". Phòng dựng mở một bản sao, không đổi bản phim dài. Phim dài làm trước bản này: bấm "Lồng tiếng và xuất" là được dàn hình lại.

## 3. Làm phim theo dây chuyền

### Điều phối AI

![Điều phối AI](anh/01-dieu-phoi-ai.jpg)

Dây chuyền 10 trạm: săn đề tài, tra cứu, biên kịch, soát sự thật, đạo diễn, diễn viên và đồ vật, ảnh thật, lồng tiếng, dựng và chấm phim, đóng gói. Chọn kênh, đưa đề tài, chọn chạy thẳng hoặc dừng ở 2 điểm chờ duyệt. Mỗi trạm hiện kết quả, điểm, và nút chạy lại riêng trạm đó.

### Kênh

![Kênh](anh/02-kenh.jpg)

Mỗi kênh là một khuôn mẫu: phong cách, kiểu vẽ, công thức phim, nhạc, khổ, mẫu tiêu đề, hashtag, lịch đăng. Tạo kênh một lần, các phim sau của kênh tự theo khuôn này.

### Template phim

![Template phim](anh/16-template-phim.jpg)

Template là bộ khung của một tập phim: thứ tự cảnh, mẫu cảnh, độ dài, bối cảnh, máy quay, chuyển cảnh, số người, ai nói, cùng khổ, phong cách và kiểu vẽ. Template không giữ lời, chữ, tên nhân vật của tập gốc.

**Giải mã một tập phim thành template.** Kéo tệp vào ô trên cùng, hoặc bấm vào ô để chọn tệp:

- Tệp phim của xưởng (`.json`, tải ở Tệp phim): giải mã ngay, không gọi AI.
- Video (MP4, MOV, WebM tới 300 MB): máy cắt cảnh, agent nhìn từng cảnh rồi gán mẫu cảnh, bối cảnh, máy quay. Mất khoảng 20 đến 60 giây. Phim hoạt hình có nền giống nhau giữa các cảnh thì máy tự hạ ngưỡng cắt cảnh để không bỏ sót.
- Nút "Giải mã phim đang mở": lấy luôn phim đang mở ở Phòng dựng.

**Dùng template.** Chọn template ở cột trái, rồi:

- "Viết theo template": gõ đề tài mới. Biên kịch viết nội dung mới đúng số cảnh và mẫu từng cảnh, xưởng chép khổ, phong cách, máy quay, chuyển cảnh. Phim mới mở ở Phòng dựng.
- "Mở khung trống": không gọi AI. Ra phim đúng khung, lời và chữ để trong ngoặc vuông chờ điền. "Mở khung, giữ đoàn diễn viên" dùng đoàn diễn viên của phim đang mở.

![Nạp từ repo](anh/17-template-repo.jpg)

**Nạp template từ repo GitHub.** Dán đường dẫn repo hoặc bấm "Nạp" ở danh sách gợi ý. Phần mềm chỉ đọc danh sách cảnh, độ dài, khổ trong các ví dụ của repo, không tải mã hay hình về. Chỉ nhận repo có giấy phép MIT, Apache-2.0, BSD, ISC, CC0; repo khác báo lý do và không nạp. Tệp thử kỹ thuật và bản trình diễn hiệu ứng tự bị bỏ qua. Nguồn và giấy phép của từng template ở [NGUON-TEMPLATE.md](NGUON-TEMPLATE.md).

### Tuyến nhân vật

![Tuyến nhân vật](anh/03-tuyen-nhan-vat.jpg)

Dàn nhân vật cố định của kênh (ví dụ Chị Mai và shop online) với tính cách, câu cửa miệng, quan hệ. Dây chuyền dùng tuyến này để các tập phim nối tiếp nhau.

### Kịch bản

![Kịch bản](anh/04-kich-ban.jpg)

Toàn bộ lời phim trên một trang: người nói, cảm xúc, chữ trên hình, tốc độ đọc từng cảnh. Sửa trực tiếp, bấm "Agent soát lời cả phim" để AI kiểm lại.

## 4. Sửa phim bằng tay

### Phòng dựng

![Phòng dựng](anh/05-phong-dung.jpg)

- Giữa: khung xem phim, tốc độ 0,5 đến 2 lần, lặp cảnh, toàn màn hình, lưu ảnh khung.
- Trái: Dự án, Cảnh, Nhân vật, Bối cảnh, Đồ vật, Chữ và lời.
- Phải: thuộc tính cảnh đang chọn.
- Dưới: timeline có ảnh nhỏ từng cảnh. Kéo mép phải để đổi độ dài, có Tách, Nhân bản, Xóa, Thêm cảnh.

### Phong cách

![Phong cách](anh/06-phong-cach.jpg)

20 gói phong cách và 20 chất nét, bảng màu, chữ, cách kể, chiều sâu 2.5D. Bấm một gói để xem ngay trên khung phim.

### Diễn viên

![Diễn viên](anh/07-dien-vien.jpg)

Tạo nhân vật từ mô tả, từ ảnh, từ cả thư mục ảnh, hoặc từ kịch bản. Chỉnh tóc, phụ kiện, quần áo, động tác. Mỗi nhân vật qua cổng chấm thang 10.

### Kho hình

![Kho hình](anh/08-kho-hinh.jpg)

Đồ vật có sẵn và đồ AI vẽ, bối cảnh, tiêu đề chữ nghệ thuật, chú thích có mũi tên, ảnh thật có giấy phép mở.

### Công thức

![Công thức](anh/09-cong-thuc.jpg)

40 mẫu cảnh và 10 công thức phim. Có chức năng chép công thức từ video mẫu: chỉ lấy cấu trúc và nhịp, không lấy nội dung.

### Phòng thu

![Phòng thu](anh/10-phong-thu.jpg)

Phân vai giọng, chọn giọng VieNeu cho từng vai, lồng tiếng, nghe lại bằng Whisper để bắt câu đọc sai. Tiếng động, âm nền, nhạc nền tự đặt theo cảnh. Xuất MP4 chuẩn âm lượng -14 LUFS.

## 5. Các màn phụ

### Movie

![Movie](anh/11-movie.jpg)

Ghép nhiều phim ngắn thành một phim dài, mỗi phim con mở bằng một thẻ chương. Phong cách, khổ và giọng theo phim đầu.

### Nhân vật Flow

![Nhân vật Flow](anh/12-nhan-vat-flow.jpg)

Soạn sẵn prompt cho từng cảnh để quay bằng Google Flow, và chỗ nhập clip Flow về ghép vào phim.

### Skill

![Skill](anh/13-skill.jpg)

Luật nạp cho từng agent (biên kịch, đạo diễn, giám khảo...). Bật, tắt hoặc thêm luật riêng của bạn.

### Bộ não AI

![Bộ não AI](anh/14-bo-nao-ai.jpg)

Chọn model và mức nỗ lực cho từng vai, xem nhật ký từng lần gọi AI (model, thời gian, nguồn), cài khóa dự phòng, nạp video mẫu để hiệu chỉnh giám khảo.

### Xuất, đăng

![Xuất, đăng](anh/15-xuat-dang.jpg)

Xuất MP4, bản Shorts 9:16, ảnh bìa có chữ, gói đăng bài (tiêu đề, mô tả, hashtag), dịch phim sang 6 ngôn ngữ, chép bản xong ra thư mục bạn chọn.

Phần mềm không tự đăng lên mạng xã hội. Bạn tải video, chép gói đăng bài rồi tự đăng.

## 6. Khi gặp lỗi

| Báo lỗi | Cách xử lý |
|---|---|
| "You've hit your weekly limit" | Gói Claude hết hạn mức tuần. Chờ tới giờ mở lại, hoặc dán khóa dự phòng vào `.env` (xem dưới). |
| Báo lỗi đăng nhập, hết hạn (authentication, expired, 401) | Mở Terminal, chạy `claude` để đăng nhập lại gói. |
| Trang trắng, không nạp | Kiểm tra đang vào `localhost:4200`, không phải `127.0.0.1`. |
| Phim dừng ở cổng 85 hoặc 90 | Đọc góp ý của giám khảo ở trạm đó, sửa kịch bản hoặc hình rồi chạy lại trạm. |
| "Đã dùng hết trần 130 lần gọi AI cho phim này" | Mỗi tập có trần lượt gọi AI để giữ chi phí. Nâng trần là quyết định của chủ kênh. |

**Khóa dự phòng.** Mở tệp `.env` ở thư mục dự án và tự dán vào đúng dòng:

- `TAKI_KHOA_DU_PHONG=` khóa Anthropic, dùng khi gói Claude hết hạn mức.
- `OPENAI_API_KEY=` khóa ChatGPT, dùng khi cả hai cách trên đều không gọi được.

Không dán khóa vào chat hay vào mã. Sau khi sửa `.env`, tắt và bật lại `npm run dev`. Màn Bộ não AI ghi rõ lượt nào chạy bằng nguồn nào.
