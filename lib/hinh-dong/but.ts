// Bút vẽ chung của kho hình động: mọi hình vẽ trong ô vuông 0..100 đặt giữa vùng được giao, mép vùng là L, R, T, B.
// Hình là hàm thuần của thời gian t (giây trong cảnh) nên tua tới đâu vẽ đúng tới đó, xuất phim không lệch.
export interface MucHD { t: string; v?: string }
export interface MauHD { n1: string; n2: string }
export interface HinhDong {
  ten: string; nhom: string; /** cảnh này kể điều gì */ mo: string; /** cách điền các mục */ o: string; vd: MucHD[]; so: [number, number]; dai: number; /** thời điểm đẹp nhất để chụp ảnh nhỏ, phần của độ dài */ xem?: number;
  /** màu nền khi hình phủ kín khung */ nen: string; /** mã mẫu tham khảo */ goc: string; /** nền chạy phía sau nhân vật, không có chữ */ lamNen?: boolean;
  /** cảnh diễn bằng nhân vật của app thay cho hình vẽ */ dien?: { dt?: string; tay?: string; cam?: string; ban?: boolean; mau: string };
  ve?: (k: But) => void;
}
export type Diem = [number, number];
interface TuyChu { mau?: string; can?: CanvasTextAlign; dam?: number; rong?: number; dong?: number; giua?: boolean }
export const ngau = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const kep = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const em = (k: number) => { const x = kep(k); return 1 - Math.pow(1 - x, 3); };
export const nay = (k: number) => { const x = kep(k); return x >= 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
export const soCua = (v?: string) => { const m = (v ?? '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : NaN; };
export const toiKhong = (hex: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return false; const n = parseInt(m[1], 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 128; };

export class But {
  L: number; R: number; T: number; B: number; muc: string; mo: string; giay = '#FFFDF7'; do = '#E5484D'; la = '#22A06B'; vang = '#F5B301'; xanh = '#2F6FED'; tim = '#7C5CFC'; ngoc = '#17B3A3'; cam = '#F97316'; net = '#1B2433';
  constructor(public c: CanvasRenderingContext2D, W: number, H: number, public t: number, public D: number, public M: MucHD[], public P: MauHD, public font: string, nen: string, public vat: (id: string, x: number, y: number, z: number) => void) {
    this.L = -(W - 100) / 2; this.R = 100 + (W - 100) / 2; this.T = -(H - 100) / 2; this.B = 100 + (H - 100) / 2; const toi = toiKhong(nen); this.muc = toi ? '#FFFFFF' : '#1B2433'; this.mo = toi ? '#A9B6CC' : '#66748A';
  }
  /** Tiến độ có giảm tốc, bắt đầu ở giây a, kéo dài d giây. */
  e(a: number, d = 0.5) { return em((this.t - a) / d); }
  n(a: number, d = 0.5) { return Math.max(0, nay((this.t - a) / d)); }
  /** Thời điểm và tiến độ của mục thứ j: chia đều cho vừa độ dài cảnh. */
  luc(j: number, so = this.M.length) { return 0.35 + j * Math.min(so <= 2 ? 2 : 1, Math.max(0.25, (this.D - 1.8) / Math.max(1, so))); }
  j(j: number, so?: number) { return this.e(this.luc(j, so), 0.45); }
  jn(j: number, so?: number) { return this.n(this.luc(j, so), 0.45); }
  m(i: number) { return this.M[i]?.t ?? ''; } v(i: number) { return this.M[i]?.v ?? ''; } get so() { return this.M.length; }
  mau(i: number) { return [this.P.n1, this.P.n2, this.vang, this.ngoc, this.tim, this.do][i % 6]; }
  to(f?: string | CanvasGradient, s?: string, w = 1) { if (f) { this.c.fillStyle = f; this.c.fill(); } if (s) { this.c.strokeStyle = s; this.c.lineWidth = w; this.c.stroke(); } }
  r(x: number, y: number, w: number, h: number, bo: number, f?: string | CanvasGradient, s?: string, d?: number) { this.c.beginPath(); this.c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.min(bo, Math.max(0, w) / 2, Math.max(0, h) / 2)); this.to(f, s, d); }
  o(x: number, y: number, r: number, f?: string | CanvasGradient, s?: string, d?: number, a0 = 0, a1 = 7) { this.c.beginPath(); this.c.arc(x, y, Math.max(0, r), a0, a1); this.to(f, s, d); }
  el(x: number, y: number, rx: number, ry: number, f?: string, s?: string, d?: number, q = 0) { this.c.beginPath(); this.c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), q, 0, 7); this.to(f, s, d); }
  quat(x: number, y: number, r: number, a: number, b: number, f: string, s?: string) { this.c.beginPath(); this.c.moveTo(x, y); this.c.arc(x, y, Math.max(0, r), a, b); this.c.closePath(); this.to(f, s); }
  d(p: Diem[], s: string, w = 1, o: { kin?: boolean; f?: string; dut?: number[]; den?: number } = {}) { if (p.length < 2) return; const c = this.c; c.beginPath(); c.moveTo(p[0][0], p[0][1]);
    if (o.den !== undefined && o.den < 1) { const l = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); let con = l.reduce((a, b) => a + b, 0) * kep(o.den); for (let i = 0; i < l.length && con > 0; i++) { const k = Math.min(1, con / (l[i] || 1)); c.lineTo(p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k); con -= l[i]; } } else for (const q of p.slice(1)) c.lineTo(q[0], q[1]);
    if (o.kin) c.closePath(); c.lineCap = c.lineJoin = 'round'; if (o.f) { c.fillStyle = o.f; c.fill(); } if (w > 0) { if (o.dut) c.setLineDash(o.dut); c.strokeStyle = s; c.lineWidth = w; c.stroke(); c.setLineDash([]); } }
  g(fn: () => void, o: { x?: number; y?: number; q?: number; s?: number; sx?: number; sy?: number; a?: number } = {}) { const c = this.c; c.save(); c.translate(o.x ?? 0, o.y ?? 0); if (o.q) c.rotate(o.q); c.scale(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1); if (o.a !== undefined) c.globalAlpha *= kep(o.a); if ((o.a ?? 1) > 0.004 && (o.s ?? 1) !== 0) fn(); c.restore(); }
  dong(t: string, rong: number) { const ds = ['']; for (const w of t.split(/\s+/)) { const x = ds[ds.length - 1], thu = x ? x + ' ' + w : w; if (!x || this.c.measureText(thu).width <= rong) ds[ds.length - 1] = thu; else ds.push(w); } return ds; }
  /** Viết chữ: tự xuống dòng, tự thu nhỏ cho vừa bề ngang và số dòng. y là đường chân dòng đầu, giua = căn giữa cả khối theo y. */
  s(t: string, x: number, y: number, co0: number, o: TuyChu = {}) { if (!t) return 0; const c = this.c, rong = o.rong ?? 96, toiDa = o.dong ?? 1; let co = co0; const dat = () => { c.font = `${o.dam ?? 700} ${co}px ${this.font}`; }; dat(); let ds = this.dong(t, rong);
    for (let i = 0; i < 14 && (ds.length > toiDa || ds.some(q => c.measureText(q).width > rong)); i++) { co *= 0.93; dat(); ds = this.dong(t, rong); }
    if (ds.length > toiDa) { ds = [...ds.slice(0, toiDa - 1), ds.slice(toiDa - 1).join(' ')]; } c.textAlign = o.can ?? 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = o.mau ?? this.muc; const y0 = o.giua ? y + co * 0.35 - (ds.length - 1) * co * 0.59 : y; ds.forEach((q, i) => c.fillText(q, x, y0 + i * co * 1.18, rong)); return ds.length * co * 1.18; }
  /** Nhãn chữ trong viên thuốc, căn giữa tại x, y. */
  nhan(t: string, x: number, y: number, co: number, nen: string, chu = '#FFFFFF', rong = 60) { if (!t) return; this.c.font = `700 ${co}px ${this.font}`; const w = Math.min(rong, this.c.measureText(t).width) + co * 1.2; this.r(x - w / 2, y - co * 0.85, w, co * 1.7, co * 0.5, nen); this.s(t, x, y, co, { mau: chu, rong: w - co, giua: true }); }
  tich(x: number, y: number, z: number, mau: string, k = 1) { this.d([[x - z * 0.5, y], [x - z * 0.12, y + z * 0.4], [x + z * 0.55, y - z * 0.42]], mau, z * 0.26, { den: k }); }
  cheo(x: number, y: number, z: number, mau: string) { this.d([[x - z / 2, y - z / 2], [x + z / 2, y + z / 2]], mau, z * 0.24); this.d([[x + z / 2, y - z / 2], [x - z / 2, y + z / 2]], mau, z * 0.24); }
  mui(a: Diem, b: Diem, mau: string, w = 1.2, z = 3.2) { this.d([a, b], mau, w); const q = Math.atan2(b[1] - a[1], b[0] - a[0]); this.d([[b[0] - Math.cos(q - 0.5) * z, b[1] - Math.sin(q - 0.5) * z], b, [b[0] - Math.cos(q + 0.5) * z, b[1] - Math.sin(q + 0.5) * z]], mau, w); }
  /** Bàn tay chỉ đơn giản kèm ống tay, đầu ngón tại gốc toạ độ, tay đi xuống. */
  tay(x: number, y: number, q = 0, ong = this.P.n2) { this.g(() => { this.r(-8, 22, 16, 60, 3, ong); this.r(-9, 20, 18, 6, 2.5, '#FFFFFF'); this.r(-7.5, 7, 15, 15, 6, '#F2BE98'); this.r(-3, 0, 6, 14, 3, '#F2BE98'); this.g(() => this.r(-2.4, -8, 4.8, 11, 2.4, '#E9AE86'), { x: -7, y: 14, q: -0.7 }); }, { x, y, q }); }
  phu(mau: string, a = 1) { this.g(() => { this.c.fillStyle = mau; this.c.fillRect(this.L - 60, this.T - 90, this.R - this.L + 120, this.B - this.T + 180); }, { a }); }
  /** Mặt sàn kín hết bề ngang và phần dưới khung. */
  san(y: number, mau: string) { this.r(this.L - 60, y, this.rong + 120, this.B + 110 - y, 0, mau); }
  get rong() { return this.R - this.L; } get cao() { return this.B - this.T; }
}

