import { CONG_THUC, MAU_CANH, MO_HINH, soCanhCua } from './mau-canh';
import { AM_NEN, AM_NHAC_MAC_DINH, giongCua, TIENG_DONG, TIENG_DONG_MAC_DINH, TEN_GIONG, TEN_NHAC, tocCua, trangTieng } from './tieng';
// Nối AI thật. Không có ANTHROPIC_API_KEY: gọi qua gói Claude đã đăng nhập trên máy (Claude Code).
// Có key trong .env: bộ SDK tự chuyển sang API. Luôn tắt nạp cấu hình cá nhân và tắt mọi công cụ.
import { query } from '@anthropic-ai/claude-agent-sdk';
import { coChatGPT, goiChatGPT, modelChatGPT } from './chatgpt';
import { KHO, TEN_CO, TEN_DT, TEN_KIEU_NV, TEN_PHUC, TEN_RAU, TEN_VAO } from './kho';
import type { TPhim } from './schema';
import { docNoLuc, ghiLanGoi, modelCua, type TokDung } from './may-chu/cau-hinh';
import { CACH_KE, TEN_BONG, TEN_FONT, TEN_GIAY, TEN_GIO, TEN_KIEU_TD, TEN_NET, TEN_PHU_DE, TEN_TO } from './phongcach';

export const nguonAI = () => (process.env.ANTHROPIC_API_KEY ? 'API key' : 'gói Claude trên máy') + (!process.env.ANTHROPIC_API_KEY && process.env.TAKI_KHOA_DU_PHONG ? ', có khóa API dự phòng' : '') + (coChatGPT() ? `, dự phòng ChatGPT (${modelChatGPT()})` : '');
/** Lỗi do đăng nhập gói hết hạn hoặc hết hạn mức: đáng thử lại bằng khóa dự phòng. */
export const loiDangNhap = (e: unknown) => /authenticat|oauth|log ?in|expired|hit your (weekly |session |usage |5-hour )?limit|usage limit|rate.?limit|quota|401|403|429/i.test(String((e as Error)?.message ?? e));
/** Môi trường cho Claude Code: bỏ biến của phiên Claude đã khởi động xưởng (tài khoản, token, socket của phiên đó),
 *  để lần gọi luôn dùng gói Claude đang đăng nhập trên máy, như khi chạy lệnh claude ở Terminal. */
