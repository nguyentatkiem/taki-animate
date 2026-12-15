'use client';
// Màn Xuất, đăng: mọi phim dây chuyền đã làm xong (video, bản Shorts, ảnh bìa, gói đăng bài), mọi tệp MP4 đã xuất,
// và việc cho phim đang mở: xuất MP4, dịch sang ngôn ngữ khác. Phần mềm không tự đăng lên đâu cả.
import { useEffect, useState } from 'react';
import { TEN_NGON, kiemPhim, type TPhim } from '@/lib/schema';
import type { Viec } from '@/lib/day-chuyen';
import type { Tin } from './ui';

interface Goi { tieuDe: string; moTa: string; hashtag: string[]; chuBia?: string; tong?: number; anhThat?: { canh: number; tieuDe: string; tacGia: string; giayPhep: string }[] }
interface Tep { tep: string; mb: number; luc: number }

function TheViec({ v }: { v: Viec }) {
  const [goi, datGoi] = useState<Goi | null>(null), [chep, datChep] = useState('');
  useEffect(() => { fetch(`/api/day-chuyen?id=${v.id}&tep=goi.json`).then(r => (r.ok ? r.json() : null)).then(datGoi).catch(() => {}); }, [v.id]);
  const chu = goi ? `${goi.tieuDe}\n\n${goi.moTa}\n\n${goi.hashtag.join(' ')}` : '';
  const chepChu = async () => { try { await navigator.clipboard.writeText(chu); datChep('Đã chép'); } catch { datChep('Trình duyệt chặn chép, bôi đen để chép tay'); } setTimeout(() => datChep(''), 2500); };
  return <article className="thexuat">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="bia" src={`/api/day-chuyen?id=${v.id}&anh=anh-bia.png`} alt="Ảnh bìa" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
    <div className="noidung">
      <b>{goi?.tieuDe ?? v.kq.ten ?? v.deTai}</b>
      <small className="mo">{v.deTai} · {v.kq.dai ? Math.round(v.kq.dai) + ' giây' : ''} · kịch bản {v.kq.diemKB ?? '?'} điểm · cả phim {v.kq.diemPhim ?? '?'} điểm · gói đăng {v.kq.diemGoi ?? '?'} điểm</small>
      <div className="vid">
        {v.kq.mp4 && <video controls muted preload="none" src={`/api/xuat?tep=${v.kq.mp4}`} poster={`/api/day-chuyen?id=${v.id}&anh=anh-bia.png`} />}
        {v.kq.mp4Doc && <video className="doc" controls muted preload="none" src={`/api/xuat?tep=${v.kq.mp4Doc}`} poster={`/api/day-chuyen?id=${v.id}&anh=anh-bia-doc.png`} />}
      </div>
      {goi && <><p className="motaxuat">{goi.moTa}</p><p className="mo">{goi.hashtag.join(' ')}</p>
        {goi.anhThat?.length ? <p className="mo nhoti">Ảnh thật: {goi.anhThat.map(a => `cảnh ${a.canh + 1} ${a.tieuDe}, ${a.tacGia}, ${a.giayPhep}`).join('; ')}</p> : null}</>}
      <div className="hang">
        {v.kq.mp4 && <a className="nut chinh nho" href={`/api/xuat?tep=${v.kq.mp4}&tai=1`}>Tải video 16:9</a>}
        {v.kq.mp4Doc && <a className="nut nho" href={`/api/xuat?tep=${v.kq.mp4Doc}&tai=1`}>Tải bản Shorts 9:16</a>}
        <a className="nut nho" href={`/api/day-chuyen?id=${v.id}&anh=anh-bia.png`} download={`anh-bia-${v.id}.png`}>Tải ảnh bìa</a>
        {goi && <button className="nut nho" onClick={chepChu}>{chep || 'Chép tiêu đề, mô tả, hashtag'}</button>}
      </div>
    </div>
  </article>;
}

