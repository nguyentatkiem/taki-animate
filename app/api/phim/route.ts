import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

const THU_MUC = path.join(process.cwd(), 'du-lieu', 'phim');
const maHopLe = (s: string | null): s is string => !!s && /^[a-z0-9-]{1,60}$/.test(s);
const tep = (ma: string) => path.join(THU_MUC, ma + '.json');

export async function GET(req: Request) {
  const ma = new URL(req.url).searchParams.get('ma');
  if (ma === null) {
    await fs.mkdir(THU_MUC, { recursive: true });
    const ds = [];
    for (const f of (await fs.readdir(THU_MUC)).filter(f => f.endsWith('.json')).sort()) {
      try { const tf = path.join(THU_MUC, f), p = JSON.parse(await fs.readFile(tf, 'utf8')), canh = Array.isArray(p.canh) ? p.canh : [];
        ds.push({ ma: f.slice(0, -5), ten: String(p.ten ?? f), soCanh: canh.length, dai: Math.round(canh.reduce((a: number, c: { dai?: number }) => a + (Number(c.dai) || 0), 0)), kho: p.kho ?? '16:9', sua: (await fs.stat(tf)).mtimeMs }); } catch { /* bỏ qua tệp hỏng */ }
    }
    return NextResponse.json({ ds: ds.sort((a, b) => b.sua - a.sua) });
  }
  if (!maHopLe(ma)) return NextResponse.json({ loi: ['Mã phim không hợp lệ'] }, { status: 400 });
  try {
    const k = kiemPhimMoi(JSON.parse(await fs.readFile(tep(ma), 'utf8')));
    return k.ok ? NextResponse.json({ phim: k.phim }) : NextResponse.json({ loi: k.loi }, { status: 422 });
  } catch { return NextResponse.json({ loi: ['Không tìm thấy phim'] }, { status: 404 }); }
}
export async function PUT(req: Request) {
  const ma = new URL(req.url).searchParams.get('ma');
  if (!maHopLe(ma)) return NextResponse.json({ loi: ['Mã phim không hợp lệ'] }, { status: 400 });
  const k = kiemPhimMoi(await req.json().catch(() => null));
  if (!k.ok) return NextResponse.json({ loi: k.loi }, { status: 422 });
  await fs.mkdir(THU_MUC, { recursive: true });
  await fs.writeFile(tep(ma), JSON.stringify(k.phim, null, 1));
  return NextResponse.json({ ok: true });
}
/** Xóa một phim khỏi thư viện: chuyển vào du-lieu/phim/thung-rac, lấy lại được bằng tay. Phim mẫu không xóa được. */
export async function DELETE(req: Request) {
  const ma = new URL(req.url).searchParams.get('ma');
  if (!maHopLe(ma) || ma === 'phim-mau') return NextResponse.json({ loi: ['Không xóa được phim này'] }, { status: 400 });
  const rac = path.join(THU_MUC, 'thung-rac'); await fs.mkdir(rac, { recursive: true });
  try { await fs.rename(tep(ma), path.join(rac, `${ma}-${Date.now()}.json`)); return NextResponse.json({ ok: true }); } catch { return NextResponse.json({ loi: ['Không tìm thấy phim'] }, { status: 404 }); }
}
