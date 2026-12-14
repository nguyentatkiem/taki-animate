// Bộ chạy dây chuyền 10 trạm. Mỗi việc là một thư mục trong du-lieu/day-chuyen: viec.json giữ trạng thái,
// các tệp còn lại là sản phẩm từng trạm. Lưu sau mỗi bước nên máy chủ tắt giữa chừng thì chạy tiếp từ trạm dang dở.
// Không bao giờ đăng lên mạng: trạm cuối chỉ đóng gói.
import { promises as fs, existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { goiAI, heThongCT, loiNhacCT, rutJson, type AnhGui } from '../ai';
import { bangSuKien, CAU_TIM, dongSoatThanhChu, HE_THONG_CHAM_GOI, HE_THONG_SOAT, HE_THONG_SOAT_HINH, HE_THONG_SU_KIEN, heThongChamKB, heThongGoi, heThongSan, loiNhacChamKB, loiNhacSan, loiNhacSuKien, themBienKich } from '../ai-day-chuyen';
import { cauBatThuong, chuanHashtag, congSoat, DIEM_DUYET, LA_KIEN_THUC, locSuKien, NGUONG_GOI, NGUONG_KB, tongDiem, tramDo, trungVoi, tuCam, TRAM, TRAN_MAC_DINH, type CheDo, type Diem, type DongSoat, type KieuCau, type Nguon, type SuKien, type Viec } from '../day-chuyen';
import { KHO } from '../kho';
import { BanTho, CONG_THUC, dungPhim, nanBanTho, type TBanTho } from '../mau-canh';
import { apLenh } from '../ops';
import { soat } from '../soat';
import { demTieng, kiemPhim, tongGiay, type TPhim } from '../schema';
import { longTieng } from './giong';
import { traCuu } from './tra-cuu';

export const THU_MUC_DC = path.join(process.cwd(), 'du-lieu', 'day-chuyen');
interface KhoDC { viec: Map<string, Viec>; dangChay: boolean; nap: boolean; hen?: ReturnType<typeof setTimeout> }
const G: KhoDC = ((globalThis as unknown as { __takiDC?: KhoDC }).__takiDC ??= { viec: new Map(), dangChay: false, nap: false });
const thuMuc = (id: string) => path.join(THU_MUC_DC, id);
export const idHopLe = (id: unknown): id is string => typeof id === 'string' && /^[a-z0-9-]{6,40}$/.test(id);

function napHet() {
  if (G.nap) return; G.nap = true;
  if (!existsSync(THU_MUC_DC)) return;
  for (const id of readdirSync(THU_MUC_DC)) { const f = path.join(THU_MUC_DC, id, 'viec.json'); if (idHopLe(id) && existsSync(f) && !G.viec.has(id)) { try { G.viec.set(id, JSON.parse(readFileSync(f, 'utf8'))); } catch { /* tệp hỏng thì bỏ qua */ } } }
}
// Ghi lần lượt từng việc một (nối chuỗi), vì thanh tiến độ gọi lưu liên tục mà không chờ.
const hangLuu = new Map<string, Promise<void>>();
function luu(v: Viec): Promise<void> {
  const ghi = async () => { await fs.mkdir(thuMuc(v.id), { recursive: true }); const tam = path.join(thuMuc(v.id), `viec.json.${process.pid}.tam`); await fs.writeFile(tam, JSON.stringify(v, null, 1)); await fs.rename(tam, path.join(thuMuc(v.id), 'viec.json')); };
  const p = (hangLuu.get(v.id) ?? Promise.resolve()).then(ghi, ghi); hangLuu.set(v.id, p.catch(() => {})); return p;
}
export const viet = (id: string, ten: string, du: unknown) => fs.writeFile(path.join(thuMuc(id), ten), typeof du === 'string' || Buffer.isBuffer(du) ? du : JSON.stringify(du, null, 1));
export async function doc<T>(id: string, ten: string): Promise<T | null> { try { return JSON.parse(await fs.readFile(path.join(thuMuc(id), ten), 'utf8')) as T; } catch { return null; } }

export function dsViec(): Viec[] { napHet(); return [...G.viec.values()].sort((a, b) => b.tao - a.tao); }
export function layViec(id: string): Viec | undefined { napHet(); return G.viec.get(id); }

export interface YeuCau { deTai?: string; goiY?: string; ma: string; kho?: Viec['kho']; cheDo?: CheDo; tran?: number; phim: TPhim }
export async function themViec(y: YeuCau): Promise<Viec> {
  napHet();
  if (!CONG_THUC[y.ma]) throw new Error('Không có công thức này');
  const deTai = (y.deTai ?? '').trim().slice(0, 300), id = new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 8);
  const v: Viec = { id, tao: Date.now(), deTai, tuSan: !deTai, goiY: y.goiY?.trim().slice(0, 200) || undefined, ma: y.ma, kho: y.kho ?? y.phim.kho, cheDo: y.cheDo ?? 'b', tran: Math.max(6, Math.min(80, y.tran ?? TRAN_MAC_DINH)),
    soLanAI: 0, tt: 'cho', daDuyet: [], tram: TRAM.map(() => ({ tt: 'chua', soAI: 0 })), nhatKy: [{ luc: Date.now(), tram: -1, chu: deTai ? `Nhận đề tài: ${deTai}` : `Nhận việc tự săn đề tài${y.goiY ? ` theo hướng: ${y.goiY}` : ''}` }], kq: {} };
  // Phim gốc: lấy đoàn diễn viên, phong cách, giọng của phim đang mở; bỏ cảnh và tiếng.
  const goc = { ...y.phim, kho: v.kho, canh: [{ ...y.phim.canh[0], tieng: undefined }] };
  G.viec.set(id, v); await luu(v); await viet(id, 'goc.json', goc); kichHang(); return v;
}

