// Đạo diễn hình của phim dài: luật máy chọn cỡ cảnh, góc nền, động tác nhấn, hiệu ứng gây cười, vật cầm tay cho từng cảnh theo lời và cảm xúc.
// Không gọi AI. Chỉ nhìn các cảnh trong cùng chương, nên sửa một chương không làm chương khác phải quay lại.
import { bo, kieuCau, matTheoCamXuc } from './engine/dien';
import { matDat } from './engine/canh-dien';
import { KHO } from './kho';
import type { TCanh } from './schema';

const GOC_VONG = ['chinh', 'phai', 'lat', 'trai', 'satlat', 'sat'];
/** Từ trong lời gọi ra vật cầm tay. Xét chữ còn dấu, để "cân" không lẫn "cần". */
const VAT_THEO_LOI: [RegExp, string][] = [[/tin nhắn|nhắn tin|điện thoại|gọi (điện|bà|chị|anh|em|khách)|nghe máy/, 'dt'], [/hóa đơn|phiếu|biên lai/, 'bill'], [/tiền mặt|đếm tiền|trả tiền|thu tiền/, 'tien'], [/hộp|gói hàng|bưu kiện/, 'hop'], [/tính (thử|lại|xem)|máy tính|cộng lại/, 'mt'], [/lịch|hẹn ngày/, 'lich'], [/sổ|ghi lại/, 'so']];
/** Vật đứng dưới đất phía sau nhân vật, không lơ lửng. Vật ngoài danh sách (dấu hỏi, tăng, giảm, sao...) là biểu tượng, treo trên cao. */
const DUOI_DAT = new Set(['hop', 'thung', 'xe', 'can', 'quay', 'ket', 'gio', 'tui', 'hopqua', 'banhrang', 'mayin', 'pc', 'laptop', 'bang', 'ke', 'heo', 'tenlua', 'cup']);
/** Vật nhỏ: đưa vào tay người nói thay vì để lơ lửng. */
const CAM_TAY = new Set(['dt', 'vi', 'tien', 'bill', 'so', 'mt', 'the', 'chia', 'tag', 'micro', 'xu', 'kinhlup', 'loa']);
const mat = (c: string, doan: string[], n: number) => doan.slice(-n).includes(c);

/** Hiệu ứng hợp với một câu, theo thứ tự ưu tiên. Rỗng là không cần hiệu ứng. */
export function gagTheoLoi(camXuc: string, cau: string): string[] {
  const v = cau.replace(/\*/g, '').toLowerCase(), cx = matTheoCamXuc(camXuc), c = bo(camXuc).replace(/[^a-z]/g, ''), r: string[] = [];
  if (/(mất|tốn|bay|lỗ|đội thêm|cộng thêm|trừ).{0,24}(tiền|đồng|nghìn|triệu|phí|vốn|lãi)|(lỗ vốn|mất tiền)/.test(v)) r.push('tienbay');
  if (/thì ra|hóa ra|hiểu rồi|à ra|biết rồi|có cách|mẹo/.test(v) || /ngora|vole/.test(c)) r.push('den');
  if (cx === 'ngac') r.push('than', 'roi');
  if (cx === 'tuc') r.push('khoi');
  if (cx === 'lo') r.push('mohoi');
  if (cx === 'buon') r.push('mua');
  if (/hụt|choáng|chóng mặt|loạn|rối/.test(v)) r.push('vong');
  if (cx === 'nghi') r.push('hoi');
  if (/haohung|phankhoi|tuhao/.test(c)) r.push('laplanh');
  return [...new Set(r)];
}
/** Động tác nhấn của người nói câu đầu. Chỉ dùng khi cảm xúc rõ, còn lại để bộ diễn theo lời lo. */
function dongTac(camXuc: string, cau: string): string | undefined {
  const cx = matTheoCamXuc(camXuc), k = kieuCau(cau);
  if (cx === 'ngac') return 'giat'; if (cx === 'tuc') return 'dam'; if (cx === 'lo') return 'run'; if (cx === 'buon') return 'ru';
  if (cx === 'cuoi') return k === 'cam' ? 'nhay' : 'cuoirung'; return undefined;
}

