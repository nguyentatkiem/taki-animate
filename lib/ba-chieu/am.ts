// Nhạc và tiếng động của phim 3D: máy tự chọn theo cảm xúc và cú máy. Người dùng không phải đặt, AI không phải viết.
import type { TCanh } from '../schema';
type Mau = 'vui' | 'buon' | 'cang' | 'nghi';
const NHOM: Record<string, Mau> = { vui: 'vui', noi: 'vui', cuoi: 'vui', haha: 'vui', sao: 'vui', tien: 'vui', nhay: 'vui', buon: 'buon', khoc: 'buon', met: 'buon', so: 'cang', soc: 'cang', lo: 'cang', tuc: 'cang', chiu: 'cang', nghi: 'nghi', nghiem: 'nghi', nghingo: 'nghi', ngo: 'nghi', ngac: 'nghi' };
const BAN: Record<'doithuong' | 'dautron', Record<Mau, string> & { ket: string }> = { doithuong: { vui: 'vui', nghi: 'kinhdoanh', cang: 'gapgap', buon: 'tinhcam', ket: 'vui' }, dautron: { vui: 'phieuluu', nghi: 'bian', cang: 'cangthang', buon: 'buon', ket: 'hoainiem' } };
/** Chia phim thành vài đoạn nhạc theo cảm xúc. Mỗi đoạn dài ít nhất 14 giây để nhạc không bị cắt vụn. */
export function datNhac(ds: TCanh[], kieu: 'doithuong' | 'dautron', rieng: Partial<Record<Mau | 'mo' | 'ket', string>> = {}): TCanh[] {
  const b = { ...BAN[kieu], ...rieng }, NGAN = 14, tong = ds.reduce((a, c) => a + c.dai, 0); let nay = '', tu = 0, t = 0;
  const doan = ds.map((c, i) => {
    const d: Record<Mau, number> = { vui: 0, buon: 0, cang: 0, nghi: 0.6 }; for (const n of c.nv) if (NHOM[n.mat]) d[NHOM[n.mat]] += 0.7; for (const q of c.quay ?? []) if (q.mat && NHOM[q.mat]) d[NHOM[q.mat]] += 1;
    const m = (Object.keys(d) as Mau[]).sort((x, y) => d[y] - d[x])[0], cuoi = tong - t < NGAN && i > 0, k = i === 0 ? rieng.mo ?? (kieu === 'dautron' ? b.cang : b.vui) : cuoi ? b.ket : b[m]; let ra = nay;
    if (i === 0 || (k !== nay && t - tu >= NGAN)) { ra = k; tu = t; } nay = ra; t += c.dai; return ra;
  });
  return ds.map((c, i) => { const { nhac: _n, ...r } = c; void _n; return i === 0 || doan[i] !== doan[i - 1] ? { ...r, nhac: doan[i] } : r; });
}
const DONG_HU: Record<string, string> = { xthan: 'boing', xset: 'sam', xtien: 'cash_ching', xgiay: 'crowd_cheer', xsao: 'sparkle_soft', xhoi: 'truot_len', xkhoi: 'xi_hoi', xtoi: 'hit_deep', xchop: 'whoosh', xrung: 'boom', xhoitu: 'chime_soft', xtim: 'chime_soft', xtia: 'swoosh_up', xsong: 'hoi_ao', xngu: 'ngay_ngu' };
const DONG_VAT: Record<string, string> = { dt: 'tinh_ting', dongho: 'clock_ticking', tien: 'coin', the: 'tinh_ting', so: 'paper', giayto: 'paper', phongbi: 'paper', but: 'pen_scribble', heo: 'coin', mayanh: 'man_trap', loa: 'phone_ring', bongden: 'ding', cup: 'stinger_win', oto: 'coi_xe', xe: 'coi_xe', ca: 'nuoc_ban', hop: 'pop', qua: 'sparkle_soft' };
const DONG_DT: Record<string, string> = { chay: 'footsteps', go: 'typing_1s', dapban: 'impact', nga: 'truot_xuong', goidt: 'phone_ring', giat: 'boing', demtien: 'dem_tien' };
/** Tiếng động bám đúng lúc cú máy đổi. Cùng một tiếng cách nhau ít nhất 7 giây, hai tiếng bất kỳ cách nhau ít nhất 0,9 giây. */
export function datAm(ds: TCanh[]): TCanh[] {
  const lan = new Map<string, number>(); let t = 0, gan = -9, bcTruoc = '';
  return ds.map((c, i) => {
    const dong: { k: string; t: number }[] = [], them = (k: string | undefined, x: number, cach = 7) => { const g = t + x; if (!k || dong.length >= 6 || x > c.dai - 0.25 || g - (lan.get(k) ?? -99) < cach || g - gan < 0.9) return; lan.set(k, g); gan = g; dong.push({ k, t: Math.round(x * 100) / 100 }); };
    if (i > 0 && c.chuyen === 'Nháy sáng') them('chime_soft', 0, 9); else if (i > 0 && c.bc3 !== bcTruoc && c.chuyen !== 'Tối dần') them('whoosh_soft', 0, c.chuyen === 'Lia nhanh' || c.chuyen === 'Phóng qua' ? 4 : 9); bcTruoc = c.bc3 ?? '';
    for (const q of c.quay ?? []) { const x = Math.max(0.02, q.k * c.dai); if (q.hu) them(DONG_HU[q.hu], x); if (q.co === 'vat') them(DONG_VAT[q.vat ?? ''], x + 0.05); else if (q.co === 'manhinh') them('pop_soft', x + 0.05, 5); else if (q.dt) them(DONG_DT[q.dt], x + 0.05, 10); }
    t += c.dai; return { ...c, dong };
  });
}
