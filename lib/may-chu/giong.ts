// Cổng giọng: mọi động cơ giọng cắm vào đây qua cùng một hàm doc(lời) -> tệp tiếng thô. Phần còn lại của phần mềm không biết động cơ nào đang chạy.
// Sau động cơ là một dây chuyền chung: chỉnh cao độ và tốc độ theo hồ sơ giọng, cắt khoảng lặng hai đầu, cân âm lượng, đo độ dài và đường bao.
import { spawn } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chuDoc, chuKyTron, dongCoCua, GIONG, giongCua, khoaTieng, NHAC, NHIP_BIEN, AM_NHAC_MAC_DINH, tocCua, trangTieng, xepCau } from '../tieng';
import { tongGiay, type TPhim } from '../schema';
import type { TLenh } from '../ops';

export const THU_MUC_TIENG = path.join(process.cwd(), 'du-lieu', 'tieng'), THU_MUC_NHAC = path.join(process.cwd(), 'du-lieu', 'nhac');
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

interface DongCo { sanSang(): Promise<string | null>; doc(loi: string, tepRa: string, ngon?: string): Promise<void> }
/** Giọng máy Mac theo ngôn ngữ phim: lấy giọng đầu tiên có trong danh sách ưu tiên, bỏ các giọng đùa (Bells, Bubbles...). */
const UU_TIEN: Record<string, [string, string[]]> = { vi: ['vi_VN', ['Linh']], en: ['en_US', ['Samantha', 'Alex', 'Daniel', 'Flo', 'Eddy']], ja: ['ja_JP', ['Kyoko', 'Flo', 'Eddy']], es: ['es_ES', ['Monica', 'Flo', 'Eddy']], fr: ['fr_FR', ['Thomas', 'Amelie', 'Flo', 'Eddy']], ko: ['ko_KR', ['Yuna', 'Flo', 'Eddy']], zh: ['zh_CN', ['Tingting', 'Flo', 'Eddy']] };
export function chonGiongMac(dsSay: string, ngon = 'vi'): string | null {
  const [vung, uu] = UU_TIEN[ngon] ?? UU_TIEN.vi;
  const co = dsSay.split('\n').map(d => d.match(/^(.*?)\s+([a-z]{2}_[A-Z]{2})\s+#/)).filter((m): m is RegExpMatchArray => !!m && m[2] === vung).map(m => m[1].trim());
  for (const t of uu) { const g = co.find(c => c === t || c.startsWith(t + ' (')); if (g) return g; }
  return co[0] ?? null;
}
const DONG_CO: Record<string, DongCo> = {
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
    const dc = DONG_CO[dongCo], hs = GIONG[giong] ?? GIONG.ke; if (!dc) throw new Error(`Không có động cơ giọng "${dongCo}"`);
    const lyDo = await dc.sanSang(); if (lyDo) throw new Error(`Động cơ giọng chưa sẵn sàng: ${lyDo}`);
    await fs.mkdir(THU_MUC_TIENG, { recursive: true });
    const tho = path.join(os.tmpdir(), `taki-${k}-${Date.now()}.aiff`);
    try {
      await dc.doc(chuDoc(cau), tho, ngon);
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
  const dc = dongCoCua(p), toc = tocCua(p), lenh: TLenh[] = []; let soCau = 0, soMoi = 0;
  for (const i of ds) {
    const c = p.canh[i], kq: CauTieng[] = [];
    for (const l of c.loi) { const d = p.dienVien.find(x => x.id === l[0]) ?? p.dienVien[0]; kq.push(await docCau(dc, giongCua(d), toc, l[2], p.ngon ?? 'vi')); }
    const { bd, daiCanh } = xepCau(kq.map(x => x.dai));
    lenh.push({ op: 'dat', duong: `canh.${i}.tieng`, giaTri: kq.map((x, j) => ({ k: x.k, bd: bd[j], dai: x.dai, bien: x.bien })) }, { op: 'dat', duong: `canh.${i}.dai`, giaTri: Math.min(40, daiCanh) });
    soCau += kq.length; soMoi += kq.filter(x => x.moi).length;
  }
  return { lenh, soCau, soMoi, soCanh: ds.length };
}

async function doLufs(tep: string): Promise<number | null> {
  const r = await chay('ffmpeg', ['-hide_banner', '-nostats', '-i', tep, '-map', '0:a:0', '-af', 'ebur128', '-f', 'null', '-']).catch(() => null);
  const m = r?.loi.match(/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/); return m ? Number(m[1]) : null;
}
export { doLufs };
export interface BanTron { tep: string; lufs: number | null; dai: number; coGiong: boolean; coNhac: boolean }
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
      if (tr[i] === 'du') for (const t of c.tieng!) { const m = await docMau(path.join(THU_MUC_TIENG, t.k + '.wav')).catch(() => null); if (!m) continue; coGiong = true; const tu = Math.round((a + t.bd) * TAN_SO); for (let j = 0; j < m.length && tu + j < day.length; j++) { const v = day[tu + j] + m[j]; day[tu + j] = v > 32767 ? 32767 : v < -32768 ? -32768 : v; } }
      a += c.dai; }
    const nhac = p.nhac && NHAC[p.nhac] ? path.join(THU_MUC_NHAC, NHAC[p.nhac].tep) : null, coNhac = !!nhac && (p.amNhac ?? AM_NHAC_MAC_DINH) > 0;
    const giong = path.join(os.tmpdir(), `taki-giong-${ck}.wav`); await fs.writeFile(giong, ghiWav(day));
    try {
      const T = tong.toFixed(2), vao = ['-i', giong, ...(coNhac ? ['-stream_loop', '-1', '-i', nhac!] : [])];
      // Nhạc đứng sau giọng: bộ nén lấy giọng làm tín hiệu điều khiển, có lời thì nhạc tự lùi xuống, hết lời thì nhạc trở lại.
      // Nhạc được cân về cùng một mức trước (bài nào cũng to như nhau), rồi mới chỉnh theo độ to người dùng chọn: 0,5 là mức nhạc nền vừa phải, nghe rõ lúc nghỉ và lùi hẳn xuống lúc có lời.
      const am = ((p.amNhac ?? AM_NHAC_MAC_DINH) * 1.2).toFixed(3), hai = 'aformat=channel_layouts=stereo', tron = coNhac
        ? `[0:a]aresample=48000,${hai},asplit=2[g][dk];[1:a]aresample=48000,${hai},atrim=0:${T},loudnorm=I=-24:TP=-3:LRA=7,volume=${am},afade=t=in:d=0.6,afade=t=out:st=${Math.max(0, tong - 1.2).toFixed(2)}:d=1.2[n];[n][dk]sidechaincompress=threshold=0.04:ratio=5:attack=40:release=600[nh];[g][nh]amix=inputs=2:normalize=0:duration=first[t]`
        : `[0:a]aresample=48000,${hai}[t]`;
      if (!coGiong && !coNhac) { await ffmpeg([...vao, '-filter_complex', tron, '-map', '[t]', '-t', T, '-c:a', 'aac', '-b:a', '128k', tep]); const kq = { tep: ten, lufs: null, dai: tong, coGiong, coNhac }; await fs.writeFile(ghi, JSON.stringify(kq)); return kq; }
      // Hai lượt: lượt đầu đo, lượt sau kéo thẳng về đích, nên không bị bơm âm lượng lên xuống giữa chừng.
      const do1 = await chay('ffmpeg', ['-hide_banner', '-nostats', ...vao, '-filter_complex', `${tron};[t]loudnorm=I=${DICH_LUFS}:TP=-1.5:LRA=11:print_format=json[o]`, '-map', '[o]', '-t', T, '-f', 'null', '-']);
      const j = JSON.parse(do1.loi.slice(do1.loi.lastIndexOf('{'), do1.loi.lastIndexOf('}') + 1));
      const chot = `loudnorm=I=${DICH_LUFS}:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
      await ffmpeg([...vao, '-filter_complex', `${tron};[t]${chot},aresample=48000[o]`, '-map', '[o]', '-t', T, '-c:a', 'aac', '-b:a', '192k', tep]);
    } finally { fs.unlink(giong).catch(() => {}); }
    const kq: BanTron = { tep: ten, lufs: await doLufs(tep), dai: tong, coGiong, coNhac }; await fs.writeFile(ghi, JSON.stringify(kq)); return kq;
  })();
  dangTron.set(ck, viec); viec.finally(() => dangTron.delete(ck)).catch(() => {}); return viec;
}
