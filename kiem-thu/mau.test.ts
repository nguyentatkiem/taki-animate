import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kiemPhim, type TPhim } from '../lib/schema';
import { soat } from '../lib/soat';
import { chongLan, hopVai, vungHinh } from '../lib/engine/bocuc';
import { apMau, CONG_THUC, dungCanh, dungPhim, MAU_CANH, soCanhCua, type TBanTho } from '../lib/mau-canh';

const k0 = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8')));
if (!k0.ok) throw new Error(k0.loi.join('; '));
const mau = k0.phim, KHO3 = ['16:9', '9:16', '1:1'] as const;
/** Bản thô giả lập agent: mỗi nhịp đủ số cảnh tối thiểu, mẫu đầu tiên của nhịp, mục ví dụ dài vừa phải. */
/** Câu móc: câu đầu do nhân vật chính nói, ngắn (luật công thức kinh doanh). */
function moDauMai(t: TBanTho): TBanTho { const [c, ...r] = t.canh; return { ...t, canh: [{ ...c, loi: [['mai', 'lo lắng', 'Khách quen bỏ đi rồi sao?'], ...c.loi.slice(1)] as never }, ...r] }; }
function banTho(ma: string, them = 0): TBanTho {
  const ct = CONG_THUC[ma]; let n = 0;
  return moDauMai({ ten: 'Phim thử ' + ma, themDV: [], canh: ct.nhip.flatMap(nh => Array.from({ length: nh.so[0] + (them && nh.so[1] > nh.so[0] ? 1 : 0) }, (_, j) => { const m = nh.mau[(j + n++) % nh.mau.length], soMuc = MAU_CANH[m].soMuc?.[1] ?? 0;
    return { nhip: nh.ten, mau: m, ten: `${nh.ten} ${j + 1}`, loi: [['hung', 'điềm đạm', 'Câu lời ví dụ khá dài cho đúng một dòng phụ đề.'] as [string, string, string], ['mai', 'lo lắng', 'Câu thứ hai ngắn hơn một chút.'] as [string, string, string]], nv: ['hung', 'mai'], td: 'NHÃN NGẮN', muc: Array.from({ length: Math.min(soMuc, 5) }, (_, k) => ({ t: `Mục số ${k + 1} có chữ dài vừa phải để thử xuống dòng`, v: k % 2 ? '-120.000' : '2024' })) }; })) });
}

describe('40 mẫu cảnh', () => {
  it('có đủ 41 mẫu, mọi mẫu trong nhịp công thức đều có thật', () => { expect(Object.keys(MAU_CANH).length).toBe(41); for (const [k, ct] of Object.entries(CONG_THUC)) for (const n of ct.nhip) for (const m of n.mau) expect(MAU_CANH[m], `${k}: ${m}`).toBeTruthy(); });
  for (const kho of KHO3) it(`khổ ${kho}: mỗi mẫu dựng ra cảnh hợp lệ, hình không đè người, không bị ép chật, không lỗi bố cục`, () => {
    for (const [ten, m] of Object.entries(MAU_CANH)) {
      const p = { ...mau, kho }, c = dungCanh(p, { mau: ten, ten, loi: [['hung', 'vui', 'Lời ví dụ.'], ['mai', 'lo lắng', 'Câu đáp lại.']], nv: ['hung', 'mai', 'linh'], td: 'NHÃN', muc: m.vd }, 0);
      const k = kiemPhim({ ...p, canh: [c] }); expect(k.ok, `${ten}: ${k.ok ? '' : k.loi.join('; ')}`).toBe(true); if (!k.ok) continue;
      const cc = k.phim.canh[0]; expect(cc.nv.length, ten).toBeGreaterThanOrEqual(m.nv[0]); expect(cc.nv.length, ten).toBeLessThanOrEqual(m.nv[1]);
      if (cc.hinh && cc.hinh.k !== 'dong') { const v = vungHinh(k.phim, cc); expect(v.w, ten).toBeGreaterThanOrEqual(56); expect(v.h, ten).toBeGreaterThanOrEqual(56); for (const h of hopVai(k.phim, cc)) expect(chongLan(v, h), `${ten} ${kho}`).toBeLessThanOrEqual(h.w * h.h * 0.06); }
      const vai = hopVai(k.phim, cc); for (let a = 0; a < vai.length; a++) for (let b = a + 1; b < vai.length; b++) expect(chongLan(vai[a], vai[b]), `${ten} ${kho}: hai vai đè nhau`).toBeLessThan(vai[a].w * vai[a].h * 0.12);
      expect(soat(k.phim).filter(d => d.loai === 'bc'), ten).toEqual([]);
    }
  });
  it('áp mẫu lên cảnh đang có: giữ tên, lời và tiếng đã lồng; đổi bố cục theo mẫu', () => {
    const p = kiemPhim({ ...mau, canh: mau.canh.map((c, i) => (i === 1 ? { ...c, tieng: c.loi.map((_, j) => ({ k: 'a'.repeat(16), bd: 0.3 + j * 2, dai: 1.5, bien: '9' })), dai: 7.7 } : c)) });
    expect(p.ok).toBe(true); if (!p.ok) return;
    for (const m of Object.keys(MAU_CANH)) { const r = apMau(p.phim, 1, m); expect(r.ok, m).toBe(true); if (!r.ok) continue; const c = r.phim.canh[1]; expect(c.mau).toBe(m); expect(c.loi).toEqual(p.phim.canh[1].loi); expect(c.tieng).toEqual(p.phim.canh[1].tieng); expect(c.dai).toBe(7.7); expect(c.ten).toBe(p.phim.canh[1].ten); }
  });
});

