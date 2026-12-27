'use client';
// Màn Template phim: kéo một tập phim (tệp phim .json hoặc video) vào là giải mã thành template; nạp template từ repo GitHub có giấy phép mở;
// mở template thành phim khung, hoặc cho Biên kịch viết phim mới theo đúng khung đó.
import { useCallback, useEffect, useRef, useState } from 'react';
import { KHO, TEN_KIEU_NV } from '@/lib/kho';
import { MAU_CANH } from '@/lib/mau-canh';
import type { TLenh } from '@/lib/ops';
import { HINH_DONG } from '@/lib/hinh-dong';
import type { TPhim } from '@/lib/schema';
import { tongGiayTpl, type TTemplate } from '@/lib/template';
import KhoYouTube from './KhoYouTube';
import KhoHinhDong from './KhoHinhDong';
import ManGiaiMaSau from './ManGiaiMaSau';
import { so, type Tin } from './ui';

type Luu = { ma: string; tpl: TTemplate };
const MAU_NHOM: Record<string, string> = { 'Mở và đóng': '#F97316', 'Người': '#2563EB', 'Thông tin': '#059669', 'Giải mã': '#7C3AED', 'Dẫn chứng': '#0891B2', 'Kinh doanh': '#D97706', 'Danh sách': '#DB2777' };
const mauCua = (m: string) => MAU_NHOM[MAU_CANH[m]?.nhom ?? ''] ?? '#64748B';
const TEN_NGUON: Record<string, string> = { phim: 'Tập phim', video: 'Video', repo: 'Repo', hinh: 'Hình động' };
/** Repo đã soát giấy phép ngày 20/12/2026. duoc: nạp tự động được. */
const GOI_Y_REPO: { url: string; gp: string; duoc: boolean; mo: string }[] = [
  { url: 'heygen-com/hyperframes', gp: 'Apache-2.0', duoc: true, mo: 'Ví dụ phim nhiều cảnh (registry/examples), kèm 213 khối cảnh để tham khảo' },
  { url: 'mifi/editly', gp: 'MIT', duoc: true, mo: 'Ví dụ dựng phim khai báo bằng JSON5: cảnh, độ dài, chuyển cảnh, lớp chữ' },
  { url: 'heristop/leclap', gp: 'MIT', duoc: true, mo: 'Template JSON nhiều phần (sections): kinetic type, chia khung, số liệu' },
  { url: 'shotstack/shotstack-templates', gp: 'PolyForm Shield', duoc: false, mo: '222 template nhưng giấy phép cấm dùng cho sản phẩm cạnh tranh, không nạp' },
  { url: 'OpenMontageInc/OpenMontage', gp: 'AGPL-3.0', duoc: false, mo: 'Bắt mở mã toàn bộ phần mềm khi dùng lại, không nạp' },
  { url: 'RenderComp/free-remotion-templates', gp: 'MIT', duoc: false, mo: 'Template viết bằng mã Remotion, không có danh sách cảnh để bóc; chỉ tham khảo' },
];

