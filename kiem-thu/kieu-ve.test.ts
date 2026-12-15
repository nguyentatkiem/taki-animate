import { describe, expect, it } from 'vitest';
import { KIEU_NV, MAU_PK } from '../lib/engine/da';
import { hinhVai, dauHieuCua } from '../lib/engine/nhanvat';
import { DienVien, type TDienVien } from '../lib/schema';
import { KHO, TEN_CO, TEN_KIEU_NV } from '../lib/kho';

const vai = (x: Partial<TDienVien> = {}): TDienVien => DienVien.parse({ id: 'thu', ten: 'Thử', ao: '#C2412D', kieu: 'dai', toc: '#2A1A10', pk: 'khantrum', co: 'hat', ...x });
const DUNG: { x: number; mat: string; tay: string; dt?: string } = { x: 0.5, mat: 'vui', tay: 'buong' };

describe('20 kiểu vẽ nhân vật', () => {
  it('đủ 20 kiểu, tên trong kho khớp bộ vẽ', () => {
    expect(Object.keys(KIEU_NV)).toHaveLength(20);
    expect(Object.keys(TEN_KIEU_NV).sort()).toEqual(Object.keys(KIEU_NV).sort());
  });
  it('mọi kiểu vẽ ra hình hợp lệ ở 3 tư thế, không có số hỏng, giữ màu áo', () => {
    for (const k of Object.keys(KIEU_NV)) for (const n of [DUNG, { ...DUNG, tay: 'gio', mat: 'cuoi' }, { ...DUNG, tay: 'chi', dt: 'noi' }]) {
      const { ve } = hinhVai(vai(), k, n, n.dt ? 0.4 : null);
      expect(ve, k).not.toMatch(/NaN|undefined|\u0001/);
      if (k !== 'vienrong') expect(ve, k).toContain('#C2412D'); // kiểu viền nhạt cố ý pha nhạt màu áo
    }
  });
  it('tóc dài nằm sau thân: lớp tóc sau vẽ trước mảng áo', () => {
    const { ve } = hinhVai(vai({ pk: 'khong', co: 'khong' }), 'chibi', DUNG, null), tocSau = ve.indexOf('fill="#2A1A10"'), ao = ve.indexOf('fill="#C2412D"');
    expect(tocSau).toBeGreaterThan(-1); expect(tocSau).toBeLessThan(ao);
  });
  it('bóng đen giữ màu áo và màu mũ, tô tối phần còn lại', () => {
    const { ve } = hinhVai(vai({ pk: 'muvanh', mauPk: '#B91C1C', co: 'khong' }), 'bongtoi', DUNG, null);
    expect(ve).toContain('#B91C1C'); expect(ve).toContain('#1E1B2E'); expect(ve).not.toContain('#2A1A10');
  });
});

describe('mũ, khăn và đồ đeo cổ', () => {
  it('5 mũ khăn mới có trong kho và đổi được màu', () => {
    for (const pk of ['muvanh', 'munoi', 'khantrum', 'muvai', 'muchop']) {
      expect(KHO.phuKien[pk], pk).toBeTruthy(); expect(KHO.phuKien[pk]).toContain(MAU_PK[pk]);
      const { ve } = hinhVai(vai({ pk, mauPk: '#123456' }), 'chibi', DUNG, null);
      expect(ve, pk).toContain('#123456');
    }
  });
  it('mỗi đồ đeo cổ vẽ ra hình riêng theo màu chọn, và thành dấu hiệu nhận dạng', () => {
    for (const co of Object.keys(TEN_CO).filter(c => c !== 'khong')) {
      const { ve } = hinhVai(vai({ pk: 'khong', co, mauCo: '#0A0B0C' }), 'chibi', DUNG, null);
      expect(ve, co).toContain('#0A0B0C');
      expect(dauHieuCua(vai({ pk: 'khong', co }))).toContain(TEN_CO[co].toLowerCase());
    }
    expect(DienVien.safeParse({ ...vai(), co: 'vongvang' }).success).toBe(false);
  });
  it('kiểu tóc mới hợp lệ', () => { for (const k of ['sat', 'roi']) expect(DienVien.safeParse(vai({ kieu: k })).success).toBe(true); });
});

describe('chất nét', () => {
  it('đủ 20 chất nét, mỗi chất cho ra cách vẽ khác nhau (ghi lệnh bút vẽ giả)', async () => {
    const { TEN_NET } = await import('../lib/phongcach'); const { veManh } = await import('../lib/engine/svg');
    expect(Object.keys(TEN_NET)).toHaveLength(20);
    const butGia = (ghi: string[]) => new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
      get(o, k) { if (k in o) return o[k as string]; if (k === 'getTransform') return () => ({ a: 2 }); if (typeof k === 'string' && /^create/.test(k)) return () => ({ addColorStop() {} }); return (...a: unknown[]) => { ghi.push(`${String(k)}(${a.filter(x => typeof x === 'number').map(x => (x as number).toFixed(1)).join(',')})`); }; },
      set(o, k, v) { ghi.push(`${String(k)}=${typeof v === 'number' ? v.toFixed(2) : String(v)}`); o[k as string] = v; return true; },
    });
    (globalThis as Record<string, unknown>).Path2D = function () { return new Proxy({}, { get: () => () => {} }); };
    (globalThis as Record<string, unknown>).OffscreenCanvas = class { width = 6; height = 6; getContext() { return butGia([]); } };
    const hinh = '<rect x="10" y="10" width="60" height="60" fill="#F97316"/><circle cx="40" cy="40" r="12" fill="#fff"/>';
    const vet = Object.keys(TEN_NET).map(kn => { const ghi: string[] = []; veManh(butGia(ghi) as unknown as CanvasRenderingContext2D, hinh, { net: '#111', day: 2, mau: {}, kn }, 0, 0, 100, 100, 100, 100); return ghi.join('|'); });
    expect(new Set(vet).size).toBe(20);
  });
  it('mỗi gói có chất nét hợp lệ, ít nhất 8 chất nét khác nhau được dùng, tùy biến đè được', async () => {
    const { phongCachCua, TEN_NET } = await import('../lib/phongcach');
    const { KHO } = await import('../lib/kho');
    const ds = KHO.goi.map(g => phongCachCua({ goi: g.k }).kieuNet);
    for (const k of ds) expect(TEN_NET[k]).toBeTruthy();
    expect(new Set(ds).size).toBeGreaterThanOrEqual(8);
    expect(phongCachCua({ goi: 'vien', tuy: { kieuNet: 'phan' } }).kieuNet).toBe('phan');
    const { TuyBien } = await import('../lib/schema');
    expect(TuyBien.partial().safeParse({ kieuNet: 'khac' }).success).toBe(true);
    expect(TuyBien.partial().safeParse({ kieuNet: 'bay' }).success).toBe(false);
  });
});
