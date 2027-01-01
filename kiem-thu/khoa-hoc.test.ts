import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHAT } from '../lib/ba-chieu/chat-hinh';
import { coCaDung } from '../lib/ba-chieu/mo-hinh';
import { TEN_CHAT3 } from '../lib/ba-chieu/ten';
import { DONG_KH, MON_KH, NEN_KH } from '../lib/ba-chieu/ten-khoa-hoc';
import { choDong, chieuOng, demSo, LICH, tangOng } from '../lib/ba-chieu/khoa-hoc';
import { cumChu } from '../lib/ba-chieu/phim';
import { loiMon, phatMon } from '../lib/ba-chieu/soat-hinh';
import { chiaKH, docCho, dongGio, heVietKH, laNgan, tuVanKH } from '../lib/khoa-hoc';
import { doanHop } from '../lib/may-chu/tra-cuu';
import { MAU_KH } from '../lib/khoa-hoc-mau';
import { danDung, datQuay, doanDang, docKichBan, docNguon3D, dungPhim3D, heViet3D, KIEU_3D, soat3D } from '../lib/phim-3d';
import { kiemPhim } from '../lib/schema';
import { TIENG_DONG } from '../lib/tieng';

const dung = (chu: string) => { const r = kiemPhim(dungPhim3D(docKichBan(danDung(chu, 'khoahoc'), 'khoahoc'), 'khoahoc')); if (!r.ok) throw new Error(r.loi.join('; ')); return r.phim; };
describe('phim khoa học', () => {
  it('kịch bản mẫu đọc sạch, qua khuôn phim, giữ bàn dựng và lệnh', () => { for (const m of MAU_KH) { const k = docKichBan(m.kb, 'khoahoc'); expect(k.loi, m.ten).toEqual([]); expect(k.kiem!.length).toBeGreaterThan(0); const p = dung(m.kb); expect(p.kh!.vat.length, m.ten).toBeGreaterThanOrEqual(laNgan(m.giay ?? 90) ? 3 : 5); expect(p.canh.flatMap(c => c.kh ?? []).length).toBe(p.canh.flatMap(c => c.loi).length); } });
  it('món khai ra đều có hình', () => { for (const k of Object.keys(MON_KH)) expect(coCaDung(k) || ['ong', 'day', 'nguoi'].includes(k), k).toBe(true); });
  it('dòng sai thì báo rõ, không vỡ phim', () => { const k = docKichBan('TÊN: x\nNỀN: hanhtinh\nVẬT a | hop | 0,0\nVẬT a | cau\nVẬT b | robot\nVẬT c | cau | tren zz\ndan: Một câu. | hien a; bay a; hien q; to a', 'khoahoc'); expect(k.loi.join()).toMatch(/hanhtinh.*bị trùng.*robot.*zz.*bay.*"q".*thiếu con số/); expect(k.canh[0].kh![0].lenh).toEqual(['hien a']); });
  it('một số lẻ là độ dày ống, không phải nhãn', () => { const v = docKichBan('TÊN: x\nVẬT a | hop | 0,0\nVẬT b | hop | 2,0\nVẬT o | ong | a > b | 0.1 | Ống hơi\ndan: Ống nối hai hộp. | hien o', 'khoahoc').ban!.vat[2]; expect(v).toMatchObject({ co: [1, 0.1, 0.1], ten: 'Ống hơi' }); });
  it('chỗ đặt', () => { expect(docCho('trên bom 0.5, 0')).toBe('tren bom 0.5,0'); expect(docCho('1, -2.5')).toBe('1,-2.5'); expect(docCho('a > 2,1 > b')).toBe('a>2,1>b'); expect(docCho('đâu đó')).toBeNull(); });
  it('cú máy phủ kín phim, không cú nào quá dài', () => { for (const m of MAU_KH) { const cu = chiaKH(dung(m.kb)); cu.forEach((c, i) => { if (i) expect(c.bd).toBeCloseTo(cu[i - 1].kt, 5); expect(c.kt - c.bd).toBeLessThan(3); }); } });
  it('có tiếng thật thì lệnh chạy theo câu đọc', () => { const k = docKichBan(MAU_KH[0].kb, 'khoahoc'), c = { ...k.canh[0], dai: 10, tieng: [{ bd: 0.1, dai: 2 }, { bd: 4.05, dai: 2 }, { bd: 7.05, dai: 2 }] } as never, r = datQuay(c, [], true); expect(r.kh!.map(e => e.k)).toEqual([0, 0.4, 0.7]); const v = dongGio({ canh: [r] }).viec; expect(v.find(x => x.v === 'cat')!.t).toBeGreaterThan(4); });
  it('tiếng động đều có tệp thật', () => { for (const m of MAU_KH) for (const c of dung(m.kb).canh) for (const x of c.dong ?? []) expect(TIENG_DONG[x.k], x.k).toBeTruthy(); });
  it('bài viết thường thành phim, không cần khuôn; khuôn sẵn thì giữ nguyên', () => { const s = tuVanKH('Vì sao cái bơm xe đạp nóng lên khi bơm nhanh?\nBạn ép pít tông xuống, khí bên trong bị nén lại.\nNước trong nồi sôi thì bốc hơi.'); const p = dung(s); expect(p.kh!.vat.map(v => v.k)).toEqual(expect.arrayContaining(['piston', 'noi'])); expect(p.canh[0].kh!.some(e => e.lenh.some(l => l.startsWith('hien')))).toBe(true); expect(tuVanKH(MAU_KH[0].kb)).toBe(MAU_KH[0].kb); expect(dung('Hôm nay chúng ta nói về một điều rất lạ.').canh.length).toBe(1); });
  it('máy soát bắt thiếu sự cố, thiếu câu hỏi, thiếu dòng KIỂM', () => { const r = soat3D(docKichBan('TÊN: x\nVẬT a | hop | 0,0\ndan: Đây là cái hộp. | hien a', 'khoahoc'), 'khoahoc', 90).join(); expect(r).toMatch(/sự cố/); expect(r).toMatch(/câu hỏi/); expect(r).toMatch(/KIỂM/); });
  it('lời nhắc nêu đủ món, lệnh, nền; không nhắc tên kênh mẫu', () => { const h = heViet3D('khoahoc'); for (const x of [...Object.keys(MON_KH), ...Object.keys(DONG_KH), ...Object.keys(NEN_KH)]) expect(h).toContain(x + '='); expect(h + JSON.stringify(KIEU_3D.khoahoc) + JSON.stringify(MAU_KH)).not.toMatch(/tại sao lại thế/i); });
});
describe('chất hình và khuôn người', () => {
  it('chất nào cũng có luật vẽ và ảnh mẫu', () => { for (const k of Object.keys(TEN_CHAT3)) { expect(CHAT[k as keyof typeof CHAT], k).toBeTruthy(); expect(existsSync(`public/phim-3d/chat/${k}.jpg`), k).toBe(true); } for (const k of Object.keys(KIEU_3D)) expect(existsSync(`public/phim-3d/${k}.jpg`), k).toBe(true); });
  it('đổi chất hình không đổi lời', () => { const k = docKichBan(MAU_KH[1].kb, 'khoahoc'), a = kiemPhim(dungPhim3D(k, 'khoahoc', { chat: 'datset' })); if (!a.ok) throw new Error(a.loi.join()); expect(a.phim.chat3).toBe('datset'); expect(a.phim.canh.map(c => c.loi)).toEqual(dung(MAU_KH[1].kb).canh.map(c => c.loi)); });
  it('vai trong phim không trùng khuôn mặt, tả khuôn thì theo lời tả', () => { const da: never[] = []; for (let i = 0; i < 5; i++) da.push({ id: 'v' + i, ...doanDang('30 tuổi', i % 2 === 0, 30, false, da) } as never); const kh = da.map(v => (v as { khuon?: string }).khuon); expect(new Set(kh).size).toBe(5); const k = docKichBan('TÊN: x\nVAI a | An | nam, 40 tuổi | khuôn=vuong | dáng=map\nCẢNH shop | a vui\na: Chào bạn.', 'doithuong'); expect(k.loi).toEqual([]); expect(k.dienVien.find(v => v.id === 'a')).toMatchObject({ khuon: 'vuong', than3: 'map' }); });
});
describe('phim khoa học ngắn và máy soát', () => {
  it('ống biết chiều chảy: vòng kín đi một chiều', () => { const c = chieuOng([{ id: 'x', a: 'a', b: 'b' }, { id: 'y', a: 'b', b: 'c' }, { id: 'z', a: 'c', b: 'a' }]); expect(new Set(c.values()).size).toBe(1); });
  it('nhiều ống cùng một cặp món thì mỗi ống một tầng', () => { const v = [{ id: 'a' }, { id: 'b' }, { id: 'o1', cho: 'a>b' }, { id: 'o2', cho: 'b>a' }, { id: 'o3', cho: 'a>b' }]; expect(v.map(x => tangOng(v, x.id))).toEqual([0, 0, 0, 1, -1]); });
  it('đống xếp không trùng chỗ', () => { const d = choDong(30); expect(d.length).toBe(30); expect(new Set(d.map(x => x.map(y => y.toFixed(3)).join())).size).toBe(30); });
  it('món thấy rõ thì không phạt, bị che hay quá nhỏ thì báo', () => { expect(phatMon({ thay: 1, trong: 1, co: 0.4, chu: 0, che: [] }, false)).toBe(0); expect(loiMon({ thay: 0.1, trong: 1, co: 0.01, chu: 0.9, che: [] }, false)).toEqual(['bị che', 'quá nhỏ', 'nằm dưới chữ']); });
  it('phụ đề ngắn: cụm 1 đến 3 chữ, không mất chữ', () => { const s = 'Bạn bịt mũi, nín một cái hắt hơi giữa phòng họp.', c = cumChu(s); expect(c.every(x => x.length > 0 && x.length <= 3)).toBe(true); expect(c.flat().join(' ')).toBe(s); });
  it('số chạy lên đúng đích, tờ lịch nhận đúng nhãn', () => { expect(demSo('KHOẢNG 90 PHÚT', 1)).toBe('KHOẢNG 90 PHÚT'); expect(demSo('KHOẢNG 90 PHÚT', 0)).toBe('KHOẢNG 0 PHÚT'); expect(LICH.test('NGÀY 30')).toBe(true); expect(LICH.test('30 CÁI HỘP')).toBe(false); });
  it('lời nhắc phim ngắn nêu lệnh mới, có câu vòng lặp; dưới 50 giây mới là phim ngắn', () => { expect(laNgan(30)).toBe(true); expect(laNgan(90)).toBe(false); const h = heVietKH(true); expect(h).not.toBe(heVietKH(false)); for (const x of ['lao', 'cam', 'chum', 'dem', 'soi']) expect(h).toContain(x); });
  it('máy soát phim ngắn bắt thiếu người', () => { expect(soat3D(docKichBan('TÊN: x\nKIỂM: y\nVẬT a | hop | 0,0\ndan: Đây là cái hộp. | hien a', 'khoahoc'), 'khoahoc', 30).join()).toMatch(/người/); });
  it('kịch bản nhắc món trước khi hiện thì cho hiện sớm', () => { const k = docKichBan('TÊN: x\nVẬT a | hop | 0,0\ndan: Một. | nhin a\ndan: Hai. | hien a', 'khoahoc'); expect(k.canh[0].kh![0].lenh).toContain('hien a'); expect(k.canh[0].kh![1].lenh).not.toContain('hien a'); });
  it('soát kiến thức: nói đúng mà không chỉ được nguồn thì hạ xuống chưa có nguồn', () => { const tra = [[{ ten: 'A', url: 'https://a' }], [{ ten: 'B', url: 'https://b' }], []]; const r = docNguon3D({ y: [{ i: 1, ket: 'dung', vi: 'ok', so: [1] }, { i: 2, ket: 'dung', vi: 'ok', so: [7] }] }, ['x', 'y', 'z'], tra); expect(r.map(x => x.ket)).toEqual(['dung', 'khong', 'khong']); expect(r[0].nguon[0].url).toBe('https://a'); });
  it('chọn đoạn bách khoa sát từ khóa, bỏ đoạn lạc đề', () => { const d = doanHop(['Con mèo nằm trên mái nhà cả ngày và không làm gì khác ngoài ngủ cho tới chiều tối.', 'Tâm trương là lúc tim thả lỏng, máu từ tâm nhĩ đổ đầy tâm thất trước nhịp co tiếp theo.'].join('\n'), 'tâm trương tim'); expect(d).toMatch(/thả lỏng/); expect(d).not.toMatch(/mái nhà/); });
});
