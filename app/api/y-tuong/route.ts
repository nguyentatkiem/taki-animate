import { NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { goiAI, rutJson } from '@/lib/ai';
import { KENH } from '@/lib/kenh';
import { HE_THONG_DE_XUAT, loiNhacDeXuat, themYTuong, YTuong, type TYTuong } from '@/lib/y-tuong';

const TEP = path.join(process.cwd(), 'du-lieu', 'y-tuong.json');
const doc = async (): Promise<TYTuong[]> => { try { const d = JSON.parse(await fs.readFile(TEP, 'utf8')); return (Array.isArray(d) ? d : []).map(x => YTuong.safeParse(x)).filter(r => r.success).map(r => r.data!); } catch { return []; } };
const ghi = async (so: TYTuong[]) => { await fs.mkdir(path.dirname(TEP), { recursive: true }); await fs.writeFile(TEP, JSON.stringify(so.slice(0, 2000), null, 1)); };
const taoId = () => Math.random().toString(36).slice(2, 12).padEnd(8, '0');

export async function GET(req: Request) { const k = new URL(req.url).searchParams.get('kenh'); const so = await doc(); return NextResponse.json({ ds: k ? so.filter(x => x.kenh === k) : so }); }
/** viec: them (ds đề tài gõ tay), deXuat (agent đề xuất 10 đề), giao (đánh dấu đã giao), xoa. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({})) as { viec?: string; kenh?: string; ds?: string[]; id?: string };
  const so = await doc();
  if (b.viec === 'xoa' || b.viec === 'giao') { const x = so.find(y => y.id === b.id); if (!x) return NextResponse.json({ loi: ['Không thấy đề tài'] }, { status: 404 });
    const moi = b.viec === 'xoa' ? so.filter(y => y.id !== b.id) : so.map(y => (y.id === b.id ? { ...y, daGiao: true } : y)); await ghi(moi); return NextResponse.json({ ok: true }); }
  const k = b.kenh && KENH[b.kenh]; if (!k) return NextResponse.json({ loi: ['Kênh không có'] }, { status: 400 });
  if (b.viec === 'them') { const r = themYTuong(so, b.kenh!, (b.ds ?? []).map(String).slice(0, 50), 'tay', taoId); await ghi(r.so); return NextResponse.json({ them: r.them }); }
  if (b.viec === 'deXuat') {
    try { const d = rutJson(await goiAI(HE_THONG_DE_XUAT, loiNhacDeXuat(k.ten, k.mo, k.goiYDeTai, so.filter(x => x.kenh === b.kenh).map(x => x.de)))) as { de?: unknown[] };
      const r = themYTuong(so, b.kenh!, (d.de ?? []).map(String).slice(0, 15), 'agent', taoId); await ghi(r.so); return NextResponse.json({ them: r.them });
    } catch (e) { return NextResponse.json({ loi: [`Agent chưa đề xuất được: ${(e as Error).message.slice(0, 200)}`] }, { status: 502 }); }
  }
  return NextResponse.json({ loi: ['Việc không hợp lệ'] }, { status: 400 });
}