describe('3 công thức phim', () => {
  for (const ma of Object.keys(CONG_THUC)) it(`${CONG_THUC[ma].ten}: bản thô đủ nhịp dựng ra phim hợp lệ, đủ lời, không lệch công thức, không lỗi bố cục ở cả 3 khổ`, () => {
    for (const them of [0, 1]) {
      const tho = banTho(ma, them), [a, b] = soCanhCua(CONG_THUC[ma]);
      for (const kho of KHO3) { const { kq, lech } = dungPhim({ ...mau, kho } as TPhim, ma, tho); expect(kq.ok, kq.ok ? '' : kq.loi.join('; ')).toBe(true); if (!kq.ok) continue; expect(lech).toEqual([]);
        expect(kq.phim.canh.length).toBeGreaterThanOrEqual(a); expect(kq.phim.canh.length).toBeLessThanOrEqual(b); expect(kq.phim.cachKe).toBe(CONG_THUC[ma].cachKe);
        expect(kq.phim.canh.every(c => c.loi.length > 0)).toBe(true); expect(soat(kq.phim).filter(d => d.loai === 'bc')).toEqual([]); }
    }
  });
  it('bản thô sai công thức bị chỉ ra từng chỗ: thiếu nhịp, mẫu không thuộc nhịp, thiếu mục', () => {
    const tho = banTho('kinhdoanh60'); tho.canh = tho.canh.filter(c => c.nhip !== 'Kết'); tho.canh[0] = { ...tho.canh[0], mau: 'Bản đồ có đường đi', muc: [] };
    const { kq, lech } = dungPhim(mau, 'kinhdoanh60', tho); expect(kq.ok).toBe(true);
    expect(lech.some(x => x.includes('nhịp "Kết"'))).toBe(true); expect(lech.some(x => x.includes('cảnh 1 thuộc nhịp "Câu móc"'))).toBe(true); expect(lech.some(x => x.includes('cảnh 1 (Bản đồ có đường đi) cần ít nhất 2 mục'))).toBe(true);
  });
  it('diễn viên lạ trong bản thô được thay bằng người dẫn; diễn viên mới khai trong themDV được nhận', () => {
    const tho = banTho('trandanh'); tho.canh[0].loi = [['tuong-x', 'quyết liệt', 'Câu của một người không có trong đoàn.']]; tho.canh[1].loi = [['tuong-moi', 'quyết liệt', 'Câu của tướng mới.']];
    tho.themDV = [{ id: 'tuong-moi', ten: 'Tướng quân', vai: 'Chỉ huy', ao: '#7F1D1D', phuc: 'giap' }];
    const { kq } = dungPhim(mau, 'trandanh', tho); expect(kq.ok).toBe(true); if (!kq.ok) return;
    expect(kq.phim.canh[0].loi[0][0]).toBe(mau.dienVien[0].id); expect(kq.phim.canh[1].loi[0][0]).toBe('tuong-moi'); expect(kq.phim.dienVien.some(d => d.id === 'tuong-moi')).toBe(true);
  });
});

describe('nắn bản thô', () => {
  it('mục thiếu chữ lấy chữ từ số, số dài cắt theo từ, chữ dài cắt gọn, bản sau nắn qua được khuôn', async () => {
    const { nanBanTho, BanTho } = await import('../lib/mau-canh');
    const x = nanBanTho({ ten: 'Thử', canh: [{ mau: 'Dòng thời gian', ten: 'a', loi: [['hung', 'vui', 'Câu.']], muc: [{ v: '938' }, { t: 'Trận chiến', v: 'Mùa đông năm 938 sau Công nguyên' }, {}], td: 'x'.repeat(60) }, { mau: 'Thẻ tiêu đề', ten: 'b', loi: [['hung', 'vui', 'Câu.']] }, { mau: 'Thẻ tiêu đề', ten: 'c', loi: [['hung', 'vui', 'Câu.']] }] }) as { canh: { muc: { t: string; v?: string }[]; td: string }[] };
    expect(x.canh[0].muc).toEqual([{ t: '938' }, { t: 'Trận chiến', v: 'Mùa đông năm 938' }]); expect(x.canh[0].td.length).toBe(40);
    expect(BanTho.safeParse(x).success).toBe(true);
  });
});
