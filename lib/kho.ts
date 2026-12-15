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
export const TEN_DT: Record<string, string> = { tho: 'Đứng thở', noi: 'Nói', gat: 'Gật đầu', lac: 'Lắc đầu', vay: 'Vẫy tay', di: 'Đi tại chỗ', chay: 'Chạy tại chỗ', nhay: 'Nhảy', quay: 'Quay người', ngoi: 'Ngồi', cui: 'Cúi chào', nga: 'Ngã', cuoi: 'Cưỡi ngựa' };
export const TEN_KIEU_NV: Record<string, string> = { chibi: 'Chibi đầy đặn', anime: 'Anime viền đậm', que: 'Người que', giay: 'Cắt giấy dán', phang: 'Phẳng tối giản',
  tron: 'Tròn mũm mĩm', cao: 'Dáng cao thanh', tamgiac: 'Thân tam giác', khoi: 'Khối vuông', bot: 'Đất nặn', icon: 'Biểu tượng', tre: 'Đầu to trẻ thơ', ongcaosu: 'Tay ống mềm',
  vienrong: 'Nét viền nhạt màu', bongtoi: 'Bóng đen', kawaii: 'Dễ thương', dauduoi: 'Đầu dẹt ngang', bupbego: 'Búp bê gỗ', khacgo: 'Tranh khắc gỗ', manocanh: 'Ma-nơ-canh' };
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
// Lô 7 bổ sung: mũ và khăn hay gặp ở ảnh chân dung, để nhân vật tạo từ ảnh giữ được dấu hiệu trên đầu.
Object.assign(KHO.phuKien, {
  muvanh: '<path d="M27 31 Q28 2 50 2 Q72 2 73 31Z" fill="#B91C1C"/><ellipse cx="50" cy="31" rx="45" ry="8.5" fill="#B91C1C"/><path d="M28 25 Q50 19 72 25" fill="none"/>',
  munoi: '<path d="M18 30 Q20 6 52 7 Q86 8 84 27 Q60 36 18 30Z" fill="#1F2937"/><circle cx="52" cy="5" r="3" fill="#1F2937"/><path d="M20 30 Q52 37 84 27" fill="none"/>',
  khantrum: '<path d="M50 7 Q87 7 88 50 L92 98 L75 98 Q77 62 71 40 Q50 26 29 40 Q23 62 25 98 L8 98 L12 50 Q13 7 50 7Z" fill="#F3EFE6"/><path d="M29 40 Q50 26 71 40" fill="none"/>',
  muvai: '<path d="M4 40 Q8 32 14 36 Q19 28 26 32 Q32 26 40 29 Q50 25 60 29 Q68 26 74 32 Q81 28 86 36 Q92 32 96 40 Q50 50 4 40Z" fill="#EDE4D3"/><path d="M20 34 Q18 4 50 3 Q82 4 80 34 Q50 26 20 34Z" fill="#EDE4D3"/><path d="M21 31 Q50 23 79 31" fill="none"/><circle cx="68" cy="18" r="8.5" fill="#E58FA0"/><circle cx="68" cy="18" r="3.5" fill="#F9D6DD"/><circle cx="56" cy="14" r="5" fill="#F4C2CC"/>',
  muchop: '<rect x="29" y="-10" width="42" height="34" rx="3" fill="#1F2937"/><rect x="29" y="16" width="42" height="5" fill="rgba(255,255,255,.18)"/><rect x="17" y="22" width="66" height="7" rx="3" fill="#1F2937"/>',
});
Object.assign(KHO.tenPhuKien, { muvanh: 'Mũ vành rộng', munoi: 'Mũ nồi dẹt', khantrum: 'Khăn trùm đầu', muvai: 'Mũ vải có hoa', muchop: 'Mũ chóp cao' });
// Tóc thêm: chải gọn ôm sát (lộ trán) và tóc rối.
Object.assign(KHO.toc, {
  sat: ['', '<path d="M21 44 Q19 17 50 16 Q81 17 79 44 Q77 31 66 27 Q52 33 34 28 Q24 32 21 44Z" fill="{T}"/>'],
  roi: ['<path d="M20 50 Q14 30 22 22 L18 14 L30 17 L32 8 L42 14 L50 5 L58 14 L68 8 L70 17 L82 14 L78 22 Q86 30 80 50Z" fill="{T}"/>', '<path d="M21 42 Q22 18 50 17 Q78 18 79 42 L72 33 L66 38 L60 30 L52 36 L45 29 L38 36 L32 30 L27 38Z" fill="{T}"/>'],
});
Object.assign(KHO.tenToc, { sat: 'Chải gọn sát đầu', roi: 'Rối bù' });
/** Đồ đeo ở cổ, vẽ trên ngực dưới cằm, đi cùng mũ hay khăn được. */
export const TEN_CO: Record<string, string> = { khong: 'Không', hat: 'Chuỗi hạt', coren: 'Cổ áo trắng cao', khanco: 'Khăn quàng cổ', no: 'Nơ cổ' };
export const MAU_CO: Record<string, string> = { hat: '#D8472F', coren: '#F5F1E6', khanco: '#2563EB', no: '#DC2626' };
Object.assign(KHO.netMat, { nghiem: ['M44 65 L56 65', 0, 'M33 41 L44 42 M56 42 L67 41'], so: ['M45 64 a5 5.5 0 1 0 10 0 a5 5.5 0 1 0 -10 0Z', 1, 'M33 43 L43 38 M57 38 L67 43'] });
Object.assign(KHO.tenNetMat, { nghiem: 'Nghiêm', so: 'Sợ' });
Object.assign(KHO.tenTay, { vay: 'Giơ vẫy' });
export const goiTheoMa = (k: string): Goi => KHO.goi.find(g => g.k === k) ?? KHO.goi[0];
export const TEN_SP = 'TAKI Animate';
