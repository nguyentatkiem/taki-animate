// Bộ chạy dây chuyền 10 trạm. Mỗi việc là một thư mục trong du-lieu/day-chuyen: viec.json giữ trạng thái,
// các tệp còn lại là sản phẩm từng trạm. Lưu sau mỗi bước nên máy chủ tắt giữa chừng thì chạy tiếp từ trạm dang dở.
// Không bao giờ đăng lên mạng: trạm cuối chỉ đóng gói.
import { moDauDong } from '../engine/dien';
import { promises as fs, existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { goiAI, heThongCT, loiNhacCT, rutJson, type AnhGui } from '../ai';
import { bangSuKien, CAU_TIM, dongSoatThanhChu, HE_THONG_CHAM_GOI, HE_THONG_CHON_ANH, HE_THONG_SOAT, HE_THONG_TIM_ANH, HE_THONG_SU_KIEN, HE_THONG_CAU_MO, HE_THONG_CHAM_CAU_MO, heThongChamKB, heThongGoi, heThongSan, GOC_VIET, loiNhacChamKB, loiNhacSan, loiNhacSua, loiNhacSuKien, themBienKich } from '../ai-day-chuyen';
import { apKenh, danKenh, KENH } from '../kenh';
import { danChongLap, moTrung, tomLap, vanTay, type TomLap, type VanTay } from '../chong-lap';
import { apTuyen, danTuyen, nacKe } from '../tuyen';
import { docTuyen, giuTuyen, kiemNhatQuan } from './tuyen';
import { modelCua } from './cau-hinh';
import { cauBatThuong, chuanHashtag, congSoat, DIEM_DUYET, LA_KIEN_THUC, locSuKien, NGUONG_GOI, NGUONG_KB, tongDiem, tramDo, trungVoi, tuCam, TRAM, TRAN_MAC_DINH, TRAN_TOI_DA, type CheDo, type Diem, type DongSoat, type KieuCau, type Nguon, type SuKien, type Viec } from '../day-chuyen';
import { KHO } from '../kho';
import { BanTho, CONG_THUC, dungPhim, nanBanTho, type TBanTho } from '../mau-canh';
import { apLenh } from '../ops';
import { soat } from '../soat';
import { demTieng, kiemPhim, tongGiay, type TPhim } from '../schema';
import { dsDongCo, longTieng } from './giong';
import { NGUONG_KHOP, ngheLai, timWhisper } from './nghe-lai';
import { traCuu } from './tra-cuu';
import { chamPhim, suaPhim } from './cham-phim';
import { diemMay, NGUONG_PHIM, suaTaiCho, tieuChiYeu, TIEU_CHI_PHIM, type KetChamPhim } from '../cham-phim';
import { dsTiengDong } from '../tieng';
import { taiAnh, timAnh, type UngVien } from './anh-that';
import { ghiCong } from '../anh-that';
import { napCongThucRieng } from './sao-chep';
import { THAM_SO_QUAY, timChrome } from './chrome';
import { veDoVat } from './ve-do-vat';
import { veBoiCanh } from './ve-boi-canh';
import { docSkill } from './skill';
import { danSkill } from '../skill';
import { vatMoi } from '../kho-ve';
napCongThucRieng(); // công thức sao chép từ video mẫu nằm trên đĩa, nạp khi máy chủ mở

export const THU_MUC_DC = path.join(process.cwd(), 'du-lieu', 'day-chuyen');
/** luot: số lượt của mỗi việc, tăng khi hủy hay chạy lại; tiến trình đang chạy lượt cũ thấy lệch thì tự dừng, không chạy trùng. */
interface KhoDC { viec: Map<string, Viec>; dangChay: boolean; goiLai?: boolean; nap: boolean; hen?: ReturnType<typeof setTimeout>; luot?: Map<string, number> }
const G: KhoDC = ((globalThis as unknown as { __takiDC?: KhoDC }).__takiDC ??= { viec: new Map(), dangChay: false, nap: false });
const luotCua = (id: string) => (G.luot ??= new Map()).get(id) ?? 0;
const sangLuot = (id: string) => (G.luot ??= new Map()).set(id, luotCua(id) + 1);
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
/** Việc do tiến trình khác tạo (lệnh đo chạy riêng, máy chủ khác) chưa có trong bộ nhớ: đọc thẳng từ ổ, không giữ lại để khỏi ghi đè việc của tiến trình kia. */
export function layViec(id: string): Viec | undefined {
  napHet(); const v = G.viec.get(id); if (v || !idHopLe(id)) return v;
  try { return JSON.parse(readFileSync(path.join(THU_MUC_DC, id, 'viec.json'), 'utf8')) as Viec; } catch { return undefined; }
}

export interface YeuCau { deTai?: string; goiY?: string; ma: string; kenh?: string; tuyen?: string; buoc?: number; uoc?: number; kho?: Viec['kho']; cheDo?: CheDo; tran?: number; phim: TPhim }
export async function themViec(y: YeuCau): Promise<Viec> {
  napHet();
  if (y.kenh && !KENH[y.kenh]) throw new Error('Không có kênh này');
  if (y.kenh) { y = { ...y, ma: KENH[y.kenh].congThuc, kho: y.kho ?? KENH[y.kenh].kho, phim: apKenh(y.phim, y.kenh) }; }
  // Tập của tuyến nhân vật: đoàn diễn viên và từ điển đọc lấy theo tuyến; bỏ trống đề tài thì lấy nấc kế tiếp của kế hoạch tuyến.
  const tu = y.tuyen ? docTuyen(y.tuyen) : null; if (y.tuyen && !tu) throw new Error('Không thấy tuyến nhân vật này');
  // Nấc của tập: nấc người dùng hay Agent Điều phối chọn (nấc chưa làm), không thì nấc kế tiếp.
  const buoc = tu ? (y.buoc !== undefined && tu.buoc[y.buoc] && !tu.buoc[y.buoc].tap ? y.buoc : nacKe(tu)) : -1;
  if (tu) { y = { ...y, phim: apTuyen(y.phim, tu), deTai: y.deTai?.trim() || (buoc >= 0 ? tu.buoc[buoc].ten : ''), goiY: y.goiY ?? (buoc >= 0 ? tu.buoc[buoc].muc : undefined) }; }
  if (!CONG_THUC[y.ma]) throw new Error('Không có công thức này');
  const deTai = (y.deTai ?? '').trim().slice(0, 300), id = new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 8);
  const v: Viec = { id, tao: Date.now(), deTai, tuSan: !deTai, goiY: y.goiY?.trim().slice(0, 200) || undefined, ma: y.ma, kenh: y.kenh, kho: y.kho ?? y.phim.kho, ...(tu ? { tuyen: tu.ma, ...(buoc >= 0 ? { buoc } : {}) } : {}), ...(y.uoc ? { uoc: y.uoc } : {}), cheDo: y.cheDo ?? 'b', tran: Math.max(6, Math.min(TRAN_TOI_DA, y.tran ?? TRAN_MAC_DINH)),
    soLanAI: 0, tt: 'cho', daDuyet: [], tram: TRAM.map(() => ({ tt: 'chua', soAI: 0 })), nhatKy: [{ luc: Date.now(), tram: -1, chu: deTai ? `Nhận đề tài: ${deTai}` : `Nhận việc tự săn đề tài${y.goiY ? ` theo hướng: ${y.goiY}` : ''}` }], kq: {} };
  // Phim gốc: lấy đoàn diễn viên, phong cách, giọng của phim đang mở; bỏ cảnh và tiếng.
  const goc = { ...y.phim, kho: v.kho, canh: [{ ...y.phim.canh[0], tieng: undefined }] };
  G.viec.set(id, v); await luu(v); await viet(id, 'goc.json', goc); kichHang(); return v;
}

export async function lenhViec(id: string, lenh: string, o: { tram?: number; tran?: number } = {}): Promise<Viec> {
  const v = layViec(id); if (!v) throw new Error('Không thấy việc này');
  const ghi = (chu: string) => v.nhatKy.push({ luc: Date.now(), tram: tramDo(v), chu });
  if (lenh === 'duyet') { if (v.tt !== 'dung' || !v.choDuyet) throw new Error('Việc này không chờ duyệt'); const i = tramDo(v);
    if (v.choDuyet === 'cong') { v.tram[i].tt = 'xong'; v.tram[i].kt = Date.now(); ghi(`Bạn cho qua cổng kiểm trạm ${i + 1} dù chưa đạt`); if (o.tran) v.tran = Math.max(v.soLanAI + 4, Math.min(TRAN_TOI_DA, o.tran)); }
    else if (v.choDuyet === 'tran') { v.tran = Math.max(v.soLanAI + 4, Math.min(TRAN_TOI_DA, o.tran ?? v.tran + 8)); ghi(`Bạn nâng trần lên ${v.tran} lần gọi AI`); }
    else { v.daDuyet.push(v.choDuyet === 'buoc' ? `t${i}` : v.choDuyet); ghi(v.choDuyet === 'kb' ? 'Bạn duyệt kịch bản' : v.choDuyet === 'xuat' ? 'Bạn duyệt cho xuất' : `Bạn cho chạy trạm ${i + 1}`); }
    v.tt = 'cho'; v.choDuyet = undefined; v.lyDo = undefined; }
  else if (lenh === 'huy') { if (v.tt === 'xong') throw new Error('Việc đã xong'); v.tt = 'huy'; sangLuot(id); ghi('Bạn hủy việc'); }
  else if (lenh === 'chayLai') { if (v.tt === 'chay') throw new Error('Việc đang chạy: chờ nó dừng ở điểm duyệt hoặc hủy trước'); const k = Math.max(0, Math.min(9, o.tram ?? tramDo(v))); for (let i = k; i < 10; i++) v.tram[i] = { tt: 'chua', soAI: 0 };
    v.daDuyet = v.daDuyet.filter(d => !(d === 'kb' && k <= 3) && !(d === 'xuat' && k <= 7) && !(d.startsWith('t') && Number(d.slice(1)) >= k)); v.tt = 'cho'; v.choDuyet = undefined; v.lyDo = undefined; if (k < 9) v.kq = { ...v.kq, mp4: undefined, diemPhim: undefined }; if (k <= 2) v.kq.diemKB = undefined; sangLuot(id); // điểm cũ không còn đúng với bản sẽ làm lại; tăng lượt để tiến trình cũ (nếu còn) tự dừng
    // Chạy lại vẫn tính vào trần của phim; còn ít hơn 12 lần gọi thì tự nới trần để trạm chạy lại có đủ lượt.
    v.tran = Math.min(TRAN_TOI_DA, Math.max(o.tran ?? v.tran, v.soLanAI + 12)); ghi(`Bạn cho chạy lại từ trạm ${k + 1} (trần ${v.tran} lần gọi AI)`); }
  else throw new Error('Không rõ lệnh');
  await luu(v); kichHang(); return v;
}

