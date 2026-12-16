import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Skill } from '@/lib/skill';
import { docSkill, ghiSkill } from '@/lib/may-chu/skill';

export async function GET() { return NextResponse.json({ ds: await docSkill() }); }
/** Ghi cả danh sách skill. Mã trùng hay luật rỗng thì trả lỗi, không ghi. */
export async function PUT(req: Request) {
  const r = z.array(Skill).max(60).safeParse(await req.json().catch(() => null));
  if (!r.success) return NextResponse.json({ loi: r.error.issues.slice(0, 3).map(i => `${i.path.join('.')}: ${i.message}`) }, { status: 422 });
  if (new Set(r.data.map(s => s.ma)).size !== r.data.length) return NextResponse.json({ loi: ['Có hai skill trùng mã'] }, { status: 422 });
  await ghiSkill(r.data); return NextResponse.json({ ds: await docSkill() });
}
