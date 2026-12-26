'use client';
// Kho hình động mẫu: xem chạy thử, sửa chữ trong hình, rồi thêm vào phim đang mở hoặc giao Biên kịch dựng phim mới quanh hình đó.
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { cachDien, HINH_DONG, NHOM_HD } from '@/lib/hinh-dong';
import { canhHinhDong } from '@/lib/mau-canh';
import type { TLenh } from '@/lib/ops';
import type { TPhim } from '@/lib/schema';
import { coGoc, veCanh } from '@/lib/engine/khung';
import type { Tin } from './ui';

type Muc = { t: string; v?: string };
/** Hình trước và sau dùng được luôn làm chuyển cảnh thật giữa hai cảnh. */
const THANH_CHUYEN: Record<string, string> = { lotron: 'Quét tròn', lattrang: 'Lật trang giấy', xegiay: 'Xé giấy', mongmat: 'Mống mắt', mucloang: 'Mực loang', dangnuoc: 'Nước dâng', vokinh: 'Vỡ kính' };
const khongDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
/** Tìm theo đầu từ; gõ có dấu thì khớp đúng dấu. chan = khớp trọn từ, dùng để xếp lên trước. */
const khop = (id: string, tim: string, chan = false) => { const q = tim.trim().normalize('NFC').toLowerCase(); if (!q) return true; const chuan = (s: string) => (q === khongDau(q) ? khongDau(s) : s.normalize('NFC').toLowerCase()).replace(/[^\p{L}\d]+/gu, ' '); return ` ${chuan(`${HINH_DONG[id].ten} ${HINH_DONG[id].mo}`)} `.includes(` ${chuan(q).trim()}${chan ? ' ' : ''}`); };
const dungDuocNguoi = (id: string) => !HINH_DONG[id].lamNen && !HINH_DONG[id].dien;

function dungMau(p: TPhim, id: string, o: { muc?: Muc[]; loi?: [string, string, string][]; ten?: string; nguoi?: boolean } = {}) {
  const c = canhHinhDong(p, id, o);
  return o.nguoi && dungDuocNguoi(id) ? { ...c, nv: [{ id: p.dienVien[0].id, x: 0.19, mat: 'vui', tay: 'chi', h: 1 }] as typeof c.nv } : c;
}

/** Một khung vẽ: đứng yên ở thời điểm đẹp nhất, chạy lặp khi chay = true. */
const Khung = memo(function Khung({ p, c, xem, chay, co, font }: { p: TPhim; c: TPhim['canh'][number]; xem: number; chay: boolean; co: number; font: number }) {
  const r = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(p.kho);
  useEffect(() => {
    const x = r.current?.getContext('2d'); if (!x) return;
    const phim = { ...p, canh: [c] }, ve = (t: number) => veCanh(x, phim, c, t, 0, w * co, h * co, { dong: true, phuDe: false });
    if (!chay) { ve(c.dai * xem); return; }
    let id = 0, t0 = 0; const nhip = (t: number) => { t0 ||= t; ve(((t - t0) / 1000) % (c.dai + 0.6)); id = requestAnimationFrame(nhip); };
    id = requestAnimationFrame(nhip); return () => cancelAnimationFrame(id);
  }, [p, c, xem, chay, co, font, w, h]);
  return <canvas ref={r} width={Math.round(w * co)} height={Math.round(h * co)} />;
});

const The = memo(function The({ p, id, chon, bam, font }: { p: TPhim; id: string; chon: boolean; bam: (id: string) => void; font: number }) {
  const [re, datRe] = useState(false), c = useMemo(() => dungMau(p, id), [p, id]), h = HINH_DONG[id];
  return <button className={'thehd' + (chon ? ' chon' : '')} title={h.mo} onClick={() => bam(id)} onMouseEnter={() => datRe(true)} onMouseLeave={() => datRe(false)}>
    <Khung p={p} c={c} xem={h.xem ?? 0.82} chay={re} co={0.8} font={font} /><b>{h.ten}</b></button>;
});

