// Kiểm máy trước khi cài cho người dùng mới: npm run kiem-may. Chỉ đọc, không cài, không tải gì.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const kq = [];
const thu = (ten, lam, goiY) => { try { const r = lam(); kq.push([r === false ? 'THIẾU' : 'ĐẠT', ten, r === false ? goiY : r || '']); } catch (e) { kq.push(['THIẾU', ten, goiY + ' (' + String(e.message).split('\n')[0] + ')']); } };
const chay = (l, ts) => execFileSync(l, ts, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

thu('Node 20 trở lên', () => { const m = Number(process.versions.node.split('.')[0]); return m >= 20 ? 'v' + process.versions.node : false; }, 'Cài Node 20 hoặc mới hơn');
thu('ffmpeg', () => chay('ffmpeg', ['-version']).split('\n')[0], 'Cài ffmpeg (brew install ffmpeg)');
thu('ffprobe', () => chay('ffprobe', ['-version']).split('\n')[0].slice(0, 40), 'Đi kèm ffmpeg');
thu('Trình duyệt quay phim (chrome-headless-shell)', () => { const g = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'); const co = existsSync(g) && readdirSync(g).some(f => f.startsWith('chromium_headless_shell')); return co ? 'có trong ' + g : false; }, 'npx playwright install chromium-headless-shell');
thu('Thư viện đã cài (node_modules)', () => existsSync('node_modules/next') && existsSync('node_modules/three') ? 'đủ' : false, 'npm install');
thu('Giọng đọc VieNeu', () => { const d = process.env.TAKI_VIENEU_THU_MUC || path.join(os.homedir(), 'projects', 'VieNeu-TTS'); return existsSync(d) ? d : false; }, 'Không bắt buộc: thiếu thì dùng giọng Linh của macOS');
thu('Giọng Linh của macOS', () => chay('say', ['-v', '?']).includes('Linh') ? 'có' : false, 'Cài giọng Linh trong Cài đặt hệ thống > Trợ năng > Nội dung được đọc');
thu('Soát lời mlx_whisper', () => { chay('which', [process.env.TAKI_WHISPER || 'mlx_whisper']); return 'có'; }, 'Không bắt buộc: thiếu thì bỏ bước soát lời');
thu('AI qua gói Claude (Claude Code đã đăng nhập)', () => { chay('which', ['claude']); return 'có lệnh claude'; }, 'Cài Claude Code và đăng nhập, hoặc điền ANTHROPIC_API_KEY vào .env');
thu('Tệp .env', () => existsSync('.env') ? 'có' : false, 'Chép .env.example thành .env (để trống vẫn chạy bằng gói Claude)');

const rong = Math.max(...kq.map(k => k[1].length));
for (const [tt, ten, ghi] of kq) console.log(`${tt === 'ĐẠT' ? ' ĐẠT ' : 'THIẾU'}  ${ten.padEnd(rong)}  ${ghi}`);
const thieu = kq.filter(k => k[0] !== 'ĐẠT' && !/Không bắt buộc/.test(k[2]));
console.log(thieu.length ? `\nCòn ${thieu.length} mục bắt buộc chưa đạt.` : '\nMáy đủ điều kiện chạy TAKI Animate.');
process.exitCode = thieu.length ? 1 : 0;
