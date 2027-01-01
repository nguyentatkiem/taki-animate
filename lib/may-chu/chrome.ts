// Tìm trình duyệt không giao diện (chrome-headless-shell của playwright) để dựng hình và chụp ảnh không cần mở cửa sổ.
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

export function timChrome(): string | undefined {
  if (process.env.TAKI_CHROME && existsSync(process.env.TAKI_CHROME)) return process.env.TAKI_CHROME;
  const goc = path.join(process.env.HOME ?? '', 'Library', 'Caches', 'ms-playwright');
  try { for (const d of readdirSync(goc).filter(x => x.startsWith('chromium_headless_shell')).sort().reverse()) { for (const s of ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell-mac-x64']) { const f = path.join(goc, d, s, 'chrome-headless-shell'); if (existsSync(f)) return f; } } } catch { /* không có */ }
  return undefined;
}
/** Tham số mở trình duyệt để quay phim: tắt tiếng, bật WebGL bằng card hình của máy cho phim 3D. */
export const THAM_SO_QUAY = ['--mute-audio', '--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'];
