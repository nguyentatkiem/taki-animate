'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { batDau, tongGiay, type TPhim } from '@/lib/schema';
import type { TLenh } from '@/lib/ops';
import { coGoc, veCanh, veKhung } from '@/lib/engine/khung';
import { AM_NEN, AM_NHAC_MAC_DINH, amNenCua, doanAmNen, dsTiengDong, TIENG_DONG, TIENG_DONG_MAC_DINH, dongCoCua, GIONG, giongCua, NHAC, phanGiong, TEN_GIONG, TEN_NHAC, tocCua, trangTieng, VIENEU, VIENEU_MAC_DINH } from '@/lib/tieng';
/** Danh sách giọng VieNeu cho ô chọn: giọng Bắc lên trước. */
const dsVieNeu = Object.entries(VIENEU).sort((a, b) => Number(b[1].vung === 'Bắc') - Number(a[1].vung === 'Bắc')).map(([k, v]) => [k, `${k} (${v.gioi === 'nam' ? 'nam' : 'nữ'}, giọng ${v.vung}, ${v.mo.split(' · ').pop()!.toLowerCase()})`] as [string, string]);
import { Chon, O, so, type Tin } from './ui';

interface DongCo { ma: string; ten: string; sanSang: boolean; lyDo: string | null }
import { chan, xuatMP4 } from '@/lib/xuat-khach';
import type { KetQuaXuat } from '@/lib/may-chu/xuat';
const TEN_TRANG = { khong: 'không có lời', chua: 'chưa lồng', cu: 'cần lồng lại', du: 'đã lồng' } as const, MAU_TRANG = { khong: '', chua: ' cam', cu: ' do', du: ' xanh' } as const;

