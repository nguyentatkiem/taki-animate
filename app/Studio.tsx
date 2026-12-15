'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { goiTheoMa, KHO, TEN_DT, TEN_SP, TEN_VAO } from '@/lib/kho';
import { batDau, demTieng, kiemPhim, tongGiay, type TPhim } from '@/lib/schema';
import { apLenh, type TLenh } from '@/lib/ops';
import { soat } from '@/lib/soat';
import { coGoc, trangThai, veCanh, veKhung, type Hop } from '@/lib/engine/khung';
import { soatDoan } from '@/lib/engine/nhanvat';
import ManDienVien from './ManDienVien';
import ManPhongCach from './ManPhongCach';
import ManAmThanh from './ManAmThanh';
import ManMau from './ManMau';
import ManDayChuyen from './ManDayChuyen';
import ManKichBan from './ManKichBan';
import ManKho from './ManKho';
import ManNao from './ManNao';
import ManXuat from './ManXuat';
import ManKenh from './ManKenh';
import { MUC, Ray, type Man } from './Ray';
import { TimAnh } from './TimAnh';
import { napKhoVeKhach } from './KhoDoVat';
import { khiCoAnh } from '@/lib/engine/anh';
import { apMau, MAU_CANH } from '@/lib/mau-canh';
import { TEN_HINH } from '@/lib/schema';
import { chuKyTron, trangTieng } from '@/lib/tieng';
import { HO_FONT, TEN_CHUYEN, TEN_GIO } from '@/lib/phongcach';
import { Chon, Nhap, O, so, type Tin } from './ui';
import { chuongCua } from '@/lib/chuong';
import { tachCanh } from '@/lib/tach';

const MA_MAU = 'phim-mau', MA = 'ban-lam-viec'; // phim mẫu chỉ đọc; mỗi phim trong thư viện là một tệp du-lieu/phim/<mã>.json
const maMoi = () => 'p' + Date.now().toString(36);
interface PhimLuu { ma: string; ten: string; soCanh: number; dai: number; kho: string; sua: number }
const giay = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const GOI_Y_DV = ['Tạo vai: chú thợ sửa xe, áo xanh công nhân, đội mũ lưỡi trai', 'Tạo một tướng quân thời xưa: giáp sắt, mũ trụ, râu dài', 'Lập đoàn diễn viên cho phim về một quán cà phê nhỏ: chủ quán, bạn pha chế, khách quen', 'Cho diễn viên đang chọn mặc áo vest, tóc ngắn, đeo kính', 'Đổi cả phim sang kiểu vẽ người que'];
const GOI_Y_PC = ['Làm cả phim trông như tranh dân gian trên giấy dó, nét run tay', 'Cho cảnh này thành ban đêm', 'Chữ tiêu đề kiểu hộp màu vàng chữ đen, font tròn vui', 'Đổi cách kể sang giải thích kiến thức rồi áp nhịp cho cả phim', 'Phụ đề chạy theo lời, từ khóa màu xanh lá sáng'];
const GOI_Y_AT = ['Phân giọng cho cả đoàn: người dẫn chuyện giọng nam trầm, mỗi vai một giọng khác nhau', 'Lồng tiếng cả phim', 'Đổi nhạc nền sang loại vui tươi và cho nhỏ bớt lại', 'Cho cả phim nói chậm lại một chút', 'Lồng tiếng rồi xuất MP4'];
const GOI_Y_MAU = ['Viết phim 60 giây: vì sao quán trà sữa đông khách mà vẫn lỗ', 'Điền mục cho hình thông tin của cảnh này cho khớp với lời', 'Đổi cảnh này sang mẫu bảng lãi lỗ và điền số ví dụ', 'Dựng phim giải mã chiếc máy in hóa đơn nhiệt'];
const GOI_Y_KHO = ['Vẽ thêm đồ vật: chiếc nồi cơm điện màu trắng', 'Tìm ảnh thật về chợ Bến Thành xưa cho cảnh này', 'Đổi bối cảnh cảnh này sang văn phòng'];
const GOI_Y_DAY = ['Đưa vào hàng chờ chạy đêm: vì sao tiệm bánh mì đông khách mà không dư tiền', 'Tự săn đề tài cho kênh bài học kinh doanh cho chủ shop mỹ phẩm, chạy tự động hết', 'Việc đang chọn đang dừng ở đâu, vì sao?', 'Duyệt việc này cho chạy tiếp'];
const GOI_Y = ['Cho chị Mai mặt cười ở cảnh này', 'Thêm biểu đồ tròn vào cảnh này', 'Viết lại lời cảnh này cho ngắn hơn', 'Đổi cả phim sang phong cách bảng phấn', 'Viết phim 60 giây về cách tính giá vốn một đơn hàng'];

function HinhCanh({ phim, i, font }: { phim: TPhim; i: number; font: number }) {
  const r = useRef<HTMLCanvasElement>(null), [w, h] = coGoc(phim.kho);
  useEffect(() => { const c = r.current?.getContext('2d'); if (c) veCanh(c, phim, phim.canh[i], 0, 0, w * 1.5, h * 1.5, { phuDe: false }); }, [phim, i, w, h, font]);
  return <canvas ref={r} width={w * 1.5} height={h * 1.5} />;
}

