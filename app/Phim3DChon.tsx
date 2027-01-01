'use client';
// Ba lựa chọn đầu tiên của phim 3D: thể loại, phong cách, nhân vật. Mỗi thẻ cho thấy đang chọn gì, bấm vào thì bảng chọn mở ngay bên dưới.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { KHO } from '@/lib/kho';
import { VIENEU } from '@/lib/tieng';
import { TEN_CHAT3, TEN_KHUON, TEN_KINH3, TEN_MAT3, TEN_PHUC3, TEN_THAN3 } from '@/lib/ba-chieu/ten';
import { doanNhom, NHOM_KH } from '@/lib/khoa-hoc-nhom';
import { KHO_NV, NHOM_NV, type NhanVat } from '@/lib/nhan-vat-3d';
import { NHOM_CHAT, NHOM_TL, TEN_DANG, THE_LOAI } from '@/lib/the-loai-3d';
import { mau, type Form, type Tom } from './Phim3DChung';

export type Dang = 'nguoi' | 'tron';
export const anhNV = (v: NhanVat, dang: Dang) => (v.nhom === 'cuatoi' ? `/api/phim-3d?nv=${v.ma}` : `/phim-3d/nv${dang === 'tron' ? '-tron' : ''}/${v.ma}.jpg`);
/** Đoàn vai hợp với một câu gợi ý. */
export const doanCua = (theLoai: string, i = 0): NhanVat[] => (THE_LOAI[theLoai].goiVai?.[i] ?? THE_LOAI[theLoai].vai).map(m => KHO_NV.find(v => v.ma === m)).filter((v): v is NhanVat => !!v);
const maDoan = (ds: NhanVat[]) => ds.map(v => v.ma).join();
/** Đoàn đang có là của câu gợi ý, không phải người dùng tự chọn. */
export const laDoanGoi = (f: Form) => THE_LOAI[f.theLoai].goi.some((_, i) => maDoan(doanCua(f.theLoai, i)) === maDoan(f.doan));
type Mo = '' | 'tl' | 'pc' | 'nv';

function Tl({ f, datF, doi }: { f: Form; datF: (f: Form) => void; doi: (theLoai: string) => void }) {
  return <>{Object.entries(NHOM_TL).map(([g, n]) => <section key={g} className="k3khoi"><h4>{n.ten}<span>{n.mo}</span></h4>
    <div className="k3nhom" role="group" aria-label={n.ten}>{Object.entries(THE_LOAI).filter(([, t]) => t.nhom === g).map(([m, t]) => (
      <button key={m} type="button" style={mau(t.mau)} aria-pressed={f.theLoai === m} onClick={() => { if (m !== f.theLoai) doi(m); }}><img alt="" src={m === 'khoahoc' ? '/phim-3d/khoahoc.jpg' : `/phim-3d/theloai/${m}.jpg`} /><b>{t.ten}</b><small>{t.mo}</small></button>))}</div>
    {g === 'giaithich' && f.kieu === 'khoahoc' ? <div className="k3con"><b>Khoa học về gì?</b><div role="group" aria-label="Nhóm khoa học">{Object.entries(NHOM_KH).map(([m, x]) => (
      <button key={m} type="button" style={mau(x.mau)} title={x.mo} aria-pressed={f.nhom === m} onClick={() => datF({ ...f, nhom: m, ...(f.nhom !== m && !f.san ? { deTai: doanNhom(f.deTai) === m ? f.deTai : '', ghim: [], ghimGoi: false } : {}) })}><img alt="" src={`/phim-3d/nhom/${m}.jpg`} />{x.ten}</button>))}</div></div> : null}
  </section>)}</>;
}

