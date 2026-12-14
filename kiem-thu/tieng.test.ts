import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { apLenh } from '../lib/ops';
import { kiemPhim, type TPhim } from '../lib/schema';
import { apCachKe, soat } from '../lib/soat';
import { khauHinh } from '../lib/engine/xuong';
import { trangThai } from '../lib/engine/khung';
import { chuKyTron, GIONG, giongCua, hetTieng, khoaCua, khoaTieng, mocCau, phanGiong, trangTieng, xepCau } from '../lib/tieng';

const k0 = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8')));
if (!k0.ok) throw new Error(k0.loi.join('; '));
const mau = k0.phim;
/** Giả lập máy chủ lồng tiếng: mỗi câu dài theo số chữ, đường bao có chỗ im ở giữa. */
function long(p: TPhim, chi = p.canh.map((_, i) => i)): TPhim {
  const lenh = chi.flatMap(i => { const c = p.canh[i], dai = c.loi.map(l => Math.round(l[2].length * 6) / 100 + 0.5), { bd, daiCanh } = xepCau(dai);
    return [{ op: 'dat' as const, duong: `canh.${i}.tieng`, giaTri: c.loi.map((_, j) => ({ k: khoaCua(p, c, j), bd: bd[j], dai: dai[j], bien: '9'.repeat(8) + '0'.repeat(4) + '5'.repeat(40) })) }, { op: 'dat' as const, duong: `canh.${i}.dai`, giaTri: daiCanh }]; });
  const r = apLenh(p, lenh); if (!r.ok) throw new Error(r.loi.join('; ')); return r.phim;
}

describe('khóa và hồ sơ giọng', () => {
  it('đổi lời, giọng, tốc độ hay động cơ đều ra khóa khác; dấu sao nhấn từ không làm đổi khóa', () => {
    const k = khoaTieng('may', 'ke', 1.15, 'Xin *chào* bạn');
    expect(k).toMatch(/^[0-9a-f]{16}$/); expect(khoaTieng('may', 'ke', 1.15, 'Xin chào bạn')).toBe(k);
    for (const khac of [khoaTieng('may', 'ke', 1.15, 'Xin chào anh'), khoaTieng('may', 'namtram', 1.15, 'Xin chào bạn'), khoaTieng('may', 'ke', 1.2, 'Xin chào bạn'), khoaTieng('http', 'ke', 1.15, 'Xin chào bạn')]) expect(khac).not.toBe(k);
  });
  it('lời tả giọng tự do của phim mẫu được đoán về đúng hồ sơ', () => {
    const d = (giong: string, cao?: number) => giongCua({ ...mau.dienVien[0], giong, cao });
    expect(d('Nam trầm ấm')).toBe('namtram'); expect(d('Nam lớn tuổi')).toBe('namgia'); expect(d('Nam trẻ')).toBe('namtre');
    expect(d('Nữ trẻ sáng')).toBe('nutre'); expect(d('Nữ lớn tuổi')).toBe('nugia'); expect(d('Nữ điềm đạm')).toBe('ke'); expect(d('nutre')).toBe('nutre');
    expect(giongCua({ ...mau.dienVien[0], giong: undefined, cao: 0.6 })).toBe('trecon');
    for (const x of mau.dienVien) expect(giongCua(x) in GIONG).toBe(true);
  });
  it('tự phân giọng: sau khi áp, không cảnh nào có hai người chung giọng', () => {
    const doi = phanGiong(mau), r = apLenh(mau, mau.dienVien.map((d, i) => ({ op: 'dat' as const, duong: `dienVien.${i}.giong`, giaTri: doi[d.id] ?? giongCua(d) })));
    expect(r.ok).toBe(true); if (!r.ok) return;
    for (const c of r.phim.canh) { const g = [...new Set(c.loi.map(l => l[0]))].map(id => giongCua(r.phim.dienVien.find(d => d.id === id)!)); expect(new Set(g).size).toBe(g.length); }
    expect(soat(r.phim).filter(d => d.moTa.includes('chung một giọng'))).toEqual([]);
  });
});

