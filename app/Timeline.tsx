'use client';
// Dòng thời gian của Phòng dựng: thanh công cụ, thước giây, làn cảnh có ảnh nhỏ, làn chữ, lời, động tác, đồ vật.
// Kéo mép phải một cảnh để đổi độ dài; bật Hút mép thì độ dài bắt vào nửa giây và vào chỗ hết tiếng đã lồng.
import { memo, useEffect, useRef, useState } from 'react';
import { KHO, TEN_DT, TEN_VAO } from '@/lib/kho';
import { batDau, tongGiay, type TPhim } from '@/lib/schema';
import { coGoc, veCanh } from '@/lib/engine/khung';
import { trangTieng } from '@/lib/tieng';
import type { TLenh } from '@/lib/ops';
import { daiToiThieu, hutMep } from '@/lib/tach';

type Lan = 'u' | 'l' | 'd' | 'v';
const TEN_LAN: Record<Lan, string> = { u: 'Chữ', l: 'Lời', d: 'Động tác', v: 'Đồ vật' };
const giay = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const AnhCanh = memo(function AnhCanh({ phim, i, font }: { phim: TPhim; i: number; font: number }) {
  const r = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(phim.kho), c = phim.canh[i];
  useEffect(() => { const x = r.current?.getContext('2d'); if (x && c) veCanh(x, phim, c, 0, 0, w * 0.6, h * 0.6, { phuDe: false }); }, [c, phim.goi, phim.tuy, phim.kho, phim.dienVien, font]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={r} width={w * 0.6} height={h * 0.6} />;
});

export default function Timeline({ phim, canh, t, phat, font, zoom, datZoom, tua, moCanh, sua, hoanTac, coHoanTac, coLamLai, tach, nhanBan, xoa, them }: {
  phim: TPhim; canh: number; t: number; phat: boolean; font: number; zoom: number; datZoom: (z: number) => void; tua: (s: number) => void; moCanh: (i: number) => void;
  sua: (l: TLenh[], khoa?: string) => boolean; hoanTac: (d: number) => void; coHoanTac: boolean; coLamLai: boolean; tach: () => void; nhanBan: () => void; xoa: () => void; them: () => void;
}) {
  const [an, datAn] = useState<Partial<Record<Lan, boolean>>>({}), [hut, datHut] = useState(true), [keo, datKeo] = useState<number | null>(null), [goiY, datGoiY] = useState('');
  const cuon = useRef<HTMLDivElement>(null), Z = zoom, tong = tongGiay(phim), trTieng = trangTieng(phim);
  const dv = (id: string) => phim.dienVien.find(d => d.id === id);
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem('taki-lan') ?? '{}'); datAn(d.an ?? {}); if (typeof d.hut === 'boolean') datHut(d.hut); } catch { /* */ } }, []);
  useEffect(() => { try { localStorage.setItem('taki-lan', JSON.stringify({ an, hut })); } catch { /* */ } }, [an, hut]);
  // Đầu phát chạy ra ngoài vùng đang thấy thì cuộn theo.
  useEffect(() => { const el = cuon.current; if (!el || !phat) return; const x = t * Z; if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 40) el.scrollLeft = Math.max(0, x - 60); }, [t, Z, phat]);
  const vuaKhung = () => { const el = cuon.current; if (el) datZoom(Math.max(2, Math.min(60, (el.clientWidth - 44) / Math.max(1, tong)))); };

  /** Kéo mép phải cảnh i: đổi độ dài, gộp thành một bước hoàn tác. */
  const batDauKeo = (e: React.PointerEvent, i: number) => {
    e.stopPropagation(); e.preventDefault(); const x0 = e.clientX, d0 = phim.canh[i].dai, c = phim.canh[i]; datKeo(i);
    const di = (ev: PointerEvent) => { let d = d0 + (ev.clientX - x0) / Z; d = Math.min(40, hut ? hutMep(d, c) : Math.max(daiToiThieu(c), Math.round(d * 10) / 10));
      datGoiY(`Cảnh ${i + 1}: ${String(d).replace('.', ',')} giây${d <= daiToiThieu(c) && c.tieng?.length ? ' (vừa hết tiếng)' : ''}`); sua([{ op: 'dat', duong: `canh.${i}.dai`, giaTri: d }], 'keomep' + i); };
    const len = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', len); datKeo(null); setTimeout(() => datGoiY(''), 1200); };
    window.addEventListener('pointermove', di); window.addEventListener('pointerup', len);
  };
  const bamLan = (e: React.MouseEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); tua(Math.max(0, Math.min(tong - 0.05, (e.clientX - r.left + e.currentTarget.scrollLeft) / Z))); };
  const buoc = Z < 6 ? 20 : Z < 12 ? 10 : Z < 24 ? 5 : 2;
  const lan = (['u', 'l', 'd', 'v'] as Lan[]);
  const c = phim.canh[canh];

  return <div className="tl2">
    <div className="tlcc">
      <button className="nut nho" title="Hoàn tác, Ctrl Z" disabled={!coHoanTac} onClick={() => hoanTac(-1)}>↶</button>
      <button className="nut nho" title="Làm lại" disabled={!coLamLai} onClick={() => hoanTac(1)}>↷</button>
      <span className="vachdung" />
      <button className="nut nho" title="Tách cảnh đang chọn làm hai tại đầu phát (giữa hai câu lời)" onClick={tach}>Tách</button>
      <button className="nut nho" onClick={nhanBan}>Nhân bản</button>
      <button className="nut nho" disabled={phim.canh.length < 2} onClick={xoa}>Xóa</button>
      <button className="nut nho" onClick={them}>+ Cảnh</button>
      <span className="mo tlgoiy">{goiY || (c ? `Cảnh ${canh + 1} · ${c.ten} · ${String(c.dai).replace('.', ',')} giây · kéo mép phải khối cảnh để đổi độ dài` : '')}</span>
      <label className="nhoti hang" style={{ margin: 0 }} title="Độ dài bắt vào nửa giây và vào chỗ hết tiếng đã lồng"><input type="checkbox" checked={hut} onChange={e => datHut(e.target.checked)} /> Hút mép</label>
      <button className="nut nho" title="Thu phóng cho vừa cả phim" onClick={vuaKhung}>Vừa khung</button>
      <input className="tlzoom2" type="range" min={2} max={60} value={Z} title="Thu phóng" onChange={e => datZoom(+e.target.value)} />
    </div>
    <div className="tlthan">
      <div className="tln2">
        <div className="tlr2 thuoc">{giay(tong)}</div>
        <div className="tlr2 lc">Cảnh</div>
        {lan.map(k => <div key={k} className={'tlr2' + (an[k] ? ' gon' : '')}><span>{TEN_LAN[k]}</span><button className="mat" title={an[k] ? 'Mở làn' : 'Thu gọn làn'} onClick={() => datAn(a => ({ ...a, [k]: !a[k] }))}>{an[k] ? '▸' : '▾'}</button></div>)}
      </div>
      <div className="tlx2" ref={cuon} onClick={bamLan}>
        <div style={{ width: tong * Z + 40, position: 'relative' }}>
          <div className="kim" style={{ left: t * Z }} />
          <div className="tlr2 thuoc">{Array.from({ length: Math.ceil(tong / buoc) + 1 }, (_, i) => <span key={i} className="vach" style={{ left: i * buoc * Z }}>{giay(i * buoc)}</span>)}</div>
          <div className="tlr2 lc">{phim.canh.map((x, i) => { const x0 = batDau(phim, i) * Z, w = x.dai * Z;
            return <div key={i} className={'kc' + (i === canh ? ' chon' : '') + (keo === i ? ' keo' : '') + (x.mau === 'Thẻ chương' ? ' chuong' : '')} style={{ left: x0, width: w }} title={`${i + 1}. ${x.ten} · ${x.dai} giây`} onClick={e => { e.stopPropagation(); moCanh(i); }}>
              {w > 26 && <AnhCanh phim={phim} i={i} font={font} />}<b>{i + 1}</b>{w > 90 && <span>{x.ten}</span>}<small>{String(x.dai).replace('.', ',')}s</small>
              <i className="mep" title="Kéo để đổi độ dài cảnh" onPointerDown={e => batDauKeo(e, i)} onClick={e => e.stopPropagation()} />
            </div>; })}</div>
          {lan.map(k => <div className={'tlr2' + (an[k] ? ' gon' : '')} key={k}>{!an[k] && phim.canh.map((x, i) => { const x0 = batDau(phim, i) * Z, w = x.dai * Z;
            if (k === 'u') return x.chu[0] ? <div key={i} className="kb u" style={{ left: x0, width: w * 0.7 }}>{x.chu.map(u => u.t).join(' · ')}</div> : null;
            if (k === 'l') return x.loi.map((l, j) => { const du = trTieng[i] === 'du', g = du ? x.tieng![j] : null; return <div key={i + '.' + j} className={'kb l' + (du ? ' co' : '')} title={l[2].replace(/\*/g, '') + (du ? ' · đã lồng tiếng' : '')} style={{ left: x0 + (g ? g.bd * Z : w / x.loi.length * j), width: g ? g.dai * Z : w / x.loi.length }}>{dv(l[0])?.ten}: {l[2].replace(/\*/g, '')}</div>; });
            if (k === 'd') return x.nv[0] ? <div key={i} className="kb d" style={{ left: x0, width: w }}>{x.nv.map(n => `${dv(n.id)?.ten?.split(' ').pop()}: ${n.vao && n.vao !== 'san' ? TEN_VAO[n.vao].toLowerCase() + ', ' : ''}${TEN_DT[n.dt ?? 'noi'].toLowerCase()}`).join(' · ')}</div> : null;
            return x.dv[0] ? <div key={i} className="kb v" style={{ left: x0 + 3, width: w * 0.6 }}>{x.dv.map(d => KHO.doVat[d.id].ten).join(', ')}</div> : null; })}</div>)}
        </div>
      </div>
    </div>
  </div>;
}
