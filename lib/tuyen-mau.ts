// Tuyến mẫu cho kênh "TAKI: Bài học kinh doanh 60 giây". Nạp vào du-lieu/tuyen khi máy chưa có tuyến nào.
// Nhân vật hư cấu, không phải người thật. Không hứa thu nhập: mỗi tập là một bài học vận hành làm được ngay.
import type { TTuyen } from './tuyen';

export const TUYEN_MAU: TTuyen = {
  ma: 'chi-mai-shop-online', ten: 'Chị Mai và shop online', kenh: 'taki-kinh-doanh',
  moTa: 'Chị Mai bán đồ gia dụng online, chạy quảng cáo đều mà cuối tháng không biết lãi lỗ. Mỗi tập chị vấp một chuyện thật của chủ shop, anh Hùng bóc bằng số, chị làm thử và đổi dần cách vận hành.',
  thongDiep: 'Tỉnh trước. Tiền sau: rõ khách, rõ số, rồi mới tăng tiền quảng cáo.',
  nhanVat: [
    { id: 'mai', tinhCach: ['nhiệt tình', 'nóng vội', 'chịu học'], mongMuon: 'shop chạy đều để có thời gian cho con', noiSo: 'tháng nào cũng đốt tiền quảng cáo mà không ra đơn', khuyetDiem: 'thấy đơn ít là tăng tiền quảng cáo ngay, không xem số', cauCuaMieng: 'Thôi cứ chạy thêm tí nữa xem sao!', cachNoi: 'nói nhanh, hay than, câu ngắn', quanHe: [{ voi: 'hung', kieu: 'được anh Hùng góp ý, hay cãi lúc đầu rồi làm theo' }, { voi: 'linh', kieu: 'chị chủ, hay giao việc gấp cho Linh' }, { voi: 'tam', kieu: 'khách quen lâu năm' }], trangThai: 'Chưa có tập nào. Chị đang chạy quảng cáo theo cảm tính, chưa có sổ theo dõi số.',
      dienVien: { id: 'mai', ten: 'Chị Mai', vai: 'Chủ shop online', nhom: 'Cửa hàng', ao: '#F97316', kieu: 'ngang', pk: 'kinh', diem: 8, giong: 'Nữ ấm' } },
    { id: 'hung', tinhCach: ['điềm tĩnh', 'thẳng thắn', 'hài hước nhẹ'], mongMuon: 'chủ shop tự đọc được số của mình', noiSo: 'người ta làm theo mà không hiểu vì sao', khuyetDiem: 'đôi lúc nói số hơi nhiều', cauCuaMieng: 'Tỉnh trước, tiền sau chị ạ.', cachNoi: 'chậm rãi, hỏi lại một câu trước khi trả lời', quanHe: [{ voi: 'mai', kieu: 'người góp ý cho chị Mai' }], trangThai: 'Người dẫn chuyện, bóc vấn đề bằng số.',
      dienVien: { id: 'hung', ten: 'Anh Hùng', vai: 'Người dẫn chuyện', nhom: 'Văn phòng', ao: '#1E40AF', toc: '#1f2937', kieu: 'ngan', pk: 'cavat', diem: 9, giong: 'dan' } },
    { id: 'linh', tinhCach: ['nhanh nhẹn', 'thật thà', 'hơi rụt rè'], mongMuon: 'được chị Mai tin giao việc lớn', noiSo: 'làm sai bị mắng', khuyetDiem: 'thấy sai mà ngại nói', cauCuaMieng: 'Dạ, để em xem lại số ạ.', cachNoi: 'lễ phép, hay dạ vâng', quanHe: [{ voi: 'mai', kieu: 'nhân viên sale của chị Mai' }], trangThai: 'Trả lời tin nhắn khách, chưa được giao xem số.',
      dienVien: { id: 'linh', ten: 'Bạn Linh', vai: 'Nhân viên sale', nhom: 'Cửa hàng', ao: '#16A34A', toc: '#5b3a1e', kieu: 'bui', pk: 'tai', diem: 7, giong: 'Nữ trẻ sáng' } },
    { id: 'tam', tinhCach: ['khó tính', 'trung thành', 'nói thẳng'], mongMuon: 'mua đúng hàng tốt, được nhớ mặt', noiSo: 'bị bán hàng kém chất lượng', khuyetDiem: 'chê thẳng làm chủ shop chột dạ', cauCuaMieng: 'Bán cho chú thì phải nói thật.', cachNoi: 'giọng trầm, nói ít mà chắc', quanHe: [{ voi: 'mai', kieu: 'khách quen mua nhiều năm' }], trangThai: 'Khách quen, mua đều mỗi tháng.',
      dienVien: { id: 'tam', ten: 'Chú Tâm', vai: 'Khách quen', nhom: 'Khách', ao: '#0D9488', toc: '#9ca3af', da: '#EDB88B', kieu: 'hoi', rau: 1, diem: 7, giong: 'Nam lớn tuổi' } },
  ],
  buoc: [
    { nac: 'Khởi đầu', ten: 'Đơn nhiều mà cuối tháng vẫn hụt tiền', muc: 'Giới thiệu chị Mai qua một buổi tối đếm đơn; anh Hùng hỏi một câu về lãi trên mỗi đơn mà chị không trả lời được.' },
    { nac: 'Va vấp', ten: 'Tăng gấp đôi tiền quảng cáo', muc: 'Chị Mai làm đúng câu cửa miệng, tăng tiền quảng cáo; đơn tăng ít hơn chi phí. Anh Hùng chỉ cách tính chi phí trên một đơn.' },
    { nac: 'Thất bại', ten: 'Mất khách quen vì chạy theo khách mới', muc: 'Chú Tâm phàn nàn bị trả lời chậm, bỏ đi; chị nhận ra khách cũ mua lại rẻ hơn tìm khách mới.' },
    { nac: 'Nhận ra', ten: 'Ba con số xem mỗi tối', muc: 'Linh dám nói số thật; chị Mai lập sổ ba con số: chi phí một đơn, lãi một đơn, khách quay lại.' },
    { nac: 'Thay đổi', ten: 'Giao việc cho Linh theo số', muc: 'Chị Mai giao Linh chăm khách cũ theo danh sách, không làm gấp theo cảm tính.' },
    { nac: 'Kết quả', ten: 'Tháng đầu tiên biết rõ lãi lỗ', muc: 'Chú Tâm quay lại; chị Mai giảm tiền quảng cáo mà vẫn rõ lãi. Kết bằng bài học, không hứa con số thu nhập.' },
  ],
  so: [], deXuat: [], choDuyet: [],
  docTen: { TAKI: 'Ta ki', shop: 'sốp', online: 'on lai' },
  tao: 0, sua: 0,
};
