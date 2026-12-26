// Sao chép công thức từ video mẫu: ffmpeg bóc điểm cắt cảnh và chụp mỗi cảnh một khung, model nhìn bảng khung rồi viết ra
// một công thức phim mới (nhịp, số cảnh, mẫu cảnh, độ dài). Chỉ lấy cấu trúc và nhịp, không chép lời, hình hay nhân vật.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, promises as fs, readdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';
import { goiAI, rutJson } from '../ai';
import { KHO } from '../kho';
import { boCongThuc, CONG_THUC, dangKyCongThuc, MAU_CANH, MAU_AI, type CongThuc } from '../mau-canh';
import { CACH_KE } from '../phongcach';
import { NHAC } from '../tieng';
import { chay } from './giong';
import { modelCua } from './cau-hinh';

export const THU_MUC_CT = path.join(process.cwd(), 'du-lieu', 'cong-thuc');
const GOC = ['kinhdoanh60', 'trandanh', 'giaima'] as const;

/** Đọc công thức riêng đã lưu trên đĩa vào bảng chung. Gọi lại nhiều lần không sao. */
export function napCongThucRieng(): string[] {
  if (!existsSync(THU_MUC_CT)) return [];
  const ds: string[] = [];
  for (const f of readdirSync(THU_MUC_CT).filter(f => f.endsWith('.json'))) { try { const ma = f.slice(0, -5); if (dangKyCongThuc(ma, JSON.parse(readFileSync(path.join(THU_MUC_CT, f), 'utf8')))) ds.push(ma); } catch { /* tệp hỏng thì bỏ */ } }
  return ds;
}
export const dsCongThucRieng = () => { napCongThucRieng(); return Object.entries(CONG_THUC).filter(([k]) => k.startsWith('rieng-') && !k.startsWith('rieng-tpl-')).map(([ma, ct]) => ({ ma, ct })); };
export async function xoaCongThuc(ma: string) {
  if (!/^rieng-[a-z0-9-]{1,40}$/.test(ma)) throw new Error('Mã công thức không hợp lệ');
  for (const d of ['.json', '.jpg']) await fs.rm(path.join(THU_MUC_CT, ma + d), { force: true });
  boCongThuc(ma);
}

/** Điểm cắt cảnh: khung hình đổi mạnh (ngưỡng scene 0,3). Trả mốc giây, chỉ xét tối đa 5 phút đầu. */
export function diemCat(tep: string, nguong = 0.3): Promise<number[]> {
  // Tự đọc luồng báo lỗi của ffmpeg vì showinfo in mỗi điểm cắt một dòng, hàm chay chung chỉ giữ đoạn cuối.
  return new Promise((xong, hong) => {
    const p = spawn('ffmpeg', ['-hide_banner', '-t', '300', '-i', tep, '-vf', `select='gt(scene,${nguong})',showinfo`, '-an', '-f', 'null', '-']), moc: number[] = []; let du = '';
    p.stderr.on('data', d => { du += d; const dong = du.split('\n'); du = dong.pop() ?? ''; for (const l of dong) { const m = /pts_time:([\d.]+)/.exec(l); if (m) moc.push(Number(m[1])); } });
    p.on('error', e => hong(new Error('Không chạy được ffmpeg: ' + e.message)));
    p.on('close', ma => (ma === 0 ? xong(moc.filter(Number.isFinite)) : hong(new Error('ffmpeg không đọc được video này'))));
  });
}
/** Gộp các đoạn quá ngắn (dưới 0,7 giây, thường là chuyển cảnh) và giữ tối đa 36 đoạn. */
export function chiaDoan(cat: number[], dai: number): [number, number][] {
  const moc = [0, ...cat.filter(t => t > 0.3 && t < dai - 0.3).sort((a, b) => a - b), dai], d: [number, number][] = [];
  for (let i = 0; i < moc.length - 1; i++) { const a = moc[i], b = moc[i + 1]; if (d.length && b - a < 0.7) d[d.length - 1][1] = b; else d.push([a, b]); }
  while (d.length > 36) { let k = 0; for (let i = 1; i < d.length; i++) if (d[i][1] - d[i][0] < d[k][1] - d[k][0]) k = i; const j = k === 0 ? 1 : k - 1; const lo = Math.min(j, k); d.splice(lo, 2, [d[lo][0], d[lo + 1][1]]); }
  return d;
}

