// Bộ chạy phim dài. Mỗi dự án một thư mục du-lieu/phim-dai/<mã>: du-an.json (kịch bản, trạng thái), phim.json (bản dựng), anh/ (ảnh cảnh), doan/ (đoạn hình đã quay).
// Tiết kiệm token: dàn ý một lần, viết từng chương với phần đầu giống hệt nhau để dùng lại bộ nhớ đệm, giám khảo chỉ nêu cảnh hỏng, chỉ cảnh hỏng được viết lại.
// Không tự đăng lên đâu cả.
import { createHash } from 'node:crypto';
import { existsSync, promises as fs, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { goiAI, HO_SO, rutJson } from '../ai';
import { bangSuKien, HE_THONG_SU_KIEN, loiNhacSuKien } from '../ai-day-chuyen';
import { locSuKien, NGUONG_KB, tongDiem, type Diem } from '../day-chuyen';
import { KHO, TEN_KIEU_NV } from '../kho';
import { apLenh } from '../ops';
import { bangMau, chiaKhung, congTok, demDuyet, docGon, dungPhimDai, khoangChuong, KIEU_DAI, quaCong, soatMay, tokRong, TRAM_DAI, vaCanh, vietGon, type CanhDai, type Chuong, type DuAnDai, type KieuDai } from '../phim-dai';
import { DienVien, tongGiay, type TDienVien, type TPhim } from '../schema';
import { modelCua } from './cau-hinh';
import { THAM_SO_QUAY, timChrome } from './chrome';
import { dsDongCo, longTieng } from './giong';
import { traCuu } from './tra-cuu';
import { napBoiCanh } from './ve-boi-canh';
import { napKhoVe } from './ve-do-vat';
import { ghepDoan } from './xuat';

export const THU_MUC_PD = path.join(process.cwd(), 'du-lieu', 'phim-dai');
export const maHopLe = (s: unknown): s is string => typeof s === 'string' && /^d[a-z0-9]{6,20}$/.test(s);
const G = ((globalThis as unknown as { __takiPD?: { da: Map<string, DuAnDai>; chay: Set<string>; huy: Set<string>; nap: boolean } }).__takiPD ??= { da: new Map(), chay: new Set(), huy: new Set(), nap: false });
const thuMuc = (id: string) => path.join(THU_MUC_PD, id);
const hang = new Map<string, Promise<void>>();
function luu(d: DuAnDai): Promise<void> {
  const chu = JSON.stringify(d, null, 1), ghi = async () => { await fs.mkdir(thuMuc(d.id), { recursive: true }); const f = path.join(thuMuc(d.id), 'du-an.json'); await fs.writeFile(f + '.tam', chu); await fs.rename(f + '.tam', f); };
  const p = (hang.get(d.id) ?? Promise.resolve()).then(ghi, ghi); hang.set(d.id, p.catch(() => {})); return p;
}
function nap() {
  if (G.nap) return; G.nap = true; if (!existsSync(THU_MUC_PD)) return;
  for (const id of readdirSync(THU_MUC_PD)) if (maHopLe(id)) try { const d = JSON.parse(readFileSync(path.join(thuMuc(id), 'du-an.json'), 'utf8')) as DuAnDai; if (d.tt === 'chay') { d.tt = 'loi'; d.chu = 'Xưởng tắt giữa chừng. Bấm Chạy tiếp để làm nốt từ trạm dở'; } G.da.set(id, d); } catch { /* tệp hỏng thì bỏ qua */ }
}
export const dsDuAn = (): DuAnDai[] => { nap(); return [...G.da.values()].sort((a, b) => b.tao - a.tao); };
export const layDuAn = (id: string): DuAnDai => { nap(); const d = G.da.get(id); if (!d) throw new Error('Không thấy phim dài này'); return d; };
export async function docPhim(id: string): Promise<TPhim | null> { try { return JSON.parse(await fs.readFile(path.join(thuMuc(id), 'phim.json'), 'utf8')); } catch { return null; } }
const ghiPhim = (id: string, p: TPhim) => fs.writeFile(path.join(thuMuc(id), 'phim.json'), JSON.stringify(p));
const ghi = (d: DuAnDai, chu: string) => { d.nhatKy.push({ luc: Date.now(), chu }); if (d.nhatKy.length > 200) d.nhatKy.shift(); };
const buoc = async (d: DuAnDai, tram: number, chu: string) => { if (G.huy.has(d.id)) throw new Error('Bạn đã dừng'); d.tram = tram; d.chu = chu; await luu(d); };

/** Phân vai model: dàn ý và viết dùng model Biên kịch, tra cứu dùng model rẻ hơn, chấm dùng đúng model Giám khảo. Mức nỗ lực thấp vì mỗi lần chỉ viết một chương theo dàn ý đã rõ. */
type Vai = 'dan' | 'viet' | 'nho' | 'cham';
const vai = (d: DuAnDai, v: Vai) => v === 'cham' ? { mo: modelCua('cham'), nl: 'medium' } : v === 'dan' ? { mo: modelCua('viet'), nl: 'medium' } : v === 'viet' ? (d.muc === 'tiet' ? { mo: modelCua('chung'), nl: 'low' } : { mo: modelCua('viet'), nl: 'low' }) : { mo: modelCua('chung'), nl: 'low' };
async function ai(d: DuAnDai, tram: number, v: Vai, he: string, loi: string): Promise<string> {
  if (G.huy.has(d.id)) throw new Error('Bạn đã dừng'); const { mo, nl } = vai(d, v); let co = false;
  const nhan = (t: { vao: number; nho: number; ra: number }) => { co = true; d.tok[tram] = congTok(d.tok[tram] ?? tokRong(), t); };
  const r = await goiAI(he, loi, [], mo, { noLuc: nl, nhanTok: nhan }); if (!co) nhan({ vao: 0, nho: 0, ra: 0 }); return r;
}

const LUAT_LOI = `- Tiếng Việt miền Bắc, câu ngắn đời thường, nói ra miệng được. Không gạch ngang dài, không ngoặc đơn, không ký hiệu trong lời.
- Không bịa số liệu, tên người thật, tên công ty thật, lời chứng thực. Không hứa thu nhập, không chê đối thủ đích danh, không dùng nhân vật có bản quyền hay người nổi tiếng còn sống.`;
const heDan = (d: DuAnDai) => { const k = KIEU_DAI[d.kieu], g = chiaKhung(d.phut); return `Bạn là tổng đạo diễn của xưởng phim hoạt hình. Lập DÀN Ý cho một phim dài khoảng ${d.phut} phút, kiểu "${k.ten}": ${k.mo}.
Dàn ý là bản duy nhất các biên kịch chương nhìn thấy, nên phải đủ rõ để mỗi người viết riêng mà ghép lại vẫn liền mạch.
- ${g.chuong} chương, tổng khoảng ${g.canh} cảnh. "so" là số cảnh của chương, từ 8 đến 16.
- Chương 1 mở bằng một nghịch lý cụ thể nhìn thấy được ngay trong 5 giây và gieo câu hỏi lớn của cả phim. Mỗi chương có một câu hỏi riêng, một chuyện xảy ra với nhân vật, một phát hiện mới, và kết bằng chỗ treo kéo sang chương sau. Chương cuối trả lời câu hỏi lớn và khép một chi tiết đã gieo ở chương 1.
- XƯƠNG SỐNG: một nhân vật (không phải người dẫn) phải ra MỘT quyết định khó, có hạn chót và có thứ thật để mất. Chương 1 nêu quyết định đó, các chương giữa mỗi chương làm nó khó hơn hoặc đổi hướng, chương áp chót là lúc quyết với cái giá phải trả, chương cuối là hệ quả. Nhân vật đó thay đổi thái độ ít nhất hai lần.
- Chương 1 KHÔNG được để lộ câu trả lời. Ít nhất một chương giữa lật lại điều người xem vừa tin.
- Mỗi chương chỉ một ý và một con số neo dễ nhớ; các số khác chỉ để ủng hộ số neo. Không liệt kê bảng giá, không điểm tên hàng loạt hãng. Ý giống nhau thì gộp vào một chương.
- Kết phim: một việc cụ thể người xem làm được ngay hôm nay trong vài phút, rồi mới tới câu hỏi mời bình luận.
- "y": 3 đến 5 câu ngắn: ai làm gì ở đâu, phát hiện gì, trò đùa hay vật nào lặp lại, chỗ treo cuối chương. Không viết lời thoại.
- "sk": số dòng sự kiện dành riêng cho chương này; tối đa 4 dòng một chương, chọn dòng đắt nhất, dòng thừa thì bỏ; mỗi dòng chỉ giao cho một chương.
- "bc": bối cảnh chính của chương, chọn trong kho; hai chương liền nhau khác bối cảnh.
- "dienVien": 3 đến 6 người dùng chung cả phim, người đầu tiên là người dẫn hoặc nhân vật chính. Ngoại hình khác nhau rõ, tính cách lộ ra qua cách nói (ghi trong "vai", tối đa 75 ký tự).
${LUAT_LOI}
KHO bối cảnh: ${Object.entries(KHO.boiCanh).map(([m, b]) => `${m}=${(b as { ten: string }).ten}`).join(', ')}
HỒ SƠ DIỄN VIÊN: ${HO_SO}
Chỉ trả một đối tượng JSON:
{"ten":"tên phim","dienVien":[{...}],"chuong":[{"ten":"tối đa 8 từ","y":"...","bc":"mã","so":9,"sk":[1,2]}]}`; };

/** Phần đầu dùng chung cho mọi lần viết chương và vá cảnh: giống nhau từng chữ để Claude đọc lại từ bộ nhớ đệm. */
export const heViet = (d: DuAnDai) => `Bạn là biên kịch phim hoạt hình dài, kiểu "${KIEU_DAI[d.kieu].ten}". Bạn viết cảnh theo dàn ý có sẵn. Phần mềm tự xếp bố cục, máy quay, độ dài; bạn chọn mẫu cảnh và điền chữ.
LUẬT
${LUAT_LOI}
- Mỗi cảnh 1 đến 2 câu lời, mỗi câu tối đa 16 tiếng. Bọc một từ khóa mỗi cảnh bằng dấu sao, ví dụ *lãi*.
- Lời khớp hình: cảnh có số thì lời nói đúng số đó. Không ba cảnh liền dùng cùng mẫu; xen kẽ cảnh người (đối thoại, phản ứng) với cảnh thông tin, khoảng 6 phần người 4 phần thông tin.
- Mỗi cảnh tối đa một con số trong lời, mỗi chương tối đa 3 con số khác nhau; nêu số xong phải có người phản ứng xem số đó nghĩa là gì với họ.
- Cùng một đơn vị thì mọi số phải lấy từ dòng sự kiện của đúng đơn vị đó; đổi sang số của bên khác thì lời phải nói rõ là bên khác. Số tính ra phải nêu đủ các số gốc ngay trước đó.
- Có chuyện xảy ra và có hài nhẹ từ tính cách nhân vật. Người hỏi và người đáp đúng vai, xưng hô thống nhất.
- ${d.suKien.length ? 'Mọi con số, năm, tên gọi, kết quả lấy từ BẢNG SỰ KIỆN và ghi số dòng ở "sk". Số tự đặt để minh họa thì trong lời phải có chữ "ví dụ" hoặc "giả sử".' : 'Phim không có bảng sự kiện: không nêu số liệu hay sự kiện có thật như sự thật; số minh họa phải có chữ "ví dụ".'}
KHUÔN TRẢ LỜI (chỉ các khối cảnh, không chữ nào khác)
@số mẫu|mã bối cảnh|mã người có mặt, cách nhau dấu phẩy|tên cảnh ngắn
mã người nói/cảm xúc: câu lời
td: chữ trên hình (nếu mẫu có ô td)
th: tdHinh (nếu mẫu có ô này)
- chữ của mục | giá trị ngắn tối đa 18 ký tự
vat: mã đồ vật
sk: số dòng sự kiện
Chỉ ghi dòng nào cần.
MẪU CẢNH
${bangMau()}
BỐI CẢNH: ${Object.entries(KHO.boiCanh).map(([m, b]) => `${m}=${(b as { ten: string }).ten}`).join(', ')}
ĐỒ VẬT: ${Object.entries(KHO.doVat).map(([m, b]) => `${m}=${(b as { ten: string }).ten}`).join(', ')}
PHIM: ${d.ten}
ĐOÀN: ${d.dienVien.map(x => `${x.id}=${x.ten} (${x.vai})`).join('; ')}
${d.suKien.length ? `BẢNG SỰ KIỆN\n${d.suKien.map(s => `${s.so}. ${s.t}`).join('\n')}\n` : ''}DÀN Ý
${d.chuong.map((c, i) => `Chương ${i + 1}. ${c.ten} [${c.bc}, ${c.so} cảnh${c.sk.length ? `, sự kiện ${c.sk.join(',')}` : ''}]: ${c.y}`).join('\n')}`;

/** Cùng thang và cùng vai model với giám khảo của dây chuyền 10 trạm, để cổng 85 có cùng nghĩa ở hai nơi.
 *  Đo 22/12/2026: prompt chấm không neo thang cho kịch bản Bạch Đằng 56 điểm, trong khi thang này cho 87. */
export const HE_CHAM = `Bạn là giám khảo chấm kịch bản phim hoạt hình dài nhiều chương. Chấm thật, không nể, người viết là một model khác.
Thang TAKI 100 điểm, 5 tiêu chí mỗi tiêu chí 0 đến 20:
- hook: mấy giây đầu có khiến người xem dừng lại không, có khớp nội dung phía sau không, câu hỏi lớn có giữ được tới cuối không.
- camXuc: có nhân vật, có căng thẳng, có khoảnh khắc đáng nhớ không.
- giaTri: xem xong người xem biết thêm điều gì cụ thể, đúng bảng sự kiện không.
- deHieu: mỗi cảnh một ý, câu ngắn, lời khớp hình, các chương nối mạch.
- cta: kết có câu bài học và lời mời tương tác rõ không.
THANG MỖI TIÊU CHÍ (dùng đúng thang này, để điểm các lần chấm so được với nhau)
- 18 đến 20: làm tốt, chỉ còn chỗ chỉnh câu chữ không ảnh hưởng người xem.
- 15 đến 17: có một hai chỗ người xem sẽ vấp.
- 11 đến 14: có lỗi rõ làm người xem hiểu sai, chán hoặc bỏ đi.
- 10 trở xuống: hỏng tiêu chí đó.
Trừ nặng: nói sai so với bảng sự kiện, trộn số của hai nguồn hay hai đơn vị khác nhau như thể là một, con số hiện ra không có tiền đề, câu móc không khớp chuyện, lời sáo rỗng.
GIỚI HẠN CỦA PHẦN MỀM (đừng đòi vượt): mỗi cảnh 1 đến 3 câu lời; khi sửa thì một cảnh cũ thành đúng một cảnh mới, không thêm hay bớt cảnh.
KHI CÓ GÓP Ý CŨ: chỗ nào bản này đã sửa thì không trừ điểm nữa, không đưa góp ý ngược với góp ý cũ của chính bạn.
"sua": tối đa 12 cảnh, xếp cảnh làm tăng điểm nhiều nhất lên đầu, mỗi dòng đúng một mã cảnh và cách sửa cụ thể, có câu thay thế nếu được. Một lỗi trải nhiều cảnh thì ghi mỗi cảnh một dòng.
"ketCau": một đến hai câu nêu lỗi kết cấu mà sửa từng cảnh không cứu được và cách dựng lại; không có thì để rỗng.
Chỉ trả JSON: {"hook":0,"camXuc":0,"giaTri":0,"deHieu":0,"cta":0,"ketCau":"","sua":[{"canh":"c2.3","viec":"..."}]}`;
/** Kịch bản rút gọn cho giám khảo: chỉ lời và chữ, không bố cục. */
const chuCham = (d: DuAnDai) => d.chuong.map((c, i) => `## Chương ${i + 1}: ${c.ten}\n${c.canh.map(x => `${x.id} [${x.tho.mau}] ${x.tho.loi.map(l => `${l[0]}: ${l[2].replace(/\*/g, '')}`).join(' / ')}${x.tho.muc?.length ? ` {${x.tho.muc.map(m => `${m.t}${m.v ? ' ' + m.v : ''}`).join('; ')}}` : ''}`).join('\n')}`).join('\n');

const HE_CAU_TIM = `Bạn là agent Tra cứu. Từ đề tài phim, nghĩ 5 câu tìm kiếm Google tiếng Việt, mỗi câu 4 đến 9 từ, mỗi câu nhắm một góc khác nhau của đúng đề tài: con số chi phí, ai trả, cơ chế vận hành, chính sách hoặc quy định, thay đổi gần đây. Dùng từ khóa người trong ngành hay viết. Chỉ trả JSON: {"cau":["..."]}`;
/** Agent hay viết phần vai dài quá khung: cắt cho vừa, đừng bỏ cả nhân vật. */
export function chuanVai(x: unknown): unknown { if (!x || typeof x !== 'object') return x; const o = { ...(x as Record<string, unknown>) }; for (const [k, n] of [['vai', 80], ['ten', 40], ['mo', 200]] as const) if (typeof o[k] === 'string' && (o[k] as string).length > n) { const s = (o[k] as string).slice(0, n + 1), c = Math.max(s.lastIndexOf('. '), s.lastIndexOf(', '), s.lastIndexOf(' ')); o[k] = s.slice(0, c > n / 2 ? c : n).replace(/[.,;:\s]+$/, ''); } return o; }

// ---------- Các trạm ----------
async function tramTraCuu(d: DuAnDai) {
  if (!KIEU_DAI[d.kieu].traCuu) { ghi(d, 'Phim hư cấu, bỏ qua tra cứu'); return; }
  if (d.suKien.length) return;
  await buoc(d, 0, 'Đang tìm nguồn trên mạng');
  let cau: string[] = []; try { const o = rutJson(await ai(d, 0, 'nho', HE_CAU_TIM, d.deTai)) as { cau?: unknown[] }; cau = (o.cau ?? []).map(String).map(s => s.trim().slice(0, 90)).filter(Boolean).slice(0, 6); } catch (e) { if (G.huy.has(d.id)) throw e; ghi(d, 'Chưa nghĩ được câu tìm riêng, dùng đề tài'); }
  const { nguon, ghi: g } = await traCuu(cau.length ? cau : [d.deTai, `${d.deTai} số liệu`, `${d.deTai} nguyên nhân`], 8, 5000); g.forEach(x => ghi(d, x));
  if (nguon.length < 2) throw new Error(`Chỉ tìm được ${nguon.length} trang nguồn, cần ít nhất 2. Kiểm tra máy tìm SearXNG ở cổng 8890, hoặc đổi đề tài cụ thể hơn`);
  await buoc(d, 0, `Agent đọc ${nguon.length} trang nguồn`);
  const r = rutJson(await ai(d, 0, 'nho', HE_THONG_SU_KIEN.replace('Lấy 12 đến 25 dòng, ưu tiên điều cần để kể một phim ngắn', 'Lấy 25 đến 40 dòng, đủ chất liệu cho một phim dài nhiều chương. Văn bản nào lạc đề thì bỏ hẳn, chỉ lấy điều trực tiếp trả lời đề tài; thà ít dòng mà trúng'), loiNhacSuKien(d.deTai, nguon))) as { suKien?: { t?: unknown; nguon?: unknown }[] };
  const { giu, loai } = locSuKien(r.suKien ?? [], nguon); if (giu.length < 5) throw new Error(`Chỉ còn ${giu.length} dòng sự kiện có nguồn, cần ít nhất 5`);
  d.suKien = giu; d.nguon = nguon.map(n => ({ so: n.so, ten: n.ten, mien: n.mien, url: n.url })); ghi(d, `Bảng sự kiện ${giu.length} dòng, loại ${loai.length} dòng không khớp nguồn`);
}
async function tramDan(d: DuAnDai) {
  if (d.chuong.length) return; await buoc(d, 1, 'Tổng đạo diễn lập dàn ý và đoàn vai'); const g = chiaKhung(d.phut); let loi = '';
  for (let lan = 0; lan < 2; lan++) {
    const o = rutJson(await ai(d, 1, 'dan', heDan(d), `ĐỀ TÀI: ${d.deTai}\n${d.dienVien.length ? `ĐOÀN CÓ SẴN (dùng lại đúng mã, thêm người mới nếu thật cần): ${d.dienVien.map(x => `${x.id}=${x.ten} (${x.vai})`).join('; ')}\n` : ''}${d.suKien.length ? `BẢNG SỰ KIỆN:\n${bangSuKien(d.suKien, d.nguon.map(n => ({ ...n, doan: '' })))}` : ''}${d.ketCau ? `\n\nDÀN Ý TRƯỚC BỊ GIÁM KHẢO CHÊ, dựng lại để hết lỗi này: ${d.ketCau}` : ''}${loi ? `\n\nBẢN TRƯỚC HỎNG: ${loi}` : ''}`)) as { ten?: string; dienVien?: unknown[]; chuong?: Record<string, unknown>[] };
    const bo: string[] = [], dv: TDienVien[] = [...d.dienVien]; for (const x of o.dienVien ?? []) { const k = DienVien.safeParse(chuanVai(x)); if (!k.success) bo.push(`${String((x as { ten?: unknown })?.ten ?? '?')}: ${k.error.issues[0].path.join('.')} ${k.error.issues[0].message}`); if (k.success && !dv.some(z => z.id === k.data.id)) dv.push(k.data); else if (!k.success) ghi(d, `Bỏ một diễn viên sai hồ sơ: ${k.error.issues[0].message}`); }
    const ch: Chuong[] = (o.chuong ?? []).filter(c => c?.ten && c?.y).slice(0, 14).map(c => ({ ten: String(c.ten).slice(0, 60), y: String(c.y).slice(0, 900), bc: KHO.boiCanh[String(c.bc)] ? String(c.bc) : 'studio', so: Math.max(4, Math.min(16, Number(c.so) || 9)), sk: (Array.isArray(c.sk) ? c.sk : []).map(Number).filter(n => d.suKien.some(s => s.so === n)).slice(0, 4), canh: [] }));
    // Vai bị loại mà dàn ý vẫn nhắc tới thì chương sau viết ra người không có mặt: làm lại một lần.
    if (dv.length >= 2 && ch.length >= 3 && !(bo.length && lan === 0)) {
      // Agent hay chia thiếu số cảnh: co giãn về đúng độ dài bạn đặt.
      const tong = ch.reduce((a, c) => a + c.so, 0), ti = g.canh / tong; if (Math.abs(ti - 1) > 0.12) ch.forEach(c => { c.so = Math.max(4, Math.min(16, Math.round(c.so * ti))); });
      d.ten = String(o.ten ?? d.deTai).slice(0, 110); d.dienVien = dv.slice(0, 12); d.chuong = ch; ghi(d, `Dàn ý "${d.ten}": ${ch.length} chương, ${ch.reduce((a, c) => a + c.so, 0)} cảnh, ${d.dienVien.length} vai`); d.choDan = d.duyetDan; return;
    }
    loi = bo.length ? `hồ sơ diễn viên sai: ${bo.join('; ')}` : `cần ít nhất 2 diễn viên đúng hồ sơ (có ${dv.length}) và 3 chương (có ${ch.length})`;
  }
  throw new Error('Dàn ý chưa hợp lệ: ' + loi);
}
async function vietChuong(d: DuAnDai, he: string, i: number) {
  const ch = d.chuong[i]; if (ch.canh.length) return; const truoc = d.chuong[i - 1]?.canh.slice(-2).map(c => c.tho.loi.map(l => `${l[0]}: ${l[2]}`).join(' ')).join(' '); let loi = '';
  for (let lan = 0; lan < 2; lan++) {
    const { canh, hong } = docGon(await ai(d, 2, 'viet', he, `Viết CHƯƠNG ${i + 1} "${ch.ten}", đúng ${ch.so} cảnh.${truoc ? ` Chương trước vừa kết bằng: "${truoc}". Nối tiếp tự nhiên.` : i ? ' Vào thẳng chuyện của chương, không chào lại.' : ' Cảnh 1 chỉ một câu tối đa 12 tiếng, hình phải thấy ngay nghịch lý.'}${i === d.chuong.length - 1 ? ' Đây là chương cuối: cảnh cuối dùng mẫu Cảnh kết, có một câu hỏi mời người xem bình luận.' : ' Không chào kết, chưa tới cuối phim.'}${loi}`));
    hong.forEach(h => ghi(d, `Chương ${i + 1} bỏ một cảnh hỏng: ${h}`));
    if (canh.length >= Math.ceil(ch.so * 0.6)) { ch.canh = canh.slice(0, ch.so + 3).map((c, k): CanhDai => ({ id: `c${i + 1}.${k + 1}`, tho: c.tho, tt: 'moi', lan: 1 })); await luu(d); return; }
    loi = ` Bản trước chỉ đọc được ${canh.length} cảnh, viết lại đúng khuôn.`;
  }
  throw new Error(`Chương ${i + 1} chưa viết được đủ cảnh`);
}
async function tramViet(d: DuAnDai) {
  const he = heViet(d), dem = () => d.chuong.filter(c => c.canh.length).length; await buoc(d, 2, 'Biên kịch viết chương 1');
  await vietChuong(d, he, 0); // chương 1 chạy trước để nạp bộ nhớ đệm, các chương sau đọc lại phần đầu với giá rẻ
  const con = d.chuong.map((_, i) => i).filter(i => !d.chuong[i].canh.length); let loi: Error | null = null;
  await Promise.all([0, 1, 2].map(async () => { while (con.length && !loi) { const i = con.shift()!; try { await vietChuong(d, he, i); await buoc(d, 2, `Đã viết ${dem()}/${d.chuong.length} chương`); } catch (e) { loi = e as Error; } } })); if (loi) throw loi;
  ghi(d, `Viết xong ${d.chuong.length} chương, ${demDuyet(d).tong} cảnh`);
}
/** Viết lại đúng các cảnh được nêu, mỗi lượt tối đa 10 cảnh. Dùng cùng vai với lúc viết để đọc lại bộ nhớ đệm; đo 22/12/2026 model nhỏ nghĩ dài hơn, tốn gấp 4 lần token. Trả mã các cảnh đã đổi. */
async function va(d: DuAnDai, viec: Map<string, string[]>, tram: number): Promise<string[]> {
  const he = heViet(d), id = [...viec.keys()], doi: string[] = [], tatCa = d.chuong.flatMap(c => c.canh);
  for (let k = 0; k < id.length; k += 10) {
    const lo = id.slice(k, k + 10).map(x => tatCa.findIndex(c => c.id === x)).filter(x => x >= 0); if (!lo.length) continue;
    const cau = (j: number) => tatCa[j]?.tho.loi.map(l => `${l[0]}: ${l[2]}`).join(' ') ?? '(không có)';
    const r = docGon(await ai(d, tram, 'viet', he, `VÁ CẢNH. Chỉ viết lại ${lo.length} cảnh dưới đây, mỗi cảnh cũ thay bằng đúng một cảnh mới. Dòng đầu mỗi khối ghi thêm mã cảnh: @mã cảnh|số mẫu|bối cảnh|người|tên.\n\n${lo.map(j => `${vietGon(tatCa[j].tho, tatCa[j].id)}\n(cảnh trước: ${cau(j - 1)})\n(cảnh sau: ${cau(j + 1)})\nCẦN SỬA: ${viec.get(tatCa[j].id)!.join('; ')}`).join('\n\n')}`), true);
    r.hong.forEach(h => ghi(d, `Vá hỏng ${h}`)); doi.push(...vaCanh(d, r.canh, new Set(lo.map(j => tatCa[j].id))));
  }
  return doi;
}
/** Một lượt chấm: điểm và các cảnh cần sửa (máy bắt + giám khảo nêu). Cảnh bạn đã ưng không bao giờ vào danh sách. */
async function cham(d: DuAnDai, tram: number): Promise<Map<string, string[]>> {
  const may = soatMay(d), viec = new Map([...may].map(([k, v]) => [k, [...v]])), r = rutJson(await ai(d, tram, 'cham', HE_CHAM, `${d.suKien.length ? `BẢNG SỰ KIỆN:\n${d.suKien.map(x => `${x.so}. ${x.t}`).join('\n')}\n\n` : ''}${d.gopYCu?.length ? `GÓP Ý BẠN ĐÃ ĐƯA CHO BẢN TRƯỚC:\n${d.gopYCu.map(g => `- ${g}`).join('\n')}\n\n` : ''}KỊCH BẢN:\n${chuCham(d)}`)) as Partial<Diem> & { ketCau?: string; sua?: { canh?: string; viec?: string }[] };
  d.diem = tongDiem(r); d.ketCau = String(r.ketCau ?? '').slice(0, 600) || undefined; ghi(d, `Móc ${r.hook}, cảm xúc ${r.camXuc}, giá trị ${r.giaTri}, dễ hiểu ${r.deHieu}, kết ${r.cta}`); const co = new Set(d.chuong.flatMap(c => c.canh).filter(c => c.tt !== 'ung').map(c => c.id));
  for (const s of (r.sua ?? []).slice(0, 12)) if (s.canh && s.viec && co.has(s.canh)) viec.set(s.canh, [...(viec.get(s.canh) ?? []), String(s.viec).slice(0, 300)]);
  for (const k of viec.keys()) if (!co.has(k)) viec.delete(k);
  return viec;
}
/** Chấm, vá đúng cảnh bị nêu, chấm lại; tối đa 2 vòng vá. Giữ bản điểm cao nhất, vì vá đôi khi làm kém đi. */
async function tramSoat(d: DuAnDai) {
  let tot: { diem: number; chuong: Chuong[] } | null = null;
  for (let vong = 0; ; vong++) {
    await buoc(d, 3, vong ? `Giám khảo chấm lại sau lần vá ${vong}` : 'Máy soát từng cảnh, giám khảo đọc cả phim');
    const viec = await cham(d, 3), tong = demDuyet(d).tong; ghi(d, `Lượt chấm ${vong + 1}: ${d.diem}/100, ${viec.size} cảnh cần sửa`);
    // Vá mà điểm không lên là lỗi kết cấu: dừng, đừng đốt thêm token vào từng cảnh.
    const hetTac = !!tot && d.diem! <= tot.diem; if (!tot || d.diem! > tot.diem) tot = { diem: d.diem!, chuong: structuredClone(d.chuong) };
    if (d.diem! >= NGUONG_KB || vong >= 2 || !viec.size || hetTac) { if (hetTac) ghi(d, 'Vá thêm không lên điểm, lỗi nằm ở dàn ý'); break; }
    // Nhớ góp ý cũ như dây chuyền 10 trạm. Đo 22/12/2026: cùng kịch bản, chấm không nhớ thấp hơn 10 đến 15 điểm, kể cả với các tập đã qua cổng.
    d.gopYCu = [...(d.gopYCu ?? []), ...[...viec].map(([k, v]) => `${k}: ${v.join('; ')}`)].slice(-40);
    await buoc(d, 3, `Vá ${viec.size} trên ${tong} cảnh`); const doi = await va(d, viec, 3); ghi(d, `Đã vá ${doi.length} cảnh, ${tong - doi.length} cảnh giữ nguyên`); if (!doi.length) break;
  }
  if (tot && tot.diem > d.diem!) { d.chuong = tot.chuong; d.diem = tot.diem; ghi(d, `Quay về bản ${tot.diem} điểm`); }
  gan(d);
}
/** Gắn cảnh báo máy soát còn lại lên từng cảnh để bạn thấy khi duyệt. */
const gan = (d: DuAnDai) => { const m = soatMay(d); for (const c of d.chuong.flatMap(x => x.canh)) { const w = m.get(c.id); if (w) c.canhBao = w; else delete c.canhBao; } };

async function tramDung(d: DuAnDai) {
  await buoc(d, 4, 'Dựng hình và chụp ảnh từng cảnh'); napKhoVe(); napBoiCanh(); const { kq } = dungPhimDai(d, await docPhim(d.id)); if (!kq.ok) throw new Error('Không dựng được phim: ' + kq.loi.slice(0, 3).join('; '));
  await ghiPhim(d.id, kq.phim); d.dai = Math.round(tongGiay(kq.phim)); await chup(d);
}
export async function moTrang<T>(id: string, viec: (t: import('playwright-core').Page) => Promise<T>, tien?: (k: number, chu: string) => void, goc = 'phim-dai'): Promise<T> {
  const exe = timChrome(); if (!exe) throw new Error('Không tìm thấy trình duyệt không giao diện để dựng hình'); const { chromium } = await import('playwright-core'), tr = await chromium.launch({ executablePath: exe, headless: true, args: THAM_SO_QUAY });
  try { const t = await tr.newPage({ viewport: { width: 800, height: 600 } }); t.on('console', m => { const g = /^TIEN (\S+) (.*)$/.exec(m.text()); if (g) tien?.(Number(g[1]), g[2]); });
    await t.goto(`http://localhost:${process.env.PORT || 4200}/may-quay-dai?id=${id}&goc=${goc}`, { timeout: 180000 }); await t.waitForFunction('window.SAN_SANG || window.LOI', null, { timeout: 180000 }); const loi = await t.evaluate('window.LOI'); if (loi) throw new Error(String(loi)); return await viec(t);
  } finally { await tr.close().catch(() => {}); }
}
export const bam = (o: unknown) => createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 16);
/** Chung cho mọi cảnh: phong cách, đoàn vai. Đổi thì mọi ảnh và đoạn phải quay lại. */
export const chungCua = (p: TPhim) => { const { canh: _c, ten: _t, nhac: _n, amNhac: _a, ...con } = p; void _c; void _t; void _n; void _a; return con; };
/** Tên ảnh theo dấu vân của cảnh: cảnh không đổi thì dùng lại ảnh cũ. */
export function anhCua(p: TPhim, noi: string[]): Record<string, string> { const chung = bam(chungCua(p)), ra: Record<string, string> = {}; noi.forEach((id, i) => { if (!ra[id]) { const { tieng: _x, dai: _y, ...c } = p.canh[i]; void _x; void _y; ra[id] = `${bam([chung, c])}.jpg`; } }); return ra; }
async function chup(d: DuAnDai) {
  const p = (await docPhim(d.id))!, { noi } = dungPhimDai(d, p), a = anhCua(p, noi), dir = path.join(thuMuc(d.id), 'anh'); await fs.mkdir(dir, { recursive: true });
  const thieu = Object.entries(a).filter(([, f]) => !existsSync(path.join(dir, f))).map(([id, ten]) => ({ i: noi.indexOf(id), ten })); if (!thieu.length) return;
  await moTrang(d.id, t => t.evaluate(ds => (window as unknown as { chup: (x: unknown) => Promise<unknown> }).chup(ds), thieu), (k, chu) => { d.chu = chu; void k; });
}
async function tramTieng(d: DuAnDai) {
  let p = await docPhim(d.id); if (!p) throw new Error('Phim chưa dựng'); await buoc(d, 6, 'Đang lồng tiếng, câu nào đọc rồi thì dùng lại');
  if (!p.dongCo && (await dsDongCo()).find(x => x.ma === 'vieneu')?.sanSang) p = { ...p, dongCo: 'vieneu' };
  const { noi } = dungPhimDai(d, p), doan = khoangChuong(noi); let moi = 0, cau = 0;
  for (const k of doan) { await buoc(d, 6, `Lồng tiếng chương ${k.chuong} trên ${d.chuong.length}`); const r = await longTieng(p, Array.from({ length: k.den - k.tu }, (_, i) => k.tu + i).filter(i => p!.canh[i].loi.length)), kq = apLenh(p, r.lenh); if (!kq.ok) throw new Error('Ghi tiếng lỗi: ' + kq.loi.join('; ')); p = kq.phim; moi += r.soMoi; cau += r.soCau; await ghiPhim(d.id, p); }
  d.dai = Math.round(tongGiay(p)); ghi(d, `Lồng ${cau} câu, ${moi} câu đọc mới; phim dài ${d.dai} giây`);
}
/** Quay từng chương song song, chương không đổi thì dùng lại đoạn đã quay, rồi ghép với tiếng. */
async function tramXuat(d: DuAnDai) {
  const p = (await docPhim(d.id))!, { noi } = dungPhimDai(d, p), chung = bam(chungCua(p)), dir = path.join(thuMuc(d.id), 'doan'), tenDoan = (tu: number, den: number) => `${bam([chung, p.canh.slice(tu, den), p.canh[tu - 1] ?? null])}.mp4`;
  const doan = khoangChuong(noi).map(k => ({ ...k, ten: tenDoan(k.tu, k.den), k: 0 })), can = doan.filter(x => !existsSync(path.join(dir, x.ten))); await buoc(d, 7, `Quay ${can.length} trên ${doan.length} chương`); const cho = [...can]; let loi: Error | null = null;
  await Promise.all([0, 1, 2].slice(0, Math.min(3, can.length)).map(async () => { while (cho.length && !loi) { const x = cho.shift()!; try { await moTrang(d.id, t => t.evaluate(o => (window as unknown as { quayDoan: (x: unknown) => Promise<unknown> }).quayDoan(o), { tu: x.tu, den: x.den, ten: x.ten }), k => { x.k = k; if (G.huy.has(d.id)) return; d.chu = `Đang quay ${can.length} chương, xong ${Math.round(can.reduce((a, z) => a + z.k, 0) / can.length * 100)}%`; }); x.k = 1; } catch (e) { loi = e as Error; } } })); if (loi) throw loi;
  await buoc(d, 7, 'Trộn tiếng và ghép phim'); const r = await ghepDoan(doan.map(x => path.join(dir, x.ten)), quaCong(d) ? p : { ...p, ten: `Bản nháp ${p.ten}`.slice(0, 120) }); d.mp4 = r.tep; d.nhap = !quaCong(d); d.dai = Math.round(r.dai); ghi(d, `Xuất ${r.tep}: ${Math.round(r.dai)} giây, ${r.mb} MB${r.lufs !== null ? `, ${r.lufs} LUFS` : ''}; quay mới ${can.length}/${doan.length} chương`);
}

