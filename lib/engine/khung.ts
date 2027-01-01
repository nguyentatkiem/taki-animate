// Bộ dựng khung hình: (phim, giây) -> một khung hình trên canvas. Hàm thuần, không giữ trạng thái,
// nên khung xem trước trong Studio và bản xuất video sau này cho ra cùng một hình.
// Toàn bộ phong cách (nét run, kiểu tô, bóng, nền giấy, lọc màu, giờ trong cảnh, chữ, chuyển cảnh) vẽ ngay tại đây, không nhờ bộ lọc của trình duyệt.
import { chiemCho, duongLo, laNen, veHinhDong, vungKin, type KieuLo } from '../hinh-dong';
import { KHO } from '../kho';
import { taoBien } from '../mau';
import { cachKeCua, GIO, HO_FONT, phongCachCua, type PhongCach } from '../phongcach';
import type { TCanh, TPhim } from '../schema';
import { coTieng, mocCau } from '../tieng';
import { coVat, veManh, veVat, type KieuVe } from './svg';
import { hinhNhanVat, hinhVai, kieuTheoMa, netNhanVat, tiLeCua } from './nhanvat';
import { dienTheoCau, matTheoCamXuc, matTrongCau } from './dien';
import { CO_NGUOI_QUA, DAI_NHAN, DT_NHAN, GOC_NEN, huongNhin, MAU_NOI, matDat, NEO_NEN, nhipCat, nhipLuc, phuKin, TREN_BAN_THEM, veGag } from './canh-dien';
import { dienXuat, muotTuThe } from './xuong';

type Ctx = CanvasRenderingContext2D;
export interface Hop { k: string; x: number; y: number; w: number; h: number }
/** lop: vẽ cảnh như một lớp trong lúc chuyển cảnh (dời chỗ, mờ, cắt theo hình tròn hoặc đường chéo), không xóa khung. */
export interface Lop { x?: number; y?: number; alpha?: number; tron?: number; cheo?: number; /** cắt theo hình lộ dần: xé giấy, mống mắt, mực, nước, kính, ô vuông */ lo?: [KieuLo, number] }
export interface TuyChon { chon?: string | null; phuDe?: boolean; luoi?: boolean; anToan?: boolean; dong?: boolean; lop?: Lop; khongMo?: boolean }
import { coGoc, heSoNV, vungHinh } from './bocuc';
import { veHinh } from './hinh';
import { layAnh, layKhungClip, veAnhPhu } from './anh';
import { soKhungClip } from '../flow';
import { veThe3D } from './the-gioi-3d';
import { veCanh3 } from '../ba-chieu/phim';
import { DAI_CHUYEN_KIEU } from '../ba-chieu/thoai';
import { datHinhTam } from '../ba-chieu/do-vat';
import { hauKyKhungStudio, hauKyNenStudio } from './compositor';
import { layAvatarStudio, layNenAnhHD, veKhauHinh, visemeTai } from './studio-nv';
import { veLottieFX } from './lottie-fx';
export { coGoc };
export const kieuVe = (pc: PhongCach, bien: (h: string) => string = taoBien(pc.loc)): KieuVe => ({ net: pc.net, day: pc.day, chiNet: pc.chiNet, mau: { ...pc.mau, net: pc.net }, bien, rung: pc.rung, to: pc.to, kn: pc.kieuNet });
export const fontChu = (pc: PhongCach, dam: number, co: number) => `${dam} ${co}px ${HO_FONT[pc.chu.font] ?? 'Montserrat'}, Montserrat, "Helvetica Neue", Arial, sans-serif`;
const FONT = 'Montserrat, "Helvetica Neue", Arial, sans-serif';
export const DAI_CHUYEN = 0.4;

