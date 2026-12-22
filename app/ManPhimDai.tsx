'use client';
// Màn Phim dài: bảng quy trình 8 trạm có token thật của từng trạm, lưới duyệt từng cảnh theo chương, khung chi tiết để góp ý hoặc sửa tay.
import { useCallback, useEffect, useState } from 'react';
import { KHO, TEN_KIEU_NV } from '@/lib/kho';
import { demDuyet, KIEU_DAI, quaCong, TRAM_DAI, type DuAnDai } from '@/lib/phim-dai';
import type { TPhim } from '@/lib/schema';
import type { Tin } from './ui';

interface Tom { id: string; ten: string; tt: DuAnDai['tt']; chu: string; phut: number; dai?: number; tong: number; ung: number }
interface ChiTiet { d: DuAnDai; anh: Record<string, string>; dangChay: boolean }
const MO_TRAM = ['Tìm nguồn, rút bảng sự kiện', 'Chia chương, lập đoàn vai', 'Mỗi chương một lần gọi', 'Máy soát, giám khảo nêu cảnh hỏng, chỉ vá cảnh đó', 'Máy vẽ, không tốn token', 'Ưng, góp ý hoặc sửa tay từng cảnh', 'Giọng chạy trên máy, không tốn token', 'Quay từng chương, chương cũ dùng lại'];
const nghin = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 1e4 ? 0 : 1).replace('.', ',')}k` : String(n));
const phutGiay = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export default function ManPhimDai({ layPhim, nhan, noi, baoLoi }: { layPhim: () => TPhim; nhan: (p: TPhim) => void; noi: (m: Tin) => void; baoLoi: (s: string) => void }) {
  const [ds, datDs] = useState<Tom[]>([]), [ma, datMa] = useState(''), [ct, datCt] = useState<ChiTiet | null>(null), [moi, datMoi] = useState(false), [canh, datCanh] = useState(''), [chu, datChu] = useState(''), [loiTay, datLoiTay] = useState<string[] | null>(null), [ban, datBan] = useState(false);
  const [f, datF] = useState({ deTai: '', kieu: 'khampha', phut: 5, kho: '16:9', goi: 'vien', kieuNV: 'deo', muc: 'can', duyetDan: true, giuDoan: false }), [dan, datDan] = useState<DuAnDai['chuong'] | null>(null);
  const taiDs = useCallback(async () => { const d = await fetch('/api/phim-dai').then(r => r.json()).catch(() => null); if (d?.ds) { datDs(d.ds); datMa(m => m || d.ds[0]?.id || ''); if (!d.ds.length) datMoi(true); } }, []);
  const taiCt = useCallback(async (id: string) => { if (!id) return; const r = await fetch(`/api/phim-dai?id=${id}`).then(x => x.json()).catch(() => null); if (r?.d) datCt(r); }, []);
  useEffect(() => { taiDs(); }, [taiDs]);
  useEffect(() => { datCt(null); datCanh(''); datDan(null); taiCt(ma); }, [ma, taiCt]);
  const chay = !!ct?.dangChay; useEffect(() => { if (!ma || !chay) return; const h = setInterval(() => taiCt(ma), 2500); return () => { clearInterval(h); taiDs(); }; }, [ma, chay, taiCt, taiDs]);
  const d = ct?.d.id === ma ? ct.d : null, het = d?.chuong.flatMap(c => c.canh) ?? [], c = het.find(x => x.id === canh), dem = d ? demDuyet(d) : null;
  useEffect(() => { if (d?.choDan && !dan) datDan(structuredClone(d.chuong)); if (!d?.choDan && dan) datDan(null); }, [d, dan]);
  const mo = (id: string) => { datCanh(id); datChu(het.find(x => x.id === id)?.gopY ?? ''); datLoiTay(null); };
  const lenh = async (viec: string, b: unknown = {}) => { if (ban) return false; datBan(true); try { const r = await fetch(`/api/phim-dai?viec=${viec}&id=${ma}`, { method: 'POST', body: JSON.stringify(b) }).then(x => x.json()); if (r.loi) { baoLoi(r.loi.join('; ')); return false; } if (r.d) datCt(r); return true; } catch (e) { baoLoi((e as Error).message); return false; } finally { datBan(false); } };
  const tao = async () => { if (!f.deTai.trim() || ban) return; datBan(true); try { const r = await fetch('/api/phim-dai?viec=tao', { method: 'POST', body: JSON.stringify({ ...f, dienVien: f.giuDoan ? layPhim().dienVien : undefined }) }).then(x => x.json()); if (r.id) { datMoi(false); await taiDs(); datMa(r.id); } else baoLoi((r.loi ?? ['Không tạo được']).join('; ')); } catch (e) { baoLoi((e as Error).message); } finally { datBan(false); } };
  const sang = (id: string) => { const i = het.findIndex(x => x.id === id), k = [...het.slice(i + 1), ...het.slice(0, i)].find(x => x.tt === 'moi'); if (k) mo(k.id); };
  const moDung = async () => { const p = await fetch(`/api/phim-dai?id=${ma}&phim=1`).then(r => r.json()); if (p.canh) { nhan(p); noi({ chu: `Đã mở bản sao "${p.ten}" ở màn Dựng phim, ${p.canh.length} cảnh dựng. Sửa ở đó không đổi bản trong màn Phim dài.` }); } else baoLoi((p.loi ?? ['Chưa mở được']).join('; ')); };
  const tong = d?.tok.reduce((a, t) => ({ lan: a.lan + (t?.lan ?? 0), vao: a.vao + (t?.vao ?? 0), nho: a.nho + (t?.nho ?? 0), ra: a.ra + (t?.ra ?? 0) }), { lan: 0, vao: 0, nho: 0, ra: 0 });
  const ttTram = (i: number) => !d ? '' : i === 5 ? (dem!.tong && dem!.ung === dem!.tong ? 'xong' : d.tram >= 5 ? 'cho' : '') : d.tt === 'xong' || i < d.tram ? 'xong' : i === d.tram ? (chay ? 'chay' : d.tt === 'loi' ? 'loi' : d.choDan ? 'cho' : '') : '';
  const TEN_TT: Record<string, string> = { xong: 'Xong', chay: 'Đang làm', loi: 'Dừng vì lỗi', cho: 'Chờ bạn', '': 'Chưa tới' };

  return <section className="mkenh mpd">
    <div className="pdtab">{ds.map(x => <button key={x.id} className={'nut' + (x.id === ma && !moi ? ' bat' : '')} onClick={() => { datMa(x.id); datMoi(false); }}>{x.ten.slice(0, 36)}{x.tong ? <span className={'tem ' + (x.ung === x.tong ? 'xanh' : 'cam')}>{x.ung}/{x.tong}</span> : null}</button>)}<button className={'nut' + (moi ? ' bat' : '')} onClick={() => datMoi(true)}>+ Phim dài mới</button></div>
    {moi ? <div className="cot pdmoi">
      <h3>Phim dài mới</h3>
      <textarea rows={3} value={f.deTai} onChange={e => datF({ ...f, deTai: e.target.value })} placeholder="Đề tài, ví dụ: vì sao ly trà sữa 25 nghìn mà quán vẫn lỗ" aria-label="Đề tài phim dài" />
      <div className="pdo">
        <label>Kiểu phim<select value={f.kieu} onChange={e => datF({ ...f, kieu: e.target.value })}>{Object.entries(KIEU_DAI).map(([k, v]) => <option key={k} value={k}>{v.ten}</option>)}</select></label>
        <label>Độ dài<select value={f.phut} onChange={e => datF({ ...f, phut: Number(e.target.value) })}>{[3, 5, 8, 10, 12, 15].map(n => <option key={n} value={n}>{n} phút</option>)}</select></label>
        <label>Khổ<select value={f.kho} onChange={e => datF({ ...f, kho: e.target.value })}><option>16:9</option><option>9:16</option><option>1:1</option></select></label>
        <label>Phong cách<select value={f.goi} onChange={e => datF({ ...f, goi: e.target.value })}>{KHO.goi.map(g => <option key={g.k} value={g.k}>{g.ten}</option>)}</select></label>
        <label>Kiểu vẽ người<select value={f.kieuNV} onChange={e => datF({ ...f, kieuNV: e.target.value })}>{Object.entries(TEN_KIEU_NV).map(([k, v]) => <option key={k} value={k}>{String(v)}</option>)}</select></label>
        <label>Mức chi token<select value={f.muc} onChange={e => datF({ ...f, muc: e.target.value })}><option value="can">Cân bằng: model Biên kịch viết</option><option value="tiet">Tiết kiệm: model nhỏ viết</option></select></label>
      </div>
      <p className="mo">Kiểu này: {KIEU_DAI[f.kieu as keyof typeof KIEU_DAI].mo}. {KIEU_DAI[f.kieu as keyof typeof KIEU_DAI].traCuu ? 'Có tra cứu nguồn trước khi viết.' : 'Phim hư cấu, không tra cứu.'}</p>
      <label className="hang"><input type="checkbox" checked={f.duyetDan} onChange={e => datF({ ...f, duyetDan: e.target.checked })} /> Dừng cho tôi duyệt dàn ý trước khi viết</label>
      <label className="hang"><input type="checkbox" checked={f.giuDoan} onChange={e => datF({ ...f, giuDoan: e.target.checked })} /> Dùng lại đoàn diễn viên của phim đang mở</label>
      <button className="nut chinh to" disabled={!f.deTai.trim() || ban} onClick={tao}>Bắt đầu làm phim</button>
    </div> : d ? <>
      <div className="pdquy" role="list" aria-label="Quy trình">{TRAM_DAI.map((t, i) => { const tt = ttTram(i), k = d.tok[i]; return <div key={t} role="listitem" className={'pdtram t-' + tt}><b>{i + 1}. {t}</b><small>{MO_TRAM[i]}</small><span><em>{TEN_TT[tt]}</em>{k?.lan ? <i title={`Đọc mới ${k.vao}, đọc lại từ bộ nhớ đệm ${k.nho}, viết ra ${k.ra} token`}>{k.lan} lượt · viết {nghin(k.ra)}</i> : null}</span></div>; })}</div>
      <div className="pdthanh cot"><div><b>{d.ten}</b><small className={d.tt === 'loi' ? 'pdloi' : 'mo'}>{d.chu}</small></div>
        <span className="mo">{tong!.lan} lượt AI · đọc mới {nghin(tong!.vao)} · đọc lại {nghin(tong!.nho)} · viết {nghin(tong!.ra)} token{d.diem !== undefined ? ` · kịch bản ${d.diem}/100${quaCong(d) ? '' : ', chưa qua cổng 85'}` : ''}{d.dai ? ` · ${phutGiay(d.dai)}` : ''}</span>
        <div className="hang">{chay ? <button className="nut" onClick={() => lenh('dung')}>Dừng</button> : <>
          {d.tt === 'loi' ? <button className="nut chinh" onClick={() => lenh('tiep')}>Chạy tiếp</button> : null}
          {dem!.sua ? <button className="nut chinh" onClick={() => lenh('guiSua')}>Gửi {dem!.sua} cảnh cho Biên kịch</button> : null}
          {d.tram >= 3 && d.diem !== undefined && !quaCong(d) ? <button className="nut" onClick={() => { if (confirm('Dựng lại dàn ý từ nguồn đã có? Các cảnh hiện tại sẽ bị thay.')) lenh('lamLaiDan'); }}>Làm lại dàn ý</button> : null}
          {d.tram >= 5 && d.diem !== undefined && !quaCong(d) ? <button className="nut" onClick={() => lenh('chamLai')}>Vá tiếp cho qua cổng 85</button> : null}
          {d.tram >= 5 ? <><select aria-label="Kiểu vẽ người" title="Đổi kiểu vẽ, không tốn lượt AI" disabled={ban || chay} value={d.kieuNV} onChange={e => lenh('kieuNV', { kieuNV: e.target.value })}>{Object.entries(TEN_KIEU_NV).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select><button className="nut" onClick={moDung}>Mở ở màn Dựng phim</button><button className={'nut' + (dem!.sua ? '' : ' chinh')} onClick={() => { if (dem!.ung === dem!.tong || confirm(`Còn ${dem!.tong - dem!.ung} cảnh bạn chưa ưng. Vẫn lồng tiếng và xuất?`)) lenh('xuat'); }}>{quaCong(d) ? 'Lồng tiếng và xuất' : 'Xuất bản nháp để xem'}</button></> : null}
          <button className="nut" onClick={async () => { if (confirm(`Xóa phim dài "${d.ten}"? Không lấy lại được. Tệp MP4 đã xuất vẫn còn.`) && await lenh('xoa')) { datMa(''); datCt(null); taiDs(); } }}>Xóa</button></>}</div></div>
      {d.ketCau && d.diem !== undefined && !quaCong(d) ? <p className="cot pdke"><b>Giám khảo góp ý kết cấu:</b> {d.ketCau}</p> : null}
      {d.mp4 ? <div className="cot pdvideo"><video controls preload="metadata" src={`/api/xuat?tep=${d.mp4}`} /><div><b>{d.nhap ? 'Bản nháp, kịch bản chưa qua cổng 85' : 'Phim đã xuất'}</b><small className="mo">{d.mp4}</small><a className="nut" href={`/api/xuat?tep=${d.mp4}&tai=1`}>Tải MP4</a><small className="mo">Chưa đăng lên đâu cả.</small></div></div> : null}
      {dan ? <div className="cot pddan"><h3>Dàn ý chờ bạn duyệt</h3><p className="mo">Sửa ở đây rẻ nhất: chưa tốn token viết cảnh nào.</p>
        {dan.map((x, i) => <div key={i} className="pdchuong"><b>{i + 1}</b><div><input type="text" aria-label={`Tên chương ${i + 1}`} value={x.ten} onChange={e => datDan(dan.map((y, j) => j === i ? { ...y, ten: e.target.value } : y))} /><textarea rows={3} aria-label={`Ý chương ${i + 1}`} value={x.y} onChange={e => datDan(dan.map((y, j) => j === i ? { ...y, y: e.target.value } : y))} /></div>
          <div><select aria-label={`Bối cảnh chương ${i + 1}`} value={x.bc} onChange={e => datDan(dan.map((y, j) => j === i ? { ...y, bc: e.target.value } : y))}>{Object.entries(KHO.boiCanh).map(([k, v]) => <option key={k} value={k}>{(v as { ten: string }).ten}</option>)}</select><label>Số cảnh <input type="number" min={4} max={16} value={x.so} onChange={e => datDan(dan.map((y, j) => j === i ? { ...y, so: Number(e.target.value) } : y))} /></label></div></div>)}
        <button className="nut chinh to" disabled={ban} onClick={() => lenh('duyetDan', { chuong: dan })}>Duyệt dàn ý, viết kịch bản</button></div> : null}
      {het.length ? <div className="pdhai"><div>{d.chuong.map((ch, i) => ch.canh.length ? <div key={i} className="pdnhom"><div className="hang"><h3>Chương {i + 1}: {ch.ten}</h3><span className="mo">{ch.canh.filter(x => x.tt === 'ung').length}/{ch.canh.length} đã ưng</span><button className="nut nho" disabled={ban || chay} onClick={() => lenh('ung', { ma: ch.canh.map(x => x.id) })}>Ưng cả chương</button><button className="nut nho" disabled={ban || chay || d.tram < 5} onClick={() => { const t = prompt('Tên chương', ch.ten); if (t?.trim() && t !== ch.ten) lenh('tenChuong', { so: i + 1, ten: t }); }}>Đổi tên</button></div>
          <div className="pdluoi">{ch.canh.map(x => <button key={x.id} className={`pdcanh c-${x.tt}${x.id === canh ? ' c-chon' : ''}`} onClick={() => mo(x.id)} aria-label={`Cảnh ${x.id.slice(1)}, ${x.tho.ten}`}>{ct!.anh[x.id] ? <img loading="lazy" alt="" src={`/api/phim-dai?id=${ma}&anh=${ct!.anh[x.id]}`} /> : <i>Chưa có hình</i>}<span><b>{x.id.slice(1)}</b><em>{x.tt === 'ung' ? 'Đã ưng' : x.tt === 'sua' ? 'Cần sửa' : x.canhBao ? 'Cần xem kỹ' : 'Chờ duyệt'}</em></span></button>)}</div></div> : null)}</div>
        <aside className="cot pdct">{c ? <><h3>Cảnh {c.id.slice(1)}: {c.tho.ten}</h3>{ct!.anh[c.id] ? <img alt={`Hình cảnh ${c.id.slice(1)}`} src={`/api/phim-dai?id=${ma}&anh=${ct!.anh[c.id]}`} /> : null}
          <small className="mo">{c.tho.mau} · viết lần {c.lan}</small>{c.canhBao ? <p className="pdloi">{c.canhBao.join('; ')}</p> : null}
          {c.tho.loi.map((l, j) => <p key={j}><b>{d.dienVien.find(x => x.id === l[0])?.ten ?? l[0]}</b>{loiTay ? <textarea rows={2} aria-label={`Lời câu ${j + 1}`} value={loiTay[j]} onChange={e => datLoiTay(loiTay.map((z, k) => k === j ? e.target.value : z))} /> : <span>{l[2].replace(/\*/g, '')}</span>}</p>)}
          {c.tho.nguon?.length ? <small className="mo">Nguồn: {c.tho.nguon.map(n => d.suKien.find(s => s.so === n)?.t).filter(Boolean).join(' · ')}</small> : null}
          <div className="hang"><button className="nut chinh" disabled={ban || chay} onClick={async () => { if (await lenh('ung', { ma: [c.id] })) sang(c.id); }}>Ưng, sang cảnh sau</button>{loiTay ? <><button className="nut" disabled={ban || chay} onClick={async () => { if (await lenh('suaLoi', { ma: c.id, loi: loiTay })) datLoiTay(null); }}>Lưu lời</button><button className="nut" onClick={() => datLoiTay(null)}>Thôi</button></> : <button className="nut" disabled={chay} onClick={() => datLoiTay(c.tho.loi.map(l => l[2]))}>Sửa tay lời</button>}</div>
          <textarea rows={3} value={chu} onChange={e => datChu(e.target.value)} placeholder="Góp ý cho Biên kịch, ví dụ: bớt số, thêm phản ứng của chủ quán" aria-label="Góp ý cho cảnh" />
          <button className="nut" disabled={ban || chay || !chu.trim()} onClick={async () => { if (await lenh('gopY', { ma: c.id, chu })) sang(c.id); }}>Ghi góp ý</button><small className="mo">Góp ý được gom lại. Bấm “Gửi” một lần cho nhiều cảnh thì tốn ít token hơn.</small></>
          : <p className="mo">Bấm một cảnh để xem lời, ưng hoặc góp ý. Cảnh đã ưng thì agent không đụng vào nữa.</p>}
          <details><summary>Nhật ký</summary>{[...d.nhatKy].reverse().slice(0, 30).map((n, i) => <small key={i} className="mo">{new Date(n.luc).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} {n.chu}</small>)}</details></aside></div> : null}
    </> : ma ? <p className="mo">Đang nạp phim</p> : null}
  </section>;
}
