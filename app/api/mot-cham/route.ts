// Phim 1 chạm. POST {viec:'deXuat', chat:[{ai,chu}]}: Agent Điều phối hiểu câu chat, hỏi lại (tối đa một lượt) hoặc ra 3 phương án.
// POST {viec:'giao', phuongAn, phim, cheDo}: giao phương án cho dây chuyền, trả về việc.
// POST {viec:'chinh', id, loi, canh?}: chỉnh phim của việc bằng lời rồi chạy lại từ lồng tiếng hoặc dựng. {viec:'hoanTac', id}: bỏ lần chỉnh cuối.
import { NextResponse } from 'next/server';
import { PhuongAn, soDo, TinChat } from '@/lib/mot-cham';
import { deXuat, giaoPhuongAn } from '@/lib/may-chu/mot-cham';
import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { chinhViec, hoanTac } from '@/lib/may-chu/chinh';
import { traDong } from '@/lib/may-chu/dong';
import { dsViec, idHopLe } from '@/lib/may-chu/day-chuyen';

export const maxDuration = 300;
const loi = (s: string, st = 400) => NextResponse.json({ loi: [s] }, { status: st });

// GET: sổ đo các phim 1 chạm (điểm ước so với điểm thật, qua cổng 90, số lượt AI).
export async function GET() { return NextResponse.json(soDo(dsViec())); }

export async function POST(req: Request) {
  const b = await req.json().catch(() => null); if (!b) return loi('Yêu cầu không hợp lệ');
  try {
    if (b.viec === 'deXuat') {
      const chat = TinChat.array().min(1).max(12).safeParse(b.chat); if (!chat.success || chat.data[chat.data.length - 1].ai) return loi('Hội thoại không hợp lệ');
      if (b.dong) return traDong(async gui => ({ x: await deXuat(chat.data, undefined, k => gui({ ...k })) }));
      return NextResponse.json(await deXuat(chat.data));
    }
    if (b.viec === 'giao') {
      const pa = PhuongAn.safeParse(b.phuongAn); if (!pa.success) return loi('Phương án không hợp lệ');
      const k = kiemPhimMoi(b.phim); if (!k.ok) return NextResponse.json({ loi: ['Phim gốc không hợp lệ', ...k.loi] }, { status: 422 });
      return NextResponse.json({ viec: await giaoPhuongAn(pa.data, k.phim, b.cheDo === 'b' ? 'b' : 'a') });
    }
    if (b.viec === 'chinh' || b.viec === 'hoanTac') {
      if (!idHopLe(b.id)) return loi('Thiếu mã việc');
      if (b.viec === 'hoanTac') return NextResponse.json(await hoanTac(b.id));
      const chu = typeof b.loi === 'string' ? b.loi.trim().slice(0, 600) : ''; if (!chu) return loi('Bạn chưa nói cần chỉnh gì');
      return NextResponse.json(await chinhViec(b.id, chu, Math.max(0, Number(b.canh) - 1 || 0)));
    }
    return loi('Việc không hợp lệ');
  } catch (e) { return loi((e as Error).message, 500); }
}
