// Âm thanh của phim, phần thuần (chạy được cả ở trình duyệt lẫn máy chủ): hồ sơ giọng, khóa của từng câu đã lồng tiếng,
// mốc thời gian câu trong cảnh, luật xếp câu. Phần gọi động cơ giọng và ffmpeg nằm ở lib/may-chu.
import { MOC_ROI, TIENG_GAG } from './engine/canh-dien';
import type { TCanh, TDienVien, TPhim } from './schema';
import { cachKeCua } from './phongcach';
import { apDocTen } from './doc-ten';
import { tocCau, toCau } from './ba-chieu/thoai';

/** Hồ sơ giọng. cao = lệch cao độ tính theo nửa cung so với giọng gốc của động cơ, toc = hệ số nhân thêm vào tốc độ nói của phim. */
export interface HoSoGiong { ten: string; mo: string; gioi: 'nu' | 'nam' | 'tre'; cao: number; toc: number }
export const GIONG: Record<string, HoSoGiong> = {
  ke: { ten: 'Nữ điềm đạm', mo: 'người dẫn chuyện', gioi: 'nu', cao: 0, toc: 1 },
  nutre: { ten: 'Nữ trẻ sáng', mo: 'nhân viên, bạn trẻ', gioi: 'nu', cao: 2, toc: 1.04 },
  nugia: { ten: 'Nữ lớn tuổi', mo: 'cô, bác, bà', gioi: 'nu', cao: -2, toc: 0.92 },
  namtre: { ten: 'Nam trẻ', mo: 'bạn trẻ, shipper', gioi: 'nam', cao: -4, toc: 1.03 },
  namtram: { ten: 'Nam trầm ấm', mo: 'anh, chú, người dẫn chuyện nam', gioi: 'nam', cao: -6, toc: 0.97 },
  namgia: { ten: 'Nam lớn tuổi', mo: 'ông, cố vấn', gioi: 'nam', cao: -7, toc: 0.88 },
  trecon: { ten: 'Trẻ con', mo: 'bé trai, bé gái', gioi: 'tre', cao: 5, toc: 1.06 },
  // Giọng kể chính của phim (Sếp chốt 15/12/2026: VieNeu Hải Đăng). Để cuối bảng để khi tách giọng trùng không ai bị đẩy sang vai này.
  dan: { ten: 'Người dẫn chuyện', mo: 'giọng kể chính của phim', gioi: 'nam', cao: -5, toc: 1 },
};
export const TEN_GIONG: Record<string, string> = Object.fromEntries(Object.entries(GIONG).map(([k, v]) => [k, v.ten]));
export const TEN_DONG_CO: Record<string, string> = { vieneu: 'VieNeu trên máy (giọng người, miễn phí)', may: 'Giọng của máy Mac (nghe thử)', http: 'Máy chủ giọng riêng', elevenlabs: 'ElevenLabs (trả phí)' };
/** 24 giọng dựng sẵn của VieNeu-TTS v3 Turbo (chạy trên máy). Mỗi vai giọng của phim được gán một giọng ở đây; đổi được theo từng phim. */
export const VIENEU: Record<string, { mo: string; gioi: 'nam' | 'nu'; vung: string }> = {
  'Trúc Ly': { mo: 'Nữ · Bắc · Phong cách tự nhiên', gioi: 'nu', vung: 'Bắc' },
  'Thiện Minh': { mo: 'Nam · Bắc · Phong cách kể chuyện', gioi: 'nam', vung: 'Bắc' },
  'Mai Anh': { mo: 'Nữ · Bắc · Phong cách tin tức', gioi: 'nu', vung: 'Bắc' },
  'Hải Đăng': { mo: 'Nam · Bắc · Phong cách tự nhiên', gioi: 'nam', vung: 'Bắc' },
  'Thùy Dung': { mo: 'Nữ · Nam · Phong cách tin tức', gioi: 'nu', vung: 'Nam' },
  'Thiền Tâm Đức': { mo: 'Nam · Bắc · Phong cách kể chuyện', gioi: 'nam', vung: 'Bắc' },
  'Ngọc Huyền': { mo: 'Nữ · Bắc · Giọng đọc tự nhiên', gioi: 'nu', vung: 'Bắc' },
  'Quang Sơn': { mo: 'Nam · Trung · Phong cách tự nhiên', gioi: 'nam', vung: 'Trung' },
  'Ngọc Trân': { mo: 'Nữ · Trung · Phong cách tự nhiên', gioi: 'nu', vung: 'Trung' },
  'Minh Đức': { mo: 'Nam · Bắc · Phong cách tin tức', gioi: 'nam', vung: 'Bắc' },
  'Phạm Tuyên': { mo: 'Nam · Bắc · Phong cách tự nhiên', gioi: 'nam', vung: 'Bắc' },
  'Thái Sơn': { mo: 'Nam · Nam · Phong cách kể chuyện', gioi: 'nam', vung: 'Nam' },
  'Xuân Vĩnh': { mo: 'Nam · Bắc · Phong cách tự nhiên', gioi: 'nam', vung: 'Bắc' },
  'Thanh Bình': { mo: 'Nam · Bắc · Phong cách kể chuyện', gioi: 'nam', vung: 'Bắc' },
  'Ngọc Linh': { mo: 'Nữ · Bắc · Phong cách kể chuyện', gioi: 'nu', vung: 'Bắc' },
  'Đoan Trang': { mo: 'Nữ · Bắc · Phong cách tự nhiên', gioi: 'nu', vung: 'Bắc' },
  'Thục Đoan': { mo: 'Nữ · Nam · Phong cách kể chuyện', gioi: 'nu', vung: 'Nam' },
  'Minh Triết': { mo: 'Nam · Nam · Phong cách tin tức', gioi: 'nam', vung: 'Nam' },
  'Mỹ Duyên': { mo: 'Nữ · Nam · Phong cách đọc truyện', gioi: 'nu', vung: 'Nam' },
  'Quỳnh Anh': { mo: 'Nữ · Bắc · Phong cách đọc truyện', gioi: 'nu', vung: 'Bắc' },
  'Đức Trí': { mo: 'Nam · Nam · Phong cách đọc truyện', gioi: 'nam', vung: 'Nam' },
  'Kim Thanh': { mo: 'Nữ · Nam · Phong cách đọc truyện', gioi: 'nu', vung: 'Nam' },
  'Adam': { mo: 'Nam · Nam · Giọng đọc tự nhiên', gioi: 'nam', vung: 'Nam' },
  'Quốc Tuấn': { mo: 'Nam · Bắc · Phong cách tự nhiên', gioi: 'nam', vung: 'Bắc' },
};
/** Giọng VieNeu mặc định cho từng vai giọng: ưu tiên giọng Bắc. Trẻ con dùng giọng nữ rồi nâng cao độ. */
export const VIENEU_MAC_DINH: Record<string, string> = { dan: 'Hải Đăng', ke: 'Ngọc Linh', nutre: 'Trúc Ly', nugia: 'Ngọc Huyền', namtre: 'Quốc Tuấn', namtram: 'Thiện Minh', namgia: 'Thanh Bình', trecon: 'Quỳnh Anh' };
/** Mã giọng thật đưa cho động cơ: VieNeu là "vai:tên giọng" để đổi giọng gán cho vai thì tiếng cũ tự hết hạn. */
export const giongDoc = (p: TPhim, d: TDienVien) => { const g = giongCua(d); return dongCoCua(p) === 'vieneu' ? `${g}:${d.tenGiong ?? p.vieneu?.[g] ?? VIENEU_MAC_DINH[g]}` : g; };
/** Tách mã giọng thành vai giọng và tên giọng của động cơ. */
export const tachGiong = (g: string): [string, string | undefined] => { const i = g.indexOf(':'); return i < 0 ? [g, undefined] : [g.slice(0, i), g.slice(i + 1)]; };
export const NHAC: Record<string, { ten: string; tep: string; bai: string }> = {
  kinhdoanh: { ten: 'Kinh doanh, năng động', tep: 'corporate__energizing.mp3', bai: 'Energizing, Kevin MacLeod' },
  vui: { ten: 'Vui tươi', tep: 'upbeat__and-just-like-that.mp3', bai: 'And Just Like That, Bryan Teoh' },
  camhung: { ten: 'Truyền cảm hứng', tep: 'inspirational__from-page-to-practice.mp3', bai: 'From Page to Practice, Bryan Teoh' },
  nhe: { ten: 'Nhẹ nhàng', tep: 'calm__infinite-peace.mp3', bai: 'Infinite Peace, Kevin MacLeod' },
  hungtrang: { ten: 'Hùng tráng', tep: 'dramatic__honor-bound.mp3', bai: 'Honor Bound, Bryan Teoh' },
  suynghi: { ten: 'Suy ngẫm', tep: 'inspirational__adding-the-sun.mp3', bai: 'Adding the Sun, Kevin MacLeod' },
  cangthang: { ten: 'Căng thẳng', tep: 'dramatic__tension.mp3', bai: 'Tension, Komiku' },
  gapgap: { ten: 'Gấp gáp', tep: 'news__driving-concern.mp3', bai: 'Driving Concern, Kevin MacLeod' },
  bian: { ten: 'Bí ẩn', tep: 'news__goodnightmare.mp3', bai: 'Goodnightmare, Kevin MacLeod' },
  buon: { ten: 'Buồn', tep: 'emotional__at-the-end-of-hope.mp3', bai: 'At the end of hope, Emma_MA' },
  tinhcam: { ten: 'Tình cảm, tủi thân', tep: 'emotional__bittersweet.mp3', bai: 'Bittersweet, Emma_MA' },
  hoainiem: { ten: 'Hoài niệm, piano', tep: 'emotional__nostalgic-piano.mp3', bai: 'Nostalgic Piano, Rafael Krux' },
  phieuluu: { ten: 'Phiêu lưu', tep: 'inspirational__inventing-flight.mp3', bai: 'Inventing Flight, Bryan Teoh' },
  hanhphuc: { ten: 'Vỡ òa, hy vọng', tep: 'inspirational__inspiration.mp3', bai: 'Inspiration, Rafael Krux' },
};
export const TEN_NHAC: Record<string, string> = Object.fromEntries(Object.entries(NHAC).map(([k, v]) => [k, v.ten]));
export const TOC_MAC_DINH = 1.15, AM_NHAC_MAC_DINH = 0.5, DAU_CANH = 0.3, NGHI_CAU = 0.18, CUOI_CANH = 0.4, NHIP_BIEN = 20;

