import type { TPhim } from './schema';

/** Chương của phim: mỗi cảnh mẫu "Thẻ chương" mở một phần mới. Trả số phần và khoảng cảnh của phần chứa cảnh i. */
export function chuongCua(p: TPhim, i: number): { so: number; ten: string; tu: number; den: number } | null {
  const moc = p.canh.map((c, j) => (c.mau === 'Thẻ chương' ? j : -1)).filter(j => j >= 0); if (!moc.length) return null;
  const k = moc.filter(j => j <= i).length, tu = k ? moc[k - 1] : 0, den = (moc[k] ?? p.canh.length) - 1;
  return { so: k, ten: k ? (p.canh[tu].hinh?.muc[0]?.t ?? p.canh[tu].ten) : 'Mở đầu', tu, den };
}
