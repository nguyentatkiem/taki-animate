import { describe, expect, it } from 'vitest';
import { chonDang, DANG, SO, tronThe, tuThe, xuongNgon, type The } from '../lib/ba-chieu/nguoi';

const xa = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
describe('bàn tay và dáng đứng', () => {
  it('nói liên tục thì cổ tay không nhảy, với mọi dáng và mọi người', () => {
    for (let dang = 0; dang < DANG.length; dang++) for (let hat = 0; hat < 17; hat++) { let cu: The | undefined, lon = 0;
      for (let f = 0; f < 300; f++) { const n = tuThe({ dt: 'noi', tay: 'buong', t: f / 30, hat, noi: true, mo: 0.5, cao: 1, dang }, SO.doithuong); if (cu) for (const i of [0, 1]) lon = Math.max(lon, xa(n.tay[i].diem, cu.tay[i].diem)); cu = n; } expect(lon).toBeLessThan(0.16); }
  });
  it('từ xòe sang nắm phải đi qua nửa nắm', () => {
    const y = (tay: string) => tuThe({ dt: 'tho', tay, t: 1, hat: 1, noi: false, mo: 0, cao: 1 }, SO.doithuong), a = y('xoe'), b = y('chi'); const ds = Array.from({ length: 21 }, (_, i) => tronThe(a, b, i / 20).tay[1].ban); expect([...new Set(ds)]).toEqual(['mo', 'nua', 'chi']);
  });
  it('đứng chờ thì mỗi dáng một kiểu, hai chân không song song cứng; tay kịch bản ghi thì giữ nguyên', () => {
    const y = (dang: number, tay = 'buong') => tuThe({ dt: 'tho', tay, t: 1, hat: 1, noi: false, mo: 0, cao: 1, dang }, SO.doithuong), ds = DANG.map((_, i) => y(i));
    for (const [i, d] of ds.entries()) { expect(d.chan[0]).not.toEqual(d.chan[1]); for (let j = 0; j < i; j++) expect(xa(d.tay[1].diem, ds[j].tay[1].diem) + xa(d.tay[0].diem, ds[j].tay[0].diem)).toBeGreaterThan(0.1); }
    expect(y(3, 'khoanh').tay[0].diem).toEqual(y(1, 'khoanh').tay[0].diem);
  });
  it('trẻ em thả lỏng, ông già chắp tay sau lưng, đàn ông không đứng chắp tay trước bụng', () => {
    for (let h = 0; h < 17; h++) { expect(chonDang({ nu: false, gia: false, mat: { tre: true } }, h)).toBe(0); expect(chonDang({ nu: false, gia: true, mat: {} }, h)).toBe(3); expect([0, 1, 3]).toContain(chonDang({ nu: false, gia: false, mat: {} }, h)); }
  });
  it('ngón tay thuôn, ngón giữa dài nhất, nắm lại thì đầu ngón quay về lòng bàn tay', () => {
    const x = xuongNgon('ap'), dai = x.map(({ d }) => xa(d[0], d[3])); expect(Math.max(...dai)).toBe(dai[1]); expect(Math.min(...dai)).toBe(dai[3]);
    for (const { d } of xuongNgon('nam')) expect(d[3][1]).toBeLessThan(d[0][1]);
  });
});
