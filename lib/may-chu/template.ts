import { vietTheoKhung } from './viet-theo-khung';
// Kho template phim trên đĩa (du-lieu/template/<mã>.json) và ba đường vào: giải mã tệp phim, giải mã video (AI nhìn bảng khung),
// nạp từ repo GitHub công khai có giấy phép mở. Dựng phim mới từ template thì đổi template thành công thức rồi cho Biên kịch viết.
import { HINH_DONG } from '../hinh-dong';
import { randomBytes } from 'node:crypto';
import { existsSync, promises as fs, readdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';
import { goiAI, rutJson } from '../ai';
import { KHO, TEN_KIEU_NV } from '../kho';
import { boCongThuc, dangKyCongThuc, MAU_CANH, MAU_AI } from '../mau-canh';
import { CACH_KE } from '../phongcach';
import { kiemPhim, TEN_HINH, type TPhim } from '../schema';
import { apKhungLenPhim, chiaPhan, chuanHoa, congThucTuTemplate, giaiMaPhim, maTemplate, templateHinhDong, type TCanhKhuon, type TNguon, type TTemplate } from '../template';
import { dangGiu, docJson5, khoTheoCo, loaiTep, tuEditly, tuHyperframes, tuLeclap, xetGiayPhep } from '../template-repo';
import { NHAC } from '../tieng';
import { modelCua } from './cau-hinh';
import { dungTuDeTai } from './cong-thuc';
import { chay } from './giong';
import { chiaDoan, diemCat } from './sao-chep';

export const THU_MUC_TPL = path.join(process.cwd(), 'du-lieu', 'template');
const maHopLe = (ma: string) => /^[a-z0-9-]{3,48}$/.test(ma);

export interface TplLuu { ma: string; tpl: TTemplate }
export function dsTemplate(): TplLuu[] {
  if (!existsSync(THU_MUC_TPL)) return [];
  const ds: TplLuu[] = [];
  for (const f of readdirSync(THU_MUC_TPL).filter(f => f.endsWith('.json'))) { try { const k = chuanHoa(JSON.parse(readFileSync(path.join(THU_MUC_TPL, f), 'utf8'))); if (k.ok) ds.push({ ma: f.slice(0, -5), tpl: k.tpl }); } catch { /* tệp hỏng thì bỏ */ } }
  return ds.sort((a, b) => b.tpl.nguon.tao - a.tpl.nguon.tao);
}
export function docTemplate(ma: string): TTemplate | null {
  if (!maHopLe(ma)) return null; if (ma.startsWith('hd-') && HINH_DONG[ma.slice(3)]) return templateHinhDong(ma.slice(3)); const tep = path.join(THU_MUC_TPL, ma + '.json'); if (!existsSync(tep)) return null;
  const k = chuanHoa(JSON.parse(readFileSync(tep, 'utf8'))); return k.ok ? k.tpl : null;
}
export async function luuTemplate(tpl: TTemplate, ma?: string): Promise<string> {
  const k = chuanHoa(tpl); if (!k.ok) throw new Error('Template sai dạng: ' + k.loi.join('; '));
  const m = ma && maHopLe(ma) ? ma : maTemplate(k.tpl.ten, randomBytes(2).toString('hex'));
  await fs.mkdir(THU_MUC_TPL, { recursive: true }); await fs.writeFile(path.join(THU_MUC_TPL, m + '.json'), JSON.stringify(k.tpl, null, 1)); return m;
}
export async function xoaTemplate(ma: string) {
  if (!maHopLe(ma)) throw new Error('Mã template không hợp lệ');
  for (const d of ['.json', '.jpg']) await fs.rm(path.join(THU_MUC_TPL, ma + d), { force: true });
  boCongThuc('rieng-tpl-' + ma.slice(0, 30));
}
export async function doiTen(ma: string, ten: string) { const t = docTemplate(ma); if (!t) throw new Error('Không có template này'); t.ten = ten.trim().slice(0, 80) || t.ten; await luuTemplate(t, ma); return t; }

/** Giải mã tệp phim (định dạng của xưởng) thành template. */
export async function giaiMaTepPhim(duLieu: unknown, tenTep: string): Promise<{ ma?: string; tpl?: TTemplate; loi?: string[] }> {
  const p = (duLieu as { phim?: unknown })?.phim ?? duLieu, k = kiemPhim(p);
  if (!k.ok) return { loi: ['Tệp này không phải tệp phim của xưởng', ...k.loi.slice(0, 4)] };
  const tpl = giaiMaPhim(k.phim, { loai: 'phim', ten: path.basename(tenTep).slice(0, 160) });
  return { ma: await luuTemplate(tpl), tpl };
}

// ---- Giải mã video: ffmpeg cắt cảnh, chụp mỗi cảnh một khung, AI nhìn bảng khung và gán mẫu cảnh, bối cảnh, máy quay cho từng cảnh ----
const CanhAI = z.object({ phan: z.string().max(40), mau: z.string(), bc: z.string().optional(), soNguoi: z.number().min(0).max(5).default(1), cam: z.string().optional(), hinh: z.string().optional(), viec: z.string().max(200).default(''), noi: z.array(z.number()).max(4).default([]) });
const KetVideo = z.object({ ten: z.string().min(1).max(80), mo: z.string().max(400), cachKe: z.string(), nhac: z.string(), goi: z.string(), kieuNV: z.string(), vai: z.array(z.object({ vaiTro: z.string().min(1).max(80), ao: z.string().optional() })).min(1).max(8), canh: z.array(CanhAI).min(1).max(40), nhanXet: z.string().max(600).optional() });
const HE_THONG = `Bạn là Agent Giải mã template của xưởng phim hoạt hình. Bạn nhận BẢNG KHUNG HÌNH của một tập phim: mỗi ô là một cảnh (đã cắt theo điểm chuyển cảnh), xếp trái sang phải, trên xuống dưới, có độ dài từng cảnh.
Việc của bạn: bóc KHUNG của tập phim thành template để xưởng dựng tập khác đề tài theo đúng khung đó.
LUẬT BẢN QUYỀN: chỉ lấy cấu trúc và chất liệu chung (thứ tự cảnh, kiểu cảnh, số người, kiểu hình, máy quay, phong cách vẽ gần nhất). Không chép lời, chữ trên hình, tên kênh, tên người, nhân vật, logo. Tên template và mô tả viết chung, không nhắc kênh nguồn.
TRẢ VỀ cho ĐÚNG từng ô theo thứ tự (số phần tử canh = số ô):
- canh[i].mau: mẫu cảnh gần nhất, CHỈ lấy trong DANH SÁCH MẪU CẢNH. bc: bối cảnh gần nhất trong BỐI CẢNH (bỏ trống nếu là hình thông tin phủ cả khung). soNguoi: số người vẽ trong khung (0 đến 3). cam: trong MÁY QUAY. hinh: kiểu hình thông tin trong HÌNH nếu có. phan: tên phần của phim (Câu móc, Tình huống, Nguyên nhân, Cách làm, Kết...), các ô liền nhau cùng phần ghi cùng tên. viec: cảnh này làm gì, viết chung cho mọi đề tài. noi: chỉ số vai đang nói trong vai[].
- vai: các vai lặp lại trong phim, viết chung (ví dụ "người dẫn chuyện", "chủ shop"), ao = màu áo #RRGGBB nếu thấy.
- goi: gói phong cách gần nhất trong GÓI. kieuNV: kiểu vẽ người gần nhất trong KIỂU VẼ. cachKe trong CÁCH KỂ. nhac trong NHẠC.
- nhanXet: 2 câu tiếng Việt về điều làm khung này cuốn.
Chỉ trả JSON: {"ten":"...","mo":"...","cachKe":"...","nhac":"...","goi":"...","kieuNV":"...","vai":[{"vaiTro":"...","ao":"#..."}],"canh":[{"phan":"...","mau":"...","bc":"...","soNguoi":1,"cam":"...","hinh":"...","viec":"...","noi":[0]}],"nhanXet":"..."}`;

export interface KetGiaiMa { ma?: string; tpl?: TTemplate; loi?: string[]; nhanXet?: string; soCanh?: number }
export async function giaiMaVideo(tepVideo: string, tenGoc: string, tienDo: (s: string) => void = () => {}): Promise<KetGiaiMa> {
  const tam = await fs.mkdtemp(path.join(os.tmpdir(), 'taki-tpl-'));
  try {
    tienDo('Đọc thông tin video');
    const { ra } = await chay('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=width,height,codec_type', '-of', 'json', tepVideo]);
    const tt = JSON.parse(ra.toString()) as { format?: { duration?: string }; streams?: { codec_type: string; width?: number; height?: number }[] };
    const v = tt.streams?.find(s => s.codec_type === 'video'), dai = Math.min(300, Number(tt.format?.duration) || 0);
    if (!v || !dai) return { loi: ['Tệp này không phải video đọc được'] };
    if (dai < 6) return { loi: ['Tập phim quá ngắn, cần từ 6 giây'] };
    tienDo('Tìm điểm cắt cảnh');
    // Phim hoạt hình hay giữ nền giữa các cảnh nên ngưỡng 0,3 bỏ sót điểm cắt: cảnh trung bình còn dài hơn 6 giây thì hạ ngưỡng.
    let doan = chiaDoan(await diemCat(tepVideo, 0.3), dai);
    for (const n of [0.15, 0.08, 0.05]) { if (dai / doan.length <= 6) break; const thu = chiaDoan(await diemCat(tepVideo, n), dai); if (thu.length > doan.length) doan = thu; }
    tienDo(`Chụp ${doan.length} khung hình`);
    for (const [k, [a, b]] of doan.entries()) await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', ((a + b) / 2).toFixed(2), '-i', tepVideo, '-frames:v', '1', '-vf', 'scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(ow-iw)/2:(oh-ih)/2:black', path.join(tam, `k${String(k + 1).padStart(2, '0')}.jpg`)]);
    const cot = 6, hang = Math.ceil(doan.length / cot), bang = path.join(tam, 'bang.jpg');
    await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', '1', '-i', path.join(tam, 'k%02d.jpg'), '-vf', `tile=${cot}x${hang}:padding=4:color=white`, '-frames:v', '1', '-q:v', '4', bang]);
    tienDo('Agent nhìn bảng khung và bóc template');
    const loiNhac = `TẬP PHIM: ${dai.toFixed(1)} giây, khổ ${v.width}x${v.height}, ${doan.length} ô (cảnh).\nĐỘ DÀI TỪNG Ô (giây): ${doan.map(([a, b], i) => `${i + 1}:${(b - a).toFixed(1)}`).join(', ')}\n\nDANH SÁCH MẪU CẢNH: ${MAU_AI.map(([k]) => k).join('; ')}\nBỐI CẢNH: ${Object.entries(KHO.boiCanh).map(([k, b]) => `${k} (${b.ten})`).join(', ')}\nMÁY QUAY: ${KHO.mayQuay.join('; ')}\nHÌNH: ${Object.entries(TEN_HINH).map(([k, t]) => `${k} (${t})`).join(', ')}\nGÓI: ${KHO.goi.map(g => `${g.k} (${g.ten})`).join(', ')}\nKIỂU VẼ: ${Object.entries(TEN_KIEU_NV).map(([k, t]) => `${k} (${t})`).join(', ')}\nCÁCH KỂ: ${Object.entries(CACH_KE).map(([k, x]) => `${k} (${x.ten})`).join(', ')}\nNHẠC: ${Object.entries(NHAC).map(([k, x]) => `${k} (${x.ten})`).join(', ')}`;
    const r = KetVideo.safeParse(rutJson(await goiAI(HE_THONG, loiNhac, [{ loai: 'image/jpeg', duLieu: (await fs.readFile(bang)).toString('base64') }], modelCua('nhin'))));
    if (!r.success) return { loi: ['Agent trả template sai dạng', ...r.error.issues.slice(0, 3).map(i => `${i.path.join('.')}: ${i.message}`)] };
    const x = r.data, soVai = x.vai.length;
    const mau = doan.map((_, i) => { const m = x.canh[i]?.mau; return m && MAU_CANH[m] ? m : 'Một người dẫn chuyện'; }), phanDu = chiaPhan(mau);
    const canh: TCanhKhuon[] = doan.map(([a, b], i) => { const c = x.canh[i], g = MAU_CANH[mau[i]];
      return { phan: c?.phan?.trim() || phanDu[i], viec: c?.viec || g.mo, mau: mau[i], dai: Math.round(Math.min(40, Math.max(1.5, b - a)) * 10) / 10, bc: c?.bc && KHO.boiCanh[c.bc] ? c.bc : undefined, cam: c?.cam && KHO.mayQuay.includes(c.cam) ? c.cam : g.cam,
        soNguoi: Math.min(3, Math.round(c?.soNguoi ?? g.nv[0])), nguoiNoi: (c?.noi ?? []).filter(n => Number.isInteger(n) && n >= 0 && n < soVai).slice(0, 4), hinh: c?.hinh && TEN_HINH[c.hinh] ? c.hinh : g.hinh, soMuc: g.soMuc?.[0], chu: g.td ? ['nh'] : [] }; });
    const tpl: TTemplate = { phienBan: 1, ten: x.ten, mo: x.mo, the: ['từ video'], kho: khoTheoCo(v.width, v.height), goi: x.goi, kieuNV: x.kieuNV, cachKe: x.cachKe, nhac: x.nhac,
      vai: x.vai.map(y => ({ vaiTro: y.vaiTro, ao: y.ao && /^#[0-9a-f]{6}$/i.test(y.ao) ? y.ao : undefined })), canh, ghiChu: x.nhanXet, nguon: { loai: 'video', ten: path.basename(tenGoc).slice(0, 160), tao: Date.now() } };
    const ma = await luuTemplate(tpl); await fs.copyFile(bang, path.join(THU_MUC_TPL, ma + '.jpg'));
    return { ma, tpl: docTemplate(ma) ?? tpl, nhanXet: x.nhanXet, soCanh: doan.length };
  } finally { await fs.rm(tam, { recursive: true, force: true }); }
}

// ---- Nạp từ repo GitHub công khai: đọc qua API, không tải mã về máy, không chạy gì của repo ----
const GH = 'https://api.github.com', DAU = { 'user-agent': 'taki-animate', accept: 'application/vnd.github+json' };
async function layJson(url: string) { const r = await fetch(url, { headers: DAU }); if (r.status === 403 || r.status === 429) throw new Error('GitHub đang giới hạn số lần đọc, thử lại sau khoảng 1 giờ'); if (!r.ok) throw new Error(`GitHub trả lỗi ${r.status} khi đọc ${url.replace(GH, '')}`); return r.json(); }
export function tachRepo(s: string): { chu: string; ten: string } | null {
  const m = /(?:github\.com\/)?([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})/.exec(s.trim().replace(/\.git$/, '')); return m ? { chu: m[1], ten: m[2] } : null;
}
export interface KetRepo { repo: string; giayPhep: string; duoc: boolean; lyDo: string; them: { ma: string; ten: string; soCanh: number }[]; boQua: string[] }
export async function napRepo(dauVao: string, toiDa = 24): Promise<KetRepo> {
  const r = tachRepo(dauVao); if (!r) throw new Error('Đường dẫn repo phải dạng github.com/chủ/tên');
  const info = await layJson(`${GH}/repos/${r.chu}/${r.ten}`) as { full_name: string; default_branch: string; license?: { spdx_id?: string } | null; owner?: { login?: string }; html_url: string };
  const gp = info.license?.spdx_id ?? null, xet = xetGiayPhep(gp), ket: KetRepo = { repo: info.full_name, giayPhep: gp ?? 'không ghi', duoc: xet.duoc, lyDo: xet.lyDo, them: [], boQua: [] };
  if (!xet.duoc) return ket;
  const cay = await layJson(`${GH}/repos/${info.full_name}/git/trees/${info.default_branch}?recursive=1`) as { tree: { path: string; type: string; size?: number }[] };
  const tep = cay.tree.filter(t => t.type === 'blob' && (t.size ?? 0) < 400_000 && loaiTep(t.path) && !/(^|\/)(\.github|\.agents|\.claude|node_modules|test|tests|__tests__)\//.test(t.path)).slice(0, 200);
  const coSan = new Set(dsTemplate().map(x => `${x.tpl.nguon.repo}:${x.tpl.nguon.duong}`));
  for (const t of tep) {
    if (ket.them.length >= toiDa) { ket.boQua.push(`${t.path}: đã đủ ${toiDa} template cho một lần nạp`); continue; }
    if (coSan.has(`${info.full_name}:${t.path}`)) { ket.boQua.push(`${t.path}: đã có trong kho`); continue; }
    try {
      const raw = await fetch(`https://raw.githubusercontent.com/${info.full_name}/${info.default_branch}/${t.path.split('/').map(encodeURIComponent).join('/')}`, { headers: { 'user-agent': 'taki-animate' } });
      if (!raw.ok) { ket.boQua.push(`${t.path}: không đọc được (${raw.status})`); continue; }
      const chu = await raw.text(), loai = loaiTep(t.path)!, du = loai === 'editly' ? docJson5(chu) : JSON.parse(chu);
      const nguon: Omit<TNguon, 'tao'> = { loai: 'repo', ten: t.path.split('/').slice(-2).join('/'), repo: info.full_name, duong: t.path, url: `${info.html_url}/blob/${info.default_branch}/${t.path}`, giayPhep: gp!, tacGia: info.owner?.login };
      const ten = path.basename(t.path);
      let tpl: TTemplate | null = null;
      const pk = kiemPhim((du as { phim?: unknown })?.phim ?? du);
      if (pk.ok) tpl = giaiMaPhim(pk.phim, nguon);
      else if (loai === 'hyperframes') tpl = tuHyperframes(du, nguon);
      else if (loai === 'editly') tpl = tuEditly(du, nguon, ten);
      else if (loai === 'leclap') tpl = tuLeclap(du, nguon, ten);
      if (!tpl) { ket.boQua.push(`${t.path}: không có danh sách cảnh để bóc`); continue; }
      const vi = dangGiu(tpl, t.path); if (vi) { ket.boQua.push(`${t.path}: ${vi}`); continue; }
      tpl.mo = `${tpl.mo} · Nguồn: ${info.full_name} (${gp})`.slice(0, 400);
      const ma = await luuTemplate(tpl); ket.them.push({ ma, ten: tpl.ten, soCanh: tpl.canh.length });
    } catch (e) { ket.boQua.push(`${t.path}: ${(e as Error).message.slice(0, 120)}`); }
  }
  return ket;
}

/** Dựng phim mới theo template và đề tài: Biên kịch viết nội dung mới vào đúng khung, rồi chép khổ, phong cách, máy quay, chuyển cảnh. */
export async function dungTuTemplate(ma: string, phim: TPhim, deTai: string) {
  const tpl = docTemplate(ma); if (!tpl) return { loi: ['Không có template này'] };
  if (tpl.banDayDu) return vietTheoKhung(tpl, deTai);
  if (tpl.nguon.loai === 'hinh') Object.assign(tpl, { kho: phim.kho, goi: phim.goi, kieuNV: phim.kieuNV }); // hình động dùng khổ và phong cách của phim đang mở
  const maCT = 'rieng-tpl-' + ma.slice(0, 30); dangKyCongThuc(maCT, congThucTuTemplate(tpl));
  const nen: TPhim = { ...phim, kho: tpl.kho, goi: tpl.goi, kieuNV: tpl.kieuNV, cachKe: tpl.cachKe, ...(tpl.nhac ? { nhac: tpl.nhac } : {}), ...(tpl.tuy ? { tuy: tpl.tuy as TPhim['tuy'] } : {}) };
  const r = await dungTuDeTai(nen, maCT, deTai);
  if (!r.phim) return r;
  const k = apKhungLenPhim(r.phim, tpl);
  return { ...r, phim: k.ok ? k.phim : r.phim, khopMau: r.phim.canh.filter((c, i) => tpl.canh[i]?.mau === c.mau).length, soCanhTpl: tpl.canh.length };
}
