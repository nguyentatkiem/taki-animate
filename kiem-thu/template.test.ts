import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { kiemPhim } from '../lib/schema';
import { apKhungLenPhim, chuanHoa, congThucTuTemplate, giaiMaPhim, khungTuTemplate } from '../lib/template';
import { docJson5, loaiTep, mauTheoTu, tuEditly, tuHyperframes, tuLeclap, xetGiayPhep } from '../lib/template-repo';

const k = kiemPhim(JSON.parse(readFileSync(path.join(__dirname, '..', 'du-lieu', 'phim', 'phim-mau.json'), 'utf8')));
if (!k.ok) throw new Error('phim mẫu hỏng');
const phim = k.phim;
const nguon = { loai: 'repo' as const, ten: 'x', repo: 'a/b', duong: 'x', giayPhep: 'MIT' };

describe('Giải mã tập phim thành template', () => {
  const t = giaiMaPhim(phim, { loai: 'phim', ten: 'phim-mau.json' });
  it('giữ đúng số cảnh, độ dài, mẫu, khổ và phong cách', () => {
    expect(t.canh).toHaveLength(phim.canh.length);
    expect(t.canh.map(c => c.dai)).toEqual(phim.canh.map(c => Math.round(c.dai * 10) / 10));
    expect(t.kho).toBe(phim.kho); expect(t.goi).toBe(phim.goi);
    expect(chuanHoa(t).ok).toBe(true);
  });
  it('không mang lời, chữ hay tên diễn viên của tập gốc', () => {
    const chu = JSON.stringify(t);
    for (const c of phim.canh) for (const l of c.loi) expect(chu).not.toContain(l[2]);
    for (const d of phim.dienVien) if (d.ten.length > 3) expect(chu).not.toContain(`"${d.ten}"`);
  });
  it('mở lại thành phim khung hợp lệ, cùng số cảnh và độ dài', () => {
    const r = khungTuTemplate(t);
    expect(r.ok).toBe(true); if (!r.ok) return;
    expect(r.phim.canh).toHaveLength(t.canh.length);
    expect(r.phim.canh.map(c => c.mau)).toEqual(t.canh.map(c => c.mau));
    expect(r.phim.canh.every(c => c.loi.every(l => l[2].startsWith('[')))).toBe(true);
  });
  it('khung giữ đoàn diễn viên của phim đang mở khi được yêu cầu', () => {
    const r = khungTuTemplate(t, phim.dienVien); expect(r.ok).toBe(true); if (r.ok) expect(r.phim.dienVien.map(d => d.id)).toEqual(phim.dienVien.map(d => d.id));
  });
  it('đổi thành công thức có đủ số cảnh và luật liệt kê từng cảnh', () => {
    const ct = congThucTuTemplate(t);
    expect(ct.nhip.reduce((a, n) => a + n.so[0], 0)).toBe(t.canh.length);
    expect(ct.luat).toContain(`ĐÚNG ${t.canh.length} cảnh`);
  });
  it('chép khổ, phong cách và máy quay lên phim AI viết', () => {
    const r = apKhungLenPhim({ ...phim, kho: '1:1', goi: 'neon' }, t); expect(r.ok).toBe(true); if (r.ok) { expect(r.phim.kho).toBe(t.kho); expect(r.phim.goi).toBe(t.goi); }
  });
});

describe('Chuyển template từ repo', () => {
  it('chỉ nhận giấy phép mở cho dùng thương mại', () => {
    expect(xetGiayPhep('MIT').duoc).toBe(true); expect(xetGiayPhep('Apache-2.0').duoc).toBe(true);
    expect(xetGiayPhep('AGPL-3.0').duoc).toBe(false); expect(xetGiayPhep('NOASSERTION').duoc).toBe(false); expect(xetGiayPhep(null).duoc).toBe(false);
  });
  it('đọc JSON5 có chú thích, khóa không ngoặc, dấu phẩy thừa', () => {
    expect(docJson5(`{ // chú thích\n width: 720, a: 'x "y"', list: [1, 2,], /* khối */ }`)).toEqual({ width: 720, a: 'x "y"', list: [1, 2] });
  });
  it('editly: mỗi clip một cảnh, khổ dọc, chuyển cảnh theo tên', () => {
    const t = tuEditly({ width: 720, height: 1280, clips: [{ duration: 3, transition: { name: 'fade' }, layers: [{ type: 'title-background', text: 'A' }] }, { duration: 4, layers: [{ type: 'image', path: 'x.jpg' }] }, { duration: 2, layers: [{ type: 'title', text: 'B' }] }] }, nguon, 'a.json5')!;
    expect(t.kho).toBe('9:16'); expect(t.canh.map(c => c.mau)).toEqual(['Thẻ tiêu đề', 'Ảnh thật toàn màn', 'Cảnh kết']); expect(t.canh[0].chuyen).toBe('Mờ dần');
    expect(chuanHoa(t).ok).toBe(true); expect(khungTuTemplate(t).ok).toBe(true);
  });
  it('leclap: sections theo tên, khổ theo hướng', () => {
    const t = tuLeclap({ meta: { name: 'Kinetic' }, global: { orientation: 'portrait' }, sections: [{ name: 'hook', options: { duration: 3 } }, { name: 'stat', options: { duration: 2.8 } }, { name: 'outro', options: { duration: 2.8 } }] }, nguon, 'k.json')!;
    expect(t.kho).toBe('9:16'); expect(t.canh.map(c => c.mau)).toEqual(['Thẻ tiêu đề', 'Số liệu lớn', 'Cảnh kết']); expect(khungTuTemplate(t).ok).toBe(true);
  });
  it('HyperFrames: composition gộp nhiều cảnh tách đúng số cảnh, chia đều thời lượng', () => {
    const t = tuHyperframes({ title: 'Product Promo', duration: 20, dimensions: { width: 1920, height: 1080 }, files: [{ path: 'compositions/scene1-logo-intro.html', type: 'hyperframes:composition' }, { path: 'compositions/scene2-4-canvas.html', type: 'hyperframes:composition' }, { path: 'compositions/scene5-logo-outro.html', type: 'hyperframes:composition' }, { path: 'index.html', type: 'hyperframes:composition' }] }, nguon)!;
    expect(t.canh).toHaveLength(5); expect(t.canh[0].mau).toBe('Thẻ tiêu đề'); expect(t.canh[4].mau).toBe('Cảnh kết'); expect(t.canh[2].dai).toBe(4); expect(khungTuTemplate(t).ok).toBe(true);
  });
  it('nhận diện tệp và đoán mẫu cảnh', () => {
    expect(loaiTep('registry/examples/x/registry-item.json')).toBe('hyperframes'); expect(loaiTep('examples/a.json5')).toBe('editly'); expect(loaiTep('package.json')).toBeNull();
    expect(mauTheoTu('bar-chart-race')).toBe('Bảng xếp hạng'); expect(mauTheoTu('imessage chat')).toBe('Tin nhắn trên điện thoại');
  });
});