export async function lenhViec(id: string, lenh: string, o: { tram?: number; tran?: number } = {}): Promise<Viec> {
  const v = layViec(id); if (!v) throw new Error('Không thấy việc này');
  const ghi = (chu: string) => v.nhatKy.push({ luc: Date.now(), tram: tramDo(v), chu });
  if (lenh === 'duyet') { if (v.tt !== 'dung' || !v.choDuyet) throw new Error('Việc này không chờ duyệt'); const i = tramDo(v);
    if (v.choDuyet === 'cong') { v.tram[i].tt = 'xong'; v.tram[i].kt = Date.now(); ghi(`Bạn cho qua cổng kiểm trạm ${i + 1} dù chưa đạt`); }
    else if (v.choDuyet === 'tran') { v.tran = Math.max(v.soLanAI + 4, Math.min(80, o.tran ?? v.tran + 8)); ghi(`Bạn nâng trần lên ${v.tran} lần gọi AI`); }
    else { v.daDuyet.push(v.choDuyet === 'buoc' ? `t${i}` : v.choDuyet); ghi(v.choDuyet === 'kb' ? 'Bạn duyệt kịch bản' : v.choDuyet === 'xuat' ? 'Bạn duyệt cho xuất' : `Bạn cho chạy trạm ${i + 1}`); }
    v.tt = 'cho'; v.choDuyet = undefined; v.lyDo = undefined; }
  else if (lenh === 'huy') { if (v.tt === 'xong') throw new Error('Việc đã xong'); v.tt = 'huy'; ghi('Bạn hủy việc'); }
  else if (lenh === 'chayLai') { if (v.tt === 'chay') throw new Error('Việc đang chạy: chờ nó dừng ở điểm duyệt hoặc hủy trước'); const k = Math.max(0, Math.min(9, o.tram ?? tramDo(v))); for (let i = k; i < 10; i++) v.tram[i] = { tt: 'chua', soAI: 0 };
    v.daDuyet = v.daDuyet.filter(d => !(d === 'kb' && k <= 3) && !(d === 'xuat' && k <= 7) && !(d.startsWith('t') && Number(d.slice(1)) >= k)); v.tt = 'cho'; v.choDuyet = undefined; v.lyDo = undefined; if (k < 9) v.kq = { ...v.kq, mp4: undefined }; ghi(`Bạn cho chạy lại từ trạm ${k + 1}`); }
  else throw new Error('Không rõ lệnh');
  await luu(v); kichHang(); return v;
}

/** Gọi khi máy chủ khởi động và khi có ai xem dây chuyền: chạy tiếp hàng chờ, kể cả việc đang dở lúc máy chủ tắt. */
export function kichHang(treMs = 0) { if (G.hen) return; G.hen = setTimeout(() => { G.hen = undefined; chayHang().catch(e => console.error('[dây chuyền]', e)); }, treMs); }
async function chayHang() {
  if (G.dangChay) return; G.dangChay = true;
  try { for (;;) { const v = dsViec().reverse().find(x => x.tt === 'chay') ?? dsViec().reverse().find(x => x.tt === 'cho'); if (!v) break; await chayViec(v); } }
  finally { G.dangChay = false; }
}

class VuotTran extends Error {}
class DaHuy extends Error {}
interface Ctx { v: Viec; i: number; ai: (heThong: string, loi: string, anh?: AnhGui[], model?: string) => Promise<string>; ghi: (chu: string, loai?: 'loi' | 'cong' | 'canh') => void; tien: (k: number, chu: string) => void }
interface KetTram { tom: string; cong: { dat: boolean; chu: string }; bo?: boolean }
const MO_HINH_CHAM = process.env.TAKI_MODEL_CHAM || 'opus';
/** Kịch bản quyết định chất lượng nên dùng model lớn (đặc tả mục 4.3); việc lặp lại dùng model mặc định. */
const MO_HINH_VIET = process.env.TAKI_MODEL_VIET || 'opus';

