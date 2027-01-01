// Ảnh chân dung nhân vật: dựng bằng đúng bộ vẽ của phim, nên thấy sao thì vào phim đúng vậy.
import { veKhung } from '../engine/khung';
import { dongVai, type NhanVat } from '../nhan-vat-3d';
import { docKichBan, dungPhim3D } from '../phim-3d';
import { kiemPhim } from '../schema';
const doi = document.createElement('canvas');
export function veChanDung(c: HTMLCanvasElement, v: NhanVat, dang: 'nguoi' | 'tron' = 'nguoi', chat = 'hoathinh', cu = 'trung') {
  const kb = docKichBan(`${dongVai(v)}\nCẢNH sankhau trongnha | ${v.ma} vui hong\ndan: [${cu} ${v.ma} vui hong] một hai ba bốn năm`, 'doithuong'), r = kiemPhim(dungPhim3D(kb, 'doithuong', { chat, dang, kho: '9:16', phuDe: false })); if (!r.ok) throw new Error(r.loi.join('; '));
  const W = 360, H = 640; doi.width = W; doi.height = H; veKhung(doi.getContext('2d')!, r.phim, r.phim.canh[0].dai * 0.35, W, H, { dong: true, phuDe: false, khongMo: true });
  const cao = Math.min(H, (W * c.height) / c.width); c.getContext('2d')!.drawImage(doi, 0, Math.max(0, (H - cao) * 0.05), W, cao, 0, 0, c.width, c.height);
}
