// Đạo diễn tự động: từ kịch bản chỉ có lời (AI hoặc người viết), máy tự đặt cú máy, nét mặt, tay, động tác, đồ vật, màu áo, hiệu ứng.
// Nhờ vậy AI không phải viết và không phải nghĩ phần dàn dựng, đây là chỗ tiết kiệm token lớn nhất. Chữ vào chữ ra, giữ nguyên số dòng.
import { KHO } from '../kho';
import { TEN_BC3_MA, TEN_CU, TEN_VAT_3D_MA } from './ten';

type Tu = [string, string][];
const bang = (o: Record<string, string>): Tu => Object.entries(o).flatMap(([k, v]) => v.split('|').map(x => [x.trim(), k] as [string, string])).sort((a, b) => b[0].length - a[0].length);
const VAT = bang({
  dt: 'điện thoại|tin nhắn|nhắn tin|màn hình|bình luận|lướt mạng|trang cá nhân', tien: 'tiền mặt|xấp tiền|tờ tiền|đếm tiền|tiền', so: 'cuốn sổ|quyển sổ|sổ ghi|sổ nợ|ghi sổ|mở sổ|cuốn vở|sổ', trasua: 'trà sữa', coc: 'cốc nước|cốc trà|trà đá|ly nước|cốc|cà phê', lo: 'lọ dưa|cái lọ|cái hũ|lọ|hũ',
  hop: 'thùng hàng|gói hàng|đóng gói|đóng hàng|kiện hàng|đơn hàng|thùng|gói đơn', tui: 'túi xách|cái túi|túi', banhmi: 'bánh mì', riu: 'chiếc rìu|cái rìu|lưỡi rìu|cán rìu|cây rìu|rìu', chia: 'chìa khóa|chùm chìa', dep: 'đôi dép|dép', laptop: 'máy tính|laptop|bảng tính|gõ máy', xe: 'xe máy|dắt xe|nổ máy', to: 'tô bún|tô phở|bát phở|bát bún|bát canh|mâm cơm|bát cơm|bún riêu|tô|bát', phongbi: 'phong bì|lá thư|bức thư', can: 'cái cân|lên cân|cân lại', cup: 'chiếc cúp|giải thưởng|cúp vàng', khan: 'khăn sữa|cái khăn|khăn', dongho: 'đồng hồ|báo thức|đúng giờ|tích tắc', ta: 'tạ tay|quả tạ', tadon: 'tạ đòn|thanh tạ', trai: 'quả chanh', latchanh: 'lát chanh|đĩa chanh|chanh cắt',
  gau: 'gấu bông', binhsua: 'bình sữa|máy hút sữa|bú bình', aothun: 'cái áo|chiếc áo|áo thun|áo sơ mi|váy mới', giay: 'đôi giày|giày', vali: 'va li|vali', balo: 'ba lô|cặp sách', qua: 'hộp quà|món quà|quà tặng|gói quà', banhkem: 'bánh kem|bánh sinh nhật|thổi nến', hoa: 'bó hoa|bông hoa|hoa hồng', noi: 'nồi canh|cái nồi|nồi cơm|nồi', ca: 'con cá|cá kho|mớ cá', rau: 'mớ rau|rổ rau|rau muống', chaucay: 'chậu cây|chậu hoa', thuoc: 'lọ thuốc|viên thuốc|đơn thuốc|uống thuốc', loa: 'cái loa|loa phường|bật loa', micro: 'micro|cầm mic', mayanh: 'máy ảnh|chụp ảnh', tivi: 'ti vi|tivi', but: 'cây bút|cầm bút', giayto: 'hợp đồng|tờ giấy|đơn xin|bản kê|hóa đơn|tờ đơn', the: 'thẻ ngân hàng|quẹt thẻ|tài khoản', heo: 'heo đất|lợn đất', bongden: 'ý tưởng|bóng đèn|nảy ra', guong: 'cái gương|soi gương|gương', oto: 'ô tô|xe hơi|taxi', xedap: 'xe đạp', xeday: 'xe đẩy', den: 'đèn livestream|bật đèn', cun: 'con chó|chú chó|cún', meo: 'con mèo|chú mèo', ga: 'con gà|gà gáy|gà', trau: 'con trâu|trâu',
});
const NOI = bang({
  phongtap: 'phòng tập|phòng gym', bep: 'bếp|nấu cơm|rửa bát', phongkhach: 'phòng khách|ghế sofa|về nhà|ở nhà|trong nhà', phongngu: 'phòng ngủ|trên giường|nằm trên giường|tỉnh dậy|thức dậy', vanphong: 'văn phòng|công ty|cơ quan|sếp', lopai: 'lớp ai|lớp học ai|đào tạo ai|khóa học ai|khoá học ai|dạy ai', lop: 'lớp học|cô giáo|thầy giáo', shopao: 'shop quần áo|tiệm quần áo|cửa hàng quần áo|shop thời trang|shop áo|hàng quần áo|tiệm áo', shop: 'cửa hàng|tiệm|tạp hóa|shop', quan: 'quán cà phê|quán ăn|quán bún|quán phở|nhà hàng', kho: 'kho hàng|nhà kho|đóng gói', phongkham: 'phòng khám|bác sĩ', sankhau: 'sân khấu|biểu diễn', pho: 'ngoài phố|con hẻm|trên đường|giao hàng', baixe: 'bãi xe|giữ xe|gửi xe', truong: 'sân trường|cổng trường|trường học', cho: 'chợ|sạp hàng', lang: 'về quê|làng|nhà mẹ', gieng: 'giếng làng|cái giếng|bên giếng|gốc đa', nhatranh: 'nhà tranh|túp lều|mái tranh', choxua: 'chợ làng|phiên chợ', cauc: 'cây cầu|bờ sông|trên cầu', nui: 'đỉnh núi|leo núi', livestream: 'livestream|phiên live|lên sóng', sieuthi: 'siêu thị', xuongmay: 'xưởng may|máy may', nganhang: 'ngân hàng|vay vốn', benhvien: 'bệnh viện|cấp cứu', phonghop: 'phòng họp|cuộc họp|họp', phongtro: 'phòng trọ|nhà trọ', tiemtoc: 'tiệm tóc|cắt tóc|gội đầu', viahe: 'vỉa hè|quán nước|trà đá', congvien: 'công viên|ghế đá', bien: 'bãi biển|bờ biển|ra biển', ruong: 'ruộng|đồng lúa|cánh đồng', rung: 'trong rừng|khu rừng', benxe: 'bến xe|xe khách', tieccuoi: 'đám cưới|tiệc|sự kiện', giacmo: 'giấc mơ|trong mơ', vutru: 'mặt trăng|vũ trụ',
});
const MAT = bang({ khoc: 'bật khóc|khóc|nước mắt|rơi lệ|nghẹn', soc: 'sốc|hoảng|hoảng hốt|chết lặng|tá hỏa|sững sờ|sửng sốt|choáng|đứng hình|giật mình|hét', ngac: 'sững|ngạc nhiên|bất ngờ|tròn mắt|không tin|ủa|lạ thật|ngỡ ngàng', tuc: 'tức|giận|bực|quát|gắt|cáu|mắng|cãi', so: 'sợ|run|rùng mình|lạnh gáy|khiếp', lo: 'lo|lo lắng|sốt ruột|hồi hộp|áy náy|ngại|xấu hổ|cuống|ngượng', buon: 'buồn|thất vọng|tủi|tiếc|nản|cô đơn|lặng im|đau lòng|hối hận', met: 'mệt|kiệt sức|buồn ngủ|ngáp|thức trắng|rã rời|uể oải', haha: 'phá lên cười|cười to|cười lớn|cười ngất|khoái chí', cuoi: 'cười|vui|mừng|hào hứng|phấn khởi|hạnh phúc|dịu dàng|ấm áp|nhẹ nhõm|dịu|khẽ', sao: 'tự hào|sung sướng|mê tít|lấp lánh|thích thú|tuyệt vời', tien: 'giàu|trúng|hám tiền|lãi to', nhay: 'nháy mắt|đắc ý|tinh nghịch|trêu', nghi: 'nghĩ|suy nghĩ|tính lại|trầm ngâm|băn khoăn|tự hỏi|phân vân', nghingo: 'nghi ngờ|nghi|dò xét|mỉa|khó hiểu|lườm|vặn', ngo: 'ngơ|ngơ ngác|đơ|lạ lẫm|khựng|ngớ', chiu: 'gồng|cắn răng|cố|gắng|chịu đựng|nghiến răng', nghiem: 'nghiêm|dứt khoát|bình tĩnh|chắc nịch|quyết|điềm tĩnh|lạnh' });
const DTAC = bang({ demtien: 'đếm tiền|đếm từng tờ|đếm được', goidt: 'gọi điện|nghe máy|gọi cho|bấm gọi|gọi mẹ|gọi vợ|gọi chồng', camdt: 'nhắn tin|đọc tin|mở điện thoại|lướt máy|lướt mạng|xem máy|tin nhắn|bấm máy|bình luận', go: 'gõ máy|đánh máy|làm bảng|gõ phím|mở máy tính', chay: 'chạy theo|chạy ra|chạy về|chạy thục mạng|bỏ chạy|chạy trốn|chạy tới|chạy tiếp|chạy qua', gat: 'gật đầu|gật', lac: 'lắc đầu|xua tay', nga: 'ngã|té', quy: 'quỳ', nhay: 'nhảy lên|nhảy cẫng', ru: 'cúi gằm|rũ xuống|thở dài|ỉu xìu', vuot: 'lau mồ hôi|vuốt mồ hôi|đổ mồ hôi', dapban: 'đập bàn', chidap: 'chỉ tay|chỉ vào|chỉ thẳng', nhun: 'nhún vai', be: 'bê|khuân|ôm thùng|ôm lọ|gói hàng|đóng hàng|đóng gói', day: 'đẩy xe|dắt xe', run: 'run lên|run rẩy', ngoi: 'ngồi', giat: 'giật mình|giật nảy', cuoirung: 'cười rung|cười lăn', nguong: 'ngượng|gãi đầu', vao: 'bước vào|đi vào|chạy vào|lao vào|xông vào', ra: 'bỏ đi|quay đi luôn|bỏ về|ra về|bước ra|đi mất', toi: 'tiến lại|bước tới|bước lại|ghé sát|xích lại|lại gần', lui: 'lùi lại một|lùi một bước|lùi ra|giật lùi', quaylung: 'quay lưng|ngoảnh đi|quay mặt đi', vovai: 'vỗ vai|đặt tay lên vai|khoác vai', battay: 'bắt tay', dua: 'đưa cho|chìa ra|dúi cho|dúi vào tay|trao cho' });
/** Cụm ngắn chỉ hiểu khi ghi trong ngoặc cảm xúc, vì trong lời kể "lùi lại sáng nay" là nói về thời gian. */
const DOI_CHO = new Set(['vao', 'ra', 'toi', 'lui', 'vovai', 'battay', 'dua', 'quaylung']);
const VIEC = bang({ lui: 'lùi lại|lùi', toi: 'tiến tới|tới gần|bước lên', ra: 'đi ra|bước đi', vao: 'vào', dua: 'đưa|chìa', quaylung: 'quay đi', ngoi: 'ngồi xuống' });
const HU = bang({ xset: 'sấm|sét đánh|tin dữ', xtien: 'trúng số|tiền về|tiền rơi|lãi được|cả triệu', xgiay: 'chúc mừng|thành công|đỗ rồi|sinh nhật|thắng rồi', xtim: 'yêu|thương nhau|thương con|cảm ơn mẹ|cầu hôn', xngu: 'ngủ quên|buồn ngủ|ngủ gật|ngáp', xhoitu: 'ngày xưa|năm xưa|hồi nhỏ|nhớ lại|tháng trước|năm trước|hôm trước', xhoi: 'tại sao|vì sao|đi đâu hết|sao lại|là sao|ai nhỉ', xrung: 'rầm|đổ sập|vỡ|nổ tung|đâm sầm', xtoi: 'mất hết|không còn gì|phá sản|trắng tay|mãi mãi', xsong: 'giấc mơ|trong mơ', xchop: 'chụp ảnh|chụp hình|đèn flash', xthan: 'chết rồi|thôi chết|trời ơi' });
const TAY_MAT: Record<string, string[]> = { vui: ['xoe', 'nguc', 'hong'], noi: ['xoe', 'chi', 'dem'], lo: ['buong', 'nguc', 'chong'], ngac: ['bit', 'xoe', 'giang'], soc: ['om', 'bit', 'giang'], tuc: ['hong', 'chi', 'khoanh'], buon: ['buong', 'nguc', 'om'], nghi: ['chong', 'khoanh', 'hong'], cuoi: ['xoe', 'nguc', 'hong'], nghiem: ['khoanh', 'chi', 'hong'], so: ['om', 'bit', 'nguc'], haha: ['cao', 'gio', 'xoe'], khoc: ['om', 'bit', 'nguc'], nghingo: ['khoanh', 'hong', 'chong'], chiu: ['nguc', 'hong', 'om'], tien: ['cao', 'xoe', 'gio'], sao: ['cao', 'nguc', 'gio'], nhay: ['khoanh', 'gio', 'chi'], met: ['buong', 'chong', 'nguc'], ngo: ['buong', 'xoe', 'chong'] };
const DT_MAT: Record<string, string> = { soc: 'giat', haha: 'cuoirung', buon: 'ru', so: 'run', khoc: 'ru', sao: 'nhunnhay', tuc: 'chidap' }, HU_MAT: Record<string, string> = { soc: 'xthan', tuc: 'xkhoi', sao: 'xsao', haha: 'xsao', ngo: 'xhoi', so: 'xtoi' };
const NGHE: Record<string, string> = { soc: 'ngac', khoc: 'buon', tuc: 'ngac', haha: 'nghingo', cuoi: 'cuoi', buon: 'lo', lo: 'nghi', nghingo: 'lo', nghiem: 'ngo', so: 'lo', met: 'lo' };
const NGOI_DUOC = new Set(['phongkhach', 'quan', 'phongngu', 'vanphong', 'viahe', 'phonghop', 'lopai', 'phongtro', 'benhvien', 'congvien', 'livestream']);
const BUON = new Set(['buon', 'lo', 'khoc', 'met', 'so', 'ngo']);
const AO_DOI = ['#EF5B8C', '#2F7FD6', '#F2B705', '#2FA86A', '#9B7BE0', '#E8502F', '#3FA7B5', '#C76A3A'];
const sach = (s: string) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
/** Vị trí từ đầu tiên của cụm trong câu, tính theo số từ. */
const o = (tu: string[], cum: string): number => { const c = cum.split(' '); for (let i = 0; i + c.length <= tu.length; i++) if (c.every((x, k) => tu[i + k] === x)) return i; return -1; };
const tim = (tu0: string[], b: Tu): { k: string; w: number } | null => { const tu = b === NOI ? tu0 : che(tu0); for (const [cum, k] of b) { const w = o(tu, cum); if (w >= 0) return { k, w }; } return null; };
/** Cụm dễ hiểu nhầm: "rửa bát" không phải tô bún, "túi quần" không phải túi xách, "số nhảy lên" không phải người nhảy, "không sợ" không phải sợ. */
const BAY = 'rửa bát|bát đĩa|túi quần|túi áo|vào túi|trong túi|cháy túi|số nhảy lên|giá nhảy lên|đơn nhảy lên|gà gật|sổ mũi|tô màu|không sợ|không lo|đừng lo|khỏi lo|không buồn|không khóc|đừng khóc|không giận|không tức|không cười|không vui|không mệt|không tiếc|không ngờ|không ngủ|giày vò|đổ vỡ|hết hồn nhiên'.split('|').map(x => x.split(' '));
const che = (tu: string[]): string[] => { let r = tu; for (const c of BAY) for (let i = 0; i + c.length <= r.length; i++) if (c.every((x, k) => r[i + k] === x)) { if (r === tu) r = [...tu]; for (let k = 0; k < c.length; k++) r[i + k] = '_'; } return r; };
/** Cảm xúc xuất hiện sớm nhất, dùng cho nét mặt đầu cảnh. */
const matDau = (s: string): string | undefined => { const tu = che(sach(s).split(' ')); let r: { k: string; w: number } | null = null; for (const [c, k] of MAT) { const w = o(tu, c); if (w >= 0 && (!r || w < r.w)) r = { k, w }; } return r?.k; };
export const matTuChu = (s: string): string | undefined => (KHO.netMat[s.trim().toLowerCase()] ? s.trim().toLowerCase() : tim(sach(s).split(' '), MAT)?.k);
export const vatTuChu = (s: string): string | undefined => tim(sach(s).split(' '), VAT)?.k;
export const noiTuChu = (s: string): string | undefined => tim(sach(s).split(' '), NOI)?.k;

