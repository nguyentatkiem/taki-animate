'use client';
// Màn Phong cách: 4 tầng A bộ nét, B màu và ánh sáng, C cách kể, D bộ chữ. Chọn gói, tùy biến, xem bảng kiểm tương phản, lưu thành gói riêng.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KHO } from '@/lib/kho';
import { CACH_KE, MO_FONT, phongCachCua, TEN_BONG, TEN_CHUYEN, TEN_FONT, TEN_GIAY, TEN_GIO, TEN_KIEU_TD, TEN_NET, TEN_PHU_DE, TEN_TO, type TuyBien } from '@/lib/phongcach';
import { batDau, TEN_AVATAR_STYLE, TEN_CHAT_LUONG, TEN_HAT, type TGoiRieng, type TPhim } from '@/lib/schema';
import { LOTTIE_PRESET } from '@/lib/engine/lottie-fx';
import { khiCoStudioAnh } from '@/lib/engine/studio-nv';
import type { TLenh } from '@/lib/ops';
import { apCachKe, kiemTuongPhan, lenhTuy } from '@/lib/soat';
import { chuyenCua, coGoc, veCanh, veKhung } from '@/lib/engine/khung';
import { Chon, Nhap, O, so, type Tin } from './ui';

function Hinh({ phim, i, co, font, tuy }: { phim: TPhim; i: number; co: number; font: number; tuy?: Partial<TPhim> }) {
  const r = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(phim.kho);
  useEffect(() => { const c = r.current?.getContext('2d'), p = tuy ? { ...phim, ...tuy } : phim; if (c && p.canh[i]) veCanh(c, p, p.canh[i], 0, 0, w * co, h * co, { phuDe: co > 1.2 }); }, [phim, i, w, h, co, font, tuy]);
  return <canvas ref={r} width={w * co} height={h * co} />;
}
const MAU: [keyof TuyBien, string][] = [['t1', 'Tường'], ['t2', 'Tường phụ'], ['dat', 'Sàn'], ['go', 'Đồ gỗ'], ['n1', 'Nhấn 1'], ['n2', 'Nhấn 2'], ['sang', 'Chỗ sáng']];
const dsTen = (o: Record<string, string>) => Object.entries(o);

