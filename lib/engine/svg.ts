// Bộ vẽ mảnh hình: đọc mô tả hình (rect, circle, ellipse, path, g) rồi vẽ lên canvas 2D theo gói phong cách.
// Hình trong kho không chứa màu nét hay độ dày nét, hai thứ đó do gói phong cách quyết định lúc vẽ.
export interface Nut { tag: string; a: Record<string, string>; st: Record<string, string>; lop: string[]; con: Nut[] }
/** bien: hàm lọc màu của gói phong cách và giờ trong cảnh. rung: độ run tay 0 đến 1. to: kiểu tô. */
export interface KieuVe { net: string; day: number; mau: Record<string, string>; chiNet?: boolean; khongVien?: boolean; bien?: (h: string) => string; rung?: number; to?: 'phang' | 'bong' | 'loang'; kn?: string; studio?: boolean }
/** Số ngẫu nhiên cố định theo thứ tự hình, để nét run giống nhau ở mọi khung và mọi lần xuất. */
export const ngau = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const duLon = (n: Nut) => (n.tag === 'circle' ? soDo(n.a.r) >= 5 : n.tag === 'rect' ? soDo(n.a.width) >= 7 && soDo(n.a.height) >= 7 : n.tag === 'ellipse' ? soDo(n.a.ry) >= 4 : true);