function Pc({ f, datF }: { f: Form; datF: (f: Form) => void }) {
  return <>
    <div className="k3hangchat">{Object.entries(NHOM_CHAT).map(([g, n]) => <section key={g} className="k3khoi" style={{ flexGrow: n.chat.length }}><h4>{n.ten}</h4><div className="k3chat" role="group" aria-label={n.ten}>{n.chat.map(m => (
      <button key={m} type="button" aria-pressed={f.chat === m} onClick={() => datF({ ...f, chat: m })}><img alt="" src={`/phim-3d/kieu/${m}-${f.dang}.jpg`} /><span>{TEN_CHAT3[m]}</span></button>))}</div></section>)}</div>
    <div className="k3hangchat">
      {f.kieu === 'khoahoc' ? null : <section className="k3khoi" style={{ flexGrow: 2 }}><h4>Dáng nhân vật</h4><div className="k3dang" role="group" aria-label="Dáng nhân vật">{(Object.keys(TEN_DANG) as Dang[]).map(m => (
        <button key={m} type="button" aria-pressed={f.dang === m} onClick={() => datF({ ...f, dang: m })}><img alt="" src={`/phim-3d/kieu/${f.chat}-${m}.jpg`} /><span><b>{TEN_DANG[m].ten}</b><small>{TEN_DANG[m].mo}</small></span></button>))}</div></section>}
      <section className="k3khoi"><h4>Khổ hình</h4><div className="k3giay" role="group" aria-label="Khổ hình">{(['9:16', '16:9'] as const).map(k => <button key={k} type="button" aria-pressed={f.kho === k} onClick={() => datF({ ...f, kho: k })}>{k === '9:16' ? 'Dọc 9:16' : 'Ngang 16:9'}</button>)}</div></section>
    </div></>;
}

const O = ({ nhan, gt, doi, ds, trong }: { nhan: string; gt: string; doi: (v: string) => void; ds: Record<string, string>; trong?: string }) => <label>{nhan}<select value={gt} onChange={e => doi(e.target.value)}>{trong ? <option value="">{trong}</option> : null}{Object.entries(ds).map(([m, t]) => <option key={m} value={m}>{t}</option>)}</select></label>;
const RAU = { 'ria mép': 'Ria mép', 'râu quai nón': 'Râu quai nón', 'râu dê': 'Râu dê', 'râu dài': 'Râu dài' };
const mucTheo = (hinh: string, k: string) => hinh.match(new RegExp(`(?:^|,\\s*)${k}=([^,]+)`, 'u'))?.[1].trim() ?? '';
const tach = (v: NhanVat | null) => { const h = v?.hinh ?? '', p = (v?.vai ?? '').split(',').map(x => x.trim()); return { ma: v?.nhom === 'cuatoi' ? v.ma : 't0', ten: v?.ten ?? '', gioi: /nam|trai/i.test(p[0]) ? 'nam' : 'nữ', tuoi: p[1]?.match(/\d+/)?.[0] ?? '30', nghe: p.slice(p[1]?.match(/\d/) ? 2 : 1).join(', '), toc: mucTheo(h, 'tóc') || 'bob', mauToc: mucTheo(h, 'màu tóc') || '#22191a', da: mucTheo(h, 'da'), ao: mucTheo(h, 'áo') || '#F2784B', phuc: mucTheo(h, 'trang phục'), khuon: mucTheo(h, 'khuôn') || 'traixoan', mat: mucTheo(h, 'mắt') || 'tron', than: mucTheo(h, 'dáng') || 'thuong', pk: mucTheo(h, 'phụ kiện'), quan: mucTheo(h, 'quần'), kinh: mucTheo(h, 'kính'), net: mucTheo(h, 'nét'), giong: h.match(/(?:^|,)\s*giọng=([^,]+)/u)?.[1].trim() ?? '', rau: Object.keys(RAU).find(r => h.includes(r)) ?? '' }; };
type Nan = ReturnType<typeof tach>;
const gop = (o: Nan): NhanVat => ({ ma: o.ma, nhom: 'cuatoi', ten: o.ten.trim() || 'Chưa đặt tên', vai: [o.gioi, `${Number(o.tuoi) || 30} tuổi`, o.nghe.trim()].filter(Boolean).join(', '), hinh: [`tóc=${o.toc}`, `màu tóc=${o.mauToc}`, o.da && `da=${o.da}`, `áo=${o.ao}`, o.phuc && `trang phục=${o.phuc}`, `khuôn=${o.khuon}`, `mắt=${o.mat}`, `dáng=${o.than}`, o.pk && `phụ kiện=${o.pk}`, o.quan && `quần=${o.quan}`, o.kinh && `kính=${o.kinh}`, o.net && `nét=${o.net}`, o.giong && `giọng=${o.giong}`, o.gioi === 'nam' && o.rau].filter(Boolean).join(', ') });
const DA = { '#FFE3CF': 'Trắng', '#F5C9A2': 'Sáng', '#E0A878': 'Vàng nâu', '#B87848': 'Nâu', '#7A4A2E': 'Nâu đậm' };