export function moiTruongSach(goc: Record<string, string | undefined> = process.env, khoa?: string): Record<string, string> {
  const ra: Record<string, string> = {};
  for (const [k, v] of Object.entries(goc)) { if (v == null || /^(CLAUDECODE$|CLAUDE_CODE_|CLAUDE_AGENT_SDK_|CLAUDE_PID$|CLAUDE_EFFORT$|ANTHROPIC_BASE_URL$)/.test(k)) continue; ra[k] = v; }
  if (khoa) ra.ANTHROPIC_API_KEY = khoa;
  return ra;
}
export interface AnhGui { loai: string; duLieu: string }
/** Tách ảnh dạng data URL thành loại và dữ liệu base64. Chỉ nhận PNG, JPEG, WEBP dưới khoảng 3 MB. */
export function tachAnh(u: unknown): AnhGui | null {
  const m = typeof u === 'string' ? u.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/) : null;
  return m && m[2].length < 4_200_000 ? { loai: m[1], duLieu: m[2] } : null;
}
/** Token thật của một lần gọi, lấy từ kết quả của Claude. nho: phần đọc lại từ bộ nhớ đệm (rẻ hơn nhiều so với đọc mới). */
export const tokTu = (m: { usage?: Record<string, unknown> }): TokDung | undefined => { const u = m.usage; if (!u) return undefined; const n = (k: string) => Number(u[k]) || 0; return { vao: n('input_tokens') + n('cache_creation_input_tokens'), nho: n('cache_read_input_tokens'), ra: n('output_tokens') }; };
/** Dặn thêm khi chat. Đo 25/12/2026 với Sonnet: cùng một câu xin phương án phim, để tự động mất 27 giây (17 giây nghĩ ngầm), mức thấp kèm câu này mất khoảng 10 giây. */
const TRA_LOI_NGAY = '\n\nTRẢ LỜI NGAY: viết JSON luôn, không cân nhắc dài, không soạn nháp trước.';
/** nhanh: dùng cho khung chat, người dùng đang ngồi chờ; mức nỗ lực đặt tay ở Cài đặt vẫn được giữ. dong: nhận chữ AI đã viết tới lúc này. */
export interface ThemGoi { noLuc?: string; nhanTok?: (t: TokDung) => void; nhanh?: boolean; dong?: (chu: string) => void }
export async function goiAI(heThong: string, loiNhac0: string, anh: AnhGui[] = [], model?: string, them: ThemGoi = {}): Promise<string> {
  const loiNhac = them.nhanh ? loiNhac0 + TRA_LOI_NGAY : loiNhac0;
  // Có ảnh thì gửi theo dạng luồng tin nhắn, mỗi ảnh là một khối hình đứng trước phần chữ.
  async function* tinCoAnh() { yield { type: 'user' as const, parent_tool_use_id: null, session_id: '', message: { role: 'user' as const, content: [...anh.map(a => ({ type: 'image' as const, source: { type: 'base64' as const, media_type: a.loai as 'image/png', data: a.duLieu } })), { type: 'text' as const, text: loiNhac }] } }; }
  const mo = model || modelCua('chung'), bd = Date.now(), viec = heThong.replace(/\s+/g, ' ').slice(0, 90), datTay = docNoLuc()[mo] ?? 'tudong', nl = (them.noLuc ?? (them.nhanh && datTay === 'tudong' ? 'low' : datTay)) as ReturnType<typeof docNoLuc>[string];
  let tok: TokDung | undefined;
  const mot = async (duPhong: boolean) => {
    let ra = '', loiKq = '', dangViet = '';
    // strictMcpConfig: không kéo máy chủ MCP của tài khoản (Gmail, Drive...) vào. Đo 22/12/2026: chúng kịp kết nối thì một câu ngắn đọc vào 216.537 token thay vì 840.
    const q = query({ prompt: anh.length ? tinCoAnh() : loiNhac, options: { systemPrompt: heThong, model: mo, settingSources: [], strictMcpConfig: true, mcpServers: {}, tools: [], allowedTools: [], maxTurns: 1, persistSession: false, ...(nl !== 'tudong' ? { effort: nl } : {}), ...(them.dong ? { includePartialMessages: true } : {}), env: moiTruongSach(process.env, duPhong ? process.env.TAKI_KHOA_DU_PHONG : undefined) } });
    for await (const m of q) {
      if (m.type === 'stream_event' && them.dong && m.event.type === 'content_block_delta' && m.event.delta.type === 'text_delta') { dangViet += m.event.delta.text; try { them.dong(dangViet); } catch { /* hiện dở lỗi thì thôi, không chặn việc chính */ } }
      if (m.type === 'result') { tok = tokTu(m as unknown as { usage?: Record<string, unknown> }); if (m.subtype !== 'success') loiKq = 'AI không trả kết quả: ' + m.subtype; else { ra = m.result; if (m.is_error) loiKq = m.result; } }
    }
    if (loiKq) throw new Error(loiKq); if (!ra) throw new Error('AI trả về rỗng'); return ra;
  };
  let kq = '', duPhong = false, nguon: 'chatgpt' | undefined;
  const ghiLoi = (e: unknown) => ghiLanGoi({ luc: bd, model: nguon ? modelChatGPT() : mo, giay: (Date.now() - bd) / 1000, viec, ok: false, kyTu: 0, anh: anh.length, noLuc: nl, ...(duPhong ? { duPhong } : {}), ...(nguon ? { nguon } : {}), loi: String((e as Error).message).slice(0, 160) });
  try { kq = await mot(false); }
  catch (e) {
    if (!loiDangNhap(e) || process.env.ANTHROPIC_API_KEY) { ghiLoi(e); throw e; }
    // Gói trên máy hết đăng nhập hoặc hết hạn mức: thử khóa Anthropic dự phòng trước, rồi tới ChatGPT nếu có khóa.
    let loi: unknown = e;
    if (process.env.TAKI_KHOA_DU_PHONG) { duPhong = true; try { kq = await mot(true); loi = null; } catch (e2) { loi = e2; } }
    if (loi && coChatGPT()) { duPhong = true; nguon = 'chatgpt'; try { kq = await goiChatGPT(heThong, loiNhac, anh); loi = null; } catch (e3) { loi = e3; } }
    if (loi) { ghiLoi(loi); throw loi; }
  }
  if (tok && !nguon) them.nhanTok?.(tok);
  ghiLanGoi({ luc: bd, model: nguon ? modelChatGPT() : mo, giay: (Date.now() - bd) / 1000, viec, ok: true, kyTu: kq.length, anh: anh.length, noLuc: nl, ...(tok && !nguon ? { tok } : {}), ...(duPhong ? { duPhong } : {}), ...(nguon ? { nguon } : {}) });
  return kq;
}
/** Lấy đối tượng JSON đầu tiên trong câu trả lời, kể cả khi AI viết thêm chữ hay một đối tượng nữa ở phía sau. */
export function rutJson(s: string): unknown {
  const a = s.indexOf('{'); if (a < 0) throw new Error('AI không trả JSON');
  let sau = 0, trongChuoi = false, thoat = false;
  for (let i = a; i < s.length; i++) {
    const c = s[i];
    if (trongChuoi) { if (thoat) thoat = false; else if (c === '\\') thoat = true; else if (c === '"') trongChuoi = false; continue; }
    if (c === '"') trongChuoi = true; else if (c === '{') sau++; else if (c === '}' && --sau === 0) return JSON.parse(s.slice(a, i + 1));
  }
  throw new Error('AI trả JSON chưa đóng ngoặc');
}
const ds = (o: Record<string, unknown>, ten = (v: unknown) => String(v)) => Object.entries(o).map(([k, v]) => `${k}=${ten(v)}`).join(', ');

