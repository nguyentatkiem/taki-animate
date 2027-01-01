'use client';
// Máy quay của phim dài: trình duyệt không giao diện mở trang này để chụp ảnh các cảnh vừa đổi và quay từng chương. Người không cần mở.
import { useEffect, useState } from 'react';
import { veKhung } from '@/lib/engine/khung';
import { napAnh } from '@/lib/engine/anh';
import { HO_FONT } from '@/lib/phongcach';
import { batDau, type TPhim } from '@/lib/schema';
import { vePhuDienAnh } from '@/lib/ba-chieu/phim';
import { soatHinhKH } from '@/lib/ba-chieu/khoa-hoc';
import { chupKhung, coXuat } from '@/lib/xuat-khach';
import { napKhoVeKhach } from '../KhoDoVat';

export default function MayQuayDai() {
  const [chu, datChu] = useState('Đang nạp phim');
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>, id = new URLSearchParams(location.search).get('id') ?? '', goc = new URLSearchParams(location.search).get('goc') === 'phim-3d' ? '/api/phim-3d' : '/api/phim-dai';
    const tien = (k: number, c: string) => { console.log(`TIEN ${k.toFixed(3)} ${c}`); datChu(c); };
    const gui = async (u: string, body?: Blob) => { const r = await fetch(u, { method: 'POST', body }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error((d.loi ?? ['Gửi lỗi']).join('; ')); return d; };
    (async () => {
      await napKhoVeKhach(); const r = await fetch(`${goc}?id=${id}&phim=1`); if (!r.ok) throw new Error('Không nạp được phim ' + id); const p = (await r.json()) as TPhim;
      await Promise.all(Object.values(HO_FONT).flatMap(f => [400, 700, 800].map(d => document.fonts.load(`${d} 20px ${f}`, 'Tiếng Việt ắ').catch(() => null)))); await document.fonts.ready; await napAnh(p);
      const ve = (co: number) => { const [W, H] = coXuat(p, co), c = document.createElement('canvas'); c.width = W; c.height = H; return { W, H, c, x: c.getContext('2d')! }; };
      w.chup = async (ds: { i: number; ten: string }[]) => { const { W, H, c, x } = ve(360); for (const [k, o] of ds.entries()) { veKhung(x, p, batDau(p, o.i) + p.canh[o.i].dai * (p.baChieu ? 0.35 : 0.75), W, H, { dong: true, phuDe: goc !== '/api/phim-3d', khongMo: true }); await gui(`${goc}?viec=anh&id=${id}&ten=${o.ten}`, chupKhung(c, 'image/jpeg', 0.82)); tien((k + 1) / ds.length, `Chụp ảnh cảnh ${k + 1} trên ${ds.length}`); } return ds.length; };
      // Soi một khung bất kỳ khi sửa engine: trả thẳng ảnh, không ghi vào kho.
      w.motKhung = (t: number, co = 720, chat?: string) => { const { W, H, c, x } = ve(co); veKhung(x, chat ? { ...p, chat3: chat as TPhim['chat3'] } : p, t, W, H, { dong: true, phuDe: true }); return c.toDataURL('image/jpeg', 0.92); };
      w.soat = () => soatHinhKH(p, ...(coXuat(p, 360) as [number, number]));
      w.quayDoan = async ({ tu, den, ten }: { tu: number; den: number; ten: string }) => {
        const FPS = 30, { W, H, c, x } = ve(1080), f0 = Math.round(batDau(p, tu) * FPS), f1 = Math.round(batDau(p, den) * FPS), cuoi = p.canh.reduce((a, z) => a + z.dai, 0) - 0.001, mo = await gui(`/api/xuat?viec=mo&rong=${W}&cao=${H}&fps=${FPS}`); let lo: Blob[] = [];
        for (let f = f0; f < f1; f++) { veKhung(x, p, Math.min(cuoi, f / FPS), W, H, { dong: true, phuDe: true }); lo.push(chupKhung(c)); if (lo.length === 20 || f === f1 - 1) { await gui(`/api/xuat?viec=khung&id=${mo.id}&so=${lo.length}`, new Blob(lo)); lo = []; tien((f + 1 - f0) / (f1 - f0), `Khung ${f + 1 - f0} trên ${f1 - f0}`); } }
        return gui(`${goc}?viec=doan&id=${id}&xuat=${mo.id}&ten=${ten}`);
      };
      // Bản điện ảnh: khung do Blender dựng sẵn, ở đây chỉ phủ chữ rồi nén.
      w.quayDienAnh = async ({ bo, fps, tong, ten }: { bo: string; fps: number; tong: number; ten: string }) => {
        const { W, H, c, x } = ve(1080), mo = await gui(`/api/xuat?viec=mo&rong=${W}&cao=${H}&fps=${fps}`), lay = async (f: number) => { const r = await fetch(`${goc}?id=${id}&bo=${bo}&khung=${String(f).padStart(5, '0')}`); if (!r.ok) throw new Error(`Thiếu khung ${f}`); return createImageBitmap(await r.blob()); };
        for (let f = 0; f < tong; f += 20) { const so = Math.min(20, tong - f), anh = await Promise.all(Array.from({ length: so }, (_, k) => lay(f + k))), lo: Blob[] = []; for (const [k, a] of anh.entries()) { x.drawImage(a, 0, 0, W, H); a.close(); vePhuDienAnh(x, p, (f + k) / fps, W, H); lo.push(chupKhung(c)); } await gui(`/api/xuat?viec=khung&id=${mo.id}&so=${so}`, new Blob(lo)); tien((f + so) / tong, `Khung ${f + so} trên ${tong}`); }
        return gui(`${goc}?viec=doan&id=${id}&xuat=${mo.id}&ten=${ten}`);
      };
      datChu('Sẵn sàng'); w.SAN_SANG = true;
    })().catch(e => { w.LOI = (e as Error).message; datChu('Lỗi: ' + (e as Error).message); });
  }, []);
  return <main style={{ padding: 24, fontFamily: 'Montserrat' }}>Máy quay phim dài · {chu}</main>;
}