const khongDau = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
/** Hồ sơ giọng của một diễn viên. Trường "giong" có thể là mã hồ sơ, hoặc lời tả tự do kiểu "Nam trầm ấm": lời tả được đoán về hồ sơ gần nhất. */
export function giongCua(d: TDienVien): string {
  const g = d.giong ?? ''; if (g in GIONG) return g;
  const s = khongDau(g + ' '), tre = (d.cao ?? 1) < 0.8;
  // Người dẫn chuyện (ghi ở lời tả giọng hoặc ở vai) dùng giọng kể chính, trừ khi lời tả nói rõ là giọng nữ hay trẻ con.
  if (/(dan chuyen|ke chuyen|nguoi dan)/.test(s + ' ' + khongDau(d.vai ?? '')) && !/\b(nu|tre con|be)\b/.test(s)) return 'dan';
  if (/tre con|be trai|be gai|thieu nhi/.test(s) || (!g && tre)) return 'trecon';
  const gia = /\b(lon tuoi|gia|cu|ong|ba)\b/.test(s);
  if (/\bnam\b/.test(s)) return gia ? 'namgia' : /\b(tram|cham|am)\b/.test(s) ? 'namtram' : 'namtre';
  if (/\bnu\b/.test(s)) return gia ? 'nugia' : /\b(tre|sang|nhanh)\b/.test(s) ? 'nutre' : 'ke';
  return 'ke';
}
export const tocCua = (p: TPhim) => p.tocNoi ?? TOC_MAC_DINH;
/** Tốc độ của riêng một câu: phim bật đọc theo cảm xúc thì câu vội nhanh hơn, câu buồn chậm lại. */
export const tocLoi = (p: TPhim, l: TCanh['loi'][number]) => (p.docCam ? Math.round(tocCua(p) * tocCau(l) * 100) / 100 : tocCua(p));
export const toLoi = (p: TPhim, l: TCanh['loi'][number] | undefined) => (p.docCam && l ? toCau(l) : 1);
export const dongCoCua = (p: TPhim) => p.dongCo ?? 'may';
export const chuDoc = (cau: string) => cau.replace(/\*/g, '').replace(/\s+/g, ' ').trim();

