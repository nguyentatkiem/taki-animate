import { NextResponse } from 'next/server';
import { nguonAI } from '@/lib/ai';
import { docCauHinh, docNhatKy, ghiCauHinh, MODEL_CHON, VAI_MODEL } from '@/lib/may-chu/cau-hinh';
import { soTay } from '@/lib/may-chu/ve-do-vat';

/** Bộ não AI: model theo vai, nhật ký gọi AI, sổ tay tay nghề vẽ. */
export async function GET() {
  const nk = docNhatKy(300), homNay = new Date().toDateString(), trongNgay = nk.filter(l => new Date(l.luc).toDateString() === homNay);
  const theoModel: Record<string, { lan: number; giay: number; loi: number }> = {};
  for (const l of nk) { const m = (theoModel[l.model] ??= { lan: 0, giay: 0, loi: 0 }); m.lan++; m.giay += l.giay; if (!l.ok) m.loi++; }
  return NextResponse.json({ nguon: nguonAI(), model: docCauHinh(), vai: VAI_MODEL, chon: MODEL_CHON, nhatKy: nk.slice(0, 120), homNay: trongNgay.length, theoModel, soTay: await soTay() });
}
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.model !== 'object') return NextResponse.json({ loi: ['Thiếu model'] }, { status: 400 });
  return NextResponse.json({ model: ghiCauHinh(b.model) });
}
