'use client';
// Màn Kênh: template kênh gói sẵn phong cách, kiểu vẽ, công thức, nhạc, khổ, mẫu tiêu đề, hashtag, lịch đăng.
// Chọn kênh, đưa đề tài, giao cho dây chuyền. Đoàn diễn viên và giọng lấy theo phim đang mở.
import { useState } from 'react';
import { KENH } from '@/lib/kenh';
import { CONG_THUC } from '@/lib/mau-canh';
import { KHO } from '@/lib/kho';
import { TEN_KIEU_NV } from '@/lib/kho';
import { NHAC } from '@/lib/tieng';
import type { TPhim } from '@/lib/schema';
import type { Tin } from './ui';

export default function ManKenh({ layPhim, giao, noi, baoLoi }: { layPhim: () => TPhim; giao: (id: string) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [ma, datMa] = useState(Object.keys(KENH)[0]), [deTai, datDeTai] = useState(''), [cheDo, datCheDo] = useState<'a' | 'b'>('b'), [cho, datCho] = useState(false), k = KENH[ma];
  const giaoViec = async (tuSan = false) => { if (cho || (!tuSan && !deTai.trim())) return; datCho(true);
    try { const r = await fetch('/api/day-chuyen', { method: 'POST', body: JSON.stringify({ viec: 'them', kenh: ma, ma: k.congThuc, deTai: tuSan ? '' : deTai.trim(), goiY: tuSan ? k.mo : undefined, cheDo, phim: layPhim() }) }), d = await r.json();
      if (!r.ok) baoLoi((d.loi ?? ['Lỗi']).join('; ')); else { noi({ chu: `Đã giao kênh "${k.ten}" ${tuSan ? 'tự săn đề tài' : `đề tài "${deTai.trim()}"`} cho dây chuyền (${cheDo === 'a' ? 'chạy thẳng tới cuối' : 'dừng 2 điểm cho bạn duyệt'}).` }); datDeTai(''); giao(d.viec.id); }
    } catch { baoLoi('Không nối được máy chủ'); } datCho(false); };
  return <section className="mkenh">
    <div className="dskenh">{Object.entries(KENH).map(([m, x]) => <button key={m} className={'thekenh' + (m === ma ? ' chon' : '')} onClick={() => datMa(m)}>
      <b>{x.ten}</b><small>{x.mo}</small>
      <span className="hang"><span className="tem">{x.kho}</span><span className="tem">{KHO.goi.find(g => g.k === x.goi)?.ten}</span><span className="tem">{CONG_THUC[x.congThuc]?.ten}</span></span></button>)}</div>
    <div className="khung cot rong">
      <h3>{k.ten}</h3>
      <div className="bangkenh">
        <span>Công thức phim</span><b>{CONG_THUC[k.congThuc]?.ten} ({CONG_THUC[k.congThuc]?.giay.join(' đến ')} giây)</b>
        <span>Phong cách</span><b>{KHO.goi.find(g => g.k === k.goi)?.ten} · nhân vật {TEN_KIEU_NV[k.kieuNV]}</b>
        <span>Nhạc nền</span><b>{NHAC[k.nhac]?.ten}</b>
        <span>Khổ</span><b>{k.kho}{k.kho === '16:9' ? ', kèm bản Shorts 9:16' : ''}</b>
        <span>Mẫu tiêu đề</span><b>{k.mauTieuDe}</b>
        <span>Hashtag cố định</span><b>{k.hashtag.join(' ')}</b>
        <span>Lịch đăng gợi ý</span><b>{k.lich} (bạn tự đăng, phần mềm không đăng)</b>
      </div>
      <h4>Đề tài</h4>
      <textarea rows={2} value={deTai} onChange={e => datDeTai(e.target.value)} placeholder={`Ví dụ: ${k.goiYDeTai[0]}`} maxLength={300} />
      <div className="goiy">{k.goiYDeTai.map(g => <button key={g} className="chip" onClick={() => datDeTai(g)}>{g}</button>)}</div>
      <div className="hang" style={{ marginTop: 8 }}>
        <select value={cheDo} onChange={e => datCheDo(e.target.value as 'a' | 'b')}><option value="b">Dừng 2 điểm cho tôi duyệt</option><option value="a">Chạy thẳng tới MP4</option></select>
        <button className="nut chinh" onClick={() => giaoViec()} disabled={cho || !deTai.trim()}>{cho ? 'Đang giao…' : 'Giao cho dây chuyền'}</button>
        <button className="nut" onClick={() => giaoViec(true)} disabled={cho}>Để agent tự săn đề tài</button>
      </div>
      <p className="mo nhoti">Đoàn diễn viên và giọng lấy theo phim đang mở. Phong cách, kiểu vẽ, nhạc, khổ lấy theo kênh.</p>
    </div>
  </section>;
}
