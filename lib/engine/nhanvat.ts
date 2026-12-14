// Ghép một nhân vật hoàn chỉnh: hồ sơ diễn viên + kiểu vẽ + diễn xuất tại một thời điểm -> mô tả hình trong ô 100 x 160.
import { KHO, TEN_CO } from '../kho';
import type { TDienVien } from '../schema';
import { bong, KIEU_NV, type KieuNV } from './da';
import type { KieuVe } from './svg';
import { DAT, dienXuat, tinhKhop, type KetQuaDien, type Khop, type TiLe, type VaiDien } from './xuong';

export const kieuTheoMa = (ma?: string): KieuNV => KIEU_NV[ma ?? 'chibi'] ?? KIEU_NV.chibi;
/** Tỉ lệ cơ thể của một diễn viên trong một kiểu vẽ: dáng (gầy, đậm) nới bề ngang vai và hông. */
export const tiLeCua = (kieu: KieuNV, d: TDienVien): TiLe => ({ ...kieu.tiLe, vaiRong: kieu.tiLe.vaiRong * (d.dang ?? 1), hongRong: kieu.tiLe.hongRong * (d.dang ?? 1) });
/** Nét của nhân vật theo kiểu vẽ: anime dày hơn, cắt giấy và phẳng bỏ viền. */
export const netNhanVat = (kv: KieuVe, kieu: KieuNV): KieuVe => ({ ...kv, day: kv.day * (kieu.heSoNet ?? 1), khongVien: kieu.khongVien });
export interface TuyChonHinh { h?: number; tay?: string; cam?: string; hienKhop?: boolean }
export function hinhNhanVat(d: TDienVien, maKieu: string | undefined, dx: KetQuaDien, o: TuyChonHinh = {}): { ve: string; khop: Khop } {
  const kieu = kieuTheoMa(maKieu), tl = tiLeCua(kieu, d), k = tinhKhop(dx.tuThe, tl), t = dx.tuThe;
  let s = kieu.ve(d, k, { mat: dx.mat, mieng: dx.mieng, nham: dx.nham, dau: t.dau, tay: o.tay ?? 'buong' }, tl);
  if (o.cam && KHO.doVat[o.cam]) s += `<g transform="translate(${k.coTayP[0].toFixed(1)} ${k.coTayP[1].toFixed(1)}) scale(.46) translate(-30 -36)">${KHO.doVat[o.cam].ve}</g>`;
  if (o.hienKhop) s += Object.entries(k).filter(([ten]) => !ten.startsWith('hang')).map(([, p]) => `<circle class="ko" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2" fill="#22D3EE"/>`).join('');
  const lat = (o.h ?? 1) * (Math.abs(t.xoay) < 0.08 ? 0.08 : t.xoay), cao = Math.max(0.35, 1 + t.dy / 40);
  const b = bong(k).replace(/rx="([\d.]+)" ry="([\d.]+)"/, (_, a, c) => `rx="${(a * cao).toFixed(1)}" ry="${(c * cao).toFixed(1)}"`);
  return { ve: `${b}<g transform="translate(50 ${DAT}) rotate(${t.nghieng.toFixed(1)}) translate(${t.dx.toFixed(1)} ${t.dy.toFixed(1)}) scale(${lat.toFixed(3)} 1) translate(-50 -${DAT})">${s}</g>`, khop: k };
}
/** Hình tĩnh hoặc động của một vai, dùng chung cho khung dựng, hình thu nhỏ và màn Diễn viên. */
export const hinhVai = (d: TDienVien, maKieu: string | undefined, n: VaiDien & { h?: number; cam?: string }, lt: number | null, o: Parameters<typeof dienXuat>[2] & { hienKhop?: boolean } = {}) =>
  hinhNhanVat(d, maKieu, dienXuat(n, lt, o), { h: n.h, tay: n.tay, cam: n.cam, hienKhop: o.hienKhop });
/** Dấu hiệu nhận dạng: các chi tiết mọi kiểu vẽ đều phải giữ. Người dùng tự ghi thì lấy của họ, không thì suy từ hồ sơ. */
export function dauHieuCua(d: TDienVien): string[] {
  if (d.dauHieu?.length) return d.dauHieu;
  const r = [`tóc ${(KHO.tenToc[d.kieu ?? 'ngan'] ?? '').toLowerCase()}`];
  if (d.pk && d.pk !== 'khong') r.push((KHO.tenPhuKien[d.pk] ?? '').toLowerCase());
  if (d.co && d.co !== 'khong') r.push((TEN_CO[d.co] ?? '').toLowerCase());
  if (d.rau) r.push(d.rau === 2 ? 'râu dài' : 'ria mép');
  if (r.length < 3 && d.phuc && d.phuc !== 'thuong') r.push(d.phuc === 'giap' ? 'giáp sắt' : d.phuc === 'giaolinh' ? 'áo giao lĩnh' : d.phuc === 'vay' ? 'váy' : 'áo vest');
  return r.slice(0, 3);
}
const tachMau = (h: string) => { const s = h.replace('#', ''), d = s.length < 6 ? s.split('').map(c => c + c).join('') : s; return [0, 2, 4].map(i => parseInt(d.slice(i, i + 2), 16)); };
export const cachMau = (a: string, b: string) => { const x = tachMau(a), y = tachMau(b); return Math.round(Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])); };
/** Soát đoàn diễn viên: hai người quá giống nhau (cùng tóc, cùng phụ kiện, màu áo sát nhau) thì người xem dễ nhầm. */
export function soatDoan(doan: TDienVien[]): { a: number; b: number; moTa: string }[] {
  const r: { a: number; b: number; moTa: string }[] = [];
  doan.forEach((x, a) => doan.forEach((y, b) => { if (b <= a) return;
    const mauGan = cachMau(x.ao, y.ao) < 60, cungToc = (x.kieu ?? 'ngan') === (y.kieu ?? 'ngan'), cungPk = (x.pk ?? 'khong') === (y.pk ?? 'khong');
    if (mauGan && cungToc) r.push({ a, b, moTa: `${x.ten} và ${y.ten} cùng kiểu tóc, màu áo gần giống nhau` });
    else if (mauGan && cungPk && Math.abs((x.cao ?? 1) - (y.cao ?? 1)) < 0.1 && (x.pk ?? 'khong') !== 'khong') r.push({ a, b, moTa: `${x.ten} và ${y.ten} cùng phụ kiện, màu áo gần giống nhau` });
  }));
  return r;
}
