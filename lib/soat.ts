// Agent soát: luật chạy trên dữ liệu phim, không cần AI. Mỗi điểm soát kèm lệnh sửa.
import { chiemCho } from './hinh-dong';
import { KHO } from './kho';
import { datTuongPhan, taoBien, tuongPhan } from './mau';
import { cachKeCua, GIO, NGUONG_CHU, phongCachCua, type TuyBien } from './phongcach';
import { KIEU_NV } from './engine/da';
import { demTieng, type TPhim } from './schema';
import type { TLenh } from './ops';
import { GIONG, giongCua, hetTieng, trangTieng } from './tieng';
import { chongLan, hopVai, vungHinh } from './engine/bocuc';
import { choDung } from './mau-canh';

/** loai: pc = điểm về phong cách, tieng = điểm về âm thanh. sua rỗng nghĩa là phải lồng tiếng lại cảnh đó, không sửa được bằng lệnh. */
export interface DiemSoat { canh: number; moTa: string; sua: TLenh[]; loai?: 'pc' | 'tieng' | 'bc' }
export interface DongKiem { ten: string; a: string; b: string; tiLe: number; nguong: number; dat: boolean }
export const NGUONG_VAI = 1.3;
/** Lệnh đặt một trường tùy biến phong cách, tự tạo "tuy" nếu phim chưa có. */
export const lenhTuy = (p: TPhim, khoa: keyof TuyBien, giaTri: unknown): TLenh => (p.tuy ? { op: 'dat', duong: `tuy.${khoa}`, giaTri } : { op: 'dat', duong: 'tuy', giaTri: { [khoa]: giaTri } });
const so = (n: number) => n.toFixed(1).replace('.', ',');
function tachCau(t: string): [string, string] | null {
  const giua = t.length / 2; let vt = -1, tot = 1e9;
  for (let i = 1; i < t.length - 1; i++) if (t[i] === ' ' && (t.slice(0, i).split('*').length - 1) % 2 === 0) { const d = Math.abs(i - giua) - (t[i - 1] === ',' ? 8 : 0); if (d < tot) { tot = d; vt = i; } }
  return vt < 0 ? null : [t.slice(0, vt).trim(), t.slice(vt + 1).trim()];
}
export function soat(p: TPhim): DiemSoat[] {
  const R: DiemSoat[] = [], ten = (id: string) => p.dienVien.find(d => d.id === id)?.ten ?? id, ke = cachKeCua(p.cachKe), pc = phongCachCua(p), daBao = new Set<string>();
  const tr = trangTieng(p), daDoiGiong = new Set<string>();
  const coChu = p.canh.findIndex(c => c.chu.some(u => u.k === 'td'));
  if (coChu >= 0 && tuongPhan(pc.chu.c1, pc.chu.c2) < NGUONG_CHU) R.push({ canh: coChu, loai: 'pc', moTa: `Chữ tiêu đề khó đọc: tương phản với viền chỉ ${so(tuongPhan(pc.chu.c1, pc.chu.c2))}, cần từ 4,5`, sua: [lenhTuy(p, 'chu1', datTuongPhan(pc.chu.c1, pc.chu.c2, NGUONG_CHU))] });
  if (pc.chu.phuDe !== 'cau' && tuongPhan(pc.chu.nhan, '#000000') < NGUONG_CHU) R.push({ canh: 0, loai: 'pc', moTa: `Từ khóa trong phụ đề khó đọc: tương phản chỉ ${so(tuongPhan(pc.chu.nhan, '#000000'))}, cần từ 4,5`, sua: [lenhTuy(p, 'nhan', datTuongPhan(pc.chu.nhan, '#000000', NGUONG_CHU))] });
  p.canh.forEach((c, i) => {
    const n = i + 1, tu = c.loi.reduce((a, l) => a + demTieng(l[2]), 0);
    if (tr[i] === 'cu') R.push({ canh: i, loai: 'tieng', moTa: `Cảnh ${n}: lời hoặc giọng đã đổi sau khi lồng tiếng, cần lồng lại`, sua: [] });
    if (tr[i] === 'du') { if (c.dai < hetTieng(c) + 0.15) R.push({ canh: i, loai: 'tieng', moTa: `Cảnh ${n} ngắn hơn giọng đọc, lời bị cắt ở cuối`, sua: [{ op: 'dat', duong: `canh.${i}.dai`, giaTri: Math.min(40, Math.ceil((hetTieng(c) + 0.4) * 10) / 10) }] }); }
    else if (tu / c.dai > 4.6) R.push({ canh: i, moTa: `Cảnh ${n}: ${tu} tiếng trong ${so(c.dai)} giây, giọng đọc không kịp`, sua: [{ op: 'dat', duong: `canh.${i}.dai`, giaTri: Math.min(20, Math.round(tu / 4.2 * 10) / 10) }] });
    else if (c.dai > ke.nhip[1] + 0.001 && tu / ke.nhip[1] <= 4.4) R.push({ canh: i, loai: 'pc', moTa: `Cảnh ${n} dài ${so(c.dai)} giây, vượt nhịp ${ke.nhip[0]} đến ${ke.nhip[1]} giây của cách kể ${ke.ten}`, sua: [{ op: 'dat', duong: `canh.${i}.dai`, giaTri: ke.nhip[1] }] });
    if (!ke.cam.includes(c.cam)) R.push({ canh: i, loai: 'pc', moTa: `Cảnh ${n}: máy quay "${c.cam}" không hợp cách kể ${ke.ten}`, sua: [{ op: 'dat', duong: `canh.${i}.cam`, giaTri: ke.cam[i % ke.cam.length] }] });
    const nguoi = [...new Set(c.loi.map(l => l[0]))];
    nguoi.forEach((id, j) => { const d = p.dienVien.find(x => x.id === id), truoc = nguoi.slice(0, j).map(x => p.dienVien.find(v => v.id === x)).find(x => x && d && giongCua(x) === giongCua(d)); if (!d || !truoc || daDoiGiong.has(id)) return; daDoiGiong.add(id);
      const dang = new Set(nguoi.map(x => { const v = p.dienVien.find(y => y.id === x); return v ? giongCua(v) : ''; })), ung = Object.keys(GIONG).filter(k => !dang.has(k)), moi = ung.find(k => GIONG[k].gioi === GIONG[giongCua(d)].gioi) ?? ung[0];
      if (moi) R.push({ canh: i, loai: 'tieng', moTa: `Cảnh ${n}: ${d.ten} và ${truoc.ten} đang chung một giọng, người nghe khó phân biệt`, sua: [{ op: 'dat', duong: `dienVien.${p.dienVien.indexOf(d)}.giong`, giaTri: moi }] }); });
    c.loi.forEach((l, j) => { const hai = tachCau(l[2]); if (l[2].replace(/\*/g, '').length > 60 && hai && c.loi.length < 4) R.push({ canh: i, moTa: `Cảnh ${n}: lời của ${ten(l[0])} dài hơn một dòng phụ đề`, sua: [{ op: 'dat', duong: `canh.${i}.loi.${j}.2`, giaTri: hai[0] }, { op: 'chen', duong: `canh.${i}.loi`, viTri: j + 1, giaTri: [l[0], l[1], hai[1]] }] }); });
    if (c.nv.length > 1 && Math.abs(c.nv[0].x - c.nv[1].x) < 0.15) R.push({ canh: i, moTa: `Cảnh ${n}: hai vai đứng đè lên nhau`, sua: [{ op: 'dat', duong: `canh.${i}.nv.0.x`, giaTri: 0.32 }, { op: 'dat', duong: `canh.${i}.nv.1.x`, giaTri: 0.66 }] });
    c.dv.forEach((d, j) => { const v = c.nv.find(x => Math.abs(x.x - d.x) < 0.09 && d.y > 0.5); if (v) R.push({ canh: i, moTa: `Cảnh ${n}: ${KHO.doVat[d.id].ten} che ${ten(v.id)}`, sua: [{ op: 'dat', duong: `canh.${i}.dv.${j}.x`, giaTri: v.x > 0.5 ? v.x - 0.24 : v.x + 0.24 }] }); });
    for (const d of kiemTuongPhan(p, i)) if (!d.dat && d.vai !== undefined && !daBao.has(d.vai)) { daBao.add(d.vai); const j = p.dienVien.findIndex(x => x.id === d.vai); R.push({ canh: i, loai: 'pc', moTa: `Cảnh ${n}: ${ten(d.vai)} chìm vào nền, áo và tường gần cùng độ sáng`, sua: [{ op: 'dat', duong: `dienVien.${j}.ao`, giaTri: datTuongPhan(p.dienVien[j].ao, d.b, NGUONG_VAI + 0.4) }] }); }
    if (chiemCho(c.hinh)) { const v = vungHinh(p, c), vai = hopVai(p, c), de = vai.findIndex(h => chongLan(v, h) > h.w * h.h * 0.06);
      if (v.w < 56 || v.h < 56 || de >= 0) { const cho = choDung(c.nv.length, true); R.push({ canh: i, loai: 'bc', moTa: `Cảnh ${n}: ${de >= 0 ? `hình thông tin đè lên ${ten(c.nv[de].id)}` : 'hình thông tin bị ép quá chật'}`, sua: c.nv.length > 2 ? [{ op: 'xoa', duong: `canh.${i}.nv.2` }] : c.nv.map((_, j) => ({ op: 'dat' as const, duong: `canh.${i}.nv.${j}.x`, giaTri: cho[j] ?? 0.2 })) }); } }
    if (!c.chu.length && !c.anh && !c.hinh && !['Hai người đối thoại', 'Cận mặt phản ứng'].includes(c.mau)) R.push({ canh: i, moTa: `Cảnh ${n} chưa có chữ nhấn hay ảnh dẫn chứng`, sua: [{ op: 'chen', duong: `canh.${i}.chu`, giaTri: { k: 'nh', t: c.ten } }] });
  });
  return R;
}

