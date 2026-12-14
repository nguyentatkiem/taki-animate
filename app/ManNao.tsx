'use client';
// Màn Bộ não AI: chọn model cho từng vai, xem nhật ký từng lần gọi AI, xem sổ tay tay nghề vẽ.
import { useEffect, useState } from 'react';
import type { SoTay } from '@/lib/kho-ve';
import { so } from './ui';

interface LanGoi { luc: number; model: string; giay: number; viec: string; ok: boolean; kyTu: number; anh: number }
interface DuLieu { nguon: string; model: Record<string, string>; vai: Record<string, string>; chon: string[]; nhatKy: LanGoi[]; homNay: number; theoModel: Record<string, { lan: number; giay: number; loi: number }>; soTay: SoTay }
const TEN_MODEL: Record<string, string> = { haiku: 'Haiku (nhanh, rẻ)', sonnet: 'Sonnet (cân bằng)', opus: 'Opus (mạnh nhất)' };
const gio = (t: number) => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

export default function ManNao({ baoLoi }: { baoLoi: (s: string) => void }) {
  const [d, datD] = useState<DuLieu | null>(null);
  const nap = () => fetch('/api/nao').then(r => r.json()).then(datD).catch(() => baoLoi('Không đọc được bộ não AI'));
  useEffect(() => { nap(); const h = setInterval(nap, 15000); return () => clearInterval(h); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const doi = async (vai: string, model: string) => { const r = await fetch('/api/nao', { method: 'POST', body: JSON.stringify({ model: { [vai]: model } }) }); if (r.ok) nap(); else baoLoi('Không lưu được'); };
  if (!d) return <section className="mnao"><p className="mo">Đang đọc bộ não AI…</p></section>;
  const luat = Object.entries(d.soTay.luat), cho = Object.entries(d.soTay.loiCho).filter(([, l]) => l.length);
  return <section className="mnao">
    <div className="khung cot">
      <h4>Model theo vai</h4>
      <p className="mo nhoti">Đang gọi AI qua {d.nguon}. Mỗi người dùng gắn gói hoặc khóa API của chính mình, không dùng chung tài khoản.</p>
      {Object.entries(d.vai).map(([k, t]) => <label key={k} className="o"><span>{t}</span><select value={d.model[k]} onChange={e => doi(k, e.target.value)}>{d.chon.map(m => <option key={m} value={m}>{TEN_MODEL[m] ?? m}</option>)}</select></label>)}
      <h4 style={{ marginTop: 12 }}>Thống kê 300 lần gọi gần nhất</h4>
      <div className="thongke"><div><b>{d.homNay}</b><small>lần hôm nay</small></div>{Object.entries(d.theoModel).map(([m, x]) => <div key={m}><b>{x.lan}</b><small>{m} · trung bình {so(x.giay / Math.max(1, x.lan))} giây{x.loi ? ` · ${x.loi} lỗi` : ''}</small></div>)}</div>
    </div>
    <div className="khung cot rong">
      <h4>Nhật ký gọi AI <span className="tem">{d.nhatKy.length}</span></h4>
      <div className="nhatkyai">{d.nhatKy.length ? d.nhatKy.map((l, i) => <div key={i} className={l.ok ? '' : 'loi'}><span className="mo">{gio(l.luc)}</span><b>{l.model}</b><span title={l.viec}>{l.viec}</span><span className="mo">{so(l.giay)} giây{l.anh ? ` · ${l.anh} ảnh` : ''}{l.ok ? ` · ${l.kyTu} ký tự` : ' · lỗi'}</span></div>) : <p className="mo">Chưa có lần gọi nào được ghi. Nhật ký bắt đầu ghi từ bản này.</p>}</div>
    </div>
    <div className="khung cot">
      <h4>Tay nghề vẽ</h4>
      <p className="mo nhoti">Sổ tay là tệp chữ thường (du-lieu/kho-ve/so-tay.md), đổi model vẫn giữ tay nghề. Hình từ 8 điểm thành mẫu học; đủ 3 lỗi một nhóm thì rút thành luật.</p>
      {luat.length ? luat.map(([n, l]) => <div key={n} className="sotay"><b>{n}</b><ul>{l.map((x, j) => <li key={j}>{x}</li>)}</ul></div>) : <p className="mo nhoti">Chưa có luật nào.</p>}
      {cho.map(([n, l]) => <p key={n} className="mo nhoti">{n}: {l.length} lỗi chờ rút luật</p>)}
    </div>
  </section>;
}
