// Đo tiêu chí Lô 7: tạo nhân vật từ nhiều ảnh qua đúng luồng "Tạo từ ảnh" của Studio, đọc điểm cổng chấm thang 10.
// Chạy: node scripts/do-nhan-vat-tu-anh.mjs <thư mục ảnh> [tệp kết quả]. Studio phải đang chạy ở cổng 4200.
// Lưu ý: luồng này thêm diễn viên vào bản làm việc; nên sao lưu du-lieu/phim/ban-lam-viec.json trước.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const thuMuc = process.argv[2], ra = process.argv[3] ?? 'ket-qua-nhan-vat-tu-anh.json';
const anh = fs.readdirSync(thuMuc).filter(f => /^\d+\.(jpe?g|png)$/i.test(f)).sort().map(f => path.join(thuMuc, f));
const goc = path.join(process.env.HOME, 'Library/Caches/ms-playwright');
const exe = fs.readdirSync(goc).filter(d => d.startsWith('chromium_headless_shell')).sort().reverse().map(d => path.join(goc, d, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find(f => fs.existsSync(f));
const tr = await chromium.launch({ executablePath: exe, args: ['--mute-audio'] });
const trang = await tr.newPage({ viewport: { width: 1440, height: 900 } });
await trang.goto('http://localhost:4200', { waitUntil: 'networkidle', timeout: 120000 });
const truoc = (await trang.evaluate(() => fetch('/api/phim?ma=ban-lam-viec').then(r => r.json()))).phim?.dienVien?.map(d => d.id) ?? [];
await trang.locator('.ray .muc', { hasText: 'Diễn viên' }).click();
const o = trang.locator('label:has-text("Tạo từ ảnh") input[type=file]');
await o.waitFor({ state: 'attached', timeout: 30000 });
const t0 = Date.now(); await o.setInputFiles(anh);
await trang.waitForSelector('label.nut.tat:has-text("Tạo từ ảnh")', { timeout: 30000 }).catch(() => {});
await trang.waitForSelector('label.nut:not(.tat):has-text("Tạo từ ảnh")', { timeout: 40 * 60000 });
await new Promise(r => setTimeout(r, 4000)); // chờ bản làm việc lưu xong
const p = (await trang.evaluate(() => fetch('/api/phim?ma=ban-lam-viec').then(r => r.json()))).phim;
const moi = p.dienVien.filter(d => !truoc.includes(d.id));
await trang.screenshot({ path: ra.replace(/\.json$/, '.png') });
const kq = { giay: Math.round((Date.now() - t0) / 1000), soAnh: anh.length, soVai: moi.length, dat: moi.filter(d => (d.diem ?? 0) >= 6).length, vai: moi.map(d => ({ id: d.id, ten: d.ten, diem: d.diem, bang: d.bang })) };
fs.writeFileSync(ra, JSON.stringify(kq, null, 1)); console.log(JSON.stringify({ ...kq, vai: kq.vai.map(v => `${v.ten}: ${v.diem}`) }, null, 1));
await tr.close();
