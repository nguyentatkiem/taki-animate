'use client';
// Màn Phim 1 chạm: bạn nói một câu, Đạo diễn AI đề xuất 3 phương án (hỏi lại tối đa một lượt nếu thiếu), bạn chạm một phương án
// hoặc bật "tự chọn" để máy lấy phương án điểm ước cao nhất; dây chuyền chạy tiếp Thiết kế, Dựng, Chỉnh, Xuất. Thanh 6 bước theo dõi luồng.
import { useEffect, useRef, useState } from 'react';
import { KENH } from '@/lib/kenh';
import { CONG_PHIM, LUONG, trangLuong, type KetDeXuat, type SoDo, type TPhuongAn, type TTinChat } from '@/lib/mot-cham';
import { NGUONG_KB, type Viec } from '@/lib/day-chuyen';
import type { TPhim } from '@/lib/schema';
import { docDong } from '@/lib/dong';
import { DemGiay, type Tin } from './ui';
import { veKhung } from '@/lib/engine/khung';
import { napAnh } from '@/lib/engine/anh';
import { batDau } from '@/lib/schema';
import { coXuat } from '@/lib/xuat-khach';
import { napKhoVeKhach } from './KhoDoVat';
import type { TTuyen } from '@/lib/tuyen';

/** Bảng phân cảnh: vẽ khung giữa từng cảnh bằng đúng bộ vẽ của phim, hiện ngay khi trạm Đạo diễn ra tệp phim, trước khi lồng tiếng và quay. */
function BangPhanCanh({ id, ban }: { id: string; ban: number }) {
  const [p, datP] = useState<TPhim | null>(null), hop = useRef<HTMLDivElement>(null);
  useEffect(() => { let tat = false; (async () => { await napKhoVeKhach(); const r = await fetch(`/api/day-chuyen?id=${id}&tep=phim.json`); if (!r.ok || tat) return; const q = await r.json() as TPhim; await napAnh(q).catch(() => {}); await document.fonts.ready; if (!tat) datP(q); })(); return () => { tat = true; }; }, [id, ban]);
  useEffect(() => { if (!p || !hop.current) return; const [W, H] = coXuat(p, 360);
    hop.current.querySelectorAll('canvas').forEach((cv, i) => { const c = cv as HTMLCanvasElement; c.width = W; c.height = H; const x = c.getContext('2d'); if (x && p.canh[i]) veKhung(x, p, batDau(p, i) + p.canh[i].dai * 0.7, W, H, { dong: true, phuDe: true, khongMo: true }); }); }, [p]);
  if (!p) return null;
  return <div className="khung cot bangpc"><b>Bảng phân cảnh: {p.canh.length} cảnh</b><span className="mo nhoti">Khung giữa mỗi cảnh, vẽ bằng đúng bộ vẽ của phim. Chưa có tiếng; ảnh thật và đồ vật mới hiện sau trạm Tuyển vai.</span>
    <div ref={hop} className={'luoipc' + (p.kho === '9:16' ? ' doc' : '')}>{p.canh.map((c, i) => <figure key={i}><canvas /><figcaption><b>{i + 1}.</b> {c.ten}</figcaption></figure>)}</div></div>;
}
/** Sổ đo: điểm Đạo diễn AI ước lúc đề xuất so với điểm giám khảo chấm thật, để biết lời ước có đáng tin không. */
function SoDoMotCham({ ban }: { ban: string }) {
  const [d, datD] = useState<SoDo | null>(null);
  useEffect(() => { fetch('/api/mot-cham').then(r => r.json()).then(datD).catch(() => {}); }, [ban]);
  if (!d?.soPhim) return null;
  return <div className="khung cot sodomc"><b>Sổ điểm phim ngắn</b>
    <span className="nhoti mo">{d.soXong} trên {d.soPhim} phim đã chấm, {d.soQua} phim qua cổng {CONG_PHIM}{d.lechTB !== undefined ? `, điểm ước lệch trung bình ${d.lechTB > 0 ? '+' : ''}${String(d.lechTB).replace('.', ',')}` : ''}{d.aiTB !== undefined ? `, ${String(d.aiTB).replace('.', ',')} lượt AI mỗi phim` : ''}{d.phutTB !== undefined ? `, ${String(d.phutTB).replace('.', ',')} phút mỗi phim` : ''}.</span>
    <table><thead><tr><th>Phim</th><th>Ước</th><th>Kịch bản</th><th>Phim</th><th>Lệch</th><th>Lượt AI</th><th>Chỉnh</th></tr></thead>
      <tbody>{d.dong.map(x => <tr key={x.id} className={x.quaCong ? 'qua' : ''}><td title={x.id}>{x.ten.slice(0, 40)}</td><td>{x.uoc ?? ''}</td><td>{x.kb ?? ''}</td><td>{x.phim ?? (x.tt === 'chay' || x.tt === 'cho' ? 'đang làm' : '')}</td><td>{x.lech === undefined ? '' : (x.lech > 0 ? '+' : '') + x.lech}</td><td>{x.soAI}</td><td>{x.soChinh || ''}</td></tr>)}</tbody></table>
  </div>;
}
type LanChinh = { luc: number; loi: string; tra: string; doiLoi: boolean };
/** Bước CHỈNH: nói bằng lời điều muốn đổi; gợi ý lấy từ góp ý của giám khảo lần chấm cuối. Chỉnh xong máy lồng lại câu đổi và quay lại. */
function ChinhBangLoi({ v, noi, baoLoi, doi }: { v: Viec; noi: (t: Tin) => void; baoLoi: (s: string) => void; doi: () => void }) {
  const [chu, datChu] = useState(''), [canh, datCanh] = useState(0), [cho, datCho] = useState(false), [ls, datLs] = useState<LanChinh[]>([]), [goiY, datGoiY] = useState<string[]>([]);
  const ban = v.nhatKy.length;
  useEffect(() => { fetch(`/api/day-chuyen?id=${v.id}&tep=chinh.json`).then(r => (r.ok ? r.json() : [])).then(datLs).catch(() => {});
    fetch(`/api/day-chuyen?id=${v.id}&tep=cham-phim.json`).then(r => (r.ok ? r.json() : [])).then((d: { sua?: { canh?: number; viec: string }[] }[]) => datGoiY((d[d.length - 1]?.sua ?? []).map(x => `${x.canh ? `Cảnh ${x.canh}: ` : ''}${x.viec}`).slice(0, 4))).catch(() => {}); }, [v.id, ban]);
  const dangDung = v.tt === 'cho' || v.tt === 'chay';
  const gui = async (viec: 'chinh' | 'hoanTac') => { if (cho || (viec === 'chinh' && !chu.trim())) return; datCho(true);
    try { const r = await fetch('/api/mot-cham', { method: 'POST', body: JSON.stringify({ viec, id: v.id, loi: chu, canh }) }), d = await r.json();
      if (!r.ok) baoLoi((d.loi ?? ['Lỗi']).join('; ')); else { noi({ chu: viec === 'chinh' ? `Đã chỉnh: ${d.lan.tra || chu}. ${d.lan.doiLoi ? 'Lời đổi nên máy lồng tiếng lại câu đổi rồi quay lại.' : 'Lời giữ nguyên nên máy chỉ quay và chấm lại.'}` : 'Đã hoàn tác lần chỉnh cuối, máy đang quay lại.' }); datChu(''); doi(); }
    } catch { baoLoi('Không nối được máy chủ'); } datCho(false); };
  return <div className="khung cot chinhmc"><b>Chỉnh bằng lời</b>
    <span className="mo nhoti">Nói điều muốn đổi, ví dụ "đổi câu mở thành một con số gây sốc", "cảnh 9 cho chị Mai cầm máy tính". Đổi lời thì máy lồng lại đúng câu đổi; mọi lần chỉnh đều hoàn tác được.</span>
    {goiY.length > 0 && <div className="goiy">{goiY.map(g => <button key={g} className="chip" title={g} disabled={cho || dangDung} onClick={() => datChu(g)}>{g.slice(0, 70)}{g.length > 70 ? '…' : ''}</button>)}</div>}
    <textarea rows={3} maxLength={600} value={chu} disabled={cho || dangDung} placeholder={dangDung ? 'Phim đang dựng, chờ xong rồi chỉnh tiếp' : 'Bạn muốn đổi gì?'} onChange={e => datChu(e.target.value)} />
    <div className="hang" style={{ gap: 8, flexWrap: 'wrap' }}>
      <select value={canh} onChange={e => datCanh(Number(e.target.value))} style={{ width: 'auto' }} disabled={cho || dangDung}><option value={0}>Cả phim</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>Cảnh {i + 1}</option>)}</select>
      <button className="nut chinh" disabled={cho || dangDung || !chu.trim()} onClick={() => gui('chinh')}>{cho ? 'Agent Đạo diễn đang chỉnh…' : 'Chỉnh'}</button>
      {ls.length > 0 && <button className="nut nho" disabled={cho || dangDung} onClick={() => gui('hoanTac')}>Hoàn tác lần chỉnh cuối</button>}
    </div>
    {ls.length > 0 && <ol className="nkmc">{ls.map((l, i) => <li key={i}>"{l.loi.slice(0, 90)}": {l.tra.slice(0, 120)}{l.doiLoi ? ' (lồng lại)' : ''}</li>)}</ol>}
  </div>;
}
/** Nhân vật mới Người giữ tuyến đề xuất: nhận vào tuyến hoặc bỏ, ngay trên màn 1 chạm. */
function ChoDuyetNV({ ma, noi }: { ma: string; noi: (t: Tin) => void }) {
  const [t, datT] = useState<TTuyen | null>(null);
  const nap = () => fetch('/api/tuyen').then(r => r.json()).then(d => datT((d.ds as TTuyen[]).find(x => x.ma === ma) ?? null)).catch(() => {});
  useEffect(() => { nap(); }, [ma]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!t?.choDuyet.length) return null;
  const lam = async (viec: 'duyetNV' | 'boNV', i: number) => { const r = await fetch('/api/tuyen', { method: 'POST', body: JSON.stringify({ viec, ma, id: t.choDuyet[i].hoSo.id }) }); if (r.ok) { noi({ chu: viec === 'duyetNV' ? `Đã nhận ${t.choDuyet[i].hoSo.dienVien.ten} vào tuyến "${t.ten}".` : 'Đã bỏ nhân vật đề xuất.' }); nap(); } };
  return <div className="khung cot"><b>Nhân vật mới chờ bạn duyệt ({t.choDuyet.length})</b>
    {t.choDuyet.map((n, i) => <div key={i} className="hang" style={{ justifyContent: 'space-between', gap: 8 }}><span className="nhoti"><b>{n.hoSo.dienVien.ten}</b>: {n.lyDo}</span><span className="hang" style={{ gap: 4 }}><button className="nut nho chinh" onClick={() => lam('duyetNV', i)}>Nhận vào tuyến</button><button className="nut nho" onClick={() => lam('boNV', i)}>Bỏ</button></span></div>)}</div>;
}