export function trangThai(p: TPhim, t: number) {
  let i = 0, a = 0;
  while (i < p.canh.length - 1 && t >= a + p.canh[i].dai) { a += p.canh[i].dai; i++; }
  const lt = Math.max(0, t - a);
  return { i, lt, cau: mocCau(p.canh[i], lt, coTieng(p, i)).cau };
}
/** Chuyển động máy quay của cảnh tại giây lt: tỉ lệ phóng, độ dời, góc nghiêng. */
function tinhMay(cam: string, lt: number, dai: number, W: number, H: number) {
  const p = lt / dai; let s = 1, dx = 0, dy = 0, r = 0;
  if (cam === 'Đẩy vào chậm') s = 1 + 0.07 * p; else if (cam === 'Lùi ra chậm') s = 1.07 - 0.07 * p;
  else if (cam === 'Lia ngang trái') { s = 1.08; dx = (0.03 - 0.06 * p) * W; } else if (cam === 'Lia ngang phải') { s = 1.08; dx = (-0.03 + 0.06 * p) * W; }
  else if (cam === 'Rung nhẹ') { s = 1.02; dx = Math.sin(lt * 40) * 0.004 * W; dy = Math.cos(lt * 33) * 0.004 * H; }
  else if (cam === 'Zoom nhanh vào mặt') s = 1 + 0.3 * Math.min(1, lt / 0.5);
  // Rung khung: cú sốc ở giây đầu, khung giật mạnh rồi dịu dần trong khoảng 1,5 giây, đồng thời đẩy vào nhẹ.
  else if (cam === 'Rung khung') { const e = Math.exp(-lt * 2.2) * 0.022 + 0.002; s = 1.04 + 0.06 * Math.min(1, lt / 3); dx = Math.sin(lt * 47) * e * W; dy = Math.cos(lt * 39) * e * H * 0.6; r = Math.sin(lt * 31) * e * 0.5; }
  else if (cam === 'Nghiêng theo nhân vật') { s = 1.05; r = Math.sin(lt * 1.5) * 1.2 * Math.PI / 180; }
  else if (cam === 'Trượt chiều sâu') s = 1 + 0.12 * p * p * (3 - 2 * p);
  else if (cam === 'Xoay quanh nhẹ') { s = 1.08; dx = Math.sin((p - 0.5) * Math.PI) * 0.04 * W; }
  return { s, dx, dy, r, ox: W / 2, oy: H * 0.6 };
}
/** Áp máy quay cho một lớp. k là hệ số chiều sâu (2.5D): lớp xa đi ít hơn máy (k nhỏ), lớp gần đi nhiều hơn (k lớn). */
function apMay(ctx: Ctx, m: ReturnType<typeof tinhMay>, k = 1) {
  const s = 1 + (m.s - 1) * k; ctx.translate(m.ox + m.dx * k, m.oy + m.dy * k); ctx.rotate(m.r * k); ctx.scale(s, s); ctx.translate(-m.ox, -m.oy);
}
function chuVien(ctx: Ctx, t: string, x: number, y: number, to: string, vien: string, day: number) {
  ctx.lineJoin = 'round'; ctx.lineWidth = day; ctx.strokeStyle = vien; ctx.strokeText(t, x, y); ctx.fillStyle = to; ctx.fillText(t, x, y);
}
// ---- Bóng của nhân vật và đồ vật: vẽ hình ra lớp tạm, lấy bóng đặc của cả hình rồi mới đặt lên khung ----
const tam: (HTMLCanvasElement | null)[] = [null, null];
function lopTam(i: number, W: number, H: number): Ctx {
  let c = tam[i]; if (!c) c = tam[i] = typeof document !== 'undefined' ? document.createElement('canvas') : (new OffscreenCanvas(1, 1) as unknown as HTMLCanvasElement);
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const x = c.getContext('2d')!; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); return x;
}
function veCoBong(ctx: Ctx, pc: PhongCach, mauSang: string, s: number, ve: (c: Ctx) => void) {
  if (pc.bong === 'khong') { ve(ctx); return; }
  const W = ctx.canvas.width, H = ctx.canvas.height, a = lopTam(0, W, H); a.setTransform(ctx.getTransform()); ve(a);
  const b = lopTam(1, W, H); b.drawImage(a.canvas, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = pc.bong === 'cung' ? '#000' : pc.bong === 'vien' ? '#fff' : mauSang; b.fillRect(0, 0, W, H);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pc.bong === 'cung') { ctx.globalAlpha *= 0.3; ctx.drawImage(b.canvas, 1.6 * s, 2.1 * s); ctx.globalAlpha /= 0.3; }
  else if (pc.bong === 'vien') { const r = 1.7 * s; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.32)'; ctx.shadowOffsetY = 1.8 * s; ctx.shadowBlur = 1.5 * s; ctx.drawImage(b.canvas, 0, 0); ctx.restore(); for (let g = 0; g < 8; g++) ctx.drawImage(b.canvas, Math.cos(g * Math.PI / 4) * r, Math.sin(g * Math.PI / 4) * r); }
  else { ctx.save(); ctx.shadowColor = mauSang; ctx.shadowBlur = 5 * s; ctx.globalAlpha *= 0.85; ctx.drawImage(b.canvas, 0, 0); ctx.drawImage(b.canvas, 0, 0); ctx.restore(); }
  ctx.drawImage(a.canvas, 0, 0); ctx.restore();
}
// ---- Nền giấy: một ô hạt sinh bằng số ngẫu nhiên cố định, lát kín khung rồi trộn vào hình ----
const oGiay = new Map<string, HTMLCanvasElement>();
function taoGiay(loai: string): HTMLCanvasElement {
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : (new OffscreenCanvas(1, 1) as unknown as HTMLCanvasElement); c.width = c.height = 160;
  const x = c.getContext('2d')!, toi = loai === 'luoi' || loai === 'phan'; let h = loai.length * 7919 + 13;
  const r = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  x.fillStyle = toi ? '#000' : '#fff'; x.fillRect(0, 0, 160, 160);
  if (loai === 'hat' || loai === 'van') for (let i = 0; i < (loai === 'hat' ? 2600 : 1800); i++) { x.fillStyle = `rgba(60,40,20,${0.04 + r() * 0.09})`; x.fillRect(r() * 160, r() * 160, 1 + r(), 1 + r()); }
  if (loai === 'van') { x.lineWidth = 0.8; for (let i = 0; i < 240; i++) { const px = r() * 160, py = r() * 160, d = 6 + r() * 22, g = (r() - 0.5) * 0.5; x.strokeStyle = `rgba(80,55,25,${0.05 + r() * 0.1})`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(g) * d, py + Math.sin(g) * d); x.stroke(); } }
  if (loai === 'cham') { x.fillStyle = 'rgba(40,30,20,.15)'; for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { x.beginPath(); x.arc(i * 8 + (j % 2 ? 4 : 0), j * 8, 1.5, 0, 7); x.fill(); } }
  if (loai === 'luoi') { for (let i = 0; i < 160; i += 20) { x.fillStyle = i % 80 === 0 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.09)'; x.fillRect(i, 0, 1, 160); x.fillRect(0, i, 160, 1); } }
  if (loai === 'phan') { for (let i = 0; i < 2200; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.1})`; x.fillRect(r() * 160, r() * 160, 1 + r() * 1.5, 1); } }
  return c;
}
function phuGiay(ctx: Ctx, loai: string, LW: number, LH: number) {
  if (loai === 'khong') return; let o = oGiay.get(loai); if (!o) oGiay.set(loai, o = taoGiay(loai));
  const mau = ctx.createPattern(o, 'repeat'); if (!mau) return;
  if (typeof DOMMatrix !== 'undefined') mau.setTransform(new DOMMatrix([0.25, 0, 0, 0.25, 0, 0])); // một điểm của ô hạt bằng một điểm ảnh ở khung 1280
  ctx.save(); ctx.globalCompositeOperation = loai === 'luoi' || loai === 'phan' ? 'screen' : 'multiply'; ctx.fillStyle = mau; ctx.fillRect(0, 0, LW, LH); ctx.restore();
}
// ---- Chữ ----
/** Tiêu đề lớn theo 4 kiểu. Chữ dài quá thì tự thu nhỏ cho vừa bề ngang, không bao giờ tràn khung. */
function veTieuDe(ctx: Ctx, pc: PhongCach, B: (h: string) => string, t: string, LW: number, LH: number, doc: boolean, opc: number) {
  let fs = (doc ? LW * 0.075 : LH * 0.082) * (pc.chu.kieu === 'bong' ? 1.12 : 1); const x0 = LW * 0.05, y = LH * (doc ? 0.09 : 0.15), { c1, c2, kieu } = pc.chu;
  ctx.font = fontChu(pc, 800, fs); const rong = ctx.measureText(t).width, toiDa = LW * (kieu === 'hop' ? 0.84 : 0.88);
  if (rong > toiDa) { fs *= toiDa / rong; ctx.font = fontChu(pc, 800, fs); }
  const w = ctx.measureText(t).width, x = x0 - (1 - opc) * 20;
  ctx.save(); ctx.translate(x0, y); ctx.rotate((kieu === 'gach' ? 0 : kieu === 'hop' ? -2 : -3) * Math.PI / 180); ctx.translate(-x0, -y);
  if (kieu === 'hop') { ctx.fillStyle = c1; ctx.beginPath(); ctx.roundRect(x - fs * 0.3, y - fs * 0.95, w + fs * 0.6, fs * 1.3, fs * 0.12); ctx.fill(); ctx.fillStyle = c2; ctx.fillText(t, x, y); }
  else if (kieu === 'gach') { chuVien(ctx, t, x, y, c1, c2, fs * 0.13); ctx.fillStyle = B(pc.mau.n1); ctx.fillRect(x, y + fs * 0.2, w * opc, fs * 0.13); }
  else if (kieu === 'bong') { ctx.fillStyle = B(pc.net); ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.13; ctx.strokeStyle = B(pc.net); ctx.strokeText(t, x + fs * 0.07, y + fs * 0.08); ctx.fillText(t, x + fs * 0.07, y + fs * 0.08); chuVien(ctx, t, x, y, c1, c2, fs * 0.13); }
  else chuVien(ctx, t, x, y, c1, c2, fs * 0.13);
  ctx.restore();
}
/** Tiêu đề chữ nghệ thuật: chữ hoa nghiêng, viền tối dày, lõi màu chuyển, viền sáng mảnh bên trong, nét quét màu nhấn bên dưới, bật ra khi vào cảnh. */
function veTieuDeNgheThuat(ctx: Ctx, pc: PhongCach, B: (h: string) => string, t: string, LW: number, LH: number, doc: boolean, opc: number) {
  const chu = t.toLocaleUpperCase('vi'); let fs = (doc ? LW * 0.11 : LH * 0.13); ctx.font = fontChu(pc, 800, fs);
  const toiDa = LW * 0.82; let w = ctx.measureText(chu).width; if (w > toiDa) { fs *= toiDa / w; ctx.font = fontChu(pc, 800, fs); w = ctx.measureText(chu).width; }
  const cx = LW / 2, y = LH * (doc ? 0.1 : 0.17), bat = opc < 1 ? 0.6 + 0.4 * opc + Math.sin(opc * Math.PI) * 0.12 : 1;
  ctx.save(); ctx.translate(cx, y - fs * 0.35); ctx.scale(bat, bat); ctx.rotate(-2.5 * Math.PI / 180); ctx.transform(1, 0, -0.16, 1, 0, 0); ctx.translate(-w / 2, fs * 0.35);
  ctx.fillStyle = B(pc.mau.n1); ctx.strokeStyle = B(pc.net); ctx.lineWidth = fs * 0.06; ctx.globalAlpha *= 0.95; ctx.beginPath(); ctx.moveTo(w * 0.02, fs * 0.22); ctx.quadraticCurveTo(w * 0.5, fs * 0.06, w * 1.0, fs * 0.14); ctx.lineTo(w * 0.97, fs * 0.42); ctx.quadraticCurveTo(w * 0.5, fs * 0.3, w * 0.05, fs * 0.46); ctx.closePath(); ctx.stroke(); ctx.closePath(); ctx.fill(); ctx.globalAlpha /= 0.95;
  ctx.lineJoin = 'round'; ctx.strokeStyle = B(pc.net); ctx.lineWidth = fs * 0.26; ctx.strokeText(chu, fs * 0.05, fs * 0.06); ctx.strokeText(chu, 0, 0);
  const g = ctx.createLinearGradient(0, -fs * 0.8, 0, fs * 0.1); const loi = pc.chu.nhan || pc.chu.c1; g.addColorStop(0, lamSang(loi, 0.45)); g.addColorStop(0.55, loi); g.addColorStop(1, loi);
  ctx.fillStyle = g; ctx.fillText(chu, 0, 0); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(0.6, fs * 0.03); ctx.strokeText(chu, 0, 0);
  ctx.restore();
}
function lamSang(hex: string, k: number): string { const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex; const n = parseInt(m[1], 16), f = (v: number) => Math.round(v + (255 - v) * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
/** Chú thích chỉ vào đồ vật: thẻ trắng có dấu tròn màu nhấn, chữ đậm nghiêng, dòng phụ, đường dẫn và chấm đích; đường dẫn mọc dần khi vào cảnh. */
function veChuThich(ctx: Ctx, pc: PhongCach, B: (h: string) => string, u: { t: string; phu?: string; vat?: number }, dich: Hop | undefined, tranh: Hop[], thu: number, LW: number, LH: number, doc: boolean, opc: number) {
  const fs = (doc ? LW * 0.056 : LH * 0.064), fp = fs * 0.66; ctx.font = fontChu(pc, 800, fs); const w1 = ctx.measureText(u.t).width; ctx.font = fontChu(pc, 500, fp); const w2 = u.phu ? ctx.measureText(u.phu).width : 0;
  const tw = Math.min(LW * 0.42, Math.max(w1, w2) + fs * 2.2), th = u.phu ? fs * 2.15 : fs * 1.55;
  const tx = dich ? dich.x + dich.w / 2 : LW * 0.5, ty = dich ? dich.y + dich.h * 0.45 : LH * 0.5, dw = dich ? dich.w * 0.55 : 0, dh = dich ? dich.h * 0.55 : 0, kc = LW * 0.04, lech = (thu - 0.5) * th * 1.4;
  // Thử 4 chỗ đặt thẻ (phải, trái, trên, dưới đồ vật), lấy chỗ nằm trong khung và đè ít nhất lên nhân vật, đồ vật khác.
  const kep = (x: number, y: number) => [Math.max(LW * 0.03, Math.min(LW * 0.97 - tw, x)), Math.max(LH * 0.2, Math.min(LH * 0.82 - th, y))];
  const cho = [kep(tx + dw + kc, ty - th / 2 + lech), kep(tx - dw - kc - tw, ty - th / 2 + lech), kep(tx - tw / 2, ty - dh - kc - th), kep(tx - tw / 2, ty + dh + kc)];
  const de = ([x, y]: number[]) => tranh.filter(h => h !== dich).reduce((a, h) => a + Math.max(0, Math.min(x + tw, h.x + h.w) - Math.max(x, h.x)) * Math.max(0, Math.min(y + th, h.y + h.h) - Math.max(y, h.y)), 0) + (dich ? Math.max(0, Math.min(x + tw, dich.x + dich.w) - Math.max(x, dich.x)) * Math.max(0, Math.min(y + th, dich.y + dich.h) - Math.max(y, dich.y)) * 3 : 0);
  const [x, y] = cho.reduce((a, b) => (de(b) < de(a) - 1 ? b : a));
  // Đích là điểm trên viền trong của đồ vật gần thẻ nhất, để đường dẫn và chấm đích không chìm vào giữa hình.
  const kx = x + tw / 2, ky = y + th / 2, ex = dich ? Math.max(dich.x + dich.w * 0.2, Math.min(dich.x + dich.w * 0.8, kx)) : tx, ey = dich ? Math.max(dich.y + dich.h * 0.2, Math.min(dich.y + dich.h * 0.8, ky)) : ty;
  const ax = Math.max(x, Math.min(x + tw, ex)), ay = Math.max(y, Math.min(y + th, ey)), mo = Math.min(1, opc * 1.4);
  if (dich) { ctx.strokeStyle = '#fff'; ctx.lineWidth = fs * 0.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (ex - ax) * mo, ay + (ey - ay) * mo); ctx.stroke(); ctx.strokeStyle = B(pc.net); ctx.lineWidth = fs * 0.09; ctx.stroke();
    if (mo >= 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, fs * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = B(pc.mau.n1); ctx.beginPath(); ctx.arc(ex, ey, fs * 0.19, 0, Math.PI * 2); ctx.fill(); } }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = fs * 0.4; ctx.shadowOffsetY = fs * 0.12; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y, tw, th, fs * 0.28); ctx.fill(); ctx.restore();
  ctx.strokeStyle = B(pc.net); ctx.lineWidth = Math.max(0.7, fs * 0.06); ctx.beginPath(); ctx.roundRect(x, y, tw, th, fs * 0.28); ctx.stroke();
  const r = fs * 0.42, cx = x + fs * 0.25 + r, cy = y + (u.phu ? fs * 0.72 : th / 2); ctx.fillStyle = B(pc.mau.n1); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = fontChu(pc, 800, fs * 0.6); ctx.textAlign = 'center'; ctx.fillText('!', cx, cy + fs * 0.21); ctx.textAlign = 'left';
  const lx = cx + r + fs * 0.3, rong = x + tw - lx - fs * 0.3; ctx.save(); ctx.beginPath(); ctx.rect(lx, y, rong + fs * 0.2, th); ctx.clip();
  ctx.font = `italic ${fontChu(pc, 800, fs)}`; ctx.fillStyle = '#111827'; ctx.fillText(u.t, lx, cy + fs * 0.34);
  if (u.phu) { ctx.font = `italic ${fontChu(pc, 500, fp)}`; ctx.fillStyle = '#475569'; ctx.fillText(u.phu, lx, y + th - fs * 0.42); }
  ctx.restore();
}
/** Phụ đề 4 kiểu: nhấn từ khóa, cả câu một màu, chạy theo lời, hộp nền tối. tiLe = đã đọc được bao nhiêu phần của câu. */
/** Chia các từ của câu phụ đề thành dòng: không dòng nào rộng quá `rong`, các dòng dài gần bằng nhau, dòng cuối không trơ một chữ ngắn hay một dấu câu ("à?", "ạ."). */
export function chiaDongPhuDe(tu: string[], rongCua: (s: string) => number, rong: number): number[][] {
  const n = tu.length; if (!n) return [];
  const doDong = (a: number, b: number) => rongCua(tu.slice(a, b).join(' '));
  // Ít dòng nhất có thể, rồi tìm cách chia sao cho dòng dài nhất ngắn nhất (quy hoạch động trên n từ, n nhỏ).
  for (let soDong = 1; soDong <= n; soDong++) {
    const tot: number[][] = Array.from({ length: soDong + 1 }, () => Array(n + 1).fill(Infinity)), tu0: number[][] = Array.from({ length: soDong + 1 }, () => Array(n + 1).fill(-1));
    tot[0][0] = 0;
    for (let k = 1; k <= soDong; k++) for (let j = 1; j <= n; j++) for (let i = k - 1; i < j; i++) {
      if (tot[k - 1][i] === Infinity) continue; const w = doDong(i, j); if (w > rong && j - i > 1) continue;
      const tran = k === soDong && j === n && soDong > 1 && j - i === 1 && tu[i].replace(/[^\p{L}\p{N}]/gu, '').length <= 3 ? rong : 0; // phạt dòng cuối trơ chữ ngắn
      const v = Math.max(tot[k - 1][i], w + tran); if (v < tot[k][j]) { tot[k][j] = v; tu0[k][j] = i; }
    }
    if (tot[soDong][n] < Infinity && tot[soDong][n] <= rong * 1.0001) { const ra: number[][] = []; let j = n; for (let k = soDong; k > 0; k--) { const i = tu0[k][j]; ra.unshift(Array.from({ length: j - i }, (_, q) => i + q)); j = i; } return ra; }
  }
  return tu.map((_, i) => [i]);
}
function vePhuDe(ctx: Ctx, pc: PhongCach, p: TPhim, cauChu: string, tiLe: number, LW: number, LH: number, doc: boolean, tuNay?: number) {
  const tu: [string, boolean][] = []; cauChu.split('*').forEach((doan, i) => doan.split(' ').filter(Boolean).forEach(w => tu.push([w, i % 2 === 1])));
  const kieu = pc.chu.phuDe, dangDoc = kieu === 'chay' ? Math.min(tu.length - 1, tuNay ?? Math.floor(tiLe * 1.12 * tu.length)) : tu.length;
  const k916 = p.kho === '9:16', rong = LW * (k916 ? 0.86 : p.kho === '1:1' ? 0.82 : 0.72), toiDaDong = k916 ? 3 : 2;
  // Thu chữ tới 80% để không quá số dòng tối đa; khổ dọc giữ phụ đề trong dải dưới chân nhân vật để không đè lên người.
  let fs = doc ? LW * 0.058 : LH * 0.058, dongs: number[][] = [];
  for (let k = 1; k >= 0.8; k -= 0.05) { fs = (doc ? LW : LH) * 0.058 * k; ctx.font = fontChu(pc, 700, fs); dongs = chiaDongPhuDe(tu.map(w => w[0]), t => ctx.measureText(t).width, rong); if (dongs.length <= toiDaDong) break; }
  ctx.textAlign = 'left'; const cach = ctx.measureText(' ').width, cao = fs * 1.25;
  const yDau = k916 ? Math.min(LH * 0.855 + fs * 0.92, LH * 0.975 - (dongs.length - 1) * cao) : LH * 0.955 - (dongs.length - 1) * cao;
  dongs.forEach((dg, i) => {
    const rongDong = dg.reduce((a, j) => a + ctx.measureText(tu[j][0]).width, 0) + cach * (dg.length - 1), y = yDau + i * cao; let x = LW / 2 - rongDong / 2;
    if (kieu === 'hop') { ctx.fillStyle = 'rgba(8,12,24,.72)'; ctx.beginPath(); ctx.roundRect(x - fs * 0.4, y - fs * 0.92, rongDong + fs * 0.8, fs * 1.25, fs * 0.16); ctx.fill(); }
    dg.forEach(j => {
      const w = tu[j], nhan = kieu === 'cau' ? false : kieu === 'chay' ? j === dangDoc : w[1];
      if (kieu !== 'chay' || j <= dangDoc) { if (kieu === 'hop') { ctx.fillStyle = nhan ? pc.chu.nhan : '#fff'; ctx.fillText(w[0], x, y); } else chuVien(ctx, w[0], x, y, nhan ? pc.chu.nhan : '#fff', '#000', fs * 0.2); }
      x += ctx.measureText(w[0]).width + cach;
    });
  });
}
const sinR = Math.sin;
/** Đọc màu #rgb, #rrggbb hoặc rgb() thành ba số; dạng khác trả null. */
function maMau(h: string): number[] | null { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(h); if (m) { const t = m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1]; return [0, 2, 4].map(i => parseInt(t.slice(i, i + 2), 16)); } const r = /^rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(h); return r ? [+r[1], +r[2], +r[3]] : null; }
/** Nền nhấn. tia: tia tốc độ tỏa từ giữa khung, xoay chậm, lóe trắng lúc vào. toi: tối quanh mép, sáng ở giữa. */
function veNenNhan(ctx: Ctx, k: string, B: (h: string) => string, pc: PhongCach, lt: number, LW: number, LH: number) {
  const R = LW * 1.2, x = LW / 2, y = LH * 0.46; ctx.save();
  if (k === 'tia') {
    ctx.fillStyle = B(pc.mau.n1); ctx.fillRect(-LW, -LH, LW * 3, LH * 3); ctx.fillStyle = B(pc.mau.sang); const so = 22;
    for (let i = 0; i < so; i++) { const a = (i / so) * Math.PI * 2 + lt * 0.16, b = a + (Math.PI / so) * (0.75 + 0.35 * sinR(i * 5.3 + Math.floor(lt * 9))); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R, y + sinR(a) * R); ctx.lineTo(x + Math.cos(b) * R, y + sinR(b) * R); ctx.fill(); }
    if (lt < 0.16) { ctx.globalAlpha *= 1 - lt / 0.16; ctx.fillStyle = '#fff'; ctx.fillRect(-LW, -LH, LW * 3, LH * 3); }
  } else { const g = ctx.createRadialGradient(x, y, LH * 0.25, x, y, LW * 0.62); g.addColorStop(0, 'rgba(15,23,42,.12)'); g.addColorStop(1, 'rgba(15,23,42,.82)'); ctx.globalAlpha *= Math.min(1, lt / 0.4); ctx.fillStyle = g; ctx.fillRect(-LW, -LH, LW * 3, LH * 3); }
  ctx.restore();
}
/** Hai người qua lại phía sau, nhỏ và nhạt để không lẫn với vai chính. Màu áo theo phong cách của phim. */
function veNguoiQua(ctx: Ctx, p: TPhim, kv: KieuVe, lt: number, c: TCanh, LW: number, LH: number) {
  // Vẽ đặc, pha màu về phía nền cho lùi ra xa; không vẽ trong suốt vì các nét chồng nhau nhìn như bóng ma.
  const deo = !!kieuTheoMa(p.kieuNV).deo, tiLe = deo ? 0.72 : 0.42, nen = maMau(kv.bien ? kv.bien(kv.mau.t2) : kv.mau.t2), nhat: KieuVe = { ...kv, bien: h => { const a = maMau(kv.bien ? kv.bien(h) : h); return a && nen ? `rgb(${a.map((v, j) => Math.round(v * tiLe + nen[j] * (1 - tiLe))).join(',')})` : h; } };
  const hat = [...c.ten].reduce((a, k) => a + k.charCodeAt(0), 0);
  for (const i of [0, 1]) { const chieu = (hat + i) % 2 ? 1 : -1, bd = (i ? 0.06 : 0.5) + ((hat * (i + 3)) % 14) / 100 - chieu * 0.06, x = bd + chieu * lt * 0.045, h = LH * (0.34 + i * 0.03), w = h * 0.625;
    const d = { ...p.dienVien[0], id: 'qua', ten: 'Khách', ao: (deo ? ['#6D8FC7', '#C98A5C'] : ['#8FA3BF', '#B9A48C'])[i], da: '#E3B48C', toc: deo ? '#3A2A22' : '#5B6472', kieu: i ? 'bob' : 'ngan', pk: 'khong', co: 'khong', rau: 0, phuc: 'thuong', cao: 1, dang: 1 } as TPhim['dienVien'][0];
    veManh(ctx, hinhVai(d, p.kieuNV, { x: 0.5, mat: 'vui', tay: 'buong', dt: 'di', h: chieu as 1 | -1 }, lt * 0.6 + i, { hat: i + 3 }).ve, netNhanVat(nhat, kieuTheoMa(p.kieuNV)), x * LW - w / 2, LH * (matDat(c.goc) + 0.05) - h, w, h, 100, 160); }
}
/** Ánh sáng của phim dài: luồng sáng chéo từ trên, sàn hắt sáng, bốn góc tối dần, để nền phẳng có không khí. */
function veAnhSang(ctx: Ctx, LW: number, LH: number) {
  ctx.save(); const s = ctx.createLinearGradient(0, 0, 0, LH); s.addColorStop(0, 'rgba(60,25,10,.30)'); s.addColorStop(0.32, 'rgba(60,25,10,0)'); s.addColorStop(0.72, 'rgba(255,240,200,0)'); s.addColorStop(1, 'rgba(255,240,200,.20)'); ctx.fillStyle = s; ctx.fillRect(-LW, -LH, LW * 3, LH * 3);
  for (const [x, w, a] of [[0.2, 0.2, 0.17], [0.62, 0.26, 0.13]]) { const g = ctx.createLinearGradient(0, 0, 0, LH * 0.85); g.addColorStop(0, `rgba(255,248,220,${a})`); g.addColorStop(1, 'rgba(255,248,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(LW * x, -4); ctx.lineTo(LW * (x + w * 0.35), -4); ctx.lineTo(LW * (x + w * 0.9), LH * 0.85); ctx.lineTo(LW * (x - w * 0.3), LH * 0.85); ctx.fill(); }
  ctx.restore();
}
function veToiGoc(ctx: Ctx, LW: number, LH: number) { const doc = LH >= LW, g = doc ? ctx.createRadialGradient(LW / 2, LH * 0.5, LH * 0.42, LW / 2, LH * 0.5, LH * 0.64) : ctx.createRadialGradient(LW / 2, LH * 0.5, LH * 0.62, LW / 2, LH * 0.5, LW * 0.66); g.addColorStop(0, 'rgba(30,14,8,0)'); g.addColorStop(1, doc ? 'rgba(30,14,8,.2)' : 'rgba(30,14,8,.42)'); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH); ctx.restore(); }
/** Bàn trước mặt nhân vật: mặt bàn sáng, hai chân. x là tâm, y là mép trên mặt bàn, w bề rộng, day là mặt đất. */
function veBan(ctx: Ctx, kv: KieuVe, x: number, y: number, w: number, day: number) {
  const h = day - y; veManh(ctx, `<path d="M14 7 L8 100 M106 7 L112 100" fill="none" style="stroke:var(--net);stroke-width:5.4px"/><path d="M14 7 L8 100 M106 7 L112 100" fill="none" style="stroke:#E8DCC8;stroke-width:2px"/><rect x="0" y="0" width="120" height="${(100 * 5.4 / h).toFixed(1)}" rx="1.6" fill="#F6EEDD"/>`, { ...kv, day: 1.1, rung: 0 }, x - w / 2, y, w, h, 120, 100);
}
/** Vẽ cảnh c của phim vào canvas rộng W cao H (điểm ảnh). lt = giây tính từ đầu cảnh. Trả về các ô bấm được. */
datHinhTam(id => { const d = KHO.doVat[id]; if (!d || typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = 256; veVat(c.getContext('2d')!, d, kieuVe(phongCachCua({ goi: 'vien' } as TPhim)), 8, 8, 240, 240); return c; });
export function veCanh(ctx: Ctx, p: TPhim, c: TCanh, lt: number, cau: number, W: number, H: number, o: TuyChon = {}): Hop[] {
  const laStudio = p.chatLuong === 'studio' || p.chatLuong === 'cutout' || p.chatLuong === 'tranhAI';
  const tranhAI = !c.clip && (p.chatLuong === 'tranhAI' || c.tranhAI) && c.nenAnh ? layNenAnhHD(c.nenAnh) : null;
  const pc = phongCachCua(p), gio = GIO[c.gio ?? 'ngay'] ?? GIO.ngay, B = taoBien({ ...pc.loc, ...(gio.loc?.doSang ? { doSang: (pc.loc.doSang ?? 1) * gio.loc.doSang } : {}) }, gio.phu), kv: KieuVe = { ...kieuVe(pc, B), studio: laStudio };
  const [LW, LH] = coGoc(p.kho), doc = p.kho !== '16:9', dong = !!o.dong, hop: Hop[] = [], s = W / LW;
  const deoN = !!p.danHinh && !!kieuTheoMa(p.kieuNV).deo;
  const ch = (deoN ? 1.13 : 1) * LH * (p.kho === '9:16' ? 0.38 : p.kho === '1:1' ? 0.54 : 0.62) * heSoNV(p.kho, c.nv.length, chiemCho(c.hinh)) * (c.to ?? 1), day = LH * (p.kho === '9:16' ? 0.82 : 0.95), X = (x: number) => (doc ? (0.5 + (x - 0.5) * 0.84) * LW : x * LW);
  ctx.save(); if (!o.lop) ctx.clearRect(0, 0, W, H); ctx.scale(s, s);
  if (o.lop) { ctx.translate((o.lop.x ?? 0) * LW, (o.lop.y ?? 0) * LH); ctx.globalAlpha = o.lop.alpha ?? 1; }
  ctx.beginPath();
  if (o.lop?.tron !== undefined) ctx.arc(LW / 2, LH / 2, o.lop.tron * Math.hypot(LW, LH) / 2, 0, Math.PI * 2);
  else if (o.lop?.cheo !== undefined) { const m = LW * (1.25 - o.lop.cheo * 1.5); ctx.moveTo(m, 0); ctx.lineTo(LW, 0); ctx.lineTo(LW, LH); ctx.lineTo(m - LW * 0.25, LH); }
  else if (o.lop?.lo) duongLo(ctx, o.lop.lo[0], o.lop.lo[1], 0, 0, LW, LH);
  else ctx.rect(0, 0, LW, LH);
  ctx.clip();
  if (p.baChieu && !c.clip) { // phim 3D: cùng khung giờ, cùng lời, cùng chuyển cảnh với phim 2D, chỉ đổi người vẽ
    const i3 = Math.max(0, p.canh.indexOf(c)), h3: Hop[] = [], m3 = mocCau(c, lt, coTieng(p, i3)); ctx.save(); ctx.scale(1 / s, 1 / s); const ok3 = veCanh3(ctx, p, c, i3, lt, m3, W, H, { phuDe: o.phuDe, hop: h3 }); ctx.restore();
    if (ok3) { ctx.restore(); return h3.map(h => ({ k: 'nv' + c.nv.findIndex(n => n.id === h.k), x: h.x / s, y: h.y / s, w: h.w / s, h: h.h / s })); }
  }
  // Phim dài: mỗi nơi một bảng màu riêng cho nền; người và đồ vật vẫn theo gói phong cách. Gói chỉ có nét (đen trắng) thì giữ nguyên.
  const mn = p.danHinh && !kv.chiNet && !p.tuy?.t1 ? MAU_NOI[c.bc] : undefined, kvN: KieuVe = mn ? { ...kv, mau: { ...kv.mau, t1: mn[0], t2: mn[1], dat: mn[2], go: mn[3], n1: mn[4], n2: mn[5], sang: mn[6] } } : kv;
  ctx.fillStyle = B(kvN.mau.t1); ctx.fillRect(0, 0, LW, LH);
  // 2.5D: bối cảnh, đồ vật, nhân vật là ba lớp có độ sâu khác nhau; máy quay di chuyển thì lớp xa trôi chậm hơn lớp gần.
  // Cảnh tách 2 nhịp (cảnh mở đầu): nhịp A chỉ có hình thông tin gần kín khung, nhịp B cắt sang cận mặt nhân vật chính.
  const coTach = dong && !!c.tach && chiemCho(c.hinh) && c.nv.length > 0, nhipA = coTach && lt < c.tach!, nhipB = coTach && lt >= c.tach!;
  const chinh = c.nv.find(v => v.id === c.loi[0]?.[0]) ?? c.nv[0], dvChinh = chinh && (p.dienVien.find(v => v.id === chinh.id) ?? p.dienVien[0]);
  const fx = chinh ? X(chinh.x) : LW / 2, fy = chinh ? day - ch * (dvChinh?.cao ?? 1) * 0.8 : LH / 2;
  // Phim dài: cỡ cảnh đổi trong cảnh (toàn, trung, cận) theo người nói, mỗi nhịp máy vẫn trôi nhẹ. Nền phóng ít hơn người nên có chiều sâu.
  const cat = c.co || p.danHinh ? nhipCat(c) : null, nh = cat && nhipLuc(cat, dong ? lt : c.dai), nhV = nh && (c.nv.find(v => v.id === nh.vai) ?? c.nv[0]), nhD = nhV && (p.dienVien.find(v => v.id === nhV.id) ?? p.dienVien[0]);
  let nhipMay: ReturnType<typeof tinhMay> | null = null;
  if (nh && nhV && !chiemCho(c.hinh)) { const q = Math.max(0, lt - nh.t), gx = X(nhV.x), gy = day - ch * (nhD?.cao ?? 1) * 0.78, vao = 1 + 0.05 * Math.exp(-q * 9);
    nhipMay = nh.co === 'can' ? { s: ((deoN ? (c.nv.length > 1 ? 1.5 : 1.34) : c.nv.length > 1 ? 1.72 : 1.5) + 0.022 * q) * vao, dx: LW / 2 - gx, dy: LH * 0.44 - gy, r: 0, ox: gx, oy: gy } : nh.co === 'toan' ? { s: 1 + 0.012 * q, dx: 0, dy: 0, r: 0, ox: LW / 2, oy: LH * 0.6 } : c.nv.length > 1 ? { s: 1.06 + 0.014 * q, dx: 0, dy: 0, r: 0, ox: LW / 2, oy: LH * 0.6 } : { s: ((deoN ? 1.1 : 1.24) + 0.018 * q) * vao, dx: (LW / 2 - gx) * 0.4, dy: (deoN ? 0.7 : 1) * (LH * (deoN ? 0.4 : 0.43) - gy), r: 0, ox: gx, oy: gy };
    if (c.nen === 'tia' && lt < 0.7) { const e = (0.7 - lt) * 0.02; nhipMay.dx += sinR(lt * 61) * e * LW; nhipMay.dy += sinR(lt * 47) * e * LH; } }
  const may = !dong ? null : nhipB ? { s: 1.65 + 0.1 * Math.min(1, (lt - c.tach!) / 2), dx: LW / 2 - fx, dy: LH * 0.42 - fy, r: 0, ox: fx, oy: fy } : nhipMay ?? tinhMay(c.cam, lt, c.dai, LW, LH), sau = p.sau ?? 0, lop = (k: number) => { ctx.restore(); ctx.save(); if (may) apMay(ctx, may, 1 + (k - 1) * sau); };
  ctx.save(); if (may && nhipMay) apMay(ctx, phuKin({ ...may, s: 1 + (may.s - 1) * 0.55, dx: may.dx * 0.55, dy: may.dy * 0.55 }, LW, LH)); else if (may) apMay(ctx, may, 1 - 0.55 * sau);
  if (sau && may) { ctx.save(); ctx.translate(LW / 2, LH * 0.6); ctx.scale(1 + 0.04 * sau, 1 + 0.04 * sau); ctx.translate(-LW / 2, -LH * 0.6); }
  // Thế giới 3D hoặc ảnh nền HD Graphics 2.0; không có thì vẽ nền vector 2D như cũ.
  const m3 = { t1: B(pc.mau.t1), t2: B(pc.mau.t2), dat: B(pc.mau.dat), go: B(pc.mau.go), n1: B(pc.mau.n1), n2: B(pc.mau.n2), sang: B(pc.mau.sang) };
  const nenHD = laStudio ? layNenAnhHD(c.nenAnh) : null;
  if (nenHD) { veAnhPhu(ctx, nenHD, -LW * 0.08, -LH * 0.08, LW * 1.16, LH * 1.16, dong ? lt / Math.max(1, c.dai) : 0); }
  else if (p.the3d && veThe3D(ctx, c.bc, m3, Math.max(0, p.canh.indexOf(c)), dong ? lt : 0, -LW * 0.1, -LH * 0.1, LW * 1.2, LH * 1.2)) { /* đã vẽ nền 3D */ }
  else if (doc) { // khổ dọc: cắt kín chiều cao chỉ còn dải giữa nên biển hiệu, kệ phóng to thành khối trống. Thu nền thấy 62% bề ngang, sàn nền (y 135) khớp đường chân nhân vật, dưới tô màu đất.
    const k = LW / (320 * 0.62), y0 = LH * 0.75 - 135 * k; ctx.fillStyle = B(kvN.mau.dat); ctx.fillRect(0, y0 + 178 * k, LW, LH);
    veManh(ctx, KHO.boiCanh[c.bc].ve, p.danHinh ? { ...kvN, day: kvN.day * 0.6 } : kvN, (LW - 320 * k) / 2, y0, 320 * k, 180 * k, 320, 180); if (p.danHinh) veAnhSang(ctx, LW, LH);
  } else { // góc nền: phóng quanh một điểm hơi cao hơn đường chân tường
    const g = GOC_NEN[c.goc ?? 'chinh'] ?? GOC_NEN.chinh, x0 = Math.max(160 / g.s, Math.min(320 - 160 / g.s, g.x));
    ctx.save(); if (g.lat) { ctx.translate(320, 0); ctx.scale(-1, 1); } ctx.translate(160 - x0 * g.s, NEO_NEN - NEO_NEN * g.s); ctx.scale(g.s, g.s); veManh(ctx, KHO.boiCanh[c.bc].ve, p.danHinh ? { ...kvN, day: kv.day * 0.5 / Math.sqrt(g.s) } : g.s > 1.2 ? { ...kv, day: kv.day / Math.sqrt(g.s) } : kv, 0, 0, LW, LH, 320, 180, true); ctx.restore();
    if (p.danHinh) veAnhSang(ctx, LW, LH);
    if (dong && p.danHinh && !c.nen && c.nv.length > 1 && nh?.co !== 'can' && CO_NGUOI_QUA.has(c.bc)) veNguoiQua(ctx, p, kvN, lt, c, LW, LH);
  }
  if (c.nen) veNenNhan(ctx, c.nen, B, pc, dong ? lt : 1, LW, LH);
  const veHD = (kin: boolean) => veHinhDong(ctx, c.hinh!.hd!, c.hinh!.muc, kin ? vungKin(p.kho, c.chu.some(u => u.k === 'td')) : vungHinh(p, c), dong ? (c === p.canh[0] ? lt + 0.3 : lt) : null, c.dai, { n1: B(pc.mau.n1), n2: B(pc.mau.n2) }, `${HO_FONT[pc.chu.font] ?? 'Montserrat'}, Montserrat, Arial, sans-serif`, (cc, id, x, y, z) => veVat(cc, KHO.doVat[id] ?? KHO.doVat.hop, kv, x, y, z, z), kin ? { x: -LW * 0.1, y: -LH * 0.1, w: LW * 1.2, h: LH * 1.2 } : undefined);
  if (laNen(c.hinh)) veHD(true);
  if (sau && may) ctx.restore();
  if (laStudio && typeof document !== 'undefined') hauKyNenStudio(ctx, p, c, pc, dong ? lt : 0.5, W, H);
  if (gio.dai) { const g = ctx.createLinearGradient(0, -LH * 0.1, 0, LH * 0.7); g.addColorStop(0, gio.dai[0]); g.addColorStop(1, gio.dai[0] + '00'); ctx.save(); ctx.globalAlpha *= gio.dai[1] * 2; ctx.fillStyle = g; ctx.fillRect(-LW * 0.1, -LH * 0.1, LW * 1.2, LH * 0.8); ctx.restore(); }
  if (nhipMay && may) { ctx.restore(); ctx.save(); apMay(ctx, may); } else if (sau) lop(0.85);
  // Có bàn: bàn đứng trước người, vật nhỏ xếp trên mặt bàn, vẽ sau nhân vật.
  const nguoiBan = c.ban && (!doc || p.danHinh) ? chinh : undefined, banW = LW * (doc ? 0.7 : c.nv.length > 1 ? 0.3 : 0.36), banX = nguoiBan ? X(nguoiBan.x) + (doc ? 0 : nguoiBan.h ?? 1) * LW * (c.nv.length > 1 ? 0.13 : 0.1) : 0, banY = day - ch * (doc ? 0.3 : 0.36), trenBan = nguoiBan ? c.dv.map((d, i) => (TREN_BAN_THEM.has(d.id) ? i : -1)).filter(i => i >= 0) : [];
  const veDoVat = (sauNguoi: boolean) => c.dv.forEach((d, i) => {
    const o0 = trenBan.indexOf(i); if (sauNguoi !== (o0 >= 0)) return;
    if (o0 >= 0) { const z = (doc ? ch * 0.25 * d.s : LH * 0.17) * (d.id === 'laptop' || d.id === 'pc' ? 1.2 : 1), reo = d.id === 'dt' && !!dong && !!c.dong?.some(k => k.k === 'phone_ring' && lt >= k.t && lt < k.t + 1.1), q = dong ? Math.min(1, Math.max(0, (lt - 0.1 - o0 * 0.14) / 0.22)) : 1, x = banX + (doc ? banW * (o0 - (trenBan.length - 1) / 2) * 0.42 : (nguoiBan!.h ?? 1) * banW * (0.02 + o0 * 0.27)) - z / 2 + (reo ? sinR(lt * 95) * LW * 0.009 : 0), y = banY - z * 0.86 - (reo ? Math.abs(sinR(lt * 60)) * LH * 0.008 : 0) - (1 - q) * LH * 0.1; if (q > 0) veVat(ctx, KHO.doVat[d.id], kv, x, y, z, z); hop.push({ k: 'dv' + i, x, y, w: z, h: z }); return; }
    const z = d.s * LH * (doc ? 0.14 : 0.18) * coVat(KHO.doVat[d.id]), x = X(d.x) - z / 2;
    let y = d.y * LH * (p.kho === '9:16' ? 0.86 : 1) - z / 2;
    let xe = 0;
    if (dong && p.danHinh && d.id === 'xe') { const q = Math.min(1, lt / 0.8); xe = (1 - q) ** 3 * -LW * 0.8; y += q >= 1 ? sinR(lt * 26) * 0.35 : 0; } // xe chạy vào rồi nổ máy rung nhẹ
    else if (dong) { const q = (lt - 0.15 - i * 0.18) / 0.28; if (q < 0) return; if (q < 1) y -= (1 - q) * (1 - q) * LH * 0.12; }
    veCoBong(ctx, pc, B(pc.net), s, k => veVat(k, KHO.doVat[d.id], kv, x + xe, y, z, z)); hop.push({ k: 'dv' + i, x, y, w: z, h: z });
  });
  if (!nhipA) veDoVat(false);
  if (c.anh) {
    const w = LW * (doc ? 0.44 : 0.26), x = doc ? LW * 0.5 - w / 2 : LW * 0.7, y = LH * (doc ? 0.12 : 0.1);
    ctx.save(); ctx.globalAlpha *= dong ? Math.max(0, Math.min(1, (lt - 0.5) / 0.3)) : 1;
    ctx.translate(x + w / 2, y + w * 0.45); ctx.rotate(4 * Math.PI / 180); ctx.translate(-(x + w / 2), -(y + w * 0.45));
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, w * 0.92); ctx.strokeStyle = '#00000022'; ctx.lineWidth = 0.5; ctx.strokeRect(x, y, w, w * 0.92);
    const that = layAnh(c.anh.tep);
    if (that) veAnhPhu(ctx, that, x + w * 0.06, y + w * 0.06, w * 0.88, w * 0.56, dong ? lt : null);
    else { // chưa có ảnh thật: vẽ khung giữ chỗ hình núi
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(x + w * 0.06, y + w * 0.06, w * 0.88, w * 0.56);
      ctx.fillStyle = '#64748B'; ctx.beginPath(); ctx.moveTo(x + w * 0.06, y + w * 0.62); ctx.lineTo(x + w * 0.3, y + w * 0.3); ctx.lineTo(x + w * 0.5, y + w * 0.5); ctx.lineTo(x + w * 0.68, y + w * 0.36); ctx.lineTo(x + w * 0.94, y + w * 0.62); ctx.fill();
      ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.arc(x + w * 0.78, y + w * 0.2, w * 0.06, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(253,230,138,.85)'; ctx.fillRect(x + w * 0.3, y - w * 0.03, w * 0.4, w * 0.08);
    ctx.textAlign = 'center'; ctx.fillStyle = '#0f172a'; ctx.font = `700 ${w * 0.085}px ${FONT}`; ctx.fillText(c.anh.chu, x + w / 2, y + w * 0.75, w * 0.9);
    ctx.fillStyle = '#64748b'; ctx.font = `500 ${w * 0.058}px ${FONT}`; ctx.fillText(that ? c.anh.gp : `Ảnh thật · ${c.anh.gp}`, x + w / 2, y + w * 0.85, w * 0.9);
    ctx.restore(); hop.push({ k: 'anh', x, y, w, h: w * 0.92 });
  }
  // Đám đông: lặp một diễn viên thành nhiều hàng phía sau, hàng xa nhỏ và mờ hơn.
  if (c.hinh?.k === 'dong') { const d = p.dienVien.find(v => v.id === c.hinh!.nv) ?? p.dienVien[0], kvD = netNhanVat(kv, kieuTheoMa(p.kieuNV)), so = Math.max(6, Math.min(40, Math.round(Number(c.hinh.muc[0]?.v) || 18))), hang = so > 24 ? 3 : 2, moi = Math.ceil(so / hang);
    for (let g = hang - 1; g >= 0; g--) for (let j = 0; j < moi; j++) { const k2 = 0.34 + (hang - 1 - g) * 0.1, hh = ch * k2 / heSoNV(p.kho, c.nv.length, false), w = hh * 0.625, x = LW * ((j + 0.5 + (g % 2) * 0.5) / (moi + 0.5)) - w / 2, y = day - LH * (0.07 + g * 0.06) - hh, hinh = hinhVai(d, p.kieuNV, { x: 0.5, mat: 'vui', tay: j % 5 === 0 ? 'gio' : 'buong', h: 1 }, dong ? lt + j * 0.37 + g : null, { hat: j + g * 7 });
      if (dong && lt < 0.25 + (hang - 1 - g) * 0.2) continue; ctx.save(); ctx.globalAlpha *= 0.62 + (hang - 1 - g) * 0.19; veManh(ctx, hinh.ve, kvD, x, y, w, hh, 100, 160); ctx.restore(); } }
  // Đã lồng tiếng thì câu, tiến độ câu và độ mở miệng đi theo tiếng thật; chưa lồng thì chia đều thời lượng cảnh cho các câu.
  if (sau && !nhipMay) lop(1.2);
  const iC = p.canh.indexOf(c), moc = dong ? mocCau(c, lt, iC >= 0 && coTieng(p, iC)) : null, noi = !moc || moc.noi ? c.loi[cau]?.[0] : undefined, tiLeCau = moc ? moc.tiLe : 1, kvNV = netNhanVat(kv, kieuTheoMa(p.kieuNV));
  const loiNay = c.loi[Math.min(cau, c.loi.length - 1)], xNoi = c.nv.find(v => v.id === noi)?.x, tuDien = dong && p.dienTuDong !== false && !!loiNay;
  const ltNV = nhipB ? lt - c.tach! : lt; // nhân vật bắt đầu diễn (giật mình...) đúng lúc cắt sang cận mặt
  const kieuNay = kieuTheoMa(p.kieuNV);
  if (!nhipA) c.nv.forEach((n0, i) => {
    // Diễn theo lời: người nói đổi tay, nét mặt, gật lắc theo câu; người nghe quay về phía người nói và phản ứng.
    // Động tác nhấn (sốc, giận, buồn) chỉ giữ trong câu của chính người đó; sang câu người khác thì về vai người nghe.
    const hetNhan = p.danHinh && tuDien && n0.dt && DT_NHAN.has(n0.dt) && ltNV > DAI_NHAN;
    const n1 = p.danHinh && tuDien && n0.dt && (hetNhan || (noi && noi !== n0.id && c.loi.length > 1)) ? { ...n0, dt: undefined } : n0;
    const giau = !!p.danHinh && kieuNay.deo, theo = (tien: number) => (tuDien ? dienTheoCau(n1, { giau, cau: loiNay[2], camXuc: loiNay[1], j: cau, tien, laNguoiNoi: noi === n0.id, xNguoiNoi: noi && noi !== n0.id ? xNoi : undefined }) : n1), n2 = theo(tiLeCau), n = giau && tuDien && n2.dt && n2.dt === n0.dt && noi === n2.id && DT_NHAN.has(n2.dt) ? { ...n2, mat: matTrongCau(matTheoCamXuc(loiNay[1]), loiNay[2], i, tiLeCau) } : n2;
    const d = p.dienVien.find(v => v.id === n.id) ?? p.dienVien[0], hh = ch * (d.cao ?? 1), w = hh * 0.625;
    const dangNoi = dong && noi === n.id ? { cau: c.loi[cau][2], tiLe: tiLeCau, mo: moc?.mo } : null;
    const dx = dienXuat(n, dong ? ltNV : null, { noi: dangNoi, hat: i });
    if (p.danHinh && dong && dx.ngua === undefined) { const daiCau = Math.max(0.5, c.tieng?.[cau]?.dai ?? c.dai / Math.max(1, c.loi.length)); dx.tuThe = muotTuThe(l => dienXuat(l ? theo(Math.max(0, tiLeCau - l / daiCau)) : n, Math.max(0, ltNV - l), { noi: dangNoi, hat: i }).tuThe); }
    const hinh = hinhNhanVat(d, p.kieuNV, dx, { h: n.h, tay: n.tay, cam: n.cam, ...(kieuNay.deo ? (dong ? huongNhin(lt, i, c.nv.length > 1 || chiemCho(c.hinh) || !!c.ban, noi === n0.id) : { nhin: 0.4 }) : {}) }), nx = dong && (n.vao ?? 'san') !== 'san' && lt < 0.9 ? (n.vao === 'trai' ? -0.15 : 1.15) + (n.x - (n.vao === 'trai' ? -0.15 : 1.15)) * (lt / 0.9) : n.x;
    const x = X(nx) - w / 2, y = day - hh;
    veCoBong(ctx, pc, B(pc.net), s, k => veManh(k, hinh.ve, kvNV, x, y, w, hh, 100, 160)); hop.push({ k: 'nv' + i, x, y, w, h: hh });
    // Graphics 2.0: chỉ thay sprite khi nhân vật có ảnh Cutout PNG tách nền riêng (không đè đầu DiceBear lên cổ nhân vật vector)
    if (laStudio && d.avatarStyle === 'cutout' && d.cutout) {
      const av = layAvatarStudio(d);
      if (av) {
        ctx.save();
        ctx.translate(x + w / 2, y + hh * 0.5);
        ctx.scale(n.h ?? 1, 1);
        ctx.drawImage(av, -w * 0.54, -hh * 0.5, w * 1.08, hh);
        ctx.restore();
      }
    }
    if (c.gag && n0.id === chinh?.id) { const tl = tiLeCua(kieuTheoMa(p.kieuNV), d); veManh(ctx, veGag(c.gag.k, dong ? lt - 0.2 : 1, hinh.khop.dau[0], hinh.khop.dau[1] + dx.tuThe.dy, tl.dauR, KHO.doVat[c.gag.vat ?? 'hop']?.ve), kv, x, y, w, hh, 100, 160); }
  });
  if (!nhipA && nguoiBan) { veBan(ctx, kv, banX, banY, banW, day + LH * 0.01); veDoVat(true); }
  ctx.restore();
  // Cận mặt lúc hai người nói chuyện: thấy lưng người nghe ở mép khung gần máy, như phim thật.
  if (kieuNay.deo && !doc && p.danHinh && nh?.co === 'can' && c.nv.length === 2 && nhV && !c.nen) { const kia = c.nv.find(v => v !== nhV)!, d = p.dienVien.find(v => v.id === kia.id), ben = kia.x > nhV.x ? 1 : -1;
    if (d) { const hh = LH * 1.5, w = hh * 0.625, vao = dong ? Math.max(0, 1 - (lt - nh.t) / 0.25) : 0, hinh = hinhNhanVat(d, p.kieuNV, dienXuat({ ...kia, dt: 'tho', tay: 'buong', vao: undefined }, dong ? lt : null, { hat: 1 }), { h: -ben as 1 | -1, lung: true }); veManh(ctx, hinh.ve, { ...kvNV, day: kvNV.day * 0.8 }, LW * (ben > 0 ? 0.93 : 0.07) - w / 2 + ben * vao * LW * 0.12, LH * 0.3, w, hh, 100, 160); } }
  if (p.danHinh) veToiGoc(ctx, LW, LH);
  const theDen = !!p.danHinh && c.mau === 'Thẻ chương' && c.hinh?.k === 'the'; if (theDen) { ctx.fillStyle = '#120D0B'; ctx.fillRect(0, 0, LW, LH); } // thẻ chương: nền đen, chữ gõ ra từng tiếng
  // Nhịp A: khung tin nhắn cao vừa số tin (không để màn hình trống), con số giữ ô lớn.
  const kA = c.hinh?.k === 'chat' ? Math.min(1, 0.4 + 0.15 * Math.min(4, c.hinh.muc.length)) : 1, hA = (doc ? 0.6 : 0.7) * kA;
  const vungA = doc ? { x: LW * 0.06, y: LH * (0.4 - hA / 2), w: LW * 0.88, h: LH * hA } : { x: LW * 0.2, y: LH * (0.43 - hA / 2), w: LW * 0.6, h: LH * hA };
  if (c.hinh?.k === 'hd') { if (!laNen(c.hinh) && !nhipB) veHD(!c.nv.length); }
  else if (c.hinh && c.hinh.k !== 'dong' && !nhipB) veHinh(ctx, pc, B, kv, iC === 0 ? { ...c.hinh, dap: true, that: p.danHinh } as typeof c.hinh : p.danHinh ? { ...c.hinh, that: true, den: theDen } as typeof c.hinh : c.hinh, nhipA ? vungA : vungHinh(p, c), dong ? (iC === 0 ? lt + 0.3 : lt) : null); // cảnh mở đầu: hình hiện ngay từ khung đầu, không chờ 0,35 giây
  // Clip Flow hoặc Tranh Minh Họa AI 95+: phủ kín khung với chuyển động máy quay mượt theo c.cam; tiêu đề, phụ đề và chuyển cảnh vẽ đè lên sau.
  if (c.clip) { const kc = layKhungClip(c.clip.ma, soKhungClip(c.clip, dong ? lt : 0)); ctx.save(); if (kc) veAnhPhu(ctx, kc, 0, 0, LW, LH, null); else { ctx.fillStyle = '#0F172A'; ctx.fillRect(0, 0, LW, LH); } ctx.restore(); }
  else if (tranhAI) {
    ctx.save();
    const mAI = dong ? tinhMay(c.cam, lt, c.dai, LW, LH) : null;
    if (mAI) apMay(ctx, mAI, 1);
    veAnhPhu(ctx, tranhAI, -LW * 0.04, -LH * 0.04, LW * 1.08, LH * 1.08, dong ? lt / Math.max(1, c.dai) : 0);
    ctx.restore();
    // Vignette điện ảnh rất nhẹ giúp phụ đề phía dưới dễ đọc trên mọi nền tranh sáng
    const vg = ctx.createLinearGradient(0, LH * 0.72, 0, LH);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = vg; ctx.fillRect(0, LH * 0.72, LW, LH * 0.28);
  }
  else phuGiay(ctx, pc.giay, LW, LH);
  if (laStudio && typeof document !== 'undefined') {
    if (c.lottie) veLottieFX(ctx, c.lottie, dong ? lt : 0.5, W, H);
    hauKyKhungStudio(ctx, p, c, pc, dong ? lt : 0.5, W, H);
  }
  const opc = dong ? Math.min(1, lt / 0.35) : 1;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  c.chu.forEach(u => {
    ctx.save(); ctx.globalAlpha *= opc;
    if (u.k === 'td') { if (pc.chu.kieu === 'nghethuat') veTieuDeNgheThuat(ctx, pc, B, u.t, LW, LH, doc, opc); else veTieuDe(ctx, pc, B, u.t, LW, LH, doc, opc); }
    else if (u.k === 'cg') { const ds = c.chu.filter(x => x.k === 'cg'); veChuThich(ctx, pc, B, u, hop.find(h => h.k === 'dv' + (u.vat ?? 0)), hop, ds.length > 1 ? ds.indexOf(u) / (ds.length - 1) : 0.5, LW, LH, doc, dong ? Math.min(1, Math.max(0, (lt - 0.3) / 0.6)) : 1); }
    else { const coTd = c.chu.some(x => x.k === 'td'); const ny = LH * (coTd ? 0.23 : 0.06); let fs = (doc ? LW * 0.075 : LH * 0.082) * 0.55; ctx.font = fontChu(pc, 700, fs); const r0 = ctx.measureText(u.t).width; if (r0 > LW * 0.86) { fs *= LW * 0.86 / r0; ctx.font = fontChu(pc, 700, fs); }
      const tw = ctx.measureText(u.t).width + fs * 1.1, cao = fs * 1.75; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b2433'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(LW * 0.05, ny, tw, cao, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0f172a'; ctx.fillText(u.t, LW * 0.05 + fs * 0.55, ny + cao * 0.7); }
    ctx.restore();
  });
  if (o.phuDe !== false && c.loi.length) vePhuDe(ctx, pc, p, c.loi[Math.min(cau, c.loi.length - 1)][2], tiLeCau, LW, LH, doc, moc?.noi ? moc.tu : undefined);
  if (o.luoi) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 0.5; ctx.beginPath(); for (const k of [1, 2]) { ctx.moveTo(LW * k / 3, 0); ctx.lineTo(LW * k / 3, LH); ctx.moveTo(0, LH * k / 3); ctx.lineTo(LW, LH * k / 3); } ctx.stroke(); }
  if (o.anToan) { ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 0.6; ctx.setLineDash([3, 2]); ctx.strokeRect(LW * 0.05, LH * 0.05, LW * 0.9, LH * 0.9); ctx.setLineDash([]); }
  const hc = o.chon ? hop.find(h => h.k === o.chon) : null;
  if (hc) { ctx.strokeStyle = '#F97316'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.strokeRect(hc.x, hc.y, hc.w, hc.h); ctx.setLineDash([]); ctx.fillStyle = '#F97316'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ctx.fillRect(hc.x + a * hc.w - 2.5, hc.y + b * hc.h - 2.5, 5, 5); }
  ctx.restore();
  return hop;
}
/** Kiểu chuyển vào của một cảnh: cảnh tự đặt thì theo cảnh, không thì theo cách kể của phim. */
export const chuyenCua = (p: TPhim, i: number) => p.canh[i].chuyen ?? cachKeCua(p.cachKe).chuyen;
/** Hai lớp (cảnh trước, cảnh mới) của một kiểu chuyển cảnh tại tiến độ k từ 0 đến 1. */
const LO: Record<string, KieuLo> = { 'Xé giấy': 'xe', 'Mống mắt': 'mat', 'Mực loang': 'muc', 'Nước dâng': 'long', 'Vỡ kính': 'kinh', 'Ô vuông lật': 'o' };
export function lopChuyen(kieu: string, k: number): [Lop, Lop] {
  const e = k * k * (3 - 2 * k);
  if (kieu === 'Mờ dần') return [{}, { alpha: e }];
  if (kieu === 'Trượt ngang') return [{ x: -e }, { x: 1 - e }];
  if (kieu === 'Đẩy lên') return [{ y: -e }, { y: 1 - e }];
  if (kieu === 'Quét tròn') return [{}, { tron: e * 1.05 }];
  if (kieu === 'Lật trang giấy') return [{}, { cheo: e }];
  if (LO[kieu]) return [{}, { lo: [LO[kieu], e] }];
  if (kieu in DAI_CHUYEN_KIEU) return [{}, { alpha: k < 0.5 ? 0 : 1 }];
  return [{}, {}];
}
/** Vẽ khung hình tại giây t của cả phim, kể cả đoạn chuyển giữa hai cảnh. */
/** Hiệu ứng mở: phim hiện nhanh từ nền đen trong 0,2 giây đầu và tối dần ở 0,7 giây cuối.
 * Đầu phim chỉ 0,2 giây: hiện dần 0,7 giây làm khung ở 0,3 giây còn tối, mất cú móc (đo 16/12/2026). */
export const DAI_MO = 0.7, DAU_MO = 0.2;
export function doMo(p: TPhim, t: number): number { if (!p.moMo) return 0; const tong = p.canh.reduce((a, c) => a + c.dai, 0); return Math.max(0, 1 - t / DAU_MO, 1 - (tong - t) / DAI_MO); }
export function veKhung(ctx: Ctx, p: TPhim, t: number, W: number, H: number, o: TuyChon = {}): { canh: number; hop: Hop[] } {
  const kq = veKhungTho(ctx, p, t, W, H, o), m = o.dong && !o.khongMo ? doMo(p, t) : 0;
  if (m > 0.001) { ctx.save(); ctx.globalAlpha = Math.min(1, m); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  return kq;
}
const daiChuyen = (p: TPhim, kieu: string) => DAI_CHUYEN_KIEU[kieu] ?? (p.baChieu && kieu === 'Mờ dần' ? 0.6 : DAI_CHUYEN);
let tamChuyen: HTMLCanvasElement | null = null;
/** Chuyển mềm: nửa đầu là cảnh cũ tăng tốc rời đi, nửa sau cảnh mới hãm lại, chỗ giao nhau nhòe nhất nên mắt không thấy vết cắt. */
function veChuyenMem(ctx: Ctx, kieu: string, k: number, W: number, H: number, ve: (c: Ctx, sau: boolean) => Hop[]): Hop[] {
  const sau = k >= 0.5, q = sau ? (1 - k) * 2 : k * 2, e = q * q * q; /* q là độ gần chỗ giao nhau, 1 là đúng giữa */
  if (kieu === 'Nháy sáng' || kieu === 'Tối dần') { const h = ve(ctx, sau); ctx.save(); ctx.globalAlpha = Math.min(1, q * q * (kieu === 'Tối dần' ? 1.05 : 1)); ctx.fillStyle = kieu === 'Tối dần' ? '#07060c' : '#fff6e2'; ctx.fillRect(0, 0, W, H); ctx.restore(); return h; }
  if (!tamChuyen) tamChuyen = document.createElement('canvas'); if (tamChuyen.width !== W || tamChuyen.height !== H) { tamChuyen.width = W; tamChuyen.height = H; }
  const h = ve(tamChuyen.getContext('2d')!, sau), n = Math.max(1, Math.round(1 + 13 * q * q)); ctx.save();
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - 0.5 : 0; ctx.globalAlpha = 1 / (i + 1);
    if (kieu === 'Lia nhanh') { const x = ((sau ? 1 : -1) * 0.62 * e + u * 0.34 * q * q) * W; ctx.drawImage(tamChuyen, x, 0); ctx.save(); ctx.translate(x + (x > 0 ? 0 : 2 * W), 0); ctx.scale(-1, 1); ctx.drawImage(tamChuyen, 0, 0); ctx.restore(); }
    else { const z = (sau ? 1 + 0.3 * e : 1 + 0.75 * e) * (1 + Math.abs(u) * 0.28 * q * q); ctx.drawImage(tamChuyen, (W - W * z) / 2, (H - H * z) * 0.45, W * z, H * z); } }
  ctx.restore(); return h;
}
function veKhungTho(ctx: Ctx, p: TPhim, t: number, W: number, H: number, o: TuyChon): { canh: number; hop: Hop[] } {
  const st = trangThai(p, t), kieu = st.i > 0 ? chuyenCua(p, st.i) : 'Cắt thẳng';
  if (!o.dong || kieu === 'Cắt thẳng' || st.lt >= daiChuyen(p, kieu)) return { canh: st.i, hop: veCanh(ctx, p, p.canh[st.i], st.lt, st.cau, W, H, o) };
  const truoc = p.canh[st.i - 1], k = st.lt / daiChuyen(p, kieu), het = truoc.dai + (p.baChieu ? st.lt : 0), [a, b] = lopChuyen(kieu, k); /* phim 3D: cảnh cũ vẫn diễn tiếp trong lúc chuyển */
  ctx.clearRect(0, 0, W, H);
  if (kieu in DAI_CHUYEN_KIEU) return { canh: st.i, hop: veChuyenMem(ctx, kieu, k, W, H, (c, sau) => (sau ? veCanh(c, p, p.canh[st.i], st.lt, st.cau, W, H, o) : veCanh(c, p, truoc, het, Math.max(0, truoc.loi.length - 1), W, H, { ...o, phuDe: false }))) };
  veCanh(ctx, p, truoc, het, Math.max(0, truoc.loi.length - 1), W, H, { ...o, phuDe: false, lop: a });
  return { canh: st.i, hop: veCanh(ctx, p, p.canh[st.i], st.lt, st.cau, W, H, { ...o, lop: b }) };
}
