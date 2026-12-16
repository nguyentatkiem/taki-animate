import { describe, expect, it } from 'vitest';
import { soDang, doDaDang } from '../lib/cham-phim';
import { moDauDong } from '../lib/engine/dien';
import { VaiTrongCanh } from '../lib/schema';

const canh = (cam: string, nv: { id: string; x: number; mat: string; tay: string; dt?: string }[], loi: [string, string, string][]) => ({ cam, nv, loi, dai: 4 });
describe('động tác nhân vật và cảnh mở đầu', () => {
  it('mã tư thế tay và động tác mới hợp lệ trong tệp phim', () => {
    for (const tay of ['om', 'xoe', 'chong', 'dem', 'nguc']) expect(VaiTrongCanh.safeParse({ id: 'mai', x: 0.5, tay }).success).toBe(true);
    for (const dt of ['giat', 'nhun']) expect(VaiTrongCanh.safeParse({ id: 'mai', x: 0.5, dt }).success).toBe(true);
  });
  it('cảnh 1 câu sốc: người nói giật mình, máy quay đứng yên được đổi; động tác Đạo diễn chọn riêng thì giữ', () => {
    const p = { canh: [canh('Đứng yên', [{ id: 'mai', x: 0.5, mat: 'vui', tay: 'buong' }, { id: 'linh', x: 0.7, mat: 'vui', tay: 'buong' }], [['mai', 'sốc', 'Tiền về thiếu 6 triệu?']]), canh('Đứng yên', [], [])] };
    const r = moDauDong(p);
    expect(r.canh[0].nv[0].dt).toBe('giat'); expect(r.canh[0].nv[0].mat).toBe('ngac'); expect(r.canh[0].nv[1].dt).toBeUndefined(); expect(r.canh[0].cam).toBe('Zoom nhanh vào mặt'); expect(r.canh[1].cam).toBe('Đứng yên');
    const giu = moDauDong({ canh: [canh('Lia ngang trái', [{ id: 'mai', x: 0.5, mat: 'vui', tay: 'buong', dt: 'ngoi' }], [['mai', 'sốc', 'Sao thế!']])] });
    expect(giu.canh[0].nv[0].dt).toBe('ngoi'); expect(giu.canh[0].cam).toBe('Lia ngang trái');
  });
  it('máy đo đếm cả dáng tự diễn theo lời, không chỉ động tác ghi trong tệp', () => {
    const loi: [string, string, string][] = [['mai', '', 'Chị Mai mở quán.'], ['mai', 'lo lắng', 'Sao lại thế này.'], ['mai', '', 'Lãi *40 triệu*.'], ['mai', 'suy nghĩ', 'Vì sao vậy?']];
    const p = { canh: [canh('Đứng yên', [{ id: 'mai', x: 0.5, mat: 'vui', tay: 'buong' }], loi)] } as never;
    expect(soDang(p)).toBeGreaterThanOrEqual(3);
    expect(soDang({ ...(p as object), dienTuDong: false } as never)).toBe(0);
    expect(doDaDang(p).ghi.join(' ')).not.toContain('chỉ có 0 dáng');
  });
});
describe('máy quay cảnh mở đầu', () => {
  it('người nói đứng sát mép thì không zoom vào mặt', () => {
    const r = moDauDong({ canh: [{ cam: 'Zoom nhanh vào mặt', nv: [{ id: 'mai', x: 0.19, mat: 'vui', tay: 'chi' }], loi: [['mai', 'sốc', 'Thiếu 6 triệu?']] }] });
    expect(r.canh[0].cam).toBe('Rung nhẹ');
  });
});
describe('cảnh mở đầu bằng vật mang mâu thuẫn', () => {
  it('mẫu Tin nhắn trên điện thoại dựng ra khung tin nhắn có chữ; cảnh 1 có tin nhắn hay con số thì rung khung', async () => {
    const { dungCanh, MAU_CANH } = await import('../lib/mau-canh');
    expect(MAU_CANH['Tin nhắn trên điện thoại'].hinh).toBe('chat');
    const c = dungCanh({ dienVien: [{ id: 'mai', ten: 'Chị Mai' }] as never, cachKe: 'kinhdoanh' } as never, { mau: 'Tin nhắn trên điện thoại', ten: 'Mở', tdHinh: 'Chú Tâm', muc: [{ t: 'Thôi, chú không mua nữa' }, { t: 'Cháu xin lỗi chú', v: 'xem' }], loi: [['mai', 'sững sờ', 'Khách quen nhất lại bỏ đi.']] }, 0, 'shop');
    expect(c.hinh?.k).toBe('chat'); expect(c.hinh?.muc[0].t).toBe('Thôi, chú không mua nữa');
    const r = moDauDong({ canh: [{ ...c, cam: 'Đẩy vào chậm' }] as never });
    expect((r.canh[0] as { cam: string }).cam).toBe('Rung khung');
  });
  it('cảnh 1 có vật và người: không tách nhịp, tin nhắn chỉ giữ tin người kia gửi tới', () => {
    const c = { nv: [{ id: 'mai', x: 0.5, tay: 'buong' }], loi: [['mai', 'sốc', 'Chú Tâm bỏ đi rồi?']], cam: 'Đẩy vào chậm',
      hinh: { k: 'chat', td: 'Chú Tâm', muc: [{ t: 'Thôi, chú không mua nữa' }, { t: 'Cháu xin lỗi chú', v: 'toi' }, { t: 'Chú ơi?', v: 'xem' }] } };
    const r = moDauDong({ canh: [c] as never }).canh[0] as unknown as { tach?: number; hinh: { muc: { t: string }[] } };
    expect(r.tach).toBeUndefined(); expect((moDauDong({ canh: [{ ...c, tach: 1.3 }] as never }).canh[0] as unknown as { tach?: number }).tach).toBeUndefined(); expect(r.hinh.muc.map(m => m.t)).toEqual(['Thôi, chú không mua nữa']);
    const khongNguoi = moDauDong({ canh: [{ ...c, nv: [] }] as never }).canh[0] as unknown as { tach?: number };
    expect(khongNguoi.tach).toBeUndefined();
    const to = moDauDong({ canh: [{ ...c, nv: [{ ...c.nv[0], x: 0.19 }] }] as never }).canh[0] as unknown as { to?: number; nv: { x: number }[] };
    expect(to.to).toBe(1.35); expect(to.nv[0].x).toBe(0.5); // một người cạnh vật: to giữa khung
  });
});

