import { describe, expect, it } from 'vitest';
import { chiaMay, soCu } from '../lib/ba-chieu/dao-dien';
import { existsSync } from 'node:fs';
import { datAm, datNhac } from '../lib/ba-chieu/am';
import { BC3 } from '../lib/ba-chieu/boi-canh';
import { coVat3 } from '../lib/ba-chieu/do-vat';
import { TEN_BC3_MA, TEN_CU, TEN_HU, TEN_VAT_3D_MA } from '../lib/ba-chieu/ten';
import { apVa, boCu, danhSo, datCu, tuVanXuoi, vatTuChu } from '../lib/ba-chieu/tu-dong';
import { NHAC, TIENG_DONG } from '../lib/tieng';
import { chonGiong, datQuay, demTieng, docKichBan, dungPhim3D, heViet3D, KIEU_3D, nhacCham3D, quaCong3D, soat3D, tongDiem3D, uocTu, danDung, docMan } from '../lib/phim-3d';
import { kiemPhim } from '../lib/schema';

const KB = `TÊN: Lọ tiền của Hiền
CAPTION: Bán nhiều mà vẫn hết tiền #banhang
VAI hien | Hiền | nữ, 32 tuổi, chủ shop | tóc=bob | áo=#EF5B8C
VAI dung | Dũng | nam, 35 tuổi | tóc=ngan | áo=#2F7FD6
CẢNH shop dem mua | hien buon buong ngoi lo #9B7BE0; dung ngo khoanh | NHÃN Cuối tháng | MÀN Còn lại: Hộp=2 triệu; Lãi=900 nghìn
dan: [toan] Mình bán bốn mươi đơn một ngày, [vat lo] cuối tháng còn [can hien soc om] chín trăm nghìn.
dung (nghi ngờ): [quavai dung nghingo] Tiền đi đâu hết rồi?
dan: [manhinh] Riêng hộp giấy đã hai triệu.
hien (buồn): Em không biết.
dan: [tay hien nghi demtien] Mình ngồi đếm lại từng tờ.`;

