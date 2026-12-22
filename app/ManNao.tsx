'use client';
// Màn Bộ não AI: chọn model cho từng vai, xem nhật ký từng lần gọi AI, xem sổ tay tay nghề vẽ.
import { useEffect, useState } from 'react';
import type { SoTay } from '@/lib/kho-ve';
import { so } from './ui';

interface LanGoi { luc: number; model: string; giay: number; viec: string; ok: boolean; kyTu: number; anh: number; noLuc?: string; duPhong?: boolean; nguon?: string }
interface Mau { id: string; ten: string; loai: string; diem: number; lyDo: string; dai: number; coLoi: boolean; giamKhao?: { tong: number; luc: number } }
interface DuLieu { duPhong: boolean; chatgpt: string; noLuc: Record<string, string>; tenNoLuc: Record<string, string>; mau: Mau[]; congThuc: Record<string, string>; nguon: string; model: Record<string, string>; vai: Record<string, string>; chon: string[]; nhatKy: LanGoi[]; homNay: number; theoModel: Record<string, { lan: number; giay: number; loi: number }>; soTay: SoTay }
const TEN_MODEL: Record<string, string> = { haiku: 'Haiku (nhanh, rẻ)', sonnet: 'Sonnet (cân bằng)', opus: 'Opus (mạnh nhất)' };
const gio = (t: number) => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

