import { KENH_HD } from './kenh';
import { But, type HinhDong, type MucHD } from './but';
import { CANH_HD } from './canh';
import { BIEU_DO_HD } from './bieu-do';
import { NEN_HD } from './nen';
export { duongLo, KIEU_LO, type KieuLo } from './but';
export type { HinhDong } from './but';
/** Kho hình động: 133 hình bao trọn 138 mẫu tham khảo (năm cặp mẫu cùng ý gộp làm một). */
export const HINH_DONG: Record<string, HinhDong> = { ...KENH_HD, ...CANH_HD, ...BIEU_DO_HD, ...NEN_HD };
export const NHOM_HD = [...new Set(Object.values(HINH_DONG).map(h => h.nhom))];
/** Hình có chiếm chỗ của người không: đám đông và nền chuyển động thì vẽ sau lưng người, còn lại chiếm một vùng riêng. */
export const laNen = (h?: { k: string; hd?: string } | null) => h?.k === 'hd' && !!HINH_DONG[h.hd ?? '']?.lamNen;
export const chiemCho = (h?: { k: string; hd?: string } | null) => !!h && h.k !== 'dong' && !laNen(h);
/** Vùng nội dung khi hình phủ kín khung: chừa mép và chừa chỗ phụ đề phía dưới. */
export const cachDien = (id?: string) => { const o = HINH_DONG[id ?? '']?.o ?? ''; const s = o.replace(/muc\[(\d)\](?:\.t)?(?!\.v)/g, (_, i) => `mục ${+i + 1}`).replace(/muc\[(\d)\]\.v/g, (_, i) => `ô số của mục ${+i + 1}`).replace(/\bmuc\b(?:\.t)?(?!\.)/g, 'mỗi mục').replace(/\bmuc\.v\b|(?<![\p{L}\d])v(?= =)/gu, 'ô số').replace(/ = /g, ': ').replace('mỗi mục[0..2]', 'mục 1 đến 3').replace(/ \(t\)/g, '').replace(/\((?:t, v|v, t)\)/g, '(chữ và số)').replace(/\(v, t: /g, '(ô số, chữ: ').replace(/(?<=[( ])t(?=: |, )/g, 'chữ').replace(/\(t ngắn\)/g, '(ngắn)'); return s && s[0].toUpperCase() + s.slice(1); };
export const vungKin = (kho: string, coTieuDe: boolean): O => { const t = coTieuDe ? 22 : 0; return kho === '9:16' ? { x: 8, y: 34 + t, w: 164, h: 214 - t } : kho === '1:1' ? { x: 12, y: 14 + t, w: 196, h: 158 - t } : { x: 16, y: 10 + t, w: 288, h: 132 - t }; };
export interface O { x: number; y: number; w: number; h: number }
/** Vẽ hình động vào vùng nội dung o. kin: phủ màu nền kín khung lớn trước khi vẽ. t = null là lúc dựng, vẽ như đã hiện đủ. */
export function veHinhDong(c: CanvasRenderingContext2D, id: string, muc: MucHD[], o: O, t: number | null, dai: number, mau: { n1: string; n2: string }, font: string, vat: (c: CanvasRenderingContext2D, id: string, x: number, y: number, z: number) => void, khung?: O) {
  const h = HINH_DONG[id]; if (!h?.ve) return; const s = Math.min(o.w, o.h) / 100, W = o.w / s, H = o.h / s; c.save();
  c.beginPath(); const k = khung ?? o; if (khung) c.rect(k.x, k.y, k.w, k.h); else c.roundRect(k.x, k.y, k.w, k.h, 6); c.clip(); c.fillStyle = h.nen; c.fillRect(k.x, k.y, k.w, k.h);
  const le = khung ? 0 : 0.045; c.translate(o.x + o.w / 2, o.y + o.h / 2); c.scale(s * (1 - 2 * le), s * (1 - 2 * le)); c.translate(-50, -50);
  const D = Math.max(3.2, dai); h.ve(new But(c, W, H, t === null ? D - 0.05 : Math.min(t, D * 4), D, muc.length || h.lamNen ? muc : h.vd, mau, font, h.nen, (id2, x, y, z) => vat(c, id2, x, y, z))); c.restore();
}
