// Nơi lưu bản xuất: thư mục gốc du-lieu/xuat, cộng một thư mục bạn chọn (trong thư mục nhà) để chép bản xong ra cho dễ tìm.
import { execFile } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { THU_MUC_XUAT } from './xuat';

const TEP = path.join(process.cwd(), 'du-lieu', 'noi-luu.json');
export const MAC_DINH_CHEP = path.join(os.homedir(), 'Movies', 'TAKI Animate');

/** Chỉ nhận đường dẫn tuyệt đối nằm trong thư mục nhà của máy, để giao diện web không ghi ra chỗ lạ. */
export function duongHopLe(s: unknown): string | null {
  if (typeof s !== 'string' || !s.trim()) return null;
  const d = path.resolve(s.trim().replace(/^~(?=\/|$)/, os.homedir())), nha = os.homedir();
  return d === nha || d.startsWith(nha + path.sep) ? d : null;
}
export async function docNoiLuu(): Promise<string> { try { return duongHopLe(JSON.parse(await fs.readFile(TEP, 'utf8')).chep) ?? MAC_DINH_CHEP; } catch { return MAC_DINH_CHEP; } }
export async function datNoiLuu(s: unknown): Promise<string> {
  const d = duongHopLe(s); if (!d) throw new Error('Thư mục phải nằm trong thư mục nhà của máy (bắt đầu bằng ~/ hoặc ' + os.homedir() + ')');
  await fs.mkdir(d, { recursive: true }); await fs.mkdir(path.dirname(TEP), { recursive: true }); await fs.writeFile(TEP, JSON.stringify({ chep: d })); return d;
}
/** Dung lượng còn trống (GB) của ổ chứa thư mục. */
export async function conTrong(d: string): Promise<number | null> { try { let x = d; while (x !== path.dirname(x)) { try { await fs.access(x); break; } catch { x = path.dirname(x); } } const s = await fs.statfs(x); return Math.round((s.bavail * s.bsize) / 1e8) / 10; } catch { return null; } }
export async function thongTinNoiLuu() { const chep = await docNoiLuu(); return { goc: THU_MUC_XUAT, chep, trongGB: await conTrong(chep), trongGocGB: await conTrong(THU_MUC_XUAT) }; }
export async function chepRa(tep: string): Promise<string> {
  if (!/^[a-z0-9-]{1,90}\.mp4$/.test(tep)) throw new Error('Tên tệp không hợp lệ');
  const d = await docNoiLuu(); await fs.mkdir(d, { recursive: true }); const dich = path.join(d, tep); await fs.copyFile(path.join(THU_MUC_XUAT, tep), dich); return dich;
}
/** Mở thư mục trong Finder trên máy đang chạy xưởng. */
export function moThuMuc(d: string): Promise<void> { return new Promise((ok, loi) => execFile('open', [d], e => (e ? loi(e) : ok()))); }
