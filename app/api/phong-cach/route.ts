import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { GoiRieng } from '@/lib/schema';

// Gói phong cách người dùng tự lưu, mỗi gói một tệp JSON trong du-lieu/phong-cach.
const THU_MUC = path.join(process.cwd(), 'du-lieu', 'phong-cach');
const maHopLe = (s: string | null): s is string => !!s && /^[a-z0-9-]{1,60}$/.test(s);
const maTuTen = (ten: string) => ten.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'goi';

export async function GET() {
  await fs.mkdir(THU_MUC, { recursive: true }); const ds = [];
  for (const f of (await fs.readdir(THU_MUC)).filter(f => f.endsWith('.json')).sort()) { try { const k = GoiRieng.safeParse(JSON.parse(await fs.readFile(path.join(THU_MUC, f), 'utf8'))); if (k.success) ds.push({ ma: f.slice(0, -5), ...k.data }); } catch { /* bỏ qua tệp hỏng */ } }
  return NextResponse.json({ ds });
}
export async function PUT(req: Request) {
  const k = GoiRieng.safeParse(await req.json().catch(() => null));
  if (!k.success) return NextResponse.json({ loi: k.error.issues.slice(0, 6).map(i => `${i.path.join('.')}: ${i.message}`) }, { status: 422 });
  await fs.mkdir(THU_MUC, { recursive: true }); const ma = maTuTen(k.data.ten);
  await fs.writeFile(path.join(THU_MUC, ma + '.json'), JSON.stringify(k.data, null, 1));
  return NextResponse.json({ ok: true, ma });
}
export async function DELETE(req: Request) {
  const ma = new URL(req.url).searchParams.get('ma');
  if (!maHopLe(ma)) return NextResponse.json({ loi: ['Mã gói không hợp lệ'] }, { status: 400 });
  await fs.rm(path.join(THU_MUC, ma + '.json'), { force: true });
  return NextResponse.json({ ok: true });
}