export default function ManXuat({ phim, nhan, moXuat, noi, baoLoi }: { phim: TPhim; nhan: (p: TPhim) => void; moXuat: () => void; noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [noi2, datNoi2] = useState<{ goc: string; chep: string; trongGB: number | null; trongGocGB: number | null } | null>(null), [oNoi, datONoi] = useState('');
  const napNoi = () => fetch('/api/xuat?noiLuu=1').then(r => r.json()).then(d => { datNoi2(d); datONoi(d.chep); }).catch(() => {});
  const goi = async (viec: string, than: object) => { const r = await fetch(`/api/xuat?viec=${viec}`, { method: 'POST', body: JSON.stringify(than) }), d = await r.json().catch(() => ({})); if (!r.ok) { baoLoi((d.loi ?? ['Lỗi']).join('; ')); return null; } return d; };
  const [ds, datDs] = useState<Viec[]>([]), [tep, datTep] = useState<Tep[]>([]), [ngon, datNgon] = useState('en'), [dich, datDich] = useState(false);
  useEffect(() => {
    fetch('/api/day-chuyen').then(r => r.json()).then(d => datDs((d.ds ?? []).filter((v: Viec) => v.tt === 'xong' && v.kq.mp4))).catch(() => {});
    fetch('/api/xuat').then(r => r.json()).then(d => datTep(d.ds ?? [])).catch(() => {}); napNoi();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const dichPhim = async () => { if (dich) return; datDich(true); noi({ toi: true, chu: `Dịch phim "${phim.ten}" sang ${TEN_NGON[ngon]}` });
    try { const r = await fetch('/api/dich', { method: 'POST', body: JSON.stringify({ phim, ngon }) }), d = await r.json();
      if (!r.ok) baoLoi((d.loi ?? ['Dịch lỗi']).join('; ')); else { const k = kiemPhim(d.phim); if (k.ok) { nhan(k.phim); noi({ chu: `Đã dịch ${d.soDong} dòng sang ${TEN_NGON[ngon]}. Tiếng cũ đã bỏ: vào Phòng thu bấm Lồng tiếng để đọc bằng giọng ${TEN_NGON[ngon].toLowerCase()}, rồi Xuất MP4. Hoàn tác bằng Ctrl Z nếu muốn quay lại bản gốc.` }); } }
    } catch { baoLoi('Không nối được máy chủ'); } datDich(false); };
  const viecTep = new Set(ds.flatMap(v => [v.kq.mp4, v.kq.mp4Doc]));
  return <section className="mxuat">
    <div className="khung xuatdau">
      <div><b>Phim đang mở: {phim.ten}</b><small className="mo"> · {phim.kho} · {TEN_NGON[phim.ngon ?? 'vi']}</small></div>
      <div className="hang">
        <button className="nut chinh" onClick={moXuat}>Xuất MP4 phim đang mở</button>
        <span className="mo">Dịch sang</span><select value={ngon} onChange={e => datNgon(e.target.value)}>{Object.entries(TEN_NGON).filter(([k]) => k !== (phim.ngon ?? 'vi')).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
        <button className="nut" onClick={dichPhim} disabled={dich}>{dich ? 'Đang dịch…' : 'Dịch phim'}</button>
      </div>
      <p className="mo nhoti">Phần mềm không đăng lên đâu cả. Bạn tải video và chép gói đăng bài rồi tự đăng.</p>
    </div>
    {noi2 && <div className="khung noiluu">
      <div className="hang"><b>Nơi lưu</b><span className="mo">Bản xuất gốc ở {noi2.goc}{noi2.trongGocGB != null ? ` · ổ còn trống ${String(noi2.trongGocGB).replace('.', ',')} GB` : ''}</span><button className="nut nho" onClick={() => goi('moThuMuc', { goc: true })}>Mở thư mục xuất</button></div>
      <div className="hang"><span className="mo">Chép bản xong ra</span><input value={oNoi} onChange={e => datONoi(e.target.value)} placeholder="~/Movies/TAKI Animate" /><button className="nut nho" disabled={oNoi === noi2.chep} onClick={async () => { const d = await goi('datNoiLuu', { duong: oNoi }); if (d) { datNoi2(d); datONoi(d.chep); } }}>Lưu chỗ này</button><button className="nut nho" onClick={() => goi('moThuMuc', {})}>Mở</button>{noi2.trongGB != null && <small className="mo">còn trống {String(noi2.trongGB).replace('.', ',')} GB</small>}</div>
      {noi2.trongGocGB != null && noi2.trongGocGB < 5 && <p className="loi nhoti">Ổ chứa bản xuất còn dưới 5 GB, xuất phim dài có thể hỏng giữa chừng.</p>}
    </div>}
    <h4>Phim dây chuyền đã xong <span className="tem">{ds.length}</span></h4>
    <div className="dsxuat">{ds.length ? ds.map(v => <TheViec key={v.id} v={v} />) : <p className="mo">Chưa có phim nào chạy xong dây chuyền.</p>}</div>
    <h4>Tệp MP4 khác đã xuất</h4>
    <div className="dstep">{tep.filter(t => !viecTep.has(t.tep)).map(t => <div key={t.tep}><span>{t.tep}</span><small className="mo">{t.mb} MB · {new Date(t.luc).toLocaleString('vi-VN')}</small><a className="nut nho" href={`/api/xuat?tep=${t.tep}&tai=1`}>Tải</a><button className="nut nho" title={`Chép vào ${noi2?.chep ?? ''}`} onClick={async () => { const d = await goi('chep', { tep: t.tep }); if (d) noi({ chu: `Đã chép ${t.tep} vào ${d.duong}.` }); }}>Chép ra thư mục</button></div>)}</div>
  </section>;
}
