// Chuyển template video của các repo mã nguồn mở sang template phim của xưởng. Chỉ đọc cấu trúc (số cảnh, độ dài, kiểu lớp,
// tên cảnh, khổ), không lấy mã, hình, chữ hay nhạc của repo. Chỉ nhận repo có giấy phép cho dùng thương mại và sửa đổi.
import { KHO } from './kho';
import { MAU_CANH } from './mau-canh';
import { chiaPhan, type TCanhKhuon, type TNguon, type TTemplate } from './template';

/** Giấy phép cho phép dùng thương mại, sửa đổi, không bắt mở mã phần mềm dùng lại (copyleft) và không cấm cạnh tranh. */
export const GIAY_PHEP_DUOC = ['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', '0BSD', 'Unlicense', 'CC0-1.0', 'CC-BY-4.0', 'MIT-0', 'Zlib'];
export function xetGiayPhep(spdx?: string | null): { duoc: boolean; lyDo: string } {
  if (!spdx || spdx === 'NOASSERTION' || spdx === 'NONE') return { duoc: false, lyDo: 'repo không ghi rõ giấy phép (hoặc là giấy phép riêng), không được tự lấy về' };
  if (GIAY_PHEP_DUOC.includes(spdx)) return { duoc: true, lyDo: `${spdx}: cho dùng thương mại và sửa đổi, cần ghi công` };
  if (/GPL|AGPL|LGPL|MPL|EPL|CC-BY-SA|CC-BY-NC|SSPL|BUSL|PolyForm/i.test(spdx)) return { duoc: false, lyDo: `${spdx}: bắt mở mã khi dùng lại, cấm thương mại hoặc cấm cạnh tranh` };
  return { duoc: false, lyDo: `${spdx}: chưa có trong danh sách giấy phép đã duyệt` };
}

/** Đoán mẫu cảnh từ tên, mô tả hay kiểu lớp tiếng Anh của template nguồn. */
const TU: [RegExp, string][] = [
  [/question|\bask\b|why\b/i, 'Câu hỏi mở đầu'], [/outro|ending|\bend\b|cta|subscribe|follow|thank/i, 'Cảnh kết'], [/intro|title|logo|opener|hook|headline|cover/i, 'Thẻ tiêu đề'],
  [/chapter|section|separator|pause|divider/i, 'Thẻ chương'], [/chat|message|imessage|sms|whatsapp|dm\b|notification/i, 'Tin nhắn trên điện thoại'],
  [/funnel/i, 'Phễu khách hàng'], [/bar|chart|rank|race|leader|graph|poll/i, 'Bảng xếp hạng'], [/stat|number|count|money|price|kpi|metric|percent|counter/i, 'Số liệu lớn'],
  [/timeline|history|year|milestone|roadmap/i, 'Dòng thời gian'], [/map|route|travel|globe|location/i, 'Bản đồ có đường đi'], [/quote|testimonial|review|said/i, 'Trích dẫn'],
  [/compare|versus|\bvs\b|before|after|split|this-or-that|flash-card/i, 'Trước và sau'], [/step|flow|process|decision|tree|diagram|pipeline|how/i, 'Sơ đồ dòng chảy'],
  [/checklist|check/i, 'Bảng kiểm tra'], [/list|top|ranking|items|bullet/i, 'Danh sách đánh số'], [/zoom|detail|magnif|lens/i, 'Phóng to chi tiết'], [/explode|teardown|parts/i, 'Tháo rời bộ phận'],
  [/two|dialog|conversation|interview|duo/i, 'Hai người đối thoại'], [/react|face|close|emotion/i, 'Cận mặt phản ứng'], [/crowd|people|team|audience/i, 'Đám đông'],
  [/photo|image|footage|slideshow|ken.?burns|video|clip|b.?roll|gallery|collage/i, 'Ảnh thật toàn màn'], [/caption|speaker|talk|avatar|host|presenter|narrat|subtitle|voice/i, 'Một người dẫn chuyện'],
];
export const mauTheoTu = (s: string, macDinh = 'Một người dẫn chuyện') => TU.find(([r]) => r.test(s))?.[1] ?? macDinh;
const CHUYEN: [RegExp, string][] = [[/fade|dissolve|cross|dreamy|gray/i, 'Mờ dần'], [/slide|directional|wipe|push|swipe/i, 'Trượt ngang'], [/page|curl|book/i, 'Lật trang giấy'], [/circle|radial|iris|spin|swirl|zoom/i, 'Quét tròn'], [/up\b|lift/i, 'Đẩy lên'], [/cut|none|hard/i, 'Cắt thẳng']];
export const chuyenTheoTu = (s?: string) => (s ? CHUYEN.find(([r]) => r.test(s))?.[1] : undefined);
export const khoTheoCo = (w?: number, h?: number): TTemplate['kho'] => (!w || !h ? '16:9' : h > w * 1.2 ? '9:16' : w > h * 1.2 ? '16:9' : '1:1');
const kep = (s: number) => Math.round(Math.min(40, Math.max(1.5, s)) * 10) / 10;

