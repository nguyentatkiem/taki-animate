import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { MON_KH, NEN_KH } from '../lib/ba-chieu/ten-khoa-hoc';
import { laNgan } from '../lib/khoa-hoc';
import { CACH_KH, cachTheoGiay, CHUNG_KH, doanNhom, laNhom, nhacNhom, NHOM_KH } from '../lib/khoa-hoc-nhom';
import { MAU_KH } from '../lib/khoa-hoc-mau';
import { KIEU_3D } from '../lib/phim-3d';
const ds = Object.values(NHOM_KH);
describe('nhóm khoa học', () => {
  it('mọi món và mọi nền đều có nhóm, không nhóm nào gọi món lạ', () => {
    const mon = new Set([...CHUNG_KH.mon, ...ds.flatMap(n => n.mon)]), nen = new Set([...CHUNG_KH.nen, ...ds.flatMap(n => n.nen)]);
    expect(Object.keys(MON_KH).filter(k => !mon.has(k))).toEqual([]); expect(Object.keys(NEN_KH).filter(k => !nen.has(k))).toEqual([]);
    expect([...mon].filter(k => !(k in MON_KH))).toEqual([]); expect([...nen].filter(k => !(k in NEN_KH))).toEqual([]);
  });
  it('đề tài gợi ý dùng món có thật, mẫu có thật, không trùng nhau', () => {
    const dt = ds.flatMap(n => n.deTai); expect(new Set(dt.map(d => d.hoi)).size).toBe(dt.length);
    for (const d of dt) { for (const k of d.mon) expect(k in MON_KH, `${d.hoi}: ${k}`).toBe(true); if (d.mau) expect(MAU_KH.some(m => m.ten === d.mau), d.mau).toBe(true); }
    expect(MAU_KH.filter(m => !dt.some(d => d.mau === m.ten)).map(m => m.ten)).toEqual([]);
  });
  it('cách kể khớp với luật phim ngắn của engine', () => {
    for (const g of CACH_KH.ngan.ds) expect(laNgan(g)).toBe(true); for (const g of CACH_KH.lap.ds) expect(laNgan(g)).toBe(false);
    expect([...CACH_KH.ngan.ds, ...CACH_KH.lap.ds]).toEqual(KIEU_3D.khoahoc.dsGiay); expect(cachTheoGiay(45)).toBe('ngan'); expect(cachTheoGiay(60)).toBe('lap');
  });
  it('đoán đúng nhóm của câu tự gõ, không chắc thì bỏ trống', () => {
    for (const [k, n] of Object.entries(NHOM_KH)) for (const d of n.deTai) expect(doanNhom(d.hoi), d.hoi).toBe(k);
    expect(doanNhom('Vì sao trái tim đập nhanh khi sợ')).toBe('cothe'); expect(doanNhom('Tại sao tủ lạnh đóng tuyết')).not.toBe('cothe'); expect(doanNhom('sao nhà cao tầng không lún')).toBe('congtrinh');
    expect(doanNhom('Quay nam châm sao đèn sáng')).toBe('may'); expect(doanNhom('Vì sao bong bóng bay lên')).toBe(''); expect(doanNhom('')).toBe('');
  });
  it('lời dặn Biên kịch gọn, bỏ món lạ', () => { expect(nhacNhom()).toBe(''); const s = nhacNhom('cothe', ['tim', 'khongco']); expect(s).toContain('cothe'); expect(s).toContain('tim (quả tim)'); expect(s).not.toContain('khongco'); expect(laNhom('toString')).toBe(false); });
  it('có ảnh cho mọi món và mọi nhóm', () => { for (const k of Object.keys(MON_KH)) expect(existsSync(`public/phim-3d/mon/${k}.jpg`), k).toBe(true); for (const k of Object.keys(NHOM_KH)) expect(existsSync(`public/phim-3d/nhom/${k}.jpg`), k).toBe(true); });
});
