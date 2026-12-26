'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { coGoc, trangThai, veKhung } from '@/lib/engine/khung';
import { phongCachCua, TEN_FONT, TEN_PHU_DE } from '@/lib/phongcach';
import { TEN_KIEU_NV, TEN_DT } from '@/lib/kho';
import { HINH_DONG } from '@/lib/hinh-dong';
import { batDau as moc, tongGiay, type TPhim } from '@/lib/schema';
import { khungTuTemplate, tongGiayTpl, type TTemplate } from '@/lib/template';
import { DUNG, HinhNV } from './ManDienVien';

type Mau = { ma: string; tpl: TTemplate };
const gio = (s: number) => Math.floor((s + 1e-6) / 60) + ':' + String(Math.floor((s + 1e-6) % 60)).padStart(2, '0');
const diemXem = (p: TPhim, i: number) => moc(p, i) + p.canh[i].dai * (p.canh[i].hinh ? .86 : .28);
function Khung({ p, t, nho = false }: { p: TPhim; t: number; nho?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(p.kho), scale = nho ? 1 : 3;
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) veKhung(ctx, p, t, w * scale, h * scale, { dong: true, phuDe: false });
  }, [p, t, scale, w, h]);
  return <canvas ref={ref} width={w * scale} height={h * scale} aria-label={p.ten} />;
}