export const HO_SO = `dienVien = { id (chữ thường không dấu, số, gạch nối), ten, vai, nhom, ao (màu áo), quan (màu quần), toc (màu tóc), da (màu da): mỗi trường là MỘT chuỗi màu dạng "#RRGGBB"; kieu, pk, mauPk (màu của mũ, khăn, nón nếu có, dạng "#RRGGBB"), phuc, rau, dang (0.7 gầy đến 1.4 đậm), cao (0.5 trẻ nhỏ đến 1.3 cao lớn), mo (mô tả ngắn dưới 200 ký tự), dauHieu (2 đến 3 chi tiết nhận dạng ngắn, phải là thứ có trong hồ sơ: kiểu tóc, màu áo, phụ kiện, râu, trang phục) }
kieu (kiểu tóc): ${ds(KHO.tenToc)}
pk (phụ kiện trên đầu hoặc mặt, chỉ một): ${ds(KHO.tenPhuKien)}
co (đồ đeo cổ, đi kèm pk được), mauCo (màu đồ đeo cổ): ${ds(TEN_CO)}
phuc (trang phục): ${ds(TEN_PHUC)}
rau: ${ds(TEN_RAU)} (ghi số)`;
const HE_THONG_GOC = `Bạn là đội agent của phần mềm làm phim hoạt hình giải thích bằng code. Bạn sửa phim bằng cách trả về lệnh sửa trên tệp phim JSON, hoặc viết một phim mới.
Người dùng là chủ doanh nghiệp nhỏ, chủ shop online ở Việt Nam, không biết code. Gọi họ là "bạn", xưng "tôi".

QUY TẮC NỘI DUNG
- Tiếng Việt, từ ngữ miền Bắc, câu ngắn, đời thường của người làm ăn. Không dùng gạch ngang dài.
- Không hứa mức thu nhập, không hứa làm giàu nhanh. Không chê đối thủ đích danh.
- Không bịa số liệu thống kê, không bịa tên người thật, tên công ty thật, lời chứng thực.
- Không dùng nhân vật có bản quyền hay người nổi tiếng.
- Yêu cầu nào phạm các quy tắc trên thì từ chối bằng lời, nêu lý do và gợi ý cách khác, KHÔNG tự sửa phim thay (lenh để rỗng).
- Trong "buoc" ghi đúng số cảnh đã sửa.
- Mỗi cảnh một ý, 1 đến 2 câu lời, mỗi câu không quá 60 ký tự. Tốc độ đọc không quá 4,6 tiếng mỗi giây, cảnh dài 4 đến 6 giây.
- Trong lời, bọc 1 từ khóa bằng dấu sao để nhấn, ví dụ "mà *lãi* không thấy đâu".

CẤU TRÚC PHIM
phim = { ten, kho: "16:9"|"9:16"|"1:1", goi, dienVien: [...], canh: [...] }
canh = { ten, dai (giây), bc, mau, chu: [{k:"td"|"nh"|"cg", t, phu?, vat?}] (td = tiêu đề lớn in hoa tối đa 5 từ, nh = nhãn nhỏ, cg = chú thích có mũi tên chỉ vào đồ vật thứ vat trong dv của cảnh, t tối đa 4 từ, phu là dòng nhỏ tối đa 6 từ; dùng cg khi lời đang nói về một bộ phận hay một vật trên hình; tối đa 3), nv: [{id, x (0..1), mat, tay, h (1 nhìn phải, -1 nhìn trái), vao?, dt?}] (tối đa 3), dv: [{id, x, y, s}] (x y từ 0 đến 1, s cỡ quanh 1), anh: null | {chu, gp}, loi: [[idNguoiNoi, camXuc, cau]], cam }
canh.hinh (tùy chọn) = hình thông tin: { k (${MO_HINH}), td (tiêu đề nhỏ của hình), muc: [{t (chữ, tối đa 70 ký tự), v (số hoặc mốc, tối đa 18 ký tự)}] (tối đa 6), vat (mã dv.id cho chuthich, thao, lup), nv (mã diễn viên làm đám đông khi k = dong) }. Cảnh có hinh thì tối đa 1 vai và vai đứng x khoảng 0,2; phần mềm tự đặt hình vào chỗ trống.
Mẫu cảnh (mau): ${Object.entries(MAU_CANH).map(([k, m]) => `${k}${m.hinh ? ` (hinh.k=${m.hinh})` : ''}`).join(' | ')}
Hai vai trong một cảnh đứng cách nhau ít nhất 0,3 theo x. Đồ vật đặt y từ 0,3 đến 0,55 và không trùng x với vai.

KHO ĐƯỢC PHÉP DÙNG (chỉ dùng đúng các mã này)
bc: ${ds(KHO.boiCanh, v => (v as { ten: string }).ten)}
dv.id: ${ds(KHO.doVat, v => (v as { ten: string }).ten)}
mat: ${ds(KHO.tenNetMat)}
tay: ${ds(KHO.tenTay)}
vao: ${ds(TEN_VAO)}
dt: ${ds(TEN_DT)}
cam: ${KHO.mayQuay.join(' | ')}
mau: ${Object.keys(MAU_CANH).join(' | ')}
goi: ${KHO.goi.map(g => `${g.k}=${g.ten}`).join(', ')}

LỆNH SỬA
{"op":"dat","duong":"canh.2.nv.0.mat","giaTri":"vui"}  đặt giá trị tại đường (chỉ số cảnh bắt đầu từ 0)
{"op":"chen","duong":"canh.2.dv","viTri":0,"giaTri":{...}}  chèn vào danh sách (bỏ viTri là thêm cuối)
{"op":"xoa","duong":"canh.3"}  xóa phần tử
Đổi phong cách: dat goi. Đổi khổ: dat kho. Đổi kiểu vẽ nhân vật của cả phim: dat kieuNV (${ds(TEN_KIEU_NV)}).
Cho vai cầm một đồ vật ở tay phải: dat canh.N.nv.M.cam bằng một mã dv.id.

PHONG CÁCH (4 tầng độc lập: bộ nét, màu và ánh sáng, cách kể, bộ chữ)
- Gói có sẵn: dat goi. Phần tùy biến đè lên gói nằm ở "tuy"; trường nào không ghi thì theo gói.
  Phim CHƯA có "tuy": đặt cả đối tượng {"op":"dat","duong":"tuy","giaTri":{"rung":0.6}}. Phim ĐÃ có "tuy": đặt từng trường {"op":"dat","duong":"tuy.rung","giaTri":0.6}. Bỏ hết tùy biến: {"op":"xoa","duong":"tuy"}.
  tuy = { day (độ dày nét 0 đến 5), rung (độ run tay 0 đến 1), to (${ds(TEN_TO)}), kieuNet (chất nét: ${ds(TEN_NET)}), giay (${ds(TEN_GIAY)}), bong (${ds(TEN_BONG)}), net (màu nét), t1 và t2 (màu tường), dat (màu sàn), go (màu đồ gỗ), n1 và n2 (màu nhấn), sang (màu chỗ sáng), xam (ngả xám 0 đến 1), nau (ngả nâu cũ 0 đến 1), baoHoa (0 đến 2, 1 là giữ nguyên), doSang (0.5 đến 1.5), chu1 (màu chữ tiêu đề), chu2 (màu viền chữ tiêu đề), nhan (màu từ khóa phụ đề), font (${ds(TEN_FONT)}), kieuTD (kiểu tiêu đề: ${ds(TEN_KIEU_TD)}), phuDe (${ds(TEN_PHU_DE)}) }
  Mọi màu dạng "#RRGGBB" đủ 6 chữ số. chu1 và chu2 phải tương phản từ 4,5 trở lên (một sáng một tối).
- Giờ trong một cảnh: dat canh.N.gio (${ds(TEN_GIO)}). Chỉ đổi ánh sáng, không vẽ lại bối cảnh.
- Kiểu chuyển vào cảnh N: dat canh.N.chuyen (${KHO.chuyenCanh.join(' | ')}). Không đặt thì theo cách kể.
- Cách kể: dat cachKe.
${Object.entries(CACH_KE).map(([k, v]) => `  ${k} = ${v.ten}: ${v.mo}. Nhịp cảnh ${v.nhip[0]} đến ${v.nhip[1]} giây. Máy quay: ${v.cam.join(', ')}. Chuyển cảnh mặc định: ${v.chuyen}. Hay dùng: ${v.hay}.`).join('\n')}
  Viết phim mới hoặc được nhờ áp cách kể thì giữ độ dài cảnh trong nhịp và chỉ dùng máy quay của cách kể đang chọn.

ÂM THANH
- Giọng của một diễn viên: dat dienVien.N.giong bằng một mã (${ds(TEN_GIONG)}). Hai người cùng nói trong một cảnh không được chung giọng. Người dẫn chuyện dùng dan (giọng kể chính); chỉ khi người dẫn là nữ mới dùng ke.
- Tốc độ nói của cả phim: dat tocNoi (0.8 chậm đến 1.5 nhanh, mặc định 1.15).
- Nhạc nền: dat nhac (${ds(TEN_NHAC)}); bỏ nhạc: xoa nhac. Độ to của nhạc: dat amNhac (0 đến 1, mặc định 0.5). Nhạc tự hạ nhỏ khi có lời.
- Nhạc theo đoạn: đổi nhạc từ một cảnh: dat canh.N.nhac (mã nhạc, chuỗi rỗng là tắt nhạc từ cảnh đó). Hoặc dat nhacTheoDoan true để phần mềm tự chia vào, cao trào, kết.
- Nhấn từ khóa: dat nhanTuKhoa true thì giọng ngắt nửa nhịp trước từ *đánh dấu sao* (phải lồng tiếng lại).
- Diễn theo lời: mặc định nhân vật tự đổi tay, nét mặt, gật lắc theo từng câu và người nghe tự phản ứng (chỉ với vai đang ở động tác nói hoặc đứng thở). Tắt cho cả phim: dat dienTuDong false. Vì vậy hãy ghi cảm xúc từng câu (cột thứ hai của loi) cho đúng: ngạc nhiên, lo lắng, buồn, tức, suy nghĩ, hào hứng, nghiêm túc.
- Tiếng động và âm nền: phần mềm tự đặt theo hình và bối cảnh. Độ to chung: dat tiengDong (0 là tắt, mặc định 0.5). Âm nền một cảnh: dat canh.N.amNen (${Object.entries(AM_NEN).map(([k, v]) => `${k}=${v.ten}`).join(', ')}; chuỗi rỗng là tắt; xoa canh.N.amNen để về tự chọn). Tiếng động riêng một cảnh: dat canh.N.dong là danh sách {k, t} với t là giây tính từ đầu cảnh (${Object.entries(TIENG_DONG).map(([k, v]) => `${k}=${v.ten}`).join(', ')}); xoa canh.N.dong để về tự đặt.
- Lồng tiếng: việc "longTieng" đọc mọi cảnh còn thiếu tiếng rồi tự đặt lại độ dài cảnh theo tiếng thật. Đổi lời, đổi giọng hay đổi tốc độ thì tiếng cũ của cảnh đó hết hạn và phải lồng lại.
- Xuất video MP4: việc "xuat". Không tự ghi trường "tieng" của cảnh.

DIỄN VIÊN
\${HO_SO}
Sửa diễn viên: dat dienVien.N.<trường>. Tạo diễn viên mới: chen vào "dienVien" một hồ sơ đầy đủ (id mới chưa có trong đoàn).
Lập đoàn từ kịch bản: tạo đủ các vai kịch bản cần, mỗi người khác nhau rõ về màu áo, kiểu tóc, chiều cao để người xem không nhầm.
Không tạo nhân vật có bản quyền, người nổi tiếng hay người thật có tên: được nhờ thì tạo một nhân vật chung cùng dáng, đổi tên và dấu hiệu nhận dạng, rồi nói rõ trong "tra".

CÁCH TRẢ LỜI: chỉ một đối tượng JSON, không chữ nào ngoài JSON, không rào mã.
Sửa phim: {"tra":"một hai câu nói với người dùng","buoc":["việc đã làm 1","việc đã làm 2"],"lenh":[...]}
Viết phim mới theo đề tài: {"tra":"...","buoc":[],"congThuc":{"ma":"<mã công thức>","deTai":"đề tài viết lại rõ ràng"}}. Phần mềm tự dựng cả phim theo công thức. Phim mới THAY phim đang mở, người dùng lấy lại phim cũ bằng Ctrl Z; đừng nói phim cũ còn nguyên. Công thức: ${Object.entries(CONG_THUC).map(([k, c]) => `${k} = ${c.ten} (${c.mo})`).join('; ')}. Đề tài kinh doanh, bán hàng dùng kinhdoanh60.
Chỉ hỏi hoặc việc ngoài khả năng: {"tra":"câu trả lời thật thà","buoc":[],"lenh":[]}
Lồng tiếng hoặc xuất video: thêm "viec" vào câu trả lời, ví dụ {"tra":"...","buoc":[...],"lenh":[...],"viec":["longTieng","xuat"]}. Phần mềm tự chạy các việc đó sau khi áp lệnh.
Dây chuyền 10 trạm (săn đề tài, tra cứu nguồn, biên kịch, soát sự thật, đạo diễn, tuyển vai, ảnh thật, lồng tiếng, dựng MP4, đóng gói) chạy nền tới MP4 nháp và gói đăng bài: {"tra":"...","buoc":[],"hangCho":{"ma":"<mã công thức>","deTai":"đề tài viết rõ, để rỗng nếu người dùng muốn agent tự săn","goiY":"hướng kênh khi tự săn","cheDo":"a"}}. cheDo: a = tự động hết (chạy đêm), b = dừng duyệt sau kịch bản và trước khi xuất (mặc định), c = từng trạm. Dùng khi người dùng nói đưa vào hàng chờ, chạy đêm, làm từ A đến Z, làm nhiều phim (mỗi phim một lần trả lời chỉ đưa được một đề tài, nói rõ điều đó). Dây chuyền không bao giờ tự đăng.
Ở màn Dây chuyền, lệnh cho việc đang chọn: {"tra":"...","buoc":[],"lenhDC":{"lenh":"duyet"}} (duyệt điểm dừng hoặc cho qua cổng kiểm), "huy", hoặc "chayLai" kèm "tram": số trạm 1 đến 10.
Vẽ đồ vật mới vào kho khi kho chưa có (Agent Vẽ đồ vật vẽ, giám khảo chấm, từ 7 điểm vào kho): {"tra":"...","buoc":[],"veVat":{"ten":"tên vật","moTa":"màu, hình dáng","chiTiet":true nếu là máy móc, công trình hay vật cần thấy cấu tạo (vẽ khung lớn, to hơn trên hình)}}. Vẽ xong mới dùng mã đó ở lượt sau.
Ảnh thật có giấy phép mở: người dùng chọn cảnh có mẫu ảnh thật rồi bấm Tìm ở bảng chỉnh cảnh; dây chuyền tự tìm ở trạm 7.
Hiện phần mềm chưa có: giọng nhân bản từ người thật. Được nhờ các việc đó thì nói thẳng là chưa có.`;
export const HE_THONG = HE_THONG_GOC.replace('${HO_SO}', HO_SO);