/** Nặn nhân vật: hình đổi ngay theo từng lựa chọn, vẽ bằng đúng bộ vẽ của phim. */
function Nan({ goc, xong, dong }: { goc: NhanVat | null; xong: (ds: NhanVat[]) => void; dong: () => void }) {
  const r = useRef<HTMLDialogElement>(null), c = useRef<HTMLCanvasElement>(null), [o, datO] = useState<Nan>(() => tach(goc)), [loi, datLoi] = useState(''), [ban, datBan] = useState(false), id = useId();
  useEffect(() => { r.current?.showModal(); }, []);
  useEffect(() => { let bo = false; const h = setTimeout(async () => { try { const { veChanDung } = await import('@/lib/ba-chieu/chan-dung'); if (!bo && c.current) { veChanDung(c.current, gop(o)); datLoi(''); } } catch (e) { if (!bo) datLoi(`Chưa vẽ được: ${(e as Error).message}`); } }, 120); return () => { bo = true; clearTimeout(h); }; }, [o]);
  const d = (k: keyof Nan) => (v: string) => datO({ ...o, [k]: v }), [rieng, datRieng] = useState<string[]>([]);
  useEffect(() => { fetch('/api/phim-3d?giong=1').then(q => q.json()).then(x => datRieng(x.giong ?? [])).catch(() => {}); }, []);
  const dsGiong = { ...Object.fromEntries([...new Set([...rieng, ...(o.giong && !(o.giong in VIENEU) ? [o.giong] : [])])].map(t => [t, `${t} (giọng riêng)`])), ...Object.fromEntries(Object.entries(VIENEU).filter(([, v]) => v.gioi === (o.gioi === 'nam' ? 'nam' : 'nu')).map(([t, v]) => [t, `${t}, miền ${v.vung}`])) };
  const luu = async () => { if (!o.ten.trim()) { datLoi('Đặt tên cho nhân vật rồi lưu.'); return; } datBan(true); try { const x = await fetch('/api/phim-3d?viec=luuNV', { method: 'POST', body: JSON.stringify({ nv: gop(o), anh: c.current!.toDataURL('image/jpeg', 0.86) }) }).then(q => q.json()); if (x.nv) xong(x.nv); else datLoi((x.loi ?? ['Chưa lưu được']).join('; ')); } catch (e) { datLoi((e as Error).message); } finally { datBan(false); } };
  return <dialog ref={r} className="k3hop k3nan" aria-labelledby={id} onClose={dong}><div>
    <header><h3 id={id}>{o.ma === 't0' ? 'Tạo nhân vật' : 'Sửa nhân vật'}</h3><button type="button" className="nut nho" onClick={() => r.current?.close()}>Đóng</button></header>
    <div className="k3nan2"><canvas ref={c} width={240} height={280} aria-label="Hình nhân vật" />
      <div className="pdo">
        <label>Tên<input type="text" maxLength={30} value={o.ten} onChange={e => d('ten')(e.target.value)} placeholder="Ví dụ: Cô Ba" /></label>
        <label>Nghề, tính cách<input type="text" maxLength={45} value={o.nghe} onChange={e => d('nghe')(e.target.value)} placeholder="Ví dụ: bán bánh mì" /></label>
        <O nhan="Giới" gt={o.gioi} doi={d('gioi')} ds={{ nữ: 'Nữ', nam: 'Nam' }} /><label>Tuổi<input type="number" min={3} max={95} value={o.tuoi} onChange={e => d('tuoi')(e.target.value)} /></label>
        <O nhan="Kiểu tóc" gt={o.toc} doi={d('toc')} ds={KHO.tenToc} /><label>Màu tóc<input type="color" value={o.mauToc} onChange={e => d('mauToc')(e.target.value)} /></label>
        <O nhan="Trang phục" gt={o.phuc} doi={d('phuc')} ds={TEN_PHUC3} trong="Áo phông" /><label>Màu áo<input type="color" value={o.ao} onChange={e => d('ao')(e.target.value)} /></label><label>Màu quần<input type="color" value={o.quan || '#26345c'} onChange={e => d('quan')(e.target.value)} /></label>
        <O nhan="Khuôn mặt" gt={o.khuon} doi={d('khuon')} ds={TEN_KHUON} /><O nhan="Mắt" gt={o.mat} doi={d('mat')} ds={TEN_MAT3} />
        <O nhan="Dáng người" gt={o.than} doi={d('than')} ds={TEN_THAN3} /><O nhan="Màu da" gt={o.da} doi={d('da')} ds={o.da && !(o.da in DA) ? { [o.da]: 'Đang dùng', ...DA } : DA} trong="Máy tự chọn" />
        <O nhan="Phụ kiện" gt={o.pk} doi={d('pk')} ds={KHO.tenPhuKien} trong="Không có" /><O nhan="Kính" gt={o.kinh} doi={d('kinh')} ds={TEN_KINH3} trong="Không có" />{o.gioi === 'nam' ? <O nhan="Râu" gt={o.rau} doi={d('rau')} ds={RAU} trong="Không có" /> : null}
        <O nhan="Giọng đọc" gt={o.giong} doi={d('giong')} ds={dsGiong} trong="Máy tự chọn" />
      </div></div>
    {loi ? <p className="pdloi" role="alert">{loi}</p> : null}
    <div className="hang"><button type="button" className="nut chinh to" disabled={ban} onClick={luu}>Lưu nhân vật</button></div>
  </div></dialog>;
}

