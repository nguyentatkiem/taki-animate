// Dây chuyền 10 trạm: phần dùng chung cho máy chủ và giao diện (kiểu dữ liệu, tên trạm, các phép kiểm thuần).
// Không đụng tệp, không gọi AI, nên kiểm thử được trọn.

import { CONG_THUC } from './mau-canh';
export interface Tram { ten: string; agent: string; ra: string; cong: string }
export const TRAM: Tram[] = [
  { ten: 'Săn đề tài', agent: 'Agent Săn đề tài', ra: '10 đề tài có điểm', cong: 'không trùng phim cũ' },
  { ten: 'Tra cứu', agent: 'Agent Tra cứu', ra: 'bảng sự kiện, dòng nào cũng có nguồn', cong: 'dòng không nguồn thì loại' },
  { ten: 'Biên kịch', agent: 'Agent Biên kịch', ra: 'kịch bản theo nhịp công thức', cong: 'chấm thang 100, dưới 85 viết lại' },
  { ten: 'Soát sự thật', agent: 'Agent Soát sự thật', ra: 'bảng từng câu: có nguồn, thiếu nguồn, sai', cong: '0 câu thiếu nguồn với phim lịch sử, khoa học' },
  { ten: 'Đạo diễn', agent: 'Agent Đạo diễn', ra: 'tệp phim: cảnh, bố cục, máy quay, chữ', cong: 'hợp lệ, không lỗi bố cục' },
  { ten: 'Tuyển vai và đạo cụ', agent: 'Agent Tuyển vai', ra: 'nhân vật, bối cảnh, đồ vật; vật kho chưa có thì agent vẽ mới', cong: 'mọi thứ trong phim có trong kho, vật vẽ mới từ 7 điểm' },
  { ten: 'Ảnh thật', agent: 'Agent Ảnh thật', ra: 'ảnh có tác giả và giấy phép', cong: 'chỉ nhận CC0, PD, CC BY, CC BY-SA' },
  { ten: 'Lồng tiếng', agent: 'Agent Âm thanh', ra: 'tệp tiếng từng câu và mốc thời gian', cong: 'đo độ dài từng câu, bắt câu đọc bất thường' },
  { ten: 'Dựng và chấm phim', agent: 'Agent Dựng hình', ra: 'MP4, ảnh mỗi cảnh, điểm cả phim thang 100', cong: 'không lỗi bố cục, cả phim từ 90 điểm; dưới 90 tự sửa hình và nhịp tối đa 2 lần' },
  { ten: 'Đóng gói', agent: 'Agent Đóng gói', ra: 'tiêu đề, mô tả, hashtag, ảnh bìa', cong: 'chấm thang TAKI 100, không tự đăng' },
];
export const CHE_DO: Record<CheDo, string> = { a: 'Tự động hết, chỉ dừng khi lỗi', b: 'Dừng duyệt sau kịch bản và trước khi xuất', c: 'Từng trạm một' };
export type CheDo = 'a' | 'b' | 'c';
export type TrangThaiViec = 'cho' | 'chay' | 'dung' | 'loi' | 'xong' | 'huy';
export type TrangThaiTram = 'chua' | 'chay' | 'xong' | 'loi' | 'bo';
export const TEN_TRANG_VIEC: Record<TrangThaiViec, string> = { cho: 'Đang xếp hàng', chay: 'Đang chạy', dung: 'Chờ bạn', loi: 'Lỗi', xong: 'Xong', huy: 'Đã hủy' };
export interface TramTT { tt: TrangThaiTram; bd?: number; kt?: number; soAI: number; tom?: string; cong?: { dat: boolean; chu: string } }
export interface DongNhatKy { luc: number; tram: number; chu: string; loai?: 'loi' | 'cong' | 'canh' }
export interface Viec {
  id: string; tao: number; deTai: string; tuSan: boolean; goiY?: string; ma: string; kenh?: string;
  /** Tập thuộc tuyến nhân vật nào, ở nấc thứ mấy của kế hoạch tuyến. */
  tuyen?: string; buoc?: number;
  /** Phim 1 chạm: điểm Agent Điều phối ước cho phương án lúc đề xuất, để đo độ lệch với điểm chấm thật. */
  uoc?: number; kho: '16:9' | '9:16' | '1:1'; cheDo: CheDo; tran: number;
  soLanAI: number; tt: TrangThaiViec; choDuyet?: 'kb' | 'xuat' | 'buoc' | 'cong' | 'tran'; daDuyet: string[]; lyDo?: string;
  tram: TramTT[]; nhatKy: DongNhatKy[]; tienDo?: { tram: number; k: number; chu: string }; kq: { ten?: string; mp4?: string; mp4Doc?: string; dai?: number; diemKB?: number; diemGoi?: number; diemPhim?: number };
}
/** Trần cao nhất một phim được nâng tới (Sếp duyệt nâng từ 80 lên 100 ngày 15/12/2026 để đo lại tập cũ). */
export const TRAN_TOI_DA = 130;
export const TRAN_MAC_DINH = 40; // một lượt đủ 10 trạm tốn 26 đến 30 lần (đo 12-15/12), chừa chỗ cho cổng chữ và một lần chấm lại
/** Hai điểm dừng duyệt của chế độ b: sau trạm Soát sự thật (xem kịch bản) và trước trạm Dựng (xem trước khi xuất). */
export const DIEM_DUYET: Record<'kb' | 'xuat', number> = { kb: 4, xuat: 8 };

