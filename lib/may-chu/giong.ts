// Cổng giọng: mọi động cơ giọng cắm vào đây qua cùng một hàm doc(lời) -> tệp tiếng thô. Phần còn lại của phần mềm không biết động cơ nào đang chạy.
// Sau động cơ là một dây chuyền chung: chỉnh cao độ và tốc độ theo hồ sơ giọng, cắt khoảng lặng hai đầu, cân âm lượng, đo độ dài và đường bao.
import { spawn } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AM_NEN, cauDoc, chuDoc, chuKyTron, doanNhac, doanAmNen, dsTiengDong, TIENG_DONG, VIENEU, dongCoCua, GIONG, giongDoc, khoaTieng, tachGiong, NHAC, NHIP_BIEN, AM_NHAC_MAC_DINH, tocLoi, toLoi, trangTieng, xepCau } from '../tieng';
import { tongGiay, type TPhim } from '../schema';
import type { TLenh } from '../ops';

export const THU_MUC_TIENG = path.join(process.cwd(), 'du-lieu', 'tieng'), THU_MUC_NHAC = path.join(process.cwd(), 'du-lieu', 'nhac'), THU_MUC_DONG = path.join(process.cwd(), 'du-lieu', 'tieng-dong');
const TAN_SO = 24000, DICH_LUFS = -14;

export function chay(lenh: string, ts: string[], vao?: Buffer): Promise<{ ra: Buffer; loi: string }> {
  return new Promise((xong, hong) => {
    const p = spawn(lenh, ts), ra: Buffer[] = []; let loi = '';
    p.stdout.on('data', d => ra.push(d)); p.stderr.on('data', d => { loi = (loi + d).slice(-6000); });
    p.on('error', e => hong(new Error(`Không chạy được ${lenh}: ${e.message}`)));
    p.on('close', ma => (ma === 0 ? xong({ ra: Buffer.concat(ra), loi }) : hong(new Error(`${lenh} báo lỗi: ${loi.trim().split('\n').slice(-2).join(' ')}`))));
    if (vao) p.stdin.end(vao); else p.stdin.end();
  });
}
const ffmpeg = (ts: string[]) => chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...ts]);

