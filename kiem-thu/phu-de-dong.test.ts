import { expect, it } from 'vitest';
import { chiaDong } from '../lib/ba-chieu/phim';
it('phụ đề chia dòng đều, không rớt chữ lẻ, không mất chữ', () => {
  for (let n = 1; n < 20; n++) { const dai = Array.from({ length: n }, (_, i) => 30 + ((i * 17) % 40)), d = chiaDong(dai, 260, 12); expect(d.flat()).toEqual(dai.map((_, i) => i)); if (n > 9) { const cuoi = d.slice(Math.floor((d.length - 1) / 2) * 2).flat(); expect(cuoi.length, `${n} chữ`).toBeGreaterThan(1); } }
});
