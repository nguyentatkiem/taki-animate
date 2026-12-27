'use client';
// Trang máy quay nội bộ cho Visual Diff của Giải mã Video Sâu:
// Playwright mở trang này, dựng khung hình các cảnh đại diện bằng đúng veKhung() rồi trả base64 JPEG để so kè với video gốc.
import { useEffect, useState } from 'react';
import { veKhung } from '@/lib/engine/khung';
import { napAnh } from '@/lib/engine/anh';
import { HO_FONT } from '@/lib/phongcach';
import { batDau, type TPhim } from '@/lib/schema';
import { coXuat } from '@/lib/xuat-khach';
import { napKhoVeKhach } from '../KhoDoVat';

type CuaSo = Window & {
  SAN_SANG?: boolean;
  LOI?: string;
  chupCanh?: (indices: number[]) => Promise<Record<string, string>>;
};

export default function MayQuayGiaiMa() {
  const [trangThai, datTrangThai] = useState('Đang nạp hồ sơ giải mã...');

  useEffect(() => {
    const w = window as CuaSo;
    const ma = new URLSearchParams(location.search).get('ma') ?? '';
    (async () => {
      if (!ma) throw new Error('Thiếu mã hồ sơ');
      await napKhoVeKhach();
      const r = await fetch(`/api/giai-ma-sau?ma=${encodeURIComponent(ma)}`);
      if (!r.ok) throw new Error('Không đọc được hồ sơ ' + ma);
      const d = (await r.json()) as { hoSo?: { phim: TPhim } };
      const p = d.hoSo?.phim;
      if (!p) throw new Error('Hồ sơ không có dữ liệu phim');

      await Promise.all(
        Object.values(HO_FONT).flatMap(f =>
          [400, 700, 800].map(wt => document.fonts.load(`${wt} 20px ${f}`, 'Tiếng Việt ắ').catch(() => null))
        )
      );
      await document.fonts.ready;
      await napAnh(p);

      w.chupCanh = async (indices: number[]) => {
        const [W, H] = coXuat(p, 720);
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d')!;
        const out: Record<string, string> = {};
        for (const idx of indices) {
          if (idx < 0 || idx >= p.canh.length) continue;
          const t = batDau(p, idx) + p.canh[idx].dai * 0.55;
          veKhung(ctx, p, t, W, H, { dong: true, phuDe: true, khongMo: true });
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          out[String(idx)] = dataUrl.slice(dataUrl.indexOf(',') + 1);
        }
        return out;
      };

      datTrangThai(`Sẵn sàng chụp "${p.ten}"`);
      w.SAN_SANG = true;
    })().catch(e => {
      w.LOI = (e as Error).message;
      datTrangThai('Lỗi: ' + w.LOI);
    });
  }, []);

  return <main style={{ padding: 24, fontFamily: 'Montserrat' }}>Máy quay đối chiếu · {trangThai}</main>;
}
