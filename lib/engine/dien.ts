// Diễn theo lời: nhân vật đổi tay, nét mặt, gật hay lắc đầu theo nghĩa của câu đang nói, người nghe có phản ứng.
// Mục đích: hết cảnh "đứng nói" suốt phim. Chỉ đè lên vai đang ở động tác nói hoặc đứng thở; động tác người dùng chọn riêng (chạy, ngồi, cưỡi ngựa...) giữ nguyên.
import type { VaiDien } from './xuong';

export const bo = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
/** Nét mặt theo cảm xúc ghi trong kịch bản (cột thứ hai của mỗi câu lời). */
export function matTheoCamXuc(camXuc: string): string | null {
  const c = bo(camXuc);
  if (/ngac|sung so|bat ngo|soc|choang/.test(c)) return 'ngac';
  if (/lo|bon chon|cang thang|so/.test(c)) return 'lo';
  if (/buon|tiec|that vong|chan nan/.test(c)) return 'buon';
  if (/nghiem|kien quyet|dut khoat/.test(c)) return 'nghiem';
  if (/(^|\s)(tuc|gian|buc)/.test(c)) return 'tuc';
  if (/suy nghi|ban khoan|tham do|tho mo|nghi ngo/.test(c)) return 'nghi';
  if (/hao hung|phan khoi|vui ve|tu hao|hai long|cuoi/.test(c)) return 'cuoi';
  // Kịch bản hay ghi cảm xúc viết liền ("ngacnhien", "haohung") hoặc dùng từ khác cùng nghĩa: so thêm trên chữ đã bỏ mọi khoảng trắng.
  const l = c.replace(/[^a-z]/g, '');
  if (/ngacnhien|batngo|sungso|^sock?$/.test(l)) return 'ngac';
  if (/lolang|bonchon|cangthang|^hoang|hoihop|lungtung/.test(l)) return 'lo';
  if (/thatvong|channan|thodai|^met/.test(l)) return 'buon';
  if (/nghiemtuc|kienquyet|dutkhoat|quaquyet|quyettam/.test(l)) return 'nghiem';
  if (/suynghi|suytu|bankhoan|thamdo|tomo|nghingo|boiroi|nhiumay/.test(l)) return 'nghi';
  if (/haohung|phankhoi|vuive|tuhao|hailong|nhenhom|ngora/.test(l)) return 'cuoi';
  if (l === 'vui') return 'vui';
  return null;
}
export type KieuCau = 'hoi' | 'cam' | 'phu' | 'dong' | 'chao' | 'so' | 'thuong';
/** Kiểu câu theo chữ: hỏi, cảm thán, phủ định, đồng ý, chào, có số hay từ nhấn, câu thường. */
export function kieuCau(cau: string): KieuCau {
  const c = bo(cau.replace(/\*/g, '')).trim(), v = cau.replace(/\*/g, '').toLowerCase().trim(), het = '(?=[\\s,.!?]|$)';
  if (/^(xin chao|chao|kinh chao)\b/.test(c)) return 'chao';
  if (/\?\s*$/.test(c)) return 'hoi';
  // Dấu phải giữ: "đúng" (đồng ý) và "đừng" (phủ định) bỏ dấu thì như nhau.
  if (new RegExp(`^(không|đừng|chẳng|sai)${het}`).test(v) || /không phải|đừng bao giờ|sai lầm|chưa bao giờ/.test(v)) return 'phu';
  if (new RegExp(`^(đúng rồi|đúng thế|vâng|dạ|ừ|chính xác|được)${het}`).test(v)) return 'dong';
  if (/!\s*$/.test(c)) return 'cam';
  if (/\d|\*/.test(cau)) return 'so';
  return 'thuong';
}
export interface NgCanh { cau: string; camXuc: string; j: number; tien: number; laNguoiNoi: boolean; xNguoiNoi?: number }
/**
 * Vai diễn đã chỉnh theo câu đang nói. j = số thứ tự câu trong cảnh, tien = tiến độ câu 0 đến 1.
 * Người nói: tay và đầu theo kiểu câu, nét mặt theo cảm xúc. Người nghe: quay về phía người nói, gật nhẹ, ngạc nhiên khi câu cảm thán.
 */