/** Mẫu lặp cho chất nét: gạch chéo bút chì và chấm in lưới. Tạo một lần, dùng lại cho mọi hình. */
const MAU_LAP = new Map<string, CanvasPattern | null>();
function mauLap(ctx: CanvasRenderingContext2D, loai: 'gach' | 'cham' | 'luoi' | 'sap'): CanvasPattern | null {
  if (MAU_LAP.has(loai)) return MAU_LAP.get(loai)!;
  if (typeof document === 'undefined' && typeof OffscreenCanvas === 'undefined') { MAU_LAP.set(loai, null); return null; }
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(6, 6) : Object.assign(document.createElement('canvas'), { width: 6, height: 6 });
  const x = c.getContext('2d') as CanvasRenderingContext2D | null; if (!x) { MAU_LAP.set(loai, null); return null; }
  if (loai === 'gach') { x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(-1, 7); x.lineTo(7, -1); x.moveTo(-1, 1); x.lineTo(1, -1); x.moveTo(5, 7); x.lineTo(7, 5); x.stroke(); }
  else if (loai === 'luoi') { x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(-1, 7); x.lineTo(7, -1); x.moveTo(-1, -1); x.lineTo(7, 7); x.stroke(); }
  else if (loai === 'sap') { x.fillStyle = 'rgba(255,255,255,.7)'; for (const [a, b] of [[0.5, 1], [3, 0.5], [4.5, 3.5], [1.5, 4.5], [5, 5.5]]) x.fillRect(a, b, 0.9, 0.6); }
  else { x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(1.5, 1.5, 1.05, 0, Math.PI * 2); x.arc(4.5, 4.5, 1.05, 0, Math.PI * 2); x.fill(); }
  const p = ctx.createPattern(c as CanvasImageSource, 'repeat'); MAU_LAP.set(loai, p); return p;
}
const boNho = new Map<string, Nut[]>();
export function phanTich(s: string): Nut[] {
  const co = boNho.get(s); if (co) return co;
  if (boNho.size > 600) boNho.clear(); // hình nhân vật đổi theo từng khung, không để bộ nhớ phình mãi
  const goc: Nut[] = [], chong: Nut[][] = [goc];
  for (const m of s.matchAll(/<(\/)?([a-zA-Z]+)([^>]*?)(\/)?>/g)) {
    if (m[1]) { if (chong.length > 1) chong.pop(); continue; }
    const a: Record<string, string> = {}, st: Record<string, string> = {};
    for (const t of m[3].matchAll(/([\w-]+)="([^"]*)"/g)) a[t[1]] = t[2];
    for (const k of (a.style ?? '').split(';')) { const i = k.indexOf(':'); if (i > 0) st[k.slice(0, i).trim()] = k.slice(i + 1).trim(); }
    const n: Nut = { tag: m[2], a, st, lop: (a.class ?? '').split(/\s+/).filter(Boolean), con: [] };
    chong[chong.length - 1].push(n);
    if (!m[4] && n.tag === 'g') chong.push(n.con);
  }
  boNho.set(s, goc); return goc;
}
const mauThat = (v: string, kv: KieuVe): string => { const m = v.match(/^var\(--([\w-]+)(?:,([^)]+))?\)$/); return m ? (kv.mau[m[1]] ?? m[2] ?? '#000') : v; };
const soDo = (v: string | undefined, md = 0) => (v === undefined ? md : parseFloat(v));
function bienDoi(ctx: CanvasRenderingContext2D, t: string) {
  for (const m of t.matchAll(/(rotate|translate|scale)\(([^)]*)\)/g)) {
    const p = m[2].split(/[\s,]+/).filter(Boolean).map(Number);
    if (m[1] === 'translate') ctx.translate(p[0], p[1] ?? 0);
    else if (m[1] === 'scale') ctx.scale(p[0], p[1] ?? p[0]);
    else { ctx.translate(p[1] ?? 0, p[2] ?? 0); ctx.rotate(p[0] * Math.PI / 180); ctx.translate(-(p[1] ?? 0), -(p[2] ?? 0)); }
  }
}
function duong(n: Nut): Path2D | null {
  const a = n.a, p = new Path2D();
  if (n.tag === 'rect') { const r = soDo(a.rx); if (r > 0) p.roundRect(soDo(a.x), soDo(a.y), soDo(a.width), soDo(a.height), r); else p.rect(soDo(a.x), soDo(a.y), soDo(a.width), soDo(a.height)); return p; }
  if (n.tag === 'circle') { p.arc(soDo(a.cx), soDo(a.cy), soDo(a.r), 0, Math.PI * 2); return p; }
  if (n.tag === 'ellipse') { p.ellipse(soDo(a.cx), soDo(a.cy), soDo(a.rx), soDo(a.ry), 0, 0, Math.PI * 2); return p; }
  if (n.tag === 'path') return new Path2D(a.d ?? '');
  return null;
}
export function veNut(ctx: CanvasRenderingContext2D, ds: Nut[], kv: KieuVe, dem = { i: 0 }) {
  const B = kv.bien ?? ((h: string) => h), rung = kv.rung ?? 0;
  for (const n of ds) {
    ctx.save();
    if (n.a.transform) bienDoi(ctx, n.a.transform);
    if (n.a.opacity) ctx.globalAlpha *= parseFloat(n.a.opacity);
    if (n.tag === 'g') { veNut(ctx, n.con, kv, dem); ctx.restore(); continue; }
    const p = duong(n), thu = dem.i++; if (!p) { ctx.restore(); continue; }
    const ko = n.lop.includes('ko'), tay = n.lop.includes('tay'), tayv = n.lop.includes('tayv');
    let to = mauThat(n.st.fill ?? n.a.fill ?? '#000', kv);
    let net: string | null = ko ? null : mauThat(n.st.stroke ?? kv.net, kv);
    let day = n.st['stroke-width'] ? parseFloat(n.st['stroke-width']) : kv.day;
    const dayTay = soDo(n.a['data-d'], 10);
    if (kv.khongVien && !tay && !tayv && to !== 'none') net = null;
    if (tay) { to = 'none'; day = dayTay; }
    if (tayv) { to = 'none'; net = kv.net; day = kv.chiNet ? dayTay + 1 : dayTay + 2 * kv.day; }
    if (kv.chiNet) {
      if (tay) net = null;
      if (to !== 'none') to = ko ? (n.tag === 'circle' ? kv.net : 'none') : (kv.mau.t1 ?? '#fff');
      if (ko && n.tag === 'rect') to = kv.mau.t1 ?? '#fff';
    }
    if (to !== 'none') to = B(to); if (net) net = B(net);
    const chi = tay || tayv, lech = rung && !chi ? [(ngau(thu) - 0.5) * rung * 1.2, (ngau(thu + 0.5) - 0.5) * rung * 1.2] : null;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const kn = kv.kn ?? 'tron';
    if (to !== 'none') {
      if (kn === 'khac' && !ko && !chi) ctx.translate(0.9, 0.7); // khắc gỗ: mảng màu in lệch khỏi bản nét
      ctx.fillStyle = to;
      if (kn === 'catgiay' && !ko && !chi && duLon(n)) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 2.2 * Math.abs(ctx.getTransform().a); ctx.shadowOffsetY = 1.2 * Math.abs(ctx.getTransform().a); ctx.fill(p); ctx.restore(); } // cắt giấy: mỗi mảng nổi lên một lớp bóng
      if (kv.to === 'loang' && !ko) { ctx.save(); ctx.globalAlpha *= 0.86; ctx.shadowColor = to; ctx.shadowBlur = 2.4 * Math.abs(ctx.getTransform().a); ctx.fill(p); ctx.restore(); } // mép loang ra ngoài như màu nước
      else if (lech && !ko) { ctx.save(); ctx.translate(lech[0] * 0.6, lech[1] * 0.6); ctx.fill(p); ctx.restore(); } // mảng màu lệch nhẹ khỏi nét như tô tay
      else ctx.fill(p);
      if (kn === 'khac' && !ko && !chi) ctx.translate(-0.9, -0.7);
      const LAP: Record<string, ['gach' | 'cham' | 'luoi' | 'sap', number]> = { chi: ['gach', 0.22], cham: ['cham', 0.16], luoi: ['luoi', 0.2], sap: ['sap', 0.5] };
      if (LAP[kn] && !ko && duLon(n)) { const pt = mauLap(ctx, LAP[kn][0]); if (pt) { ctx.save(); ctx.globalAlpha *= LAP[kn][1]; ctx.fillStyle = pt; ctx.fill(p); ctx.restore(); } } // gạch bóng bút chì, chấm in lưới
      if (kv.to === 'bong' && !ko && duLon(n)) { ctx.save(); ctx.clip(p); ctx.translate(-1.1, -1.3); ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 4.4; ctx.stroke(p); ctx.restore(); } // một lớp bóng ở mép dưới phải
      if (kv.studio && !ko && !chi && duLon(n)) {
        // Graphics 2.0 Studio Cel-Shading: ánh sáng viền trên-trái ấm + bóng đổ khối dưới-phải sắc nét
        ctx.save();
        ctx.clip(p);
        ctx.translate(1.2, 1.4);
        ctx.strokeStyle = 'rgba(255,252,235,.26)';
        ctx.lineWidth = 3.2;
        ctx.stroke(p);
        ctx.translate(-2.8, -3.0);
        ctx.strokeStyle = 'rgba(15,23,42,.22)';
        ctx.lineWidth = 5.6;
        ctx.stroke(p);
        ctx.restore();
      }
    }
    if (net && day > 0 && kn !== 'tron' && !chi) {
      // Chất nét riêng của từng gói: vẽ nét theo cách khác nhau, không chỉ đổi màu và độ dày.
      ctx.strokeStyle = net; const s = Math.abs(ctx.getTransform().a) || 1;
      if (kn === 'phan') { ctx.lineWidth = day; ctx.setLineDash([day * 3.2, day * 0.9, day * 1.6, day * 0.7]); ctx.lineDashOffset = ngau(thu) * 12; ctx.stroke(p); ctx.globalAlpha *= 0.45; ctx.lineWidth = day * 0.55; ctx.lineDashOffset = ngau(thu + 0.3) * 12 + day * 2; ctx.translate(0.4, 0.3); ctx.stroke(p); }
      else if (kn === 'khac') { ctx.lineWidth = day * 1.25; ctx.stroke(p); ctx.globalAlpha *= 0.3; ctx.lineWidth = day * 2.1; ctx.translate(0.5, 0.6); ctx.stroke(p); }
      else if (kn === 'but') { for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha *= [0.9, 0.5, 0.3][k]; ctx.lineWidth = day * [1, 1.7, 0.5][k]; ctx.translate((ngau(thu + k) - 0.5) * 0.8, (ngau(thu + k + 0.5) - 0.5) * 0.8); ctx.stroke(p); ctx.restore(); } }
      else if (kn === 'kythuat') { ctx.lineWidth = day; ctx.stroke(p); ctx.globalAlpha *= 0.45; ctx.lineWidth = day * 0.45; ctx.setLineDash([2.2, 1.6]); ctx.translate(1.4, 1.4); ctx.stroke(p); }
      else if (kn === 'sang') { ctx.shadowColor = net; ctx.shadowBlur = 5 * s; ctx.lineWidth = day * 1.4; ctx.stroke(p); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = day * 0.4; ctx.stroke(p); }
      else if (kn === 'chi') { for (let k = 0; k < 2; k++) { ctx.save(); ctx.globalAlpha *= k ? 0.45 : 0.85; ctx.lineWidth = day * (k ? 0.6 : 0.9); ctx.translate((ngau(thu + k * 2) - 0.5) * (1 + rung * 2), (ngau(thu + k * 2 + 0.5) - 0.5) * (1 + rung * 2)); ctx.stroke(p); ctx.restore(); } }
      else if (kn === 'sap') { for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha *= 0.55; ctx.lineWidth = day * (1.1 + k * 0.25); ctx.setLineDash([day * 4, day * 0.5]); ctx.lineDashOffset = ngau(thu + k) * 20; ctx.translate((ngau(thu + k * 3) - 0.5) * 1.2, (ngau(thu + k * 3 + 0.4) - 0.5) * 1.2); ctx.stroke(p); ctx.restore(); } }
      else if (kn === 'mucnho') { ctx.shadowColor = net; ctx.shadowBlur = 1.6 * s; ctx.globalAlpha *= 0.9; ctx.lineWidth = day * (0.7 + ngau(thu) * 1.1); ctx.stroke(p); }
      else if (kn === 'dut') { ctx.lineWidth = day; ctx.setLineDash([day * 2.4, day * 1.4]); ctx.stroke(p); }
      else if (kn === 'chamtron') { ctx.lineWidth = day * 0.35; ctx.globalAlpha *= 0.7; ctx.stroke(p); ctx.globalAlpha /= 0.7; ctx.lineWidth = day * 1.15; ctx.setLineDash([0.01, day * 2.4]); ctx.stroke(p); } // nét mảnh nối các chấm để hình nhỏ (miệng, bàn tay) không vỡ thành hình sao
      else if (kn === 'doi') { ctx.lineWidth = day * 0.55; ctx.stroke(p); ctx.translate(day * 0.9, day * 0.9); ctx.globalAlpha *= 0.8; ctx.stroke(p); }
      else if (kn === 'catgiay') { ctx.lineWidth = day * 0.35; ctx.globalAlpha *= 0.5; ctx.stroke(p); }
      else if (kn === 'vuong') { ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.lineWidth = day * 1.35; ctx.stroke(p); }
      else if (kn === 'manh') { ctx.lineWidth = day * 0.5; ctx.globalAlpha *= 0.85; ctx.stroke(p); }
      else if (kn === 'dam') { ctx.lineWidth = day * 1.9; ctx.stroke(p); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = day * 0.35; ctx.translate(-0.5, -0.5); ctx.stroke(p); }
      else if (kn === 'phac') { for (let k = 0; k < 4; k++) { ctx.save(); ctx.globalAlpha *= 0.4; ctx.lineWidth = day * 0.45; ctx.translate((ngau(thu + k * 1.7) - 0.5) * 2.2, (ngau(thu + k * 1.7 + 0.3) - 0.5) * 2.2); ctx.stroke(p); ctx.restore(); } }
      else if (kn === 'nuoc') { ctx.globalAlpha *= 0.55; ctx.shadowColor = net; ctx.shadowBlur = 3 * s; ctx.lineWidth = day * 1.2; ctx.stroke(p); }
      else { ctx.lineWidth = day; ctx.stroke(p); } // cham, luoi: nét trơn, chất nằm ở mảng chấm hoặc lưới
    } else if (net && day > 0) {
      ctx.strokeStyle = net;
      if (lech) {
        ctx.save(); ctx.lineWidth = day * (0.85 + ngau(thu + 0.2) * 0.3); ctx.translate(lech[0], lech[1]); ctx.stroke(p); ctx.restore();
        if (rung > 0.45) { ctx.save(); ctx.globalAlpha *= 0.5; ctx.lineWidth = day * 0.6; ctx.translate(-lech[1] * 0.9, lech[0] * 0.9); ctx.stroke(p); ctx.restore(); } // nét phác thứ hai
      } else { ctx.lineWidth = day; ctx.stroke(p); }
    }
    ctx.restore();
  }
}
/** Vẽ một mảnh hình có hệ toạ độ riêng (rongGoc x caoGoc) vào ô (x, y, w, h). cat = phủ kín ô và neo đáy, dùng cho bối cảnh. */
/** Vẽ một đồ vật theo khung của nó. Hình khung 120 nhiều chi tiết: viền mảnh hơn hình thường (khoảng 0,7 lần so với cỡ vật) để chi tiết nhỏ không thành vệt đen, và vẽ to hơn 1,5 lần. */
export const coVat = (d: { khung?: number }) => ((d.khung ?? 60) > 60 ? 1.5 : 1);
export function veVat(ctx: CanvasRenderingContext2D, d: { ve: string; khung?: number }, kv: KieuVe, x: number, y: number, w: number, h: number) {
  const k = d.khung ?? 60; veManh(ctx, d.ve, k > 60 ? { ...kv, day: kv.day * 1.05 } : kv, x, y, w, h, k, k);
}
export function veManh(ctx: CanvasRenderingContext2D, ve: string, kv: KieuVe, x: number, y: number, w: number, h: number, rongGoc: number, caoGoc: number, cat = false) {
  ctx.save();
  if (cat) { const s = Math.max(w / rongGoc, h / caoGoc); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + (w - rongGoc * s) / 2, y + h - caoGoc * s); ctx.scale(s, s); }
  else { ctx.translate(x, y); ctx.scale(w / rongGoc, h / caoGoc); }
  veNut(ctx, phanTich(ve), kv);
  ctx.restore();
}
