// Kho hình, phong cách và diễn viên mẫu. Dữ liệu sinh từ scripts/xuat-kho.mjs.
import khoJson from './kho.json';
import { BOI_CANH_THEM, NEN_THAM_HIEM } from './kho-boi-canh';

export interface Goi { k: string; ten: string; mo: string; day: number; net: string; t1: string; t2: string; dat: string; go: string; n1: string; n2: string; sang: string; chu1: string; chu2: string; loc?: string; bong?: string; kn?: number | boolean }
/** khung: cỡ khung toạ độ của hình (60 mặc định, 120 cho đồ vật vẽ chi tiết). */
export interface ManhVe { ten: string; ve: string; khung?: number }
export interface DoVat extends ManhVe { diem: number; nhom: string }
export interface Kho {
  boiCanh: Record<string, ManhVe>; doVat: Record<string, DoVat>; goi: Goi[];
  netMat: Record<string, [string, number, string]>; tenNetMat: Record<string, string>; tenTay: Record<string, string>;
  tenToc: Record<string, string>; tenPhuKien: Record<string, string>; phuKien: Record<string, string>; toc: Record<string, [string, string]>;
  mayQuay: string[]; chuyenCanh: string[]; mauCanh: string[];
}
export const KHO = khoJson as unknown as Kho;
/** Bốn kiểu chuyển mềm: hai cảnh cùng chạy tiếp trong lúc chuyển, không đứng hình. */
KHO.chuyenCanh.push(...['Lia nhanh', 'Phóng qua', 'Nháy sáng', 'Tối dần'].filter(x => !KHO.chuyenCanh.includes(x)));
export const TEN_VAO: Record<string, string> = { san: 'Đứng sẵn', trai: 'Đi vào từ trái', phai: 'Đi vào từ phải' };
export const TEN_DT: Record<string, string> = { tho: 'Đứng thở', noi: 'Nói', gat: 'Gật đầu', lac: 'Lắc đầu', vay: 'Vẫy tay', di: 'Đi tại chỗ', chay: 'Chạy tại chỗ', nhay: 'Nhảy', quay: 'Quay người', ngoi: 'Ngồi', cui: 'Cúi chào', giat: 'Giật mình', nhingiat: 'Cúi nhìn rồi giật mình', nhun: 'Nhún vai', nga: 'Ngã', cuoi: 'Cưỡi ngựa', dam: 'Đấm tay giận', run: 'Run sợ', ru: 'Rũ người buồn', cuoirung: 'Rung vai cười', trungvat: 'Bị vật rơi trúng', be: 'Bê vật nặng', go: 'Gõ máy', demtien: 'Đếm tiền', dapban: 'Đập bàn', chidap: 'Chỉ dứt khoát', nguong: 'Ghé nhìn', ngabat: 'Bật ngửa', vuot: 'Vuốt mồ hôi', nhunnhay: 'Nhún nhảy', day: 'Đẩy vật nặng', goidt: 'Gọi điện' };
export const TEN_KIEU_NV: Record<string, string> = { chibi: 'Chibi đầy đặn', anime: 'Anime viền đậm', que: 'Người que', giay: 'Cắt giấy dán', phang: 'Phẳng tối giản',
  tron: 'Tròn mũm mĩm', cao: 'Dáng cao thanh', tamgiac: 'Thân tam giác', khoi: 'Khối vuông', bot: 'Đất nặn', icon: 'Biểu tượng', tre: 'Đầu to trẻ thơ', ongcaosu: 'Tay ống mềm',
  vienrong: 'Nét viền nhạt màu', bongtoi: 'Bóng đen', kawaii: 'Dễ thương', dauduoi: 'Đầu dẹt ngang', bupbego: 'Búp bê gỗ', khacgo: 'Tranh khắc gỗ', manocanh: 'Ma-nơ-canh', deo: 'Dẻo biểu cảm', hiendai: 'Minh họa Hiện đại (Studio)' };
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
// Lô bổ sung 15/12/2026: thêm 17 kiểu tóc và 9 phụ kiện. Mọi hình vẽ trong hệ toạ độ đầu chuẩn như trên.
Object.assign(KHO.toc, {
  lech: ['', '<path d="M20 48 Q18 14 50 13 Q82 14 80 44 Q70 26 56 28 Q40 36 24 52Z" fill="{T}"/>'],
  bob: ['<path d="M18 46 Q15 12 50 12 Q85 12 82 46 L83 72 Q50 78 17 72Z" fill="{T}"/>', '<path d="M19 40 Q19 13 50 13 Q81 13 81 40 L79 38 L21 38Z" fill="{T}"/>'],
  duoithap: ['<path d="M60 70 Q76 78 71 106 Q62 92 55 74Z" fill="{T}"/>', MAI],
  buithap: ['<circle cx="75" cy="66" r="9" fill="{T}"/>', MAI],
  haibui: ['<circle cx="25" cy="18" r="9" fill="{T}"/><circle cx="75" cy="18" r="9" fill="{T}"/>', MAI],
  xoandai: ['<path d="M18 46 Q14 12 50 12 Q86 12 82 46 L84 98 Q50 106 16 98Z" fill="{T}"/><circle cx="17" cy="62" r="10" fill="{T}"/><circle cx="83" cy="62" r="10" fill="{T}"/><circle cx="16" cy="84" r="10" fill="{T}"/><circle cx="84" cy="84" r="10" fill="{T}"/><circle cx="24" cy="100" r="9" fill="{T}"/><circle cx="76" cy="100" r="9" fill="{T}"/>', '<circle cx="28" cy="28" r="11" fill="{T}"/><circle cx="42" cy="19" r="12" fill="{T}"/><circle cx="58" cy="18" r="12" fill="{T}"/><circle cx="72" cy="27" r="11" fill="{T}"/><circle cx="20" cy="42" r="8" fill="{T}"/><circle cx="80" cy="42" r="8" fill="{T}"/>'],
  vuot: ['', '<path d="M21 40 Q20 8 50 6 Q80 8 79 40 Q74 24 50 22 Q28 24 21 40Z" fill="{T}"/><path d="M34 20 Q50 12 66 20 M30 28 Q50 18 70 28" fill="none"/>'],
  mohican: ['', '<path d="M22 48 Q20 36 24 30 L27 46Z M78 48 Q80 36 76 30 L73 46Z" fill="{T}" opacity=".45"/><path d="M40 26 Q37 6 45 -4 L50 8 L56 -3 Q63 8 60 26 Q50 21 40 26Z" fill="{T}"/>'],
  bimmot: ['', MAI + '<ellipse cx="78.0" cy="58" rx="6" ry="6.5" fill="{T}"/><ellipse cx="78.6" cy="68" rx="6" ry="6.5" fill="{T}"/><ellipse cx="79.2" cy="78" rx="6" ry="6.5" fill="{T}"/><ellipse cx="79.8" cy="88" rx="6" ry="6.5" fill="{T}"/><ellipse cx="80.4" cy="98" rx="6" ry="6.5" fill="{T}"/>'],
  undercut: ['', '<path d="M20 54 Q18 36 24 30 L30 32 Q24 42 26 56Z M80 54 Q82 36 76 30 L70 32 Q76 42 74 56Z" fill="{T}" opacity=".35"/><path d="M26 32 Q20 2 58 4 Q88 8 78 32 Q70 20 56 22 Q40 22 26 32Z" fill="{T}"/>'],
  huicua: ['', '<path d="M20 44 Q20 15 50 15 Q80 15 80 44 Q78 26 50 24 Q22 26 20 44Z" fill="{T}" opacity=".6"/>'],
  hime: ['<path d="M18 46 Q14 10 50 10 Q86 10 82 46 L84 106 L16 106Z" fill="{T}"/>', '<path d="M19 40 Q19 12 50 12 Q81 12 81 40 L80 38 L20 38Z" fill="{T}"/><path d="M19 40 L27 40 L26 76 L18 76Z M81 40 L73 40 L74 76 L82 76Z" fill="{T}"/>'],
  song: ['<path d="M18 46 Q14 10 50 10 Q86 10 82 46 Q91 60 82 72 Q91 86 82 100 Q50 108 18 100 Q9 86 18 72 Q9 60 18 46Z" fill="{T}"/>', '<path d="M21 46 Q22 15 50 15 Q78 15 79 46 Q70 26 46 30 Q32 32 21 46Z" fill="{T}"/>'],
  reungoi: ['', '<path d="M20 48 Q18 14 48 14 L50 20 L52 14 Q82 14 80 48 Q74 28 53 25 L50 30 L47 25 Q26 28 20 48Z" fill="{T}"/>'],
  tem: ['', '<path d="M20 46 Q18 12 52 12 Q84 14 80 40 L72 33 Q56 37 40 30 Q30 38 25 48Z" fill="{T}"/>'],
  bong: ['', '<path d="M22 40 Q16 4 46 1 Q74 -1 80 20 Q82 30 79 40 Q70 26 50 26 Q32 28 22 40Z" fill="{T}"/>'],
  cup: ['<path d="M18 46 Q15 12 50 12 Q85 12 82 46 L82 68 Q85 81 71 80 Q50 84 29 80 Q15 81 18 68Z" fill="{T}"/>', '<path d="M21 46 Q20 14 52 14 Q80 15 79 44 Q66 26 44 30 Q30 34 21 46Z" fill="{T}"/>'],
});
Object.assign(KHO.tenToc, { lech: 'Mái lệch một bên', bob: 'Bob mái bằng', duoithap: 'Đuôi ngựa thấp', buithap: 'Búi thấp sau gáy', haibui: 'Hai búi tròn', xoandai: 'Xoăn dài', vuot: 'Vuốt ngược', mohican: 'Mào gà', bimmot: 'Bím một bên', undercut: 'Undercut', huicua: 'Húi cua', hime: 'Dài mái bằng', song: 'Dài gợn sóng', reungoi: 'Rẽ ngôi giữa', tem: 'Tóc tém', bong: 'Bồng cao', cup: 'Ngang vai uốn cụp', fade: 'Cạo fade, đỉnh vuốt dựng' });
KHO.toc.fade = ['', '<path d="M19 56 Q16 38 23 28 L29 30 Q24 42 25 58Z M81 56 Q84 38 77 28 L71 30 Q76 42 75 58Z" fill="{T}" opacity=".3"/><path d="M22 34 Q20 26 25 22 L75 22 Q80 26 78 34 L74 30 L26 30Z" fill="{T}" opacity=".65"/><path d="M24 30 Q22 12 34 7 Q40 3 47 6 Q54 0 61 4 Q72 2 77 12 Q80 20 76 30 Q50 22 24 30Z" fill="{T}"/>'];
Object.assign(KHO.phuKien, {
  kinhram: '<rect x="29" y="44" width="19" height="12" rx="4" fill="#111827"/><rect x="52" y="44" width="19" height="12" rx="4" fill="#111827"/><path d="M48 48h4 M29 47 L20 45 M71 47 L80 45" fill="none"/>',
  kinhvuong: '<rect x="30" y="43" width="17" height="13" rx="2" fill="rgba(255,255,255,.55)"/><rect x="53" y="43" width="17" height="13" rx="2" fill="rgba(255,255,255,.55)"/><path d="M47 48h6" fill="none"/>',
  bangdo: '<path d="M20 36 Q50 12 80 36 L78 41 Q50 19 22 41Z" fill="#DB2777"/>',
  hoacai: '<circle cx="70" cy="21" r="5" fill="#F472B6"/><circle cx="79" cy="21" r="5" fill="#F472B6"/><circle cx="74.5" cy="15" r="5" fill="#F472B6"/><circle cx="74.5" cy="27" r="5" fill="#F472B6"/><circle cx="74.5" cy="21" r="3.2" fill="#FDE047"/>',
  khautrang: '<path d="M30 54 Q50 50 70 54 L68 70 Q50 78 32 70Z" fill="#E0F2FE"/><path d="M30 56 L20 50 M70 56 L80 50 M34 60 Q50 57 66 60" fill="none"/>',
  mulen: '<path d="M19 40 Q18 6 50 6 Q82 6 81 40Z" fill="#B45309"/><rect x="17" y="34" width="66" height="9" rx="4" fill="#92400E"/><circle cx="50" cy="4" r="6" fill="#92400E"/>',
  mubaohiem: '<path d="M16 42 Q14 2 50 2 Q86 2 84 42Z" fill="#F59E0B"/><path d="M50 3 L50 22" fill="none"/><rect x="12" y="38" width="76" height="6" rx="3" fill="#F59E0B"/>',
  mudaubep: '<rect x="26" y="22" width="48" height="16" rx="2" fill="#fff"/><circle cx="34" cy="14" r="12" fill="#fff"/><circle cx="50" cy="8" r="14" fill="#fff"/><circle cx="66" cy="14" r="12" fill="#fff"/>',
  mutotnghiep: '<path d="M24 34 L24 22 Q50 16 76 22 L76 34Z" fill="#111827"/><path d="M6 18 L50 4 L94 18 L50 30Z" fill="#111827"/><path d="M84 15 L86 34" fill="none"/><circle cx="86" cy="36" r="3" fill="#F59E0B"/>',
});
Object.assign(KHO.tenPhuKien, { kinhram: 'Kính râm', kinhvuong: 'Kính gọng vuông', bangdo: 'Băng đô', hoacai: 'Kẹp hoa', khautrang: 'Khẩu trang', mulen: 'Mũ len', mubaohiem: 'Mũ bảo hộ', mudaubep: 'Mũ đầu bếp', mutotnghiep: 'Mũ tốt nghiệp', mic: 'Mic đeo tai' });
KHO.phuKien.mic = '<path d="M21 50 Q20 74 40 74" fill="none" stroke="#22252b" stroke-width="2.4"/><circle cx="41" cy="74" r="3" fill="#22252b"/>';
/** Đồ đeo ở cổ, vẽ trên ngực dưới cằm, đi cùng mũ hay khăn được. */
export const TEN_CO: Record<string, string> = { khong: 'Không', hat: 'Chuỗi hạt', coren: 'Cổ áo trắng cao', khanco: 'Khăn quàng cổ', no: 'Nơ cổ' };
export const MAU_CO: Record<string, string> = { hat: '#D8472F', coren: '#F5F1E6', khanco: '#2563EB', no: '#DC2626' };
Object.assign(KHO.netMat, { nghiem: ['M44 65 L56 65', 0, 'M33 41 L44 42 M56 42 L67 41'], so: ['M45 64 a5 5.5 0 1 0 10 0 a5 5.5 0 1 0 -10 0Z', 1, 'M33 43 L43 38 M57 38 L67 43'] });
Object.assign(KHO.tenNetMat, { nghiem: 'Nghiêm', so: 'Sợ' });
// 10 nét mặt chi tiết của kiểu Dẻo. Kiểu vẽ khác tự lấy nét gần nhất (MAT_NEN ở engine/da.ts).
for (const [k, nen] of Object.entries({ soc: 'ngac', haha: 'cuoi', khoc: 'buon', nghingo: 'nghi', chiu: 'tuc', tien: 'cuoi', sao: 'cuoi', nhay: 'vui', met: 'buon', ngo: 'nghiem' })) KHO.netMat[k] = KHO.netMat[nen];
Object.assign(KHO.tenNetMat, { soc: 'Sốc há miệng', haha: 'Cười híp mắt', khoc: 'Khóc', nghingo: 'Nghi ngờ', chiu: 'Nhăn mặt chịu đựng', tien: 'Mắt hình tiền', sao: 'Mắt sáng sao', nhay: 'Nháy mắt', met: 'Mệt mỏi', ngo: 'Ngơ ngác' });
Object.assign(KHO.tenTay, { vay: 'Giơ vẫy', om: 'Ôm đầu', xoe: 'Xòe tay', chong: 'Chống cằm', dem: 'Giơ tay đếm', nguc: 'Tay lên ngực', be: 'Bê bằng hai tay', bit: 'Bịt miệng', vuot: 'Vuốt trán', cao: 'Giơ hai tay', chitroi: 'Chỉ lên trời', giang: 'Dang tay', nghe: 'Nghe điện thoại', day: 'Đẩy về trước' });
// Lô K1 16/12/2026: 12 bối cảnh vẽ tay (sông, biển, rừng, núi, ruộng, thành cổ, cung điện, xưởng, phòng khám, quán cà phê, bếp, phòng họp).
Object.assign(KHO.boiCanh, BOI_CANH_THEM, NEN_THAM_HIEM);
export const goiTheoMa = (k: string): Goi => KHO.goi.find(g => g.k === k) ?? KHO.goi[0];
export const TEN_SP = 'TAKI Animate';
// Đồ vật thêm 22/12/2026: mèo và mâm cơm, vẽ trong khung 120.
Object.assign(KHO.doVat, {
  meo: { ten: 'Con mèo', diem: 9, nhom: 'Gia đình', khung: 120, ve: '<path d="M88 100 Q116 96 108 70 Q104 58 98 64 Q104 84 84 88Z" fill="#E8923C"/><path d="M36 108 Q30 66 60 62 Q90 66 86 108Z" fill="#F2A44E"/><path d="M48 108 Q46 80 60 78 Q74 80 74 108Z" fill="#FFF3DC"/><path d="M50 108 L50 96 M72 108 L72 96" fill="none"/><path d="M28 40 L26 8 L46 22 Q60 17 74 22 L94 8 L92 40 Q94 70 60 70 Q26 70 28 40Z" fill="#F2A44E"/><path class="ko" d="M31 17 L42 24 L32 33Z M89 17 L78 24 L88 33Z" fill="#F7B9A6"/><path class="ko" d="M55 20 L60 34 L65 20Z M46 23 L49 32 L52 22Z M74 23 L71 32 L68 22Z" fill="#C96F24"/><path class="ko" d="M44 58 Q60 44 76 58 Q70 69 60 69 Q50 69 44 58Z" fill="#FFF3DC"/><path d="M38 42 Q45 35 52 42 M68 42 Q75 35 82 42" fill="none"/><path d="M56 52 L64 52 L60 57Z" fill="#D9534F"/><path d="M60 57 Q56 63 51 60 M60 57 Q64 63 69 60 M40 53 L20 50 M40 58 L21 61 M80 53 L100 50 M80 58 L99 61" fill="none"/>' },
  mamcom: { ten: 'Mâm cơm', diem: 9, nhom: 'Gia đình', khung: 120, ve: '<ellipse cx="60" cy="92" rx="56" ry="17" fill="#B9C2CC"/><ellipse cx="60" cy="88" rx="50" ry="13" fill="#DDE3E9"/><path d="M12 70 L42 70 Q41 90 27 90 Q13 90 12 70Z" fill="#FFFFFF"/><path d="M12 70 Q27 54 42 70Z" fill="#FFFDF4"/><path d="M78 70 L108 70 Q107 90 93 90 Q79 90 78 70Z" fill="#FFFFFF"/><path d="M78 70 Q93 54 108 70Z" fill="#FFFDF4"/><path d="M40 74 L80 74 Q78 98 60 98 Q42 98 40 74Z" fill="#3B82C4"/><path d="M42 74 Q46 62 54 68 Q60 58 66 68 Q76 62 78 74Z" fill="#4CAF50"/><path d="M48 54 q-5 -7 0 -14 q5 -7 0 -14 M64 52 q-5 -7 0 -14 q5 -7 0 -14" fill="none"/>' },
});