describe('mốc câu và độ dài cảnh', () => {
  it('xếp câu: câu đầu vào sau 0,3 giây, cảnh dài bằng tổng lời cộng quãng nghỉ và 0,4 giây cuối', () => {
    const { bd, daiCanh } = xepCau([2, 1.5]);
    expect(bd).toEqual([0.3, 2.48]); expect(daiCanh).toBeCloseTo(4.4, 5); expect(xepCau([0.2]).daiCanh).toBe(1.5);
  });
  it('lồng tiếng xong: mọi cảnh có lời ở trạng thái đủ, cảnh nào cũng dài hơn giây hết tiếng', () => {
    const p = long(mau), tr = trangTieng(p);
    p.canh.forEach((c, i) => { expect(tr[i]).toBe(c.loi.length ? 'du' : 'khong'); if (c.loi.length) expect(c.dai).toBeGreaterThanOrEqual(hetTieng(c) + 0.39); });
    expect(soat(p).filter(d => d.loai === 'tieng' && !d.moTa.includes('chung một giọng'))).toEqual([]);
  });
  it('câu đang đọc và độ mở miệng đi theo tiếng thật, quãng nghỉ giữa hai câu không ai nói', () => {
    const p = long(mau), i = p.canh.findIndex(c => c.loi.length >= 2), c = p.canh[i], [a, b] = c.tieng!;
    expect(mocCau(c, 0.1, true)).toMatchObject({ cau: 0, noi: false });
    expect(mocCau(c, a.bd + 0.1, true)).toMatchObject({ cau: 0, noi: true, mo: 1 });
    expect(mocCau(c, a.bd + 0.5, true)).toMatchObject({ cau: 0, noi: true, mo: 0 });
    expect(mocCau(c, a.bd + a.dai + 0.05, true).noi).toBe(false);
    expect(mocCau(c, b.bd + 0.01, true)).toMatchObject({ cau: 1, noi: true });
    let dau = 0; for (let j = 0; j < i; j++) dau += p.canh[j].dai;
    expect(trangThai(p, dau + b.bd + 0.2)).toMatchObject({ i, cau: 1 });
    expect(mocCau(mau.canh[i], mau.canh[i].dai * 0.75, false)).toMatchObject({ cau: Math.floor(0.75 * mau.canh[i].loi.length), noi: true });
  });
  it('khẩu hình: tiếng nhỏ thì ngậm miệng, tiếng to thì mở theo nguyên âm', () => {
    expect(khauHinh('ba', 0.1, 0.05)).toBe('M'); expect(khauHinh('ba', 0.1, 0.9)).toBe('A'); expect(khauHinh('ba', 0.1, 0.4)).toBe('E'); expect(khauHinh('to', 0.1, 0.9)).toBe('O');
  });
});

describe('tiếng hết hạn và luật soát', () => {
  it('đổi lời một câu: cảnh đó thành tiếng cũ, agent soát báo cần lồng lại, cảnh khác giữ nguyên', () => {
    const p = long(mau), i = p.canh.findIndex(c => c.loi.length), r = apLenh(p, [{ op: 'dat', duong: `canh.${i}.loi.0.2`, giaTri: 'Một câu hoàn toàn khác.' }]);
    expect(r.ok).toBe(true); if (!r.ok) return; const tr = trangTieng(r.phim);
    expect(tr[i]).toBe('cu'); expect(tr.filter(x => x === 'cu').length).toBe(1);
    const d = soat(r.phim).filter(x => x.moTa.includes('cần lồng lại')); expect(d.length).toBe(1); expect(d[0]).toMatchObject({ canh: i, loai: 'tieng', sua: [] });
    expect(chuKyTron(r.phim)).not.toBe(chuKyTron(p));
  });
  it('đổi giọng một vai hoặc tốc độ nói: mọi câu của vai đó hết hạn', () => {
    const p = long(mau), j = p.dienVien.findIndex(d => d.id === 'hung'), r = apLenh(p, [{ op: 'dat', duong: `dienVien.${j}.giong`, giaTri: 'trecon' }]);
    expect(r.ok).toBe(true); if (!r.ok) return; const tr = trangTieng(r.phim);
    p.canh.forEach((c, i) => expect(tr[i]).toBe(!c.loi.length ? 'khong' : c.loi.some(l => l[0] === 'hung') ? 'cu' : 'du'));
    const r2 = apLenh(p, [{ op: 'dat', duong: 'tocNoi', giaTri: 1.3 }]); expect(r2.ok && trangTieng(r2.phim).every(x => x !== 'du')).toBe(true);
  });
  it('kéo cảnh ngắn hơn tiếng thì bị báo và sửa được; áp cách kể không đụng độ dài cảnh đã lồng tiếng', () => {
    const p = long(mau), i = p.canh.findIndex(c => c.loi.length), r = apLenh(p, [{ op: 'dat', duong: `canh.${i}.dai`, giaTri: 1.5 }]);
    expect(r.ok).toBe(true); if (!r.ok) return; const d = soat(r.phim).find(x => x.moTa.includes('ngắn hơn giọng đọc'))!;
    expect(d.canh).toBe(i); const s = apLenh(r.phim, d.sua); expect(s.ok && s.phim.canh[i].dai >= hetTieng(s.phim.canh[i]) + 0.39).toBe(true);
    for (const ma of ['kinhdoanh', 'kienthuc', 'cothoai']) expect(apCachKe(p, ma).filter(l => l.duong.endsWith('.dai'))).toEqual([]);
  });
  it('tệp phim từ chối tiếng sai cấu trúc', () => {
    expect(apLenh(mau, [{ op: 'dat', duong: 'canh.0.tieng', giaTri: [{ k: '../x', bd: 0, dai: 1, bien: '' }] }]).ok).toBe(false);
    expect(apLenh(mau, [{ op: 'dat', duong: 'nhac', giaTri: 'khong-co' }]).ok).toBe(false);
    expect(apLenh(mau, [{ op: 'dat', duong: 'nhac', giaTri: 'vui' }, { op: 'dat', duong: 'amNhac', giaTri: 0.3 }, { op: 'dat', duong: 'tocNoi', giaTri: 1.2 }]).ok).toBe(true);
  });
});