interface DongCo { sanSang(): Promise<string | null>; doc(loi: string, tepRa: string, ngon?: string, ten?: string): Promise<void> }
/** Giọng máy Mac theo ngôn ngữ phim: lấy giọng đầu tiên có trong danh sách ưu tiên, bỏ các giọng đùa (Bells, Bubbles...). */
const UU_TIEN: Record<string, [string, string[]]> = { vi: ['vi_VN', ['Linh']], en: ['en_US', ['Samantha', 'Alex', 'Daniel', 'Flo', 'Eddy']], ja: ['ja_JP', ['Kyoko', 'Flo', 'Eddy']], es: ['es_ES', ['Monica', 'Flo', 'Eddy']], fr: ['fr_FR', ['Thomas', 'Amelie', 'Flo', 'Eddy']], ko: ['ko_KR', ['Yuna', 'Flo', 'Eddy']], zh: ['zh_CN', ['Tingting', 'Flo', 'Eddy']] };
export function chonGiongMac(dsSay: string, ngon = 'vi'): string | null {
  const [vung, uu] = UU_TIEN[ngon] ?? UU_TIEN.vi;
  const co = dsSay.split('\n').map(d => d.match(/^(.*?)\s+([a-z]{2}_[A-Z]{2})\s+#/)).filter((m): m is RegExpMatchArray => !!m && m[2] === vung).map(m => m[1].trim());
  for (const t of uu) { const g = co.find(c => c === t || c.startsWith(t + ' (')); if (g) return g; }
  return co[0] ?? null;
}
// ---- VieNeu-TTS chạy trên máy: máy chủ chuẩn OpenAI của chính dự án VieNeu (apps/openai_speech). Chưa bật thì phần mềm tự bật. ----
const VIENEU_URL = () => (process.env.TAKI_VIENEU_URL || 'http://127.0.0.1:8124').replace(/\/$/, '');
const VIENEU_THU_MUC = () => process.env.TAKI_VIENEU_THU_MUC || path.join(os.homedir(), 'projects', 'VieNeu-TTS');
const ngu = (ms: number) => new Promise(r => setTimeout(r, ms));
async function vieneuSong(): Promise<boolean> { try { const r = await fetch(VIENEU_URL() + '/v1/voices', { signal: AbortSignal.timeout(1500) }); return r.ok; } catch { return false; } }
// ---- Giọng nhân bản của chính người dùng: mỗi giọng là một tệp "Tên giọng.wav" dài 3 đến 10 giây. Thư mục này không đưa lên GitHub. ----
export const THU_MUC_GIONG = path.join(process.cwd(), 'du-lieu', 'giong-rieng');
export async function dsGiongRieng(): Promise<string[]> { try { return (await fs.readdir(THU_MUC_GIONG)).filter(f => f.endsWith('.wav') && !f.startsWith('.')).map(f => f.slice(0, -4).normalize('NFC')).sort(); } catch { return []; } }
/** Máy chủ VieNeu chỉ giữ giọng riêng trong bộ nhớ: khởi động lại là mất, nên gặp giọng lạ thì nạp lại từ tệp mẫu. */
async function napGiongRieng(ten: string): Promise<void> {
  const tep = (await fs.readdir(THU_MUC_GIONG).catch(() => [] as string[])).find(f => f.normalize('NFC') === `${ten.normalize('NFC')}.wav`); if (!tep) throw new Error(`Chưa có giọng "${ten}". Đặt tệp mẫu vào du-lieu/giong-rieng/${ten}.wav`);
  const f = new FormData(); f.set('name', ten); f.set('denoise', 'false'); f.set('file', new Blob([new Uint8Array(await fs.readFile(path.join(THU_MUC_GIONG, tep)))], { type: 'audio/wav' }), 'mau.wav');
  const r = await fetch(VIENEU_URL() + '/v1/voices', { method: 'POST', body: f, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`Không nạp được giọng "${ten}": ${(await r.text()).slice(0, 160)}`);
}
let dangBat: Promise<void> | null = null;
/** Bật máy chủ VieNeu chạy nền (tách khỏi Next, tắt Next không tắt nó). Nạp model mất khoảng 15 giây. */
export function batVieNeu(): Promise<void> {
  if (dangBat) return dangBat;
  dangBat = (async () => {
    if (await vieneuSong()) return;
    const tm = VIENEU_THU_MUC(), py = path.join(tm, '.venv', 'bin', 'python');
    try { await fs.access(py); } catch { throw new Error(`Không thấy VieNeu-TTS ở ${tm} (đặt TAKI_VIENEU_THU_MUC trong .env nếu cài chỗ khác)`); }
    const cong = new URL(VIENEU_URL()).port || '8124', nk = path.join(process.cwd(), 'du-lieu', 'vieneu.log');
    const fd = await fs.open(nk, 'a');
    const p = spawn(py, ['-m', 'apps.openai_speech'], { cwd: tm, env: { ...process.env, PORT: cong, HOST: '127.0.0.1' }, detached: true, stdio: ['ignore', fd.fd, fd.fd] });
    p.unref(); await fd.close();
    for (let i = 0; i < 90; i++) { await ngu(1000); if (await vieneuSong()) return; if (p.exitCode !== null) break; }
    throw new Error('Máy chủ VieNeu không lên được, xem du-lieu/vieneu.log');
  })().finally(() => { dangBat = null; });
  return dangBat;
}
const DONG_CO: Record<string, DongCo> = {
  // VieNeu-TTS: 24 giọng người dựng sẵn, chạy trên máy, miễn phí. Đọc tiếng Việt và tiếng Anh.
  vieneu: {
    async sanSang() { if (await vieneuSong()) return null; try { await fs.access(path.join(VIENEU_THU_MUC(), '.venv', 'bin', 'python')); return null; } catch { return `chưa cài VieNeu-TTS ở ${VIENEU_THU_MUC()}`; } },
    async doc(loi, tepRa, ngon = 'vi', ten) {
      if (ngon !== 'vi' && ngon !== 'en') throw new Error('VieNeu chỉ đọc tiếng Việt và tiếng Anh: phim tiếng khác hãy chọn giọng của máy Mac');
      await batVieNeu(); const rieng = !!ten && (await dsGiongRieng()).includes(ten.normalize('NFC')); let daNap = false;
      // Máy chủ chạy trên CPU chỉ đọc một câu một lúc: bận (429) thì chờ rồi gửi lại.
      for (let lan = 0; lan < 40; lan++) {
        const r = await fetch(VIENEU_URL() + '/v1/audio/speech', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model: 'vieneu-v3-turbo', voice: ten ?? 'Ngọc Linh', input: loi, response_format: 'wav', sample_rate: 24000, ...(rieng ? { repetition_penalty: 1.1 } : {}) }), signal: AbortSignal.timeout(120000) });
        if (r.status === 429) { await ngu(Math.max(500, Number(r.headers.get('retry-after') ?? 1) * 1000)); continue; }
        if (r.status === 400 && ten && !daNap && !(ten in VIENEU)) { daNap = true; await napGiongRieng(ten); continue; }
        if (!r.ok) throw new Error(`VieNeu trả lỗi ${r.status}: ${(await r.text()).slice(0, 160)}`);
        await fs.writeFile(tepRa, Buffer.from(await r.arrayBuffer())); return;
      }
      throw new Error('VieNeu bận quá lâu');
    },
  },
  // Giọng Linh có sẵn trong macOS. Chạy ngay không cần cài, dùng để nghe thử và căn hình.
  may: {
    async sanSang() { if (process.platform !== 'darwin') return 'chỉ chạy trên máy Mac'; try { const r = await chay('say', ['-v', '?']); return /vi_VN/.test(r.ra.toString()) ? null : 'máy chưa cài giọng tiếng Việt (Cài đặt hệ thống, Trợ năng, Nội dung được đọc)'; } catch { return 'không gọi được lệnh say'; } },
    async doc(loi, tepRa, ngon = 'vi') { const ten = chonGiongMac((await chay('say', ['-v', '?'])).ra.toString(), ngon); if (!ten) throw new Error(`Máy chưa cài giọng cho ngôn ngữ ${ngon}`); await chay('say', ['-v', ten, '-o', tepRa, loi]); },
  },
  // Máy chủ giọng chạy riêng (VieNeu, OmniVoice, Piper...): nhận POST {text}, trả về tệp tiếng. Địa chỉ đặt ở TAKI_GIONG_URL trong .env.
  http: {
    async sanSang() { return process.env.TAKI_GIONG_URL ? null : 'chưa điền TAKI_GIONG_URL trong tệp .env'; },
    async doc(loi, tepRa) { const r = await fetch(process.env.TAKI_GIONG_URL!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: loi }) }); if (!r.ok) throw new Error(`Máy chủ giọng trả lỗi ${r.status}`); await fs.writeFile(tepRa, Buffer.from(await r.arrayBuffer())); },
  },
  // ElevenLabs: giọng thương mại. Cần ELEVENLABS_API_KEY và ELEVENLABS_VOICE_ID trong .env. Chưa chạy thử vì máy chưa có key.
  elevenlabs: {
    async sanSang() { return process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID ? null : 'chưa điền ELEVENLABS_API_KEY và ELEVENLABS_VOICE_ID trong tệp .env'; },
    async doc(loi, tepRa) {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_ID}`, { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY!, 'content-type': 'application/json' }, body: JSON.stringify({ text: loi, model_id: process.env.ELEVENLABS_MODEL ?? 'eleven_multilingual_v2' }) });
      if (!r.ok) throw new Error(`ElevenLabs trả lỗi ${r.status}`); await fs.writeFile(tepRa, Buffer.from(await r.arrayBuffer()));
    },
  },
};
export async function dsDongCo() { return Promise.all(Object.entries(DONG_CO).map(async ([ma, d]) => { const lyDo = await d.sanSang(); return { ma, sanSang: !lyDo, lyDo }; })); }

/** Đọc phần dữ liệu của một tệp WAV 16 bit một kênh. */
function docWav(b: Buffer): Int16Array {
  let i = 12; while (i + 8 <= b.length) { const ten = b.toString('ascii', i, i + 4), n = b.readUInt32LE(i + 4); if (ten === 'data') { const dau = i + 8, soMau = (Math.min(b.length, dau + n) - dau) >> 1; return new Int16Array(b.buffer.slice(b.byteOffset + dau, b.byteOffset + dau + soMau * 2)); } i += 8 + n + (n & 1); }
  throw new Error('Tệp tiếng hỏng');
}
function ghiWav(m: Int16Array): Buffer {
  const h = Buffer.alloc(44), n = m.length * 2; h.write('RIFF', 0); h.writeUInt32LE(36 + n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(TAN_SO, 24); h.writeUInt32LE(TAN_SO * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n, 40);
  return Buffer.concat([h, Buffer.from(m.buffer, m.byteOffset, n)]);
}
async function docMau(tep: string): Promise<Int16Array> { return docWav(await fs.readFile(tep)); }
/** Đường bao âm lượng: 20 nấc mỗi giây, mỗi nấc một chữ số 0 đến 9 so với chỗ to nhất của câu. Dùng để mở miệng nhân vật theo tiếng. */
function duongBao(m: Int16Array): string {
  const buoc = TAN_SO / NHIP_BIEN, n = Math.ceil(m.length / buoc), r: number[] = [];
  for (let k = 0; k < n; k++) { let s = 0, d = 0; for (let i = k * buoc; i < Math.min(m.length, (k + 1) * buoc); i++) { s += m[i] * m[i]; d++; } r.push(Math.sqrt(s / Math.max(1, d))); }
  const dinh = Math.max(1, ...r); return r.slice(0, 900).map(v => Math.min(9, Math.round(v / dinh * 9))).join('');
}
export interface CauTieng { k: string; dai: number; bien: string; moi: boolean }
const dangLam = new Map<string, Promise<CauTieng>>();
/** Lồng tiếng một câu. Câu đã lồng rồi (cùng động cơ, giọng, tốc độ, lời) thì lấy lại tệp cũ, không gọi động cơ nữa. */
export function docCau(dongCo: string, giong: string, toc: number, cau: string, ngon = 'vi'): Promise<CauTieng> {
  const k = khoaTieng(ngon === 'vi' ? dongCo : `${dongCo}:${ngon}`, giong, toc, cau), co = dangLam.get(k); if (co) return co;
  const viec = (async (): Promise<CauTieng> => {
    const wav = path.join(THU_MUC_TIENG, k + '.wav'), ghi = path.join(THU_MUC_TIENG, k + '.json');
    try { const d = JSON.parse(await fs.readFile(ghi, 'utf8')); await fs.access(wav); return { k, dai: d.dai, bien: d.bien, moi: false }; } catch { /* chưa có, lồng mới */ }
    const [vai, ten] = tachGiong(giong), dc = DONG_CO[dongCo], hs0 = GIONG[vai] ?? GIONG.ke; if (!dc) throw new Error(`Không có động cơ giọng "${dongCo}"`);
    // Giọng người của VieNeu đã có giới tính và tuổi riêng: chỉ trẻ con mới nâng cao độ, các vai khác giữ giọng gốc.
    const hs = dongCo === 'vieneu' ? { ...hs0, cao: vai === 'trecon' ? 3 : 0 } : hs0;
    const lyDo = await dc.sanSang(); if (lyDo) throw new Error(`Động cơ giọng chưa sẵn sàng: ${lyDo}`);
    await fs.mkdir(THU_MUC_TIENG, { recursive: true });
    const tho = path.join(os.tmpdir(), `taki-${k}-${Date.now()}.aiff`);
    try {
      await dc.doc(chuDoc(cau), tho, ngon, ten);
      // Đổi cao độ bằng cách phát lại ở tần số khác rồi bù tốc độ, nên giọng cao lên hay trầm xuống mà không nhanh chậm theo.
      const heSo = Math.pow(2, hs.cao / 12), nhanh = Math.max(0.5, Math.min(2, (toc * hs.toc) / heSo)), im = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02';
      await ffmpeg(['-i', tho, '-af', `aresample=${TAN_SO},asetrate=${Math.round(TAN_SO * heSo)},aresample=${TAN_SO},atempo=${nhanh.toFixed(4)},${im},areverse,${im},areverse,loudnorm=I=-18:TP=-2:LRA=11,afade=t=in:d=0.01`, '-ar', String(TAN_SO), '-ac', '1', '-c:a', 'pcm_s16le', wav]);
    } finally { fs.unlink(tho).catch(() => {}); }
    const m = await docMau(wav), dai = Math.round(m.length / TAN_SO * 100) / 100, bien = duongBao(m);
    if (dai < 0.05) throw new Error('Động cơ giọng trả về tiếng rỗng');
    await fs.writeFile(ghi, JSON.stringify({ dai, bien, dongCo, giong, toc, cau: chuDoc(cau) }));
    return { k, dai, bien, moi: true };
  })();
  dangLam.set(k, viec); viec.finally(() => dangLam.delete(k)).catch(() => {}); return viec;
}

/** Lồng tiếng các cảnh (bỏ trống chi = mọi cảnh chưa đủ tiếng). Trả về lệnh sửa: ghi tiếng vào cảnh và đặt lại độ dài cảnh theo tiếng thật. */
export async function longTieng(p: TPhim, chi?: number[]): Promise<{ lenh: TLenh[]; soCau: number; soMoi: number; soCanh: number }> {
  const tr = trangTieng(p), ds = (chi ?? p.canh.map((_, i) => i)).filter(i => p.canh[i]?.loi.length && (chi ? true : tr[i] !== 'du'));
  const dc = dongCoCua(p), lenh: TLenh[] = []; let soCau = 0, soMoi = 0;
  for (const i of ds) {
    const c = p.canh[i], kq: CauTieng[] = [];
    for (const l of c.loi) { const d = p.dienVien.find(x => x.id === l[0]) ?? p.dienVien[0]; kq.push(await docCau(dc, giongDoc(p, d), tocLoi(p, l), cauDoc(p, l[2]), p.ngon ?? 'vi')); }
    const { bd, daiCanh } = xepCau(kq.map(x => x.dai));
    lenh.push({ op: 'dat', duong: `canh.${i}.tieng`, giaTri: kq.map((x, j) => ({ k: x.k, bd: bd[j], dai: x.dai, bien: x.bien })) }, { op: 'dat', duong: `canh.${i}.dai`, giaTri: Math.min(40, daiCanh) });
    soCau += kq.length; soMoi += kq.filter(x => x.moi).length;
  }
  await themMocTu(p, lenh);
  return { lenh, soCau, soMoi, soCanh: ds.length };
}

/**
 * Gắn mốc từng từ vào các câu vừa lồng: Whisper nghe lại tệp tiếng (kết quả lưu cạnh tệp, câu cũ không nghe lại),
 * để phụ đề chạy đúng từ đang đọc. Máy chưa có Whisper hoặc nghe lỗi thì bỏ qua, phụ đề ước theo thời gian như cũ.
 */
async function themMocTu(p: TPhim, lenh: TLenh[]) {
  const ds: { k: string; goc: string; dai: number; o: { tu?: number[] } }[] = [];
  for (const l of lenh) { const m = l.op === 'dat' && /^canh\.(\d+)\.tieng$/.exec(l.duong); if (!m) continue; const c = p.canh[Number(m[1])];
    (l.giaTri as { k: string; dai: number; tu?: number[] }[]).forEach((t, j) => ds.push({ k: t.k, goc: c.loi[j]?.[2] ?? '', dai: t.dai, o: t })); }
  if (!ds.length || process.env.TAKI_MOC_TU === '0') return;
  try { const { ngheLai, timWhisper } = await import('./nghe-lai'); if (!timWhisper()) return;
    const kq = await ngheLai(ds, p.ngon ?? 'vi'); kq.forEach((x, i) => { if (x.tu?.length) ds[i].o.tu = x.tu; });
  } catch (e) { console.error('[mốc từ]', (e as Error).message); }
}

async function doLufs(tep: string): Promise<number | null> {
  const r = await chay('ffmpeg', ['-hide_banner', '-nostats', '-i', tep, '-map', '0:a:0', '-af', 'ebur128', '-f', 'null', '-']).catch(() => null);
  const m = r?.loi.match(/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/); return m ? Number(m[1]) : null;
}
export { doLufs };
export interface BanTron { tep: string; lufs: number | null; dai: number; coGiong: boolean; coNhac: boolean; soDong?: number; soNen?: number }
const daGiai = new Map<string, Promise<Int16Array>>();
/** Giải một tệp trong kho tiếng động ra mẫu mono 24 kHz (giữ trong bộ nhớ, mỗi tệp giải một lần). */
function mauDong(k: string): Promise<Int16Array> {
  let v = daGiai.get(k); if (!v) { v = chay('ffmpeg', ['-v', 'error', '-i', path.join(THU_MUC_DONG, k + '.flac'), '-f', 's16le', '-ac', '1', '-ar', String(TAN_SO), '-']).then(r => new Int16Array(r.ra.buffer, r.ra.byteOffset, Math.floor(r.ra.length / 2)).slice()); daGiai.set(k, v); v.catch(() => daGiai.delete(k)); }
  return v;
}
const cong = (day: Int16Array, m: Int16Array, tu: number, am: number, dai = m.length, lap = false, mo = 0) => {
  for (let j = 0; j < dai && tu + j < day.length; j++) { if (tu + j < 0) continue; const g = mo ? Math.min(1, j / mo, (dai - j) / mo) : 1, v = day[tu + j] + m[lap ? j % m.length : j] * am * g; day[tu + j] = v > 32767 ? 32767 : v < -32768 ? -32768 : v; }
};
/** Dựng hai rãnh: tiếng động (đặt đúng mốc) và âm nền (lặp cho đủ đoạn, mờ vào ra 0,4 giây ở chỗ đổi). Tệp nào thiếu thì bỏ qua. */
export async function ranhDong(p: TPhim, n: number): Promise<{ dong: Int16Array | null; nen: Int16Array | null; soDong: number; soNen: number }> {
  const ds = dsTiengDong(p), doan = doanAmNen(p); let soDong = 0, soNen = 0;
  const dong = ds.length ? new Int16Array(n) : null, nen = doan.length ? new Int16Array(n) : null;
  for (const d of ds) { if (!TIENG_DONG[d.k]) continue; const m = await mauDong(d.k).catch(() => null); if (!m) continue; cong(dong!, m, Math.round(d.t * TAN_SO), d.am); soDong++; }
  for (const d of doan) { if (!AM_NEN[d.k]) continue; const m = await mauDong(d.k).catch(() => null); if (!m?.length) continue; cong(nen!, m, Math.round(d.bd * TAN_SO), d.am, Math.round((d.kt - d.bd) * TAN_SO), true, Math.round(0.4 * TAN_SO)); soNen++; }
  return { dong: soDong ? dong : null, nen: soNen ? nen : null, soDong, soNen };
}
const dangTron = new Map<string, Promise<BanTron>>();
/** Trộn tiếng cả phim: giọng đặt đúng mốc, nhạc nền lặp cho đủ dài và tự hạ nhỏ khi có giọng, chuẩn hóa về −14 LUFS. */
export function tronTieng(p: TPhim): Promise<BanTron> {
  const ck = chuKyTron(p), co = dangTron.get(ck); if (co) return co;
  const viec = (async (): Promise<BanTron> => {
    const ten = `tron-${ck}.m4a`, tep = path.join(THU_MUC_TIENG, ten), ghi = path.join(THU_MUC_TIENG, `tron-${ck}.json`);
    try { const d = JSON.parse(await fs.readFile(ghi, 'utf8')); await fs.access(tep); return d; } catch { /* trộn mới */ }
    await fs.mkdir(THU_MUC_TIENG, { recursive: true });
    const tong = tongGiay(p), tr = trangTieng(p), day = new Int16Array(Math.ceil(tong * TAN_SO)); let a = 0, coGiong = false;
    for (let i = 0; i < p.canh.length; i++) { const c = p.canh[i];
      // Cảnh có clip Flow có tiếng thì dùng tiếng của clip, bỏ giọng đọc máy.
      if (tr[i] === 'du' && !c.clip?.tieng) for (const [q, t] of c.tieng!.entries()) { const m = await docMau(path.join(THU_MUC_TIENG, t.k + '.wav')).catch(() => null); if (!m) continue; coGiong = true; const tu = Math.round((a + t.bd) * TAN_SO), to = toLoi(p, c.loi[q]); for (let j = 0; j < m.length && tu + j < day.length; j++) { const v = day[tu + j] + m[j] * to; day[tu + j] = v > 32767 ? 32767 : v < -32768 ? -32768 : v; } }
      // Clip Flow có tiếng (giọng @Tôi): trộn như giọng, để nhạc nền tự lùi khi clip nói.
      if (c.clip?.tieng) { const m = await docMau(path.join(process.cwd(), 'du-lieu', 'clip', c.clip.ma, 'tieng.wav')).catch(() => null); if (m) { coGiong = true; const tu = Math.round(a * TAN_SO), het = Math.min(m.length, Math.round(c.dai * TAN_SO)); for (let j = 0; j < het && tu + j < day.length; j++) { const v = day[tu + j] + m[j]; day[tu + j] = v > 32767 ? 32767 : v < -32768 ? -32768 : v; } } }
      a += c.dai; }
    const dn = doanNhac(p).filter(d => NHAC[d.k]), coNhac = dn.length > 0 && (p.amNhac ?? AM_NHAC_MAC_DINH) > 0;
    const rd = await ranhDong(p, day.length);
    const giong = path.join(os.tmpdir(), `taki-giong-${ck}.wav`), tDong = path.join(os.tmpdir(), `taki-dong-${ck}.wav`), tNen = path.join(os.tmpdir(), `taki-nen-${ck}.wav`);
    await fs.writeFile(giong, ghiWav(day)); if (rd.dong) await fs.writeFile(tDong, ghiWav(rd.dong)); if (rd.nen) await fs.writeFile(tNen, ghiWav(rd.nen));
    try {
      const T = tong.toFixed(2), hai = 'aformat=channel_layouts=stereo', vao = ['-i', giong], phan: string[] = [];
      const iNhac = coNhac ? (dn.forEach(d => vao.push('-stream_loop', '-1', '-i', path.join(THU_MUC_NHAC, NHAC[d.k].tep))), 1) : -1, soN = coNhac ? dn.length : 0, iNen = rd.nen ? (vao.push('-i', tNen), 1 + soN) : -1, iDong = rd.dong ? (vao.push('-i', tDong), 1 + soN + (iNen > 0 ? 1 : 0)) : -1;
      // Nhạc và âm nền đứng sau giọng: bộ nén lấy giọng làm tín hiệu điều khiển, có lời thì lùi xuống, hết lời thì trở lại.
      // Nhạc được cân về cùng một mức trước (bài nào cũng to như nhau), rồi mới chỉnh theo độ to người dùng chọn: 0,5 là mức nhạc nền vừa phải.
      // Tiếng động không bị nén theo giọng, vì nó gắn với hình (số hiện ra, đổi cảnh).
      const am = ((p.amNhac ?? AM_NHAC_MAC_DINH) * 1.2).toFixed(3), sau: string[] = [];
      // Nhạc theo đoạn: mỗi đoạn một bài, đoạn sau chồng lên đoạn trước 1 giây để chuyển mềm.
      if (coNhac) { dn.forEach((d, j) => { const bd = Math.max(0, d.bd - (j ? 1 : 0)), dai = d.kt - bd, ra = j === dn.length - 1 ? 1.2 : 1, ms = Math.round(bd * 1000);
          phan.push(`[${iNhac + j}:a]aresample=48000,${hai},atrim=0:${dai.toFixed(2)},asetpts=PTS-STARTPTS,loudnorm=I=-24:TP=-3:LRA=7,volume=${am},afade=t=in:d=${j ? 1 : 0.6},afade=t=out:st=${Math.max(0, dai - ra).toFixed(2)}:d=${ra}${ms ? `,adelay=${ms}|${ms}` : ''}[n${j}]`); });
        phan.push(dn.length > 1 ? `${dn.map((_, j) => `[n${j}]`).join('')}amix=inputs=${dn.length}:normalize=0:duration=longest,atrim=0:${T}[n]` : '[n0]anull[n]'); sau.push('[n]'); }
      if (iNen > 0) { phan.push(`[${iNen}:a]aresample=48000,${hai}[ne]`); sau.push('[ne]'); }
      const coNen = sau.length > 0;
      phan.unshift(`[0:a]aresample=48000,${hai}${coNen ? ',asplit=2[g][dk]' : '[g]'}`);
      const tron: string[] = ['[g]'];
      if (coNen) { phan.push(`${sau.join('')}${sau.length > 1 ? `amix=inputs=${sau.length}:normalize=0,` : ''}anull[bg]`, '[bg][dk]sidechaincompress=threshold=0.04:ratio=5:attack=40:release=600[bgd]'); tron.push('[bgd]'); }
      if (iDong > 0) { phan.push(`[${iDong}:a]aresample=48000,${hai}[dg]`); tron.push('[dg]'); }
      phan.push(tron.length > 1 ? `${tron.join('')}amix=inputs=${tron.length}:normalize=0:duration=first[t]` : '[g]anull[t]');
      const loc = phan.join(';');
      if (!coGiong && !coNen && !rd.dong) { await ffmpeg([...vao, '-filter_complex', loc, '-map', '[t]', '-t', T, '-c:a', 'aac', '-b:a', '128k', tep]); const kq = { tep: ten, lufs: null, dai: tong, coGiong, coNhac }; await fs.writeFile(ghi, JSON.stringify(kq)); return kq; }
      // Hai lượt: lượt đầu đo, lượt sau kéo thẳng về đích, nên không bị bơm âm lượng lên xuống giữa chừng.
      const do1 = await chay('ffmpeg', ['-hide_banner', '-nostats', ...vao, '-filter_complex', `${loc};[t]loudnorm=I=${DICH_LUFS}:TP=-1.5:LRA=11:print_format=json[o]`, '-map', '[o]', '-t', T, '-f', 'null', '-']);
      const j = JSON.parse(do1.loi.slice(do1.loi.lastIndexOf('{'), do1.loi.lastIndexOf('}') + 1));
      const chot = `loudnorm=I=${DICH_LUFS}:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
      await ffmpeg([...vao, '-filter_complex', `${loc};[t]${chot},aresample=48000[o]`, '-map', '[o]', '-t', T, '-c:a', 'aac', '-b:a', '192k', tep]);
    } finally { for (const f of [giong, tDong, tNen]) fs.unlink(f).catch(() => {}); }
    const kq: BanTron = { tep: ten, lufs: await doLufs(tep), dai: tong, coGiong, coNhac, soDong: rd.soDong, soNen: rd.soNen }; await fs.writeFile(ghi, JSON.stringify(kq)); return kq;
  })();
  dangTron.set(ck, viec); viec.finally(() => dangTron.delete(ck)).catch(() => {}); return viec;
}
