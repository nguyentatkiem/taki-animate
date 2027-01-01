'use client';
// Màn Nhà: sân khấu hoạt hình có nhân vật cử động, 4 nút làm phim mới và kệ phim đã có.
import { useEffect, useMemo, useRef, useState } from 'react';
import { KHO } from '@/lib/kho';
import { coGoc, kieuVe, veCanh } from '@/lib/engine/khung';
import { hinhVai, kieuTheoMa, netNhanVat } from '@/lib/engine/nhanvat';
import { veManh, veVat } from '@/lib/engine/svg';
import { phongCachCua } from '@/lib/phongcach';
import type { TDienVien, TPhim } from '@/lib/schema';
import { BieuTuong, type Man } from './Ray';

export interface PhimLuu { ma: string; ten: string; soCanh: number; dai: number; kho: string; sua: number }
const nen = { rau: 0, dang: 1, cao: 1, phuc: 'thuong', da: '#E8B98F', quan: '#2F4A6D', toc: '#1C1C1C', pk: 'khong' };
const vai = (o: Partial<TDienVien>) => ({ ...nen, id: o.ten, ...o }) as unknown as TDienVien;
/** Bốn bạn đứng chào ở màn Nhà. x: chỗ đứng theo bề ngang sân khấu. */
export const KHOA = vai({ ten: 'Khoa', ao: '#F2C230', kieu: 'roi', pk: 'mu', mauPk: '#E2462F' });
const DOAN = [
  { d: vai({ ten: 'Mai', ao: '#4C7DD9', kieu: 'bob', toc: '#3A2418', da: '#F0C9A6', pk: 'kinhvuong', mauPk: '#1C1C1C', cao: 0.95 }), x: 0.55, mat: 'cuoi', tay: 'so', dt: 'tho' },
  { d: KHOA, x: 0.67, mat: 'haha', tay: 'vay', dt: 'vay' },
  { d: vai({ ten: 'Mẹ', ao: '#D9629F', kieu: 'buithap', toc: '#2B1B12', pk: 'tapde', mauPk: '#FFF3DC', dang: 1.1, cao: 0.95 }), x: 0.79, mat: 'vui', tay: 'hong', dt: 'nhunnhay' },
  { d: vai({ ten: 'Bố', ao: '#3FA66B', kieu: 'sat', rau: 1, da: '#D9A37A', dang: 1.15, cao: 1.08 }), x: 0.91, mat: 'nhay', tay: 'gio', dt: 'gat' },
];
function SanKhau({ phim }: { phim: TPhim }) {
  const r = useRef<HTMLCanvasElement>(null), nhay = useRef<number[]>(DOAN.map(() => -9)), goi = useMemo(() => phongCachCua({ ...phim, goi: 'vien', tuy: undefined }), [phim]);
  useEffect(() => {
    const cv = r.current!, c = cv.getContext('2d')!, kv = kieuVe(goi), kvN = netNhanVat(kv, kieuTheoMa('deo')), dung = matchMedia('(prefers-reduced-motion: reduce)').matches; let id = 0, truoc = 0;
    const may = (x: number, y: number, s: number) => { c.beginPath(); c.arc(x, y, 16 * s, Math.PI, 0); c.arc(x + 24 * s, y - 6 * s, 20 * s, Math.PI, 0); c.arc(x + 50 * s, y, 14 * s, Math.PI, 0); c.closePath(); c.fill(); };
    const doi = (y: number, cao: number, nhip: number, mau: string, W: number, H: number) => { c.fillStyle = mau; c.beginPath(); c.moveTo(-9, H + 9); for (let x = -9; x <= W + 9; x += 8) c.lineTo(x, y + Math.sin(x / nhip) * cao); c.lineTo(W + 9, H + 9); c.closePath(); c.fill(); c.stroke(); };
    const ve = (t: number) => { const k = devicePixelRatio > 1 ? 2 : 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; if (cv.width !== W * k || cv.height !== H * k) { cv.width = W * k; cv.height = H * k; }
      c.setTransform(k, 0, 0, k, 0, 0); c.strokeStyle = '#1B2433'; c.lineWidth = 3; c.lineJoin = 'round'; c.fillStyle = '#9ADCFB'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#FFD23F'; c.beginPath(); c.arc(W * 0.47, H * 0.24, 26, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#D3F1FF'; [[0.05, 0.2, 1], [0.38, 0.42, 0.7], [0.74, 0.17, 0.9]].forEach(([x, y, s]) => may(((x * W + t * 7 * s) % (W + 160)) - 80, y * H, s));
      doi(H * 0.66, 13, 90, '#8FD694', W, H); doi(H * 0.82, 5, 160, '#5DBB74', W, H);
      const hh = H * 0.8;
      DOAN.forEach((n, i) => { const q = t - nhay.current[i], nh = q < 1.4, w = hh * (n.d.cao ?? 1) * 0.625, h = hh * (n.d.cao ?? 1), hinh = hinhVai(n.d, 'deo', { x: 0.5, mat: nh ? 'soc' : n.mat, tay: nh ? 'cao' : n.tay, dt: nh ? 'nhay' : n.dt, h: 1 }, nh ? q : t + i * 0.7);
        c.fillStyle = 'rgba(20,60,40,.25)'; c.beginPath(); c.ellipse(n.x * W, H * 0.955, w * 0.3, 6, 0, 0, 7); c.fill();
        veManh(c, hinh.ve, kvN, n.x * W - w / 2, H * 0.96 - h, w, h, 100, 160); });
      const m = H * 0.3; veVat(c, KHO.doVat.meo, kv, W * 0.6 + Math.sin(t * 1.4) * 2 - m / 2, H * 0.99 - m, m, m); };
    const buoc = (n: number) => { if (n - truoc > 40) { truoc = n; ve(n / 1000); } id = requestAnimationFrame(buoc); };
    if (dung) ve(1); else id = requestAnimationFrame(buoc); const ro = new ResizeObserver(() => ve(dung ? 1 : performance.now() / 1000)); ro.observe(cv);
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, [goi]);
  return <canvas ref={r} className="sankhau" title="Bấm vào một bạn để bạn ấy nhảy lên" onClick={e => { const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, i = DOAN.findIndex(n => Math.abs(n.x - x) < 0.055); if (i >= 0) nhay.current[i] = performance.now() / 1000; }} />;
}
/** Bìa phim trên kệ: vẽ cảnh đầu của phim. Nạp lại khi phim được sửa. */
function BiaPhim({ x }: { x: PhimLuu }) {
  const r = useRef<HTMLCanvasElement>(null), [p, datP] = useState<TPhim | null>(null), [w, h] = coGoc(x.kho);
  useEffect(() => { let con = true; fetch(`/api/phim?ma=${x.ma}`).then(d => d.json()).then(d => { if (con && d.phim) datP(d.phim); }).catch(() => {}); return () => { con = false; }; }, [x.ma, x.sua]);
  useEffect(() => { const c = r.current?.getContext('2d'); if (c && p?.canh[0]) veCanh(c, p, p.canh[0], Math.min(1.4, p.canh[0].dai * 0.6), 0, w * 2, h * 2, { phuDe: false }); }, [p, w, h]);
  return <span className="biap"><canvas ref={r} width={w * 2} height={h * 2} /></span>;
}
const LAM: { k: 'lam' | 'ba' | 'dai' | 'tpl' | 'trong'; ten: string; mo: string; mau: string; man?: Man }[] = [
  { k: 'lam', ten: 'Phim ngắn', mo: 'Nói một câu, máy làm hết', mau: '#FF9A3D', man: 'motcham' },
  { k: 'ba', ten: 'Phim 3D', mo: 'Khoa học và kể chuyện 3D', mau: '#FF8FAB', man: 'ba' },
  { k: 'dai', ten: 'Phim dài', mo: '3 đến 15 phút', mau: '#5BC0F8', man: 'dai' },
  { k: 'tpl', ten: 'Theo mẫu', mo: 'YouTube, hình động và khung phim', mau: '#B79CF5', man: 'tpl' },
  { k: 'trong', ten: 'Tự dựng', mo: 'Bắt đầu từ một cảnh trống', mau: '#6FD08C' },
];
const dai = (s: number) => s >= 60 ? `${Math.floor(s / 60)} phút ${Math.round(s % 60)} giây` : `${Math.round(s)} giây`;
export default function ManNha({ phim, ma, ds, mo, sang, trong }: { phim: TPhim; ma: string; ds: PhimLuu[]; mo: (ma: string) => void; sang: (m: Man) => void; trong: () => void }) {
  return <section className="mnha">
    <div className="bangchao"><SanKhau phim={phim} /><div className="loichao"><h1>Hôm nay làm phim gì?</h1><button className="nut to chinh" onClick={() => sang('dung')}>Làm tiếp “{phim.ten}”</button></div></div>
    <div className="nutlam">{LAM.map(l => <button key={l.k} data-lam={l.k} style={{ '--mm': l.mau } as React.CSSProperties} onClick={() => (l.man ? sang(l.man) : trong())}><BieuTuong k={l.k} /><span><b>{l.ten}</b><small>{l.mo}</small></span></button>)}</div>
    <h2>Phim của tôi</h2>
    <div className="kephim">{ds.map(x => <button key={x.ma} className={x.ma === ma ? 'chon' : ''} onClick={() => mo(x.ma)}><BiaPhim x={x} /><b>{x.ten}</b><small>{x.soCanh} cảnh, {dai(x.dai)}</small></button>)}</div>
    {!ds.length && <p className="mo">Chưa có phim nào. Bấm Phim ngắn để làm phim đầu tiên.</p>}
  </section>;
}
