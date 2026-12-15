import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { NextResponse } from 'next/server';
import { dichPhim } from '@/lib/may-chu/dich';

export async function POST(req: Request) {
  const b = await req.json().catch(() => null), k = kiemPhimMoi(b?.phim);
  if (!k.ok) return NextResponse.json({ loi: ['Phim không hợp lệ', ...k.loi] }, { status: 422 });
  try { return NextResponse.json(await dichPhim(k.phim, String(b.ngon ?? ''))); } catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
}
