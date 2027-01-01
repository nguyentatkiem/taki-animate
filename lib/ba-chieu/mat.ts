// Khuôn mặt vẽ bằng bút lên tấm vải rồi chiếu thẳng vào mặt khối đầu: mắt, mày, mũi, miệng, má, râu.
export interface MatVe { net: string; mo: number; nham: number; liecX: number; liecY: number; da: string; toc: string; nu: boolean; bong: boolean; rau: number; gia: boolean; noi: boolean; kieuMat?: string; nhan?: number; dam?: number; may?: number }
type C = CanvasRenderingContext2D;
interface Kieu { may: number; mayY: number; tren: number; duoi: number; con: number; to: number; m: 'cuoi' | 'bet' | 'meu' | 'tron' | 'rang' | 'ha' | 'nhech' | 'song'; r?: number; nhamHan?: 'v' | 'n'; mo?: number; them?: 'le' | 'sao' | 'tien' | 'mohoi' }
// may: độ chéo của mày (dương là giận), mayY: mày nhướng, tren/duoi: mí khép, con: cỡ tròng, to: cỡ mắt.
const K: Record<string, Kieu> = {
  vui: { may: -0.08, mayY: 0.1, tren: 0, duoi: 0.06, con: 1, to: 1, m: 'cuoi', r: 0.9 }, noi: { may: -0.05, mayY: 0.12, tren: 0, duoi: 0, con: 1, to: 1, m: 'cuoi', r: 0.7 },
  cuoi: { may: -0.12, mayY: 0.25, tren: 0, duoi: 0.18, con: 1.05, to: 1, m: 'ha', r: 1, mo: 0.55 }, haha: { may: -0.12, mayY: 0.35, tren: 0, duoi: 0, con: 1, to: 1, m: 'ha', r: 1.25, mo: 0.95, nhamHan: 'n' },
  lo: { may: -0.42, mayY: 0.12, tren: 0, duoi: 0, con: 0.85, to: 1.04, m: 'song', r: 0.7 }, buon: { may: -0.5, mayY: 0, tren: 0.2, duoi: 0, con: 1, to: 1, m: 'meu', r: 0.75 }, khoc: { may: -0.55, mayY: 0.05, tren: 0.1, duoi: 0.15, con: 1.1, to: 1, m: 'meu', r: 1, mo: 0.3, them: 'le' },
  ngac: { may: -0.15, mayY: 0.55, tren: 0, duoi: 0, con: 0.72, to: 1.16, m: 'tron', r: 0.6, mo: 0.45 }, soc: { may: -0.25, mayY: 0.7, tren: 0, duoi: 0, con: 0.45, to: 1.28, m: 'tron', r: 1, mo: 0.95 }, so: { may: -0.5, mayY: 0.4, tren: 0, duoi: 0, con: 0.55, to: 1.18, m: 'rang', r: 0.8, mo: 0.4, them: 'mohoi' },
  tuc: { may: 0.55, mayY: -0.25, tren: 0.22, duoi: 0.1, con: 0.85, to: 1, m: 'meu', r: 0.7 }, chiu: { may: 0.45, mayY: -0.2, tren: 0.3, duoi: 0.25, con: 0.9, to: 0.95, m: 'rang', r: 1, mo: 0.45, them: 'mohoi' }, nghiem: { may: 0.2, mayY: -0.08, tren: 0.18, duoi: 0, con: 0.95, to: 1, m: 'bet', r: 0.6 },
  nghi: { may: 0.05, mayY: 0.2, tren: 0.15, duoi: 0, con: 0.95, to: 1, m: 'nhech', r: 0.55 }, nghingo: { may: 0.3, mayY: 0.05, tren: 0.4, duoi: 0.18, con: 0.9, to: 1, m: 'nhech', r: 0.6 }, nhay: { may: -0.05, mayY: 0.25, tren: 0, duoi: 0, con: 1, to: 1, m: 'nhech', r: 0.95 },
  met: { may: -0.35, mayY: -0.05, tren: 0.5, duoi: 0.05, con: 0.95, to: 1, m: 'song', r: 0.55 }, ngo: { may: -0.1, mayY: 0.35, tren: 0, duoi: 0, con: 0.62, to: 1.05, m: 'bet', r: 0.3 }, sao: { may: -0.15, mayY: 0.4, tren: 0, duoi: 0, con: 1.25, to: 1.15, m: 'ha', r: 0.9, mo: 0.6, them: 'sao' }, tien: { may: -0.1, mayY: 0.4, tren: 0, duoi: 0, con: 1, to: 1.15, m: 'ha', r: 1, mo: 0.6, them: 'tien' },
};
const NET = '#1d1210';
/** Sáu kiểu mắt: rx, ry nhân cỡ mắt; xo: xếch lên (dương) hay cụp xuống; tren: mí trên khép sẵn; con: cỡ tròng. */
const MAT: Record<string, { rx: number; ry: number; xo: number; tren: number; con: number; cham?: boolean }> = { tron: { rx: 1, ry: 1, xo: 0, tren: 0, con: 1 }, hanhnhan: { rx: 1.16, ry: 0.84, xo: 0.17, tren: 0.05, con: 1.02 }, motmi: { rx: 1.12, ry: 0.78, xo: 0.07, tren: 0.2, con: 1 }, long: { rx: 1.14, ry: 1.22, xo: 0, tren: 0, con: 1.14 }, cham: { rx: 0.62, ry: 0.74, xo: 0, tren: 0, con: 1.6, cham: true }, cup: { rx: 1.1, ry: 0.94, xo: -0.17, tren: 0.13, con: 1 } };
const MANH = new Set(['ngac', 'soc', 'so', 'sao', 'tien', 'haha']);
export function veMat(c: C, S: number, o: MatVe) {
  const km = MAT[o.kieuMat ?? 'tron'] ?? MAT.tron, manh = MANH.has(o.net), ch = !!km.cham && !manh, k0 = K[o.net] ?? K.vui, k = { ...k0, tren: manh ? k0.tren : Math.min(0.6, k0.tren + km.tren), con: k0.con * (km.cham ? 1 : km.con) }, nhan = o.nhan ?? (o.gia ? 2 : 0), u = S / 0.38, X = (v: number) => S / 2 + v * u, Y = (v: number) => S / 2 - v * u, B = o.bong ? 1.38 : 1;
  c.globalAlpha = 1; c.fillStyle = o.da; c.fillRect(0, 0, S, S); c.lineCap = c.lineJoin = 'round';
  const ex = (o.bong ? 0.056 : 0.063), ey = o.bong ? 0.012 : 0.004, rx = (o.bong ? 0.036 : 0.0285) * k.to * (km.cham && manh ? 0.84 : km.rx), ry = (o.bong ? 0.041 : 0.0345) * k.to * (km.cham && manh ? 0.84 : manh ? Math.max(0.95, km.ry) : km.ry);
  if (!o.bong || o.nu) for (const s of [-1, 1]) { const g = c.createRadialGradient(X(s * 0.098), Y(-0.045), 0, X(s * 0.098), Y(-0.045), 0.032 * u); const a = o.nu ? 0.42 : 0.18; g.addColorStop(0, `rgba(235,80,70,${a})`); g.addColorStop(1, 'rgba(235,80,70,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); }
  for (const s of [-1, 1]) {
    const cx = X(s * ex), cy = Y(ey), a = rx * u, b = ry * u, hep = o.net === 'nhay' && s === 1 ? 1 : o.nham;
    if (k.nhamHan || hep > 0.85) { c.strokeStyle = NET; c.lineWidth = 0.0062 * u * B; c.beginPath(); if (k.nhamHan === 'n' || o.net === 'nhay') c.arc(cx, cy + b * 0.35, a * 0.95, Math.PI * 1.12, Math.PI * 1.88); else c.arc(cx, cy - b * 0.35, a * 0.95, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); }
    else {
      const tren = k.tren + (1 - k.tren) * hep, dm = k.may * s; // mí trên nghiêng theo mày cho mắt có thần
      c.save(); c.translate(cx, cy); c.rotate(-s * km.xo); c.translate(-cx, -cy); c.beginPath(); c.ellipse(cx, cy, a, b, 0, 0, 7); c.save(); c.clip(); c.fillStyle = ch ? '#140c0a' : '#FFFDF4'; c.fillRect(cx - a, cy - b, a * 2, b * 2);
      c.fillStyle = '#140c0a'; if (ch) { c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + (o.liecX * 0.3 - 0.25) * a, cy - b * 0.4, a * 0.3, 0, 7); c.fill(); c.fillStyle = '#140c0a'; } const px = cx + o.liecX * a * 0.42 - s * a * 0.12, py = cy - o.liecY * b * 0.36, pr = a * 0.66 * k.con;
      if (k.them === 'tien') { c.font = `900 ${a * 1.7}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0B8A43'; c.fillText('₫', cx, cy); }
      else if (!ch) { c.beginPath(); c.ellipse(px, py, pr, pr * 1.12, 0, 0, 7); c.fill(); c.fillStyle = '#5b3a28'; c.beginPath(); c.ellipse(px, py + pr * 0.45, pr * 0.62, pr * 0.42, 0, 0, 7); c.fill(); c.fillStyle = '#140c0a'; c.beginPath(); c.ellipse(px, py, pr * 0.55, pr * 0.62, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(px - pr * 0.3, py - pr * 0.42, pr * (k.them === 'sao' ? 0.42 : 0.29), 0, 7); c.fill(); c.beginPath(); c.arc(px + pr * 0.36, py + pr * 0.35, pr * 0.13, 0, 7); c.fill(); }
      c.fillStyle = o.da; const yt = cy - b + 2 * b * tren; if (tren > 0.02) { c.beginPath(); c.moveTo(cx - a * 1.2, cy - b * 1.3); c.lineTo(cx + a * 1.2, cy - b * 1.3); c.lineTo(cx + a * 1.2, yt - dm * b * 0.7); c.lineTo(cx - a * 1.2, yt + dm * b * 0.7); c.fill(); }
      if (k.duoi > 0.02) c.fillRect(cx - a, cy + b - 2 * b * k.duoi, a * 2, b * 2);
      if (tren > 0.02) { c.strokeStyle = NET; c.lineWidth = 0.0085 * u; c.beginPath(); c.moveTo(cx - a * 1.2, yt + dm * b * 0.7); c.lineTo(cx + a * 1.2, yt - dm * b * 0.7); c.stroke(); }
      c.restore();
      c.strokeStyle = NET; c.lineWidth = 0.0028 * u * B; c.beginPath(); c.ellipse(cx, cy, a, b, 0, 0, 7); if (tren < 0.35) c.stroke();
      c.lineWidth = 0.0074 * u * B; if (tren <= 0.02) { c.beginPath(); c.ellipse(cx, cy, a, b, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
      if (o.nu) { c.lineWidth = 0.0042 * u * B; for (const [g, l] of [[0.12, 0.42], [0.42, 0.4], [0.72, 0.32]]) { const q = s > 0 ? -g : Math.PI + g; c.beginPath(); c.moveTo(cx + Math.cos(q) * a, cy + Math.sin(q) * b); c.lineTo(cx + Math.cos(q) * a * (1 + l), cy + Math.sin(q) * b * (1 + l)); c.stroke(); } }
      c.restore();
    }
    // Mày: nét dày thuôn hai đầu.
    const my = cy - b - (0.013 + 0.02 * (k.mayY + 0.35)) * u * B * (s > 0 && (o.net === 'nghi' || o.net === 'nghingo') ? 1.6 : 1), mw = a * 1.18 / (km.cham ? 0.68 : 1), day = (o.nu ? 0.0055 : 0.0088) * [1, 0.72, 1.4][o.may ?? 0] * u * B, ng = k.may * s * 0.55;
    c.fillStyle = nhan >= 2 ? '#7d7a78' : NET; c.save(); c.translate(cx + s * a * 0.12, my); c.rotate(-ng); c.beginPath(); c.moveTo(-mw, day * (s < 0 ? 0.2 : 0.7)); c.quadraticCurveTo(0, -day * 1.9, mw, day * (s < 0 ? 0.7 : 0.2)); c.quadraticCurveTo(0, day * 0.35, -mw, day * (s < 0 ? 0.2 : 0.7)); c.fill(); c.lineWidth = day * 0.55; c.strokeStyle = c.fillStyle; c.stroke(); c.restore();
  }
  if (k.may > 0.4) { c.strokeStyle = NET; c.lineWidth = 0.003 * u; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * 0.009), Y(0.052)); c.lineTo(X(s * 0.013), Y(0.034)); c.stroke(); } }
  if (!o.bong) { c.strokeStyle = 'rgba(70,30,15,.85)'; c.lineWidth = 0.0036 * u; c.beginPath(); c.arc(X(0), Y(-0.032), 0.0105 * u, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); }
  if (o.dam === 1) { c.fillStyle = '#4a2a1c'; c.beginPath(); c.arc(X(0.052), Y(-0.072), 0.0036 * u, 0, 7); c.fill(); }
  if (o.dam === 2) { c.fillStyle = 'rgba(150,80,40,.5)'; for (const s of [-1, 1]) for (const [x, y] of [[0.075, -0.034], [0.09, -0.028], [0.103, -0.038], [0.085, -0.044]]) { c.beginPath(); c.arc(X(s * x), Y(y), 0.0028 * u, 0, 7); c.fill(); } }
  if (nhan >= 1) { c.strokeStyle = 'rgba(90,40,20,.45)'; c.lineWidth = 0.0024 * u; for (const s of [-1, 1]) for (const g of [-0.3, 0, 0.3]) { const x0 = X(s * (ex + rx * 1.2)), y0 = Y(ey); c.beginPath(); c.moveTo(x0, y0 + g * 0.02 * u); c.lineTo(x0 + s * 0.013 * u, y0 + g * 0.045 * u); c.stroke(); } }
  if (nhan >= 2) { c.strokeStyle = 'rgba(90,40,20,.45)'; for (const y of [0.078, 0.092]) { c.beginPath(); c.moveTo(X(-0.045), Y(y)); c.quadraticCurveTo(X(0), Y(y + 0.007), X(0.045), Y(y)); c.stroke(); } }
  if (nhan >= 1 && !o.bong) { c.strokeStyle = 'rgba(90,40,20,.6)'; c.lineWidth = 0.0026 * u; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * 0.036), Y(-0.04)); c.quadraticCurveTo(X(s * 0.058), Y(-0.06), X(s * 0.06), Y(-0.085)); c.stroke(); c.beginPath(); c.arc(X(s * ex), Y(-0.036), 0.03 * u, Math.PI * 0.3, Math.PI * 0.7); c.stroke(); } }
  if (o.rau === 1) { c.fillStyle = 'rgba(40,25,20,.16)'; c.beginPath(); c.ellipse(X(0), Y(-0.088), 0.085 * u, 0.05 * u, 0, 0, 7); c.fill(); }
  // Miệng.
  const my = Y(o.bong ? -0.078 : -0.079), r = (o.bong ? 0.036 : 0.031) * u * (k.r ?? 1), mo = o.noi ? Math.max(0.1, o.mo) : (k.mo ?? 0), mx = X(k.m === 'nhech' ? 0.008 : 0); c.strokeStyle = NET; c.lineWidth = 0.0048 * u * B;
  if (mo > 0.08 && (o.noi || k.m === 'ha' || k.m === 'tron' || k.m === 'meu')) {
    const cuoi = k.m === 'ha' || k.m === 'cuoi' || k.m === 'nhech', rw = r * (k.m === 'tron' ? 0.62 : 0.8 + 0.2 * (1 - mo)), rh = r * (0.18 + 0.95 * mo), y0 = my - rh * 0.35;
    c.beginPath(); if (k.m === 'tron') c.ellipse(mx, my, rw, rh * 0.95, 0, 0, 7); else if (cuoi) { c.moveTo(mx - rw, y0); c.quadraticCurveTo(mx, y0 + rh * 0.22, mx + rw, y0); c.bezierCurveTo(mx + rw * 0.9, y0 + rh * 1.35, mx - rw * 0.9, y0 + rh * 1.35, mx - rw, y0); } else { c.moveTo(mx - rw * 0.85, y0 + rh * 0.7); c.bezierCurveTo(mx - rw * 0.8, y0 - rh * 0.35, mx + rw * 0.8, y0 - rh * 0.35, mx + rw * 0.85, y0 + rh * 0.7); c.quadraticCurveTo(mx, y0 + rh * 1.1, mx - rw * 0.85, y0 + rh * 0.7); }
    c.save(); c.clip(); c.fillStyle = '#5d1118'; c.fillRect(mx - r * 2, my - r * 3, r * 4, r * 6); c.fillStyle = '#ef6b6e'; c.beginPath(); c.ellipse(mx, my + rh * 0.72, rw * 0.62, rh * 0.42, 0, 0, 7); c.fill();
    if (mo > 0.22) { c.fillStyle = '#fffdf6'; c.fillRect(mx - r * 1.2, (k.m === 'tron' ? my - rh * 0.95 : y0 - rh * 0.4), r * 2.4, rh * (k.m === 'tron' ? 0.32 : cuoi ? 0.66 : 0.5)); } c.restore(); c.stroke();
  } else if (k.m === 'rang') { c.beginPath(); c.roundRect(mx - r * 0.85, my - r * 0.36, r * 1.7, r * 0.72, r * 0.3); c.fillStyle = '#fffdf6'; c.fill(); c.stroke(); c.lineWidth *= 0.5; c.beginPath(); c.moveTo(mx - r * 0.8, my); c.lineTo(mx + r * 0.8, my); for (const q of [-0.4, 0, 0.4]) { c.moveTo(mx + q * r, my - r * 0.33); c.lineTo(mx + q * r, my + r * 0.33); } c.stroke(); }
  else { c.beginPath(); if (k.m === 'cuoi' || k.m === 'ha') { c.moveTo(mx - r * 0.9, my - r * 0.12); c.quadraticCurveTo(mx, my + r * 0.62, mx + r * 0.9, my - r * 0.12); } else if (k.m === 'meu') { c.moveTo(mx - r * 0.75, my + r * 0.3); c.quadraticCurveTo(mx, my - r * 0.42, mx + r * 0.75, my + r * 0.3); } else if (k.m === 'nhech') { c.moveTo(mx - r * 0.8, my + r * 0.08); c.quadraticCurveTo(mx + r * 0.3, my + r * 0.35, mx + r * 0.95, my - r * 0.35); } else if (k.m === 'song') { c.moveTo(mx - r * 0.8, my + r * 0.1); c.bezierCurveTo(mx - r * 0.3, my - r * 0.35, mx + r * 0.2, my + r * 0.4, mx + r * 0.8, my - r * 0.02); } else { c.moveTo(mx - r * 0.7, my); c.lineTo(mx + r * 0.7, my); } c.stroke(); }
  if (o.rau >= 2) { c.fillStyle = nhan >= 2 ? '#86827f' : '#1b1412'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(0), Y(-0.05)); c.quadraticCurveTo(X(s * 0.03), Y(-0.045), X(s * 0.048), Y(-0.076)); c.quadraticCurveTo(X(s * 0.02), Y(-0.069), X(0), Y(-0.062)); c.fill(); } }
  if (k.them === 'le') { c.fillStyle = '#6ec6f5'; c.strokeStyle = '#2a7fb5'; c.lineWidth = 0.002 * u; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * ex - 0.008), Y(-0.03)); c.lineTo(X(s * ex + 0.008), Y(-0.03)); c.lineTo(X(s * ex + 0.012), Y(-0.12)); c.lineTo(X(s * ex - 0.012), Y(-0.12)); c.fill(); } }
  if (k.them === 'mohoi') { c.fillStyle = '#7fd0f7'; c.strokeStyle = '#2a7fb5'; c.lineWidth = 0.002 * u; c.beginPath(); c.moveTo(X(0.112), Y(0.085)); c.bezierCurveTo(X(0.09), Y(0.045), X(0.134), Y(0.045), X(0.112), Y(0.085)); c.fill(); c.stroke(); }
}