async function chayViec(v: Viec) {
  v.tt = 'chay'; await luu(v);
  for (;;) {
    if ((v.tt as Viec['tt']) === 'huy') return;
    const i = tramDo(v); if (i < 0) { v.tt = 'xong'; v.tienDo = undefined; v.nhatKy.push({ luc: Date.now(), tram: 9, chu: 'Xong cả dây chuyền. Chưa đăng đâu cả: gói đăng bài chờ bạn duyệt.' }); await luu(v); return; }
    const dung = v.cheDo === 'b' ? (i === DIEM_DUYET.kb && !v.daDuyet.includes('kb') ? 'kb' : i === DIEM_DUYET.xuat && !v.daDuyet.includes('xuat') ? 'xuat' : null) : v.cheDo === 'c' && i > 0 && !v.daDuyet.includes(`t${i}`) ? 'buoc' : null;
    if (dung) { v.tt = 'dung'; v.choDuyet = dung; v.lyDo = dung === 'kb' ? 'Kịch bản và bảng soát sự thật xong, chờ bạn duyệt' : dung === 'xuat' ? 'Phim đã dựng và lồng tiếng, chờ bạn duyệt trước khi xuất MP4' : `Chờ bạn cho chạy trạm ${i + 1}: ${TRAM[i].ten}`; v.tienDo = undefined; await luu(v); return; }
    const t = v.tram[i]; t.tt = 'chay'; t.bd = Date.now(); t.cong = undefined; v.tienDo = { tram: i, k: 0, chu: `Trạm ${i + 1}: ${TRAM[i].ten}` }; await luu(v);
    const ctx: Ctx = {
      v, i,
      ai: async (heThong, loi, anh, model) => { if (v.tt === 'huy') throw new DaHuy(); if (v.soLanAI >= v.tran) throw new VuotTran(); v.soLanAI++; t.soAI++; await luu(v); return goiAI(heThong, loi, anh, model); },
      ghi: (chu, loai) => { v.nhatKy.push({ luc: Date.now(), tram: i, chu, ...(loai ? { loai } : {}) }); },
      tien: (k, chu) => { v.tienDo = { tram: i, k, chu }; luu(v).catch(() => {}); },
    };
    try {
      const kq = await CAC_TRAM[i](ctx);
      t.kt = Date.now(); t.tom = kq.tom; t.cong = kq.cong; ctx.ghi(`${kq.tom}`); ctx.ghi(`Cổng kiểm: ${kq.cong.chu}`, kq.cong.dat ? 'cong' : 'loi');
      if (kq.cong.dat || kq.bo) t.tt = kq.bo ? 'bo' : 'xong';
      else { t.tt = 'chua'; v.tt = 'dung'; v.choDuyet = 'cong'; v.lyDo = `Trạm ${i + 1} chưa qua cổng kiểm: ${kq.cong.chu}`; v.tienDo = undefined; await luu(v); return; }
      await luu(v);
    } catch (e) {
      t.kt = Date.now(); v.tienDo = undefined;
      if (e instanceof DaHuy) { t.tt = 'chua'; await luu(v); return; }
      if (e instanceof VuotTran) { t.tt = 'chua'; v.tt = 'dung'; v.choDuyet = 'tran'; v.lyDo = `Đã dùng hết trần ${v.tran} lần gọi AI cho phim này`; ctx.ghi(v.lyDo, 'loi'); await luu(v); return; }
      if ((v.tt as Viec['tt']) === 'huy') { t.tt = 'chua'; await luu(v); return; }
      t.tt = 'loi'; v.tt = 'loi'; v.lyDo = `Trạm ${i + 1} lỗi: ${(e as Error).message}`; ctx.ghi(v.lyDo, 'loi'); await luu(v); return;
    }
  }
}

// ---------- 10 trạm ----------
const json = <T>(s: string) => rutJson(s) as T;
const tenPhimCu = () => { const ds = dsViec().filter(x => x.tt !== 'huy').map(x => x.deTai).filter(Boolean); try { for (const f of readdirSync(path.join(process.cwd(), 'du-lieu', 'phim'))) { try { ds.push(JSON.parse(readFileSync(path.join(process.cwd(), 'du-lieu', 'phim', f), 'utf8')).ten); } catch { /* bỏ */ } } } catch { /* bỏ */ } return ds.filter(Boolean) as string[]; };

async function tram1San(c: Ctx): Promise<KetTram> {
  const cu = tenPhimCu().filter(x => x !== c.v.deTai || !c.v.tuSan);
  if (!c.v.tuSan) {
    const khac = dsViec().filter(x => x.id !== c.v.id && x.tt !== 'huy').map(x => x.deTai).concat(tenPhimCu().filter(x => x !== c.v.deTai)), trung = trungVoi(c.v.deTai, khac);
    await viet(c.v.id, 'de-tai.json', { chon: c.v.deTai, ds: [] });
    return { tom: 'Đề tài do bạn đưa, không cần săn', cong: trung ? { dat: false, chu: `Gần trùng với phim đã làm "${trung}"` } : { dat: true, chu: `Không trùng ${khac.length} phim cũ` } };
  }
  c.tien(0.2, 'Agent đang nghĩ 10 đề tài');
  const r = json<{ deTai?: { t?: string; diem?: number; lyDo?: string }[] }>(await c.ai(heThongSan(c.v.ma), loiNhacSan(cu, c.v.goiY)));
  const ds = (r.deTai ?? []).filter(d => typeof d.t === 'string' && d.t.trim()).map(d => ({ t: d.t!.trim().slice(0, 200), diem: Math.max(0, Math.min(100, Number(d.diem) || 0)), lyDo: String(d.lyDo ?? '').slice(0, 200), trung: trungVoi(d.t!, cu) }));
  const con = ds.filter(d => !d.trung).sort((a, b) => b.diem - a.diem);
  await viet(c.v.id, 'de-tai.json', { chon: con[0]?.t ?? null, ds });
  if (!con.length) return { tom: `Agent đưa ${ds.length} đề tài nhưng đều trùng phim cũ`, cong: { dat: false, chu: 'Không còn đề tài nào không trùng' } };
  c.v.deTai = con[0].t;
  return { tom: `Săn ${ds.length} đề tài, loại ${ds.length - con.length} cái trùng, chọn "${con[0].t}" (${con[0].diem} điểm)`, cong: { dat: true, chu: `Không trùng ${cu.length} phim cũ` } };
}