describe('phim 3D: đọc kịch bản', () => {
  const k = docKichBan(KB, 'doithuong');
  it('đọc sạch, tách cảnh quá 4 câu', () => { expect(k.loi).toEqual([]); expect(k.ten).toBe('Lọ tiền của Hiền'); expect(k.canh.map(c => c.loi.length)).toEqual([4, 1]); expect(k.canh[0]).toMatchObject({ bc3: 'shop', gio: 'dem', mua: true }); expect(k.canh[0].nv[0]).toMatchObject({ id: 'hien', mat: 'buon', cam3: 'lo', ao: '#9b7be0' }); });
  it('cú máy bị bóc khỏi lời, nhớ đúng từ', () => { expect(k.canh[0].loi.every(l => !/[[\]]/.test(l[2]))).toBe(true); expect(k.cue[0].slice(0, 3).map(q => [q.j, q.w, q.cu.co])).toEqual([[0, 0, 'toan'], [0, 7, 'vat'], [0, 10, 'can']]); expect(k.cue[0][1].cu.vat).toBe('lo'); });
  it('kiểu gọi "bạn" có người dẫn riêng, kiểu kể "mình" thì vai chính kể', () => { expect(k.canh[0].loi[0][0]).toBe('hien'); expect(docKichBan(KB, 'dautron').canh[0].loi[0][0]).toBe('dan'); });
  it('dòng hỏng thì báo, không vỡ phim', () => { const x = docKichBan(KB + '\nxyz\nCẢNH saohoa | hien vui\ndan: [bay] Hết phim.\nma: chào', 'doithuong'); expect(x.loi.length).toBe(4); expect(kiemPhim(dungPhim3D(x, 'doithuong')).ok).toBe(true); });
  it('không để lọt gạch ngang dài', () => { expect(docKichBan(KB + '\ndan: Hết — thật rồi.', 'doithuong').canh.at(-1)!.loi.at(-1)![2]).toBe('Hết, thật rồi.'); });
});
describe('phim 3D: giọng từng vai', () => {
  it('hai người cùng giới không dùng chung giọng, tuổi và giới đúng', () => { const k = docKichBan('TÊN: x\nVAI lan | Lan | nữ, 32 tuổi | tóc=bob\nVAI mai | Mai | nữ, 45 tuổi, chủ tạp hóa\nVAI hung | Hùng | nam, 35 tuổi\nVAI ba | Bà Tư | nữ, 71 tuổi\nVAI be | Bin | nam, 8 tuổi\nCẢNH bep | lan vui\nlan: Chào.', 'doithuong'); expect(k.dienVien.map(d => d.giong)).toEqual(['ke', 'nutre', 'namtre', 'nugia', 'trecon']); });
  it('vai có chữ "nam" trong tên nơi chốn không bị nhầm', () => { expect(chonGiong('Mẹ', 'nữ 58 tuổi, nội trợ ở làng', '', [])).toBe('nugia'); expect(chonGiong('Anh Nam', 'nam 40 tuổi', '', ['namtre'])).toBe('namtram'); });
});
describe('phim 3D: cú máy theo tiếng', () => {
  it('mốc từ tăng dần, bám quãng lặng thật', () => { const u = uocTu('một hai, ba bốn', 2, '5555555555' + '0000000000' + '55555555555555555555'); expect(u[0]).toBe(0); expect(u[2]).toBe(1); expect([...u].sort((a, b) => a - b)).toEqual(u); });
  it('cú máy đổi đúng lúc từ được đọc', () => { const k = docKichBan(KB, 'doithuong'), c = { ...k.canh[1], dai: 4, tieng: [{ bd: 0.5, dai: 3, url: '/x.wav' }] } as never, q = datQuay(c, [{ j: 0, w: 3, cu: { co: 'can' } }], true); expect(q.quay![0].k).toBeCloseTo((0.5 + uocTu(k.canh[1].loi[0][2], 3)[3]) / 4, 2); });
  it('cú máy phủ kín cảnh, không trùng góc liền nhau, nhịp gần kênh mẫu', () => {
    for (const kieu of ['doithuong', 'dautron'] as const) { const r = kiemPhim(dungPhim3D(docKichBan(KB, kieu), kieu)); if (!r.ok) throw new Error(r.loi.join()); const p = r.phim;
      p.canh.forEach((c, i) => { const ds = chiaMay(p, c, i); expect(ds[0].bd).toBe(0); expect(ds.at(-1)!.kt).toBe(c.dai); ds.forEach((x, j) => { expect(x.kt).toBeGreaterThan(x.bd); expect(x.co in TEN_CU).toBe(true); if (j && !['vat', 'manhinh'].includes(x.co)) expect([x.co, x.v]).not.toEqual([ds[j - 1].co, ds[j - 1].v]); }); });
      const tb = p.canh.reduce((a, c) => a + c.dai, 0) / soCu(p); expect(tb).toBeGreaterThan(0.8); expect(tb).toBeLessThan(3.4); }
  });
});
describe('phim 3D: soát và chấm', () => {
  it('bắt lời ngắn, ngôi kể sai, kết không hỏi', () => { expect(soat3D(docKichBan(KB, 'doithuong'), 'doithuong', 120).join()).toMatch(/lời dài/); const s = soat3D(docKichBan(KB, 'dautron'), 'dautron', 30).join(); expect(s).toMatch(/gọi thẳng "bạn"/); expect(s).toMatch(/kết phải hỏi/); });
  it('điểm chặn theo trần từng tiêu chí, cổng 85', () => { expect(tongDiem3D({ mo: 999, chuyen: 999, hinh: 999, loi: 999, that: 999, ket: 999 })).toBe(100); expect(tongDiem3D(null)).toBe(0); expect(quaCong3D({ diem: 84 })).toBe(false); expect(quaCong3D({ diem: 85 })).toBe(true); });
  it('giám khảo nhận lỗi vòng trước để soát, vẫn phải chấm thật', () => { expect(nhacCham3D('KB')).toContain('KB'); const s = nhacCham3D('KB', { diem: 76, loi: ['sai số'] }); expect(s).toMatch(/76/); expect(s).toMatch(/sai số/); expect(s).toMatch(/không nâng cho đẹp/); });
  it('lời nhắc nêu đủ kho và không nhắc tên hai kênh mẫu', () => { for (const kieu of ['doithuong', 'dautron'] as const) { const h = heViet3D(kieu); for (const x of Object.keys(TEN_BC3_MA)) expect(h).toContain(x + '='); expect(h.length).toBeLessThan(5000); expect(h + JSON.stringify(KIEU_3D[kieu])).not.toMatch(/gymphim|hoathinhaimoingay|musclede/i); } });
  it('đếm tiếng bỏ cú máy', () => { expect(demTieng('[can hien soc] Mình bán, hai đơn!')).toBe(4); });
});

