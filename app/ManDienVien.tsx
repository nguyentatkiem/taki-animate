'use client';
// Màn Diễn viên: đoàn diễn viên của phim, 21 kiểu vẽ trên cùng một khung xương, sân thử diễn xuất, hồ sơ, bảng điểm.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KHO, MAU_CO, TEN_CO, TEN_DT, TEN_KIEU_NV, TEN_PHUC, TEN_RAU } from '@/lib/kho';
import { phongCachCua, type PhongCach } from '@/lib/phongcach';
import { taoBien } from '@/lib/mau';
import type { TDienVien, TPhim } from '@/lib/schema';
import type { TLenh } from '@/lib/ops';
import { kieuVe } from '@/lib/engine/khung';
import { veManh } from '@/lib/engine/svg';
import { KIEU_NV, MAU_PK } from '@/lib/engine/da';
import { dauHieuCua, hinhVai, kieuTheoMa, netNhanVat, soatDoan } from '@/lib/engine/nhanvat';
import { TEN_KHOP } from '@/lib/engine/xuong';
import { Chon, Nhap, O, so, type Tin } from './ui';
import { KhoDoVat } from './KhoDoVat';

type Vai = { mat: string; tay: string; dt: string; cam: string; h: number };
const CAU_THU = 'Bán nhiều chưa chắc đã có lãi đâu bạn ạ';
function veNV(ctx: CanvasRenderingContext2D, d: TDienVien, kieu: string, goi: PhongCach, vai: Vai, lt: number | null, x0: number, W: number, H: number, o: { noi?: boolean; hienKhop?: boolean } = {}) {
  const hh = H * 0.74 * (d.cao ?? 1), w = hh * 0.625;
  const B = taoBien(goi.loc); ctx.fillStyle = B(goi.mau.t1); ctx.fillRect(x0, 0, W, H); ctx.fillStyle = B(goi.mau.dat); ctx.fillRect(x0, H * 0.86, W, H * 0.14);
  const hinh = hinhVai(d, kieu, { x: 0.5, mat: vai.mat, tay: vai.tay, dt: vai.dt, h: vai.h, cam: vai.cam || undefined }, lt, { noi: o.noi && lt !== null ? { cau: CAU_THU, tiLe: (lt % 3) / 3 } : null, hienKhop: o.hienKhop });
  veManh(ctx, hinh.ve, netNhanVat(kieuVe(goi, B), kieuTheoMa(kieu)), x0 + (W - w) / 2, H * 0.92 - hh, w, hh, 100, 160);
}
export function HinhNV({ d, kieu, goi, vai, lt, noi, hienKhop, w, h }: { d: TDienVien; kieu: string; goi: PhongCach; vai: Vai; lt: number | null; noi?: boolean; hienKhop?: boolean; w: number; h: number }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current?.getContext('2d'); if (c) { c.clearRect(0, 0, w * 2, h * 2); veNV(c, d, kieu, goi, vai, lt, 0, w * 2, h * 2, { noi, hienKhop }); } }, [d, kieu, goi, vai, lt, noi, hienKhop, w, h]);
  return <canvas ref={r} width={w * 2} height={h * 2} />;
}
export const DUNG: Vai = { mat: 'vui', tay: 'buong', dt: 'tho', cam: '', h: 1 };
/** Chụp nhân vật ở 3 tư thế thành một ảnh PNG để đưa cho AI chấm. Tạo từ ảnh thì chụp ở gói trung tính (không phủ màu),
 * vì gói như giấy dó, mực tàu đổi màu áo và mũ, giám khảo so với ảnh gốc sẽ trừ điểm oan. */
