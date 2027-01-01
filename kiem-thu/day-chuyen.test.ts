import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { cauBatThuong, chuanHashtag, congSoat, doGiong, locSuKien, phanTram, tramDo, trungVoi, tuCam, TRAM, type DongSoat, type Nguon, type Viec } from '../lib/day-chuyen';
import { CONG_THUC, MAU_CANH, type TBanTho } from '../lib/mau-canh';
import { kiemPhim, type TPhim } from '../lib/schema';

const k0 = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8')));
if (!k0.ok) throw new Error(k0.loi.join('; '));
const mau = k0.phim;

describe('phép kiểm thuần của dây chuyền', () => {
  it('so trùng đề tài: bỏ dấu, bỏ hư từ; đề tài khác hẳn thì không trùng', () => {
    expect(doGiong('Trận Bạch Đằng năm 938', 'trận bạch đằng 938')).toBeGreaterThan(0.8);
    expect(trungVoi('Vì sao quán trà sữa đông khách mà vẫn lỗ', ['Quán trà sữa đông khách vẫn lỗ vì sao', 'Trận Bạch Đằng'])).toBe('Quán trà sữa đông khách vẫn lỗ vì sao');
    expect(trungVoi('Bên trong máy in hóa đơn nhiệt', ['Trận Bạch Đằng 938', 'Tiệm bánh mì cuối tháng không dư tiền'])).toBeNull();
  });
  it('cổng Tra cứu: loại dòng không nguồn và dòng có số không có trong văn bản nguồn', () => {
    const ng: Nguon[] = [{ so: 1, ten: 'A', url: 'https://vi.wikipedia.org/a', mien: 'vi.wikipedia.org', doan: 'Năm 938, Ngô Quyền đánh tan quân Nam Hán. Quân số 1.000 người.' }];
    const { giu, loai } = locSuKien([{ t: 'Trận đánh năm 938', nguon: [1] }, { t: 'Quân số 1.000 người', nguon: [1] }, { t: 'Không có nguồn', nguon: [] }, { t: 'Nguồn lạ', nguon: [7] }, { t: 'Năm 939 Ngô Quyền xưng vương', nguon: [1] }], ng);
    expect(giu.map(g => g.t)).toEqual(['Trận đánh năm 938', 'Quân số 1.000 người']); expect(giu.map(g => g.so)).toEqual([1, 2]);
    expect(loai.map(l => l.lyDo)).toEqual(['không có nguồn', 'không có nguồn', 'số 939 không có trong nguồn']);
  });
  it('cổng Soát sự thật: phim kiến thức chặn cả câu thiếu nguồn, phim kinh doanh chỉ chặn câu sai', () => {
    const ds: DongSoat[] = [{ canh: 1, cau: 1, chu: 'a', kieu: 'nguon', suKien: [1], ghi: '' }, { canh: 2, cau: 1, chu: 'b', kieu: 'thieu', suKien: [], ghi: '' }, { canh: 3, cau: 1, chu: 'c', kieu: 'vidu', suKien: [], ghi: '' }];
    expect(congSoat('trandanh', ds).dat).toBe(false); expect(congSoat('giaima', ds).xau).toHaveLength(1); expect(congSoat('kinhdoanh60', ds).dat).toBe(true);
    expect(congSoat('kinhdoanh60', [...ds, { canh: 4, cau: 1, chu: 'd', kieu: 'sai', suKien: [], ghi: '' }]).dat).toBe(false);
  });
  it('tiến độ và trạm dang dở', () => {
    const tram = TRAM.map(() => ({ tt: 'chua' as const, soAI: 0 })) as Viec['tram'];
    tram[0] = { tt: 'xong', soAI: 0 }; tram[1] = { tt: 'xong', soAI: 1 }; tram[2] = { tt: 'chay', soAI: 1 };
    expect(tramDo({ tram })).toBe(2); expect(phanTram({ tram, tt: 'chay', tienDo: { tram: 2, k: 0.5, chu: '' } })).toBe(25); expect(phanTram({ tram, tt: 'xong' })).toBe(100);
  });
  it('lồng tiếng: bắt câu đọc nhanh hoặc chậm bất thường; gói đăng bài: chặn cụm cấm, chuẩn hashtag', () => {
    expect(cauBatThuong([{ canh: 1, chu: 'x', tieng: 10, dai: 2.5 }, { canh: 2, chu: 'y', tieng: 12, dai: 1 }, { canh: 3, chu: 'z', tieng: 2, dai: 3 }]).map(c => c.canh)).toEqual([2, 3]);
    expect(tuCam('Bí quyết thần thánh giúp bao lãi')).toEqual(['thần thánh', 'bao lãi']);
    expect(chuanHashtag(['Kinh doanh', '#trà sữa', 'kinh doanh', 'a', 'Quản lý quán'])).toEqual(['#kinhdoanh', '#trasua', '#quanlyquan']);
  });
});

