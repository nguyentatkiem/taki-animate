import { describe, expect, it } from 'vitest';
import { catGoc, chiaKhung, docGon, DS_MAU, dungPhimDai, khoangChuong, quaCong, soatMay, vaCanh, vietGon, type DuAnDai } from '../lib/phim-dai';
import { readFileSync } from 'node:fs';
import { tokTu } from '../lib/ai';
import { chuanVai, HE_CHAM } from '../lib/may-chu/phim-dai';
import { heThongChamKB } from '../lib/ai-day-chuyen';
import { ghepDoan, lechDai } from '../lib/may-chu/xuat';
import { DienVien } from '../lib/schema';

const so = (m: string) => DS_MAU.indexOf(m) + 1;
const GON = `@${so('Một người dẫn chuyện')}|bep|an|Mở quán
an/tò mò: Quán đông mà két *rỗng*.
an/lo: Tiền chạy đi đâu nhỉ?
@${so('Số liệu lớn')}|shop|an|Con số
an/ngạc nhiên: Mỗi tháng *12 triệu* tiền hộp.
- tiền hộp mỗi tháng | 12 triệu
sk: 2
chữ thừa không đúng khuôn
@999|shop|an|Hỏng
an: Cảnh này sai mẫu.`;
const duAn = (): DuAnDai => ({ id: 'dtest123', tao: 0, deTai: 'x', kieu: 'khampha', phut: 5, kho: '16:9', goi: 'vien', kieuNV: 'chibi', muc: 'can', duyetDan: false, ten: 'Phim thử', nguon: [], tt: 'cho', tram: 5, chu: '', tok: [], nhatKy: [],
  dienVien: [{ id: 'an', ten: 'An', vai: 'người dẫn chuyện', nhom: 'x', ao: '#112233' }, { id: 'ba', ten: 'Ba', vai: 'chủ quán', nhom: 'x', ao: '#445566' }] as DuAnDai['dienVien'],
  suKien: [{ so: 1, t: 'Quán mở năm 2019', nguon: [1] }, { so: 2, t: 'Tiền hộp 12 triệu mỗi tháng', nguon: [1] }],
  chuong: [1, 2].map(n => ({ ten: `Chương ${n}`, y: 'y', bc: 'bep', so: 2, sk: [], canh: docGon(GON).canh.map((c, k) => ({ id: `c${n}.${k + 1}`, tho: structuredClone(c.tho), tt: 'moi' as const, lan: 1 })) })) });