/** Màn Tiếng và xuất: phân giọng cho từng vai, lồng tiếng, chọn nhạc nền, rồi xuất MP4 từ đúng các khung hình đang xem. */
export default function ManAmThanh({ phim, layPhim, canh, moCanh, t, phat, bamPhat, tatTieng, datTatTieng, sua, baoLoi, noi, font, longTieng, dangLong, lufs, lenhXuat }: {
  phim: TPhim; layPhim: () => TPhim; canh: number; moCanh: (i: number) => void; t: number; phat: boolean; bamPhat: () => void; tatTieng: boolean; datTatTieng: (v: boolean) => void;
  sua: (lenh: TLenh[], khoa?: string) => boolean; baoLoi: (s: string) => void; noi: (t: Tin) => void; font: number; longTieng: (chi?: number[]) => Promise<boolean>; dangLong: boolean; lufs: number | null; lenhXuat: number;
}) {
  const cv = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(phim.kho), tr = useMemo(() => trangTieng(phim), [phim]), tong = tongGiay(phim);
  const [dongCo, datDongCo] = useState<DongCo[]>([]), [dangNghe, datDangNghe] = useState(''), loa = useRef<HTMLAudioElement | null>(null);
  const [co, datCo] = useState(1080), [fps, datFps] = useState(30), [phuDe, datPhuDe] = useState(true), [tienDo, datTienDo] = useState<{ k: number; chu: string } | null>(null), [kq, datKq] = useState<KetQuaXuat | null>(null), huy = useRef(false);
  useEffect(() => { fetch('/api/tieng').then(r => r.json()).then(d => datDongCo(d.dongCo ?? [])).catch(() => {}); }, []);
  useEffect(() => { const x = cv.current?.getContext('2d'); if (!x) return; if (phat) veKhung(x, phim, t, w * 4, h * 4, { dong: true }); else veCanh(x, phim, phim.canh[canh], 0, 0, w * 4, h * 4, {}); }, [phim, t, phat, canh, w, h, font]);
  useEffect(() => () => { loa.current?.pause(); }, []);

  const soCau = useMemo(() => { const m: Record<string, number> = {}; phim.canh.forEach(c => c.loi.forEach(l => { m[l[0]] = (m[l[0]] ?? 0) + 1; })); return m; }, [phim]);
  const coLoi = phim.dienVien.map((d, i) => ({ d, i })).filter(x => soCau[x.d.id]).sort((a, b) => soCau[b.d.id] - soCau[a.d.id]);
  const [nghe, datNghe] = useState<{ cau: { k: string; goc: string; nghe: string; khop: number; canh: number; j: number; tu?: number[] }[]; nguong: number; giay: number } | null>(null), [dangSoat, datDangSoat] = useState(false);
  // Gắn mốc từng từ nghe được vào các câu chưa có, để phụ đề chạy đúng từ đang đọc (phim lồng tiếng từ trước khi có tính năng này).
  const ganMocTu = (ds: { k: string; canh: number; j: number; tu?: number[] }[]) => { const p = layPhim(), lenh: TLenh[] = ds.filter(x => x.tu?.length && p.canh[x.canh]?.tieng?.[x.j]?.k === x.k && !p.canh[x.canh].tieng![x.j].tu).map(x => ({ op: 'dat' as const, duong: `canh.${x.canh}.tieng.${x.j}.tu`, giaTri: x.tu }));
    if (lenh.length) sua(lenh, 'moc-tu'); };
  const soatLoi = async () => { datDangSoat(true); try { const r = await fetch('/api/tieng', { method: 'POST', body: JSON.stringify({ viec: 'nghe', phim: layPhim() }) }), d = await r.json(); if (!r.ok) baoLoi((d.loi ?? ['Không nghe lại được']).join('; ')); else { datNghe(d); ganMocTu(d.cau); } } catch { baoLoi('Không nối được máy chủ'); } datDangSoat(false); };
  const thieu = tr.filter(x => x === 'chua' || x === 'cu').length, dc = dongCoCua(phim), dcNay = dongCo.find(x => x.ma === dc);
  const phatTep = (khoa: string, url: string) => { loa.current?.pause(); if (dangNghe === khoa) { datDangNghe(''); return; } const a = new Audio(url); loa.current = a; datDangNghe(khoa); a.onended = () => datDangNghe(''); a.play().catch(() => datDangNghe('')); };
  const ngheGiong = async (id: string, giong: string) => { if (dangNghe === 'g' + id) { loa.current?.pause(); datDangNghe(''); return; } const cau = phim.canh.flatMap(c => c.loi).find(l => l[0] === id)?.[2] ?? 'Xin chào, tôi là một nhân vật trong phim này.'; datDangNghe('cho' + id);
    try { const r = await fetch('/api/tieng', { method: 'POST', body: JSON.stringify({ viec: 'thu', giong, ten: phim.vieneu?.[giong] ?? VIENEU_MAC_DINH[giong], cau, toc: tocCua(phim), dongCo: dc, ngon: phim.ngon }) }), d = await r.json(); if (!r.ok) { baoLoi((d.loi ?? ['Không đọc thử được']).join('; ')); datDangNghe(''); return; } datDangNghe(''); phatTep('g' + id, `/api/tieng?tep=${d.tep}`); } catch { baoLoi('Không nối được máy chủ'); datDangNghe(''); } };
  const tuPhan = () => { const p = layPhim(), doi = phanGiong(p), lenh: TLenh[] = p.dienVien.map((d, i) => ({ op: 'dat' as const, duong: `dienVien.${i}.giong`, giaTri: doi[d.id] ?? giongCua(d) })).filter((l, i) => p.dienVien[i].giong !== l.giaTri && soCau[p.dienVien[i].id]);
    if (!lenh.length) { noi({ chu: 'Các vai đã có giọng riêng, không cảnh nào có hai người chung giọng.' }); return; } if (sua(lenh)) noi({ chu: `Đã phân giọng cho ${lenh.length} vai. Cảnh nào đã lồng tiếng bằng giọng cũ thì cần lồng lại.` }); };

  const xuat = useCallback(async () => {
    if (tienDo) return; const p = layPhim(), t0 = performance.now();
    huy.current = false; datKq(null); datTienDo({ k: 0, chu: 'Đang mở bộ nén video' });
    try {
      const d = await xuatMP4(p, { co, fps, phuDe, huy: () => huy.current, tienDo: (k, chu) => datTienDo({ k, chu }) });
      datKq(d); const lech = d.lufs === null ? '' : ` Âm lượng đo được ${so(d.lufs)} LUFS.`;
      noi({ chu: `Xuất xong: ${d.rong}x${d.cao}, ${d.fps} khung mỗi giây, dài ${so(d.dai)} giây, nặng ${so(d.mb)} MB.${lech}${d.coGiong ? '' : ' Bản này chưa có giọng đọc.'}`, ghi: `tệp ${d.tep} · ${so((performance.now() - t0) / 1000)} giây` });
    } catch (e) { baoLoi((e as Error).message); }
    datTienDo(null);
  }, [tienDo, layPhim, co, fps, phuDe, noi, baoLoi]);
  const daChay = useRef(lenhXuat); useEffect(() => { if (lenhXuat !== daChay.current) { daChay.current = lenhXuat; xuat(); } }, [lenhXuat, xuat]);

  return (<div className="mat">
    <div className="cot">
      <h3>Phân vai giọng <span className="tem">{coLoi.length}</span><button className="nut nho" style={{ marginLeft: 'auto' }} onClick={tuPhan}>Tự phân giọng</button></h3>
      {coLoi.map(({ d, i }) => { const g = giongCua(d); return <div className="vaigiong" key={d.id}><div><b>{d.ten}</b><small>{d.vai || 'chưa ghi vai'} · {soCau[d.id]} câu</small></div>
        <Chon gt={g} ds={Object.entries(TEN_GIONG)} doi={v => sua([{ op: 'dat', duong: `dienVien.${i}.giong`, giaTri: v }])} />
        <button className={'nut nho' + (dangNghe === 'g' + d.id ? ' bat' : '')} title="Nghe thử một câu của vai này" disabled={dangNghe === 'cho' + d.id} onClick={() => ngheGiong(d.id, g)}>{dangNghe === 'cho' + d.id ? '…' : dangNghe === 'g' + d.id ? '■' : '▶'}</button>
        {dc === 'vieneu' && <span className="giongvn" title="Giọng VieNeu của vai giọng này"><Chon gt={phim.vieneu?.[g] ?? VIENEU_MAC_DINH[g]} ds={dsVieNeu} doi={v => sua([{ op: 'dat', duong: 'vieneu', giaTri: { ...(phim.vieneu ?? {}), [g]: v } }])} /></span>}</div>; })}
      {!coLoi.length && <p className="mo nhoti">Phim chưa có câu lời nào. Viết lời ở màn Dựng phim trước.</p>}
      <p className="mo nhoti" style={{ marginTop: 8 }}>Mỗi giọng là giọng gốc của động cơ được chỉnh cao độ và nhịp. Hai người cùng nói trong một cảnh nên khác giọng để người nghe phân biệt được.</p>
      <h4>Giọng đọc</h4>
      <O nhan="Động cơ"><Chon gt={dc} ds={(dongCo.length ? dongCo : [{ ma: dc, ten: dc, sanSang: true, lyDo: null }]).map(x => [x.ma, x.ten + (x.sanSang ? '' : ' · chưa sẵn sàng')])} doi={v => sua([{ op: 'dat', duong: 'dongCo', giaTri: v }])} /></O>
      {dcNay && !dcNay.sanSang && <p className="nhoti" style={{ color: '#B91C1C' }}>Động cơ này {dcNay.lyDo}.</p>}
      <h4>Soát lời đã đọc <button className="nut nho" style={{ float: 'right' }} disabled={dangSoat || !tr.some(x => x === 'du')} onClick={soatLoi}>{dangSoat ? 'Đang nghe…' : 'Nghe lại để soát'}</button></h4>
      {nghe && (() => { const sai = nghe.cau.filter(x => x.khop < nghe.nguong); return <div className="nghelai">
        <p className="nhoti">{nghe.cau.length} câu, {sai.length ? `${sai.length} câu nghi đọc sai` : 'không câu nào lệch lời'} · nghe trong {so(nghe.giay)} giây</p>
        {sai.map(x => <div key={x.k} className="caulech"><b>Cảnh {x.canh + 1} · khớp {Math.round(x.khop * 100)}%</b><small>Lời: {x.goc}</small><small>Nghe được: {x.nghe || '(không nghe ra chữ)'}</small><button className="nut nho" onClick={() => phatTep('n' + x.k, `/api/tieng?tep=${x.k}.wav`)}>▶ Nghe</button></div>)}
      </div>; })()}
      {dc === 'vieneu' && <p className="mo nhoti">VieNeu chạy ngay trên máy này, không gửi lời ra ngoài, lần đầu mất khoảng 15 giây để bật. Mỗi vai giọng dùng một giọng VieNeu; đổi giọng của một vai thì mọi người cùng vai đổi theo. Giấy phép thương mại của model VieNeu chưa được tác giả xác nhận rõ: hỏi tác giả trước khi đăng video kiếm tiền.</p>}
      {dc === 'may' && <p className="mo nhoti">Giọng của máy Mac dùng để nghe thử và căn hình. Trước khi đăng video kiếm tiền, hãy đổi sang một động cơ có giấy phép thương mại.</p>}
      <O nhan={`Tốc độ x${tocCua(phim).toFixed(2).replace('.', ',')}`}><input type="range" min={80} max={150} step={5} value={Math.round(tocCua(phim) * 100)} onChange={e => sua([{ op: 'dat', duong: 'tocNoi', giaTri: +e.target.value / 100 }], 'tocNoi')} /></O>
    </div>
    <div className="san sanat">
      <div className="khung"><canvas ref={cv} width={w * 4} height={h * 4} /></div>
      <div className="dk">
        <button className="tron" title="Phát hoặc dừng" onClick={bamPhat}>{phat ? '■' : '▶'}</button>
        <button className={'nut nho' + (tatTieng ? ' bat' : '')} onClick={() => datTatTieng(!tatTieng)}>{tatTieng ? 'Đang tắt tiếng' : 'Tắt tiếng'}</button>
        <b style={{ fontVariantNumeric: 'tabular-nums' }}>{so(t)} / {so(tong)} giây</b>
        <span className="mo">{lufs === null ? '' : `Bản trộn ${so(lufs)} LUFS`}</span>
        <span style={{ marginLeft: 'auto' }} className="hang">
          <button className="nut chinh" disabled={dangLong || !thieu || (!!dcNay && !dcNay.sanSang)} onClick={() => longTieng()}>{dangLong ? 'Đang lồng tiếng…' : thieu ? `Lồng tiếng ${thieu} cảnh còn thiếu` : 'Đã lồng đủ tiếng'}</button>
          <button className="nut" disabled={dangLong || (!!dcNay && !dcNay.sanSang)} title="Đọc lại mọi cảnh, kể cả cảnh đã lồng" onClick={() => longTieng(phim.canh.map((_, i) => i))}>Lồng lại hết</button>
        </span>
      </div>
      <div className="cot bangtieng">
        {phim.canh.map((c, i) => <div key={i} className={'dongtieng' + (i === canh ? ' chon' : '')} onClick={() => moCanh(i)}>
          <b>{i + 1}. {c.ten}</b><span className="mo">{c.loi.length} câu · {so(c.dai)} giây · từ giây {so(batDau(phim, i))}</span>
          <span className={'tem' + MAU_TRANG[tr[i]]}>{TEN_TRANG[tr[i]]}</span>
          <button className="nut nho" disabled={dangLong || !c.loi.length} onClick={e => { e.stopPropagation(); longTieng([i]); }}>{tr[i] === 'du' ? 'Lồng lại' : 'Lồng'}</button>
        </div>)}
      </div>
    </div>
    <div className="cot">
      <h3>Nhạc nền</h3>
      <div className="hang"><Chon gt={phim.nhac ?? ''} ds={[['', 'Không nhạc'], ...Object.entries(TEN_NHAC)]} doi={v => sua([v ? { op: 'dat', duong: 'nhac', giaTri: v } : { op: 'xoa', duong: 'nhac' }])} />
        <button className={'nut nho' + (dangNghe === 'nhac' ? ' bat' : '')} disabled={!phim.nhac} title="Nghe thử bài nhạc" onClick={() => phatTep('nhac', `/api/tieng?nhac=${phim.nhac}`)}>{dangNghe === 'nhac' ? '■' : '▶'}</button></div>
      {phim.nhac && NHAC[phim.nhac] && <p className="mo nhoti">{NHAC[phim.nhac].bai}. Giấy phép CC0, dùng thương mại được, không cần ghi công.</p>}
      <O nhan="Độ to nhạc"><input type="range" min={0} max={100} step={5} disabled={!phim.nhac} value={Math.round((phim.amNhac ?? AM_NHAC_MAC_DINH) * 100)} onChange={e => sua([{ op: 'dat', duong: 'amNhac', giaTri: +e.target.value / 100 }], 'amNhac')} /></O>
      <p className="mo nhoti">Nhạc tự hạ nhỏ khi có lời và trở lại khi hết lời. Cả bản trộn được kéo về −14 LUFS, mức chuẩn của các nền tảng video.</p>
      <h3 style={{ marginTop: 12 }}>Tiếng động và âm nền</h3>
      <O nhan="Độ to"><input type="range" min={0} max={100} step={5} value={Math.round((phim.tiengDong ?? TIENG_DONG_MAC_DINH) * 100)} onChange={e => sua([{ op: 'dat', duong: 'tiengDong', giaTri: +e.target.value / 100 }], 'tiengDong')} /></O>
      {(() => { const c = phim.canh[canh], tu = amNenCua({ ...c, amNen: undefined }), ds = dsTiengDong(phim), nen = doanAmNen(phim); return <>
        <O nhan={`Âm nền cảnh ${canh + 1}`}><Chon gt={c.amNen === undefined ? '__tu' : c.amNen} ds={[['__tu', `Tự chọn theo bối cảnh${tu ? ` (${AM_NEN[tu].ten.toLowerCase()})` : ''}`], ['', 'Tắt'], ...Object.entries(AM_NEN).map(([k, v]) => [k, v.ten] as [string, string])]} doi={v => sua([v === '__tu' ? { op: 'xoa', duong: `canh.${canh}.amNen` } : { op: 'dat', duong: `canh.${canh}.amNen`, giaTri: v }])} /></O>
        <p className="mo nhoti">{(phim.tiengDong ?? TIENG_DONG_MAC_DINH) > 0 ? `${ds.length} tiếng động tự đặt theo hình thông tin và lúc đổi cảnh (cảnh này: ${ds.filter(d => d.t >= batDau(phim, canh) && d.t < batDau(phim, canh) + c.dai).map(d => TIENG_DONG[d.k].ten.toLowerCase()).join(', ') || 'không có'}); ${nen.length} đoạn âm nền. Âm nền cũng tự lùi xuống khi có lời.` : 'Đang tắt tiếng động và âm nền.'} Kho tiếng do máy tự tổng hợp, dùng thương mại được.</p>
      </>; })()}
      <h3 style={{ marginTop: 12 }}>Xuất video</h3>
      <O nhan="Cỡ hình"><Chon gt={String(co)} ds={[['1080', `1080p (${chan(w * 1080 / Math.min(w, h))}x${chan(h * 1080 / Math.min(w, h))})`], ['720', `720p (${chan(w * 720 / Math.min(w, h))}x${chan(h * 720 / Math.min(w, h))})`]]} doi={v => datCo(+v)} /></O>
      <O nhan="Khung mỗi giây"><Chon gt={String(fps)} ds={[['30', '30'], ['24', '24'], ['60', '60']]} doi={v => datFps(+v)} /></O>
      <label className="hang nhoti" style={{ marginBottom: 8 }}><input type="checkbox" checked={phuDe} onChange={e => datPhuDe(e.target.checked)} /> In phụ đề vào hình</label>
      {thieu > 0 && <p className="nhoti" style={{ color: '#C2410C' }}>Còn {thieu} cảnh chưa có tiếng. Xuất bây giờ thì các cảnh đó im lặng.</p>}
      {tienDo ? <><div className="thanhtd"><i style={{ width: `${tienDo.k * 100}%` }} /></div><div className="hang"><span className="mo nhoti" style={{ flex: 1 }}>{tienDo.chu}</span><button className="nut nho" onClick={() => { huy.current = true; }}>Dừng</button></div></>
        : <button className="nut chinh" style={{ width: '100%' }} disabled={dangLong} onClick={xuat}>Xuất MP4 · {so(tong)} giây</button>}
      {kq && <div className="kqxuat">
        <video src={`/api/xuat?tep=${kq.tep}`} controls preload="metadata" />
        <small>{kq.rong}x{kq.cao} · {kq.fps} khung/giây · {so(kq.dai)} giây · {so(kq.mb)} MB{kq.lufs !== null ? ` · ${so(kq.lufs)} LUFS` : ''}</small>
        <a className="nut chinh" href={`/api/xuat?tep=${kq.tep}&tai=1`} download={kq.tep}>Tải về máy</a>
      </div>}
    </div>
  </div>);
}
