import { describe, expect, it } from 'vitest';
import { daDoiLoi } from '../lib/may-chu/chinh';
import { kiemPhim, type TPhim } from '../lib/schema';
import mau from '../du-lieu/phim/phim-mau.json';

const p = kiemPhim(mau); if (!p.ok) throw new Error('phim mẫu lỗi');
const goc = p.phim as TPhim;
describe('chỉnh bằng lời', () => {
  it('không đổi lời: đổi tay, máy quay thì không cần lồng lại', () => {
    const b = structuredClone(goc); b.canh[0].cam = 'Đẩy vào'; expect(daDoiLoi(goc, b)).toBe(false);
  });
  it('đổi chữ một câu, đổi người nói hay thêm cảnh thì phải lồng lại', () => {
    const a = structuredClone(goc); a.canh[0].loi[0][2] = a.canh[0].loi[0][2] + ' nhé'; expect(daDoiLoi(goc, a)).toBe(true);
    const c = structuredClone(goc); c.canh.push(structuredClone(c.canh[0])); expect(daDoiLoi(goc, c)).toBe(true);
  });
  it('đổi giọng điệu (cột giữa) cũng phải đọc lại', () => {
    const d = structuredClone(goc); d.canh[0].loi[0][1] = d.canh[0].loi[0][1] === 'vui vẻ' ? 'điềm đạm' : 'vui vẻ'; expect(daDoiLoi(goc, d)).toBe(true);
  });
});
