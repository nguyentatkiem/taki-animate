# Hướng dẫn sử dụng TAKI Animate

Tài liệu này dành cho người làm phim, không cần biết code. Ảnh chụp từ bản chạy trên máy ngày 22/12/2026, khổ màn hình 1440 x 900.

## Mục lục

1. [Bật phần mềm và các nút chính](#1-bật-phần-mềm)
2. [Làm phim đầu tiên trong 6 bước](#làm-phim-đầu-tiên-trong-6-bước)
3. [Phim ngắn](#2-cách-nhanh-nhất-phim-ngắn) , [phim dài 3 đến 15 phút](#2b-phim-dài-3-đến-15-phút) và [phim 3D](#2c-phim-3d-kể-chuyện)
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
| Làm phim | Phim ngắn, Phim 3D, Phim dài, Kho mẫu, Theo kênh, Phim đang làm |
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

## 2c. Phim 3D kể chuyện

![Phim 3D](anh/26-phim-3d.jpg)

Nhân vật 3D, cắt hình 1 đến 2 giây một lần, cú máy đổi đúng lúc từ được đọc.

### Ba lựa chọn đầu tiên

Bấm "Làm phim mới" là thấy ba thẻ. Bấm thẻ nào thì bảng chọn của thẻ đó mở ngay bên dưới. Thẻ nào cũng có sẵn giá trị hợp nhất, bỏ qua cũng được.

**1. Thể loại** quyết định cách kể, độ dài, khổ hình, nhạc và cách chấm điểm.

| Nhóm | Thể loại |
|---|---|
| Giải thích | Khoa học (chia tiếp 8 nhóm), Mẹo làm được ngay |
| Kể chuyện đời | Hài đời thường, Gia đình, Chuyện làm ăn, Công sở, Học đường |
| Tưởng tượng | Sẽ ra sao nếu, Cổ tích mới, Bí ẩn, Viễn tưởng |

**2. Phong cách** gồm 7 chất hình (Nét vẽ, Khối 3D, Ánh đèn), dáng nhân vật (người thường hoặc đầu tròn trắng) và khổ hình. Làm xong phim vẫn đổi được ở ngăn "Phong cách", không tốn token.

**3. Nhân vật** có 28 người dựng sẵn, chia 5 nhóm. Chọn tối đa 4 người, phim khoa học tối đa 2; người đầu tiên là vai chính. Không chọn thì AI tự nghĩ. Bấm một câu gợi ý thì đoàn vai hợp với câu đó tự vào.

![Chọn nhân vật 3D](anh/27-phim-3d-nhan-vat.jpg)

- "Tạo nhân vật": tự nặn, hình đổi ngay theo từng lựa chọn. Lưu xong nằm ở nhóm "Của tôi".
- "Lấy nhân vật từ phim đã làm": lấy đúng người trong phim cũ sang phim mới.

### Tìm phim đã làm

![Thư viện phim 3D](anh/28-phim-3d-thu-vien.jpg)

Mở màn là thấy ngay các phim, mỗi phim có ảnh bìa và trạng thái: Đang làm, Dừng giữa chừng, Chờ bạn xem, Đã xuất, Điện ảnh. Lọc theo ba nhóm lớn ở hàng trên, chọn một nhóm thì hiện thêm hàng lọc theo thể loại. Ô tìm gõ không dấu cũng được.

### Phim Khoa học: 8 nhóm

| Nhóm | Có gì | Ví dụ câu hỏi |
|---|---|---|
| Cơ thể người | Tim, phổi, ruột, não, mắt, tế bào, răng | Vì sao tim đập cả đời mà không mỏi |
| Đồ dùng trong nhà | Nồi, bình, nhiệt kế, đồng hồ đo, dàn tản nhiệt | Vì sao nồi áp suất nấu nhanh |
| Máy móc và điện | Bánh răng, động cơ, nam châm, pin, mạch | Vì sao quay nam châm mà bóng đèn sáng |
| Lực và dụng cụ | Đòn bẩy, ròng rọc, mặt dốc, con lắc, lực kế, máy ép thủy lực, gương và lăng kính, sóng âm | Vì sao sau mưa có cầu vồng |
| Nhà cửa, công trình | Nhà, tòa nhà, cọc, cần cẩu, tường, lớp đất | Vì sao nhà cao tầng cần cọc |
| Đất trời, thời tiết | Núi lửa, mây, nước, băng, cây | Vì sao núi lửa phun trào |
| Tàu, xe, máy bay | Tàu, máy bay, bánh xe, cánh quạt | Vì sao máy bay nặng trăm tấn mà bay được |
| Vũ trụ | Trái Đất, Mặt Trăng, vệ tinh, tên lửa | Vì sao Mặt Trăng lúc tròn lúc khuyết |

1. Ở thẻ Thể loại chọn Khoa học, chọn nhóm, rồi bấm một câu gợi ý hoặc gõ câu của bạn. Gõ câu thuộc nhóm khác thì máy tự chuyển nhóm.
2. Chọn cách kể: "Chuyện ngắn" (30, 45 giây, có người trong hình) hoặc "Lắp dần mô hình" (1 phút đến 2 phút 30 giây). Câu gợi ý đã chọn sẵn cách hợp nhất.
3. Muốn chắc chắn có thứ gì trên hình thì bấm "Chọn món", tối đa 8 món. Bỏ trống thì AI tự chọn.
4. Bấm "Viết kịch bản". Phụ đề và lời dặn thêm nằm trong "Tùy chỉnh".

Câu gợi ý ghi "Có sẵn kịch bản, không tốn token" thì bấm là dựng được ngay, không gọi AI. Hiện có 18 câu khoa học và 2 truyện Cổ tích mới. Bấm vào, sửa lời theo ý bạn, rồi dựng; số nhân vật đã đi kèm truyện, đổi người thì chọn lại ở thẻ Nhân vật.

**Cụm hình dựng sẵn.** Mười tám cụm có bộ phận gọi được bằng tên, AI không phải tự ghép từ khối: tai trong, tiêu hóa, tuần hoàn, mắt cắt đôi, điều hòa, bình đo nước tràn, mạch điện, cánh máy bay trong gió, và mười dụng cụ vật lý ở mục dưới. Muốn chỉ đúng một bộ phận thì viết mã món bạn đặt ở dòng VẬT rồi tới bộ phận, ví dụ `soi tai nhi` là tô sáng màng nhĩ (món `tai`). Bộ phận cũng làm nóng, lạnh, sáng, rung riêng được: `nong dh dannong` chỉ đỏ dàn nóng, các phần khác giữ màu.

**Máy tự lo chỗ đứng.** Câu nào nói về cụm thì máy đưa cụm lên sân trống, câu khác tự về phòng hay ngoài trời như cũ. Hành khách khai "trên máy bay" được chuyển vào trong thân; người ở giữa trời hoặc giữa biển được kê bục. Máy soát hình báo thêm hai lỗi: cảnh gần như trống, và người đứng sai chỗ.

**Màu và cú quay.** Nóng, lạnh trên bộ phận của cụm chỉ giữ trong câu đang nói rồi về màu gốc; muốn giữ thì thêm chữ `giu` (`nong dh maynen giu`). Món thường như cái nồi vẫn giữ màu. Máy soát báo khi màu ngược kiến thức, ví dụ làm lạnh dàn nóng. Câu nào gọi tới hoặc nhắc tên một bộ phận thì máy tự xen cú quay cận bộ phận đó.

**Dụng cụ vật lý.** Mười cụm tự chuyển động theo công thức thật, bạn chỉ chỉnh bằng `day` (từ 0 tới 1) và bấm chạy bằng `nhap`.

| Mã | `day` chỉnh gì | `nhap` |
|---|---|---|
| `donbay` | 0 kê giữa, 1 kê sát đá, lực tay còn một phần tư | bẩy lên |
| `rongroc` | kéo dây; lực còn một nửa, dây đi gấp đôi | kéo lên xuống |
| `matnghieng` | độ dốc; dưới 0.3 nằm im, 0.5 trượt chậm, 1 lao nhanh | thả trượt lại |
| `conlac` | chiều dài dây; mức 1 dài gấp bốn mức 0 nên mỗi lượt lâu gấp đôi | thả lắc, tắt dần |
| `lucke` | sức hút; 1 Trái Đất, 0.38 Sao Hỏa, 0.17 Mặt Trăng, 0 không trọng lượng | quả cân nhún |
| `thuyluc` | ấn pít tông nhỏ; lực lên gấp bốn, đi ngắn bốn lần | bơm nhiều nhịp |
| `quanghoc` | góc gương; `an x langkinh` thì tia giữ màu trắng | |
| `songam` | tốc độ xe; gợn sóng dồn phía trước, giãn phía sau | |
| `cole` | chỗ cầm cờ lê; 0 tận đầu cán ấn nhẹ, 1 sát con ốc phải ấn mạnh gấp bốn | vặn ốc |
| `canhcua` | chỗ đẩy cửa; 0 ở tay nắm, 1 sát bản lề phải đẩy mạnh gấp bốn | cửa mở ra khép vào |

Thêm hai món đi cùng nhóm này: `duongdeo` (sườn núi có đường đèo, xe tự chạy lên) và `cauvong` (cầu vồng trên trời).

**Người dùng tay với đồ vật.** Viết `lam <người> <động tác> <món>`: `giu` cầm, `nang` cúi nâng lên, `tha` thả rơi, `day` đẩy, `keo` kéo, `ngo` cúi nhìn. Người tự bước tới món. Đẩy, kéo thêm được quãng đường (`lam an day thung 1`), thả thêm được sức hút (`lam an tha bong 0.17` rơi chậm như ở Mặt Trăng). Với cụm hình thì người chỉ làm dáng, cụm không dời chỗ.

Người có lệnh `lam` thì đứng ngay cạnh cụm trong khung hình. Ô tô, xe máy tự quay đầu về hướng chạy.

Giới hạn: bản Điện ảnh chưa có mười cụm này.

**Lời khớp hình.** Trong cảnh biển, lời nói một món chìm, lún hay nổi lại mà thiếu lệnh thì máy tự thêm; món nghiêng và món đứng thẳng lại cũng vậy ở mọi cảnh. Câu hỏi, câu giả định, câu phủ định thì máy để yên. Chỗ không chắc (rơi xuống, bay lên, nổ tung) chỉ được nhắc ở mục "Gợi ý cho hình". Mục này cũng nhắc khi phim thiếu người hoặc đứng một cảnh quá 35 giây. Gợi ý không chặn xuất phim và không trừ điểm.

**Vỏ đặc.** Tàu, nhà, xe, tên lửa chỉ trong suốt ở câu nói tới món bên trong, hoặc 5 giây sau lệnh `cat`. `xoay tau 0` là đứng thẳng lại, `to tau 1` là về cỡ cũ.

**Giữ điểm khi sửa hình.** Sửa lệnh hình mà không đổi lời, nhãn thì điểm cũ được giữ, tính so với đúng bản đã chấm. Đổi quá một phần tư số câu, hoặc bản sửa sinh lỗi mới, thì phải chấm lại. Chưa có điểm hoặc dưới 85 mà xuất thì phim mang nhãn Bản nháp.

### Hai cách làm

**AI viết từ một câu.** Chọn thể loại, gõ đề tài, bấm "Viết kịch bản". AI chỉ viết lời; cú máy, nét mặt, đồ vật, nhạc, tiếng động do máy tự đặt. Giám khảo chấm thang 100, dưới 85 thì AI sửa đúng những dòng bị chê, tối đa 3 lần.

**Tôi có sẵn bài, không tốn token.** Dán truyện viết thường, không cần khuôn. Lời thoại ghi "Tên: câu nói". Máy tự chia cảnh theo nơi chốn và giờ giấc bạn nhắc tới:

```
Lọ tiền của mẹ
Tối hôm đó mình ngồi đếm tiền trong cửa hàng.
Chồng: Tiền đi đâu hết rồi?
Mình mở sổ ra, chết lặng.
```

Sau đó xem lưới ảnh rồi bấm "Lồng tiếng và xuất". Bước này chạy trên máy, không gọi AI. Muốn sửa thì mở "Kịch bản" sửa thẳng chữ (không tốn token) hoặc ghi góp ý cho AI. Muốn làm nhiều phần: tích "Đây là phần 1" khi tạo, xong bấm "Việc khác", "Viết phần tiếp".

### Chất hình

Có 7 chất: hoạt hình, đất sét, nhựa bóng, truyện tranh, giấy cắt, neon, điện ảnh khối mềm (bóng mềm, phông xa mờ, hợp phim khoa học ngắn). Chọn lúc tạo phim, hoặc mở phim đã có rồi chọn ở ngăn "Chất hình" bên phải. Đổi chất không tốn token, lời và tiếng giữ nguyên, chỉ cần xuất lại.

### Xuất điện ảnh (phim Khoa học)

Nút "Xuất bản điện ảnh" dựng lại cả phim bằng Blender: da, tóc từng sợi, ánh sáng, nội tạng như phim 3D. Lời, tiếng, phụ đề dùng lại từ bản đã lồng, không tốn token. Bản xuất nhanh vẫn giữ để xem trước.

- Cần cài Blender (bản 5 trở lên) từ blender.org. Máy tự tìm, hoặc đặt biến `BLENDER` trỏ tới tệp chạy.
- Đo thật trên máy M5 Pro: phim 26 giây dựng 18 phút. Máy bận việc đồ họa khác thì lâu hơn. Bấm Dừng rồi Chạy tiếp thì không mất khung đã dựng.
- Kho điện ảnh hiện có: 3 nhân vật ngồi phòng họp, phổi và lồng ngực, tai, họng. Khổ dọc, tối đa 45 giây. Phim dùng món khác thì nút mờ đi và ghi rõ còn thiếu món nào.

### Kiểu Khoa học

Cả phim là một mô hình. Mỗi câu lắp thêm một món, hoặc cho nó hỏng rồi sửa. AI chỉ gọi tên món và việc xảy ra; máy tự dựng khối, nối ống, đặt góc quay, gắn nhãn, chọn nhạc.

Ba cách bắt đầu:

1. Để AI viết: gõ câu hỏi "Vì sao...". Cũng qua giám khảo như hai kiểu kia.
2. Bấm câu gợi ý có ghi "Có sẵn kịch bản", sửa rồi dựng. Không tốn token.
3. Dán đoạn giải thích viết thường. Không tốn token, hình đơn giản hơn vì máy chỉ nhặt danh từ thành món.

Khuôn kịch bản, sửa tay được:

```
NỀN: ban
VẬT noi | noi | 0,0.5 | 1.9x1.5x1.9 | #C9CFD9 | nồi thường
VẬT vanx | van | trên noi | 0.4x0.5x0.4
dan: Hơi ép càng lúc càng mạnh. | rung noi; nong noi | S: QUÁ ÁP
dan: Nên phải có một cái van. | roi vanx | N: VAN XẢ
```

`N:` là nhãn món mới, `S:` là sự cố, hiện màu đỏ. Hình và tên từng món xem ở "Chọn món" lúc tạo phim.

**Kiểm lại trước khi đăng:** mục này bên phải liệt kê các con số, khẳng định cần tra lại. AI có thể sai kiến thức, giám khảo cũng là AI. Bấm "Tra nguồn các ý này": máy đọc Wikipedia và trang web rồi đối chiếu, mỗi ý kèm đường dẫn. Xanh là có nguồn, đỏ là chưa có nguồn hoặc nguồn nói khác. Tốn khoảng 4 đến 6,5 nghìn token mỗi phim. Đỏ không có nghĩa là sai, nhưng bạn cần tự kiểm trước khi đăng.

**Máy soát hình:** dựng xong là máy tự nhìn lại từng cú, món đang nói tới bị che, quá nhỏ hay nằm dưới chữ thì đổi góc hoặc làm mờ món đứng chắn. Chỗ không cứu được ghi rõ ở giây thứ mấy. Không tốn token. Máy còn báo khi người có lệnh làm mà không hiện trên hình, khi xe chạy xuyên qua người, và khi năm cú liền quay một món cùng một cỡ. Cú thứ ba giống nhau thì máy tự đổi góc.

**Điểm kịch bản không phải điểm hình.** Giám khảo chỉ đọc chữ, được cho biết cụm hình trông ra sao nhưng không nhìn thấy phim. Đo ngày 01/01/2027: một phim 92 điểm vẫn có rãnh lốp vẽ thành cái vòng lơ lửng. Luôn xem lưới ảnh trước khi xuất.

**AI chỉ nhận phần kho hợp đề tài.** Máy đoán nhóm từ đề tài rồi gửi món của nhóm đó, cụm hợp đề tài và món bạn ghim; món khác chỉ gửi mã. Không đoán được nhóm thì gửi cả kho. Nhờ vậy lời dặn ngắn đi khoảng 35 đến 40%, nhưng tổng token mỗi phim chưa giảm rõ vì phần lớn nằm ở chữ AI viết ra và số vòng sửa.

### Phim khoa học ngắn, dưới 50 giây

Chọn độ dài 30 giây. Khuôn khác bản dài: vào thẳng chuyện lạ, gần như câu nào cũng có người với nét mặt rõ, xen cảnh nhìn vào bên trong, phụ đề 1 đến 3 chữ, câu cuối nối ngược về câu đầu để phim chạy vòng.

Lệnh hay dùng cho khuôn này:

| Lệnh | Hình ra |
|---|---|
| `lao phoi` | Máy lao xuyên vào món nằm bên trong người hoặc máy |
| `soi phoi` | Món đó sáng lên, các món khác tối đi 3 giây |
| `chum phoi` | Mũi tên vàng đứt nét chụm vào từ mọi phía |
| `dem hop 30` | Xếp dần thành đống 30 cái để thấy số lượng |
| `cam ban soc` | Đổi nét mặt: vui, cuoi, lo, buon, khoc, ngac, soc, so, tuc, nghingo, met |
| `lam ban bung` | Đổi dáng: ôm bụng, `om` ôm đầu, `bit` bịt miệng mũi, `chay`, `nhay`, `nga` |
| `nhin ban mat` | Cận khuôn mặt |
| `nen cothe` | Vào hẳn trong cơ thể; món không nhắc tới tự biến đi |

Nhãn viết "NGÀY 30" thì hiện tờ lịch lật tới ngày 30. Nhãn có số từ 10 trở lên thì số chạy tăng dần.

### Kho dùng được

- 40 bối cảnh, có Shop quần áo và Lớp đào tạo AI: mở "Chọn bối cảnh" để xem ảnh và chọn. Không chọn thì AI tự chọn.
- Khuôn mặt, mắt, dáng người, râu: máy tự chia để các vai không giống nhau. Muốn chỉ định thì tả trong mô tả vai.
- 11 trang phục: áo polo dài tay, áo dài, blouse trắng, đồng phục học sinh, áo bà ba, hoodie, đồ bảo hộ, đồ ngủ, đồ thể thao, quần yếm, vest. Ghi trong mô tả vai là máy hiểu.
- 57 đồ vật và con vật: nhắc tên trong lời là hiện ra, ví dụ "con mèo", "bó hoa", "hợp đồng".
- 15 hiệu ứng và 8 kiểu trời, 14 bài nhạc, 12 tiếng động hoạt hình mới: máy tự đặt theo cảm xúc.

![Chọn bối cảnh 3D](anh/29-phim-3d-noi.jpg)

### Hội thoại, diễn xuất và chuyển cảnh

Áp dụng cho phim Đời thường và Đầu tròn, không tốn thêm token. Phim Khoa học giữ nhịp cũ.

- **Nhịp thoại theo cảm xúc.** Câu gắt đáp gần như tức thì, câu buồn ngập ngừng, sau dấu ba chấm có khoảng lặng. Giọng đọc nhanh chậm, to nhỏ theo chữ ghi trong ngoặc.
- **Ghi cả việc đang làm.** Thêm sau dấu phẩy: `lan (tức, tiến lại): Ba lần rồi đấy!`. Máy hiểu: bước vào, bỏ đi, tiến lại, lùi lại, quay lưng, vỗ vai, bắt tay, đưa cho. Bắt tay và đưa đồ thì người kia tự đáp lại.
- **Người nghe cũng diễn.** Mắt và đầu chuyển sang người đang nói, gật khi dứt câu, giữ dáng tới động tác sau chứ không bật về đứng thẳng.
- **Máy quay trôi liền.** Nhiều cú được nối bằng máy lướt hoặc lia thay vì cắt.
- **Chuyển cảnh tự chọn:** đổi chỗ thì Lia nhanh hoặc Phóng qua, sang hôm khác thì Mờ dần, sang đêm thì Tối dần, nhớ lại chuyện cũ thì Nháy sáng. Cùng chỗ, cùng lúc thì cắt thẳng.

**Hình của nhân vật và bối cảnh** cũng tự có, không cần bật: tóc có sợi và vòng bóng, da ửng ấm ở ranh sáng tối, áo có nếp, tròng mắt có màu. Ban ngày trong nhà có bóng khung cửa và cành lá hắt lên tường sau lưng nhân vật. Cây có tán lá thật.

**Tạo hình từng người** khác nhau sẵn: 8 khuôn mặt, 6 kiểu mũi, khoảng cách mắt, cỡ mắt, bề rộng miệng, màu tròng. Tóc ngắn, undercut, vuốt ngược, mái lệch, tóc dựng, tóc tém dựng từ từng lọn riêng; tóc dài rẽ ngôi hở trán; tóc dài và tóc bob trễ sau đầu rồi lắc theo. Muốn chọn tay thì ghi trong dòng vai, ví dụ `tóc=vuot, khuôn=dai, mắt=motmi`.

**Làm nhân vật giống một người thật** (chính bạn, hoặc người đã đồng ý). Mở "Nhân vật", bấm "Tạo nhân vật", chọn kiểu tóc, khuôn mặt, mắt, kính, màu áo, màu quần. Muốn sát hơn nữa thì thêm mục `nét` trong dòng vai, mỗi số từ 0 đến 200, 100 là mức thường: `nét=xa:115/to:90/mieng:105/mui:2`. Các mã theo phần trăm: `xa` khoảng cách mắt, `to` cỡ mắt, `cao` mắt cao thấp, `mieng` bề rộng miệng, `moi` độ hồng môi, `rau` bóng râu cạo, `tai` độ vểnh tai, `than` bề ngang người. Các mã chọn kiểu: `mui` 0 đến 6, `may` 0 đến 2, `con` màu tròng 0 đến 2, `dam` nốt ruồi 0 đến 3, `dh` đồng hồ 0 hoặc 1. Riêng `ha` hạ mũi và miệng, thử từ 10 đến 30. Lưu một lần, đổi trang phục và phụ kiện là ra nghề khác mà mặt vẫn giữ nguyên. Kính đeo được cùng lúc với mũ.

**Giọng riêng cho nhân vật.** Đặt một tệp ghi âm sạch dài 3 đến 10 giây vào `du-lieu/giong-rieng/`, tên tệp là tên giọng, ví dụ `Giọng của tôi.wav`. Mở "Sửa nhân vật", chọn ở ô "Giọng đọc". Trong kịch bản thì ghi `giọng=Giọng của tôi` ở dòng VAI. Chỉ dùng giọng của chính bạn hoặc người đã đồng ý. Tệp giọng không đưa lên GitHub.

**Cảnh đông người:** thêm chữ `dong` sau tên bối cảnh, ví dụ `CẢNH shopao ngay dong | hanh; ly`.

**Bàn tay và dáng đứng** cũng tự khác nhau: mỗi người giữ một trong năm dáng chờ (thả lỏng, một tay chống hông, hai tay nắm trước bụng, hai tay sau lưng, vịn khuỷu tay) suốt phim. Lúc nói mà kịch bản không ghi tay, phần mềm tự đổi cử chỉ theo nhịp. Ghi động tác tay trong ngoặc, ví dụ `hung (tức, khoanh tay)`, thì phần mềm làm đúng theo đó.

Phim đã làm trước đây: bấm xuất lại là có diễn xuất, máy quay và khoảng nghỉ mới. Muốn có cả chuyển cảnh và giọng theo cảm xúc thì lưu lại kịch bản để dựng lại; máy sẽ đọc lại các câu đổi tốc độ.

### Muốn tự đặt cú máy

Chữ trong ngoặc vuông là cú máy, đặt ngay trước từ mà hình đổi. Chỗ nào bạn đã ghi thì máy giữ nguyên:

```
VAI hien | Hiền | nữ 34 tuổi, chủ shop | trang phục=aodai | áo=#EF5B8C
CẢNH shop dem mua | hien buon buong ngoi lo | NHÃN Cuối tháng | MÀN Còn lại: Hộp=2 triệu; Lãi=900 nghìn
dan (buồn): [toan] Mình bán bốn mươi đơn một ngày, [vat lo] cuối tháng còn [can hien soc om xthan] chín trăm nghìn.
```

Hiệu ứng bắt đầu bằng chữ x: xrung, xchop, xtia, xthan, xhoi, xtien, xtim, xgiay, xsao, xkhoi, xtoi, xset, xngu, xhoitu, xsong. Trời ghi sau tên cảnh: mua, giong, tuyet, larung, hoaroi, suong, domdom, nang.

Model viết phim 3D mặc định là Sonnet, đổi ở màn cài đặt AI, mục "Biên kịch phim 3D". Kịch bản dưới 85 điểm vẫn xuất được để xem, tên phim bắt đầu bằng "Bản nháp".

## 3. Làm phim theo dây chuyền

### Phim đang làm

![Phim đang làm](anh/01-dieu-phoi-ai.jpg)

Dây chuyền 10 trạm: săn đề tài, tra cứu, biên kịch, soát sự thật, đạo diễn, diễn viên và đồ vật, ảnh thật, lồng tiếng, dựng và chấm phim, đóng gói. Chọn kênh, đưa đề tài, chọn chạy thẳng hoặc dừng ở 2 điểm chờ duyệt. Mỗi trạm hiện kết quả, điểm, và nút chạy lại riêng trạm đó.

### Theo kênh

![Theo kênh](anh/02-kenh.jpg)

Mỗi kênh là một khuôn mẫu: phong cách, kiểu vẽ, công thức phim, nhạc, khổ, mẫu tiêu đề, hashtag, lịch đăng. Tạo kênh một lần, các phim sau của kênh tự theo khuôn này.

### Kho mẫu

Màn này có bốn ô ở đầu trang: **Giải mã Video Sâu**, **YouTube**, **Hình động mẫu** để thêm vào phim đang mở, và **Khung phim** để làm tập mới. Dưới đây là cách dùng hai ô sau.

#### Hình động mẫu

![Kho hình động mẫu](anh/25-kho-hinh-dong.jpg)

Có 133 hình vẽ bằng mã: ẩn dụ, con số, biểu đồ, chữ, thời gian, trước và sau, vật thể, nền chuyển động, diễn bằng nhân vật.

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

## Ánh sáng và máy quay tự theo câu chuyện

Phim 3D tự làm bốn việc sau, không tốn thêm token:

- Nét mặt buồn, sợ, tức thì nền tối và lạnh dần; vui thì sáng và ấm lên. Ba chất hình Truyện tranh, Giấy cắt và Neon giữ bảng màu riêng.
- Cú cận đồ vật đặt món đồ ngay trong bối cảnh của cảnh, người mờ phía sau.
- Sang nơi mới, máy chèn một nhịp ngắn thấy trọn nơi chốn. Muốn tự đặt thì ghi `[noi an vui]`.
- Câu buồn được giữ máy lâu hơn câu thường.

## Đèn theo giờ

Ghi giờ ở dòng CẢNH (`ngay`, `sang`, `hoanghon`, `dem`) là phim tự đổi cả bộ đèn, không tốn token:

- Sáng: nắng thấp, trong và hơi vàng. Ngày: sáng đều, màu trung tính.
- Chiều: nắng cam xiên thấp, bóng ngả tím; ngoài trời thì nắng ở sau lưng người.
- Đêm trong nhà: phòng tối xanh, đèn vàng rọi vào người. Đêm ngoài trời: trăng sau lưng, cửa sổ sáng đèn.

Muốn phim bớt đều màu, hãy cho câu chuyện đi qua ít nhất hai giờ khác nhau. Ba chất hình Truyện tranh, Giấy cắt và Neon giữ cách chiếu riêng. Bộ số nằm ở `lib/ba-chieu/den.ts`.

## Màu bối cảnh

Nền bối cảnh giữ màu trầm để người và đồ vật nổi lên. Gỗ, đất, kem được tự làm dịu (`lib/ba-chieu/mau-nen.ts`); mỗi phòng có một sắc tường nhạt riêng: quán kem, bếp xanh trời, phòng khách xanh ngọc, tiệm quần áo tím nhạt. Khi thêm bối cảnh mới, cứ ghi màu bình thường, máy tự làm dịu. Màu nhấn thật tươi như bảng hiệu vàng, kệ cam thì giữ nguyên.

## Nhịp máy

Mỗi cú máy giữ khoảng 2 giây, lúc buồn giữ lâu hơn. Trong lúc đó nhân vật vẫn đổi nét mặt và tay đúng lời. Máy cắt ngay khi có đồ vật cận, màn hình điện thoại, tin sốc, hoặc cận mặt lúc buồn. Ba giây đầu phim vẫn cắt nhanh để giữ người xem. Bạn không phải ghi gì thêm trong kịch bản. Muốn chỉnh, sửa `GIU` và `TRAN` trong `lib/ba-chieu/dao-dien.ts`.
