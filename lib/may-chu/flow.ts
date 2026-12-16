import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { FPS_CLIP } from '../flow';
import { chay } from './giong';

export const THU_MUC_CLIP = path.join(process.cwd(), 'du-lieu', 'clip');
export const MA_CLIP = /^[0-9a-f]{16}$/;
/** Nhập một clip MP4 (tải từ Flow): tách khung 15 hình mỗi giây cao 720 và tiếng mono 24 kHz. Cùng tệp nhập lại thì dùng bản đã tách. */
export async function nhapClip(buf: Buffer): Promise<{ ma: string; dai: number; so: number; tieng: boolean }> {
  const ma = createHash('sha256').update(buf).digest('hex').slice(0, 16), dir = path.join(THU_MUC_CLIP, ma), ghi = path.join(dir, 'clip.json');
  try { return JSON.parse(await fs.readFile(ghi, 'utf8')); } catch { /* tách mới */ }
  await fs.mkdir(dir, { recursive: true }); const vao = path.join(dir, 'goc.mp4'); await fs.writeFile(vao, buf);
  const thu = await chay('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', vao]);
  const tt = JSON.parse(thu.ra.toString() || '{}') as { format?: { duration?: string }; streams?: { codec_type: string }[] }, dai = Number(tt.format?.duration);
  if (!dai || !tt.streams?.some(s => s.codec_type === 'video')) { await fs.rm(dir, { recursive: true, force: true }); throw new Error('Tệp không phải video đọc được'); }
  if (dai > 20) { await fs.rm(dir, { recursive: true, force: true }); throw new Error('Clip dài quá 20 giây, cắt bớt rồi nhập lại'); }
  await chay('ffmpeg', ['-y', '-loglevel', 'error', '-i', vao, '-vf', `fps=${FPS_CLIP},scale=-2:720`, '-q:v', '4', path.join(dir, 'f%04d.jpg')]);
  const so = (await fs.readdir(dir)).filter(f => /^f\d{4}\.jpg$/.test(f)).length; if (!so) throw new Error('Không tách được khung hình');
  const coTieng = !!tt.streams?.some(s => s.codec_type === 'audio');
  if (coTieng) await chay('ffmpeg', ['-y', '-loglevel', 'error', '-i', vao, '-vn', '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', path.join(dir, 'tieng.wav')]);
  const kq = { ma, dai: Math.round(dai * 100) / 100, so, tieng: coTieng }; await fs.writeFile(ghi, JSON.stringify(kq)); await fs.rm(vao, { force: true }); return kq;
}
