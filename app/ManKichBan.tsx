'use client';
// Màn Kịch bản: đọc và sửa lời cả phim trên một trang như kịch bản giấy. Mỗi cảnh: lời từng người, cảm xúc, chữ trên hình, tốc độ đọc.
import { demTieng, TEN_NGON, type TPhim } from '@/lib/schema';
import type { TLenh } from '@/lib/ops';
import { Nhap, so } from './ui';

const NHANH = 4.6; // tiếng mỗi giây: nhanh hơn mức này là người xem nghe không kịp

export default function ManKichBan({ phim, sua, moCanh, nhoAgent }: { phim: TPhim; sua: (l: TLenh[]) => boolean; moCanh: (i: number) => void; nhoAgent: (t: string) => void }) {
  const tongTieng = phim.canh.reduce((a, c) => a + c.loi.reduce((b, l) => b + demTieng(l[2]), 0), 0), tongGiay = phim.canh.reduce((a, c) => a + c.dai, 0);
  const nguoi = phim.dienVien.map(d => [d.id, d.ten] as const);
  return <section className="mkb">
    <div className="kbdau">
      <div><b>{phim.canh.length} cảnh · {tongTieng} tiếng · {so(tongGiay)} giây</b><span className="mo"> · trung bình {so(tongTieng / Math.max(1, tongGiay))} tiếng mỗi giây · {TEN_NGON[phim.ngon ?? 'vi']}</span></div>
      <div className="hang">
        <button className="nut" onClick={() => nhoAgent('Đọc lại cả kịch bản, sửa những câu dài quá 18 tiếng và những câu khó hiểu, giữ nguyên số liệu')}>Agent soát lời cả phim</button>
        <button className="nut" onClick={() => nhoAgent('Viết lại câu mở đầu cảnh 1 cho móc mạnh hơn trong 3 giây đầu')}>Viết lại câu móc</button>
      </div>
    </div>
    <div className="kbds">
      {phim.canh.map((c, i) => { const tieng = c.loi.reduce((a, l) => a + demTieng(l[2]), 0), tocDo = tieng / c.dai;
        return <article key={i} className="kbcanh">
          <header><span className="socanh">{i + 1}</span><Nhap gt={c.ten} ghi={v => sua([{ op: 'dat', duong: `canh.${i}.ten`, giaTri: v.slice(0, 60) }])} />
            <span className={'tem' + (tocDo > NHANH ? ' cam' : '')} title="Tiếng mỗi giây">{so(c.dai)} giây · {so(tocDo)} tiếng/giây</span>
            <span className="mo">{c.mau}</span><button className="nut nho" onClick={() => moCanh(i)}>Mở trong phòng dựng</button></header>
          {c.chu.map((u, j) => <div className="kbchu" key={'c' + j}><span className="mo">{u.k === 'td' ? 'Tiêu đề' : 'Nhãn'}</span><Nhap gt={u.t} ghi={v => sua([{ op: 'dat', duong: `canh.${i}.chu.${j}.t`, giaTri: v.slice(0, 60) }])} /></div>)}
          {c.loi.map((l, j) => <div className="kbloi" key={j}>
            <select value={l[0]} onChange={e => sua([{ op: 'dat', duong: `canh.${i}.loi.${j}.0`, giaTri: e.target.value }])} aria-label="Người nói">{nguoi.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            <Nhap className="camxuc" gt={l[1]} goiY="cảm xúc" choRong ghi={v => sua([{ op: 'dat', duong: `canh.${i}.loi.${j}.1`, giaTri: v.slice(0, 30) }])} />
            <Nhap nhieuDong gt={l[2]} ghi={v => sua([{ op: 'dat', duong: `canh.${i}.loi.${j}.2`, giaTri: v.slice(0, 200) }, { op: 'dat', duong: `canh.${i}.tieng`, giaTri: undefined }])} />
            <small className={demTieng(l[2]) > 18 ? 'cam' : 'mo'}>{demTieng(l[2])}</small>
            <button className="nut nho" title="Bỏ câu này" disabled={c.loi.length <= 1} onClick={() => sua([{ op: 'xoa', duong: `canh.${i}.loi.${j}` }, { op: 'dat', duong: `canh.${i}.tieng`, giaTri: undefined }])}>×</button>
          </div>)}
          {c.loi.length < 4 && <button className="nut nho" onClick={() => sua([{ op: 'chen', duong: `canh.${i}.loi`, giaTri: [c.loi.at(-1)?.[0] ?? phim.dienVien[0].id, 'điềm đạm', 'Câu mới'] }, { op: 'dat', duong: `canh.${i}.tieng`, giaTri: undefined }])}>Thêm câu</button>}
        </article>; })}
    </div>
  </section>;
}
