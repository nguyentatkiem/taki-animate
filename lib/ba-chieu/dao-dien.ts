// Đạo diễn máy quay: chia cảnh thành nhiều cú máy ngắn theo lời. Không cần three.js nên máy chủ và kiểm thử dùng được.
// Nhịp lấy từ số đo hai kênh mẫu ngày 31/12/2026: trung vị một cú máy 1,2 đến 1,7 giây ở phim dọc, 1,5 đến 2 giây ở phim ngang.
import type { TCanh, TPhim } from '../schema';
export interface Cu { bd: number; kt: number; co: string; v?: string; mat?: string; tay?: string; dt?: string; vat?: string; hu?: string; so: number }
export const NHIP: Record<string, number> = { doithuong: 1.45, dautron: 1.75 };
/** Câu dẫn (lời kể) thì nhân vật không mấp máy môi. */
export const laDan = (camXuc: string) => /^d(ẫ|a)n/i.test(camXuc.trim());
const MOT = ['trung', 'can', 'toan', 'nghieng', 'thap', 'can', 'tay', 'trung', 'cao', 'can', 'lung', 'sieu'], HAI = ['hai', 'can', 'quavai', 'trung', 'can', 'nghieng', 'hai', 'sieu', 'quavai', 'thap'];
/** Mốc lời trong cảnh (giây) để cú máy đổi đúng lúc một từ bắt đầu, không cắt giữa từ. */
function mocTu(c: TCanh): number[] { return (c.tieng ?? []).flatMap(t => [t.bd, ...(t.tu ?? []).map(x => t.bd + x)]).filter(x => x > 0.3).sort((a, b) => a - b); }
const nhoCu = new WeakMap<TCanh, { k: string; ds: Cu[] }>();
export function chiaCu(p: Pick<TPhim, 'canh' | 'baChieu'>, c: TCanh, i: number): Cu[] {
  const khoa = `${i}:${p.baChieu}`, cu = nhoCu.get(c); if (cu?.k === khoa) return cu.ds;
  const nhip = NHIP[p.baChieu ?? 'doithuong'], tu = mocTu(c), bat = (t: number) => { const g = tu.filter(x => Math.abs(x - t) < 0.4).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0]; return g ?? t; };
  const nguoi = c.nv.map(n => n.id), noiLuc = (t: number) => { let k = 0; (c.tieng?.length === c.loi.length ? c.tieng! : c.loi.map((_, j) => ({ bd: (c.dai * j) / Math.max(1, c.loi.length) }))).forEach((x, j) => { if (t + 0.05 >= x.bd) k = j; }); const l = c.loi[k]; return l && !laDan(l[1]) && nguoi.includes(l[0]) ? l[0] : undefined; };
  const dsCo = nguoi.length > 1 ? HAI : MOT, truoc = p.canh[i - 1], noiMoi = !truoc || (truoc.bc3 ?? truoc.bc) !== (c.bc3 ?? c.bc), lech = (i * 5) % dsCo.length;
  const ds: Omit<Cu, 'kt' | 'so'>[] = [], cho = (t: number, j: number): Omit<Cu, 'kt' | 'so'> => { const noi = noiLuc(t); let co = !nguoi.length ? 'toan' : j === 0 && noiMoi ? (nguoi.length > 1 ? 'hai' : 'toan') : dsCo[(j + lech) % dsCo.length]; if (noi && !['can', 'trung', 'quavai', 'hai', 'nghieng', 'thap'].includes(co)) co = 'can'; return { bd: t, co, v: noi ?? nguoi[j % Math.max(1, nguoi.length)] }; };
  if (c.quay?.length) {
    const q = [...c.quay].sort((a, b) => a.k - b.k); q.forEach((x, j) => { const bd = j ? bat(x.k * c.dai) : 0, kt = j + 1 < q.length ? q[j + 1].k * c.dai : c.dai, noi = noiLuc((bd + kt) / 2); const v = x.v ?? noi ?? nguoi[0]; ds.push({ ...x, bd, v });
      // Cú máy AI đặt quá dài thì chẻ thêm góc cùng người, giữ nguyên diễn xuất.
      const them = Math.floor((kt - bd) / (nhip * 1.75)); for (let m = 1; m <= them; m++) { const t = bat(bd + ((kt - bd) * m) / (them + 1)), co = x.co === 'can' ? (m % 2 ? 'trung' : 'nghieng') : x.co === 'vat' || x.co === 'manhinh' ? (nguoi.length ? 'can' : x.co) : (m % 2 ? 'can' : 'thap'); if (nguoi.length || co === x.co) ds.push({ bd: t, co, v, mat: x.mat, tay: x.tay, dt: x.dt }); } });
  } else { const n = Math.max(1, Math.round(c.dai / nhip)); for (let j = 0; j < n; j++) ds.push(cho(j ? bat((c.dai * j) / n) : 0, j)); }
  ds.sort((a, b) => a.bd - b.bd); const sach = ds.filter((x, j) => j === 0 || x.bd - ds[j - 1].bd > 0.35);
  // Hai cú liền nhau không được trùng cả cỡ lẫn người: trùng thì nhìn như giật hình.
  for (let j = 1; j < sach.length; j++) if (sach[j].co === sach[j - 1].co && sach[j].v === sach[j - 1].v && !['vat', 'manhinh'].includes(sach[j].co)) sach[j] = { ...sach[j], co: sach[j].co === 'can' ? 'trung' : 'can' };
  const ra = sach.map((x, j) => ({ ...x, kt: sach[j + 1]?.bd ?? c.dai, so: i * 7 + j })); nhoCu.set(c, { k: khoa, ds: ra }); return ra;
}
export const soCu = (p: TPhim) => p.canh.reduce((a, c, i) => a + chiaCu(p, c, i).length, 0);
