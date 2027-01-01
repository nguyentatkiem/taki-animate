import { describe, expect, it } from 'vitest';
import { chiaCu, chiaMay } from '../lib/ba-chieu/dao-dien';
import { docKichBan, dungPhim3D } from '../lib/phim-3d';
import type { TCanh, TPhim } from '../lib/schema';
/** Cảnh thứ hai của phim, 8 giây, mỗi nhịp diễn dài bằng nhau. */
const lam = (quay: Partial<NonNullable<TCanh['quay']>[number]>[], dai = 8) => {
  const p = dungPhim3D(docKichBan('VAI an | Anh An | nam, 30 tuổi | áo=#1B2B44\nVAI ba | Cô Ba | nữ, 50 tuổi | áo=#C0392B\nCẢNH quan ngay | an; ba\nan: Chào cô Ba nhé.\nCẢNH quan ngay | an; ba\nan: Hôm nay quán mình đông khách lắm.', 'doithuong'), 'doithuong', {}) as TPhim;
  const c = { ...p.canh[1], dai, tieng: undefined, quay: quay.map((x, j) => ({ co: 'can', v: 'an', ...x, k: j / quay.length })) } as TCanh; return { p, c, may: chiaMay(p, c, 1), dien: chiaCu(p, c, 1) };
};
describe('giãn nhịp máy', () => {
  it('máy giữ khung qua vài nhịp diễn, còn diễn xuất không mất nhịp nào', () => {
    const { may, dien } = lam([{ mat: 'vui' }, { mat: 'cuoi', co: 'trung' }, { mat: 'nghi' }, { mat: 'vui', co: 'trung' }, { mat: 'lo' }, { mat: 'cuoi', co: 'trung' }]);
    expect(dien.map(x => x.mat)).toEqual(['vui', 'cuoi', 'nghi', 'vui', 'lo', 'cuoi']); expect(may.length).toBeLessThanOrEqual(3); expect(may[0].bd).toBe(0); expect(may.at(-1)!.kt).toBe(8); may.forEach((x, j) => { if (j) expect(x.bd).toBe(may[j - 1].kt); expect(x.kt - x.bd).toBeLessThanOrEqual(3.8); });
  });
  it('đồ vật cận, màn hình và tin sốc vẫn cắt ngay', () => {
    const { may } = lam([{}, { co: 'vat', vat: 'so' }, {}, { mat: 'soc' }, {}, { hu: 'xrung' }], 6), bd = may.map(x => Math.round(x.bd)); for (const t of [1, 2, 3, 5]) expect(bd).toContain(t);
  });
  it('hai người đáp nhau câu ngắn thì chung một khung, nhưng không dồn hết phim vào khung đó', () => {
    const { may } = lam([{}, { v: 'ba' }, {}, { v: 'ba' }, {}, { v: 'ba' }, {}, { v: 'ba' }]); expect(may.some(x => x.co === 'hai')).toBe(true); may.forEach((x, j) => { if (j) expect([x.co, x.co === 'hai' ? '' : x.v]).not.toEqual([may[j - 1].co, x.co === 'hai' ? '' : may[j - 1].v]); });
  });
  it('người cần xem luôn nằm trong khung', () => { const { may, dien } = lam([{}, { v: 'ba' }, { v: 'ba' }, {}, {}, { v: 'ba' }]); for (const x of dien) { const m = may.find(q => x.bd >= q.bd - 1e-6 && x.bd < q.kt)!; expect(m.v === x.v || ['hai', 'toan'].includes(m.co)).toBe(true); } });
  it('cú cận lúc buồn không bị gộp vào khung hai người', () => { const { may } = lam([{ v: 'ba', co: 'hai' }, { v: 'an', mat: 'buon' }, { v: 'ba', mat: 'vui' }, {}], 5); expect(may.some(x => x.co === 'can' && x.v === 'an' && Math.abs(x.bd - 1.25) < 0.1)).toBe(true); });
  it('ba giây đầu phim vẫn cắt nhanh để giữ người xem', () => { const { p, c } = lam([{}, { co: 'trung' }, {}, { co: 'trung' }, {}, { co: 'trung' }], 6), q = { ...p, canh: [c] } as TPhim; expect(chiaMay(q, c, 0).filter(x => x.bd < 3).length).toBe(3); });
});
