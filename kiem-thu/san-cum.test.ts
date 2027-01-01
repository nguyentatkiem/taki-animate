import { describe, expect, it } from 'vitest';
import { choDung, sanCum } from '../lib/ba-chieu/khoa-hoc';
import { NEN_MA, phuKhung, TRONG_KHUNG } from '../lib/ba-chieu/soat-hinh';
import { BO_PHAN } from '../lib/ba-chieu/ten-khoa-hoc';
import { docKichBanKH, dongGio } from '../lib/khoa-hoc';
import { cumHop, NHOM_KH, nhacCum } from '../lib/khoa-hoc-nhom';

const ban = (nen: string, ...k: string[]) => ({ nen, vat: k.map(x => ({ id: x, k: x })) });
describe('cụm lớn lên sân trống', () => {
  it('trong phòng: nói tới cụm thì lên sân trống, câu khác về phòng và cất cụm', () => { const b = ban('phongngu', 'dieuhoa', 'piston', 'nguoi'); expect(sanCum(b, 'phongngu', ['dieuhoa'])).toEqual({ nen: 'trang', an: ['nguoi'] }); expect(sanCum(b, 'phongngu', ['piston'])).toEqual({ nen: 'phongngu', an: ['dieuhoa'] }); });
  it('bình tràn và mạch điện lên bàn thí nghiệm', () => { for (const k of ['binhtran', 'machdien']) expect(sanCum(ban('bien', k, 'tau'), 'bien', [k])).toEqual({ nen: 'ban', an: ['tau'] }); });
  it('nền vốn trống, cánh trong gió giữa trời, phim không có cụm: giữ nguyên', () => { for (const n of ['ban', 'trang', 'cothe', 'vutru']) expect(sanCum(ban(n, 'tai', 'nguoi'), n, ['nguoi'])).toEqual({ nen: n, an: [] }); expect(sanCum(ban('troi', 'canhgio'), 'troi', ['canhgio']).nen).toBe('troi'); expect(sanCum(ban('bien', 'tau'), 'bien', ['tau'])).toEqual({ nen: 'bien', an: [] }); });
});
describe('lệnh cho riêng bộ phận', () => {
  const doc = (l: string) => docKichBanKH(`TÊN: x\nVẬT a | dieuhoa | 0,0\ndan: Xem nào. | ${l}`, 4), lenh = (l: string) => (doc(l).canh[0].kh as { lenh: string[] }[])[0].lenh;
  it('nóng, lạnh, sáng, rung, chụm, đổi màu nhận mã bộ phận', () => { for (const v of ['nong', 'lanh', 'sang', 'rung', 'chum']) for (const p of Object.keys(BO_PHAN.dieuhoa)) expect(lenh(`${v} a ${p.toUpperCase()} nhé`)).toEqual([`${v} a ${p}`]); expect(lenh('mau a dannong #ff0000')).toEqual(['mau a dannong #ff0000']); expect(lenh('nong a')).toEqual(['nong a']); });
  it('cất món cũ hoặc đổi nền xong thì món mới lên ngay', () => { const tre = (l: string) => { const v = dongGio({ canh: docKichBanKH(`TÊN: x\nVẬT a | hop | 0,0\nVẬT b | cau | 2,0\ndan: Câu một. | nhin a\ndan: Câu hai. | ${l}`, 4).canh }).viec, t = (x: string) => v.find(e => e.v === x)!.t; return t('hien') - t('an'); }; expect(tre('nen bien; an a; hien b')).toBeCloseTo(0); expect(tre('an a; hien b')).toBeCloseTo(0.16); });
});
describe('máy soát', () => {
  const khung = (n: number) => { const a = new Uint8Array(400); for (let i = 0; i < 100; i++) a[i * 4] = i < n ? 3 : i < 60 ? NEN_MA : 0; return a; };
  it('đếm phần khung có món, không kể phông nền', () => { expect(phuKhung(khung(0))).toBe(0); expect(phuKhung(khung(0))).toBeLessThan(TRONG_KHUNG); expect(phuKhung(khung(20))).toBeCloseTo(0.2); });
  it('người sai chỗ thì báo, giữa trời giữa biển thì kê bục', () => { expect(choDung('troi', 'tren mb', 'maybay', 1)).toContain('đứng trên'); expect(choDung('troi', 'trong mb', 'maybay', 1)).toBe(''); expect(choDung('troi', undefined, undefined, 0)).toBe('buc'); expect(choDung('bien', '0,0', undefined, 0)).toBe('buc'); expect(choDung('bien', '0,-3', undefined, -3)).toContain('dưới nước'); expect(choDung('bep', '0,1', undefined, 1)).toContain('lơ lửng'); expect(choDung('bep', '0,0', undefined, 0)).toBe(''); expect(choDung('vutru', '0,2', undefined, 2)).toBe(''); });
  it('khai người đứng trên máy bay thì tự chuyển vào trong', () => { const b = docKichBanKH('TÊN: x\nVẬT mb | maybay | 0,1\nVẬT ng | nguoi | trên mb\ndan: Bay. | nhin mb', 4).ban; expect(b.vat[1].cho).toBe('trong mb -0.4,0'); });
});
describe('nhắc dùng cụm', () => {
  it('đề tài gợi ý có ghim cụm nào thì máy tự nhận ra cụm đó', () => { for (const n of Object.values(NHOM_KH)) for (const d of n.deTai) for (const k of d.mon) if (k in BO_PHAN) expect(cumHop(d.hoi), d.hoi).toContain(k); });
  it('phim tàu thép được nhắc bình tràn, đã ghim thì thôi, đề tài khác không bị nhắc', () => { const t = 'Vì sao con tàu bằng thép nặng hàng nghìn tấn lại nổi, còn viên bi thì chìm'; expect(nhacCum(t)).toContain('binhtran'); expect(nhacCum(t, ['binhtran'])).toBe(''); for (const x of ['Vì sao tim đập cả đời mà không mỏi', 'Vì sao núi lửa phun trào', 'Vì sao Mặt Trăng lúc tròn lúc khuyết']) expect(nhacCum(x)).toBe(''); });
});