/** Phần trăm cả việc: mỗi trạm một phần mười, trạm đang chạy cộng thêm phần đã làm. */
export function phanTram(v: Pick<Viec, 'tram' | 'tienDo' | 'tt'>): number {
  if (v.tt === 'xong') return 100;
  const xong = v.tram.filter(t => t.tt === 'xong' || t.tt === 'bo').length, k = v.tienDo && v.tram[v.tienDo.tram]?.tt === 'chay' ? v.tienDo.k : 0;
  return Math.min(99, Math.round((xong + k) * 10));
}
/** Trạm đầu tiên chưa xong: dây chuyền chạy tiếp từ đây sau khi đứt. */
export const tramDo = (v: Pick<Viec, 'tram'>) => v.tram.findIndex(t => t.tt !== 'xong' && t.tt !== 'bo');

// ---------- So trùng đề tài ----------
const DUNG = new Set('và của cho là thì mà với những các một hai ba bao vì sao thế nào làm sao không có được trong ngoài khi đã đang sẽ này đó ấy bạn ta mình'.split(' '));
export const khongDau = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const tuKhoa = (s: string) => new Set(s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w && !DUNG.has(w)).map(khongDau));
/** Độ giống hai đề tài theo từ khóa (0 đến 1). Bỏ dấu, bỏ hư từ. */
export function doGiong(a: string, b: string): number {
  const x = tuKhoa(a), y = tuKhoa(b); if (!x.size || !y.size) return 0;
  let chung = 0; for (const w of x) if (y.has(w)) chung++;
  return chung / Math.min(x.size, y.size) * 0.5 + chung / new Set([...x, ...y]).size * 0.5;
}
export const NGUONG_TRUNG = 0.6;
export function trungVoi(deTai: string, cu: string[]): string | null { let tot = 0, ten: string | null = null; for (const c of cu) { const g = doGiong(deTai, c); if (g > tot) { tot = g; ten = c; } } return tot >= NGUONG_TRUNG ? ten : null; }

// ---------- Bảng sự kiện ----------
export interface Nguon { so: number; ten: string; url: string; mien: string; doan: string }
export interface SuKien { so: number; t: string; nguon: number[] }
const SO = /\d[\d.,]*/g;
const chuanSo = (s: string) => s.replace(/[.,](?=\d{3}\b)/g, '').replace(/,/g, '.');
/** Cổng trạm Tra cứu: dòng không có nguồn hợp lệ thì loại; dòng có con số mà số đó không có trong văn bản nguồn cũng loại (chặn AI bịa số). */
export function locSuKien(tho: { t?: unknown; nguon?: unknown }[], nguon: Nguon[]): { giu: SuKien[]; loai: { t: string; lyDo: string }[] } {
  const giu: SuKien[] = [], loai: { t: string; lyDo: string }[] = [];
  for (const r of tho) {
    const t = typeof r.t === 'string' ? r.t.trim().slice(0, 240) : ''; if (!t) continue;
    const ng = (Array.isArray(r.nguon) ? r.nguon : [r.nguon]).map(Number).filter(n => nguon.some(x => x.so === n));
    if (!ng.length) { loai.push({ t, lyDo: 'không có nguồn' }); continue; }
    const vanBan = ng.map(n => chuanSo(nguon.find(x => x.so === n)!.doan)).join(' ');
    const lech = (t.match(SO) ?? []).map(chuanSo).filter(s => s.replace(/\D/g, '').length >= 2 && !vanBan.includes(s.replace(/\.$/, '')));
    if (lech.length) { loai.push({ t, lyDo: `số ${lech.join(', ')} không có trong nguồn` }); continue; }
    giu.push({ so: giu.length + 1, t, nguon: [...new Set(ng)] });
  }
  return { giu, loai };
}

