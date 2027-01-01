import { describe, expect, it } from 'vitest';
import { conMau } from '../lib/ba-chieu/khoa-hoc';
import { chiaKH, docKichBanKH, dongGio, soatMauKH } from '../lib/khoa-hoc';
import { MAU_KH } from '../lib/khoa-hoc-mau';

const doc = (dan: string, vat = 'VẬT dh | dieuhoa | 0,0') => docKichBanKH(`TÊN: x\n${vat}\n${dan}`, 4), phim = (k: ReturnType<typeof doc>) => ({ canh: k.canh, kh: k.ban });
describe('màu nóng lạnh', () => {
  it('trên bộ phận chỉ sống trong câu đang nói, có chữ giu thì giữ', () => {
    const v = dongGio(phim(doc('dan: Dàn lạnh đầy nhiệt rồi đấy. | nong dh danlanh\ndan: Câu hai nói chuyện khác hẳn. | nong dh maynen giữ\ndan: Câu ba. | quay dh'))).viec, n = v.filter(x => x.v === 'nong');
    expect(conMau(n[0], n[0].t + 1)).toBe(1); expect(conMau(n[0], 30)).toBe(0); expect(n[1].a).toBe('maynen giu'); expect(conMau(n[1], 30)).toBe(1);
  });
  it('máy soát bắt màu ngược kiến thức', () => {
    expect(soatMauKH(doc('dan: Nhả nhiệt ra ngoài. | lanh dh dannong')).join()).toContain('dàn nóng luôn nóng');
    expect(soatMauKH(doc('dan: Nóng hết. | nong dh')).join()).toContain('cả cụm');
    expect(soatMauKH(doc('dan: Một. | nong dh danlanh giu')).join()).toContain('không giữ nóng');
    expect(soatMauKH(doc('dan: Một. | nong dh danlanh\ndan: Hai. | nong dh danlanh\ndan: Ba. | nong dh danlanh')).join()).toContain('ba câu liền');
    expect(soatMauKH(doc('dan: Một. | nong dh danlanh\ndan: Hai. | lanh dh danlanh; nong dh dannong'))).toEqual([]);
  });
  it('mười mẫu sẵn đều đúng màu', () => { for (const m of MAU_KH) expect(soatMauKH(docKichBanKH(m.kb, 4)), m.ten).toEqual([]); });
});
describe('cú quay đỡ đơn điệu', () => {
  it('ghé cận đúng bộ phận được gọi hoặc được nhắc tên', () => {
    const cu = chiaKH(phim(doc('dan: Nhìn cả bộ máy. | quay dh\ndan: Máy nén ép chất đó lại. | chay dh\ndan: Rồi tới dàn nóng. | soi dh dannong\ndan: Qua chỗ hẹp. | soi dh van'))); expect(cu.some(c => c.phan === 'maynen')).toBe(true); expect(cu.some(c => c.phan === 'van' || c.phan === 'dannong')).toBe(true); expect(cu[0].phan).toBeUndefined();
  });
  it('không quá ba cú liền cùng một món, cùng một cỡ', () => { const cu = chiaKH(phim(doc(Array(12).fill('dan: Nó cứ chạy mãi như thế. | chay dh').join('\n')))); let n = 1; for (let i = 1; i < cu.length; i++) { n = cu[i].co === cu[i - 1].co && cu[i].phan === cu[i - 1].phan ? n + 1 : 1; expect(n).toBeLessThanOrEqual(3); } });
  it('kịch bản tự chọn góc thì máy không đổi', () => { const cu = chiaKH(phim(doc('dan: Máy nén đây. | nhin dh xa\ndan: Van đây. | nhin dh van'))); expect(cu[0].co).toBe('xa'); expect(cu[0].phan).toBeUndefined(); expect(cu.at(-1)!.d.phan).toBe('van'); });
});
describe('món khai trùng với bộ phận của cụm', () => {
  const B = 'VẬT bt | binhtran | 0,0', lenh = (k: ReturnType<typeof doc>) => k.canh.flatMap(c => (c.kh as { lenh: string[] }[]).flatMap(e => e.lenh));
  it('cốc rời cạnh bình tràn gộp vào cốc của bình', () => { const k = doc('dan: Soi cốc. | soi coc; day coc 0.2', `${B}\nVẬT coc | coc | 1,0`); expect(k.ban.vat.map(v => v.id)).toEqual(['bt']); expect(k.loi).toEqual([]); expect(lenh(k)).toEqual(['soi bt coc', 'nhin bt coc']); });
  it('gọi thẳng coc mà không khai cũng hiểu; không có cụm thì cốc vẫn là cốc', () => { expect(lenh(doc('dan: Soi cốc. | soi coc', B))).toEqual(['soi bt coc']); expect(doc('dan: Soi. | soi coc', 'VẬT coc | coc | 1,0').ban.vat).toHaveLength(1); });
});