function bam(s: string, hat: number): string { let h = hat >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, '0'); }
/** Khóa của một câu đã lồng tiếng: đổi động cơ, giọng, tốc độ hoặc lời là ra khóa khác, nên tiếng cũ tự bị coi là hết hạn. */
export const khoaTieng = (dongCo: string, giong: string, toc: number, cau: string) => { const s = `${dongCo}|${giong}|${toc.toFixed(2)}|${chuDoc(cau)}`; return bam(s, 2166136261) + bam(s, 374761393); };
/**
 * Câu đưa cho động cơ giọng. Phim bật nhanTuKhoa thì chèn một nhịp ngắt (dấu phẩy) trước từ khóa *đánh dấu sao* nằm giữa câu,
 * để giọng dừng nửa nhịp rồi mới nói từ khóa: người nghe kịp chú ý vào chữ quan trọng.
 */
export const cauDoc = (p: TPhim, cau: string) => apDocTen(p.nhanTuKhoa ? cau.replace(/(\p{L})\s+\*(?=[^*\s][^*]*\*)/gu, '$1, *') : cau, p.docTen);
export const khoaCua = (p: TPhim, c: TCanh, j: number) => { const d = p.dienVien.find(x => x.id === c.loi[j][0]) ?? p.dienVien[0]; return khoaTieng(p.ngon && p.ngon !== 'vi' ? `${dongCoCua(p)}:${p.ngon}` : dongCoCua(p), giongDoc(p, d), tocLoi(p, c.loi[j]), cauDoc(p, c.loi[j][2])); };

