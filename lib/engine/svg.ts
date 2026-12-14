// Bộ vẽ mảnh hình: đọc mô tả hình (rect, circle, ellipse, path, g) rồi vẽ lên canvas 2D theo gói phong cách.
// Hình trong kho không chứa màu nét hay độ dày nét, hai thứ đó do gói phong cách quyết định lúc vẽ.
export interface Nut { tag: string; a: Record<string, string>; st: Record<string, string>; lop: string[]; con: Nut[] }
/** bien: hàm lọc màu của gói phong cách và giờ trong cảnh. rung: độ run tay 0 đến 1. to: kiểu tô. */
export interface KieuVe { net: string; day: number; mau: Record<string, string>; chiNet?: boolean; khongVien?: boolean; bien?: (h: string) => string; rung?: number; to?: 'phang' | 'bong' | 'loang' }
/** Số ngẫu nhiên cố định theo thứ tự hình, để nét run giống nhau ở mọi khung và mọi lần xuất. */
export const ngau = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const duLon = (n: Nut) => (n.tag === 'circle' ? soDo(n.a.r) >= 5 : n.tag === 'rect' ? soDo(n.a.width) >= 7 && soDo(n.a.height) >= 7 : n.tag === 'ellipse' ? soDo(n.a.ry) >= 4 : true);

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
    if (to !== 'none') {
      ctx.fillStyle = to;
      if (kv.to === 'loang' && !ko) { ctx.save(); ctx.globalAlpha *= 0.86; ctx.shadowColor = to; ctx.shadowBlur = 2.4 * Math.abs(ctx.getTransform().a); ctx.fill(p); ctx.restore(); } // mép loang ra ngoài như màu nước
      else if (lech && !ko) { ctx.save(); ctx.translate(lech[0] * 0.6, lech[1] * 0.6); ctx.fill(p); ctx.restore(); } // mảng màu lệch nhẹ khỏi nét như tô tay
      else ctx.fill(p);
      if (kv.to === 'bong' && !ko && duLon(n)) { ctx.save(); ctx.clip(p); ctx.translate(-1.1, -1.3); ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 4.4; ctx.stroke(p); ctx.restore(); } // một lớp bóng ở mép dưới phải
    }
    if (net && day > 0) {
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
export function veManh(ctx: CanvasRenderingContext2D, ve: string, kv: KieuVe, x: number, y: number, w: number, h: number, rongGoc: number, caoGoc: number, cat = false) {
  ctx.save();
  if (cat) { const s = Math.max(w / rongGoc, h / caoGoc); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + (w - rongGoc * s) / 2, y + h - caoGoc * s); ctx.scale(s, s); }
  else { ctx.translate(x, y); ctx.scale(w / rongGoc, h / caoGoc); }
  veNut(ctx, phanTich(ve), kv);
  ctx.restore();
}
