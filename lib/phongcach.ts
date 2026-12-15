// Hệ thống phong cách phim, 4 tầng độc lập: A bộ nét, B bảng màu và ánh sáng, C cách kể, D bộ chữ và phụ đề.
// Một gói phong cách = A + B + D đặt sẵn. Phim chọn một gói rồi tùy biến đè lên (phim.tuy), và chọn cách kể riêng (phim.cachKe).
import { goiTheoMa, KHO } from './kho';
import { datTuongPhan, type Loc, type Phu } from './mau';

export type KieuTo = 'phang' | 'bong' | 'loang';
export const TEN_TO: Record<string, string> = { phang: 'Tô phẳng', bong: 'Phẳng có một lớp bóng', loang: 'Loang màu nước' };
export type KieuNet = 'tron' | 'chi' | 'phan' | 'khac' | 'but' | 'kythuat' | 'sang' | 'cham' | 'luoi' | 'sap' | 'mucnho' | 'dut' | 'chamtron' | 'doi' | 'catgiay' | 'vuong' | 'manh' | 'dam' | 'phac' | 'nuoc';
/** Tầng A, chất nét: cùng một hình nhưng mỗi kiểu nét để lại dấu tay khác hẳn nhau. */
export const TEN_NET: Record<string, string> = { tron: 'Nét trơn', chi: 'Bút chì gạch bóng', phan: 'Phấn đứt quãng', khac: 'Khắc gỗ lệch bản', but: 'Bút lông mực', kythuat: 'Nét kỹ thuật hai lớp', sang: 'Nét neon phát sáng', cham: 'Chấm in lưới', luoi: 'Gạch chéo đan lưới', sap: 'Bút sáp màu', mucnho: 'Mực nho đậm nhạt', dut: 'Nét đứt', chamtron: 'Nét chấm tròn', doi: 'Nét đôi lệch', catgiay: 'Cắt giấy nổi', vuong: 'Nét vuông góc cạnh', manh: 'Nét mảnh nhẹ', dam: 'Nét đậm truyện tranh', phac: 'Phác thảo nhiều nét', nuoc: 'Viền màu nước nhòe' };
export const TEN_GIAY: Record<string, string> = { khong: 'Không', hat: 'Hạt giấy nhẹ', van: 'Vân giấy rõ', cham: 'Chấm in báo', luoi: 'Lưới kẻ ô', phan: 'Bụi phấn' };
export const TEN_BONG: Record<string, string> = { khong: 'Không bóng', cung: 'Bóng cứng lệch', vien: 'Viền trắng nhãn dán', sang: 'Quầng sáng' };
/** Font đều có giấy phép mở OFL và đủ dấu tiếng Việt. */
export const TEN_FONT: Record<string, string> = { montserrat: 'Montserrat', bevietnam: 'Be Vietnam Pro', baloo: 'Baloo 2', lora: 'Lora', patrick: 'Patrick Hand' };
export const HO_FONT: Record<string, string> = { montserrat: 'Montserrat', bevietnam: '"Be Vietnam Pro"', baloo: '"Baloo 2"', lora: 'Lora', patrick: '"Patrick Hand"' };
export const MO_FONT: Record<string, string> = { montserrat: 'đậm, hiện đại', bevietnam: 'gọn, dễ đọc', baloo: 'tròn, vui', lora: 'có chân, trang trọng', patrick: 'viết tay' };
export const TEN_KIEU_TD: Record<string, string> = { nghieng: 'Nghiêng có viền', hop: 'Hộp màu', gach: 'Gạch chân', bong: 'Chữ to bóng cứng', nghethuat: 'Chữ nghệ thuật viền dày' };
export const TEN_PHU_DE: Record<string, string> = { nhan: 'Nhấn từ khóa', cau: 'Cả câu một màu', chay: 'Chạy theo lời', hop: 'Hộp nền tối' };
export const TEN_GIO: Record<string, string> = { ngay: 'Ban ngày', sang: 'Sáng sớm', hoanghon: 'Hoàng hôn', dem: 'Ban đêm', trongnha: 'Đèn trong nhà' };
/** Biến thể theo giờ: chỉ phủ màu lên hình và thêm một dải sáng từ trên xuống, không vẽ lại bối cảnh. */
export const GIO: Record<string, { phu?: Phu; loc?: Loc; dai?: [string, number] }> = {
  ngay: {}, sang: { phu: { mau: '#FFEFC9', k: 0.4 }, dai: ['#FFD27A', 0.3] }, hoanghon: { phu: { mau: '#FF9A5C', k: 0.5 }, dai: ['#FF5E3A', 0.32] },
  dem: { phu: { mau: '#3A4A8C', k: 0.74 }, loc: { doSang: 0.82 }, dai: ['#060A24', 0.4] }, trongnha: { phu: { mau: '#FFD79A', k: 0.3 }, dai: ['#FFE6B0', 0.22] },
};
export const TEN_CHUYEN: string[] = KHO.chuyenCanh;
export interface CachKe { ten: string; mo: string; dung: string; nhip: [number, number]; cam: string[]; chuyen: string; anh: number; mau: string[]; hay: string }
const MOI_MAY = KHO.mayQuay;
/** Tầng C. Mỗi cách kể là một bộ luật dựng: nhịp cảnh, máy quay được dùng, chuyển cảnh, tỉ lệ cảnh có ảnh thật. */
export const CACH_KE: Record<string, CachKe> = {
  kinhdoanh: { ten: 'Bài học kinh doanh', mo: 'một nhân vật chủ shop gặp chuyện, người dẫn giải thích bằng số', dung: 'bài học bán hàng, quản lý cửa hàng', nhip: [4, 6], cam: MOI_MAY.filter(m => m !== 'Rung nhẹ'), chuyen: 'Cắt thẳng', anh: 0.1, mau: ['Câu hỏi mở đầu', 'Một người dẫn chuyện', 'Hai người đối thoại', 'Số liệu lớn', 'Cảnh kết'], hay: 'bảng số, biểu đồ, nhân vật chủ shop' },
  kienthuc: { ten: 'Giải thích kiến thức', mo: 'đi từ câu hỏi đến lời giải, mỗi cảnh một ý', dung: 'khoa học, đời sống, mẹo', nhip: [4, 7], cam: ['Đẩy vào chậm', 'Lùi ra chậm', 'Đứng yên', 'Zoom nhanh vào mặt'], chuyen: 'Mờ dần', anh: 0.15, mau: ['Câu hỏi mở đầu', 'Một người dẫn chuyện', 'Số liệu lớn', 'So sánh kích thước', 'Cảnh kết'], hay: 'chữ số lớn, so sánh kích thước' },
  taihien: { ten: 'Tái hiện sự kiện thật', mo: 'kể lại chuyện đã xảy ra theo thứ tự thời gian', dung: 'lịch sử, vụ việc', nhip: [5, 6], cam: ['Đẩy vào chậm', 'Lia ngang trái', 'Lia ngang phải', 'Đứng yên'], chuyen: 'Lật trang giấy', anh: 0.4, mau: ['Thẻ tiêu đề', 'Thẻ chương', 'Dòng thời gian', 'Bản đồ có đường đi', 'Thẻ nguồn'], hay: 'nhãn ngày tháng, bản đồ, ảnh thật dán kẹp' },
  giaima: { ten: 'Phân tích giải mã', mo: 'bóc một thứ ra từng lớp, đánh số từng phần', dung: 'máy móc, quy trình, hệ thống', nhip: [6, 8], cam: ['Đứng yên', 'Đẩy vào chậm', 'Zoom nhanh vào mặt'], chuyen: 'Quét tròn', anh: 0.2, mau: ['Thẻ chương', 'Số liệu lớn', 'So sánh kích thước', 'Bảng xếp hạng', 'Thẻ nguồn'], hay: 'chú thích đánh số 1 2 3, mũi tên' },
  cothoai: { ten: 'Kể chuyện có thoại', mo: 'hai nhân vật nói qua lại, cảnh ngắn, nhiều phản ứng', dung: 'tiểu phẩm, tình huống', nhip: [3, 6], cam: ['Đứng yên', 'Zoom nhanh vào mặt', 'Nghiêng theo nhân vật', 'Rung nhẹ', 'Đẩy vào chậm'], chuyen: 'Trượt ngang', anh: 0, mau: ['Hai người đối thoại', 'Cận mặt phản ứng', 'Đám đông', 'Cảnh kết'], hay: 'hai người đối thoại, cận mặt phản ứng' },
};
export interface TuyBien {
  day?: number; rung?: number; to?: string; kieuNet?: string; giay?: string; bong?: string; net?: string;
  t1?: string; t2?: string; dat?: string; go?: string; n1?: string; n2?: string; sang?: string;
  xam?: number; nau?: number; baoHoa?: number; doSang?: number;
  chu1?: string; chu2?: string; nhan?: string; font?: string; kieuTD?: string; phuDe?: string;
}
export interface PhongCach {
  ma: string; ten: string; mo: string;
  day: number; net: string; chiNet: boolean; rung: number; to: KieuTo; kieuNet: KieuNet; giay: string; bong: string; // A
  mau: { t1: string; t2: string; dat: string; go: string; n1: string; n2: string; sang: string }; loc: Loc;    // B
  chu: { font: string; kieu: string; c1: string; c2: string; phuDe: string; nhan: string };                    // D
}
type Them = { rung: number; to: KieuTo; kn?: KieuNet; giay: string; bong?: string; loc?: Loc; font: string; kieu: string; phuDe?: string };
/** Phần bộ nét, giấy, bóng, lọc màu và bộ chữ của 20 gói có sẵn. */
const THEM: Record<string, Them> = {
  vien: { rung: 0.25, to: 'bong', giay: 'hat', font: 'montserrat', kieu: 'nghieng' },
  phang: { rung: 0, to: 'phang', giay: 'khong', font: 'bevietnam', kieu: 'hop' },
  giay: { rung: 0, to: 'phang', giay: 'van', bong: 'cung', font: 'baloo', kieu: 'hop' },
  chi: { rung: 0.8, to: 'phang', kn: 'chi', giay: 'hat', loc: { xam: 1 }, font: 'patrick', kieu: 'gach', phuDe: 'cau' },
  nuoc: { rung: 0.35, to: 'loang', giay: 'van', loc: { baoHoa: 0.8 }, font: 'lora', kieu: 'gach' },
  phan: { rung: 0.7, to: 'phang', kn: 'phan', giay: 'phan', font: 'patrick', kieu: 'gach' },
  truyen: { rung: 0.1, to: 'bong', kn: 'cham', giay: 'cham', loc: { baoHoa: 1.4, doTuongPhan: 1.1 }, font: 'baloo', kieu: 'bong' },
  giaydo: { rung: 0.4, to: 'phang', kn: 'but', giay: 'van', loc: { nau: 0.75 }, font: 'lora', kieu: 'nghieng' },
  neon: { rung: 0, to: 'phang', kn: 'sang', giay: 'khong', bong: 'sang', font: 'montserrat', kieu: 'bong' },
  kythuat: { rung: 0, to: 'phang', kn: 'kythuat', giay: 'luoi', font: 'bevietnam', kieu: 'hop', phuDe: 'hop' },
  pastel: { rung: 0.15, to: 'phang', giay: 'hat', loc: { baoHoa: 0.75, doSang: 1.06 }, font: 'baloo', kieu: 'nghieng' },
  taki: { rung: 0, to: 'phang', giay: 'khong', font: 'montserrat', kieu: 'hop' },
  dangian: { rung: 0.6, to: 'phang', kn: 'khac', giay: 'van', loc: { baoHoa: 1.1 }, font: 'lora', kieu: 'nghieng' },
  apphich: { rung: 0.2, to: 'bong', kn: 'khac', giay: 'hat', loc: { doTuongPhan: 1.08, baoHoa: 0.85 }, font: 'montserrat', kieu: 'bong' },
  toisang: { rung: 0, to: 'phang', giay: 'khong', font: 'lora', kieu: 'gach' },
  nhandan: { rung: 0, to: 'phang', giay: 'khong', bong: 'vien', font: 'baloo', kieu: 'hop' },
  muctau: { rung: 0.5, to: 'loang', kn: 'but', giay: 'van', loc: { xam: 1, doTuongPhan: 1.15 }, font: 'lora', kieu: 'gach', phuDe: 'cau' },
  keongot: { rung: 0.1, to: 'bong', giay: 'khong', loc: { baoHoa: 1.35 }, font: 'baloo', kieu: 'bong' },
  baoin: { rung: 0.5, to: 'phang', kn: 'cham', giay: 'cham', loc: { nau: 0.5, xam: 0.7, doTuongPhan: 1.2 }, font: 'lora', kieu: 'hop', phuDe: 'hop' },
  xanhla: { rung: 0.2, to: 'bong', giay: 'hat', font: 'bevietnam', kieu: 'nghieng' },
};
export const NGUONG_CHU = 4.5;
/** Phong cách cuối cùng của một phim: gói có sẵn, cộng phần tùy biến đè lên. Màu chữ của gói có sẵn luôn được đẩy cho đạt ngưỡng tương phản. */
export function phongCachCua(p: { goi: string; tuy?: TuyBien }): PhongCach {
  const g = goiTheoMa(p.goi), th = THEM[g.k] ?? THEM.vien, t = p.tuy ?? {}, c2 = t.chu2 ?? g.chu2;
  return {
    ma: g.k, ten: g.ten, mo: g.mo,
    day: t.day ?? g.day, net: t.net ?? g.net, chiNet: !!g.kn, rung: t.rung ?? th.rung, to: (t.to as KieuTo) ?? th.to, kieuNet: (t.kieuNet as KieuNet) ?? th.kn ?? 'tron', giay: t.giay ?? th.giay, bong: t.bong ?? th.bong ?? 'khong',
    mau: { t1: t.t1 ?? g.t1, t2: t.t2 ?? g.t2, dat: t.dat ?? g.dat, go: t.go ?? g.go, n1: t.n1 ?? g.n1, n2: t.n2 ?? g.n2, sang: t.sang ?? g.sang },
    loc: { ...th.loc, ...(t.xam !== undefined ? { xam: t.xam } : {}), ...(t.nau !== undefined ? { nau: t.nau } : {}), ...(t.baoHoa !== undefined ? { baoHoa: t.baoHoa } : {}), ...(t.doSang !== undefined ? { doSang: t.doSang } : {}) },
    chu: { font: t.font ?? th.font, kieu: t.kieuTD ?? th.kieu, c1: t.chu1 ?? datTuongPhan(g.chu1, c2, NGUONG_CHU), c2, phuDe: t.phuDe ?? th.phuDe ?? 'nhan', nhan: t.nhan ?? '#FDBA74' },
  };
}
export const cachKeCua = (ma?: string): CachKe => CACH_KE[ma ?? 'kinhdoanh'] ?? CACH_KE.kinhdoanh;
