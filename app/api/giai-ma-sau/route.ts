import { NextResponse } from 'next/server';
import { existsSync, promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { CheDoGiaiMa } from '@/lib/giai-ma-sau';
import {
  docHoSoGiaiMa, dsHoSoGiaiMa, giaiMaVideoSau, longTiengHoSo, luuGoiVaoKho, THU_MUC_GM, xoaHoSoGiaiMa,
} from '@/lib/may-chu/giai-ma-sau';

export const maxDuration = 300;
const loi = (s: string, status = 400) => NextResponse.json({ loi: s }, { status });

/**
 * GET /api/giai-ma-sau
 *  - (không tham số): danh sách hồ sơ đã giải mã sâu
 *  - ?ma=<ma>: chi tiết 1 hồ sơ (gồm phim, template, 5 gói tài sản, điểm giống)
 *  - ?ma=<ma>&anh=<ten.jpg>: đọc ảnh khung gốc / khung bản dựng / bảng so sánh
 *  - ?ma=<ma>&goi=nhanVat|hoatCanh|giongNoi|hieuUng|phongCach|tatCa: tải gói tài sản (.json)
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const ma = q.get('ma'), anh = q.get('anh'), goi = q.get('goi');

  if (ma && anh) {
    if (!/^[a-z0-9-]{3,56}$/.test(ma) || !/^[a-z0-9-]+\.jpg$/.test(anh)) return loi('Tham số ảnh không hợp lệ');
    const tep = path.join(THU_MUC_GM, ma, anh);
    if (!existsSync(tep)) return loi('Không có ảnh này', 404);
    return new Response(new Uint8Array(await fs.readFile(tep)), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-cache' } });
  }

  if (ma && goi) {
    const h = docHoSoGiaiMa(ma);
    if (!h) return loi('Không tìm thấy hồ sơ', 404);
    const data = goi === 'tatCa'
      ? { phienBan: 1, ma: h.ma, nguon: h.nguon, diemGiong: h.diemGiong, goi: h.goi }
      : (h.goi as unknown as Record<string, unknown>)[goi];
    if (!data) return loi('Loại gói không hợp lệ');
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'content-disposition': `attachment; filename="taki-${goi}-${h.ma}.json"`,
      },
    });
  }

  if (ma) {
    const h = docHoSoGiaiMa(ma);
    return h ? NextResponse.json({ hoSo: h }) : loi('Không tìm thấy hồ sơ', 404);
  }

  return NextResponse.json({ ds: dsHoSoGiaiMa() });
}

export async function DELETE(req: Request) {
  try {
    await xoaHoSoGiaiMa(new URL(req.url).searchParams.get('ma') ?? '');
    return NextResponse.json({ ok: true });
  } catch (e) {
    return loi((e as Error).message);
  }
}

/**
 * POST /api/giai-ma-sau?viec=
 *  - giaiMa: chạy Giải mã Video Sâu 6 tầng (trả luồng SSE tiến độ thời gian thực).
 *      + Content-Type application/json: { url, cheDo?, veTaiSan?, tuSua? }
 *      + Binary video upload: ?viec=giaiMa&ten=...&cheDo=...&veTaiSan=1&tuSua=1
 *  - luuKho: { ma, goi: 'nhanVat' | 'hoatCanh' | 'phongCach' | 'tatCa' } -> lưu thẳng vào kho xưởng TAKI.
 */
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  const viec = q.get('viec') ?? 'giaiMa';

  if (viec === 'luuKho') {
    const than = await req.json().catch(() => null) as { ma?: string; goi?: 'nhanVat' | 'hoatCanh' | 'phongCach' | 'tatCa' } | null;
    if (!than?.ma || !than?.goi) return loi('Thiếu mã hồ sơ hoặc loại gói');
    try {
      const kq = await luuGoiVaoKho(than.ma, than.goi);
      return NextResponse.json({ ok: true, ...kq });
    } catch (e) {
      return loi((e as Error).message, 422);
    }
  }

  if (viec === 'longTieng') {
    const than = await req.json().catch(() => null) as { ma?: string } | null;
    if (!than?.ma) return loi('Thiếu mã hồ sơ');
    try {
      const kq = await longTiengHoSo(than.ma);
      return NextResponse.json({ ok: true, ...kq });
    } catch (e) {
      return loi((e as Error).message, 500);
    }
  }

  if (viec !== 'giaiMa') return loi('Việc không rõ');

  const ct = req.headers.get('content-type') ?? '';
  let url: string | undefined;
  let tepVideo: string | undefined;
  let tenTep: string | undefined;
  let tamUpload: string | undefined;
  let cheDo: CheDoGiaiMa = 'nguyenBan';
  let veTaiSan = true;
  let tuSua = true;

  if (ct.includes('application/json')) {
    const than = await req.json().catch(() => null) as { url?: string; cheDo?: CheDoGiaiMa; veTaiSan?: boolean; tuSua?: boolean } | null;
    url = than?.url?.trim();
    if (!url) return loi('Vui lòng dán đường dẫn video YouTube');
    if (than?.cheDo === 'khung' || than?.cheDo === 'nguyenBan') cheDo = than.cheDo;
    if (than?.veTaiSan === false) veTaiSan = false;
    if (than?.tuSua === false) tuSua = false;
  } else {
    tenTep = (q.get('ten') ?? 'video-mau.mp4').slice(0, 160);
    cheDo = q.get('cheDo') === 'khung' ? 'khung' : 'nguyenBan';
    veTaiSan = q.get('veTaiSan') !== '0';
    tuSua = q.get('tuSua') !== '0';
    const buf = Buffer.from(await req.arrayBuffer());
    if (buf.length < 1000) return loi('Tệp video rỗng hoặc quá nhỏ');
    if (buf.length > 350_000_000) return loi('Tệp quá lớn, tối đa 350 MB', 413);
    tamUpload = await fs.mkdtemp(path.join(os.tmpdir(), 'taki-gms-up-'));
    tepVideo = path.join(tamUpload, 'video.bin');
    await fs.writeFile(tepVideo, buf);
  }

  // Trả SSE stream để UI hiển thị tiến độ 6 tầng trực tiếp
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const gui = (obj: unknown) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch { /* client đóng kết nối */ }
      };
      try {
        await giaiMaVideoSau({
          url,
          tepVideo,
          tenTep,
          cheDo,
          veTaiSan,
          tuSua,
          tienDo: ev => gui(ev),
        });
      } catch (e) {
        gui({ buoc: 0, tongBuoc: 6, phanTram: 0, thongBao: 'Giải mã thất bại', loi: (e as Error).message });
      } finally {
        if (tamUpload) await fs.rm(tamUpload, { recursive: true, force: true }).catch(() => {});
        try { controller.close(); } catch { /* đã đóng */ }
      }
    },
  });

  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
    },
  });
}