function chupBaTuThe(d: TDienVien, kieu: string, goi: PhongCach): string {
  const c = document.createElement('canvas'); c.width = 720; c.height = 380; const ctx = c.getContext('2d')!;
  veNV(ctx, d, kieu, goi, DUNG, null, 0, 240, 380);
  veNV(ctx, d, kieu, goi, { ...DUNG, tay: 'chi', dt: 'noi' }, 0.4, 240, 240, 380, { noi: true });
  veNV(ctx, d, kieu, goi, { ...DUNG, mat: 'cuoi', tay: 'gio' }, null, 480, 240, 380);
  return c.toDataURL('image/png');
}
async function thuNho(f: File): Promise<string> {
  const b = await createImageBitmap(f), k = Math.min(1, 768 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const ctx = c.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
const goiApi = async (than: unknown) => { const r = await fetch('/api/dien-vien', { method: 'POST', body: JSON.stringify(than) }), d = await r.json(); if (!r.ok || d.loi) throw new Error((d.loi ?? ['Máy chủ AI lỗi']).join('; ')); return d; };

export default function ManDienVien({ phim, layPhim, sua, chon, datChon, baoLoi, noi, moCanh }: {
  phim: TPhim; layPhim: () => TPhim; sua: (lenh: TLenh[], khoa?: string) => boolean; chon: number; datChon: (i: number) => void; baoLoi: (s: string) => void; noi: (t: Tin) => void; moCanh: (i: number) => void;
}) {
  const [vai, datVai] = useState<Vai>({ mat: 'vui', tay: 'buong', dt: 'noi', cam: '', h: 1 }), [chay, datChay] = useState(true), [tg, datTg] = useState(0), [hienKhop, datHienKhop] = useState(false), [viec, datViec] = useState(''), [, datBanKho] = useState(0);
  const i = Math.min(chon, phim.dienVien.length - 1), d = phim.dienVien[i], goi = useMemo(() => phongCachCua(phim), [phim.goi, phim.tuy]), P = `dienVien.${i}`;
  const dat = useCallback((duong: string, giaTri: unknown, gop = false) => sua([{ op: 'dat', duong, giaTri }], gop ? duong : ''), [sua]);
  useEffect(() => { if (!chay) return; let id = 0; const t0 = performance.now() - tg * 1000; const b = (n: number) => { datTg((n - t0) / 1000); id = requestAnimationFrame(b); }; id = requestAnimationFrame(b); return () => cancelAnimationFrame(id); }, [chay]); // eslint-disable-line react-hooks/exhaustive-deps
  const nhom = useMemo(() => { const m = new Map<string, number[]>(); phim.dienVien.forEach((x, j) => m.set(x.nhom, [...(m.get(x.nhom) ?? []), j])); return [...m]; }, [phim.dienVien]);
  const giong = useMemo(() => soatDoan(phim.dienVien), [phim.dienVien]);
  const dungTrong = (id: string) => phim.canh.map((c, j) => (c.nv.some(n => n.id === id) || c.loi.some(l => l[0] === id) ? j : -1)).filter(j => j >= 0);
  const viTri = (id: string) => layPhim().dienVien.findIndex(x => x.id === id);
  const maMoi = (goc: string) => { const da = new Set(layPhim().dienVien.map(x => x.id)); let m = goc; for (let k = 2; da.has(m); k++) m = `${goc.replace(/-\d+$/, '')}-${k}`; return m; };

  /** Cổng chấm: chụp 3 tư thế, AI nhìn ảnh chấm thang 10. Dưới 6 thì nhờ AI sửa hồ sơ theo nhận xét rồi chấm lại, tối đa 2 lần. */
  const chamVaSua = useCallback(async (id: string, anhGoc?: string) => {
    let diem = 0, lan = 0, canhBao = '', tot: { hoSo: TDienVien; diem: number } | null = null;
    for (;;) {
      const p = layPhim(), j = viTri(id), x = p.dienVien[j]; if (!x) break;
      const r = await goiApi({ che: 'cham', anh: chupBaTuThe(x, p.kieuNV, phongCachCua(anhGoc ? { goi: 'vien' } : p)), anhGoc, hoSo: x, dauHieu: dauHieuCua(x) });
      diem = r.diem; sua([{ op: 'dat', duong: `dienVien.${viTri(id)}.bang`, giaTri: r.bang }, { op: 'dat', duong: `dienVien.${viTri(id)}.diem`, giaTri: r.diem }]);
      if (!tot || diem > tot.diem) tot = { hoSo: { ...x, bang: r.bang, diem: r.diem }, diem };
      // Vẽ lại tối đa 2 lần, hoặc 3 lần khi tạo từ ảnh. Hết lượt thì giữ bản điểm cao nhất, không lấy bản cuối.
      if (diem >= 6 || lan >= (anhGoc ? 3 : 2) || (!anhGoc && !x.mo)) { if (tot.diem > diem) { sua([{ op: 'dat', duong: `dienVien.${viTri(id)}`, giaTri: tot.hoSo }]); diem = tot.diem; } break; }
      lan++; const s = await goiApi({ che: 'tao', anh: anhGoc, moTa: anhGoc ? undefined : x.mo, hoSoCu: x, nhanXet: r.bang.nhanXet, doan: layPhim().dienVien });
      canhBao = s.canhBao || canhBao; sua([{ op: 'dat', duong: `dienVien.${viTri(id)}`, giaTri: { ...s.dienVien, id } }]);
    }
    return { diem, lan, canhBao };
  }, [layPhim, sua]); // eslint-disable-line react-hooks/exhaustive-deps
  const chayViec = async (ten: string, f: () => Promise<void>) => { if (viec) return; datViec(ten); try { await f(); } catch (e) { baoLoi((e as Error).message); noi({ loi: true, chu: 'Tôi chưa làm xong việc này: ' + (e as Error).message }); } datViec(''); };
  const theoLo = async <T,>(ds: T[], f: (x: T, k: number) => Promise<void>) => { let k = 0; await Promise.all(Array.from({ length: Math.min(3, ds.length) }, async () => { while (k < ds.length) { const m = k++; await f(ds[m], m); } })); };

  const [loNhom, datLoNhom] = useState(''), [loYKien, datLoYKien] = useState('');
  /** Tạo vai từ nhiều ảnh hoặc cả một thư mục: mỗi ảnh một vai, gắn tên nhóm chung, ý kiến của bạn đi kèm từng lần vẽ lại. */
  const taoTuAnh = (tatCa: File[]) => { const tep = tatCa.filter(f => /\.(png|jpe?g|webp)$/i.test(f.name)).slice(0, Math.max(0, 30 - phim.dienVien.length)); if (!tep.length) { baoLoi(tatCa.length ? 'Đoàn đã đủ 30 người hoặc thư mục không có ảnh PNG, JPEG, WEBP' : 'Chưa chọn ảnh'); return; } return chayViec(`Đang tạo ${tep.length} vai từ ảnh`, async () => {
    const t0 = Date.now(), kq: string[] = [], canhBao: string[] = [], ghiChu: string[] = [], loi: string[] = []; let xong = 0;
    await theoLo(tep, async f => {
      try {
        if (layPhim().dienVien.length >= 30) throw new Error('đoàn đã đủ 30 người');
        const goiY = f.name.replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ').trim(), moTa = [loYKien.trim() && `Ý kiến của người dùng khi vẽ lại: ${loYKien.trim()}`, /\p{L}{2}/u.test(goiY) && !/^(img|dsc|image|photo|anh)\s*\d/i.test(goiY) ? `Tên gợi ý theo tệp: ${goiY}` : ''].filter(Boolean).join('\n');
        const anh = await thuNho(f), r = await goiApi({ che: 'tao', anh, doan: layPhim().dienVien, ...(moTa ? { moTa } : {}) }), id = maMoi(r.dienVien.id);
        if (!sua([{ op: 'chen', duong: 'dienVien', giaTri: { ...r.dienVien, id, ...(loNhom.trim() ? { nhom: loNhom.trim().slice(0, 40) } : {}) } }])) throw new Error('hồ sơ không hợp lệ');
        const ten = () => layPhim().dienVien[viTri(id)]?.ten ?? id; let c = { diem: -1, lan: 0, canhBao: '' };
        try { c = await chamVaSua(id, anh); } catch (e) { loi.push(`${ten()}: đã tạo nhưng chưa chấm được (${(e as Error).message})`); }
        kq.push(c.diem < 0 ? `${ten()}: chưa chấm` : `${ten()}: ${so(c.diem)} điểm${c.lan ? `, đã sửa ${c.lan} lần` : ''}`); if (r.canhBao || c.canhBao) canhBao.push(`${ten()}: ${r.canhBao || c.canhBao}`); if (r.ghiChu) ghiChu.push(`${ten()}: ${r.ghiChu}`);
      } catch (e) { loi.push(`${f.name}: ${(e as Error).message}`); }
      datViec(`Đang tạo vai từ ảnh, xong ${++xong}/${tep.length}`);
    });
    if (kq.length) datChon(layPhim().dienVien.length - 1);
    noi({ chu: kq.length ? `Tôi đã tạo ${kq.length} diễn viên từ ${tep.length} ảnh${loNhom.trim() ? ` vào nhóm ${loNhom.trim()}` : ''}, chỉ rút nét rồi vẽ lại bằng code.` : 'Tôi chưa tạo được diễn viên nào từ các ảnh này.', buoc: [...kq, ...canhBao.map(x => 'Lưu ý bản quyền. ' + x), ...ghiChu.map(x => 'Ghi chú. ' + x), ...loi.map(x => 'Lỗi. ' + x)], ghi: `AI nhìn ảnh · ${so((Date.now() - t0) / 1000)} giây` });
  }); };
  const chamNhieu = (ids: string[]) => chayViec(`Đang chấm ${ids.length} diễn viên`, async () => {
    const t0 = Date.now(), kq: string[] = [];
    await theoLo(ids, async id => { const c = await chamVaSua(id); kq.push(`${layPhim().dienVien[viTri(id)]?.ten}: ${so(c.diem)} điểm${c.lan ? `, đã sửa ${c.lan} lần` : ''}`); });
    noi({ chu: `Tôi đã chấm ${kq.length} diễn viên bằng cách nhìn hình ở 3 tư thế.`, buoc: kq, ghi: `AI nhìn ảnh · ${so((Date.now() - t0) / 1000)} giây` });
  });
  const them = (mau?: TDienVien) => { const goc = mau ?? { id: 'vai-moi', ten: 'Vai mới', vai: '', nhom: d.nhom, ao: '#0EA5E9', kieu: 'ngan' }; if (sua([{ op: 'chen', duong: 'dienVien', giaTri: { ...goc, id: maMoi(goc.id), bang: undefined, diem: undefined } }])) datChon(phim.dienVien.length); };
  const xoa = () => { if (phim.dienVien.length < 2) return; const lenh: TLenh[] = [];
    phim.canh.forEach((c, j) => { for (let k = c.nv.length - 1; k >= 0; k--) if (c.nv[k].id === d.id) lenh.push({ op: 'xoa', duong: `canh.${j}.nv.${k}` }); for (let k = c.loi.length - 1; k >= 0; k--) if (c.loi[k][0] === d.id) lenh.push({ op: 'xoa', duong: `canh.${j}.loi.${k}` }); });
    if (sua([...lenh, { op: 'xoa', duong: P }])) datChon(Math.max(0, i - 1)); };
  const lt = chay ? tg : null, canhDung = dungTrong(d.id), khoMau = (KHO as unknown as { dienVien: TDienVien[] }).dienVien.filter(m => !phim.dienVien.some(x => x.id === m.id));

  return (<div className="mdv">
    <div className="cot">
      <h3>Đoàn diễn viên <span className="tem">{phim.dienVien.length}</span></h3>
      {nhom.map(([ten, ds]) => <div key={ten}><h4>{ten}</h4><div className="luoidv">{ds.map(j => { const x = phim.dienVien[j]; return (
        <div key={x.id} className={'thedv' + (j === i ? ' chon' : '')} onClick={() => datChon(j)}><HinhNV d={x} kieu={phim.kieuNV} goi={goi} vai={DUNG} lt={null} w={64} h={84} /><b>{x.ten}</b><small>{x.vai || 'chưa ghi vai'}</small>{x.bang && x.diem !== undefined && <span className={'tem ' + (x.diem >= 8 ? 'xanh' : x.diem >= 6 ? 'cam' : 'do')}>{so(x.diem)}</span>}</div>); })}</div></div>)}
      <h4>Thêm diễn viên</h4>
      <div className="hang" style={{ flexWrap: 'wrap' }}>
        <button className="nut nho" disabled={phim.dienVien.length >= 30} onClick={() => them()}>+ Vai trắng</button>
        <label className={'nut nho' + (viec ? ' tat' : '')} title="Thả một hoặc nhiều ảnh, mỗi ảnh ra một diễn viên">Tạo từ ảnh<input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden disabled={!!viec} onChange={e => { const f = [...(e.target.files ?? [])]; e.target.value = ''; if (f.length) taoTuAnh(f); }} /></label>
        <label className={'nut nho' + (viec ? ' tat' : '')} title="Chọn cả một thư mục ảnh, mỗi ảnh ra một diễn viên (tối đa đủ 30 người)">Tạo từ thư mục<input type="file" multiple hidden disabled={!!viec} {...{ webkitdirectory: '', directory: '' }} onChange={e => { const f = [...(e.target.files ?? [])]; e.target.value = ''; if (f.length) taoTuAnh(f); }} /></label>
        <button className="nut nho" disabled={!!viec} onClick={() => chamNhieu(phim.dienVien.map(x => x.id))}>Chấm cả đoàn</button>
      </div>
      <div className="lotao"><input placeholder="Tên nhóm cho lô ảnh (ví dụ: Nhân viên quán)" value={loNhom} onChange={e => datLoNhom(e.target.value)} maxLength={40} /><input placeholder="Ý kiến khi vẽ lại (ví dụ: giữ màu áo, vẽ trẻ hơn)" value={loYKien} onChange={e => datLoYKien(e.target.value)} maxLength={300} /></div>
      {khoMau.length > 0 && <select value="" onChange={e => { const m = khoMau.find(x => x.id === e.target.value); if (m) them(m); }}><option value="">+ Lấy từ kho mẫu</option>{khoMau.map(m => <option key={m.id} value={m.id}>{m.ten} · {m.vai}</option>)}</select>}
      <p className="mo nhoti">Tạo từ mô tả hoặc lập cả đoàn từ kịch bản: nói với agent ở cột bên phải.</p>
      {viec && <p className="nhoti"><span className="cho" />{viec}…</p>}
      <KhoDoVat goi={goi} noi={noi} doi={() => datBanKho(k => k + 1)} />
    </div>
    <div className="sandv">
      <div className="dk">
        <b>Kiểu vẽ cả phim</b>
        <span className="mo">một khung xương {TEN_KHOP.length} khớp, {Object.keys(KIEU_NV).length} kiểu vẽ, {Object.keys(TEN_DT).length} động tác dùng chung</span>
        <span style={{ marginLeft: 'auto' }} className="hang"><button className={'nut nho' + (hienKhop ? ' bat' : '')} onClick={() => datHienKhop(!hienKhop)}>Hiện khớp</button><button className={'nut nho' + (chay ? ' bat' : '')} onClick={() => datChay(!chay)}>{chay ? 'Đang diễn' : 'Đứng yên'}</button></span>
      </div>
      <div className="namkieu">
        <div className="kieu chon" title="Kiểu vẽ đang dùng cho cả phim"><div className="okieu"><HinhNV d={d} kieu={phim.kieuNV} goi={goi} vai={vai} lt={lt} noi={vai.dt === 'noi'} hienKhop={hienKhop} w={250} h={330} /></div><b>{TEN_KIEU_NV[phim.kieuNV]}</b><small>{KIEU_NV[phim.kieuNV]?.mo}</small></div>
        {/* 19 kiểu còn lại vẽ tĩnh cho nhẹ máy; bấm để đổi cả phim sang kiểu đó. */}
        <div className="luoikieu">{Object.keys(KIEU_NV).filter(k => k !== phim.kieuNV).map(k => <div key={k} className="kieu nho" onClick={() => dat('kieuNV', k)} title={`${TEN_KIEU_NV[k]}: ${KIEU_NV[k].mo}. Bấm để dùng cho cả phim`}>
          <div className="okieu"><HinhNV d={d} kieu={k} goi={goi} vai={vai} lt={null} w={90} h={100} /></div><b>{TEN_KIEU_NV[k]}</b></div>)}</div>
      </div>
      <div className="dk thu">
        <O nhan="Nét mặt"><Chon gt={vai.mat} ds={Object.entries(KHO.tenNetMat)} doi={v => datVai({ ...vai, mat: v })} /></O>
        <O nhan="Tư thế tay"><Chon gt={vai.tay} ds={Object.entries(KHO.tenTay)} doi={v => datVai({ ...vai, tay: v })} /></O>
        <O nhan="Động tác"><Chon gt={vai.dt} ds={Object.entries(TEN_DT)} doi={v => { datVai({ ...vai, dt: v }); datChay(true); datTg(0); }} /></O>
        <O nhan="Cầm vật"><Chon gt={vai.cam} ds={[['', 'Không cầm'], ...Object.entries(KHO.doVat).map(([k, x]) => [k, x.ten] as [string, string])]} doi={v => datVai({ ...vai, cam: v })} /></O>
        <O nhan="Hướng"><Chon gt={String(vai.h)} ds={[['1', 'Nhìn phải'], ['-1', 'Nhìn trái']]} doi={v => datVai({ ...vai, h: +v })} /></O>
      </div>
    </div>
    <div className="cot">
      <h3>Hồ sơ: {d.ten}<button className="nut nho" style={{ marginLeft: 'auto' }} disabled={phim.dienVien.length >= 30} onClick={() => them({ ...d, ten: d.ten + ' 2' })}>Nhân bản</button><button className="nut nho" disabled={phim.dienVien.length < 2} title={canhDung.length ? `Sẽ gỡ khỏi ${canhDung.length} cảnh` : ''} onClick={xoa}>Xóa</button></h3>
      <O nhan="Tên gọi"><Nhap gt={d.ten} ghi={v => dat(`${P}.ten`, v.slice(0, 40))} /></O>
      <O nhan="Vai"><Nhap choRong gt={d.vai} ghi={v => dat(`${P}.vai`, v.slice(0, 80))} /></O>
      <O nhan="Nhóm"><Nhap gt={d.nhom} ghi={v => dat(`${P}.nhom`, v)} /></O>
      <O nhan="Mô tả"><Nhap nhieuDong choRong gt={d.mo ?? ''} goiY="Ví dụ: chủ tiệm tạp hóa ngoài 50, hiền, hay cười" ghi={v => dat(`${P}.mo`, v.slice(0, 200))} /></O>
      <h4>Đầu</h4>
      <div className="haio"><O nhan="Màu da"><input type="color" value={d.da ?? '#F6C9A2'} onChange={e => dat(`${P}.da`, e.target.value, true)} /></O><O nhan="Màu tóc"><input type="color" value={d.toc ?? '#2B1B12'} onChange={e => dat(`${P}.toc`, e.target.value, true)} /></O></div>
      <O nhan="Kiểu tóc"><Chon gt={d.kieu ?? 'ngan'} ds={Object.entries(KHO.tenToc)} doi={v => dat(`${P}.kieu`, v)} /></O>
      <O nhan="Phụ kiện"><Chon gt={d.pk ?? 'khong'} ds={Object.entries(KHO.tenPhuKien)} doi={v => dat(`${P}.pk`, v)} /></O>
      {MAU_PK[d.pk ?? ''] && <O nhan="Màu phụ kiện"><input type="color" value={d.mauPk ?? MAU_PK[d.pk!]} onChange={e => dat(`${P}.mauPk`, e.target.value, true)} /></O>}
      <O nhan="Đồ đeo cổ"><Chon gt={d.co ?? 'khong'} ds={Object.entries(TEN_CO)} doi={v => dat(`${P}.co`, v)} /></O>
      {d.co && d.co !== 'khong' && <O nhan="Màu đồ đeo cổ"><input type="color" value={d.mauCo ?? MAU_CO[d.co]} onChange={e => dat(`${P}.mauCo`, e.target.value, true)} /></O>}
      <O nhan="Râu"><Chon gt={String(Number(d.rau ?? 0))} ds={Object.entries(TEN_RAU)} doi={v => dat(`${P}.rau`, +v)} /></O>
      <h4>Thân</h4>
      <div className="haio"><O nhan="Màu áo"><input type="color" value={d.ao} onChange={e => dat(`${P}.ao`, e.target.value, true)} /></O><O nhan="Màu quần"><input type="color" value={d.quan ?? '#0F2A4A'} onChange={e => dat(`${P}.quan`, e.target.value, true)} /></O></div>
      <O nhan="Trang phục"><Chon gt={d.phuc ?? 'thuong'} ds={Object.entries(TEN_PHUC)} doi={v => dat(`${P}.phuc`, v)} /></O>
      <O nhan={`Dáng ${so(d.dang ?? 1)}`}><input type="range" min={70} max={140} value={(d.dang ?? 1) * 100} onChange={e => dat(`${P}.dang`, +e.target.value / 100, true)} /></O>
      <O nhan={`Cao ${so(d.cao ?? 1)}`}><input type="range" min={50} max={130} value={(d.cao ?? 1) * 100} onChange={e => dat(`${P}.cao`, +e.target.value / 100, true)} /></O>
      <h4>Dấu hiệu nhận dạng</h4>
      <div className="hang" style={{ flexWrap: 'wrap' }}>{dauHieuCua(d).map(x => <span key={x} className="tem">{x}</span>)}<span className="tem">áo <i className="omau" style={{ background: d.ao }} /></span></div>
      <Nhap choRong gt={(d.dauHieu ?? []).join(', ')} goiY="Tự ghi, cách nhau bằng dấu phẩy, tối đa 3" ghi={v => { const ds = v.split(',').map(x => x.trim().slice(0, 40)).filter(Boolean).slice(0, 3); sua([ds.length ? { op: 'dat', duong: `${P}.dauHieu`, giaTri: ds } : { op: 'xoa', duong: `${P}.dauHieu` }]); }} />
      <p className="mo nhoti">Cả {Object.keys(KIEU_NV).length} kiểu vẽ đều giữ tóc, màu áo, phụ kiện và râu, nên đổi kiểu vẽ người xem vẫn nhận ra.</p>
      <h4>Bảng điểm {d.bang && d.diem !== undefined && <span className={'tem ' + (d.diem >= 8 ? 'xanh' : d.diem >= 6 ? 'cam' : 'do')}>{so(d.diem)} / 10</span>}<button className="nut nho" style={{ float: 'right' }} disabled={!!viec} onClick={() => chamNhieu([d.id])}>Chấm lại</button></h4>
      {d.bang ? <><table className="bang"><tbody>
        <tr><td>Giống {d.bang.nguon.includes('ảnh') ? 'ảnh gốc' : 'mô tả'}</td><td>{so(d.bang.giong)} / 4</td></tr><tr><td>Đủ dấu hiệu nhận dạng</td><td>{so(d.bang.dauHieu)} / 2</td></tr>
        <tr><td>Không lỗi hình</td><td>{so(d.bang.hinh)} / 2</td></tr><tr><td>Đẹp và rõ ở cỡ nhỏ</td><td>{so(d.bang.ro)} / 2</td></tr></tbody></table><p className="nhoti">{d.bang.nhanXet}</p></>
        : <p className="mo nhoti">Chưa chấm. Bấm Chấm lại để AI nhìn hình ở 3 tư thế và chấm thang 10. Dưới 6 điểm thì AI tự sửa hồ sơ, tối đa 2 lần.</p>}
      <h4>Đang dùng</h4>
      {canhDung.length ? <div className="hang" style={{ flexWrap: 'wrap' }}>{canhDung.map(j => <button key={j} className="nut nho" onClick={() => moCanh(j)}>Cảnh {j + 1}</button>)}</div> : <p className="mo nhoti">Chưa có trong cảnh nào.</p>}
      <O nhan="Giọng"><Nhap choRong gt={d.giong ?? ''} ghi={v => dat(`${P}.giong`, v)} /></O>
      <p className="mo nhoti">Giọng đọc mới là ghi chú. Phần lồng tiếng nằm ở lô âm thanh.</p>
      {giong.length > 0 && <><h4>Dễ nhầm trong đoàn</h4>{giong.slice(0, 4).map((g, k) => <p key={k} className="nhoti" style={{ cursor: 'pointer' }} onClick={() => datChon(g.b)}>{g.moTa}</p>)}</>}
    </div>
  </div>);
}