const TRAN = boCu(KB);
describe('phim 3D: máy tự dàn dựng, không gọi AI', () => {
  it('lời trần thành phim đủ cú, chạy lại không đổi, giữ số dòng', () => { for (const kieu of ['doithuong', 'dautron'] as const) { const a = datCu(TRAN, kieu); expect(a.split('\n').length).toBe(TRAN.split('\n').length); expect(datCu(a, kieu)).toBe(a); expect(boCu(a).split('\n').filter(x => /^(dan|hien|dung)/.test(x))).toEqual(TRAN.split('\n').filter(x => /^(dan|hien|dung)/.test(x))); const k = docKichBan(a, kieu); expect(k.loi).toEqual([]); expect(k.cue.flat().length).toBeGreaterThanOrEqual(6); } });
  it('không hiểu nhầm cụm dễ lẫn', () => { expect(vatTuChu('Rửa bát xong')).toBeUndefined(); expect(vatTuChu('nhét vào túi quần')).toBeUndefined(); expect(vatTuChu('bưng tô bún ra')).toBe('to'); expect(vatTuChu('con mèo nằm ngủ')).toBe('meo'); });
  it('truyện viết thường thành phim, không cần khuôn', () => { const s = 'Một ngày ở chợ\nSáng đó mình ra chợ mua rổ rau.\nMẹ: Sao con mua đắt thế?\nMình về nhà, chết lặng.\nĐêm mưa, mình ngồi đếm tiền ở văn phòng.', k = docKichBan(danDung(s, 'doithuong'), 'doithuong'); expect(k.loi).toEqual([]); expect(k.ten).toBe('Một ngày ở chợ'); expect(k.dienVien.length).toBe(2); expect(k.canh.map(c => c.bc3)).toEqual(expect.arrayContaining(['cho', 'vanphong'])); expect(kiemPhim(dungPhim3D(k, 'doithuong')).ok).toBe(true); expect(tuVanXuoi(TRAN, 'doithuong')).toBe(TRAN); });
  it('bản vá chỉ đụng dòng được gọi', () => { const r = apVa('a: 1\nb: 2\nc: 3', '2| b: hai\n3| XÓA\n1+| a: chèn\n9| x: thừa'); expect(r.kb).toBe('a: 1\na: chèn\nb: hai'); expect(r.so).toBe(3); expect(danhSo('x\ny')).toBe('1| x\n2| y'); });
  it('nhạc và tiếng tự đặt đều có tệp thật', () => { for (const kieu of ['doithuong', 'dautron'] as const) { const r = kiemPhim(dungPhim3D(docKichBan(danDung(TRAN, kieu), kieu), kieu)); if (!r.ok) throw new Error(r.loi.join()); const ds = datAm(datNhac(r.phim.canh, kieu)); expect(ds[0].nhac! in NHAC).toBe(true); for (const c of ds) for (const x of c.dong ?? []) { expect(x.k in TIENG_DONG).toBe(true); expect(x.t).toBeLessThan(c.dai); } } for (const [k, v] of Object.entries(NHAC)) expect(existsSync(`du-lieu/nhac/${v.tep}`), k).toBe(true); });
  it('màn hình điện thoại nhận cả khi thiếu tiêu đề', () => { expect(docMan('Còn lại: Hộp=2 triệu; Lãi=900')).toMatchObject({ td: 'Còn lại', muc: [{ t: 'Hộp', v: '2 triệu' }, { t: 'Lãi', v: '900' }] }); expect(docMan('Tuổi: 28; Hạn: 23:00')).toMatchObject({ td: 'Bảng theo dõi', muc: [{ t: 'Tuổi', v: '28' }, { t: 'Hạn', v: '23:00' }] }); });
  it('mã khai ra đều có hình', () => { for (const k of Object.keys(TEN_BC3_MA)) { expect(BC3[k], k).toBeTruthy(); expect(existsSync(`public/phim-3d/canh/${k}.jpg`), k).toBe(true); } for (const k of Object.keys(TEN_VAT_3D_MA)) expect(coVat3(k), k).toBeTruthy(); expect(Object.keys(TEN_HU).every(k => k.startsWith('x'))).toBe(true); });
});
