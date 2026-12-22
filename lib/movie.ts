// Tab Movie: ghép nhiều phim đã lưu thành một phim dài. Mỗi phim thành một chương, mở bằng cảnh "Thẻ chương".
// Phong cách, khổ, giọng lấy theo phim đầu. Diễn viên trùng mã mà khác người thì đổi mã để không lẫn vai.
import { kiemPhim, type TCanh, type TPhim } from './schema';

export const TOI_DA_CANH = 400, TOI_DA_DV = 30;
export function ghepPhim(ds: TPhim[], ten: string): { ok: true; phim: TPhim } | { ok: false; loi: string[] } {
  if (ds.length < 2) return { ok: false, loi: ['Chọn ít nhất 2 phim để ghép'] };
  const dv: TPhim['dienVien'] = [], canh: TCanh[] = [];
  ds.forEach((p, k) => {
    const doi = new Map<string, string>();
    for (const d of p.dienVien) {
      const cu = dv.find(x => x.id === d.id);
      if (!cu) { dv.push(d); continue; }
      if (cu.ten === d.ten) continue; // cùng người (cùng tên) thì dùng chung
      let m = `${d.id}-${k + 1}`.slice(0, 40); while (dv.some(x => x.id === m)) m += 'x'; doi.set(d.id, m); dv.push({ ...d, id: m });
    }
    const id = (s: string) => doi.get(s) ?? s;
    canh.push({ ten: `Phần ${k + 1}`, dai: 3, bc: p.canh[0].bc, mau: 'Thẻ chương', chu: [], nv: [], dv: [], anh: null, loi: [], cam: 'Đứng yên', hinh: { k: 'the', muc: [{ t: p.ten.slice(0, 70), v: `Phần ${k + 1}` }] } } as TCanh);
    for (const c of p.canh) canh.push({ ...c, nv: c.nv.map(n => ({ ...n, id: id(n.id) })), loi: c.loi.map(l => [id(l[0]), l[1], l[2]] as typeof l), ...(c.hinh?.nv ? { hinh: { ...c.hinh, nv: id(c.hinh.nv) } } : {}) });
  });
  if (canh.length > TOI_DA_CANH) return { ok: false, loi: [`Phim ghép có ${canh.length} cảnh, tối đa ${TOI_DA_CANH}. Bỏ bớt phim.`] };
  if (dv.length > TOI_DA_DV) return { ok: false, loi: [`Phim ghép có ${dv.length} diễn viên, tối đa ${TOI_DA_DV}. Bỏ bớt phim.`] };
  const k = kiemPhim({ ...ds[0], ten: ten.trim().slice(0, 120) || ds.map(p => p.ten).join(' + ').slice(0, 120), dienVien: dv, canh, ghiChu: `Ghép từ ${ds.length} phim: ${ds.map(p => p.ten).join('; ')}`.slice(0, 4000) });
  return k.ok ? { ok: true, phim: k.phim } : { ok: false, loi: k.loi };
}
