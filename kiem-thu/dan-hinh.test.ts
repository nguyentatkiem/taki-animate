import { describe, expect, it } from 'vitest';
import { daoDienHinh, gagTheoLoi } from '../lib/dao-dien-hinh';
import { GOC_NEN, MOC_ROI, nhipCat, nhipLuc, phuKin, TEN_GAG, veGag } from '../lib/engine/canh-dien';
import { matTheoCamXuc } from '../lib/engine/dien';
import { nenChuong } from '../lib/phim-dai';
import { DONG_TAC, DUNG, MOC_TRUNG, muotTuThe } from '../lib/engine/xuong';
import { phanTich } from '../lib/engine/svg';
import { dungCanh } from '../lib/mau-canh';
import { Canh, DienVien, type TCanh } from '../lib/schema';

const doan = [{ id: 'khoa', ten: 'Khoa' }, { id: 'tung', ten: 'Tùng' }].map(d => DienVien.parse({ da: '#E8B98A', toc: '#1b2433', ao: '#F59E0B', ...d }));
const canh = (mau: string, loi: [string, string, string][], vat?: string) => dungCanh({ dienVien: doan, cachKe: 'kienthuc' }, { ten: 'Cảnh thử', mau, loi, vat } as never, 1, 'kho');
const chuong = (): TCanh[] => Array.from({ length: 14 }, (_, i) => canh(i % 3 ? 'Cận mặt phản ứng' : 'Hai người đối thoại', [[i % 2 ? 'khoa' : 'tung', ['sốc', 'lo', 'tomo', 'haohung'][i % 4], `Câu số ${i} này kể chuyện chở hộp hàng đi xa`]], i % 3 ? undefined : 'hop'));

describe('dàn hình phim dài', () => {
  it('hiểu cảm xúc viết liền không dấu', () => { expect(['ngacnhien', 'bat-ngo', 'sock', 'tomo', 'to mò', 'haohung', 'lungtung', 'hoang', 'thở dài', 'quả quyết'].map(matTheoCamXuc)).toEqual(['ngac', 'ngac', 'ngac', 'nghi', 'nghi', 'cuoi', 'lo', 'lo', 'buon', 'nghiem']); expect(matTheoCamXuc('bình thản')).toBeNull(); });
  it('giữ nguyên lời, thời lượng, hình thông tin và ra cảnh hợp lệ', () => { const a = chuong(), b = daoDienHinh(a, 2); b.forEach((c, i) => { expect(c.loi).toEqual(a[i].loi); expect(c.dai).toBe(a[i].dai); expect(c.hinh).toEqual(a[i].hinh); expect(Canh.safeParse(c).success).toBe(true); }); });
  it('không trùng góc nền hai cảnh gần nhất, không ba cảnh liền có hiệu ứng, vật rơi tối đa một lần', () => { const b = daoDienHinh(chuong(), 1); b.forEach((c, i) => { if (i) expect(c.goc).not.toBe(b[i - 1].goc); if (i > 1) expect(!!(c.gag && b[i - 1].gag && b[i - 2].gag)).toBe(false); }); expect(b.filter(c => c.gag?.k === 'roi').length).toBeLessThanOrEqual(1); expect(new Set(b.map(c => c.gag?.k).filter(Boolean)).size).toBeGreaterThan(2); });
  it('cùng đầu vào ra cùng kết quả, không sửa cảnh gốc', () => { const a = chuong(), truoc = JSON.stringify(a); expect(JSON.stringify(daoDienHinh(a, 3))).toBe(JSON.stringify(daoDienHinh(a, 3))); expect(JSON.stringify(a)).toBe(truoc); });
  it('chương không dùng phông trơn', () => { expect(nenChuong('studio')).toBe('phonghop'); expect(nenChuong('khong-co')).toBe('phonghop'); expect(nenChuong('kho')).toBe('kho'); });
  it('câu mất tiền thì tiền bay, câu thường thì không có hiệu ứng', () => { expect(gagTheoLoi('bình thản', 'Mỗi lần giao lại mất *11.000* đồng')).toContain('tienbay'); expect(gagTheoLoi('bình thản', 'Mình đi thôi')).toEqual([]); });
  it('cắt cỡ cảnh trong cảnh dài, đúng người nói, giữ mỗi nhịp đủ lâu', () => {
    const mot = { ...canh('Một người dẫn chuyện', [['khoa', 'vui', 'Câu này dài hơn ba giây rưỡi để có một nhát cắt']]), dai: 5, co: 'trung' } as TCanh; expect(nhipCat(mot).map(n => n.co)).toEqual(['trung', 'can']);
    const hai = { ...canh('Hai người đối thoại', [['khoa', 'vui', 'Câu một'], ['tung', 'vui', 'Câu hai']]), dai: 6, co: 'toan' } as TCanh, ds = nhipCat(hai); expect(ds[1]).toMatchObject({ co: 'can', vai: 'tung' }); expect(nhipLuc(ds, 0.5).co).toBe('toan'); expect(nhipLuc(ds, 5.9).vai).toBe('tung');
    expect(nhipCat({ ...canh('Số liệu lớn', [['khoa', 'vui', 'Câu có số']]), dai: 8 } as TCanh)).toHaveLength(1);
  });
  it('nền phóng to luôn phủ kín khung', () => { for (const s of [1, 1.2, 1.5]) for (const dx of [-90, 0, 90]) for (const ox of [60, 160, 260]) { const m = phuKin({ s, dx, dy: 30, r: 0, ox, oy: 60 }, 320, 180); expect(m.ox + m.dx - m.ox * m.s).toBeLessThanOrEqual(0.01); expect(m.ox + m.dx + (320 - m.ox) * m.s).toBeGreaterThanOrEqual(319.99); expect(m.oy + m.dy - m.oy * m.s).toBeLessThanOrEqual(0.01); expect(m.oy + m.dy + (180 - m.oy) * m.s).toBeGreaterThanOrEqual(179.99); } for (const g of Object.values(GOC_NEN)) expect(g.s).toBeGreaterThanOrEqual(1); });
  it('mọi hiệu ứng vẽ được ở mọi thời điểm, không có số hỏng', () => { for (const k of Object.keys(TEN_GAG)) for (const t of [0, 0.1, 0.5, 1, 3, 12]) { const ve = veGag(k, t, 50, 48, 28, '<circle cx="30" cy="30" r="9" fill="#fff"/>'); expect(ve).not.toMatch(/NaN|Infinity|undefined/); phanTich(ve); if (t >= 0.5) expect(ve.length, `${k} ${t}`).toBeGreaterThan(0); } });
  it('vật chạm đầu đúng lúc người khuỵu xuống, tay chuyển mềm', () => { expect(MOC_TRUNG).toBeCloseTo(MOC_ROI + 0.2); expect(DONG_TAC.trungvat(DUNG, MOC_TRUNG + 0.01).dauY).toBeGreaterThan(6); const m = muotTuThe(l => ({ ...DUNG, vaiP: l < 0.08 ? 100 : 0 })); expect(m.vaiP).toBeGreaterThan(0); expect(m.vaiP).toBeLessThan(100); });
});
