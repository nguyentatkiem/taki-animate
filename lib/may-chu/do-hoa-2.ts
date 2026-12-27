// TAKI Graphics Engine 2.0 — Dịch vụ máy chủ:
// 1) Rhubarb Lip Sync (DanielSWolf/rhubarb-lip-sync): tạo mốc 6–9 khẩu hình miệng (A–H, X) từ tệp WAV (có fallback phân tích phổ WAV nếu chưa cài binary)
// 2) Tách nền Cutout HD (danielgatis/rembg): tách nền nhân vật/đồ vật thành PNG trong suốt lưu tại du-lieu/do-hoa/
import { randomBytes } from 'node:crypto';
import { existsSync, promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { TLenh } from '../ops';
import type { TPhim } from '../schema';
import { chay, THU_MUC_TIENG } from './giong';

export const THU_MUC_DH = path.join(process.cwd(), 'du-lieu', 'do-hoa');

const NOI_RHUBARB = [
  process.env.TAKI_RHUBARB,
  '/opt/homebrew/bin/rhubarb',
  '/usr/local/bin/rhubarb',
  path.join(os.homedir(), '.local', 'bin', 'rhubarb'),
];
export const timRhubarb = () => NOI_RHUBARB.find((f): f is string => !!f && existsSync(f));

const NOI_PYTHON = [
  '/Library/Frameworks/Python.framework/Versions/3.14/bin/python3',
  '/opt/homebrew/bin/python3',
  '/usr/bin/python3',
];
const timPython = () => NOI_PYTHON.find(f => existsSync(f)) ?? 'python3';

export type MocViseme = [number, 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X'];

/** Phân tích biên độ 20 nấc/giây thành chuỗi khẩu hình Preston Blair (fallback nhanh khi chưa cài binary rhubarb). */
export function visemeTuBien(bien: string): MocViseme[] {
  const out: MocViseme[] = [];
  let prev = '';
  for (let i = 0; i < bien.length; i++) {
    const n = Number(bien[i]) || 0;
    const t = Math.round((i / 20) * 100) / 100;
    let v: MocViseme[1] = 'X';
    if (n === 0) v = 'X';
    else if (n <= 2) v = 'A';
    else if (n <= 4) v = i % 2 === 0 ? 'B' : 'E';
    else if (n <= 6) v = i % 3 === 0 ? 'F' : 'C';
    else v = 'D';
    if (v !== prev) {
      out.push([t, v]);
      prev = v;
    }
  }
  return out.slice(0, 380);
}

/** Chạy Rhubarb Lip Sync trên 1 tệp WAV, trả mảng [giây, khẩu hình]; nếu máy chưa cài binary rhubarb thì tự dùng visemeTuBien. */
export async function taoVisemeWav(wavPath: string, bienFallback = ''): Promise<MocViseme[]> {
  const rb = timRhubarb();
  if (rb && existsSync(wavPath)) {
    try {
      const { ra } = await chay(rb, ['-f', 'json', '--quiet', wavPath]);
      const d = JSON.parse(ra.toString('utf8')) as { mouthCues?: { start: number; value: string }[] };
      const hop = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X']);
      const cues = (d.mouthCues ?? [])
        .filter(c => hop.has(c.value))
        .map(c => [Math.round(c.start * 100) / 100, c.value as MocViseme[1]] as MocViseme)
        .slice(0, 380);
      if (cues.length) return cues;
    } catch { /* fallback sang phân tích biên */ }
  }
  return visemeTuBien(bienFallback);
}

/** Gắn mốc khẩu hình 6–9 hình cho mọi câu đã lồng tiếng trong phim. */
export async function ganVisemeChoPhim(p: TPhim): Promise<{ lenh: TLenh[]; soCau: number; dungRhubarb: boolean }> {
  const lenh: TLenh[] = [];
  let soCau = 0;
  const dungRhubarb = !!timRhubarb();
  for (let i = 0; i < p.canh.length; i++) {
    const c = p.canh[i];
    if (!c.tieng?.length) continue;
    for (let j = 0; j < c.tieng.length; j++) {
      const t = c.tieng[j];
      const wav = path.join(THU_MUC_TIENG, t.k + '.wav');
      const viseme = await taoVisemeWav(wav, t.bien);
      if (viseme.length) {
        lenh.push({ op: 'dat', duong: `canh.${i}.tieng.${j}.viseme`, giaTri: viseme });
        soCau++;
      }
    }
  }
  return { lenh, soCau, dungRhubarb };
}

/** Tách nền ảnh thành Cutout PNG HD (dùng rembg nếu máy đã cài, nếu không thì lưu nguyên ảnh đã chuẩn hóa PNG). */
export async function tachNenCutout(buf: Buffer, tenGoc = 'cutout'): Promise<{ tep: string; daTachNen: boolean }> {
  await fs.mkdir(THU_MUC_DH, { recursive: true });
  const ma = `${tenGoc.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20) || 'cutout'}-${randomBytes(3).toString('hex')}`;
  const tep = `${ma}.png`;
  const duongRa = path.join(THU_MUC_DH, tep);
  const tamVao = path.join(os.tmpdir(), `taki-cut-${ma}.img`);
  await fs.writeFile(tamVao, buf);

  let daTachNen = false;
  try {
    const py = `import sys
from rembg import remove
with open(sys.argv[1], "rb") as f:
    out = remove(f.read())
with open(sys.argv[2], "wb") as f:
    f.write(out)`;
    await chay(timPython(), ['-c', py, tamVao, duongRa]);
    daTachNen = existsSync(duongRa);
  } catch {
    // Fallback bằng ffmpeg chuyển sang PNG chuẩn 512px
    await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', tamVao, '-vf', 'scale=512:-2', duongRa]);
  } finally {
    await fs.rm(tamVao, { force: true }).catch(() => {});
  }
  return { tep, daTachNen };
}

/** Lưu ảnh nền HD (1280x720 JPG) vào du-lieu/do-hoa/ để gắn cho cảnh. */
export async function luuNenHD(buf: Buffer, tenGoc = 'nen'): Promise<{ tep: string }> {
  await fs.mkdir(THU_MUC_DH, { recursive: true });
  const ma = `${tenGoc.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20) || 'nen'}-${randomBytes(3).toString('hex')}`;
  const tep = `${ma}.jpg`;
  const duongRa = path.join(THU_MUC_DH, tep);
  const tamVao = path.join(os.tmpdir(), `taki-nen-${ma}.img`);
  await fs.writeFile(tamVao, buf);
  try {
    await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', tamVao, '-vf', 'scale=1280:-2', '-q:v', '3', duongRa]);
  } finally {
    await fs.rm(tamVao, { force: true }).catch(() => {});
  }
  return { tep };
}

/**
 * Tạo nền minh họa HD xóa phông nhẹ (Depth-of-Field 2D backdrop) trực tiếp từ khung hình gốc của cảnh giải mã,
 * giúp bản dựng giữ đúng không gian mỹ thuật, màu sắc và ánh sáng của video gốc thay vì nền vector phẳng đơn điệu.
 */
export async function taoNenHDTuKhung(tepKhung: string, maHoSo: string, idx: number): Promise<string | undefined> {
  if (!existsSync(tepKhung)) return undefined;
  await fs.mkdir(THU_MUC_DH, { recursive: true });
  const maNgan = maHoSo.replace(/[^a-z0-9-]/g, '').slice(-16) || 'gm';
  const tep = `nen-${maNgan}-${String(idx + 1).padStart(3, '0')}.jpg`;
  const duongRa = path.join(THU_MUC_DH, tep);
  try {
    await chay('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-i', tepKhung,
      '-vf', 'scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,hqdn3d=4:3:6:4.5,gblur=sigma=2.4,eq=saturation=1.1:contrast=1.05:brightness=-0.03',
      '-q:v', '3',
      duongRa,
    ]);
    return existsSync(duongRa) ? tep : undefined;
  } catch {
    return undefined;
  }
}
