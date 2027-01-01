// Dấu của bộ vẽ 3D, tính từ chính nội dung các tệp vẽ. Sửa một dòng mã vẽ là ảnh và đoạn phim cũ tự hết hạn, không trông vào việc nhớ đổi số phiên bản.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { BAN_VE_3D } from '../ba-chieu/ten';
let luu = { khi: '', dau: '' };
export function dauBoVe(goc = path.join(process.cwd(), 'lib', 'ba-chieu')): string {
  try {
    const ds = readdirSync(goc).filter(f => f.endsWith('.ts')).sort(), khi = goc + ds.map(f => { const s = statSync(path.join(goc, f)); return `${f}:${s.mtimeMs}:${s.size}`; }).join();
    if (luu.khi !== khi) { const h = createHash('sha1'); for (const f of ds) h.update(f).update(readFileSync(path.join(goc, f))); luu = { khi, dau: h.digest('hex').slice(0, 12) }; }
    return luu.dau;
  } catch { return `so-${BAN_VE_3D}`; } // bản đóng gói không kèm mã nguồn
}