interface VaiC { id: string; ten: string; ao: string }
const DONG_LOI = /^([a-z][a-z0-9]*)\s*(?:\(([^)]*)\))?\s*:\s*(.+)/iu, LENH = /^(TÊN|CAPTION|VAI|CẢNH)\b/iu, SO = /\d|(^| )(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|trăm|nghìn|triệu|tỷ|phần trăm)( |$)/u;
/** Cắt câu thành cụm 4 đến 7 tiếng, ưu tiên cắt ở dấu câu. Trả về từ bắt đầu của từng cụm. */
export function cumLoi(tu: string[]): number[] {
  const ra = [0]; let d = 0; tu.forEach((t, i) => { if (i === tu.length - 1) return; const n = i - d + 1, het = tu.length - i - 1; if ((/[,.!?…;:]$/.test(t) && n >= 3 && het >= 2) || (n >= 7 && het >= 3)) { d = i + 1; ra.push(d); } }); return ra;
}
/**
 * Điền phần dàn dựng còn thiếu vào kịch bản chữ. Chỗ nào đã có người ghi thì giữ nguyên, chạy lại lần nữa không thêm gì.
 * Đồ vật, động tác, nét mặt lấy từ chính lời đang nói nên hình luôn đúng lời.
 */
export function datCu(chu: string, kieu: 'doithuong' | 'dautron'): string {
  const dong = chu.split('\n'), vai: VaiC[] = []; let coMan = false, daMan = 0, nv: string[] = [], bc = '', canh = -1, cuTruoc = '', cuTruoc2 = '', vTruoc = '', dem = 0, vatTruoc = '', cachVat = 9, matNen = '', cachHu = 9, dauCanh = false, dong3 = false, ngay = 0; const matAi = new Map<string, string>(); const noiCu = { v: '' };
  const camCua = (j: number) => { let s = ''; for (let i = j + 1; i < dong.length && !/^\s*CẢNH\b/iu.test(dong[i]); i++) s += ' ' + dong[i].replace(/\[[^\]]*\]/g, ' '); return s; };
  return dong.map((d0, j) => {
    const d = d0.trim(); let m: RegExpMatchArray | null; if (!d) return d0;
    if ((m = d.match(/^VAI\s+([a-z0-9]+)\s*\|\s*([^|]*)/iu))) { const ao = d.match(/áo\s*=\s*(#[0-9a-f]{6})/iu)?.[1] ?? AO_DOI[vai.length % AO_DOI.length]; vai.push({ id: m[1].toLowerCase(), ten: sach(m[2]), ao }); return d0; }
    if ((m = d.match(/^CẢNH\s+([a-z]+)\s*(.*)/iu))) {
      const [dau, ds = '', ...khac] = m[2].split('|').map(x => x.trim()); bc = m[1].toLowerCase(); canh++; dong3 = /(^|\s)dong(\s|$)/.test(dau); dauCanh = dong3 || noiCu.v !== bc; noiCu.v = bc; matAi.clear(); coMan = khac.some(k => /^MÀN/iu.test(k)); daMan = 0; matNen = ''; vatTruoc = ''; cachVat = 9; if (khac.some(k => /^NHÃN/iu.test(k))) ngay++;
      const phan = ds.split(';').map(x => x.trim()).filter(Boolean); nv = phan.map(x => x.toLowerCase().split(/[\s,]+/)[0]); const loi = camCua(j), nguoiNoi = new Set([...loi.matchAll(/(?:^|\s)([a-z][a-z0-9]*)\s*(?:\([^)]*\))?\s*:/gu)].map(x => x[1]));
      for (const v of vai) if (!nv.includes(v.id) && nv.length < 3 && nguoiNoi.has(v.id)) { nv.push(v.id); phan.push(v.id); } // nói trong cảnh thì phải có mặt
      if (!phan.length && vai[0]) { nv = [vai[0].id]; phan.push(vai[0].id); }
      const cam = vatTuChu(loi), cx = matDau(loi), DUNG = /(^|[\s,])(đứng|đi bộ|bước|tiến lại|lùi|vỗ vai|bắt tay|quay lưng|quay đi|bỏ đi|đưa cho|xông vào|lao vào)(?!\p{L})/iu, dung = [...loi.matchAll(/\(([^)]*)\)/gu)].some(x => DUNG.test(x[1])) || (DUNG.test(loi) && !/(^|\s)ngồi(?!\p{L})/iu.test(loi));
      const moi = phan.slice(0, 3).map((x, i) => { const t = x.split(/[\s,]+/); if (t.length > 1) return x; const v = vai.find(q => q.id === t[0].toLowerCase()), chinh = i === 0, aoM = kieu === 'doithuong' && v && ngay > 1 && ngay % 2 === 0 ? AO_DOI[(AO_DOI.indexOf(v.ao) + ngay + i + AO_DOI.length + 1) % AO_DOI.length] : '';
        return [t[0], chinh ? cx ?? 'vui' : NGHE[cx ?? ''] ?? 'ngo', chinh ? 'buong' : ['khoanh', 'buong', 'hong'][(canh + i) % 3], NGOI_DUOC.has(bc) && !dung && (canh + i) % 3 !== 2 ? 'ngoi' : '', chinh && cam && !['xe', 'oto', 'xedap', 'xeday', 'cun', 'trau', 'tivi', 'ghe', 'ban', 'tadon', 'den', 'dongho', 'to'].includes(cam) ? cam : '', aoM].filter(Boolean).join(' '); });
      return `CẢNH ${bc}${dau ? ' ' + dau : ''} | ${moi.join('; ')}${khac.length ? ' | ' + khac.join(' | ') : ''}`;
    }
    if (LENH.test(d) || canh < 0 || !(m = d.match(DONG_LOI))) return d0;
    const id = m[1].toLowerCase(), dan = id === 'dan', cx = m[2]?.trim() ?? '', matCau = cx ? matTuChu(cx) : undefined, /* "(tức, tiến lại)": việc đang làm ghi trong ngoặc thì diễn ở cụm đầu */ dtCau = cx ? tim(sach(cx).split(' '), VIEC)?.k ?? tim(sach(cx).split(' '), DTAC)?.k : undefined, chinh = dan ? (nv.includes(vai[0]?.id ?? '') ? vai[0].id : nv[0]) : id;
    // Bóc cú có sẵn, nhớ vị trí theo từ.
    const tu: string[] = [], co = new Map<number, string>(); for (const x of m[3].split(/(\[[^\]]*\])/)) { if (x.startsWith('[')) { if (coMan || !/^\[\s*manhinh/i.test(x)) co.set(tu.length, x); } else tu.push(...x.split(/\s+/).filter(Boolean)); }
    let matTay = ''; /* nét mặt người viết đặt tay giữ tới hết câu */ const tl = tu.map(sach), dsCum = cumLoi(tu); if (cx && matCau) matNen = matCau;
    dsCum.forEach((w, n) => {
      const het = dsCum[n + 1] ?? tu.length; if ([...co.keys()].some(k => k >= w - 1 && k < het)) { const tay0 = [...co].filter(([k]) => k >= w - 1 && k < het).at(-1)![1].replace(/[[\]]/g, '').split(/\s+/), m0 = tay0.slice(2).find(x => x in KHO.netMat); if (m0) { matNen = m0; if (tay0[1] === chinh) matTay = m0; matAi.set(tay0[1], m0); } cachVat++; cachHu++; dauCanh = false; return; }
      const cum = tl.slice(w, het), chuCum = cum.join(' '), khac = vai.find(v => v.id !== chinh && nv.includes(v.id) && v.ten && v.ten.split(' ').some(t => t.length > 1 && !['chị', 'anh', 'cô', 'chú', 'bà', 'ông', 'bác', 'em', 'bé'].includes(t) && cum.includes(t)));
      let v = dan ? khac?.id ?? chinh : chinh; const mat = tim(cum, MAT)?.k ?? (matTay || (dan ? matCau ?? matNen : matCau)) ?? '', vat = tim(cum, VAT)?.k, thu = ['cun', 'meo', 'ga', 'trau'].includes(vat ?? ''), dt = thu ? undefined : (n === 0 ? dtCau : undefined) ?? tim(cum, DTAC)?.k, matCum = tim(cum, MAT)?.k; if (dan && matCum) matNen = matCum; let c = '', dtR = '', tay = '', them = '', matR = mat; dem++; cachVat++; cachHu++;
      const hu = tim(cum, HU)?.k ?? (HU_MAT[mat] && n === 0 ? HU_MAT[mat] : ''), xoay = (ds: string[]) => { for (let q = 0; q < ds.length; q++) { const x = ds[(dem + q) % ds.length]; if (x !== cuTruoc && x !== cuTruoc2) return x; } /* đủ góc thì ba cú liền khác kiểu nhau */ return ds.find(x => x !== cuTruoc || v !== vTruoc) ?? ds[0]; };
      if (!nv.length) c = vat ? 'vat' : 'toan';
      else if (dt && DOI_CHO.has(dt)) { c = nv.length > 1 ? 'hai' : 'toan'; dtR = dt; } // đổi chỗ đứng hay chạm nhau thì phải thấy cả người
      else if (coMan && dan && daMan < 2 && n > 0 && SO.test(` ${chuCum} `) && (daMan === 0 || dem % 3 === 0) && cuTruoc !== 'manhinh') { c = 'manhinh'; daMan++; }
      else if (dauCanh && n === 0 && (canh % 3 !== 2 || !vat)) c = nv.length > 1 && (dem % 2 || dong3) ? 'hai' : 'toan';
      else if (vat && dan && (cachVat > 2 || thu) && vat !== vatTruoc && !(dt && ['demtien', 'chay'].includes(dt))) { c = 'vat'; vatTruoc = vat; cachVat = 0; }
      else if (dt === 'chay') { c = xoay(['chan', 'thap', 'lung', 'nghieng']); dtR = 'chay'; if (cachHu > 5) { them = 'xtia'; cachHu = 0; } }
      else if (dt && ['demtien', 'go', 'camdt', 'be'].includes(dt)) { c = xoay(['tay', 'trung', 'can', 'cao']); dtR = dt; }
      else if (!dan && n > 0 && nv.length > 1 && dem % 3 === 0 && !SO.test(` ${chuCum} `) && !['soc', 'khoc', 'ngac'].includes(mat)) { // câu có số hay câu đắt thì giữ mặt người nói
        v = nv.find(x => x !== id)!; c = xoay(['can', 'quavai']); matR = mat === 'cuoi' && BUON.has(matAi.get(v) ?? '') ? 'ngo' : NGHE[mat] ?? 'nghi'; } // người đang buồn thì không cười theo ngay
      // cắt sang người nghe
      else if (!dan) c = xoay(nv.length > 1 ? ['can', 'quavai', 'trung', 'hai', 'nghieng'] : ['can', 'trung', 'nghieng', 'thap']);
      else if (['soc', 'khoc', 'so'].includes(mat) && cuTruoc !== 'sieu' && dem % 2) c = 'sieu';
      else c = xoay(['trung', 'can', 'nghieng', 'cao', 'trung', 'can', 'thap', 'tay', 'lung']);
      dauCanh = false; if (c === 'tay' && !dtR && !vat) c = cuTruoc === 'trung' ? 'can' : 'trung'; if (c === 'quavai' && nv.length < 2) c = 'trung';
      if (!['vat', 'manhinh', 'toan', 'hai'].includes(c)) { matR ||= dan ? (n % 2 ? 'nghi' : 'vui') : 'noi'; dtR ||= dt ?? (dem % 3 === 0 ? DT_MAT[matR] ?? '' : ''); if (!dtR || dtR === 'ngoi') tay = (TAY_MAT[matR] ?? ['xoe'])[dem % 3]; } else if (!dtR) matR = '';
      if (hu && cachHu > (hu === HU_MAT[mat] ? 7 : 3) && c !== 'manhinh') { them = hu; cachHu = 0; }
      co.set(w, `[${[c, c === 'vat' ? vat : c === 'manhinh' ? '' : v, matR, tay, dtR, them].filter(Boolean).join(' ')}]`); if (v === chinh && matR) matAi.set(v, matR); cuTruoc2 = cuTruoc; cuTruoc = c; vTruoc = v;
    });
    const ra: string[] = []; for (let i = 0; i <= tu.length; i++) { const x = co.get(i); if (x) ra.push(x); if (i < tu.length) ra.push(tu[i]); }
    return `${m[1]}${cx ? ` (${cx})` : ''}: ${ra.join(' ')}`;
  }).join('\n');
}
/** Bỏ mọi cú máy, lấy lại bản chỉ có lời. */
export const boCu = (s: string) => s.replace(/\[[^\]]*\]\s*/g, '');

