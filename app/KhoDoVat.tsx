'use client';
// Kho đồ vật: xem đồ có sẵn và đồ AI vẽ, nhờ Agent Vẽ đồ vật vẽ thêm, xem sổ tay tay nghề (mẫu học và luật rút từ lỗi).
import { useEffect, useRef, useState } from 'react';
import { KHO } from '@/lib/kho';
import { gopBoiCanh, gopKhoVe, NHOM_VAT, type DoVatAI, type SoTay } from '@/lib/kho-ve';
import { kieuVe } from '@/lib/engine/khung';
import { veVat } from '@/lib/engine/svg';
import type { PhongCach } from '@/lib/phongcach';
import type { Tin } from './ui';

function HinhVat({ ve, goi, co = 52, khung }: { ve: string; goi: PhongCach; co?: number; khung?: number }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current?.getContext('2d'); if (!c) return; c.clearRect(0, 0, co * 2, co * 2); veVat(c, { ve, khung }, kieuVe(goi), co * 0.1, co * 0.1, co * 1.8, co * 1.8); }, [ve, goi, co, khung]);
  return <canvas ref={r} width={co * 2} height={co * 2} style={{ width: co, height: co }} />;
}
/** Nạp đồ vật AI vẽ vào kho chung phía trình duyệt; gọi một lần khi mở Studio, trước khi mở phim. */
export async function napKhoVeKhach() { try { const d = await (await fetch('/api/kho-ve')).json(); if (d.ds) gopKhoVe(d.ds); if (d.bc) gopBoiCanh(d.bc); return d as { ds: Record<string, DoVatAI>; soTay: SoTay }; } catch { return null; } }