function Xem({ p, tpl, children }: { p: TPhim; tpl: TTemplate; children: ReactNode }) {
  const bia = tpl.banDayDu!.bia, [t, tua] = useState(() => diemXem(p, bia));
  const [chay, phat] = useState(false), [toc, doiToc] = useState(1), [vai, datVai] = useState(0);
  const dau = useMemo(() => p.canh.map((_, i) => moc(p, i)), [p]);
  const dai = tongGiay(p), { i } = trangThai(p, t), c = p.canh[i], k = tpl.canh[i], pc = phongCachCua(p);
  const nhay = (j: number) => { phat(false); tua(diemXem(p, j)); };
  useEffect(() => {
    if (!chay) return;
    let truoc = performance.now();
    const timer = setInterval(() => {
      const bayGio = performance.now(), buoc = (bayGio - truoc) / 1000 * toc;
      truoc = bayGio;
      tua(t => Math.min(dai, t + buoc));
    }, 1000 / 24);
    return () => clearInterval(timer);
  }, [dai, chay, toc]);
  useEffect(() => { if (t >= dai) phat(false); }, [t, dai]);
  const nguon = new URL(tpl.nguon.url!);
  nguon.searchParams.set('t', Math.floor(dau[i] + 1e-6) + 's');
  const d = p.dienVien[vai];
  return <div className="yt-body">
    <div className="yt-player">
      <div className="yt-screen"><Khung p={p} t={t} /></div>
      <div className="yt-controls">
        <button className="nut" onClick={() => { tua(0); phat(true); }}>Từ đầu</button>
        <button className="nut dam" onClick={() => { if (t >= dai) tua(0); phat(!chay); }}>{chay ? 'Tạm dừng' : 'Phát thử'}</button>
        <span>{gio(t)} / {gio(dai)}</span>
        <select aria-label="Tốc độ xem" value={toc} onChange={e => doiToc(+e.target.value)}>{[1, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}</select>
      </div>
      <input aria-label="Tua bản dựng" type="range" min={0} max={dai} step=".05" value={t} onChange={e => { phat(false); tua(+e.target.value); }} />
      <div className="yt-controls">
        <button className="nut" disabled={!i} onClick={() => nhay(i - 1)} aria-label="Cảnh trước">‹</button>
        <select aria-label="Chọn cảnh" value={i} onChange={e => nhay(+e.target.value)}>
          {p.canh.map((v, j) => <option key={j} value={j}>{j + 1}. {gio(dau[j])} · {v.ten}</option>)}
        </select>
        <button className="nut" disabled={i + 1 === p.canh.length} onClick={() => nhay(i + 1)} aria-label="Cảnh sau">›</button>
      </div>
      <p><b>{k.phan}</b> · {c.dai} giây · {c.hinh?.hd ? HINH_DONG[c.hinh.hd].ten : c.mau}</p>
      <p>{c.cam} · {c.chuyen} · {c.nv.map(n => p.dienVien.find(v => v.id === n.id)?.ten + ' – ' + TEN_DT[n.dt ?? 'tho']).join(', ') || 'Lời dẫn ngoài hình'}</p>
      <a href={nguon.href} target="_blank" rel="noreferrer">Đối chiếu video gốc tại {gio(dau[i])} ↗</a>
      {tpl.canh.some(v => v.hd === 'raocan') && <button className="nut" style={{ marginLeft: 8 }} onClick={() => nhay(tpl.canh.findIndex(v => v.hd === 'raocan'))}>Rào cản · 5:46</button>}
      <h4>Chuyển nhanh theo phần</h4>
      <div className="yt-chapters">{tpl.canh.map((v, j) => j && v.phan === tpl.canh[j - 1].phan ? null :
        <button key={j} aria-pressed={k.phan === v.phan} onClick={() => nhay(j)}>{gio(dau[j])} · {v.phan}</button>)}</div>
    </div>
    <div className="yt-info">
      <small>{tpl.nguon.tacGia} · {p.kho} · {p.canh.length} cảnh</small>
      <h2>{tpl.ten}</h2><p>{tpl.mo}</p>
      {children}
      <h4>Dàn vai · Chọn để xem hồ sơ</h4>
      <div className="yt-cast">{p.dienVien.map((v, j) => <button key={v.id} aria-pressed={j === vai} onClick={() => datVai(j)}>
        <HinhNV d={v} kieu={p.kieuNV} goi={pc} vai={DUNG} lt={null} w={72} h={87} /><b>{v.ten}</b>
      </button>)}</div>
      <p><b>{d.vai}</b> · {d.mo}</p>
      <h4>Phong cách dựng</h4>
      <div className="yt-colors">{[pc.mau.t1, pc.mau.t2, pc.mau.dat, pc.mau.n1, pc.mau.n2, pc.net].map((s, j) => <i key={j} title={s} style={{ background: s }} />)}</div>
      <p>{TEN_KIEU_NV[p.kieuNV]} · {TEN_FONT[pc.chu.font]} · Phụ đề {TEN_PHU_DE[pc.chu.phuDe].toLowerCase()}</p>
      {tpl.banDayDu!.dung.map(s => <p key={s}>{s}</p>)}
    </div>
  </div>;
}

export default function KhoYouTube({ ds, chon, doi, khoa, actions }: {
  ds: Mau[]; chon: string; doi: (ma: string) => void; khoa: boolean; actions: (ngan?: Mau) => ReactNode;
}) {
  const mau = useMemo(() => ds.filter(x => x.tpl.banDayDu).map(x => {
    const r = khungTuTemplate(x.tpl);
    return { ...x, p: r.ok ? r.phim : null };
  }), [ds]);
  const cur = mau.find(x => x.ma === chon) ?? mau[0];
  if (!cur) return <p>Chưa có bộ mẫu YouTube trong kho.</p>;
  return <div className="yt-library">
    <div className="yt-list">{mau.map(({ ma, tpl, p }) => {
      const j = tpl.banDayDu!.bia;
      return <button key={ma} disabled={khoa} aria-pressed={ma === cur.ma} onClick={() => doi(ma)}>
        <span>{p && <Khung p={p} t={diemXem(p, j)} nho />}<em>{gio(tongGiayTpl(tpl))}</em></span>
        <b>{tpl.nguon.tacGia}</b><small>{tpl.canh.length} cảnh · {tpl.kho}</small>
      </button>;
    })}</div>
    {cur.p ? <Xem key={cur.ma} p={cur.p} tpl={cur.tpl}>{actions(ds.find(x => x.ma === cur.tpl.banDayDu!.ngan))}</Xem> : <p>Không thể mở bản dựng này.</p>}
    <p className="mo">Bản xem thử không tiếng, dùng nhân vật mới và dữ liệu minh họa. Các đoạn ngắn được gộp theo ý, mốc đối chiếu là gần đúng.</p>
  </div>;
}
