'use client';
// Màn Phim 3D: thư viện phim, trang tạo phim, trang một phim. Tệp này chỉ giữ dữ liệu và chuyển trang.
import { useCallback, useEffect, useState } from 'react';
import type { NhanVat } from '@/lib/nhan-vat-3d';
import { NHOM_TL, THE_LOAI, theLoaiCua } from '@/lib/the-loai-3d';
import { doanNhom, NHOM_KH } from '@/lib/khoa-hoc-nhom';
import type { TPhim } from '@/lib/schema';
import Phim3DChiTiet from './Phim3DChiTiet';
import { mau, phutGiay, type ChiTiet, type Form, type Tom } from './Phim3DChung';
import Phim3DTao, { f0 } from './Phim3DTao';
import type { Tin } from './ui';
import './phim-3d.css';

const khong = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

/** Nhãn của một phim: phim khoa học ghi theo tám nhóm nhỏ, phim khác ghi theo thể loại. */
const nhanCua = (x: Tom) => (x.theLoai === 'khoahoc' && NHOM_KH[x.nhom] ? { ma: 'kh-' + x.nhom, ten: NHOM_KH[x.nhom].ten, mau: NHOM_KH[x.nhom].mau } : { ma: x.theLoai, ten: THE_LOAI[x.theLoai].ten, mau: THE_LOAI[x.theLoai].mau });

function ThuVien({ ds, mo, taoMoi }: { ds: Tom[]; mo: (id: string) => void; taoMoi: (theLoai: string, nhom?: string) => void }) {
  const [lon, datLon] = useState(''), [nho, datNho] = useState(''), [tim, datTim] = useState('');
  const trong = ds.filter(x => !lon || THE_LOAI[x.theLoai].nhom === lon), thay = trong.filter(x => (!nho || nhanCua(x).ma === nho) && khong(x.ten).includes(khong(tim.trim())));
  const con = [...new Map(trong.map(x => [nhanCua(x).ma, nhanCua(x)])).values()].map(n => ({ ...n, so: trong.filter(x => nhanCua(x).ma === n.ma).length }));
  const moi = () => (nho.startsWith('kh-') ? taoMoi('khoahoc', nho.slice(3)) : taoMoi(nho || Object.keys(THE_LOAI).find(k => THE_LOAI[k].nhom === lon) || 'khoahoc'));
  return <div className="k3kho3">
    <div className="k3dau"><h2>Phim 3D của bạn</h2><button type="button" className="nut chinh to" onClick={moi}>Làm phim mới</button></div>
    <div className="k3loc"><div className="k3tab" role="group" aria-label="Lọc theo nhóm thể loại"><button type="button" aria-pressed={!lon} onClick={() => { datLon(''); datNho(''); }}>Tất cả {ds.length}</button>{Object.entries(NHOM_TL).map(([k, n]) => { const so = ds.filter(x => THE_LOAI[x.theLoai].nhom === k).length; return so ? <button key={k} type="button" aria-pressed={lon === k} onClick={() => { datLon(k); datNho(''); }}>{n.ten} {so}</button> : null; })}</div><input type="search" value={tim} onChange={e => datTim(e.target.value)} placeholder="Tìm theo tên phim" aria-label="Tìm phim 3D" /></div>
    {lon && con.length > 1 ? <div className="k3tab nho" role="group" aria-label="Lọc theo thể loại">{con.map(n => <button key={n.ma} type="button" style={mau(n.mau)} aria-pressed={nho === n.ma} onClick={() => datNho(nho === n.ma ? '' : n.ma)}>{n.ten} {n.so}</button>)}</div> : null}
    {thay.length ? <div className="k3ke">{thay.map(x => <button key={x.id} type="button" style={mau(nhanCua(x).mau)} onClick={() => mo(x.id)}>
      <span className="k3bia"><img alt="" loading="lazy" src={`/api/phim-3d?id=${x.id}&bia=1`} onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />{x.dangChay ? <em className="k-chay">Đang làm</em> : x.tt === 'loi' ? <em className="k-loi">Dừng giữa chừng</em> : x.mp4DA ? <em>Điện ảnh</em> : x.mp4 ? <em>Đã xuất</em> : <em className="k-cho">Chờ bạn xem</em>}</span>
      <b>{x.ten}</b><small><span className="k3nhan">{nhanCua(x).ten}</span>{x.dai ? <span>{phutGiay(x.dai)}</span> : null}{x.diem !== undefined ? <span className={'tem ' + (x.diem >= 85 ? 'xanh' : 'cam')} title="Điểm kịch bản">{x.diem}</span> : null}</small></button>)}</div>
    : <p className="mo">Không có phim nào khớp. {tim ? <button type="button" className="nut nho" onClick={() => datTim('')}>Xóa ô tìm</button> : null}</p>}
  </div>;
}

