import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kiemPhim, type TPhim } from '../lib/schema';
import { apKenh, danKenh, KENH } from '../lib/kenh';
import { CONG_THUC } from '../lib/mau-canh';
import { KHO } from '../lib/kho';
import { NHAC } from '../lib/tieng';
import { dichPhim, rutChu } from '../lib/may-chu/dich';
import { chonGiongMac } from '../lib/may-chu/giong';
import { veCanh } from '../lib/engine/khung';

const k0 = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8')));
if (!k0.ok) throw new Error('phim mẫu hỏng');
const P: TPhim = k0.phim;

describe('template kênh', () => {
  it('mỗi kênh trỏ đúng công thức, gói phong cách, nhạc có trong kho', () => {
    for (const [m, k] of Object.entries(KENH)) {
      expect(CONG_THUC[k.congThuc], m).toBeTruthy(); expect(KHO.goi.some(g => g.k === k.goi), m).toBe(true); expect(NHAC[k.nhac], m).toBeTruthy();
      expect(k.hashtag.every(h => h.startsWith('#'))).toBe(true);
      expect(kiemPhim(apKenh(P, m)).ok, m).toBe(true);
    }
  });
  it('áp kênh đổi phong cách, giữ đoàn diễn viên; dặn hashtag cố định cho agent đóng gói', () => {
    const p = apKenh(P, 'taki-su-viet');
    expect(p.goi).toBe('giaydo'); expect(p.kho).toBe('16:9'); expect(p.dienVien).toEqual(P.dienVien);
    expect(danKenh('taki-su-viet')).toMatch(/#SuViet/); expect(danKenh(undefined)).toBe(''); expect(apKenh(P, 'khong-co')).toBe(P);
  });
});

describe('phim đa ngôn ngữ', () => {
  it('rút đủ chữ người xem thấy và nghe', () => {
    const ds = rutChu(P), soLoi = P.canh.reduce((a, c) => a + c.loi.length, 0);
    expect(ds.filter(m => /\.loi\.\d+\.2$/.test(m.duong)).length).toBe(soLoi); expect(ds[0].duong).toBe('ten');
  });
  it('dịch giữ cấu trúc, đặt ngôn ngữ, bỏ tiếng cũ, cắt theo giới hạn ký tự', async () => {
    const gia = async (_h: string, nhac: string) => JSON.stringify({ dich: nhac.split('\n').map(d => 'EN ' + d.replace(/^\d+\. \[\d+\] /, '') + ' '.repeat(5) + 'x'.repeat(300)) });
    const { phim, soDong } = await dichPhim(P, 'en', gia);
    expect(soDong).toBe(rutChu(P).length); expect(phim.ngon).toBe('en');
    expect(phim.canh.every(c => !c.tieng)).toBe(true); expect(phim.canh[0].loi[0][2].startsWith('EN ')).toBe(true);
    expect(phim.canh.every(c => c.loi.every(l => l[2].length <= 200))).toBe(true); expect(kiemPhim(phim).ok).toBe(true);
  });
  it('AI trả thiếu dòng thì báo lỗi, không ghi bản dịch hỏng', async () => {
    await expect(dichPhim(P, 'en', async () => '{"dich":["một dòng"]}')).rejects.toThrow(/thiếu dòng/);
    await expect(dichPhim(P, 'xx', async () => '{}')).rejects.toThrow(/chưa hỗ trợ/);
  });
  it('chọn giọng máy Mac theo ngôn ngữ, bỏ giọng đùa', () => {
    const ds = 'Albert              en_US    # Hello!\nBells               en_US    # Hello!\nSamantha            en_US    # Hello!\nLinh                vi_VN    # Xin chào\nFlo (Tiếng Nhật (Nhật Bản)) ja_JP    # こんにちは';
    expect(chonGiongMac(ds, 'en')).toBe('Samantha'); expect(chonGiongMac(ds, 'vi')).toBe('Linh'); expect(chonGiongMac(ds, 'ja')).toBe('Flo (Tiếng Nhật (Nhật Bản))'); expect(chonGiongMac(ds, 'fr')).toBeNull();
  });
});

describe('chiều sâu 2.5D', () => {
  // Bút vẽ giả: ghi lại mọi lệnh dời gốc toạ độ để so lớp xa và lớp gần.
  function butGia(ghi: number[][]) {
    const t: Record<string, unknown> = {};
    return new Proxy(t, { get(o, k) { if (k in o) return o[k as string]; if (k === 'measureText') return () => ({ width: 10 }); if (k === 'translate') return (x: number, y: number) => ghi.push([x, y]); if (typeof k === 'string' && /^create/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) }); return () => {}; }, set(o, k, v) { o[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  }
  (globalThis as Record<string, unknown>).Path2D = function () { return new Proxy({}, { get: () => () => {} }); };
  (globalThis as Record<string, unknown>).OffscreenCanvas = class { width = 1; height = 1; getContext() { return butGia([]); } };
  const ve = (sau?: number) => { const ghi: number[][] = [], p = { ...P, sau, canh: P.canh.map(c => ({ ...c, cam: 'Lia ngang trái' })) }; veCanh(butGia(ghi), p, p.canh[0], 2, 0, 1280, 720, { dong: true }); return ghi; };
  it('tắt 2.5D: mọi lớp cùng một chuyển động máy; bật: lớp xa và lớp gần dời khác nhau', () => {
    const phang = ve(undefined), sau = ve(1);
    const dx = (g: number[][]) => new Set(g.filter(([x]) => Math.abs(x) > 1 && Math.abs(x) < 2000).map(([x]) => Math.round(x)));
    expect(dx(sau).size).toBeGreaterThan(dx(phang).size);
  });
  it('máy quay mới có trong kho và phim có chiều sâu vẫn hợp lệ', () => {
    expect(KHO.mayQuay).toContain('Trượt chiều sâu'); expect(KHO.mayQuay).toContain('Xoay quanh nhẹ');
    expect(kiemPhim({ ...P, sau: 0.6 }).ok).toBe(true); expect(kiemPhim({ ...P, sau: 2 }).ok).toBe(false);
  });
});