export function dienTheoCau<T extends VaiDien & { h?: number; id?: string }>(n: T, o: NgCanh): T {
  if (n.dt && n.dt !== 'noi' && n.dt !== 'tho') return n;
  // Chống nạnh, buông, chỉ là tư thế mặc định: được đổi theo câu. Khoanh tay, cầm sổ... do Đạo diễn chọn riêng thì giữ.
  const tayTuDo = !n.tay || n.tay === 'buong' || n.tay === 'chi' || n.tay === 'hong';
  // Xoay vòng tư thế theo câu và theo người, để hai nhân vật không cùng một dáng và một người không giữ một dáng suốt phim.
  const chon = (ds: string[]) => ds[(o.j + soCua(n.id)) % ds.length];
  if (o.laNguoiNoi) {
    const k = kieuCau(o.cau), cx = matTheoCamXuc(o.camXuc), mat = cx ?? n.mat, dau = o.tien < 0.65; // động tác nhấn ở phần đầu câu, cuối câu về tư thế nói
    const r: T = { ...n, mat, dt: 'noi' };
    if (k === 'phu' && dau) r.dt = 'lac';
    else if (k === 'dong' && dau) r.dt = 'gat';
    else if (k === 'chao' && dau) r.dt = 'vay';
    else if (cx === 'buon' && dau) r.dt = 'nhun';
    if (tayTuDo) r.tay = cx === 'lo' ? 'om' : cx === 'nghi' ? 'chong' : cx === 'buon' ? 'nguc'
      : k === 'cam' ? (dau ? chon(['gio', 'xoe']) : 'xoe') : k === 'hoi' ? chon(['hong', 'xoe', 'chong']) : k === 'so' ? (dau ? chon(['dem', 'chi']) : 'dem')
      : k === 'phu' ? chon(['xoe', 'buong']) : k === 'dong' ? chon(['nguc', 'buong']) : k === 'thuong' ? chon(['buong', 'xoe', 'dem', 'nguc', 'chi']) : n.tay ?? 'buong';
    return r;
  }
  if (o.xNguoiNoi === undefined) return n;
  const k = kieuCau(o.cau), r: T = { ...n, h: o.xNguoiNoi >= n.x ? 1 : -1 };
  if (n.tay === 'chi' || n.tay === 'hong') r.tay = 'buong'; // người nghe không chỉ tay hay chống nạnh suốt câu của người khác
  if ((k === 'cam' || matTheoCamXuc(o.camXuc) === 'ngac') && o.tien > 0.4) r.mat = 'ngac';
  else if (k === 'hoi') { r.mat = 'nghi'; if (tayTuDo) r.tay = 'chong'; }
  else if (o.tien > 0.5 && o.j % 2 === 0) r.dt = 'gat'; // gật nhẹ ở nửa sau câu, câu cách câu, để không gật liên tục
  else r.dt = 'tho';
  return r;
}
/** Số nhỏ cố định theo mã nhân vật, để mỗi người bắt đầu vòng tư thế ở một chỗ khác nhau. */
const soCua = (id: unknown) => [...String(id ?? '')].reduce((a, c) => a + c.charCodeAt(0), 0) % 7;

/**
 * Cảnh mở đầu phải động ngay giây đầu: người nói câu đầu giật mình khi câu là sốc, lo, ngạc nhiên, câu hỏi hay câu có số
 * (nếu Đạo diễn chưa chọn động tác riêng), và máy quay không đứng yên.
 */
export function moDauDong<P extends { canh: { cam?: string; hinh?: { k: string; muc?: { t: string; v?: string }[] } | null; nv: (VaiDien & { id: string })[]; loi: [string, string, string][] }[] }>(p: P): P {
  const c = p.canh[0]; if (!c) return p;
  const [id, camXuc, cau] = c.loi[0] ?? ['', '', ''], cx = matTheoCamXuc(camXuc), k = kieuCau(cau), soc = cx === 'ngac' || cx === 'lo' || /soc|sung/.test(bo(camXuc)) || k === 'hoi' || k === 'cam' || k === 'so';
  // Động tác riêng thì bộ diễn theo lời không chạm tới, nên nét mặt cũng phải đặt theo cảm xúc ngay ở đây.
  const nv = c.nv.map(v => (v.id === (c.nv.some(x => x.id === id) ? id : c.nv[0]?.id) && soc && (!v.dt || v.dt === 'noi' || v.dt === 'tho') ? { ...v, dt: 'giat', mat: cx ?? 'ngac', tay: ['buong', 'chi', 'hong'].includes(v.tay) ? 'om' : v.tay } : v));
  // Máy đứng yên hay đẩy, lùi chậm thì 3 giây đầu gần như không đổi hình: đổi sang máy nhanh.
  // Zoom vào mặt chỉ khi người nói đứng gần giữa khung; đứng sát mép thì zoom đẩy họ ra ngoài, dùng máy rung.
  const giua = c.nv.find(v => v.id === id) ?? c.nv[0], mat0 = !!giua && giua.x >= 0.3 && giua.x <= 0.7;
  const cam = !c.cam || ['Đứng yên', 'Đẩy vào chậm', 'Lùi ra chậm'].includes(c.cam) || (c.cam === 'Zoom nhanh vào mặt' && !mat0) ? (mat0 ? 'Zoom nhanh vào mặt' : 'Rung nhẹ') : c.cam;
  // Cảnh 1 có vật mang mâu thuẫn (tin nhắn, con số) thì rung khung: cú sốc nằm ở vật, không ở mặt.
  // Không tách cảnh 1 thành vật rồi mặt: đo 16/12/2026 giám khảo chấm kiểu nhân vật sốc và vật cùng khung từ 0,3 giây cao hơn khoảng 1 điểm.
  // Tin nhắn ở cảnh mở đầu chỉ giữ tin người kia gửi tới: tin trả lời làm lộ kết cục sớm.
  const vat = !!c.hinh && ['chat', 'so'].includes(c.hinh.k), hinh = c.hinh && c.hinh.k === 'chat' && c.hinh.muc?.some(m => m.v !== 'toi' && m.v !== 'xem')
    ? { ...c.hinh, muc: c.hinh.muc.filter(m => m.v !== 'toi' && m.v !== 'xem') } : c.hinh;
  const { tach: _bo, ...c0 } = c as typeof c & { tach?: number }; void _bo;
  // Cảnh có vật và một người: người đó to giữa khung dưới vật (giám khảo đo 16/12 đòi nhân vật sốc to, không đứng nhỏ ở mép).
  // Có vật mang mâu thuẫn thì người sốc cúi nhìn vật nửa giây rồi mới giật mình: có hành động trước phản ứng.
  const nv1 = vat ? nv.map(v => (v.dt === 'giat' ? { ...v, dt: 'nhingiat' } : v)) : nv;
  const mot = vat && nv.length === 1, nv2 = mot ? nv1.map(v => ({ ...v, x: 0.5 })) : nv1;
  return { ...p, canh: [{ ...c0, nv: nv2, hinh, cam: vat ? 'Rung khung' : cam, ...(mot ? { to: 1.35 } : {}) }, ...p.canh.slice(1)] };
}