export default function ManPhim3D({ nhan, noi, baoLoi }: { nhan: (p: TPhim) => void; noi: (m: Tin) => void; baoLoi: (s: string) => void }) {
  const [ds, datDs] = useState<Tom[] | null>(null), [ma, datMa] = useState(''), [ct, datCt] = useState<ChiTiet | null>(null), [moi, datMoi] = useState(false), [ban, datBan] = useState(false), [f, datF] = useState<Form>(f0('khoahoc')), [cua, datCua] = useState<NhanVat[]>([]);
  const taiDs = useCallback(async () => { const r = await fetch('/api/phim-3d').then(x => x.json()).catch(() => null); if (r?.ds) { datDs(r.ds); datCua(r.nv ?? []); } }, []);
  const taiCt = useCallback(async (id: string) => { if (!id) return; const r = await fetch(`/api/phim-3d?id=${id}`).then(x => x.json()).catch(() => null); if (r?.d) datCt(r); }, []);
  const chay = ct?.d.id === ma && ct.dangChay, coChay = !!ds?.some(x => x.dangChay);
  useEffect(() => { taiDs(); }, [taiDs]); useEffect(() => { datCt(null); taiCt(ma); }, [ma, taiCt]);
  useEffect(() => { if (!ma || !chay) return; const h = setInterval(() => taiCt(ma), 2000); return () => clearInterval(h); }, [ma, chay, taiCt]);
  useEffect(() => { if (ma || moi || !coChay) return; const h = setInterval(taiDs, 4000); return () => clearInterval(h); }, [ma, moi, coChay, taiDs]);
  const goi = async (u: string, b: unknown = {}) => { if (ban) return null; datBan(true); try { const r = await fetch(u, { method: 'POST', body: JSON.stringify(b) }).then(x => x.json()); if (r.loi) { baoLoi(r.loi.join('; ')); return null; } return r; } catch (e) { baoLoi((e as Error).message); return null; } finally { datBan(false); } };
  const lenh = async (viec: string, b: unknown = {}) => { const r = await goi(`/api/phim-3d?viec=${viec}&id=${ma}`, b); if (r?.d) datCt(r); return !!r; };
  const ve = () => { datMa(''); datMoi(false); taiDs(); }, mo = (id: string) => { datMoi(false); datMa(id); };
  const tao = async () => {
    const { noiChon, nhom, ghim, ghimGoi: _g, ...o } = f; void _g; const kh = f.kieu === 'khoahoc';
    const r = await goi('/api/phim-3d?viec=tao', { ...o, them: [f.them.trim(), noiChon.length ? `Dùng các bối cảnh: ${noiChon.join(', ')}` : ''].filter(Boolean).join('. '), noi: f.noi || undefined, kb: (f.san && f.kb.trim()) || undefined, nhom: kh ? doanNhom(f.deTai) || nhom : undefined, ghim: kh && !f.san ? ghim : undefined });
    if (r?.id) { datF(f0(f.theLoai)); mo(r.id); }
  };
  const moDung = async () => { const p = await fetch(`/api/phim-3d?id=${ma}&phim=1`).then(r => r.json()); if (p.canh) { nhan(p); noi({ chu: `Đã mở bản sao "${p.ten}" ở màn Dựng phim. Sửa ở đó không đổi bản trong màn Phim 3D.` }); } else baoLoi((p.loi ?? ['Chưa mở được']).join('; ')); };
  const d = ct?.d;

  return <section className="mkenh mpd mb3 k3">
    {!ds ? <p className="mo" role="status">Đang nạp phim</p>
    : moi || (!ds.length && !ma) ? <Phim3DTao f={f} datF={datF} ban={ban} tao={tao} thoi={ds.length ? ve : undefined} ds={ds} mo={mo} cua={cua} datCua={datCua} />
    : ma ? (d && ct && d.id === ma ? <Phim3DChiTiet key={ma} ct={ct} ban={ban} nhom={d.nhom ?? ds.find(x => x.id === ma)?.nhom ?? ''} lenh={lenh} ve={ve} moDung={moDung} xoa={async () => { if (await lenh('xoa')) ve(); }}
        tiepPhan={() => { datF({ ...f0(theLoaiCua(d)), chat: d.chat ?? 'hoathinh', noi: d.id, giay: d.giay, kho: d.kho, phuDe: d.phuDe, deTai: `Phần tiếp theo của: ${d.ten}` }); datMa(''); datMoi(true); }} /> : <p className="mo" role="status">Đang nạp phim</p>)
    : <ThuVien ds={ds} mo={mo} taoMoi={(theLoai, nhom) => { datF({ ...f0(theLoai), ...(nhom ? { nhom } : {}) }); datMoi(true); }} />}
  </section>;
}
