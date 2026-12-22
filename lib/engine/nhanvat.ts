// Ghép một nhân vật hoàn chỉnh: hồ sơ diễn viên + kiểu vẽ + diễn xuất tại một thời điểm -> mô tả hình trong ô 100 x 160.
import { KHO, TEN_CO } from '../kho';
import type { TDienVien } from '../schema';
import { bong, KIEU_NV, type KieuNV } from './da';
import { banTay } from './deo';
import type { KieuVe } from './svg';
import { DAT, dienXuat, tinhKhop, type KetQuaDien, type Khop, type TiLe, type VaiDien } from './xuong';

export const kieuTheoMa = (ma?: string): KieuNV => KIEU_NV[ma ?? 'chibi'] ?? KIEU_NV.chibi;
/** Tỉ lệ cơ thể của một diễn viên trong một kiểu vẽ: dáng (gầy, đậm) nới bề ngang vai và hông. */
export const tiLeCua = (kieu: KieuNV, d: TDienVien): TiLe => ({ ...kieu.tiLe, vaiRong: kieu.tiLe.vaiRong * (d.dang ?? 1), hongRong: kieu.tiLe.hongRong * (d.dang ?? 1) });
/** Nét của nhân vật theo kiểu vẽ: anime dày hơn, cắt giấy và phẳng bỏ viền. */
export const netNhanVat = (kv: KieuVe, kieu: KieuNV): KieuVe => ({ ...kv, day: kv.day * (kieu.heSoNet ?? 1), khongVien: kieu.khongVien });
/**
 * Con ngựa vẽ trong ô nhân vật 100 x 160, mặt hướng sang phải, móng chạm đất ở DAT. t = giây của nhịp phi (bốn chân lệch pha).
 * Trả hình và độ cao lưng ngựa để đặt người cưỡi lên.
 */