export default function Studio() {
  const [phim, datPhim] = useState<TPhim | null>(null), [canh, datCanh] = useState(0), [chon, datChon] = useState<string | null>(null);
  const [t, datT] = useState(0.01), [phat, datPhat] = useState(false), [phuDe, datPhuDe] = useState(true), [luoi, datLuoi] = useState(false), [anToan, datAnToan] = useState(false);
  const [bao, datBao] = useState(''), [luu, datLuu] = useState('đã lưu'), [tin, datTin] = useState<Tin[]>([{ chu: 'Chào bạn. Tôi là đội agent của xưởng, đã nối AI thật. Bạn nói việc cần làm bằng lời thường, tôi sửa thẳng vào phim và bạn hoàn tác được bằng Ctrl Z.\n\nHiện tôi làm được: sửa cảnh, lời, đồ vật, phong cách, viết phim mới theo đề tài, tạo diễn viên từ mô tả và lập cả đoàn từ kịch bản, phân giọng, chọn nhạc, lồng tiếng và xuất MP4. Tạo diễn viên từ ảnh và chấm điểm nằm ở màn Diễn viên. Tìm ảnh thật có giấy phép mở và vẽ đồ vật mới vào kho cũng làm được. Tôi cũng tự đặt tiếng động và âm nền theo hình. Chưa có: giọng nhân bản.' }]);
  const [nhap, datNhap] = useState(''), [cho, datCho] = useState(false), [vt, datVt] = useState(0), [man, datMan] = useState<Man>('dung'), [dcId, datDcId] = useState(''), [tatTieng, datTatTieng] = useState(false), [dangLong, datDangLong] = useState(false), [tron, datTron] = useState<{ ck: string; tep: string; lufs: number | null } | null>(null), [lenhXuat, datLenhXuat] = useState(0), [font, datFont] = useState(0), [dvChon, datDvChon] = useState(0);
  const [ma, datMa] = useState(MA), maR = useRef(MA), [thuVien, datThuVien] = useState<PhimLuu[]>([]), [zoom, datZoom] = useState(16), ZOOM = zoom, [toc, datToc] = useState(1), [lap, datLap] = useState(false), [toi, datToi] = useState(false), canhR = useRef(0);
  const nhapRef = useRef<HTMLTextAreaElement>(null), tepRef = useRef<HTMLDetailsElement>(null), [choDuyet, datChoDuyet] = useState(0), mucMan = MUC.find(m => m.k === man) ?? MUC[0];
  const doiMan = (m: Man) => { if (m !== 'dung') datPhat(false); datMan(m); };
  // Số việc dây chuyền đang dừng chờ bạn duyệt, hiện ở mục Điều phối AI của thanh menu trái.
  useEffect(() => { const dem = () => fetch('/api/day-chuyen').then(r => r.json()).then(d => datChoDuyet((d.ds ?? []).filter((v: { tt: string }) => v.tt === 'dung').length)).catch(() => {}); dem(); const h = setInterval(dem, 20000); return () => clearInterval(h); }, []);
  useEffect(() => { const phim = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); nhapRef.current?.focus(); } }; window.addEventListener('keydown', phim); return () => window.removeEventListener('keydown', phim); }, []);
  const pr = useRef<TPhim | null>(null); // bản phim mới nhất, để các việc chạy nền (tạo vai, chấm điểm) không sửa đè lên bản cũ
  const ls = useRef<{ ds: TPhim[]; vt: number; khoa: string; luc: number }>({ ds: [], vt: -1, khoa: '', luc: 0 });
  const am = useRef<HTMLAudioElement>(null), tR = useRef(0.01); tR.current = t;
  const cv = useRef<HTMLCanvasElement>(null), hop = useRef<Hop[]>([]), keo = useRef<{ k: string; dx: number; dy: number } | null>(null), chat = useRef<HTMLDivElement>(null), daNap = useRef(false);

  const loi = useCallback((s: string) => { datBao(s); setTimeout(() => datBao(''), 4500); }, []);
  /** Đưa một bản phim mới vào Studio. khoa: các lần sửa liên tiếp cùng khóa trong 1,5 giây gộp thành một bước hoàn tác. */
  const nhan = useCallback((p: TPhim, khoa = '') => {
    const l = ls.current, gop = khoa && khoa === l.khoa && Date.now() - l.luc < 1500 && l.vt === l.ds.length - 1 && l.vt > 0;
    if (gop) l.ds[l.vt] = p; else { l.ds = l.ds.slice(Math.max(0, l.vt - 98), l.vt + 1); l.ds.push(p); l.vt = l.ds.length - 1; }
    l.khoa = khoa; l.luc = Date.now(); pr.current = p; datVt(l.vt); datPhim(p);
  }, []);
  const sua = useCallback((lenh: TLenh[], khoa = '') => {
    const goc = pr.current; if (!goc) return false; const k = apLenh(goc, lenh);
    if (!k.ok) { loi('Không sửa được: ' + k.loi.join('; ')); return false; }
    nhan(k.phim, khoa); return true;
  }, [nhan, loi]);
  const dat = useCallback((duong: string, giaTri: unknown, gop = false) => sua([{ op: 'dat', duong, giaTri }], gop ? duong : ''), [sua]);
  const hoanTac = useCallback((d: number) => { const l = ls.current, v = l.vt + d; if (v < 0 || v >= l.ds.length) return; l.vt = v; l.khoa = ''; pr.current = l.ds[v]; datVt(v); datPhim(l.ds[v]); datChon(null); datCanh(c => Math.min(c, l.ds[v].canh.length - 1)); }, []);
  const moCanh = useCallback((i: number, p = phim) => { if (!p) return; const j = Math.max(0, Math.min(p.canh.length - 1, i)); datPhat(false); datCanh(j); datChon(null); datT(batDau(p, j) + 0.01); }, [phim]);

  const napThuVien = useCallback(() => fetch('/api/phim').then(r => r.json()).then(d => datThuVien((d.ds ?? []).filter((x: PhimLuu) => x.ma !== MA_MAU))).catch(() => {}), []);
  const doiMa = useCallback((m: string) => { maR.current = m; datMa(m); try { localStorage.setItem('taki-ma', m); } catch { /* chế độ riêng tư */ } }, []);
  /** Mở tệp phim. giuMa: nạp nội dung vào phim đang mở (mở lại phim mẫu); không thì chuyển sang phim đó trong thư viện. */
  const moTep = useCallback(async (m: string, giuMa = false) => { const d = await fetch(`/api/phim?ma=${m}`).then(r => r.json()); if (!d.phim) return false; daNap.current = false; if (!giuMa && m !== MA_MAU) doiMa(m); ls.current = { ds: [], vt: -1, khoa: '', luc: 0 }; nhan(d.phim); daNap.current = true; datCanh(0); datChon(null); datT(0.01); return true; }, [nhan, doiMa]);
  /** Đưa một phim từ nơi khác (dây chuyền, tệp nạp, bản xuất) vào thư viện thành một phim mới, không đè phim đang mở. */
  const moMoi = useCallback((p: TPhim) => { doiMa(maMoi()); ls.current = { ds: [], vt: -1, khoa: '', luc: 0 }; nhan(p); datCanh(0); datChon(null); datT(0.01); setTimeout(napThuVien, 1500); }, [doiMa, nhan, napThuVien]);
  // Nạp đồ vật AI vẽ vào kho trước khi mở phim, để phim dùng đồ vật đó không bị báo lỗi.
  useEffect(() => { (async () => { try { await napKhoVeKhach(); let dau = MA; try { dau = localStorage.getItem('taki-ma') || MA; } catch { /* */ } if (!(await moTep(dau)) && !(await moTep(MA)) && !(await moTep(MA_MAU, true))) loi('Không mở được phim mẫu'); napThuVien(); } catch { loi('Không nối được máy chủ'); } })(); }, [moTep, loi, napThuVien]);
  useEffect(() => { if (!phim || !daNap.current) return; datLuu('đang lưu'); const h = setTimeout(() => { fetch(`/api/phim?ma=${maR.current}`, { method: 'PUT', body: JSON.stringify(phim) }).then(r => datLuu(r.ok ? 'đã lưu' : 'lưu lỗi')).catch(() => datLuu('lưu lỗi')); }, 700); return () => clearTimeout(h); }, [phim]);
  // Bản trộn tiếng của phim: đổi lời đã lồng, nhạc hay độ dài cảnh là máy chủ trộn lại, khung xem trước phát đúng bản sẽ nằm trong MP4.
  const ck = useMemo(() => (phim && (phim.nhac || trangTieng(phim).includes('du')) ? chuKyTron(phim) : ''), [phim]);
  useEffect(() => { if (!ck || !phim || tron?.ck === ck) return; const h = setTimeout(() => { fetch('/api/tieng', { method: 'POST', body: JSON.stringify({ viec: 'tron', phim }) }).then(r => r.json()).then(d => { if (d.tep) datTron({ ck, tep: d.tep, lufs: d.lufs ?? null }); }).catch(() => {}); }, 500); return () => clearTimeout(h); }, [ck, phim, tron]);
  const coAm = !!ck && tron?.ck === ck;
  /** Lồng tiếng các cảnh (bỏ trống = mọi cảnh còn thiếu). Máy chủ trả về lệnh sửa, áp lên bản phim mới nhất nên không đè mất việc người dùng vừa sửa. */
  const longTieng = useCallback(async (chi?: number[]) => { const p = pr.current; if (!p || dangLong) return false; datDangLong(true); datPhat(false); let ok = false;
    try { const r = await fetch('/api/tieng', { method: 'POST', body: JSON.stringify({ viec: 'long', phim: p, chi }) }), d = await r.json();
      if (!r.ok) datTin(x => [...x, { loi: true, chu: 'Chưa lồng tiếng được.\n' + (d.loi ?? []).join('\n') }]);
      else if (!d.lenh?.length) { datTin(x => [...x, { chu: 'Mọi cảnh có lời đều đã lồng tiếng, không có gì phải đọc lại.' }]); ok = true; }
      else if (sua(d.lenh)) { ok = true; datTin(x => [...x, { chu: `Đã lồng tiếng ${d.soCanh} cảnh, ${d.soCau} câu${d.soMoi < d.soCau ? ` (${d.soCau - d.soMoi} câu lấy lại tiếng đã có)` : ''}. Độ dài mỗi cảnh đã đặt lại theo tiếng thật, miệng nhân vật mở theo âm lượng.`, ghi: `${so(d.giay)} giây · hoàn tác được bằng Ctrl Z` }]); }
    } catch { datTin(x => [...x, { loi: true, chu: 'Không nối được máy chủ giọng.' }]); } datDangLong(false); return ok; }, [dangLong, sua]);
  canhR.current = canh;
  useEffect(() => { try { datToi(localStorage.getItem('taki-toi') === '1'); } catch { /* */ } }, []);
  useEffect(() => { document.documentElement.classList.toggle('toi', toi); }, [toi]);
  // Phát: tốc độ 0,5 đến 2 lần (tiếng đổi tốc độ theo); lặp cảnh thì hết cảnh đang xem quay về đầu cảnh đó.
  useEffect(() => { if (!phat || !phim) return; let id = 0, truoc = performance.now(); const tong = tongGiay(phim), a = am.current, nghe = !!a && coAm && !tatTieng;
    const ic = canhR.current, bd = batDau(phim, ic), kt = bd + phim.canh[ic].dai;
    if (nghe) { a.currentTime = Math.min(tR.current, tong); a.playbackRate = toc; a.play().catch(() => {}); }
    const buoc = (n: number) => { const d = (n - truoc) / 1000 * toc; truoc = n; datT(x => { let y = nghe && !a.paused && a.currentTime > 0 ? a.currentTime : x + d;
      if (lap && y >= kt - 0.03) { y = bd + 0.01; if (nghe) a.currentTime = y; }
      if (y >= tong - 0.03) { datPhat(false); return tong - 0.03; } return y; }); id = requestAnimationFrame(buoc); };
    id = requestAnimationFrame(buoc); return () => { cancelAnimationFrame(id); a?.pause(); }; }, [phat, phim, coAm, tatTieng, toc, lap]);
  useEffect(() => { if (phat && phim) { const i = trangThai(phim, t).i; if (i !== canh) datCanh(i); } }, [phat, phim, t, canh]);
  const [W, H] = phim ? coGoc(phim.kho).map(x => x * 4) : [1280, 720];
  useEffect(() => { const c = cv.current?.getContext('2d'); if (!c || !phim) return;
    if (phat) hop.current = veKhung(c, phim, t, W, H, { phuDe, dong: true }).hop;
    else { const st = trangThai(phim, t), ca = phim.canh[canh]; if (ca) hop.current = veCanh(c, phim, ca, 0, st.i === canh ? st.cau : 0, W, H, { phuDe, luoi, anToan, chon }); }
  }, [phim, t, phat, canh, chon, phuDe, luoi, anToan, W, H, man, font]);
  useEffect(() => { chat.current?.scrollTo(0, 1e9); }, [tin, cho]);
  // Chữ trên canvas chỉ vẽ đúng font khi font đã nạp xong: nạp hết 5 font rồi vẽ lại.
  useEffect(() => { khiCoAnh(() => datFont(f => f + 1)); return () => khiCoAnh(null); }, []);
  useEffect(() => { Promise.all(Object.values(HO_FONT).flatMap(f => [400, 700, 800].map(d => document.fonts.load(`${d} 20px ${f}`, 'Tiếng Việt ắ').catch(() => null)))).then(() => datFont(1)); }, []);

  const c = phim?.canh[canh], diemHet = useMemo(() => (phim ? soat(phim) : []), [phim]), diem = useMemo(() => (man === 'pc' ? diemHet.filter(d => d.loai === 'pc') : man === 'mau' ? diemHet.filter(d => d.loai === 'bc') : man === 'at' ? diemHet.filter(d => d.loai === 'tieng') : diemHet), [diemHet, man]), doanGiong = useMemo(() => (phim ? soatDoan(phim.dienVien) : []), [phim]);
  const xoaChon = useCallback(() => { if (!c || !chon) return; const ok = chon === 'anh' ? dat(`canh.${canh}.anh`, null) : sua([{ op: 'xoa', duong: `canh.${canh}.${chon.slice(0, 2)}.${chon.slice(2)}` }]); if (ok) datChon(null); }, [c, chon, canh, dat, sua]);
  useEffect(() => { const f = (e: KeyboardEvent) => { const o = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !o) { e.preventDefault(); hoanTac(e.shiftKey ? 1 : -1); return; } if (o || man !== 'dung') return;
    if (e.key === ' ') { e.preventDefault(); datPhat(p => !p); } if (e.key === 'ArrowRight') moCanh(canh + 1); if (e.key === 'ArrowLeft') moCanh(canh - 1); if (e.key === 'Delete' || e.key === 'Backspace') xoaChon(); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [hoanTac, moCanh, canh, xoaChon, man]);

  const gui = async (s: string) => { const loiNhan = s.trim(); if (!loiNhan || !phim || cho) return; datNhap(''); datTin(x => [...x, { toi: true, chu: loiNhan }]); datCho(true);
    try { const r = await fetch('/api/agent', { method: 'POST', body: JSON.stringify({ phim: pr.current ?? phim, canh, loiNhan, man, dienVien: dvChon, viecId: dcId }) }), d = await r.json(), ghi = d.nguon ? `${d.nguon} · ${so(d.giay)} giây${d.lan > 1 ? ' · thử lại 1 lần' : ''}` : undefined;
      if (!r.ok || d.loi) datTin(x => [...x, { loi: true, chu: 'Tôi chưa làm được việc này. Phim của bạn giữ nguyên.\n' + (d.loi ?? []).join('\n'), ghi }]);
      else { if (d.phim) { const k = kiemPhim(d.phim); if (k.ok) { const cu = new Set((pr.current ?? phim).dienVien.map(x => x.id)), moi = k.phim.dienVien.findIndex(x => !cu.has(x.id)); nhan(k.phim); datCanh(i => Math.min(i, k.phim.canh.length - 1)); datChon(null); if (moi >= 0) { datDvChon(moi); datMan('dv'); datPhat(false); } } } datTin(x => [...x, { chu: d.tra, buoc: d.buoc, ghi: ghi + (d.phim ? ' · đã sửa phim' : ' · không sửa phim') }]);
        if (d.hangCho) { datDcId(d.hangCho); datPhat(false); datMan('day'); }
        if (d.khoVe) await napKhoVeKhach(); // agent vừa vẽ đồ vật mới: nạp lại kho để dùng được ngay
        const viec: string[] = Array.isArray(d.viec) ? d.viec : []; let duoc = true; if (viec.includes('longTieng')) duoc = await longTieng(); if (viec.includes('xuat') && duoc) { datPhat(false); datMan('at'); datLenhXuat(n => n + 1); } }
    } catch { datTin(x => [...x, { loi: true, chu: 'Không nối được máy chủ AI.' }]); } datCho(false); };

  const toaDo = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(), [lw, lh] = coGoc(phim!.kho); return [(e.clientX - r.left) / r.width * lw, (e.clientY - r.top) / r.height * lh, lw, lh]; };
  const xuong = (e: React.PointerEvent) => { if (!phim || phat) return; const [x, y] = toaDo(e), h = [...hop.current].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); datChon(h?.k ?? null);
    if (h && h.k !== 'anh') { keo.current = { k: h.k, dx: x - (h.x + h.w / 2), dy: y - (h.y + h.h / 2) }; cv.current!.setPointerCapture(e.pointerId); } };
  const di = (e: React.PointerEvent) => { const k = keo.current; if (!k || !phim) return; const [x, y, lw, lh] = toaDo(e), doc = phim.kho !== '16:9', i = k.k.slice(2);
    const nx = Math.max(0.03, Math.min(0.97, doc ? ((x - k.dx) / lw - 0.5) / 0.84 + 0.5 : (x - k.dx) / lw)), r2 = (v: number) => Math.round(v * 1000) / 1000;
    if (k.k.startsWith('nv')) sua([{ op: 'dat', duong: `canh.${canh}.nv.${i}.x`, giaTri: r2(nx) }], 'keo' + k.k);
    else sua([{ op: 'dat', duong: `canh.${canh}.dv.${i}.x`, giaTri: r2(nx) }, { op: 'dat', duong: `canh.${canh}.dv.${i}.y`, giaTri: r2(Math.max(0.05, Math.min(0.95, (y - k.dy) / (lh * (phim.kho === '9:16' ? 0.86 : 1))))) }], 'keo' + k.k); };

  if (!phim || !c) return <div style={{ padding: 40 }}>{bao || 'Đang mở phim…'}</div>;
  const trTieng = trangTieng(phim), tong = tongGiay(phim), goi = goiTheoMa(phim.goi), P = `canh.${canh}`, dv = (id: string) => phim.dienVien.find(d => d.id === id), dsDV: [string, string][] = phim.dienVien.map(d => [d.id, d.ten]);
  const taiVe = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(phim, null, 1)], { type: 'application/json' })); a.download = 'phim.json'; a.click(); };
  const napTep = async (f?: File) => { if (!f) return; try { const k = kiemPhim(JSON.parse(await f.text())); if (k.ok) moMoi(k.phim); else loi('Tệp không đúng cấu trúc phim: ' + k.loi.slice(0, 3).join('; ')); } catch { loi('Tệp không phải JSON'); } };
  const chg = chuongCua(phim, canh);
  const nvC = chon?.startsWith('nv') ? c.nv[+chon.slice(2)] : null, dvC = chon?.startsWith('dv') ? c.dv[+chon.slice(2)] : null, iC = chon ? chon.slice(2) : '';
  const canhMoi = { ...structuredClone(c), ten: 'Cảnh mới', chu: [], anh: null, dv: [] };

  return (<div className="app">
    <Ray man={man} chon={doiMan} dem={{ day: choDuyet }} />
    <main className="giua">
      <div className="daugiua"><header className="dinh">
        <div className="tieude"><b>{mucMan.ten}</b><small>{mucMan.mo}</small></div>
        <div className="nutto">
          <button className="nut to" onClick={() => doiMan('kenh')} title="Chọn kênh, đưa đề tài, dây chuyền làm phần còn lại">Làm phim mới</button>
          <details className="tepphim" ref={tepRef}><summary className="nut to" onClick={() => napThuVien()}>Tệp phim</summary><div className="menu">
            <button onClick={() => { tepRef.current?.removeAttribute('open'); datPhat(false); const p0 = pr.current ?? phim, nv = p0.dienVien[0].id; const k = kiemPhim({ ...p0, ten: 'Phim mới', canh: [{ ...structuredClone(p0.canh[0]), ten: 'Cảnh 1', mau: 'Một người dẫn chuyện', loi: [[nv, 'điềm đạm', 'Câu đầu tiên của phim.']], tieng: undefined, chu: [], dv: [], anh: null, hinh: undefined, nv: [{ id: nv, x: 0.5, mat: 'vui', tay: 'buong', h: 1 }] }] }); if (k.ok) moMoi(k.phim); }}>Phim trống mới <small>giữ đoàn diễn viên và phong cách</small></button>
            <button onClick={() => { tepRef.current?.removeAttribute('open'); moMoi({ ...(pr.current ?? phim), ten: (pr.current ?? phim).ten.slice(0, 50) + ' (bản sao)' }); }}>Nhân bản phim này <small>thành phim mới trong thư viện</small></button>
            <button onClick={() => { tepRef.current?.removeAttribute('open'); datPhat(false); moTep(MA_MAU, true); }}>Mở lại phim mẫu <small>vào phim đang mở, hoàn tác được</small></button>
            <button onClick={() => { tepRef.current?.removeAttribute('open'); taiVe(); }}>Tải tệp phim về máy <small>phim.json</small></button>
            <label>Nạp một tệp phim từ máy<input type="file" accept=".json,application/json" hidden onChange={e => { tepRef.current?.removeAttribute('open'); napTep(e.target.files?.[0]); e.target.value = ''; }} /></label>
            <div className="thuvien"><b>Phim đã lưu · {thuVien.length}</b>{thuVien.map(x => <div key={x.ma} className={x.ma === ma ? 'chon' : ''}><button onClick={() => { tepRef.current?.removeAttribute('open'); datPhat(false); moTep(x.ma); }}>{x.ten}<small>{x.soCanh} cảnh · {giay(x.dai).slice(0, 5)} · {x.kho} · {new Date(x.sua).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</small></button>{x.ma !== ma && <button className="xoa" title="Chuyển vào thùng rác (du-lieu/phim/thung-rac)" onClick={async () => { await fetch(`/api/phim?ma=${x.ma}`, { method: 'DELETE' }); napThuVien(); }}>✕</button>}</div>)}</div>
          </div></details>
          <button className="nut to" onClick={() => nhapRef.current?.focus()} title="Gõ việc cần làm cho agent">Ra lệnh cho agent <kbd>Ctrl K</kbd></button>
          <button className="nut to chinh" onClick={() => { datPhat(false); datMan('at'); datLenhXuat(n => n + 1); }}>Xuất phim</button>
          <button className="nut to" title={toi ? 'Chuyển nền sáng' : 'Chuyển nền tối'} onClick={() => { const v = !toi; datToi(v); try { localStorage.setItem('taki-toi', v ? '1' : '0'); } catch { /* */ } }}>{toi ? 'Nền sáng' : 'Nền tối'}</button>
        </div>
      </header>
      <div className="congcu">
        <Nhap className="ten" gt={phim.ten} ghi={v => dat('ten', v)} />
        <span className="mo" style={{ whiteSpace: 'nowrap' }} title={`${phim.canh.length} cảnh, dài ${giay(tong)}`}>{phim.canh.length} cảnh · {giay(tong)} · {luu}</span>{chg && <span className="tem chuong" title="Chương: mỗi cảnh mẫu Thẻ chương mở một phần mới">Phần {chg.so} · cảnh {chg.tu + 1} đến {chg.den + 1} · {chg.ten}</span>}
        <button className="nut" title="Hoàn tác, Ctrl Z" disabled={vt <= 0} onClick={() => hoanTac(-1)}>↶</button>
        <button className="nut" title="Làm lại" disabled={vt >= ls.current.ds.length - 1} onClick={() => hoanTac(1)}>↷</button>
        <div style={{ width: 132 }} title="Gói phong cách"><Chon gt={phim.goi} ds={KHO.goi.map(g => [g.k, g.ten])} doi={v => dat('goi', v)} /></div>
        <span className="doan">{(['16:9', '9:16', '1:1'] as const).map(k => <button key={k} className={phim.kho === k ? 'chon' : ''} onClick={() => dat('kho', k)}>{k}</button>)}</span>
      </div></div>
      {man === 'kenh' ? <ManKenh layPhim={() => pr.current ?? phim} giao={id => { datDcId(id); datMan('day'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'kb' ? <ManKichBan phim={phim} sua={l => sua(l)} moCanh={j => { datMan('dung'); moCanh(j); }} nhoAgent={g => gui(g)} />
      : man === 'kho' ? <ManKho phim={phim} canh={canh} sua={l => sua(l)} noi={m => datTin(x => [...x, m])} />
      : man === 'nao' ? <ManNao baoLoi={loi} />
      : man === 'xuat' ? <ManXuat phim={phim} nhan={moMoi} moXuat={() => { datPhat(false); datMan('at'); datLenhXuat(n => n + 1); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'day' ? <ManDayChuyen phim={phim} layPhim={() => pr.current ?? phim} nhan={moMoi} baoLoi={loi} noi={m => datTin(x => [...x, m])} chonId={dcId} datChonId={datDcId} /> : man === 'mau' ? <ManMau phim={phim} layPhim={() => pr.current ?? phim} canh={canh} datCanh={i => { datCanh(i); datChon(null); }} sua={sua} nhan={p => { nhan(p); datCanh(0); datChon(null); datT(0.01); }} baoLoi={loi} noi={m => datTin(x => [...x, m])} font={font} moDung={j => { datMan('dung'); moCanh(j, pr.current ?? phim); }} /> : man === 'at' ? <ManAmThanh phim={phim} layPhim={() => pr.current ?? phim} canh={canh} moCanh={moCanh} t={t} phat={phat} bamPhat={() => { if (!phat && t >= tong - 0.1) datT(0); datPhat(!phat); }} tatTieng={tatTieng} datTatTieng={datTatTieng} sua={sua} baoLoi={loi} noi={m => datTin(x => [...x, m])} font={font} longTieng={longTieng} dangLong={dangLong} lufs={coAm ? tron!.lufs : null} lenhXuat={lenhXuat} /> : man === 'pc' ? <ManPhongCach phim={phim} layPhim={() => pr.current ?? phim} canh={canh} datCanh={i => { datCanh(i); datChon(null); }} sua={sua} baoLoi={loi} noi={m => datTin(x => [...x, m])} font={font} /> : man === 'dv' ? <ManDienVien phim={phim} layPhim={() => pr.current ?? phim} sua={sua} chon={dvChon} datChon={datDvChon} baoLoi={loi} noi={m => datTin(x => [...x, m])} moCanh={j => { datMan('dung'); moCanh(j); }} /> : <>
      <div className="than">
        <div className="cot">
          {phim.canh.map((x, i) => <div key={i}>{x.mau === 'Thẻ chương' && <div className="dauchuong">Phần {chuongCua(phim, i)?.so} · {chuongCua(phim, i)?.ten}</div>}<div className={'canh' + (i === canh ? ' chon' : '')} onClick={() => moCanh(i)}><HinhCanh phim={phim} i={i} font={font} /><div><b>{i + 1}. {x.ten}</b><small>{so(x.dai)} giây</small></div></div></div>)}
          <div className="hang" style={{ marginTop: 6, flexWrap: 'wrap' }}>
            <button className="nut nho" onClick={() => { if (sua([{ op: 'chen', duong: 'canh', viTri: canh + 1, giaTri: canhMoi }])) moCanh(canh + 1, { ...phim, canh: [...phim.canh, c] }); }}>+ Cảnh</button>
            <button className="nut nho" onClick={() => { if (sua([{ op: 'chen', duong: 'canh', viTri: canh + 1, giaTri: structuredClone(c) }])) moCanh(canh + 1, { ...phim, canh: [...phim.canh, c] }); }}>Nhân bản</button>
            <button className="nut nho" disabled={phim.canh.length < 2} onClick={() => { if (sua([{ op: 'xoa', duong: P }])) { datCanh(Math.max(0, Math.min(canh, phim.canh.length - 2))); datChon(null); } }}>Xóa</button>
            <button className="nut nho" title="Tách cảnh này làm hai tại đầu phát (giữa hai câu lời)" onClick={() => { const r = tachCanh(pr.current ?? phim, canh, t - batDau(phim, canh)); if ('loi' in r) loi(r.loi); else if (sua(r.lenh)) datChon(null); }}>Tách</button>
          </div>
        </div>
        <div className="san">
          <div className="khung"><canvas ref={cv} width={W} height={H} onPointerDown={xuong} onPointerMove={di} onPointerUp={() => { keo.current = null; ls.current.khoa = ''; }} /></div>
          <div className="dk">
            <button className="tron" title="Phát hoặc dừng, phím cách" onClick={() => { if (!phat && t >= tong - 0.1) datT(0); datPhat(!phat); }}>{phat ? '■' : '▶'}</button>
            <button className="nut nho" onClick={() => moCanh(canh - 1)}>◀</button><button className="nut nho" onClick={() => moCanh(canh + 1)}>▶</button>
            <b style={{ fontVariantNumeric: 'tabular-nums' }}>{giay(t)} / {giay(tong)}</b><span className="mo">Cảnh {canh + 1} · {c.ten}</span>
            <span style={{ marginLeft: 'auto' }} className="hang"><select className="nho" title="Tốc độ phát" value={toc} onChange={e => datToc(+e.target.value)}>{[0.5, 0.75, 1, 1.25, 1.5, 2].map(v => <option key={v} value={v}>{String(v).replace('.', ',')}×</option>)}</select>
              <button className={'nut nho' + (lap ? ' bat' : '')} title="Phát lặp cảnh đang xem" onClick={() => datLap(!lap)}>Lặp cảnh</button>
              <button className="nut nho" title="Lưu khung đang xem thành ảnh PNG" onClick={() => cv.current?.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${phim.ten.slice(0, 40).replace(/[^\p{L}\p{N}]+/gu, '-')}-canh-${canh + 1}-${t.toFixed(1)}s.png`; a.click(); }, 'image/png')}>Lưu ảnh khung</button>
              <button className="nut nho" title="Xem toàn màn hình (Esc để thoát)" onClick={() => cv.current?.parentElement?.requestFullscreen?.()}>Xem to</button>
              <label className="nut nho mauphude" title="Màu từ khóa trên phụ đề (cả phim)">Màu phụ đề<input type="color" value={phim.tuy?.nhan ?? '#FACC15'} onChange={e => dat('tuy', { ...(phim.tuy ?? {}), nhan: e.target.value }, true)} /></label>
              <button className={'nut nho' + (luoi ? ' bat' : '')} onClick={() => datLuoi(!luoi)}>Lưới</button><button className={'nut nho' + (anToan ? ' bat' : '')} onClick={() => datAnToan(!anToan)}>Vùng an toàn</button><button className={'nut nho' + (phuDe ? ' bat' : '')} onClick={() => datPhuDe(!phuDe)}>Phụ đề</button>{coAm && <button className={'nut nho' + (tatTieng ? ' bat' : '')} onClick={() => datTatTieng(!tatTieng)}>{tatTieng ? 'Đang tắt tiếng' : 'Tắt tiếng'}</button>}</span>
          </div>
        </div>
        <div className="cot">
          {nvC ? (<>
            <h3>Vai: {dv(nvC.id)?.ten}<button className="nut nho" style={{ marginLeft: 'auto' }} onClick={xoaChon}>Bỏ khỏi cảnh</button></h3>
            <O nhan="Diễn viên"><Chon gt={nvC.id} ds={dsDV} doi={v => dat(`${P}.nv.${iC}.id`, v)} /></O>
            <O nhan="Nét mặt"><Chon gt={nvC.mat} ds={Object.entries(KHO.tenNetMat)} doi={v => dat(`${P}.nv.${iC}.mat`, v)} /></O>
            <O nhan="Tư thế tay"><Chon gt={nvC.tay} ds={Object.entries(KHO.tenTay)} doi={v => dat(`${P}.nv.${iC}.tay`, v)} /></O>
            <O nhan="Hướng nhìn"><Chon gt={String(nvC.h)} ds={[['1', 'Nhìn phải'], ['-1', 'Nhìn trái']]} doi={v => dat(`${P}.nv.${iC}.h`, +v)} /></O>
            <O nhan="Vị trí ngang"><input type="range" min={3} max={97} value={nvC.x * 100} onChange={e => dat(`${P}.nv.${iC}.x`, +e.target.value / 100, true)} /></O>
            <O nhan="Động tác vào"><Chon gt={nvC.vao ?? 'san'} ds={Object.entries(TEN_VAO)} doi={v => dat(`${P}.nv.${iC}.vao`, v)} /></O>
            <O nhan="Động tác chính"><Chon gt={nvC.dt ?? 'noi'} ds={Object.entries(TEN_DT)} doi={v => dat(`${P}.nv.${iC}.dt`, v)} /></O>
            <O nhan="Diễn theo lời"><label className="nhoti"><input type="checkbox" checked={phim.dienTuDong !== false} onChange={e => dat('dienTuDong', e.target.checked)} /> tự đổi tay, nét mặt, gật lắc theo từng câu (cả phim)</label></O>
            <O nhan="Cầm vật"><Chon gt={nvC.cam ?? ''} ds={[['', 'Không cầm'], ...Object.entries(KHO.doVat).map(([k, d]) => [k, d.ten] as [string, string])]} doi={v => sua([v ? { op: 'dat', duong: `${P}.nv.${iC}.cam`, giaTri: v } : { op: 'xoa', duong: `${P}.nv.${iC}.cam` }])} /></O>
            <h4>Diễn viên này trong cả phim<button className="nut nho" style={{ float: 'right' }} onClick={() => { datDvChon(phim.dienVien.findIndex(d => d.id === nvC.id)); datPhat(false); datMan('dv'); }}>Mở hồ sơ</button></h4>
            <O nhan="Màu áo"><input type="color" value={dv(nvC.id)?.ao ?? '#F97316'} onChange={e => dat(`dienVien.${phim.dienVien.findIndex(d => d.id === nvC.id)}.ao`, e.target.value, true)} /></O>
            <O nhan="Kiểu tóc"><Chon gt={dv(nvC.id)?.kieu ?? 'ngan'} ds={Object.entries(KHO.tenToc)} doi={v => dat(`dienVien.${phim.dienVien.findIndex(d => d.id === nvC.id)}.kieu`, v)} /></O>
            <O nhan="Phụ kiện"><Chon gt={dv(nvC.id)?.pk ?? 'khong'} ds={Object.entries(KHO.tenPhuKien)} doi={v => dat(`dienVien.${phim.dienVien.findIndex(d => d.id === nvC.id)}.pk`, v)} /></O>
          </>) : dvC ? (<>
            <h3>Đồ vật: {KHO.doVat[dvC.id].ten}<button className="nut nho" style={{ marginLeft: 'auto' }} onClick={xoaChon}>Bỏ</button></h3>
            <O nhan="Hình"><Chon gt={dvC.id} ds={Object.entries(KHO.doVat).map(([k, d]) => [k, d.ten])} doi={v => dat(`${P}.dv.${iC}.id`, v)} /></O>
            <O nhan="Ngang"><input type="range" min={3} max={97} value={dvC.x * 100} onChange={e => dat(`${P}.dv.${iC}.x`, +e.target.value / 100, true)} /></O>
            <O nhan="Dọc"><input type="range" min={5} max={95} value={dvC.y * 100} onChange={e => dat(`${P}.dv.${iC}.y`, +e.target.value / 100, true)} /></O>
            <O nhan="Cỡ"><input type="range" min={30} max={250} value={dvC.s * 100} onChange={e => dat(`${P}.dv.${iC}.s`, +e.target.value / 100, true)} /></O>
          </>) : chon === 'anh' && c.anh ? (<>
            <h3>Ảnh dẫn chứng<button className="nut nho" style={{ marginLeft: 'auto' }} onClick={xoaChon}>Bỏ</button></h3>
            <O nhan="Chú thích"><Nhap gt={c.anh.chu} ghi={v => dat(`${P}.anh.chu`, v)} /></O><O nhan="Giấy phép"><Nhap gt={c.anh.gp} ghi={v => dat(`${P}.anh.gp`, v)} /></O>
            {c.anh.trang && <p className="mo nhoti">Ảnh gốc: <a href={c.anh.trang} target="_blank" rel="noreferrer">{c.anh.trang.replace(/^https?:\/\//, '').slice(0, 48)}</a></p>}
            <TimAnh key={`a${canh}`} goiY={c.anh.tim ?? c.anh.chu} chon={a => sua([{ op: 'dat', duong: `${P}.anh`, giaTri: { chu: c.anh!.chu, gp: a.gp, tep: a.tep, trang: a.trang, tim: a.tim } }])} />
          </>) : (<>
            <h3>Cảnh {canh + 1}</h3>
            <O nhan="Tên cảnh"><Nhap gt={c.ten} ghi={v => dat(`${P}.ten`, v)} /></O>
            <O nhan={`Dài ${so(c.dai)} giây`}><input type="range" min={20} max={Math.max(120, Math.ceil(c.dai * 10))} value={c.dai * 10} onChange={e => dat(`${P}.dai`, +e.target.value / 10, true)} /></O>
            <O nhan="Bối cảnh"><Chon gt={c.bc} ds={Object.entries(KHO.boiCanh).map(([k, b]) => [k, b.ten])} doi={v => dat(`${P}.bc`, v)} /></O>
            <O nhan="Mẫu cảnh"><Chon gt={c.mau} ds={[...new Set([c.mau, ...Object.keys(MAU_CANH)])].map(m => [m, m])} doi={v => { const r = apMau(pr.current ?? phim, canh, v); if (r.ok) sua([{ op: 'dat', duong: P, giaTri: r.phim.canh[canh] }]); else loi('Không áp được mẫu: ' + r.loi.join('; ')); }} /></O>
            <O nhan="Máy quay"><Chon gt={c.cam} ds={[...new Set([c.cam, ...KHO.mayQuay])].map(m => [m, m])} doi={v => dat(`${P}.cam`, v)} /></O>
            <O nhan="Giờ"><Chon gt={c.gio ?? 'ngay'} ds={Object.entries(TEN_GIO)} doi={v => dat(`${P}.gio`, v)} /></O>
            <O nhan="Chuyển vào"><Chon gt={c.chuyen ?? ''} ds={[['', 'Theo cách kể'], ...TEN_CHUYEN.map(x => [x, x] as [string, string])]} doi={v => sua([v ? { op: 'dat', duong: `${P}.chuyen`, giaTri: v } : { op: 'xoa', duong: `${P}.chuyen` }])} /></O>
            <h4>Lời · {c.loi.reduce((a, l) => a + demTieng(l[2]), 0)} tiếng</h4>
            {c.loi.map((l, j) => <div className="loi" key={j}><div className="hang"><Chon gt={l[0]} ds={dsDV} doi={v => dat(`${P}.loi.${j}.0`, v)} /><Nhap gt={l[1]} ghi={v => dat(`${P}.loi.${j}.1`, v)} /><button className="nut nho" onClick={() => sua([{ op: 'xoa', duong: `${P}.loi.${j}` }])}>✕</button></div><Nhap nhieuDong gt={l[2]} ghi={v => dat(`${P}.loi.${j}.2`, v)} /></div>)}
            <button className="nut nho" disabled={c.loi.length >= 4} onClick={() => sua([{ op: 'chen', duong: `${P}.loi`, giaTri: [c.nv[0]?.id ?? phim.dienVien[0].id, 'điềm đạm', 'Câu mới'] }])}>+ câu</button>
            {c.hinh && <><h4>Hình thông tin · {TEN_HINH[c.hinh.k]}<button className="nut nho" style={{ float: 'right' }} onClick={() => sua([{ op: 'xoa', duong: `${P}.hinh` }])}>Bỏ</button></h4>
              {c.hinh.k === 'anhto' && <>{c.hinh.trang && <p className="mo nhoti">Ảnh gốc: <a href={c.hinh.trang} target="_blank" rel="noreferrer">{c.hinh.trang.replace(/^https?:\/\//, '').slice(0, 48)}</a></p>}
                <TimAnh key={`h${canh}`} goiY={c.hinh.tim ?? c.hinh.muc[0]?.t ?? ''} chon={a => sua([{ op: 'dat', duong: `${P}.hinh`, giaTri: { ...c.hinh!, tep: a.tep, trang: a.trang, tim: a.tim, muc: [{ t: c.hinh!.muc[0]?.t ?? a.tieuDe.slice(0, 70), v: a.gpNgan }, ...c.hinh!.muc.slice(1)] } }])} /></>}
              {c.hinh.k !== 'dong' && <O nhan="Tiêu đề hình"><Nhap choRong gt={c.hinh.td ?? ''} ghi={v => sua([v.trim() ? { op: 'dat', duong: `${P}.hinh.td`, giaTri: v.trim() } : { op: 'xoa', duong: `${P}.hinh.td` }])} /></O>}
              {c.hinh.muc.map((u, j) => <div className="hang" key={j}><Nhap gt={u.t} ghi={v => dat(`${P}.hinh.muc.${j}.t`, v)} /><div style={{ width: 70, flex: 'none' }}><Nhap choRong gt={u.v ?? ''} goiY="số" ghi={v => sua([v.trim() ? { op: 'dat', duong: `${P}.hinh.muc.${j}.v`, giaTri: v.trim() } : { op: 'xoa', duong: `${P}.hinh.muc.${j}.v` }])} /></div><button className="nut nho" onClick={() => sua([{ op: 'xoa', duong: `${P}.hinh.muc.${j}` }])}>✕</button></div>)}
              <button className="nut nho" disabled={c.hinh.muc.length >= 6} onClick={() => sua([{ op: 'chen', duong: `${P}.hinh.muc`, giaTri: { t: 'Mục mới' } }])}>+ mục</button></>}
            <h4>Chữ trên hình</h4>
            {c.chu.map((u, j) => <div className="hang" key={j}><div style={{ width: 84, flex: 'none' }}><Chon gt={u.k} ds={[['td', 'Tiêu đề'], ['nh', 'Nhãn']]} doi={v => dat(`${P}.chu.${j}.k`, v)} /></div><Nhap gt={u.t} ghi={v => dat(`${P}.chu.${j}.t`, v)} /><button className="nut nho" onClick={() => sua([{ op: 'xoa', duong: `${P}.chu.${j}` }])}>✕</button></div>)}
            <button className="nut nho" disabled={c.chu.length >= 2} onClick={() => sua([{ op: 'chen', duong: `${P}.chu`, giaTri: { k: c.chu.length ? 'nh' : 'td', t: c.chu.length ? 'Nhãn mới' : 'TIÊU ĐỀ' } }])}>+ chữ</button>
            <h4>Trong cảnh</h4>
            {c.nv.map((n, j) => <div className="hang" key={'n' + j}><span style={{ flex: 1 }}>{dv(n.id)?.ten} · {KHO.tenNetMat[n.mat]}</span><button className="nut nho" onClick={() => datChon('nv' + j)}>Sửa</button></div>)}
            {c.dv.map((d, j) => <div className="hang" key={'d' + j}><span style={{ flex: 1 }}>{KHO.doVat[d.id].ten}</span><button className="nut nho" onClick={() => datChon('dv' + j)}>Sửa</button></div>)}
            {c.anh && <div className="hang"><span style={{ flex: 1 }}>Ảnh: {c.anh.chu}</span><button className="nut nho" onClick={() => datChon('anh')}>Sửa</button></div>}
            <div className="hang" style={{ marginTop: 6 }}>
              <select value="" disabled={c.nv.length >= 3} onChange={e => { if (e.target.value && sua([{ op: 'chen', duong: `${P}.nv`, giaTri: { id: e.target.value, x: [0.3, 0.7, 0.5][c.nv.length] ?? 0.5, mat: 'vui', tay: 'buong', h: 1 } }])) datChon('nv' + c.nv.length); }}><option value="">+ Thêm vai</option>{dsDV.filter(([k]) => !c.nv.some(n => n.id === k)).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
              <select value="" disabled={c.dv.length >= 6} onChange={e => { if (e.target.value && sua([{ op: 'chen', duong: `${P}.dv`, giaTri: { id: e.target.value, x: 0.5, y: 0.4, s: 1 } }])) datChon('dv' + c.dv.length); }}><option value="">+ Thêm đồ vật</option>{Object.entries(KHO.doVat).map(([k, d]) => <option key={k} value={k}>{d.ten}</option>)}</select>
            </div>
          </>)}
        </div>
      </div>
      <div className="tl">
        <div className="tln"><div className="tlzoom" title="Thu phóng dòng thời gian"><input type="range" min={4} max={60} value={zoom} onChange={e => datZoom(+e.target.value)} /></div><div>Cảnh</div><div>Chữ</div><div>Lời</div><div>Động tác</div><div>Đồ vật</div></div>
        <div className="tlx" onClick={e => { const r = e.currentTarget.getBoundingClientRect(), s = Math.max(0, Math.min(tong - 0.05, (e.clientX - r.left + e.currentTarget.scrollLeft) / ZOOM)); datPhat(false); datT(s); datCanh(trangThai(phim, s).i); datChon(null); }}>
          <div style={{ width: tong * ZOOM + 40, position: 'relative' }}>
            <div className="kim" style={{ left: t * ZOOM }} />
            <div className="tlr thuoc">{(() => { const b = ZOOM < 8 ? 10 : ZOOM < 24 ? 4 : 2; return Array.from({ length: Math.ceil(tong / b) + 1 }, (_, i) => <span key={i} className="vach" style={{ left: i * b * ZOOM }}>{giay(i * b).slice(0, 5)}</span>); })()}</div>
            {(['c', 'u', 'l', 'd', 'v'] as const).map(lan => <div className="tlr" key={lan}>{phim.canh.map((x, i) => { const x0 = batDau(phim, i) * ZOOM, w = x.dai * ZOOM;
              if (lan === 'c') return <div key={i} className={'kb c' + (i === canh ? ' chon' : '')} style={{ left: x0, width: w }}>{i + 1}. {x.ten}</div>;
              if (lan === 'u') return x.chu[0] ? <div key={i} className="kb u" style={{ left: x0, width: w * 0.7 }}>{x.chu.map(u => u.t).join(' · ')}</div> : null;
              if (lan === 'l') return x.loi.map((l, j) => { const du = trTieng[i] === 'du', g = du ? x.tieng![j] : null; return <div key={i + '.' + j} className={'kb l' + (du ? ' co' : '')} title={l[2].replace(/\*/g, '') + (du ? ' · đã lồng tiếng' : '')} style={{ left: x0 + (g ? g.bd * ZOOM : w / x.loi.length * j), width: g ? g.dai * ZOOM : w / x.loi.length }}>{dv(l[0])?.ten}: {l[2].replace(/\*/g, '')}</div>; });
              if (lan === 'd') return x.nv[0] ? <div key={i} className="kb d" style={{ left: x0, width: w }}>{x.nv.map(n => `${dv(n.id)?.ten?.split(' ').pop()}: ${n.vao && n.vao !== 'san' ? TEN_VAO[n.vao].toLowerCase() + ', ' : ''}${TEN_DT[n.dt ?? 'noi'].toLowerCase()}`).join(' · ')}</div> : null;
              return x.dv[0] ? <div key={i} className="kb v" style={{ left: x0 + 3, width: w * 0.6 }}>{x.dv.map(d => KHO.doVat[d.id].ten).join(', ')}</div> : null; })}</div>)}
          </div>
        </div>
      </div>
      </>}
    </main>
    <aside className="dock">
      <div className="dh"><b>{man === 'dv' ? 'Agent Tạo vai' : man === 'pc' ? 'Agent Phong cách' : man === 'at' ? 'Agent Âm thanh' : man === 'mau' || man === 'kb' ? 'Agent Biên kịch' : man === 'day' || man === 'kenh' ? 'Agent Điều phối' : man === 'kho' ? 'Agent Vẽ đồ vật' : man === 'xuat' ? 'Agent Xuất bản' : man === 'nao' ? 'Agent Bộ não' : 'Agent Đạo diễn'}</b><small>AI thật · nói việc bằng lời thường</small></div>
      {man === 'day' || man === 'kenh' || man === 'nao' || man === 'xuat' || man === 'kho' ? <div className="dx"><b>Agent Điều phối</b><div className="mo" style={{ marginTop: 3 }}>Nhận đề tài vào hàng chờ, đọc trạng thái 10 trạm, duyệt hoặc chạy lại trạm giúp bạn.</div></div> : man === 'dv' ? <div className="dx"><b>Agent soát đoàn {doanGiong.length ? <span className="tem cam">{doanGiong.length}</span> : <span className="tem xanh">sạch</span>}</b>
        {doanGiong.slice(0, 4).map((d, i) => <div className="dxi" key={i}><span onClick={() => datDvChon(d.b)}>{d.moTa}</span></div>)}
        {!doanGiong.length && <div className="mo" style={{ marginTop: 3 }}>{phim.dienVien.length} diễn viên đều khác nhau rõ.</div>}</div> :
      <div className="dx"><b>{man === 'pc' ? 'Agent soát phong cách' : man === 'at' ? 'Agent soát tiếng' : man === 'mau' ? 'Agent soát bố cục' : 'Agent soát'} {diem.length ? <span className="tem cam">{diem.length}</span> : <span className="tem xanh">sạch</span>}</b>{diem.length > 1 && <button className="nut nho" style={{ float: 'right' }} onClick={() => { let p = phim; for (let v = 0; v < 5; v++) { const d = soat(p); if (!d.length) break; let doi = false; for (const x of d) { if (!x.sua.length) continue; const k = apLenh(p, x.sua); if (k.ok) { p = k.phim; doi = true; break; } } if (!doi) break; } if (p !== phim) nhan(p); }}>Sửa hết</button>}
        {diem.slice(0, 4).map((d, i) => <div className="dxi" key={i}><span onClick={() => { if (man === 'pc') { datCanh(d.canh); datChon(null); } else moCanh(d.canh); }}>{d.moTa}</span><button className="nut nho" disabled={!d.sua.length && dangLong} onClick={() => { if (d.sua.length) sua(d.sua); else longTieng([d.canh]); }}>{d.sua.length ? 'Sửa' : 'Lồng lại'}</button></div>)}
        {!diem.length && <div className="mo" style={{ marginTop: 3 }}>Không thấy lỗi nào trong {phim.canh.length} cảnh.</div>}</div>}
      <div className="chat" ref={chat}>{tin.map((m, i) => <div key={i} className={'tin' + (m.toi ? ' toi' : '') + (m.loi ? ' loi' : '')}>{!m.toi && <i>AGENT</i>}{m.chu}{m.buoc?.length ? <ul>{m.buoc.map((b, j) => <li key={j}>{b}</li>)}</ul> : null}{m.ghi && <em>{m.ghi}</em>}</div>)}{cho && <div className="tin"><span className="cho" />Agent đang làm việc, thường mất 10 đến 40 giây…</div>}</div>
      <div className="goiy">{(man === 'dv' ? GOI_Y_DV : man === 'pc' ? GOI_Y_PC : man === 'at' || man === 'xuat' ? GOI_Y_AT : man === 'mau' || man === 'kb' ? GOI_Y_MAU : man === 'day' || man === 'kenh' ? GOI_Y_DAY : man === 'kho' ? GOI_Y_KHO : GOI_Y).map(g => <button key={g} className="chip" disabled={cho} onClick={() => gui(g)}>{g}</button>)}</div>
      <div className="nhap"><textarea ref={nhapRef} rows={2} placeholder="Nói việc cần làm bằng lời thường…" value={nhap} onChange={e => datNhap(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gui(nhap); } }} /><button className="nut chinh" disabled={cho || !nhap.trim()} onClick={() => gui(nhap)}>Gửi</button></div>
    </aside>
    <audio ref={am} src={coAm ? `/api/tieng?tep=${tron!.tep}` : undefined} preload="auto" />
    {bao && <div className="bao">{bao}</div>}
  </div>);
}
