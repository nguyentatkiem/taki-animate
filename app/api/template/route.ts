import { NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { doiTen, docTemplate, dsTemplate, dungTuTemplate, giaiMaTepPhim, giaiMaVideo, luuTemplate, napRepo, THU_MUC_TPL, xoaTemplate } from '@/lib/may-chu/template';
import { giaiMaPhim, khungTuTemplate } from '@/lib/template';

export const maxDuration = 300;
const loi = (s: string[], status = 400) => NextResponse.json({ loi: s }, { status });

/** GET: danh sách template. ?ma=: một template. ?anh=: bảng khung hình của video đã giải mã. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, anh = q.get('anh'), ma = q.get('ma');
  if (anh) { if (!/^[a-z0-9-]{3,48}$/.test(anh)) return loi(['Mã không hợp lệ']); try { return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_TPL, anh + '.jpg'))), { headers: { 'content-type': 'image/jpeg' } }); } catch { return loi(['Chưa có ảnh'], 404); } }
  if (ma) { const t = docTemplate(ma); return t ? NextResponse.json({ ma, tpl: t }) : loi(['Không có template này'], 404); }
  return NextResponse.json({ ds: dsTemplate() });
}
export async function DELETE(req: Request) {
  try { await xoaTemplate(new URL(req.url).searchParams.get('ma') ?? ''); return NextResponse.json({ ok: true }); } catch (e) { return loi([(e as Error).message]); }
}

/**
 * POST ?viec=
 *  giaiMa&ten=<tên tệp>: thân là tệp kéo vào (tệp phim .json hoặc video). Tệp phim giải mã ngay, video cho AI nhìn bảng khung.
 *  giaiMaPhim: { phim, ten } giải mã phim đang mở hoặc phim trong thư viện.
 *  repo: { url } nạp template từ repo GitHub công khai có giấy phép mở.
 *  khung: { ma, phim? } mở template thành phim khung không cần AI (phim gửi lên chỉ để lấy đoàn diễn viên nếu muốn).
 *  dung: { ma, phim, deTai } Biên kịch viết phim mới theo template.
 *  doiTen: { ma, ten }.
 */
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams, viec = q.get('viec');
  try {
    if (viec === 'giaiMa') {
      const ten = (q.get('ten') ?? 'tap-phim').slice(0, 160), du = Buffer.from(await req.arrayBuffer());
      if (du.length < 20) return loi(['Chưa có tệp']); if (du.length > 300_000_000) return loi(['Tệp quá lớn, tối đa 300 MB'], 413);
      if (/\.json$/i.test(ten) || du[0] === 0x7b) { let j: unknown; try { j = JSON.parse(du.toString('utf8')); } catch { return loi(['Tệp JSON hỏng, không đọc được'], 422); } const r = await giaiMaTepPhim(j, ten); return NextResponse.json(r, { status: r.ma ? 200 : 422 }); }
      const tam = await fs.mkdtemp(path.join(os.tmpdir(), 'taki-tap-')), tep = path.join(tam, 'tap.bin');
      try { await fs.writeFile(tep, du); const r = await giaiMaVideo(tep, ten); return NextResponse.json(r, { status: r.ma ? 200 : 422 }); }
      finally { await fs.rm(tam, { recursive: true, force: true }); }
    }
    const than = await req.json().catch(() => null) as Record<string, unknown> | null;
    if (viec === 'giaiMaPhim') {
      const k = kiemPhimMoi(than?.phim); if (!k.ok) return loi(['Phim gửi lên không hợp lệ', ...k.loi], 422);
      const tpl = giaiMaPhim(k.phim, { loai: 'phim', ten: String(than?.ten ?? k.phim.ten).slice(0, 160) }); const ma = await luuTemplate(tpl); return NextResponse.json({ ma, tpl: docTemplate(ma) });
    }
    if (viec === 'repo') { const url = String(than?.url ?? '').trim(); if (!url) return loi(['Thiếu đường dẫn repo']); return NextResponse.json(await napRepo(url)); }
    if (viec === 'doiTen') return NextResponse.json({ tpl: await doiTen(String(than?.ma ?? ''), String(than?.ten ?? '')) });
    const tpl = docTemplate(String(than?.ma ?? '')); if (!tpl) return loi(['Không có template này'], 404);
    if (viec === 'khung') {
      const k = than?.phim ? kiemPhimMoi(than.phim) : null, r = khungTuTemplate(tpl, than?.giuDoan && k?.ok ? k.phim.dienVien : undefined);
      return r.ok ? NextResponse.json({ phim: r.phim }) : loi(['Không mở được khung', ...r.loi], 422);
    }
    if (viec === 'dung') {
      const k = kiemPhimMoi(than?.phim), deTai = typeof than?.deTai === 'string' ? than.deTai.trim().slice(0, 400) : '';
      if (!k.ok) return loi(['Phim gửi lên không hợp lệ', ...k.loi], 422); if (!deTai) return loi(['Thiếu đề tài']);
      const r = await dungTuTemplate(String(than!.ma), { ...k.phim, canh: k.phim.canh.map(({ tieng: _t, ...c }) => c) }, deTai);
      return NextResponse.json(r, { status: 'phim' in r && r.phim ? 200 : 502 });
    }
    return loi(['Việc không rõ']);
  } catch (e) { return loi([(e as Error).message], 500); }
}
