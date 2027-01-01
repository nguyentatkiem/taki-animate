import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { diuNen, ngaVang } from '../lib/ba-chieu/mau-nen';
describe('màu nền bối cảnh', () => {
  it('gỗ, đất, kem bớt vàng nhưng giữ độ sáng', () => { for (const m of ['#C98F4E', '#D9A566', '#8A5228', '#F8DDB4']) { const d = diuNen(m), l = (x: string) => { const n = parseInt(x.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); }; expect(ngaVang(d)).toBeLessThan(ngaVang(m) * 0.65); expect(Math.abs(l(d) - l(m))).toBeLessThan(2); } });
  it('màu nhấn, xanh, hồng, xám và chuỗi lạ giữ nguyên', () => { for (const m of ['#F2B705', '#F97316', '#2A7168', '#F59BB0', '#B9B4A9'.replace('A9', 'B4'), '#FFFFFF', 'red']) expect(diuNen(m)).toBe(m); });
  it('tường nhà không nơi nào ngả vàng đậm, trừ nhà tranh vách đất', () => { const t = [...readFileSync('lib/ba-chieu/boi-canh.ts', 'utf8').matchAll(/tuong: '(#[0-9A-Fa-f]{6})'/g)].map(x => x[1]); expect(t.length).toBeGreaterThan(15); expect(t.filter(m => ngaVang(diuNen(m)) > 0.15)).toEqual(['#D9B383']); });
});
