// Gọi Blender chạy nền dựng khung cho bản điện ảnh. Khung nào có rồi thì bỏ qua, nên dừng rồi chạy tiếp không mất công.
import { spawn } from 'node:child_process';
import { existsSync, promises as fs, readdirSync } from 'node:fs';
import path from 'node:path';
import type { BanDA } from '../dien-anh';
import { bam } from './phim-dai';
const GOC = path.join(process.cwd(), 'dien-anh'), NOI = ['/Applications/Blender.app/Contents/MacOS/Blender', '/usr/bin/blender', '/usr/local/bin/blender', '/opt/homebrew/bin/blender'];
export const coBlender = (): string | null => [process.env.BLENDER, ...NOI].find(x => !!x && existsSync(x)) ?? null;
/** Đổi mã dựng hình thì mã này đổi theo, khung cũ không bị dùng lẫn. */
export async function maCongCu() { const ds = readdirSync(GOC).filter(f => f.endsWith('.py')).sort(); return bam(await Promise.all(ds.map(f => fs.readFile(path.join(GOC, f), 'utf8')))); }
/** Dựng đủ khung, trả về số khung mới dựng. Cảnh phòng và cảnh trong cơ thể chạy song song thành hai tiến trình. */
export async function dungKhung(ban: BanDA, ra: string, daHuy: () => boolean, tien: (xong: number, tong: number) => void): Promise<number> {
  const may = coBlender(); if (!may) throw new Error('Máy này chưa có Blender'); await fs.mkdir(ra, { recursive: true }); const tep = path.join(ra, 'ban.json'); await fs.writeFile(tep, JSON.stringify(ban));
  const tong = Math.round(ban.giay * ban.fps), du = () => readdirSync(ra).filter(f => /^\d{5}\.jpg$/.test(f)).length, truoc = du(); if (truoc >= tong) return 0;
  const noi = [...new Set(ban.cu.map(c => (c.noi === 'phong' ? 'phong' : 'trong')))], dem = noi.map(() => [0, 0]), con: ReturnType<typeof spawn>[] = [];
  const canh = setInterval(() => { if (daHuy()) con.forEach(c => c.kill('SIGKILL')); }, 500);
  try {
    await Promise.all(noi.map((n, i) => new Promise<void>((xong, hong) => {
      const c = spawn(may, ['-b', '--factory-startup', '--python-exit-code', '3', '-P', path.join(GOC, 'quay.py'), '--', tep, ra, n, '1080'], { stdio: ['ignore', 'pipe', 'pipe'] }); con.push(c); let loi = '', do_ = '';
      c.stdout!.on('data', b => { const s = (do_ + b).split('\n'); do_ = s.pop() ?? ''; for (const l of s) { const m = l.match(/^TIEN (\d+) (\d+)/); if (m) { dem[i] = [Number(m[1]), Number(m[2])]; if (dem.every(x => x[1])) tien(dem[0][0] + (dem[1]?.[0] ?? 0), dem[0][1] + (dem[1]?.[1] ?? 0)); } } });
      c.stderr!.on('data', b => { loi = (loi + b).slice(-2000); }); c.on('error', hong);
      c.on('close', ma => { if (ma === 0) return xong(); con.forEach(x => x.kill('SIGKILL')); hong(new Error(daHuy() ? 'Bạn đã dừng' : `Blender dừng giữa chừng: ${loi.trim().split('\n').pop() || `mã ${ma}`}`)); });
    })));
  } finally { clearInterval(canh); }
  const sau = du(); if (sau < tong) throw new Error(`Thiếu ${tong - sau} khung, bấm Chạy tiếp để dựng bù`); return sau - truoc;
}