export default function KhoHinhDong({ layPhim, canh, datCanh, sua, moDung, nhan, noi, baoLoi, font }: { layPhim: () => TPhim; canh: number; datCanh: (i: number) => void; sua: (l: TLenh[]) => boolean; moDung: (i: number) => void; nhan: (p: TPhim) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void; font: number }) {
  const [goc] = useState(layPhim), [kho, datKho] = useState(goc.kho), p = useMemo(() => ({ ...goc, kho }), [goc, kho]);
  const [nhom, datNhom] = useState('tat'), [tim, datTim] = useState(''), [id, datId] = useState('tungan'), [suaMuc, datSuaMuc] = useState<Record<string, Muc[]>>({}), [nguoi, datNguoi] = useState(false), [chay, datChay] = useState(true), [deTai, datDeTai] = useState(''), [cho, datCho] = useState(false);
  const h = HINH_DONG[id], muc = suaMuc[id] ?? h.vd, coNguoi = nguoi && dungDuocNguoi(id);
  const c = useMemo(() => dungMau(p, id, { muc, nguoi: coNguoi }), [p, id, muc, coNguoi]);
  const datMuc = (m: Muc[]) => datSuaMuc(x => ({ ...x, [id]: m }));
  const hien = Object.keys(HINH_DONG).filter(k => (nhom === 'tat' || HINH_DONG[k].nhom === nhom) && khop(k, tim)).sort((a, b) => (tim.trim() ? +khop(b, tim, true) - +khop(a, tim, true) : 0));
  const phim = layPhim(), i = Math.min(canh, phim.canh.length - 1);

  const them = () => { const q = layPhim(), moi = dungMau(q, id, { muc, nguoi: coNguoi, loi: [[q.dienVien[0].id, 'điềm đạm', 'Câu lời mới']] });
    if (sua([{ op: 'chen', duong: 'canh', viTri: i + 1, giaTri: moi }])) { datCanh(i + 1); noi({ chu: `Đã thêm "${h.ten}" thành cảnh ${i + 2}. Sửa lời và chữ trong hình ở cột phải màn Dựng phim.` }); moDung(i + 1); } };
  const thay = () => { const q = layPhim(), cu = q.canh[i], moi = dungMau(q, id, { muc, nguoi: coNguoi, loi: cu.loi.length ? cu.loi : undefined, ten: cu.ten });
    if (sua([{ op: 'dat', duong: `canh.${i}`, giaTri: { ...moi, bc: cu.bc, chuyen: cu.chuyen, dai: Math.max(cu.dai, moi.dai) } }])) { noi({ chu: `Đã đổi hình của cảnh ${i + 1} thành "${h.ten}", lời giữ nguyên. Bấm Ctrl Z để quay lại.` }); moDung(i); } };
  const chuyen = () => { const j = Math.max(1, i); if (!phim.canh[j]) { baoLoi('Phim cần ít nhất 2 cảnh mới đặt được chuyển cảnh'); return; } if (sua([{ op: 'dat', duong: `canh.${j}.chuyen`, giaTri: THANH_CHUYEN[id] }])) noi({ chu: `Từ cảnh ${j} sang cảnh ${j + 1} giờ dùng kiểu "${THANH_CHUYEN[id]}".` }); };
  const dung = async () => { if (cho || !deTai.trim()) return; datCho(true);
    try { const d = await fetch('/api/template?viec=dung', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ma: 'hd-' + id, phim: layPhim(), deTai }) }).then(r => r.json());
      if (d.phim) { nhan(d.phim); noi({ chu: `Đã viết "${d.phim.ten}": ${d.soCanh} cảnh, dùng hình "${h.ten}".` }); } else baoLoi((d.loi ?? ['Biên kịch không viết được']).slice(0, 3).join('; '));
    } catch (e) { baoLoi((e as Error).message); } datCho(false); };

  return <>
    <div className="cothd">
      <div className="hang lochd"><input type="search" value={tim} onChange={e => datTim(e.target.value)} placeholder="Tìm hình: cân, đồng hồ, tuyết, con dấu" aria-label="Tìm hình động" />
        <div className="doan">{(['9:16', '16:9', '1:1'] as const).map(k => <button key={k} className={kho === k ? 'chon' : ''} onClick={() => datKho(k)}>{k}</button>)}</div></div>
      <div className="doan locnguon">{['tat', ...NHOM_HD].map(n => <button key={n} className={nhom === n ? 'chon' : ''} onClick={() => datNhom(n)}>{n === 'tat' ? 'Tất cả' : n} {n === 'tat' ? Object.keys(HINH_DONG).length : Object.values(HINH_DONG).filter(x => x.nhom === n).length}</button>)}</div>
      <div className={'luoihd k' + kho.replace(':', '')}>{hien.map(k => <The key={k} p={p} id={k} chon={k === id} bam={datId} font={font} />)}</div>
      {!hien.length && <p className="mo">Không có hình nào khớp. Thử từ khác hoặc bấm Tất cả.</p>}
    </div>
    <div className="khung cot chitiethd">
      <div className={'xemhd k' + kho.replace(':', '')}><Khung p={p} c={c} xem={h.xem ?? 0.82} chay={chay} co={2} font={font} /></div>
      <div className="hang dautpl"><h3>{h.ten}</h3><button className="nut nho" onClick={() => datChay(!chay)}>{chay ? 'Dừng' : 'Chạy'}</button></div>
      <p className="mo nhoti">{h.mo[0].toUpperCase() + h.mo.slice(1)}.</p>
      <button className="nut chinh" onClick={them}>Thêm vào phim, sau cảnh {i + 1}</button>
      <div className="hang"><button className="nut" onClick={thay}>Thay hình cảnh {i + 1}</button>{THANH_CHUYEN[id] && <button className="nut" onClick={chuyen}>Dùng làm chuyển cảnh</button>}</div>
      {dungDuocNguoi(id) && <label className="congtac"><input type="checkbox" checked={nguoi} onChange={e => datNguoi(e.target.checked)} /> Có người dẫn đứng cạnh hình</label>}
      {h.ve && h.so[1] > 0 && <><h4>Chữ trong hình</h4><p className="mo nhoti">{cachDien(id)}</p>
        {muc.map((m, j) => <div className="hang" key={j}><input type="text" maxLength={70} aria-label={`Chữ mục ${j + 1}`} value={m.t} onChange={e => datMuc(muc.map((x, k) => (k === j ? { ...x, t: e.target.value || ' ' } : x)))} />
          <input type="text" className="sohd" maxLength={18} aria-label={`Số mục ${j + 1}`} placeholder="số" value={m.v ?? ''} onChange={e => datMuc(muc.map((x, k) => (k === j ? { t: x.t, ...(e.target.value ? { v: e.target.value } : {}) } : x)))} />
          <button className="nut nho" aria-label={`Bỏ mục ${j + 1}`} disabled={muc.length <= h.so[0]} onClick={() => datMuc(muc.filter((_, k) => k !== j))}>✕</button></div>)}
        <div className="hang"><button className="nut nho" disabled={muc.length >= Math.min(6, h.so[1])} onClick={() => datMuc([...muc, { t: 'Mục mới' }])}>+ mục</button>{suaMuc[id] && <button className="nut nho" onClick={() => datSuaMuc(x => { const y = { ...x }; delete y[id]; return y; })}>Về chữ ví dụ</button>}</div></>}
      <h4>Dựng phim ngắn quanh hình này</h4>
      <textarea rows={2} value={deTai} maxLength={400} disabled={cho} onChange={e => datDeTai(e.target.value)} placeholder="Đề tài, ví dụ: vì sao tiệm bánh mì đông khách mà không dư tiền" />
      <button className="nut" disabled={cho || !deTai.trim()} onClick={dung}>{cho ? 'Biên kịch đang viết, 1 đến 3 phút' : 'Viết phim 3 cảnh'}</button>
      <p className="mo nhoti">Phim mới thay phim đang mở. Ba cảnh: câu hỏi mở, hình này, câu chốt.</p>
    </div>
  </>;
}
