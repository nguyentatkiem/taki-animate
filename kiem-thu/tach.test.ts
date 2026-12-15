import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tachCanh } from '../lib/tach';
import { apLenh } from '../lib/ops';
import { kiemPhim } from '../lib/schema';
import { chuongCua } from '../lib/chuong';

const k = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8'))); if (!k.ok) throw new Error();
const mau = k.phim;
describe('tách cảnh và chương', () => {
  it('tách cảnh hai câu làm hai cảnh, giữ đủ lời, phim vẫn hợp lệ', () => {
    const i = mau.canh.findIndex(c => c.loi.length >= 2 && c.dai >= 4); expect(i).toBeGreaterThanOrEqual(0);
    const c = mau.canh[i], r = tachCanh(mau, i, c.dai / 2); if ('loi' in r) throw new Error(r.loi);
    const k2 = apLenh(mau, r.lenh); expect(k2.ok).toBe(true); if (!k2.ok) return;
    expect(k2.phim.canh).toHaveLength(mau.canh.length + 1);
    expect([...k2.phim.canh[i].loi, ...k2.phim.canh[i + 1].loi]).toEqual(c.loi);
    expect(k2.phim.canh[i + 1].ten).toContain('(tiếp)');
  });
  it('không tách sát mép hoặc cảnh một câu', () => {
    const i = mau.canh.findIndex(c => c.loi.length >= 2);
    expect('loi' in tachCanh(mau, i, 0.5)).toBe(true);
    const mot = mau.canh.findIndex(c => c.loi.length === 1 && c.dai >= 4); if (mot >= 0) expect('loi' in tachCanh(mau, mot, 2)).toBe(true);
  });
  it('chương theo cảnh Thẻ chương', () => {
    expect(chuongCua(mau, 0)).toBeNull();
    const p = { ...mau, canh: mau.canh.map((c, j) => j === 3 ? { ...c, mau: 'Thẻ chương', ten: 'Phần hai' } : c) };
    expect(chuongCua(p, 1)).toMatchObject({ so: 0, tu: 0, den: 2 }); expect(chuongCua(p, 5)).toMatchObject({ so: 1, ten: 'Phần hai', tu: 3, den: p.canh.length - 1 });
  });
});