const KHOA = 'taki-mot-cham';
type Luu = { chat: TTinChat[]; ket: KetDeXuat | null; viecId: string; chon: number };
const TRONG: Luu = { chat: [], ket: null, viecId: '', chon: -1 };
const GOI_Y = ['Làm tập tiếp của chị Mai', 'Phim 60 giây: vì sao giảm giá mà shop vẫn lỗ', 'Giải mã máy in hóa đơn nhiệt chạy thế nào'];

export default function ManMotCham({ layPhim, moViec, noi, baoLoi }: { layPhim: () => TPhim; moViec: (id: string) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [s, datS] = useState<Luu>(TRONG), [nhap, datNhap] = useState(''), [cho, datCho] = useState(''), [dangRa, datDangRa] = useState<KetDeXuat | null>(null), [tuChon, datTuChon] = useState(false), [cheDo, datCheDo] = useState<'a' | 'b'>('a'), [viec, datViec] = useState<Viec | null>(null);
  const cuon = useRef<HTMLDivElement>(null), [keoLai, datKeoLai] = useState(0);
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem(KHOA) ?? 'null'); if (d?.chat) datS(d); } catch { /* bỏ qua */ } }, []);
  const doi = (f: (x: Luu) => Luu) => datS(x => { const y = f(x); try { localStorage.setItem(KHOA, JSON.stringify(y)); } catch { /* đầy bộ nhớ thì thôi */ } return y; });
  useEffect(() => { cuon.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [s.chat.length, s.ket, dangRa?.hieu]);
  // Theo dõi việc của dây chuyền tới khi xong, dừng hay lỗi.
  useEffect(() => { if (!s.viecId) { datViec(null); return; } let tat = false;
    const keo = async () => { try { const r = await fetch(`/api/day-chuyen?id=${s.viecId}`); if (r.ok) { const d = await r.json(); if (!tat) datViec(d.viec); return d.viec?.tt; } } catch { /* thử lại lượt sau */ } return 'chay'; };
    let h: ReturnType<typeof setTimeout>; const vong = async () => { const tt = await keo(); if (!tat && (tt === 'cho' || tt === 'chay')) h = setTimeout(vong, 4000); }; vong();
    return () => { tat = true; clearTimeout(h); }; }, [s.viecId, keoLai]);

  const giao = async (pa: TPhuongAn, i: number) => { if (cho) return; datCho('giao');
    try { const r = await fetch('/api/mot-cham', { method: 'POST', body: JSON.stringify({ viec: 'giao', phuongAn: pa, phim: layPhim(), cheDo }) }), d = await r.json();
      if (!r.ok) baoLoi((d.loi ?? ['Lỗi']).join('; '));
      else { doi(x => ({ ...x, viecId: d.viec.id, chon: i, chat: [...x.chat, { ai: true, chu: `Đã giao phương án ${i + 1} "${pa.ten}" cho dây chuyền (${cheDo === 'a' ? 'chạy thẳng tới MP4, chỉ dừng khi một cổng chấm không qua' : 'dừng sau kịch bản và trước khi xuất cho bạn duyệt'}).` }] })); noi({ chu: `Phim ngắn: đã giao "${pa.ten}".` }); }
    } catch { baoLoi('Không nối được máy chủ'); } datCho(''); };

  const gui = async (cau?: string) => { const chu = (cau ?? nhap).trim(); if (!chu || cho) return;
    const chat: TTinChat[] = [...(s.viecId ? [] : s.chat), { ai: false, chu }]; doi(x => ({ ...(x.viecId ? TRONG : x), chat, ket: null })); datNhap(''); datDangRa(null); datCho('nghi');
    try { const { ok, d } = await docDong<KetDeXuat, KetDeXuat & { loi?: string[] }>(await fetch('/api/mot-cham', { method: 'POST', body: JSON.stringify({ viec: 'deXuat', chat, dong: true }) }), datDangRa);
      datDangRa(null); if (!ok) { baoLoi((d.loi ?? ['Lỗi']).join('; ')); datCho(''); return; }
      const k = d as KetDeXuat, tra = k.hoi.length ? `${k.hieu}\nCho tôi hỏi thêm:\n${k.hoi.map(h => `- ${h}`).join('\n')}` : `${k.hieu}\nCó 3 phương án bên dưới. Chạm một phương án để làm.`;
      doi(x => ({ ...x, chat: [...chat, { ai: true, chu: tra.slice(0, 1200) }], ket: k.phuongAn.length ? k : null }));
      datCho('');
      if (tuChon && k.phuongAn.length) await giao(k.phuongAn[0], 0);
    } catch { baoLoi('Không nối được máy chủ'); datDangRa(null); datCho(''); } };

  const trang = trangLuong(viec, !!s.ket), dangLam = viec && (viec.tt === 'cho' || viec.tt === 'chay');
  const NHAN_TT = { xong: 'xong', dang: 'đang làm', cho: '', dung: 'chờ bạn', loi: 'lỗi' } as const;
  const ttViec = !viec ? null : viec.tt === 'xong' ? ['xanh', 'Xong'] : viec.tt === 'dung' ? ['vang', 'Chờ bạn'] : viec.tt === 'loi' ? ['do', 'Lỗi'] : ['cam', 'Đang làm'];
  const paChon = s.chon >= 0 ? s.ket?.phuongAn[s.chon] : undefined;
  const oNhap = (to: boolean) => <div className={'nhapmc2' + (to ? ' to' : '')}>
    <textarea rows={to ? 3 : 2} value={nhap} maxLength={600} placeholder={to ? 'Ví dụ: làm tập tiếp của chị Mai, chủ đề khách quen bỏ đi' : 'Trả lời hoặc nói thêm điều bạn muốn…'} onChange={e => datNhap(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gui(); } }} disabled={!!cho} />
    <div className="hang chanmc">
      <label className="hang congtac"><input type="checkbox" checked={tuChon} onChange={e => datTuChon(e.target.checked)} /> Tự chọn phương án điểm cao nhất</label>
      <select value={cheDo} onChange={e => datCheDo(e.target.value as 'a' | 'b')}><option value="a">Chạy thẳng tới MP4</option><option value="b">Dừng 2 điểm cho tôi duyệt</option></select>
      <button className="nut chinh" onClick={() => gui()} disabled={!!cho || !nhap.trim()}>{cho === 'nghi' ? 'Đang nghĩ…' : 'Gửi'}</button>
    </div>
  </div>;
  const thePA = (pa: TPhuongAn, i: number) => <div key={i} className={'thepa' + (s.chon === i ? ' chon' : '')}>
    <div className="daupa"><span className="sopa">{i + 1}</span><b>{pa.ten}</b><span className="diempa" style={pa.diem ? undefined : { visibility: 'hidden' }} title="Điểm Đạo diễn AI ước trước khi làm, không phải điểm chấm"><b>{pa.diem}</b><small>điểm ước</small></span></div>
    {pa.cauMo && <p className="caumo">“{pa.cauMo}”</p>}
    <p className="nhoti">{pa.goiY}</p>
    <div className="hang" style={{ flexWrap: 'wrap', gap: 4 }}>
      {pa.kenh && <span className="tem">{KENH[pa.kenh]?.ten}</span>}{pa.tuyen && <span className="tem xanh" title={`Tuyến ${pa.tuyen}${pa.nac ? `, nấc ${pa.nac}` : ''}`}>Tập của tuyến{pa.nac ? ` · ${pa.nac.split(':')[0].slice(0, 20)}` : ''}</span>}
      {pa.nhanVat.map(n => <span key={n} className="tem">{n}</span>)}</div>
    {pa.lyDo && <p className="nhoti mo">{pa.lyDo}</p>}
    {!s.viecId && <button className="nut chinh" disabled={!!cho} onClick={() => giao(pa, i)}>Làm phương án này</button>}
  </div>;
  const vidHop = viec?.kq.mp4 ? <div className="khung cot vidbox"><div className="daucot"><b>Phim đã xuất</b><a className="nut nho" href={`/api/xuat?tep=${viec.kq.mp4}&tai=1`}>Tải MP4</a></div><video className={'vidmc' + ((viec.kq.mp4.includes('9x16')) ? ' doc' : '')} src={`/api/xuat?tep=${viec.kq.mp4}#t=1.2`} controls preload="metadata" /></div> : null;
  const khungChat = <div className="khung cot chatmc">
    <div className="daucot"><b>Trò chuyện với đạo diễn</b><button className="nut nho" disabled={!!cho} onClick={() => doi(() => TRONG)}>Làm phim mới</button></div>
    <div className="dongchat" ref={cuon}>
      {s.chat.map((t, i) => <div key={i} className={'tinmc ' + (t.ai ? 'ai' : 'ban')}>{t.chu}</div>)}
      {cho === 'nghi' && <div className="tinmc ai">{dangRa?.hieu ? <>{dangRa.hieu}{'\n'}</> : null}<span className="mo"><span className="cho" />{dangRa?.phuongAn.length ? `Đang viết phương án ${dangRa.phuongAn.length} trên 3` : dangRa ? 'Đang nghĩ phương án' : 'Đang đọc kênh, tuyến nhân vật và phim gần đây'} · <DemGiay /></span></div>}
    </div>
    {!s.viecId && oNhap(false)}
  </div>;
  return <section className="mmotcham">
    <ol className="luong">{LUONG.map((b, i) => <li key={b.k} className={'buocl b-' + trang[i]}><b>{trang[i] === 'xong' ? '✓' : i + 1}</b><span>{b.ten}<small>{NHAN_TT[trang[i]]}</small></span></li>)}</ol>

    {!s.chat.length ? <div className="mcrong">
      <div className="mcchao"><h2>Bạn muốn làm phim gì?</h2><p className="mo">Nói một câu: phim gì, cho ai, kênh nào. Đạo diễn AI đọc kênh, tuyến nhân vật và phim gần đây, đưa 3 phương án có câu mở 3 giây và điểm ước. Bạn chạm một phương án, máy làm tới MP4.</p></div>
      {oNhap(true)}
      <div className="mcgoiy"><span className="mo nhoti">Hoặc bắt đầu từ một gợi ý</span>{GOI_Y.map(g => <button key={g} className="thegoiy" onClick={() => gui(g)}>{g}<i aria-hidden="true">→</i></button>)}</div>
    </div> : <div className="motcham-than">
      {s.viecId ? <div className="cotphim">{vidHop ?? (viec && viec.tram[4]?.tt === 'xong' ? <BangPhanCanh id={viec.id} ban={viec.tram.filter(t => t.tt === 'xong').length} /> : <div className="khung cot chopa"><span className="cho" /><p className="mo nhoti">Phim sẽ hiện ở đây khi dây chuyền dựng xong.</p></div>)}<details className="khung cot chatgon"><summary>Trò chuyện với đạo diễn ({s.chat.length} tin)</summary>{khungChat}</details></div> : khungChat}

      <div className="pamc">
        {s.ket && !s.viecId && <><div className="daucot"><b>3 phương án</b><span className="mo nhoti">Chạm một phương án để giao cho dây chuyền</span></div>{s.ket.phuongAn.map(thePA)}</>}
        {viec && <div className="khung cot tdmc">
          <div className="dautd"><div><small className="mo">{paChon ? `Phương án ${s.chon + 1}` : 'Phim đang làm'}</small><b>{viec.kq.ten ?? viec.deTai}</b></div>{ttViec && <span className={'pilltt ' + ttViec[0]}>{dangLam && <span className="cho" />}{ttViec[1]}</span>}</div>
          <span className="mo nhoti">{viec.tt === 'xong' ? 'MP4 và gói đăng bài chờ bạn duyệt. Phần mềm không tự đăng.' : viec.tt === 'dung' ? `Đang chờ bạn: ${viec.lyDo ?? ''}` : viec.tt === 'loi' ? `Lỗi: ${viec.lyDo ?? ''}` : viec.tienDo?.chu ?? 'Đang chờ tới lượt'}</span>
          <div className="diemtd">
            <div className={viec.kq.diemKB === undefined ? 'chua' : viec.kq.diemKB >= NGUONG_KB ? 'qua' : 'truot'}><small>Kịch bản</small><b>{viec.kq.diemKB ?? '–'}</b><span>cổng {NGUONG_KB}</span></div>
            <div className={viec.kq.diemPhim === undefined ? 'chua' : viec.kq.diemPhim >= CONG_PHIM ? 'qua' : 'truot'}><small>Cả phim</small><b>{viec.kq.diemPhim ?? '–'}</b><span>cổng {CONG_PHIM}</span></div>
          </div>
          <ul className="nkmc">{viec.nhatKy.slice(-3).map((n, i) => <li key={i} title={n.chu}>{n.chu.slice(0, 220)}</li>)}</ul>
          {viec.tuyen && viec.tt === 'xong' && <ChoDuyetNV ma={viec.tuyen} noi={noi} />}
          <div className="hang"><button className="nut nho" onClick={() => moViec(viec.id)}>{dangLam ? 'Xem chi tiết ở tab Phim đang làm' : 'Mở ở tab Phim đang làm'}</button></div>
        </div>}
        {viec && viec.tram[4]?.tt === 'xong' && <ChinhBangLoi v={viec} noi={noi} baoLoi={baoLoi} doi={() => datKeoLai(k => k + 1)} />}
        {viec && vidHop && viec.tram[4]?.tt === 'xong' && <BangPhanCanh id={viec.id} ban={viec.tram.filter(t => t.tt === 'xong').length} />}
        {paChon && s.ket && <details className="khung cot pacu"><summary>Xem lại các phương án đã đề xuất</summary>{s.ket.phuongAn.map(thePA)}</details>}
        {cho === 'nghi' && !s.ket && dangRa && dangRa.phuongAn.length > 0 && <><div className="daucot"><b>Đang soạn phương án</b><span className="mo nhoti">Viết xong đủ 3 là chọn được</span></div>{dangRa.phuongAn.map(thePA)}</>}
        {!s.ket && !viec && !dangRa?.phuongAn.length && <div className="khung cot chopa"><span className="cho" /><p className="mo nhoti">{cho === 'nghi' ? 'Đang soạn 3 phương án…' : 'Trả lời câu hỏi của Đạo diễn AI để nhận 3 phương án.'}</p></div>}
      </div>
    </div>}
    <SoDoMotCham ban={`${viec?.id}-${viec?.tt}-${viec?.kq.diemPhim}`} />
  </section>;
}
