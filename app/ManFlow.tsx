'use client';
// Màn Nhân vật Flow: soạn prompt Flow cho từng cảnh, nhập clip bạn đã tạo trên Google Flow vào cảnh.
// Phần mềm không mở Flow hay Chrome thay bạn: bạn tự dán prompt, tự tải clip về rồi nhập ở đây.
import { useState } from 'react';
import { promptFlow } from '@/lib/flow';
import type { TLenh } from '@/lib/ops';
import type { TPhim } from '@/lib/schema';
import { so, type Tin } from './ui';

export default function ManFlow({ phim, sua, noi, baoLoi }: { phim: TPhim; sua: (l: TLenh[]) => void; noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [mo, datMo] = useState<number | null>(null), [cho, datCho] = useState<number | null>(null);
  const nhap = async (i: number, f?: File) => { if (!f) return; datCho(i);
    try { const r = await fetch('/api/clip', { method: 'POST', body: f }), d = await r.json(); if (!r.ok) { baoLoi((d.loi ?? ['Lỗi']).join('; ')); datCho(null); return; }
      sua([{ op: 'dat', duong: `canh.${i}.clip`, giaTri: d }, { op: 'dat', duong: `canh.${i}.dai`, giaTri: Math.max(1.5, Math.min(40, d.dai)) }]);
      noi({ chu: `Đã nhập clip ${so(d.dai)} giây vào cảnh ${i + 1}${d.tieng ? ', dùng tiếng của clip thay giọng đọc' : ', clip không có tiếng nên giữ giọng đọc'}. Cảnh dài theo clip.` });
    } catch { baoLoi('Không gửi được clip lên máy chủ'); } datCho(null); };
  return <section className="mkenh mtrang">
    <div className="khung cot rong">
      <h3>Người thật quay bằng Flow</h3>
      <p className="mo nhoti">Mỗi cảnh có sẵn prompt cho Google Flow (nhân vật @Tôi, giọng Bắc, mặt đủ sáng). Bạn tự tạo clip trên Flow, tải MP4 về máy rồi nhập vào cảnh. Clip tối đa 20 giây, phủ kín khung, phụ đề vẫn chạy trên clip.</p>
      <ol className="dsflow">{phim.canh.map((c, i) => <li key={i} className={c.clip ? 'coclip' : ''}>
        <b>{c.ten}</b> <small className="mo">{so(c.dai)} giây{c.clip ? ` · đã có clip ${so(c.clip.dai)} giây${c.clip.tieng ? ' có tiếng' : ''}` : ''}</small>
        <div className="hang">
          <button className="nut nho" onClick={() => datMo(mo === i ? null : i)}>{mo === i ? 'Ẩn prompt' : 'Xem prompt Flow'}</button>
          <button className="nut nho" onClick={() => navigator.clipboard.writeText(promptFlow(phim, c)).then(() => noi({ chu: `Đã chép prompt Flow của cảnh ${i + 1}.` }), () => baoLoi('Không chép được, bấm Xem prompt rồi chép tay'))}>Chép prompt</button>
          <label className="nut nho">{cho === i ? 'Đang tách clip…' : c.clip ? 'Thay clip' : 'Nhập clip MP4'}<input type="file" accept="video/mp4,video/quicktime" hidden disabled={cho !== null} onChange={e => nhap(i, e.target.files?.[0])} /></label>
          {c.clip && <button className="nut nho" onClick={() => sua([{ op: 'xoa', duong: `canh.${i}.clip` }])}>Bỏ clip</button>}
        </div>
        {mo === i && <textarea readOnly rows={5} value={promptFlow(phim, c)} />}
      </li>)}</ol>
    </div>
  </section>;
}