async function tram2TraCuu(c: Ctx): Promise<KetTram> {
  c.tien(0.1, 'Đang tìm nguồn trên mạng');
  const { nguon, ghi } = await traCuu((CAU_TIM[c.v.ma] ?? (d => [d]))(c.v.deTai)); ghi.forEach(g => c.ghi(g));
  await viet(c.v.id, 'nguon.json', nguon);
  if (nguon.length < 2) return { tom: `Chỉ tìm được ${nguon.length} trang nguồn`, cong: { dat: false, chu: 'Cần ít nhất 2 trang nguồn. Kiểm tra máy tìm SearXNG (cổng 8890) có đang chạy không' } };
  c.tien(0.5, `Agent đang đọc ${nguon.length} trang nguồn`);
  const r = json<{ suKien?: { t?: unknown; nguon?: unknown }[]; mauThuan?: unknown[] }>(await c.ai(HE_THONG_SU_KIEN, loiNhacSuKien(c.v.deTai, nguon)));
  const { giu, loai } = locSuKien(r.suKien ?? [], nguon), mauThuan = (r.mauThuan ?? []).map(String).filter(Boolean).slice(0, 8);
  loai.forEach(l => c.ghi(`Loại dòng "${l.t.slice(0, 80)}": ${l.lyDo}`, 'canh')); mauThuan.forEach(m => c.ghi(`Nguồn mâu thuẫn: ${m}`, 'canh'));
  await viet(c.v.id, 'su-kien.json', { suKien: giu, loai, mauThuan });
  return { tom: `Bảng sự kiện ${giu.length} dòng từ ${nguon.length} trang (${nguon.map(n => n.mien).join(', ')})${mauThuan.length ? `, ${mauThuan.length} chỗ nguồn mâu thuẫn` : ''}`, cong: giu.length >= 5 ? { dat: true, chu: `Giữ ${giu.length} dòng có nguồn, loại ${loai.length} dòng không nguồn hoặc số không khớp nguồn` } : { dat: false, chu: `Chỉ còn ${giu.length} dòng có nguồn, cần ít nhất 5` } };
}

export const kichBanChu = (tho: TBanTho) => tho.canh.map((x, i) => `Cảnh ${i + 1} [${x.nhip ?? ''} · ${x.mau}]${x.td ? ` chữ: ${x.td}` : ''}${x.muc?.length ? ` hình: ${x.muc.map(m => m.v ? `${m.v} ${m.t}` : m.t).join(' / ')}` : ''}${x.nguon?.length ? ` (dòng ${x.nguon.join(', ')})` : ''}\n${x.loi.map((l, j) => `  c${i + 1}.${j + 1} ${l[0]}: ${l[2]}`).join('\n')}`).join('\n');
interface LanViet { lan: number; diem?: Diem; tong: number; sua: string[]; lech: string[] }
interface KichBan { tho: TBanTho; tong: number; diem?: Diem; lan: LanViet[]; gopY?: string[] }