function dungKhung(o: { ten: string; mo: string; the: string[]; kho: TTemplate['kho']; canh: { tu: string; dai: number; chuyen?: string; mau?: string }[]; nguon: Omit<TNguon, 'tao'> }): TTemplate | null {
  if (!o.canh.length) return null;
  const mau = o.canh.slice(0, 120).map((c, i, a) => c.mau ?? mauTheoTu(c.tu, i === 0 ? 'Thẻ tiêu đề' : i === a.length - 1 && a.length > 2 ? 'Cảnh kết' : 'Một người dẫn chuyện'));
  const phan = chiaPhan(mau), coNguoi = mau.some(m => MAU_CANH[m].nv[1] > 0);
  const canh: TCanhKhuon[] = mau.map((m, i) => { const g = MAU_CANH[m], c = o.canh[i]; return { phan: phan[i], viec: g.mo, mau: m, dai: kep(c.dai), cam: g.cam && KHO.mayQuay.includes(g.cam) ? g.cam : undefined, chuyen: chuyenTheoTu(c.chuyen), soNguoi: g.nv[0] || (g.nv[1] && m !== 'Thẻ chương' ? 1 : 0), nguoiNoi: g.nv[1] > 0 || coNguoi ? [m === 'Hai người đối thoại' ? i % 2 : 0] : [0], hinh: g.hinh, soMuc: g.soMuc?.[0], chu: g.td ? ['nh'] : [] }; });
  return { phienBan: 1, ten: o.ten.slice(0, 80), mo: o.mo.slice(0, 400), the: o.the.slice(0, 8), kho: o.kho, goi: 'phang', kieuNV: 'phang', cachKe: 'kienthuc', nhac: 'vui',
    vai: [{ vaiTro: 'người dẫn chuyện', nhom: 'Dẫn chuyện' }, { vaiTro: 'nhân vật chính', nhom: 'Nhân vật' }], canh, nguon: { ...o.nguon, tao: Date.now() } };
}

/** Bỏ chú thích, dấu phẩy thừa, khóa không ngoặc kép và chuỗi ngoặc đơn để đọc tệp JSON5 (định dạng ví dụ của editly). Không chạy mã. */
export function docJson5(s: string): unknown {
  let r = '', i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '"' || c === "'") { let j = i + 1, t = ''; while (j < s.length && s[j] !== c) { if (s[j] === '\\') { t += s[j] + s[j + 1]; j += 2; continue; } t += s[j] === '"' && c === "'" ? '\\"' : s[j]; j++; } r += '"' + t.replace(/\\'/g, "'") + '"'; i = j + 1; continue; }
    if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2); i = i < 0 ? s.length : i + 2; continue; }
    r += c; i++;
  }
  r = r.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":').replace(/,(\s*[}\]])/g, '$1');
  return JSON.parse(r);
}

