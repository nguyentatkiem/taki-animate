// Tách một cảnh làm hai tại một giây (tính từ đầu cảnh). Câu lời và tiếng đã lồng chia theo mốc: câu bắt đầu trước mốc ở cảnh đầu,
// câu sau mốc sang cảnh sau (mốc tiếng dời về đầu cảnh mới), nên không phải lồng tiếng lại.
import type { TCanh, TPhim } from './schema';
import type { TLenh } from './ops';

export const NGAN_NHAT = 1.5;
export function tachCanh(p: TPhim, i: number, giay: number): { lenh: TLenh[] } | { loi: string } {
  const c = p.canh[i]; if (!c) return { loi: 'Không có cảnh này' };
  const g = Math.round(giay * 10) / 10;
  if (g < NGAN_NHAT || c.dai - g < NGAN_NHAT) return { loi: `Mỗi phần sau khi tách phải dài từ ${NGAN_NHAT} giây; đặt đầu phát vào giữa cảnh rồi tách` };
  if (c.loi.length < 2) return { loi: 'Cảnh chỉ có một câu lời, không tách được (lời không chia đôi giữa câu)' };
  // Chỗ cắt theo câu: có tiếng thật thì theo mốc tiếng, chưa lồng thì chia đều thời lượng cho các câu như lúc xem trước.
  const moc = c.tieng?.length === c.loi.length ? c.tieng.map(t => t.bd) : c.loi.map((_, j) => (c.dai / c.loi.length) * j);
  let n = moc.findIndex(m => m >= g); if (n < 0) n = c.loi.length; n = Math.max(1, Math.min(c.loi.length - 1, n));
  const lui = c.tieng?.length === c.loi.length ? c.tieng[n].bd : 0;
  const dau: TCanh = { ...c, dai: g, loi: c.loi.slice(0, n), ...(c.tieng?.length === c.loi.length ? { tieng: c.tieng.slice(0, n) } : {}), ...(c.dong ? { dong: c.dong.filter(d => d.t < g) } : {}) };
  const sau: TCanh = { ...structuredClone(c), ten: (c.ten.slice(0, 52) + ' (tiếp)'), dai: Math.round((c.dai - g) * 10) / 10, loi: c.loi.slice(n), chu: [], anh: null, chuyen: 'Cắt thẳng',
    ...(c.tieng?.length === c.loi.length ? { tieng: c.tieng.slice(n).map(t => ({ ...t, bd: Math.max(0, Math.round((t.bd - lui) * 100) / 100) })) } : {}),
    ...(c.dong ? { dong: c.dong.filter(d => d.t >= g).map(d => ({ ...d, t: Math.round((d.t - g) * 100) / 100 })) } : {}), nv: c.nv.map(v => ({ ...v, vao: undefined })) };
  if (sau.tieng) { const het = Math.max(...sau.tieng.map(t => t.bd + t.dai)); if (het > sau.dai) sau.dai = Math.min(40, Math.round((het + 0.3) * 10) / 10); }
  if (dau.tieng) { const het = Math.max(...dau.tieng.map(t => t.bd + t.dai)); if (het > dau.dai) dau.dai = Math.min(40, Math.round((het + 0.2) * 10) / 10); }
  return { lenh: [{ op: 'dat', duong: `canh.${i}`, giaTri: dau }, { op: 'chen', duong: 'canh', viTri: i + 1, giaTri: sau }] };
}

/** Độ dài ngắn nhất của cảnh: không cắt mất tiếng đã lồng. */
export function daiToiThieu(c: TCanh): number {
  const het = c.tieng?.length ? Math.max(...c.tieng.map(t => t.bd + t.dai)) + 0.1 : 0;
  return Math.max(1.5, Math.ceil(het * 10) / 10);
}
/** Hút mép: bắt vào nửa giây gần nhất, hoặc vào chỗ hết tiếng nếu cách dưới 0,3 giây. */
export function hutMep(dai: number, c: TCanh): number {
  const min = daiToiThieu(c); if (c.tieng?.length && Math.abs(dai - min) < 0.3) return min;
  return Math.max(min, Math.round(dai * 2) / 2);
}