const Nhip = z.object({ ten: z.string().min(1).max(40), viec: z.string().min(1).max(160), mau: z.array(z.string()).min(1).max(6), so: z.tuple([z.number(), z.number()]) });
const KetAI = z.object({ ten: z.string().min(1).max(60), mo: z.string().min(1).max(200), goc: z.string(), cachKe: z.string(), nhac: z.string(), doan: z.string().max(200), nhip: z.array(Nhip).min(3).max(12), nhanXet: z.string().max(600).optional() });

const HE_THONG = `Bạn là Agent Sao chép công thức của xưởng phim hoạt hình giải thích. Bạn nhận BẢNG KHUNG HÌNH của một video mẫu: mỗi ô là một cảnh (đã cắt theo điểm chuyển cảnh), xếp trái sang phải, trên xuống dưới, kèm độ dài từng cảnh.
Việc của bạn: bóc CẤU TRÚC và NHỊP của video mẫu thành một công thức phim mới để dựng phim khác đề tài.
LUẬT BẢN QUYỀN, BẮT BUỘC
- Chỉ lấy cấu trúc: thứ tự các phần, mỗi phần làm việc gì, mấy cảnh, nhịp nhanh chậm, kiểu hình (số liệu, bản đồ, đối thoại...).
- Không chép lời thoại, câu chữ trên hình, tên kênh, tên người, nhân vật, logo, hình vẽ của video mẫu. Tên công thức và mô tả viết chung, không nhắc kênh nguồn.
CÁCH VIẾT
- nhip: 4 đến 9 phần theo đúng thứ tự xuất hiện. Mỗi phần: ten (2 đến 4 chữ), viec (phần này làm gì, viết chung cho mọi đề tài), mau (1 đến 4 mẫu cảnh CHỈ lấy trong DANH SÁCH MẪU CẢNH, chọn mẫu gần nhất với các ô của phần đó), so [ít nhất, nhiều nhất] số cảnh.
- Tổng số cảnh theo nhịp nên gần số cảnh của video mẫu.
- goc: công thức gốc gần nhất theo CHỦ ĐỀ của video: kinhdoanh60 (kinh doanh, bán hàng, quản lý tiền, cửa hàng), trandanh (lịch sử, sự kiện có thật, trận đánh), giaima (máy móc, công nghệ, quy trình kỹ thuật). cachKe trong CÁCH KỂ. nhac trong NHẠC. doan: đoàn vai cần có, viết chung (ví dụ "người dẫn chuyện, một chủ shop").
- nhanXet: 2 đến 3 câu tiếng Việt về điều làm video mẫu cuốn (nhịp cắt, câu móc, kiểu hình), để người dùng hiểu công thức.
Chỉ trả JSON: {"ten":"...","mo":"...","goc":"...","cachKe":"...","nhac":"...","doan":"...","nhip":[{"ten":"...","viec":"...","mau":["..."],"so":[1,2]}],"nhanXet":"..."}`;

