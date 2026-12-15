import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KHO, TEN_DT, TEN_KIEU_NV } from '../lib/kho';
import { kiemPhim, type TDienVien, type TPhim } from '../lib/schema';
import { apLenh } from '../lib/ops';
import { phanTich } from '../lib/engine/svg';
import { KIEU_NV } from '../lib/engine/da';
import { dauHieuCua, hinhVai, kieuTheoMa, soatDoan, tiLeCua } from '../lib/engine/nhanvat';
import { DAT, dienXuat, DONG_TAC, DUNG, khauHinh, TAY, TEN_KHOP, tinhKhop, tron } from '../lib/engine/xuong';
import { tachAnh } from '../lib/ai';

const tho = JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8'));
const mau = (): TPhim => { const k = kiemPhim(structuredClone(tho)); if (!k.ok) throw new Error(k.loi.join('; ')); return k.phim; };
const kieu = Object.keys(KIEU_NV), giuMau = kieu.filter(k => k !== 'bongtoi' && k !== 'vienrong'), hung = () => mau().dienVien.find(d => d.id === 'hung')!;
const soTrong = (s: string) => [...s.matchAll(/-?\d+(?:\.\d+)?/g)].map(m => +m[0]);

describe('khung xương', () => {
  it('có đúng 14 khớp, 20 kiểu vẽ, 15 động tác, 12 tư thế tay', () => { expect(TEN_KHOP.length).toBe(14); expect(kieu.length).toBe(20); expect(Object.keys(DONG_TAC).length).toBe(15); expect(Object.keys(TAY).length).toBe(12); });
  it('tên trong kho khớp với bộ máy: kiểu vẽ, động tác, tư thế tay', () => { expect(Object.keys(TEN_KIEU_NV).sort()).toEqual(kieu.sort()); expect(Object.keys(TEN_DT).sort()).toEqual(Object.keys(DONG_TAC).sort()); expect(Object.keys(KHO.tenTay).sort()).toEqual(Object.keys(TAY).sort()); });
  it('chân thấp nhất luôn chạm đất ở mọi động tác, mọi kiểu vẽ', () => {
    for (const k of kieu) for (const dt of Object.keys(DONG_TAC)) for (const t of [0, 0.13, 0.4, 0.77, 1.9]) { const kh = tinhKhop(DONG_TAC[dt](DUNG, t), KIEU_NV[k].tiLe); expect(Math.max(kh.coChanT[1], kh.coChanP[1])).toBeCloseTo(DAT, 5); }
  });
  it('xương không co giãn: tay và chân giữ nguyên độ dài khi diễn', () => {
    const tl = KIEU_NV.anime.tiLe, dai = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (const dt of Object.keys(DONG_TAC)) { const k = tinhKhop(DONG_TAC[dt](DUNG, 0.37), tl); expect(dai(k.vaiP, k.khuyuP)).toBeCloseTo(tl.tay[0], 5); expect(dai(k.khuyuP, k.coTayP)).toBeCloseTo(tl.tay[1], 5); expect(dai(k.hangT, k.goiT)).toBeCloseTo(tl.chan[0], 5); expect(dai(k.goiT, k.coChanT)).toBeCloseTo(tl.chan[1], 5); }
  });
  it('giơ tay thì cổ tay cao hơn vai, buông thì thấp hơn', () => { const tl = KIEU_NV.chibi.tiLe, g = tinhKhop({ ...DUNG, ...TAY.gio }, tl), b = tinhKhop(DUNG, tl); expect(g.coTayP[1]).toBeLessThan(g.vaiP[1]); expect(b.coTayP[1]).toBeGreaterThan(b.vaiP[1]); });
  it('trộn hai tư thế đi đều từ đầu đến cuối', () => { const a = DUNG, b = { ...DUNG, vaiP: 112 }; expect(tron(a, b, 0).vaiP).toBe(12); expect(tron(a, b, 0.5).vaiP).toBe(62); expect(tron(a, b, 9).vaiP).toBe(112); });
  it('đi vào xong chuyển sang động tác chính không giật', () => {
    const n = { x: 0.5, mat: 'vui', tay: 'buong', vao: 'trai', dt: 'tho' }, a = dienXuat(n, 1.099).tuThe, b = dienXuat(n, 1.101).tuThe;
    for (const k of Object.keys(a) as (keyof typeof a)[]) expect(Math.abs(a[k] - b[k])).toBeLessThan(1.5);
    expect(dienXuat(n, 0).x).toBeCloseTo(-0.15); expect(dienXuat(n, 0.9).x).toBeCloseTo(0.5);
  });
});
describe('diễn xuất', () => {
  it('khẩu hình theo nguyên âm của từng tiếng, xen miệng khép', () => { expect(khauHinh('ba', 0)).toBe('A'); expect(khauHinh('ba', 0.6)).toBe('M'); expect(khauHinh('*lỗ* to', 0)).toBe('O'); expect(khauHinh('đi thôi', 0)).toBe('E'); expect(khauHinh('', 0.3)).toBe('nghi'); });
  it('đang nói thì miệng đổi hình theo thời gian, không nói thì nghỉ', () => {
    const n = { x: 0.5, mat: 'vui', tay: 'buong' }, ra = new Set(Array.from({ length: 40 }, (_, i) => dienXuat(n, i / 10, { noi: { cau: 'Bán nhiều chưa chắc có lãi', tiLe: i / 40 } }).mieng));
    expect(ra.size).toBeGreaterThanOrEqual(3); expect(dienXuat(n, 1).mieng).toBe('nghi'); expect(dienXuat(n, null).nham).toBe(false);
  });
  it('có chớp mắt nhưng phần lớn thời gian mắt mở', () => { const n = { x: 0.5, mat: 'vui', tay: 'buong' }, nham = Array.from({ length: 330 }, (_, i) => dienXuat(n, i / 100).nham).filter(Boolean).length; expect(nham).toBeGreaterThan(5); expect(nham).toBeLessThan(40); });
});
describe('20 kiểu vẽ trên một khung xương', () => {
  it('kiểu nào cũng giữ dấu hiệu nhận dạng: màu áo, màu tóc, phụ kiện', () => {
    const d = hung(); expect(d.pk).toBe('cavat');
    for (const k of giuMau) { const ve = hinhVai(d, k, { x: 0.5, mat: 'vui', tay: 'buong' }, null).ve; expect(ve, k).toContain(d.ao); expect(ve, k).toContain(d.toc!); expect(ve, k).toContain('#DC2626'); }
    const mai = mau().dienVien.find(x => x.id === 'mai')!; for (const k of kieu) expect(hinhVai(mai, k, { x: 0.5, mat: 'vui', tay: 'buong' }, null).ve, k).toContain('r="8.5"');
  });
  it('mọi kiểu vẽ diễn được mọi động tác mà không ra số hỏng', () => {
    const d = hung();
    for (const k of kieu) for (const dt of Object.keys(DONG_TAC)) for (const t of [0, 0.3, 1.2]) { const ve = hinhVai(d, k, { x: 0.5, mat: 'cuoi', tay: 'chi', dt, cam: 'den' }, t, { noi: { cau: 'a o u', tiLe: 0.2 } }).ve; expect(ve, `${k} ${dt}`).not.toMatch(/NaN|undefined|Infinity/); expect(phanTich(ve).length).toBe(2); }
  });
  it('hình nằm gọn trong ô khi đứng yên', () => { for (const k of kieu) { const kh = hinhVai(hung(), k, { x: 0.5, mat: 'vui', tay: 'hong' }, null).khop; for (const p of Object.values(kh)) { expect(p[0]).toBeGreaterThan(0); expect(p[0]).toBeLessThan(100); expect(p[1]).toBeGreaterThan(0); expect(p[1]).toBeLessThanOrEqual(DAT + 0.001); } } });
  it('cầm vật: đồ vật bám theo cổ tay phải', () => { const r = hinhVai(hung(), 'anime', { x: 0.5, mat: 'vui', tay: 'gio', cam: 'den' }, null), m = r.ve.match(/translate\(([\d.]+) ([\d.]+)\) scale\(\.46\)/)!; expect(+m[1]).toBeCloseTo(r.khop.coTayP[0], 1); expect(+m[2]).toBeCloseTo(r.khop.coTayP[1], 1); });
  it('mũ đổi được màu ở mọi kiểu vẽ', () => { const d = { ...hung(), ao: '#B91C1C', pk: 'mu', mauPk: '#4B6B2F' }; for (const k of kieu.filter(k => k !== 'vienrong')) { const ve = hinhVai(d, k, { x: 0.5, mat: 'vui', tay: 'buong' }, null).ve; expect(ve, k).toContain('#4B6B2F'); expect(ve, k).not.toContain('#1E40AF'); } });
  it('dáng đậm thì vai rộng hơn, kiểu lạ thì dùng chibi', () => { const k = KIEU_NV.chibi; expect(tiLeCua(k, { ...hung(), dang: 1.3 }).vaiRong).toBeGreaterThan(tiLeCua(k, hung()).vaiRong); expect(kieuTheoMa('khong-co')).toBe(KIEU_NV.chibi); });
  it('quay mặt sang trái là lật ngang', () => { const s = (h: number) => soTrong(hinhVai(hung(), 'chibi', { x: 0.5, mat: 'vui', tay: 'buong', h }, null).ve.match(/scale\(([-\d.]+) 1\)/)![1])[0]; expect(s(1)).toBe(1); expect(s(-1)).toBe(-1); });
});
describe('hồ sơ và đoàn diễn viên', () => {
  it('phim cũ chưa có kiểu vẽ thì mặc định chibi', () => { expect(mau().kieuNV).toBe('chibi'); });
  it('nhận trang phục, tóc, phụ kiện mới và từ chối mã lạ', () => {
    const p = mau(), ok = apLenh(p, [{ op: 'chen', duong: 'dienVien', giaTri: { id: 'tuong', ten: 'Tướng quân', vai: 'Tướng', nhom: 'Sử Việt', ao: '#7A1F1F', kieu: 'butoc', pk: 'mutru', phuc: 'giap', rau: 2, dauHieu: ['mũ trụ', 'râu dài'] } }, { op: 'dat', duong: 'kieuNV', giaTri: 'que' }, { op: 'dat', duong: 'canh.0.nv.0.cam', giaTri: 'den' }, { op: 'dat', duong: 'canh.0.nv.0.dt', giaTri: 'cui' }]);
    expect(ok.ok).toBe(true);
    for (const [duong, giaTri] of [['dienVien.0.phuc', 'ao-giap-vang'], ['dienVien.0.kieu', 'moc'], ['kieuNV', '3d'], ['canh.0.nv.0.dt', 'bay'], ['canh.0.nv.0.cam', 'kiem-than'], ['dienVien.0.dauHieu', ['a', 'b', 'c', 'd']]] as const) expect(apLenh(p, [{ op: 'dat', duong, giaTri }]).ok, duong).toBe(false);
  });
  it('dấu hiệu nhận dạng: lấy của người dùng, không có thì suy từ hồ sơ', () => { const d = hung(); expect(dauHieuCua(d)).toEqual(['tóc ngắn', 'cà vạt']); expect(dauHieuCua({ ...d, dauHieu: ['cà vạt đỏ'] })).toEqual(['cà vạt đỏ']); expect(dauHieuCua({ ...d, pk: 'khong', rau: 2, phuc: 'giap' })).toEqual(['tóc ngắn', 'râu dài', 'giáp sắt']); });
  it('soát đoàn: đoàn mẫu không ai trùng, hai người giống nhau thì báo', () => {
    const doan = mau().dienVien; expect(soatDoan(doan)).toEqual([]);
    const sinhDoi: TDienVien = { ...doan[0], id: 'mai-2', ten: 'Chị Mai 2', ao: '#F5720F' }; const r = soatDoan([...doan, sinhDoi]); expect(r.length).toBe(1); expect(r[0].moTa).toContain('Chị Mai 2');
  });
  it('ảnh gửi AI: chỉ nhận PNG, JPEG, WEBP dạng base64', () => { expect(tachAnh('data:image/png;base64,AAAA')?.loai).toBe('image/png'); expect(tachAnh('data:image/svg+xml;base64,AAAA')).toBeNull(); expect(tachAnh('https://vi-du.vn/a.png')).toBeNull(); expect(tachAnh(undefined)).toBeNull(); });
});

