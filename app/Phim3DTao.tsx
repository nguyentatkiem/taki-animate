'use client';
// Tạo phim 3D: chọn thể loại, phong cách, nhân vật, rồi chọn hoặc gõ đề tài. Mọi thứ khác có sẵn giá trị tốt và nằm trong phần Tùy chỉnh.
import { useId, useMemo, useState } from 'react';
import { KIEU_3D } from '@/lib/phim-3d';
import { TEN_BC3_MA, TEN_CHAT3, TEN_HU, TEN_KHUON, TEN_MAT3, TEN_PHUC3, TEN_THAN3, TEN_TROI, TEN_VAT_3D_MA } from '@/lib/ba-chieu/ten';
import { MON_KH, tenMon } from '@/lib/ba-chieu/ten-khoa-hoc';
import { MAU_KH } from '@/lib/khoa-hoc-mau';
import { CACH_KH, cachTheoGiay, CHUNG_KH, doanNhom, NHOM_KH, TEN_NEN_GON, type CachKH, type DeTaiKH } from '@/lib/khoa-hoc-nhom';
import { THE_LOAI } from '@/lib/the-loai-3d';
import { truyenMau } from '@/lib/truyen-mau';
import type { NhanVat } from '@/lib/nhan-vat-3d';
import Phim3DChon, { doanCua, laDoanGoi } from './Phim3DChon';
import { mau, phutGiay, type Form, type Tom } from './Phim3DChung';

const KHO_CHU: [string, string, string[]][] = [
  ['Khuôn mặt, mắt, dáng', 'máy tự chia để các vai không giống nhau, tả trong mô tả vai thì theo bạn', [...Object.values(TEN_KHUON), ...Object.values(TEN_MAT3), ...Object.values(TEN_THAN3)]],
  ['Trang phục', 'ghi trong mô tả vai, ví dụ: mặc áo dài, bác sĩ, học sinh, công nhân', Object.values(TEN_PHUC3)],
  ['Đồ vật và con vật', 'nhắc tên trong lời là hiện ra', Object.values(TEN_VAT_3D_MA)],
  ['Thời tiết, không khí', 'ghi sau tên cảnh, hoặc để AI chọn', Object.values(TEN_TROI)],
  ['Hiệu ứng', 'máy tự đặt theo cảm xúc và lời', Object.values(TEN_HU)]];
/** Mọi thứ hợp với thể loại, người dùng đổi lại cái nào cũng được. */
const macDinh = (m: string) => { const t = THE_LOAI[m]; return { theLoai: m, kieu: t.kieu, giay: t.giay, kho: t.kho, phuDe: t.phuDe, chat: t.chat, dang: t.dang, doan: [] }; };
export const f0 = (theLoai: string): Form => ({ ...macDinh(theLoai), deTai: '', them: '', treo: false, noi: '', kb: '', san: false, noiChon: [], nhom: theLoai === 'khoahoc' ? 'cothe' : '', ghim: [], ghimGoi: false });
/** Số đo trên các phim đã làm trong máy, ngày 31/12/2026. */
const TOKEN = { ngan: '28 đến 33 nghìn', lap: '36 đến 67 nghìn', ke: '36 đến 56 nghìn' };

/** Bảng chọn món: ảnh thật chụp từ engine, xếp theo nhóm. */
function KhoMon({ id, nhom, chon, doi }: { id: string; nhom: string; chon: string[]; doi: (ds: string[]) => void }) {
  const [xem, datXem] = useState(''), k = xem || nhom, ds = k === 'chung' ? CHUNG_KH.mon : NHOM_KH[k].mon;
  return <div id={id} popover="auto" className="k3kho">
    <header><b>Chọn món cho phim</b><span className="mo">{chon.length}/8 món. Không chọn thì AI tự chọn.</span><button type="button" className="nut nho" popoverTarget={id} popoverTargetAction="hide">Xong</button></header>
    <div className="k3tab" role="group" aria-label="Nhóm món">{[...Object.entries(NHOM_KH).map(([m, n]) => [m, n.ten]), ['chung', 'Khối ghép']].map(([m, t]) => <button key={m} type="button" aria-pressed={m === k} onClick={() => datXem(m)}>{t}</button>)}</div>
    <div className="k3mon">{ds.map(m => { const co = chon.includes(m); return <button key={m} type="button" aria-pressed={co} disabled={!co && chon.length >= 8} onClick={() => doi(co ? chon.filter(x => x !== m) : [...chon, m])}><img alt="" loading="lazy" src={`/phim-3d/mon/${m}.jpg`} /><span>{tenMon(m).split(',')[0]}</span></button>; })}</div>
  </div>;
}