/** Vùng lộ ra của cảnh sau tại tiến độ p, dùng chung cho hình "trước và sau" và cho kiểu chuyển cảnh thật. Tạo đường cắt trong ctx, chưa gọi clip. */
export const KIEU_LO = ['xe', 'mat', 'muc', 'long', 'kinh', 'o'] as const;
export type KieuLo = typeof KIEU_LO[number];
export function duongLo(c: CanvasRenderingContext2D, k: KieuLo, p: number, x: number, y: number, w: number, h: number) {
  c.beginPath(); if (p <= 0) return; if (p >= 1) { c.rect(x, y, w, h); return; } const lon = Math.hypot(w, h);
  if (k === 'xe') { const n = 14, m = x + w * (1.12 - p * 1.24); c.moveTo(x + w + 1, y); for (let i = 0; i <= n; i++) c.lineTo(m + (ngau(i) - 0.5) * w * 0.12 + (i / n - 0.5) * w * 0.1, y + h * i / n); c.lineTo(x + w + 1, y + h); c.closePath(); }
  else if (k === 'mat') { const r = lon * 0.56 * p; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + p * 0.9, X = x + w / 2 + Math.cos(a) * r, Y = y + h / 2 + Math.sin(a) * r; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); } c.closePath(); }
  else if (k === 'muc') for (let i = 0; i < 9; i++) { const X = x + w * (0.1 + 0.8 * ngau(i * 3)), Y = y + h * (0.1 + 0.8 * ngau(i * 3 + 1)), r = lon * 0.62 * Math.max(0, p * 1.15 - ngau(i * 3 + 2) * 0.35); for (let j = 0; j <= 26; j++) { const a = j / 26 * Math.PI * 2, q = r * (1 + 0.08 * Math.sin(a * 5 + i) + 0.05 * Math.sin(a * 9 + i * 2)); if (j) c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); else c.moveTo(X + q, Y); } c.closePath(); }
  else if (k === 'long') { const m = y + h * (1.08 - p * 1.16); c.moveTo(x, y + h + 1); for (let i = 0; i <= 24; i++) c.lineTo(x + w * i / 24, m + Math.sin(i * 0.6 + p * 9) * h * 0.035); c.lineTo(x + w, y + h + 1); c.closePath(); }
  else { const n = 6, mm = Math.max(1, Math.round(n * h / w)), a = w / n, b = h / mm; for (let i = 0; i < n; i++) for (let j = 0; j < mm; j++) { const q = k === 'o' ? kep(p * 2 - (i + j) / (n + mm)) : kep(p * 1.7 - ngau(i * 7 + j) * 0.7), X = x + (i + 0.5) * a, Y = y + (j + 0.5) * b, g = 0.51 * q; if (q <= 0) continue;
    if (k === 'o') c.rect(X - a * g, Y - b * g, a * g * 2, b * g * 2); else { for (const d of [[[-1, -1], [1, -1], [-1, 1]], [[1, -1], [1, 1], [-1, 1]]]) { d.forEach(([u, v], z) => (z ? c.lineTo(X + u * a * g, Y + v * b * g) : c.moveTo(X + u * a * g, Y + v * b * g))); c.closePath(); } } } }
}