/** Gọi khi máy chủ khởi động và khi có ai xem dây chuyền: chạy tiếp hàng chờ, kể cả việc đang dở lúc máy chủ tắt. */
export function kichHang(treMs = 0) { if (G.hen) return; G.hen = setTimeout(() => { G.hen = undefined; chayHang().catch(e => console.error('[dây chuyền]', e)); }, treMs); }
async function chayHang() {
  // Gọi đúng lúc hàng chờ đang khép lại thì ghi nhớ để chạy thêm một vòng, không để việc nằm chờ mãi.
  if (G.dangChay) { G.goiLai = true; return; } G.dangChay = true;
  try { for (;;) { const v = dsViec().reverse().find(x => x.tt === 'chay') ?? dsViec().reverse().find(x => x.tt === 'cho'); if (!v) break; await chayViec(v); } }
  finally { G.dangChay = false; if (G.goiLai) { G.goiLai = false; kichHang(); } }
}

class VuotTran extends Error {}
/** Lỗi gói Claude hết hạn mức (tuần, phiên) hoặc bị giới hạn tốc độ. */
export const HET_MUC = /hit your (weekly |session |usage |5-hour )?limit|usage limit|rate.?limit|quota/i;
class DaHuy extends Error {}
interface Ctx { v: Viec; i: number; ai: (heThong: string, loi: string, anh?: AnhGui[], model?: string) => Promise<string>; ghi: (chu: string, loai?: 'loi' | 'cong' | 'canh') => void; tien: (k: number, chu: string) => void }
interface KetTram { tom: string; cong: { dat: boolean; chu: string }; bo?: boolean }
const moHinhCham = () => modelCua('cham');
/** Kịch bản quyết định chất lượng nên dùng model lớn (đặc tả mục 4.3); việc lặp lại dùng model mặc định. */
const moHinhViet = () => modelCua('viet');
/** Số lần sửa tối đa ở trạm Biên kịch sau vòng đầu (vòng đầu viết song song 2 bản theo 2 góc kể); mỗi lần sửa trên bản điểm cao nhất theo góp ý giám khảo. */
const SO_LAN_SUA = 4;

