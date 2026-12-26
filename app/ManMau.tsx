'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { TPhim } from '@/lib/schema';
import type { TLenh } from '@/lib/ops';
import { coGoc, veCanh } from '@/lib/engine/khung';
import { apMau, boCongThuc, CONG_THUC, dangKyCongThuc, dungCanh, MAU_CANH, NHOM_MAU, soCanhCua, type CongThuc } from '@/lib/mau-canh';
import type { Tin } from './ui';

const GOI_DE_TAI: Record<string, string> = { kinhdoanh60: 'Ví dụ: vì sao shop mỹ phẩm bán chạy mà cuối tháng vẫn thiếu tiền nhập hàng', trandanh: 'Ví dụ: trận Bạch Đằng năm 938', giaima: 'Ví dụ: bên trong một chiếc máy in hóa đơn nhiệt' };
/** Cảnh mẫu để xem thử: mẫu được áp lên cảnh đang mở; cảnh không có lời thì mượn một câu của người dẫn. */
function canhThu(p: TPhim, i: number, mau: string) { const r = apMau(p, i, mau); return r.ok ? r.phim : { ...p, canh: p.canh.map((c, j) => (j === i ? dungCanh(p, { mau, ten: c.ten, loi: [[p.dienVien[0].id, 'điềm đạm', 'Câu ví dụ']] }, i) : c)) }; }
function Hinh({ p, i, co, font }: { p: TPhim; i: number; co: number; font: number }) {
  const r = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(p.kho);
  useEffect(() => { const x = r.current?.getContext('2d'); if (x) veCanh(x, p, p.canh[i], 0, 0, w * co, h * co, { phuDe: false }); }, [p, i, w, h, co, font]);
  return <canvas ref={r} width={w * co} height={h * co} />;
}