export interface KetSaoChep { ma?: string; ct?: CongThuc; loi?: string[]; nhanXet?: string; soCat?: number }
/** Bóc công thức từ một tệp video. tenGoc chỉ để ghi nhận nguồn, không đưa vào công thức. */
export async function saoChepCongThuc(tepVideo: string, tenGoc: string, tienDo: (chu: string) => void = () => {}): Promise<KetSaoChep> {
  const tam = await fs.mkdtemp(path.join(os.tmpdir(), 'taki-sc-'));
  try {
    tienDo('Đọc thông tin video');
    const { ra } = await chay('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=width,height,codec_type', '-of', 'json', tepVideo]);
    const tt = JSON.parse(ra.toString()) as { format?: { duration?: string }; streams?: { codec_type: string; width?: number; height?: number }[] };
    const v = tt.streams?.find(s => s.codec_type === 'video'), dai = Math.min(300, Number(tt.format?.duration) || 0);
    if (!v || !dai) return { loi: ['Tệp này không phải video đọc được'] };
    if (dai < 8) return { loi: ['Video mẫu quá ngắn, cần từ 8 giây'] };
    tienDo('Tìm điểm cắt cảnh'); const doan = chiaDoan(await diemCat(tepVideo), dai);
    tienDo(`Chụp ${doan.length} khung hình`);
    for (const [k, [a, b]] of doan.entries()) await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', ((a + b) / 2).toFixed(2), '-i', tepVideo, '-frames:v', '1', '-vf', 'scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(ow-iw)/2:(oh-ih)/2:black', path.join(tam, `k${String(k + 1).padStart(2, '0')}.jpg`)]);
    const cot = 6, hang = Math.ceil(doan.length / cot), bang = path.join(tam, 'bang.jpg');
    await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', '1', '-i', path.join(tam, 'k%02d.jpg'), '-vf', `tile=${cot}x${hang}:padding=4:color=white`, '-frames:v', '1', '-q:v', '4', bang]);
    tienDo('Agent nhìn bảng khung và viết công thức');
    const loiNhac = `VIDEO MẪU: ${dai.toFixed(1)} giây, khổ ${v.width}x${v.height}, ${doan.length} cảnh.\nĐỘ DÀI TỪNG CẢNH (giây): ${doan.map(([a, b], i) => `${i + 1}:${(b - a).toFixed(1)}`).join(', ')}\n\nDANH SÁCH MẪU CẢNH: ${MAU_AI.map(([k]) => k).join('; ')}\nCÁCH KỂ: ${Object.entries(CACH_KE).map(([k, x]) => `${k} (${x.ten})`).join(', ')}\nNHẠC: ${Object.entries(NHAC).map(([k, x]) => `${k} (${x.ten})`).join(', ')}`;
    const r = KetAI.safeParse(rutJson(await goiAI(HE_THONG, loiNhac, [{ loai: 'image/jpeg', duLieu: (await fs.readFile(bang)).toString('base64') }], modelCua('nhin'))));
    if (!r.success) return { loi: ['Agent trả công thức sai dạng', ...r.error.issues.slice(0, 3).map(i => `${i.path.join('.')}: ${i.message}`)] };
    const x = r.data, goc = (GOC as readonly string[]).includes(x.goc) ? x.goc : 'kinhdoanh60', mau0 = CONG_THUC[goc];
    const nhip = x.nhip.map(n => { const mau = n.mau.filter(m => MAU_CANH[m]); const a = Math.max(1, Math.min(8, Math.round(n.so[0]))), b = Math.max(a, Math.min(8, Math.round(n.so[1]))); return { ten: n.ten, viec: n.viec, mau: mau.length ? mau : ['Một người dẫn chuyện'], so: [a, b] as [number, number] }; });
    const ct: CongThuc = { ten: x.ten, mo: x.mo, cachKe: CACH_KE[x.cachKe] ? x.cachKe : mau0.cachKe, giay: [Math.max(15, Math.round(dai * 0.85)), Math.round(dai * 1.15)], bc: mau0.bc, nhac: NHAC[x.nhac] ? x.nhac : mau0.nhac, goi: mau0.goi, doan: x.doan || mau0.doan, nhip, goc,
      rieng: { tuVideo: path.basename(tenGoc).slice(0, 120), tao: Date.now(), soCat: doan.length, giayMau: Math.round(dai * 10) / 10 } };
    if (!KHO.boiCanh[ct.bc]) ct.bc = Object.keys(KHO.boiCanh)[0];
    const ma = `rieng-${x.ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'ct'}-${randomBytes(2).toString('hex')}`;
    await fs.mkdir(THU_MUC_CT, { recursive: true }); await fs.writeFile(path.join(THU_MUC_CT, ma + '.json'), JSON.stringify(ct, null, 1)); await fs.copyFile(bang, path.join(THU_MUC_CT, ma + '.jpg'));
    dangKyCongThuc(ma, ct);
    return { ma, ct, nhanXet: x.nhanXet, soCat: doan.length };
  } finally { await fs.rm(tam, { recursive: true, force: true }); }
}
