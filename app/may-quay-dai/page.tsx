'use client';
// Máy quay của phim dài: trình duyệt không giao diện mở trang này để chụp ảnh các cảnh vừa đổi và quay từng chương. Người không cần mở.
import { useEffect, useState } from 'react';
import { veKhung } from '@/lib/engine/khung';
import { napAnh } from '@/lib/engine/anh';
import { HO_FONT } from '@/lib/phongcach';
import { batDau, type TPhim } from '@/lib/schema';
import { chupKhung, coXuat } from '@/lib/xuat-khach';
import { napKhoVeKhach } from '../KhoDoVat';

export default function MayQuayDai() {
  const [chu, datChu] = useState('Đang nạp phim');
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>, id = new URLSearchParams(location.search).get('id') ?? '';
    const tien = (k: number, c: string) => { console.log(`TIEN ${k.toFixed(3)} ${c}`); datChu(c); };
    const gui = async (u: string, body?: Blob) => { const r = await fetch(u, { method: 'POST', body }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error((d.loi ?? ['Gửi lỗi']).join('; ')); return d; };
    (async () => {
      await napKhoVeKhach(); const r = await fetch(`/api/phim-dai?id=${id}&phim=1`); if (!r.ok) throw new Error('Không nạp được phim ' + id); const p = (await r.json()) as TPhim;
      await Promise.all(Object.values(HO_FONT).flatMap(f => [400, 700, 800].map(d => document.fonts.load(`${d} 20px ${f}`, 'Tiếng Việt ắ').catch(() => null)))); await document.fonts.ready; await napAnh(p);
      const ve = (co: number) => { const [W, H] = coXuat(p, co), c = document.createElement('canvas'); c.width = W; c.height = H; return { W, H, c, x: c.getContext('2d')! }; };
      w.chup = async (ds: { i: number; ten: string }[]) => { const { W, H, c, x } = ve(360); for (const [k, o] of ds.entries()) { veKhung(x, p, batDau(p, o.i) + p.canh[o.i].dai * 0.75, W, H, { dong: true, phuDe: true, khongMo: true }); await gui(`/api/phim-dai?viec=anh&id=${id}&ten=${o.ten}`, chupKhung(c, 'image/jpeg', 0.82)); tien((k + 1) / ds.length, `Chụp ảnh cảnh ${k + 1} trên ${ds.length}`); } return ds.length; };
      w.quayDoan = async ({ tu, den, ten }: { tu: number; den: number; ten: string }) => {
        const FPS = 30, { W, H, c, x } = ve(1080), f0 = Math.round(batDau(p, tu) * FPS), f1 = Math.round(batDau(p, den) * FPS), cuoi = p.canh.reduce((a, z) => a + z.dai, 0) - 0.001, mo = await gui(`/api/xuat?viec=mo&rong=${W}&cao=${H}&fps=${FPS}`); let lo: Blob[] = [];
        for (let f = f0; f < f1; f++) { veKhung(x, p, Math.min(cuoi, f / FPS), W, H, { dong: true, phuDe: true }); lo.push(chupKhung(c)); if (lo.length === 20 || f === f1 - 1) { await gui(`/api/xuat?viec=khung&id=${mo.id}&so=${lo.length}`, new Blob(lo)); lo = []; tien((f + 1 - f0) / (f1 - f0), `Khung ${f + 1 - f0} trên ${f1 - f0}`); } }
        return gui(`/api/phim-dai?viec=doan&id=${id}&xuat=${mo.id}&ten=${ten}`);
      };
      datChu('Sẵn sàng'); w.SAN_SANG = true;
    })().catch(e => { w.LOI = (e as Error).message; datChu('Lỗi: ' + (e as Error).message); });
  }, []);
  return <main style={{ padding: 24, fontFamily: 'Montserrat' }}>Máy quay phim dài · {chu}</main>;
}
