import { NextResponse } from 'next/server';
import { dungTuDeTai } from '@/lib/may-chu/cong-thuc';
import { kiemPhim } from '@/lib/schema';

export const maxDuration = 300;
/** POST { phim, ma, deTai }: dựng phim mới từ đề tài theo công thức. Phim gửi lên chỉ dùng để lấy đoàn diễn viên, khổ, phong cách. */
export async function POST(req: Request) {
  const than = await req.json().catch(() => null), k = kiemPhim(than?.phim), deTai = typeof than?.deTai === 'string' ? than.deTai.trim().slice(0, 400) : '';
  if (!k.ok) return NextResponse.json({ loi: ['Tệp phim gửi lên không hợp lệ', ...k.loi] }, { status: 422 });
  if (!deTai) return NextResponse.json({ loi: ['Thiếu đề tài'] }, { status: 400 });
  try { const r = await dungTuDeTai({ ...k.phim, canh: k.phim.canh.map(({ tieng: _t, ...c }) => c) }, String(than.ma), deTai); return NextResponse.json(r, { status: r.phim ? 200 : 502 }); }
  catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
}
