'use client';
// Hình nhỏ để bấm: mặt nhân vật, dáng tay, bối cảnh, đồ vật. Vẽ bằng đúng bộ vẽ của phim nên thấy sao thì vào phim vậy.
import { useEffect, useMemo, useRef } from 'react';
import { KHO } from '@/lib/kho';
import { kieuVe } from '@/lib/engine/khung';
import { hinhVai, kieuTheoMa, netNhanVat } from '@/lib/engine/nhanvat';
import { veManh, veVat } from '@/lib/engine/svg';
import type { PhongCach } from '@/lib/phongcach';
import type { TDienVien } from '@/lib/schema';

/** Vẽ nhân vật với đầu nằm giữa ô (cận mặt) hoặc cả người. */
export function MatNV({ d, kieu, goi, mat = 'vui', tay = 'buong', can = true, co = 52 }: { d: TDienVien; kieu: string; goi: PhongCach; mat?: string; tay?: string; can?: boolean; co?: number }) {
  const r = useRef<HTMLCanvasElement>(null), P = co * 2;
  useEffect(() => { const c = r.current?.getContext('2d'); if (!c) return; c.clearRect(0, 0, P, P);
    const h = hinhVai(d, kieu, { x: 0.5, mat, tay, dt: 'tho', h: 1 }, null), s = P / (can ? 84 : 168), [dx, dy] = h.khop.dau;
    veManh(c, h.ve, netNhanVat(kieuVe(goi), kieuTheoMa(kieu)), can ? P / 2 - dx * s : P / 2 - 50 * s, can ? P * 0.54 - dy * s : P * 0.03, 100 * s, 160 * s, 100, 160); }, [d, kieu, goi, mat, tay, can, P]);
  return <canvas ref={r} width={P} height={P} />;
}
export function HinhNoi({ ma, goi }: { ma: string; goi: PhongCach }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current?.getContext('2d'); if (c && KHO.boiCanh[ma]) { c.clearRect(0, 0, 240, 135); veManh(c, KHO.boiCanh[ma].ve, kieuVe(goi), 0, 0, 240, 135, 320, 180, true); } }, [ma, goi]);
  return <canvas ref={r} width={240} height={135} />;
}
export function HinhDo({ ma, goi }: { ma: string; goi: PhongCach }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current?.getContext('2d'), d = KHO.doVat[ma]; if (c && d) { c.clearRect(0, 0, 112, 112); veVat(c, d, kieuVe(goi), 8, 8, 96, 96); } }, [ma, goi]);
  return <canvas ref={r} width={112} height={112} />;
}
/** Bảng hình để chọn nét mặt hoặc tư thế tay, thay cho danh sách chữ. */
export function BangDang({ loai, d, kieu, goi, dang, chon }: { loai: 'mat' | 'tay'; d: TDienVien; kieu: string; goi: PhongCach; dang: string; chon: (k: string) => void }) {
  const ds = useMemo(() => Object.entries(loai === 'mat' ? KHO.tenNetMat : KHO.tenTay), [loai]);
  return <div className="bangdang">{ds.map(([k, ten]) => <button key={k} className={k === dang ? 'chon' : ''} title={ten} aria-label={ten} aria-pressed={k === dang} onClick={() => chon(k)}>
    <MatNV d={d} kieu={kieu} goi={goi} {...(loai === 'mat' ? { mat: k } : { tay: k, can: false })} /></button>)}</div>;
}
