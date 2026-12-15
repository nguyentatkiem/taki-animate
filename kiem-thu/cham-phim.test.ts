import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diemMay, doDaDang, doTieng, ghepDiem, NGUONG_PHIM, suaTaiCho, tieuChiYeu, TIEU_CHI_PHIM } from '../lib/cham-phim';
import { kiemPhim, type TPhim } from '../lib/schema';

const k0 = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8')));
if (!k0.ok) throw new Error(k0.loi.join('; '));
const mau = k0.phim;
const soTot = { lufs: -14.1, khop: [1, 0.97, 0.99], batThuong: 0, coNhac: true, soTiengDong: 6, soCauSai: 0, soCauThieu: 0, laKienThuc: false };

describe('chấm cả phim: phần máy đo', () => {
  it('thang 100 đủ, cổng 90, tiêu chí máy và AI tách bạch', () => {
    expect(Object.values(TIEU_CHI_PHIM).reduce((a, t) => a + t.toi, 0)).toBe(100); expect(NGUONG_PHIM).toBe(90);
    expect(Object.values(TIEU_CHI_PHIM).filter(t => t.boi === 'may').reduce((a, t) => a + t.toi, 0)).toBe(27);
  });
  it('tiếng: đủ chuẩn được trọn 15; lệch âm lượng, đọc sai, không nhạc bị trừ và ghi rõ', () => {
    expect(doTieng(soTot).diem).toBe(15);
    const x = doTieng({ ...soTot, lufs: -18, khop: [0.5, 0.9], batThuong: 2, coNhac: false, soTiengDong: 0 });
    expect(x.diem).toBeLessThan(5); expect(x.ghi.join(' ')).toMatch(/LUFS.*khớp.*bất thường.*nhạc.*tiếng động/s);
  });
  it('đa dạng: phim một kiểu hình một máy quay bị trừ', () => {
    const don: TPhim = { ...mau, canh: mau.canh.map(c => ({ ...c, cam: 'Đứng yên', hinh: undefined, anh: null, nv: c.nv.map(v => ({ ...v, dt: 'noi' })), dai: 11 })) };
    expect(doDaDang(don).diem).toBeLessThan(doDaDang(mau).diem); expect(doDaDang(don).ghi.length).toBeGreaterThanOrEqual(3);
  });
  it('sự thật: câu sai về 0; phim kiến thức thiếu nguồn bị trừ, phim kinh doanh thì không', () => {
    expect(diemMay(mau, { ...soTot, soCauSai: 1 }).that).toBe(0);
    expect(diemMay(mau, { ...soTot, soCauThieu: 1, laKienThuc: true }).that).toBe(3); expect(diemMay(mau, { ...soTot, soCauThieu: 1 }).that).toBe(5);
  });
  it('ghép điểm: kẹp điểm AI theo trần, chỉ ra tiêu chí yếu và nơi sửa', () => {
    const g = ghepDiem({ mo: 25, kich: 18, hinh: 9, nhip: 8, ket: 'x' }, diemMay(mau, soTot));
    expect(g.diem.mo).toBe(20); expect(g.diem.ket).toBe(0); expect(g.tong).toBe(Math.round(Object.values(g.diem).reduce((a, b) => a + b, 0)));
    expect(tieuChiYeu(g.diem)[0]).toBe('ket'); expect(tieuChiYeu(g.diem)).toContain('hinh'); expect(suaTaiCho('hinh')).toBe(true); expect(suaTaiCho('mo')).toBe(false);
  });
});

describe('chấm cả phim: giám khảo và tự sửa (AI giả lập)', () => {
  const tam = mkdtempSync(path.join(os.tmpdir(), 'taki-cp-')), anh = path.join(tam, 'bang.jpg'); writeFileSync(anh, Buffer.from([0xff, 0xd8, 0xff]));
  it('có video mẫu chuẩn thì gửi kèm ảnh và điểm mẫu làm mốc; điểm máy không để AI đè', async () => {
    const cwd = process.cwd(); process.chdir(tam);
    try {
      mkdirSync(path.join(tam, 'du-lieu', 'mau-chuan', 'm1'), { recursive: true }); writeFileSync(path.join(tam, 'du-lieu', 'mau-chuan', 'm1', 'bang.jpg'), 'x');
      writeFileSync(path.join(tam, 'du-lieu', 'mau-chuan', 'm1', 'ghi.json'), JSON.stringify({ id: 'm1', ten: 'Mẫu', loai: 'chung', diem: 93, lyDo: 'nhịp nhanh', loi: 'lời mẫu', dai: 60, bang: 'bang.jpg', tao: 1 }));
      const { chamPhim } = await import('../lib/may-chu/cham-phim');
      let heNhan = '', loiNhan = '', soAnh = 0;
      const ai = async (he: string, loi: string, a?: unknown[]) => { heNhan = he; loiNhan = loi; soAnh = a?.length ?? 0; return JSON.stringify({ mo: 17, kich: 18, hinh: 13, nhip: 7, ket: 9, tieng: 0, sua: [{ tc: 'hinh', canh: 2, viec: 'đổi máy quay' }, 'chữ cảnh 3 nhỏ'], nhanXet: 'ổn' }); };
      const kq = await chamPhim(ai, { p: mau, bang: anh, dau: anh, may: diemMay(mau, soTot), loai: 'kinhdoanh60' });
      expect(heNhan).toContain('VIDEO MẪU CHUẨN'); expect(loiNhan).toContain('93/100'); expect(loiNhan).toContain('Cảnh 1 (0.0 giây'); expect(soAnh).toBe(3);
      expect(kq.diem.tieng).toBe(15); expect(kq.sua).toHaveLength(2); expect(kq.sua[1]).toEqual({ tc: 'hinh', viec: 'chữ cảnh 3 nhỏ' });
    } finally { process.chdir(cwd); }
  });
  it('tự sửa: áp lệnh của agent; lệnh đụng lời đã lồng tiếng bị từ chối rồi làm lại', async () => {
    const { suaPhim } = await import('../lib/may-chu/cham-phim');
    let lan = 0;
    const ai = async () => { lan++; return JSON.stringify(lan === 1 ? { tra: '', lenh: [{ op: 'dat', duong: 'canh.0.loi', giaTri: [] }] } : { tra: 'ok', lenh: [{ op: 'dat', duong: 'canh.1.cam', giaTri: 'Lia ngang trái' }] }); };
    const r = await suaPhim(ai, mau, [{ tc: 'hinh', canh: 2, viec: 'đổi máy quay' }, { tc: 'mo', viec: 'đổi câu mở' }]);
    expect(lan).toBe(2); expect(r.phim?.canh[1].cam).toBe('Lia ngang trái'); expect(r.phim?.canh[0].loi).toEqual(mau.canh[0].loi);
    expect((await suaPhim(ai, mau, [{ tc: 'mo', viec: 'x' }])).phim).toBeNull();
  });
});
