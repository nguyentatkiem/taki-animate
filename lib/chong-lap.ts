// Chống lặp theo kênh: nhớ "vân tay" của các phim gần nhất cùng kênh (hoặc cùng công thức) rồi ép phim mới chọn khác:
// câu mở, kiểu câu mở, nhạc, gói phong cách, mẫu cảnh dùng quá nhiều. Người xem theo kênh không thấy mười phim như một.
import type { TPhim } from './schema';
import { doGiong } from './day-chuyen';

export interface VanTay { id: string; ten: string; tao: number; cauMo: string; kieuMo?: string; nhac?: string; goi?: string; mau: string[]; hinh: string[] }
export const SO_PHIM_NHO = 10;
const sach = (s: string) => s.replace(/\*/g, '').trim();
export function vanTay(id: string, tao: number, p: TPhim, kieuMo?: string): VanTay {
  return { id, tao, ten: p.ten, cauMo: sach(p.canh[0]?.loi[0]?.[2] ?? ''), kieuMo, nhac: p.nhac, goi: p.goi, mau: p.canh.map(c => c.mau), hinh: p.canh.flatMap(c => (c.hinh ? [c.hinh.k] : [])) };
}
/** Đếm số phim (không phải số cảnh) có dùng từng giá trị. */
const demPhim = (ds: string[][]) => { const m = new Map<string, number>(); for (const d of ds) for (const x of new Set(d)) m.set(x, (m.get(x) ?? 0) + 1); return m; };
export interface TomLap { cauMo: string[]; kieuMoGan: string[]; mauNhieu: string[]; nhacGan: string[]; goiGan: string[] }
/** Tóm những gì đã lặp: câu mở gần đây, kiểu mở 3 phim gần nhất, mẫu cảnh có mặt từ 60% số phim, nhạc và gói 3 phim gần nhất. */
export function tomLap(gan: VanTay[]): TomLap {
  const g = [...gan].sort((a, b) => b.tao - a.tao).slice(0, SO_PHIM_NHO), ba = g.slice(0, 3), dm = demPhim(g.map(v => v.mau));
  return {
    cauMo: g.map(v => v.cauMo).filter(Boolean), kieuMoGan: [...new Set(ba.map(v => v.kieuMo).filter((x): x is string => !!x))],
    mauNhieu: g.length >= 3 ? [...dm].filter(([, n]) => n >= Math.ceil(g.length * 0.6)).map(([k]) => k) : [],
    nhacGan: [...new Set(ba.map(v => v.nhac).filter((x): x is string => !!x))], goiGan: [...new Set(ba.map(v => v.goi).filter((x): x is string => !!x))],
  };
}
/** Câu mở mới có giống một câu mở gần đây không (độ giống từ 0,5). Trả câu cũ giống nhất. */
export function moTrung(cau: string, t: TomLap): string | null {
  let tot = 0, ra: string | null = null; for (const c of t.cauMo) { const d = doGiong(sach(cau), c); if (d > tot) { tot = d; ra = c; } } return tot >= 0.5 ? ra : null;
}
/** Lời dặn biên kịch. Rỗng khi kênh chưa có phim nào. */
export function danChongLap(t: TomLap): string {
  if (!t.cauMo.length) return '';
  const d = [`CHỐNG LẶP KÊNH (${t.cauMo.length} phim gần nhất đã đăng cùng kênh):`, `- Câu mở đã dùng, KHÔNG mở lại giống hay na ná: ${t.cauMo.slice(0, 6).map(c => `"${c}"`).join('; ')}`];
  if (t.kieuMoGan.length) d.push(`- Kiểu mở 3 phim gần nhất: ${t.kieuMoGan.join(', ')}. Phim này mở theo kiểu khác.`);
  if (t.mauNhieu.length) d.push(`- Mẫu cảnh phim nào cũng dùng: ${t.mauNhieu.join(', ')}. Phim này dùng ít hơn, thay bằng mẫu cảnh khác trong công thức.`);
  return d.join('\n');
}
/** Nhạc khác nhạc 3 phim gần nhất nếu kênh có nhiều bài hợp; giữ nguyên khi mọi bài hợp đều vừa dùng. */
export function chonNhacKhac(hien: string | undefined, hop: string[], t: TomLap): string | undefined {
  if (!hien || !t.nhacGan.includes(hien)) return hien; return hop.find(k => !t.nhacGan.includes(k)) ?? hien;
}