export function KhoDoVat({ goi, noi, doi }: { goi: PhongCach; noi: (t: Tin) => void; doi: () => void }) {
  const [chiTiet, datChiTiet] = useState(false), [ten, datTen] = useState(''), [moTa, datMoTa] = useState(''), [nhom, datNhom] = useState(''), [cho, datCho] = useState(0), [so, datSo] = useState<SoTay | null>(null), [ai, datAi] = useState<Record<string, DoVatAI>>({}), [moSo, datMoSo] = useState(false);
  const nap = () => napKhoVeKhach().then(d => { if (d) { datAi(d.ds); datSo(d.soTay); doi(); } });
  useEffect(() => { nap(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!cho) return; const t0 = Date.now(), h = setInterval(() => datCho(Math.max(1, Math.round((Date.now() - t0) / 1000))), 500); return () => clearInterval(h); }, [cho > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const ve = async () => { const t = ten.trim(); if (!t || cho) return; datCho(1); noi({ toi: true, chu: `Vẽ đồ vật mới: ${t}${moTa.trim() ? `, ${moTa.trim()}` : ''}` });
    try { const r = await fetch('/api/kho-ve', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ten: t, moTa: moTa.trim(), nhom, chiTiet }) }), d = await r.json();
      if (r.ok && d.ma) { noi({ chu: `Đã vẽ "${t}" vào kho, ${d.diem}/10 sau ${d.lan} lần vẽ (mã ${d.ma}). Dùng được ngay ở ô Cầm vật, đồ vật trong cảnh và hình giải mã.\n${(d.ghi ?? []).join('\n')}` }); datTen(''); datMoTa(''); await nap(); }
      else noi({ loi: true, chu: `Chưa vẽ đạt "${t}" (cần từ 7 điểm${d.diem !== undefined ? `, bản tốt nhất ${d.diem}/10` : ''}).\n${[...(d.loi ?? []), ...(d.ghi ?? [])].join('\n')}` });
    } catch { noi({ loi: true, chu: 'Không nối được máy chủ.' }); } datCho(0); };
  const xoa = async (k: string) => { if (!confirm(`Bỏ "${KHO.doVat[k]?.ten}" khỏi kho? Phim đang dùng vật này sẽ báo lỗi khi mở.`)) return; const r = await fetch(`/api/kho-ve?ma=${k}`, { method: 'DELETE' }); if (r.ok) { delete (KHO.doVat as Record<string, unknown>)[k]; await nap(); } };
  const dsAi = Object.entries(ai), luat = Object.entries(so?.luat ?? {});
  return <div className="khovat">
    <h4>Kho đồ vật <span className="tem">{Object.keys(KHO.doVat).length}</span>{dsAi.length > 0 && <span className="tem cam">{dsAi.length} AI vẽ</span>}</h4>
    {dsAi.length > 0 && <div className="luoivat">{dsAi.map(([k, v]) => <div key={k} title={`${v.ten} · ${v.diem}/10 · ${v.nhom}${v.moTa ? `\n${v.moTa}` : ''}`}><HinhVat ve={v.ve} goi={goi} khung={v.khung} /><small>{v.ten}{(v.khung ?? 60) > 60 ? ' · chi tiết' : ''}</small><span className={'tem ' + (v.diem >= 8 ? 'xanh' : 'cam')}>{v.diem}</span><button className="xvat" onClick={() => xoa(k)} title="Bỏ khỏi kho">×</button></div>)}</div>}
    <details><summary className="mo nhoti">Xem {Object.keys(KHO.doVat).length - dsAi.length} đồ có sẵn</summary><div className="luoivat">{Object.entries(KHO.doVat).filter(([k]) => !ai[k]).map(([k, v]) => <div key={k} title={`${v.ten} · ${v.nhom}`}><HinhVat ve={v.ve} goi={goi} co={40} /><small>{v.ten}</small></div>)}</div></details>
    <div className="vemoi">
      <input value={ten} onChange={e => datTen(e.target.value)} placeholder="Tên vật, ví dụ: ly trà sữa trân châu" maxLength={40} disabled={!!cho} />
      <input value={moTa} onChange={e => datMoTa(e.target.value)} placeholder="Mô tả thêm (tùy chọn): màu, hình dáng" maxLength={200} disabled={!!cho} />
      <div className="hang"><select value={nhom} onChange={e => datNhom(e.target.value)} disabled={!!cho}><option value="">Nhóm: để agent chọn</option>{NHOM_VAT.map(n => <option key={n}>{n}</option>)}</select>
        <label className="nhoti hang" style={{ margin: 0 }} title="Khung 120x120, 12 đến 40 mảnh, cho máy móc, công trình, vật cần thấy cấu tạo"><input type="checkbox" checked={chiTiet} onChange={e => datChiTiet(e.target.checked)} disabled={!!cho} /> Chi tiết</label>
        <button className="nut chinh nho" onClick={ve} disabled={!ten.trim() || !!cho}>{cho ? `Đang vẽ ${cho} giây` : 'Vẽ đồ vật mới'}</button></div>
      <p className="mo nhoti">Agent vẽ tối đa 3 lần, giám khảo nhìn hình chấm thang 10. Từ 7 điểm vào kho, từ 8 điểm thành mẫu học cho lần vẽ sau. Không vẽ logo hay nhãn hiệu thật.</p>
    </div>
    <button className="nut nho" onClick={() => datMoSo(!moSo)}>Sổ tay tay nghề {luat.length ? `· ${luat.reduce((a, [, l]) => a + l.length, 0)} luật` : ''}</button>
    {moSo && <div className="sotay">{luat.length ? luat.map(([n, l]) => <div key={n}><b>{n}</b><ul>{l.map((x, j) => <li key={j}>{x}</li>)}</ul></div>) : <p className="mo nhoti">Chưa có luật. Giám khảo bắt đủ 3 lỗi trong một nhóm thì agent rút thành luật và tự áp ở lần vẽ sau.</p>}
      {Object.entries(so?.loiCho ?? {}).filter(([, l]) => l.length).map(([n, l]) => <p key={n} className="mo nhoti">{n}: {l.length} lỗi chờ rút luật</p>)}</div>}
  </div>;
}
