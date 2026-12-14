// Xuất MP4 phía trình duyệt: vẽ từng khung bằng đúng veKhung của khung xem trước, gửi lô ảnh JPEG lên máy chủ nén.
// Màn Tiếng và xuất dùng hàm này khi người bấm, dây chuyền dùng nó trong trình duyệt không giao diện khi chạy đêm.
import { coGoc, veKhung } from './engine/khung';
import { napAnh } from './engine/anh';
import { tongGiay, type TPhim } from './schema';
import type { KetQuaXuat } from './may-chu/xuat';

export const chan = (n: number) => Math.round(n / 2) * 2;
/** Chụp khung hình thành JPEG ngay tại chỗ. Không dùng toBlob vì trình duyệt hoãn toBlob khi tab bị che, làm bản xuất chậm đi hàng chục lần. */
export function chupKhung(c: HTMLCanvasElement, loai = 'image/jpeg', chat = 0.95): Blob { const s = atob(c.toDataURL(loai, chat).split(',')[1]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Blob([b], { type: loai }); }
export const coXuat = (p: TPhim, co: number) => { const [lw, lh] = coGoc(p.kho), s = co / Math.min(lw, lh); return [chan(lw * s), chan(lh * s)] as const; };

export async function xuatMP4(p: TPhim, o: { co: number; fps: number; phuDe: boolean; huy?: () => boolean; tienDo?: (k: number, chu: string) => void }): Promise<KetQuaXuat> {
  await napAnh(p); // ảnh thật phải nạp xong trước khung đầu, nếu không khung đầu ra khung giữ chỗ
  const [W, H] = coXuat(p, o.co), dai = tongGiay(p), n = Math.max(1, Math.round(dai * o.fps)); let id = '';
  try {
    const mo = await fetch(`/api/xuat?viec=mo&rong=${W}&cao=${H}&fps=${o.fps}`, { method: 'POST' }).then(r => r.json()); if (!mo.id) throw new Error((mo.loi ?? ['Không mở được bộ nén']).join('; ')); id = mo.id;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; let lo: Blob[] = [];
    for (let f = 0; f < n; f++) {
      if (o.huy?.()) throw new Error('Đã dừng xuất');
      veKhung(x, p, Math.min(dai - 0.001, f / o.fps), W, H, { dong: true, phuDe: o.phuDe });
      lo.push(chupKhung(c));
      if (lo.length === 20 || f === n - 1) { const r = await fetch(`/api/xuat?viec=khung&id=${id}&so=${lo.length}`, { method: 'POST', body: new Blob(lo) }); if (!r.ok) throw new Error(((await r.json().catch(() => ({}))).loi ?? ['Gửi khung hình lỗi']).join('; ')); lo = []; o.tienDo?.((f + 1) / n * 0.92, `Đang vẽ khung ${f + 1} trên ${n}`); }
    }
    o.tienDo?.(0.95, 'Đang trộn tiếng và ghép vào video');
    const r = await fetch(`/api/xuat?viec=dong&id=${id}`, { method: 'POST', body: JSON.stringify({ phim: p }) }), d = await r.json(); id = ''; if (!r.ok) throw new Error((d.loi ?? ['Ghép video lỗi']).join('; '));
    return d as KetQuaXuat;
  } catch (e) { if (id) fetch(`/api/xuat?viec=huy&id=${id}`, { method: 'POST' }).catch(() => {}); throw e; }
}