describe('Phim dài', () => {
  it('đọc khuôn gọn, bỏ riêng cảnh hỏng', () => { const r = docGon(GON); expect(r.canh).toHaveLength(2); expect(r.hong).toHaveLength(1); expect(r.canh[1].tho.muc).toEqual([{ t: 'tiền hộp mỗi tháng', v: '12 triệu' }]); expect(r.canh[1].tho.nguon).toEqual([2]); });
  it('viết ra rồi đọc lại không mất gì, và ngắn hơn JSON', () => { const x = docGon(GON).canh[1].tho, g = vietGon(x, 'c1.2'), l = docGon(g, true).canh[0]; expect(l.nhan).toBe('c1.2'); expect(l.tho).toEqual(x); expect(g.length).toBeLessThan(JSON.stringify(x).length); });
  it('cắt góc: cảnh người hai câu thành hai góc máy, cảnh thông tin giữ nguyên', () => { const [a, b] = docGon(GON).canh; expect(catGoc(a.tho).map(x => x.mau)).toEqual(['Một người dẫn chuyện', 'Cận mặt phản ứng']); expect(catGoc(b.tho)).toHaveLength(1); });
  it('dựng phim hợp lệ, có thẻ chương, nối đúng mã cảnh', () => { const { kq, noi } = dungPhimDai(duAn()); expect(kq.ok).toBe(true); if (!kq.ok) return; expect(kq.phim.canh).toHaveLength(noi.length); expect(noi).toEqual(['c1.1', 'c1.1', 'c1.2', 'c2.0', 'c2.1', 'c2.1', 'c2.2']); expect(khoangChuong(noi)).toEqual([{ chuong: 1, tu: 0, den: 3 }, { chuong: 2, tu: 3, den: 7 }]); });
  it('máy soát bắt số ngoài bảng sự kiện và câu lặp', () => { const d = duAn(), m0 = soatMay(d); expect(m0.has('c1.2')).toBe(false); expect(m0.get('c2.1')?.join()).toContain('lặp'); d.chuong[0].canh[1].tho.loi[0][2] = 'Mỗi tháng 45 triệu.'; expect(soatMay(d).get('c1.2')?.join()).toContain('45'); d.chuong[0].canh[1].tho.loi[0][2] = 'Ví dụ mỗi tháng 45 triệu.'; expect(soatMay(d).has('c1.2')).toBe(false); });
  it('máy soát bắt chữ dài trong sơ đồ nhiều ô', () => { const d = duAn(), c = d.chuong[0].canh[1]; c.tho = { ...c.tho, mau: 'Sơ đồ dòng chảy', muc: ['Shop trả hãng', 'Sàn tính phí', 'Nằm trong giá người mua phải trả', 'Khách trả'].map(t => ({ t })) }; expect(soatMay(d).get('c1.2')?.join()).toContain('22 ký tự'); });
  it('vá đúng cảnh được phép, cảnh khác không đổi', () => { const d = duAn(), moi = docGon(GON).canh[0].tho; moi.ten = 'Mới'; expect(vaCanh(d, [{ nhan: 'c1.2', tho: moi }, { nhan: 'c2.1', tho: moi }], new Set(['c1.2']))).toEqual(['c1.2']); expect(d.chuong[0].canh[1].tho.ten).toBe('Mới'); expect(d.chuong[1].canh[0].tho.ten).toBe('Mở quán'); });
  it('giữ tiếng đã lồng khi lời không đổi', () => { const d = duAn(), k = dungPhimDai(d).kq; if (!k.ok) throw new Error(); const t = [{ k: '0123456789abcdef', bd: 0.3, dai: 1.5, bien: '55' }]; k.phim.canh[0].tieng = t; k.phim.canh[2].tieng = t; d.chuong[0].canh[1].tho.loi[0][2] = 'Lời khác.'; const s = dungPhimDai(d, k.phim).kq; if (!s.ok) throw new Error(); expect(s.phim.canh[0].tieng).toEqual(t); expect(s.phim.canh[2].tieng).toBeUndefined(); });
  it('vai viết dài thì cắt gọn, không loại nhân vật', () => { const k = DienVien.safeParse(chuanVai({ id: 'minh', ten: 'Thầy Minh', ao: '#112233', vai: 'Người giảng giải. '.repeat(9) })); expect(k.success).toBe(true); });
  it('không kéo máy chủ MCP của tài khoản vào lời gọi AI', () => { const s = readFileSync('lib/ai.ts', 'utf8'); expect(s.match(/query\(\{ prompt/g)?.length).toBe(s.match(/strictMcpConfig: true/g)?.length); });
  it('dưới cổng 85 hoặc chưa chấm thì chỉ ra bản nháp', () => { expect(quaCong({ diem: 84 })).toBe(false); expect(quaCong({})).toBe(false); expect(quaCong({ diem: 85 })).toBe(true); });
  it('giám khảo phim dài dùng cùng thang neo với dây chuyền 10 trạm', () => { const cu = heThongChamKB('kinhdoanh60'); for (const d of HE_CHAM.split('\n').filter(x => /^- (18 đến 20|15 đến 17|11 đến 14|10 trở xuống)/.test(x))) expect(cu).toContain(d); expect(HE_CHAM.match(/^- 1[0-8] /gm)).toHaveLength(4); });
  it('thiếu đoạn hình thì báo lỗi, không ra phim cụt', async () => { expect(lechDai(329, 411)).toBe(true); expect(lechDai(NaN, 411)).toBe(true); expect(lechDai(401.7, 401.6)).toBe(false); const k = dungPhimDai(duAn()).kq; if (!k.ok) throw new Error(); await expect(ghepDoan(['/khong-co/doan.mp4'], k.phim)).rejects.toThrow('Thiếu một đoạn'); });
  it('chia khung theo phút và đọc token thật', () => { expect(chiaKhung(10)).toEqual({ canh: 130, chuong: 10 }); expect(tokTu({ usage: { input_tokens: 5, cache_creation_input_tokens: 100, cache_read_input_tokens: 900, output_tokens: 40 } })).toEqual({ vao: 105, nho: 900, ra: 40 }); });
});