/** Màn Mẫu: thư viện 24 mẫu cảnh áp được lên cảnh đang mở, và 3 công thức dựng cả phim từ một đề tài. */
export default function ManMau({ phim, layPhim, canh, datCanh, sua, nhan, baoLoi, noi, font, moDung }: {
  phim: TPhim; layPhim: () => TPhim; canh: number; datCanh: (i: number) => void; sua: (lenh: TLenh[], khoa?: string) => boolean; nhan: (p: TPhim) => void; baoLoi: (s: string) => void; noi: (t: Tin) => void; font: number; moDung: (i: number) => void;
}) {
  const c = phim.canh[canh], [chon, datChon] = useState(c?.mau && MAU_CANH[c.mau] ? c.mau : 'Số liệu lớn'), [ma, datMa] = useState('kinhdoanh60'), [deTai, datDeTai] = useState(''), [cho, datCho] = useState(false), [giay, datGiay] = useState(0);
  const thu = useMemo(() => canhThu(phim, canh, chon), [phim, canh, chon]), ba = useMemo(() => (['16:9', '9:16', '1:1'] as const).map(k => ({ ...thu, kho: k })), [thu]);
  const mini = useMemo(() => Object.fromEntries(Object.keys(MAU_CANH).map(m => [m, canhThu(phim, canh, m)])), [phim, canh]);
  useEffect(() => { if (!cho) return; const t0 = Date.now(), h = setInterval(() => datGiay(Math.round((Date.now() - t0) / 1000)), 500); return () => clearInterval(h); }, [cho]);
  const [sc, datSc] = useState(''), [, datBan] = useState(0);
  useEffect(() => { fetch('/api/cong-thuc').then(r => r.json()).then((d: { ds?: { ma: string; ct: CongThuc }[] }) => { d.ds?.forEach(x => dangKyCongThuc(x.ma, x.ct)); datBan(v => v + 1); }).catch(() => {}); }, []);
  const saoChep = async (f: File | undefined) => { if (!f || sc) return; if (f.size > 300e6) { baoLoi('Video mẫu quá lớn, tối đa 300 MB'); return; } datSc('Đang gửi video và bóc nhịp cảnh, khoảng 1 đến 2 phút');
    noi({ toi: true, chu: `Sao chép công thức từ video mẫu: ${f.name}` });
    try { const r = await fetch(`/api/cong-thuc?viec=saoChep&ten=${encodeURIComponent(f.name)}`, { method: 'POST', body: f }), d = await r.json();
      if (!r.ok || !d.ma) noi({ loi: true, chu: 'Chưa bóc được công thức.\n' + (d.loi ?? []).join('\n') });
      else { dangKyCongThuc(d.ma, d.ct); datMa(d.ma); datBan(v => v + 1); noi({ chu: `Đã tạo công thức "${d.ct.ten}" từ ${d.soCat} cảnh của video mẫu: ${d.ct.nhip.length} phần, ${soCanhCua(d.ct).join(' đến ')} cảnh, ${d.ct.giay.join(' đến ')} giây.${d.nhanXet ? '\n' + d.nhanXet : ''}\nChỉ lấy cấu trúc và nhịp, không chép lời, hình hay nhân vật của video mẫu.` }); }
    } catch { noi({ loi: true, chu: 'Không nối được máy chủ.' }); } datSc(''); };
  const xoaCT = async (k: string) => { if (!confirm(`Xóa công thức "${CONG_THUC[k]?.ten}"?`)) return; const r = await fetch(`/api/cong-thuc?ma=${k}`, { method: 'DELETE' }); if (r.ok) { boCongThuc(k); if (ma === k) datMa('kinhdoanh60'); datBan(v => v + 1); } };
  const m = MAU_CANH[chon], ct = CONG_THUC[ma] ?? CONG_THUC.kinhdoanh60, [a, b] = soCanhCua(ct);
  const ap = () => { const r = apMau(layPhim(), canh, chon); if (!r.ok) { baoLoi('Không áp được mẫu: ' + r.loi.join('; ')); return; } if (sua([{ op: 'dat', duong: `canh.${canh}`, giaTri: r.phim.canh[canh] }])) noi({ chu: `Đã áp mẫu "${chon}" vào cảnh ${canh + 1}. Lời và người trong cảnh giữ nguyên${m.hinh && m.hinh !== 'dong' && !c.hinh ? '; hình đang dùng mục ví dụ, bạn sửa mục ở cột phải màn Dựng phim hoặc nhờ agent điền.' : '.'}` }); };
  const chen = () => { const p = layPhim(), moi = dungCanh(p, { mau: chon, ten: chon, loi: [[p.dienVien[0].id, 'điềm đạm', 'Câu lời mới']] }, canh + 1, c.bc); if (sua([{ op: 'chen', duong: 'canh', viTri: canh + 1, giaTri: moi }])) { datCanh(canh + 1); noi({ chu: `Đã chèn cảnh mới theo mẫu "${chon}" sau cảnh ${canh + 1}.` }); } };
  const dung = async () => { const d0 = deTai.trim(); if (!d0 || cho) return; datCho(true); datGiay(0); noi({ toi: true, chu: `Dựng phim theo công thức ${ct.ten}: ${d0}` });
    try { const r = await fetch('/api/cong-thuc', { method: 'POST', body: JSON.stringify({ phim: layPhim(), ma, deTai: d0 }) }), d = await r.json();
      if (!r.ok || !d.phim) noi({ loi: true, chu: 'Chưa dựng được phim. Phim của bạn giữ nguyên.\n' + (d.loi ?? []).join('\n') });
      else { nhan(d.phim); noi({ chu: `Đã dựng ${d.soCanh} cảnh, dài ${String(d.dai).replace('.', ',')} giây theo công thức ${ct.ten}. Bố cục do phần mềm xếp, bạn xem ngay được. Bấm Ctrl Z để về phim cũ.`, buoc: [...(d.themDV?.length ? [`Thêm diễn viên: ${d.themDV.join(', ')}`] : []), ...d.lech.map((x: string) => 'Còn lệch: ' + x)], ghi: `${d.nguon} · ${String(d.giay).replace('.', ',')} giây${d.lan > 1 ? ' · agent viết lại 1 lần' : ''}` }); moDung(0); }
    } catch { noi({ loi: true, chu: 'Không nối được máy chủ AI.' }); } datCho(false); };

  return (<div className="mmau">
    <div className="cot">
      <h3>Mẫu cảnh <span className="tem">{Object.keys(MAU_CANH).filter(k => !MAU_CANH[k].an).length}</span></h3>
      {NHOM_MAU.map(n => <div key={n}><h4>{n}</h4><div className="luoimau">{Object.entries(MAU_CANH).filter(([, x]) => x.nhom === n && !x.an).map(([k]) => <div key={k} className={'themau' + (chon === k ? ' chon' : '') + (c?.mau === k ? ' dang' : '')} onClick={() => datChon(k)} title={MAU_CANH[k].mo}><Hinh p={mini[k]} i={canh} co={0.5} font={font} /><b>{k}</b></div>)}</div></div>)}
    </div>
    <div className="san sanmau">
      <div className="khung"><Hinh p={thu} i={canh} co={4} font={font} /></div>
      <div className="bakho">{ba.map(p => <div key={p.kho}><Hinh p={p} i={canh} co={1.2} font={font} /><small>{p.kho}</small></div>)}</div>
      <div className="dk">
        <div style={{ flex: 1, minWidth: 0 }}><b>{chon}</b> <span className="mo">· {m.mo}. {m.nv[1] ? `${m.nv[0] === m.nv[1] ? m.nv[0] : `${m.nv[0]} đến ${m.nv[1]}`} vai` : 'không vai'} · {m.dai[0]} đến {m.dai[1]} giây</span><div className="mo nhoti">Ô cần điền: {m.o}</div></div>
        <button className="nut" onClick={chen}>Chèn cảnh mới sau cảnh {canh + 1}</button>
        <button className="nut chinh" onClick={ap}>Áp vào cảnh {canh + 1}</button>
      </div>
      <div className="hang" style={{ overflowX: 'auto', margin: 0 }}>{phim.canh.map((x, i) => <button key={i} className={'nut nho' + (i === canh ? ' bat' : '')} title={x.mau} onClick={() => datCanh(i)}>{i + 1}</button>)}</div>
    </div>
    <div className="cot">
      <h3>Công thức phim <span className="tem">{Object.keys(CONG_THUC).length}</span></h3>
      {Object.entries(CONG_THUC).map(([k, x]) => <div key={k} className={'theke' + (ma === k ? ' chon' : '')} onClick={() => datMa(k)}><b>{x.ten}</b><small>{x.mo}. {soCanhCua(x).join(' đến ')} cảnh, {x.giay[0]} đến {x.giay[1]} giây.</small></div>)}
      <div className="saochep">
        <b>Sao chép công thức từ video mẫu</b>
        <small className="mo">Đưa một video bạn thấy cuốn. Agent bóc điểm cắt cảnh, nhìn từng cảnh rồi viết ra nhịp, số cảnh, kiểu hình thành công thức mới. Chỉ lấy cấu trúc và nhịp, không chép lời, hình hay nhân vật.</small>
        <label className={'nut' + (sc ? ' tat' : '')}>{sc || 'Chọn tệp video mẫu'}<input type="file" accept="video/*" hidden disabled={!!sc} onChange={e => { saoChep(e.target.files?.[0]); e.target.value = ''; }} /></label>
      </div>
      {ct.rieng && <div className="riengct"><span className="tem">Riêng · từ {ct.rieng.tuVideo} · {ct.rieng.soCat} cảnh, {String(ct.rieng.giayMau).replace('.', ',')} giây</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/cong-thuc?anh=${ma}`} alt="Bảng khung hình video mẫu" /><button className="nut nho" onClick={() => xoaCT(ma)}>Xóa công thức này</button></div>}
      <h4>Nhịp của công thức</h4>
      <ol className="nhipct">{ct.nhip.map(n => <li key={n.ten}><b>{n.ten}</b> <span className="mo">({n.so[0] === n.so[1] ? n.so[0] : `${n.so[0]}–${n.so[1]}`} cảnh)</span><small>{n.viec}</small></li>)}</ol>
      <h4>Đề tài</h4>
      <textarea rows={3} value={deTai} placeholder={GOI_DE_TAI[ma] ?? GOI_DE_TAI[ct.goc ?? ''] ?? 'Đề tài phim'} onChange={e => datDeTai(e.target.value)} disabled={cho} />
      <button className="nut chinh" style={{ width: '100%', marginTop: 6 }} disabled={cho || !deTai.trim()} onClick={dung}>{cho ? `Agent đang viết… ${giay} giây` : `Dựng phim ${a} đến ${b} cảnh`}</button>
      <p className="mo nhoti" style={{ marginTop: 6 }}>Agent chỉ viết nội dung từng cảnh. Phần mềm tự xếp người, hình, máy quay theo mẫu, nên bản thô xem được ngay. Phim mới thay phim đang mở, bấm Ctrl Z để quay lại.</p>
    </div>
  </div>);
}