/** Ví dụ của editly (MIT): clips[] có duration, transition, layers[].type. */
export function tuEditly(spec: unknown, nguon: Omit<TNguon, 'tao'>, tenTep: string): TTemplate | null {
  const s = spec as { width?: number; height?: number; clips?: { duration?: number; transition?: { name?: string }; layers?: { type?: string; text?: string }[] }[]; defaults?: { duration?: number } };
  if (!Array.isArray(s?.clips) || s.clips.length < 2) return null;
  const canh = s.clips.map(c => { const loai = (Array.isArray(c.layers) ? c.layers : []).map(l => l.type ?? '').join(' '); return { tu: loai, dai: c.duration ?? s.defaults?.duration ?? 4, chuyen: c.transition?.name,
    mau: /title-background|news-title|^title\b/.test(loai) ? 'Thẻ tiêu đề' : /slide-in-text|subtitle/.test(loai) ? 'Một người dẫn chuyện' : /pause|fill-color|rainbow|radial|linear-gradient/.test(loai) && !/title/.test(loai) ? 'Thẻ chương' : /image|video|ken/.test(loai) ? 'Ảnh thật toàn màn' : undefined }; });
  // Thẻ tiêu đề chỉ giữ ở cảnh đầu; các thẻ chữ sau là ý nối tiếp nên đổi thành người dẫn kèm nhãn.
  canh.forEach((c, i) => { if (i > 0 && c.mau === 'Thẻ tiêu đề') c.mau = i === canh.length - 1 ? 'Cảnh kết' : 'Một người dẫn chuyện'; });
  const ten = tenTep.replace(/\.json5?$/, '');
  return dungKhung({ ten: `editly: ${ten}`, mo: `Khung ${canh.length} cảnh dựng theo ví dụ "${ten}" của editly`, the: ['editly', 'chữ động'], kho: khoTheoCo(s.width, s.height), canh, nguon });
}

/** Ví dụ của leclap (MIT): sections[] (name, type, options.duration), có thể nằm trong partials[]. */
export function tuLeclap(spec: unknown, nguon: Omit<TNguon, 'tao'>, tenTep: string): TTemplate | null {
  const s = spec as { name?: string; description?: string; width?: number; height?: number; resolution?: string; sections?: unknown[]; meta?: { name?: string; description?: string }; global?: { orientation?: string; transition?: { type?: string } }; options?: { width?: number; height?: number } };
  type Sec = { name?: string; type?: string; ref?: string; description?: string; options?: { duration?: number }; duration?: number };
  const ds: Sec[] = (Array.isArray(s?.sections) ? s.sections : []) as Sec[];
  if (ds.length < 2) return null;
  const canh = ds.map(x => ({ tu: `${x.name ?? ''} ${x.ref ?? ''} ${x.description ?? ''}`, dai: x.options?.duration ?? x.duration ?? 3, chuyen: s.global?.transition?.type }));
  const ten = s.meta?.name ?? s.name ?? tenTep.replace(/\.json$/, ''), [w, h] = (s.resolution ?? '').split('x').map(Number), huong = s.global?.orientation;
  const kho = huong === 'portrait' ? '9:16' : huong === 'square' ? '1:1' : huong === 'landscape' ? '16:9' : khoTheoCo(s.width ?? s.options?.width ?? w, s.height ?? s.options?.height ?? h);
  return dungKhung({ ten: `leclap: ${ten}`, mo: (s.meta?.description ?? s.description ?? `Khung ${canh.length} cảnh theo ví dụ "${ten}" của leclap`).slice(0, 300), the: ['leclap'], kho, canh, nguon });
}

