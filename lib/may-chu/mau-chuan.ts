// Video mẫu chuẩn: người dùng nạp video tốt nhất cùng loại và đặt điểm cho nó. Phần mềm tách bảng ảnh, ảnh 3 giây đầu,
// lời (Whisper) để giám khảo cả phim dùng làm mốc so. Video mẫu chỉ dùng để chấm, không chép nội dung vào phim.
import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';
import { chay, doLufs } from './giong';
import { ngheTep, timWhisper } from './nghe-lai';
import { chamPhim, dsMauChuan, THU_MUC_MAU, type MauChuan } from './cham-phim';
import { goiAI } from '../ai';
import { modelCua } from './cau-hinh';
import { kiemPhim } from '../schema';

const ffmpeg = (ts: string[]) => chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...ts]);
async function doDai(tep: string): Promise<number> {
  const r = await chay('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', tep]); return Number(r.ra.toString().trim()) || 0;
}
export interface ThongTinMau { ten: string; loai: string; diem: number; lyDo?: string }
/** Nạp một video mẫu (tệp mp4 đã ghi sẵn trên máy). Trả hồ sơ mẫu đã lưu. */
export async function napMauChuan(video: Buffer, tt: ThongTinMau): Promise<MauChuan> {
  const id = 'm' + Date.now().toString(36), dir = path.join(THU_MUC_MAU(), id); await fs.mkdir(dir, { recursive: true });
  const tep = path.join(dir, 'video.mp4'); await fs.writeFile(tep, video);
  const dai = await doDai(tep); if (dai < 3) { await fs.rm(dir, { recursive: true, force: true }); throw new Error('Không đọc được video hoặc video ngắn hơn 3 giây'); }
  // Bảng ảnh: khoảng 20 khung trải đều, 4 cột. Ảnh 3 giây đầu: 4 khung ở 0,3 / 1 / 2 / 3 giây.
  const buoc = Math.max(1, dai / 20), soKhung = Math.ceil(dai / buoc), hang = Math.ceil(soKhung / 4);
  await ffmpeg(['-i', tep, '-vf', `fps=1/${buoc.toFixed(3)},scale=400:-2,tile=4x${hang}:padding=4:color=0x111111`, '-frames:v', '1', '-q:v', '4', path.join(dir, 'bang.jpg')]);
  const moc = [0.3, 1, 2, 3].filter(t => t < dai), le = moc.map((_, k) => path.join(dir, `dau-${k}.jpg`));
  for (const [k, t] of moc.entries()) await ffmpeg(['-ss', String(t), '-i', tep, '-frames:v', '1', '-vf', 'scale=400:-2', '-q:v', '4', le[k]]).catch(() => null);
  const co = le.filter(f => existsSync(f));
  if (co.length) await ffmpeg([...co.flatMap(f => ['-i', f]), '-filter_complex', co.length > 1 ? `${co.map((_, k) => `[${k}]`).join('')}hstack=${co.length}` : 'null', '-q:v', '4', path.join(dir, 'dau.jpg')]).catch(() => null);
  await Promise.all(le.map(f => fs.rm(f, { force: true })));
  let loi = '';
  if (timWhisper()) { const wav = path.join(dir, 'tieng.wav'); await ffmpeg(['-i', tep, '-vn', '-ac', '1', '-ar', '16000', wav]).catch(() => null); if (existsSync(wav)) { loi = (await ngheTep(wav).catch(() => ({ chu: '' }))).chu; await fs.rm(wav, { force: true }); } }
  const lufs = await doLufs(tep).catch(() => null);
  const m: MauChuan & { lufs: number | null } = { id, ten: tt.ten.slice(0, 120) || 'Video mẫu', loai: tt.loai || 'chung', diem: Math.max(60, Math.min(100, Math.round(tt.diem) || 92)), lyDo: (tt.lyDo ?? '').slice(0, 300), loi: loi.slice(0, 4000), dai: Math.round(dai * 10) / 10, bang: 'bang.jpg', ...(existsSync(path.join(dir, 'dau.jpg')) ? { dau: 'dau.jpg' } : {}), tao: Date.now(), lufs };
  await fs.writeFile(path.join(dir, 'ghi.json'), JSON.stringify(m, null, 1)); return m;
}
export async function xoaMauChuan(id: string) { if (!/^m[a-z0-9]{4,16}$/.test(id)) throw new Error('Mã mẫu không hợp lệ'); await fs.rm(path.join(THU_MUC_MAU(), id), { recursive: true, force: true }); }
/**
 * Hiệu chỉnh giám khảo: cho giám khảo chấm chính các video mẫu (không kèm mẫu làm mốc), so với điểm người dùng đặt.
 * Lệch nhiều nghĩa là giám khảo đang chấm dễ hoặc khắt khe sai, cần xem lại thang trước khi tin điểm 90.
 */
export async function hieuChinh(): Promise<{ id: string; ten: string; nguoi: number; giamKhao: number; lech: number }[]> {
  const ds = dsMauChuan(), ra: { id: string; ten: string; nguoi: number; giamKhao: number; lech: number }[] = [];
  const phimGia = kiemPhim({ ten: 'mẫu', canh: [{ ten: 'Cảnh', dai: 5, bc: 'shop', nv: [], loi: [] }], dienVien: [] });
  for (const m of ds) {
    const dir = path.join(THU_MUC_MAU(), m.id);
    if (!phimGia.ok) break;
    // Video mẫu không có tệp phim: dùng lời Whisper nghe được thay dòng thời gian. Phần máy đo lấy trọn điểm vì mẫu đã được người dùng duyệt.
    const k = await chamPhim(goiAI, { p: { ...phimGia.phim, ten: m.ten }, bang: path.join(dir, m.bang), dau: m.dau ? path.join(dir, m.dau) : undefined, may: { daDang: 7, tieng: 15, that: 5, ghi: [] }, loai: m.loai, model: modelCua('cham'), khongMau: true, loiThay: m.loi.slice(0, 3000) || '(không nghe được lời)' });
    const g = { ...m, giamKhao: { tong: k.tong, luc: Date.now() } }; await fs.writeFile(path.join(dir, 'ghi.json'), JSON.stringify(g, null, 1));
    ra.push({ id: m.id, ten: m.ten, nguoi: m.diem, giamKhao: k.tong, lech: k.tong - m.diem });
  }
  return ra;
}