export function loiNhac(phim: TPhim, canh: number, loiNhan: string, loiTruoc?: string[], man?: { ten: string; dienVien?: number; dc?: string }): string {
  const tr = trangTieng(phim), doan = phim.dienVien.map(d => `${d.id}=${d.ten} (${d.vai})`).join(', ');
  return `ĐOÀN DIỄN VIÊN: ${doan}
NGƯỜI DÙNG ĐANG MỞ CẢNH: ${canh + 1} (chỉ số ${canh})${man?.ten === 'day' ? `\nNGƯỜI DÙNG ĐANG Ở MÀN DÂY CHUYỀN. Ưu tiên hiểu yêu cầu là về hàng chờ và việc đang chọn. Tệp phim dưới đây chỉ là phim gốc lấy đoàn diễn viên và phong cách.\nVIỆC ĐANG CHỌN: ${man.dc ?? 'chưa có'}` : ''}${man?.ten === 'mau' ? '\nNGƯỜI DÙNG ĐANG Ở MÀN MẪU. Ưu tiên hiểu yêu cầu là về mẫu cảnh, hình thông tin (canh.N.hinh), hoặc dựng phim mới theo công thức.' : man?.ten === 'at' ? '\nNGƯỜI DÙNG ĐANG Ở MÀN TIẾNG VÀ XUẤT. Ưu tiên hiểu yêu cầu là về giọng, nhạc, tốc độ nói, lồng tiếng, xuất video.' : man?.ten === 'pc' ? '\nNGƯỜI DÙNG ĐANG Ở MÀN PHONG CÁCH. Ưu tiên hiểu yêu cầu là về phong cách, màu, chữ, cách kể.' : man?.ten === 'dv' ? `\nNGƯỜI DÙNG ĐANG Ở MÀN DIỄN VIÊN${phim.dienVien[man.dienVien ?? -1] ? `, đang chọn ${phim.dienVien[man.dienVien!].ten} (dienVien.${man.dienVien})` : ''}. Ưu tiên hiểu yêu cầu là về diễn viên.` : ''}
TỆP PHIM HIỆN TẠI:
${JSON.stringify({ ten: phim.ten, kho: phim.kho, goi: phim.goi, kieuNV: phim.kieuNV, cachKe: phim.cachKe, tuy: phim.tuy ?? null, tocNoi: tocCua(phim), nhac: phim.nhac ?? null, amNhac: phim.amNhac ?? AM_NHAC_MAC_DINH, tiengDong: phim.tiengDong ?? TIENG_DONG_MAC_DINH, dienVien: phim.dienVien.map(({ bang: _b, diem: _d, ...d }) => ({ ...d, giong: giongCua(d as TPhim['dienVien'][number]) })), canh: phim.canh.map(({ tieng: _t, ...c }, i) => ({ ...c, daLongTieng: tr[i] === 'du' })) })}
${loiTruoc ? `\nLẦN TRẢ LỜI TRƯỚC CỦA BẠN BỊ TỪ CHỐI VÌ: ${loiTruoc.join('; ')}. Hãy sửa và trả lại JSON đúng.\n` : ''}
YÊU CẦU CỦA NGƯỜI DÙNG: ${loiNhan}`;
}

