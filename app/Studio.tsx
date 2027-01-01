'use client';
import { GOC_NEN, TEN_CO_CANH, TEN_GAG, TEN_NEN } from '@/lib/engine/canh-dien';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { goiTheoMa, KHO, TEN_DT, TEN_SP, TEN_VAO } from '@/lib/kho';
import { cachDien, HINH_DONG, NHOM_HD } from '@/lib/hinh-dong';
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
import ManTuyen from './ManTuyen';
import ManMotCham from './ManMotCham';
import ManMovie from './ManMovie';
import ManSkill from './ManSkill';
import ManFlow from './ManFlow';
import ManTemplate from './ManTemplate';
import ManPhim3D from './ManPhim3D';
import ManPhimDai from './ManPhimDai';
import { LA_SUA_PHIM, MUC, nutCua, Ray, TabMan, type Man } from './Ray';
import ManNha, { KHOA, type PhimLuu } from './ManNha';
import { BangDang, HinhDo, HinhNoi, MatNV } from './HinhNho';
import { phongCachCua } from '@/lib/phongcach';
import { TimAnh } from './TimAnh';
import { napKhoVeKhach } from './KhoDoVat';
import { khiCoAnh } from '@/lib/engine/anh';
import { khiCoStudioAnh } from '@/lib/engine/studio-nv';
import { apMau, MAU_CANH } from '@/lib/mau-canh';
import { TEN_HINH } from '@/lib/schema';
import { chuKyTron, trangTieng } from '@/lib/tieng';
import { HO_FONT, TEN_CHUYEN, TEN_GIO } from '@/lib/phongcach';
import { docDong } from '@/lib/dong';
import { Chon, DemGiay, Nhap, O, so, type Tin } from './ui';
import { chuongCua } from '@/lib/chuong';
import { tachCanh } from '@/lib/tach';
import Timeline from './Timeline';
import { TEN_KIEU_NV } from '@/lib/kho';
import { CACH_KE } from '@/lib/phongcach';
import { TEN_NHAC } from '@/lib/tieng';

