'use client';
// Màn Phim 1 chạm: bạn nói một câu, Agent Điều phối đề xuất 3 phương án (hỏi lại tối đa một lượt nếu thiếu), bạn chạm một phương án
// hoặc bật "tự chọn" để máy lấy phương án điểm ước cao nhất; dây chuyền chạy tiếp Thiết kế, Dựng, Chỉnh, Xuất. Thanh 6 bước theo dõi luồng.
import { useEffect, useRef, useState } from 'react';
import { KENH } from '@/lib/kenh';
import { LUONG, trangLuong, type KetDeXuat, type TPhuongAn, type TTinChat } from '@/lib/mot-cham';
import type { Viec } from '@/lib/day-chuyen';
import type { TPhim } from '@/lib/schema';
import type { Tin } from './ui';

const KHOA = 'taki-mot-cham';
type Luu = { chat: TTinChat[]; ket: KetDeXuat | null; viecId: string; chon: number };
const TRONG: Luu = { chat: [], ket: null, viecId: '', chon: -1 };
const GOI_Y = ['Làm tập tiếp của chị Mai', 'Phim 60 giây: vì sao giảm giá mà shop vẫn lỗ', 'Giải mã máy in hóa đơn nhiệt chạy thế nào'];

export default function ManMotCham({ layPhim, moViec, noi, baoLoi }: { layPhim: () => TPhim; moViec: (id: string) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [s, datS] = useState<Luu>(TRONG), [nhap, datNhap] = useState(''), [cho, datCho] = useState(''), [tuChon, datTuChon] = useState(false), [cheDo, datCheDo] = useState<'a' | 'b'>('a'), [viec, datViec] = useState<Viec | null>(null);
  const cuon = useRef<HTMLDivElement>(null);
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem(KHOA) ?? 'null'); if (d?.chat) datS(d); } catch { /* bỏ qua */ } }, []);
  const doi = (f: (x: Luu) => Luu) => datS(x => { const y = f(x); try { localStorage.setItem(KHOA, JSON.stringify(y)); } catch { /* đầy bộ nhớ thì thôi */ } return y; });
  useEffect(() => { cuon.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [s.chat.length, s.ket]);
  // Theo dõi việc của dây chuyền tới khi xong, dừng hay lỗi.
  useEffect(() => { if (!s.viecId) { datViec(null); return; } let tat = false;
    const keo = async () => { try { const r = await fetch(`/api/day-chuyen?id=${s.viecId}`); if (r.ok) { const d = await r.json(); if (!tat) datViec(d.viec); return d.viec?.tt; } } catch { /* thử lại lượt sau */ } return 'chay'; };
    let h: ReturnType<typeof setTimeout>; const vong = async () => { const tt = await keo(); if (!tat && (tt === 'cho' || tt === 'chay')) h = setTimeout(vong, 4000); }; vong();
    return () => { tat = true; clearTimeout(h); }; }, [s.viecId]);

  const giao = async (pa: TPhuongAn, i: number) => { if (cho) return; datCho('giao');
    try { const r = await fetch('/api/mot-cham', { method: 'POST', body: JSON.stringify({ viec: 'giao', phuongAn: pa, phim: layPhim(), cheDo }) }), d = await r.json();
      if (!r.ok) baoLoi((d.loi ?? ['Lỗi']).join('; '));
      else { doi(x => ({ ...x, viecId: d.viec.id, chon: i, chat: [...x.chat, { ai: true, chu: `Đã giao phương án ${i + 1} "${pa.ten}" cho dây chuyền (${cheDo === 'a' ? 'chạy thẳng tới MP4, chỉ dừng khi một cổng chấm không qua' : 'dừng sau kịch bản và trước khi xuất cho bạn duyệt'}).` }] })); noi({ chu: `Phim 1 chạm: đã giao "${pa.ten}".` }); }
    } catch { baoLoi('Không nối được máy chủ'); } datCho(''); };

  const gui = async (cau?: string) => { const chu = (cau ?? nhap).trim(); if (!chu || cho) return;
    const chat: TTinChat[] = [...(s.viecId ? [] : s.chat), { ai: false, chu }]; doi(x => ({ ...(x.viecId ? TRONG : x), chat, ket: null })); datNhap(''); datCho('nghi');
    try { const r = await fetch('/api/mot-cham', { method: 'POST', body: JSON.stringify({ viec: 'deXuat', chat }) }), d = await r.json();
      if (!r.ok) { baoLoi((d.loi ?? ['Lỗi']).join('; ')); datCho(''); return; }
      const k = d as KetDeXuat, tra = k.hoi.length ? `${k.hieu}\nCho tôi hỏi thêm:\n${k.hoi.map(h => `- ${h}`).join('\n')}` : `${k.hieu}\nCó 3 phương án bên dưới. Chạm một phương án để làm.`;
      doi(x => ({ ...x, chat: [...chat, { ai: true, chu: tra.slice(0, 1200) }], ket: k.phuongAn.length ? k : null }));
      datCho('');
      if (tuChon && k.phuongAn.length) await giao(k.phuongAn[0], 0);
    } catch { baoLoi('Không nối được máy chủ'); datCho(''); } };

  const trang = trangLuong(viec, !!s.ket), dangLam = viec && (viec.tt === 'cho' || viec.tt === 'chay');
  return <section className="mmotcham">
    <div className="luong">{LUONG.map((b, i) => <div key={b.k} className={'buocl b-' + trang[i]}><b>{i + 1}</b><span>{b.ten}</span><small>{({ xong: 'xong', dang: 'đang làm', cho: '', dung: 'chờ bạn', loi: 'lỗi' })[trang[i]]}</small></div>)}</div>
    <div className="motcham-than">
      <div className="khung cot chatmc">
        <div className="dongchat" ref={cuon}>
          {!s.chat.length && <div className="mo nhoti">Nói một câu: muốn phim gì, cho ai, kênh nào. Ví dụ:<div className="goiy">{GOI_Y.map(g => <button key={g} className="chip" onClick={() => gui(g)}>{g}</button>)}</div></div>}
          {s.chat.map((t, i) => <div key={i} className={'tinmc ' + (t.ai ? 'ai' : 'ban')}>{t.chu}</div>)}
          {cho === 'nghi' && <div className="tinmc ai mo">Agent Điều phối đang đọc kênh, tuyến nhân vật và phim gần đây…</div>}
        </div>
        <div className="hang nhapmc">
          <textarea rows={2} value={nhap} maxLength={600} placeholder="Ví dụ: làm tập tiếp của chị Mai, chủ đề khách quen bỏ đi" onChange={e => datNhap(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gui(); } }} disabled={!!cho} />
          <button className="nut chinh" onClick={() => gui()} disabled={!!cho || !nhap.trim()}>Gửi</button>
        </div>
        <div className="hang nhoti" style={{ gap: 12, flexWrap: 'wrap' }}>
          <label className="hang" style={{ gap: 4 }}><input type="checkbox" checked={tuChon} onChange={e => datTuChon(e.target.checked)} /> Tự chọn phương án điểm cao nhất (1 chạm)</label>
          <select value={cheDo} onChange={e => datCheDo(e.target.value as 'a' | 'b')} style={{ width: 'auto' }}><option value="a">Chạy thẳng tới MP4</option><option value="b">Dừng 2 điểm cho tôi duyệt</option></select>
          {s.chat.length > 0 && <button className="nut nho" disabled={!!cho} onClick={() => doi(() => TRONG)}>Làm phim mới</button>}
        </div>
      </div>

      <div className="cot pamc">
        {s.ket?.phuongAn.map((pa, i) => <div key={i} className={'thepa' + (s.chon === i ? ' chon' : '')}>
          <div className="hang" style={{ justifyContent: 'space-between' }}><b>{i + 1}. {pa.ten}</b><span className="tem cam" title="Điểm Agent Điều phối ước trước khi làm, không phải điểm chấm">ước {pa.diem}</span></div>
          {pa.cauMo && <p className="caumo">“{pa.cauMo}”</p>}
          <p className="nhoti">{pa.goiY}</p>
          <div className="hang" style={{ flexWrap: 'wrap', gap: 4 }}>
            {pa.kenh && <span className="tem">{KENH[pa.kenh]?.ten}</span>}{pa.tuyen && <span className="tem xanh" title={`Tuyến ${pa.tuyen}${pa.nac ? `, nấc ${pa.nac}` : ''}`}>Tập của tuyến{pa.nac ? ` · ${pa.nac.split(':')[0].slice(0, 20)}` : ''}</span>}
            {pa.nhanVat.map(n => <span key={n} className="tem">{n}</span>)}</div>
          {pa.lyDo && <p className="nhoti mo">{pa.lyDo}</p>}
          <button className="nut chinh" disabled={!!cho || !!s.viecId} onClick={() => giao(pa, i)}>{s.chon === i ? 'Đã chọn' : 'Làm phương án này'}</button>
        </div>)}
        {viec && <div className="khung cot tdmc">
          <b>{viec.kq.ten ?? viec.deTai}</b>
          <span className="mo nhoti">{viec.tt === 'xong' ? 'Xong, MP4 và gói đăng bài chờ bạn duyệt. Phần mềm không tự đăng.' : viec.tt === 'dung' ? `Đang chờ bạn: ${viec.lyDo ?? ''}` : viec.tt === 'loi' ? `Lỗi: ${viec.lyDo ?? ''}` : viec.tienDo?.chu ?? 'Đang chờ tới lượt'}</span>
          {(viec.kq.diemKB !== undefined || viec.kq.diemPhim !== undefined) && <span className="hang">{viec.kq.diemKB !== undefined && <span className="tem">Kịch bản {viec.kq.diemKB}</span>}{viec.kq.diemPhim !== undefined && <span className="tem">Cả phim {viec.kq.diemPhim}</span>}</span>}
          <ul className="nkmc">{viec.nhatKy.slice(-5).map((n, i) => <li key={i}>{n.chu.slice(0, 220)}</li>)}</ul>
          <div className="hang"><button className="nut nho" onClick={() => moViec(viec.id)}>{dangLam ? 'Xem chi tiết ở Điều phối AI' : 'Mở ở Điều phối AI'}</button></div>
        </div>}
        {!s.ket && !viec && <div className="khung cot"><p className="mo nhoti">Phương án sẽ hiện ở đây. Mỗi phương án có tên phim, câu mở 3 giây, kênh, tuyến nhân vật và điểm ước.</p></div>}
      </div>
    </div>
  </section>;
}
