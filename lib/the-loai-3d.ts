// Thể loại phim 3D: thứ người dùng chọn đầu tiên. Mỗi thể loại quyết cách kể, người dẫn, chất hình, độ dài, đoàn vai và nhạc hợp nhất; người dùng đổi lại được hết.
// Cách kể chạy trên hai lõi có sẵn: doithuong là nhân vật tự kể xưng "mình", dautron là người dẫn vô hình kể.
import type { Kieu3D } from './phim-3d';
export interface TheLoai { nhom: string; ten: string; mo: string; mau: string; kieu: Kieu3D; giay: number; kho: '9:16' | '16:9'; phuDe: boolean; chat: string; dang: 'nguoi' | 'tron'; vai: string[]; goi: string[]; /** đoàn vai cho từng câu gợi ý, thiếu thì dùng vai */ goiVai?: string[][]; /** nơi chốn hợp, gợi cho Biên kịch */ noi?: string[]; /** công thức kể, bỏ trống là dùng công thức gốc của lõi */ ct?: string; /** gọi người xem là "bạn", vai chính là Bạn */ ban?: boolean; /** điều máy soát bắt buộc phải có */ can: { so?: boolean; man?: boolean; hoi?: boolean }; /** đổi nhạc của lõi */ nhac?: Partial<Record<'vui' | 'nghi' | 'cang' | 'buon' | 'mo' | 'ket', string>> }
export const NHOM_TL: Record<string, { ten: string; mo: string }> = { giaithich: { ten: 'Giải thích', mo: 'Người xem hiểu ra một điều' }, kechuyen: { ten: 'Kể chuyện đời', mo: 'Người thật, việc thường ngày' }, tuongtuong: { ten: 'Tưởng tượng', mo: 'Thế giới có luật riêng' } };
const MINH = 'Một người kể chuyện của mình, xưng "mình", quá khứ gần. "dan" là tiếng của vai khai đầu tiên.', DAN = 'Người dẫn vô hình kể ở ngôi thứ ba, thì hiện tại. "dan" là người dẫn, không phải một vai.';
export const THE_LOAI: Record<string, TheLoai> = {
  khoahoc: { nhom: 'giaithich', ten: 'Khoa học', mo: 'Trả lời một câu “vì sao” bằng mô hình 3D', mau: '#7FD3B4', kieu: 'khoahoc', giay: 30, kho: '9:16', phuDe: true, chat: 'hoathinh', dang: 'nguoi', vai: [], goi: [], can: {} },
  meo: { nhom: 'giaithich', ten: 'Mẹo làm được ngay', mo: 'Một lỗi hay gặp, ba bước chữa', mau: '#FFD166', kieu: 'doithuong', giay: 60, kho: '9:16', phuDe: true, chat: 'hoathinh', dang: 'nguoi', vai: ['thu', 'nam'], noi: ['bep', 'phongkhach', 'phongngu', 'vanphong'], can: {},
    goi: ['Tủ lạnh có mùi dù vừa lau hôm qua', 'Áo trắng giặt mãi vẫn ngả vàng', 'Gọi điện cho khách mà mười người chín người bận', 'Đi siêu thị luôn mua thừa đồ'], goiVai: [['thu', 'nam'], ['thu', 'ngoai'], ['lan', 'sep'], ['nam', 'thu']],
    ct: `KIỂU "Mẹo làm được ngay": ${MINH}
1. Câu 1: đang mắc lỗi rất quen, thấy được hậu quả ngay.
2. Mình làm theo cách ai cũng làm, càng làm càng hỏng.
3. Người thứ hai nói một câu làm lộ chỗ sai.
4. Ba bước đúng, mỗi bước một việc nhìn thấy được, dưới 12 tiếng, kèm lý do ngắn.
5. Thử lại, thấy khác. Chốt bằng câu hài, không khuyên răn. Mẹo phải đúng và an toàn, không chắc thì đừng nêu.` },
  haihuoc: { nhom: 'kechuyen', ten: 'Hài đời thường', mo: 'Hiểu lầm nhỏ thành chuyện to', mau: '#FF9F6B', kieu: 'doithuong', giay: 60, kho: '9:16', phuDe: true, chat: 'nhua', dang: 'nguoi', vai: ['hung', 'mai', 'ba'], noi: ['quan', 'cho', 'pho', 'phongtro'], can: {},
    goi: ['Giao nhầm bó hoa xin lỗi cho nhà đang giận nhau', 'Nhờ hàng xóm trông gà, hàng xóm nấu cháo', 'Nhắn nhầm lời than về sếp vào nhóm công ty', 'Cả nhà giấu nhau cùng mua một chiếc bánh kem'], goiVai: [['hung', 'thu', 'nam'], ['hung', 'mai', 'ba'], ['khoa', 'sep', 'ngan'], ['nam', 'thu', 'ti', 'noi']],
    ct: `KIỂU "Hài đời thường": ${MINH}
1. Câu 1: mình đang ở giữa tình huống dở khóc dở cười, nêu ngay cái sai.
2. Lùi lại: một hiểu lầm nhỏ, hai người hiểu một câu theo hai nghĩa.
3. Mình chữa, càng chữa càng to. Ba nấc, nấc sau lố hơn nấc trước, đều có nhân quả.
4. Lật ngược: hóa ra người kia cũng đang giấu một chuyện giống hệt.
5. Câu cuối dưới 10 tiếng, nhắc lại đúng chi tiết đầu phim với nghĩa khác.
Hài đến từ tình huống và câu đối đáp tỉnh bơ, không chê ngoại hình, vùng miền, giới tính. Thoại chiếm một nửa.`, nhac: { ket: 'vui' } },
  giadinh: { nhom: 'kechuyen', ten: 'Gia đình, tình thân', mo: 'Một món đồ nhỏ, một điều chưa nói', mau: '#F7A8B8', kieu: 'doithuong', giay: 90, kho: '9:16', phuDe: true, chat: 'dienanh', dang: 'nguoi', vai: ['thu', 'ngoai', 'bong'], noi: ['bep', 'phongkhach', 'lang', 'benxe'], can: {},
    goi: ['Bà gửi thùng rau, trong đó có một lá thư', 'Bố nói không thích ăn đùi gà suốt hai mươi năm', 'Con vẽ cả nhà mà thiếu mẹ', 'Chiếc áo len đan lệch một bên tay'], goiVai: [['thu', 'ngoai', 'bong'], ['dat', 'nam', 'thu'], ['thu', 'bong', 'nam'], ['minh', 'ngoai', 'thu']],
    ct: `KIỂU "Gia đình": ${MINH}
1. Câu 1: một món đồ hay thói quen nhỏ của người thân mà mình thấy phiền.
2. Mình phản ứng vô tâm, thấy được bằng việc làm, không bằng lời tả.
3. Tình cờ mình biết lý do thật, lộ qua đồ vật chứ không qua lời giảng.
4. Mình làm một việc nhỏ để đáp lại. Người thân nói một câu rất thường.
5. Kết bằng hình ảnh món đồ đó ở chỗ mới. Không khóc lóc kéo dài, không ai chết, không khuyên răn.`, nhac: { mo: 'tinhcam', vui: 'tinhcam', ket: 'tinhcam' } },
  laman: { nhom: 'kechuyen', ten: 'Chuyện làm ăn', mo: 'Sổ sách, khách hàng, bài học tiền bạc', mau: '#F2C14E', kieu: 'doithuong', giay: 120, kho: '9:16', phuDe: true, chat: 'hoathinh', dang: 'nguoi', vai: ['lan', 'hung', 'mai'], noi: ['shop', 'kho', 'cho', 'quan'], can: { so: true, man: true },
    goi: ['Chị bán đồ mẹ bé đắt hàng mà cuối tháng còn 900 nghìn', 'Chú chủ quán bún bị khách chê trả lời tin nhắn chậm', 'Cô chủ xưởng may nhớ hết đơn trong đầu, trừ đơn quan trọng nhất', 'Anh bán giày ôm việc 16 tiếng một ngày vì sợ nhân viên làm sai'], goiVai: [['lan', 'hung', 'mai'], ['ba', 'hung', 'ngan'], ['hoa', 'lan', 'mai'], ['nam', 'dat', 'thu']] },
  congso: { nhom: 'kechuyen', ten: 'Công sở', mo: 'Sếp, đồng nghiệp, hạn chót', mau: '#9DB7FF', kieu: 'doithuong', giay: 60, kho: '9:16', phuDe: true, chat: 'hoathinh', dang: 'nguoi', vai: ['ngan', 'sep', 'khoa'], noi: ['vanphong', 'phonghop', 'quan', 'pho'], can: {},
    goi: ['Cuộc họp một tiếng để quyết định bao giờ họp tiếp', 'Sếp bảo làm nhanh thôi, năm phút là xong', 'Nhân viên mới sửa được lỗi mà cả phòng né ba tháng', 'Gửi báo cáo tên tệp bản cuối cùng lần thứ chín'],
    ct: `KIỂU "Công sở": ${MINH}
1. Câu 1: một yêu cầu công việc nghe rất nhỏ, kèm hạn chót.
2. Yêu cầu đó phình ra qua ba nấc, mỗi nấc do một câu nói của đồng nghiệp.
3. Mình tìm ra chỗ rối thật sự: ai cũng tưởng người khác đã biết.
4. Một câu hỏi thẳng, ngắn, gỡ được cả chuyện. Câu này người xem dùng lại được ở chỗ làm.
5. Kết: yêu cầu nhỏ tiếp theo lại tới, giống hệt câu 1. Thoại tỉnh bơ, không nói xấu ai.`, nhac: { nghi: 'kinhdoanh' } },
  hocduong: { nhom: 'kechuyen', ten: 'Học đường', mo: 'Bạn bè, thầy cô, lần đầu', mau: '#A6E07A', kieu: 'doithuong', giay: 90, kho: '9:16', phuDe: true, chat: 'hoathinh', dang: 'nguoi', vai: ['minh', 'vy', 'diep'], noi: ['lop', 'truong', 'pho', 'phongkhach'], can: {},
    goi: ['Bị gọi lên bảng đúng bài duy nhất chưa học', 'Mượn cục tẩy rồi giữ luôn ba năm', 'Đội tệ nhất lớp phải thi văn nghệ', 'Bạn mới không nói câu nào suốt tuần đầu'],
    ct: `KIỂU "Học đường": ${MINH}
1. Câu 1: mình đang bí trước mặt cả lớp, thấy được bằng việc làm.
2. Mình giấu hoặc nói dối một chuyện nhỏ, phải chữa tiếp bằng chuyện khác.
3. Một bạn hay thầy cô nhìn ra nhưng không nói thẳng, chỉ đưa cho mình một món đồ.
4. Mình tự làm điều khó, làm chưa giỏi nhưng làm thật.
5. Kết bằng món đồ đó được đưa cho người khác. Không bạo lực, không chê bai, không chuyện yêu đương của học sinh.` },
  neunhu: { nhom: 'tuongtuong', ten: 'Sẽ ra sao nếu', mo: 'Một luật kỳ lạ, bạn là vai chính', mau: '#B9A2F5', kieu: 'dautron', giay: 120, kho: '16:9', phuDe: false, chat: 'hoathinh', dang: 'tron', vai: ['khoa', 'thu'], ban: true, can: { so: true, hoi: true }, goi: ['Mỗi lời nói dối của bạn hiện thành một con số trên trán', 'Mỗi sáng bạn thức dậy với đúng số tiền mình đã cho đi hôm qua', 'Bạn nghe được giá thật của mọi món đồ khi chạm vào', 'Cả thị trấn quên bạn mỗi khi bạn thất hứa'] },
  cotich: { nhom: 'tuongtuong', ten: 'Cổ tích mới', mo: 'Làng xưa, phép lạ, cái giá phải trả', mau: '#8FD694', kieu: 'dautron', giay: 120, kho: '16:9', phuDe: false, chat: 'giaycat', dang: 'nguoi', vai: ['lanh', 'tieu', 'tien'], noi: ['lang', 'nhatranh', 'gieng', 'choxua', 'rung', 'nui', 'ruong'], can: {},
    goi: ['Chàng tiều phu nhặt được chiếc rìu biết nói thật', 'Cái giếng làng trả lại mọi thứ người ta ném xuống', 'Cô bé đổi cái bóng của mình lấy một hạt giống', 'Ông tiên cho mượn thời gian, tính lãi bằng trí nhớ'], goiVai: [['tieu', 'tien', 'lanh'], ['lanh', 'tieu', 'tien'], ['bong', 'phuthuy', 'ngoai'], ['tieu', 'tien', 'lanh']],
    ct: `KIỂU "Cổ tích mới": ${DAN} Truyện tự nghĩ, không kể lại truyện có sẵn, không mượn tên nhân vật cổ tích đã có.
1. Câu 1: điều lạ xảy ra ngay ở một nơi rất cụ thể.
2. Vai chính nhận một phép lạ kèm MỘT điều cấm, nói rõ trong một câu.
3. Dùng phép ba lần: lần một vì người khác, lần hai vì mình, lần ba phạm điều cấm.
4. Cái giá hiện ra đúng theo điều cấm đã nói. Vai chính trả giá bằng thứ mình quý, tự tay làm.
5. Kết: dấu vết của phép lạ còn lại đến giờ trong một vật quen thuộc. Lời kể có vần nhịp nhẹ, không giảng đạo lý.
Làng xưa: KHÔNG điện thoại, xe máy, đồ điện; không dùng MÀN và cú manhinh. Trong nhà thì dùng nhatranh, chợ thì dùng choxua, không dùng nơi hiện đại.`, nhac: { mo: 'phieuluu', nghi: 'phieuluu', ket: 'hoainiem' } },
  bian: { nhom: 'tuongtuong', ten: 'Bí ẩn, hồi hộp', mo: 'Manh mối cài trước, lật ở cuối', mau: '#8C9AB8', kieu: 'dautron', giay: 90, kho: '9:16', phuDe: true, chat: 'truyentranh', dang: 'nguoi', vai: ['thamtu', 'ngan', 'noi'], noi: ['pho', 'phongtro', 'kho', 'benxe'], can: {},
    goi: ['Đêm nào cũng có người gõ cửa phòng trọ số bảy, mở ra không thấy ai', 'Bức ảnh cũ có thêm một người sau mỗi lần nhìn', 'Chiếc vali ở bến xe ba năm không ai nhận', 'Cả xóm mất đúng một chiếc dép bên trái'],
    ct: `KIỂU "Bí ẩn": ${DAN}
1. Câu 1: điều bất thường, cụ thể, chưa giải thích.
2. Vai chính đi tìm qua ba nơi. Mỗi nơi được một manh mối nhìn thấy được, trong đó một manh mối dẫn sai.
3. Giữa phim: manh mối sai sụp đổ, chuyện căng hơn.
4. Lời giải dùng đúng các manh mối đã thấy, không có phép màu, không có thông tin mới. Người gây ra có lý do rất con người.
5. Câu cuối để lại một chi tiết nhỏ khiến người xem muốn xem lại từ đầu. Hồi hộp chứ không máu me, không ma quỷ dọa người.`, nhac: { mo: 'bian', vui: 'bian', nghi: 'bian', cang: 'cangthang', ket: 'bian' } },
  vientuong: { nhom: 'tuongtuong', ten: 'Viễn tưởng', mo: 'Năm sau này, máy móc và con người', mau: '#6FD3E8', kieu: 'dautron', giay: 90, kho: '16:9', phuDe: true, chat: 'neon', dang: 'nguoi', vai: ['may', 'khoa', 'ngoai'], noi: ['vutru', 'vanphong', 'pho', 'phongkhach'], can: { so: true },
    goi: ['Người máy giúp việc xin nghỉ phép một ngày', 'Chợ quê năm 2080 vẫn có người mặc cả', 'Chuyến tàu lên Mặt Trăng quên một hành khách', 'Cái máy nhớ hộ mọi thứ, trừ tên chủ của nó'],
    ct: `KIỂU "Viễn tưởng": ${DAN}
1. Câu 1: một năm hoặc con số ở tương lai, kèm một việc rất đời thường bị công nghệ làm khác đi.
2. MỘT công nghệ duy nhất, nêu nó làm được gì và không làm được gì.
3. Công nghệ đó gặp tình huống con người mà nó không hiểu, xử lý đúng luật nhưng sai lòng người.
4. Vai chính là người hoặc máy phải chọn, chọn xong mất một thứ.
5. Kết bằng việc đời thường ở câu 1, giờ làm theo cách cũ. Không tận thế, không chiến tranh.`, nhac: { mo: 'phieuluu', ket: 'hoainiem' } },
};
export const laTheLoai = (k: unknown): k is string => typeof k === 'string' && Object.hasOwn(THE_LOAI, k);
/** Phim cũ chưa ghi thể loại thì suy từ lõi đã dùng. */
export const theLoaiCua = (d: { theLoai?: string; kieu: Kieu3D }): string => (laTheLoai(d.theLoai) ? d.theLoai : { khoahoc: 'khoahoc', doithuong: 'laman', dautron: 'neunhu' }[d.kieu]);