/** Dàn hình cho các cảnh của một chương (gồm cả thẻ chương ở đầu nếu có). Giữ nguyên lời, tiếng, thời lượng, hình thông tin. */
export function daoDienHinh(canh: TCanh[], dau = 0): TCanh[] {
  const gagCu: string[] = [], gocCu: string[] = [], coCu: string[] = [], nenCu: string[] = []; let truoc: TCanh | undefined;
  return canh.map((c, i) => {
    const the = c.mau === 'Thẻ chương', [id, camXuc, cau] = c.loi[0] ?? ['', '', ''], coHinh = !!c.hinh && c.hinh.k !== 'dong', cx = matTheoCamXuc(camXuc), r: TCanh = { ...c, nv: c.nv.map(n => ({ ...n })), dv: c.dv.map(d => ({ ...d })) };
    // Trong chương cắt thẳng cho nhanh nhịp; sang chương mới dùng một kiểu chuyển rõ, xoay vòng theo số chương.
    r.chuyen = the ? ['Đẩy lên', 'Trượt ngang', 'Quét tròn', 'Lật trang giấy'][dau % 4] : 'Cắt thẳng';
    if (the) { truoc = r; return r; }
    // Cỡ cảnh: hai người thì toàn, cận khi cảm xúc mạnh, không giữ quá hai cảnh cùng cỡ.
    let co = coHinh ? 'trung' : c.nv.length >= 2 ? 'toan' : cx === 'ngac' || cx === 'tuc' || c.mau === 'Cận mặt phản ứng' ? 'can' : 'trung';
    if (!coHinh && coCu.length > 1 && coCu.slice(-2).every(x => x === co)) co = co === 'can' ? 'trung' : c.nv.length >= 2 ? 'trung' : 'can';
    r.co = co as TCanh['co']; coCu.push(co);
    // Góc nền: xoay vòng, không trùng hai cảnh gần nhất; cảnh có bảng thông tin tránh góc sát cho đỡ rối.
    const cho = GOC_VONG.filter(g => !mat(g, gocCu, 2) && !((coHinh || c.nv.length >= 2) && g.startsWith('sat'))); r.goc = cho[(i * 5 + dau) % cho.length] as TCanh['goc']; gocCu.push(r.goc!);
    // Nền nhấn: chỉ khi sốc hoặc giận, một mình trong khung, cách nhau ít nhất 4 cảnh. Suy tư thì tối quanh.
    const nen = coHinh || c.nv.length !== 1 ? '' : (cx === 'ngac' || cx === 'tuc') && !mat('tia', nenCu, 4) ? 'tia' : c.mau === 'Độc thoại suy nghĩ' && !mat('toi', nenCu, 3) ? 'toi' : ''; nenCu.push(nen); if (nen) r.nen = nen as TCanh['nen'];
    // Hiệu ứng: không lặp trong 3 cảnh gần nhất, không quá hai cảnh liền có hiệu ứng, vật rơi mỗi chương một lần.
    const vatRoi = c.dv.find(d => DUOI_DAT.has(d.id) && d.id !== 'xe')?.id ?? 'hop', lien = gagCu.length > 1 && gagCu.slice(-2).every(Boolean);
    let gag = lien || !id || !c.nv.some(n => n.id === id) ? '' : gagTheoLoi(camXuc, cau).filter(g => !mat(g, gagCu, 3) && !(g === 'roi' && (gagCu.includes('roi') || coHinh)))[0] ?? '';
    if (gag === 'than' && !gagCu.includes('roi') && !coHinh && gagCu.filter(g => g === 'than').length === 1) gag = 'roi'; // lần sốc thứ hai của chương thì vật rơi trúng đầu
    gagCu.push(gag); if (gag) r.gag = { k: gag as never, ...(gag === 'roi' ? { vat: vatRoi } : {}) };
    // Người vừa đứng trong cảnh trước thì đứng sẵn, không đi vào lại từ mép khung.
    for (const n of r.nv) { if (truoc?.nv.some(x => x.id === n.id)) delete n.vao; }
    const noi = r.nv.find(n => n.id === id);
    if (noi) {
      const dt = gag === 'roi' ? 'trungvat' : dongTac(camXuc, cau); if (dt && !coHinh && (!noi.dt || noi.dt === 'noi')) { noi.dt = dt as never; noi.mat = (cx ?? noi.mat) as never; if (['chi', 'hong'].includes(noi.tay)) noi.tay = (dt === 'giat' || dt === 'run' ? 'om' : 'buong') as never; }
      const v = cau.replace(/\*/g, '').toLowerCase(), cam = VAT_THEO_LOI.find(([re]) => re.test(v))?.[1]; if (cam && !noi.cam && !coHinh && !dt && KHO.doVat[cam] && !c.dv.some(d => d.id === cam)) noi.cam = cam as never;
    }
    // Đã có dấu hỏi quanh đầu thì bỏ biểu tượng dấu hỏi treo bên cạnh. Vật nhỏ thì đưa vào tay người nói.
    if (gag === 'hoi') r.dv = r.dv.filter(d => d.id !== 'hoi');
    if (noi && !coHinh && c.mau !== 'So sánh kích thước' && !c.chu.some(u => u.k === 'cg')) { const j = r.dv.findIndex(d => CAM_TAY.has(d.id)); if (j >= 0) { noi.cam = r.dv[j].id; r.dv.splice(j, 1); if (['om', 'khoanh', 'hong'].includes(noi.tay)) noi.tay = 'dem' as never; } }
    // Đồ vật thật đặt xuống đất và to lên, không treo giữa trời.
    r.dv = r.dv.map(d => { if (!DUOI_DAT.has(d.id)) return d; const s = d.id === 'xe' ? (r.nv.length >= 2 ? 1.5 : 2.1) : r.nv.length >= 2 ? 1.1 : 1.35, x = r.nv.length >= 2 ? 0.5 : (r.nv[0]?.x ?? 0.5) < 0.4 ? 0.76 : co === 'can' ? (i % 2 ? 0.28 : 0.72) : i % 2 ? 0.2 : 0.8; return { ...d, x, y: Math.round((matDat(r.goc) + 0.06 - s * 0.11) * 1000) / 1000, s }; });
    truoc = r; return r;
  });
}