export default function Phim3DTao({ f, datF, ban, tao, thoi, ds, mo, cua, datCua }: { cua: NhanVat[]; datCua: (ds: NhanVat[]) => void; f: Form; datF: (f: Form) => void; ban: boolean; tao: () => void; thoi?: () => void; ds: Tom[]; mo: (id: string) => void }) {
  const kh = f.kieu === 'khoahoc', k = KIEU_3D[f.kieu], t = THE_LOAI[f.theLoai], idKho = useId(), cach = cachTheoGiay(f.giay), n = kh ? NHOM_KH[f.nhom] : null;
  const dung = (f.san ? f.kb : f.deTai).trim(), cu = useMemo(() => (kh ? ds.filter(x => x.nhom === f.nhom) : []), [ds, kh, f.nhom]);
  /* Đổi thể loại thì đổi theo bộ hợp nhất, nhưng giữ bài đã dán, lời dặn và đoàn vai người dùng tự chọn. */
  const doi = (m: string) => { const tuChon = f.doan.length > 0 && !laDoanGoi(f); datF({ ...f0(m), san: f.san, kb: f.kb, them: f.them, deTai: f.san ? f.deTai : '', ...(tuChon ? { doan: f.doan.slice(0, m === 'khoahoc' ? 2 : 4) } : {}) }); };
  const chonDeTai = (d: DeTaiKH) => { const m = d.mau ? MAU_KH.find(x => x.ten === d.mau) : null; datF({ ...f, deTai: d.hoi, san: !!m, kb: m?.kb ?? '', giay: m ? m.giay ?? f.giay : CACH_KH[d.cach].giay, ghim: m ? [] : d.mon, ghimGoi: !m }); };
  const chonGoi = (g: string, i: number) => { const m = truyenMau(g); datF({ ...f, deTai: g, san: !!m, kb: m?.kb ?? '', giay: m?.giay ?? f.giay, doan: !f.doan.length || laDoanGoi(f) ? doanCua(f.theLoai, i) : f.doan }); };
  const go = (deTai: string) => datF({ ...f, deTai, doan: laDoanGoi(f) ? [] : f.doan, nhom: (kh && doanNhom(deTai)) || f.nhom, ghim: f.ghimGoi ? [] : f.ghim, ghimGoi: false });
  const token = f.san ? 'Không tốn token' : `Khoảng ${kh ? TOKEN[cach] : TOKEN.ke} token`;

  return <div className="k3tao" style={mau(n?.mau ?? t.mau)}>
    <div className="k3form">
      <div className="k3dau">{thoi ? <button type="button" className="nut" onClick={thoi}>‹ Tất cả phim</button> : null}<h2>{f.noi ? 'Viết phần tiếp theo' : 'Phim 3D mới'}</h2></div>

      {f.noi ? <p className="mo">Giữ nguyên thể loại, phong cách và nhân vật của phần trước.</p> : <Phim3DChon f={f} datF={datF} doi={doi} cua={cua} datCua={datCua} ds={ds} />}

      <section>
        <div className="k3hang"><h3>{f.san ? 'Bài viết của bạn' : kh ? 'Câu hỏi của phim' : 'Đề tài'}</h3>{f.noi ? null : <div className="doan" role="group" aria-label="Cách viết"><button type="button" aria-pressed={!f.san} className={f.san ? '' : 'chon'} onClick={() => datF({ ...f, san: false, kb: '' })}>AI viết giúp</button><button type="button" aria-pressed={f.san} className={f.san ? 'chon' : ''} onClick={() => datF({ ...f, san: true })}>Tôi có sẵn bài</button></div>}</div>
        {f.san ? <>
          <input type="text" value={f.deTai} onChange={e => datF({ ...f, deTai: e.target.value })} placeholder="Tên phim" aria-label="Tên phim 3D" />
          <textarea rows={9} value={f.kb} onChange={e => datF({ ...f, kb: e.target.value })} aria-label={kh ? 'Bài viết có sẵn' : 'Truyện có sẵn'} placeholder={kh ? 'Dán đoạn giải thích viết thường vào đây, mỗi câu một ý.\n\nVì sao cái bơm xe đạp nóng lên khi bơm nhanh?\nBạn ép pít tông xuống, khí bên trong bị nén lại.' : 'Dán truyện viết thường vào đây. Lời thoại ghi "Tên: câu nói".\n\nTối hôm đó mình ngồi đếm tiền trong cửa hàng.\nChồng: Tiền đi đâu hết rồi?\nMình mở sổ ra, chết lặng.'} />
          <small className="mo">{kh ? 'Máy nhặt danh từ thành món, động từ thành chuyển động. Hình đơn giản hơn bản AI viết.' : 'Máy tự chia cảnh, chọn nơi chốn, cú máy, nét mặt, đồ vật, nhạc và tiếng động theo chữ bạn viết.'}</small></>
        : <textarea className="k3hoi" rows={2} value={f.deTai} onChange={e => go(e.target.value)} placeholder={kh ? 'Gõ câu hỏi, ví dụ: Vì sao trời lạnh thì thở ra khói' : 'Viết một câu là đủ'} aria-label="Đề tài phim 3D" />}
        {n ? <div className="k3dt" role="group" aria-label={`Gợi ý nhóm ${n.ten}`}>{n.deTai.map(d => (
          <button key={d.hoi} type="button" aria-pressed={f.deTai === d.hoi} onClick={() => chonDeTai(d)}><span className="k3bo">{d.mon.slice(0, 3).map(m => <img key={m} alt="" loading="lazy" src={`/phim-3d/mon/${m}.jpg`} />)}</span><b>{d.hoi}</b><small>{d.mau ? <em>Có sẵn kịch bản, không tốn token</em> : `${CACH_KH[d.cach].ten}, ${phutGiay(CACH_KH[d.cach].giay)}`}</small></button>))}</div>
        : (f.san && !truyenMau(f.deTai)) || f.noi ? null : <div className="b3goi">{t.goi.map((g, i) => <button key={g} type="button" aria-pressed={f.deTai === g} className={`nut nho${truyenMau(g) ? ' k3mau' : ''}`} onClick={() => chonGoi(g, i)}>{g}{truyenMau(g) ? <em>Có sẵn kịch bản, không tốn token</em> : null}</button>)}</div>}
        {n && cu.length ? <details className="k3cu"><summary>Bạn đã làm {cu.length} phim trong nhóm này</summary><div>{cu.map(x => <button key={x.id} type="button" className="nut nho" onClick={() => mo(x.id)}>{x.ten}</button>)}</div></details> : null}
      </section>

      {kh && !f.san ? <section><h3>Cách kể</h3><div className="k3cach" role="group" aria-label="Cách kể">{(Object.keys(CACH_KH) as CachKH[]).map(c => (
        <div key={c} className={c === cach ? 'chon' : ''}><button type="button" aria-pressed={c === cach} onClick={() => datF({ ...f, giay: CACH_KH[c].giay })}><b>{CACH_KH[c].ten}</b><small>{CACH_KH[c].mo}</small></button><span className="k3giay" role="group" aria-label={`Độ dài ${CACH_KH[c].ten}`}>{CACH_KH[c].ds.map(g => <button key={g} type="button" aria-pressed={g === f.giay} onClick={() => datF({ ...f, giay: g })}>{phutGiay(g)}</button>)}</span></div>))}</div></section> : null}

      {n && !f.san ? <section><div className="k3hang"><h3>Món trong phim</h3><button type="button" className="nut nho" popoverTarget={idKho}>Chọn món</button></div>
        {f.ghim.length ? <div className="k3ghim">{f.ghim.map(m => <button key={m} type="button" title="Bỏ món này" aria-label={`Bỏ ${tenMon(m).split(',')[0]}`} onClick={() => datF({ ...f, ghim: f.ghim.filter(x => x !== m), ghimGoi: false })}><img alt="" src={`/phim-3d/mon/${m}.jpg`} /><span>{tenMon(m).split(',')[0]}</span><i aria-hidden="true">×</i></button>)}</div> : <p className="mo">AI tự chọn trong {Object.keys(MON_KH).length} món. Bấm Chọn món nếu bạn muốn chắc chắn có thứ gì trên hình.</p>}
        <KhoMon id={idKho} nhom={f.nhom} chon={f.ghim} doi={ghim => datF({ ...f, ghim, ghimGoi: false })} /></section> : null}

      <details className="k3them"><summary>Tùy chỉnh <span className="mo">{kh || f.san ? '' : `${phutGiay(f.giay)}, `}{f.phuDe ? 'có phụ đề' : 'không phụ đề'}</span></summary><div>
                <div className="pdo">
          {kh || f.san ? null : <label>Độ dài<select value={f.giay} onChange={e => datF({ ...f, giay: Number(e.target.value) })}>{k.dsGiay.map(g => <option key={g} value={g}>{phutGiay(g)}</option>)}</select></label>}
          <label>Phụ đề<select value={f.phuDe ? '1' : ''} onChange={e => datF({ ...f, phuDe: !!e.target.value })}><option value="1">Chạy theo lời</option><option value="">Không có</option></select></label>
        </div>
        {f.san ? null : <label className="k3o">Dặn thêm Biên kịch<input type="text" value={f.them} onChange={e => datF({ ...f, them: e.target.value })} placeholder={kh ? 'Ví dụ: giải thích cho học sinh lớp sáu' : 'Ví dụ: kết vui, không ai to tiếng'} /></label>}
        {f.san || kh ? null : <label className="hang"><input type="checkbox" checked={f.treo} onChange={e => datF({ ...f, treo: e.target.checked })} /> Đây là phần 1, dừng ở đoạn gay cấn để làm phần tiếp</label>}
        {kh || f.san ? null : <details><summary>Chọn bối cảnh{f.noiChon.length ? `: ${f.noiChon.length} nơi` : `, có ${Object.keys(TEN_BC3_MA).length} nơi`}</summary><div className="b3canh">{Object.entries(TEN_BC3_MA).map(([m, t]) => { const co = f.noiChon.includes(m); return <button key={m} type="button" aria-pressed={co} className={co ? 'chon' : ''} onClick={() => datF({ ...f, noiChon: co ? f.noiChon.filter(x => x !== m) : [...f.noiChon, m].slice(-6) })}><img alt="" loading="lazy" src={`/phim-3d/canh/${m}.jpg`} /><span>{t}</span></button>; })}</div><small className="mo">Không chọn thì AI tự chọn theo truyện. Chọn tối đa 6 nơi.</small></details>}
        {kh ? null : <details><summary>Kho trang phục, đồ vật, hiệu ứng</summary>{KHO_CHU.map(([t, c, v]) => <p key={t} className="b3kho"><b>{t}</b> <span className="mo">({c})</span><br />{v.join(', ')}</p>)}</details>}
      </div></details>
    </div>

    <aside className="k3tom">
      <img alt="" src={n ? `/phim-3d/nhom/${f.nhom}.jpg` : `/phim-3d/theloai/${f.theLoai}.jpg`} />
      <div><b>{f.deTai.trim() || (kh ? 'Chọn hoặc gõ một câu hỏi' : 'Viết đề tài để bắt đầu')}</b>
        <dl><dt>Thể loại</dt><dd>{t.ten}{n ? `, ${n.ten}` : ''}</dd>{f.san ? null : <><dt>Độ dài</dt><dd>{kh ? `${CACH_KH[cach].ten}, ` : ''}{phutGiay(f.giay)}</dd></>}<dt>Hình</dt><dd>{TEN_CHAT3[f.chat]}, {f.kho === '9:16' ? 'dọc' : 'ngang'}</dd>{n && !f.san ? <><dt>Nền hay dùng</dt><dd>{n.nen.slice(0, 3).map(x => TEN_NEN_GON[x]).join(', ')}</dd></> : null}{f.noi ? null : <><dt>Nhân vật</dt><dd>{f.doan.length ? f.doan.map((v, i) => (t.ban && !i ? 'Bạn' : v.ten)).join(', ') : 'AI tự chọn'}</dd></>}<dt>AI</dt><dd>{token}</dd></dl>
        <button type="button" className="nut chinh to" disabled={!dung || ban} onClick={tao}>{f.san ? 'Dựng phim' : 'Viết kịch bản'}</button>
        <small className="mo">Bạn xem hình từng cảnh rồi mới xuất. Máy không tự đăng.</small></div>
    </aside>
  </div>;
}