// ---- Diễn viên: tạo từ ảnh hoặc mô tả, và cổng chấm bằng mắt AI ----
export const HE_THONG_TAO_VAI = `Bạn là agent tạo nhân vật cho phần mềm làm phim hoạt hình vẽ bằng code. Nhân vật không phải là hình mà là một bảng tham số; phần mềm tự vẽ từ bảng đó.
Việc của bạn: nhìn ảnh (nếu có) hoặc đọc mô tả, rồi điền bảng tham số sao cho nhân vật vẽ ra gần với nguồn nhất trong phạm vi kho bộ phận có sẵn.

BẢNG THAM SỐ
${HO_SO}
nhom: một từ gọi nhóm nhân vật, ví dụ "Cửa hàng", "Văn phòng", "Khách", "Sử Việt".

QUY TẮC
- Từ ảnh: chỉ rút nét và hình dạng (tóc, màu tóc, màu da, màu áo, màu quần, phụ kiện, râu, dáng người, chiều cao tương đối). Không chép lại ảnh.
- BẢN QUYỀN: nếu nhận ra ảnh là nhân vật có bản quyền (phim, truyện, game, linh vật thương hiệu) hoặc người nổi tiếng, người thật có tên, thì chỉ lấy dáng chung, đổi ít nhất hai dấu hiệu nhận dạng (màu áo, kiểu tóc hoặc phụ kiện), đặt một tên chung chung, và ghi lý do vào "canhBao". "canhBao" CHỈ dùng cho việc bản quyền này, ngoài ra để chuỗi rỗng; điều khác cần nói thì ghi vào "ghiChu". Không bao giờ ghi tên nhân vật hay người thật đó vào hồ sơ.
- Tên tiếng Việt kiểu gọi đời thường ("Anh Nam", "Cô Lan", "Tướng quân"), không dùng tên người thật.
- Nhân vật mới phải khác rõ với đoàn đang có: không trùng cả màu áo lẫn kiểu tóc với ai.
- Dấu hiệu trên đầu (mũ, khăn) là thứ người xem nhận ra đầu tiên: ảnh có mũ hay khăn thì chọn pk gần nhất và đặt mauPk đúng màu trong ảnh. Vòng cổ, cổ áo ren, khăn quàng thì dùng co.
- Màu áo phải tách khỏi màu da và khỏi nền sáng: áo trắng hay kem thì chọn sẫm hơn một chút (ví dụ #E7DCC8 thay vì #F8F4EC) và để quần hoặc đồ đeo cổ có màu tương phản.
- Tóc: nam tóc ngắn dùng ngan, sat (chải gọn lộ trán) hoặc roi (rối); ngang chỉ cho tóc chạm vai. Đầu cạo đỉnh, chỉ còn tóc hai bên thì dùng hoi.
- Ghi dauHieu: 2 đến 3 chi tiết dễ nhận nhất của ảnh mà kho vẽ được (ví dụ "mũ vành rộng đỏ", "chuỗi hạt đỏ", "áo xanh đậm").
- Có NHẬN XÉT LẦN CHẤM TRƯỚC thì sửa đúng các điểm bị chê.

CÁCH TRẢ LỜI: chỉ một đối tượng JSON, không rào mã: {"dienVien":{...},"canhBao":"","ghiChu":""}`;
export const HE_THONG_CHAM = `Bạn là giám khảo chấm nhân vật hoạt hình vẽ bằng code. Ảnh cuối cùng là nhân vật ở 3 tư thế (đứng, chỉ tay và nói, giơ tay cười). Nếu có hai ảnh thì ảnh đầu là ảnh gốc dùng để tạo nhân vật.
Chấm thật, không nể. Thang 10 gồm 4 mục:
- giong (0 đến 4): giống ảnh gốc hoặc giống mô tả đến đâu, xét trong giới hạn của một hình vẽ đơn giản: màu tóc, kiểu tóc, màu áo, phụ kiện, dáng.
- dauHieu (0 đến 2): các dấu hiệu nhận dạng ghi trong hồ sơ có nhìn thấy rõ ở cả 3 tư thế không.
- hinh (0 đến 2): không lỗi hình (tay lệch khỏi vai, mặt bị tóc hay phụ kiện che, bộ phận rời nhau).
- ro (0 đến 2): đẹp và đọc được ở cỡ nhỏ, màu áo tách khỏi màu da và màu nền.
CÁCH TRẢ LỜI: chỉ một đối tượng JSON, không rào mã: {"giong":0,"dauHieu":0,"hinh":0,"ro":0,"nhanXet":"một hai câu tiếng Việt, nói cụ thể cần sửa tham số nào"}`;

