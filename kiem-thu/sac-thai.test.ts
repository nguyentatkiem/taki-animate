import { describe, expect, it } from 'vitest';
import { chiaCu, chiaMay } from '../lib/ba-chieu/dao-dien';
import { matTheoLoi, sacTai } from '../lib/ba-chieu/sac-thai';
import { docKichBan, dungPhim3D } from '../lib/phim-3d';
import type { TPhim } from '../lib/schema';
const lam = (than: string) => dungPhim3D(docKichBan(`VAI an | Anh An | nam, 30 tuổi | áo=#1B2B44\nVAI ba | Cô Ba | nữ, 50 tuổi | áo=#C0392B\n${than}`, 'doithuong'), 'doithuong', {}) as TPhim;
const keo = (p: TPhim, i: number, dai: number) => { const c = { ...p.canh[i], dai, tieng: undefined }; return { ...p, canh: p.canh.map((x, j) => (j === i ? c : x)) } as TPhim; };
describe('ánh sáng theo cảm xúc', () => {
  it('buồn thì nền tối và lạnh hơn vui; không ghi gì thì ở giữa', () => {
    const mau = (mat: string) => { const p = keo(lam(`CẢNH quan sang | an ${mat}\nan: [can an ${mat}] Hôm nay quán mình đông khách lắm.`), 0, 4); return sacTai(p.canh[0], chiaCu(p, p.canh[0], 0), 2); };
    const b = mau('buon'), v = mau('vui'), t = mau('ngo'); expect(b.nen).toBeGreaterThan(t.nen + 0.2); expect(t.nen).toBeGreaterThan(v.nen); expect(b.am).toBeLessThan(-0.5); expect(v.am).toBeGreaterThan(0.1); expect(b.dam).toBeLessThan(v.dam);
  });
  it('chuyển dần, không nháy ở chỗ cắt; cùng một giây luôn ra cùng một kết quả', () => {
    const p = keo(lam('CẢNH quan sang | an vui; ba buon\nan: [can an vui] Hôm nay quán mình đông khách lắm.\nba: [can ba buon] Còn bác Tư thì không tới nữa.'), 0, 8), c = p.canh[0], ds = chiaCu(p, c, 0);
    for (let t = 0; t < 8; t += 0.04) expect(Math.abs(sacTai(c, ds, t + 0.04).nen - sacTai(c, ds, t).nen)).toBeLessThan(0.03);
    expect(sacTai(c, ds, 7.5).nen).toBeGreaterThan(sacTai(c, ds, 0.5).nen + 0.2); expect(sacTai(c, ds, 3.3)).toEqual(sacTai(c, ds, 3.3));
  });
  it('cảnh rộng giữ đúng giờ trong ngày, cảm xúc dồn vào cú cận', () => {
    const n = (co: string) => { const p = keo(lam(`CẢNH pho sang | an buon\nan: [${co} an buon] Sáng nay quán vắng hẳn khách quen.`), 0, 3); return sacTai(p.canh[0], chiaCu(p, p.canh[0], 0), 1).nen; }; expect(n('toan')).toBeLessThan(n('can') - 0.2);
  });
  it('đọc nét mặt từ chữ tả cảm xúc', () => { expect(matTheoLoi('nghẹn lại')).toBe('buon'); expect(matTheoLoi('vui')).toBe('cuoi'); expect(matTheoLoi('')).toBeUndefined(); });
});
describe('nhịp máy theo chuyện', () => {
  const HAI = 'CẢNH lopai ngay | an vui\nan: [can an vui] Chào cả lớp, mình bắt đầu nhé.\nCẢNH quan sang | an vui\nan: [can an vui] Còn đây là quán của cô Ba.';
  it('sang nơi mới thì chèn một nhịp thấy trọn nơi chốn, cảnh đầu phim giữ nguyên câu móc', () => {
    const p = keo(keo(lam(HAI), 0, 4), 1, 4), a = chiaMay(p, p.canh[0], 0), b = chiaMay(p, p.canh[1], 1); expect(a[0].co).toBe('can'); expect(b[0].co).toBe('noi'); expect(b[0].kt).toBeLessThan(1.3); expect(b[1].co).toBe('can'); expect(b.at(-1)!.kt).toBe(4);
  });
  it('cùng một nơi, hoặc mở bằng đồ vật, thì không chèn', () => {
    const p = lam(HAI.replace('CẢNH quan sang', 'CẢNH lopai ngay')), q = lam(HAI.replace('[can an vui] Còn', '[vat coc] Còn')); expect(chiaCu(p, p.canh[1], 1)[0].co).not.toBe('noi'); expect(chiaCu(q, q.canh[1], 1)[0].co).toBe('vat');
  });
  it('câu buồn giữ máy lâu hơn câu vui', () => {
    const n = (m: string) => { const p = keo(lam(`CẢNH quan sang | an ${m}\nan: [can an ${m}] Một lát cho ông, một lát cho bà.`), 0, 5.5); return chiaMay(p, p.canh[0], 0).length; }; expect(n('buon')).toBeLessThan(n('vui'));
  });
});