// Phụ kiện linh vật nguyên bản. Giữ vùng mắt, lông mày và miệng trống để diễn và khớp lời.
Object.assign(KHO.tenPhuKien, { taime: 'Mèo tam thể', taitho: 'Thỏ tai cụp', robot: 'Ăng-ten đôi', kinhbien: 'Kính lặn trên trán' });
Object.assign(KHO.phuKien, {
  taime: '<path d="M21 39 L17 10 Q33 12 42 24 M59 24 Q73 11 84 10 L79 40" fill="#D87830"/><path class="ko" d="M24 29 L22 17 L34 23Z M67 23 L79 17 L76 31Z" fill="#FBA895"/><path d="M26 57 L13 54 M26 61 L14 64 M74 57 L87 54 M74 61 L86 64" fill="none"/><path class="ko" d="M46 54 Q50 52 54 54 L50 58Z" fill="#583123"/>',
  taitho: '<path d="M30 26 Q3 -13 8 36 Q10 48 18 43 L22 27 L26 33 M62 24 Q69 -8 79 3 Q86 14 73 34" fill="#F3ECDE"/><path class="ko" d="M12 35 Q9 12 17 22 L16 36Z M68 23 Q76 -3 77 13 L72 27Z" fill="#F3999C"/><ellipse cx="50" cy="55" rx="3" ry="2" fill="#A95160"/>',
  robot: '<path d="M50 21 V7" fill="none"/><circle cx="50" cy="7" r="5" fill="#FBC846"/><rect x="14" y="38" width="9" height="19" rx="4" fill="#14748D"/><rect x="77" y="38" width="9" height="19" rx="4" fill="#14748D"/><rect x="36" y="23" width="28" height="8" rx="4" fill="#19647E"/><path class="ko" d="M40 27 H58" stroke="#73F9DF" fill="none"/>',
  kinhbien: '<path d="M19 29 H81" fill="none"/><rect x="23" y="20" width="54" height="17" rx="8" fill="#0C425D"/><rect class="ko" x="27" y="23" width="46" height="11" rx="5" fill="#76DDFA"/><path class="ko" d="M34 25 H47 L40 32 H29Z" fill="#D7F9FF"/>',
});
