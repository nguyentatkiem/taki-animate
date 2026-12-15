// Kho đồ vật AI vẽ: GET danh sách và sổ tay tự học; POST {ten, moTa, nhom} để agent vẽ một vật mới; DELETE ?ma để bỏ.
import { NextResponse } from 'next/server';
import { dsVatAI, soTay, veDoVat, xoaVatAI } from '@/lib/may-chu/ve-do-vat';
import { dsBoiCanhAI } from '@/lib/may-chu/ve-boi-canh';

export const maxDuration = 300;
export async function GET() { return NextResponse.json({ ds: dsVatAI(), soTay: soTay(), bc: dsBoiCanhAI() }); }
export async function POST(req: Request) {
  const b = await req.json().catch(() => null), ten = typeof b?.ten === 'string' ? b.ten.trim().slice(0, 40) : '';
  if (!ten) return NextResponse.json({ loi: ['Thiếu tên đồ vật'] }, { status: 400 });
  try { const r = await veDoVat(ten, typeof b.moTa === 'string' ? b.moTa.slice(0, 200) : '', { nhom: typeof b.nhom === 'string' ? b.nhom : undefined, chiTiet: b.chiTiet === true }); return NextResponse.json(r, { status: r.ma ? 200 : 422 }); }
  catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
}
export async function DELETE(req: Request) {
  const ma = new URL(req.url).searchParams.get('ma') ?? '';
  if (!/^ai-[a-z0-9-]{1,40}$/.test(ma)) return NextResponse.json({ loi: ['Mã không hợp lệ'] }, { status: 400 });
  try { await xoaVatAI(ma); return NextResponse.json({ ok: true }); } catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 400 }); }
}
