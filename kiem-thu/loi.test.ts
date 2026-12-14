import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kiemPhim, tongGiay, type TPhim } from '../lib/schema';
import { apLenh } from '../lib/ops';
import { soat } from '../lib/soat';
import { phanTich } from '../lib/engine/svg';
import { hinhVai } from '../lib/engine/nhanvat';
import { trangThai } from '../lib/engine/khung';
import { rutJson } from '../lib/ai';

const tho = JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8'));
const mau = (): TPhim => { const k = kiemPhim(structuredClone(tho)); if (!k.ok) throw new Error(k.loi.join('; ')); return k.phim; };

describe('cấu trúc phim', () => {
  it('phim mẫu hợp lệ, 12 cảnh', () => { const p = mau(); expect(p.canh.length).toBe(12); expect(tongGiay(p)).toBeGreaterThan(50); });
  it('từ chối bối cảnh không có trong kho', () => { const p = structuredClone(tho); p.canh[0].bc = 'sao-hoa'; const k = kiemPhim(p); expect(k.ok).toBe(false); if (!k.ok) expect(k.loi[0]).toContain('canh.0.bc'); });
  it('từ chối vai không có trong đoàn', () => { const p = structuredClone(tho); p.canh[1].nv[0].id = 'nguoi-la'; expect(kiemPhim(p).ok).toBe(false); });
  it('từ chối người nói không có trong đoàn', () => { const p = structuredClone(tho); p.canh[1].loi[0][0] = 'ai-do'; expect(kiemPhim(p).ok).toBe(false); });
  it('từ chối cảnh quá 3 vai', () => { const p = structuredClone(tho); p.canh[0].nv = Array(4).fill(p.canh[0].nv[0]); expect(kiemPhim(p).ok).toBe(false); });
});
describe('lệnh sửa', () => {
  it('đặt, chèn, xóa đều qua kiểm', () => {
    const p = mau(), k = apLenh(p, [{ op: 'dat', duong: 'canh.2.nv.0.mat', giaTri: 'cuoi' }, { op: 'chen', duong: 'canh.2.dv', giaTri: { id: 'den', x: 0.6, y: 0.4, s: 1 } }, { op: 'xoa', duong: 'canh.11' }]);
    expect(k.ok).toBe(true); if (k.ok) { expect(k.phim.canh[2].nv[0].mat).toBe('cuoi'); expect(k.phim.canh[2].dv.at(-1)?.id).toBe('den'); expect(k.phim.canh.length).toBe(11); }
    expect(p.canh.length).toBe(12);
  });
  it('lệnh sai làm hỏng phim thì bỏ cả loạt', () => { const k = apLenh(mau(), [{ op: 'dat', duong: 'canh.0.ten', giaTri: 'Mới' }, { op: 'dat', duong: 'canh.0.nv.0.mat', giaTri: 'khoc-nhe' }]); expect(k.ok).toBe(false); });
  it('chặn đường nguy hiểm và đường không tồn tại', () => { expect(apLenh(mau(), [{ op: 'dat', duong: '__proto__.x', giaTri: 1 }]).ok).toBe(false); expect(apLenh(mau(), [{ op: 'xoa', duong: 'canh.99' }]).ok).toBe(false); });
});
describe('agent soát', () => {
  it('thấy lỗi ở phim mẫu và sửa hết được', () => {
    let p = mau(); const dau = soat(p).length; expect(dau).toBeGreaterThan(0);
    for (let v = 0; v < 10 && soat(p).length; v++) { const k = apLenh(p, soat(p)[0].sua); expect(k.ok).toBe(true); if (k.ok) p = k.phim; }
    expect(soat(p).length).toBe(0);
  });
  it('bắt cảnh đọc không kịp', () => { const k = apLenh(mau(), [{ op: 'dat', duong: 'canh.0.dai', giaTri: 1.5 }]); expect(k.ok && soat(k.phim).some(d => d.canh === 0 && d.moTa.includes('không kịp'))).toBe(true); });
});
describe('bộ vẽ', () => {
  it('đọc được hình nhân vật có nhóm lồng nhau', () => { const p = mau(), n = phanTich(hinhVai(p.dienVien[0], 'chibi', { x: 0.5, mat: 'cuoi', tay: 'gio', h: -1 }, null).ve); expect(n.length).toBe(2); expect(n[1].tag).toBe('g'); expect(n[1].con.length).toBeGreaterThan(5); });
  it('tính đúng cảnh và câu theo giây', () => { const p = mau(); expect(trangThai(p, 0).i).toBe(0); const s = trangThai(p, p.canh[0].dai + 0.1); expect(s.i).toBe(1); expect(trangThai(p, 9999).i).toBe(11); });
});
describe('đọc trả lời AI', () => {
  it('rút JSON kể cả khi có rào mã', () => { expect(rutJson('```json\n{"tra":"ok","lenh":[]}\n```')).toEqual({ tra: 'ok', lenh: [] }); });
  it('chỉ lấy đối tượng đầu khi AI viết thêm phía sau', () => { expect(rutJson('{"a":"x } y","b":{"c":1}}\n\n{"thua":true} xong')).toEqual({ a: 'x } y', b: { c: 1 } }); expect(() => rutJson('{"a":1')).toThrow(); });
  it('báo lỗi khi không có JSON', () => { expect(() => rutJson('xin lỗi')).toThrow(); });
});
