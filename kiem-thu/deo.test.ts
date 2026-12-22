/** Kiểu Dẻo biểu cảm và cách dàn cảnh giàu động tác của phim dài. */
import { describe, expect, it } from 'vitest';
import { huongNhin, MAU_NOI, TREN_BAN } from '../lib/engine/canh-dien';
import { NET_DEO } from '../lib/engine/deo';
import { dienTheoCau, matTrongCau } from '../lib/engine/dien';
import { hinhNhanVat } from '../lib/engine/nhanvat';
import { dienXuat } from '../lib/engine/xuong';
import { KHO } from '../lib/kho';
import type { TDienVien } from '../lib/schema';

const D = { id: 'a', ten: 'Khoa', kieu: 'ngan', toc: '#1C1C1C', ao: '#F2B705' } as unknown as TDienVien;
const ve = (mat: string, o = {}) => hinhNhanVat(D, 'deo', dienXuat({ x: 0.5, mat, tay: 'buong' } as never, null), o).ve;

describe('kiểu Dẻo biểu cảm', () => {
  it('mỗi nét mặt ra một hình khác nhau, không có số hỏng', () => {
    const ds = Object.keys(NET_DEO).map(m => ve(m)); expect(ds.length).toBe(20);
    expect(new Set(ds).size).toBe(20); for (const s of ds) expect(s).not.toMatch(/NaN|undefined|Infinity/);
  });
  it('quay lưng thì không còn mặt, xoay mặt thì hình đổi', () => { expect(ve('vui', { lung: true })).not.toBe(ve('vui')); expect(ve('vui', { nhin: 0.85 })).not.toBe(ve('vui', { nhin: -0.1 })); });
  it('hướng nhìn luôn nằm trong khoảng vẽ được', () => { for (let t = 0; t < 12; t += 0.05) for (const dich of [true, false]) { const n = huongNhin(t, 1, dich, true).nhin; expect(n).toBeGreaterThanOrEqual(-1); expect(n).toBeLessThanOrEqual(1); } });
});
describe('diễn giàu của phim dài', () => {
  it('nét mặt đổi giữa câu và đều có trong bộ vẽ', () => {
    for (const cx of [null, 'ngac', 'cuoi', 'lo', 'buon', 'tuc', 'nghi', 'nghiem', 'vui']) for (let h = 0; h < 6; h++) { const a = matTrongCau(cx, 'Câu nói thường', h, 0.1), b = matTrongCau(cx, 'Câu nói thường', h, 0.9); expect(a).not.toBe(b); expect(NET_DEO[a]).toBeTruthy(); expect(NET_DEO[b]).toBeTruthy(); }
  });
  it('phim ngắn không bật diễn giàu thì giữ cách diễn cũ', () => {
    const n = { id: 'a', x: 0.5, mat: 'vui', tay: 'buong' }, o = { j: 0, cau: 'Chị ơi, cái này bao nhiêu ạ?', camXuc: 'ngạc nhiên', tien: 0.2, noi: true };
    expect(dienTheoCau(n as never, o as never)).toEqual(dienTheoCau(n as never, { ...o, giau: false } as never));
  });
  it('đồ trên bàn đều có trong kho, bảng màu mỗi nơi đủ 7 màu', () => { for (const v of TREN_BAN) expect(KHO.doVat[v]).toBeTruthy(); for (const [k, m] of Object.entries(MAU_NOI)) { expect(KHO.boiCanh[k], k).toBeTruthy(); expect(m).toHaveLength(7); } });
});