export type TrangTieng = 'khong' | 'chua' | 'cu' | 'du';
const nhoTrang = new WeakMap<TPhim, TrangTieng[]>();
/** Trạng thái lồng tiếng của từng cảnh: không có lời, chưa lồng, tiếng cũ (lời hoặc giọng đã đổi), đủ. */
export function trangTieng(p: TPhim): TrangTieng[] {
  let r = nhoTrang.get(p); if (r) return r;
  r = p.canh.map(c => !c.loi.length ? 'khong' : !c.tieng?.length ? 'chua' : c.tieng.length === c.loi.length && c.tieng.every((t, j) => t.k === khoaCua(p, c, j)) ? 'du' : 'cu');
  nhoTrang.set(p, r); return r;
}
export const coTieng = (p: TPhim, i: number) => trangTieng(p)[i] === 'du';

export interface MocCau { cau: number; tiLe: number; noi: boolean; mo?: number; tu?: number }
/** Tại giây lt của cảnh: đang ở câu nào, đọc được bao nhiêu phần, có ai đang nói không, miệng mở cỡ nào (0 đến 1, chỉ có khi đã lồng tiếng). */
export function mocCau(c: TCanh, lt: number, daLong: boolean): MocCau {
  const n = c.loi.length; if (!n) return { cau: 0, tiLe: 0, noi: false };
  if (!daLong || !c.tieng) { const doan = c.dai / n, cau = Math.min(n - 1, Math.max(0, Math.floor(lt / doan))); return { cau, tiLe: Math.max(0, Math.min(1, (lt - cau * doan) / doan)), noi: true }; }
  let cau = 0; for (let j = 0; j < n; j++) if (lt >= c.tieng[j].bd) cau = j;
  const t = c.tieng[cau], q = (lt - t.bd) / t.dai, noi = q >= 0 && q <= 1;
  const mo = noi ? (Number(t.bien[Math.min(t.bien.length - 1, Math.floor((lt - t.bd) * NHIP_BIEN))]) || 0) / 9 : 0;
  // Có mốc từng từ (Whisper nghe lại) thì biết chính xác đang nói từ thứ mấy; chưa có thì phụ đề ước theo tỉ lệ thời gian.
  let tu: number | undefined; if (t.tu?.length) { tu = 0; for (let j = 0; j < t.tu.length; j++) if (lt - t.bd >= t.tu[j]) tu = j; }
  return { cau, tiLe: Math.max(0, Math.min(1, q)), noi, mo, ...(tu !== undefined ? { tu } : {}) };
}
/** Xếp các câu vào cảnh: câu đầu vào sau khi chuyển cảnh xong, giữa hai câu nghỉ một nhịp, cuối cảnh nghỉ 0,4 giây. */
export function xepCau(dai: number[]): { bd: number[]; daiCanh: number } {
  const bd: number[] = []; let t = DAU_CANH;
  for (const d of dai) { bd.push(Math.round(t * 100) / 100); t += d + NGHI_CAU; }
  return { bd, daiCanh: Math.max(1.5, Math.ceil((t - NGHI_CAU + CUOI_CANH) * 10) / 10) };
}
/** Giây kết thúc câu cuối của một cảnh đã lồng tiếng. */
export const hetTieng = (c: TCanh) => (c.tieng?.length ? Math.max(...c.tieng.map(t => t.bd + t.dai)) : 0);
/** Chữ ký của bản trộn tiếng: đổi bất cứ thứ gì nghe được (câu, mốc, nhạc, độ to nhạc) là ra chữ ký khác. */
// ---------- Tiếng động và âm nền ----------
// Kho ở du-lieu/tieng-dong (do máy tự tổng hợp, giấy phép MIT của chủ dự án). am: độ to gốc của từng tiếng trước khi nhân với độ to người dùng chọn.
export const TIENG_DONG: Record<string, { ten: string; am: number }> = {
  whoosh_soft: { ten: 'Vút nhẹ (đổi cảnh)', am: 0.35 }, whoosh: { ten: 'Vút', am: 0.4 }, swoosh_up: { ten: 'Vút lên', am: 0.4 },
  pop_soft: { ten: 'Bật nhẹ', am: 0.45 }, pop: { ten: 'Bật', am: 0.45 }, ding: { ten: 'Ding', am: 0.4 }, chime_soft: { ten: 'Chuông nhẹ', am: 0.4 }, tick: { ten: 'Tích', am: 0.5 },
  cash_ching: { ten: 'Két tiền', am: 0.5 }, coin: { ten: 'Đồng xu', am: 0.45 }, impact: { ten: 'Đập', am: 0.45 }, hit_deep: { ten: 'Đập trầm', am: 0.5 }, hit_metal: { ten: 'Đập kim loại', am: 0.45 }, boom: { ten: 'Bùm', am: 0.45 },
  stinger_happy: { ten: 'Nhạc chốt vui', am: 0.4 }, stinger_sad: { ten: 'Nhạc chốt buồn', am: 0.4 }, stinger_tension: { ten: 'Nhạc căng', am: 0.4 }, stinger_mystery: { ten: 'Nhạc bí ẩn', am: 0.4 }, stinger_win: { ten: 'Nhạc chiến thắng', am: 0.4 },
  crowd_cheer: { ten: 'Đám đông reo', am: 0.4 }, crowd_ooh: { ten: 'Đám đông ồ', am: 0.4 }, paper: { ten: 'Lật giấy', am: 0.5 }, pen_scribble: { ten: 'Bút viết', am: 0.5 }, typing_1s: { ten: 'Gõ phím', am: 0.4 }, stamp: { ten: 'Đóng dấu', am: 0.5 },
  heartbeat: { ten: 'Tim đập', am: 0.5 }, clock_ticking: { ten: 'Đồng hồ', am: 0.4 }, sparkle_soft: { ten: 'Lấp lánh', am: 0.35 }, wrong_buzzer: { ten: 'Còi sai', am: 0.35 }, correct: { ten: 'Đúng rồi', am: 0.4 },
  footsteps: { ten: 'Bước chân', am: 0.45 }, door_knock: { ten: 'Gõ cửa', am: 0.5 }, phone_ring: { ten: 'Chuông điện thoại', am: 0.35 }, drum_roll: { ten: 'Trống dồn', am: 0.4 },
  boing: { ten: 'Boing, giật nảy', am: 0.34 }, sam: { ten: 'Sấm', am: 0.6 }, truot_len: { ten: 'Còi trượt lên', am: 0.13 }, truot_xuong: { ten: 'Còi trượt xuống', am: 0.13 }, xi_hoi: { ten: 'Xì hơi vì tức', am: 0.32 }, hoi_ao: { ten: 'Hơi mơ màng', am: 0.25 },
  ngay_ngu: { ten: 'Tiếng ngáy', am: 0.5 }, tinh_ting: { ten: 'Ting ting điện thoại', am: 0.4 }, man_trap: { ten: 'Chụp ảnh', am: 0.55 }, coi_xe: { ten: 'Còi xe', am: 0.14 }, nuoc_ban: { ten: 'Nước bắn', am: 0.45 }, dem_tien: { ten: 'Đếm tiền', am: 0.7 },
};
export const AM_NEN: Record<string, { ten: string; am: number }> = {
  bed_cafe: { ten: 'Quán đông khách', am: 0.5 }, bed_city: { ten: 'Phố', am: 0.5 }, bed_fire: { ten: 'Lửa tí tách', am: 0.5 }, bed_forest: { ten: 'Rừng, chim', am: 0.5 }, bed_night: { ten: 'Đêm, côn trùng', am: 0.5 },
  bed_ocean: { ten: 'Sóng nước', am: 0.45 }, bed_office: { ten: 'Văn phòng', am: 0.5 }, bed_rain_light: { ten: 'Mưa nhẹ', am: 0.45 }, bed_room_tone: { ten: 'Phòng yên', am: 0.6 }, bed_tech_hum: { ten: 'Máy móc chạy', am: 0.45 },
  bed_wind_soft: { ten: 'Gió nhẹ', am: 0.5 }, crowd_murmur: { ten: 'Đám đông rì rầm', am: 0.45 },
};
/** Âm nền theo bối cảnh; cảnh ban đêm ngoài trời chuyển sang tiếng đêm. */
const NEN_BC: Record<string, string> = { shop: 'bed_cafe', vanphong: 'bed_office', kho: 'bed_room_tone', pho: 'bed_city', studio: 'bed_tech_hum', nha: 'bed_room_tone', cho: 'bed_city', lop: 'bed_room_tone', sankhau: 'crowd_murmur', que: 'bed_wind_soft',
  song: 'bed_ocean', bien: 'bed_ocean', rung: 'bed_forest', nui: 'bed_wind_soft', ruong: 'bed_wind_soft', thanhco: 'bed_wind_soft', cungdien: 'bed_room_tone', xuong: 'bed_tech_hum', phongkham: 'bed_room_tone', cafe: 'bed_cafe', bep: 'bed_cafe', phonghop: 'bed_office' };
