// Kho hình, phong cách và diễn viên mẫu. Dữ liệu sinh từ scripts/xuat-kho.mjs.
import khoJson from './kho.json';

export interface Goi { k: string; ten: string; mo: string; day: number; net: string; t1: string; t2: string; dat: string; go: string; n1: string; n2: string; sang: string; chu1: string; chu2: string; loc?: string; bong?: string; kn?: number | boolean }
export interface ManhVe { ten: string; ve: string }
export interface DoVat extends ManhVe { diem: number; nhom: string }
export interface Kho {
  boiCanh: Record<string, ManhVe>; doVat: Record<string, DoVat>; goi: Goi[];
  netMat: Record<string, [string, number, string]>; tenNetMat: Record<string, string>; tenTay: Record<string, string>;
  tenToc: Record<string, string>; tenPhuKien: Record<string, string>; phuKien: Record<string, string>; toc: Record<string, [string, string]>;
  mayQuay: string[]; chuyenCanh: string[]; mauCanh: string[];
}
export const KHO = khoJson as unknown as Kho;
export const TEN_VAO: Record<string, string> = { san: 'Đứng sẵn', trai: 'Đi vào từ trái', phai: 'Đi vào từ phải' };
export const TEN_DT: Record<string, string> = { tho: 'Đứng thở', noi: 'Nói', gat: 'Gật đầu', lac: 'Lắc đầu', vay: 'Vẫy tay', di: 'Đi tại chỗ', chay: 'Chạy tại chỗ', nhay: 'Nhảy', quay: 'Quay người', ngoi: 'Ngồi', cui: 'Cúi chào', nga: 'Ngã' };
export const TEN_KIEU_NV: Record<string, string> = { chibi: 'Chibi đầy đặn', anime: 'Anime viền đậm', que: 'Người que', giay: 'Cắt giấy dán', phang: 'Phẳng tối giản' };
export const TEN_PHUC: Record<string, string> = { thuong: 'Áo thường', vest: 'Áo vest', vay: 'Váy', giaolinh: 'Áo giao lĩnh', giap: 'Giáp sắt' };
export const TEN_RAU: Record<string, string> = { '0': 'Không', '1': 'Ria mép', '2': 'Râu dài' };
// Bộ phận thêm ở Lô 2. Tóc và phụ kiện vẽ trong hệ toạ độ đầu chuẩn (tâm 50,48, bán kính 30); {T} là màu tóc.
const MAI = '<path d="M20 46 Q20 15 50 15 Q80 15 80 46 Q66 30 50 31 Q34 30 20 46Z" fill="{T}"/>';
Object.assign(KHO.toc, {
  duoi: ['<path d="M72 28 Q98 34 90 72 Q83 60 76 46Z" fill="{T}"/>', MAI],
  bim: ['<path d="M24 50 Q8 70 17 94 Q27 76 30 56Z" fill="{T}"/><path d="M76 50 Q92 70 83 94 Q73 76 70 56Z" fill="{T}"/>', MAI],
  butoc: ['<circle cx="50" cy="11" r="8" fill="{T}"/><rect x="44" y="15" width="12" height="5" rx="1" fill="#B23A2E"/>', '<path d="M20 44 Q20 15 50 15 Q80 15 80 44 Q66 24 50 25 Q34 24 20 44Z" fill="{T}"/>'],
  troc: ['', ''],
});
Object.assign(KHO.tenToc, { duoi: 'Đuôi ngựa', bim: 'Hai bím', butoc: 'Búi tó', troc: 'Đầu trọc' });
Object.assign(KHO.phuKien, {
  khanvan: '<path d="M18 40 Q22 8 50 8 Q78 8 82 40 Q50 27 18 40Z" fill="#2F4A7A"/><path d="M24 30 Q50 16 76 30" fill="none"/>',
  mutru: '<path d="M50 7 L50 -4" fill="none"/><path d="M18 40 Q20 6 50 6 Q80 6 82 40Z" fill="#9CA3AF"/><rect x="15" y="36" width="70" height="7" rx="2" fill="#6B7280"/>',
  mucoi: '<path d="M20 37 Q50 -2 80 37Z" fill="#5B7A3A"/><path d="M11 38 Q50 29 89 38 Q50 46 11 38Z" fill="#4D6B30"/>',
});
Object.assign(KHO.tenPhuKien, { khanvan: 'Khăn vấn', mutru: 'Mũ trụ sắt', mucoi: 'Mũ cối' });
Object.assign(KHO.netMat, { nghiem: ['M44 65 L56 65', 0, 'M33 41 L44 42 M56 42 L67 41'], so: ['M45 64 a5 5.5 0 1 0 10 0 a5 5.5 0 1 0 -10 0Z', 1, 'M33 43 L43 38 M57 38 L67 43'] });
Object.assign(KHO.tenNetMat, { nghiem: 'Nghiêm', so: 'Sợ' });
Object.assign(KHO.tenTay, { vay: 'Giơ vẫy' });
export const goiTheoMa = (k: string): Goi => KHO.goi.find(g => g.k === k) ?? KHO.goi[0];
export const TEN_SP = 'TAKI Animate';
