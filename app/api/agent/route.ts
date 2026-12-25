import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { goiAI, HE_THONG, loiNhac, nguonAI, rutJson } from '@/lib/ai';
import { apLenh, Lenh } from '@/lib/ops';
import { rutDo } from '@/lib/dong';
import { traDong, type Gui } from '@/lib/may-chu/dong';
import { type TPhim } from '@/lib/schema';
import { dungTuDeTai } from '@/lib/may-chu/cong-thuc';
import { CONG_THUC } from '@/lib/mau-canh';
import { veDoVat } from '@/lib/may-chu/ve-do-vat';
import { idHopLe, layViec, lenhViec, themViec } from '@/lib/may-chu/day-chuyen';
import { CHE_DO, TRAM, TEN_TRANG_VIEC, type CheDo, type Viec } from '@/lib/day-chuyen';

export const maxDuration = 300;
const TraLoi = z.object({ tra: z.string().max(1200), buoc: z.array(z.string().max(200)).max(14).default([]), lenh: z.array(Lenh).max(80).optional(), viec: z.array(z.enum(['longTieng', 'xuat'])).max(2).optional(), congThuc: z.object({ ma: z.string(), deTai: z.string().min(1).max(400) }).optional(), phimMoi: z.object({ ten: z.string(), canh: z.array(z.unknown()) }).optional(),
  veVat: z.object({ ten: z.string().min(1).max(40), moTa: z.string().max(200).default(''), chiTiet: z.boolean().optional() }).optional(),
  hangCho: z.object({ ma: z.string(), deTai: z.string().max(300).default(''), goiY: z.string().max(200).optional(), cheDo: z.enum(['a', 'b', 'c']).default('b') }).optional(), lenhDC: z.object({ lenh: z.enum(['duyet', 'huy', 'chayLai']), tram: z.number().int().min(1).max(10).optional() }).optional() });
/** Tóm tắt việc đang chọn ở màn Dây chuyền cho agent đọc. */
const tomViec = (v: Viec) => `${v.kq.ten || v.deTai || 'đang săn đề tài'}; công thức ${CONG_THUC[v.ma]?.ten}; ${TEN_TRANG_VIEC[v.tt]}${v.lyDo ? ` (${v.lyDo})` : ''}; đã gọi AI ${v.soLanAI}/${v.tran}; ${v.tram.map((t, i) => `trạm ${i + 1} ${TRAM[i].ten}: ${t.tt}${t.tom ? `, ${t.tom}` : ''}${t.cong ? `, cổng ${t.cong.dat ? 'đạt' : 'chưa đạt'}: ${t.cong.chu}` : ''}`).join('; ')}`;

