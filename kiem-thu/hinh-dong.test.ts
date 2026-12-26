import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { chiemCho, HINH_DONG, laNen, NHOM_HD } from '../lib/hinh-dong';
import { canhHinhDong, dungCanh, MAU_AI, MO_HINH } from '../lib/mau-canh';
import { kiemPhim, type TPhim } from '../lib/schema';
import { apKhungLenPhim, congThucTuTemplate, khungTuTemplate, TemplatePhim, templateHinhDong } from '../lib/template';
import { lopChuyen } from '../lib/engine/khung';
import { docTemplate } from '../lib/may-chu/template';
import KHO from '../lib/kho.json';

const tho = JSON.parse(readFileSync('du-lieu/phim/phim-mau.json', 'utf8')), goc = (() => { const k = kiemPhim(tho.phim ?? tho); if (!k.ok) throw new Error(k.loi.join()); return k.phim; })();
const ids = Object.keys(HINH_DONG);
describe('kho hình động', () => {
  it('phủ đủ 133 mã mẫu, không trùng', () => { const ma = Object.values(HINH_DONG).flatMap(h => h.goc.split(' ')); expect(new Set(ma).size).toBe(ma.length); expect(ma.length).toBe(133); expect(ma.filter(m => m[0] === 'M').length).toBe(42); });
  it('khai báo sạch: mã, nhóm, số mục, cách vẽ', () => { for (const [k, h] of Object.entries(HINH_DONG)) { expect(k).toMatch(/^[a-z0-9]+$/); expect(NHOM_HD).toContain(h.nhom); expect(!!h.ve || !!h.lamNen || !!h.dien, k).toBe(true); expect(h.vd.length, k).toBeGreaterThanOrEqual(h.so[0]); expect(h.vd.length, k).toBeLessThanOrEqual(Math.max(6, h.so[1])); } });
  it('hình nào cũng dựng được thành cảnh hợp lệ ở ba khổ', () => { for (const kho of ['9:16', '16:9', '1:1'] as const) for (const id of ids) { const c = canhHinhDong(goc, id), k = kiemPhim({ ...goc, kho, canh: [goc.canh[0], c] } as TPhim); expect(k.ok ? '' : `${id}: ${k.loi.join()}`).toBe(''); if (HINH_DONG[id].ve) expect(c.hinh?.hd).toBe(id); } });
  it('nền chuyển động không chiếm chỗ của người', () => { const n = ids.find(i => HINH_DONG[i].lamNen)!; expect(laNen({ k: 'hd', hd: n })).toBe(true); expect(chiemCho({ k: 'hd', hd: n })).toBe(false); expect(chiemCho({ k: 'hd', hd: 'tungan' })).toBe(true); expect(chiemCho({ k: 'dong' })).toBe(false); expect(chiemCho(undefined)).toBe(false); });
  it('thiếu mã hình thì lược đồ từ chối', () => { const c = canhHinhDong(goc, 'tungan'); expect(kiemPhim({ ...goc, canh: [{ ...c, hinh: { k: 'hd', muc: c.hinh!.muc } }] } as TPhim).ok).toBe(false); });
  it('không làm phình lời nhắc của agent', () => { expect(MAU_AI.length).toBe(41); expect(MAU_AI.some(([k]) => k === 'Hình động')).toBe(false); expect(MO_HINH).not.toContain('Hình động'); });
  it('mã lạ thì rơi về hình mặc định', () => { expect(dungCanh(goc, { mau: 'Hình động', ten: 'x', loi: [[goc.dienVien[0].id, 'vui', 'Câu']], hd: 'khongco' }, 0).hinh?.hd).toBe('tungan'); });
});
describe('template từ hình động', () => {
  it('mọi hình đều có template mở khung được', () => { for (const id of ids) { const t = templateHinhDong(id)!, k = TemplatePhim.safeParse(t); expect(k.success, id).toBe(true); const r = khungTuTemplate(t, goc.dienVien); expect(r.ok, id).toBe(true); if (r.ok && HINH_DONG[id].ve) expect(r.phim.canh[1].hinh?.hd).toBe(id); } });
  it('đọc qua mã hd-, mã lạ trả rỗng', () => { expect(docTemplate('hd-tungan')?.nguon.loai).toBe('hinh'); expect(docTemplate('hd-khongco')).toBeNull(); });
  it('công thức nêu mã hình và cách điền; chép khung giữ chữ của Biên kịch', () => { const t = templateHinhDong('candon')!; expect(JSON.stringify(congThucTuTemplate(t))).toContain('candon'); const r = khungTuTemplate(t, goc.dienVien); if (!r.ok) throw new Error(); const p = structuredClone(r.phim); p.canh[1].hinh!.muc[0].t = 'Chữ mới'; const k = apKhungLenPhim(p, t); expect(k.ok).toBe(true); if (k.ok) { expect(k.phim.canh[1].hinh?.hd).toBe('candon'); expect(k.phim.canh[1].hinh?.muc[0].t).toBe('Chữ mới'); } });
});
describe('chuyển cảnh mới', () => { it('sáu kiểu cắt lộ dần', () => { for (const k of ['Xé giấy', 'Mống mắt', 'Mực loang', 'Nước dâng', 'Vỡ kính', 'Ô vuông lật']) { expect(KHO.chuyenCanh).toContain(k); expect(lopChuyen(k, 0.5)[1].lo?.[1]).toBeGreaterThan(0); } }); });
