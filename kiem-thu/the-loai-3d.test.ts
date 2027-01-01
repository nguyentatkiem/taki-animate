import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TEN_CHAT3, TEN_BC3_MA } from '../lib/ba-chieu/ten';
import { laGia } from '../lib/ba-chieu/nguoi';
import { docNV, dongVai, ghepDoan, ghepDoanVan, KHO_NV, nhacDoan, NHOM_NV, vaiPhim } from '../lib/nhan-vat-3d';
import { docKichBan, dungPhim3D, heCham3D, heViet3D, KIEU_3D, nhacViet3D, nvTuPhim, soat3D, tuoiSo, veNguoi3D } from '../lib/phim-3d';
import { kiemPhim } from '../lib/schema';
import { NHOM_CHAT, NHOM_TL, THE_LOAI, theLoaiCua } from '../lib/the-loai-3d';

const nv = (m: string) => KHO_NV.find(v => v.ma === m)!;
describe('Danh mục chọn từ đầu', () => {
  it('mỗi thể loại đủ thứ cần có và có ảnh thật', () => { for (const [m, t] of Object.entries(THE_LOAI)) { expect(NHOM_TL[t.nhom], m).toBeTruthy(); expect(TEN_CHAT3[t.chat], m).toBeTruthy(); expect(KIEU_3D[t.kieu], m).toBeTruthy(); if (t.goiVai) expect(t.goiVai.length, m).toBe(t.goi.length); for (const v of [...t.vai, ...(t.goiVai ?? []).flat()]) expect(nv(v), `${m}/${v}`).toBeTruthy(); for (const n of t.noi ?? []) expect(TEN_BC3_MA[n], `${m}/${n}`).toBeTruthy(); if (m !== 'khoahoc') { expect(existsSync(`public/phim-3d/theloai/${m}.jpg`), m).toBe(true); expect(t.goi.length, m).toBe(4); } } });
  it('mọi chất hình đều nằm trong đúng một nhóm', () => expect(Object.values(NHOM_CHAT).flatMap(n => n.chat).sort()).toEqual(Object.keys(TEN_CHAT3).sort()));
  it('nhân vật có mã riêng, có ảnh, máy đọc đúng ngoại hình đã khai', () => {
    expect(new Set(KHO_NV.map(v => v.ma)).size).toBe(KHO_NV.length);
    for (const v of KHO_NV) { expect(NHOM_NV[v.nhom]).toBeTruthy(); expect(existsSync(`public/phim-3d/nv/${v.ma}.jpg`)).toBe(true); expect(existsSync(`public/phim-3d/nv-tron/${v.ma}.jpg`)).toBe(true);
      const d = veNguoi3D(dongVai(v))!; for (const [k, x] of [['kieu', 'tóc'], ['ao', 'áo'], ['khuon', 'khuôn'], ['mat3', 'mắt'], ['than3', 'dáng'], ['phuc3', 'trang phục'], ['pk', 'phụ kiện']] as const) { const khai = v.hinh.match(new RegExp(`(?:^|, )${x}=([^,]+)`))?.[1]; if (khai) expect(d[k], `${v.ma} ${x}`).toBe(khai); } }
  });
  it('phim cũ chưa ghi thể loại thì suy từ kiểu', () => { expect(theLoaiCua({ kieu: 'dautron' })).toBe('neunhu'); expect(theLoaiCua({ kieu: 'doithuong', theLoai: 'toString' })).toBe('laman'); });
});
describe('Đoàn vai', () => {
  const vai = vaiPhim([nv('khoa'), nv('thu')], true), kb = 'TÊN: Thử\n\nVAI ban1 | Bạn | nữ, 60 tuổi\nVAI phu | Bà Tư | nữ, 60 tuổi\nCẢNH pho | ban1 vui\ndan: Bạn đi bộ một mình.';
  it('dòng VAI đã chọn thắng dòng AI viết, người phụ vẫn giữ, chép hai lần không nhân đôi', () => { const m = ghepDoan(kb, vai); expect(m).toContain(vai[0]); expect(m).toContain('VAI phu'); expect(m.match(/VAI ban1/g)).toHaveLength(1); expect(ghepDoan(m, vai)).toBe(m); expect(ghepDoan(kb)).toBe(kb); });
  it('nhắc Biên kịch bằng tên và nghề, không gửi ngoại hình cho đỡ token', () => { const s = nhacDoan(vai); expect(s).toContain('ban1 = Bạn (nam, 25 tuổi, lập trình viên)'); expect(s).not.toContain('#'); });
  it('nhân vật gửi lên có ký tự phá khuôn thì được làm sạch', () => { const v = docNV({ ma: 't1', ten: 'Cô | Ba\nCẢNH pho', vai: 'nữ', hinh: 'áo=#ffffff' })!; expect(v.ten).toBe('Cô Ba CẢNH pho'); expect(docNV({ ma: '../x', ten: 'A' })).toBeNull(); expect(docNV({ ma: 'dan', ten: 'A' })).toBeNull(); });
  it('truyện dán sẵn: người kể lấy mặt vai chính, còn lại theo tên rồi theo giới', () => { const s = ghepDoanVan('VAI minh | Mình | nữ\nVAI chong | Chồng | nam, 30 tuổi\nVAI maix | Cô Mai | nữ\nCẢNH pho | x', [nv('lan'), nv('mai'), nv('hung')]).split('\n'); expect(s[0]).toContain(nv('lan').hinh); expect(s[1]).toContain(nv('hung').hinh); expect(s[2]).toContain(nv('mai').hinh); });
  it('lấy nhân vật từ phim cũ rồi dùng lại thì ra đúng ngoại hình đó', () => { const a = nvTuPhim(ghepDoan(kb, vai), 'dautron')[0], g = veNguoi3D(dongVai(a))!, goc = veNguoi3D(vai[0])!; for (const k of ['kieu', 'ao', 'khuon', 'mat3', 'than3', 'phuc3', 'pk', 'rau'] as const) expect(g[k]).toEqual(goc[k]); });
});
describe('Tuổi và người già', () => {
  it('đọc được tuổi viết bằng chữ', () => { expect(tuoiSo('nữ, sáu mươi hai tuổi')).toBe('nữ, 62 tuổi'); expect(tuoiSo('hai mươi mốt tuổi')).toBe('21 tuổi'); expect(tuoiSo('mười lăm tuổi, mười tuổi, bảy tuổi')).toBe('15 tuổi, 10 tuổi, 7 tuổi'); expect(tuoiSo('bốn mươi tuổi')).toBe('40 tuổi'); expect(tuoiSo('có tuổi, 30 tuổi')).toBe('có tuổi, 30 tuổi'); });
  it('Bé Bông không bị vẽ thành bà già', () => { const d = (ten: string) => ({ id: 'a', ten, vai: '', nhom: '', ao: '#ffffff' }); expect(laGia(d('Bé Bông'))).toBe(false); expect(laGia(d('Ông Nội'))).toBe(true); });
});
describe('Lõi kể theo thể loại', () => {
  it('hashtag xuống dòng vẫn vào lời đăng, không bị tính là lỗi', () => { const k = docKichBan('TÊN: A\nCAPTION: Một câu.\n#moi #hai\nVAI a | Lan | nữ\nCẢNH pho | a vui\ndan: một hai ba.', 'dautron'); expect(k.loi).toEqual([]); expect(k.caption).toBe('Một câu. #moi #hai'); });
  it('lời dặn, luật chấm và gợi ý nơi chốn đổi theo thể loại', () => { expect(heViet3D('doithuong', 60, 'haihuoc')).toContain('KIỂU "Hài đời thường"'); expect(heViet3D('doithuong', 60, 'haihuoc')).toContain('ít nhất 3 nơi'); expect(heViet3D('doithuong', 120)).toContain('ít nhất 4 nơi'); expect(heCham3D('dautron', 90, 'bian')).toContain('thể loại "Bí ẩn, hồi hộp"'); expect(nhacViet3D({ kieu: 'dautron', deTai: 'x', giay: 90, theLoai: 'bian' } as Parameters<typeof nhacViet3D>[0])).toContain('Nơi hợp'); });
  it('cổ tích không bị bắt gọi "bạn", không bắt kết bằng câu hỏi; "Sẽ ra sao nếu" thì có', () => { const kb = docKichBan('TÊN: Giếng\nVAI a | Lành | nữ, 18 tuổi\nCẢNH lang | a vui\ndan: Lành múc nước ở cái giếng làng.\nCẢNH rung | a buon\ndan: Cô đi về nhà.', 'dautron'), ct = soat3D(kb, 'dautron', 60, false, 'cotich').join(' '), nn = soat3D(kb, 'dautron', 60, false, 'neunhu').join(' '); expect(nn.length).toBeGreaterThan(ct.length); expect(ct).not.toMatch(/"bạn"/); });
  it('dáng nhân vật tách khỏi cách kể, chỉ ghi khi khác mặc định', () => { const kb = docKichBan(`${dongVai(nv('lanh'))}\nCẢNH lang | lanh vui\ndan: Lành múc nước giếng.`, 'dautron'), d = (o: Parameters<typeof dungPhim3D>[2]) => { const r = kiemPhim(dungPhim3D(kb, 'dautron', o)); if (!r.ok) throw new Error(r.loi.join()); return r.phim; }; expect(d({ dang: 'nguoi' }).dang3).toBe('doithuong'); expect(d({ dang: 'tron' }).dang3).toBeUndefined(); expect(d({}).dang3).toBeUndefined(); expect(d({ theLoai: 'cotich' }).canh[0].nhac).not.toBe(d({}).canh[0].nhac); });
  it('phim khoa học mặc đúng ngoại hình người đã chọn', () => { const kb = docKichBan('TÊN: Thử\nNỀN phong\nVẬT nguoi1 | nguoi\nCẢNH\nBạn hít vào một hơi. | nguoi1', 'khoahoc'), p = dungPhim3D(kb, 'khoahoc', { vai: [dongVai(nv('phuc'))] }) as { kh?: { vat: { k: string; dv?: { ao?: string } }[] } }; const v = p.kh?.vat.find(x => x.k === 'nguoi'); expect(v).toBeTruthy(); expect(v!.dv?.ao).toBe('#DDEBF5'); });
});
