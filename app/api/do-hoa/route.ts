import { NextResponse } from 'next/server';
import { existsSync, promises as fs } from 'node:fs';
import path from 'node:path';
import { ganVisemeChoPhim, luuNenHD, tachNenCutout, THU_MUC_DH, timRhubarb } from '@/lib/may-chu/do-hoa-2';
import { THU_MUC_GM } from '@/lib/may-chu/giai-ma-sau';
import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { PHONG_CACH_AI, timZImage, veTranhAIChoPhim, type MaPhongCachAI } from '@/lib/may-chu/ve-tranh-ai';
import type { HoSoGiaiMa } from '@/lib/giai-ma-sau';
import type { TLenh } from '@/lib/ops';
import type { TPhim } from '@/lib/schema';

const loi = (s: string, status = 400) => NextResponse.json({ loi: s }, { status });

/**
 * GET /api/do-hoa
 *  - ?tep=<ten>: đọc ảnh Cutout PNG hoặc nền HD JPG trong du-lieu/do-hoa/
 *  - ?kiem=1: trạng thái công cụ Graphics 2.0 (PixiJS, DiceBear, Lottie, Rhubarb)
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const tep = q.get('tep');
  if (tep) {
    if (!/^[a-z0-9_-]+\.(png|jpg|webp)$/.test(tep)) return loi('Tên tệp không hợp lệ');
    const p = path.join(THU_MUC_DH, tep);
    if (!existsSync(p)) return loi('Không có tệp này', 404);
    const ext = tep.split('.').pop();
    const ct = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    return new Response(new Uint8Array(await fs.readFile(p)), { headers: { 'content-type': ct, 'cache-control': 'private, max-age=3600' } });
  }
  return NextResponse.json({
    ok: true,
    goi: {
      pixi: true,
      dicebear: true,
      lottie: true,
      rhubarbBinary: !!timRhubarb(),
      visemeFallback: true,
      zImageTurbo: !!timZImage(),
    },
    phongCachAI: Object.fromEntries(Object.entries(PHONG_CACH_AI).map(([k, v]) => [k, v.ten])),
  });
}

/**
 * POST /api/do-hoa?viec=
 *  - viseme: { phim } -> gắn mốc khẩu hình miệng 6–9 hình cho toàn bộ câu đã lồng tiếng
 *  - cutout&ten=...: tải ảnh lên để tách nền Cutout PNG HD (rembg / fallback)
 *  - nen&ten=...: tải ảnh nền HD 1280px cho cảnh
 */
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  const viec = q.get('viec') ?? '';
  try {
    if (viec === 'viseme') {
      const than = await req.json().catch(() => null) as { phim?: unknown } | null;
      const k = kiemPhimMoi(than?.phim);
      if (!k.ok) return loi('Tệp phim không hợp lệ: ' + k.loi.slice(0, 3).join('; '), 422);
      const r = await ganVisemeChoPhim(k.phim);
      return NextResponse.json({ ok: true, ...r });
    }
    if (viec === 'veTranhAI') {
      const than = await req.json().catch(() => null) as {
        phim?: unknown;
        maHoSo?: string;
        chiSo?: number[];
        phongCach?: MaPhongCachAI;
        steps?: number;
        bamGoc?: boolean;
      } | null;
      if (!timZImage()) return loi('Máy chưa cài mflux-generate-z-image-turbo', 503);

      let phim: TPhim | null = null;
      let hoSoPath: string | null = null;
      let hoSo: HoSoGiaiMa | null = null;
      let thuMucGoc: string | undefined;

      if (than?.maHoSo && /^[a-z0-9-]{3,56}$/.test(than.maHoSo)) {
        thuMucGoc = path.join(THU_MUC_GM, than.maHoSo);
        hoSoPath = path.join(thuMucGoc, 'ho-so.json');
        if (!existsSync(hoSoPath)) return loi('Không tìm thấy hồ sơ giải mã này', 404);
        hoSo = JSON.parse(await fs.readFile(hoSoPath, 'utf8')) as HoSoGiaiMa;
        phim = hoSo.phim;
      } else {
        const k = kiemPhimMoi(than?.phim);
        if (!k.ok) return loi('Tệp phim không hợp lệ: ' + k.loi.slice(0, 3).join('; '), 422);
        phim = k.phim;
      }

      const phongCach: MaPhongCachAI = than?.phongCach && than.phongCach in PHONG_CACH_AI ? than.phongCach : 'hoatHinhVN';
      const enc = new TextEncoder();
      const stream = new ReadableStream({
        async start(ctrl) {
          const gui = (ev: string, data: unknown) => ctrl.enqueue(enc.encode(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`));
          try {
            const lenhTong: TLenh[] = [{ op: 'dat', duong: 'chatLuong', giaTri: 'tranhAI' }];
            const kq = await veTranhAIChoPhim(phim!, {
              chiSo: Array.isArray(than?.chiSo) ? than.chiSo : undefined,
              phongCach,
              steps: typeof than?.steps === 'number' ? than.steps : 6,
              thuMucGoc,
              bamGoc: than?.bamGoc === true,
              maPhim: than?.maHoSo,
              tienDo: async ev => {
                if (ev.tep) {
                  lenhTong.push(
                    { op: 'dat', duong: `canh.${ev.idx}.nenAnh`, giaTri: ev.tep },
                    { op: 'dat', duong: `canh.${ev.idx}.tranhAI`, giaTri: true },
                  );
                  if (hoSo && hoSoPath) {
                    hoSo.phim.chatLuong = 'tranhAI';
                    hoSo.phim.canh[ev.idx].nenAnh = ev.tep;
                    hoSo.phim.canh[ev.idx].tranhAI = true;
                    await fs.writeFile(hoSoPath, JSON.stringify(hoSo, null, 2)).catch(() => {});
                  }
                }
                gui('tienDo', ev);
              },
            });
            gui('xong', { ok: true, soCanh: kq.length, lenh: lenhTong, hoSo });
          } catch (e) {
            gui('loi', { loi: (e as Error).message });
          } finally {
            ctrl.close();
          }
        },
      });
      return new Response(stream, { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' } });
    }
    if (viec === 'cutout' || viec === 'nen') {
      const buf = Buffer.from(await req.arrayBuffer());
      if (buf.length < 100 || buf.length > 15_000_000) return loi('Ảnh phải từ 100 byte đến 15 MB');
      const ten = (q.get('ten') ?? viec).slice(0, 40);
      const r = viec === 'cutout' ? await tachNenCutout(buf, ten) : await luuNenHD(buf, ten);
      return NextResponse.json({ ok: true, ...r });
    }
    return loi('Việc không rõ');
  } catch (e) {
    return loi((e as Error).message, 500);
  }
}
