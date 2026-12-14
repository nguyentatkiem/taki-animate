import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { kiemPhim } from '@/lib/schema';

const THU_MUC = path.join(process.cwd(), 'du-lieu', 'phim');
const maHopLe = (s: string | null): s is string => !!s && /^[a-z0-9-]{1,60}$/.test(s);
const tep = (ma: string) => path.join(THU_MUC, ma + '.json');

export async function GET(req: Request) {
  const ma = new URL(req.url).searchParams.get('ma');
  if (ma === null) {
    await fs.mkdir(THU_MUC, { recursive: true });
    const ds = [];
    for (const f of (await fs.readdir(THU_MUC)).filter(f => f.endsWith('.json')).sort()) {
      try { const p = JSON.parse(await fs.readFile(path.join(THU_MUC, f), 'utf8')); ds.push({ ma: f.slice(0, -5), ten: String(p.ten ?? f), soCanh: Array.isArray(p.canh) ? p.canh.length : 0 }); } catch { /* bỏ qua tệp hỏng */ }
    }
    return NextResponse.json({ ds });
  }
  if (!maHopLe(ma)) return NextResponse.json({ loi: ['Mã phim không hợp lệ'] }, { status: 400 });
  try {
    const k = kiemPhim(JSON.parse(await fs.readFile(tep(ma), 'utf8')));
    return k.ok ? NextResponse.json({ phim: k.phim }) : NextResponse.json({ loi: k.loi }, { status: 422 });
  } catch { return NextResponse.json({ loi: ['Không tìm thấy phim'] }, { status: 404 }); }
}
export async function PUT(req: Request) {
  const ma = new URL(req.url).searchParams.get('ma');
  if (!maHopLe(ma)) return NextResponse.json({ loi: ['Mã phim không hợp lệ'] }, { status: 400 });
  const k = kiemPhim(await req.json().catch(() => null));
  if (!k.ok) return NextResponse.json({ loi: k.loi }, { status: 422 });
  await fs.mkdir(THU_MUC, { recursive: true });
  await fs.writeFile(tep(ma), JSON.stringify(k.phim, null, 1));
  return NextResponse.json({ ok: true });
}
