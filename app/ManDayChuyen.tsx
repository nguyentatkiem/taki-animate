'use client';
import { NGUONG_PHIM, TIEU_CHI_PHIM } from '@/lib/cham-phim';
import { useCallback, useEffect, useState } from 'react';
import { kiemPhim, type TPhim } from '@/lib/schema';
import { KENH } from '@/lib/kenh';
import { CONG_THUC, dangKyCongThuc, type CongThuc } from '@/lib/mau-canh';
import { CHE_DO, phanTram, TEN_KIEU_CAU, TEN_TRANG_VIEC, TIEU_CHI, TRAM, TRAN_MAC_DINH, tramDo, type CheDo, type DongSoat, type Viec } from '@/lib/day-chuyen';
import { Chon, O, type Tin } from './ui';

interface SanPham {
  deTai: { chon: string | null; ds: { t: string; diem: number; lyDo: string; trung: string | null }[] } | null;
  nguon: { so: number; ten: string; url: string; mien: string; doan: string }[] | null;
  suKien: { suKien: { so: number; t: string; nguon: number[] }[]; loai: { t: string; lyDo: string }[]; mauThuan: string[] } | null;
  kichBan: { tho: { ten: string; canh: { nhip?: string; mau: string; ten: string; loi: [string, string, string][]; nguon?: number[] }[] }; tong: number; diem?: Record<string, number>; lan: { lan: number; tong: number; sua: string[]; lech: string[] }[] } | null;
  soatSuThat: DongSoat[] | null; soatHinh: { boCuc: string[]; mat: { canh: number; moTa: string }[]; nhanXet: string } | null;
  chamPhim: { lan: number; tong: number; diem: Record<string, number>; sua: { tc: string; canh?: number; viec: string }[]; nhanXet: string; ghiMay: string[] }[] | null;
  goi: { tieuDe: string; moTa: string; hashtag: string[]; chuAnhBia: string; tong: number; diem?: Record<string, number>; anhThat?: { canh: number; tieuDe: string; tacGia: string; giayPhep: string; trang: string }[] } | null; anhCanh: string[];
}
const TAB = [['nk', 'Nhật ký'], ['ng', 'Nguồn và sự kiện'], ['kb', 'Kịch bản'], ['st', 'Soát sự thật'], ['hv', 'Hình và video'], ['goi', 'Gói đăng bài']] as const;
const giay = (a?: number, b?: number) => (a && b ? `${Math.max(0, Math.round((b - a) / 1000))} giây` : '');
const gio = (t: number) => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const NUT_DUYET = { kb: 'Duyệt kịch bản, chạy tiếp', xuat: 'Duyệt, cho xuất MP4', buoc: 'Chạy trạm tiếp theo', cong: 'Cho qua cổng kiểm', tran: 'Nâng trần thêm 8 lần, chạy tiếp' } as const;
const MAU_TT = { cho: '', chay: ' cam', dung: ' cam', loi: ' do', xong: ' xanh', huy: '' } as const;