describe('cưỡi ngựa và đung đưa', () => {
  it('cưỡi ngựa: có con ngựa, người ngồi trên yên, ngựa chuyển động theo nhịp phi; tĩnh vẫn có ngựa', async () => {
    const { hinhVai, veNgua } = await import('../lib/engine/nhanvat');
    const d = { id: 'a', ten: 'A', ao: '#1E40AF' } as never;
    const dong = hinhVai(d, 'chibi', { x: 0.5, mat: 'vui', tay: 'buong', dt: 'cuoi' }, 0.3), tinh = hinhVai(d, 'chibi', { x: 0.5, mat: 'vui', tay: 'buong', dt: 'cuoi' }, null);
    expect(dong.ve).toContain('#9A6332'); expect(tinh.ve).toContain('#9A6332');
    expect(veNgua(0).ve).not.toBe(veNgua(0.1).ve); expect(veNgua(0).lung).toBeLessThan(90);
  });
  it('tóc dài đung đưa theo động tác: chạy lắc mạnh hơn đứng thở', async () => {
    const { dienXuat } = await import('../lib/engine/xuong');
    const bien = (dt: string) => Math.max(...Array.from({ length: 40 }, (_, i) => Math.abs(dienXuat({ x: 0.5, mat: 'vui', tay: 'buong', dt }, i * 0.05).lac)));
    expect(bien('chay')).toBeGreaterThan(bien('tho') * 4); expect(dienXuat({ x: 0.5, mat: 'vui', tay: 'buong' }, null).lac).toBe(0);
  });
});

describe('kho tóc và phụ kiện mở rộng', () => {
  it('30 kiểu tóc, 24 phụ kiện, mỗi kiểu có tên và vẽ ra hình khác nhau', () => {
    expect(Object.keys(KHO.toc).length).toBe(30); expect(Object.keys(KHO.tenToc).sort()).toEqual(Object.keys(KHO.toc).sort());
    expect(Object.keys(KHO.tenPhuKien).length).toBe(24);
    for (const k of Object.keys(KHO.tenPhuKien)) if (!['khong', 'cavat', 'tapde'].includes(k)) expect(KHO.phuKien[k], k).toBeTruthy();
    const ve = Object.keys(KHO.toc).filter(k => k !== 'troc').map(k => hinhVai({ ...hung(), kieu: k }, 'chibi', { x: 0.5, mat: 'vui', tay: 'buong' }, null).ve);
    expect(new Set(ve).size).toBe(ve.length);
  });
});
