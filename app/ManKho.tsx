'use client';
// Màn Kho hình: đồ vật (có sẵn và AI vẽ), bối cảnh, ảnh thật đã tải kèm ghi công. Bấm để gắn vào cảnh đang mở.
import { useEffect, useMemo, useRef, useState } from 'react';
import { KHO } from '@/lib/kho';
import { kieuVe } from '@/lib/engine/khung';
import { veManh } from '@/lib/engine/svg';
import { phongCachCua, type PhongCach } from '@/lib/phongcach';
import type { TLenh } from '@/lib/ops';
import type { TPhim } from '@/lib/schema';
import { KhoDoVat } from './KhoDoVat';
import { TimAnh } from './TimAnh';
import type { Tin } from './ui';

function BoiCanh({ ve, goi }: { ve: string; goi: PhongCach }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current?.getContext('2d'); if (c) { c.clearRect(0, 0, 320, 180); veManh(c, ve, kieuVe(goi), 0, 0, 320, 180, 320, 180, true); } }, [ve, goi]);
  return <canvas ref={r} width={320} height={180} />;
}
interface AnhCo { tep: string; tieuDe: string; trang: string; gp: string }

export default function ManKho({ phim, canh, sua, noi }: { phim: TPhim; canh: number; sua: (l: TLenh[]) => boolean; noi: (t: Tin) => void }) {
  const goi = useMemo(() => phongCachCua(phim), [phim]), [, datBan] = useState(0), [anh, datAnh] = useState<AnhCo[]>([]), c = phim.canh[canh];
  const napAnh = () => fetch('/api/anh?ds=1').then(r => r.json()).then(d => datAnh(d.ds ?? [])).catch(() => {});
  useEffect(() => { napAnh(); }, []);
  const ganAnh = (a: { tep: string; trang: string; gp: string; tieuDe: string; tim?: string }) => {
    if (sua([{ op: 'dat', duong: `canh.${canh}.anh`, giaTri: { chu: (c.anh?.chu ?? a.tieuDe).slice(0, 60), gp: a.gp.slice(0, 30), tep: a.tep, trang: a.trang, tim: a.tim } }])) noi({ chu: `Đã gắn ảnh "${a.tieuDe}" vào cảnh ${canh + 1}. Ghi công: ${a.gp}.` });
  };
  return <section className="mkho">
    <div className="khung cot"><KhoDoVat goi={goi} noi={noi} doi={() => datBan(k => k + 1)} /></div>
    <div className="khung cot">
      <h4>Bối cảnh <span className="tem">{Object.keys(KHO.boiCanh).length}</span><span className="mo"> · cảnh {canh + 1} đang dùng: {KHO.boiCanh[c.bc]?.ten}</span></h4>
      <div className="luoibc">{Object.entries(KHO.boiCanh).map(([k, v]) => <button key={k} className={c.bc === k ? 'chon' : ''} onClick={() => sua([{ op: 'dat', duong: `canh.${canh}.bc`, giaTri: k }])} title={`Đặt bối cảnh này cho cảnh ${canh + 1}`}><BoiCanh ve={v.ve} goi={goi} /><small>{v.ten}</small></button>)}</div>
    </div>
    <div className="khung cot">
      <h4>Ảnh thật có giấy phép <span className="tem">{anh.length}</span></h4>
      <p className="mo nhoti">Bấm một ảnh để gắn vào cảnh {canh + 1} dạng ảnh dán kẹp, ghi công tự in dưới ảnh.</p>
      <div className="luoianh">{anh.map(a => <button key={a.tep} title={`${a.tieuDe}\n${a.gp}`} onClick={() => ganAnh(a)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/anh?tep=${a.tep}`} alt={a.tieuDe} loading="lazy" /><small>{a.gp}</small></button>)}</div>
      <h4 style={{ marginTop: 10 }}>Tìm ảnh mới</h4>
      <TimAnh goiY={c.anh?.tim ?? ''} chon={a => { ganAnh({ tep: a.tep, trang: a.trang, gp: a.gpNgan, tieuDe: a.tieuDe, tim: a.tim }); napAnh(); }} />
    </div>
  </section>;
}
