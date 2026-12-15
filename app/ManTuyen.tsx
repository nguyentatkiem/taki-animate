'use client';
// Màn Tuyến nhân vật: dàn nhân vật cố định của kênh, có hồ sơ và trí nhớ qua từng tập.
// Kế hoạch 6 nấc, sổ tập do Người giữ tuyến ghi, 3 hướng cho tập sau, nhân vật mới chờ duyệt, từ điển cách đọc tên.
// Bấm "Làm tập kế tiếp" là giao cho dây chuyền: đoàn diễn viên, giọng, cách đọc tên lấy theo tuyến.
import { useEffect, useState } from 'react';
import { KENH } from '@/lib/kenh';
import { phongCachCua } from '@/lib/phongcach';
import { nacKe, type THoSo, type TTuyen } from '@/lib/tuyen';
import type { TPhim } from '@/lib/schema';
import { DUNG, HinhNV } from './ManDienVien';
import type { Tin } from './ui';

type Gui = (b: Record<string, unknown>) => Promise<{ tuyen?: TTuyen; ghi?: string } | null>;

export default function ManTuyen({ phim, layPhim, giao, noi, baoLoi }: { phim: TPhim; layPhim: () => TPhim; giao: (id: string) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [ds, datDs] = useState<TTuyen[]>([]), [ma, datMa] = useState(''), [moTa, datMoTa] = useState(''), [kenh, datKenh] = useState('taki-kinh-doanh');
  const [cho, datCho] = useState(''), [cheDo, datCheDo] = useState<'a' | 'b'>('a'), [sua, datSua] = useState<THoSo | null>(null);
  const nap = async (chon?: string) => { try { const d = await (await fetch('/api/tuyen')).json(); datDs(d.ds ?? []); datMa(m => chon ?? (m || d.ds?.[0]?.ma || '')); } catch { baoLoi('Không nạp được tuyến'); } };
  useEffect(() => { nap(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const t = ds.find(x => x.ma === ma), goi = phongCachCua(phim), ke = t ? nacKe(t) : -1;
  const gui: Gui = async b => { try { const r = await fetch('/api/tuyen', { method: 'POST', body: JSON.stringify(b) }), d = await r.json(); if (!r.ok) { baoLoi((d.loi ?? ['Lỗi']).join('; ')); return null; } if (d.tuyen) { datDs(x => [d.tuyen, ...x.filter(y => y.ma !== d.tuyen.ma)]); } return d; } catch { baoLoi('Không nối được máy chủ'); return null; } };
  const luu = (moi: TTuyen) => gui({ viec: 'luu', tuyen: moi });

  const dung = async () => { if (cho || moTa.trim().length < 10) return; datCho('dung'); noi({ toi: true, chu: `Dựng tuyến nhân vật mới: ${moTa.trim()}` });
    const d = await gui({ viec: 'dung', moTa: moTa.trim(), kenh });
    if (d?.tuyen) { noi({ chu: `Agent Dựng tuyến đã dựng "${d.tuyen.ten}": ${d.tuyen.nhanVat.length} nhân vật, ${d.tuyen.buoc.length} nấc. Xem và sửa hồ sơ trước khi làm tập đầu.` }); datMa(d.tuyen.ma); datMoTa(''); }
    datCho(''); };
  const lamTap = async (deTai?: string) => { if (!t || cho) return; datCho('tap');
    try { const r = await fetch('/api/day-chuyen', { method: 'POST', body: JSON.stringify({ viec: 'them', kenh: t.kenh, ma: t.kenh ? KENH[t.kenh]?.congThuc : 'kinhdoanh60', tuyen: t.ma, deTai: deTai ?? '', cheDo, phim: layPhim() }) }), d = await r.json();
      if (!r.ok) baoLoi((d.loi ?? ['Lỗi']).join('; '));
      else { noi({ chu: `Đã giao tập ${t.so.length + 1} của tuyến "${t.ten}"${deTai ? ` theo hướng: ${deTai}` : ke >= 0 ? ` ở nấc ${t.buoc[ke].nac}: ${t.buoc[ke].ten}` : ''} cho dây chuyền (${cheDo === 'a' ? 'chạy thẳng tới MP4' : 'dừng 2 điểm cho bạn duyệt'}). Xong phim, Người giữ tuyến tự ghi sổ.` }); giao(d.viec.id); }
    } catch { baoLoi('Không nối được máy chủ'); } datCho(''); };

  const datDoc = (cu: string, moi: [string, string] | null) => { if (!t) return; const d = { ...t.docTen }; delete d[cu]; if (moi && moi[0].trim() && moi[1].trim()) d[moi[0].trim()] = moi[1].trim(); luu({ ...t, docTen: d }); };
  const ten = (id: string) => t?.nhanVat.find(n => n.id === id)?.dienVien.ten ?? id;

  return <section className="mtuyen">
    <div className="dskenh">
      {ds.map(x => <button key={x.ma} className={'thekenh' + (x.ma === ma ? ' chon' : '')} onClick={() => datMa(x.ma)}>
        <b>{x.ten}</b><small>{x.moTa.slice(0, 110)}{x.moTa.length > 110 ? '…' : ''}</small>
        <span className="hang"><span className="tem">{x.nhanVat.length} nhân vật</span><span className="tem">{x.so.length} tập</span>{x.choDuyet.length > 0 && <span className="tem cam">{x.choDuyet.length} chờ duyệt</span>}</span></button>)}
      <div className="khung cot">
        <h4>Dựng tuyến mới</h4>
        <textarea rows={4} value={moTa} onChange={e => datMoTa(e.target.value)} maxLength={800} placeholder="Ví dụ: chủ một chuỗi trà sữa 3 cửa hàng, nhân viên nghỉ liên tục, muốn có quy trình để không phải đứng quầy" disabled={!!cho} />
        <select value={kenh} onChange={e => datKenh(e.target.value)} disabled={!!cho}>{Object.entries(KENH).map(([k, x]) => <option key={k} value={k}>{x.ten}</option>)}</select>
        <button className="nut chinh" onClick={dung} disabled={!!cho || moTa.trim().length < 10}>{cho === 'dung' ? 'Agent đang dựng tuyến…' : 'Để AI dựng tuyến'}</button>
        <p className="mo nhoti">AI dựng 3 đến 5 nhân vật hư cấu có hồ sơ, 6 nấc tập và từ điển cách đọc tên. Bạn sửa được mọi chỗ.</p>
      </div>
    </div>

    {!t ? <div className="khung cot rong"><p className="mo">Chưa có tuyến nào.</p></div> : <div className="cot rong tuyenct">
      <div className="khung cot">
        <div className="hang" style={{ justifyContent: 'space-between' }}><h3>{t.ten}</h3>
          <span className="hang">{t.kenh && <span className="tem">{KENH[t.kenh]?.ten}</span>}<button className="nut nho" onClick={async () => { if (!confirm(`Xóa tuyến "${t.ten}"? Sổ tập mất theo, phim đã làm vẫn giữ.`)) return; await fetch(`/api/tuyen?ma=${t.ma}`, { method: 'DELETE' }); datMa(''); nap(''); }}>Xóa tuyến</button></span></div>
        <p>{t.moTa}</p>
        {t.thongDiep && <p className="mo"><b>Thông điệp:</b> {t.thongDiep}</p>}
        <div className="hang lamtap">
          <select value={cheDo} onChange={e => datCheDo(e.target.value as 'a' | 'b')}><option value="a">Chạy thẳng tới MP4</option><option value="b">Dừng 2 điểm cho tôi duyệt</option></select>
          <button className="nut chinh" onClick={() => lamTap()} disabled={!!cho || ke < 0}>{cho === 'tap' ? 'Đang giao…' : ke >= 0 ? `Làm tập ${t.so.length + 1}: ${t.buoc[ke].ten}` : 'Đã đi hết kế hoạch'}</button>
        </div>
      </div>

      <div className="khung cot">
        <h4>Nhân vật <span className="tem">{t.nhanVat.length}</span></h4>
        <div className="luoinv">{t.nhanVat.map(n => <div key={n.id} className="thenv">
          <HinhNV d={n.dienVien} kieu={phim.kieuNV ?? 'chibi'} goi={goi} vai={DUNG} lt={null} w={84} h={110} />
          <div><b>{n.dienVien.ten}</b> <span className="mo">· {n.dienVien.vai}</span>
            <div className="hang" style={{ flexWrap: 'wrap', gap: 4 }}>{n.tinhCach.map(x => <span key={x} className="tem">{x}</span>)}</div>
            {n.cauCuaMieng && <p className="nhoti">“{n.cauCuaMieng}”</p>}
            {n.khuyetDiem && <p className="nhoti mo">Khuyết điểm: {n.khuyetDiem}</p>}
            <p className="nhoti"><b>Hiện tại:</b> {n.trangThai || 'chưa có'}</p>
            <button className="nut nho" onClick={() => datSua(n)}>Sửa hồ sơ</button></div></div>)}</div>
        {sua && <SuaHoSo hs={sua} dong={() => datSua(null)} luu={hs => { luu({ ...t, nhanVat: t.nhanVat.map(n => (n.id === hs.id ? hs : n)) }); datSua(null); }} />}
        {t.choDuyet.map(n => <div key={n.hoSo.id} className="choduyet">
          <b>Nhân vật mới chờ duyệt: {n.hoSo.dienVien.ten}</b> <span className="mo">· {n.hoSo.dienVien.vai}</span>
          <p className="nhoti">{n.lyDo}</p><p className="nhoti mo">Tính cách: {n.hoSo.tinhCach.join(', ')}. {n.hoSo.khuyetDiem}</p>
          <div className="hang"><button className="nut chinh nho" onClick={() => gui({ viec: 'duyetNV', ma: t.ma, id: n.hoSo.id })}>Nhận vào tuyến</button><button className="nut nho" onClick={() => gui({ viec: 'boNV', ma: t.ma, id: n.hoSo.id })}>Bỏ</button></div></div>)}
      </div>

      <div className="khung cot">
        <h4>Kế hoạch tuyến</h4>
        <ol className="nac">{t.buoc.map((b, i) => <li key={i} className={b.tap ? 'xong' : i === ke ? 'ke' : ''}><b>{b.nac}</b> {b.ten}<small>{b.muc}</small></li>)}</ol>
      </div>

      {t.deXuat.length > 0 && <div className="khung cot">
        <h4>Hướng cho tập sau (Người giữ tuyến đề xuất)</h4>
        {t.deXuat.map((d, i) => <div key={i} className="hang dexuat"><span>{d}</span><button className="nut nho" disabled={!!cho} onClick={() => lamTap(d)}>Làm tập này</button></div>)}
      </div>}

      <div className="khung cot">
        <h4>Sổ tập <span className="tem">{t.so.length}</span></h4>
        {!t.so.length ? <p className="mo nhoti">Chưa có tập nào. Tập xuất xong, Người giữ tuyến tự ghi tóm tắt, điều đã xảy ra và trạng thái mới của nhân vật.</p>
          : [...t.so].reverse().map((x, j) => <div key={x.viec} className="tap">
            <b>Tập {t.so.length - j}: {x.ten}</b>{x.diem !== undefined && <span className="tem">{x.diem}/100</span>}
            <p className="nhoti">{x.tomTat}</p>
            {x.doi.length > 0 && <p className="nhoti mo">{x.doi.map(d => `${ten(d.nv)}: ${d.truoc} → ${d.sau}`).join(' · ')}</p>}
            <div className="hang nhoti"><span className="mo">Bạn chấm:</span>{[1, 2, 3, 4, 5].map(s => <button key={s} className={'sao' + ((x.sao ?? 0) >= s ? ' bat' : '')} title={`${s} sao`} onClick={() => gui({ viec: 'chamTap', ma: t.ma, tap: x.viec, sao: s })}>★</button>)}
              <span className="mo">Lượt xem thật</span><input type="number" min={0} defaultValue={x.luotXem ?? ''} style={{ width: 90 }} onBlur={e => { const v = parseInt(e.target.value, 10); if (Number.isInteger(v) && v >= 0 && v !== x.luotXem) gui({ viec: 'chamTap', ma: t.ma, tap: x.viec, luotXem: v }); }} /></div>
          </div>)}
        <p className="mo nhoti">Sao và lượt xem bạn nhập là số thật duy nhất tuyến học theo: hướng tập sau bám tập được chấm cao.</p>
      </div>

      <div className="khung cot">
        <h4>Từ điển cách đọc</h4>
        <p className="mo nhoti">Viết thế nào, đọc thế nào khi lồng tiếng. Áp cho mọi tập của tuyến.</p>
        {Object.entries(t.docTen).map(([v, d]) => <div key={v} className="hang doc"><input defaultValue={v} onBlur={e => e.target.value !== v && datDoc(v, [e.target.value, d])} /><span className="mo">đọc là</span><input defaultValue={d} onBlur={e => e.target.value !== d && datDoc(v, [v, e.target.value])} /><button className="nut nho" onClick={() => datDoc(v, null)}>×</button></div>)}
        <ThemDoc them={(v, d) => datDoc('', [v, d])} />
      </div>
    </div>}
  </section>;
}

function ThemDoc({ them }: { them: (v: string, d: string) => void }) {
  const [v, datV] = useState(''), [d, datD] = useState('');
  return <div className="hang doc"><input value={v} onChange={e => datV(e.target.value)} placeholder="Chữ viết, ví dụ KPI" maxLength={40} /><span className="mo">đọc là</span><input value={d} onChange={e => datD(e.target.value)} placeholder="Cách đọc" maxLength={80} />
    <button className="nut nho" disabled={!v.trim() || !d.trim()} onClick={() => { them(v, d); datV(''); datD(''); }}>Thêm</button></div>;
}

function SuaHoSo({ hs, dong, luu }: { hs: THoSo; dong: () => void; luu: (h: THoSo) => void }) {
  const [h, datH] = useState(hs), o = (k: keyof THoSo, nhan: string, dai = 160) => <label className="cot nhoti">{nhan}<input value={String(h[k] ?? '')} maxLength={dai} onChange={e => datH({ ...h, [k]: e.target.value })} /></label>;
  return <div className="suahoso">
    <b>Sửa hồ sơ {h.dienVien.ten}</b>
    <label className="cot nhoti">Tính cách (3 nét, cách nhau dấu phẩy)<input value={h.tinhCach.join(', ')} onChange={e => datH({ ...h, tinhCach: e.target.value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 3) })} /></label>
    {o('mongMuon', 'Mong muốn')}{o('noiSo', 'Nỗi sợ')}{o('khuyetDiem', 'Khuyết điểm')}{o('cauCuaMieng', 'Câu cửa miệng', 80)}{o('cachNoi', 'Cách nói')}{o('trangThai', 'Trạng thái hiện tại', 300)}
    <div className="hang"><button className="nut chinh nho" disabled={!h.tinhCach.length} onClick={() => luu(h)}>Lưu hồ sơ</button><button className="nut nho" onClick={dong}>Đóng</button></div>
  </div>;
}