type Man = { ten: string; dienVien?: number; dc?: string; viecId?: string };
async function motLuot(phim: TPhim, canh: number, loiNhan: string, man: Man, loiTruoc?: string[], gui: Gui = () => {}) {
  const nuaChung = (chu: string) => { const x = rutDo(chu); if (typeof x?.tra !== 'string') return; const n = Array.isArray(x.lenh) ? x.lenh.length : 0; gui({ tra: x.tra, buoc: Array.isArray(x.buoc) ? x.buoc.filter(b => typeof b === 'string') : [], tt: n ? `Đang soạn lệnh sửa, ${n} chỗ` : 'Đang viết' }); };
  const tho = await goiAI(HE_THONG, loiNhac(phim, canh, loiNhan, loiTruoc, man), [], undefined, { nhanh: true, dong: nuaChung });
  let tl; try { tl = TraLoi.safeParse(rutJson(tho)); } catch (e) { return { loi: [(e as Error).message] }; }
  if (!tl.success) return { loi: tl.error.issues.slice(0, 6).map(i => `${i.path.join('.')}: ${i.message}`) };
  const d = tl.data;
  if (d.hangCho) { if (!CONG_THUC[d.hangCho.ma]) return { loi: [`công thức "${d.hangCho.ma}" không có`] }; const v = await themViec({ ...d.hangCho, cheDo: d.hangCho.cheDo as CheDo, phim }); return { tra: d.tra, buoc: [`Đưa vào hàng chờ: ${v.deTai || 'agent tự săn đề tài'} (${CONG_THUC[v.ma].ten}, ${CHE_DO[v.cheDo].toLowerCase()})`], hangCho: v.id }; }
  if (d.lenhDC) { if (!man.viecId) return { tra: 'Chưa có việc nào được chọn ở màn Dây chuyền.', buoc: [] }; const v = await lenhViec(man.viecId, d.lenhDC.lenh, { tram: d.lenhDC.tram ? d.lenhDC.tram - 1 : undefined }); return { tra: d.tra, buoc: [`${d.lenhDC.lenh === 'duyet' ? 'Đã duyệt' : d.lenhDC.lenh === 'huy' ? 'Đã hủy' : `Chạy lại từ trạm ${d.lenhDC.tram ?? ''}`}: ${TEN_TRANG_VIEC[v.tt]}`], hangCho: v.id }; }
  if (d.veVat) { gui({ tra: d.tra, tt: `Đang vẽ "${d.veVat.ten}" và chấm hình` }); const r = await veDoVat(d.veVat.ten, d.veVat.moTa, { chiTiet: d.veVat.chiTiet }); return r.ma ? { tra: `${d.tra}\nĐã vẽ "${d.veVat.ten}" vào kho, ${r.diem}/10 sau ${r.lan} lần vẽ, mã ${r.ma}. Xem ở Kho đồ vật bên màn Diễn viên.`, buoc: r.ghi, khoVe: true } : { tra: `Chưa vẽ đạt "${d.veVat.ten}" (bản tốt nhất ${r.diem}/10, cần từ 7). ${r.loi.slice(0, 3).join(' ')}`, buoc: r.ghi }; }
  if (d.congThuc) { gui({ tra: d.tra, tt: 'Đang nghĩ kịch bản' }); let soCu = 0, banHai = false;
    const r = await dungTuDeTai(phim, d.congThuc.ma, d.congThuc.deTai, { nhanh: true, dong: chu => { const c = rutDo(chu)?.canh, n = Array.isArray(c) ? c.length : 0; if (n < soCu) banHai = true; soCu = n; if (n) gui({ tra: d.tra, tt: banHai ? `Bản đầu còn lệch công thức hoặc bố cục, đang viết lại cảnh ${n}` : `Đang viết cảnh ${n}` }); } }); if (!r.phim) return { loi: r.loi ?? ['Không dựng được phim'] }; return { tra: d.tra, buoc: [`Dựng ${r.soCanh} cảnh theo công thức ${CONG_THUC[d.congThuc.ma]?.ten}, dài ${r.dai} giây`, ...(r.themDV?.length ? [`Thêm diễn viên: ${r.themDV.join(', ')}`] : []), ...r.lech.map(x => 'Còn lệch: ' + x)], phim: r.phim, viec: d.viec }; }
  if (d.phimMoi) { const k = kiemPhimMoi({ ...phim, ten: d.phimMoi.ten, canh: d.phimMoi.canh }); return k.ok ? { tra: d.tra, buoc: d.buoc, phim: k.phim, viec: d.viec } : { loi: k.loi }; }
  if (d.lenh?.length) { const k = apLenh(phim, d.lenh); return k.ok ? { tra: d.tra, buoc: d.buoc, phim: k.phim, soLenh: d.lenh.length, viec: d.viec } : { loi: k.loi }; }
  return { tra: d.tra, buoc: d.buoc, viec: d.viec };
}
export async function POST(req: Request) {
  const than = await req.json().catch(() => null);
  const k = kiemPhimMoi(than?.phim), loiNhan = typeof than?.loiNhan === 'string' ? than.loiNhan.trim().slice(0, 1000) : '';
  if (!k.ok) return NextResponse.json({ loi: ['Tệp phim gửi lên không hợp lệ', ...k.loi] }, { status: 422 });
  if (!loiNhan) return NextResponse.json({ loi: ['Thiếu lời nhắn'] }, { status: 400 });
  const canh = Math.max(0, Math.min(k.phim.canh.length - 1, Number(than.canh) || 0)), t0 = Date.now();
  const chay = async (gui: Gui): Promise<{ st?: number; x: unknown }> => { try {
    const man: Man = { ten: than.man === 'dv' ? 'dv' : than.man === 'pc' ? 'pc' : than.man === 'at' ? 'at' : than.man === 'mau' ? 'mau' : than.man === 'day' ? 'day' : 'dung', dienVien: Number.isInteger(than.dienVien) ? than.dienVien : undefined };
    if (man.ten === 'day' && idHopLe(than.viecId)) { const v = layViec(than.viecId); if (v) { man.viecId = v.id; man.dc = tomViec(v); } }
    let r = await motLuot(k.phim, canh, loiNhan, man, undefined, gui), lan = 1;
    if ('loi' in r && r.loi) { lan = 2; gui({ tra: '', tt: 'Bản đầu chưa đúng, đang làm lại' }); r = await motLuot(k.phim, canh, loiNhan, man, r.loi, gui); }
    const chung = { nguon: nguonAI(), giay: Math.round((Date.now() - t0) / 100) / 10, lan };
    if ('loi' in r && r.loi) return { st: 502, x: { ...chung, loi: r.loi } };
    return { x: { ...chung, ...r } };
  } catch (e) { return { st: 500, x: { loi: [(e as Error).message] } }; } };
  if (than.dong) return traDong(chay);
  const { st = 200, x } = await chay(() => {}); return NextResponse.json(x, { status: st });
}