export default function ManNao({ baoLoi }: { baoLoi: (s: string) => void }) {
  const [d, datD] = useState<DuLieu | null>(null), [ban, datBan] = useState(''), [hc, datHc] = useState<{ ten: string; nguoi: number; giamKhao: number; lech: number }[] | null>(null);
  const nap = () => fetch('/api/nao').then(r => r.json()).then(datD).catch(() => baoLoi('Không đọc được bộ não AI'));
  useEffect(() => { nap(); const h = setInterval(nap, 15000); return () => clearInterval(h); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const doiNoLuc = async (m: string, v: string) => { const r = await fetch('/api/nao', { method: 'POST', body: JSON.stringify({ noLuc: { [m]: v } }) }); if (r.ok) nap(); else baoLoi('Không lưu được'); };
  const doi = async (vai: string, model: string) => { const r = await fetch('/api/nao', { method: 'POST', body: JSON.stringify({ model: { [vai]: model } }) }); if (r.ok) nap(); else baoLoi('Không lưu được'); };
  const napMau = async (f: HTMLFormElement) => { const fd = new FormData(f); if (!(fd.get('video') as File)?.size) return baoLoi('Chọn một video mẫu trước'); datBan('Đang tách ảnh và nghe lời video mẫu'); const r = await fetch('/api/nao?viec=napMau', { method: 'POST', body: fd }); const j = await r.json(); datBan(''); if (!r.ok) return baoLoi(j.loi?.join('; ') ?? 'Nạp lỗi'); f.reset(); nap(); };
  const xoaMau = async (id: string) => { await fetch('/api/nao?viec=xoaMau', { method: 'POST', body: JSON.stringify({ id }) }); nap(); };
  const chamMau = async () => { datBan('Giám khảo đang chấm các video mẫu'); const r = await fetch('/api/nao?viec=hieuChinh', { method: 'POST' }); const j = await r.json(); datBan(''); if (!r.ok) return baoLoi(j.loi?.join('; ') ?? 'Chấm lỗi'); datHc(j.kq); nap(); };
  if (!d) return <section className="mnao"><p className="mo">Đang đọc bộ não AI…</p></section>;
  const luat = Object.entries(d.soTay.luat), cho = Object.entries(d.soTay.loiCho).filter(([, l]) => l.length);
  return <section className="mnao">
    <div className="khung cot">
      <h4>Model theo vai</h4>
      <p className="mo nhoti">Đang gọi AI qua {d.nguon}. Mỗi người dùng gắn gói hoặc khóa API của chính mình, không dùng chung tài khoản.</p>
      {Object.entries(d.vai).map(([k, t]) => <label key={k} className="o"><span>{t}</span><select value={d.model[k]} onChange={e => doi(k, e.target.value)}>{d.chon.map(m => <option key={m} value={m}>{TEN_MODEL[m] ?? m}</option>)}</select></label>)}
      <h4 style={{ marginTop: 12 }}>Mức nỗ lực của từng model</h4>
      <p className="mo nhoti">Cao hơn thì nghĩ kỹ hơn, chậm hơn và tốn hạn mức hơn. Tự động là để model tự liệu theo việc.</p>
      {d.chon.map(m => { const ds = Object.keys(d.tenNoLuc), i = Math.max(0, ds.indexOf(d.noLuc[m] ?? 'tudong')); return <label key={m} className="o nolucai"><span>{TEN_MODEL[m] ?? m}</span><span className="hang"><input type="range" min={0} max={ds.length - 1} value={i} onChange={e => doiNoLuc(m, ds[+e.target.value])} /><b>{d.tenNoLuc[ds[i]]}</b></span></label>; })}
      <h4 style={{ marginTop: 12 }}>Khóa dự phòng</h4>
      <p className="mo nhoti">{d.duPhong ? 'Đã có khóa API dự phòng: khi đăng nhập gói Claude trên máy hết hạn hoặc hết hạn mức, xưởng tự thử lại lượt đó bằng khóa này (tính tiền theo API). Nhật ký ghi rõ lượt nào chạy bằng khóa dự phòng.' : 'Chưa có khóa dự phòng. Khi đăng nhập gói Claude trên máy hết hạn, các việc cần AI sẽ dừng. Muốn có dự phòng: mở tệp .env của dự án, dán khóa vào dòng TAKI_KHOA_DU_PHONG= rồi khởi động lại xưởng.'}</p>
      <h4 style={{ marginTop: 12 }}>Dự phòng ChatGPT</h4>
      <p className="mo nhoti">{d.chatgpt ? `Đã có khóa OpenAI, model ${d.chatgpt}. Khi gói Claude hết hạn mức, xưởng tự chạy lượt đó bằng ChatGPT (tính tiền theo API của OpenAI). Nhật ký ghi "ChatGPT" ở lượt đó.` : 'Chưa có khóa OpenAI. Muốn dùng ChatGPT khi gói Claude hết hạn mức: mở tệp .env của dự án, dán khóa vào dòng OPENAI_API_KEY= rồi khởi động lại xưởng.'}</p>
      <h4 style={{ marginTop: 12 }}>Thống kê 300 lần gọi gần nhất</h4>
      <div className="thongke"><div><b>{d.homNay}</b><small>lần hôm nay</small></div>{Object.entries(d.theoModel).map(([m, x]) => <div key={m}><b>{x.lan}</b><small>{m} · trung bình {so(x.giay / Math.max(1, x.lan))} giây{x.loi ? ` · ${x.loi} lỗi` : ''}</small></div>)}</div>
    </div>
    <div className="khung cot rong">
      <h4>Nhật ký gọi AI <span className="tem">{d.nhatKy.length}</span></h4>
      <div className="nhatkyai">{d.nhatKy.length ? d.nhatKy.map((l, i) => <div key={i} className={l.ok ? '' : 'loi'}><span className="mo">{gio(l.luc)}</span><b>{l.model}{l.nguon === 'chatgpt' ? ' · ChatGPT' : l.duPhong ? ' · dự phòng' : ''}{l.noLuc && l.noLuc !== 'tudong' ? ` · ${d.tenNoLuc[l.noLuc] ?? l.noLuc}` : ''}</b><span title={l.viec}>{l.viec}</span><span className="mo">{so(l.giay)} giây{l.anh ? ` · ${l.anh} ảnh` : ''}{l.ok ? ` · ${l.kyTu} ký tự` : ' · lỗi'}</span></div>) : <p className="mo">Chưa có lần gọi nào được ghi. Nhật ký bắt đầu ghi từ bản này.</p>}</div>
    </div>
    <div className="khung cot">
      <h4>Video mẫu chuẩn <span className="tem">{d.mau.length}</span></h4>
      <p className="mo nhoti">Nạp video tốt nhất cùng loại và đặt điểm cho nó. Giám khảo cả phim dùng mẫu làm mốc, nên điểm 90 nghĩa là ngang video bạn chọn. Video mẫu chỉ để so, không chép nội dung.</p>
      {d.mau.map(m => <div key={m.id} className="maucham"><img src={`/api/nao?anhMau=${m.id}`} alt={m.ten} /><div><b>{m.ten}</b><small className="mo">{m.loai === 'chung' ? 'mọi công thức' : d.congThuc[m.loai] ?? m.loai} · {Math.round(m.dai)} giây · bạn đặt {m.diem} điểm{m.giamKhao ? ` · giám khảo chấm ${m.giamKhao.tong}` : ''}{m.coLoi ? '' : ' · chưa nghe được lời'}</small>{m.lyDo ? <small>{m.lyDo}</small> : null}<button className="nho" onClick={() => xoaMau(m.id)}>Xóa</button></div></div>)}
      <form className="napmau" onSubmit={e => { e.preventDefault(); napMau(e.currentTarget); }}>
        <input type="file" name="video" accept="video/mp4,video/quicktime,video/webm" />
        <input name="ten" placeholder="Tên video mẫu" maxLength={120} />
        <select name="loai" defaultValue="chung"><option value="chung">Dùng cho mọi công thức</option>{Object.entries(d.congThuc).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
        <label className="o"><span>Điểm bạn đặt</span><input name="diem" type="number" min={60} max={100} defaultValue={92} /></label>
        <input name="lyDo" placeholder="Vì sao video này tốt (nhịp, câu mở, hình...)" maxLength={300} />
        <button type="submit" className="nut" disabled={!!ban}>Nạp video mẫu</button>
      </form>
      {d.mau.length ? <button className="nut" onClick={chamMau} disabled={!!ban}>Cho giám khảo chấm thử các mẫu</button> : null}
      {ban ? <p className="mo nhoti">{ban}…</p> : null}
      {hc ? <div className="nhoti">{hc.map((x, i) => <p key={i}>{x.ten}: bạn {x.nguoi}, giám khảo {x.giamKhao} ({x.lech > 0 ? '+' : ''}{x.lech}){Math.abs(x.lech) > 6 ? ' · lệch nhiều, chưa nên tin điểm 90' : ' · khớp'}</p>)}</div> : null}
    </div>
    <div className="khung cot">
      <h4>Tay nghề vẽ</h4>
      <p className="mo nhoti">Sổ tay là tệp chữ thường (du-lieu/kho-ve/so-tay.md), đổi model vẫn giữ tay nghề. Hình từ 8 điểm thành mẫu học; đủ 3 lỗi một nhóm thì rút thành luật.</p>
      {luat.length ? luat.map(([n, l]) => <div key={n} className="sotay"><b>{n}</b><ul>{l.map((x, j) => <li key={j}>{x}</li>)}</ul></div>) : <p className="mo nhoti">Chưa có luật nào.</p>}
      {cho.map(([n, l]) => <p key={n} className="mo nhoti">{n}: {l.length} lỗi chờ rút luật</p>)}
    </div>
  </section>;
}