function Nv({ f, datF, cua, datCua, ds }: { f: Form; datF: (f: Form) => void; cua: NhanVat[]; datCua: (ds: NhanVat[]) => void; ds: Tom[] }) {
  const toi = f.kieu === 'khoahoc' ? 2 : 4, [nhom, datNhom] = useState(cua.length ? 'cuatoi' : f.doan[0]?.nhom ?? 'giadinh'), [nan, datNan] = useState<NhanVat | null | undefined>(undefined), [tuPhim, datTu] = useState<NhanVat[] | null>(null);
  const co = (v: NhanVat) => f.doan.findIndex(x => x.ma === v.ma), doi = (v: NhanVat) => datF({ ...f, doan: co(v) >= 0 ? f.doan.filter(x => x.ma !== v.ma) : [...f.doan, v] });
  const nhan = (m: NhanVat[]) => { datCua(m); datNhom('cuatoi'); datNan(undefined); const c = f.doan.map(x => m.find(y => y.ma === x.ma) ?? x), them = m.find(x => !cua.some(y => y.ma === x.ma)); datF({ ...f, doan: them && c.length < toi ? [...c, them] : c }); };
  const xoa = async (v: NhanVat) => { const x = await fetch('/api/phim-3d?viec=xoaNV', { method: 'POST', body: JSON.stringify({ ma: v.ma }) }).then(q => q.json()).catch(() => ({})); if (x.nv) { datCua(x.nv); datF({ ...f, doan: f.doan.filter(y => y.ma !== v.ma) }); } };
  const layPhim = async (id: string) => { datTu(null); if (!id) return; const x = await fetch(`/api/phim-3d?id=${id}&doan=1`).then(q => q.json()).catch(() => ({})); datTu(x.nv ?? []); };
  const xem = nhom === 'cuatoi' ? cua : KHO_NV.filter(v => v.nhom === nhom), chuyen = ds.filter(x => x.kieu !== 'khoahoc');
  return <>
    <div className="k3doan">{f.doan.map((v, i) => <div key={v.ma}><img alt="" src={anhNV(v, f.dang)} /><span><b>{THE_LOAI[f.theLoai].ban && i === 0 ? 'Bạn' : v.ten}</b><small>{i === 0 && f.kieu !== 'khoahoc' ? 'Vai chính' : v.vai.split(', ').slice(1).join(', ')}</small></span>{i ? <button type="button" className="nut nho" onClick={() => datF({ ...f, doan: [v, ...f.doan.filter(x => x !== v)] })}>Lên đầu</button> : null}<button type="button" className="nut nho" aria-label={`Bỏ ${v.ten}`} onClick={() => doi(v)}>Bỏ</button></div>)}
      <p className="mo">{f.doan.length ? `${f.doan.length}/${toi} người. Đã chọn thì AI không phải tả lại, tập sau vẫn đúng mặt.` : f.kieu === 'khoahoc' ? 'Chưa chọn ai. Phim chỉ có người khi AI thấy cần.' : 'Chưa chọn ai. AI sẽ tự nghĩ nhân vật.'}</p></div>
    <div className="k3hang"><div className="k3tab" role="group" aria-label="Nhóm nhân vật">{[...(cua.length ? [['cuatoi', 'Của tôi']] : []), ...Object.entries(NHOM_NV)].map(([m, t]) => <button key={m} type="button" aria-pressed={nhom === m} onClick={() => datNhom(m)}>{t}</button>)}</div><button type="button" className="nut nho" onClick={() => datNan(null)}>Tạo nhân vật</button></div>
    <div className="k3nv" role="group" aria-label="Kho nhân vật">{xem.map(v => { const i = co(v); return <div key={v.ma}><button type="button" aria-pressed={i >= 0} disabled={i < 0 && f.doan.length >= toi} onClick={() => doi(v)}><img alt="" loading="lazy" src={anhNV(v, f.dang)} />{i >= 0 ? <em>{i + 1}</em> : null}<b>{v.ten}</b><small>{v.vai}</small></button>{nhom === 'cuatoi' ? <span><button type="button" className="nut nho" onClick={() => datNan(v)}>Sửa</button><button type="button" className="nut nho" onClick={() => xoa(v)}>Xóa</button></span> : null}</div>; })}</div>
    {chuyen.length ? <details className="k3cu"><summary>Lấy nhân vật từ phim đã làm</summary><div><select aria-label="Phim đã làm" defaultValue="" onChange={e => layPhim(e.target.value)}><option value="">Chọn phim</option>{chuyen.map(x => <option key={x.id} value={x.id}>{x.ten}</option>)}</select>{tuPhim?.map(v => <button key={v.ma} type="button" className="nut nho" onClick={() => datNan({ ...v, ma: 't0' })}>{v.ten}</button>)}{tuPhim && !tuPhim.length ? <span className="mo">Phim này chưa có nhân vật.</span> : null}</div></details> : null}
    {nan === undefined ? null : <Nan goc={nan} xong={nhan} dong={() => datNan(undefined)} />}
  </>;
}