export default function ManPhongCach({ phim, layPhim, canh, datCanh, sua, baoLoi, noi, font }: {
  phim: TPhim; layPhim: () => TPhim; canh: number; datCanh: (i: number) => void; sua: (lenh: TLenh[], khoa?: string) => boolean; baoLoi: (s: string) => void; noi: (t: Tin) => void; font: number;
}) {
  const pc = useMemo(() => phongCachCua(phim), [phim.goi, phim.tuy]), c = phim.canh[canh], P = `canh.${canh}`, ke = CACH_KE[phim.cachKe];
  const [chay, datChay] = useState(false), [rieng, datRieng] = useState<(TGoiRieng & { ma: string })[]>([]), [tenMoi, datTenMoi] = useState(''), [tickAnh, datTickAnh] = useState(0), [dangVis, datDangVis] = useState(false), [dangVeAI, datDangVeAI] = useState(''), [kieuAI, datKieuAI] = useState('hoatHinhVN'), nenRef = useRef<HTMLInputElement>(null), cv = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(phim.kho);
  useEffect(() => khiCoStudioAnh(() => datTickAnh(x => x + 1)), []);
  const tuy = useCallback((k: keyof TuyBien, v: unknown, gop = false) => sua([lenhTuy(layPhim(), k, v)], gop ? 'tuy.' + k : ''), [sua, layPhim]);
  const kiem = useMemo(() => kiemTuongPhan(phim, canh), [phim, canh]), lenhKe = useMemo(() => apCachKe(phim), [phim]);
  const napRieng = useCallback(() => fetch('/api/phong-cach').then(r => r.json()).then(d => datRieng(d.ds ?? [])).catch(() => {}), []);
  useEffect(() => { napRieng(); }, [napRieng]);
  // Khung xem lớn: đứng yên thì vẽ cảnh tĩnh; bấm Diễn thử thì chạy lặp cảnh này, kể cả đoạn chuyển từ cảnh trước sang.
  useEffect(() => { const x = cv.current?.getContext('2d'); if (!x) return;
    if (!chay) { veCanh(x, phim, c, 0, 0, w * 3, h * 3, {}); return; }
    let id = 0; const t0 = performance.now(), dau = batDau(phim, canh);
    const b = (n: number) => { veKhung(x, phim, dau + ((n - t0) / 1000) % c.dai, w * 3, h * 3, { dong: true }); id = requestAnimationFrame(b); }; id = requestAnimationFrame(b); return () => cancelAnimationFrame(id);
  }, [phim, c, canh, chay, w, h, font, tickAnh]);
  const luuRieng = async () => { const ten = tenMoi.trim(); if (!ten) return; const r = await fetch('/api/phong-cach', { method: 'PUT', body: JSON.stringify({ ten, goi: phim.goi, tuy: phim.tuy, cachKe: phim.cachKe, kieuNV: phim.kieuNV }) }); if (r.ok) { datTenMoi(''); napRieng(); noi({ chu: `Đã lưu gói "${ten}". Mở phim khác rồi bấm Áp là phim đó mang đúng phong cách này.` }); } else baoLoi('Không lưu được gói: ' + ((await r.json()).loi ?? []).join('; ')); };
  const apRieng = (g: TGoiRieng) => sua([{ op: 'dat', duong: 'goi', giaTri: g.goi }, g.tuy ? { op: 'dat', duong: 'tuy', giaTri: g.tuy } : phim.tuy ? { op: 'xoa', duong: 'tuy' } : { op: 'dat', duong: 'goi', giaTri: g.goi }, { op: 'dat', duong: 'cachKe', giaTri: g.cachKe }, { op: 'dat', duong: 'kieuNV', giaTri: g.kieuNV }]);
  const chonGoi = (k: string) => sua([{ op: 'dat', duong: 'goi', giaTri: k }, ...(phim.tuy ? [{ op: 'xoa', duong: 'tuy' } as TLenh] : [])]);
  const daTuy = Object.keys(phim.tuy ?? {}).length;

  return (<div className="mpc">
    <div className="cot">
      <h3>Gói phong cách <span className="tem">{KHO.goi.length}</span></h3>
      <div className="luoigoi">{KHO.goi.map(g => <div key={g.k} className={'thegoi' + (phim.goi === g.k ? ' chon' : '')} onClick={() => chonGoi(g.k)} title={g.mo}><Hinh phim={phim} i={canh} co={0.75} font={font} tuy={{ goi: g.k, tuy: undefined }} /><b>{g.ten}</b></div>)}</div>
      <h4>Gói của tôi</h4>
      {rieng.map(g => <div className="hang" key={g.ma}><span style={{ flex: 1 }}>{g.ten}</span><button className="nut nho" onClick={() => apRieng(g)}>Áp</button><button className="nut nho" onClick={() => fetch(`/api/phong-cach?ma=${g.ma}`, { method: 'DELETE' }).then(napRieng)}>Xóa</button></div>)}
      {!rieng.length && <p className="mo nhoti">Chưa có. Chỉnh xong thì đặt tên và lưu lại để dùng cho cả kênh.</p>}
      <div className="hang"><input type="text" placeholder="Tên gói, ví dụ Kênh bán hàng của tôi" value={tenMoi} maxLength={40} onChange={e => datTenMoi(e.target.value)} /><button className="nut nho" disabled={!tenMoi.trim()} onClick={luuRieng}>Lưu</button></div>
    </div>
    <div className="sanpc">
      <div className="dk"><b>{pc.ten}</b><span className="mo">{daTuy ? `đã tùy biến ${daTuy} chỗ` : pc.mo}</span>
        <span className="hang" style={{ flex: 'none' }}><button className="nut nho" disabled={canh === 0} onClick={() => datCanh(canh - 1)} aria-label="Cảnh trước">‹</button><span className="mo">Cảnh {canh + 1}/{phim.canh.length}</span><button className="nut nho" disabled={canh >= phim.canh.length - 1} onClick={() => datCanh(canh + 1)} aria-label="Cảnh sau">›</button></span>
        <span style={{ marginLeft: 'auto' }} className="hang"><button className="nut nho" disabled={!daTuy} onClick={() => sua([{ op: 'xoa', duong: 'tuy' }])}>Về mặc định của gói</button><button className={'nut nho' + (chay ? ' bat' : '')} onClick={() => datChay(!chay)}>{chay ? 'Đang diễn thử' : 'Diễn thử'}</button></span></div>
      <div className="khung"><canvas ref={cv} width={w * 3} height={h * 3} style={{ cursor: 'default' }} /></div>
      <div className="duoipc">
        <div className="cot">
          <h4 style={{ marginTop: 0 }}>Giờ trong cảnh này</h4>
          <div className="namgio">{dsTen(TEN_GIO).map(([k, t]) => <div key={k} className={'thegoi' + ((c.gio ?? 'ngay') === k ? ' chon' : '')} onClick={() => sua([k === 'ngay' ? (c.gio ? { op: 'xoa', duong: `${P}.gio` } : { op: 'dat', duong: `${P}.gio`, giaTri: 'ngay' }) : { op: 'dat', duong: `${P}.gio`, giaTri: k }])}><Hinh phim={phim} i={canh} co={0.4} font={font} tuy={{ canh: phim.canh.map((x, j) => (j === canh ? { ...x, gio: k } : x)) }} /><b>{t}</b></div>)}</div>
          <div className="hang" style={{ marginTop: 6 }}><span className="mo" style={{ flex: 'none' }}>Chuyển vào cảnh</span><Chon gt={c.chuyen ?? ''} ds={[['', `Theo cách kể (${chuyenCua({ ...phim, canh: phim.canh.map(x => ({ ...x, chuyen: undefined })) }, canh)})`], ...TEN_CHUYEN.map(x => [x, x] as [string, string])]} doi={v => sua([v ? { op: 'dat', duong: `${P}.chuyen`, giaTri: v } : { op: 'xoa', duong: `${P}.chuyen` }])} />
            <button className="nut nho" title="Đặt giờ này cho mọi cảnh" onClick={() => sua(phim.canh.flatMap((x, j): TLenh[] => (c.gio && c.gio !== 'ngay' ? [{ op: 'dat', duong: `canh.${j}.gio`, giaTri: c.gio }] : x.gio ? [{ op: 'xoa', duong: `canh.${j}.gio` }] : [])))}>Áp giờ cho cả phim</button></div>
        </div>
        <div className="cot">
          <h4 style={{ marginTop: 0 }}>Bảng kiểm tương phản {kiem.every(k => k.dat) ? <span className="tem xanh">đạt</span> : <span className="tem do">{kiem.filter(k => !k.dat).length} chỗ chưa đạt</span>}</h4>
          <table className="bang"><tbody>{kiem.map((k, j) => <tr key={j}><td><i className="omau" style={{ background: k.a }} /><i className="omau" style={{ background: k.b, marginLeft: -3 }} /> {k.ten}</td><td>{so(k.tiLe)}{k.nguong > 1 ? ` / ${so(k.nguong)}` : ''} <span className={'tem ' + (k.dat ? 'xanh' : 'do')}>{k.dat ? 'đạt' : 'thấp'}</span></td></tr>)}</tbody></table>
          <p className="mo nhoti">Chữ cần từ 4,5. Vai không có nét viền cần khác độ sáng với tường từ 1,3. Chỗ chưa đạt có nút Sửa ở cột agent.</p>
        </div>
      </div>
    </div>
    <div className="cot">
      <h3>Đồ họa 2.0 (Studio · Điện ảnh)</h3>
      <O nhan="Chế độ dựng">
        <Chon gt={phim.chatLuong ?? 'nhanh'} ds={dsTen(TEN_CHAT_LUONG)} doi={v => sua([{ op: 'dat', duong: 'chatLuong', giaTri: v }, ...(v !== 'nhanh' && !(phim.sau ?? 0) ? [{ op: 'dat' as const, duong: 'sau', giaTri: 0.45 }] : [])])} />
      </O>
      <O nhan="Đầu nhân vật Studio">
        <Chon gt={phim.dienVien[0]?.avatarStyle ?? 'khong'} ds={dsTen(TEN_AVATAR_STYLE).filter(([k]) => k !== 'cutout')} doi={v => sua(phim.dienVien.map((_, i) => ({ op: 'dat' as const, duong: `dienVien.${i}.avatarStyle`, giaTri: v })))} />
      </O>
      <O nhan="Hạt khí quyển">
        <Chon gt={phim.anhSang?.hat ?? 'tu'} ds={dsTen(TEN_HAT)} doi={v => sua([{ op: 'dat', duong: 'anhSang', giaTri: { ...(phim.anhSang ?? {}), hat: v } }])} />
      </O>
      <O nhan="Lottie FX cảnh này">
        <Chon gt={c.lottie ?? 'khong'} ds={dsTen(LOTTIE_PRESET)} doi={v => sua([v === 'khong' ? { op: 'xoa', duong: `${P}.lottie` } : { op: 'dat', duong: `${P}.lottie`, giaTri: v }])} />
      </O>
      <div className="hang" style={{ flexWrap: 'wrap', gap: 6, margin: '6px 0' }}>
        {([['xoaPhong', 'Xóa phông'], ['tiaNang', 'Tia nắng'], ['phatSang', 'Hào quang'], ['vignette', 'Vignette']] as const).map(([k, ten]) => (
          <label key={k} className="nhoti" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <input type="checkbox" checked={phim.anhSang?.[k] !== false} onChange={e => sua([{ op: 'dat', duong: 'anhSang', giaTri: { ...(phim.anhSang ?? {}), [k]: e.target.checked } }])} />
            {ten}
          </label>
        ))}
      </div>
      <div className="hang" style={{ gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
        <O nhan="Phong cách Tranh AI (95+)">
          <Chon gt={kieuAI} ds={[['hoatHinhVN', 'Hoạt hình 2D Studio'], ['anime', 'Anime Điện ảnh'], ['chibi', 'Chibi Hài hước'], ['webtoon', 'Webtoon Hiện đại'], ['truyenTranh', 'Truyện tranh Vẽ tay']]} doi={datKieuAI} />
        </O>
        <button className="nut chinh nho" disabled={!!dangVeAI} onClick={async () => {
          datDangVeAI('Đang khởi động Z-Image Turbo...');
          try {
            const res = await fetch('/api/do-hoa?viec=veTranhAI', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phim: layPhim(), chiSo: [canh], phongCach: kieuAI }) });
            if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).loi || 'Lỗi vẽ tranh AI');
            const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '';
            while (true) {
              const { value, done } = await rd.read(); if (done) break;
              buf += dec.decode(value, { stream: true });
              for (const blk of buf.split('\n\n').slice(0, -1)) {
                const ev = /^event:\s*(\S+)/m.exec(blk)?.[1], dt = /^data:\s*(.+)$/m.exec(blk)?.[1];
                if (!dt) continue; const j = JSON.parse(dt);
                if (ev === 'tienDo') datDangVeAI(j.thongBao || 'Đang vẽ...');
                if (ev === 'loi') baoLoi(j.loi);
                if (ev === 'xong' && j.lenh?.length) { sua(j.lenh); noi({ chu: `Đã vẽ xong tranh AI HD chuẩn 95+ cho cảnh ${canh + 1}!` }); }
              }
              buf = buf.split('\n\n').at(-1) ?? '';
            }
          } catch (e) { baoLoi((e as Error).message); }
          datDangVeAI('');
        }}>{dangVeAI || 'Vẽ tranh AI cảnh này (95+)'}</button>
        <button className="nut nho" disabled={!!dangVeAI} onClick={async () => {
          if (!confirm(`Vẽ tranh AI HD cho cả ${phim.canh.length} cảnh bằng Z-Image Turbo local (~15–20 giây/cảnh)?`)) return;
          datDangVeAI('Đang vẽ cả phim...');
          try {
            const res = await fetch('/api/do-hoa?viec=veTranhAI', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phim: layPhim(), phongCach: kieuAI }) });
            if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).loi || 'Lỗi vẽ tranh AI');
            const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '';
            while (true) {
              const { value, done } = await rd.read(); if (done) break;
              buf += dec.decode(value, { stream: true });
              for (const blk of buf.split('\n\n').slice(0, -1)) {
                const ev = /^event:\s*(\S+)/m.exec(blk)?.[1], dt = /^data:\s*(.+)$/m.exec(blk)?.[1];
                if (!dt) continue; const j = JSON.parse(dt);
                if (ev === 'tienDo') { datDangVeAI(j.thongBao || 'Đang vẽ...'); if (j.tep) sua([{ op: 'dat', duong: 'chatLuong', giaTri: 'tranhAI' }, { op: 'dat', duong: `canh.${j.idx}.nenAnh`, giaTri: j.tep }, { op: 'dat', duong: `canh.${j.idx}.tranhAI`, giaTri: true }]); }
                if (ev === 'loi') baoLoi(j.loi);
                if (ev === 'xong') noi({ chu: `Đã vẽ xong tranh AI HD cho ${j.soCanh} cảnh!` });
              }
              buf = buf.split('\n\n').at(-1) ?? '';
            }
          } catch (e) { baoLoi((e as Error).message); }
          datDangVeAI('');
        }}>Vẽ tranh AI cả phim</button>
      </div>
      <div className="hang" style={{ gap: 6, marginBottom: 10 }}>
        <button className="nut nho" disabled={dangVis} onClick={async () => {
          datDangVis(true);
          try {
            const d = await fetch('/api/do-hoa?viec=viseme', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phim: layPhim() }) }).then(r => r.json());
            if (d.loi) baoLoi(d.loi);
            else if (d.lenh?.length) { sua(d.lenh); noi({ chu: `Đã gắn khẩu hình 6–9 hình cho ${d.soCau} câu thoại (${d.dungRhubarb ? 'Rhubarb Lip Sync' : 'phân tích âm học'}).` }); }
            else noi({ chu: 'Phim chưa có câu đã lồng tiếng. Hãy lồng tiếng trước ở màn Tiếng & Xuất.' });
          } catch (e) { baoLoi((e as Error).message); }
          datDangVis(false);
        }}>{dangVis ? 'Đang tạo khẩu hình...' : 'Gắn khẩu hình Lip-Sync'}</button>
        <button className="nut nho" onClick={() => nenRef.current?.click()}>Tải nền HD cảnh này</button>
        <input ref={nenRef} type="file" accept="image/*" hidden onChange={async e => {
          const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
          const d = await fetch(`/api/do-hoa?viec=nen&ten=${encodeURIComponent(f.name)}`, { method: 'POST', body: f }).then(r => r.json());
          if (d.tep) { sua([{ op: 'dat', duong: `${P}.nenAnh`, giaTri: d.tep }, ...(phim.chatLuong ? [] : [{ op: 'dat' as const, duong: 'chatLuong', giaTri: 'studio' }])]); noi({ chu: `Đã gắn nền HD cho cảnh ${canh + 1}.` }); }
          else baoLoi(d.loi || 'Không tải được nền HD');
        }} />
      </div>
      <h3>A. Bộ nét</h3>
      <O nhan={`Dày nét ${so(pc.day)}`}><input type="range" min={0} max={50} value={pc.day * 10} onChange={e => tuy('day', +e.target.value / 10, true)} /></O>
      <O nhan={`Run tay ${so(pc.rung)}`}><input type="range" min={0} max={100} step={5} value={pc.rung * 100} onChange={e => tuy('rung', +e.target.value / 100, true)} /></O>
      <O nhan="Chất nét"><Chon gt={pc.kieuNet} ds={dsTen(TEN_NET)} doi={v => tuy('kieuNet', v)} /></O>
      <O nhan="Kiểu tô"><Chon gt={pc.to} ds={dsTen(TEN_TO)} doi={v => tuy('to', v)} /></O>
      <O nhan="Nền giấy"><Chon gt={pc.giay} ds={dsTen(TEN_GIAY)} doi={v => tuy('giay', v)} /></O>
      <O nhan="Đổ bóng"><Chon gt={pc.bong} ds={dsTen(TEN_BONG)} doi={v => tuy('bong', v)} /></O>
      <O nhan="Màu nét"><input type="color" value={pc.net.length === 4 ? '#' + [...pc.net.slice(1)].map(x => x + x).join('') : pc.net} onChange={e => tuy('net', e.target.value.toUpperCase(), true)} /></O>
      <h3 style={{ marginTop: 12 }}>B. Màu và ánh sáng</h3>
      <div className="baymau">{MAU.map(([k, t]) => <label key={k} title={t}><input type="color" value={(pc.mau as Record<string, string>)[k].length === 4 ? '#' + [...(pc.mau as Record<string, string>)[k].slice(1)].map(x => x + x).join('') : (pc.mau as Record<string, string>)[k].slice(0, 7)} onChange={e => tuy(k, e.target.value.toUpperCase(), true)} /><small>{t}</small></label>)}</div>
      <O nhan={`Ngả xám ${so(pc.loc.xam ?? 0)}`}><input type="range" min={0} max={100} step={5} value={(pc.loc.xam ?? 0) * 100} onChange={e => tuy('xam', +e.target.value / 100, true)} /></O>
      <O nhan={`Ngả nâu ${so(pc.loc.nau ?? 0)}`}><input type="range" min={0} max={100} step={5} value={(pc.loc.nau ?? 0) * 100} onChange={e => tuy('nau', +e.target.value / 100, true)} /></O>
      <O nhan={`Độ tươi ${so(pc.loc.baoHoa ?? 1)}`}><input type="range" min={0} max={200} step={5} value={(pc.loc.baoHoa ?? 1) * 100} onChange={e => tuy('baoHoa', +e.target.value / 100, true)} /></O>
      <O nhan={`Độ sáng ${so(pc.loc.doSang ?? 1)}`}><input type="range" min={50} max={150} step={2} value={(pc.loc.doSang ?? 1) * 100} onChange={e => tuy('doSang', +e.target.value / 100, true)} /></O>
      <O nhan={`Chiều sâu 2.5D ${so(phim.sau ?? 0)}`}><input type="range" min={0} max={100} step={5} value={(phim.sau ?? 0) * 100} title="Bối cảnh, đồ vật, nhân vật thành ba lớp; máy quay chạy thì lớp xa trôi chậm hơn lớp gần" onChange={e => sua([{ op: 'dat', duong: 'sau', giaTri: +e.target.value / 100 || undefined }], 'sau')} /></O>
      <h3 style={{ marginTop: 12 }}>C. Cách kể</h3>
      {Object.entries(CACH_KE).map(([k, v]) => <div key={k} className={'theke' + (phim.cachKe === k ? ' chon' : '')} onClick={() => sua([{ op: 'dat', duong: 'cachKe', giaTri: k }])}><b>{v.ten}</b><small>{v.mo}. Nhịp {v.nhip[0]} đến {v.nhip[1]} giây, chuyển cảnh {v.chuyen.toLowerCase()}. Hợp với {v.dung}.</small></div>)}
      <button className="nut nho" disabled={!lenhKe.length} onClick={() => { if (sua(lenhKe)) noi({ chu: `Đã áp ngữ pháp "${ke.ten}" cho cả phim: sửa ${lenhKe.length} chỗ về nhịp cảnh, máy quay và chuyển cảnh. Hoàn tác được bằng Ctrl Z.` }); }}>{lenhKe.length ? `Áp nhịp và máy quay cho cả phim (${lenhKe.length} chỗ)` : 'Cả phim đã đúng ngữ pháp của cách kể này'}</button>
      <p className="mo nhoti">Hay dùng: {ke.hay}. Mẫu cảnh: {ke.mau.join(', ').toLowerCase()}.</p>
      <h3 style={{ marginTop: 12 }}>D. Bộ chữ và phụ đề</h3>
      <O nhan="Font chữ"><Chon gt={pc.chu.font} ds={Object.entries(TEN_FONT).map(([k, t]) => [k, `${t} · ${MO_FONT[k]}`])} doi={v => tuy('font', v)} /></O>
      <O nhan="Kiểu tiêu đề"><Chon gt={pc.chu.kieu} ds={dsTen(TEN_KIEU_TD)} doi={v => tuy('kieuTD', v)} /></O>
      <div className="haio"><O nhan="Màu chữ"><input type="color" value={pc.chu.c1.slice(0, 7)} onChange={e => tuy('chu1', e.target.value.toUpperCase(), true)} /></O><O nhan="Màu viền"><input type="color" value={pc.chu.c2.length === 4 ? '#' + [...pc.chu.c2.slice(1)].map(x => x + x).join('') : pc.chu.c2.slice(0, 7)} onChange={e => tuy('chu2', e.target.value.toUpperCase(), true)} /></O></div>
      <O nhan="Phụ đề"><Chon gt={pc.chu.phuDe} ds={dsTen(TEN_PHU_DE)} doi={v => tuy('phuDe', v)} /></O>
      <O nhan="Màu từ khóa"><input type="color" value={pc.chu.nhan.slice(0, 7)} onChange={e => tuy('nhan', e.target.value.toUpperCase(), true)} /></O>
      <O nhan="Chữ thử"><Nhap gt={c.chu.find(u => u.k === 'td')?.t ?? ''} choRong goiY="Cảnh này chưa có tiêu đề" ghi={v => { const j = c.chu.findIndex(u => u.k === 'td'); sua([j >= 0 ? (v.trim() ? { op: 'dat', duong: `${P}.chu.${j}.t`, giaTri: v.slice(0, 60) } : { op: 'xoa', duong: `${P}.chu.${j}` }) : { op: 'chen', duong: `${P}.chu`, viTri: 0, giaTri: { k: 'td', t: v.slice(0, 60) } }]); }} /></O>
      <p className="mo nhoti">Font đều có giấy phép mở, dùng được cho video thương mại, đủ dấu tiếng Việt. Nhạc nền và giọng mặc định của gói nằm ở lô âm thanh.</p>
    </div>
  </div>);
}
