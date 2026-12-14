// Toán màu dùng chung: độ sáng, tương phản theo chuẩn WCAG, lọc màu và phủ màu theo giờ.
// Hình trong phim chỉ gồm mảng màu phẳng, nên lọc màu làm ngay trên từng mã màu lúc vẽ, không cần bộ lọc điểm ảnh của trình duyệt.
export type RGB = [number, number, number];
export interface Loc { xam?: number; nau?: number; baoHoa?: number; doSang?: number; doTuongPhan?: number }
export interface Phu { mau: string; k: number }
const kep = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
export const laMaMau = (h: string) => /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(h);
export function tach(h: string): RGB { const s = h.slice(1), d = s.length === 3 ? s.split('').map(c => c + c).join('') : s; return [0, 2, 4].map(i => parseInt(d.slice(i, i + 2), 16)) as RGB; }
export const ghep = (c: RGB) => '#' + c.map(v => kep(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const tuyen = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
/** Độ sáng tương đối 0 đến 1. */
export const doSang = (h: string) => { const [r, g, b] = tach(h); return 0.2126 * tuyen(r) + 0.7152 * tuyen(g) + 0.0722 * tuyen(b); };
/** Tỉ lệ tương phản 1 đến 21. Chữ thường cần từ 4,5 trở lên. */
export const tuongPhan = (a: string, b: string) => { const x = doSang(a), y = doSang(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const tron = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Đẩy màu về phía đen hoặc trắng vừa đủ để đạt ngưỡng tương phản với nền, giữ sắc màu gốc nhiều nhất có thể. */
export function datTuongPhan(mau: string, nen: string, nguong = 4.5): string {
  if (tuongPhan(mau, nen) >= nguong) return mau;
  const goc = tach(mau); let tot = '', itNhat = 2;
  for (const dich of [[0, 0, 0], [255, 255, 255]] as RGB[]) {
    if (tuongPhan(ghep(dich), nen) < nguong) continue;
    let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (tuongPhan(ghep(tron(goc, dich, m)), nen) >= nguong) b = m; else a = m; }
    if (b < itNhat) { itNhat = b; tot = ghep(tron(goc, dich, b)); }
  }
  return tot || (doSang(nen) > 0.4 ? '#000000' : '#FFFFFF');
}
export function bienMau(h: string, loc: Loc = {}, phu?: Phu): string {
  let c = tach(h);
  if (phu && phu.k > 0) { const p = tach(phu.mau); c = tron(c, [c[0] * p[0] / 255, c[1] * p[1] / 255, c[2] * p[2] / 255], phu.k); }
  const xamCua = (x: RGB) => 0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2];
  if (loc.nau) { const [r, g, b] = c; c = tron(c, [0.393 * r + 0.769 * g + 0.189 * b, 0.349 * r + 0.686 * g + 0.168 * b, 0.272 * r + 0.534 * g + 0.131 * b], loc.nau); }
  if (loc.xam) { const g = xamCua(c); c = tron(c, [g, g, g], loc.xam); }
  if (loc.baoHoa !== undefined && loc.baoHoa !== 1) { const g = xamCua(c); c = c.map(v => g + (v - g) * loc.baoHoa!) as RGB; }
  if (loc.doSang !== undefined && loc.doSang !== 1) c = c.map(v => v * loc.doSang!) as RGB;
  if (loc.doTuongPhan !== undefined && loc.doTuongPhan !== 1) c = c.map(v => (v - 128) * loc.doTuongPhan! + 128) as RGB;
  return ghep(c);
}
/** Tạo hàm đổi màu có nhớ kết quả. Chuỗi không phải mã màu (rgba, none) giữ nguyên. */
export function taoBien(loc: Loc = {}, phu?: Phu): (h: string) => string {
  const khong = !phu?.k && !loc.nau && !loc.xam && (loc.baoHoa ?? 1) === 1 && (loc.doSang ?? 1) === 1 && (loc.doTuongPhan ?? 1) === 1;
  if (khong) return h => h;
  const nho = new Map<string, string>();
  return h => { let r = nho.get(h); if (r === undefined) { r = laMaMau(h) ? bienMau(h, loc, phu) : h; nho.set(h, r); } return r; };
}