const NGOAI_TROI = new Set(['pho', 'cho', 'que', 'song', 'bien', 'rung', 'nui', 'ruong', 'thanhco']);
export const TIENG_DONG_MAC_DINH = 0.5;
/** Âm nền của một cảnh: người dùng đặt (chuỗi rỗng là tắt) thì theo người dùng, chưa đặt thì theo bối cảnh và giờ. */
export function amNenCua(c: Pick<TCanh, 'bc' | 'gio' | 'amNen' | 'hinh'>): string | null {
  if (c.amNen !== undefined) return c.amNen && AM_NEN[c.amNen] ? c.amNen : null;
  if (c.hinh?.k === 'dong') return 'crowd_murmur';
  if (NGOAI_TROI.has(c.bc) && c.gio === 'dem') return 'bed_night';
  return NEN_BC[c.bc] ?? null;
}
export interface MocDong { k: string; t: number; am: number }
/** Tiếng động tự đặt cho một cảnh (giây tính từ đầu cảnh), theo mẫu cảnh và hình thông tin. Tối đa 4 tiếng mỗi cảnh, để không ồn. */
export function dongTuDat(c: TCanh, i: number, chuyenMacDinh = 'Cắt thẳng'): { k: string; t: number }[] {
  const r: { k: string; t: number }[] = [], so = Math.min(5, c.hinh?.muc.length ?? 0);
  const chuyen = c.chuyen ?? chuyenMacDinh; if (i > 0 && chuyen !== 'Cắt thẳng') r.push({ k: chuyen === 'Lật trang giấy' || chuyen === 'Xé giấy' ? 'paper' : 'whoosh_soft', t: 0 });
  if (c.mau === 'Câu hỏi mở đầu' && i === 0) r.push({ k: 'stinger_mystery', t: 0.2 });
  // Cảnh đã dàn hình: tiếng theo hiệu ứng; nhạc căng chỉ còn ở cảnh nền tia tốc độ, không kêu ở mọi cảnh cận mặt.
  if (c.gag && TIENG_GAG[c.gag.k]) r.push(c.gag.k === 'roi' ? { k: 'impact', t: 0.2 + MOC_ROI } : { ...TIENG_GAG[c.gag.k] });
  if (c.co ? c.nen === 'tia' && !c.gag : c.mau === 'Cận mặt phản ứng') r.push({ k: 'stinger_tension', t: 0.25 });
  if (c.mau === 'Cảnh kết') r.push({ k: 'stinger_happy', t: Math.max(0.3, c.dai - 1.8) });
  // Cảnh mở đầu: hình hiện sớm hơn 0,3 giây (xem khung.ts), tiếng động khớp theo. Giám khảo đo 16/12/2026 đòi tiếng "ting" khi tin tới và số chạy.
  const k = c.hinh?.k, som = i === 0 ? 0.3 : 0;
  if (k === 'so') r.push(...(i === 0 ? [{ k: 'hit_deep', t: 0.1 }] : [{ k: 'tick', t: 0.4 }, { k: 'hit_deep', t: 1.25 }])); // cảnh mở đầu số đập vào ngay; cảnh giữa số chạy rồi đập khi dừng
  else if (k === 'chat') c.hinh!.muc.slice(0, 3).forEach((e, j) => r.push({ k: e.v === 'toi' || e.v === 'xem' ? 'pop_soft' : 'ding', t: Math.max(0.05, 0.4 - som + j * 0.32) }));
  else if (k === 'lai') r.push({ k: 'cash_ching', t: 0.5 });
  else if (k === 'the') r.push({ k: 'impact', t: 0.3 });
  else if (k === 'trich') r.push({ k: 'paper', t: 0.3 });
  else if (k === 'pheu' || k === 'sosanh') r.push({ k: 'swoosh_up', t: 0.4 });
  else if (k === 'bando') r.push({ k: 'whoosh', t: 0.5 });
  else if (k === 'moc' || k === 'buoc') for (let j = 0; j < so; j++) r.push({ k: 'tick', t: 0.45 + j * 0.4 });
  else if (k === 'ds' || k === 'liet' || k === 'chuthich' || k === 'thao' || k === 'lup') for (let j = 0; j < so; j++) r.push({ k: 'pop_soft', t: 0.45 + j * 0.4 });
  return r.filter(x => x.t < c.dai).slice(0, 4);
}
/** Mọi tiếng động của phim theo giây tính từ đầu phim. Cảnh có danh sách "dong" do người dùng đặt thì dùng đúng danh sách đó. */
export function dsTiengDong(p: Pick<TPhim, 'canh' | 'tiengDong' | 'cachKe'>): MocDong[] {
  const am = p.tiengDong ?? TIENG_DONG_MAC_DINH; if (am <= 0) return [];
  const r: MocDong[] = []; let a = 0;
  p.canh.forEach((c, i) => { for (const d of c.dong ?? dongTuDat(c, i, cachKeCua(p.cachKe).chuyen)) if (TIENG_DONG[d.k]) r.push({ k: d.k, t: Math.round((a + d.t) * 100) / 100, am: TIENG_DONG[d.k].am * am * 2 }); a += c.dai; });
  return r;
}
/** Các đoạn âm nền liền nhau của phim: cảnh kề nhau cùng âm nền thì gộp thành một đoạn. */
export function doanAmNen(p: Pick<TPhim, 'canh' | 'tiengDong'>): { k: string; bd: number; kt: number; am: number }[] {
  const am = p.tiengDong ?? TIENG_DONG_MAC_DINH; if (am <= 0) return [];
  const r: { k: string; bd: number; kt: number; am: number }[] = []; let a = 0;
  for (const c of p.canh) { const k = amNenCua(c), cuoi = r[r.length - 1];
    if (k) { if (cuoi && cuoi.k === k && Math.abs(cuoi.kt - a) < 0.01) cuoi.kt = a + c.dai; else r.push({ k, bd: a, kt: a + c.dai, am: AM_NEN[k].am * am * 0.5 }); }
    a += c.dai; }
  return r.map(x => ({ ...x, bd: Math.round(x.bd * 100) / 100, kt: Math.round(x.kt * 100) / 100 }));
}
/** Nhạc cao trào theo nhạc mở đầu: cùng tinh thần nhưng dồn hơn. */
const CAO_TRAO: Record<string, string> = { kinhdoanh: 'hungtrang', vui: 'kinhdoanh', camhung: 'hungtrang', nhe: 'suynghi', hungtrang: 'hungtrang', suynghi: 'camhung' };
const KET: Record<string, string> = { kinhdoanh: 'camhung', vui: 'vui', camhung: 'camhung', nhe: 'nhe', hungtrang: 'camhung', suynghi: 'camhung' };
export interface DoanNhac { k: string; bd: number; kt: number }
/**
 * Các đoạn nhạc của phim (giây). Cảnh có trường nhac thì đổi nhạc từ cảnh đó. Phim bật nhacTheoDoan mà không cảnh nào tự đặt
 * thì phần mềm chia 3 đoạn theo cảnh: vào (nhạc phim), cao trào (khoảng 55% đến 85% thời lượng), kết (cảnh cuối).
 */