export default function Phim3DChon({ f, datF, doi, cua, datCua, ds }: { f: Form; datF: (f: Form) => void; doi: (theLoai: string) => void; cua: NhanVat[]; datCua: (ds: NhanVat[]) => void; ds: Tom[] }) {
  const [mo, datMo] = useState<Mo>('tl'), t = THE_LOAI[f.theLoai], kh = f.kieu === 'khoahoc', id = useId();
  const the = (k: Mo, nhan: string, gt: string, phu: string, anh: ReactNode) => <button type="button" aria-expanded={mo === k} aria-controls={id} onClick={() => datMo(mo === k ? '' : k)}>{anh}<span><small>{nhan}</small><b>{gt}</b><small>{phu}</small></span></button>;
  return <div className="k3ba">
    <div className="k3the3">
      {the('tl', 'Thể loại', t.ten, kh ? NHOM_KH[f.nhom].ten : NHOM_TL[t.nhom].ten, <img alt="" src={kh ? `/phim-3d/nhom/${f.nhom}.jpg` : `/phim-3d/theloai/${f.theLoai}.jpg`} />)}
      {the('pc', 'Phong cách', TEN_CHAT3[f.chat], `${kh ? '' : TEN_DANG[f.dang].ten + ', '}${f.kho === '9:16' ? 'dọc' : 'ngang'}`.replace(/^./, c => c.toUpperCase()), <img alt="" src={`/phim-3d/kieu/${f.chat}-${kh ? 'nguoi' : f.dang}.jpg`} />)}
      {the('nv', 'Nhân vật', f.doan.length ? (f.doan.length > 2 ? `${f.doan.length} người` : f.doan.map(v => v.ten).join(', ')) : 'AI tự chọn', f.doan.length > 2 ? f.doan.map(v => v.ten).join(', ') : f.doan.length ? 'Đã chọn sẵn' : 'Bấm để chọn người', f.doan.length ? <i className="k3mat">{f.doan.slice(0, 3).map(v => <img key={v.ma} alt="" src={anhNV(v, f.dang)} />)}</i> : <i className="k3mat trong" aria-hidden="true">?</i>)}
    </div>
    <div id={id} className="k3bang" hidden={!mo}>{mo === 'tl' ? <Tl f={f} datF={datF} doi={doi} /> : mo === 'pc' ? <Pc f={f} datF={datF} /> : mo === 'nv' ? <Nv f={f} datF={datF} cua={cua} datCua={datCua} ds={ds} /> : null}</div>
  </div>;
}
