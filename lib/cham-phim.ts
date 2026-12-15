// Chấm cả phim thang 100, cổng 90. Phần đo được bằng máy (tiếng, đa dạng hình, sự thật) do code tính;
// phần cần mắt người (mở đầu, kịch bản, hình, nhịp, kết) do giám khảo AI chấm trên ảnh và lời.
// Giám khảo không nghe được, nên điểm tiếng chỉ lấy từ số đo, không để AI đoán.
import { dienTheoCau } from './engine/dien';
import type { TPhim } from './schema';

export const NGUONG_PHIM = 90;
/** Tiêu chí và điểm tối đa. may = code tự đo; ai = giám khảo chấm. */
export const TIEU_CHI_PHIM: Record<string, { ten: string; toi: number; boi: 'may' | 'ai'; tram: number; mo: string }> = {
  mo: { ten: 'Mở đầu 3 giây', toi: 20, boi: 'ai', tram: 2, mo: 'câu và hình đầu tiên có khiến người đang lướt dừng lại không' },
  kich: { ten: 'Kịch bản và giá trị', toi: 20, boi: 'ai', tram: 2, mo: 'mạch kể giữ được người xem, mỗi cảnh một ý, xem xong được điều dùng được' },
  hinh: { ten: 'Hình và chữ', toi: 15, boi: 'ai', tram: 4, mo: 'hình rõ, đẹp, chữ đọc được, nhân vật có diễn, hình minh họa đúng lời' },
  nhip: { ten: 'Nhịp', toi: 8, boi: 'ai', tram: 4, mo: 'cảnh đổi đúng lúc, không cảnh nào lê thê, có lên có xuống' },
  ket: { ten: 'Kết và kêu gọi', toi: 10, boi: 'ai', tram: 2, mo: 'kết có đọng lại một ý, có câu mời bình luận hoặc hành động' },
  daDang: { ten: 'Đa dạng hình', toi: 7, boi: 'may', tram: 4, mo: 'đo số kiểu hình, máy quay, động tác, độ dài cảnh' },
  tieng: { ten: 'Tiếng', toi: 15, boi: 'may', tram: 7, mo: 'đo âm lượng, độ khớp lời khi nghe lại, câu đọc bất thường, nhạc, tiếng động' },
  that: { ten: 'Đúng sự thật', toi: 5, boi: 'may', tram: 3, mo: 'đo từ bảng soát sự thật' },
};
export const TEN_TRAM_SUA = ['', '', 'Biên kịch', 'Soát sự thật', 'Đạo diễn', '', '', 'Lồng tiếng'];

export interface SoDoPhim { lufs: number | null; khop: number[]; batThuong: number; coNhac: boolean; soTiengDong: number; soCauSai: number; soCauThieu: number; laKienThuc: boolean }
export interface DiemMay { daDang: number; tieng: number; that: number; ghi: string[] }

const kep = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** Đa dạng hình: phim nhìn mãi một kiểu là phim chán dù từng cảnh đẹp. */
/**
 * Số dáng nhân vật thật sự hiện trên hình: động tác và tư thế tay ghi trong tệp, cộng phần nhân vật tự diễn theo từng câu lời
 * (lấy mẫu ở đầu câu, nơi động tác nhấn rõ nhất). Tư thế mặc định (đứng thở, nói, buông tay) không tính.
 */