async function vietKichBan(c: Ctx, gopY?: string[]): Promise<KetTram> {
  const goc = (await doc<TPhim>(c.v.id, 'goc.json'))!, sk = (await doc<{ suKien: SuKien[] }>(c.v.id, 'su-kien.json'))?.suKien ?? [], nguon = (await doc<Nguon[]>(c.v.id, 'nguon.json')) ?? [];
  const he = heThongCT(c.v.ma) + themBienKich(sk, nguon), bang = bangSuKien(sk, nguon), cu = gopY ? await doc<KichBan>(c.v.id, 'kich-ban.json') : null;
  let loiTruoc: string[] | undefined = gopY ? [`Bản trước bị agent Soát sự thật trả lại: ${gopY.join('; ')}. Sửa đúng các câu đó theo bảng sự kiện, giữ phần còn lại.`] : undefined;
  const lan: LanViet[] = cu?.lan ?? []; let tot: KichBan | null = null, truoc: TBanTho | null = cu?.tho ?? null;
  for (let n = 0; n < 3; n++) {
    c.tien(0.1 + n * 0.3, `Agent Biên kịch viết bản ${lan.length + 1}`);
    // Viết lại thì đưa bản trước kèm góp ý của giám khảo: agent sửa trên bản đó, không viết lại từ đầu, nên điểm tăng dần.
    const loiNhac = loiNhacCT(goc, c.v.deTai, loiTruoc) + (truoc && loiTruoc ? `\n\nBẢN TRƯỚC CỦA BẠN (sửa trên bản này, giữ chỗ tốt, làm đúng từng góp ý):\n${kichBanChu(truoc)}` : '');
    let tho: TBanTho;
    try { const r = BanTho.safeParse(nanBanTho(json(await c.ai(he, loiNhac, [], MO_HINH_VIET)))); if (!r.success) { loiTruoc = r.error.issues.slice(0, 8).map(x => `${x.path.join('.')}: ${x.message}`); lan.push({ lan: lan.length + 1, tong: 0, sua: loiTruoc, lech: [] }); continue; } tho = r.data; }
    catch (e) { if (e instanceof VuotTran || e instanceof DaHuy) throw e; loiTruoc = [(e as Error).message]; lan.push({ lan: lan.length + 1, tong: 0, sua: loiTruoc, lech: [] }); continue; }
    const { kq, lech } = dungPhim(goc, c.v.ma, tho), loiDung = kq.ok ? [] : kq.loi.slice(0, 6);
    c.tien(0.25 + n * 0.3, `Giám khảo chấm bản ${lan.length + 1}`);
    const d = json<Partial<Diem> & { sua?: unknown[] }>(await c.ai(heThongChamKB(c.v.ma), loiNhacChamKB(kichBanChu(tho), bang), [], MO_HINH_CHAM));
    const diem = { hook: Number(d.hook) || 0, camXuc: Number(d.camXuc) || 0, giaTri: Number(d.giaTri) || 0, deHieu: Number(d.deHieu) || 0, cta: Number(d.cta) || 0 }, tong = tongDiem(diem), sua = (d.sua ?? []).map(String).slice(0, 8);
    lan.push({ lan: lan.length + 1, diem, tong, sua, lech: [...lech, ...loiDung] }); c.ghi(`Bản ${lan.length}: ${tong}/100${lech.length + loiDung.length ? `, lệch công thức ${lech.length + loiDung.length} chỗ` : ''}`);
    const dat = tong >= NGUONG_KB && !lech.length && !loiDung.length;
    if (kq.ok && (!tot || (dat ? 1000 : 0) + tong > (tot.tong >= NGUONG_KB ? 1000 : 0) + tot.tong)) tot = { tho, tong, diem, lan, gopY };
    if (dat) break;
    truoc = tot?.tho ?? tho; // sửa tiếp trên bản điểm cao nhất, không trên bản vừa viết
    loiTruoc = [...lech, ...loiDung, ...sua, `Giám khảo chấm ${tong}/100, cần từ ${NGUONG_KB}`];
  }
  if (!tot) { await viet(c.v.id, 'kich-ban-loi.json', lan); throw new Error(`Agent Biên kịch không viết được bản hợp lệ sau ${lan.length} lần: ${(loiTruoc ?? []).slice(0, 3).join('; ')}`); }
  tot.lan = lan; await viet(c.v.id, 'kich-ban.json', tot); c.v.kq.diemKB = tot.tong; c.v.kq.ten = tot.tho.ten;
  const lechCuoi = lan.find(l => l.tong === tot!.tong)?.lech ?? [];
  return { tom: `Kịch bản "${tot.tho.ten}": ${tot.tho.canh.length} cảnh, ${tot.tong}/100 sau ${lan.length} lần viết`, cong: tot.tong >= NGUONG_KB && !lechCuoi.length ? { dat: true, chu: `${tot.tong}/100, từ ${NGUONG_KB} là đạt` } : { dat: false, chu: `Điểm cao nhất ${tot.tong}/100${lechCuoi.length ? `, còn lệch: ${lechCuoi.slice(0, 2).join('; ')}` : ''}, cần từ ${NGUONG_KB}` } };
}

async function soatMotLan(c: Ctx, k: number): Promise<{ ds: DongSoat[]; cong: ReturnType<typeof congSoat> }> {
  const kb = (await doc<KichBan>(c.v.id, 'kich-ban.json'))!, sk = (await doc<{ suKien: SuKien[] }>(c.v.id, 'su-kien.json'))?.suKien ?? [], nguon = (await doc<Nguon[]>(c.v.id, 'nguon.json')) ?? [];
  c.tien(k, 'Agent Soát sự thật đọc từng câu');
  const r = json<{ cau?: { ma?: string; kieu?: string; suKien?: unknown[]; ghi?: string }[] }>(await c.ai(HE_THONG_SOAT, `BẢNG SỰ KIỆN:\n${bangSuKien(sk, nguon)}\n\nKỊCH BẢN:\n${kichBanChu(kb.tho)}`, [], MO_HINH_CHAM));
  const theo = new Map((r.cau ?? []).map(x => [String(x.ma ?? '').trim(), x])), KIEU = ['nguon', 'vidu', 'ke', 'thieu', 'sai'];
  const ds: DongSoat[] = kb.tho.canh.flatMap((x, i) => x.loi.map((l, j) => { const m = theo.get(`c${i + 1}.${j + 1}`), kieu = (m && KIEU.includes(String(m.kieu)) ? m.kieu : 'thieu') as KieuCau;
    return { canh: i + 1, cau: j + 1, chu: l[2], kieu, suKien: (m?.suKien ?? []).map(Number).filter(n => sk.some(s => s.so === n)), ghi: m ? String(m.ghi ?? '').slice(0, 200) : 'agent soát bỏ sót câu này, tính là thiếu nguồn' }; }));
  return { ds, cong: congSoat(c.v.ma, ds) };
}
async function tram4Soat(c: Ctx): Promise<KetTram> {
  let s = await soatMotLan(c, 0.1);
  if (!s.cong.dat) { c.ghi(`Lần soát 1: ${s.cong.chu}. Trả lại Agent Biên kịch sửa ${s.cong.xau.length} câu`, 'canh'); await vietKichBan(c, dongSoatThanhChu(s.ds)); s = await soatMotLan(c, 0.7); }
  await viet(c.v.id, 'soat-su-that.json', s.ds);
  return { tom: `Soát ${s.ds.length} câu${LA_KIEN_THUC(c.v.ma) ? ' (phim kiến thức: câu nào cũng phải có nguồn)' : ''}`, cong: { dat: s.cong.dat, chu: s.cong.dat ? s.cong.chu : `${s.cong.chu}. Câu chưa qua: ${s.cong.xau.slice(0, 3).map(d => `cảnh ${d.canh} "${d.chu.slice(0, 50)}"`).join('; ')}` } };
}

