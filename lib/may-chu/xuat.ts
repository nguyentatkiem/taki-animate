// Xuất MP4. Trình duyệt vẽ từng khung hình bằng đúng hàm veKhung của khung xem trước rồi gửi lên đây,
// máy chủ nén thành video bằng ffmpeg và ghép với bản trộn tiếng. Nhờ vậy xem thế nào thì xuất ra đúng thế.
import { spawn, type ChildProcess } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chay, doLufs, THU_MUC_TIENG, tronTieng } from './giong';
import { tongGiay, type TPhim } from '../schema';

export const THU_MUC_XUAT = path.join(process.cwd(), 'du-lieu', 'xuat');
interface Viec { p: ChildProcess; tam: string; loi: string; xong: Promise<number>; soKhung: number; fps: number; luc: number }
// Giữ việc đang xuất ở globalThis để bản dev của Next nạp lại mã không làm mất việc giữa chừng.
const kho: Map<string, Viec> = ((globalThis as unknown as { __takiXuat?: Map<string, Viec> }).__takiXuat ??= new Map());

export function moXuat(rong: number, cao: number, fps: number): string {
  for (const [k, v] of kho) if (Date.now() - v.luc > 3 * 60000) { v.p.kill('SIGKILL'); fs.unlink(v.tam).catch(() => {}); kho.delete(k); }
  const id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36), tam = path.join(os.tmpdir(), `taki-xuat-${id}.mp4`);
  // Ảnh JPEG gửi lên ở dải màu đầy đủ; đổi về dải màu chuẩn của video (bt709, dải hẹp) để màu không bị bạc trên điện thoại và mạng xã hội.
  const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-vf', `scale=${rong}:${cao}:in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-r', String(fps),
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', tam], { stdio: ['pipe', 'ignore', 'pipe'] });
  const v: Viec = { p, tam, loi: '', soKhung: 0, fps, luc: Date.now(), xong: new Promise(r => p.on('close', ma => r(ma ?? 1))) };
  p.stderr!.on('data', d => { v.loi = (v.loi + d).slice(-3000); }); p.stdin!.on('error', () => {}); kho.set(id, v); return id;
}
export async function themKhung(id: string, du: Buffer, soKhung: number): Promise<number> {
  const v = kho.get(id); if (!v) throw new Error('Không thấy việc xuất này, hãy xuất lại'); if (v.p.exitCode !== null) throw new Error('Bộ nén video đã dừng: ' + v.loi.trim());
  v.luc = Date.now(); v.soKhung += soKhung;
  await new Promise<void>((xong, hong) => v.p.stdin!.write(du, e => (e ? hong(e) : xong()))); return v.soKhung;
}
export async function huyXuat(id: string) { const v = kho.get(id); if (!v) return; v.p.kill('SIGKILL'); kho.delete(id); fs.unlink(v.tam).catch(() => {}); }
const tenTep = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'phim';
export interface KetQuaXuat { tep: string; dai: number; daiTieng: number; lufs: number | null; mb: number; rong: number; cao: number; fps: number; soKhung: number; coGiong: boolean; coNhac: boolean }
export async function dongXuat(id: string, p: TPhim): Promise<KetQuaXuat> {
  const v = kho.get(id); if (!v) throw new Error('Không thấy việc xuất này, hãy xuất lại');
  try {
    v.p.stdin!.end(); const ma = await v.xong; if (ma !== 0) throw new Error('Nén video lỗi: ' + v.loi.trim());
    const tron = await tronTieng(p); await fs.mkdir(THU_MUC_XUAT, { recursive: true });
    const d = new Date(), ten = `${tenTep(p.ten)}-${p.kho.replace(':', 'x')}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}.mp4`, ra = path.join(THU_MUC_XUAT, ten);
    await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', v.tam, '-i', path.join(THU_MUC_TIENG, tron.tep), '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-t', tongGiay(p).toFixed(3), '-movflags', '+faststart', ra]);
    const do_ = JSON.parse((await chay('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration,r_frame_rate', '-of', 'json', ra])).ra.toString()) as { streams: { codec_type: string; width?: number; height?: number; duration?: string }[] };
    const hinh = do_.streams.find(s => s.codec_type === 'video'), tieng = do_.streams.find(s => s.codec_type === 'audio');
    return { tep: ten, dai: Number(hinh?.duration ?? 0), daiTieng: Number(tieng?.duration ?? 0), lufs: tron.coGiong || tron.coNhac ? await doLufs(ra) : null, mb: Math.round((await fs.stat(ra)).size / 104857.6) / 10, rong: hinh?.width ?? 0, cao: hinh?.height ?? 0, fps: v.fps, soKhung: v.soKhung, coGiong: tron.coGiong, coNhac: tron.coNhac };
  } finally { kho.delete(id); fs.unlink(v.tam).catch(() => {}); }
}
