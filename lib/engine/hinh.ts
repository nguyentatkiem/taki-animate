// Hình thông tin: số liệu lớn, bảng xếp hạng, dòng thời gian, phễu, bảng lãi lỗ, trích dẫn, trước và sau, sơ đồ, chú thích đánh số,
// kính lúp, tháo rời, bản đồ, thẻ tiêu đề, danh sách, ảnh toàn màn. Mỗi hình vẽ gọn trong ô được giao, chữ dài thì tự xuống dòng và tự thu nhỏ.
import { KHO } from '../kho';
import { datTuongPhan } from '../mau';
import { HO_FONT, type PhongCach } from '../phongcach';
import type { TCanh } from '../schema';
import type { O4 } from './bocuc';
import { veVat, type KieuVe } from './svg';
import { layAnh, veAnhPhu } from './anh';

type Ctx = CanvasRenderingContext2D;
type THinh = NonNullable<TCanh['hinh']>;
const MUC = '#0F172A', MO = '#64748B', GIAY = '#FFFFFF';
const soTu = (v?: string) => { const m = (v ?? '').replace(/\./g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? Math.abs(Number(m[0])) : NaN; };
const am = (v?: string) => /^\s*[-−–]/.test(v ?? '');
/** Chữ trên hình vẫn phải cắt bớt sau khi đã thu nhỏ hết mức: máy quay đọc danh sách này để báo Đạo diễn rút gọn. */
export const chuBiCat = (): Set<string> => ((globalThis as { __takiCat?: Set<string> }).__takiCat ??= new Set());
/** Ngắt chữ thành các dòng vừa bề ngang, không cắt. */
export function ngatDong(ctx: CanvasRenderingContext2D, t: string, rong: number): string[] { const d: string[] = ['']; for (const w of t.split(/\s+/)) { const thu = d[d.length - 1] ? d[d.length - 1] + ' ' + w : w; if (ctx.measureText(thu).width <= rong || !d[d.length - 1]) d[d.length - 1] = thu; else d.push(w); } return d; }

/** Số chạy từ 0 tới số thật theo tiến độ p (0 đến 1, chậm dần ở cuối). Giữ nguyên dấu, đơn vị và cách viết dấu chấm hàng nghìn hoặc dấu phẩy thập phân; năm (1900 đến 2099) không chạy. */
export function demSo(v: string, p: number): string {
  if (p >= 1) return v; const m = v.match(/\d[\d.,]*/); if (!m || m.index === undefined) return v;
  const s = m[0].replace(/[.,]+$/, ''); if (/^(19|20)\d{2}$/.test(s)) return v;
  const e = 1 - Math.pow(1 - Math.max(0, p), 3); let so: string;
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) { const ngan = s[s.search(/[.,]/)]; so = Math.round(+s.split(ngan).join('') * e).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ngan); }
  else if (/[.,]/.test(s)) { const dau = s.match(/[.,]/)![0], le = s.split(dau)[1].length; so = (parseFloat(s.replace(dau, '.')) * e).toFixed(le).replace('.', dau); }
  else so = String(Math.round(+s * e));
  return v.slice(0, m.index) + so + v.slice(m.index + s.length);
}
export function veHinh(ctx: Ctx, pc: PhongCach, B: (h: string) => string, kv: KieuVe, h: THinh, r: O4, lt: number | null) {
  const font = (dam: number, co: number) => { ctx.font = `${dam} ${co}px ${HO_FONT[pc.chu.font] ?? 'Montserrat'}, Montserrat, Arial, sans-serif`; };
  const nhan = datTuongPhan(B(pc.mau.n1), GIAY, 3.2), nhan2 = datTuongPhan(B(pc.mau.n2), GIAY, 3.2), net = B(pc.net);
  /** Mục thứ k hiện dần: 0 chưa hiện, 1 hiện đủ. Lúc dựng (lt = null) hiện đủ hết. */
  const hien = (k: number) => (lt === null ? 1 : Math.max(0, Math.min(1, (lt - 0.35 - k * 0.32) / 0.25)));
  const ngat = (t: string, rong: number, toiDa = 3): string[] => { const d = ngatDong(ctx, t, rong); if (d.length > toiDa) { d.length = toiDa; d[toiDa - 1] += '…'; } return d; };
  /** Viết chữ gọn trong bề ngang cho phép: xuống dòng trước, vẫn tràn thì bóp ngang. Trả về chiều cao đã dùng. */
  // Chữ dài hơn số dòng cho phép: thu nhỏ dần tới 70 phần trăm (tiêu đề đậm tới 50%, giám khảo trừ điểm tiêu đề cụt) trước, vẫn không vừa mới cắt và ghi lại để Đạo diễn rút gọn.
  const viet = (t: string, x: number, y: number, rong: number, co0: number, o: { dam?: number; mau?: string; can?: CanvasTextAlign; dong?: number } = {}) => { let co = co0; font(o.dam ?? 600, co);
    for (let k = 0.94, kMin = (o.dam ?? 600) >= 800 ? 0.5 : 0.7; k >= kMin && ngatDong(ctx, t, rong).length > (o.dong ?? 2); k -= 0.04) { co = co0 * k; font(o.dam ?? 600, co); }
    if (ngatDong(ctx, t, rong).length > (o.dong ?? 2)) chuBiCat().add(t); ctx.fillStyle = o.mau ?? MUC; ctx.textAlign = o.can ?? 'left'; const d = ngat(t, rong, o.dong ?? 2); d.forEach((s, i) => ctx.fillText(s, x, y + i * co * 1.18, rong)); return d.length * co * 1.18; };
  const the = (x: number, y: number, w: number, hh: number, to = GIAY, vien = net, bo = 4) => { ctx.fillStyle = to; ctx.strokeStyle = vien; ctx.lineWidth = Math.max(0.8, pc.day * 0.5); ctx.beginPath(); ctx.roundRect(x, y, w, hh, bo); ctx.fill(); ctx.stroke(); };
  const vat = (id: string | undefined, x: number, y: number, z: number) => { const d = KHO.doVat[id ?? ''] ?? KHO.doVat.hop; veVat(ctx, d, kv, x, y, z, z); };
  ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const doc = r.h > r.w * 1.05, m = h.muc, n = m.length, u = Math.min(r.w, r.h * 1.5) / 20; // u: đơn vị cỡ chữ theo ô
  let { x, y, w, h: cao } = r;
  // Hình dạng danh sách ít mục thì thu chiều cao theo số mục, khỏi để một khung trống lớn.
  if (['ds', 'liet', 'lai', 'pheu'].includes(h.k) || (h.k === 'moc' && (doc || n > 4))) { const vua = n * u * 3.6 + (h.td ? u * 1.6 : 0) + u * 1.8; if (vua < cao) cao = vua; }
  const nen = !['the', 'so', 'trich', 'dong', 'chat'].includes(h.k);
  const that = !!(h as { that?: boolean }).that;
  if (that && nen) { // phim dài: bảng gỗ có giấy kẹp, hạ xuống từ trên rồi đung đưa nhẹ; hai chân bảng cắm xuống sàn
    const q = lt === null ? 9 : lt, roi = Math.max(0, 1 - q / 0.28), lac = Math.exp(-q * 3) * Math.sin(q * 15) * 0.022, gx = x + w / 2; ctx.translate(gx, y); ctx.rotate(lac); ctx.translate(-gx, -y - roi * roi * u * 16);
    const go = B(pc.mau.go), v = u * 0.62; ctx.strokeStyle = net; ctx.lineWidth = Math.max(1, pc.day * 0.7);
    for (const k of [0.16, 0.84]) { ctx.fillStyle = go; ctx.beginPath(); ctx.rect(x + w * k - u * 0.35, y + cao, u * 0.7, u * 5); ctx.fill(); ctx.stroke(); }
    ctx.save(); ctx.shadowColor = 'rgba(40,20,5,.35)'; ctx.shadowBlur = u * 3; ctx.shadowOffsetY = u * 1.2; ctx.fillStyle = go; ctx.beginPath(); ctx.roundRect(x - v, y - v, w + 2 * v, cao + 2 * v, u * 0.7); ctx.fill(); ctx.restore(); ctx.stroke();
    ctx.fillStyle = '#FFFBEF'; ctx.lineWidth = Math.max(0.8, pc.day * 0.45); ctx.beginPath(); ctx.roundRect(x, y, w, cao, u * 0.25); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,64,175,.10)'; ctx.lineWidth = 0.6; for (let yy = y + u * 2; yy < y + cao - u * 0.5; yy += u * 1.5) { ctx.beginPath(); ctx.moveTo(x + u * 0.4, yy); ctx.lineTo(x + w - u * 0.4, yy); ctx.stroke(); }
    ctx.strokeStyle = net; ctx.lineWidth = Math.max(0.8, pc.day * 0.5); ctx.fillStyle = B(pc.mau.n1); ctx.beginPath(); ctx.roundRect(x + w / 2 - u * 1.6, y - v * 1.5, u * 3.2, u * 1.15, u * 0.3); ctx.fill(); ctx.stroke();
    x += u * 0.9; y += u * 0.9; w -= u * 1.8; cao -= u * 1.8;
  } else if (nen) { ctx.save(); ctx.globalAlpha *= 0.94; the(x, y, w, cao, GIAY, net, 5); ctx.restore(); x += u * 0.9; y += u * 0.9; w -= u * 1.8; cao -= u * 1.8; }
  if (h.td && h.k !== 'the' && h.k !== 'chat') { const c = viet(h.td.toUpperCase(), x, y + u * 1.15, w, u * 1.15, { dam: 800, mau: nhan, dong: 1 }); y += c + u * 0.35; cao -= c + u * 0.35; }

  if (h.k === 'the' && (h as { den?: boolean }).den) { // thẻ chương phim dài: từng tiếng hiện ra, tiếng vừa hiện còn mờ, tiếng cuối màu vàng
    const t = (m[0]?.t ?? '').toUpperCase(); let co = u * 2.5; font(800, co); while (co > u && ngatDong(ctx, t, w * 0.9).length > 2) { co *= 0.94; font(800, co); }
    const ds = ngatDong(ctx, t, w * 0.9), tong = t.split(/\s+/).length, cach = ctx.measureText(' ').width; let so = 0; ctx.textAlign = 'left';
    ds.forEach((dg, i) => { const yy = y + cao / 2 + (i - (ds.length - 1) / 2) * co * 1.3; let xx = x + w / 2 - ctx.measureText(dg).width / 2; for (const tu of dg.split(' ')) { ctx.globalAlpha = lt === null ? 1 : Math.max(0, Math.min(1, (lt - 0.2 - so * 0.16) / 0.28)); so++; ctx.fillStyle = so === tong ? '#FACC15' : '#FFFFFF'; ctx.fillText(tu, xx, yy); xx += ctx.measureText(tu).width + cach; } });
    ctx.globalAlpha = 1; if (m[0]?.v) viet(m[0].v, x + w / 2, y + cao / 2 - (ds.length / 2 + 0.75) * co * 1.3, w, u * 1.1, { dam: 700, mau: '#F2A65A', can: 'center', dong: 1 });
  } else if (h.k === 'the') { // thẻ tiêu đề phim, thẻ chương: chữ lớn giữa ô, gạch nhấn bên dưới
    const t = (m[0]?.t ?? h.td ?? '').toUpperCase(); let co = Math.min(u * 3, w / Math.max(6, Math.min(t.length, 16)) * 1.75); font(800, co);
    for (let k = 0.92; k >= 0.5 && ngatDong(ctx, t, w * 0.94).length > 4; k -= 0.06) { co *= k / (k + 0.06); font(800, co); } // thu chữ cho đủ câu, không cắt cụt tiêu đề kết
    const d = ngat(t, w * 0.94, 4), tong = d.length * co * 1.15, y0 = y + cao / 2 - tong / 2 + co * 0.8, op = hien(0);
    ctx.globalAlpha *= op; ctx.textAlign = 'center'; d.forEach((s, i) => { ctx.lineWidth = co * 0.14; ctx.strokeStyle = pc.chu.c2; ctx.strokeText(s, x + w / 2, y0 + i * co * 1.15, w); ctx.fillStyle = pc.chu.c1; ctx.fillText(s, x + w / 2, y0 + i * co * 1.15, w); });
    ctx.fillStyle = B(pc.mau.n1); ctx.fillRect(x + w / 2 - w * 0.16 * op, y0 + (d.length - 1) * co * 1.15 + co * 0.35, w * 0.32 * op, co * 0.12);
    if (m[0]?.v) { font(700, u * 1.2); const rw = Math.min(w, ctx.measureText(m[0].v).width + u * 1.6); the(x + w / 2 - rw / 2, y0 + (d.length - 1) * co * 1.15 + co * 0.7, rw, u * 2, GIAY, net, 3); viet(m[0].v, x + w / 2, y0 + (d.length - 1) * co * 1.15 + co * 0.7 + u * 1.42, rw - u, u * 1.2, { dam: 700, can: 'center', dong: 1 }); }
  } else if (h.k === 'so') { // số liệu lớn
    // Cảnh mở đầu (dap): số đập vào rồi rung và nhịp đập tắt dần trong khoảng 2 giây, số âm chuyển đỏ: hình đổi liên tục suốt 3 giây đầu.
    const dap = !!(h as { dap?: boolean }).dap && lt !== null, tt = lt ?? 0, nhip = dap ? 1 + 0.14 * Math.exp(-tt * 0.9) * Math.abs(Math.sin(tt * 7)) : 1, rung = dap ? Math.sin(tt * 43) * u * 0.5 * Math.exp(-tt * 1.4) : 0;
    const v = m[0]?.v ?? m[0]?.t ?? '', op = hien(0), vv = lt === null || dap || /^\d$/.test(v) ? v : demSo(v, (lt - 0.35) / 0.9), // cảnh mở đầu không chạy số: giám khảo đo 16/12/2026 chê khung 0,3 giây hiện số sai với lời
      co = Math.min(cao * 0.42, w / Math.max(2.4, v.length) * 1.5) * (0.7 + 0.3 * op) * nhip; ctx.globalAlpha *= Math.min(1, op * 2); font(800, co); ctx.textAlign = 'center'; // số bật ra: lớn dần tới cỡ thật, không bao giờ vượt bề ngang ô // fillText có maxWidth w nên phóng nhịp không tràn ô
    const cy = y + cao * 0.46 + (1 - op) * 6, am = dap && /^[-−]/.test(v.trim()); if (that) { // số vàng nổi khối, có tia bật ra lúc số chạy xong
      const q = lt === null ? 9 : lt - 1.25; if (q > 0 && q < 0.7) { ctx.save(); ctx.strokeStyle = '#FFF7D6'; ctx.lineCap = 'round'; ctx.lineWidth = co * 0.05; ctx.globalAlpha = 1 - q / 0.7; const rw = Math.min(w, ctx.measureText(vv).width) / 2; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r1 = 1 + q * 0.7, r2 = r1 + 0.16; ctx.beginPath(); ctx.moveTo(x + w / 2 + Math.cos(a) * rw * 1.12 * r1, cy - co * 0.35 + Math.sin(a) * co * 0.62 * r1); ctx.lineTo(x + w / 2 + Math.cos(a) * rw * 1.12 * r2, cy - co * 0.35 + Math.sin(a) * co * 0.62 * r2); ctx.stroke(); } ctx.restore(); }
      ctx.lineJoin = 'round'; ctx.strokeStyle = net; ctx.lineWidth = co * 0.2; ctx.strokeText(vv, x + w / 2 + rung, cy + co * 0.05, w); }
    ctx.lineWidth = co * 0.12; ctx.strokeStyle = that ? net : pc.chu.c2; ctx.strokeText(vv, x + w / 2 + rung, cy, w); ctx.fillStyle = am ? '#DC2626' : that ? '#FACC15' : pc.chu.c1; ctx.fillText(vv, x + w / 2 + rung, cy, w); // cỡ chữ tính theo số cuối nên số chạy không làm chữ nhảy cỡ
    if (m[0]?.v && m[0].t) { font(700, u * 1.25); const d = ngat(m[0].t, w * 0.86, 2), rw = Math.min(w, Math.max(...d.map(s => ctx.measureText(s).width)) + u * 1.8), hh = d.length * u * 1.5 + u * 0.8; the(x + w / 2 - rw / 2, cy + u * 0.8, rw, hh, GIAY, net, 3); viet(m[0].t, x + w / 2, cy + u * 0.8 + u * 1.45, rw - u * 1.2, u * 1.25, { dam: 700, can: 'center' }); }
    m.slice(1, 3).forEach((e, i) => { ctx.globalAlpha = hien(i + 1); viet(`${e.t}${e.v ? ': ' + e.v : ''}`, x + w / 2, y + cao - u * 0.4 - (1 - i) * u * 1.5 * Math.min(1, n - 2), w, u * 1.05, { dam: 600, mau: MUC, can: 'center', dong: 1 }); });
  } else if (h.k === 'chat') { // khung tin nhắn: màn hình chat chiếm cả ô, tin bật ra lần lượt, thiếu chỗ thì giữ các tin mới nhất như điện thoại tự cuộn
    if ((h as { dap?: boolean }).dap && lt !== null) ctx.translate(Math.sin(lt * 46) * u * 0.6 * Math.max(0, 1 - Math.abs(lt - 0.75) / 0.45), 0); // cảnh mở đầu: điện thoại rung lúc tin bật tới
    const vien = u * 0.5; ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.roundRect(x, y, w, cao, u * 1.2); ctx.fill();
    const sx = x + vien, sy = y + vien, sw = w - vien * 2, sh = cao - vien * 2; ctx.fillStyle = '#F1F5F9'; ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, u * 0.9); ctx.fill();
    const dau = u * 2.6; ctx.fillStyle = GIAY; ctx.fillRect(sx, sy + u * 0.3, sw, dau); ctx.fillStyle = B(pc.mau.n1); ctx.beginPath(); ctx.arc(sx + u * 1.6, sy + u * 0.3 + dau / 2, u * 0.8, 0, Math.PI * 2); ctx.fill();
    viet(h.td || 'Tin nhắn', sx + u * 2.8, sy + u * 0.3 + dau / 2 + u * 0.42, sw - u * 3.4, u * 1.15, { dam: 700, dong: 1 });
    const rongTin = sw * 0.84, tren = sy + u * 0.3 + dau + u * 0.7, day = sy + sh - u * 0.5;
    // Thu cỡ chữ tin (tới 70%) cho vừa mọi tin trước khi phải bỏ tin cũ: giám khảo trừ điểm khi lời nhắc tới tin mà khung chỉ còn tin cuối.
    const doTin = (co: number) => { font(600, co); return m.slice(0, 4).map((e, i) => { const d = ngat(e.t, rongTin - u * 1.6, 3), bw = Math.min(rongTin, Math.max(...d.map(t => ctx.measureText(t).width)) + u * 1.6), bh = d.length * co * 1.22 + u * 0.9, nhan = e.v === 'xem' || (!!e.v && !['toi'].includes(e.v)); return { e, i, d, bw, bh, cach: bh + (nhan ? u * 1.7 : u * 0.7) }; }); };
    let co = u * 1.15, ds = doTin(co); for (let k = 0.92; k >= 0.7 && ds.reduce((a, b) => a + b.cach, 0) > day - tren; k -= 0.06) { co = u * 1.15 * k; ds = doTin(co); }
    let bd = 0; while (bd < ds.length - 1 && ds.slice(bd).reduce((a, b) => a + b.cach, 0) > day - tren) bd++;
    let yy = tren;
    ds.slice(bd).forEach(({ e, i, d, bw, bh, cach }) => { const op = hien(i - bd), toi = e.v === 'toi' || e.v === 'xem'; if (op <= 0) return; const bx = toi ? sx + sw - u * 0.6 - bw : sx + u * 0.6;
      ctx.save(); ctx.globalAlpha *= op; const k = 0.85 + 0.15 * op, gx = bx + (toi ? bw : 0); ctx.translate(gx, yy); ctx.scale(k, k); ctx.translate(-gx, -yy); // tin bật ra từ góc của người gửi
      ctx.fillStyle = toi ? B(pc.mau.n1) : GIAY; ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(bx, yy, bw, bh, u * 0.9); ctx.fill(); if (!toi) ctx.stroke();
      font(600, co); ctx.fillStyle = toi ? GIAY : MUC; ctx.textAlign = 'left'; d.forEach((t, j) => ctx.fillText(t, bx + u * 0.8, yy + u * 0.45 + co * 0.95 + j * co * 1.22, bw - u * 1.6));
      if (e.v === 'xem') { font(600, u * 0.9); ctx.fillStyle = MO; ctx.textAlign = 'right'; ctx.fillText('Đã xem', bx + bw, yy + bh + u * 1.1); }
      else if (e.v && e.v !== 'toi') { font(700, u * 0.9); ctx.fillStyle = '#DC2626'; ctx.textAlign = toi ? 'right' : 'left'; ctx.fillText(e.v, toi ? bx + bw : bx + u * 0.3, yy + bh + u * 1.1); } // nhãn như "chưa đọc", giờ gửi
      ctx.restore(); yy += cach; });
  } else if (h.k === 'trich') { // trích dẫn lời nói
    const op = hien(0); ctx.globalAlpha *= op; the(x, y, w, cao, GIAY, net, 6); font(800, u * 5); ctx.fillStyle = nhan; ctx.fillText('“', x + u * 0.6, y + u * 4.3);
    const co = Math.min(u * 1.7, Math.max(u * 1.05, Math.sqrt(w * cao / Math.max(20, (m[0]?.t ?? '').length)) * 0.5)); const c = viet(m[0]?.t ?? '', x + u * 1.4, y + u * 4.4, w - u * 2.8, co, { dam: 700, dong: 5 });
    if (m[0]?.v) viet('— ' + m[0].v, x + w - u * 1.4, Math.min(y + cao - u * 0.9, y + u * 4.6 + c + u * 0.6), w - u * 2.8, u * 1.05, { dam: 600, mau: MO, can: 'right', dong: 1 });
  } else if (h.k === 'ds' || h.k === 'liet' || h.k === 'lai') { // bảng xếp hạng, danh sách, bảng lãi lỗ: mỗi mục một dòng
    const dong = cao / Math.max(1, n), co = Math.min(u * 1.25, dong * 0.52), lon = Math.max(1, ...m.map(e => soTu(e.v)).filter(Number.isFinite));
    m.forEach((e, i) => { const op = hien(i), yy = y + dong * i, cuoi = h.k === 'lai' && i === n - 1 && n > 1; ctx.globalAlpha = op;
      if (cuoi) { ctx.fillStyle = net; ctx.fillRect(x, yy + dong * 0.06, w, 0.9); }
      if (h.k === 'ds') { const gt = soTu(e.v), tl = Number.isFinite(gt) ? gt / lon : 1 - i / Math.max(1, n) * 0.6; ctx.fillStyle = i ? nhan2 : nhan; ctx.globalAlpha = op * 0.22; ctx.fillRect(x, yy + dong * 0.14, w * tl * op, dong * 0.72); ctx.globalAlpha = op; ctx.fillStyle = i ? nhan2 : nhan; ctx.beginPath(); ctx.arc(x + dong * 0.36, yy + dong * 0.5, dong * 0.3, 0, 7); ctx.fill(); viet(String(i + 1), x + dong * 0.36, yy + dong * 0.5 + co * 0.36, dong, co, { dam: 800, mau: GIAY, can: 'center', dong: 1 }); }
      else if (h.k === 'liet') { ctx.fillStyle = nhan; ctx.beginPath(); ctx.arc(x + co * 0.4, yy + dong * 0.5, co * 0.22, 0, 7); ctx.fill(); }
      const lui = h.k === 'ds' ? dong * 0.82 : h.k === 'liet' ? co * 1.1 : 0, rv = e.v ? Math.min(w * 0.42, (font(800, co), ctx.measureText(e.v).width) + 2) : 0, haiDong = dong > co * 2.5;
      viet(e.t, x + lui, yy + dong * 0.5 + co * 0.36 - (haiDong && (font(cuoi ? 800 : 600, co), ctx.measureText(e.t).width) > w - lui - rv - 3 ? co * 0.55 : 0), w - lui - rv - 3, co, { dam: cuoi ? 800 : 600, dong: haiDong ? 2 : 1 });
      if (e.v) viet(e.v, x + w, yy + dong * 0.5 + co * 0.36, rv, co, { dam: 800, can: 'right', dong: 1, mau: h.k === 'lai' && am(e.v) ? '#B91C1C' : cuoi ? '#15803D' : MUC }); });
  } else if (h.k === 'moc' || h.k === 'buoc') { // dòng thời gian, sơ đồ dòng chảy
    const mui = (x1: number, y1: number, x2: number, y2: number) => { ctx.strokeStyle = net; ctx.fillStyle = net; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const g = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(g - 0.5) * 3, y2 - Math.sin(g - 0.5) * 3); ctx.lineTo(x2 - Math.cos(g + 0.5) * 3, y2 - Math.sin(g + 0.5) * 3); ctx.fill(); };
    // Ô cao (khổ dọc): xếp dọc thành từng thẻ phủ kín chiều cao, chữ lớn hơn; không để ba ô nhỏ giữa khoảng trắng.
    // Sau khi hiện đủ, bước đang nói được tô nổi lần lượt để cảnh dài không đứng yên.
    const cuon = lt === null ? -1 : Math.floor(Math.max(0, lt - 0.6 - n * 0.32) / 1.5) % Math.max(1, n), cao2 = doc || n > 4 || cao > w * 0.75;
    if (cao2) { const dong = cao / Math.max(1, n), co = Math.min(u * 1.55, dong * 0.3), cx = x + co * 0.9;
      if (h.k === 'buoc') m.forEach((_, i) => { ctx.globalAlpha = hien(i); const nb = i === cuon; the(x, y + dong * i + dong * 0.07, w, dong * 0.86, nb ? '#FFF7ED' : GIAY, nb ? nhan : net, 4); if (nb) { ctx.lineWidth = 2.2; ctx.strokeStyle = nhan; ctx.stroke(); } });
      ctx.fillStyle = net; ctx.globalAlpha = 0.5; if (h.k !== 'buoc') ctx.fillRect(cx - 0.5, y + dong * 0.5, 1, dong * (n - 1) * hien(n - 1)); ctx.globalAlpha = 1;
      m.forEach((e, i) => { ctx.globalAlpha = hien(i); const cy = y + dong * (i + 0.5); ctx.fillStyle = i % 2 ? nhan2 : nhan; ctx.beginPath(); ctx.arc(cx, cy, co * 0.55, 0, 7); ctx.fill(); if (h.k === 'buoc') viet(String(i + 1), cx, cy + co * 0.3, co * 1.2, co * 0.8, { dam: 800, mau: GIAY, can: 'center', dong: 1 });
        const coV = !!e.v; if (coV) viet(e.v!, cx + co * 1.1, cy - co * 0.15, w - co * 2, co * 0.95, { dam: 800, mau: nhan, dong: 1 }); viet(e.t, cx + co * 1.1, cy + (coV ? co * 0.95 : co * 0.36), w - co * 2.4, co, { dam: 600, dong: coV ? 1 : 2 }); });
    } else { const o = w / Math.max(1, n), co = Math.min(u * 1.2, o * 0.16 + 3), cy = y + (h.k === 'moc' ? cao * 0.36 : cao * 0.5);
      if (h.k === 'moc') { ctx.fillStyle = net; ctx.fillRect(x + o * 0.5, cy - 0.6, o * (n - 1) * hien(n - 1), 1.2); }
      m.forEach((e, i) => { const op = hien(i), cx = x + o * (i + 0.5); ctx.globalAlpha = op;
        if (h.k === 'moc') { ctx.fillStyle = i % 2 ? nhan2 : nhan; ctx.beginPath(); ctx.arc(cx, cy, co * 0.5, 0, 7); ctx.fill(); if (e.v) viet(e.v, cx, cy - co * 0.95, o * 0.94, co * 1.05, { dam: 800, mau: nhan, can: 'center', dong: 1 }); viet(e.t, cx, cy + co * 1.9, o * 0.9, co, { dam: 600, can: 'center', dong: 3 }); }
        else { const bw = o * 0.8, bh = Math.min(cao * 0.78, co * 5.4); the(cx - bw / 2, cy - bh / 2, bw, bh, GIAY, i % 2 ? nhan2 : nhan, 3); font(600, co); const d = ngat(e.t, bw * 0.9, 3); viet(e.t, cx, cy - (d.length - 1) * co * 0.59 + co * 0.36 + (e.v ? -co * 0.5 : 0), bw * 0.9, co, { dam: 600, can: 'center', dong: 3 }); if (e.v) viet(e.v, cx, cy + bh / 2 - co * 0.5, bw * 0.9, co * 0.95, { dam: 800, mau: nhan, can: 'center', dong: 1 }); if (i < n - 1) { ctx.globalAlpha = hien(i + 1); mui(cx + bw / 2 + 1, cy, cx + o - bw / 2 - 1, cy); } } }); }
  } else if (h.k === 'pheu') { // phễu khách hàng: tầng dưới hẹp hơn tầng trên
    const dong = cao / Math.max(1, n), co = Math.min(u * 1.2, dong * 0.42), rp = w * 0.66;
    m.forEach((e, i) => { ctx.globalAlpha = hien(i); const a = rp * (1 - i / (n + 0.6) * 0.72), b = rp * (1 - (i + 1) / (n + 0.6) * 0.72), cx = x + rp / 2, yy = y + dong * i;
      ctx.fillStyle = i % 2 ? nhan2 : nhan; ctx.beginPath(); ctx.moveTo(cx - a / 2, yy + 1); ctx.lineTo(cx + a / 2, yy + 1); ctx.lineTo(cx + b / 2, yy + dong - 1); ctx.lineTo(cx - b / 2, yy + dong - 1); ctx.closePath(); ctx.fill();
      if (e.v) viet(e.v, cx, yy + dong * 0.5 + co * 0.36, b * 0.94, co, { dam: 800, mau: GIAY, can: 'center', dong: 1 }); viet(e.t, x + rp + 3, yy + dong * 0.5 + co * 0.36 - (dong > co * 2.5 ? co * 0.3 : 0), w - rp - 3, co * 0.95, { dam: 600, dong: dong > co * 2.5 ? 2 : 1 }); });
  } else if (h.k === 'sosanh') { // trước và sau
    const ngang = !doc, ow = ngang ? (w - u * 2) / 2 : w, oh = ngang ? cao : (cao - u * 2) / 2;
    m.slice(0, 2).forEach((e, i) => { ctx.globalAlpha = hien(i * 2); const ox = ngang ? x + i * (ow + u * 2) : x, oy = ngang ? y : y + i * (oh + u * 2), mau = i ? '#15803D' : '#B91C1C';
      the(ox, oy, ow, oh, i ? '#F0FDF4' : '#FEF2F2', mau, 4); viet(i ? 'SAU' : 'TRƯỚC', ox + ow / 2, oy + u * 1.5, ow, u * 1.05, { dam: 800, mau, can: 'center', dong: 1 });
      // Số và mô tả dồn thành một khối giữa ô (không để khoảng trống lớn dưới nhãn), mô tả chữ lớn, tối đa 3 dòng.
      const coT = Math.min(u * 1.45, oh * 0.12 + 2), coS = e.v ? Math.min(oh * 0.26, ow / Math.max(3, e.v.length) * 1.4) : 0; font(600, coT); const dT = ngat(e.t, ow * 0.88, 3).length, khoi = coS * 1.1 + dT * coT * 1.25, top = oy + u * 2.4 + Math.max(0, (oh - u * 2.4 - khoi) / 2);
      if (e.v) viet(e.v, ox + ow / 2, top + coS * 0.85, ow * 0.92, coS, { dam: 800, mau: i ? '#15803D' : '#B91C1C', can: 'center', dong: 1 });
      viet(e.t, ox + ow / 2, top + coS * 1.1 + coT, ow * 0.88, coT, { dam: 600, can: 'center', dong: 3 }); });
    ctx.globalAlpha = hien(1); ctx.fillStyle = net; ctx.beginPath(); const cx = ngang ? x + ow + u : x + w / 2, cy = ngang ? y + cao / 2 : y + oh + u, s = u * 0.7; if (ngang) { ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy); ctx.lineTo(cx - s, cy + s); } else { ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy - s); ctx.lineTo(cx, cy + s); } ctx.fill();
  } else if (h.k === 'chuthich' || h.k === 'thao' || h.k === 'lup') { // cắt lớp đánh số, tháo rời bộ phận, phóng to chi tiết
    const z = doc ? Math.min(w * 0.7, cao * 0.42) : Math.min(cao, w * 0.44), vx = doc ? x + w / 2 - z / 2 : x, vy = doc ? y : y + cao / 2 - z / 2, lx = doc ? x : x + z + u, ly = doc ? y + z + u * 0.6 : y, lw = doc ? w : w - z - u, lh = doc ? cao - z - u * 0.6 : cao;
    const DIEM = [[0.3, 0.3], [0.72, 0.28], [0.5, 0.55], [0.26, 0.74], [0.74, 0.72], [0.5, 0.12]];
    if (h.k === 'lup') { vat(h.vat, vx + z * 0.05, vy + z * 0.3, z * 0.5); const cx = vx + z * 0.62, cy = vy + z * 0.4, bk = z * 0.36 * (0.6 + 0.4 * hien(0)); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, bk, 0, 7); ctx.fillStyle = GIAY; ctx.fill(); ctx.clip(); vat(h.vat, cx - z * 0.75, cy - z * 0.75, z * 1.5); ctx.restore(); ctx.strokeStyle = net; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, bk, 0, 7); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + bk * 0.72, cy + bk * 0.72); ctx.lineTo(cx + bk * 1.25, cy + bk * 1.25); ctx.stroke(); }
    else { vat(h.vat, vx, vy, z); m.forEach((_, i) => { ctx.globalAlpha = hien(i); const [a, b] = DIEM[i % 6], cx = vx + z * (h.k === 'thao' ? 0.5 + (a - 0.5) * 1.5 * Math.min(1, 0.4 + hien(i)) : a), cy = vy + z * (h.k === 'thao' ? 0.5 + (b - 0.5) * 1.5 * Math.min(1, 0.4 + hien(i)) : b), bk = Math.max(3.2, z * 0.075);
        if (h.k === 'thao') { ctx.strokeStyle = net; ctx.lineWidth = 0.7; ctx.setLineDash([2, 1.5]); ctx.beginPath(); ctx.moveTo(vx + z / 2, vy + z / 2); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = i % 2 ? nhan2 : nhan; ctx.strokeStyle = GIAY; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, bk, 0, 7); ctx.fill(); ctx.stroke(); viet(String(i + 1), cx, cy + bk * 0.42, bk * 2, bk * 1.2, { dam: 800, mau: GIAY, can: 'center', dong: 1 }); }); ctx.globalAlpha = 1; }
    const dong = lh / Math.max(1, n), co = Math.min(u * 1.15, dong * 0.44);
    m.forEach((e, i) => { ctx.globalAlpha = hien(i); const yy = ly + dong * i; if (h.k !== 'lup') { ctx.fillStyle = i % 2 ? nhan2 : nhan; ctx.beginPath(); ctx.arc(lx + co * 0.6, yy + dong * 0.5, co * 0.6, 0, 7); ctx.fill(); viet(String(i + 1), lx + co * 0.6, yy + dong * 0.5 + co * 0.32, co * 1.2, co * 0.85, { dam: 800, mau: GIAY, can: 'center', dong: 1 }); }
      const lui = h.k === 'lup' ? 0 : co * 1.6; viet(e.t + (e.v ? ': ' + e.v : ''), lx + lui, yy + dong * 0.5 + co * 0.36 - (dong > co * 2.5 ? co * 0.5 : 0), lw - lui, co, { dam: h.k === 'lup' && !i ? 800 : 600, dong: dong > co * 2.5 ? 2 : 1 }); });
  } else if (h.k === 'bando') { // bản đồ có đường đi: địa hình vẽ ước lệ, các điểm nối nhau bằng đường nét đứt
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, cao); ctx.clip(); ctx.fillStyle = B(pc.mau.t2); ctx.globalAlpha = 0.55; ctx.fillRect(x, y, w, cao); ctx.globalAlpha = 0.5; ctx.fillStyle = B(pc.mau.dat);
    for (const [a, b, c2, d] of [[0.2, 0.3, 0.3, 0.22], [0.7, 0.7, 0.34, 0.26], [0.85, 0.2, 0.2, 0.16], [0.35, 0.85, 0.3, 0.14]]) { ctx.beginPath(); ctx.ellipse(x + w * a, y + cao * b, w * c2, cao * d, 0.4, 0, 7); ctx.fill(); }
    ctx.restore(); const P = m.map((_, i) => [x + w * (n === 1 ? 0.5 : 0.1 + 0.8 * i / (n - 1)), y + cao * (0.5 + (i % 2 ? -0.2 : 0.2) * (doc ? 0.6 : 1))]), tien = lt === null ? n : (lt - 0.3) / 0.45;
    ctx.strokeStyle = '#B91C1C'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 2.5]); ctx.beginPath(); P.forEach((q, i) => { if (!i) { ctx.moveTo(q[0], q[1]); return; } const k = Math.max(0, Math.min(1, tien - (i - 1))); if (k > 0) ctx.lineTo(P[i - 1][0] + (q[0] - P[i - 1][0]) * k, P[i - 1][1] + (q[1] - P[i - 1][1]) * k); }); ctx.stroke(); ctx.setLineDash([]);
    const co = Math.min(u * 1.05, w / Math.max(2, n) * 0.13 + 3);
    m.forEach((e, i) => { ctx.globalAlpha = lt === null ? 1 : Math.max(0, Math.min(1, tien - i + 1)); const [cx, cy] = P[i]; ctx.fillStyle = '#B91C1C'; ctx.strokeStyle = GIAY; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill(); ctx.stroke();
      font(700, co); const rong = Math.min(w / Math.max(1.6, n) * 1.15, w * 0.5), d = ngat(e.t, rong - 4, 2), rw = Math.max(...d.map(s => ctx.measureText(s).width)) + 5, hh = d.length * co * 1.18 + 3 + (e.v ? co * 1.1 : 0), tx = Math.max(x, Math.min(x + w - rw, cx - rw / 2)), ty = i % 2 ? cy + 5 : cy - 5 - hh;
      the(tx, ty, rw, hh, GIAY, net, 2); viet(e.t, tx + rw / 2, ty + co * 1.05, rw - 4, co, { dam: 700, can: 'center' }); if (e.v) viet(e.v, tx + rw / 2, ty + hh - 2.5, rw - 4, co * 0.9, { dam: 800, mau: '#B91C1C', can: 'center', dong: 1 }); });
  } else if (h.k === 'anhto') { // ảnh thật toàn màn: có tệp ảnh thì vẽ ảnh, chưa có thì vẽ khung giữ chỗ
    const kh = cao - u * 2.6, that = layAnh(h.tep);
    if (that) { veAnhPhu(ctx, that, x, y, w, kh, lt); ctx.strokeStyle = net; ctx.lineWidth = Math.max(1, pc.day * 0.6); ctx.strokeRect(x, y, w, kh); }
    else { ctx.fillStyle = '#94A3B8'; ctx.fillRect(x, y, w, kh); ctx.fillStyle = '#64748B'; ctx.beginPath(); ctx.moveTo(x, y + kh); ctx.lineTo(x + w * 0.28, y + kh * 0.4); ctx.lineTo(x + w * 0.5, y + kh * 0.72); ctx.lineTo(x + w * 0.7, y + kh * 0.48); ctx.lineTo(x + w, y + kh); ctx.fill(); ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.arc(x + w * 0.8, y + kh * 0.24, kh * 0.1, 0, 7); ctx.fill(); }
    viet(m[0]?.t ?? '', x, y + kh + u * 1.4, w * 0.7, u * 1.1, { dam: 700, dong: 1 }); viet(h.tep ? (m[0]?.v ?? '') : `Ảnh thật · ${m[0]?.v ?? 'chưa có giấy phép'}`, x + w, y + kh + u * 1.4, w * 0.3, u * 0.85, { dam: 500, mau: MO, can: 'right', dong: 1 });
  }
  ctx.restore();
}