const MA_MAU = 'phim-mau', MA = 'ban-lam-viec'; // phim mẫu chỉ đọc; mỗi phim trong thư viện là một tệp du-lieu/phim/<mã>.json
const maMoi = () => 'p' + Date.now().toString(36);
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
  const [nhap, datNhap] = useState(''), [cho, datCho] = useState(false), [dangNoi, datDangNoi] = useState<{ tra?: string; buoc?: string[]; tt?: string } | null>(null), [vt, datVt] = useState(0), [man, datMan] = useState<Man>('nha'), [dcId, datDcId] = useState(''), [tatTieng, datTatTieng] = useState(false), [dangLong, datDangLong] = useState(false), [tron, datTron] = useState<{ ck: string; tep: string; lufs: number | null } | null>(null), [lenhXuat, datLenhXuat] = useState(0), [font, datFont] = useState(0), [dvChon, datDvChon] = useState(0);
  const [ma, datMa] = useState(MA), maR = useRef(MA), [thuVien, datThuVien] = useState<PhimLuu[]>([]), [zoom, datZoom] = useState(16), ZOOM = zoom, [toc, datToc] = useState(1), [lap, datLap] = useState(false), [toi, datToi] = useState(false), canhR = useRef(0), [tabTrai, datTabTrai] = useState<'canh' | 'nv' | 'bc' | 'dv' | 'loi'>('canh'), [tabPhai, datTabPhai] = useState<'canh' | 'phim' | 'ghichu'>('canh');
  useEffect(() => { if (chon) datTabPhai('canh'); }, [chon]);
  useEffect(() => { tepRef.current?.removeAttribute('open'); }, [ma]);
  const nhapRef = useRef<HTMLTextAreaElement>(null), tepRef = useRef<HTMLDetailsElement>(null), [choDuyet, datChoDuyet] = useState(0), mucMan = MUC[man], dem = { day: choDuyet };
  // Đạo diễn AI gấp lại cho rộng chỗ. Gấp mà có tin mới thì tin hiện thành bong bóng dưới nút.
  const [moAgent, datMoAgent] = useState(false), [bong, datBong] = useState<Tin | null>(null), soTin = useRef(1), moAgentR = useRef(false); moAgentR.current = moAgent;
  const goiAgent = useCallback(() => { datMoAgent(true); datBong(null); setTimeout(() => nhapRef.current?.focus(), 60); }, []);
  useEffect(() => { if (tin.length <= soTin.current) return; soTin.current = tin.length; const m = tin[tin.length - 1]; if (moAgentR.current || m.toi) return; datBong(m); const h = setTimeout(() => datBong(null), m.loi ? 20000 : 9000); return () => clearTimeout(h); }, [tin]);
  useEffect(() => {
    const moKho = () => { if (window.location.hash === '#youtube') { datPhat(false); datMan('tpl'); } };
    moKho();
    window.addEventListener('hashchange', moKho);
    return () => window.removeEventListener('hashchange', moKho);
  }, []);
  const doiMan = (m: Man) => { if (m !== 'dung') datPhat(false); datMan(m); };
  // Số việc dây chuyền đang dừng chờ bạn duyệt, hiện ở mục Điều phối AI của thanh menu trái.
  useEffect(() => { const dem = () => fetch('/api/day-chuyen').then(r => r.json()).then(d => datChoDuyet((d.ds ?? []).filter((v: { tt: string }) => v.tt === 'dung').length)).catch(() => {}); dem(); const h = setInterval(dem, 20000); return () => clearInterval(h); }, []);
  useEffect(() => { const phim = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); goiAgent(); } }; window.addEventListener('keydown', phim); return () => window.removeEventListener('keydown', phim); }, [goiAgent]);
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
  useEffect(() => { chat.current?.scrollTo(0, 1e9); }, [tin, cho, moAgent, dangNoi]);
  // Chữ trên canvas chỉ vẽ đúng font khi font đã nạp xong: nạp hết 5 font rồi vẽ lại.
  useEffect(() => { khiCoAnh(() => datFont(f => f + 1)); const huy = khiCoStudioAnh(() => datFont(f => f + 1)); return () => { khiCoAnh(null); huy(); }; }, []);
  useEffect(() => { Promise.all(Object.values(HO_FONT).flatMap(f => [400, 700, 800].map(d => document.fonts.load(`${d} 20px ${f}`, 'Tiếng Việt ắ').catch(() => null)))).then(() => datFont(1)); }, []);

  const c = phim?.canh[canh], diemHet = useMemo(() => (phim ? soat(phim) : []), [phim]), diem = useMemo(() => (man === 'pc' ? diemHet.filter(d => d.loai === 'pc') : man === 'mau' ? diemHet.filter(d => d.loai === 'bc') : man === 'at' ? diemHet.filter(d => d.loai === 'tieng') : diemHet), [diemHet, man]), doanGiong = useMemo(() => (phim ? soatDoan(phim.dienVien) : []), [phim]);
  const xoaChon = useCallback(() => { if (!c || !chon) return; const ok = chon === 'anh' ? dat(`canh.${canh}.anh`, null) : sua([{ op: 'xoa', duong: `canh.${canh}.${chon.slice(0, 2)}.${chon.slice(2)}` }]); if (ok) datChon(null); }, [c, chon, canh, dat, sua]);
  useEffect(() => { const f = (e: KeyboardEvent) => { const o = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !o) { e.preventDefault(); hoanTac(e.shiftKey ? 1 : -1); return; } if (o || man !== 'dung') return;
    if (e.key === ' ') { e.preventDefault(); datPhat(p => !p); } if (e.key === 'ArrowRight') moCanh(canh + 1); if (e.key === 'ArrowLeft') moCanh(canh - 1); if (e.key === 'Delete' || e.key === 'Backspace') xoaChon(); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [hoanTac, moCanh, canh, xoaChon, man]);

  const gui = async (s: string) => { const loiNhan = s.trim(); if (!loiNhan || !phim || cho) return; datMoAgent(true); datBong(null); datNhap(''); datTin(x => [...x, { toi: true, chu: loiNhan }]); datCho(true); datDangNoi(null);
    try { const { ok: rOk, d } = await docDong<{ tra?: string; buoc?: string[]; tt?: string }, any>(await fetch('/api/agent', { method: 'POST', body: JSON.stringify({ dong: true, phim: pr.current ?? phim, canh, loiNhan, man, dienVien: dvChon, viecId: dcId }) }), datDangNoi), ghi = d.nguon ? `${d.nguon} · ${so(d.giay)} giây${d.lan > 1 ? ' · thử lại 1 lần' : ''}` : undefined;
      datDangNoi(null); if (!rOk || d.loi) datTin(x => [...x, { loi: true, chu: 'Tôi chưa làm được việc này. Phim của bạn giữ nguyên.\n' + (d.loi ?? []).join('\n'), ghi }]);
      else { if (d.phim) { const k = kiemPhim(d.phim); if (k.ok) { const cu = new Set((pr.current ?? phim).dienVien.map(x => x.id)), moi = k.phim.dienVien.findIndex(x => !cu.has(x.id)); nhan(k.phim); datCanh(i => Math.min(i, k.phim.canh.length - 1)); datChon(null); if (moi >= 0) { datDvChon(moi); datMan('dv'); datPhat(false); } } } datTin(x => [...x, { chu: d.tra, buoc: d.buoc, ghi: ghi + (d.phim ? ' · đã sửa phim' : ' · không sửa phim') }]);
        if (d.hangCho) { datDcId(d.hangCho); datPhat(false); datMan('day'); }
        if (d.khoVe) await napKhoVeKhach(); // agent vừa vẽ đồ vật mới: nạp lại kho để dùng được ngay
        const viec: string[] = Array.isArray(d.viec) ? d.viec : []; let duoc = true; if (viec.includes('longTieng')) duoc = await longTieng(); if (viec.includes('xuat') && duoc) { datPhat(false); datMan('at'); datLenhXuat(n => n + 1); } }
    } catch { datTin(x => [...x, { loi: true, chu: 'Không nối được máy chủ AI.' }]); } datDangNoi(null); datCho(false); };

  const toaDo = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(), [lw, lh] = coGoc(phim!.kho); return [(e.clientX - r.left) / r.width * lw, (e.clientY - r.top) / r.height * lh, lw, lh]; };
  const xuong = (e: React.PointerEvent) => { if (!phim || phat) return; const [x, y] = toaDo(e), h = [...hop.current].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); datChon(h?.k ?? null);
    if (h && h.k !== 'anh') { keo.current = { k: h.k, dx: x - (h.x + h.w / 2), dy: y - (h.y + h.h / 2) }; cv.current!.setPointerCapture(e.pointerId); } };
  const di = (e: React.PointerEvent) => { const k = keo.current; if (!k || !phim) return; const [x, y, lw, lh] = toaDo(e), doc = phim.kho !== '16:9', i = k.k.slice(2);
    const nx = Math.max(0.03, Math.min(0.97, doc ? ((x - k.dx) / lw - 0.5) / 0.84 + 0.5 : (x - k.dx) / lw)), r2 = (v: number) => Math.round(v * 1000) / 1000;
    if (k.k.startsWith('nv')) sua([{ op: 'dat', duong: `canh.${canh}.nv.${i}.x`, giaTri: r2(nx) }], 'keo' + k.k);
    else sua([{ op: 'dat', duong: `canh.${canh}.dv.${i}.x`, giaTri: r2(nx) }, { op: 'dat', duong: `canh.${canh}.dv.${i}.y`, giaTri: r2(Math.max(0.05, Math.min(0.95, (y - k.dy) / (lh * (phim.kho === '9:16' ? 0.86 : 1))))) }], 'keo' + k.k); };

  const pcCua = useMemo(() => (phim ? phongCachCua(phim) : null), [phim])!, pcMau = useMemo(() => (phim ? phongCachCua({ ...phim, goi: 'vien', tuy: undefined }) : null), [!phim])!; // eslint-disable-line react-hooks/exhaustive-deps
  if (!phim || !c) return <div style={{ padding: 40 }}>{bao || 'Đang mở phim…'}</div>;
  const trTieng = trangTieng(phim), tong = tongGiay(phim), goi = goiTheoMa(phim.goi), P = `canh.${canh}`, dv = (id: string) => phim.dienVien.find(d => d.id === id), dsDV: [string, string][] = phim.dienVien.map(d => [d.id, d.ten]);
  const taiVe = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(phim, null, 1)], { type: 'application/json' })); a.download = 'phim.json'; a.click(); };
  const napTep = async (f?: File) => { if (!f) return; try { const k = kiemPhim(JSON.parse(await f.text())); if (k.ok) moMoi(k.phim); else loi('Tệp không đúng cấu trúc phim: ' + k.loi.slice(0, 3).join('; ')); } catch { loi('Tệp không phải JSON'); } };
  const phimTrong = () => { datPhat(false); const p0 = pr.current ?? phim, nv = p0.dienVien[0].id; const k = kiemPhim({ ...p0, ten: 'Phim mới', canh: [{ ...structuredClone(p0.canh[0]), ten: 'Cảnh 1', mau: 'Một người dẫn chuyện', loi: [[nv, 'điềm đạm', 'Câu đầu tiên của phim.']], tieng: undefined, chu: [], dv: [], anh: null, hinh: undefined, nv: [{ id: nv, x: 0.5, mat: 'vui', tay: 'buong', h: 1 }] }] }); if (k.ok) moMoi(k.phim); };
  const dsPhimLuu = <div className="thuvien"><b>Phim đã lưu · {thuVien.length}</b>{thuVien.map(x => <div key={x.ma} className={x.ma === ma ? 'chon' : ''}><button onClick={() => { datPhat(false); moTep(x.ma); }}>{x.ten}<small>{x.soCanh} cảnh · {giay(x.dai).slice(0, 5)} · {x.kho} · {new Date(x.sua).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</small></button>{x.ma !== ma && <button className="xoa" title="Chuyển vào thùng rác (du-lieu/phim/thung-rac)" onClick={async () => { await fetch(`/api/phim?ma=${x.ma}`, { method: 'DELETE' }); napThuVien(); }}>✕</button>}</div>)}</div>;
  const nvC = chon?.startsWith('nv') ? c.nv[+chon.slice(2)] : null, dvC = chon?.startsWith('dv') ? c.dv[+chon.slice(2)] : null, iC = chon ? chon.slice(2) : '';
  const canhMoi = { ...structuredClone(c), ten: 'Cảnh mới', chu: [], anh: null, dv: [] };

  const pcGoi = pcCua, suaPhim = LA_SUA_PHIM(man);
  const dongTep = () => tepRef.current?.removeAttribute('open');
  return (<div className={'app' + (moAgent ? ' codock' : '')} style={{ '--mm': nutCua(man).mau } as React.CSSProperties}>
    <Ray man={man} chon={doiMan} dem={dem} />
    <main className="giua">
      <header className="daugiua">
        <div className="dinh">
          <details className="tepphim" ref={tepRef}><summary className="nut to" onClick={() => napThuVien()}>Phim của tôi</summary><div className="menu">
            <button onClick={() => { dongTep(); phimTrong(); doiMan('dung'); }}>Phim trống mới <small>giữ nhân vật và kiểu hình</small></button>
            <button onClick={() => { dongTep(); moMoi({ ...(pr.current ?? phim), ten: (pr.current ?? phim).ten.slice(0, 50) + ' (bản sao)' }); }}>Nhân bản phim này</button>
            <button onClick={() => { dongTep(); datPhat(false); moTep(MA_MAU, true); }}>Nạp phim mẫu <small>vào phim đang mở, hoàn tác được</small></button>
            <button onClick={() => { dongTep(); taiVe(); }}>Tải tệp phim về máy</button>
            <label>Mở tệp phim từ máy<input type="file" accept=".json,application/json" hidden onChange={e => { dongTep(); napTep(e.target.files?.[0]); e.target.value = ''; }} /></label>
            {dsPhimLuu}
          </div></details>
          {suaPhim ? <>
            <Nhap className="ten" gt={phim.ten} ghi={v => dat('ten', v)} />
            <span className={'tluu' + (luu === 'lưu lỗi' ? ' hong' : '')} title={`${phim.canh.length} cảnh, dài ${giay(tong)}`}>{luu}</span>
            <button className="nut vuong" title="Hoàn tác, Ctrl Z" aria-label="Hoàn tác" disabled={vt <= 0} onClick={() => hoanTac(-1)}>↶</button>
            <button className="nut vuong" title="Làm lại" aria-label="Làm lại" disabled={vt >= ls.current.ds.length - 1} onClick={() => hoanTac(1)}>↷</button>
          </> : <span className="dem" />}
          <button className={'nut to nutdd' + (moAgent ? ' bat' : '')} aria-expanded={moAgent} title="Gõ việc cần làm bằng lời thường (Ctrl K)" onClick={() => (moAgent ? datMoAgent(false) : goiAgent())}><MatNV d={KHOA} kieu="deo" goi={pcMau} mat={cho ? 'nghi' : 'vui'} co={32} />{cho ? 'Đang làm…' : 'Nhờ đạo diễn'}{suaPhim && !moAgent && diem.length ? <em title={`${diem.length} chỗ nên sửa`}>{diem.length}</em> : null}</button>
          {suaPhim && <button className="nut to chinh" onClick={() => { datPhat(false); datMan('at'); datLenhXuat(n => n + 1); }}>Xuất phim</button>}
          {bong && !moAgent && <div className={'bong' + (bong.loi ? ' loi' : '')} role="status"><span onClick={goiAgent}>{bong.chu}</span><button aria-label="Đóng" onClick={() => datBong(null)}>✕</button></div>}
        </div>
        {man !== 'nha' && <div className="hangtab"><TabMan man={man} chon={doiMan} dem={dem} /><small>{mucMan.mo}</small>{man === 'nao' && <button className="nut nho" onClick={() => { const v = !toi; datToi(v); try { localStorage.setItem('taki-toi', v ? '1' : '0'); } catch { /* */ } }}>{toi ? 'Chuyển nền sáng' : 'Chuyển nền tối'}</button>}</div>}
      </header>
      {man === 'nha' ? <ManNha phim={phim} ma={ma} ds={thuVien} sang={doiMan} trong={() => { phimTrong(); doiMan('dung'); }} mo={async m => { datPhat(false); if (m !== ma) await moTep(m); doiMan('dung'); }} />
      : man === 'motcham' ? <ManMotCham layPhim={() => pr.current ?? phim} moViec={id => { datDcId(id); datMan('day'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'tuyen' ? <ManTuyen phim={phim} layPhim={() => pr.current ?? phim} giao={id => { datDcId(id); datMan('day'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'kenh' ? <ManKenh layPhim={() => pr.current ?? phim} giao={id => { datDcId(id); datMan('day'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'kb' ? <ManKichBan phim={phim} sua={l => sua(l)} moCanh={j => { datMan('dung'); moCanh(j); }} nhoAgent={g => gui(g)} />
      : man === 'kho' ? <ManKho phim={phim} canh={canh} sua={l => sua(l)} noi={m => datTin(x => [...x, m])} />
      : man === 'nao' ? <ManNao baoLoi={loi} />
      : man === 'ba' ? <ManPhim3D nhan={p => { moMoi(p); datMan('dung'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'dai' ? <ManPhimDai layPhim={() => pr.current ?? phim} nhan={p => { moMoi(p); datMan('dung'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'tpl' ? <ManTemplate layPhim={() => pr.current ?? phim} nhan={p => { moMoi(p); datMan('dung'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} canh={canh} datCanh={i => { datCanh(i); datChon(null); }} sua={l => sua(l)} moDung={j => { datMan('dung'); moCanh(j, pr.current ?? phim); }} font={font} />
      : man === 'movie' ? <ManMovie nhan={p => { moMoi(p); datMan('dung'); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'flow' ? <ManFlow phim={phim} sua={l => sua(l)} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'skill' ? <ManSkill noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'xuat' ? <ManXuat phim={phim} nhan={moMoi} moXuat={() => { datPhat(false); datMan('at'); datLenhXuat(n => n + 1); }} noi={m => datTin(x => [...x, m])} baoLoi={loi} />
      : man === 'day' ? <ManDayChuyen phim={phim} layPhim={() => pr.current ?? phim} nhan={moMoi} baoLoi={loi} noi={m => datTin(x => [...x, m])} chonId={dcId} datChonId={datDcId} /> : man === 'mau' ? <ManMau phim={phim} layPhim={() => pr.current ?? phim} canh={canh} datCanh={i => { datCanh(i); datChon(null); }} sua={sua} nhan={p => { nhan(p); datCanh(0); datChon(null); datT(0.01); }} baoLoi={loi} noi={m => datTin(x => [...x, m])} font={font} moDung={j => { datMan('dung'); moCanh(j, pr.current ?? phim); }} /> : man === 'at' ? <ManAmThanh phim={phim} layPhim={() => pr.current ?? phim} canh={canh} moCanh={moCanh} t={t} phat={phat} bamPhat={() => { if (!phat && t >= tong - 0.1) datT(0); datPhat(!phat); }} tatTieng={tatTieng} datTatTieng={datTatTieng} sua={sua} baoLoi={loi} noi={m => datTin(x => [...x, m])} font={font} longTieng={longTieng} dangLong={dangLong} lufs={coAm ? tron!.lufs : null} lenhXuat={lenhXuat} /> : man === 'pc' ? <ManPhongCach phim={phim} layPhim={() => pr.current ?? phim} canh={canh} datCanh={i => { datCanh(i); datChon(null); }} sua={sua} baoLoi={loi} noi={m => datTin(x => [...x, m])} font={font} /> : man === 'dv' ? <ManDienVien phim={phim} layPhim={() => pr.current ?? phim} sua={sua} chon={dvChon} datChon={datDvChon} baoLoi={loi} noi={m => datTin(x => [...x, m])} moCanh={j => { datMan('dung'); moCanh(j); }} /> : <>
      <div className="than">
        <div className="cot trai">
          <div className="tabtr">{([['canh', 'Cảnh'], ['nv', 'Vai'], ['bc', 'Nơi'], ['dv', 'Đồ'], ['loi', 'Lời']] as const).map(([k, tt]) => <button key={k} className={tabTrai === k ? 'chon' : ''} onClick={() => datTabTrai(k)}>{tt}</button>)}</div>
          {tabTrai === 'nv' ? <>
            <p className="mo nhoti">Bấm để đưa vào cảnh {canh + 1}, bấm lần nữa để sửa nét mặt, dáng tay.</p>
            {phim.dienVien.map((x, j) => { const co = c.nv.some(n => n.id === x.id); return <div key={x.id} className={'dongds' + (co ? ' chon' : '')}><span className="matnho"><MatNV d={x} kieu={phim.kieuNV} goi={pcGoi} co={44} /></span><span onClick={() => { if (co) datChon('nv' + c.nv.findIndex(n => n.id === x.id)); else if (c.nv.length < 3 && sua([{ op: 'chen', duong: `${P}.nv`, giaTri: { id: x.id, x: [0.3, 0.7, 0.5][c.nv.length] ?? 0.5, mat: 'vui', tay: 'buong', h: 1 } }])) datChon('nv' + c.nv.length); }}><b>{x.ten}</b><small>{x.vai || x.nhom}{co ? ' · đang trong cảnh' : ''}</small></span><button className="nut nho" onClick={() => { datDvChon(j); doiMan('dv'); }}>Sửa</button></div>; })}
            <button className="nut nho" onClick={() => doiMan('dv')}>Tạo nhân vật mới</button>
          </> : tabTrai === 'bc' ? <>
            <p className="mo nhoti">Bấm để đổi bối cảnh cảnh {canh + 1}.</p>
            <div className="luoihinh">{Object.entries(KHO.boiCanh).map(([k, b]) => <button key={k} className={c.bc === k ? 'chon' : ''} onClick={() => dat(`${P}.bc`, k)}><HinhNoi ma={k} goi={pcGoi} /><small>{b.ten}</small></button>)}</div>
          </> : tabTrai === 'dv' ? <>
            <p className="mo nhoti">Bấm để thêm đồ vật vào cảnh {canh + 1} (tối đa 6).</p>
            <div className="luoihinh ba">{Object.entries(KHO.doVat).map(([k, d]) => <button key={k} disabled={c.dv.length >= 6} onClick={() => { if (sua([{ op: 'chen', duong: `${P}.dv`, giaTri: { id: k, x: 0.5, y: 0.4, s: 1 } }])) datChon('dv' + c.dv.length); }}><HinhDo ma={k} goi={pcGoi} /><small>{d.ten}</small></button>)}</div>
            <button className="nut nho" onClick={() => doiMan('kho')}>Vẽ đồ mới, tìm ảnh thật</button>
          </> : tabTrai === 'loi' ? <>
            {phim.canh.map((x, i) => <div key={i} className={'dongloi' + (i === canh ? ' chon' : '')} onClick={() => moCanh(i)}><b>{i + 1}. {x.ten}</b>{x.chu.map((u, j) => <small key={'u' + j} className="chuhinh">{u.t}</small>)}{x.loi.map((l, j) => <small key={j}><i>{dv(l[0])?.ten}:</i> {l[2].replace(/\*/g, '')}</small>)}</div>)}
          </> : <>
            {phim.canh.map((x, i) => <div key={i}>{x.mau === 'Thẻ chương' && <div className="dauchuong">Phần {chuongCua(phim, i)?.so} · {chuongCua(phim, i)?.ten}</div>}<div className={'canh' + (i === canh ? ' chon' : '')} onClick={() => moCanh(i)}><HinhCanh phim={phim} i={i} font={font} /><div><b>{i + 1}. {x.ten}</b><small>{so(x.dai)} giây</small></div></div></div>)}
          </>}
        </div>
        <div className="san">
          <div className="khung"><canvas ref={cv} width={W} height={H} onPointerDown={xuong} onPointerMove={di} onPointerUp={() => { keo.current = null; ls.current.khoa = ''; }} /></div>
          <div className="dk">
            <button className="nut vuong" title="Cảnh trước, phím mũi tên trái" aria-label="Cảnh trước" onClick={() => moCanh(canh - 1)}>◀</button>
            <button className="tron" title="Phát hoặc dừng, phím cách" aria-label={phat ? 'Dừng' : 'Phát'} onClick={() => { if (!phat && t >= tong - 0.1) datT(0); datPhat(!phat); }}>{phat ? '■' : '▶'}</button>
            <button className="nut vuong" title="Cảnh sau, phím mũi tên phải" aria-label="Cảnh sau" onClick={() => moCanh(canh + 1)}>▶</button>
            <b className="gio">{giay(t)} / {giay(tong)}</b>
            <span className="phaidk">
              <button className={'nut' + (lap ? ' bat' : '')} aria-pressed={lap} title="Phát lặp cảnh đang xem" onClick={() => datLap(!lap)}>Lặp cảnh</button>
              <button className={'nut' + (phuDe ? ' bat' : '')} aria-pressed={phuDe} onClick={() => datPhuDe(!phuDe)}>Phụ đề</button>
              {coAm && <button className={'nut' + (tatTieng ? '' : ' bat')} aria-pressed={!tatTieng} onClick={() => datTatTieng(!tatTieng)}>Tiếng</button>}
              <button className="nut" title="Xem toàn màn hình (Esc để thoát)" onClick={() => cv.current?.parentElement?.requestFullscreen?.()}>Xem to</button>
              <details className="them"><summary className="nut">Thêm</summary><div className="menuthem">
                <button className="nut nho" onClick={() => { datPhat(false); moCanh(0); }}>Về đầu phim</button><button className="nut nho" onClick={() => { datPhat(false); moCanh(phim.canh.length - 1); }}>Về cuối phim</button>
                <O nhan="Tốc độ xem"><select className="nho" title="Tốc độ phát" value={toc} onChange={e => datToc(+e.target.value)}>{[0.5, 0.75, 1, 1.25, 1.5, 2].map(v => <option key={v} value={v}>{String(v).replace('.', ',')}×</option>)}</select></O>
                <O nhan="Kiểu vẽ nhân vật"><select className="nho" title="Kiểu vẽ nhân vật (cả phim)" value={phim.kieuNV} onChange={e => dat('kieuNV', e.target.value)}>{Object.entries(TEN_KIEU_NV).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></O>
                <label className="congtac" title="Màu từ khóa trên phụ đề (cả phim)">Màu phụ đề<input type="color" value={phim.tuy?.nhan ?? '#FACC15'} onChange={e => dat('tuy', { ...(phim.tuy ?? {}), nhan: e.target.value }, true)} /></label>
                <label className="congtac" title="Tiếng động và âm nền môi trường (cả phim)"><input type="checkbox" checked={(phim.tiengDong ?? 0.5) > 0} onChange={e => sua([e.target.checked ? { op: 'xoa', duong: 'tiengDong' } : { op: 'dat', duong: 'tiengDong', giaTri: 0 }])} /> Âm nền</label>
                <label className="congtac" title="Phim hiện nhanh từ nền đen ở đầu và tối dần ở cuối"><input type="checkbox" checked={!!phim.moMo} onChange={e => dat('moMo', e.target.checked)} /> Hiệu ứng mở</label>
                <label className="congtac"><input type="checkbox" checked={luoi} onChange={e => datLuoi(e.target.checked)} /> Hiện lưới căn hình</label>
                <label className="congtac"><input type="checkbox" checked={anToan} onChange={e => datAnToan(e.target.checked)} /> Hiện vùng an toàn</label>
                <button className="nut nho" title="Lưu khung đang xem thành ảnh PNG" onClick={() => cv.current?.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${phim.ten.slice(0, 40).replace(/[^\p{L}\p{N}]+/gu, '-')}-canh-${canh + 1}-${t.toFixed(1)}s.png`; a.click(); }, 'image/png')}>Lưu ảnh khung</button>
              </div></details>
            </span>
          </div>
        </div>
        <div className="cot phai">
          <div className="tabtr">{([['canh', 'Cảnh này'], ['phim', 'Cả phim'], ['ghichu', 'Ghi chú']] as const).map(([k, tt]) => <button key={k} className={tabPhai === k ? 'chon' : ''} onClick={() => datTabPhai(k)}>{tt}</button>)}</div>
          {tabPhai === 'phim' ? (<>
            <h3>Phim · {phim.canh.length} cảnh · {giay(tong).slice(0, 5)}</h3>
            <O nhan="Tên phim"><Nhap gt={phim.ten} ghi={v => dat('ten', v)} /></O>
            <O nhan="Khổ hình"><Chon gt={phim.kho} ds={[['16:9', 'Ngang 16:9'], ['9:16', 'Dọc 9:16'], ['1:1', 'Vuông 1:1']]} doi={v => dat('kho', v)} /></O>
            <O nhan="Phong cách"><Chon gt={phim.goi} ds={KHO.goi.map(g => [g.k, g.ten])} doi={v => dat('goi', v)} /></O>
            <O nhan="Kiểu vẽ nhân vật"><Chon gt={phim.kieuNV} ds={Object.entries(TEN_KIEU_NV)} doi={v => dat('kieuNV', v)} /></O>
            <button className="nut nho" style={{ marginBottom: 6 }} onClick={() => doiMan('pc')}>Xem hình các kiểu vẽ</button>
            <O nhan="Cách kể"><Chon gt={phim.cachKe} ds={Object.entries(CACH_KE).map(([k, v]) => [k, v.ten])} doi={v => dat('cachKe', v)} /></O>
            <O nhan={`Chiều sâu 2.5D ${so(phim.sau ?? 0)}`}><input type="range" min={0} max={100} step={5} value={(phim.sau ?? 0) * 100} onChange={e => dat('sau', +e.target.value / 100, true)} /></O>
            <O nhan="Nhạc nền"><Chon gt={phim.nhac ?? ''} ds={[['', 'Không nhạc'], ...Object.entries(TEN_NHAC)]} doi={v => sua([v ? { op: 'dat', duong: 'nhac', giaTri: v } : { op: 'xoa', duong: 'nhac' }])} /></O>
            <label className="nhoti hang"><input type="checkbox" checked={!!phim.nhacTheoDoan} onChange={e => dat('nhacTheoDoan', e.target.checked)} /> Nhạc đổi theo đoạn (mở, cao trào, kết)</label>
            <label className="nhoti hang"><input type="checkbox" checked={!!phim.nhanTuKhoa} onChange={e => dat('nhanTuKhoa', e.target.checked)} /> Ngắt nhịp trước từ khóa khi đọc</label>
            <label className="nhoti hang"><input type="checkbox" checked={phim.dienTuDong !== false} onChange={e => dat('dienTuDong', e.target.checked)} /> Nhân vật diễn theo lời</label>
            <label className="nhoti hang"><input type="checkbox" checked={!!phim.moMo} onChange={e => dat('moMo', e.target.checked)} /> Hiệu ứng mở và kết mờ dần</label>
            <label className="nhoti hang" title="Bối cảnh dựng bằng khối 3D, máy quay bay quanh, nhân vật 2D đứng trước"><input type="checkbox" checked={!!phim.the3d} onChange={e => dat('the3d', e.target.checked)} /> Thế giới 3D (nhân vật 2.5D)</label>
            <label className="nhoti hang"><input type="checkbox" checked={(phim.tiengDong ?? 0.5) > 0} onChange={e => sua([e.target.checked ? { op: 'xoa', duong: 'tiengDong' } : { op: 'dat', duong: 'tiengDong', giaTri: 0 }])} /> Tiếng động và âm nền</label>
          </>) : tabPhai === 'ghichu' ? (<>
            <h3>Ghi chú của phim</h3>
            <p className="mo nhoti">Ghi ý tưởng, việc còn phải sửa, nguồn tư liệu. Lưu cùng tệp phim, không hiện trong video.</p>
            <textarea className="ghichu" rows={18} maxLength={4000} defaultValue={phim.ghiChu ?? ''} key={ma} onBlur={e => { const v = e.target.value.trim(); if (v !== (phim.ghiChu ?? '')) sua([v ? { op: 'dat', duong: 'ghiChu', giaTri: v } : { op: 'xoa', duong: 'ghiChu' }]); }} placeholder="Ví dụ: cảnh 7 cần ảnh thật của nhà máy; hỏi lại số liệu năm 1957" />
          </>) : nvC ? (<>
            <h3>Vai: {dv(nvC.id)?.ten}<button className="nut nho" style={{ marginLeft: 'auto' }} onClick={xoaChon}>Bỏ khỏi cảnh</button></h3>
            <O nhan="Diễn viên"><Chon gt={nvC.id} ds={dsDV} doi={v => dat(`${P}.nv.${iC}.id`, v)} /></O>
            <h4>Nét mặt: {KHO.tenNetMat[nvC.mat]}</h4><BangDang loai="mat" d={dv(nvC.id) ?? phim.dienVien[0]} kieu={phim.kieuNV} goi={pcGoi} dang={nvC.mat} chon={v => dat(`${P}.nv.${iC}.mat`, v)} />
            <h4>Tay: {KHO.tenTay[nvC.tay]}</h4><BangDang loai="tay" d={dv(nvC.id) ?? phim.dienVien[0]} kieu={phim.kieuNV} goi={pcGoi} dang={nvC.tay} chon={v => dat(`${P}.nv.${iC}.tay`, v)} />
            <O nhan="Hướng nhìn"><Chon gt={String(nvC.h)} ds={[['1', 'Nhìn phải'], ['-1', 'Nhìn trái']]} doi={v => dat(`${P}.nv.${iC}.h`, +v)} /></O>
            <O nhan="Vị trí ngang"><input type="range" min={3} max={97} value={nvC.x * 100} onChange={e => dat(`${P}.nv.${iC}.x`, +e.target.value / 100, true)} /></O>
            <O nhan="Động tác vào"><Chon gt={nvC.vao ?? 'san'} ds={Object.entries(TEN_VAO)} doi={v => dat(`${P}.nv.${iC}.vao`, v)} /></O>
            <O nhan="Động tác chính"><Chon gt={nvC.dt ?? 'noi'} ds={Object.entries(TEN_DT)} doi={v => dat(`${P}.nv.${iC}.dt`, v)} /></O>
            <O nhan="Diễn theo lời"><label className="nhoti"><input type="checkbox" checked={phim.dienTuDong !== false} onChange={e => dat('dienTuDong', e.target.checked)} /> tự đổi tay, nét mặt, gật lắc theo từng câu (cả phim)</label></O>
            <O nhan="Cầm vật"><Chon gt={nvC.cam ?? ''} ds={[['', 'Không cầm'], ...Object.entries(KHO.doVat).map(([k, d]) => [k, d.ten] as [string, string])]} doi={v => sua([v ? { op: 'dat', duong: `${P}.nv.${iC}.cam`, giaTri: v } : { op: 'xoa', duong: `${P}.nv.${iC}.cam` }])} /></O>
            <details className="gap"><summary>Áo, tóc, phụ kiện (cả phim)</summary><h4><button className="nut nho" style={{ float: 'right' }} onClick={() => { datDvChon(phim.dienVien.findIndex(d => d.id === nvC.id)); datPhat(false); datMan('dv'); }}>Mở hồ sơ</button></h4>
            <O nhan="Màu áo"><input type="color" value={dv(nvC.id)?.ao ?? '#F97316'} onChange={e => dat(`dienVien.${phim.dienVien.findIndex(d => d.id === nvC.id)}.ao`, e.target.value, true)} /></O>
            <O nhan="Kiểu tóc"><Chon gt={dv(nvC.id)?.kieu ?? 'ngan'} ds={Object.entries(KHO.tenToc)} doi={v => dat(`dienVien.${phim.dienVien.findIndex(d => d.id === nvC.id)}.kieu`, v)} /></O>
            <O nhan="Phụ kiện"><Chon gt={dv(nvC.id)?.pk ?? 'khong'} ds={Object.entries(KHO.tenPhuKien)} doi={v => dat(`dienVien.${phim.dienVien.findIndex(d => d.id === nvC.id)}.pk`, v)} /></O></details>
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
            <h4>Lời · {c.loi.reduce((a, l) => a + demTieng(l[2]), 0)} tiếng</h4>
            {c.loi.map((l, j) => <div className="loi" key={j}><div className="hang"><Chon gt={l[0]} ds={dsDV} doi={v => dat(`${P}.loi.${j}.0`, v)} /><Nhap gt={l[1]} ghi={v => dat(`${P}.loi.${j}.1`, v)} /><button className="nut nho" onClick={() => sua([{ op: 'xoa', duong: `${P}.loi.${j}` }])}>✕</button></div><Nhap nhieuDong gt={l[2]} ghi={v => dat(`${P}.loi.${j}.2`, v)} /></div>)}
            <button className="nut nho" disabled={c.loi.length >= 4} onClick={() => sua([{ op: 'chen', duong: `${P}.loi`, giaTri: [c.nv[0]?.id ?? phim.dienVien[0].id, 'điềm đạm', 'Câu mới'] }])}>+ câu</button>
            {c.hinh && <><h4>Hình thông tin · {TEN_HINH[c.hinh.k]}<button className="nut nho" style={{ float: 'right' }} onClick={() => sua([{ op: 'xoa', duong: `${P}.hinh` }])}>Bỏ</button></h4>
              {c.hinh.k === 'anhto' && <>{c.hinh.trang && <p className="mo nhoti">Ảnh gốc: <a href={c.hinh.trang} target="_blank" rel="noreferrer">{c.hinh.trang.replace(/^https?:\/\//, '').slice(0, 48)}</a></p>}
                <TimAnh key={`h${canh}`} goiY={c.hinh.tim ?? c.hinh.muc[0]?.t ?? ''} chon={a => sua([{ op: 'dat', duong: `${P}.hinh`, giaTri: { ...c.hinh!, tep: a.tep, trang: a.trang, tim: a.tim, muc: [{ t: c.hinh!.muc[0]?.t ?? a.tieuDe.slice(0, 70), v: a.gpNgan }, ...c.hinh!.muc.slice(1)] } }])} /></>}
              {c.hinh.k === 'hd' && <><O nhan="Hình động"><select value={c.hinh.hd} onChange={e => { const h = HINH_DONG[e.target.value]; sua([{ op: 'dat', duong: `${P}.hinh`, giaTri: { k: 'hd', hd: e.target.value, muc: c.hinh!.muc.length >= h.so[0] && c.hinh!.muc.length <= h.so[1] ? c.hinh!.muc : h.vd } }]); }}>{NHOM_HD.filter(n => Object.values(HINH_DONG).some(h => h.nhom === n && h.ve)).map(n => <optgroup key={n} label={n}>{Object.entries(HINH_DONG).filter(([, h]) => h.nhom === n && h.ve).map(([k, h]) => <option key={k} value={k}>{h.ten}</option>)}</optgroup>)}</select></O><p className="mo nhoti">{cachDien(c.hinh.hd)}</p></>}
              {c.hinh.k !== 'dong' && c.hinh.k !== 'hd' && <O nhan="Tiêu đề hình"><Nhap choRong gt={c.hinh.td ?? ''} ghi={v => sua([v.trim() ? { op: 'dat', duong: `${P}.hinh.td`, giaTri: v.trim() } : { op: 'xoa', duong: `${P}.hinh.td` }])} /></O>}
              {c.hinh.muc.map((u, j) => <div className="hang" key={j}><Nhap gt={u.t} ghi={v => dat(`${P}.hinh.muc.${j}.t`, v)} /><div style={{ width: 70, flex: 'none' }}><Nhap choRong gt={u.v ?? ''} goiY="số" ghi={v => sua([v.trim() ? { op: 'dat', duong: `${P}.hinh.muc.${j}.v`, giaTri: v.trim() } : { op: 'xoa', duong: `${P}.hinh.muc.${j}.v` }])} /></div><button className="nut nho" onClick={() => sua([{ op: 'xoa', duong: `${P}.hinh.muc.${j}` }])}>✕</button></div>)}
              <button className="nut nho" disabled={c.hinh.muc.length >= 6} onClick={() => sua([{ op: 'chen', duong: `${P}.hinh.muc`, giaTri: { t: 'Mục mới' } }])}>+ mục</button></>}
            <h4>Chữ trên hình</h4>
            {c.chu.map((u, j) => <div key={j}><div className="hang"><div style={{ width: 84, flex: 'none' }}><Chon gt={u.k} ds={[['td', 'Tiêu đề'], ['nh', 'Nhãn'], ['cg', 'Chú thích']]} doi={v => dat(`${P}.chu.${j}.k`, v)} /></div><Nhap gt={u.t} ghi={v => dat(`${P}.chu.${j}.t`, v)} /><button className="nut nho" onClick={() => sua([{ op: 'xoa', duong: `${P}.chu.${j}` }])}>✕</button></div>
              {u.k === 'cg' && <div className="hang" style={{ paddingLeft: 12 }}><Nhap choRong gt={u.phu ?? ''} goiY="dòng nhỏ bên dưới" ghi={v => sua([v.trim() ? { op: 'dat', duong: `${P}.chu.${j}.phu`, giaTri: v.trim().slice(0, 50) } : { op: 'xoa', duong: `${P}.chu.${j}.phu` }])} /><div style={{ width: 96, flex: 'none' }} title="Mũi tên chỉ vào đồ vật nào"><Chon gt={String(u.vat ?? 0)} ds={c.dv.length ? c.dv.map((d, k) => [String(k), '→ ' + KHO.doVat[d.id].ten]) : [['0', 'Chưa có đồ vật']]} doi={v => dat(`${P}.chu.${j}.vat`, +v)} /></div></div>}</div>)}
            <button className="nut nho" disabled={c.chu.length >= 3} onClick={() => sua([{ op: 'chen', duong: `${P}.chu`, giaTri: { k: c.chu.length ? 'nh' : 'td', t: c.chu.length ? 'Nhãn mới' : 'TIÊU ĐỀ' } }])}>+ chữ</button>
            <button className="nut nho" disabled={c.chu.length >= 3 || !c.dv.length} title={c.dv.length ? 'Thẻ chú thích có mũi tên chỉ vào đồ vật' : 'Thêm đồ vật vào cảnh trước'} onClick={() => sua([{ op: 'chen', duong: `${P}.chu`, giaTri: { k: 'cg', t: 'Chú thích', phu: KHO.doVat[c.dv[0].id].ten, vat: 0 } }])}>+ chú thích</button>
            <h4>Trong cảnh</h4>
            {c.nv.map((n, j) => <div className="hang" key={'n' + j}><span style={{ flex: 1 }}>{dv(n.id)?.ten} · {KHO.tenNetMat[n.mat]}</span><button className="nut nho" onClick={() => datChon('nv' + j)}>Sửa</button></div>)}
            {c.dv.map((d, j) => <div className="hang" key={'d' + j}><span style={{ flex: 1 }}>{KHO.doVat[d.id].ten}</span><button className="nut nho" onClick={() => datChon('dv' + j)}>Sửa</button></div>)}
            {c.anh && <div className="hang"><span style={{ flex: 1 }}>Ảnh: {c.anh.chu}</span><button className="nut nho" onClick={() => datChon('anh')}>Sửa</button></div>}
            <div className="hang" style={{ marginTop: 6 }}>
              <select value="" disabled={c.nv.length >= 3} onChange={e => { if (e.target.value && sua([{ op: 'chen', duong: `${P}.nv`, giaTri: { id: e.target.value, x: [0.3, 0.7, 0.5][c.nv.length] ?? 0.5, mat: 'vui', tay: 'buong', h: 1 } }])) datChon('nv' + c.nv.length); }}><option value="">+ Thêm vai</option>{dsDV.filter(([k]) => !c.nv.some(n => n.id === k)).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
              <select value="" disabled={c.dv.length >= 6} onChange={e => { if (e.target.value && sua([{ op: 'chen', duong: `${P}.dv`, giaTri: { id: e.target.value, x: 0.5, y: 0.4, s: 1 } }])) datChon('dv' + c.dv.length); }}><option value="">+ Thêm đồ vật</option>{Object.entries(KHO.doVat).map(([k, d]) => <option key={k} value={k}>{d.ten}</option>)}</select>
            </div>
            <details className="gap"><summary>Máy quay và hiệu ứng</summary>
            <O nhan="Mẫu cảnh"><Chon gt={c.mau} ds={[...new Set([c.mau, ...Object.keys(MAU_CANH)])].map(m => [m, m])} doi={v => { const r = apMau(pr.current ?? phim, canh, v); if (r.ok) sua([{ op: 'dat', duong: P, giaTri: r.phim.canh[canh] }]); else loi('Không áp được mẫu: ' + r.loi.join('; ')); }} /></O>
            <O nhan="Máy quay"><Chon gt={c.cam} ds={[...new Set([c.cam, ...KHO.mayQuay])].map(m => [m, m])} doi={v => dat(`${P}.cam`, v)} /></O>
            <O nhan="Giờ"><Chon gt={c.gio ?? 'ngay'} ds={Object.entries(TEN_GIO)} doi={v => dat(`${P}.gio`, v)} /></O>
            <O nhan="Chuyển vào"><Chon gt={c.chuyen ?? ''} ds={[['', 'Theo cách kể'], ...TEN_CHUYEN.map(x => [x, x] as [string, string])]} doi={v => sua([v ? { op: 'dat', duong: `${P}.chuyen`, giaTri: v } : { op: 'xoa', duong: `${P}.chuyen` }])} /></O>
            <O nhan="Cỡ cảnh"><Chon gt={c.co ?? ''} ds={[['', 'Theo máy quay'], ...Object.entries(TEN_CO_CANH)]} doi={v => sua([v ? { op: 'dat', duong: `${P}.co`, giaTri: v } : { op: 'xoa', duong: `${P}.co` }])} /></O>
            <O nhan="Góc nền"><Chon gt={c.goc ?? 'chinh'} ds={Object.entries(GOC_NEN).map(([k, g]) => [k, g.ten])} doi={v => dat(`${P}.goc`, v)} /></O>
            <O nhan="Nền nhấn"><Chon gt={c.nen ?? ''} ds={[['', 'Không'], ...Object.entries(TEN_NEN)]} doi={v => sua([v ? { op: 'dat', duong: `${P}.nen`, giaTri: v } : { op: 'xoa', duong: `${P}.nen` }])} /></O>
            <O nhan="Hiệu ứng"><Chon gt={c.gag?.k ?? ''} ds={[['', 'Không'], ...Object.entries(TEN_GAG)]} doi={v => sua([v ? { op: 'dat', duong: `${P}.gag`, giaTri: { k: v } } : { op: 'xoa', duong: `${P}.gag` }])} /></O>
            </details>
          </>)}
        </div>
      </div>
      <Timeline phim={phim} canh={canh} t={t} phat={phat} font={font} zoom={zoom} datZoom={datZoom} tua={s => { datPhat(false); datT(s); datCanh(trangThai(phim, s).i); datChon(null); }} moCanh={i => moCanh(i)} sua={sua}
        tach={() => { const r = tachCanh(pr.current ?? phim, canh, t - batDau(phim, canh)); if ('loi' in r) loi(r.loi); else if (sua(r.lenh)) datChon(null); }}
        nhanBan={() => { if (sua([{ op: 'chen', duong: 'canh', viTri: canh + 1, giaTri: structuredClone(c) }])) moCanh(canh + 1, { ...phim, canh: [...phim.canh, c] }); }}
        xoa={() => { if (sua([{ op: 'xoa', duong: P }])) { datCanh(Math.max(0, Math.min(canh, phim.canh.length - 2))); datChon(null); } }}
        them={() => { if (sua([{ op: 'chen', duong: 'canh', viTri: canh + 1, giaTri: canhMoi }])) moCanh(canh + 1, { ...phim, canh: [...phim.canh, c] }); }} />
      </>}
    </main>
    {moAgent && <aside className="dock">
      <div className="dh"><button className="dongdd" aria-label="Đóng" title="Đóng" onClick={() => datMoAgent(false)}>✕</button><b>Đạo diễn AI</b><small>AI thật · nói việc bằng lời thường</small></div>
      {man === 'day' || man === 'kenh' || man === 'nao' || man === 'xuat' || man === 'kho' ? <div className="dx"><b>Đạo diễn AI</b><div className="mo" style={{ marginTop: 3 }}>Nhận đề tài vào hàng chờ, đọc trạng thái 10 trạm, duyệt hoặc chạy lại trạm giúp bạn.</div></div> : man === 'dv' ? <div className="dx"><b>Agent soát đoàn {doanGiong.length ? <span className="tem cam">{doanGiong.length}</span> : <span className="tem xanh">sạch</span>}</b>
        {doanGiong.slice(0, 4).map((d, i) => <div className="dxi" key={i}><span onClick={() => datDvChon(d.b)}>{d.moTa}</span></div>)}
        {!doanGiong.length && <div className="mo" style={{ marginTop: 3 }}>{phim.dienVien.length} diễn viên đều khác nhau rõ.</div>}</div> :
      <div className="dx"><b>Nên sửa {diem.length ? <span className="tem cam">{diem.length}</span> : <span className="tem xanh">sạch</span>}</b>{diem.length > 1 && <button className="nut nho" style={{ float: 'right' }} onClick={() => { let p = phim; for (let v = 0; v < 5; v++) { const d = soat(p); if (!d.length) break; let doi = false; for (const x of d) { if (!x.sua.length) continue; const k = apLenh(p, x.sua); if (k.ok) { p = k.phim; doi = true; break; } } if (!doi) break; } if (p !== phim) nhan(p); }}>Sửa hết</button>}
        {diem.slice(0, 4).map((d, i) => <div className="dxi" key={i}><span onClick={() => { if (man === 'pc') { datCanh(d.canh); datChon(null); } else moCanh(d.canh); }}>{d.moTa}</span><button className="nut nho" disabled={!d.sua.length && dangLong} onClick={() => { if (d.sua.length) sua(d.sua); else longTieng([d.canh]); }}>{d.sua.length ? 'Sửa' : 'Lồng lại'}</button></div>)}
        {!diem.length && <div className="mo" style={{ marginTop: 3 }}>Không thấy lỗi nào trong {phim.canh.length} cảnh.</div>}</div>}
      <div className="chat" ref={chat}>{tin.map((m, i) => <div key={i} className={'tin' + (m.toi ? ' toi' : '') + (m.loi ? ' loi' : '')}>{!m.toi && <i>AGENT</i>}{m.chu}{m.buoc?.length ? <ul>{m.buoc.map((b, j) => <li key={j}>{b}</li>)}</ul> : null}{m.ghi && <em>{m.ghi}</em>}</div>)}{cho && <div className="tin">{dangNoi?.tra ? <><i>AGENT</i>{dangNoi.tra}{dangNoi.buoc?.length ? <ul>{dangNoi.buoc.map((b, j) => <li key={j}>{b}</li>)}</ul> : null}</> : null}<em className="tinlam"><span className="cho" />{dangNoi?.tt ?? 'Đang đọc phim và yêu cầu của bạn'} · <DemGiay /></em></div>}</div>
      <div className="goiy">{(man === 'dv' ? GOI_Y_DV : man === 'pc' ? GOI_Y_PC : man === 'at' || man === 'xuat' ? GOI_Y_AT : man === 'mau' || man === 'kb' ? GOI_Y_MAU : man === 'day' || man === 'kenh' ? GOI_Y_DAY : man === 'kho' ? GOI_Y_KHO : GOI_Y).map(g => <button key={g} className="chip" disabled={cho} onClick={() => gui(g)}>{g}</button>)}</div>
      <div className="nhap"><textarea ref={nhapRef} rows={2} placeholder="Nói việc cần làm bằng lời thường…" value={nhap} onChange={e => datNhap(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gui(nhap); } }} /><button className="nut chinh" disabled={cho || !nhap.trim()} onClick={() => gui(nhap)}>Gửi</button></div>
    </aside>}
    <audio ref={am} src={coAm ? `/api/tieng?tep=${tron!.tep}` : undefined} preload="auto" />
    {bao && <div className="bao">{bao}</div>}
  </div>);
}
