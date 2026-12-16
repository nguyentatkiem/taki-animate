'use client';
// Màn Movie: chọn nhiều phim đã lưu, xếp thứ tự, ghép thành một phim dài có chương. Phim ghép mở ở Phòng dựng để xem và xuất.
import { useEffect, useState } from 'react';
import { ghepPhim, TOI_DA_CANH } from '@/lib/movie';
import type { TPhim } from '@/lib/schema';
import { so, type Tin } from './ui';

type Luu = { ma: string; ten: string; soCanh: number; dai: number; kho: string };
export default function ManMovie({ nhan, noi, baoLoi }: { nhan: (p: TPhim) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [ds, datDs] = useState<Luu[]>([]), [chon, datChon] = useState<string[]>([]), [ten, datTen] = useState(''), [cho, datCho] = useState(false);
  useEffect(() => { fetch('/api/phim').then(r => r.json()).then(d => datDs((d.ds ?? []).filter((x: Luu) => x.ma !== 'phim-mau'))).catch(() => baoLoi('Không đọc được thư viện phim')); }, [baoLoi]);
  const theo = (m: string) => ds.find(x => x.ma === m)!, tongCanh = chon.reduce((a, m) => a + (theo(m)?.soCanh ?? 0) + 1, 0), tongGiay = chon.reduce((a, m) => a + (theo(m)?.dai ?? 0) + 3, 0);
  const doi = (m: string) => datChon(c => (c.includes(m) ? c.filter(x => x !== m) : [...c, m]));
  const dich = (i: number, d: number) => datChon(c => { const r = [...c], j = i + d; if (j < 0 || j >= r.length) return c; [r[i], r[j]] = [r[j], r[i]]; return r; });
  const ghep = async () => { if (cho) return; datCho(true);
    try { const phim = await Promise.all(chon.map(m => fetch(`/api/phim?ma=${m}`).then(r => r.json()).then(d => { if (!d.phim) throw new Error(`Không mở được phim ${theo(m)?.ten}`); return d.phim as TPhim; })));
      const k = ghepPhim(phim, ten); if (!k.ok) { baoLoi(k.loi.slice(0, 3).join('; ')); datCho(false); return; }
      nhan(k.phim); noi({ chu: `Đã ghép ${chon.length} phim thành "${k.phim.ten}": ${k.phim.canh.length} cảnh. Phim mới đã mở ở Phòng dựng, lồng tiếng lại ở Phòng thu rồi xuất như phim thường.` });
    } catch (e) { baoLoi((e as Error).message); } datCho(false); };
  return <section className="mkenh mtrang">
    <div className="khung cot rong">
      <h3>Movie: ghép nhiều phim thành phim dài</h3>
      <p className="mo nhoti">Mỗi phim thành một chương, mở bằng thẻ chương. Phong cách, khổ và giọng theo phim đầu tiên. Tối đa {TOI_DA_CANH} cảnh.</p>
      <h4>Thư viện · bấm để chọn</h4>
      <div className="goiy">{ds.map(x => <button key={x.ma} className={'chip' + (chon.includes(x.ma) ? ' chon' : '')} onClick={() => doi(x.ma)} title={`${x.soCanh} cảnh, ${x.dai} giây, khổ ${x.kho}`}>{chon.includes(x.ma) ? `${chon.indexOf(x.ma) + 1}. ` : ''}{x.ten}</button>)}</div>
      <h4>Thứ tự chương</h4>
      {chon.length ? <ol>{chon.map((m, i) => <li key={m}>{theo(m)?.ten} <small className="mo">({theo(m)?.soCanh} cảnh, khổ {theo(m)?.kho})</small> <button className="nut nho" onClick={() => dich(i, -1)} disabled={!i}>Lên</button> <button className="nut nho" onClick={() => dich(i, 1)} disabled={i === chon.length - 1}>Xuống</button> <button className="nut nho" onClick={() => doi(m)}>Bỏ</button></li>)}</ol> : <p className="mo">Chưa chọn phim nào.</p>}
      <p className="mo nhoti">Dự kiến {tongCanh} cảnh, khoảng {so(tongGiay / 60)} phút.{new Set(chon.map(m => theo(m)?.kho)).size > 1 ? ' Các phim khác khổ: phim ghép dùng khổ của phim đầu.' : ''}</p>
      <div className="hang"><input type="text" value={ten} onChange={e => datTen(e.target.value)} placeholder="Tên phim ghép (bỏ trống là nối tên các phim)" maxLength={120} />
        <button className="nut chinh" onClick={ghep} disabled={cho || chon.length < 2 || tongCanh > TOI_DA_CANH}>{cho ? 'Đang ghép…' : 'Ghép thành phim dài'}</button></div>
    </div>
  </section>;
}
