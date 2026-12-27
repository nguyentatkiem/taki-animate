// Kho ảnh thật phía trình duyệt: nạp một lần, vẽ khi đã nạp xong. Chưa nạp thì vẽ khung giữ chỗ và báo vẽ lại khi ảnh về.
import type { TPhim } from '../schema';
import { urlAnh } from '../anh-that';
import { urlKhungClip } from '../flow';
import { napNenAnhHD } from './studio-nv';

const kho = new Map<string, HTMLImageElement | 'loi'>();
let khiCo: (() => void) | null = null;
/** Studio đăng ký hàm vẽ lại để ảnh vừa nạp xong hiện ngay. */
export const khiCoAnh = (f: (() => void) | null) => { khiCo = f; };
export function layAnh(tep?: string): HTMLImageElement | null {
  if (!tep || typeof Image === 'undefined') return null;
  const a = kho.get(tep); if (a) return a === 'loi' ? null : a.complete && a.naturalWidth ? a : null;
  const i = new Image(); kho.set(tep, i); i.onload = () => khiCo?.(); i.onerror = () => kho.set(tep, 'loi'); i.src = urlAnh(tep); return null;
}
/** Khung thứ i của clip Flow: nạp như ảnh, chung kho với ảnh thật. */
export function layKhungClip(ma: string, i: number): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null; const k = `clip:${ma}:${i}`, a = kho.get(k); if (a) return a === 'loi' ? null : a.complete && a.naturalWidth ? a : null;
  const im = new Image(); kho.set(k, im); im.onload = () => khiCo?.(); im.onerror = () => kho.set(k, 'loi'); im.src = urlKhungClip(ma, i); return null;
}
/** Các tệp ảnh phim dùng. */
export const anhCuaPhim = (p: TPhim) => [...new Set(p.canh.flatMap(c => [c.anh?.tep, c.hinh?.tep]).filter((x): x is string => !!x))];
/** Nạp đủ ảnh trước khi xuất hoặc chụp khung, để khung nào cũng có ảnh thật. */
export async function napAnh(p: TPhim) {
  await Promise.all(anhCuaPhim(p).map(tep => new Promise<void>(xong => { layAnh(tep); const a = kho.get(tep); if (!a || a === 'loi' || (a.complete && a.naturalWidth)) return xong(); a.addEventListener('load', () => xong(), { once: true }); a.addEventListener('error', () => { kho.set(tep, 'loi'); xong(); }, { once: true }); })));
  // Clip Flow: nạp đủ mọi khung trước khi quay, để khung nào cũng có hình.
  await Promise.all(p.canh.flatMap(c => (c.clip ? Array.from({ length: c.clip.so }, (_, f) => [c.clip!.ma, f] as const) : [])).map(([ma, f]) => new Promise<void>(xong => { layKhungClip(ma, f); const a = kho.get(`clip:${ma}:${f}`); if (!a || a === 'loi' || (a.complete && a.naturalWidth)) return xong(); a.addEventListener('load', () => xong(), { once: true }); a.addEventListener('error', () => xong(), { once: true }); })));
  await napNenAnhHD(p);
}
/** Vẽ ảnh phủ kín ô (cắt bớt phần thừa, giữ tỷ lệ), trượt nhẹ theo tiến độ cảnh để ảnh tĩnh không đứng im. */
export function veAnhPhu(ctx: CanvasRenderingContext2D, a: HTMLImageElement, x: number, y: number, w: number, h: number, lt: number | null) {
  const zoom = 1 + (lt === null ? 0 : Math.max(0, Math.min(1, lt)) * 0.06), tl = Math.max(w / a.naturalWidth, h / a.naturalHeight) * zoom;
  const dw = a.naturalWidth * tl, dh = a.naturalHeight * tl;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(a, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore();
}
