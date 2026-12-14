// Template kênh: gói phong cách + kiểu vẽ nhân vật + cách kể + công thức phim + nhạc + khổ + mẫu tiêu đề + hashtag cố định + lịch đăng.
// Chọn kênh rồi chỉ cần đưa đề tài, dây chuyền làm phần còn lại theo đúng nhận diện của kênh.
import type { TPhim } from './schema';

export interface Kenh {
  ten: string; mo: string; congThuc: string; goi: string; kieuNV: TPhim['kieuNV']; cachKe: TPhim['cachKe']; nhac: string; kho: TPhim['kho'];
  /** Mẫu tiêu đề: agent viết tiêu đề theo khuôn này. */
  mauTieuDe: string; hashtag: string[]; lich: string; goiYDeTai: string[];
}
export const KENH: Record<string, Kenh> = {
  'taki-kinh-doanh': {
    ten: 'TAKI: Bài học kinh doanh 60 giây', mo: 'mỗi phim một chuyện có thật của chủ shop, bóc bằng số, kết bằng việc làm được ngay',
    congThuc: 'kinhdoanh60', goi: 'taki', kieuNV: 'chibi', cachKe: 'kinhdoanh', nhac: 'kinhdoanh', kho: '9:16',
    mauTieuDe: 'Một câu hỏi hoặc con số bất ngờ về đúng vấn đề của chủ shop, dưới 70 ký tự', hashtag: ['#TAKI', '#BaiHocKinhDoanh', '#ChuShop'],
    lich: 'Thứ 2, 4, 6 lúc 11:30', goiYDeTai: ['Vì sao quán đông khách mà cuối tháng vẫn lỗ', 'Giảm giá 30% có làm shop lãi hơn không', 'Ba con số chủ shop phải xem mỗi tối'],
  },
  'taki-su-viet': {
    ten: 'Sử Việt 2 phút', mo: 'kể một trận đánh hay một sự kiện có thật theo mốc thời gian, mọi câu có nguồn',
    congThuc: 'trandanh', goi: 'giaydo', kieuNV: 'chibi', cachKe: 'taihien', nhac: 'hungtrang', kho: '16:9',
    mauTieuDe: 'Tên sự kiện kèm năm và một chi tiết gây tò mò, dưới 80 ký tự', hashtag: ['#SuViet', '#LichSuVietNam', '#KeChuyenLichSu'],
    lich: 'Thứ 7 lúc 20:00', goiYDeTai: ['Ngô Quyền và trận Bạch Đằng năm 938', 'Lý Thường Kiệt đánh Tống trên sông Như Nguyệt', 'Trận Chi Lăng năm 1427'],
  },
  'taki-giai-ma': {
    ten: 'Giải mã cỗ máy', mo: 'bóc một cỗ máy hay một quy trình ra từng phần, đánh số, giải thích cách chạy',
    congThuc: 'giaima', goi: 'kythuat', kieuNV: 'phang', cachKe: 'giaima', nhac: 'suynghi', kho: '16:9',
    mauTieuDe: 'Bên trong một thứ quen thuộc có gì, dưới 70 ký tự', hashtag: ['#GiaiMa', '#KhoaHocDoiSong', '#CachHoatDong'],
    lich: 'Chủ nhật lúc 09:00', goiYDeTai: ['Máy pha cà phê espresso tạo áp suất thế nào', 'Vì sao tủ lạnh làm lạnh được', 'Máy POS bán hàng ghi đơn ra sao'],
  },
};
/** Áp nhận diện kênh lên phim gốc của dây chuyền: phong cách, kiểu vẽ, cách kể, nhạc, khổ. Đoàn diễn viên và giọng giữ nguyên. */
export function apKenh(p: TPhim, ma: string): TPhim {
  const k = KENH[ma]; if (!k) return p;
  return { ...p, goi: k.goi, kieuNV: k.kieuNV, cachKe: k.cachKe, nhac: k.nhac as TPhim['nhac'], kho: k.kho, tuy: undefined };
}
/** Đoạn dặn thêm cho agent viết gói đăng bài khi việc thuộc một kênh. */
export function danKenh(ma?: string): string {
  const k = ma ? KENH[ma] : undefined; if (!k) return '';
  return `\n\nKÊNH: ${k.ten}. Tiêu đề theo khuôn: ${k.mauTieuDe}. Hashtag BẮT BUỘC có đủ: ${k.hashtag.join(' ')} (thêm 2 đến 4 hashtag theo đề tài).`;
}
