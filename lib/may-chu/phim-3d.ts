// Bộ chạy phim 3D. Mỗi phim một thư mục du-lieu/phim-3d/<mã>: du-an.json, phim.json, anh/, doan/. Không tự đăng lên đâu cả.
import { nhacHinhKH } from '../loi-hinh';
import { existsSync, promises as fs, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { TEN_CHAT3 } from '../ba-chieu/ten';
import { dauBoVe } from './ban-ve';
import { xepThoai } from '../ba-chieu/thoai';
import { goiAI, rutJson } from '../ai';
import { apVa, boCu, tuVanXuoi } from '../ba-chieu/tu-dong';
import { docNV, ghepDoan as chepVai, ghepDoanVan, laMaNV, vaiPhim, type NhanVat } from '../nhan-vat-3d';
import { laTheLoai, THE_LOAI, theLoaiCua, xuaHoa } from '../the-loai-3d';
import { MON_KH } from '../ba-chieu/ten-khoa-hoc';
import { doanNhom, laNhom, nhacCum, nhacNhom } from '../khoa-hoc-nhom';
import { apLenh } from '../ops';
import { amThanh3D, BUOC_3D, danDung, datQuay, docKichBan, docNguon3D, dungPhim3D, lyDoMatDiem, heCham3D, heKhoa3D, heNguon3D, heViet3D, KIEU_3D, nhacCham3D, nhacSua3D, nhacViet3D, nvTuPhim, quaCong3D, soat3D, soCu3D, tongDiem3D, type DuAn3D, type Kieu3D } from '../phim-3d';
import { kiemPhim, tongGiay, type TPhim } from '../schema';
import { modelCua } from './cau-hinh';
import { dsDongCo, longTieng } from './giong';
import { bam, chungCua, moTrang } from './phim-dai';
import { doanHop, traBachKhoa, traCuu } from './tra-cuu';
import { ghepDoan } from './xuat';
import { lapDienAnh } from '../dien-anh';
import { coTieng } from '../tieng';
import { coBlender, dungKhung, maCongCu } from './dien-anh';

export const THU_MUC_3D = path.join(process.cwd(), 'du-lieu', 'phim-3d');
export const maHopLe3D = (s: unknown): s is string => typeof s === 'string' && /^b[a-z0-9]{6,20}$/.test(s);
const G = ((globalThis as unknown as { __taki3D?: { da: Map<string, DuAn3D>; chay: Set<string>; huy: Set<string>; nap: boolean } }).__taki3D ??= { da: new Map(), chay: new Set(), huy: new Set(), nap: false });
const thuMuc = (id: string) => path.join(THU_MUC_3D, id), hang = new Map<string, Promise<void>>();
function luu(d: DuAn3D): Promise<void> {
  const chu = JSON.stringify(d, null, 1), ghi = async () => { await fs.mkdir(thuMuc(d.id), { recursive: true }); const f = path.join(thuMuc(d.id), 'du-an.json'); await fs.writeFile(f + '.tam', chu); await fs.rename(f + '.tam', f); };
  const p = (hang.get(d.id) ?? Promise.resolve()).then(ghi, ghi); hang.set(d.id, p.catch(() => {})); return p;
}
function nap() {
  if (G.nap) return; G.nap = true; if (!existsSync(THU_MUC_3D)) return;
  for (const id of readdirSync(THU_MUC_3D)) if (maHopLe3D(id)) try { const d = JSON.parse(readFileSync(path.join(thuMuc(id), 'du-an.json'), 'utf8')) as DuAn3D; if (d.tt === 'chay') { d.tt = 'loi'; d.chu = 'Xưởng tắt giữa chừng. Bấm Chạy tiếp để làm nốt'; } G.da.set(id, d); } catch { /* tệp hỏng thì bỏ qua */ }
}
export const ds3D = () => { nap(); return [...G.da.values()].sort((a, b) => b.tao - a.tao); };
export const lay3D = (id: string) => { nap(); const d = G.da.get(id); if (!d) throw new Error('Không thấy phim 3D này'); return d; };
export async function docPhim3D(id: string): Promise<TPhim | null> { try { return JSON.parse(await fs.readFile(path.join(thuMuc(id), 'phim.json'), 'utf8')); } catch { return null; } }
const ghiPhim = (id: string, p: TPhim) => fs.writeFile(path.join(thuMuc(id), 'phim.json'), JSON.stringify(p));
const ghi = (d: DuAn3D, chu: string) => { d.nhatKy.push({ luc: Date.now(), chu }); if (d.nhatKy.length > 100) d.nhatKy.shift(); };
const huy = (d: DuAn3D) => { if (G.huy.has(d.id)) throw new Error('Bạn đã dừng'); };
const buoc = async (d: DuAn3D, b: number, chu: string) => { huy(d); d.buoc = b; d.chu = chu; await luu(d); };
/** Model đời 5.6 không cho tắt phần nghĩ thầm (trước đây có bản nháp nghĩ tới 31 nghìn token). Câu này lấy theo hướng dẫn của Anthropic, giám khảo vẫn soát lại sau. */
const NGHI_IT = "Use absolutely minimal thinking, however long or hard the request is. Go on instinct and reply immediately. Even one line of thinking is a noticeable delay. The one exception is arithmetic that takes several steps: always work that out in your thinking, using only numbers. Your reply should still be complete.";
async function ai(d: DuAn3D, vai: 'viet' | 'cham', he: string, loi: string): Promise<string> {
  huy(d); d.luot++; return goiAI(vai === 'viet' ? `${he}\n${NGHI_IT}` : he, loi, [], modelCua(vai === 'viet' ? 'viet3d' : vai), { noLuc: 'low', nhanTok: t => { d.tok = { vao: d.tok.vao + t.vao, nho: d.tok.nho + t.nho, ra: d.tok.ra + t.ra }; } });
}
const sachKB = (s: string) => { const i = s.search(/^\s*TÊN\s*:/imu); return (i >= 0 ? s.slice(i) : s).replace(/^```\w*$/gm, '').trim(); };

/** Đoàn vai đã chọn luôn thắng: AI có viết lại dòng VAI của họ thì máy chép đè. */
const doan = (d: DuAn3D, kb: string) => (d.kieu === 'khoahoc' ? kb : xuaHoa(chepVai(kb, d.vai), d.theLoai));
async function viet(d: DuAn3D) {
  const truoc = d.noi ? lay3D(d.noi).kb : undefined; await buoc(d, 0, 'Biên kịch đang viết'); d.kb = danDung(doan(d, sachKB(await ai(d, 'viet', heViet3D(d.kieu, d.giay, d.theLoai, { deTai: d.deTai, nhom: d.nhom, ghim: d.ghim }), nhacViet3D({ doan: d.vai, theLoai: d.theLoai, kieu: d.kieu, deTai: d.deTai, giay: d.giay, vai: [nhacNhom(d.nhom, d.ghim), d.kieu === 'khoahoc' ? nhacCum(d.deTai, d.ghim) : '', d.them].filter(Boolean).join('. ') || undefined, treo: d.treo, truoc: truoc && boCu(truoc) })))), d.kieu); await soat(d);
}
const doc = (d: DuAn3D) => { const kb = docKichBan(d.kb, d.kieu); d.ten = kb.ten; d.caption = kb.caption; const kiem = kb.kiem?.length ? kb.kiem : undefined; if (kiem?.join() !== d.kiem?.join()) d.nguon = undefined; d.kiem = kiem; d.loiMay = soat3D(kb, d.kieu, d.giay, d.treo, d.theLoai).filter(x => d.luot || !/^(lời dài|thiếu màn hình)/.test(x)); const nhac = kb.ban ? nhacHinhKH({ ban: kb.ban, canh: kb.canh }) : []; d.nhacHinh = nhac.length ? nhac : undefined; return kb; };
/** Sửa vá: AI chỉ trả dòng đổi, máy chép vào rồi tự dàn dựng lại dòng đó. */
async function sua(d: DuAn3D, loi: string[]) {
  const r = apVa(boCu(d.kb), sachVa(await ai(d, 'viet', heViet3D(d.kieu, d.giay, d.theLoai, { deTai: d.deTai, nhom: d.nhom, ghim: d.ghim, kb: d.kb }), nhacSua3D(d.kb, loi)))); if (!r.so) throw new Error('Biên kịch không trả về dòng sửa nào');
  // Dòng không đổi thì giữ nguyên cú máy cũ (kể cả cú người dùng đặt tay), dòng mới để máy dàn dựng.
  const cu = new Map(d.kb.split('\n').map(x => [boCu(x).trim(), x])); d.kb = danDung(doan(d, r.kb.split('\n').map(x => cu.get(x.trim()) ?? x).join('\n')), d.kieu); ghi(d, `Biên kịch sửa ${r.so} dòng`);
}
const sachVa = (s: string) => s.replace(/^```\w*$/gm, '').trim();
/** Máy soát rồi giám khảo chấm. Dưới 85 thì sửa vá tối đa 3 lần, giữ bản điểm cao nhất. */
async function soat(d: DuAn3D, lan = 3, cu?: { diem: number; bang?: Record<string, number>; loi: string[] }) {
  let tot: Pick<DuAn3D, 'kb' | 'diem' | 'bang' | 'loiCham'> | null = null;
  for (let i = 0; ; i++) {
    doc(d); await buoc(d, 1, `Giám khảo đang chấm bản ${i + 1}`); const r = rutJson(await ai(d, 'cham', heCham3D(d.kieu, d.giay, d.theLoai), nhacCham3D(d.kb, cu))) as { diem?: Record<string, number>; loi?: unknown }; d.bang = r.diem; d.diem = tongDiem3D(r.diem); d.loiCham = Array.isArray(r.loi) ? r.loi.map(String).filter(x => !/không cần sửa|đã sửa (xong|ổn|đúng)/i.test(x) || /sửa thành/i.test(x)).slice(0, 6) : [];
    ghi(d, `Bản ${i + 1}: ${d.diem}/100${d.loiMay?.length ? `, máy soát còn ${d.loiMay.length} lỗi` : ''}`); cu = { diem: d.diem, bang: d.bang, loi: d.loiCham }; if (!tot || d.diem > tot.diem!) tot = { kb: d.kb, diem: d.diem, bang: d.bang, loiCham: d.loiCham };
    if ((quaCong3D(d) && !d.loiMay?.length) || i >= lan) break; await buoc(d, 0, `Bản ${i + 1} được ${d.diem} điểm, Biên kịch đang sửa chỗ lỗi`); await sua(d, [...(d.loiMay ?? []), ...d.loiCham, ...(d.nhacHinh ?? [])]);
  }
  if (tot.diem! > d.diem!) Object.assign(d, tot); d.kbCham = d.kb; doc(d);
}
async function dung(d: DuAn3D): Promise<TPhim> {
  await buoc(d, 2, 'Dựng nhân vật, bối cảnh, cú máy'); const kb = doc(d), co = await dsDongCo(), dongCo = co.find(x => x.ma === 'vieneu')?.sanSang ? 'vieneu' : undefined, k = kiemPhim(dungPhim3D(kb, d.kieu, { kho: d.kho, phuDe: d.phuDe, dongCo, chat: d.chat, dang: d.dang, theLoai: d.theLoai, vai: d.vai })); if (!k.ok) throw new Error('Không dựng được phim: ' + k.loi.slice(0, 3).join('; '));
  d.dai = Math.round(tongGiay(k.phim)); d.soCu = soCu3D(k.phim); d.mp4 = undefined; await fs.mkdir(thuMuc(d.id), { recursive: true }); await ghiPhim(d.id, k.phim); await chup(d, k.phim); await soatHinh(d, k.phim); return k.phim;
}
const tenAnh = (p: TPhim, i: number) => { const { tieng: _t, dai: _d, quay: _q, nhac: _n, dong: _o, ...c } = p.canh[i]; void _t; void _d; void _q; void _n; void _o; const kh = p.kh ? p.canh.slice(0, i + 1).map(x => x.kh?.map(e => [e.lenh, e.n, e.s])) : null; return `${bam([dauBoVe(), chungCua(p), kh ? { ...c, kh } : c, i])}.jpg`; };
async function chup(d: DuAn3D, p: TPhim) {
  const dir = path.join(thuMuc(d.id), 'anh'); await fs.mkdir(dir, { recursive: true }); const thieu = p.canh.map((_, i) => ({ i, ten: tenAnh(p, i) })).filter(x => !existsSync(path.join(dir, x.ten)));
  if (thieu.length) await moTrang(d.id, t => t.evaluate(x => (window as unknown as { chup: (x: unknown) => Promise<unknown> }).chup(x), thieu), (_k, chu) => { d.chu = chu; }, 'phim-3d');
}
/** Máy dựng lại từng cú, tự đổi góc khi món đang nói tới bị che hay quá nhỏ. Không tốn token. */
async function soatHinh(d: DuAn3D, p: TPhim) {
  d.soatHinh = undefined; if (!p.kh) return; d.chu = 'Máy soát lại từng góc quay'; const r = await moTrang(d.id, t => t.evaluate(() => (window as unknown as { soat: () => DuAn3D['soatHinh'] | null }).soat()), () => {}, 'phim-3d'); if (r) { d.soatHinh = { ...r, loi: r.loi.slice(0, 20) }; ghi(d, `Soát hình ${r.cu} cú máy: đổi góc ${r.doi}, làm mờ món che ${r.mo}, còn ${r.loi.length} chỗ chưa ổn`); }
}
/** Tra từng ý cần kiểm lại trên mạng rồi cho AI đối chiếu một lượt. Ý không có nguồn thì để đỏ. */
async function soatNguon(d: DuAn3D) {
  const y = (d.kiem ?? []).slice(0, 8); if (!y.length) throw new Error('Kịch bản chưa có mục nào cần kiểm lại'); const truoc = d.tok.ra + d.tok.vao, tra: { ten: string; url: string; doan: string }[][] = [];
  d.chu = 'Đặt từ khóa tra cứu'; const khoa = ((rutJson(await ai(d, 'cham', heKhoa3D, y.map((x, i) => `${i + 1}. ${x}`).join('\n'))) as { y?: { i: number; vi?: string; en?: string }[] }).y ?? []);
  // Bách khoa trước vì ổn định; thêm một trang từ máy tìm kiếm trong máy nếu nó đang bật.
  d.chu = `Tìm nguồn cho ${y.length} ý`; tra.push(...await Promise.all(y.map(async (x, i) => { const k = khoa.find(z => Number(z.i) === i + 1), vi = String(k?.vi ?? x), en = String(k?.en ?? ''), [a, b] = await Promise.all([traBachKhoa(vi, en).catch(() => []), traCuu([vi], 1, 20000).then(r => r.nguon.map(n => ({ ten: n.ten, url: n.url, doan: doanHop(n.doan, vi) }))).catch(() => [])]); return [...a, ...b].filter((n, j, ds) => n.doan && ds.findIndex(m => m.url === n.url) === j).slice(0, 4); })));
  if (!tra.some(x => x.length)) throw new Error('không tìm được nguồn nào, kiểm tra lại mạng rồi thử lại'); d.chu = 'AI đối chiếu với nguồn';
  const r = rutJson(await ai(d, 'cham', heNguon3D, y.map((x, i) => `Ý ${i + 1}: ${x}\n${tra[i].map((n, j) => `[${j + 1}] ${n.ten}: ${n.doan.slice(0, 900)}`).join('\n') || '(không có đoạn trích)'}`).join('\n\n'))); d.nguon = docNguon3D(r, y, tra);
  const dem = (k: string) => d.nguon!.filter(x => x.ket === k).length; ghi(d, `Soát kiến thức ${y.length} ý: ${dem('dung')} có nguồn, ${dem('sai')} nguồn nói khác, ${dem('khong')} chưa có nguồn. Tốn ${d.tok.ra + d.tok.vao - truoc} token`);
}
async function tieng(d: DuAn3D, p0: TPhim): Promise<TPhim> {
  await buoc(d, 3, 'Đang lồng tiếng trên máy, không tốn token'); let p = p0; const kb = docKichBan(d.kb, d.kieu);
  for (let i = 0; i < p.canh.length; i += 4) { await buoc(d, 3, `Lồng tiếng cảnh ${i + 1} trên ${p.canh.length}`); const kq = apLenh(p, (await longTieng(p, [0, 1, 2, 3].map(x => i + x).filter(x => p.canh[x]?.loi.length))).lenh); if (!kq.ok) throw new Error('Ghi tiếng lỗi: ' + kq.loi.join('; ')); p = kq.phim; }
  // Có tiếng thật thì đặt lại cú máy đúng lúc từ được đọc.
  if (d.kieu !== 'khoahoc') p = { ...p, canh: xepThoai(p.canh) };
  p = { ...p, canh: amThanh3D(p.canh.map((c, i) => datQuay(c, kb.cue[i] ?? [], true)), d.kieu, d.theLoai) }; d.dai = Math.round(tongGiay(p)); d.soCu = soCu3D(p); ghi(d, `Lồng xong, phim dài ${d.dai} giây, ${d.soCu} cú máy`); await ghiPhim(d.id, p); await soatHinh(d, p); /* có tiếng thật thì giờ giấc đổi, ảnh cảnh cũng chụp lại */ await chup(d, p); return p;
}
/** Phần của cảnh ảnh hưởng tới hình: đổi nhạc hay tiếng động thì không phải quay lại. */
const hinhThoi = (c: TPhim['canh'][number]) => { const { nhac: _n, dong: _d, amNen: _a, ...r } = c; void _n; void _d; void _a; return r; };
async function xuat(d: DuAn3D, p: TPhim) {
  const dir = path.join(thuMuc(d.id), 'doan'), chung = bam([dauBoVe(), chungCua(p), 1]), dich = tongGiay(p) / Math.max(3, Math.round(tongGiay(p) / 25)), doan: { tu: number; den: number; ten: string; k: number }[] = []; let tu = 0, g = 0;
  p.canh.forEach((c, i) => { g += c.dai; if (g >= dich || i === p.canh.length - 1) { doan.push({ tu, den: i + 1, k: 0, ten: `${bam([chung, p.canh.slice(tu, i + 1).map(hinhThoi), p.canh[tu - 1] ? hinhThoi(p.canh[tu - 1]) : null, tu, ...(p.kh ? p.canh.slice(0, tu).map(x => [x.kh, x.dai]) : [])])}.mp4` }); tu = i + 1; g = 0; } });
  const can = doan.filter(x => !existsSync(path.join(dir, x.ten))), cho = [...can]; await buoc(d, 4, `Quay ${can.length} đoạn`); let loi: Error | null = null;
  await Promise.all([0, 1, 2].slice(0, can.length).map(async () => { while (cho.length && !loi && !G.huy.has(d.id)) { const x = cho.shift()!; try { await moTrang(d.id, t => t.evaluate(o => (window as unknown as { quayDoan: (x: unknown) => Promise<unknown> }).quayDoan(o), { tu: x.tu, den: x.den, ten: x.ten }), k => { x.k = k; d.chu = `Đang quay, xong ${Math.round((can.reduce((a, z) => a + z.k, 0) / can.length) * 100)}%`; }, 'phim-3d'); x.k = 1; } catch (e) { loi = e as Error; } } })); if (loi) throw loi;
  await buoc(d, 4, 'Trộn tiếng và ghép phim'); const nhap = !quaCong3D(d), r = await ghepDoan(doan.map(x => path.join(dir, x.ten)), nhap ? { ...p, ten: `Bản nháp ${p.ten}`.slice(0, 120) } : p); d.mp4 = r.tep; d.nhap = nhap; d.dai = Math.round(r.dai); ghi(d, `Xuất ${r.tep}: ${Math.round(r.dai)} giây, ${r.mb} MB${r.lufs !== null ? `, ${r.lufs} LUFS` : ''}`);
}
/** Bản điện ảnh: Blender dựng từng khung, trang máy quay phủ chữ rồi nén, tiếng dùng lại bản đã lồng. Khung đã dựng được giữ tới khi ghép xong. */
async function xuatDA(d: DuAn3D, p: TPhim) {
  const ban = lapDienAnh(p); if (ban.thieu.length) throw new Error(`Bản điện ảnh chưa có: ${ban.thieu.join(', ')}`);
  const bo = bam([ban, await maCongCu(), 1080]), khung = path.join(thuMuc(d.id), 'khung', bo), ten = `${bam([bo, dauBoVe(), chungCua(p), p.canh.map(hinhThoi)])}.mp4`, doan = path.join(thuMuc(d.id), 'doan', ten), t0 = Date.now(), tong = Math.round(ban.giay * ban.fps);
  if (!existsSync(doan)) {
    await buoc(d, 4, 'Blender đang nặn cảnh'); const moi = await dungKhung(ban, khung, () => G.huy.has(d.id), (x, tg) => { d.chu = `Blender dựng khung ${x} trên ${tg}` + (x > 40 ? `, còn khoảng ${Math.max(1, Math.round(((Date.now() - t0) / x) * (tg - x) / 60000))} phút` : ''); }); huy(d);
    if (moi) ghi(d, `Blender dựng ${moi} khung trong ${Math.round((Date.now() - t0) / 60000)} phút`);
    await buoc(d, 4, 'Phủ chữ và nén hình'); await moTrang(d.id, t => t.evaluate(o => (window as unknown as { quayDienAnh: (x: unknown) => Promise<unknown> }).quayDienAnh(o), { bo, fps: ban.fps, tong, ten }), k => { d.chu = `Phủ chữ và nén hình, xong ${Math.round(k * 100)}%`; }, 'phim-3d');
  }
  await buoc(d, 4, 'Trộn tiếng và ghép phim'); const nhap = !quaCong3D(d), r = await ghepDoan([doan], { ...p, ten: `${nhap ? 'Bản nháp ' : ''}Điện ảnh ${p.ten}`.slice(0, 120) }); d.mp4DA = r.tep; d.nhapDA = nhap; d.doDA = undefined;
  await fs.rm(path.join(thuMuc(d.id), 'khung'), { recursive: true, force: true }); ghi(d, `Xuất điện ảnh ${r.tep}: ${Math.round(r.dai)} giây, ${r.mb} MB${r.lufs !== null ? `, ${r.lufs} LUFS` : ''}`);
}

// ---------- Lệnh từ giao diện ----------
function chayNen(d: DuAn3D, viec: () => Promise<string>) {
  if (G.chay.has(d.id)) throw new Error('Phim này đang chạy, chờ xong hoặc bấm Dừng'); G.chay.add(d.id); G.huy.delete(d.id); d.tt = 'chay';
  void (async () => { try { d.chu = await viec(); d.tt = d.mp4 ? 'xong' : 'cho'; } catch (e) { d.tt = 'loi'; d.chu = `${BUOC_3D[d.buoc]}: ${(e as Error).message.slice(0, 300)}`; ghi(d, d.chu); } finally { G.chay.delete(d.id); G.huy.delete(d.id); await luu(d).catch(() => {}); } })();
}
const choXem = (d: DuAn3D) => d.diem === undefined ? `Kịch bản chưa có điểm, ${d.soCu} cú máy. Chấm lại trước, xuất ngay thì phim mang nhãn Bản nháp` : quaCong3D(d) ? `Kịch bản ${d.diem}/100, ${d.soCu} cú máy. Xem rồi bấm Lồng tiếng và xuất` : `Kịch bản ${d.diem}/100, chưa tới 85. Xuất ngay thì phim mang nhãn Bản nháp`;
export interface Tao3D { kieu: Kieu3D; deTai: string; giay: number; kho: '9:16' | '16:9'; phuDe: boolean; chat?: string; them?: string; treo?: boolean; noi?: string; kb?: string; nhom?: string; ghim?: string[]; theLoai?: string; dang?: 'nguoi' | 'tron'; doan?: unknown[] }
export async function tao3D(y: Tao3D): Promise<DuAn3D> {
  nap(); if (!KIEU_3D[y.kieu]) throw new Error('Không có kiểu phim này'); if (!y.deTai.trim() && !y.kb?.trim()) throw new Error('Chưa có đề tài'); const truoc = y.noi ? lay3D(y.noi) : null;
  // Phần tiếp theo thì giữ nguyên thể loại, tạo hình và cả đoàn vai của phần trước.
  const { doan: tho, ...z } = y, theLoai = truoc ? truoc.theLoai : laTheLoai(y.theLoai) && THE_LOAI[y.theLoai].kieu === y.kieu ? y.theLoai : undefined, nv = (Array.isArray(tho) ? tho : []).map(docNV).filter((v): v is NhanVat => !!v).filter((v, i, a) => a.findIndex(x => x.ma === v.ma) === i).slice(0, 4), ban = !!THE_LOAI[theLoaiCua({ theLoai, kieu: y.kieu })].ban, vai = truoc ? (truoc.kieu === 'khoahoc' ? truoc.vai : vaiPhim(nvTuPhim(truoc.kb, truoc.kieu), false)) : nv.length ? vaiPhim(nv, ban) : undefined;
  const d: DuAn3D = { ...z, theLoai, vai: vai?.length ? vai : undefined, dang: truoc ? truoc.dang : y.dang === 'tron' || y.dang === 'nguoi' ? y.dang : undefined, nhom: y.kieu === 'khoahoc' && laNhom(y.nhom) ? y.nhom : undefined, ghim: y.kieu === 'khoahoc' && y.ghim?.length ? y.ghim.filter(k => k in MON_KH).slice(0, 8) : undefined, id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4).padEnd(2, '0'), tao: Date.now(), deTai: y.deTai.trim().slice(0, 500), them: y.them?.trim().slice(0, 500) || undefined, giay: Math.max(30, Math.min(420, Math.round(y.giay) || KIEU_3D[y.kieu].giay)), ten: y.deTai.trim().slice(0, 80) || 'Phim 3D', kb: y.kb?.trim() ?? '', tt: 'chay', buoc: 0, chu: 'Bắt đầu', luot: 0, tok: { vao: 0, nho: 0, ra: 0 }, nhatKy: [] };
  G.da.set(d.id, d); chayNen(d, async () => { if (d.kb) { d.kb = danDung(nv.length && d.kieu !== 'khoahoc' ? ghepDoanVan(/^\s*VAI\s/imu.test(d.kb) ? d.kb : tuVanXuoi(d.kb, d.kieu, d.deTai), nv) : d.kb, d.kieu, d.deTai); doc(d); } else await viet(d); await dung(d); return choXem(d); }); await luu(d); return d;
}
export const suaKB3D = (id: string, kb: string) => { const d = lay3D(id); if (kb.trim().length < 40) throw new Error('Kịch bản trống'); if (G.chay.has(id)) throw new Error('Phim đang chạy'); if (kb.trim() !== d.kb) { const truoc = d.kbCham ?? d.kb; if (d.diem !== undefined) d.kbCham = truoc; d.kb = danDung(kb.trim(), d.kieu, d.ten); const mat = lyDoMatDiem(truoc, d.kb, d.kieu, d.giay, d.theLoai); if (d.diem !== undefined) ghi(d, mat ? `${mat} nên bỏ điểm ${d.diem}, cần chấm lại` : `Chỉ sửa hình, giữ điểm ${d.diem}`); if (mat) { d.kbCham = undefined; d.diem = undefined; d.bang = undefined; d.loiCham = undefined; } /* chỉ đổi cú máy thì điểm chữ vẫn đúng */ } chayNen(d, async () => { await dung(d); return choXem(d); }); };
/** Đổi chất hình: giữ nguyên lời, tiếng, cú máy; chỉ vẽ lại hình nên không tốn token. */
export const doiChat3D = (id: string, chat: string, dang?: string) => { const d = lay3D(id), goc = d.kieu === 'dautron' ? 'tron' : 'nguoi', dg = d.kieu === 'khoahoc' ? undefined : dang === 'tron' || dang === 'nguoi' ? dang : d.dang; if (!(chat in TEN_CHAT3)) throw new Error('Không có chất hình này'); if ((d.chat ?? 'hoathinh') === chat && (dg ?? goc) === (d.dang ?? goc)) { /* chọn lại đúng chất đang dùng thì chỉ chụp bù ảnh còn thiếu */ const chu = d.chu; chayNen(d, async () => { const p = await docPhim3D(id); if (p) await chup(d, p); return chu; }); return; } chayNen(d, async () => { d.chat = chat; d.dang = dg; const p = await docPhim3D(id); if (!p) { if (d.kb) await dung(d); return choXem(d); } await buoc(d, 2, `Vẽ lại bằng chất hình ${TEN_CHAT3[chat]}`); d.mp4 = undefined; const { chat3: _c, dang3: _g, ...r } = p; void _c; void _g; const m: TPhim = { ...r, ...(dg && dg !== goc ? { dang3: dg === 'tron' ? 'dautron' : 'doithuong' } : {}), ...(chat === 'hoathinh' ? {} : { chat3: chat }) } as TPhim; await ghiPhim(id, m); await chup(d, m); return `Đã đổi sang ${TEN_CHAT3[chat]}. Bấm xuất để ra phim mới`; }); };
export const cham3D = (id: string) => { const d = lay3D(id); chayNen(d, async () => { await soat(d, 0); return choXem(d); }); };
export const vietLai3D = (id: string, gopY: string) => { const d = lay3D(id); const cu = d.diem !== undefined ? { diem: d.diem, bang: d.bang, loi: d.loiCham ?? [] } : undefined; chayNen(d, async () => { await buoc(d, 0, 'Biên kịch đang viết lại theo góp ý'); await sua(d, [...(gopY.trim() ? [`Chủ phim yêu cầu: ${gopY.trim().slice(0, 600)}`] : []), ...(d.loiMay ?? []), ...(d.loiCham ?? []), ...(d.nhacHinh ?? [])]); await soat(d, 1, cu); await dung(d); return choXem(d); }); };
/** Soát xong thì phim vẫn ở nguyên bước cũ. */
export const kiem3D = (id: string) => { const d = lay3D(id), chu = d.chu; chayNen(d, async () => { /* tra không được thì phim vẫn dùng tiếp bình thường */ try { await soatNguon(d); } catch (e) { const s = `Chưa tra được nguồn: ${(e as Error).message}`; ghi(d, s); return s; } return d.mp4 ? chu : choXem(d); }); };
export const xuat3D = (id: string) => { const d = lay3D(id); if (!d.kb) throw new Error('Chưa có kịch bản'); chayNen(d, async () => { d.doDA = undefined; const p = await tieng(d, (await docPhim3D(id)) ?? (await dung(d))); await xuat(d, p); return 'Phim đã xuất'; }); };
export const xuatDA3D = (id: string) => { const d = lay3D(id); if (!d.kb) throw new Error('Chưa có kịch bản'); if (!coBlender()) throw new Error('Máy này chưa có Blender. Cài Blender từ blender.org rồi thử lại'); chayNen(d, async () => { d.doDA = true; const p0 = (await docPhim3D(id)) ?? (await dung(d)), p = p0.canh.every((c, i) => !c.loi.length || coTieng(p0, i)) ? p0 : await tieng(d, p0); await xuatDA(d, p); return 'Bản điện ảnh đã xuất'; }); };
export const tiep3D = (id: string) => { const d = lay3D(id); if (d.doDA && d.buoc >= 3) return xuatDA3D(id); if (d.buoc >= 3) return xuat3D(id); chayNen(d, async () => { if (!d.kb) await viet(d); else if (d.diem === undefined && d.buoc === 1) await soat(d); await dung(d); return choXem(d); }); };
export const dung3D = (id: string) => { lay3D(id); if (G.chay.has(id)) G.huy.add(id); };
export async function xoa3D(id: string) { if (!maHopLe3D(id)) throw new Error('Mã không hợp lệ'); lay3D(id); if (G.chay.has(id)) throw new Error('Phim đang chạy, bấm Dừng trước'); G.da.delete(id); await fs.rm(thuMuc(id), { recursive: true, force: true }); }
/** Dòng tóm tắt cho thư viện phim. Phim cũ chưa ghi nhóm thì đoán theo tên. */
export const tomTat3D = () => ds3D().map(d => ({ id: d.id, ten: d.ten, tt: d.tt, chu: d.chu, buoc: d.buoc, kieu: d.kieu, kho: d.kho, diem: d.diem, dai: d.dai, mp4: d.mp4, mp4DA: d.mp4DA, dangChay: G.chay.has(d.id), nhom: d.kieu === 'khoahoc' ? d.nhom ?? doanNhom(`${d.deTai} ${d.ten}`) : '', theLoai: theLoaiCua(d) }));

// ---------- Nhân vật của tôi ----------
const TEP_NV = path.join(THU_MUC_3D, 'nhan-vat.json'), anhNV = (ma: string) => path.join(THU_MUC_3D, 'nv', `${ma}.jpg`);
export async function dsNV(): Promise<NhanVat[]> { try { return (JSON.parse(await fs.readFile(TEP_NV, 'utf8')) as unknown[]).map(docNV).filter((v): v is NhanVat => !!v); } catch { return []; } }
let hangNV: Promise<unknown> = Promise.resolve();
const suaNV = (f: (ds: NhanVat[]) => NhanVat[]) => { const p = hangNV.then(async () => { const m = f(await dsNV()); await fs.mkdir(path.join(THU_MUC_3D, 'nv'), { recursive: true }); await fs.writeFile(TEP_NV + '.tam', JSON.stringify(m, null, 1)); await fs.rename(TEP_NV + '.tam', TEP_NV); return m; }); hangNV = p.catch(() => {}); return p; };
/** Lưu nhân vật kèm ảnh do giao diện vừa vẽ. Mã bắt đầu bằng "t" cộng thời gian nên không đụng nhân vật có sẵn. */
export async function luuNV(x: unknown, anh: unknown): Promise<NhanVat[]> {
  const v = docNV(x); if (!v) throw new Error('Nhân vật cần có tên'); const m = typeof anh === 'string' ? anh.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/) : null, b = m ? Buffer.from(m[1], 'base64') : null; if (!b || b.length > 400_000) throw new Error('Chưa vẽ được ảnh nhân vật');
  if (!(await dsNV()).some(q => q.ma === v.ma)) v.ma = 't' + Date.now().toString(36).slice(-8) + Math.floor(Math.random() * 10); const ds = await suaNV(a => { const i = a.findIndex(q => q.ma === v.ma); if (i < 0 && a.length >= 60) throw new Error('Đã đủ 60 nhân vật, xóa bớt rồi lưu tiếp'); return i < 0 ? [v, ...a] : a.map((q, j) => (j === i ? v : q)); }); await fs.writeFile(anhNV(v.ma), b); return ds;
}
export async function xoaNV(ma: unknown): Promise<NhanVat[]> { if (!laMaNV(ma)) throw new Error('Mã không hợp lệ'); const ds = await suaNV(a => a.filter(q => q.ma !== ma)); await fs.rm(anhNV(ma), { force: true }); return ds; }
export const docAnhNV = (ma: string) => { if (!laMaNV(ma)) throw new Error('Mã không hợp lệ'); return fs.readFile(anhNV(ma)); };
/** Nhân vật trong một phim đã làm, để giao diện vẽ và lưu lại. */
export const nvCuaPhim = (id: string) => { const d = lay3D(id); return d.kieu === 'khoahoc' ? [] : nvTuPhim(d.kb, d.kieu); };
/** Ảnh bìa: cảnh ở khoảng một phần ba phim, lúc mô hình đã có vài món. */
export async function bia3D(id: string) {
  const { anh } = await chiTiet3D(id), dir = path.join(thuMuc(id), 'anh'); let co = anh.flatMap(a => (a.anh ? [a.anh] : []));
  /* phim làm từ bản vẽ cũ thì tên ảnh đã đổi, lấy tạm ảnh cũ còn trên máy */ if (!co.length) co = (await fs.readdir(dir).catch(() => [])).filter(f => f.endsWith('.jpg')).sort();
  if (!co.length) throw new Error('Phim chưa có hình'); return fs.readFile(path.join(dir, co[Math.floor(co.length / 3)]));
}
export async function chiTiet3D(id: string) { const d = lay3D(id), p = await docPhim3D(id), anh = p ? p.canh.map((c, i) => { const ten = tenAnh(p, i); return { ten: c.ten, loi: c.loi.map(l => l[2]).join(' '), anh: existsSync(path.join(thuMuc(id), 'anh', ten)) ? ten : null }; }) : []; return { d, anh, dangChay: G.chay.has(id), dienAnh: d.kieu === 'khoahoc' && p ? { thieu: lapDienAnh(p).thieu, blender: !!coBlender() } : null }; }