/** Tự áp các cách sửa của agent soát (tách câu dài, chỉnh nhịp, chỉnh vị trí), tối đa 3 vòng. Không đụng phần tiếng. */
export function tuSua(p: TPhim, loaiTieng = false): { phim: TPhim; so: number } {
  let phim = p, so = 0;
  for (let vong = 0; vong < 3; vong++) { const ds = soat(phim).filter(d => d.sua.length && (loaiTieng ? d.loai === 'tieng' : d.loai !== 'tieng')); if (!ds.length) break; let doi = false;
    for (const d of ds) { const k = apLenh(phim, d.sua); if (k.ok) { phim = k.phim; so++; doi = true; } } if (!doi) break; }
  return { phim, so };
}
async function tram5DaoDien(c: Ctx): Promise<KetTram> {
  const goc = (await doc<TPhim>(c.v.id, 'goc.json'))!, kb = (await doc<KichBan>(c.v.id, 'kich-ban.json'))!, { kq, lech } = dungPhim(goc, c.v.ma, kb.tho);
  if (!kq.ok) return { tom: 'Không dựng được tệp phim từ kịch bản', cong: { dat: false, chu: kq.loi.slice(0, 3).join('; ') } };
  const { phim, so } = tuSua(kq.phim), bc = soat(phim).filter(d => d.loai === 'bc');
  await viet(c.v.id, 'phim.json', phim); c.v.kq.ten = phim.ten; c.v.kq.dai = Math.round(tongGiay(phim) * 10) / 10;
  return { tom: `Dựng ${phim.canh.length} cảnh, ${c.v.kq.dai} giây, khổ ${phim.kho}; agent soát tự sửa ${so} chỗ${lech.length ? `; lệch công thức: ${lech.join('; ')}` : ''}`, cong: bc.length ? { dat: false, chu: bc.map(d => d.moTa).join('; ') } : { dat: true, chu: 'Tệp phim hợp lệ, không lỗi bố cục' } };
}
async function tram6TuyenVai(c: Ctx): Promise<KetTram> {
  const goc = (await doc<TPhim>(c.v.id, 'goc.json'))!, kb = (await doc<KichBan>(c.v.id, 'kich-ban.json'))!, p = (await doc<TPhim>(c.v.id, 'phim.json'))!;
  const thieuVat = [...new Set(kb.tho.canh.map(x => x.vat).filter((x): x is string => !!x && !KHO.doVat[x]))], thieuBc = [...new Set(kb.tho.canh.map(x => x.bc).filter((x): x is string => !!x && !KHO.boiCanh[x]))];
  const moi = p.dienVien.filter(d => !goc.dienVien.some(x => x.id === d.id)).map(d => d.ten), vat = new Set(p.canh.flatMap(x => [...x.dv.map(d => d.id), ...(x.hinh?.vat ? [x.hinh.vat] : [])])), bc = new Set(p.canh.map(x => x.bc));
  [...thieuVat.map(x => `đồ vật "${x}"`), ...thieuBc.map(x => `bối cảnh "${x}"`)].forEach(x => c.ghi(`Kho chưa có ${x}: đã dùng thứ có sẵn thay. Vẽ mới bằng AI làm ở Lô 7`, 'canh'));
  const k = kiemPhim(p);
  return { tom: `Đoàn ${p.dienVien.length} diễn viên${moi.length ? ` (thêm ${moi.join(', ')})` : ''}, ${bc.size} bối cảnh, ${vat.size} đồ vật, tất cả lấy từ kho${thieuVat.length + thieuBc.length ? `; ${thieuVat.length + thieuBc.length} thứ kho chưa có đã thay bằng thứ có sẵn` : ''}`, cong: k.ok ? { dat: true, chu: 'Mọi nhân vật, bối cảnh, đồ vật trong phim đều có trong kho' } : { dat: false, chu: k.loi.slice(0, 3).join('; ') } };
}
async function tram7AnhThat(c: Ctx): Promise<KetTram> {
  const p = (await doc<TPhim>(c.v.id, 'phim.json'))!, n = p.canh.filter(x => x.anh).length;
  return { bo: true, tom: n ? `${n} cảnh dùng ảnh thật đang để khung giữ chỗ` : 'Phim không có cảnh ảnh thật', cong: { dat: true, chu: 'Bỏ qua: tìm ảnh Wikimedia kèm giấy phép làm ở Lô 8' } };
}
async function tram8LongTieng(c: Ctx): Promise<KetTram> {
  let p = (await doc<TPhim>(c.v.id, 'phim.json'))!;
  c.tien(0.1, `Đang đọc ${p.canh.reduce((a, x) => a + x.loi.length, 0)} câu`);
  const r = await longTieng(p); const k = apLenh(p, r.lenh); if (!k.ok) throw new Error('Ghi tiếng vào phim lỗi: ' + k.loi.join('; '));
  const s = tuSua(k.phim, true); p = s.phim;
  const cau = p.canh.flatMap((x, i) => (x.tieng ?? []).map((t, j) => ({ canh: i + 1, chu: x.loi[j]?.[2] ?? '', tieng: demTieng(x.loi[j]?.[2] ?? ''), dai: t.dai }))), la = cauBatThuong(cau);
  la.forEach(x => c.ghi(`Cảnh ${x.canh}: "${x.chu.slice(0, 50)}" đọc ${x.toc.toFixed(1)} tiếng mỗi giây, nghi đọc sai`, 'canh'));
  await viet(c.v.id, 'phim.json', p); c.v.kq.dai = Math.round(tongGiay(p) * 10) / 10;
  return { tom: `Lồng ${r.soCau} câu (${r.soMoi} câu đọc mới, còn lại dùng lại tiếng đã có), phim dài ${c.v.kq.dai} giây${s.so ? `, chỉnh ${s.so} cảnh cho khớp giọng` : ''}. Chưa đọc lại bằng nhận dạng giọng: máy chưa có model Whisper`, cong: la.length ? { dat: false, chu: `${la.length} câu đọc nhanh hoặc chậm bất thường` } : { dat: true, chu: `${cau.length} câu, tốc độ đọc câu nào cũng trong khoảng 1,6 đến 7,5 tiếng mỗi giây` } };
}

