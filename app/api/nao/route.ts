import { NextResponse } from 'next/server';
import { nguonAI } from '@/lib/ai';
import { coChatGPT, modelChatGPT } from '@/lib/chatgpt';
import { docCauHinh, docNhatKy, docNoLuc, ghiCauHinh, ghiNoLuc, MODEL_CHON, TEN_NO_LUC, VAI_MODEL } from '@/lib/may-chu/cau-hinh';
import { soTay } from '@/lib/may-chu/ve-do-vat';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { dsMauChuan, THU_MUC_MAU } from '@/lib/may-chu/cham-phim';
import { hieuChinh, napMauChuan, xoaMauChuan } from '@/lib/may-chu/mau-chuan';
import { CONG_THUC } from '@/lib/mau-canh';

export const maxDuration = 600;

/** Bộ não AI: model theo vai, nhật ký gọi AI, sổ tay tay nghề vẽ. */
export async function GET(req: Request) {
  const anh = new URL(req.url).searchParams.get('anhMau');
  if (anh !== null) { const m = dsMauChuan().find(x => x.id === anh); if (!m) return NextResponse.json({ loi: ['Không có mẫu này'] }, { status: 404 }); return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_MAU(), m.id, m.bang))), { headers: { 'content-type': 'image/jpeg' } }); }
  const nk = docNhatKy(300), homNay = new Date().toDateString(), trongNgay = nk.filter(l => new Date(l.luc).toDateString() === homNay);
  const theoModel: Record<string, { lan: number; giay: number; loi: number }> = {};
  for (const l of nk) { const m = (theoModel[l.model] ??= { lan: 0, giay: 0, loi: 0 }); m.lan++; m.giay += l.giay; if (!l.ok) m.loi++; }
  return NextResponse.json({ nguon: nguonAI(), duPhong: !!process.env.TAKI_KHOA_DU_PHONG && !process.env.ANTHROPIC_API_KEY, chatgpt: coChatGPT() ? modelChatGPT() : '', noLuc: docNoLuc(), tenNoLuc: TEN_NO_LUC, model: docCauHinh(), vai: VAI_MODEL, chon: MODEL_CHON, nhatKy: nk.slice(0, 120), homNay: trongNgay.length, theoModel, soTay: await soTay(), mau: dsMauChuan().map(({ loi, ...m }) => ({ ...m, coLoi: !!loi })), congThuc: Object.fromEntries(Object.entries(CONG_THUC).map(([k, c]) => [k, c.ten])) });
}
export async function POST(req: Request) {
  const viec = new URL(req.url).searchParams.get('viec');
  try {
    if (viec === 'napMau') { const f = await req.formData(), tep = f.get('video'); if (!(tep instanceof Blob) || tep.size < 1000) return NextResponse.json({ loi: ['Chưa chọn video'] }, { status: 400 }); if (tep.size > 300 * 1024 * 1024) return NextResponse.json({ loi: ['Video quá 300 MB'] }, { status: 413 });
      const m = await napMauChuan(Buffer.from(await tep.arrayBuffer()), { ten: String(f.get('ten') ?? ''), loai: String(f.get('loai') ?? 'chung'), diem: Number(f.get('diem') ?? 92), lyDo: String(f.get('lyDo') ?? '') }); return NextResponse.json({ mau: m }); }
    if (viec === 'xoaMau') { const b = await req.json(); await xoaMauChuan(String(b?.id ?? '')); return NextResponse.json({ ok: true }); }
    if (viec === 'hieuChinh') return NextResponse.json({ kq: await hieuChinh() });
  } catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
  const b = await req.json().catch(() => null);
  if (b && typeof b.noLuc === 'object') return NextResponse.json({ noLuc: ghiNoLuc(b.noLuc) });
  if (!b || typeof b.model !== 'object') return NextResponse.json({ loi: ['Thiếu model'] }, { status: 400 });
  return NextResponse.json({ model: ghiCauHinh(b.model) });
}