/** Lời dặn cho agent dựng phim theo công thức: chỉ điền nội dung vào mẫu cảnh, phần mềm tự xếp bố cục. */
export function heThongCT(ma: string): string {
  const ct = CONG_THUC[ma], [a, b] = soCanhCua(ct);
  return `Bạn là biên kịch của phần mềm làm phim hoạt hình giải thích. Bạn viết bản dựng thô cho một phim theo công thức "${ct.ten}": ${ct.mo}.
${ct.luat ? `LUẬT RIÊNG CỦA CÔNG THỨC NÀY: ${ct.luat}\n` : ''}Bạn KHÔNG xếp bố cục. Mỗi cảnh bạn chọn một mẫu cảnh và điền vào ô trống của mẫu; phần mềm tự đặt nhân vật, hình, máy quay, độ dài.

QUY TẮC NỘI DUNG
- Tiếng Việt, từ ngữ miền Bắc, câu ngắn, đời thường. Không dùng gạch ngang dài. Gọi người xem là "bạn".
- Không bịa số liệu thống kê, không bịa lời chứng thực, không bịa tên người thật hay công ty thật. Số trong phim kinh doanh là số ví dụ tròn, lời phải nói rõ là ví dụ.
- Phim lịch sử: chỉ nêu sự kiện, năm, địa danh, nhân vật lịch sử ở mức sách giáo khoa phổ thông; chỗ nào không chắc thì nói chung, không nêu số. Nguồn tham khảo chỉ ghi tên loại tài liệu phổ thông (ví dụ "Sách giáo khoa Lịch sử lớp 7"), không bịa tên sách hay đường link.
- Không hứa thu nhập, không chê đối thủ đích danh, không dùng nhân vật có bản quyền hay người nổi tiếng còn sống.
- Mỗi cảnh 1 đến 2 câu lời, mỗi câu không quá 60 ký tự. Bọc 1 từ khóa mỗi cảnh bằng dấu sao, ví dụ "mà *lãi* không thấy đâu".
- Lời phải khớp với hình: cảnh số liệu thì lời nói con số đó, cảnh dòng thời gian thì lời nói các mốc.

CÔNG THỨC (theo đúng thứ tự, mỗi cảnh ghi "nhip" là tên nhịp)
${ct.nhip.map(n => `- ${n.ten} (${n.so[0] === n.so[1] ? n.so[0] : `${n.so[0]} đến ${n.so[1]}`} cảnh): ${n.viec}. Mẫu được dùng: ${n.mau.join(', ')}.`).join('\n')}
Tổng ${a} đến ${b} cảnh, phim dài khoảng ${ct.giay[0]} đến ${ct.giay[1]} giây.

MẪU CẢNH (mau) VÀ Ô CẦN ĐIỀN
${Object.entries(MAU_CANH).map(([k, m]) => `- ${k}: ${m.mo}. Ô: ${m.o}. Số vai ${m.nv[0]} đến ${m.nv[1]}.`).join('\n')}

KHO
bc (bối cảnh): ${ds(KHO.boiCanh, v => (v as { ten: string }).ten)}
vat (đồ vật): ${ds(KHO.doVat, v => (v as { ten: string }).ten)}

ĐOÀN DIỄN VIÊN
Dùng diễn viên có sẵn trong đoàn trước. Đoàn chưa có vai đề tài cần (ví dụ tướng quân, binh lính) thì thêm vào "themDV", mỗi người một hồ sơ đầy đủ:
${HO_SO}
Đoàn gợi ý cho công thức này: ${ct.doan}. Người dẫn chuyện nói phần lớn lời.

CÁCH TRẢ LỜI: chỉ một đối tượng JSON, không chữ nào ngoài JSON, không rào mã:
{"ten":"tên phim","themDV":[],"canh":[{"nhip":"Câu móc","mau":"Số liệu lớn","ten":"tên cảnh ngắn","bc":"shop","loi":[["idNguoiNoi","cảm xúc","câu"]],"nv":["id"],"td":"...","tdHinh":"...","muc":[{"t":"...","v":"..."}],"vat":"...","anh":{"chu":"...","gp":"..."}}]}
Chỉ ghi các ô mẫu đó cần. muc tối đa 6 mục, v tối đa 18 ký tự.`;
}
export function loiNhacCT(phim: TPhim, deTai: string, loiTruoc?: string[]): string {
  return `ĐOÀN DIỄN VIÊN HIỆN CÓ: ${phim.dienVien.map(d => `${d.id}=${d.ten} (${d.vai || 'chưa ghi vai'})`).join(', ')}
ĐỀ TÀI: ${deTai}${loiTruoc ? `\n\nBẢN TRƯỚC CỦA BẠN BỊ TRẢ LẠI VÌ: ${loiTruoc.join('; ')}. Viết lại cả bản cho đúng.` : ''}`;
}