// ---------- Phong cách ----------
export const NHOM_CHAT: Record<string, { ten: string; chat: string[] }> = { ve: { ten: 'Nét vẽ', chat: ['hoathinh', 'truyentranh', 'giaycat'] }, khoi: { ten: 'Khối 3D', chat: ['datset', 'nhua', 'dienanh'] }, dem: { ten: 'Ánh đèn', chat: ['neon'] } };
export const TEN_DANG: Record<'nguoi' | 'tron', { ten: string; mo: string }> = { nguoi: { ten: 'Dáng người thường', mo: 'Có màu da, nét mặt rõ' }, tron: { ten: 'Đầu tròn trắng', mo: 'Người nhỏ, ai cũng thấy mình trong đó' } };

/** Cổ tích lỡ dùng nơi hiện đại thì máy đổi sang nơi ngày xưa cùng công dụng, khỏi tốn một vòng sửa. */
const XUA: Record<string, string> = { phongngu: 'nhatranh', phongkhach: 'nhatranh', bep: 'nhatranh', phongtro: 'nhatranh', cho: 'choxua', shop: 'choxua', shopao: 'choxua', sieuthi: 'choxua', quan: 'choxua', viahe: 'choxua', pho: 'lang', congvien: 'gieng', cauc: 'gieng' };
export const xuaHoa = (kb: string, theLoai?: string) => (theLoai !== 'cotich' ? kb : kb.replace(/^(\s*CẢNH\s+)([a-z0-9]+)/gimu, (m, a: string, bc: string) => (Object.hasOwn(XUA, bc.toLowerCase()) ? a + XUA[bc.toLowerCase()] : m)));