// ---------- Lệnh từ giao diện ----------
/** Chạy nền một chuỗi việc của dự án. Mỗi dự án chỉ một chuỗi một lúc. */
function chayNen(d: DuAnDai, viec: () => Promise<void>) {
  if (G.chay.has(d.id)) throw new Error('Phim này đang chạy, chờ xong hoặc bấm Dừng'); G.chay.add(d.id); G.huy.delete(d.id); d.tt = 'chay';
  void (async () => { try { await viec(); if (d.tt === 'chay') d.tt = 'cho'; } catch (e) { d.tt = 'loi'; d.chu = `${TRAM_DAI[d.tram]}: ${(e as Error).message.slice(0, 300)}`; ghi(d, d.chu); } finally { G.chay.delete(d.id); G.huy.delete(d.id); await luu(d).catch(() => {}); } })();
}
async function chayTiep(d: DuAnDai) {
  if (!d.chuong.length) { await tramTraCuu(d); await tramDan(d); }
  if (d.choDan) { d.tram = 1; d.chu = 'Dàn ý xong, chờ bạn duyệt trước khi viết'; return; }
  if (d.chuong.some(c => !c.canh.length)) await tramViet(d);
  if (d.diem === undefined) await tramSoat(d);
  await tramDung(d); d.tram = 5; d.chu = `Chờ bạn duyệt ${demDuyet(d).tong} cảnh`;
}
export interface TaoDai { deTai: string; kieu: KieuDai; phut: number; kho: DuAnDai['kho']; goi: string; kieuNV: string; muc: 'can' | 'tiet'; duyetDan: boolean; dienVien?: TDienVien[] }
export async function taoDuAn(y: TaoDai) {
  nap(); if (!y.deTai.trim()) throw new Error('Chưa có đề tài'); if (!KIEU_DAI[y.kieu]) throw new Error('Không có kiểu phim này');
  const d: DuAnDai = { ...y, id: 'd' + Date.now().toString(36), tao: Date.now(), deTai: y.deTai.trim().slice(0, 400), phut: Math.max(2, Math.min(15, y.phut || 5)), ten: y.deTai.trim().slice(0, 80), dienVien: y.dienVien ?? [], chuong: [], suKien: [], nguon: [], tt: 'chay', tram: 0, chu: 'Bắt đầu', tok: TRAM_DAI.map(tokRong), nhatKy: [] };
  G.da.set(d.id, d); chayNen(d, () => chayTiep(d)); await luu(d); return d;
}
export const tiepTuc = (id: string) => { const d = layDuAn(id); chayNen(d, async () => { if (d.tram >= 6) { if (d.tram === 6) await tramTieng(d); await tramXuat(d); d.tt = 'xong'; d.chu = 'Phim đã xuất'; } else await chayTiep(d); }); };
export const dungLai = (id: string) => { layDuAn(id); if (G.chay.has(id)) G.huy.add(id); };
export async function duyetDan(id: string, ds: { ten: string; y: string; so: number; bc: string }[]) {
  const d = layDuAn(id); if (!d.choDan) throw new Error('Dàn ý đã duyệt rồi');
  if (Array.isArray(ds)) d.chuong = ds.map((x, i) => ({ ...(d.chuong[i] ?? { sk: [], canh: [], bc: 'studio' }), ten: String(x.ten).slice(0, 60), y: String(x.y).slice(0, 900), so: Math.max(4, Math.min(16, Number(x.so) || 9)), bc: KHO.boiCanh[x.bc] ? x.bc : d.chuong[i]?.bc ?? 'studio' })); if (d.chuong.length < 1) throw new Error('Dàn ý trống');
  d.choDan = false; chayNen(d, () => chayTiep(d));
}
export async function ungCanh(id: string, ma: string[], ung = true) { const d = layDuAn(id), s = new Set(ma); for (const c of d.chuong.flatMap(x => x.canh)) if (s.has(c.id)) { c.tt = ung ? 'ung' : 'moi'; if (ung) c.gopY = undefined; } await luu(d); }
/** Ghi góp ý vào cảnh, chưa gọi AI: gom nhiều cảnh rồi gửi một lần cho đỡ tốn. */
export async function gopYCanh(id: string, ma: string, chu: string) { const d = layDuAn(id), c = d.chuong.flatMap(x => x.canh).find(x => x.id === ma); if (!c) throw new Error('Không thấy cảnh này'); c.gopY = chu.trim().slice(0, 400) || undefined; c.tt = c.gopY ? 'sua' : 'moi'; await luu(d); }
export function guiSua(id: string) {
  const d = layDuAn(id), viec = new Map(d.chuong.flatMap(x => x.canh).filter(c => c.tt === 'sua' && c.gopY).map(c => [c.id, [c.gopY!]])); if (!viec.size) throw new Error('Chưa cảnh nào có góp ý');
  chayNen(d, async () => { await buoc(d, 5, `Biên kịch sửa ${viec.size} cảnh bạn góp ý`); const doi = await va(d, viec, 5); await buoc(d, 5, 'Giám khảo chấm lại bản đã sửa'); await cham(d, 5); gan(d); await tramDung(d); d.tram = 5; d.mp4 = undefined; d.chu = `Đã sửa ${doi.length} cảnh, chờ bạn duyệt lại`; ghi(d, `Sửa theo góp ý: ${doi.join(', ')}`); });
}
/** Dựng lại dàn ý từ nguồn đã có và lời chê kết cấu của giám khảo. Bỏ cảnh cũ, giữ bảng sự kiện. */
export function lamLaiDan(id: string) { const d = layDuAn(id); if (G.chay.has(id)) throw new Error('Phim này đang chạy, chờ xong hoặc bấm Dừng'); d.chuong = []; d.dienVien = []; d.diem = undefined; d.gopYCu = undefined; d.mp4 = undefined; d.tram = 1; chayNen(d, () => chayTiep(d)); }
export function chamLai(id: string) { const d = layDuAn(id); if (!d.chuong.length || d.chuong.some(c => !c.canh.length)) throw new Error('Kịch bản chưa xong'); chayNen(d, async () => { await tramSoat(d); d.mp4 = undefined; await tramDung(d); d.tram = 5; d.chu = `Kịch bản ${d.diem}/100, chờ bạn duyệt cảnh`; }); }
/** Sửa tay lời một cảnh: không gọi AI. */
export async function suaLoi(id: string, ma: string, loi: string[]) {
  const d = layDuAn(id), c = d.chuong.flatMap(x => x.canh).find(x => x.id === ma); if (!c) throw new Error('Không thấy cảnh này'); if (G.chay.has(id)) throw new Error('Phim đang chạy');
  c.tho = { ...c.tho, loi: c.tho.loi.map((l, i) => [l[0], l[1], (loi[i] ?? '').trim().slice(0, 200) || l[2]] as [string, string, string]) }; c.lan++; c.tt = 'ung'; d.mp4 = undefined; gan(d); chayNen(d, async () => { await tramDung(d); d.tram = 5; d.chu = 'Đã sửa lời, chờ bạn duyệt tiếp'; });
}
/** Đổi tên chương: chỉ thẻ chương đó phải vẽ lại, không gọi AI. */
export function doiTenChuong(id: string, so: number, ten: string) { const d = layDuAn(id), c = d.chuong[so - 1]; if (!c || !ten.trim()) throw new Error('Tên chương trống hoặc không có chương này'); if (G.chay.has(id)) throw new Error('Phim đang chạy'); c.ten = ten.trim().slice(0, 60); d.mp4 = undefined; chayNen(d, async () => { await tramDung(d); d.tram = 5; d.chu = `Đã đổi tên chương ${so}`; }); }
/** Đổi kiểu vẽ người của phim đã viết: chỉ dựng lại hình, không gọi AI, không đổi lời. */
export function doiKieuNV(id: string, ma: string) { const d = layDuAn(id); if (!TEN_KIEU_NV[ma]) throw new Error('Không có kiểu vẽ này'); if (G.chay.has(id)) throw new Error('Phim đang chạy'); if (d.kieuNV === ma) return; if (!d.chuong.length || d.chuong.some(c => !c.canh.length)) throw new Error('Kịch bản chưa xong'); d.kieuNV = ma; d.mp4 = undefined; chayNen(d, async () => { await tramDung(d); d.tram = 5; d.chu = `Đã đổi sang kiểu ${TEN_KIEU_NV[ma]}`; }); }
export function xuatPhim(id: string) { const d = layDuAn(id); if (!d.chuong.length || d.chuong.some(c => !c.canh.length)) throw new Error('Kịch bản chưa xong'); chayNen(d, async () => { await tramDung(d); d.tram = 6; await tramTieng(d); await tramXuat(d); d.tt = 'xong'; d.chu = 'Phim đã xuất'; }); }
export async function xoaDuAn(id: string) { if (!maHopLe(id)) throw new Error('Mã không hợp lệ'); layDuAn(id); if (G.chay.has(id)) throw new Error('Phim đang chạy, bấm Dừng trước'); G.da.delete(id); await fs.rm(thuMuc(id), { recursive: true, force: true }); }
export async function chiTiet(id: string) { const d = layDuAn(id), p = await docPhim(id); let anh: Record<string, string> = {}; if (p) { const { noi } = dungPhimDai(d, p); if (noi.length === p.canh.length) anh = anhCua(p, noi); } for (const [k, f] of Object.entries(anh)) if (!existsSync(path.join(thuMuc(id), 'anh', f))) delete anh[k]; return { d, anh, dangChay: G.chay.has(id) }; }