function timChrome(): string | undefined {
  if (process.env.TAKI_CHROME && existsSync(process.env.TAKI_CHROME)) return process.env.TAKI_CHROME;
  const goc = path.join(process.env.HOME ?? '', 'Library', 'Caches', 'ms-playwright');
  try { for (const d of readdirSync(goc).filter(x => x.startsWith('chromium_headless_shell')).sort().reverse()) { for (const s of ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell-mac-x64']) { const f = path.join(goc, d, s, 'chrome-headless-shell'); if (existsSync(f)) return f; } } } catch { /* không có */ }
  return undefined;
}
async function tram9Dung(c: Ctx): Promise<KetTram> {
  const p = (await doc<TPhim>(c.v.id, 'phim.json'))!, exe = timChrome();
  if (!exe) throw new Error('Không tìm thấy trình duyệt không giao diện để dựng hình (chrome-headless-shell). Cài bằng: npx playwright install chromium-headless-shell');
  await fs.mkdir(path.join(thuMuc(c.v.id), 'anh'), { recursive: true });
  const { chromium } = await import('playwright-core');
  c.tien(0.02, 'Mở trình duyệt không giao diện');
  const tr = await chromium.launch({ executablePath: exe, headless: true, args: ['--mute-audio', '--hide-scrollbars'] });
  let kqQuay: { soAnh: number; mp4: { tep: string; dai: number; mb: number; rong: number; cao: number; lufs: number | null; coGiong: boolean } };
  try {
    const trang = await tr.newPage({ viewport: { width: 800, height: 600 } });
    trang.on('console', m => { const t = m.text(); const g = /^TIEN (\S+) (.*)$/.exec(t); if (g) c.tien(0.05 + Number(g[1]) * 0.8, g[2]); else if (m.type() === 'error' && !t.includes('_next/hmr')) c.ghi(`Trình duyệt báo lỗi: ${t.slice(0, 200)}`, 'canh'); });
    // Dùng localhost, không dùng 127.0.0.1: bản dev của Next chặn nạp mã trang từ địa chỉ lạ nên trang không chạy.
    await trang.goto(`http://localhost:${process.env.PORT || 4200}/may-quay?viec=${c.v.id}`, { timeout: 180000 });
    await trang.waitForFunction('window.SAN_SANG || window.LOI', null, { timeout: 180000 });
    const loi = await trang.evaluate('window.LOI'); if (loi) throw new Error(String(loi));
    kqQuay = await trang.evaluate('window.quay()', undefined) as typeof kqQuay;
  } finally { await tr.close().catch(() => {}); }
  c.v.kq.mp4 = kqQuay.mp4.tep; c.v.kq.dai = Math.round(kqQuay.mp4.dai * 10) / 10;
  c.tien(0.88, 'Model nhìn bảng ảnh các cảnh để soát');
  const bc = soat(p).filter(d => d.loai === 'bc').map(d => d.moTa);
  let mat: { canh: number; moTa: string }[] = [], nhanXet = '';
  try { const anh = (await fs.readFile(path.join(thuMuc(c.v.id), 'anh', 'bang.jpg'))).toString('base64');
    const r = json<{ loi?: { canh?: number; moTa?: string }[]; nhanXet?: string }>(await c.ai(HE_THONG_SOAT_HINH, `Phim "${p.ten}", ${p.canh.length} cảnh, khổ ${p.kho}.`, [{ loai: 'image/jpeg', duLieu: anh }]));
    mat = (r.loi ?? []).filter(x => x.moTa).map(x => ({ canh: Number(x.canh) || 0, moTa: String(x.moTa).slice(0, 200) })); nhanXet = String(r.nhanXet ?? '');
  } catch (e) { if (e instanceof VuotTran || e instanceof DaHuy) throw e; c.ghi(`Model nhìn ảnh không soát được: ${(e as Error).message}`, 'canh'); }
  mat.forEach(x => c.ghi(`Soát hình cảnh ${x.canh}: ${x.moTa}`, 'canh'));
  await viet(c.v.id, 'soat-hinh.json', { boCuc: bc, mat, nhanXet });
  const m = kqQuay.mp4;
  return { tom: `MP4 ${m.rong}x${m.cao}, ${m.dai.toFixed(1)} giây, ${m.mb} MB${m.lufs !== null ? `, âm lượng ${m.lufs} LUFS` : ''}; ${kqQuay.soAnh} ảnh cảnh. Model nhìn ảnh báo ${mat.length} chỗ cần xem${nhanXet ? `: ${nhanXet}` : ''}`, cong: bc.length ? { dat: false, chu: bc.join('; ') } : m.dai < tongGiay(p) - 0.5 ? { dat: false, chu: 'Video ngắn hơn phim' } : { dat: true, chu: `Không lỗi bố cục${mat.length ? `; ${mat.length} chỗ model nhìn ảnh nêu đã ghi vào nhật ký để bạn xem` : ''}` } };
}
async function tram10DongGoi(c: Ctx): Promise<KetTram> {
  const p = (await doc<TPhim>(c.v.id, 'phim.json'))!, nguon = (await doc<Nguon[]>(c.v.id, 'nguon.json')) ?? [];
  const tom = `PHIM: ${p.ten}\nDÀI: ${Math.round(tongGiay(p))} giây\nLỜI:\n${p.canh.map((x, i) => `${i + 1}. ${x.loi.map(l => l[2].replace(/\*/g, '')).join(' ')}`).join('\n')}\nNGUỒN: ${nguon.map(n => n.mien).join(', ')}`;
  let goi: { tieuDe: string; moTa: string; hashtag: string[]; chuAnhBia: string } | null = null, tong = 0, diem: Diem | undefined, sua: string[] = [];
  for (let n = 0; n < 2; n++) {
    c.tien(0.1 + n * 0.45, n ? 'Agent viết lại gói đăng bài' : 'Agent viết tiêu đề, mô tả, hashtag');
    const r = json<{ tieuDe?: string; moTa?: string; hashtag?: unknown[]; chuAnhBia?: string }>(await c.ai(heThongGoi(c.v.ma), tom + (n ? `\n\nBẢN TRƯỚC BỊ CHẤM ${tong}/100, CẦN SỬA: ${sua.join('; ')}` : '')));
    const g = { tieuDe: String(r.tieuDe ?? p.ten).slice(0, 100), moTa: String(r.moTa ?? '').slice(0, 1500), hashtag: chuanHashtag(r.hashtag), chuAnhBia: String(r.chuAnhBia ?? '').slice(0, 60) };
    c.tien(0.3 + n * 0.45, 'Giám khảo chấm gói đăng bài');
    const d = json<Partial<Diem> & { sua?: unknown[] }>(await c.ai(HE_THONG_CHAM_GOI, `${tom}\n\nGÓI ĐĂNG BÀI:\nTiêu đề: ${g.tieuDe}\nMô tả: ${g.moTa}\nHashtag: ${g.hashtag.join(' ')}`, [], MO_HINH_CHAM));
    const dd = { hook: Number(d.hook) || 0, camXuc: Number(d.camXuc) || 0, giaTri: Number(d.giaTri) || 0, deHieu: Number(d.deHieu) || 0, cta: Number(d.cta) || 0 }, t = tongDiem(dd);
    if (!goi || t > tong) { goi = g; tong = t; diem = dd; } sua = (d.sua ?? []).map(String).slice(0, 6);
    if (t >= NGUONG_GOI && !tuCam(g.tieuDe + ' ' + g.moTa).length) break;
  }
  const cam = tuCam(goi!.tieuDe + ' ' + goi!.moTa);
  try { await fs.copyFile(path.join(thuMuc(c.v.id), 'anh', 'canh-01.png'), path.join(thuMuc(c.v.id), 'anh-bia.png')); } catch { /* chưa có ảnh cảnh */ }
  await viet(c.v.id, 'goi.json', { ...goi, tong, diem, mp4: c.v.kq.mp4, nguon: nguon.map(n => ({ ten: n.ten, url: n.url })) });
  await viet(c.v.id, 'goi-dang-bai.txt', `${goi!.tieuDe}\n\n${goi!.moTa}\n\n${goi!.hashtag.join(' ')}\n\nVideo: du-lieu/xuat/${c.v.kq.mp4 ?? '(chưa xuất)'}\nẢnh bìa: du-lieu/day-chuyen/${c.v.id}/anh-bia.png\nĐiểm gói đăng bài: ${tong}/100\nNguồn:\n${nguon.map(n => `- ${n.ten}: ${n.url}`).join('\n')}\n`);
  c.v.kq.diemGoi = tong;
  return { tom: `Gói đăng bài: "${goi!.tieuDe}", ${goi!.hashtag.length} hashtag, ảnh bìa từ cảnh 1. Không đăng lên đâu cả`, cong: cam.length ? { dat: false, chu: `Có cụm cấm: ${cam.join(', ')}` } : tong >= NGUONG_GOI ? { dat: true, chu: `${tong}/100 thang TAKI, từ ${NGUONG_GOI} là đạt` } : { dat: false, chu: `${tong}/100 thang TAKI, cần từ ${NGUONG_GOI}` } };
}
const CAC_TRAM: ((c: Ctx) => Promise<KetTram>)[] = [tram1San, tram2TraCuu, c => vietKichBan(c), tram4Soat, tram5DaoDien, tram6TuyenVai, tram7AnhThat, tram8LongTieng, tram9Dung, tram10DongGoi];