/** Màn Dây chuyền: đưa đề tài vào hàng chờ, 10 agent trạm làm lần lượt tới MP4 nháp và gói đăng bài, dừng ở cổng kiểm và điểm duyệt. */
export default function ManDayChuyen({ phim, layPhim, nhan, baoLoi, noi, chonId, datChonId }: {
  phim: TPhim; layPhim: () => TPhim; nhan: (p: TPhim) => void; baoLoi: (s: string) => void; noi: (t: Tin) => void; chonId: string; datChonId: (id: string) => void;
}) {
  const [ds, datDs] = useState<Viec[]>([]), [v, datV] = useState<Viec | null>(null), [sp, datSp] = useState<SanPham | null>(null), [tab, datTab] = useState<string>('nk');
  const [, datBanCT] = useState(0); // công thức riêng (sao chép từ video mẫu) nạp từ máy chủ
  useEffect(() => { fetch('/api/cong-thuc').then(r => r.json()).then((d: { ds?: { ma: string; ct: CongThuc }[] }) => { d.ds?.forEach(x => dangKyCongThuc(x.ma, x.ct)); datBanCT(k => k + 1); }).catch(() => {}); }, []);
  const [deTai, datDeTai] = useState(''), [goiY, datGoiY] = useState(''), [ma, datMa] = useState('kinhdoanh60'), [kenh, datKenh] = useState(''), [kho, datKho] = useState<string>(phim.kho), [cheDo, datCheDo] = useState<CheDo>('b'), [tran, datTran] = useState(TRAN_MAC_DINH), [gui, datGui] = useState(false), [lai, datLai] = useState(0);
  const tai = useCallback(async () => {
    try { const d = await fetch('/api/day-chuyen').then(r => r.json()); datDs(d.ds ?? []);
      const id = chonId || d.ds?.[0]?.id; if (!id) return; if (!chonId) datChonId(id);
      const x = await fetch(`/api/day-chuyen?id=${id}`).then(r => r.json()); if (x.viec) { datV(x.viec); datSp(x.sp); } } catch { /* máy chủ đang nạp lại */ }
  }, [chonId, datChonId]);
  const dangChay = ds.some(x => x.tt === 'chay' || x.tt === 'cho');
  useEffect(() => { tai(); const h = setInterval(tai, dangChay ? 2000 : 8000); return () => clearInterval(h); }, [tai, dangChay]);
  useEffect(() => { if (v) datLai(Math.max(0, tramDo(v))); }, [v?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const them = async () => { if (gui) return; datGui(true);
    try { const r = await fetch('/api/day-chuyen', { method: 'POST', body: JSON.stringify({ viec: 'them', deTai, goiY, ma, kenh: kenh || undefined, kho: kenh ? undefined : kho, cheDo, tran, phim: layPhim() }) }), d = await r.json();
      if (!r.ok) baoLoi((d.loi ?? ['Không thêm được']).join('; ')); else { datChonId(d.viec.id); datDeTai(''); noi({ chu: `Đã đưa vào hàng chờ: ${deTai.trim() || 'agent tự săn đề tài'}. Chế độ: ${CHE_DO[cheDo]}. Dây chuyền chạy cả khi bạn đóng trang, miễn máy chủ còn bật.` }); tai(); } }
    catch { baoLoi('Không nối được máy chủ'); } datGui(false); };
  const lenh = async (viec: string, them: object = {}) => { if (!v) return; const r = await fetch('/api/day-chuyen', { method: 'POST', body: JSON.stringify({ viec, id: v.id, ...them }) }), d = await r.json(); if (!r.ok) baoLoi((d.loi ?? ['Lỗi']).join('; ')); else tai(); };
  const moVaoStudio = async () => { if (!v) return; const d = await fetch(`/api/day-chuyen?id=${v.id}&tep=phim.json`).then(r => r.json()); const k = kiemPhim(d); if (!k.ok) { baoLoi('Phim của dây chuyền chưa có hoặc không hợp lệ'); return; } nhan(k.phim); noi({ chu: `Đã mở "${k.phim.ten}" vào Studio. Phim đang mở trước đó lấy lại được bằng Ctrl Z.` }); };

  const pt = v ? phanTram(v) : 0, i0 = v ? tramDo(v) : -1;
  return (<div className="mday">
    <div className="cot">
      <h3>Đưa đề tài vào hàng chờ</h3>
      <textarea rows={3} value={deTai} placeholder="Đề tài phim. Để trống thì agent tự săn 10 đề tài và chọn cái tốt nhất" onChange={e => datDeTai(e.target.value)} />
      {!deTai.trim() && <input type="text" style={{ marginTop: 6 }} value={goiY} placeholder="Hướng kênh để agent săn, ví dụ: bài học cho chủ shop mỹ phẩm" onChange={e => datGoiY(e.target.value)} />}
      <div style={{ marginTop: 8 }}>
        <O nhan="Kênh"><Chon gt={kenh} ds={[['', 'Không theo kênh'], ...Object.entries(KENH).map(([k, x]) => [k, x.ten] as [string, string])]} doi={v => { datKenh(v); if (v) datMa(KENH[v].congThuc); }} /></O>
        <O nhan="Công thức"><Chon gt={ma} ds={Object.entries(CONG_THUC).map(([k, x]) => [k, x.ten])} doi={v => { datMa(v); datKenh(''); }} /></O>
        <O nhan="Khổ"><Chon gt={kho} ds={[['16:9', '16:9 ngang'], ['9:16', '9:16 dọc'], ['1:1', '1:1 vuông']]} doi={datKho} /></O>
        <O nhan="Chế độ"><Chon gt={cheDo} ds={Object.entries(CHE_DO) as [string, string][]} doi={x => datCheDo(x as CheDo)} /></O>
        <O nhan={`Trần ${tran} lần gọi AI`}><input type="range" min={10} max={60} value={tran} onChange={e => datTran(Number(e.target.value))} /></O>
      </div>
      <button className="nut chinh" style={{ width: '100%' }} disabled={gui} onClick={them}>Đưa vào hàng chờ</button>
      <p className="mo nhoti">Đoàn diễn viên và phong cách lấy từ phim đang mở. Chạy đêm thì chọn chế độ tự động hết. Không bao giờ tự đăng: trạm cuối chỉ đóng gói.</p>
      <h3 style={{ marginTop: 12 }}>Hàng chờ <span className="tem">{ds.length}</span></h3>
      {ds.map(x => <div key={x.id} className={'theke' + (x.id === v?.id ? ' chon' : '')} onClick={() => datChonId(x.id)}>
        <b>{x.kq.ten || x.deTai || 'Agent đang săn đề tài'}</b>
        <small><span className={'tem' + MAU_TT[x.tt]}>{TEN_TRANG_VIEC[x.tt]}{x.tt === 'chay' || x.tt === 'cho' || x.tt === 'dung' ? ` ${phanTram(x)}%` : ''}</span> {CONG_THUC[x.ma]?.ten} · {new Date(x.tao).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</small>
      </div>)}
      {!ds.length && <p className="mo nhoti">Chưa có việc nào.</p>}
    </div>
    {!v ? <div className="cot"><p className="mo">Đưa một đề tài vào hàng chờ để bắt đầu.</p></div> : <div className="cot dcgiua">
      <div className="hang"><h3 style={{ margin: 0, flex: 1 }}>{v.kq.ten || v.deTai || 'Agent đang săn đề tài'}</h3><span className={'tem' + MAU_TT[v.tt]}>{TEN_TRANG_VIEC[v.tt]}</span></div>
      <div className="mo nhoti">{v.deTai && v.kq.ten ? `Đề tài: ${v.deTai} · ` : ''}{CONG_THUC[v.ma]?.ten} · khổ {v.kho} · {CHE_DO[v.cheDo]} · đã gọi AI {v.soLanAI}/{v.tran} lần</div>
      <div className="thanhdc"><div style={{ width: `${pt}%` }} /><span>{v.tt === 'chay' && v.tienDo ? `ĐANG CHẠY Trạm ${v.tienDo.tram + 1}: ${v.tienDo.chu}` : v.tt === 'xong' ? 'XONG' : v.tt === 'dung' ? 'CHỜ BẠN' : v.tt === 'cho' ? 'ĐANG XẾP HÀNG' : TEN_TRANG_VIEC[v.tt].toUpperCase()} · {pt}%</span></div>
      {(v.tt === 'dung' || v.tt === 'loi') && <div className={'baodc' + (v.tt === 'loi' ? ' do' : '')}>{v.lyDo}</div>}
      <div className="hang" style={{ flexWrap: 'wrap' }}>
        {v.tt === 'dung' && v.choDuyet && <button className="nut chinh" onClick={() => lenh('duyet')}>{NUT_DUYET[v.choDuyet]}</button>}
        {v.tt !== 'chay' && v.tt !== 'huy' && <><select style={{ width: 'auto' }} value={lai} onChange={e => datLai(Number(e.target.value))}>{TRAM.map((t, i) => <option key={i} value={i}>Từ trạm {i + 1}: {t.ten}</option>)}</select><button className="nut" onClick={() => lenh('chayLai', { tram: lai })}>Chạy lại</button></>}
        {v.tt !== 'xong' && v.tt !== 'huy' && <button className="nut" onClick={() => lenh('huy')}>Hủy việc</button>}
        {v.tram[4].tt === 'xong' && <button className="nut" onClick={moVaoStudio}>Mở phim vào Studio</button>}
      </div>
      <div className="tramdc">{TRAM.map((t, i) => { const s = v.tram[i]; return <div key={i} className={'tdc ' + s.tt + (i === i0 && v.tt !== 'xong' ? ' dang' : '')} title={`${t.agent}. Ra: ${t.ra}. Cổng kiểm: ${t.cong}`}>
        <b>{i + 1}. {t.ten}</b><small>{s.tt === 'xong' ? (s.cong?.dat === false ? 'cho qua' : 'xong') : s.tt === 'bo' ? 'bỏ qua' : s.tt === 'chay' ? 'đang chạy' : s.tt === 'loi' ? 'lỗi' : 'chưa'}{s.soAI ? ` · ${s.soAI} AI` : ''}{s.kt && s.bd ? ` · ${giay(s.bd, s.kt)}` : ''}</small>
        {s.tom && <small className="tomdc">{s.tom}</small>}
        {s.cong && <small className={s.cong.dat ? 'xanhc' : 'doc'}>{s.cong.dat ? 'Đạt: ' : 'Chưa đạt: '}{s.cong.chu}</small>}
      </div>; })}</div>
      <div className="doan" style={{ margin: '8px 0' }}>{TAB.map(([k, t]) => <button key={k} className={tab === k ? 'chon' : ''} onClick={() => datTab(k)}>{t}</button>)}</div>
      {tab === 'nk' && <div className="nkdc">{[...v.nhatKy].reverse().map((d, i) => <div key={i} className={d.loai ?? ''}><span className="mo">{gio(d.luc)}{d.tram >= 0 ? ` · Trạm ${d.tram + 1}` : ''}</span> {d.chu}</div>)}</div>}
      {tab === 'ng' && <div>
        {sp?.deTai?.ds.length ? <><h4>Đề tài agent săn</h4><table className="bangdc"><tbody>{sp.deTai.ds.map((d, i) => <tr key={i} className={d.t === sp.deTai!.chon ? 'chon' : ''}><td>{d.diem}</td><td>{d.t}<small className="mo"> {d.trung ? `trùng "${d.trung}"` : d.lyDo}</small></td></tr>)}</tbody></table></> : null}
        <h4>Trang nguồn</h4>{sp?.nguon?.length ? <ol className="nguondc">{sp.nguon.map(n => <li key={n.so}><a href={n.url} target="_blank" rel="noreferrer">{n.ten}</a> <span className="mo">{n.mien}</span></li>)}</ol> : <p className="mo">Chưa có.</p>}
        <h4>Bảng sự kiện {sp?.suKien && <span className="tem xanh">{sp.suKien.suKien.length} dòng có nguồn</span>} {sp?.suKien?.loai.length ? <span className="tem cam">loại {sp.suKien.loai.length}</span> : null}</h4>
        {sp?.suKien && <table className="bangdc"><tbody>{sp.suKien.suKien.map(s => <tr key={s.so}><td>{s.so}</td><td>{s.t}</td><td className="mo">[{s.nguon.join(', ')}]</td></tr>)}{sp.suKien.loai.map((s, i) => <tr key={'l' + i} className="bo"><td>×</td><td>{s.t}</td><td className="mo">{s.lyDo}</td></tr>)}</tbody></table>}
        {sp?.suKien?.mauThuan.map((m, i) => <p key={i} className="baodc">Nguồn mâu thuẫn: {m}</p>)}
      </div>}
      {tab === 'kb' && (sp?.kichBan ? <div>
        <div className="hang" style={{ flexWrap: 'wrap' }}><b>{sp.kichBan.tho.ten}</b><span className={'tem' + (sp.kichBan.tong >= 85 ? ' xanh' : ' cam')}>{sp.kichBan.tong}/100</span>{sp.kichBan.diem && Object.entries(TIEU_CHI).map(([k, t]) => <span key={k} className="tem">{t} {sp.kichBan!.diem![k]}</span>)}</div>
        <p className="mo nhoti">Các lần viết: {sp.kichBan.lan.map(l => `bản ${l.lan}: ${l.tong}/100${l.lech.length ? ` (lệch ${l.lech.length})` : ''}`).join(' · ')}</p>
        {sp.kichBan.lan.at(-1)?.sua.length ? <p className="mo nhoti">Giám khảo góp ý lần cuối: {sp.kichBan.lan.at(-1)!.sua.join('; ')}</p> : null}
        <table className="bangdc"><tbody>{sp.kichBan.tho.canh.map((c, i) => <tr key={i}><td>{i + 1}</td><td><small className="mo">{c.nhip} · {c.mau}{c.nguon?.length ? ` · dòng ${c.nguon.join(', ')}` : ''}</small><br />{c.loi.map((l, j) => <span key={j}>{l[2]}<br /></span>)}</td></tr>)}</tbody></table>
      </div> : <p className="mo">Chưa tới trạm Biên kịch.</p>)}
      {tab === 'st' && (sp?.soatSuThat ? <table className="bangdc"><tbody>{sp.soatSuThat.map((d, i) => <tr key={i} className={d.kieu === 'thieu' || d.kieu === 'sai' ? 'bo' : ''}><td>{d.canh}.{d.cau}</td><td>{d.chu}<br /><small className="mo">{d.ghi}</small></td><td><span className={'tem' + (d.kieu === 'nguon' ? ' xanh' : d.kieu === 'thieu' || d.kieu === 'sai' ? ' do' : '')}>{TEN_KIEU_CAU[d.kieu]}</span>{d.suKien.length ? <small className="mo"> dòng {d.suKien.join(', ')}</small> : null}</td></tr>)}</tbody></table> : <p className="mo">Chưa tới trạm Soát sự thật.</p>)}
      {tab === 'hv' && <div>
        {v.kq.mp4 ? <video className="viddc" src={`/api/xuat?tep=${v.kq.mp4}`} controls preload="metadata" /> : <p className="mo">Chưa xuất MP4.</p>}
        {v.kq.mp4 && <a className="nut" href={`/api/xuat?tep=${v.kq.mp4}&tai=1`} download={v.kq.mp4}>Tải MP4 về máy</a>}
        {v.kq.mp4Doc && <><h4>Bản Shorts 9:16</h4><video className="viddc doc" src={`/api/xuat?tep=${v.kq.mp4Doc}`} controls preload="metadata" /><a className="nut" href={`/api/xuat?tep=${v.kq.mp4Doc}&tai=1`} download={v.kq.mp4Doc}>Tải bản Shorts về máy</a></>}
        {sp?.chamPhim?.length ? (() => { const k = sp.chamPhim[sp.chamPhim.length - 1]; return <><h4>Chấm cả phim <span className={`tem ${k.tong >= NGUONG_PHIM ? 'xanh' : 'cam'}`}>{k.tong}/100</span>{sp.chamPhim.length > 1 ? <span className="mo nhoti"> · {sp.chamPhim.map(x => x.tong).join(' → ')}</span> : null}</h4>
          <div className="diemtc">{Object.entries(TIEU_CHI_PHIM).map(([t, tc]) => <div key={t} title={tc.mo}><span>{tc.ten}</span><i style={{ width: `${Math.round((k.diem[t] ?? 0) / tc.toi * 100)}%` }} /><b>{k.diem[t] ?? 0}/{tc.toi}</b></div>)}</div>
          {k.nhanXet ? <p className="nhoti">{k.nhanXet}</p> : null}{k.sua.map((x, i) => <p key={i} className="nhoti mo">{TIEU_CHI_PHIM[x.tc]?.ten ?? x.tc}{x.canh ? `, cảnh ${x.canh}` : ''}: {x.viec}</p>)}{k.ghiMay.length ? <p className="nhoti mo">Máy đo: {k.ghiMay.join('; ')}</p> : null}</>; })() : null}
        {sp?.soatHinh && <><h4>Model nhìn ảnh soát {sp.soatHinh.mat.length ? <span className="tem cam">{sp.soatHinh.mat.length} chỗ</span> : <span className="tem xanh">sạch</span>}</h4>{sp.soatHinh.mat.map((m, i) => <p key={i} className="nhoti">Cảnh {m.canh}: {m.moTa}</p>)}<p className="mo nhoti">{sp.soatHinh.nhanXet}</p></>}
        <div className="anhdc">{sp?.anhCanh.map(a => <figure key={a}><img src={`/api/day-chuyen?id=${v.id}&anh=${a}&t=${v.tram[8].kt ?? 0}`} alt={a} /><figcaption>Cảnh {Number(a.slice(5, 7))}</figcaption></figure>)}</div>
      </div>}
      {tab === 'goi' && (sp?.goi ? <div className="goidc">
        <div className="hang"><span className={'tem' + (sp.goi.tong >= 70 ? ' xanh' : ' cam')}>{sp.goi.tong}/100 thang TAKI</span>{sp.goi.diem && Object.entries(TIEU_CHI).map(([k, t]) => <span key={k} className="tem">{t} {sp.goi!.diem![k]}</span>)}</div>
        <img src={`/api/day-chuyen?id=${v.id}&anh=anh-bia.png&t=${v.tram[9].kt ?? 0}`} alt="Ảnh bìa" />
        <h4>Tiêu đề</h4><p><b>{sp.goi.tieuDe}</b></p><h4>Mô tả</h4><p style={{ whiteSpace: 'pre-wrap' }}>{sp.goi.moTa}</p><h4>Hashtag</h4><p>{sp.goi.hashtag.join(' ')}</p>
        {!!sp.goi.anhThat?.length && <><h4>Ảnh thật, ghi công khi đăng</h4>{sp.goi.anhThat.map(a => <p key={a.canh} className="nhoti">Cảnh {a.canh}: {a.tieuDe}, {a.tacGia}, {a.giayPhep}, <a href={a.trang} target="_blank" rel="noreferrer">trang gốc</a></p>)}</>}
        <button className="nut" onClick={() => navigator.clipboard.writeText(`${sp.goi!.tieuDe}\n\n${sp.goi!.moTa}\n\n${sp.goi!.hashtag.join(' ')}`).then(() => noi({ chu: 'Đã chép gói đăng bài. Phần mềm không tự đăng, bạn dán vào nền tảng và tự bấm đăng.' }))}>Chép tiêu đề, mô tả, hashtag</button>
      </div> : <p className="mo">Chưa tới trạm Đóng gói.</p>)}
    </div>}
  </div>);
}