// ---------- Soát sự thật ----------
export type KieuCau = 'nguon' | 'vidu' | 'ke' | 'thieu' | 'sai';
export const TEN_KIEU_CAU: Record<KieuCau, string> = { nguon: 'có nguồn', vidu: 'số ví dụ', ke: 'lời kể, không nêu sự kiện', thieu: 'thiếu nguồn', sai: 'sai so với nguồn' };
export interface DongSoat { canh: number; cau: number; chu: string; kieu: KieuCau; suKien: number[]; ghi: string }
/** Phim lịch sử và giải mã cỗ máy là phim kiến thức: không được câu nào thiếu nguồn. Phim kinh doanh dùng số ví dụ nên chỉ chặn câu sai. */
export const LA_KIEN_THUC = (ma: string) => { const g = CONG_THUC[ma]?.goc ?? ma; return ['trandanh', 'giaima', 'visao', 'convat', 'vuan'].includes(g); };
export function congSoat(ma: string, ds: DongSoat[]): { dat: boolean; chu: string; xau: DongSoat[] } {
  const sai = ds.filter(d => d.kieu === 'sai'), thieu = ds.filter(d => d.kieu === 'thieu'), xau = LA_KIEN_THUC(ma) ? [...sai, ...thieu] : sai;
  return { dat: !xau.length, xau, chu: `${ds.length} câu: ${ds.filter(d => d.kieu === 'nguon').length} có nguồn, ${ds.filter(d => d.kieu === 'vidu').length} số ví dụ, ${ds.filter(d => d.kieu === 'ke').length} lời kể, ${thieu.length} thiếu nguồn, ${sai.length} sai` };
}

// ---------- Chấm thang TAKI ----------
export const TIEU_CHI = { hook: 'Câu móc', camXuc: 'Cảm xúc', giaTri: 'Giá trị', deHieu: 'Dễ hiểu', cta: 'Lời kêu gọi' } as const;
export type Diem = Record<keyof typeof TIEU_CHI, number>;
export const tongDiem = (d: Partial<Diem>) => (Object.keys(TIEU_CHI) as (keyof Diem)[]).reduce((a, k) => a + Math.max(0, Math.min(20, Number(d[k]) || 0)), 0);
export const NGUONG_KB = 85, NGUONG_GOI = 70;

// ---------- Lồng tiếng ----------
/** Tốc độ đọc từng câu (tiếng mỗi giây). Ngoài khoảng 1,6 đến 7,5 thì gần như chắc giọng đọc sót, đọc thừa hoặc kẹt. */
export function cauBatThuong(cau: { canh: number; chu: string; tieng: number; dai: number }[]): { canh: number; chu: string; toc: number }[] {
  return cau.map(c => ({ canh: c.canh, chu: c.chu, toc: c.tieng / Math.max(0.05, c.dai) })).filter(c => c.toc < 1.6 || c.toc > 7.5);
}

// ---------- Gói đăng bài ----------
const CAM_TU = ['cam kết 100%', 'thần thánh', 'làm giàu nhanh', 'bao lãi', 'chắc chắn giàu', 'thu nhập khủng'];
export function tuCam(s: string): string[] { const x = s.toLowerCase(); return CAM_TU.filter(t => x.includes(t)); }
export function chuanHashtag(ds: unknown): string[] {
  return [...new Set((Array.isArray(ds) ? ds : []).map(h => '#' + khongDau(String(h)).replace(/[^a-z0-9]/g, '')).filter(h => h.length > 2))].slice(0, 8);
}