export default function ManTemplate({ layPhim, nhan, noi, baoLoi, ...hd }: { layPhim: () => TPhim; nhan: (p: TPhim) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void; canh: number; datCanh: (i: number) => void; sua: (l: TLenh[]) => boolean; moDung: (i: number) => void; font: number }) {
  const [tab, datTab] = useState<'giaima' | 'hinh' | 'khung' | 'youtube'>('giaima');
  const [ds, datDs] = useState<Luu[]>([]), [chon, datChon] = useState(''), [cho, datCho] = useState(''), [keo, datKeo] = useState(false), [deTai, datDeTai] = useState(''), [url, datUrl] = useState(''), [kqRepo, datKqRepo] = useState<{ repo: string; giayPhep: string; duoc: boolean; lyDo: string; them: { ten: string }[]; boQua: string[] } | null>(null), [loc, datLoc] = useState('tat');
  const tepRef = useRef<HTMLInputElement>(null);
  const tai = useCallback((ma?: string) => fetch('/api/template').then(r => r.json()).then(d => { const x: Luu[] = d.ds ?? []; datDs(x); datChon(c => ma ?? (x.some(y => y.ma === c) ? c : x[0]?.ma ?? '')); }).catch(() => baoLoi('Không đọc được kho template')), [baoLoi]);
  useEffect(() => { tai(); }, [tai]);
  const bo = ds.filter(x => x.tpl.banDayDu);
  const maChon = tab === 'youtube' ? (bo.find(x => x.ma === chon) ?? bo[0])?.ma : chon;
  const t = ds.find(x => x.ma === maChon)?.tpl;

  const giaiMa = async (f: File | undefined) => {
    if (!f || cho) return; if (f.size > 300e6) { baoLoi('Tệp quá lớn, tối đa 300 MB'); return; }
    const laPhim = /\.json$/i.test(f.name); datCho(laPhim ? 'Đang giải mã tệp phim' : 'Đang cắt cảnh và cho agent nhìn từng cảnh, khoảng 1 đến 2 phút');
    try { const r = await fetch(`/api/template?viec=giaiMa&ten=${encodeURIComponent(f.name)}`, { method: 'POST', body: f }), d = await r.json();
      if (!d.ma) baoLoi((d.loi ?? ['Không giải mã được']).slice(0, 3).join('; '));
      else { await tai(d.ma); noi({ chu: `Đã giải mã "${f.name}" thành template "${d.tpl.ten}": ${d.tpl.canh.length} cảnh, ${so(tongGiayTpl(d.tpl))} giây, khổ ${d.tpl.kho}.${d.nhanXet ? ' ' + d.nhanXet : ''} Template chỉ giữ khung (cảnh, mẫu, độ dài, máy quay, phong cách), không giữ lời hay chữ của tập gốc.` }); }
    } catch (e) { baoLoi((e as Error).message); } datCho('');
  };
  const giaiMaDangMo = async () => { if (cho) return; datCho('Đang giải mã phim đang mở'); const p = layPhim();
    try { const d = await fetch('/api/template?viec=giaiMaPhim', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phim: p, ten: p.ten }) }).then(r => r.json());
      if (d.ma) { await tai(d.ma); noi({ chu: `Đã giải mã phim đang mở "${p.ten}" thành template: ${d.tpl.canh.length} cảnh.` }); } else baoLoi((d.loi ?? ['Không giải mã được']).join('; '));
    } catch (e) { baoLoi((e as Error).message); } datCho(''); };
  const napRepo = async (u = url) => { if (!u.trim() || cho) return; datCho('Đang đọc repo trên GitHub'); datKqRepo(null);
    try { const d = await fetch('/api/template?viec=repo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: u }) }).then(r => r.json());
      if (d.loi) baoLoi(d.loi.join('; ')); else { datKqRepo(d); await tai(); if (d.them.length) noi({ chu: `Đã nạp ${d.them.length} template từ ${d.repo} (${d.giayPhep}). Mỗi template ghi nguồn và giấy phép; khi đăng phim dựng từ template này nên ghi công repo gốc.` }); }
    } catch (e) { baoLoi((e as Error).message); } datCho(''); };
  const moKhung = async (giuDoan: boolean, ma = maChon) => { if (!t || cho) return; datCho('Đang mở khung');
    try { const d = await fetch('/api/template?viec=khung', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ma, phim: layPhim(), giuDoan }) }).then(r => r.json());
      if (d.phim) { nhan(d.phim); noi({ chu: `Đã mở template "${d.phim.ten}" thành phim khung ${d.phim.canh.length} cảnh ở màn Dựng phim. Lời và chữ trong ngoặc vuông là ô chờ điền: sửa tay hoặc nhờ agent viết.` }); } else baoLoi((d.loi ?? ['Không mở được']).join('; '));
    } catch (e) { baoLoi((e as Error).message); } datCho(''); };
  const dung = async () => { if (!t || cho || !deTai.trim()) return; datCho(t.banDayDu ? 'Đang viết lần lượt từng nhóm cảnh…' : 'Biên kịch đang viết theo template, khoảng 1 đến 3 phút');
    try { const d = await fetch('/api/template?viec=dung', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ma: maChon, phim: layPhim(), deTai }) }).then(r => r.json());
      if (d.phim) { nhan(d.phim); noi({ chu: `Đã viết "${d.phim.ten}" theo template "${t.ten}": ${d.soCanh} cảnh (template ${d.soCanhTpl} cảnh, ${d.khopMau} cảnh đúng mẫu), ${so(d.dai)} giây, ${d.lan} lần viết, ${d.giay} giây.${d.lech?.length ? ' Còn lệch: ' + d.lech.slice(0, 3).join('; ') : ''}` }); }
      else baoLoi((d.loi ?? ['Biên kịch không viết được']).slice(0, 3).join('; '));
    } catch (e) { baoLoi((e as Error).message); } datCho(''); };
  const xoa = async () => { if (!t || !confirm(`Xóa template "${t.ten}"?`)) return; await fetch(`/api/template?ma=${chon}`, { method: 'DELETE' }); datChon(''); tai(); };
  const doiTen = async () => { if (!t) return; const ten = prompt('Tên template', t.ten); if (!ten?.trim()) return; await fetch('/api/template?viec=doiTen', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ma: chon, ten }) }); tai(chon); };

  const hien = ds.filter(x => loc === 'tat' || x.tpl.nguon.loai === loc);
  const doiTab = <div className="tabkho" role="tablist">
    <button role="tab" aria-selected={tab === 'giaima'} className={tab === 'giaima' ? 'chon' : ''} onClick={() => datTab('giaima')}><b>Giải mã Video Sâu</b><small>Dán YouTube · tái dựng 80–90% · đóng 5 gói</small></button>
    <button role="tab" aria-selected={tab === 'youtube'} className={tab === 'youtube' ? 'chon' : ''} onClick={() => datTab('youtube')}><b>YouTube · {bo.length} bộ mẫu</b><small>Nhân vật, phong cách và bản dựng</small></button>
    <button role="tab" aria-selected={tab === 'hinh'} className={tab === 'hinh' ? 'chon' : ''} onClick={() => datTab('hinh')}><b>Hình động mẫu</b><small>{Object.keys(HINH_DONG).length} hình, thêm thẳng vào phim đang mở</small></button>
    <button role="tab" aria-selected={tab === 'khung'} className={tab === 'khung' ? 'chon' : ''} onClick={() => datTab('khung')}><b>Khung phim</b><small>{ds.length} khung cả tập, kéo phim vào để giải mã thêm</small></button>
  </div>;
  if (tab === 'giaima') return <section className="mkenh mtpl">{doiTab}<ManGiaiMaSau layPhim={layPhim} nhan={nhan} noi={noi} baoLoi={baoLoi} /></section>;
  if (tab === 'youtube') return <section className="mkenh mtpl">{doiTab}
    <KhoYouTube ds={ds} chon={chon} doi={datChon} khoa={!!cho} actions={ngan => <>
      <div className="yt-controls">
        <button className="nut chinh" disabled={!!cho} onClick={() => moKhung(false)}>Dùng bản đầy đủ</button>
        {ngan && <button className="nut" disabled={!!cho} onClick={() => moKhung(false, ngan.ma)}>Bản ngắn · {so(tongGiayTpl(ngan.tpl))} giây</button>}
      </div>
      <details><summary>Viết theo đề tài mới bằng AI</summary>
        <p>Giữ dàn vai và thời lượng. Phim dài cần nhiều lượt viết và có thể mất vài phút.</p>
        <input type="text" value={deTai} maxLength={400} placeholder="Nhập đề tài của bạn" onChange={e => datDeTai(e.target.value)} />
        <button className="nut dam" disabled={!!cho || !deTai.trim()} onClick={dung}>Viết theo mẫu</button>
      </details>
      {cho && <p role="status">{cho}</p>}
    </>} />
  </section>;
  if (tab === 'hinh') return <section className="mkenh mtpl mhd">{doiTab}<KhoHinhDong layPhim={layPhim} nhan={nhan} noi={noi} baoLoi={baoLoi} {...hd} /></section>;
  return <section className="mkenh mtpl">{doiTab}
    <div className={'tha' + (keo ? ' dang' : '') + (cho ? ' cho' : '')} onDragOver={e => { e.preventDefault(); datKeo(true); }} onDragLeave={() => datKeo(false)} onDrop={e => { e.preventDefault(); datKeo(false); giaiMa(e.dataTransfer.files?.[0]); }} onClick={() => !cho && tepRef.current?.click()} role="button" tabIndex={0}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M4 15v5h16v-5" /></svg>
      <div><b>{cho || 'Kéo một tập phim vào đây để giải mã thành template'}</b>
        <small>{cho ? 'Đừng đóng màn này' : 'Tệp phim của xưởng (.json) giải mã ngay. Video (MP4, MOV, WebM tới 300 MB) thì agent cắt cảnh và nhìn từng cảnh. Chỉ giữ khung, không giữ lời, chữ, nhân vật của tập gốc.'}</small></div>
      <input ref={tepRef} type="file" accept=".json,application/json,video/*" hidden onChange={e => { giaiMa(e.target.files?.[0]); e.target.value = ''; }} />
      <button className="nut" disabled={!!cho} onClick={e => { e.stopPropagation(); giaiMaDangMo(); }}>Giải mã phim đang mở</button>
    </div>
    <div className="dskenh">
      <div className="doan locnguon">{[['tat', 'Tất cả'], ['phim', 'Tập phim'], ['video', 'Video'], ['repo', 'Repo']].map(([k, ten]) => <button key={k} className={loc === k ? 'chon' : ''} onClick={() => datLoc(k)}>{ten} {k === 'tat' ? ds.length : ds.filter(x => x.tpl.nguon.loai === k).length}</button>)}</div>
      {hien.map(({ ma, tpl }) => <button key={ma} className={'thekenh' + (ma === chon ? ' chon' : '')} onClick={() => datChon(ma)}>
        <b>{tpl.ten}</b>
        {tpl.nguon.loai === 'video' && tpl.nguon.tacGia && <small>{tpl.nguon.tacGia}</small>}
        <small>{tpl.canh.length} cảnh · {so(tongGiayTpl(tpl))} giây · {tpl.kho}</small>
        <Dai tpl={tpl} />
        <span className="hang"><span className={'tem ' + (tpl.nguon.loai === 'repo' ? 'xanh' : tpl.nguon.loai === 'video' ? 'cam' : '')}>{TEN_NGUON[tpl.nguon.loai]}{tpl.nguon.giayPhep ? ` · ${tpl.nguon.giayPhep}` : ''}</span></span>
      </button>)}
      {!hien.length && <p className="mo nhoti">Chưa có template. Kéo một tập phim vào ô trên, hoặc nạp từ repo ở dưới.</p>}
    </div>
    <div className="khung cot">
      {t ? <>
        <div className="hang dautpl"><h3>{t.ten}</h3><button className="nut nho" onClick={doiTen}>Đổi tên</button><button className="nut nho" onClick={xoa}>Xóa</button></div>
        <p className="mo nhoti">{t.mo}</p>
        <div className="bangkenh">
          <span>Nguồn</span><span>{TEN_NGUON[t.nguon.loai]}: {t.nguon.url ? <a href={t.nguon.url} target="_blank" rel="noreferrer">{t.nguon.loai === 'video' ? t.nguon.tacGia || t.nguon.ten : [t.nguon.repo, t.nguon.duong].filter(Boolean).join('/') || t.nguon.ten}</a> : t.nguon.ten}{t.nguon.giayPhep ? ` · giấy phép ${t.nguon.giayPhep}` : ''}</span>
          <span>Khung</span><span>{t.canh.length} cảnh, {so(tongGiayTpl(t))} giây, khổ {t.kho}, {[...new Set(t.canh.map(c => c.phan))].length} phần</span>
          <span>Chất liệu</span><span>{KHO.goi.find(g => g.k === t.goi)?.ten ?? t.goi} · người kiểu {TEN_KIEU_NV[t.kieuNV] ?? t.kieuNV} · {t.vai.length} vai: {t.vai.map(v => v.vaiTro).join(', ')}</span>
          {t.ghiChu && <><span>Nhận xét</span><span>{t.ghiChu}</span></>}
        </div>
        <Dai tpl={t} to />
        {t.nguon.loai === 'video' && !t.nguon.url && <img key={chon} className="bangtpl" src={`/api/template?anh=${chon}`} alt="Bảng khung hình của tập đã giải mã" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
        <h4>Dựng phim mới theo template</h4>
        <div className="hang"><input type="text" value={deTai} onChange={e => datDeTai(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') dung(); }} placeholder="Đề tài mới, ví dụ: vì sao tiệm bánh mì đông khách mà không dư tiền" maxLength={400} />
          <button className="nut chinh" disabled={!!cho || !deTai.trim()} onClick={dung}>Viết theo template</button></div>
        <div className="hang"><button className="nut" disabled={!!cho} onClick={() => moKhung(false)}>Mở khung trống</button><button className="nut" disabled={!!cho} onClick={() => moKhung(true)} title="Dùng đoàn diễn viên của phim đang mở thay cho vai của template">Mở khung, giữ đoàn diễn viên</button></div>
        <p className="mo nhoti">Viết theo template: Biên kịch viết nội dung mới đúng thứ tự cảnh và mẫu cảnh, rồi xưởng chép khổ, phong cách, máy quay, chuyển cảnh. Mở khung: không gọi AI, lời và chữ là ô chờ điền.</p>
        <h4>Các cảnh</h4>
        <div className="bangtplc"><div className="dau"><span>#</span><span>Phần</span><span>Mẫu cảnh</span><span>Giây</span><span>Người</span><span>Máy quay</span></div>
          {t.canh.map((c, i) => <div key={i}><span>{i + 1}</span><span>{c.phan}</span><span><i className="cham" style={{ background: mauCua(c.mau) }} />{c.mau}</span><span>{so(c.dai)}</span><span>{c.soNguoi}{c.nguoiNoi.length ? ` · nói: ${c.nguoiNoi.map(n => t.vai[n]?.vaiTro ?? '').join(', ')}` : ''}</span><span>{c.cam ?? ''}</span></div>)}
        </div>
      </> : <p className="mo">Chọn một template ở cột trái.</p>}
      <h4>Nạp template từ repo GitHub</h4>
      <p className="mo nhoti">Chỉ đọc danh sách cảnh, độ dài, khổ của các ví dụ trong repo; không tải mã hay hình về. Chỉ nhận repo có giấy phép MIT, Apache-2.0, BSD, ISC, CC0. Hiện đọc được định dạng HyperFrames, editly (JSON5), leclap và tệp phim của xưởng.</p>
      <div className="hang"><input type="text" value={url} onChange={e => datUrl(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') napRepo(); }} placeholder="github.com/chủ/tên-repo" /><button className="nut chinh" disabled={!!cho || !url.trim()} onClick={() => napRepo()}>Nạp</button></div>
      {kqRepo && <div className={'kqrepo' + (kqRepo.duoc ? '' : ' khong')}><b>{kqRepo.repo} · {kqRepo.giayPhep}</b><small>{kqRepo.lyDo}</small>
        {kqRepo.duoc && <small>Thêm {kqRepo.them.length} template{kqRepo.them.length ? ': ' + kqRepo.them.map(x => x.ten).join('; ') : ''}. Bỏ qua {kqRepo.boQua.length} tệp.</small>}</div>}
      <div className="goiyrepo">{GOI_Y_REPO.map(r => <div key={r.url} className={r.duoc ? '' : 'khong'}><span><b>{r.url}</b><small>{r.gp} · {r.mo}</small></span>{r.duoc ? <button className="nut nho" disabled={!!cho} onClick={() => { datUrl(r.url); napRepo(r.url); }}>Nạp</button> : <a className="nut nho" href={`https://github.com/${r.url}`} target="_blank" rel="noreferrer">Xem</a>}</div>)}</div>
    </div>
  </section>;
}

/** Dải cảnh: mỗi cảnh một ô rộng theo độ dài, màu theo nhóm mẫu cảnh. */
function Dai({ tpl, to }: { tpl: TTemplate; to?: boolean }) {
  const tong = tongGiayTpl(tpl) || 1;
  return <span className={'daitpl' + (to ? ' to' : '')}>{tpl.canh.map((c, i) => <i key={i} style={{ flexGrow: c.dai / tong, background: mauCua(c.mau) }} title={`${i + 1}. ${c.mau} · ${so(c.dai)} giây · ${c.phan}`} />)}</span>;
}