export function veNgua(t: number): { ve: string; lung: number } {
  const s = (p: number) => Math.sin(t * 9 + p), nhun = Math.abs(s(0)) * 1.8, y = (v: number) => (v - nhun).toFixed(1), than = 'fill="#9A6332"', bom = 'fill="#3E2A14"';
  // Mỗi chân hai đoạn (đùi, ống) lệch pha nhau, gập ở gối khi nhấc lên; móng chạm đất ở DAT.
  const chan = (x: number, p: number, mau: string) => { const g = s(p) * 28, r = (g * Math.PI) / 180, gx = x + Math.sin(r) * 21, gy = 112 + Math.cos(r) * 21, k = Math.max(0, -s(p)) * 55 * Math.PI / 180;
    const mx = gx + Math.sin(r - k) * 19, my = Math.min(DAT - 1, gy + Math.cos(r - k) * 19);
    return `<path d="M${x} ${y(104)} L${gx.toFixed(1)} ${(gy - nhun).toFixed(1)} L${mx.toFixed(1)} ${(my - nhun).toFixed(1)}" fill="none" style="stroke:${mau};stroke-width:8px;stroke-linecap:round;stroke-linejoin:round"/><rect class="ko" x="${(mx - 4.5).toFixed(1)}" y="${(my - nhun - 1).toFixed(1)}" width="9" height="4" rx="1.5" fill="#2B1B12"/>`; };
  const ve = chan(14, 2.4, '#7A4A22') + chan(80, 0.8, '#7A4A22')
    + `<path d="M-6 ${y(88)} Q-22 ${y(104)} -14 ${y(130)} Q-4 ${y(108)} 4 ${y(94)}Z" ${bom}/>` // đuôi
    + `<ellipse cx="46" cy="${y(94)}" rx="48" ry="21" ${than}/>`
    + `<path d="M76 ${y(86)} L98 ${y(46)} L114 ${y(52)} L96 ${y(98)}Z" ${than}/>` // cổ
    + `<path d="M96 ${y(42)} Q118 ${y(36)} 130 ${y(58)} Q126 ${y(68)} 116 ${y(66)} L102 ${y(60)}Z" ${than}/>` // đầu
    + `<path d="M98 ${y(42)} L102 ${y(28)} L107 ${y(41)}Z" ${than}/><circle class="ko" cx="111" cy="${y(48)}" r="2.2" fill="#1b2433"/><circle class="ko" cx="126" cy="${y(60)}" r="1.4" fill="#2B1B12"/>`
    + `<path d="M96 ${y(42)} Q84 ${y(58)} 74 ${y(86)} L82 ${y(88)} Q90 ${y(62)} 103 ${y(46)}Z" ${bom}/>` // bờm
    + `<path d="M30 ${y(74)} Q46 ${y(68)} 62 ${y(74)} L60 ${y(88)} L32 ${y(88)}Z" fill="#B23A2E"/>` // yên
    + chan(24, 5.5, '#9A6332') + chan(90, 4, '#9A6332');
  return { ve, lung: 76 - nhun };
}
export interface TuyChonHinh { h?: number; tay?: string; cam?: string; hienKhop?: boolean; nhin?: number; liec?: [number, number]; lung?: boolean }
export function hinhNhanVat(d: TDienVien, maKieu: string | undefined, dx: KetQuaDien, o: TuyChonHinh = {}): { ve: string; khop: Khop } {
  const kieu = kieuTheoMa(maKieu), tl = tiLeCua(kieu, d), k = tinhKhop(dx.tuThe, tl), t = dx.tuThe;
  let s = kieu.ve(d, k, { mat: dx.mat, mieng: dx.mieng, nham: dx.nham, dau: t.dau, tay: o.tay ?? 'buong', lac: dx.lac, nhin: o.nhin, liec: o.liec, lung: o.lung }, tl);
  if (kieu.deo && o.cam && KHO.doVat[o.cam] && !o.lung) { // đồ vật to vừa tay, bàn tay vẽ đè lên vật cho ra dáng đang cầm; bê thì vật nằm giữa hai tay
    const v = KHO.doVat[o.cam], kh = v.khung ?? 60, hai = Math.hypot(k.coTayP[0] - k.coTayT[0], k.coTayP[1] - k.coTayT[1]) < 32 && k.coTayT[1] > k.than[1] + 6 && k.coTayP[1] > k.than[1] + 6, co = (hai ? 0.72 : 0.5) * 60 / kh, da = d.da ?? '#F6C9A2';
    const [px, py] = hai ? [(k.coTayT[0] + k.coTayP[0]) / 2, (k.coTayT[1] + k.coTayP[1]) / 2 - 5] : [k.coTayP[0] + 1, k.coTayP[1] - 7];
    s += `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(t.than * 0.5).toFixed(1)}) scale(${co.toFixed(3)}) translate(${-kh / 2} ${-kh / 2})">${v.ve}</g>${hai ? banTay(k.coTayT, da) : ''}${banTay(k.coTayP, da)}`;
  } else if (o.cam && KHO.doVat[o.cam] && !o.lung) s += `<g transform="translate(${k.coTayP[0].toFixed(1)} ${k.coTayP[1].toFixed(1)}) scale(.46) translate(-30 -36)">${KHO.doVat[o.cam].ve}</g>`;
  if (o.hienKhop) s += Object.entries(k).filter(([ten]) => !ten.startsWith('hang')).map(([, p]) => `<circle class="ko" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2" fill="#22D3EE"/>`).join('');
  const lat = (o.h ?? 1) * (Math.abs(t.xoay) < 0.08 ? 0.08 : t.xoay), cao = Math.max(0.35, 1 + t.dy / 40);
  // Kiểu Dẻo co giãn theo đà: bật lên thì vươn dài, hạ xuống thì lùn lại.
  const ep = kieu.deo ? Math.max(-0.07, Math.min(0.09, t.dy * -0.007 - t.dauY * 0.006)) : 0;
  const b = bong(k).replace(/rx="([\d.]+)" ry="([\d.]+)"/, (_, a, c) => `rx="${(a * cao).toFixed(1)}" ry="${(c * cao).toFixed(1)}"`);
  if (dx.ngua !== undefined) { // cưỡi ngựa: hông người đặt lên yên, ngựa và người lật cùng chiều
    // Người thu nhỏ 0,72 quanh hông rồi đặt hông lên yên, để tỉ lệ người và ngựa trông hợp lý ở mọi kiểu vẽ.
    const ng = veNgua(dx.ngua), so = 0.78, nguoi = 0.72;
    return { ve: `<ellipse class="ko" cx="50" cy="153" rx="52" ry="5" fill="rgba(0,0,0,.16)"/><g transform="translate(50 ${DAT}) scale(${((o.h ?? 1) * so).toFixed(3)} ${so}) translate(-50 -${DAT})">${ng.ve}<g transform="translate(44 ${(ng.lung + 4).toFixed(1)}) scale(${nguoi}) translate(${(-k.hong[0]).toFixed(1)} ${(-k.hong[1]).toFixed(1)})">${s}</g></g>`, khop: k };
  }
  return { ve: `${b}<g transform="translate(50 ${DAT}) rotate(${t.nghieng.toFixed(1)}) translate(${t.dx.toFixed(1)} ${t.dy.toFixed(1)}) scale(${(lat * (1 - ep * 0.6)).toFixed(3)} ${ep ? (1 + ep).toFixed(3) : 1}) translate(-50 -${DAT})">${s}</g>`, khop: k };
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
