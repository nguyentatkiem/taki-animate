// Kịch bản khoa học tự viết sẵn: bấm là dựng, không tốn token. Cũng là bài thử của bàn dựng mô hình.
export const MAU_KH: { ten: string; /** giây gần đúng */ giay?: number; kb: string }[] = [
  { ten: 'Vì sao nồi áp suất nấu nhanh', kb: `TÊN: Vì sao nồi áp suất hầm xương nhanh thế
CAPTION: Cùng một bếp, cùng nồi xương, sao nồi áp suất xong trước? Bí mật nằm ở một giới hạn của nước. Nhà bạn dùng nồi nào? #khoahoc #giaithich #noiapsuat
KIỂM: nước trong nồi áp suất gia dụng sôi ở khoảng 120 độ khi áp suất gần gấp đôi khí quyển; thời gian nấu giảm bao nhiêu tùy món và tùy nồi
NỀN: ban
VẬT bep | lua | 0,0 | 1.6x0.6x0.8
VẬT kieng | vong | 0,0.5 | 1.7x0.1x1.7 | #39414F
VẬT noi | noi | trên kieng | 1.9x1.5x1.9 | #C9CFD9 | nồi thường
VẬT nhiet | nhietke | 1.75,0.2 | 0.3x2.2x0.3 | | nhiệt độ
VẬT hoi | may | trên noi 0,0.3 | 1.5x0.7x0.6
VẬT khoa | vong | trên kieng 0,1.08 | 2.05x0.16x2.05 | #E8502F | khóa nắp
VẬT gioang | vong | trên kieng 0,0.98 | 1.98x0.1x1.98 | #2FA86A | gioăng cao su
VẬT dong | dongho | -1.75,0.9 | 1x1x0.2 | | áp suất
VẬT vanx | van | trên noi | 0.42x0.5x0.36 | #F2B705 | van xả
VẬT chot | bulong | trên noi 0.5,-0.36 | 0.22x0.4x0.22 | #D8262C | van an toàn
dan: Cùng một bếp lửa, sao nồi áp suất hầm xương nhanh hơn hẳn? | nhin noi
dan: Câu trả lời nằm ở một giới hạn của nước. | nhin noi gan; cat noi
dan: Bắc nồi thường lên bếp. Nhiệt độ tăng dần. | hien nhiet; day nhiet 0.7; nong noi | N: NỒI THƯỜNG
dan: Đến một trăm độ, nước sôi, rồi dừng ở đó. | nhin nhiet gan | S: KẸT Ở 100 ĐỘ
dan: Bạn vặn lửa to hơn, nước vẫn không nóng thêm. | to bep 1.3; rung bep; nhin bep gan
dan: Vì phần nhiệt thừa đã theo hơi nước bay đi mất. | hien hoi; chay noi; di hoi 0,0.8 | S: HƠI MANG NHIỆT ĐI
dan: Vậy thì đậy kín lại, đừng cho hơi thoát. | an hoi; tat noi; roi khoa | N: KHÓA NẮP
dan: Nhưng hơi vẫn rít qua khe hở giữa nắp và nồi. | chay noi; rung noi; nhin khoa gan | S: XÌ HƠI
dan: Thêm một vòng cao su, càng ép càng kín. | tat noi; hien gioang; nhin gioang gan | N: GIOĂNG CAO SU
dan: Giờ hơi nước bị nhốt, chen nhau ngày một đông. | hien dong; day dong 0.6; nhap noi
dan: Nó đè xuống mặt nước, như bàn tay ấn lên nắp. | nhin noi gan; chi noi hơi đè xuống
dan: Nước bị đè thì khó sôi, nên cứ thế nóng tiếp. | day nhiet 0.9; nhin nhiet
dan: Lên tới khoảng một trăm hai mươi độ. | nhin nhiet gan | N: KHOẢNG 120 ĐỘ
dan: Xương nhừ nhanh là nhờ hai mươi độ thêm ấy. | nhin noi xa
dan: Nhưng cứ đun mãi, hơi ép càng lúc càng mạnh. | day dong 1; rung noi; nong noi; sac | S: QUÁ ÁP
dan: Nên phải có một cái van, đủ nặng để giữ hơi. | tat noi; roi vanx | N: VAN XẢ
dan: Hơi mạnh quá mức, nó đội van lên, xì bớt ra. | chay vanx; rung vanx; day dong 0.6; nhin vanx gan
dan: Nếu van kẹt thì còn một chốt nữa sẽ tự mở. | tat vanx; roi chot; nhin chot gan | N: VAN AN TOÀN
dan: Giờ thì đủ bộ: khóa, gioăng, van xả, van an toàn. | nhin noi xa; nhap noi; chay vanx
dan: Nồi áp suất không nóng hơn nhờ lửa, mà nhờ nhốt hơi. | nhin noi vua
dan: Nhớ xả hết hơi rồi mới mở nắp nhé. | an bep; tat vanx; tat noi; day dong 0; lanh noi
dan: Nhà bạn hầm xương bằng nồi nào? | nhin noi xa` },
  { ten: 'Vì sao nhà cao tầng cần cọc', kb: `TÊN: Đất mềm thế, sao nhà cao tầng không lún
CAPTION: Tòa nhà nặng nghìn tấn đứng trên đất mềm như bánh. Vậy cái gì giữ nó? Nhà bạn có bao giờ bị nứt vì lún chưa? #khoahoc #xaydung #giaithich
KIỂM: chiều sâu cọc tùy địa chất từng nơi, phim chỉ nói nguyên lý; nhà thật còn cần khảo sát và tính toán của kỹ sư
NỀN: dat
VẬT nha | toanha | 0,0 | 1.7x3.4x1.4 | #E7D3B5 | tòa nhà
VẬT dat | lop | 0,-2.3 | 7x2.2x0.5 | #B98552 | đất mềm
VẬT da | lop | 0,-4 | 7x1.6x0.6 | #7C8494 | tầng đá cứng
VẬT xop | tam | -2.6,0 | 1.3x0.3x0.8 | #F2C94C | miếng bọt biển
VẬT be | tam | 0,-0.3,0.75 | 3.4x0.32x1 | #C3C8D1 | đài móng
VẬT c1 | cot | -1.2,-2.7,1 | 0.24x2.5x0.24 | #D9D3C6
VẬT c2 | cot | -0.4,-2.7,1 | 0.24x2.5x0.24 | #D9D3C6 | cọc bê tông
VẬT c3 | cot | 0.4,-2.7,1 | 0.24x2.5x0.24 | #D9D3C6
VẬT c4 | cot | 1.2,-2.7,1 | 0.24x2.5x0.24 | #D9D3C6
VẬT cau | cancau | 3,0 | 1.8x2.6x0.8
dan: Tòa nhà nặng nghìn tấn, đứng trên nền đất mềm. Sao nó không lún? | hien nha
dan: Thử đặt thẳng nó xuống đất xem sao. | roi nha; sac | N: ĐẶT THẲNG XUỐNG
dan: Đất mềm bị ép, giống miếng bọt biển đè tay lên. | hien xop; nhap xop; nhin xop gan
dan: Bên nào mềm hơn thì lún nhiều hơn, tòa nhà nghiêng đi. | an xop; xoay nha -9; di nha 0,-0.25 | S: LÚN LỆCH
dan: Dựng thẳng lại, rồi lót một tấm bê tông thật rộng. | xoay nha 9; di nha 0,0.25; hien be | N: ĐÀI MÓNG
dan: Sức nặng được trải ra, đất đỡ bị ép hơn. | nhin be gan; chi be trải đều sức nặng
dan: Nhưng nhà càng cao, cả tấm móng vẫn từ từ chìm. | di nha 0,-0.3; di be 0,-0.3; to nha 1.1 | S: VẪN LÚN
dan: Muốn đứng yên thì phải tìm chỗ cứng để tựa. | nhin da gan; hien da | N: TẦNG ĐÁ CỨNG
dan: Tầng cứng ấy nằm sâu tít bên dưới lớp đất mềm. | hien dat; chi dat đất mềm; nhin da xa
dan: Nên người ta đưa cần cẩu tới, đóng cọc xuống. | hien cau; di nha 0,0.3; di be 0,0.3; roi c1; sac
dan: Từng cây cọc xuyên qua đất mềm, chạm tới đá. | sac; roi c2; roi c3; roi c4; nhin c2 | N: CỌC BÊ TÔNG
dan: Giờ sức nặng đi từ nhà, qua cọc, xuống thẳng tầng đá. | nhin c3 gan; mau c1 #FF7A1F; mau c2 #FF7A1F; mau c3 #FF7A1F; mau c4 #FF7A1F
dan: Đất mềm xung quanh còn ôm chặt lấy thân cọc. | nhin c1 gan; chi c1 đất ôm cọc
dan: Tòa nhà không đứng trên đất. Nó đứng trên tầng đá. | an cau; nhin nha xa
dan: Nhà bạn đã bao giờ bị nứt tường vì lún chưa? | nhin nha xa` },
  { ten: 'Vì sao tai bị ù khi máy bay cất cánh', giay: 30, kb: `TÊN: Máy bay vừa lên, tai bạn bỗng ù đặc
CAPTION: Một tấm màng mỏng đang bị đẩy phồng trong tai bạn. Nuốt một cái là xong, và đây là lý do. #khoahoc #cothe #maybay #giaithich
KIỂM: áp suất trong khoang khách giảm khi máy bay lên cao; vòi nhĩ mở ra khi nuốt hoặc ngáp; lúc hạ cánh áp suất tăng lại nên màng nhĩ bị ép vào trong; đang viêm mũi, viêm tai thì nên hỏi bác sĩ trước khi bay
NỀN: troi
VẬT mb | maybay | 0,0.4 | 7x2.6x2.6 | #F4F6FA
VẬT ban | nguoi | trong mb -0.4,0 | 0.8x2x0.6 | #2F7FD6
VẬT tai | tai | 0,0.4 | 3.4x2.4x0.8
dan: Máy bay vừa cất cánh, hai tai bạn ù đặc. | nhin ban gan; lam ban duitai; cam ban lo
dan: Bạn dụi mãi, tiếng động vẫn xa như dưới nước. | nhin ban mat; lam ban duitai; cam ban nghingo
dan: Cuối ống tai có một tấm màng mỏng. | nen cothe; day tai 0.5; soi tai nhi; chi tai nhi | N: MÀNG NHĨ
dan: Sau nó là khoang kín, còn giữ khí từ mặt đất. | nhin tai khoang; chi tai khoang tai giữa
dan: Máy bay càng lên cao, khí trong khoang loãng dần. | nen troi; di mb 0,1.2; cam ban ngac
dan: Khí trong tai giờ đặc hơn bên ngoài, đẩy màng phồng ra. | nen cothe; day tai 1; nhin tai nhi
dan: Màng căng quá thì rung kém, tiếng nào cũng nhòe. | rung tai; soi tai nhi | N: Ù TAI
dan: Bạn nuốt nước bọt. | nen troi; tat tai; lam ban nuot; nhin ban gan
dan: Một ống nhỏ hé mở, khí thừa thoát xuống họng. | nen cothe; nhap tai; chay tai; nhin tai voi; chi tai voi
dan: Bụp. Tai nghe rõ hẳn, bạn ngủ ngon lành. | nen troi; tat tai; cam ban cuoi; nhin ban gan
dan: Nhưng ngủ thì ít nuốt, ống nhỏ khép chặt. | nen cothe; day tai 0.5; soi tai voi; nhin tai voi
dan: Máy bay hạ cánh, khí ngoài đặc lại, ép màng lõm vào. | day tai 0; nhin tai nhi; chum tai | S: ÉP NGƯỢC
dan: Bạn choàng tỉnh, tai đau nhói. | nen troi; cam ban so; lam ban duitai; nhin ban mat
dan: Ngáp thật to, khí lùa ngược lên, tai lại thông. | nen cothe; nhap tai; chay tai nguoc; day tai 0.5; nhin tai voi
dan: Bạn thở phào, cho tới chuyến sau, khi | nen troi; tat tai; cam ban cuoi; nhin ban gan` },
  { ten: 'Vì sao bụng kêu giữa phòng họp dù bạn không đói', giay: 30, kb: `TÊN: Bụng réo giữa phòng họp, ai đang dọn nhà trong đó
CAPTION: Tiếng ùng ục chưa chắc là đói. Đó có thể là lúc ruột đang quét dọn. #khoahoc #cothe #tieuhoa #giaithich
KIỂM: khi bụng rỗng, dạ dày và ruột có đợt co bóp dọn dẹp lặp lại sau khoảng một tiếng rưỡi đến hai tiếng; tiếng kêu do hơi và dịch bị đẩy qua; đau bụng kéo dài thì cần đi khám
NỀN: phonghop
VẬT ban | nguoi | -0.9,0 | 1x2.6x0.8 | #2F7FD6
VẬT sep | nguoi | 1.1,0 | 1x2.6x0.8 | #F2994A
VẬT bung | tieuhoa | 0,0.1 | 2.6x3.4x0.7
VẬT banh | banhmi | phải ban 0,1.3 | 0.5x0.3x0.3
dan: Cả phòng họp im phắc, bụng bạn réo thật to. | lam ban bung; cam ban soc; rung ban; nhin ban gan
dan: Sếp dừng nói, quay sang nhìn. Sếp ăn sáng từ sáu giờ. | nhin sep gan; cam sep nghingo; lam sep khoanh
dan: Mới mười giờ, bạn chưa thấy đói. | cam ban lo; lam ban xoabung; nhin ban
dan: Nhưng bữa sáng đã rời dạ dày gần hết. | nen cothe; day bung 0.1; soi bung daday | N: DẠ DÀY GẦN RỖNG
dan: Hết việc, dạ dày và ruột quay sang tự quét dọn. | nhap bung; nhin bung daday
dan: Từng đợt sóng siết lại, dồn vụn thức ăn xuống dưới. | chay bung #C98A3B; chi bung ruotnon; nhin bung vua
dan: Lẫn trong đó có cả hơi bạn nuốt vào. | chay bung #BFE9FF; nhin bung ruotnon
dan: Ruột siết lại, ép hơi lẫn dịch chạy qua, sủi thành tiếng. | soi bung ruotnon; rung bung; nhin bung ruotnon | N: ÙNG ỤC
dan: Bạn ôm chặt bụng, nó vẫn réo. | nen phonghop; tat bung; lam ban bung; cam ban so; nhin ban mat
dan: Bên trong, ruột rỗng nhiều hơi nên tiếng càng rõ. | nen cothe; nhap bung; cat bung; lao bung ruotnon; soi bung ruotnon | N: BỤNG RỖNG = NHIỀU HƠI
dan: Bạn lén cắn miếng bánh. Ruột chuyển sang tiêu hóa bánh, đợt dọn tạm dừng. | nen phonghop; tat bung; hien banh; lam ban bit; cam ban nghingo; nhin ban gan
dan: Đúng lúc ấy, bụng sếp réo còn to hơn. | lam sep bung; cam sep soc; rung sep; nhin sep gan | N: ĐẾN LƯỢT SẾP
dan: Hai tiếng sau, miếng bánh trôi hết, và | an banh; tat sep; cam ban ngac; lam ban xoabung; nhin ban` },
  { ten: 'Vì sao ngồi lâu đứng dậy bỗng hoa mắt', giay: 30, kb: `TÊN: Bật dậy một cái, trời đất tối sầm
CAPTION: Trong một nhịp thở, máu của bạn chạy nhầm chỗ. Cơ thể sửa lại nhanh thế nào? #khoahoc #cothe #timmach #giaithich
KIỂM: khi đứng dậy, trọng lực kéo một phần máu xuống chân và bụng, huyết áp tụt trong chốc lát; cảm biến áp lực nằm ở động mạch cổ và cung động mạch chủ; cơ bắp chân co bóp đẩy máu tĩnh mạch về tim; bị thường xuyên hoặc ngất thì cần đi khám
NỀN: vanphong
VẬT ban | nguoi | -0.6,0 | 1x2.6x0.8 | #2FA86A
VẬT ghe | ghe | phải ban 0.1,0 | 0.8x1.3x0.8 | #E8803A
VẬT mau | tuanhoan | 0,0 | 2.4x3.6x0.6
dan: Bạn bật dậy khỏi ghế, trời đất bỗng tối sầm. | lam ban om; cam ban soc; nhin ban gan
dan: Chân đứng yên mà cả căn phòng chao đi. | rung ban; lam ban om; sac
dan: Lúc bạn ngồi, máu về tim đều đặn. | nen cothe; nhap mau; chay mau; nhin mau
dan: Vừa đứng lên, trọng lực kéo máu dồn xuống chân. | day mau 1; soi mau chan; chi mau chan | N: MÁU DỒN XUỐNG
dan: Máu về tim ít đi, nên tim bơm ra ít máu hơn mỗi nhịp. | nhin mau tim; soi mau tim
dan: Não ở chỗ cao nhất nên thiếu máu trước tiên. | soi mau nao; chi mau nao; nhin mau nao | N: NÃO THIẾU MÁU
dan: Cảm biến áp lực lại nằm ở cổ và ngực, không phải ở não. | soi mau dongmach; chi mau dongmach cảm biến áp lực; nhin mau dongmach
dan: Bạn còn loạng choạng, cảm biến ở cổ đã giục tim đập gấp. | nen vanphong; lam ban om; cam ban met; nhin ban mat
dan: Mạch ở chân và bụng siết lại, huyết áp nhích lên. | nen cothe; nhap mau; chay mau; day mau 0.7; nhin mau vua
dan: Còn một cái bơm nữa bạn không ngờ: bắp chân. | nen vanphong; lam ban nhay; cam ban ngac; nhin ban duoi | N: BƠM THỨ HAI
dan: Nhón gót vài cái, cơ bóp máu chạy ngược lên. | nen cothe; day mau 0.5; soi mau tinhmach; chi mau tinhmach; nhin mau chan
dan: Phòng đứng yên lại rồi. | nen vanphong; tat ban; cam ban met; lam ban hong; nhin ban
dan: Hay bị hoặc từng ngất thì nên đi khám. | cam ban lo; nhin ban mat
dan: Bạn ngồi xuống làm tiếp. Rồi điện thoại reo, bạn lại | cam ban ngac; lam ban giat; nhin ban gan` },
  { ten: 'Vì sao nhìn gần lâu lại mỏi mắt', giay: 30, kb: `TÊN: Nhìn điện thoại hai tiếng, ai trong mắt đang gồng
CAPTION: Mắt không mỏi vì nhìn, mà vì có một bó cơ chưa được nghỉ. #khoahoc #doimat #cothe #giaithich
KIỂM: khi nhìn gần, cơ thể mi co làm thủy tinh thể phồng lên; nhìn màn hình lâu làm chớp mắt ít đi; mẹo nhìn xa khoảng 6 mét trong 20 giây sau mỗi 20 phút; nhức mắt kéo dài thì cần đi khám
NỀN: phongngu
VẬT ban | nguoi | -0.7,0 | 1x2.6x0.8 | #9B7BE0
VẬT dt | dt | phải ban 0,1.1 | 0.4x0.7x0.06
VẬT mat | matcat | 0,0.5 | 3.6x2.4x0.6
dan: Chữ trên điện thoại tự nhòe đi, dù màn hình vẫn sáng rõ. | nhin ban gan; cam ban ngac; sang dt
dan: Mắt còn cay xè, vì hai tiếng mải nhìn, ít chớp. | cam ban nghingo; lam ban duitai; nhin ban mat
dan: Tưởng tại màn hình, nhưng còn một thứ khác trong mắt. | nen cothe; day mat 0.33; nhin mat xa
dan: Nhìn xa, ánh sáng tự chụm đúng đáy mắt. | nhin mat vongmac; chi mat vongmac đáy mắt
dan: Đưa điện thoại lại gần, điểm chụm trượt ra sau. | day mat 0.66; soi mat tia; nhin mat | N: ẢNH NHÒE
dan: Mắt có một thấu kính mềm, đổi dáng được. | soi mat thuytinhthe; chi mat thuytinhthe thấu kính mềm; nhin mat vua
dan: Bó cơ quanh nó co lại, thấu kính phồng ra, chữ nét. | day mat 1; nhin mat thuytinhthe | N: NÉT LẠI
dan: Còn nhìn gần là bó cơ còn phải gồng, mỏi dần. | rung mat; nhin mat thuytinhthe
dan: Hai tiếng liền, như xách túi mà không đặt xuống. | nen phongngu; cam ban met; rung ban; nhin ban
dan: Cơ đuối, chữ nhòe lại. Bạn phải ngẩng lên. | tat ban; an dt; lam ban xoe; cam ban ngac; nhin ban gan
dan: Vừa nhìn ra xa, bó cơ buông, thấu kính xẹp lại. | nen cothe; tat mat; day mat 0.33; nhin mat thuytinhthe | N: ĐƯỢC NGHỈ
dan: Cứ hai mươi phút, nhìn ra cửa sổ hai mươi giây. | nen phongngu; lam ban hong; cam ban cuoi; nhin ban
dan: Còn nhức hoài thì đi khám. Bạn lại cầm máy lên, và | hien dt; sang dt; cam ban cuoi; nhin ban gan` },
  { ten: 'Vì sao trong phòng lạnh mà cục nóng ngoài trời lại nóng', giay: 60, kb: `TÊN: Trong phòng lạnh buốt, sao cục ngoài trời lại phả hơi nóng
CAPTION: Máy lạnh không làm ra cái lạnh. Nó bê cái nóng đi chỗ khác. Cục nóng nhà bạn đặt ở đâu? #khoahoc #dieuhoa #giaithich #doisong
KIỂM: nguyên lý bơm nhiệt của máy lạnh: môi chất bay hơi ở dàn lạnh thì hút nhiệt, bị nén thì nóng lên, ngưng tụ ở dàn nóng thì nhả nhiệt, qua van tiết lưu thì lạnh đi; không nêu nhiệt độ cụ thể vì tùy máy
NỀN: trang
VẬT dh | dieuhoa | 0,0 | 5x3x0.8
VẬT trong1 | nhietke | -2.9,0.4 | 0.3x2x0.3 | | trong phòng
VẬT ngoai | nhietke | 2.9,0.4 | 0.3x2x0.3 | #E8502F | ngoài trời
VẬT bot | hop | -1.4,3.1 | 0.8x0.5x0.6 | #F2C94C | miếng bọt biển
VẬT nong1 | khi | -2,2.9 | 1.4x0.7x0.6 | #FF8A5C | hơi nóng trong phòng
dan: Trong phòng lạnh buốt, mà cục ngoài trời phả hơi nóng rát. | nhin dh xa; hien dh danlanh; hien dh dannong; hien dh tuong; day trong1 0.3; day ngoai 0.9
dan: Cái nóng ấy ở đâu ra? | nhin dh dannong; soi dh dannong
dan: Lúc chưa bật máy, nó nằm ngay trong phòng bạn. | nhin dh danlanh; hien nong1; day trong1 0.8
dan: Muốn phòng mát, phải bê cái nóng ấy ra ngoài. | hien dh ongdan; nhin dh vua | N: BÊ NHIỆT ĐI
dan: Người khuân vác là một chất dễ đổi từ lỏng sang hơi. | chay dh; nhin dh ongdan | N: MÔI CHẤT
dan: Vào dàn lạnh, nó bay hơi và hút nhiệt quanh mình. | soi dh danlanh; nhin dh danlanh; lanh trong1 | N: DÀN LẠNH
dan: Giống miếng bọt biển khô, mỗi giọt hóa hơi là thấm một ít nóng. | hien bot; to bot 1.5; di nong1 trong bot; nhin bot gan
dan: Phòng mát dần. Còn nó no nhiệt, theo ống chạy ra phía cục ngoài. | an bot; an nong1; day trong1 0.35; chay dh; nhin dh ongdan
dan: Nhưng ngoài trời đang nóng hơn nó, nhiệt không chịu ra. | day ngoai 0.9; chi dh ongdan môi chất nguội hơn trời; nhin dh xa | S: KHÔNG NHẢ ĐƯỢC NHIỆT
dan: Vì nhiệt chỉ tự chảy từ chỗ nóng sang chỗ nguội. | chi dh dannong; nhin dh dannong
dan: Vậy phải làm nó nóng hơn cả trời nắng. | hien dh maynen; nhin dh maynen | N: MÁY NÉN
dan: Máy nén ép chặt lại, nó nóng bừng lên. | rung dh; soi dh maynen
dan: Giờ nó nóng hơn trời, quạt thổi nhiệt bay đi. | quay dh; soi dh dannong | N: DÀN NÓNG
dan: Hơi nguội đi, ngưng thành giọt lỏng trong dàn nóng. | chay dh; nhin dh dannong
dan: Đó là luồng hơi rát mặt bạn gặp. | day ngoai 1; nhin dh dannong
dan: Nhả nhiệt xong, nó vẫn còn ấm và bị ép chặt. | nhin dh ongdan | S: CHƯA ĐỦ LẠNH ĐỂ QUAY VÀO
dan: Thêm một khe thật hẹp chặn đường. | hien dh van; soi dh van; chi dh van khe hẹp | N: VAN TIẾT LƯU
dan: Lách qua khe, áp suất tụt mạnh, nó lạnh hẳn đi. | nhin dh van; chay dh
dan: Như xịt bình gas mini, gas sôi bùng thành hơi, đầu vòi lạnh tê tay. | soi dh van; nhin dh van
dan: Rồi lại vào phòng, hút nhiệt, chạy thêm một vòng. | chay dh; quay dh; nhin dh xa
dan: Máy lạnh không làm ra cái lạnh, nó bê cái nóng đi. | nhin dh xa; day trong1 0.25
dan: Vì thế cục nóng bị bí gió thì phòng lâu mát. | soi dh dannong; nhin dh dannong
dan: Cục nóng nhà bạn đang đặt ở đâu? | nhin dh vua` },
  { ten: 'Vì sao tàu thép nghìn tấn nổi mà viên bi thép chìm', giay: 60, kb: `TÊN: Viên bi chìm nghỉm, con tàu nghìn tấn lại nổi
CAPTION: Cùng là thép, vì sao một thứ chìm một thứ nổi? Câu trả lời nằm trong chiếc cốc hứng nước tràn. #khoahoc #vatly #tauthuy #giaithich
KIỂM: lực đẩy của nước bằng trọng lượng phần nước bị chiếm chỗ; thép nặng gấp khoảng tám lần nước cùng thể tích; tàu thật còn cần tính độ cân bằng
NỀN: bien
VẬT bi | cau | -2,0.6 | 0.4x0.4x0.4 | #8B95A5 | viên bi thép
VẬT tau | tau | 1,-0.5 | 3x1.6x1.2 | #D8504A | tàu thép
VẬT binh | binhtran | 0,0 | 4x2.9x1.4
VẬT khoi | hop | -1.5,0.4 | 0.8x0.8x0.8 | #8B95A5 | khối thép đặc
VẬT vo | khoang | 1.3,-0.6 | 2.2x1.3x1 | #8B95A5 | vỏ thép rỗng
dan: Thả viên bi thép xuống biển, nó chìm nghỉm. | nhin bi; di bi 0,-3.6 | S: CHÌM
dan: Con tàu thép nghìn tấn thì nổi phăng phăng. | hien tau; nhin tau
dan: Cùng là thép, bi chìm còn tàu nổi, vì sao khác nhau? | nhin tau xa
dan: Muốn biết nước đẩy mạnh cỡ nào, thử với bình đầy nước tới miệng. | nen ban; hien binh; nhin binh | N: BÌNH ĐẦY NƯỚC
dan: Nhúng một vật vào, nước phải tràn ra. | day binh 0.5; soi binh nuoctran; nhin binh vua
dan: Vật chiếm bao nhiêu chỗ, nước tràn đúng bấy nhiêu. | day binh 1; nhin binh coc; chi binh coc nước bị chiếm chỗ
dan: Nước trong cốc nặng bao nhiêu, vật được đẩy lên mạnh bấy nhiêu. | soi binh coc; luc binh len 1.2 | N: LỰC ĐẨY
dan: Giờ thay viên bi bằng khối thép đặc to hơn. | nen bien; an tau; hien khoi; nhin khoi
dan: Nó đặc, chiếm rất ít chỗ so với sức nặng của nó. | di khoi 0,-1.2; nhin khoi vua
dan: Cùng một cỡ, cục thép nặng gần bằng tám cục nước. | luc khoi xuong 2; luc khoi len 0.5
dan: Khối thép đi thẳng xuống đáy. | di khoi 0,-2; nhin khoi | S: LẠI CHÌM
dan: Thép vẫn nặng thế, chỉ còn cách chiếm nhiều chỗ hơn. | nhin khoi gan
dan: Dát mỏng ra, gò thành cái vỏ rỗng. | hien vo; cat vo; nhin vo | N: VỎ RỖNG
dan: Vẫn chừng ấy thép, mà to hơn hẳn. | luc vo xuong 1; nhin vo gan
dan: Nó đẩy cả một vùng nước lớn sang bên. | soi vo; luc vo trai 1.2; luc vo phai 1.2; nhin vo
dan: Nước đẩy lại mạnh ngang sức nặng, thế là nổi. | luc vo trai 0; luc vo phai 0; luc vo len 1; luc vo xuong 1; nhin vo | N: CÂN BẰNG
dan: Con tàu chính là cái vỏ rỗng ấy phóng to. | an vo; hien tau; nhin tau; soi tau
dan: Trong bụng tàu phần nhiều là không khí. | cat tau; nhin tau gan
dan: Chở thêm hàng, tàu chìm sâu thêm một chút. | di tau 0,-0.25; luc tau xuong 1.4
dan: Chìm sâu thì chiếm thêm nước, lực đẩy lại tăng theo. | luc tau len 1.4; nhin tau
dan: Nhưng nếu vỏ thủng, nước tràn vào bụng tàu. | rung tau; day tau 0.8; sac | S: THỦNG VỎ
dan: Tàu nặng dần, ngập tới hết vỏ là hết chỗ chiếm thêm, nên chìm. | di tau 0,-1.4; nhin tau
dan: Vậy vật nổi khi đẩy được phần nước nặng bằng chính nó. | nen ban; day binh 1; nhin binh xa; chi binh coc nặng bằng nhau
dan: Vậy cũng con tàu ấy, chạy từ biển vào sông thì nổi cao hơn hay chìm sâu hơn? | nen bien; hien tau; di tau 0,1.65; nhin tau xa` },
  { ten: 'Vì sao máy bay nặng trăm tấn mà bay được', giay: 60, kb: `TÊN: Nặng trăm tấn, máy bay tựa vào đâu để bay
CAPTION: Không khí mềm thế, sao đỡ nổi trăm tấn? Bạn từng đưa tay đón gió thì đã chạm vào câu trả lời. #khoahoc #maybay #vatly #giaithich
KIỂM: cánh tạo lực nâng do đẩy dòng khí đi xuống, đồng thời áp suất phía trên cánh thấp hơn phía dưới; góc nghiêng quá lớn gây thất tốc; không nhắc cách giải thích sai là hai dòng khí phải gặp nhau cùng lúc
NỀN: troi
VẬT mb | maybay | 0,1 | 4.6x1.8x3.6 | #F4F6FA | máy bay
VẬT kk | khi | 0,-1.3 | 4.6x1.4x2 | #7FB8E6 | không khí
VẬT canh | canhgio | 0,0.6 | 5x2.6x1.2
VẬT ban | nguoi | 0,0 | 1x2.6x0.8 | #F2994A
VẬT dg | tam | 0,-0.3 | 6x0.2x1 | #555B66 | đường băng
VẬT dc | dongco | -2.2,0.4 | 1.3x0.9x0.9 | #7C8494 | động cơ
dan: Chiếc máy bay này nặng hơn trăm tấn. | nhin mb xa; luc mb xuong 2
dan: Dưới bụng nó chỉ có không khí, vậy nó tựa vào đâu? | hien kk; nhin mb kk
dan: Đưa tay đón gió, bàn tay hơi ngửa là bị hất lên. | hien ban; an mb; an kk; hien kk; chay kk; lam ban thotay; cam ban ngac; nhin ban gan | N: GIÓ HẤT TAY LÊN
dan: Không khí nhẹ, nhưng thổi nhanh thì đẩy rất khỏe. | nhin ban
dan: Cánh máy bay làm đúng việc đó. Cắt ngang ra xem. | an ban; hien canh canh; nhin canh | N: MẶT CẮT CÁNH
dan: Lúc máy bay đỗ, cánh đứng yên trên đường băng. | day canh 0; hien dg; nhin canh
dan: Chỉ có đường băng đỡ, cánh chưa nâng gì. | luc canh xuong 1.5; luc dg len 1.5 | S: KHÔNG CÓ LỰC NÂNG
dan: Vậy phải chạy đà thật nhanh, nhờ động cơ đẩy. | hien dc; rung dc; nhin dc | N: ĐỘNG CƠ
dan: Chạy nhanh thì gió ùa qua cả mặt trên lẫn mặt dưới cánh. | tat dc; an dg; hien canh gio; hien canh gioduoi; nhin canh vua
dan: Giờ nghiêng cánh ngóc lên một chút. | an dc; day canh 0.4; nhin canh canh
dan: Cánh hắt luồng gió chúc xuống phía sau. | soi canh gioduoi; nhin canh
dan: Đẩy gió xuống thì gió đẩy lại cánh lên. | luc canh len 1.6 | N: LỰC NÂNG
dan: Nhìn từng mặt cánh: phía trên gió ép nhẹ. | soi canh gio; chi canh gio ép nhẹ
dan: Gió bị hắt xuống chính là chỗ mặt dưới ép mạnh hơn. | soi canh gioduoi; chi canh gioduoi ép mạnh; luc canh len 1.6
dan: Đủ nhanh, lực nâng thắng sức nặng, máy bay rời đất. | an canh; hien mb; luc mb len 2.2; luc mb xuong 1.6; di mb 0,0.6; nhin mb
dan: Đang leo cao, cứ ngóc thật cao là nâng khỏe chứ gì? | an mb; hien canh; day canh 1; nhin canh canh
dan: Không. Gió phía trên không bám nổi cánh, rối tung. | soi canh gio; rung canh; sac | S: THẤT TỐC
dan: Lực nâng tụt mạnh, máy bay chúi xuống. | luc canh len 0.4; luc canh xuong 2; nhin canh
dan: Phi công hạ mũi xuống, gió lại bám vào cánh. | tat canh; day canh 0.4; luc canh len 1.6; nhin canh vua; an canh; hien mb; nhin mb
dan: Trăm tấn ấy tựa vào luồng gió nó đẩy xuống, như bàn tay bạn. | chay mb; nhin mb xa
dan: Đố bạn, nghiêng tay tới đâu thì gió thôi hất lên? | an mb; hien ban; lam ban thotay; cam ban cuoi; nhin ban` },
  { ten: 'Vì sao pin dùng lâu ngày thì nhanh hết', giay: 60, kb: `TÊN: Pin mới dùng cả ngày, pin cũ chưa trưa đã cạn
CAPTION: Pin cũ không bị thủng. Nó bị giữ mất người chở điện. Điện thoại bạn dùng mấy năm rồi? #khoahoc #pin #dienthoai #giaithich
KIỂM: pin sạc lithium hoạt động nhờ ion chạy qua lại giữa hai cực; lớp màng trên cực âm dày dần, giữ mất một phần ion và làm tăng điện trở trong; nóng làm quá trình này nhanh hơn; pin phồng thì ngừng dùng và mang tới nơi sửa chữa
NỀN: ban
VẬT mach1 | machdien | 0,0.2 | 4.2x2.8x0.5
VẬT cuc | khoang | 0,0.3 | 4.4x2.4x1.1 | #5A6478 | bên trong pin
VẬT am | tam | trong cuc -1.7,0 | 0.3x1.8x0.8 | #39414F | cực âm
VẬT duong1 | tam | trong cuc 1.7,0 | 0.3x1.8x0.8 | #F28C28 | cực dương
VẬT ion | cau | trong cuc 0,0.1 | 0.24x0.24x0.24 | #4FD1C5 | hạt mang điện
VẬT ket | cau | trong cuc 1.7,0.5 | 0.24x0.24x0.24 | #E5484D | hạt bị kẹt
VẬT lop1 | tam | trong cuc -1.35,0 | 0.16x1.8x0.8 | #A8743F | lớp màng
VẬT lop2 | tam | trong cuc -1.15,0 | 0.6x1.8x0.8 | #8F5F30 | màng dày
VẬT nk | nhietke | 2.7,0.2 | 0.3x2.2x0.3 | | nhiệt độ
dan: Máy mới mua, sạc một lần dùng cả ngày. | nhin mach1; day mach1 1; chay mach1
dan: Hai năm sau, chưa tới trưa đã cạn. | day mach1 0; nhin mach1 den | S: HẾT PIN SỚM
dan: Pin đâu có thủng, vậy điện đi đâu mất? | nhin mach1 pin; soi mach1 pin
dan: Mở một viên pin ra, có hai cực đứng hai bên. | an mach1; hien cuc; cat cuc; hien am; hien duong1; nhin cuc | N: HAI CỰC
dan: Ở giữa là đường cho những hạt tí hon mang điện chạy qua lại. | hien ion; dem ion 24; nhin cuc | N: HẠT MANG ĐIỆN
dan: Sạc pin là dồn chúng về cực âm. | di ion -1.1,0; soi ion; nhin cuc
dan: Dùng máy thì chúng chạy sang bên kia. | day mach1 1; di ion 2.1,0; nhin cuc
dan: Cùng lúc đó, điện chạy ở dây ngoài, máy sáng lên. | an cuc; an am; an duong1; an ion; hien mach1; day mach1 1; chay mach1; nhin mach1
dan: Giống xe buýt chở khách, đi rồi lại về. | an mach1; hien cuc; hien am; hien duong1; hien ion; di ion -2.1,0; nhin cuc vua
dan: Càng nhiều xe chạy, máy dùng càng lâu. | soi ion; nhin cuc
dan: Nhưng vài hạt dính lại ở cực âm, vì phản ứng với chất lỏng trong pin. | hien lop1; nhin am gan | S: DÍNH LẠI
dan: Chúng kết thành một lớp màng mỏng. | soi lop1; chi lop1 lớp màng; nhin lop1 gan | N: LỚP MÀNG
dan: Lúc đầu màng này có ích, như lớp sơn che cực âm. | nhin lop1; soi am
dan: Có điều sạc hàng trăm lần, nó dày thêm từng chút. | hien lop2; an lop1; nhin lop2 gan | S: MÀNG DÀY LÊN
dan: Hạt kẹt trong màng thì không chở điện được nữa. | dem ion 10; cat lop2; di ket trong lop2; nhin lop2 vua | N: HẠT BỊ KẸT
dan: Số còn lại phải lách qua lớp dày, đi chậm hẳn. | di ion 0.8,0; rung ion; nhin cuc
dan: Xe ít đi mà đường lại tắc, nên máy mau tắt. | nhin cuc xa
dan: Một thứ làm màng dày nhanh là nóng. | hien nk; day nk 0.95; nong cuc; nhin nk | S: QUÁ NÓNG
dan: Để máy dưới nắng, hay vừa sạc vừa chơi nặng, đều nóng. | rung cuc; nhin cuc
dan: Nóng lâu còn sinh khí. Pin phồng thì ngừng dùng, mang đi thay. | to cuc 1.12; nhin cuc vua | S: PIN PHỒNG
dan: Giữ máy mát thì lớp sơn ấy dày chậm lại. | tat cuc; to cuc 1; lanh cuc; day nk 0.4; nhin nk | N: GIỮ MÁT
dan: Vậy pin không thủng, hạt chở điện bị giữ lại, nên chưa tới trưa đã cạn. | soi ion; nhin cuc xa
dan: Điện thoại của bạn thường cạn lúc mấy giờ? | an cuc; an am; an duong1; an ion; an ket; an lop2; an nk; hien mach1; day mach1 1; nhin mach1` },
  // Bộ dụng cụ vật lý
  { ten: 'Vì sao thanh xà beng bẩy được tảng đá nặng', giay: 60, kb: `TÊN: Thanh xà beng mảnh thế, sao bẩy nổi tảng đá
CAPTION: Đẩy không nhúc nhích, nhưng kê đúng một điểm là đá nhấc lên. Cái cờ lê, cánh cửa nhà bạn cũng dùng mẹo này. #khoahoc #vatly #donbay #giaithich
KIỂM: lực nhân tay đòn hai bên bằng nhau khi thanh cân bằng; bỏ qua sức nặng của thanh; tay đòn dài gấp bốn thì lực còn một phần tư nhưng đi xa gấp bốn
NỀN: congvien
VẬT an | nguoi | 2.3,0 | 0.9x1.6x0.6 | #F2994A
VẬT da1 | tangbang | 0.3,0 | 1.5x1.1x1.2 | #8E95A3 | tảng đá
VẬT be | donbay | 0,0
VẬT co | cole | 0,0
VẬT cua | canhcua | 0,0
dan: Tảng đá này nặng gấp ba lần bạn. | lam an day da1 0.1; cam an met; nhin da1 xa
dan: Bạn đẩy hết sức, nó vẫn nằm im. | rung da1; nhin an gan | S: KHÔNG NHÚC NHÍCH
dan: Vậy mà luồn một thanh xà beng vào là bẩy nổi, vì sao? | lam an khoanh; cam an nghingo; nhin an xa
dan: Thanh bẩy cần một chỗ tì, ta kê hòn đá nhỏ làm điểm tựa. | an da1; hien be; soi be diemtua; nhin be | N: ĐIỂM TỰA
dan: Thử kê ở chính giữa, hai bên dài bằng nhau. | day be 0; soi be thanh; nhin be xa
dan: Tay bạn phải ấn nặng đúng bằng tảng đá. | lam an day be; cam an met; chi be luctay nặng bằng đá; nhin be xa | S: CHƯA NHẸ HƠN
dan: Muốn nhẹ hơn thì bên tay phải dài hơn, ta dời điểm tựa về sát đá. | day be 1; soi be diemtua; nhin be diemtua | N: DỜI ĐIỂM TỰA
dan: Phần thanh bên tay bạn giờ dài gấp bốn bên đá. | soi be thanh; nhin be xa
dan: Dài gấp bốn thì chỉ cần ấn bằng một phần tư. | chi be luctay một phần tư; nhin be luctay | N: NHẸ ĐI BỐN LẦN
dan: Bạn ấn xuống, tảng đá nhấc lên thật. | nhap be; lam an day be; cam an vui; nhin be xa
dan: Như cái bập bênh, ngồi xa thì em bé cũng nhấc được người lớn. | soi be diemtua; nhin be vua
dan: Nhưng nhìn kỹ, đá chỉ nhích lên một chút. | soi be tangda; nhin be tangda | S: ĐÁ NHÍCH MỘT CHÚT
dan: Nhẹ đi bốn lần thì tay phải đi xa gấp bốn. | soi be luctay; nhin be xa | N: ĐỔI ĐƯỜNG LẤY SỨC
dan: Thanh dài thì vướng, gặp con ốc trong góc hẹp thì sao? | an be; an an; hien co; day co 0; nhin co | N: CÁI CỜ LÊ
dan: Vẫn mẹo ấy, tâm ốc là điểm tựa, cầm tận đầu cán ấn nhẹ là xoay. | nhap co; soi co luctay; nhin co xa
dan: Cầm sát con ốc thì phải ấn mạnh gấp bốn. | tat co; day co 1; soi co luctay; nhin co luctay | S: NẶNG GẤP BỐN
dan: Cánh cửa cũng thế, đẩy sát bản lề thì nặng trịch. | an co; hien cua; day cua 1; soi cua luctay; nhin cua | S: ĐẨY SÁT BẢN LỀ
dan: Nên tay nắm luôn nằm xa bản lề nhất. | day cua 0; nhap cua; soi cua taynam; nhin cua taynam | N: XA THÌ NHẸ
dan: Vậy thanh mảnh mà bẩy nổi là nhờ chỗ kê, đổi đường dài lấy lực lớn. | an cua; hien be; day be 1; nhap be; nhin be xa
dan: Trong nhà bạn, còn món nào là đòn bẩy nữa? | an be; nen congvien; hien an; hien da1; cam an vui; lam an xoe; nhin an xa` },
  { ten: 'Vì sao kéo vật nặng qua ròng rọc lại nhẹ đi', giay: 60, kb: `TÊN: Cũng thùng gạch ấy, qua ròng rọc lại nhẹ đi một nửa
CAPTION: Thêm một bánh xe và một vòng dây, tay bạn chỉ còn kéo nửa sức nặng. Nửa kia ai đỡ? #khoahoc #vatly #rongroc #giaithich
KIỂM: ròng rọc động có hai nhánh dây đỡ thì lực kéo còn một nửa, quãng dây dài gấp đôi, chưa tính ma sát và sức nặng ròng rọc; thang máy thường nhẹ nhờ đối trọng
NỀN: pho
VẬT an | nguoi | -1.3,0 | 0.9x1.6x0.6 | #F2994A
VẬT bao | hop | 0.1,0 | 0.9x0.8x0.8 | #C8643F | thùng gạch
VẬT bb | nguoi | 1.5,0 | 0.9x1.6x0.6 | #2F7FD6
VẬT rr | rongroc | 0,0
VẬT bx | banhxe | -0.3,2.5 | 0.9x0.9x0.3 | #F2B705 | bánh treo
VẬT buong | khoang | -1.25,0.1 | 1x1.3x0.9 | #BFD7EA | buồng thang máy
VẬT khach | nguoi | trong buong 0,-0.1 | 0.5x0.95x0.35 | #2FA86A
VẬT doi | hop | 0.35,1.1 | 0.6x1x0.5 | #555B66 | đối trọng
VẬT d1 | day | buong > bx
VẬT d2 | day | bx > doi
dan: Thùng gạch này phải đưa lên tầng trên. | an bb; an khach; nhin bao xa; cam an lo
dan: Bê tay thì được vài bước là rã rời. | lam an nang bao; cam an met; nhin an vua | S: NẶNG QUÁ
dan: Mắc dây qua hai bánh xe thì tay chỉ kéo nửa sức nặng, vì sao? | hien rr; nhap rr; an an; an bao; nhin rr xa | N: RÒNG RỌC
dan: Gạch không bớt viên nào, vậy nửa kia ai đỡ? | soi rr vatnang; nhin rr vatnang | N: NỬA KIA ĐÂU?
dan: Xem bánh trên trước, nó gắn chặt vào khung. | tat rr; soi rr rongtren; nhin rr rongtren
dan: Nó đổi hướng dây, để bạn kéo xuống thay vì nhấc lên. | soi rr luckeo; nhin rr luckeo
dan: Nhưng chỉ có mình nó thì lực chưa giảm chút nào. | rung rr rongtren; chi rr luckeo vẫn đủ sức nặng; nhin rr xa | S: CHƯA NHẸ HƠN
dan: Nên phải thêm bánh dưới, bánh này đi theo vật. | soi rr rongduoi; nhin rr rongduoi | N: BÁNH ĐI THEO VẬT
dan: Nhờ nó, thùng gạch treo trên hai nhánh dây, không phải một. | soi rr daykeo; nhin rr vua
dan: Một nhánh buộc vào khung, khung đỡ giúp một nửa. | soi rr khung; nhin rr khung | N: KHUNG ĐỠ MỘT NỬA
dan: Nhánh còn lại tới tay bạn, chỉ còn một nửa. | soi rr luckeo; chi rr luckeo một nửa; nhin rr luckeo | N: TAY KÉO MỘT NỬA
dan: Giống hai người khiêng chung một thùng, mỗi người chịu một đầu. | an rr; hien an; hien bao; hien bb; lam an ngo bao; lam bb ngo bao; nhin bao xa
dan: Đổi lại, dây trôi hai mét thì thùng mới lên một mét. | an an; an bao; an bb; hien rr; nhap rr; soi rr daykeo; nhin rr xa | S: DÂY ĐI GẤP ĐÔI
dan: Nhẹ đi một nửa thì phải kéo dài gấp đôi. | soi rr luckeo; nhin rr luckeo
dan: Ngoài đời bánh còn cọ trục, nên tay kéo hơn một nửa chút. | soi rr rongtren; chi rr luckeo hơn nửa một chút; nhin rr rongtren
dan: Thang máy chở cả buồng lẫn người, chia đôi vẫn quá nặng. | an rr; hien bx; hien buong; hien khach; hien d1; hien d2; hien doi; nhin buong xa | S: VẪN QUÁ NẶNG
dan: Nên nó dùng mẹo khác, treo một khối nặng ở đầu dây kia. | soi doi; nhin doi xa | N: ĐỐI TRỌNG
dan: Khối nặng đi xuống thì kéo buồng đi lên, máy chỉ lo phần chênh. | di buong 0,0.9; di doi 0,-0.9; quay bx -0.3; nhin buong xa
dan: Còn thùng gạch lúc đầu, nửa kia do cái khung đỡ giúp bạn. | an buong; an khach; an doi; an bx; an d1; an d2; hien rr; day rr 1; soi rr khung; nhin rr xa
dan: Nếu có bốn nhánh dây cùng đỡ, tay bạn kéo bao nhiêu? | an rr; hien an; hien bao; cam an vui; lam an xoe; nhin an xa` },
  { ten: 'Vì sao đường đèo phải làm vòng vèo', giay: 60, kb: `TÊN: Sao không làm đường thẳng lên đỉnh đèo cho nhanh
CAPTION: Đường vòng dài hơn mấy lần mà ai cũng phải đi. Lý do nằm ở độ dốc và một chút ma sát. #khoahoc #vatly #duongdeo #giaithich
KIỂM: lực kéo xuống dốc bằng trọng lượng nhân sin góc dốc, sin bằng độ cao chia chiều dài đường, nên cùng một độ cao mà đường dài gấp ba thì lực còn một phần ba; vật tự trượt khi tang góc dốc lớn hơn hệ số ma sát, trong mô hình là 0,3; lốp trên đường khô bám tốt hơn nhiều
NỀN: dat
VẬT deo | duongdeo | 0,0 | 3.8x3.4x2.4 | #7FA36B | đèo
VẬT thang | day | 0.1,0.1,1.45 > 0.1,3.2,0.75 | #E0312E | đường thẳng
VẬT xe1 | oto | 0,0.69 | 2x1.05x1 | #E8502F | ô tô
VẬT mat | tam | 0,0.55 | 3.4x0.14x1.3 | #6B7280 | đường dốc
VẬT doc | matnghieng | 0,0
VẬT mua | may | 0,2.3 | 2x0.8x0.9 | #C9D6E4 | mây mưa
VẬT banh | banhxe | 0,0.1 | 1.6x1.6x0.5 | #4A505C | phanh
VẬT an | nguoi | 0,0 | 0.9x1.6x0.6 | #F2994A
dan: Từ chân đèo lên đỉnh, đi thẳng là ngắn nhất. | an xe1; an mat; an banh; an mua; hien thang; nhin deo xa
dan: Vậy mà đường nào cũng uốn vòng vèo, dài gấp mấy lần. | an thang; day deo 0.5; nhin deo vua
dan: Vì sao không làm thẳng một mạch cho nhanh? | an deo; hien an; cam an nghingo; nhin an gan | N: SAO PHẢI VÒNG?
dan: Ta thử với một mặt dốc và một khối hàng. | an an; hien doc; day doc 0.1; nhin doc | N: MẶT DỐC
dan: Dốc thoải, sức nặng kéo xuống nhưng ma sát giữ lại được. | soi doc masat; nhin doc masat | N: MA SÁT GIỮ
dan: Dựng dốc cao lên, sức kéo xuống mạnh dần. | day doc 0.28; soi doc keoxuong; nhin doc xa
dan: Ma sát giữ không nổi, khối hàng tuột xuống. | day doc 0.55; soi doc vat; nhin doc vua | S: TUỘT DỐC
dan: Xe chạy thẳng lên đỉnh cũng gặp con dốc gắt như thế. | an doc; nen dat; hien mat; hien xe1; xoay mat -24; xoay xe1 -24; luc xe1 phai 1; nhin xe1
dan: Máy phải gồng lên mới thắng nổi sức kéo lùi. | rung xe1; chi xe1 sức kéo lùi; nhin xe1 gan
dan: Lốp bám chắc hơn khối hàng, nhưng gặp mưa là dễ tuột theo. | hien mua; chay mua; nhin xe1 xa | S: ĐƯỜNG TRƠN
dan: Lúc xuống dốc gắt, phanh ghì liên tục nên nóng rực. | an mua; an xe1; an mat; hien banh; quay banh 0.6; nong banh; nhin banh | S: PHANH NÓNG RỰC
dan: Muốn an toàn thì dốc phải thoải, mà đỉnh đèo vẫn cao chừng ấy. | an banh; hien doc; day doc 0.1; nhin doc xa
dan: Chỉ còn một cách, cho con đường dài ra. | soi doc matdoc; nhin doc matdoc | N: DÀI RA THÌ THOẢI
dan: Cùng lên một độ cao, đường dài gấp ba thì sức kéo do dốc còn một phần ba. | chi doc keoxuong một phần ba; nhin doc keoxuong | N: DÀI GẤP BA, NHẸ GẤP BA
dan: Nhưng sườn núi hẹp, lấy đâu chỗ cho đường dài? | an doc; nen dat; hien deo; day deo 0; nhin deo xa | S: NÚI QUÁ HẸP
dan: Thế là người ta gấp con đường lại, như gấp một sợi dây. | day deo 0.35; nhin deo gan | N: GẤP ĐƯỜNG LẠI
dan: Mỗi khúc chỉ hơi dốc, xe lên từ từ mà chắc. | day deo 0.7; nhin deo trai
dan: Vậy đường vòng tốn thêm cây số, đổi lấy dốc nhẹ cho máy và phanh. | day deo 1; hien thang; nhin deo xa
dan: Lần tới dắt xe lên dốc, bạn thử đi chéo xem có nhẹ hơn không? | an deo; an thang; hien an; cam an vui; lam an vay; nhin an xa` },
  { ten: 'Vì sao xích đu tự chậm lại dù không ai giữ', giay: 60, kb: `TÊN: Không ai giữ, sao xích đu cứ chậm dần rồi dừng
CAPTION: Nặng hay nhẹ thì vẫn đung đưa cùng một nhịp. Thứ quyết định lại là sợi dây. #khoahoc #vatly #xichdu #giaithich
KIỂM: chu kỳ con lắc tỉ lệ căn bậc hai chiều dài dây, không phụ thuộc khối lượng, và gần như không đổi khi góc lắc nhỏ; dây dài gấp bốn thì chậm gấp đôi; xích đu dừng vì sức cản không khí và ma sát ở chỗ treo
NỀN: congvien
VẬT an | nguoi | -2.4,0 | 0.9x1.6x0.6 | #F2994A
VẬT lac | conlac | 0,0
VẬT go | conlac | -1,0 | 1.9x2.3x0.9 | #D9A55B | quả gỗ
VẬT sat | conlac | 1,0 | 1.9x2.3x0.9 | #4A505C | quả sắt
VẬT dh | dongho | 1.95,0.7 | 0.8x0.8x0.16 | #FFFFFF | nhịp lắc
VẬT gio | khi | 0,0.4 | 2.4x1.4x1 | #BFE3F7 | không khí
VẬT moc | trunam | 0,0.9 | 1.8x0.5x0.5 | #AEB6C2 | chỗ treo
dan: Đẩy xích đu một cái rồi buông tay. | hien lac; lam an day lac; nhap lac; nhin lac xa
dan: Nó đung đưa thấp dần, rồi dừng hẳn. | soi lac cunglac; nhin lac cunglac
dan: Không ai giữ, vậy cái gì làm nó dừng? | an lac; lam an khoanh; cam an nghingo; nhin an gan | N: AI GIỮ LẠI?
dan: Thu gọn lại, xích đu chỉ là một quả nặng treo trên dây. | nen ban; an an; hien lac; tat lac; day lac 0.6; nhin lac | N: CON LẮC
dan: Kéo lệch rồi thả, sức hút Trái Đất kéo nó xuống. | nhap lac; luc lac xuong 0.8; nhin lac xa
dan: Xuống đáy là lúc nhanh nhất, đà ấy đẩy nó vọt sang bên kia. | soi lac quanang; nhin lac cunglac | N: ĐÀ ĐẨY ĐI TIẾP
dan: Độ cao đổi ra tốc độ, tốc độ lại đổi về độ cao. | nhin lac vua
dan: Đổi trọn vẹn thì nó đã lắc mãi không dừng. | soi lac cunglac; nhin lac xa
dan: Nhưng lượt nào nó cũng mất một chút, vì phải rẽ không khí mà đi. | hien gio; soi gio; nhin lac xa | S: MẤT DẦN
dan: Ở chỗ treo, hai mặt cọ nhau nóng lên, lại mất thêm. | an gio; an lac; hien moc; nong moc; nhin moc | S: CỌ NHAU, NÓNG LÊN
dan: Mất như vậy nên lượt sau luôn thấp hơn lượt trước. | an moc; hien lac; nhap lac; nhin lac cunglac
dan: Lắc thấp đi, vậy nhịp có chậm theo không? Gần như không. | hien dh; day dh 0.5; nhin lac xa | S: NHỊP KHÔNG ĐỔI
dan: Hay nặng nhẹ mới đổi nhịp? Thử quả gỗ với quả sắt. | an dh; an lac; hien go; hien sat; nhin go xa
dan: Thả cùng lúc, hai quả vẫn đi về cùng một nhịp. | nhap go; nhap sat; nhin sat xa | S: NẶNG NHẸ NHƯ NHAU
dan: Nặng nhẹ bỏ qua được, giờ thử dây ngắn với dây dài. | day go 0; day sat 1; soi go daytreo; soi sat daytreo; nhin go xa | N: ĐỔI SỢI DÂY
dan: Dây ngắn hối hả, dây dài thong thả, nhịp nằm ở sợi dây. | nhap go; nhap sat; nhin sat xa | N: DÂY QUYẾT ĐỊNH NHỊP
dan: Dây dài gấp bốn thì mỗi lượt lâu gấp đôi. | soi sat daytreo; nhin sat daytreo
dan: Vậy không khí và chỗ cọ xát đã lấy dần sức của xích đu. | an go; an sat; hien lac; nhap lac; nhin lac vua
dan: Muốn nó lắc mãi, phải có người đẩy bù từng chút. | hien an; lam an day lac; nhin lac xa | N: ĐẨY BÙ
dan: Đang ngồi mà đứng lên, nhịp xích đu nhanh hay chậm đi? | an lac; nen congvien; cam an vui; lam an xoe; nhin an xa` },
  { ten: 'Vì sao lên Mặt Trăng bạn nhẹ đi sáu lần', giay: 60, kb: `TÊN: Lên Mặt Trăng, chiếc cân báo bạn còn mười cân
CAPTION: Người vẫn thế, không mất đi gam nào, mà cân chỉ còn một phần sáu. Cái cân đang đo thứ gì vậy? #khoahoc #vatly #mattrang #giaithich
KIỂM: sức hút bề mặt Mặt Trăng bằng khoảng một phần sáu Trái Đất, Sao Hỏa khoảng 38 phần trăm; khối lượng không đổi, chỉ trọng lượng đổi; 60 cân còn khoảng 10 cân trên cân lò xo; trên trạm vũ trụ vẫn có sức hút, cân chỉ số không vì người và cân cùng rơi
NỀN: vutru
VẬT td | traidat | -1.2,0.8 | 2x2x2 | #2F7FD6 | Trái Đất
VẬT mt | mattrang | 1.3,0.9 | 0.9x0.9x0.9 | #C9C6BE | Mặt Trăng
VẬT an | nguoi | -0.9,0 | 0.9x1.6x0.6 | #F2994A
VẬT ck | lucke | 0,0
VẬT bong | cau | 0.3,0 | 0.45x0.45x0.45 | #EF5B8C | quả bóng
VẬT dat1 | lop | -0.3,-0.4 | 2.8x0.4x1.5 | #C9C6BE | đất Mặt Trăng
VẬT da1 | tangbang | 2.1,0.3 | 0.8x0.7x0.7 | #8E95A3 | tảng đá
dan: Ở Trái Đất, cân báo bạn sáu mươi cân. | an an; an bong; nhin td; chi td 60 cân
dan: Lên Mặt Trăng, vẫn cái cân ấy chỉ còn mười. | nhin mt; chi mt 10 cân | S: MẤT NĂM MƯƠI CÂN?
dan: Bạn có gầy đi đâu, vậy năm mươi cân biến đi đâu? | nen ban; hien an; cam an nghingo; nhin an gan
dan: Lấy chiếc cân treo cho dễ nhìn, bên trong chỉ có một lò xo. | an an; hien ck; day ck 1; nhin ck; soi ck loxo | N: LÒ XO
dan: Coi quả nặng này là bạn, sức hút đang kéo nó xuống. | soi ck quacan; nhin ck quacan | N: ĐÂY LÀ BẠN
dan: Bị kéo càng mạnh, lò xo càng giãn, số càng lớn. | nhap ck; soi ck loxo; nhin ck loxo
dan: Vậy cái cân không đo thịt da, nó đo sức hút lên bạn. | tat ck; soi ck sucnang; nhin ck vua | N: ĐO SỨC HÚT
dan: Mang nguyên bộ lên Sao Hỏa, hút yếu hơn nên lò xo co lại. | day ck 0.38; nhin ck xa | N: SAO HỎA
dan: Sang Mặt Trăng, lò xo co thêm, chỉ còn một phần sáu. | day ck 0.17; soi ck kim; nhin ck loxo | S: CÒN MỘT PHẦN SÁU
dan: Mà quả nặng vẫn y nguyên, không mất mảnh nào. | soi ck quacan; nhin ck quacan
dan: Chỉ vì Mặt Trăng nhỏ và nhẹ hơn Trái Đất nhiều, nên hút yếu. | an ck; nen vutru; hien td; hien mt; nhin td xa
dan: Hút yếu thì đồ rơi cũng chậm, thử với quả bóng xem. | nen ban; hien an; hien bong; lam an giu bong; nhin an vua
dan: Ở Trái Đất, buông tay là bóng chạm đất ngay. | lam an tha bong; nhin an xa
dan: Giờ đứng trên Mặt Trăng, nhặt bóng lên thả lại. | nen vutru; hien dat1; lam an nang bong; nhin an xa | N: MẶT TRĂNG
dan: Nó rơi chậm hơn hẳn, lâu gấp hai lần rưỡi. | lam an tha bong 0.17; cam an ngac; nhin an xa | S: RƠI CHẬM HẲN
dan: Cùng một cú nhún, bị kéo về yếu nên bạn bay cao gấp mấy lần. | an bong; lam an nhay; cam an cuoi; nhin an vua
dan: Nhưng tảng đá bay tới cùng tốc độ thì vẫn đau y như ở nhà. | an bong; hien da1; di da1 -1.7,0.1; lam an om; cam an so; nhin an xa | S: VẪN ĐAU NHƯ CŨ
dan: Vì khối lượng của nó không đổi, chỉ sức hút đổi. | soi da1; nhin da1 | N: KHỐI LƯỢNG GIỮ NGUYÊN
dan: Vậy bạn không gầy đi, bạn chỉ bị kéo nhẹ đi sáu lần. | an an; an bong; an da1; an dat1; nen ban; hien ck; day ck 0.17; nhin ck xa
dan: Trái Đất sáu mươi, Mặt Trăng mười, còn trên trạm vũ trụ thì mấy? | day ck 0; soi ck kim; nhin ck vua` },
  { ten: 'Vì sao cái kích nhỏ nâng được cả ô tô', giay: 60, kb: `TÊN: Ấn nhẹ một tay, cả chiếc ô tô nhấc lên
CAPTION: Thứ gánh hộ bạn là một ống dầu. Ấn bên nhỏ, bên to đẩy lên mạnh gấp mấy lần. #khoahoc #vatly #thuyluc #giaithich
KIỂM: áp suất truyền đi như nhau trong chất lỏng kín, lực bằng áp suất nhân diện tích; mô hình dùng tỉ lệ diện tích bốn lần, kích thật chênh nhiều hơn và có thêm cần bẩy; không chui xuống gầm xe chỉ đỡ bằng kích
NỀN: pho
VẬT xe1 | oto | 0.9,0 | 2.2x1.1x1.1 | #3E7BE0 | ô tô
VẬT an | nguoi | -2.3,0 | 0.9x1.6x0.6 | #F2994A
VẬT ep | thuyluc | 0,0
VẬT gia | tru | -0.75,0 | 0.34x0.7x0.34 | #F2B705 | giá đỡ
VẬT hoi | piston | 0,0 | 1x2.2x1 | #E8502F | ống chứa khí
dan: Chiếc ô tô này nặng hơn một tấn. | luc xe1 xuong 1.2; nhin xe1 xa
dan: Bạn gồng hết sức, bánh xe vẫn dính mặt đất. | lam an day xe1 0.05; cam an met; nhin an xa | S: KHÔNG NHÚC NHÍCH
dan: Vậy mà ấn cái kích bằng một tay là xe nhấc lên, vì sao? | lam an khoanh; cam an nghingo; nhin an gan
dan: Trong kích là hai ống thông nhau, chứa đầy dầu. | an xe1; an an; hien ep; soi ep dau; nhin ep | N: DẦU
dan: Sao không dùng không khí cho rẻ? | an ep; an an; nen ban; hien hoi; nhin hoi
dan: Vì khí bị ép là co lại, tay ấn mà xe chẳng lên. | nhap hoi; nhin hoi gan | S: KHÍ BỊ CO
dan: Dầu gần như không co, ấn bên này thì bên kia phải dâng. | an hoi; hien ep; day ep 0.1; soi ep dau; nhin ep dau | N: DẦU KHÔNG CO
dan: Bạn ấn pít tông nhỏ, dầu đẩy lên pít tông to. | hien an; lam an day ep; day ep 0.6; nhin ep xa
dan: Như bóp tuýp kem, dầu đẩy chỗ nào cũng mạnh như nhau. | soi ep pitlon; nhin ep pitlon
dan: Mặt to rộng gấp bốn, nên lực đẩy lên cũng gấp bốn. | soi ep lucnang; chi ep lucnang gấp bốn lần; nhin ep vua | N: MẠNH GẤP BỐN
dan: Như có thêm ba người nữa cùng đẩy với bạn. | soi ep vatnang; nhin ep vatnang
dan: Nhưng tay ấn xuống bốn phân, xe chỉ lên một phân. | day ep 1; soi ep pitnho; nhin ep xa | S: LÊN CÓ MỘT CHÚT
dan: Muốn nâng mạnh gấp bốn, tay phải ấn xa gấp bốn. | soi ep luctay; nhin ep pitnho | N: ĐỔI ĐƯỜNG LẤY SỨC
dan: Nên thợ phải bơm nhiều nhịp, mỗi nhịp xe lên một chút. | nhap ep; hien an; lam an day ep; nhin ep xa
dan: Nhưng dầu mà rò ra một chỗ là kích tụt xuống bất ngờ. | tat ep; rung ep dau; nhin ep dau | S: RÒ DẦU
dan: Vì thế đừng bao giờ chui xuống gầm khi xe chỉ đỡ bằng kích. | an ep; nen pho; hien xe1; hien gia; hien an; lam an lac; cam an lo; nhin an xa | N: PHẢI KÊ THÊM GIÁ ĐỠ
dan: Vậy cái kích không tạo thêm sức, nó đổi đường đi dài lấy lực lớn. | an gia; an xe1; an an; hien ep; nhap ep; nhin ep xa
dan: Nếu muốn mạnh gấp trăm lần, tay bạn phải ấn xuống bao xa? | an ep; nen pho; hien an; hien xe1; lam an xoe; cam an vui; nhin an xa` },
  { ten: 'Vì sao sau mưa có cầu vồng', giay: 60, kb: `TÊN: Nắng màu trắng, vậy bảy màu cầu vồng ở đâu ra
CAPTION: Không ai tô màu lên trời cả. Bảy màu ấy nằm sẵn trong tia nắng, chỉ chờ một giọt nước. #khoahoc #vatly #cauvong #giaithich
KIỂM: ánh sáng đỏ bị bẻ ít nhất, tím nhiều nhất; trong giọt nước tia sáng bị bẻ khi vào, dội ở mặt sau, bẻ lần nữa khi ra; đỏ ra ở góc khoảng 42 độ, tím khoảng 40 độ nên đỏ nằm ngoài; cầu vồng luôn ở phía đối diện Mặt Trời; hình lăng kính nới rộng độ tách màu cho dễ thấy
NỀN: dat
VẬT mua | may | 0.9,2.3 | 1.9x0.9x0.9 | #C9D6E4 | mây mưa
VẬT an | nguoi | -0.9,0 | 0.9x1.6x0.6 | #F2994A
VẬT cv | cauvong | 0.2,0.2,-2 | 4.6x2.9x0.2
VẬT qh | quanghoc | 0,0
VẬT giot | cau | 0.5,0.7 | 1.6x1.6x1.6 | #8FD3F4 | giọt nước
VẬT vao | mui | -1.05,1.95 | 1.2x0.34x0.2 | #FFF3C4 | nắng
VẬT tia | day | -0.3,2 > 1.24,1.7 > -0.1,0.95 | #FFF3C4
VẬT ra1 | mui | -0.55,0.3 | 1.2x0.34x0.2 | #E0312E | đỏ
VẬT ra2 | mui | -0.95,0.75 | 1.2x0.34x0.2 | #8A4FC7 | tím
VẬT g1 | cau | 1.1,2.3 | 0.5x0.5x0.5 | #E0312E | giọt cao
VẬT g2 | cau | 1.1,1.5 | 0.5x0.5x0.5 | #8A4FC7 | giọt thấp
dan: Trời hửng nắng, phía xa mưa còn lất phất. | an giot; an g1; an g2; chay mua; nhin mua xa
dan: Bỗng hiện ra một dải bảy màu vắt ngang trời. | hien cv; cam an ngac; lam an chitroi; nhin cv xa
dan: Nắng vốn màu trắng, vậy bảy màu ở đâu ra? | cam an nghingo; nhin an gan | N: MÀU Ở ĐÂU RA?
dan: Chiếu thử một tia nắng trắng vào cái gương. | an cv; hien qh; an qh langkinh; an qh tiamau; soi qh tiatoi; nhin qh | N: TIA SÁNG TRẮNG
dan: Nó bật sang hướng khác, mà vẫn trắng nguyên. | soi qh guong; nhin qh guong | S: VẪN TRẮNG
dan: Gương không tách được màu, ta thử khối thủy tinh ba cạnh. | hien qh langkinh; nhin qh langkinh | N: LĂNG KÍNH
dan: Lần này, bảy màu hiện ra trên màn. | hien qh tiamau; nhin qh xa
dan: Vào thủy tinh, ánh sáng chậm lại và bị bẻ hướng. | soi qh langkinh; nhin qh langkinh | N: BỊ BẺ HƯỚNG
dan: Đỏ bị bẻ ít nhất, tím bị bẻ nhiều nhất, nên tách nhau ra. | soi qh tiamau; nhin qh tiamau
dan: Như đoàn xe tới ngã rẽ, mỗi chiếc rẽ một góc. | nhin qh vua
dan: Vậy màu có sẵn trong nắng, thủy tinh chỉ tách ra. | soi qh tiatoi; nhin qh tiatoi
dan: Nhưng trên trời làm gì có khối thủy tinh nào? | an qh; nen dat; hien mua; chay mua; nhin mua xa | S: KHÔNG CÓ LĂNG KÍNH
dan: Có hàng triệu giọt mưa đang rơi làm thay việc đó. | an mua; an an; hien giot; nhin giot | N: GIỌT NƯỚC
dan: Nắng chui vào giọt nước, bị bẻ lần thứ nhất. | hien vao; cat giot; nhin giot xa
dan: Nó dội ở mặt sau, lúc chui ra lại bị bẻ thêm lần nữa. | cat giot; hien tia; chay tia; hien ra1; xoay ra1 228; hien ra2; xoay ra2 200; nhin giot xa | N: ĐỎ TÍM TÁCH NHAU
dan: Đỏ và tím ra lệch nhau, nên mỗi giọt chỉ gửi tới mắt bạn một màu. | cat giot; soi ra1; soi ra2; nhin ra1 xa
dan: Giọt ở cao gửi màu đỏ, giọt ở thấp gửi màu tím. | an giot; an vao; an tia; an ra1; an ra2; hien an; hien g1; hien g2; nhin an xa
dan: Góp hàng triệu giọt lại, thành dải cong bảy màu. | an g1; an g2; hien cv; lam an chitroi; nhin cv xa | N: GÓP THÀNH CẦU VỒNG
dan: Muốn thấy, bạn phải quay lưng về phía Mặt Trời. | chi an Mặt Trời ở sau lưng; cam an vui; nhin an vua
dan: Vậy bảy màu nằm sẵn trong nắng, giọt mưa chỉ tách chúng ra. | hien mua; chay mua; nhin cv xa
dan: Bạn có tự làm được cầu vồng bằng vòi tưới cây không? | an mua; cam an vui; lam an xoe; nhin an vua` },
  { ten: 'Vì sao còi xe đổi giọng khi chạy qua', giay: 60, kb: `TÊN: Xe vừa lướt qua, sao tiếng còi bỗng trầm xuống
CAPTION: Tài xế không đổi còi, tai bạn cũng không hỏng. Chính những gợn sóng âm bị dồn lại rồi giãn ra. #khoahoc #vatly #songam #giaithich
KIỂM: hiệu ứng Doppler, nguồn lại gần thì tần số nghe cao hơn, đi xa thì thấp hơn; âm thanh đi khoảng 340 mét một giây trong không khí; xe 72 cây số một giờ thì từ lúc tới sang lúc đi tần số giảm khoảng một phần chín; máy bắn tốc độ dùng sóng radio hoặc laser
NỀN: pho
VẬT xe1 | oto | -1.8,0 | 1.8x0.95x0.9 | #F28C28 | ô tô
VẬT an | nguoi | 2.1,0 | 0.9x1.6x0.6 | #2F7FD6
VẬT sa | songam | -0.3,0 | 3.6x2.3x1
VẬT bb | nguoi | -2.5,0 | 0.9x1.6x0.6 | #E8502F
VẬT ho | nuoc | 0,0 | 3.4x0.6x2.2 | #3F96E0 | chậu nước
VẬT soi1 | cau | 0,0.5 | 0.26x0.26x0.26 | #6B7280 | viên sỏi
VẬT v1 | vong | 0,0.6 | 0.8x0.05x0.8 | #FFFFFF
VẬT v2 | vong | 0,0.6 | 1.5x0.05x1.3 | #FFFFFF
VẬT v3 | vong | 0,0.6 | 2.2x0.05x1.8 | #FFFFFF
VẬT xe2 | oto | -2.4,0,-1.5 | 1.8x0.95x0.9 | #F28C28 | ô tô
dan: Chiếc xe bóp còi, chạy vụt qua mặt bạn. | an bb; an an; di xe1 1.8,0; nhin xe1 xa
dan: Lúc tới tiếng còi the thé, lúc đi bỗng trầm hẳn. | an xe1; hien an; lam an nghe; cam an ngac; nhin an vua | S: CÒI ĐỔI GIỌNG
dan: Tài xế vẫn bấm một cái còi, vậy vì sao? | cam an nghingo; nhin an gan
dan: Còi rung, đẩy không khí thành từng gợn lan ra. | an an; hien sa; day sa 0; rung sa coi; nhin sa coi | N: SÓNG ÂM
dan: Giống thả viên sỏi vào chậu nước, gợn lan thành vòng. | an sa; nen ban; hien ho; roi soi1; moc v1; moc v2; moc v3; nhin ho tren
dan: Gợn chạm tới tai thì bạn nghe thấy tiếng. | an ho; an soi1; an v1; an v2; an v3; nen pho; hien sa; hien an; lam an nghe; nhin sa xa
dan: Gợn tới càng dồn thì tiếng càng cao, tới thưa thì tiếng trầm. | an an; soi sa songtruoc; nhin sa vua | N: DÀY CAO, THƯA TRẦM
dan: Nhưng còi vẫn rung đều, vậy ai dồn gợn lại? | rung sa coi; nhin sa coi | S: CÒI VẪN RUNG ĐỀU
dan: Thử xe đứng yên, gợn cách đều, phía nào cũng nghe một giọng. | an an; day sa 0; nhin sa tren
dan: Giờ cho xe chạy, nó đuổi theo chính gợn vừa phát ra. | day sa 0.6; soi sa xe; nhin sa xe | N: XE ĐUỔI THEO SÓNG
dan: Phía trước, gợn sau sát gợn trước, bị dồn lại. | day sa 1; soi sa songtruoc; nhin sa songtruoc | S: BỊ DỒN LẠI
dan: Ai đứng phía trước sẽ nghe the thé. | hien an; lam an nghe; cam an ngac; nhin sa xa | N: NGHE CAO
dan: Phía sau, xe bỏ gợn mà đi, nên gợn giãn thưa. | an an; soi sa songsau; nhin sa songsau | S: GIÃN THƯA RA
dan: Ai đứng phía sau sẽ nghe trầm. | hien bb; lam bb nghe; nhin sa xa | N: NGHE TRẦM
dan: Lúc xe lướt qua, bạn đổi từ phía trước thành phía sau. | nen pho; hien an; hien xe2; an bb; an sa; di xe2 4.2,0; nhin an xa
dan: Đứng sát lề, bạn nghe giọng còi tụt xuống trong nháy mắt. | cam an ngac; lam an nghe; nhin an gan | S: TỤT GIỌNG
dan: Xe chạy bảy mươi hai cây số một giờ, giọng tụt khoảng một phần chín. | an an; an xe2; hien sa; day sa 0.7; chi sa xe 72 cây số một giờ; nhin sa xa | N: TỤT MỘT PHẦN CHÍN
dan: Máy bắn tốc độ bắn sóng radio vào xe, rồi đo sóng dội về dồn bao nhiêu. | soi sa songtruoc; nhin sa phai | N: SÓNG RADIO
dan: Vậy còi không đổi giọng, chỉ có gợn sóng bị dồn rồi giãn. | day sa 1; nhin sa xa
dan: Lần tới nghe xe cứu thương, bạn đoán được nó đang tới hay đi không? | an sa; nen pho; hien an; cam an vui; lam an nghe; nhin an vua` },
];