// ---------- Chạy cả dây chuyền với AI, tra cứu và giọng giả lập ----------
/** Câu móc: câu đầu do nhân vật chính nói, ngắn (luật công thức kinh doanh). */
function moDauMai(t: TBanTho): TBanTho { const [c, ...r] = t.canh; return { ...t, canh: [{ ...c, loi: [['mai', 'lo lắng', 'Khách quen bỏ đi rồi sao?'], ...c.loi.slice(1)] as never }, ...r] }; }
function banTho(ma: string, nguon = false): TBanTho {
  const ct = CONG_THUC[ma]; let n = 0;
  return moDauMai({ ten: 'Phim thử ' + ma, themDV: [], canh: ct.nhip.flatMap(nh => Array.from({ length: nh.so[0] }, (_, j) => { const m = nh.mau[(j + n++) % nh.mau.length], soMuc = MAU_CANH[m].soMuc?.[1] ?? 0;
    return { nhip: nh.ten, mau: m, ten: `${nh.ten} ${j + 1}`, loi: [['hung', 'điềm đạm', 'Câu lời ví dụ khá dài cho đúng một dòng phụ đề.'] as [string, string, string]], nv: ['hung', 'mai'], td: 'NHÃN NGẮN', muc: Array.from({ length: Math.min(soMuc, 4) }, (_, k) => ({ t: `Mục số ${k + 1}`, v: '2024' })), ...(nguon ? { nguon: [1] } : {}) }; })) });
}
const goi: string[] = [];
let diemKB = 90, soatSai = false;
vi.mock('../lib/ai', async goc => {
  const that = await goc<typeof import('../lib/ai')>();
  return { ...that, goiAI: vi.fn(async (he: string, loi: string, _anh?: unknown, model?: string) => {
    if (he.includes('agent Tra cứu')) { goi.push('tracuu'); return JSON.stringify({ suKien: Array.from({ length: 6 }, (_, i) => ({ t: `Sự kiện số ${i + 1} của quán`, nguon: [1] })), mauThuan: [] }); }
    if (he.includes('Agent Câu mở')) { goi.push('caumo'); return JSON.stringify({ mo: [{ kieu: 'nghichly', cau: 'Quán *đông nghịt* mà vẫn lỗ.', td: 'ĐÔNG MÀ LỖ' }, { kieu: 'noidau', cau: 'Bán mãi cả năm trời mà sổ sách vẫn không thấy *lãi*?', td: 'KHÔNG LÃI' }, { kieu: 'conso', cau: 'Chỉ ba tháng thôi, cả vốn liếng mất trắng không còn gì.', td: '3 THÁNG' }] }); }
    if (he.includes('giám khảo chấm câu mở')) { goi.push('chammo:' + model); return JSON.stringify({ diem: [10, 18, 12, 11] }); }
    if (he.includes('giám khảo chấm kịch bản')) { goi.push('cham:' + model); const d = Math.round(diemKB / 5); return JSON.stringify({ hook: d, camXuc: d, giaTri: d, deHieu: d, cta: d, sua: ['cảnh 1 cần câu móc mạnh hơn'] }); }
    if (he.includes('Bạn là biên kịch')) { goi.push('bienkich'); const ma = Object.keys(CONG_THUC).find(k => he.includes(`công thức "${CONG_THUC[k].ten}"`)) ?? 'kinhdoanh60'; return JSON.stringify(banTho(ma, !CONG_THUC[ma].khongTraCuu)); }
    if (he.includes('agent Soát sự thật')) { goi.push('soat'); const cau = [...loi.matchAll(/ (c\d+\.\d+) /g)].map(m => m[1]); return JSON.stringify({ cau: cau.map((ma, i) => ({ ma, kieu: soatSai && i === 0 ? 'sai' : 'nguon', suKien: [1], ghi: '' })) }); }
    throw new Error('lời dặn lạ: ' + he.slice(0, 60));
  }) };
});
vi.mock('../lib/may-chu/tra-cuu', () => ({ traCuu: vi.fn(async () => ({ nguon: [1, 2].map(so => ({ so, ten: 'Trang ' + so, url: `https://vi.example.org/${so}`, mien: `trang${so}.vn`, doan: 'Văn bản nguồn đủ dài. '.repeat(20) })), ghi: ['Tìm giả lập'] })) }));
vi.mock('../lib/may-chu/nghe-lai', () => ({ NGUONG_KHOP: 0.75, timWhisper: () => '/gia/mlx_whisper', ngheLai: vi.fn(async (ds: { k: string; goc: string }[]) => ds.map((c, i) => ({ ...c, nghe: i === 0 ? 'đọc sai hẳn' : c.goc, khop: i === 0 ? 0.2 : 1 }))) }));
vi.mock('../lib/may-chu/giong', () => ({ dsDongCo: vi.fn(async () => [{ ma: 'vieneu', sanSang: true, lyDo: null }]), longTieng: vi.fn(async (p: TPhim) => ({ soCau: p.canh.length, soMoi: p.canh.length, soCanh: p.canh.length, lenh: p.canh.flatMap((c, i) => [{ op: 'dat', duong: `canh.${i}.tieng`, giaTri: c.loi.map((_, j) => ({ k: 'ab'.repeat(8), bd: 0.3 + j * 3, dai: 2.6, bien: '5' })) }, { op: 'dat', duong: `canh.${i}.dai`, giaTri: 3.4 }]) })) }));