/** Bảng kiểm tương phản của một cảnh: chữ so với viền, từng vai so với tường sau lưng (tính cả lọc màu của gói và giờ trong cảnh). */
export function kiemTuongPhan(p: TPhim, i: number): (DongKiem & { vai?: string })[] {
  const c = p.canh[i], pc = phongCachCua(p), gio = GIO[c.gio ?? 'ngay'] ?? GIO.ngay, B = taoBien({ ...pc.loc, ...(gio.loc?.doSang ? { doSang: (pc.loc.doSang ?? 1) * gio.loc.doSang } : {}) }, gio.phu);
  const dong = (ten: string, a: string, b: string, nguong: number, vai?: string) => { const tiLe = tuongPhan(a, b); return { ten, a, b, tiLe, nguong, dat: tiLe >= nguong, vai }; }, R: (DongKiem & { vai?: string })[] = [];
  R.push(dong('Chữ tiêu đề với viền', pc.chu.c1, pc.chu.c2, NGUONG_CHU));
  R.push(dong('Phụ đề với viền', '#FFFFFF', pc.chu.phuDe === 'hop' ? '#080C18' : '#000000', NGUONG_CHU));
  if (pc.chu.phuDe !== 'cau') R.push(dong('Từ khóa trong phụ đề', pc.chu.nhan, '#000000', NGUONG_CHU));
  // Vai có nét viền bao ngoài hoặc viền trắng nhãn dán thì luôn tách khỏi nền; vai không viền phải khác độ sáng với tường.
  const coVien = pc.bong === 'vien' || pc.bong === 'sang' || (pc.day >= 1 && !KIEU_NV[p.kieuNV]?.khongVien);
  if (!pc.chiNet) for (const n of c.nv) { const d = p.dienVien.find(x => x.id === n.id); if (d) R.push(dong(`${d.ten} với tường`, B(d.ao), B(pc.mau.t1), coVien ? 1 : NGUONG_VAI, d.id)); }
  return R;
}
/** Áp ngữ pháp của cách kể cho cả phim: kéo độ dài cảnh về trong nhịp (vẫn đủ giây cho giọng đọc), đổi máy quay không hợp, bỏ kiểu chuyển cảnh đặt riêng. */
export function apCachKe(p: TPhim, ma = p.cachKe): TLenh[] {
  const ke = cachKeCua(ma), L: TLenh[] = [], tr = trangTieng(p); if (ma !== p.cachKe) L.push({ op: 'dat', duong: 'cachKe', giaTri: ma });
  p.canh.forEach((c, i) => {
    const tu = c.loi.reduce((a, l) => a + demTieng(l[2]), 0), canDoc = Math.ceil(tu / 4.4 * 10) / 10, moi = Math.round(Math.max(canDoc, Math.min(ke.nhip[1], Math.max(ke.nhip[0], c.dai))) * 10) / 10;
    if (tr[i] !== 'du' && Math.abs(moi - c.dai) > 0.001) L.push({ op: 'dat', duong: `canh.${i}.dai`, giaTri: Math.min(20, moi) });
    if (!ke.cam.includes(c.cam)) L.push({ op: 'dat', duong: `canh.${i}.cam`, giaTri: ke.cam[i % ke.cam.length] });
    if (c.chuyen) L.push({ op: 'xoa', duong: `canh.${i}.chuyen` });
  });
  return L;
}
