# Hướng dẫn sử dụng TAKI Animate

Tài liệu này dành cho người làm phim, không cần biết code. Ảnh chụp từ bản chạy trên máy ngày 22/12/2026, khổ màn hình 1440 x 900.

## Mục lục

1. [Bật phần mềm và các nút chính](#1-bật-phần-mềm)
2. [Làm phim đầu tiên trong 6 bước](#làm-phim-đầu-tiên-trong-6-bước)
3. [Phim ngắn](#2-cách-nhanh-nhất-phim-ngắn) và [phim dài 3 đến 15 phút](#2b-phim-dài-3-đến-15-phút)
4. [Làm phim theo dây chuyền, theo kênh, theo kho mẫu](#3-làm-phim-theo-dây-chuyền)
5. [Sửa phim bằng tay](#4-sửa-phim-bằng-tay)
6. [Các màn phụ](#5-các-màn-phụ)
7. [Khi gặp lỗi](#6-khi-gặp-lỗi)

## 1. Bật phần mềm

1. Mở Terminal, vào thư mục dự án rồi chạy:

   ```bash
   npm run dev
   ```

2. Mở trình duyệt ở địa chỉ http://localhost:4200 (dùng `localhost`, không dùng `127.0.0.1`).
3. Phần mềm gọi AI qua gói Claude đang đăng nhập trên máy. Nếu báo hết hạn mức, xem mục 6.

![Nhà](anh/20-nha.jpg)

Bên trái là các nút lớn theo đúng thứ tự làm phim. Mỗi nút có vài tab ở đầu trang:

| Nút | Tab bên trong |
|---|---|
| Nhà | Bốn nút làm phim mới và kệ phim đã có, bấm một phim để mở |
| Làm phim | Phim ngắn, Phim dài, Kho mẫu, Theo kênh, Phim đang làm |
| Truyện | Lời thoại, Mẫu cảnh |
| Nhân vật | Diễn viên, Phim nhiều tập, Người thật |
| Dựng cảnh | Dựng phim, Kiểu hình, Đồ vật bối cảnh |
| Tiếng | Lồng tiếng, nhạc nền, xuất video |
| Xuất phim | Video đã xong, Ghép phim |
| Cài đặt | AI, Luật cho AI, đổi nền sáng tối |

Số đỏ trên nút "Làm phim" là số phim đang chờ bạn duyệt.

Đầu trang có các nút dùng chung:

| Nút | Dùng để |
|---|---|
| Phim của tôi | Tạo phim trống, nhân bản, nạp phim mẫu, tải tệp phim về máy, mở tệp phim từ máy, mở hoặc bỏ phim đã lưu vào thùng rác |
| Tên phim | Bấm vào chữ để đổi tên. Phim tự lưu, bên cạnh ghi "đã lưu" |
| Mũi tên cong | Hoàn tác và làm lại |
| Nhờ đạo diễn | Gõ việc cần làm bằng lời thường. Số trên nút là số chỗ nên sửa |
| Xuất phim | Sang màn Tiếng để xuất MP4 |

### Nhờ đạo diễn

![Nhờ đạo diễn](anh/24-nho-dao-dien.jpg)

1. Bấm "Nhờ đạo diễn" hoặc Ctrl K.
2. Gõ việc cần làm rồi nhấn Enter, ví dụ "đổi cảnh 3 sang bối cảnh quán cà phê" hoặc "viết lại lời cảnh này cho ngắn hơn".
3. Khối "Nên sửa" liệt kê các chỗ máy soát ra. Bấm "Sửa" từng chỗ hoặc "Sửa hết".
4. Không ưng thì nhấn Ctrl Z để trở lại.

Đóng khung này lại thì câu trả lời mới hiện thành bong bóng dưới nút.

### Phím tắt

| Phím | Tác dụng |
|---|---|
| Phím cách | Phát hoặc dừng (ở màn Dựng phim) |
| Mũi tên trái, phải | Cảnh trước, cảnh sau (ở màn Dựng phim) |
| Delete | Bỏ nhân vật, đồ vật đang chọn (ở màn Dựng phim) |
| Ctrl Z, Ctrl Shift Z | Hoàn tác, làm lại |
| Ctrl K | Mở Nhờ đạo diễn |

Trên máy Mac dùng phím Command thay Ctrl cũng được.

## Làm phim đầu tiên trong 6 bước

1. Ở màn Nhà, bấm "Phim ngắn". Gõ một câu: phim gì, cho ai. Chọn một trong 3 phương án rồi chờ máy làm. Muốn tự làm từ đầu thì bấm "Tự dựng".
2. Mở phim trên kệ "Phim của tôi" ở màn Nhà. Phim mở ở màn Dựng phim.
3. Bấm "Truyện", đọc lại lời từng cảnh, sửa chỗ chưa thuận.
4. Bấm "Dựng cảnh", đi qua từng cảnh. Bấm vào nhân vật để đổi nét mặt và dáng tay, kéo nhân vật để đổi chỗ đứng.
5. Bấm "Tiếng", chọn giọng cho từng vai, bấm "Lồng tiếng", nghe thử cả phim.
6. Vẫn ở màn Tiếng, bấm "Xuất MP4". Video xong nằm ở "Xuất phim", tab "Video đã xong". Bạn tải về và tự đăng.

## 2. Cách nhanh nhất: Phim ngắn

![Phim ngắn](anh/00-phim-1-cham.jpg)

1. Gõ ý tưởng vào ô "Bạn muốn làm phim gì?", ví dụ "Phim 60 giây: vì sao giảm giá mà shop vẫn lỗ". Khổ dọc hay ngang lấy theo kênh, nên nêu luôn tên kênh nếu bạn đã có ý, ví dụ "làm cho kênh Sử Việt 2 phút" (khổ ngang 16:9). Muốn đổi khổ sau thì vào màn Dựng phim, tab "Cả phim".
2. Chọn "Chạy thẳng tới MP4" hoặc "Dừng 2 điểm cho tôi duyệt". Tích "Tự chọn phương án điểm cao nhất" nếu không muốn chọn tay.
3. Bấm "Gửi". Đạo diễn AI có thể hỏi thêm, rồi đưa 3 phương án kèm câu mở đầu và điểm ước. Bấm "Làm phương án này".
4. Phần mềm đi qua 6 bước: Chat, Đề xuất, Thiết kế, Dựng, Chỉnh, Xuất. Bạn làm việc khác được, xem tiến độ ở tab "Phim đang làm".
5. Bảng "Sổ điểm phim ngắn" ở dưới ghi điểm kịch bản, điểm phim, số lượt AI đã dùng của từng phim.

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

Phim dài làm từ trước: mở phim, chọn "Dẻo biểu cảm" ở ô kiểu vẽ cạnh nút "Mở ở màn Dựng phim", rồi bấm xuất. Phần mềm chỉ dựng lại hình, không gọi AI, không đổi lời và giọng.

Muốn chỉnh tay: bấm "Mở ở màn Dựng phim", chọn cảnh rồi đổi "Cỡ cảnh", "Góc nền", "Nền nhấn", "Hiệu ứng". Màn Dựng phim mở một bản sao, không đổi bản phim dài. Phim dài làm trước bản này: bấm "Lồng tiếng và xuất" là được dàn hình lại.

## 3. Làm phim theo dây chuyền

### Phim đang làm

![Phim đang làm](anh/01-dieu-phoi-ai.jpg)

Dây chuyền 10 trạm: săn đề tài, tra cứu, biên kịch, soát sự thật, đạo diễn, diễn viên và đồ vật, ảnh thật, lồng tiếng, dựng và chấm phim, đóng gói. Chọn kênh, đưa đề tài, chọn chạy thẳng hoặc dừng ở 2 điểm chờ duyệt. Mỗi trạm hiện kết quả, điểm, và nút chạy lại riêng trạm đó.

### Theo kênh

![Theo kênh](anh/02-kenh.jpg)

Mỗi kênh là một khuôn mẫu: phong cách, kiểu vẽ, công thức phim, nhạc, khổ, mẫu tiêu đề, hashtag, lịch đăng. Tạo kênh một lần, các phim sau của kênh tự theo khuôn này.

### Kho mẫu

Màn này có hai phần: **Hình động mẫu** để thêm vào phim đang mở, và **Khung phim** để làm tập mới.

#### Hình động mẫu

![Kho hình động mẫu](anh/25-kho-hinh-dong.jpg)

Có 127 hình vẽ bằng mã: ẩn dụ, con số, biểu đồ, chữ, thời gian, trước và sau, vật thể, nền chuyển động, diễn bằng nhân vật.

1. Lọc theo nhóm hoặc gõ tìm ("cân", "đồng hồ", "tuyết"). Rê chuột vào hình để xem chạy. Chọn khổ 9:16, 16:9 hoặc 1:1 để xem trước.
2. Bấm một hình, sửa chữ và số trong hình ở cột phải. Tích "Có người dẫn đứng cạnh hình" nếu muốn có nhân vật.
3. Chọn cách dùng:
   - "Thêm vào phim": chèn thành cảnh mới sau cảnh đang mở.
   - "Thay hình cảnh": đổi hình của cảnh đang mở, giữ nguyên lời.
   - "Dùng làm chuyển cảnh": có ở các hình trước và sau như xé giấy, mực loang, vỡ kính.
   - "Viết phim 3 cảnh": gõ đề tài, Biên kịch viết câu mở, cảnh có hình này và câu chốt. Phim mới thay phim đang mở.

Sau khi thêm, bạn vẫn đổi được hình và chữ ở cột phải màn Dựng phim. Khi viết phim từ một câu, Biên kịch chưa tự chọn các hình này.

#### Khung phim

![Khung phim](anh/16-template-phim.jpg)

Template là bộ khung của một tập phim: thứ tự cảnh, mẫu cảnh, độ dài, bối cảnh, máy quay, chuyển cảnh, số người, ai nói, cùng khổ, phong cách và kiểu vẽ. Template không giữ lời, chữ, tên nhân vật của tập gốc.

**Giải mã một tập phim thành template.** Kéo tệp vào ô trên cùng, hoặc bấm vào ô để chọn tệp:

- Tệp phim của xưởng (`.json`, tải ở nút Phim của tôi): giải mã ngay, không gọi AI.
- Video (MP4, MOV, WebM tới 300 MB): máy cắt cảnh, agent nhìn từng cảnh rồi gán mẫu cảnh, bối cảnh, máy quay. Mất khoảng 20 đến 60 giây. Phim hoạt hình có nền giống nhau giữa các cảnh thì máy tự hạ ngưỡng cắt cảnh để không bỏ sót.
- Nút "Giải mã phim đang mở": lấy luôn phim đang mở ở màn Dựng phim.

**Dùng template.** Chọn template ở cột trái, rồi:

- "Viết theo template": gõ đề tài mới. Biên kịch viết nội dung mới đúng số cảnh và mẫu từng cảnh, xưởng chép khổ, phong cách, máy quay, chuyển cảnh. Phim mới mở ở màn Dựng phim.
- "Mở khung trống": không gọi AI. Ra phim đúng khung, lời và chữ để trong ngoặc vuông chờ điền. "Mở khung, giữ đoàn diễn viên" dùng đoàn diễn viên của phim đang mở.

![Nạp từ repo](anh/17-template-repo.jpg)

**Nạp template từ repo GitHub.** Dán đường dẫn repo hoặc bấm "Nạp" ở danh sách gợi ý. Phần mềm chỉ đọc danh sách cảnh, độ dài, khổ trong các ví dụ của repo, không tải mã hay hình về. Chỉ nhận repo có giấy phép MIT, Apache-2.0, BSD, ISC, CC0; repo khác báo lý do và không nạp. Tệp thử kỹ thuật và bản trình diễn hiệu ứng tự bị bỏ qua. Nguồn và giấy phép của từng template ở [NGUON-TEMPLATE.md](NGUON-TEMPLATE.md).

### Phim nhiều tập

![Phim nhiều tập](anh/03-tuyen-nhan-vat.jpg)

Dàn nhân vật cố định của kênh (ví dụ Chị Mai và shop online) với tính cách, câu cửa miệng, quan hệ. Dây chuyền dùng tuyến này để các tập phim nối tiếp nhau.

### Lời thoại

![Lời thoại](anh/04-kich-ban.jpg)

Toàn bộ lời phim trên một trang: người nói, cảm xúc, chữ trên hình, tốc độ đọc từng cảnh. Sửa trực tiếp, bấm "Agent soát lời cả phim" để AI kiểm lại.

## 4. Sửa phim bằng tay

### Dựng phim

![Dựng phim](anh/05-phong-dung.jpg)

Màn này có bốn vùng:

- Trái: năm tab Cảnh, Vai, Nơi, Đồ, Lời.
- Giữa: khung xem phim. Bấm vào nhân vật, đồ vật, chữ để chọn, kéo để dời chỗ.
- Phải: thông tin của thứ đang chọn. Không chọn gì thì hiện thông tin cảnh.
- Dưới: dòng thời gian có ảnh nhỏ từng cảnh.

**Đổi nét mặt, dáng tay.** Mở tab "Vai", bấm một người để đưa vào cảnh, bấm lần nữa để sửa. Bảng bên phải hiện 20 nét mặt và các dáng tay bằng chính hình nhân vật đó, bấm hình nào phim đổi theo hình đó. Mỗi cảnh tối đa 3 vai.

![Chọn nét mặt và dáng tay](anh/21-chon-net-mat.jpg)

**Đổi bối cảnh.** Mở tab "Nơi", bấm một hình.

![Chọn nơi](anh/22-chon-noi.jpg)

**Thêm đồ vật.** Mở tab "Đồ", bấm một hình, rồi kéo tới chỗ cần đặt. Mỗi cảnh tối đa 6 đồ vật. Chưa có thứ cần tìm thì bấm "Vẽ đồ mới, tìm ảnh thật".

**Nút "Thêm" cạnh nút phát** chứa tốc độ xem, kiểu vẽ nhân vật, màu phụ đề, âm nền, hiệu ứng mở, lưới căn hình, vùng an toàn, lưu ảnh khung.

![Đồ vật và nút Thêm](anh/23-do-vat-nut-them.jpg)

**Máy quay và hiệu ứng.** Bỏ chọn nhân vật, kéo xuống cuối bảng bên phải, mở mục "Máy quay và hiệu ứng" để đổi mẫu cảnh, máy quay, giờ trong ngày, cách chuyển cảnh, cỡ cảnh, góc nền.

**Khổ hình và nhạc.** Mở tab "Cả phim" bên phải để đổi khổ 16:9, 9:16, 1:1, phong cách, cách kể, nhạc nền.

**Dòng thời gian.** Kéo mép phải của một cảnh để đổi độ dài. Có nút Tách, Nhân bản, Xóa, Thêm cảnh.

### Kiểu hình

![Kiểu hình](anh/06-phong-cach.jpg)

20 gói phong cách và 20 chất nét, bảng màu, chữ, cách kể, chiều sâu 2.5D. Bấm một gói để xem ngay trên khung phim.

### Diễn viên

![Diễn viên](anh/07-dien-vien.jpg)

Tạo nhân vật từ mô tả, từ ảnh, từ cả thư mục ảnh, hoặc từ kịch bản. Chỉnh tóc, phụ kiện, quần áo, động tác. Mỗi nhân vật qua cổng chấm thang 10.

### Đồ vật, bối cảnh

![Đồ vật, bối cảnh](anh/08-kho-hinh.jpg)

Đồ vật có sẵn và đồ AI vẽ, bối cảnh, tiêu đề chữ nghệ thuật, chú thích có mũi tên, ảnh thật có giấy phép mở.

### Mẫu cảnh

![Mẫu cảnh](anh/09-cong-thuc.jpg)

40 mẫu cảnh và 10 công thức phim. Có chức năng chép công thức từ video mẫu: chỉ lấy cấu trúc và nhịp, không lấy nội dung.

### Tiếng

![Tiếng](anh/10-phong-thu.jpg)

1. Cột trái: chọn giọng cho từng vai, bấm nút tam giác để nghe thử, hoặc bấm "Tự phân giọng".
2. Bấm "Lồng tiếng". Sửa lời một cảnh thì chỉ cần "Lồng lại" cảnh đó.
3. Bấm "Nghe lại để soát": máy nghe lại bằng Whisper và chỉ ra câu đọc sai.
4. Cột phải: chọn nhạc nền, chỉnh độ to nhạc và tiếng động. Tiếng động và âm nền tự đặt theo cảnh.
5. Mục "Xuất video": chọn cỡ hình, số khung mỗi giây, có in phụ đề hay không, rồi bấm "Xuất MP4". Âm lượng tự đưa về chuẩn -14 LUFS.

## 5. Các màn phụ

### Ghép phim

![Ghép phim](anh/11-movie.jpg)

Ghép nhiều phim ngắn thành một phim dài, mỗi phim con mở bằng một thẻ chương. Phong cách, khổ và giọng theo phim đầu.

### Người thật

![Người thật](anh/12-nhan-vat-flow.jpg)

Soạn sẵn prompt cho từng cảnh để quay bằng Google Flow, và chỗ nhập clip Flow về ghép vào phim.

### Luật cho AI

![Luật cho AI](anh/13-skill.jpg)

Luật nạp cho từng agent (biên kịch, đạo diễn, giám khảo...). Bật, tắt hoặc thêm luật riêng của bạn.

### AI

![AI](anh/14-bo-nao-ai.jpg)

Chọn model và mức nỗ lực cho từng vai, xem nhật ký từng lần gọi AI (model, thời gian, nguồn), cài khóa dự phòng, nạp video mẫu để hiệu chỉnh giám khảo.

### Video đã xong

![Video đã xong](anh/15-xuat-dang.jpg)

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

Không dán khóa vào chat hay vào mã. Sau khi sửa `.env`, tắt và bật lại `npm run dev`. Màn Cài đặt, tab AI, ghi rõ lượt nào chạy bằng nguồn nào.
