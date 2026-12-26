// Bố cục của một cảnh, phần hình học thuần: nhân vật to cỡ nào, đứng ở ô nào, hình thông tin nằm ở vùng nào.
// Bộ vẽ và agent soát cùng dùng các hàm này, nên thứ agent soát báo đúng là thứ người xem thấy.
import { chiemCho } from '../hinh-dong';
import type { TCanh, TPhim } from '../schema';

export interface O4 { x: number; y: number; w: number; h: number }
export const coGoc = (kho: string): [number, number] => (kho === '9:16' ? [180, 320] : kho === '1:1' ? [220, 220] : [320, 180]);
/** Khổ dọc và vuông hẹp bề ngang: cảnh nhiều người hoặc có hình thông tin thì thu nhỏ nhân vật cho khỏi đè nhau. */
export function heSoNV(kho: string, soNV: number, coHinh: boolean): number {
  if (kho === '9:16') return Math.max(0.55, (soNV >= 3 ? 0.62 : soNV === 2 ? 0.78 : 1) * (coHinh ? 0.75 : 1));
  if (kho === '1:1') return (soNV >= 3 ? 0.78 : 1) * (coHinh ? 0.64 : 1);
  return coHinh ? 0.9 : 1;
}
export const viTriX = (kho: string, x: number) => { const [LW] = coGoc(kho); return kho === '16:9' ? x * LW : (0.5 + (x - 0.5) * 0.84) * LW; };
/** Ô của từng vai trong cảnh (đơn vị khung gốc), ở vị trí đứng sẵn. */
export function hopVai(p: TPhim, c: TCanh): O4[] {
  const [, LH] = coGoc(p.kho), k = heSoNV(p.kho, c.nv.length, chiemCho(c.hinh)) * (c.to ?? 1), ch = LH * (p.kho === '9:16' ? 0.38 : p.kho === '1:1' ? 0.54 : 0.62) * k, day = LH * (p.kho === '9:16' ? 0.82 : 0.95);
  return c.nv.map(n => { const d = p.dienVien.find(v => v.id === n.id) ?? p.dienVien[0], hh = ch * (d.cao ?? 1), w = hh * 0.625; return { x: viTriX(p.kho, n.x) - w / 2, y: day - hh, w, h: hh }; });
}
/** Vùng dành cho hình thông tin: khổ dọc nằm phía trên nhân vật; khổ ngang và vuông nằm bên còn trống, không có ai thì nằm giữa. */
export function vungHinh(p: TPhim, c: TCanh): O4 {
  const [LW, LH] = coGoc(p.kho), vai = hopVai(p, c);
  if (p.kho === '9:16') return { x: 10, y: 40, w: 160, h: vai.length ? Math.max(90, Math.min(...vai.map(v => v.y)) - 46) : 212 };
  if (p.kho === '1:1') return { x: 12, y: 30, w: 196, h: vai.length ? Math.max(80, Math.min(...vai.map(v => v.y)) - 34) : 150 };
  const tren = 30, cao = 114;
  if (!vai.length) return { x: LW * 0.09, y: tren, w: LW * 0.82, h: cao };
  const giua = vai.reduce((a, v) => a + v.x + v.w / 2, 0) / vai.length;
  if (giua < LW / 2) { const x = Math.max(...vai.map(v => v.x + v.w)) + 5; return { x, y: tren, w: LW - 8 - x, h: cao }; }
  const phai = Math.min(...vai.map(v => v.x)) - 5; return { x: 8, y: tren, w: phai - 8, h: cao };
}
export const chongLan = (a: O4, b: O4) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