type MoDun = typeof import('../lib/may-chu/day-chuyen');
let dc: MoDun, tam = '';
const choDen = async (id: string, dk: (v: Viec) => boolean) => { for (let i = 0; i < 400; i++) { const v = dc.layViec(id)!; if (dk(v)) return v; await new Promise(r => setTimeout(r, 10)); } const v = dc.layViec(id); throw new Error('quá giờ, trạng thái ' + JSON.stringify(v?.tt) + ' ' + JSON.stringify(v?.tram.map(t => t.tt)) + ' ' + JSON.stringify(v?.choDuyet) + ' ' + JSON.stringify([v?.nhatKy.slice(-4), v?.lyDo])); };
beforeAll(async () => { tam = mkdtempSync(path.join(os.tmpdir(), 'taki-dc-')); process.chdir(tam); dc = await import('../lib/may-chu/day-chuyen'); });

describe('dây chuyền chạy thật với AI giả lập', () => {
  it('chế độ b: chạy 4 trạm, dừng duyệt kịch bản; duyệt thì chạy tiếp tới trước khi xuất; ghi đủ sản phẩm từng trạm', async () => {
    goi.length = 0; diemKB = 90;
    const v = await dc.themViec({ deTai: 'Vì sao quán trà sữa đông khách mà vẫn lỗ', ma: 'kinhdoanh60', cheDo: 'b', phim: mau });
    let x = await choDen(v.id, y => y.tt === 'dung');
    expect(x.choDuyet).toBe('kb'); expect(x.tram.slice(0, 4).map(t => t.tt)).toEqual(['xong', 'xong', 'xong', 'xong']); expect(x.kq.diemKB).toBe(90);
    expect(goi).toEqual(['tracuu', 'bienkich', 'bienkich', 'cham:opus', 'cham:opus', 'caumo', 'chammo:opus', 'cham:opus', 'soat']); // 2 bản đầu theo 2 góc kể; câu mở được nâng riêng rồi chấm lại; giám khảo dùng model khác model viết
    for (const f of ['goc.json', 'nguon.json', 'su-kien.json', 'kich-ban.json', 'soat-su-that.json']) expect(existsSync(path.join(dc.THU_MUC_DC, v.id, f)), f).toBe(true);
    await dc.lenhViec(v.id, 'duyet');
    x = await choDen(v.id, y => y.tt === 'dung');
    expect(x.choDuyet).toBe('xuat'); expect(x.tram.slice(4, 8).map(t => t.tt)).toEqual(['xong', 'xong', 'bo', 'xong']);
    const p = kiemPhim(await dc.doc(v.id, 'phim.json')); expect(p.ok).toBe(true); if (p.ok) { expect(p.phim.canh.every(c => c.tieng?.length === c.loi.length)).toBe(true); expect(p.phim.dongCo).toBe('vieneu'); }
    expect(existsSync(path.join(dc.THU_MUC_DC, v.id, 'nghe-lai.json'))).toBe(true); expect(JSON.stringify(x.tram[7])).toMatch(/1 câu nghi đọc sai/);
    expect(x.soLanAI).toBe(9);
    const kb = await dc.doc<{ tho: TBanTho }>(v.id, 'kich-ban.json'); expect(kb?.tho.canh[0].loi[0][2]).toBe('Quán *đông nghịt* mà vẫn lỗ.'); expect(kb?.tho.canh[0].td).toBe('ĐÔNG MÀ LỖ');
  });
  it('cổng Biên kịch: dưới 85 điểm thì viết 2 bản đầu và sửa tối đa 4 lần rồi dừng chờ người; bấm cho qua thì đi tiếp', async () => {
    goi.length = 0; diemKB = 70;
    const v = await dc.themViec({ deTai: 'Tiệm bánh mì cuối tháng không dư tiền', ma: 'kinhdoanh60', cheDo: 'b', phim: mau });
    const x = await choDen(v.id, y => y.tt === 'dung');
    expect(x.choDuyet).toBe('cong'); expect(x.lyDo).toContain('70/100'); expect(goi.filter(g => g === 'bienkich')).toHaveLength(6);
    const kb = await dc.doc<{ lan: unknown[] }>(v.id, 'kich-ban.json'); expect(kb?.lan).toHaveLength(7);
    diemKB = 90; await dc.lenhViec(v.id, 'duyet');
    const y = await choDen(v.id, z => z.tram[3].tt === 'xong'); expect(y.tram[2].cong?.dat).toBe(false); expect(y.nhatKy.some(n => n.chu.includes('cho qua'))).toBe(true);
    await dc.lenhViec(v.id, 'huy');
  });
  it('soát sự thật bắt câu sai thì trả biên kịch sửa một lần; trần lần gọi AI chặn việc tốn kém', async () => {
    goi.length = 0; diemKB = 90; soatSai = true;
    const v = await dc.themViec({ deTai: 'Shop quần áo khách không quay lại', ma: 'kinhdoanh60', cheDo: 'b', tran: 11, phim: mau });
    const x = await choDen(v.id, y => y.tt === 'dung');
    expect(goi).toEqual(['tracuu', 'bienkich', 'bienkich', 'cham:opus', 'cham:opus', 'caumo', 'chammo:opus', 'cham:opus', 'soat', 'bienkich', 'cham:opus']);
    expect(x.choDuyet).toBe('tran'); expect(x.soLanAI).toBe(11);
    soatSai = false; await dc.lenhViec(v.id, 'duyet');
    const y = await choDen(v.id, z => z.tram[3].tt === 'xong'); expect(y.tran).toBeGreaterThanOrEqual(12);
    await dc.lenhViec(v.id, 'huy');
  });
  it('công thức hư cấu (truyện ngắn có thoại) bỏ qua trạm Tra cứu, biên kịch nhận lời dặn hư cấu', async () => {
    goi.length = 0; diemKB = 90;
    const v = await dc.themViec({ deTai: 'Hai chị em tranh nhau cái điều khiển ti vi', ma: 'truyenngan', cheDo: 'b', phim: mau });
    const x = await choDen(v.id, y => y.tt === 'dung');
    expect(x.tram[1].tt).toBe('bo'); expect(goi).toEqual(['bienkich', 'bienkich', 'cham:opus', 'cham:opus', 'caumo', 'chammo:opus', 'cham:opus', 'soat']); expect(x.choDuyet).toBe('kb');
    await dc.lenhViec(v.id, 'huy');
  });
  it('máy chủ tắt giữa chừng: nạp lại từ đĩa và chạy tiếp từ trạm dang dở, không làm lại trạm đã xong', async () => {
    goi.length = 0; diemKB = 90;
    const v = await dc.themViec({ deTai: 'Bên trong quán cà phê mang đi', ma: 'kinhdoanh60', cheDo: 'b', phim: mau });
    await choDen(v.id, y => y.tt === 'dung');
    // Máy chủ tắt là vòng chạy cũ mất hẳn: chờ nó khép lại đã, không thì nó đọc phải tệp đang ghi dở ở dưới.
    const g = (globalThis as unknown as { __takiDC: { viec: Map<string, Viec>; nap: boolean; dangChay: boolean; hen?: unknown } }).__takiDC;
    for (let i = 0; i < 400 && (g.dangChay || g.hen); i++) await new Promise(r => setTimeout(r, 5)); expect(g.dangChay).toBe(false);
    // Giả lập máy chủ tắt khi trạm 5 đang chạy: ghi trạng thái dở lên đĩa rồi xóa bộ nhớ.
    const dia = JSON.parse(readFileSync(path.join(dc.THU_MUC_DC, v.id, 'viec.json'), 'utf8')) as Viec;
    dia.tt = 'chay'; dia.daDuyet = ['kb']; dia.choDuyet = undefined; dia.tram[4] = { tt: 'chay', soAI: 0, bd: Date.now() };
    await dc.viet(v.id, 'viec.json', dia); g.viec.clear(); g.nap = false; goi.length = 0;
    dc.kichHang();
    const x = await choDen(v.id, y => y.tt === 'dung' && y.choDuyet === 'xuat');
    expect(goi).toEqual([]); expect(x.tram.slice(0, 8).map(t => t.tt)).toEqual(['xong', 'xong', 'xong', 'xong', 'xong', 'xong', 'bo', 'xong']);
  });
});

describe('gói Claude hết hạn mức', () => {
  it('nhận ra lỗi hết hạn mức, không nhầm lỗi thường', async () => {
    const { HET_MUC } = await import('../lib/may-chu/day-chuyen');
    expect(HET_MUC.test("Claude Code returned an error result: You've hit your weekly limit · resets Dec 19 at 1pm")).toBe(true);
    expect(HET_MUC.test('AI không trả JSON')).toBe(false);
  });
});