/** Ví dụ của HyperFrames (Apache-2.0): registry-item.json có title, description, duration, dimensions và danh sách composition. */
export function tuHyperframes(item: unknown, nguon: Omit<TNguon, 'tao'>): TTemplate | null {
  const s = item as { name?: string; title?: string; description?: string; duration?: number; dimensions?: { width?: number; height?: number }; tags?: string[]; files?: { path?: string; type?: string }[] };
  const comp = (s?.files ?? []).filter(f => f.type === 'hyperframes:composition' && f.path && !/(^|\/)index\.html$/.test(f.path)).map(f => f.path!.replace(/^compositions\//, '').replace(/\.html$/, ''));
  const tong = s?.duration ?? 10, phan = comp.length ? comp : [s?.name ?? 'main'];
  // Mỗi composition là một cảnh; composition gộp nhiều cảnh (tên "scene2-4") tách đúng số cảnh. Độ dài chia đều theo tổng.
  const canh: { tu: string; dai: number }[] = [];
  for (const c of phan) { const m = /scene(\d+)-(\d+)/.exec(c), so = m ? Math.max(1, Number(m[2]) - Number(m[1]) + 1) : 1; for (let k = 0; k < so; k++) canh.push({ tu: `${c} ${k === 0 ? s.title ?? '' : ''} ${s.description ?? ''}`, dai: 0 }); }
  if (canh.length === 1) { // một composition duy nhất: dựng 3 nhịp mở, thân, kết theo mô tả
    const tu = `${s.title ?? ''} ${s.description ?? ''} ${(s.tags ?? []).join(' ')}`; canh.splice(0, 1, { tu: 'intro title', dai: 0 }, { tu, dai: 0 }, { tu, dai: 0 }, { tu: 'outro', dai: 0 });
  }
  canh.forEach(c => { c.dai = tong / canh.length; });
  return dungKhung({ ten: `HyperFrames: ${s?.title ?? s?.name ?? 'ví dụ'}`, mo: `${s?.description ?? ''} (${canh.length} cảnh, ${tong} giây)`.trim(), the: ['hyperframes', ...(s?.tags ?? []).slice(0, 4)], kho: khoTheoCo(s?.dimensions?.width, s?.dimensions?.height), canh, nguon });
}

/** Template đáng giữ cho xưởng phim: 3 đến 40 cảnh, tổng 8 đến 600 giây, không phải tệp thử kỹ thuật (âm thanh, tốc độ, hết giờ...). */
export function dangGiu(t: TTemplate, duong = ''): string | null {
  const tong = t.canh.reduce((a, c) => a + c.dai, 0);
  if (t.canh.length < 3) return `chỉ có ${t.canh.length} cảnh, chưa thành khung phim`;
  if (t.canh.length > 40) return `${t.canh.length} cảnh, là bản trình diễn hiệu ứng hơn là khung phim`;
  if (tong < 8) return `tổng ${Math.round(tong)} giây, quá ngắn`;
  if (/test|bench|debug|speed|timeout|audio|sound|alpha|fixture|sample-event|fx[-_ ]|effects?[-_ ]tour|chromatic|flare|bloom|halation|fisheye|echo|emoji|looks|grade|blend|glitch|strobe|mosaic|mirror/i.test(duong + ' ' + t.ten)) return 'tệp thử kỹ thuật, không phải phim';
  return null;
}

/** Nhận diện tệp trong repo thuộc định dạng nào. */
export function loaiTep(duong: string): 'editly' | 'leclap' | 'hyperframes' | 'phim' | null {
  if (/registry\/examples\/[^/]+\/registry-item\.json$/.test(duong)) return 'hyperframes';
  if (/\.json5$/.test(duong)) return 'editly';
  if (/(^|\/)examples?\/.+\.json$/.test(duong) && !/package|tsconfig|catalog|manifest|lock/.test(duong)) return 'leclap';
  if (/(phim|film|template)[^/]*\.json$/i.test(duong)) return 'phim';
  return null;
}