export function soDang(p: Pick<TPhim, 'canh'> & { dienTuDong?: boolean }): number {
  const ds = new Set<string>(), them = (v: { dt?: string; tay?: string }) => { if (v.dt && v.dt !== 'noi' && v.dt !== 'tho') ds.add(`dt:${v.dt}`); if (v.tay && v.tay !== 'buong') ds.add(`tay:${v.tay}`); };
  for (const c of p.canh) for (const v of c.nv) {
    them(v);
    if (p.dienTuDong === false) continue;
    c.loi.forEach((l, j) => { const xn = c.nv.find(x => x.id === l[0])?.x; them(dienTheoCau(v, { cau: l[2], camXuc: l[1], j, tien: 0.3, laNguoiNoi: l[0] === v.id, xNguoiNoi: l[0] !== v.id ? xn : undefined })); });
  }
  return ds.size;
}
export function doDaDang(p: Pick<TPhim, 'canh'> & { dienTuDong?: boolean }): { diem: number; ghi: string[] } {
  const n = p.canh.length || 1, ghi: string[] = [];
  const kieu = new Set(p.canh.map(c => c.hinh?.k ?? (c.anh ? 'anh' : c.nv.length ? `nv${c.nv.length}` : 'trong'))).size;
  const may = new Set(p.canh.map(c => c.cam)).size;
  const dt = soDang(p);
  const dai = p.canh.map(c => c.dai), tb = dai.reduce((a, b) => a + b, 0) / n, lau = dai.filter(d => d > 9).length;
  let d = 0;
  const kk = kep(kieu / Math.min(6, Math.max(2, Math.ceil(n / 2))), 0, 1); d += 2.5 * kk; if (kk < 0.7) ghi.push(`chỉ ${kieu} kiểu hình cho ${n} cảnh`);
  const mm = kep(may / Math.min(4, n), 0, 1); d += 1.5 * mm; if (mm < 0.7) ghi.push(`chỉ ${may} kiểu máy quay`);
  const dd = kep(dt / 6, 0, 1); d += 1.5 * dd; if (dd < 0.7) ghi.push(`nhân vật chỉ có ${dt} dáng (động tác và tư thế tay)`);
  const nn = tb <= 6.5 && !lau ? 1 : tb <= 8 && lau <= 1 ? 0.5 : 0; d += 1.5 * nn; if (nn < 1) ghi.push(`cảnh dài trung bình ${tb.toFixed(1)} giây${lau ? `, ${lau} cảnh quá 9 giây` : ''}`);
  return { diem: Math.round(d * 10) / 10, ghi };
}
/** Tiếng: chấm bằng số đo, không bằng cảm giác. */
export function doTieng(s: SoDoPhim): { diem: number; ghi: string[] } {
  const ghi: string[] = []; let d = 0;
  if (s.lufs === null) ghi.push('chưa đo được âm lượng'); else { const l = Math.abs(s.lufs + 14); d += l <= 1 ? 4 : l <= 2 ? 2.5 : 0; if (l > 1) ghi.push(`âm lượng ${s.lufs} LUFS, chuẩn là -14`); }
  if (!s.khop.length) { d += 2; ghi.push('chưa nghe lại bằng Whisper'); } else { const tb = s.khop.reduce((a, b) => a + b, 0) / s.khop.length, sai = s.khop.filter(k => k < 0.75).length; d += kep((tb - 0.75) / 0.2, 0, 1) * 4 - Math.min(2, sai * 0.5); if (tb < 0.95 || sai) ghi.push(`nghe lại khớp trung bình ${Math.round(tb * 100)}%, ${sai} câu nghi đọc sai`); }
  d += s.batThuong ? Math.max(0, 3 - s.batThuong) : 3; if (s.batThuong) ghi.push(`${s.batThuong} câu đọc nhanh hoặc chậm bất thường`);
  d += s.coNhac ? 2 : 0; if (!s.coNhac) ghi.push('không có nhạc nền');
  d += s.soTiengDong >= 2 ? 2 : s.soTiengDong; if (s.soTiengDong < 2) ghi.push('gần như không có tiếng động');
  return { diem: Math.round(kep(d, 0, 15) * 10) / 10, ghi };
}
export function doThat(s: Pick<SoDoPhim, 'soCauSai' | 'soCauThieu' | 'laKienThuc'>): { diem: number; ghi: string[] } {
  if (s.soCauSai) return { diem: 0, ghi: [`${s.soCauSai} câu bị soát là sai`] };
  if (s.soCauThieu && s.laKienThuc) return { diem: Math.max(0, 5 - s.soCauThieu * 2), ghi: [`${s.soCauThieu} câu thiếu nguồn trong phim kiến thức`] };
  return { diem: 5, ghi: [] };
}
export function diemMay(p: Pick<TPhim, 'canh'>, s: SoDoPhim): DiemMay {
  const a = doDaDang(p), b = doTieng(s), c = doThat(s);
  return { daDang: a.diem, tieng: b.diem, that: c.diem, ghi: [...a.ghi, ...b.ghi, ...c.ghi] };
}

export interface ViecSua { tc: string; canh?: number; viec: string }
export interface KetChamPhim { diem: Record<string, number>; tong: number; sua: ViecSua[]; nhanXet: string; ghiMay: string[] }
/** Ghép điểm AI (đã kẹp theo trần từng tiêu chí) với điểm máy. */
export function ghepDiem(ai: Record<string, unknown>, may: DiemMay): Omit<KetChamPhim, 'sua' | 'nhanXet'> {
  const diem: Record<string, number> = {};
  for (const [k, t] of Object.entries(TIEU_CHI_PHIM)) diem[k] = t.boi === 'may' ? (may as unknown as Record<string, number>)[k] : Math.round(kep(Number(ai[k]) || 0, 0, t.toi) * 10) / 10;
  return { diem, tong: Math.round(Object.values(diem).reduce((a, b) => a + b, 0)), ghiMay: may.ghi };
}
/** Tiêu chí hụt nhiều nhất (tính theo tỉ lệ so với điểm tối đa), để biết trả về trạm nào sửa. */
export function tieuChiYeu(diem: Record<string, number>): string[] {
  return Object.keys(TIEU_CHI_PHIM).map(k => ({ k, hut: 1 - diem[k] / TIEU_CHI_PHIM[k].toi })).filter(x => x.hut > 0.1).sort((a, b) => b.hut - a.hut).map(x => x.k);
}
/** Sửa được ngay ở trạm dựng (hình, nhịp, đa dạng) hay phải quay lại biên kịch. */
export const suaTaiCho = (tc: string) => ['hinh', 'nhip', 'daDang'].includes(tc);