/** Truyện viết thường, không khuôn: đoán người, nơi chốn, chia cảnh. Làm phim không gọi AI lượt nào. */
export function tuVanXuoi(chu: string, kieu: 'doithuong' | 'dautron', ten = ''): string {
  if (/^\s*CẢNH\s/imu.test(chu)) return chu; const dong = chu.replace(/\r/g, '').split('\n').map(x => x.trim()).filter(Boolean), nguoi = new Map<string, string>(), ma = (t: string) => { let k = sach(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '').slice(0, 8) || 'vai'; if (!/^[a-z]/.test(k) || k === 'dan') k = 'v' + k; return k; };
  let tua = ten; const loi: { ai: string; cx: string; cau: string }[] = [];
  dong.forEach((d, i) => {
    const t = d.match(/^TÊN\s*:\s*(.+)/iu); if (t) { tua = t[1]; return; } if (i === 0 && !tua && d.length < 80 && !/[.!?:]$/.test(d) && dong.length > 1) { tua = d; return; }
    const n = d.match(/^([\p{Lu}][\p{L}\s]{0,18}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)/u); if (n && !/^(Lời dẫn|Người dẫn|Dẫn)/i.test(n[1])) { const k = ma(n[1]); nguoi.set(k, n[1].trim()); loi.push({ ai: k, cx: n[2] ?? '', cau: n[3] }); return; }
    const than = n ? n[3] : d; for (const c of than.match(/[^.!?…]+[.!?…]*["”]?/g) ?? [than]) if (c.trim()) loi.push({ ai: 'dan', cx: '', cau: c.trim() });
  });
  const nu = /(^|\s)(chị|vợ|cô|bà|mẹ|gái|chồng mình|chồng tôi)(\s|$)/i.test(chu), chinh = kieu === 'dautron' ? ['ban1', 'Bạn'] : ['minh', 'Mình'];
  const ra = [`TÊN: ${tua || loi[0]?.cau.slice(0, 60) || 'Phim 3D'}`, `VAI ${chinh[0]} | ${chinh[1]} | ${nu ? 'nữ' : 'nam'}, 32 tuổi | tóc=${nu ? 'bob' : 'ngan'}`, ...[...nguoi].map(([k, t]) => { const g = /^(chị|cô|bà|mẹ|vợ|em gái|dì)/i.test(t) || (!/^(anh|chú|ông|bố|chồng|bác)/i.test(t) && !nu); return `VAI ${k} | ${t} | ${g ? 'nữ' : 'nam'}, ${/^(ông|bà|cụ|mẹ|bố)/i.test(t) ? 60 : 35} tuổi`; })];
  let bc = '', dem = 0; const luan = kieu === 'dautron' ? ['pho', 'phongkhach', 'vanphong', 'cauc'] : ['phongkhach', 'shop', 'pho', 'bep']; let vong = 0;
  for (const l of loi) { const n = noiTuChu(l.cau); if (!bc || (n && n !== bc && dem >= 1) || dem >= 5) { const moi = n && n !== bc ? n : luan[vong++ % luan.length]; if (moi !== bc || dem >= 5) { bc = moi; const gio = /(^|\s)(đêm|tối|khuya)(?!\p{L})/iu.test(l.cau) ? ' dem' : /(^|\s)sáng(?!\p{L})/iu.test(l.cau) ? ' sang' : /chiều/i.test(l.cau) ? ' hoanghon' : '', mua = /(^|\s)mưa(?!\p{L})/iu.test(l.cau) ? ' mua' : /lá rơi|gió thổi/i.test(l.cau) ? ' larung' : /tuyết/i.test(l.cau) ? ' tuyet' : /sương mù/i.test(l.cau) ? ' suong' : ''; ra.push(`CẢNH ${bc}${gio}${mua} | ${chinh[0]}`); dem = 0; } } dem++; ra.push(`${l.ai}${l.cx ? ` (${l.cx})` : ''}: ${l.cau}`); }
  return ra.join('\n');
}
/** Sửa theo dòng: "12| dòng mới", "12| XÓA", "12+| dòng chèn sau dòng 12". Nhờ vậy AI chỉ viết lại chỗ hỏng. */
export function apVa(kb: string, va: string): { kb: string; so: number } {
  const dong = kb.split('\n'), thay = new Map<number, string | null>(), chen = new Map<number, string[]>(); let so = 0, cuoi = 0, laChen = false;
  for (const d of va.replace(/```\w*/g, '').split('\n')) { const m = d.match(/^\s*(\d+)\s*(\+?)\s*\|\s?(.*)$/); if (!m) { if (cuoi && /^(CẢNH|[a-z][a-z0-9]*\s*(\([^)]*\))?\s*:)/u.test(d.trim())) { chen.set(cuoi, [...(chen.get(cuoi) ?? []), d.trim()]); so++; } continue; } const n = Number(m[1]); if (n < 1 || n > dong.length) continue; cuoi = n; laChen = m[2] === '+'; const s = m[3].trim(); if (!s) continue; so++; if (laChen) chen.set(n, [...(chen.get(n) ?? []), s]); else thay.set(n, /^XÓA$/iu.test(s) ? null : s); }
  return { kb: dong.flatMap((d, i) => { const t = thay.get(i + 1), c = chen.get(i + 1) ?? []; return [...(t === null ? [] : [t ?? d]), ...c]; }).join('\n'), so };
}
export const danhSo = (kb: string) => kb.split('\n').map((d, i) => `${i + 1}| ${d}`).join('\n');
void TEN_BC3_MA; void TEN_CU; void TEN_VAT_3D_MA;
