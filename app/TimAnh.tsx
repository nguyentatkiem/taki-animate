'use client';
// Ô tìm ảnh thật có giấy phép mở (Wikimedia, Openverse), bấm một ảnh là tải về máy và gắn vào cảnh kèm ghi công.
import { useState } from 'react';

interface UngVien { tieuDe: string; url: string; trang: string; tacGia: string; giayPhep: string; nguon: 'wikimedia' | 'openverse' }
export interface AnhChon { tep: string; gp: string; gpNgan: string; trang: string; tim: string; tieuDe: string }
export function TimAnh({ goiY, chon }: { goiY: string; chon: (a: AnhChon) => void }) {
  const [q, datQ] = useState(goiY), [ds, datDs] = useState<UngVien[] | null>(null), [ghi, datGhi] = useState(''), [dang, datDang] = useState('');
  const tim = async () => { if (!q.trim()) return; datDang('tim'); datGhi(''); try { const d = await (await fetch(`/api/anh?q=${encodeURIComponent(q.trim())}`)).json(); datDs(d.ds ?? []); datGhi((d.ghi ?? []).join('. ') || (d.loi ?? []).join('. ')); } catch { datGhi('Không nối được máy chủ'); } datDang(''); };
  const lay = async (v: UngVien) => { datDang(v.url); try { const r = await fetch('/api/anh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }); const d = await r.json(); if (!r.ok) datGhi((d.loi ?? ['Tải lỗi']).join('. ')); else chon({ ...d, tim: q.trim(), tieuDe: v.tieuDe }); } catch { datGhi('Tải ảnh lỗi'); } datDang(''); };
  return <div className="timanh">
    <div className="hang"><input value={q} onChange={e => datQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && tim()} placeholder="Cụm tìm, tiếng Anh ra nhiều ảnh hơn" /><button className="nut nho" onClick={tim} disabled={!!dang}>{dang === 'tim' ? 'Đang tìm' : 'Tìm'}</button></div>
    {ghi && <p className="mo nhoti">{ghi}</p>}
    {ds && (ds.length ? <div className="luoianh">{ds.map(v => <button key={v.url} title={`${v.tieuDe}\n${v.tacGia} · ${v.giayPhep}`} onClick={() => lay(v)} disabled={!!dang} className={dang === v.url ? 'dang' : ''}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={v.url} alt={v.tieuDe} loading="lazy" referrerPolicy="no-referrer" /><small>{v.giayPhep}</small></button>)}</div> : <p className="mo nhoti">Không thấy ảnh giấy phép mở. Thử cụm tìm khác, tiếng Anh thường ra nhiều hơn.</p>)}
    <p className="mo nhoti">Chỉ nhận CC0, phạm vi công cộng, CC BY, CC BY-SA. Tên tác giả và giấy phép tự in dưới ảnh.</p>
  </div>;
}
