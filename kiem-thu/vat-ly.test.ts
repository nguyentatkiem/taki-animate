import { describe, expect, it } from 'vitest';
import { CUM_BAN, CUM_LAM, TAC_DONG } from '../lib/ba-chieu/ten-khoa-hoc';
import { CUM_VL } from '../lib/ba-chieu/cum-vat-ly';
import { DANG_KH } from '../lib/ba-chieu/mo-hinh';
import { dongGio } from '../lib/khoa-hoc';
import { cumHop } from '../lib/khoa-hoc-nhom';
import { docKichBan } from '../lib/phim-3d';
import { buocSong, CHIET_SUAT, chuKy, daRoi, daTruot, doDan, epThuyLuc, G, giaTocTruot, gocDoc, gocLac, khucXa, lucBay, lucXoay, MA_SAT, phanXa, quaLangKinh, rongRoc, tayDon } from '../lib/vat-ly';

describe('công thức vật lý', () => {
  it('đòn bẩy: kê giữa thì bằng nhau, kê sát vật còn một phần tư', () => { const a = tayDon(0), b = tayDon(1); expect(lucBay(a.vat, a.tay)).toBe(1); expect(lucBay(b.vat, b.tay)).toBeCloseTo(0.25); });
  it('cờ lê, cánh cửa: cầm sát trục thì lực gấp bốn, sức xoay không đổi', () => { for (const k of [0, 0.3, 1]) { const x = lucXoay(k); expect(x.tay * x.luc).toBeCloseTo(1); } expect(lucXoay(1).luc).toBeCloseTo(4); });
  it('ròng rọc và máy ép: lợi về lực bao nhiêu thiệt về đường đi bấy nhiêu', () => { const r = rongRoc(2, 1.5); expect(r.luc * r.day).toBeCloseTo(1.5); const e = epThuyLuc(1, 2, 0.8); expect(e.lan).toBe(4); expect(e.dang * e.lan).toBeCloseTo(0.8); });
  it('mặt dốc: thoải thì nằm im, quá góc ma sát mới trượt, càng dốc càng nhanh', () => {
    expect(daTruot(gocDoc(0.3), 9, 3)).toBe(0); expect(giaTocTruot(Math.atan(MA_SAT) - 0.001)).toBe(0); expect(giaTocTruot(Math.atan(MA_SAT) + 0.01)).toBeGreaterThan(0);
    expect(daTruot(gocDoc(1), 0.5, 3)).toBeGreaterThan(daTruot(gocDoc(0.5), 0.5, 3)); for (let q = 0; q < 12; q += 0.1) expect(daTruot(gocDoc(1), q, 3)).toBeLessThanOrEqual(3); expect(giaTocTruot(Math.PI / 2)).toBeCloseTo(G);
  });
  it('con lắc: dây dài gấp bốn thì chậm gấp đôi, lắc nhỏ dần', () => { expect(chuKy(4) / chuKy(1)).toBeCloseTo(2); expect(chuKy(1)).toBeCloseTo(2.007, 2); const T = chuKy(1); expect(gocLac(1, 0)).toBeCloseTo(0.6); expect(gocLac(1, 5 * T)).toBeLessThan(gocLac(1, T)); expect(Math.abs(gocLac(1, 120))).toBeLessThan(0.001); });
  it('lò xo dãn tỉ lệ sức hút; vật rơi ở Mặt Trăng lâu hơn', () => { expect(doDan(0.38, 2)).toBeCloseTo(0.76); expect(doDan(0, 2)).toBe(0); expect(daRoi(1, 99)).toBeCloseTo(4.9); expect(daRoi(0.5, 99, G * 0.17) / daRoi(0.5, 99)).toBeCloseTo(0.17); expect(daRoi(9, 1.2)).toBe(1.2); });
  it('ánh sáng: góc tới bằng góc phản xạ, đỏ bẻ ít hơn tím, quá góc tới hạn thì phản xạ toàn phần', () => {
    const r = phanXa([0.6, -0.8], [0, 1]); expect(r[0]).toBeCloseTo(0.6); expect(r[1]).toBeCloseTo(0.8); expect(khucXa(0.5, 1, 1.5)!).toBeCloseTo(Math.asin(Math.sin(0.5) / 1.5)); expect(khucXa(1.2, 1.5, 1)).toBeNull();
    const dinh = [90, 210, 330].map(g => [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)] as [number, number]), ra = CHIET_SUAT.map(n => quaLangKinh([-3, -0.9], [Math.cos(0.33), Math.sin(0.33)], dinh, n)); expect(ra.every(Boolean)).toBe(true); const goc = ra.map(x => Math.atan2(x!.huong[1], x!.huong[0])); for (let i = 1; i < goc.length; i++) expect(goc[i]).toBeLessThan(goc[i - 1]); expect(goc[0]).toBeLessThan(0.33);
  });
  it('sóng âm: đứng yên thì đều, chạy thì trước dồn sau giãn', () => { expect(buocSong(0, 1, 0.3).truoc).toBe(buocSong(0, 1, 0.3).sau); const s = buocSong(0.6, 1, 0.3); expect(s.truoc).toBeCloseTo(0.12); expect(s.sau).toBeCloseTo(0.48); });
});
describe('người tác động vào đồ vật', () => {
  const doc = (l: string) => docKichBan(`TÊN: x\nNỀN: ban\nVẬT an | nguoi | -1,0\nVẬT hop1 | hop | 1,0\ndan: Xem nào. | ${l}`, 'khoahoc');
  it('sáu động tác đều hiểu, máy quay thấy cả người lẫn món', () => { for (const d of Object.keys(TAC_DONG)) { const k = doc(`lam an ${d} hop1`); expect(k.loi, d).toEqual([]); expect(dongGio({ canh: k.canh, kh: k.ban } as Parameters<typeof dongGio>[0]).doan[0].ids, d).toEqual(['an', 'hop1']); expect(DANG_KH.has(d === 'day' ? 'day3' : d), d).toBe(true); } });
  it('gọi món chưa khai, hay bắt đồ vật cầm đồ vật, thì báo', () => { expect(doc('lam an nang khongco').loi.join()).toContain('khongco'); expect(doc('lam hop1 nang an').loi.join()).toContain('chỉ dùng cho người'); });
  it('mười cụm đều tự tính chuyển động, có lời dặn, đề tài nào gọi đúng cụm nấy', () => {
    expect(Object.keys(CUM_VL)).toHaveLength(10); for (const k of Object.keys(CUM_VL)) expect(CUM_LAM[k], k).toBeTruthy(); expect(CUM_BAN.has('conlac')).toBe(true);
    for (const [c, k] of [['Vì sao xích đu tự chậm lại', 'conlac'], ['Vì sao có cầu vồng', 'quanghoc'], ['Vì sao tiếng còi đổi giọng', 'songam'], ['Xà beng bẩy đá thế nào', 'donbay']]) expect(cumHop(c), c).toContain(k);
  });
});