export function doanNhac(p: TPhim): DoanNhac[] {
  const moc: number[] = []; let a = 0; for (const c of p.canh) { moc.push(a); a += c.dai; } const tong = a, goc = p.nhac && NHAC[p.nhac] ? p.nhac : '';
  const doi: [number, string][] = p.canh.map((c, i) => [i, c.nhac] as [number, string | undefined]).filter((x): x is [number, string] => x[1] !== undefined);
  if (!doi.length && p.nhacTheoDoan && goc && p.canh.length >= 4) {
    const iCao = moc.findIndex(t => t >= tong * 0.55), iKet = p.canh.length - 1;
    if (iCao > 0 && iCao < iKet) doi.push([iCao, CAO_TRAO[goc] ?? goc]); doi.push([iKet, KET[goc] ?? goc]);
  }
  const ds: DoanNhac[] = []; let k = goc, bd = 0;
  for (const [i, n] of doi.sort((x, y) => x[0] - y[0])) { if (n === k) continue; if (moc[i] > bd && k) ds.push({ k, bd, kt: moc[i] }); k = n; bd = moc[i]; }
  if (k && tong > bd) ds.push({ k, bd, kt: tong });
  return ds.map(d => ({ ...d, bd: Math.round(d.bd * 100) / 100, kt: Math.round(d.kt * 100) / 100 }));
}
export function chuKyTron(p: TPhim): string {
  const tr = trangTieng(p); let a = 0; const m: string[] = [JSON.stringify(doanNhac(p)), String(p.amNhac ?? AM_NHAC_MAC_DINH), JSON.stringify(dsTiengDong(p)), JSON.stringify(doanAmNen(p))];
  p.canh.forEach((c, i) => { if (tr[i] === 'du') c.tieng!.forEach((t, j) => m.push(`${t.k}@${(a + t.bd).toFixed(2)}${toLoi(p, c.loi[j]) !== 1 ? `*${toLoi(p, c.loi[j])}` : ''}`)); if (c.clip?.tieng) m.push(`clip:${c.clip.ma}@${a.toFixed(2)}`); a += c.dai; }); m.push(a.toFixed(2));
  const s = m.join(','); return bam(s, 2166136261) + bam(s, 374761393);
}
/** Tự phân giọng: người có lời tả thì theo lời tả, hai người cùng một cảnh không được trùng giọng. Trả về mã diễn viên -> mã giọng cho những người cần đổi. */
export function phanGiong(p: TPhim): Record<string, string> {
  const g: Record<string, string> = Object.fromEntries(p.dienVien.map(d => [d.id, giongCua(d)])), doi: Record<string, string> = {};
  for (const c of p.canh) {
    const nguoi = [...new Set(c.loi.map(l => l[0]))];
    nguoi.forEach((id, j) => { const trung = nguoi.slice(0, j).some(x => g[x] === g[id]); if (!trung) return;
      const dang = new Set(nguoi.filter(x => x !== id).map(x => g[x])), gioi = GIONG[g[id]].gioi, ung = Object.keys(GIONG).filter(k => !dang.has(k));
      const moi = ung.find(k => GIONG[k].gioi === gioi) ?? ung[0]; if (moi) { g[id] = moi; doi[id] = moi; } });
  }
  return doi;
}
