// Phim 1 chạm. POST {viec:'deXuat', chat:[{ai,chu}]}: Agent Điều phối hiểu câu chat, hỏi lại (tối đa một lượt) hoặc ra 3 phương án.
// POST {viec:'giao', phuongAn, phim, cheDo}: giao phương án cho dây chuyền, trả về việc.
import { NextResponse } from 'next/server';
import { PhuongAn, TinChat } from '@/lib/mot-cham';
import { deXuat, giaoPhuongAn } from '@/lib/may-chu/mot-cham';
import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';

export const maxDuration = 300;
const loi = (s: string, st = 400) => NextResponse.json({ loi: [s] }, { status: st });

export async function POST(req: Request) {
  const b = await req.json().catch(() => null); if (!b) return loi('Yêu cầu không hợp lệ');
  try {
    if (b.viec === 'deXuat') {
      const chat = TinChat.array().min(1).max(12).safeParse(b.chat); if (!chat.success || chat.data[chat.data.length - 1].ai) return loi('Hội thoại không hợp lệ');
      return NextResponse.json(await deXuat(chat.data));
    }
    if (b.viec === 'giao') {
      const pa = PhuongAn.safeParse(b.phuongAn); if (!pa.success) return loi('Phương án không hợp lệ');
      const k = kiemPhimMoi(b.phim); if (!k.ok) return NextResponse.json({ loi: ['Phim gốc không hợp lệ', ...k.loi] }, { status: 422 });
      return NextResponse.json({ viec: await giaoPhuongAn(pa.data, k.phim, b.cheDo === 'b' ? 'b' : 'a') });
    }
    return loi('Việc không hợp lệ');
  } catch (e) { return loi((e as Error).message, 500); }
}