/** Phim của tuyến xong thì Người giữ tuyến ghi sổ. Lỗi ở đây không làm hỏng phim đã xuất, chỉ ghi nhật ký. */
async function ghiSoTuyen(v: Viec) {
  try { const p = await doc<TPhim>(v.id, 'phim.json'); if (!p) return;
    const r = await giuTuyen(v.tuyen!, { viec: v.id, ten: v.kq.ten ?? p.ten, buoc: v.buoc, diem: v.kq.diemPhim }, p);
    v.nhatKy.push({ luc: Date.now(), tram: 9, chu: r.ghi });
  } catch (e) { v.nhatKy.push({ luc: Date.now(), tram: 9, chu: `Chưa ghi được sổ tuyến: ${(e as Error).message}`, loai: 'loi' }); }
}
async function chayViec(v: Viec) {
  v.tt = 'chay'; await luu(v); const luot = luotCua(v.id), cu = () => luotCua(v.id) !== luot;
  for (;;) {
    if ((v.tt as Viec['tt']) === 'huy' || cu()) return;
    const i = tramDo(v); if (i < 0) { if (v.tuyen) await ghiSoTuyen(v); v.tt = 'xong'; v.tienDo = undefined; v.nhatKy.push({ luc: Date.now(), tram: 9, chu: 'Xong cả dây chuyền. Chưa đăng đâu cả: gói đăng bài chờ bạn duyệt.' }); await luu(v); return; }
    const dung = v.cheDo === 'b' ? (i === DIEM_DUYET.kb && !v.daDuyet.includes('kb') ? 'kb' : i === DIEM_DUYET.xuat && !v.daDuyet.includes('xuat') ? 'xuat' : null) : v.cheDo === 'c' && i > 0 && !v.daDuyet.includes(`t${i}`) ? 'buoc' : null;
    if (dung) { v.tt = 'dung'; v.choDuyet = dung; v.lyDo = dung === 'kb' ? 'Kịch bản và bảng soát sự thật xong, chờ bạn duyệt' : dung === 'xuat' ? 'Phim đã dựng và lồng tiếng, chờ bạn duyệt trước khi xuất MP4' : `Chờ bạn cho chạy trạm ${i + 1}: ${TRAM[i].ten}`; v.tienDo = undefined; await luu(v); return; }
    const t = v.tram[i]; t.tt = 'chay'; t.bd = Date.now(); t.cong = undefined; v.tienDo = { tram: i, k: 0, chu: `Trạm ${i + 1}: ${TRAM[i].ten}` }; await luu(v);
    let hetMuc = '';
    const ctx: Ctx = {
      v, i,
      ai: async (heThong, loi, anh, model) => { if (v.tt === 'huy' || cu()) throw new DaHuy(); if (hetMuc) throw new Error(hetMuc); if (v.soLanAI >= v.tran) throw new VuotTran(); v.soLanAI++; t.soAI++; await luu(v);
        // Gói Claude hết hạn mức thì gọi lại cũng hỏng: trả lại lượt vừa trừ, các lần gọi sau trong trạm hỏng ngay không tốn lượt, trạm dừng chờ gói mở lại.
        try { return await goiAI(heThong, loi, anh, model); } catch (e) { if (HET_MUC.test((e as Error).message)) { hetMuc = (e as Error).message; v.soLanAI--; t.soAI--; await luu(v); } throw e; } },
      ghi: (chu, loai) => { v.nhatKy.push({ luc: Date.now(), tram: i, chu, ...(loai ? { loai } : {}) }); },
      tien: (k, chu) => { v.tienDo = { tram: i, k, chu }; luu(v).catch(() => {}); },
    };
    try {
      const kq = await CAC_TRAM[i](ctx); if (cu()) return; // bị hủy hoặc chạy lại giữa chừng: bỏ kết quả của lượt cũ
      t.kt = Date.now(); t.tom = kq.tom; t.cong = kq.cong; ctx.ghi(`${kq.tom}`); ctx.ghi(`Cổng kiểm: ${kq.cong.chu}`, kq.cong.dat ? 'cong' : 'loi');
      if (kq.cong.dat || kq.bo) t.tt = kq.bo ? 'bo' : 'xong';
      else { t.tt = 'chua'; v.tt = 'dung'; v.choDuyet = 'cong'; v.lyDo = `Trạm ${i + 1} chưa qua cổng kiểm: ${kq.cong.chu}`; v.tienDo = undefined; await luu(v); return; }
      await luu(v);
    } catch (e) {
      t.kt = Date.now(); v.tienDo = undefined;
      if (e instanceof DaHuy || cu()) { if (!cu()) { t.tt = 'chua'; await luu(v); } return; }
      if (e instanceof VuotTran) { t.tt = 'chua'; v.tt = 'dung'; v.choDuyet = 'tran'; v.lyDo = `Đã dùng hết trần ${v.tran} lần gọi AI cho phim này`; ctx.ghi(v.lyDo, 'loi'); await luu(v); return; }
      if ((v.tt as Viec['tt']) === 'huy') { t.tt = 'chua'; await luu(v); return; }
      if (hetMuc) { t.tt = 'loi'; v.tt = 'loi'; v.lyDo = `Gói Claude đang hết hạn mức, chưa tốn thêm lượt nào. Chạy lại trạm ${i + 1} khi gói mở lại: ${hetMuc.slice(0, 160)}`; ctx.ghi(v.lyDo, 'loi'); await luu(v); return; }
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
  if (CONG_THUC[c.v.ma]?.khongTraCuu) { await viet(c.v.id, 'nguon.json', []); await viet(c.v.id, 'su-kien.json', { suKien: [], loai: [], mauThuan: [] }); return { tom: 'Phim hư cấu, không cần tra cứu', cong: { dat: true, chu: 'Công thức hư cấu: biên kịch không được nêu sự kiện hay số liệu như sự thật' }, bo: true }; }
  c.tien(0.1, 'Đang tìm nguồn trên mạng');
  const { nguon, ghi } = await traCuu((CAU_TIM[c.v.ma] ?? CAU_TIM[CONG_THUC[c.v.ma]?.goc ?? ''] ?? ((d: string) => [d]))(c.v.deTai)); ghi.forEach(g => c.ghi(g));
  await viet(c.v.id, 'nguon.json', nguon);
  if (nguon.length < 2) return { tom: `Chỉ tìm được ${nguon.length} trang nguồn`, cong: { dat: false, chu: 'Cần ít nhất 2 trang nguồn. Kiểm tra máy tìm SearXNG (cổng 8890) có đang chạy không' } };
  c.tien(0.5, `Agent đang đọc ${nguon.length} trang nguồn`);
  const r = json<{ suKien?: { t?: unknown; nguon?: unknown }[]; mauThuan?: unknown[] }>(await c.ai(HE_THONG_SU_KIEN, loiNhacSuKien(c.v.deTai, nguon)));
  const { giu, loai } = locSuKien(r.suKien ?? [], nguon), mauThuan = (r.mauThuan ?? []).map(String).filter(Boolean).slice(0, 8);
  loai.forEach(l => c.ghi(`Loại dòng "${l.t.slice(0, 80)}": ${l.lyDo}`, 'canh')); mauThuan.forEach(m => c.ghi(`Nguồn mâu thuẫn: ${m}`, 'canh'));
  await viet(c.v.id, 'su-kien.json', { suKien: giu, loai, mauThuan });
  return { tom: `Bảng sự kiện ${giu.length} dòng từ ${nguon.length} trang (${nguon.map(n => n.mien).join(', ')})${mauThuan.length ? `, ${mauThuan.length} chỗ nguồn mâu thuẫn` : ''}`, cong: giu.length >= 5 ? { dat: true, chu: `Giữ ${giu.length} dòng có nguồn, loại ${loai.length} dòng không nguồn hoặc số không khớp nguồn` } : { dat: false, chu: `Chỉ còn ${giu.length} dòng có nguồn, cần ít nhất 5` } };
}

export const kichBanChu = (tho: TBanTho) => tho.canh.map((x, i) => `Cảnh ${i + 1} [${x.nhip ?? ''} · ${x.mau}]${x.td ? ` chữ: ${x.td}` : ''}${x.muc?.length ? ` hình: ${x.muc.map(m => m.v ? `${m.v} ${m.t}` : m.t).join(' / ')}` : ''}${x.tdHinh ? ` chữ trên hình: ${x.tdHinh}` : ''}${x.vat ? ` vật: ${x.vat}` : ''}${x.anh ? ` ảnh thật: ${x.anh.chu}` : ''}${x.nguon?.length ? ` (dòng ${x.nguon.join(', ')})` : ''}\n${x.loi.map((l, j) => `  c${i + 1}.${j + 1} ${l[0]}: ${l[2]}`).join('\n')}`).join('\n');
export interface LanViet { lan: number; diem?: Diem; tong: number; sua: string[]; lech: string[] }
interface KichBan { tho: TBanTho; tong: number; diem?: Diem; lan: LanViet[]; gopY?: string[] }

interface BanViet { tho?: TBanTho; kq?: ReturnType<typeof dungPhim>['kq']; lech: string[]; loi?: string[] }
async function vietMotBan(c: Ctx, he: string, loiNhac: string, goc: TPhim): Promise<BanViet> {
  try {
    const r = BanTho.safeParse(nanBanTho(json(await c.ai(he, loiNhac, [], moHinhViet()))));
    if (!r.success) return { lech: [], loi: r.error.issues.slice(0, 8).map(x => `${x.path.join('.')}: ${x.message}`) };
    const { kq, lech } = dungPhim(goc, c.v.ma, r.data); return { tho: r.data, kq, lech: [...lech, ...(kq.ok ? [] : kq.loi.slice(0, 6))] };
  } catch (e) { if (e instanceof VuotTran || e instanceof DaHuy) throw e; return { lech: [], loi: [(e as Error).message] }; }
}

/**
 * Câu mở: viết 3 phương án cho câu đầu và chữ trên hình cảnh 1, giám khảo chấm riêng 3 giây đầu cùng bản gốc, giữ cái cao nhất.
 * Trả bản thô đã thay câu mở, hoặc null nếu bản gốc vẫn tốt nhất.
 */
/** Vân tay các phim gần nhất cùng kênh (không có kênh thì cùng công thức), đã qua trạm Biên kịch. */
async function phimGan(c: Ctx): Promise<VanTay[]> {
  const ds = dsViec().filter(v => v.id !== c.v.id && (c.v.kenh ? v.kenh === c.v.kenh : !v.kenh && v.ma === c.v.ma)).slice(0, 20), ra: VanTay[] = [];
  for (const v of ds) { if (ra.length >= 10) break; const p = (await doc<TPhim>(v.id, 'phim.json')) ?? null; if (!p?.canh?.length) continue; const m = await doc<{ kieu?: string }>(v.id, 'cau-mo.json'); ra.push(vanTay(v.id, v.tao, p, m?.kieu)); }
  return ra;
}
async function nangCauMo(c: Ctx, tho: TBanTho, goc: TPhim, bang: string, lap?: TomLap): Promise<{ tho: TBanTho; kieu: string; diem: number; cu: number } | null> {
  c.tien(0.24, 'Agent Câu mở viết 3 phương án mở đầu');
  const c1 = tho.canh[0], cauGoc = c1.loi[0][2], tom = tho.canh.slice(0, 6).map((x, i) => `${i + 1}. ${x.loi.map(l => l[2]).join(' ')}`).join('\n');
  const r = json<{ mo?: { kieu?: string; cau?: string; td?: string }[] }>(await c.ai(HE_THONG_CAU_MO, `${bang ? `BẢNG SỰ KIỆN:\n${bang}\n\n` : ''}KỊCH BẢN "${tho.ten}" (6 cảnh đầu):\n${tom}\n\nMỞ ĐẦU HIỆN TẠI: câu "${cauGoc}", chữ trên hình "${c1.td ?? ''}"${lap?.cauMo.length ? `\n\nCÂU MỞ CÁC PHIM GẦN ĐÂY CỦA KÊNH (không viết giống): ${lap.cauMo.slice(0, 6).map(x => `"${x}"`).join('; ')}${lap.kieuMoGan.length ? `\nKIỂU MỞ VỪA DÙNG (tránh): ${lap.kieuMoGan.join(', ')}` : ''}` : ''}`, [], moHinhViet()));
  const pa = (r.mo ?? []).filter(m => m.cau && String(m.cau).length <= 80).map(m => ({ kieu: String(m.kieu ?? ''), cau: String(m.cau).trim(), td: String(m.td ?? '').slice(0, 40) })).filter(m => !lap || !moTrung(m.cau, lap)).slice(0, 3);
  if (!pa.length) return null;
  c.tien(0.27, 'Giám khảo chấm riêng 3 giây đầu');
  const ds = [{ cau: cauGoc, td: c1.td ?? '' }, ...pa], d = json<{ diem?: unknown[] }>(await c.ai(HE_THONG_CHAM_CAU_MO, `CHUYỆN PHÍA SAU:\n${tom}\n\nCÁC PHƯƠNG ÁN:\n${ds.map((x, i) => `${i}. Lời: "${x.cau.replace(/\*/g, '')}" | Chữ trên hình: "${x.td}"`).join('\n')}`, [], moHinhCham()));
  const diem = ds.map((_, i) => Number(d.diem?.[i]) || 0), gocTrung = !!lap && !!moTrung(cauGoc, lap); if (gocTrung) { c.ghi('Câu mở gốc giống câu mở một phim gần đây của kênh, buộc thay'); diem[0] = Math.min(diem[0], 6); }
  const tot = diem.indexOf(Math.max(...diem));
  c.ghi(`Câu mở: bản gốc ${diem[0]}/20; ${pa.map((x, i) => `${x.kieu} ${diem[i + 1]}/20`).join(', ')}`);
  if (tot <= 0 || diem[tot] < diem[0] + 2) return null; // hơn rõ mới thay, tránh đổi vì nhiễu chấm
  const moi: TBanTho = { ...tho, canh: [{ ...c1, loi: [[c1.loi[0][0], c1.loi[0][1], pa[tot - 1].cau.slice(0, 200)], ...c1.loi.slice(1)] as typeof c1.loi, ...(pa[tot - 1].td ? { td: pa[tot - 1].td } : {}) }, ...tho.canh.slice(1)] };
  const k = BanTho.safeParse(nanBanTho(moi)); if (!k.success || !dungPhim(goc, c.v.ma, k.data).kq.ok) return null;
  return { tho: k.data, kieu: pa[tot - 1].kieu, diem: diem[tot], cu: diem[0] };
}

/**
 * Góp ý cho vòng sửa kế tiếp. Vòng sửa luôn sửa trên bản tốt nhất, nên góp ý phải là góp ý của bản tốt nhất:
 * bản vừa sửa bị chấm thấp hơn thì không đưa góp ý của nó (nói về một bản đã bỏ), chỉ nhắc đừng lặp các thay đổi làm tụt điểm.
 */
export function gopYVongSau(l: LanViet, totL: LanViet | null, totTong: number): string[] {
  if (!totL || totL === l) return [...l.lech, ...l.sua, `Giám khảo chấm ${l.tong}/100, cần từ ${NGUONG_KB}`];
  return [...totL.lech, ...totL.sua, `Lần sửa vừa rồi bị chấm ${l.tong}/100, thấp hơn bản tốt nhất ${totTong}/100 nên đã bỏ. Sửa lại từ bản tốt nhất bên dưới, không lặp các thay đổi đó${l.sua.length ? ` (giám khảo chê bản đó: ${l.sua.slice(0, 2).join('; ')})` : ''}`, `Giám khảo chấm bản tốt nhất ${totTong}/100, cần từ ${NGUONG_KB}`];
}

async function vietKichBan(c: Ctx, gopY?: string[]): Promise<KetTram> {
  const goc = (await doc<TPhim>(c.v.id, 'goc.json'))!, sk = (await doc<{ suKien: SuKien[] }>(c.v.id, 'su-kien.json'))?.suKien ?? [], nguon = (await doc<Nguon[]>(c.v.id, 'nguon.json')) ?? [];
  const tu = c.v.tuyen ? docTuyen(c.v.tuyen) : null; if (tu) c.ghi(`Tuyến "${tu.ten}": biên kịch nhận hồ sơ ${tu.nhanVat.length} nhân vật và ${tu.so.length} tập đã phát`);
  const he = heThongCT(c.v.ma) + themBienKich(sk, nguon, c.v.ma) + (tu ? `\n\n${danTuyen(tu, c.v.buoc)}` : '') + (c.v.goiY && !c.v.tuSan ? `\n\nHƯỚNG ĐÃ CHỌN CHO PHIM NÀY (bám theo): ${c.v.goiY}` : ''), bang = bangSuKien(sk, nguon), cu = gopY ? await doc<KichBan>(c.v.id, 'kich-ban.json') : null;
  const lan: LanViet[] = cu?.lan ?? []; let tot: KichBan | null = null, totL: LanViet | null = null; // totL: lần chấm của bản tốt nhất, góp ý vòng sửa lấy từ đây
  // Mọi góp ý giám khảo đã đưa: đưa lại cho giám khảo để chấm nhất quán giữa các lần, và cho biên kịch để không mắc lại lỗi đã sửa.
  const gopYPhim = cu ? [] : ((await doc<string[]>(c.v.id, 'gop-y-phim.json')) ?? []).map(g => `Giám khảo cả phim: ${g}`);
  const daChi: string[] = [...gopYPhim, ...lan.flatMap(l => l.sua)].slice(-24);
  const skBk = danSkill(await docSkill(), 'bienkich'); // tab Skill: luật bạn bật cho Biên kịch
  const lap = tomLap(cu ? [] : await phimGan(c)), danLap = danChongLap(lap); if (danLap) c.ghi(`Chống lặp: nhớ ${lap.cauMo.length} phim gần nhất của kênh`);
  if (gopYPhim.length) c.ghi(`Biên kịch nhận ${gopYPhim.length} góp ý từ lần chấm cả phim trước`);
  const cham = async (tho: TBanTho, lech: string[], gopYCu: string[]) => {
    const d = json<Partial<Diem> & { sua?: unknown[] }>(await c.ai(heThongChamKB(c.v.ma), loiNhacChamKB(kichBanChu(tho), bang, gopYCu), [], moHinhCham()));
    const diem = { hook: Number(d.hook) || 0, camXuc: Number(d.camXuc) || 0, giaTri: Number(d.giaTri) || 0, deHieu: Number(d.deHieu) || 0, cta: Number(d.cta) || 0 }, tong = tongDiem(diem), sua = (d.sua ?? []).map(String).slice(0, 8);
    const l: LanViet = { lan: lan.length + 1, diem, tong, sua, lech }; lan.push(l); c.ghi(`Bản ${l.lan}: ${tong}/100${lech.length ? `, lệch công thức ${lech.length} chỗ` : ''}`); return l;
  };
  const dat = (l: LanViet) => l.tong >= NGUONG_KB && !l.lech.length;
  const nhan = (b: BanViet, l: LanViet) => { if (b.kq?.ok && b.tho && (!tot || (dat(l) ? 1000 : 0) + l.tong > (tot.tong >= NGUONG_KB ? 1000 : 0) + tot.tong)) { tot = { tho: b.tho, tong: l.tong, diem: l.diem, lan, gopY }; totL = l; } };
  let loiTruoc: string[] | undefined, daDat = false, truoc: TBanTho | null = cu?.tho ?? null;
  if (!cu) {
    // Vòng đầu: viết song song 2 bản theo 2 góc kể, chấm cả hai, giữ bản cao hơn.
    c.tien(0.08, 'Agent Biên kịch viết 2 bản đầu theo 2 góc kể');
    const ban = await Promise.all(GOC_VIET.map(g => vietMotBan(c, he, loiNhacCT(goc, c.v.deTai) + skBk + '\n\n' + g + (danLap ? `\n\n${danLap}` : '') + (gopYPhim.length ? `\n\nGÓP Ý TỪ LẦN CHẤM CẢ PHIM TRƯỚC (phải sửa được):\n${gopYPhim.map(x => `- ${x}`).join('\n')}` : ''), goc)));
    c.tien(0.2, 'Giám khảo chấm 2 bản đầu');
    const ls = await Promise.all(ban.map(async b => { if (!b.tho) { const l: LanViet = { lan: lan.length + 1, tong: 0, sua: b.loi ?? [], lech: [] }; lan.push(l); return l; } return cham(b.tho, b.lech, []); }));
    ban.forEach((b, i) => nhan(b, ls[i])); daDat = ban.some((b, i) => !!b.kq?.ok && dat(ls[i]));
    const tl = ls.reduce((a, l) => (l.tong > a.tong ? l : a), ls[0]); loiTruoc = [...tl.lech, ...tl.sua, `Giám khảo chấm ${tl.tong}/100, cần từ ${NGUONG_KB}`];
    // Câu mở: nâng riêng 3 giây đầu của bản tốt nhất. Thay thì chấm lại cả kịch bản để điểm phản ánh câu mở mới.
    const t0 = tot as KichBan | null;
    if (t0) { const m = await nangCauMo(c, t0.tho, goc, bang, lap); await viet(c.v.id, 'cau-mo.json', { kieu: m?.kieu ?? 'goc' });
      if (m) { c.ghi(`Thay câu mở bằng kiểu ${m.kieu} (${m.diem}/20, bản gốc ${m.cu}/20)`); const kq = dungPhim(goc, c.v.ma, m.tho); const l = await cham(m.tho, kq.lech, daChi.slice(-24)); const b: BanViet = { tho: m.tho, kq: kq.kq, lech: kq.lech };
        if (l.tong >= t0.tong) { tot = { tho: m.tho, tong: l.tong, diem: l.diem, lan, gopY }; totL = l; daDat = !!kq.kq.ok && dat(l); loiTruoc = [...l.lech, ...l.sua, `Giám khảo chấm ${l.tong}/100, cần từ ${NGUONG_KB}`]; } else nhan(b, l); } }
    // Cổng nhất quán của tuyến: soát bản tốt nhất vòng đầu; lệch hồ sơ hay mâu thuẫn tập trước thì đưa vào vòng sửa cùng góp ý giám khảo.
    if (tu && tot) { c.tien(0.26, 'Cổng nhất quán: soát nhân vật đúng hồ sơ tuyến');
      const nq = await kiemNhatQuan(tu, c.v.buoc, kichBanChu((tot as KichBan).tho), c.ai);
      if (nq.loi.length) { const ds = nq.loi.map(x => `Lệch hồ sơ tuyến${x.canh ? `, cảnh ${x.canh}` : ''}: ${x.viec}`); c.ghi(`Cổng nhất quán: ${ds.length} chỗ lệch hồ sơ, đưa vào vòng sửa (${ds.join('; ').slice(0, 300)})`, 'canh'); loiTruoc = [...ds, ...(loiTruoc ?? [])]; daChi.push(...ds); daDat = false; }
      else c.ghi('Cổng nhất quán: nhân vật nói và làm đúng hồ sơ tuyến', 'cong'); }
  } else loiTruoc = [`Bản trước bị agent Soát sự thật trả lại: ${gopY!.join('; ')}. Sửa đúng các câu đó theo bảng sự kiện, giữ phần còn lại.`];
  for (let n = 0; n < SO_LAN_SUA && !daDat; n++) {
    truoc = (tot as KichBan | null)?.tho ?? truoc; // sửa tiếp trên bản điểm cao nhất, không trên bản vừa viết
    c.tien(0.3 + n * 0.16, `Agent Biên kịch sửa bản ${lan.length + 1}`);
    const loiNhac = loiNhacCT(goc, c.v.deTai, loiTruoc) + skBk + (truoc ? `\n\nBẢN TRƯỚC CỦA BẠN (sửa trên bản này, giữ chỗ tốt, làm đúng từng góp ý):\n${kichBanChu(truoc)}` : '') + loiNhacSua(daChi.filter(g => !(loiTruoc ?? []).includes(g)));
    const b = await vietMotBan(c, he, loiNhac, goc);
    if (!b.tho) { loiTruoc = b.loi; lan.push({ lan: lan.length + 1, tong: 0, sua: b.loi ?? [], lech: [] }); continue; }
    c.tien(0.38 + n * 0.16, `Giám khảo chấm bản ${lan.length + 1}`);
    daChi.push(...(loiTruoc ?? []).filter(g => !daChi.includes(g) && !g.startsWith('Giám khảo chấm') && !g.startsWith('Bản trước bị agent'))); const gopYCu = daChi.slice(-24);
    const totCu = tot, l = await cham(b.tho, b.lech, gopYCu); nhan(b, l);
    if (b.kq?.ok && dat(l)) daDat = true;
    loiTruoc = gopYVongSau(l, tot === totCu ? totL : null, (tot as KichBan | null)?.tong ?? 0);
  }
  // Cổng nhất quán của tuyến, lần cuối: ghi lại bản cuối còn lệch hồ sơ không (lệch đã được đưa vào vòng sửa ở trên).
  if (tu && tot && !gopY) {
    const nq = await kiemNhatQuan(tu, c.v.buoc, kichBanChu((tot as KichBan).tho), c.ai); await viet(c.v.id, 'nhat-quan.json', nq);
    c.ghi(nq.loi.length ? `Cổng nhất quán: bản cuối còn ${nq.loi.length} chỗ lệch hồ sơ (${nq.loi.map(x => `${x.canh ? `cảnh ${x.canh}: ` : ''}${x.viec}`).join('; ').slice(0, 300)})` : 'Cổng nhất quán: bản cuối nói và làm đúng hồ sơ tuyến', nq.loi.length ? 'canh' : 'cong');
  }
  if (!tot) { await viet(c.v.id, 'kich-ban-loi.json', lan); throw new Error(`Agent Biên kịch không viết được bản hợp lệ sau ${lan.length} lần: ${(loiTruoc ?? []).slice(0, 3).join('; ')}`); }
  const t = tot as KichBan; t.lan = lan; await viet(c.v.id, 'kich-ban.json', t); c.v.kq.diemKB = t.tong; c.v.kq.ten = t.tho.ten;
  const lechCuoi = lan.find(l => l.tong === t.tong)?.lech ?? [];
  return { tom: `Kịch bản "${t.tho.ten}": ${t.tho.canh.length} cảnh, ${t.tong}/100 sau ${lan.length} lần viết`, cong: t.tong >= NGUONG_KB && !lechCuoi.length ? { dat: true, chu: `${t.tong}/100, từ ${NGUONG_KB} là đạt` } : { dat: false, chu: `Điểm cao nhất ${t.tong}/100${lechCuoi.length ? `, còn lệch: ${lechCuoi.slice(0, 2).join('; ')}` : ''}, cần từ ${NGUONG_KB}` } };
}

async function soatMotLan(c: Ctx, k: number): Promise<{ ds: DongSoat[]; cong: ReturnType<typeof congSoat> }> {
  const kb = (await doc<KichBan>(c.v.id, 'kich-ban.json'))!, sk = (await doc<{ suKien: SuKien[] }>(c.v.id, 'su-kien.json'))?.suKien ?? [], nguon = (await doc<Nguon[]>(c.v.id, 'nguon.json')) ?? [];
  c.tien(k, 'Agent Soát sự thật đọc từng câu');
  const r = json<{ cau?: { ma?: string; kieu?: string; suKien?: unknown[]; ghi?: string }[] }>(await c.ai(HE_THONG_SOAT, `BẢNG SỰ KIỆN:\n${bangSuKien(sk, nguon)}\n\nKỊCH BẢN:\n${kichBanChu(kb.tho)}`, [], moHinhCham()));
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
  const { phim, so } = tuSua(moDauDong(kq.phim)), bc = soat(phim).filter(d => d.loai === 'bc');
  await viet(c.v.id, 'phim.json', phim); c.v.kq.ten = phim.ten; c.v.kq.dai = Math.round(tongGiay(phim) * 10) / 10;
  return { tom: `Dựng ${phim.canh.length} cảnh, ${c.v.kq.dai} giây, khổ ${phim.kho}; agent soát tự sửa ${so} chỗ${lech.length ? `; lệch công thức: ${lech.join('; ')}` : ''}`, cong: bc.length ? { dat: false, chu: bc.map(d => d.moTa).join('; ') } : { dat: true, chu: 'Tệp phim hợp lệ, không lỗi bố cục' } };
}
async function tram6TuyenVai(c: Ctx): Promise<KetTram> {
  const goc = (await doc<TPhim>(c.v.id, 'goc.json'))!, kb = (await doc<KichBan>(c.v.id, 'kich-ban.json'))!;
  let p = (await doc<TPhim>(c.v.id, 'phim.json'))!;
  // Đồ vật kho chưa có: biên kịch ghi "moi:<tên>" (hoặc đặt một mã lạ). Agent Vẽ đồ vật vẽ tối đa 2 vật, đạt từ 7 điểm thì vào kho rồi dựng lại phim.
  const can = [...new Set(kb.tho.canh.map(x => x.vat).filter((x): x is string => !!x && !KHO.doVat[x]))].slice(0, 4);
  const thieuBc = [...new Set(kb.tho.canh.map(x => x.bc).filter((x): x is string => !!x && !KHO.boiCanh[x]))], doiMa: Record<string, string> = {}, khongVe: string[] = [];
  // Bối cảnh kho chưa có: Agent Vẽ bối cảnh vẽ 1 nơi (nơi dùng nhiều cảnh nhất), đạt từ 7 điểm thì vào kho.
  const demBc = (x: string) => kb.tho.canh.filter(z => z.bc === x).length, bcVe = [...thieuBc].sort((a, b) => demBc(b) - demBc(a))[0];
  if (bcVe) {
    const ten = vatMoi(bcVe) ?? bcVe.replace(/[-_]+/g, ' ').trim(); c.tien(0.05, `Agent Vẽ bối cảnh đang vẽ "${ten}"`);
    const r = await veBoiCanh(ten, `Bối cảnh trong phim "${kb.tho.ten}"`, { goiAi: c.ai, toiDaLan: 2 }); r.ghi.forEach(g => c.ghi(`Vẽ bối cảnh "${ten}": ${g}`));
    if (r.ma) { kb.tho.canh.forEach(x => { if (x.bc === bcVe) x.bc = r.ma; }); thieuBc.splice(thieuBc.indexOf(bcVe), 1); doiMa[bcVe] = r.ma; c.ghi(`Đã vẽ bối cảnh "${ten}" vào kho, ${r.diem}/10, mã ${r.ma}`); }
    else c.ghi(`Vẽ bối cảnh "${ten}" chưa đạt 7 điểm, dùng bối cảnh có sẵn thay`, 'canh');
  }
  for (const [k, v] of can.entries()) {
    const ten = vatMoi(v) ?? v.replace(/[-_]+/g, ' ').trim();
    if (k >= 2) { khongVe.push(ten); continue; }
    c.tien(0.1 + k * 0.4, `Agent Vẽ đồ vật đang vẽ "${ten}"`);
    const r = await veDoVat(ten, `Đồ vật trong phim "${kb.tho.ten}"`, { goiAi: c.ai, toiDaLan: 2, du: 8, chiTiet: /máy|lò|động cơ|tua|nhà máy|cầu|tàu|xe|tháp|đập|bơm|ống/i.test(ten) });
    r.ghi.forEach(g => c.ghi(`Vẽ "${ten}": ${g}`));
    if (r.ma) { doiMa[v] = r.ma; c.ghi(`Đã vẽ "${ten}" vào kho, ${r.diem}/10, mã ${r.ma}`); } else { khongVe.push(ten); c.ghi(`Vẽ "${ten}" chưa đạt 7 điểm, dùng đồ có sẵn thay`, 'canh'); }
  }
  if (Object.keys(doiMa).length) { // dựng lại phim với đồ vật mới, giữ nguyên mọi thứ khác của trạm Đạo diễn
    kb.tho.canh.forEach(x => { if (x.vat && doiMa[x.vat]) x.vat = doiMa[x.vat]; }); await viet(c.v.id, 'kich-ban.json', kb);
    const { kq } = dungPhim(goc, c.v.ma, kb.tho); if (kq.ok) { p = tuSua(moDauDong(kq.phim)).phim; await viet(c.v.id, 'phim.json', p); }
  }
  thieuBc.forEach(x => c.ghi(`Kho chưa có bối cảnh "${x}": đã dùng bối cảnh có sẵn thay`, 'canh'));
  const moi = p.dienVien.filter(d => !goc.dienVien.some(x => x.id === d.id)).map(d => d.ten), vat = new Set(p.canh.flatMap(x => [...x.dv.map(d => d.id), ...(x.hinh?.vat ? [x.hinh.vat] : [])])), bc = new Set(p.canh.map(x => x.bc));
  const k = kiemPhim(p), soMoi = Object.keys(doiMa).filter(x => x !== bcVe).length;
  return { tom: `Đoàn ${p.dienVien.length} diễn viên${moi.length ? ` (thêm ${moi.join(', ')})` : ''}, ${bc.size} bối cảnh, ${vat.size} đồ vật${soMoi ? `, trong đó ${soMoi} đồ vật agent mới vẽ` : ''}${khongVe.length + thieuBc.length ? `; ${khongVe.length + thieuBc.length} thứ chưa có đã thay bằng đồ có sẵn` : ''}`,
    cong: k.ok ? { dat: true, chu: 'Mọi nhân vật, bối cảnh, đồ vật trong phim đều có trong kho' } : { dat: false, chu: k.loi.slice(0, 3).join('; ') } };
}
/** Trạm 7: mỗi cảnh ảnh thật được agent đặt cụm tìm, tìm trên Wikimedia (Openverse dự phòng), agent chọn ảnh khớp nhất, tải về kèm ghi công. */
async function tram7AnhThat(c: Ctx): Promise<KetTram> {
  const p = (await doc<TPhim>(c.v.id, 'phim.json'))!;
  const o = p.canh.flatMap((x, i): { i: number; loai: 'anh' | 'hinh'; chu: string }[] => x.anh ? [{ i, loai: 'anh', chu: x.anh.chu }] : x.hinh?.k === 'anhto' ? [{ i, loai: 'hinh', chu: x.hinh.muc[0]?.t ?? x.ten }] : []);
  if (!o.length) return { bo: true, tom: 'Phim không có cảnh ảnh thật', cong: { dat: true, chu: 'Không cần ảnh thật' } };
  const deTai = c.v.deTai ?? p.ten, loiCanh = (i: number) => p.canh[i].loi.map(l => l[2].replace(/\*/g, '')).join(' ');
  c.tien(0.1, `Agent đặt cụm tìm cho ${o.length} ảnh`);
  const tim = json<{ o?: { i?: number; tim?: unknown[] }[] }>(await c.ai(HE_THONG_TIM_ANH, `ĐỀ TÀI: ${deTai}\n${o.map((x, k) => `${k + 1}. Cảnh ${x.i + 1}, chú thích ảnh: "${x.chu}". Lời: ${loiCanh(x.i)}`).join('\n')}`));
  const ung: { k: number; ds: UngVien[] }[] = [];
  for (const [k, x] of o.entries()) {
    c.tien(0.2 + 0.4 * k / o.length, `Tìm ảnh cảnh ${x.i + 1}`);
    const cum = [...(tim.o?.find(t => Number(t.i) === k + 1)?.tim ?? []).map(String).filter(Boolean).slice(0, 3), x.chu]; let ds: UngVien[] = [];
    for (const q of cum) { const r = await timAnh(q, 8); r.ghi.filter(g => /bận|busy|lỗi|Loại/i.test(g)).forEach(g => c.ghi(`Cảnh ${x.i + 1}, "${q}": ${g}`)); ds = [...ds, ...r.ds.filter(d => !ds.some(e => e.url === d.url))]; if (ds.length >= 6) break; }
    ung.push({ k, ds: ds.slice(0, 8) });
  }
  const coUng = ung.filter(u => u.ds.length);
  let chon: { o?: { i?: number; chon?: number }[] } = {};
  if (coUng.length) { c.tien(0.65, 'Agent chọn ảnh khớp nhất'); chon = json(await c.ai(HE_THONG_CHON_ANH, `ĐỀ TÀI: ${deTai}\n${coUng.map(u => `ẢNH ${u.k + 1} (cảnh ${o[u.k].i + 1}, chú thích "${o[u.k].chu}"):\n${u.ds.map((d, j) => `  ${j + 1}. ${d.tieuDe} | ${d.tacGia} | ${d.giayPhep}`).join('\n')}`).join('\n')}`)); }
  const daDung = new Set<string>(), ghiCongDs: { canh: number; tieuDe: string; tacGia: string; giayPhep: string; trang: string; tep: string }[] = [], thieu: number[] = [];
  for (const u of ung) {
    const x = o[u.k], j = Number(chon.o?.find(t => Number(t.i) === u.k + 1)?.chon), thu = [...(j >= 1 && j <= u.ds.length ? [u.ds[j - 1]] : []), ...u.ds].filter(d => !daDung.has(d.url));
    if (Number(chon.o?.find(t => Number(t.i) === u.k + 1)?.chon) === 0) { thieu.push(x.i + 1); c.ghi(`Cảnh ${x.i + 1}: agent thấy không ảnh nào khớp, để khung giữ chỗ`, 'canh'); continue; }
    let xong = false;
    for (const d of thu.slice(0, 3)) {
      try {
        const tep = await taiAnh(d); daDung.add(d.url); xong = true; ghiCongDs.push({ canh: x.i + 1, tieuDe: d.tieuDe, tacGia: d.tacGia, giayPhep: d.giayPhep, trang: d.trang, tep });
        const cc = p.canh[x.i];
        if (x.loai === 'anh') cc.anh = { ...cc.anh!, tep, trang: d.trang, tim: d.tieuDe.slice(0, 80), gp: ghiCong(d.tacGia, d.giayPhep) };
        else cc.hinh = { ...cc.hinh!, tep, trang: d.trang, muc: [{ t: cc.hinh!.muc[0]?.t ?? d.tieuDe.slice(0, 70), v: ghiCong(d.tacGia, d.giayPhep, 18) }, ...cc.hinh!.muc.slice(1)] };
        c.ghi(`Cảnh ${x.i + 1}: ${d.tieuDe} · ${d.tacGia} · ${d.giayPhep}`); break;
      } catch (e) { c.ghi(`Cảnh ${x.i + 1}: tải "${d.tieuDe}" lỗi: ${(e as Error).message}`, 'loi'); }
    }
    if (!xong) { thieu.push(x.i + 1); if (!u.ds.length) c.ghi(`Cảnh ${x.i + 1}: không tìm được ảnh giấy phép mở`, 'canh'); }
  }
  await viet(c.v.id, 'phim.json', p); await viet(c.v.id, 'anh-that.json', ghiCongDs);
  return { tom: `${ghiCongDs.length}/${o.length} ảnh thật (${[...new Set(ghiCongDs.map(g => g.giayPhep))].join(', ') || 'chưa có'})`, cong: thieu.length ? { dat: false, chu: `Cảnh ${thieu.join(', ')} chưa có ảnh thật giấy phép mở. Bạn tự tìm trong Studio hoặc cho qua để giữ khung giữ chỗ` } : { dat: true, chu: `Đủ ${o.length} ảnh, giấy phép đều thuộc CC0, PD, CC BY, CC BY-SA, ghi công dưới từng ảnh` } };
}
async function tram8LongTieng(c: Ctx): Promise<KetTram> {
  let p = (await doc<TPhim>(c.v.id, 'phim.json'))!;
  // Phim chưa chọn động cơ thì dùng VieNeu (giọng người, chạy trên máy) nếu máy có; không có thì về giọng máy Mac.
  if (!p.dongCo && ['vi', 'en'].includes(p.ngon ?? 'vi')) { const vn = (await dsDongCo()).find(d => d.ma === 'vieneu'); if (vn?.sanSang) { p = { ...p, dongCo: 'vieneu' }; c.ghi('Dùng giọng VieNeu chạy trên máy'); } }
  c.tien(0.1, `Đang đọc ${p.canh.reduce((a, x) => a + x.loi.length, 0)} câu`);
  const r = await longTieng(p); const k = apLenh(p, r.lenh); if (!k.ok) throw new Error('Ghi tiếng vào phim lỗi: ' + k.loi.join('; '));
  const s = tuSua(k.phim, true); p = s.phim;
  const cau = p.canh.flatMap((x, i) => (x.tieng ?? []).map((t, j) => ({ canh: i + 1, chu: x.loi[j]?.[2] ?? '', tieng: demTieng(x.loi[j]?.[2] ?? ''), dai: t.dai }))), la = cauBatThuong(cau);
  la.forEach(x => c.ghi(`Cảnh ${x.canh}: "${x.chu.slice(0, 50)}" đọc ${x.toc.toFixed(1)} tiếng mỗi giây, nghi đọc sai`, 'canh'));
  await viet(c.v.id, 'phim.json', p); c.v.kq.dai = Math.round(tongGiay(p) * 10) / 10;
  // Nghe lại từng câu bằng Whisper, so với lời kịch bản; câu khớp dưới ngưỡng được ghi ra để người dùng nghe lại.
  let ngheChu = 'Chưa nghe lại: máy chưa có mlx_whisper';
  if (timWhisper()) {
    c.tien(0.85, 'Đang nghe lại từng câu để soát đọc sai');
    try {
      const ds = p.canh.flatMap((x, i) => (x.tieng ?? []).map((t, j) => ({ k: t.k, goc: x.loi[j]?.[2] ?? '', dai: t.dai, canh: i + 1 }))), kq = await ngheLai(ds, p.ngon ?? 'vi');
      const sai = kq.map((x, i) => ({ ...x, canh: ds[i].canh })).filter(x => x.khop < NGUONG_KHOP);
      sai.forEach(x => c.ghi(`Cảnh ${x.canh}: nghe lại thành "${x.nghe.slice(0, 60)}" (khớp ${Math.round(x.khop * 100)}%), lời gốc "${x.goc.slice(0, 50)}"`, 'canh'));
      await viet(c.v.id, 'nghe-lai.json', kq);
      ngheChu = `Nghe lại ${kq.length} câu: ${kq.length - sai.length} câu khớp lời, ${sai.length} câu nghi đọc sai (khớp trung bình ${Math.round(kq.reduce((a, x) => a + x.khop, 0) / Math.max(1, kq.length) * 100)}%)`;
    } catch (e) { ngheChu = 'Nghe lại lỗi: ' + (e as Error).message; }
  }
  return { tom: `Lồng ${r.soCau} câu bằng ${p.dongCo === 'vieneu' ? 'VieNeu' : 'giọng máy Mac'} (${r.soMoi} câu đọc mới), phim dài ${c.v.kq.dai} giây${s.so ? `, chỉnh ${s.so} cảnh cho khớp giọng` : ''}. ${ngheChu}`, cong: la.length ? { dat: false, chu: `${la.length} câu đọc nhanh hoặc chậm bất thường` } : { dat: true, chu: `${cau.length} câu, tốc độ đọc câu nào cũng trong khoảng 1,6 đến 7,5 tiếng mỗi giây` } };
}

/** Mở trang máy quay bằng trình duyệt không giao diện rồi chạy một việc trên trang (quay, quay bản dọc, làm ảnh bìa). */
async function moMayQuay<T>(c: Ctx, viec: (t: import('playwright-core').Page) => Promise<T>, tuK = 0.05, denK = 0.85): Promise<T> {
  const exe = timChrome();
  if (!exe) throw new Error('Không tìm thấy trình duyệt không giao diện để dựng hình (chrome-headless-shell). Cài bằng: npx playwright install chromium-headless-shell');
  await fs.mkdir(path.join(thuMuc(c.v.id), 'anh'), { recursive: true });
  const { chromium } = await import('playwright-core');
  const tr = await chromium.launch({ executablePath: exe, headless: true, args: THAM_SO_QUAY });
  try {
    const trang = await tr.newPage({ viewport: { width: 800, height: 600 } });
    trang.on('console', m => { const t = m.text(); const g = /^TIEN (\S+) (.*)$/.exec(t); if (g) c.tien(tuK + Number(g[1]) * (denK - tuK), g[2]); else if (m.type() === 'error' && !t.includes('_next/hmr')) c.ghi(`Trình duyệt báo lỗi: ${t.slice(0, 200)}`, 'canh'); });
    // Dùng localhost, không dùng 127.0.0.1: bản dev của Next chặn nạp mã trang từ địa chỉ lạ nên trang không chạy.
    await trang.goto(`http://localhost:${process.env.PORT || 4200}/may-quay?viec=${c.v.id}`, { timeout: 180000 });
    await trang.waitForFunction('window.SAN_SANG || window.LOI', null, { timeout: 180000 });
    const loi = await trang.evaluate('window.LOI'); if (loi) throw new Error(String(loi));
    return await viec(trang);
  } finally { await tr.close().catch(() => {}); }
}
/** Số lần tự sửa hình và nhịp ở trạm Dựng khi cả phim chưa đạt 90 điểm; mỗi lần sửa phải quay lại MP4 rồi chấm lại. */
const SO_LAN_SUA_PHIM = 2;
type KqMp4 = { tep: string; dai: number; mb: number; rong: number; cao: number; lufs: number | null; coGiong: boolean };
/** Đo các thứ máy đo được trước khi giám khảo chấm: tiếng, đa dạng hình, sự thật. */
async function doMay(c: Ctx, p: TPhim, lufs: number | null) {
  const nghe = (await doc<{ khop: number }[]>(c.v.id, 'nghe-lai.json')) ?? [], ss = (await doc<DongSoat[]>(c.v.id, 'soat-su-that.json')) ?? [];
  const cau = p.canh.flatMap((x, i) => (x.tieng ?? []).map((t, j) => ({ canh: i + 1, chu: x.loi[j]?.[2] ?? '', tieng: demTieng(x.loi[j]?.[2] ?? ''), dai: t.dai })));
  return diemMay(p, { lufs, khop: nghe.map(x => x.khop), batThuong: cauBatThuong(cau).length, coNhac: !!p.nhac && (p.amNhac ?? 1) > 0, soTiengDong: dsTiengDong(p).length, soCauSai: ss.filter(x => x.kieu === 'sai').length, soCauThieu: ss.filter(x => x.kieu === 'thieu').length, laKienThuc: LA_KIEN_THUC(c.v.ma) });
}
async function tram9Dung(c: Ctx): Promise<KetTram> {
  let p = (await doc<TPhim>(c.v.id, 'phim.json'))!;
  const quay = async (k0: number, k1: number) => (await moMayQuay(c, t => t.evaluate('window.quay()') as Promise<{ soAnh: number; mp4: KqMp4; catChu?: { canh: number; chu: string[] }[]; loiChu?: { canh: number; loai: 'chong' | 'tran'; chu: string[] }[] }>, k0, k1));
  c.tien(0.02, 'Mở trình duyệt không giao diện');
  let kqQuay = await quay(0.04, 0.45), ket: KetChamPhim | null = null;
  // Cổng chữ: máy quay báo chữ bị cắt sau khi đã thu nhỏ, chữ chồng lên chữ khác, chữ tràn khỏi khung. Đạo diễn sửa đúng mục đó rồi quay lại một lần, trước khi giám khảo chấm.
  type KqQuay = typeof kqQuay;
  const loiChuCua = (q: KqQuay) => { const m = new Map<number, string[]>();
    for (const x of q.catChu ?? []) m.set(x.canh, [...(m.get(x.canh) ?? []), `chữ bị cắt cụt vì quá dài so với ô: ${x.chu.map(t => `"${t}"`).join(', ')}`]);
    for (const x of q.loiChu ?? []) m.set(x.canh, [...(m.get(x.canh) ?? []), x.loai === 'chong' ? `chữ "${x.chu[0]}" đè lên chữ "${x.chu[1]}"` : `chữ "${x.chu[0]}" tràn ra ngoài khung`]);
    return [...m].map(([canh, ds]) => ({ canh, ds })); };
  let loiChu = loiChuCua(kqQuay);
  if (loiChu.length) {
    c.ghi(`Máy soát chữ: ${loiChu.length} cảnh có lỗi chữ (${loiChu.map(x => `cảnh ${x.canh}: ${x.ds[0].slice(0, 70)}`).join('; ')})`, 'canh');
    c.tien(0.45, `Agent Đạo diễn sửa lỗi chữ ở ${loiChu.length} cảnh`);
    const s = await suaPhim(c.ai, p, loiChu.map(x => ({ tc: 'hinh', canh: x.canh, viec: `Lỗi chữ trên khung: ${x.ds.join('; ')}. Chữ dài thì viết lại ngắn hơn một nửa, giữ ý và con số, nhiều mục quá thì gộp bớt; chữ đè nhau thì dời hoặc bỏ bớt một lớp chữ (chú thích, nhãn, thẻ số) cho hai chữ không cùng chỗ; chữ tràn thì rút ngắn hoặc đưa vào trong khung.` })));
    if (s.phim) { p = s.phim; await viet(c.v.id, 'phim.json', p); kqQuay = await quay(0.45, 0.5); loiChu = loiChuCua(kqQuay); c.ghi(loiChu.length ? `Sau khi sửa vẫn còn ${loiChu.length} cảnh có lỗi chữ` : 'Đã sửa, không còn chữ bị cắt, đè hay tràn', loiChu.length ? 'canh' : 'cong'); }
    else c.ghi(`Đạo diễn chưa sửa được: ${s.loi.join('; ')}`, 'canh');
  }
  const lichSu: (KetChamPhim & { lan: number })[] = [], anhDir = path.join(thuMuc(c.v.id), 'anh');
  for (let lan = 0; ; lan++) {
    c.tien(0.46 + lan * 0.12, lan ? `Giám khảo chấm lại cả phim (lần ${lan + 1})` : 'Giám khảo chấm cả phim');
    const may = await doMay(c, p, kqQuay.mp4.lufs);
    try { ket = await chamPhim(c.ai, { p, bang: path.join(anhDir, 'bang.jpg'), dau: existsSync(path.join(anhDir, 'dau.jpg')) ? path.join(anhDir, 'dau.jpg') : undefined, may, loai: c.v.ma, model: moHinhCham() }); }
    catch (e) { if (e instanceof VuotTran || e instanceof DaHuy) throw e; c.ghi(`Giám khảo chưa chấm được: ${(e as Error).message}`, 'canh'); break; }
    lichSu.push({ ...ket, lan: lan + 1 });
    c.ghi(`Chấm cả phim lần ${lan + 1}: ${ket.tong}/100 (${Object.entries(ket.diem).map(([k, d]) => `${TIEU_CHI_PHIM[k].ten} ${d}/${TIEU_CHI_PHIM[k].toi}`).join(', ')})${ket.nhanXet ? `. ${ket.nhanXet}` : ''}`, ket.tong >= NGUONG_PHIM ? 'cong' : 'canh');
    await viet(c.v.id, 'cham-phim.json', lichSu);
    if (ket.tong >= NGUONG_PHIM || lan >= SO_LAN_SUA_PHIM) break;
    const taiCho = ket.sua.filter(x => suaTaiCho(x.tc)); if (!taiCho.length) break;
    c.tien(0.5 + lan * 0.12, `Agent Đạo diễn sửa ${taiCho.length} chỗ hình và nhịp theo giám khảo`);
    const s = await suaPhim(c.ai, p, taiCho);
    if (!s.phim) { c.ghi(`Không sửa được tại chỗ: ${s.loi.join('; ')}`, 'canh'); break; }
    p = s.phim; await viet(c.v.id, 'phim.json', p); c.ghi(`Đạo diễn sửa ${s.soLenh} lệnh: ${taiCho.map(x => `${x.canh ? `cảnh ${x.canh} ` : ''}${x.viec}`).join('; ').slice(0, 300)}`);
    kqQuay = await quay(0.52 + lan * 0.12, 0.56 + lan * 0.12);
  }
  // Góp ý về câu mở, kịch bản, kết không sửa được ở đây: lưu lại để lần chạy lại từ trạm Biên kịch đọc và sửa đúng chỗ.
  const veKB = (ket?.sua ?? []).filter(x => !suaTaiCho(x.tc) && TIEU_CHI_PHIM[x.tc]?.tram === 2);
  if (veKB.length) await viet(c.v.id, 'gop-y-phim.json', veKB.map(x => `${x.canh ? `cảnh ${x.canh}: ` : ''}${x.viec}`)); else await fs.rm(path.join(thuMuc(c.v.id), 'gop-y-phim.json'), { force: true });
  // Bản Shorts 9:16 cho phim ngang quay sau cùng, trên bản phim đã sửa.
  let ghiDoc = '';
  if (p.kho === '16:9') {
    const loiDoc = soat({ ...p, kho: '9:16' }).filter(d => d.loai === 'bc');
    if (loiDoc.length) { ghiDoc = `; bản Shorts 9:16 bỏ qua vì ${loiDoc.length} lỗi bố cục khổ dọc`; loiDoc.slice(0, 3).forEach(d => c.ghi(`Khổ dọc: ${d.moTa}`, 'canh')); }
    else { c.tien(0.86, 'Quay bản Shorts 9:16'); const d = await moMayQuay(c, t => t.evaluate('window.quayDoc()') as Promise<KqMp4>, 0.86, 0.98); c.v.kq.mp4Doc = d.tep; ghiDoc = `; bản Shorts 9:16 ${d.rong}x${d.cao}, ${d.mb} MB`; c.ghi(`Bản Shorts 9:16: ${d.tep}`); }
  }
  c.v.kq.mp4 = kqQuay.mp4.tep; c.v.kq.dai = Math.round(kqQuay.mp4.dai * 10) / 10; if (ket) c.v.kq.diemPhim = ket.tong;
  const bc = soat(p).filter(d => d.loai === 'bc').map(d => d.moTa);
  await viet(c.v.id, 'soat-hinh.json', { boCuc: bc, mat: (ket?.sua ?? []).filter(x => x.tc === 'hinh').map(x => ({ canh: x.canh ?? 0, moTa: x.viec })), nhanXet: ket?.nhanXet ?? '' });
  const m = kqQuay.mp4, yeu = ket ? tieuChiYeu(ket.diem).slice(0, 3).map(k => TIEU_CHI_PHIM[k].ten.toLowerCase()) : [];
  const cong = bc.length ? { dat: false, chu: bc.join('; ') } : m.dai < tongGiay(p) - 0.5 ? { dat: false, chu: 'Video ngắn hơn phim' }
    : !ket ? { dat: false, chu: 'Chưa chấm được cả phim. Bạn xem video rồi cho qua nếu ưng' }
    : ket.tong >= NGUONG_PHIM ? { dat: true, chu: `Cả phim ${ket.tong}/100, từ ${NGUONG_PHIM} là đạt` }
    : { dat: false, chu: `Cả phim ${ket.tong}/100, cần từ ${NGUONG_PHIM}. Yếu nhất: ${yeu.join(', ')}.${veKB.length ? ' Góp ý về câu mở và kịch bản đã lưu: chạy lại từ trạm 3 để biên kịch sửa theo.' : ''}${ket.ghiMay.length ? ` Máy đo: ${ket.ghiMay.slice(0, 3).join('; ')}.` : ''}` };
  return { tom: `MP4 ${m.rong}x${m.cao}, ${m.dai.toFixed(1)} giây, ${m.mb} MB${m.lufs !== null ? `, âm lượng ${m.lufs} LUFS` : ''}${ghiDoc}; ${kqQuay.soAnh} ảnh cảnh${ket ? `; cả phim ${ket.tong}/100 sau ${lichSu.length} lần chấm` : ''}`, cong };
}
async function tram10DongGoi(c: Ctx): Promise<KetTram> {
  const p = (await doc<TPhim>(c.v.id, 'phim.json'))!, nguon = (await doc<Nguon[]>(c.v.id, 'nguon.json')) ?? [];
  const tom = `PHIM: ${p.ten}\nDÀI: ${Math.round(tongGiay(p))} giây\nLỜI:\n${p.canh.map((x, i) => `${i + 1}. ${x.loi.map(l => l[2].replace(/\*/g, '')).join(' ')}`).join('\n')}\nNGUỒN: ${nguon.map(n => n.mien).join(', ')}`;
  let goi: { tieuDe: string; moTa: string; hashtag: string[]; chuAnhBia: string } | null = null, tong = 0, diem: Diem | undefined, sua: string[] = [];
  for (let n = 0; n < 2; n++) {
    c.tien(0.1 + n * 0.45, n ? 'Agent viết lại gói đăng bài' : 'Agent viết tiêu đề, mô tả, hashtag');
    const r = json<{ tieuDe?: string; moTa?: string; hashtag?: unknown[]; chuAnhBia?: string }>(await c.ai(heThongGoi(c.v.ma) + danKenh(c.v.kenh) + danSkill(await docSkill(), 'dangbai'), tom + (n ? `\n\nBẢN TRƯỚC BỊ CHẤM ${tong}/100, CẦN SỬA: ${sua.join('; ')}` : '')));
    const g = { tieuDe: String(r.tieuDe ?? p.ten).slice(0, 100), moTa: String(r.moTa ?? '').slice(0, 1500), hashtag: chuanHashtag([...(c.v.kenh ? KENH[c.v.kenh]?.hashtag ?? [] : []), ...(Array.isArray(r.hashtag) ? r.hashtag : [])]), chuAnhBia: String(r.chuAnhBia ?? '').slice(0, 60) };
    c.tien(0.3 + n * 0.45, 'Giám khảo chấm gói đăng bài');
    const d = json<Partial<Diem> & { sua?: unknown[] }>(await c.ai(HE_THONG_CHAM_GOI, `${tom}\n\nGÓI ĐĂNG BÀI:\nTiêu đề: ${g.tieuDe}\nMô tả: ${g.moTa}\nHashtag: ${g.hashtag.join(' ')}`, [], moHinhCham()));
    const dd = { hook: Number(d.hook) || 0, camXuc: Number(d.camXuc) || 0, giaTri: Number(d.giaTri) || 0, deHieu: Number(d.deHieu) || 0, cta: Number(d.cta) || 0 }, t = tongDiem(dd);
    if (!goi || t > tong) { goi = g; tong = t; diem = dd; } sua = (d.sua ?? []).map(String).slice(0, 6);
    if (t >= NGUONG_GOI && !tuCam(g.tieuDe + ' ' + g.moTa).length) break;
  }
  const cam = tuCam(goi!.tieuDe + ' ' + goi!.moTa);
  // Ảnh bìa: cảnh có nhân vật sớm nhất trong 3 cảnh đầu, chữ bìa do agent viết (ngắn, in hoa). Lỗi thì lấy ảnh cảnh 1.
  const canhBia = Math.max(0, p.canh.slice(0, 3).findIndex(x => x.nv.length > 0)), chuBia = (goi!.chuAnhBia || goi!.tieuDe).slice(0, 48);
  let biaChu = false;
  try { c.tien(0.9, 'Làm ảnh bìa có chữ'); await moMayQuay(c, t => t.evaluate(([a, b]) => (window as unknown as { bia: (x: string, y: number) => Promise<unknown> }).bia(a, b), [chuBia, canhBia] as [string, number]), 0.9, 0.98); biaChu = true; }
  catch (e) { c.ghi(`Không làm được ảnh bìa có chữ: ${(e as Error).message}. Dùng ảnh cảnh 1`, 'canh'); try { await fs.copyFile(path.join(thuMuc(c.v.id), 'anh', 'canh-01.png'), path.join(thuMuc(c.v.id), 'anh', 'anh-bia.png')); } catch { /* chưa có ảnh cảnh */ } }
  const anhThat = (await doc<{ canh: number; tieuDe: string; tacGia: string; giayPhep: string; trang: string }[]>(c.v.id, 'anh-that.json')) ?? [];
  await viet(c.v.id, 'goi.json', { ...goi, tong, diem, mp4: c.v.kq.mp4, mp4Doc: c.v.kq.mp4Doc, chuBia, nguon: nguon.map(n => ({ ten: n.ten, url: n.url })), anhThat });
  await viet(c.v.id, 'goi-dang-bai.txt', `${goi!.tieuDe}\n\n${goi!.moTa}\n\n${goi!.hashtag.join(' ')}\n\nVideo: du-lieu/xuat/${c.v.kq.mp4 ?? '(chưa xuất)'}${c.v.kq.mp4Doc ? `\nBản Shorts 9:16: du-lieu/xuat/${c.v.kq.mp4Doc}` : ''}\nẢnh bìa: du-lieu/day-chuyen/${c.v.id}/anh/anh-bia.png${c.v.kq.mp4Doc ? ` (bản dọc: anh-bia-doc.png)` : ''}\nChữ bìa: ${chuBia}\nĐiểm gói đăng bài: ${tong}/100\nNguồn:\n${nguon.map(n => `- ${n.ten}: ${n.url}`).join('\n')}\n${anhThat.length ? `Ảnh thật (ghi công khi đăng):\n${anhThat.map(a => `- Cảnh ${a.canh}: ${a.tieuDe}, ${a.tacGia}, ${a.giayPhep}, ${a.trang}`).join('\n')}\n` : ''}`);
  c.v.kq.diemGoi = tong;
  return { tom: `Gói đăng bài: "${goi!.tieuDe}", ${goi!.hashtag.length} hashtag, ${biaChu ? `ảnh bìa có chữ "${chuBia}"` : 'ảnh bìa từ cảnh 1'}${c.v.kq.mp4Doc ? ', có bản Shorts 9:16' : ''}. Không đăng lên đâu cả`, cong: cam.length ? { dat: false, chu: `Có cụm cấm: ${cam.join(', ')}` } : tong >= NGUONG_GOI ? { dat: true, chu: `${tong}/100 thang TAKI, từ ${NGUONG_GOI} là đạt` } : { dat: false, chu: `${tong}/100 thang TAKI, cần từ ${NGUONG_GOI}` } };
}
const CAC_TRAM: ((c: Ctx) => Promise<KetTram>)[] = [tram1San, tram2TraCuu, c => vietKichBan(c), tram4Soat, tram5DaoDien, tram6TuyenVai, tram7AnhThat, tram8LongTieng, tram9Dung, tram10DongGoi];
