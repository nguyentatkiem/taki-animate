// Dựng phim từ đề tài theo công thức: agent viết bản thô (chỉ nội dung), phần mềm dựng bố cục, kiểm, soát.
// Bản thô sai công thức hoặc không qua kiểm thì trả lỗi cho agent viết lại một lần.
import { goiAI, heThongCT, loiNhacCT, nguonAI, rutJson, type ThemGoi } from '../ai';
import { BanTho, CONG_THUC, dungPhim, nanBanTho } from '../mau-canh';
import { soat } from '../soat';
import { tongGiay, type TPhim } from '../schema';
import { napCongThucRieng } from './sao-chep';
napCongThucRieng(); // công thức sao chép từ video mẫu nằm trên đĩa, nạp khi máy chủ mở

export interface KetQuaCT { phim?: TPhim; loi?: string[]; lech: string[]; lan: number; giay: number; nguon: string; soCanh?: number; dai?: number; themDV?: string[]; lyDoVietLai?: string[] }
export async function dungTuDeTai(phim: TPhim, ma: string, deTai: string, them: ThemGoi = {}): Promise<KetQuaCT> {
  if (!CONG_THUC[ma]) return { loi: ['Không có công thức này'], lech: [], lan: 0, giay: 0, nguon: nguonAI() };
  const t0 = Date.now(); let loiTruoc: string[] | undefined, lyDoVietLai: string[] | undefined, lan = 0, tot: { phim: TPhim; lech: string[] } | null = null;
  while (lan < 2) {
    if (lan === 1) lyDoVietLai = loiTruoc; lan++;
    try {
      const tl = BanTho.safeParse(nanBanTho(rutJson(await goiAI(heThongCT(ma), loiNhacCT(phim, deTai, loiTruoc), [], undefined, them))));
      if (!tl.success) { loiTruoc = tl.error.issues.slice(0, 8).map(i => `${i.path.join('.')}: ${i.message}`); continue; }
      const { kq, lech } = dungPhim(phim, ma, tl.data);
      if (!kq.ok) { loiTruoc = [...kq.loi, ...lech]; continue; }
      const boCuc = soat(kq.phim).filter(d => d.loai === 'bc').map(d => d.moTa), sai = [...lech, ...boCuc];
      if (!tot || sai.length < tot.lech.length) tot = { phim: kq.phim, lech: sai };
      if (!sai.length) break; loiTruoc = sai;
    } catch (e) { loiTruoc = [(e as Error).message]; }
  }
  const giay = Math.round((Date.now() - t0) / 100) / 10;
  if (!tot) return { loi: loiTruoc ?? ['Agent không viết được bản thô'], lech: [], lan, giay, nguon: nguonAI() };
  const cu = new Set(phim.dienVien.map(d => d.id));
  return { phim: tot.phim, lech: tot.lech, lan, giay, nguon: nguonAI(), soCanh: tot.phim.canh.length, dai: Math.round(tongGiay(tot.phim) * 10) / 10, themDV: tot.phim.dienVien.filter(d => !cu.has(d.id)).map(d => d.ten), lyDoVietLai };
}
