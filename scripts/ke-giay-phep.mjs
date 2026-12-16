// Kê giấy phép mọi thứ đi kèm bản cài: thư viện npm đang dùng (đọc từ node_modules), nhạc, tiếng động, phông chữ, ảnh thật đã tải.
// npm run giay-phep -> in ra màn hình và ghi du-lieu/GIAY-PHEP-TONG.md. Chỉ đọc, không tải gì.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const goc = JSON.parse(readFileSync('package.json', 'utf8')), dong = [];
const doc = ten => { try { return JSON.parse(readFileSync(path.join('node_modules', ten, 'package.json'), 'utf8')); } catch { return null; } };
const gp = p => (typeof p?.license === 'string' ? p.license : p?.license?.type) ?? (Array.isArray(p?.licenses) ? p.licenses.map(l => l.type).join(' / ') : 'KHÔNG GHI');
// Đi cả cây phụ thuộc chạy thật (dependencies, không tính devDependencies).
const da = new Map(), hang = Object.keys(goc.dependencies ?? {});
while (hang.length) { const t = hang.shift(); if (da.has(t)) continue; const p = doc(t); if (!p) continue; da.set(t, { v: p.version, gp: gp(p) }); hang.push(...Object.keys(p.dependencies ?? {})); }
const nhom = new Map(); for (const [t, x] of da) { const k = x.gp; nhom.set(k, [...(nhom.get(k) ?? []), `${t}@${x.v}`]); }
const CAN_XEM = /GPL|AGPL|SSPL|BUSL|CC-BY-NC|KHÔNG GHI|SEE LICENSE|UNLICENSED|Commercial/i;
dong.push('# Giấy phép các thành phần đi kèm TAKI Animate', '', `Lập tự động bằng scripts/ke-giay-phep.mjs ngày ${new Date().toLocaleDateString('vi-VN')}. Đây là bản kê để soát, không phải ý kiến pháp lý.`, '');
dong.push(`## Thư viện npm chạy thật: ${da.size} gói`, '');
for (const [k, ds] of [...nhom].sort((a, b) => b[1].length - a[1].length)) dong.push(`- ${CAN_XEM.test(k) ? '**CẦN XEM** ' : ''}${k}: ${ds.length} gói${CAN_XEM.test(k) || ds.length <= 3 ? ' (' + ds.join(', ') + ')' : ''}`);
const tepGP = [['Nhạc nền', 'du-lieu/nhac/LICENSES.txt'], ['Tiếng động', 'du-lieu/tieng-dong/GIAY-PHEP.txt']];
for (const [ten, tep] of tepGP) dong.push('', `## ${ten}`, '', existsSync(tep) ? readFileSync(tep, 'utf8').split('\n').slice(0, 3).join(' ').trim() + ` (chi tiết: ${tep})` : '**CẦN XEM** chưa có tệp giấy phép ' + tep);
dong.push('', '## Phông chữ', '', ...Object.keys(goc.dependencies ?? {}).filter(t => t.startsWith('@fontsource/')).map(t => `- ${t}: ${gp(doc(t))}`));
const anh = 'du-lieu/anh'; let soAnh = 0, thieuAnh = 0; const loai = new Map();
if (existsSync(anh)) for (const f of readdirSync(anh).filter(f => /\.(jpg|png)$/.test(f))) { soAnh++; try { const m = JSON.parse(readFileSync(path.join(anh, f + '.json'), 'utf8')); loai.set(m.giayPhep, (loai.get(m.giayPhep) ?? 0) + 1); } catch { thieuAnh++; } }
dong.push('', `## Ảnh thật đã tải: ${soAnh} ảnh`, '', ...[...loai].map(([k, n]) => `- ${k}: ${n} ảnh${/^CC.?BY/i.test(k) ? ' (phải ghi công tác giả trên phim)' : ' (không bắt buộc ghi công)'}`), ...(thieuAnh ? [`- **CẦN XEM** ${thieuAnh} ảnh không có tệp ghi giấy phép`] : []));
dong.push('', '## Ngoài bản cài, phải tự xác nhận', '', '- Giọng đọc VieNeu-TTS: mã nguồn ghi Apache 2.0. Giấy phép trọng số mô hình và quyền giọng của 24 giọng mẫu chưa có trên máy để đối chiếu.', '- Gói Claude: phần mềm gọi AI bằng tài khoản Claude của người dùng trên máy họ. Bán cho người khác thì mỗi người dùng tài khoản hoặc khóa API của chính họ.', '- Google Flow (Nhân vật Flow): clip do người dùng tự tạo trên tài khoản Google của họ, theo điều khoản của Google.');
const ra = dong.join('\n') + '\n'; writeFileSync('du-lieu/GIAY-PHEP-TONG.md', ra); console.log(ra);
