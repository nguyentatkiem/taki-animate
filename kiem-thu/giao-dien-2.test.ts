import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kiemPhim } from '../lib/schema';
import { doMo } from '../lib/engine/khung';
import { daiToiThieu, hutMep } from '../lib/tach';

const k = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8'))); if (!k.ok) throw new Error();
const mau = k.phim;
describe('timeline và hiệu ứng mở', () => {
  it('hút mép bắt vào nửa giây, không ngắn hơn tiếng đã lồng', () => {
    const c = { ...mau.canh[0], tieng: [{ k: '0123456789abcdef', bd: 0.2, dai: 3.05, bien: '' }], loi: mau.canh[0].loi.slice(0, 1) };
    expect(daiToiThieu(c)).toBe(3.4); expect(hutMep(3.5, c)).toBe(3.4); expect(hutMep(5.2, c)).toBe(5); expect(hutMep(1, c)).toBe(3.4);
    expect(hutMep(2.3, { ...c, tieng: undefined })).toBe(2.5); expect(hutMep(0.4, { ...c, tieng: undefined })).toBe(1.5);
  });
  it('hiệu ứng mở chỉ chạy khi bật, đen ở đầu và cuối', () => {
    expect(doMo(mau, 0)).toBe(0);
    const p = { ...mau, moMo: true }, tong = p.canh.reduce((a, c) => a + c.dai, 0);
    expect(doMo(p, 0)).toBe(1); expect(doMo(p, 0.1)).toBeCloseTo(0.5); expect(doMo(p, 0.3)).toBe(0); expect(doMo(p, 5)).toBe(0); expect(doMo(p, tong)).toBe(1);
    expect(kiemPhim({ ...p, ghiChu: 'cảnh 7 cần ảnh thật' }).ok).toBe(true);
  });
});