describe('mở đầu: số chạy, tiếng ting, cúi nhìn rồi giật mình', () => {
  it('số chạy từ 0, giữ dấu và đơn vị', async () => {
    const { demSo } = await import('../lib/engine/hinh');
    expect(demSo('-30%', 0)).toBe('-0%');
    expect(demSo('-30%', 1)).toBe('-30%');
    expect(demSo('12.000.000đ', 0.5)).toMatch(/^\d{1,2}\.\d{3}\.\d{3}đ$|^\d{1,3}\.\d{3}đ$|^\d+đ$/);
    expect(demSo('2,5 lần', 1)).toBe('2,5 lần');
    expect(demSo('2,5 lần', 0)).toBe('0,0 lần');
    expect(demSo('Năm 2024', 0)).toBe('Năm 2024');
  });
  it('tin nhắn có tiếng ting, số liệu có tiếng đập khi số dừng', async () => {
    const { dongTuDat } = await import('../lib/tieng');
    const chat = { mau: 'Tin nhắn trên điện thoại', dai: 4, hinh: { k: 'chat', td: 'Chị Hoa', muc: [{ t: 'Chị ơi', v: '' }, { t: 'Em hủy đơn', v: '' }] } } as never;
    const d = dongTuDat(chat, 0);
    expect(d.filter(x => x.k === 'ding').length).toBe(2);
    expect(d[0].t).toBeLessThan(0.3);
    const so = dongTuDat({ dai: 4, hinh: { k: 'so', muc: [{ t: 'Doanh thu', v: '-30%' }] } } as never, 2);
    expect(so.map(x => x.k)).toEqual(['tick', 'hit_deep']);
  });
  it('cảnh mở đầu có vật: người sốc cúi nhìn rồi mới giật mình', async () => {
    const { moDauDong } = await import('../lib/engine/dien');
    const { dienXuat, MOC_GIAT } = await import('../lib/engine/xuong');
    const p = { canh: [{ cam: 'Đứng yên', hinh: { k: 'so', muc: [{ t: 'Doanh thu', v: '-30%' }] }, nv: [{ id: 'mai', x: 0.3, mat: 'vui', tay: 'buong' }], loi: [['mai', 'sốc', 'Doanh thu tụt ba mươi phần trăm?']] }] } as never;
    const v = (moDauDong(p) as { canh: { nv: { dt?: string; mat: string; x: number; tay: string }[] }[] }).canh[0].nv[0];
    expect(v.dt).toBe('nhingiat');
    expect(dienXuat(v, 0.2).mat).toBe('nghi');
    expect(dienXuat(v, MOC_GIAT + 0.3).mat).toBe(v.mat);
    expect(dienXuat(v, 0.2).tuThe.dauY).toBeGreaterThan(dienXuat(v, MOC_GIAT + 0.15).tuThe.dauY);
  });
});
