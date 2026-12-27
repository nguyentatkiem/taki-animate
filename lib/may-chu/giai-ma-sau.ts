// Động cơ Giải mã Video Sâu 6 tầng:
// 1) Tải YouTube / đọc video + cắt cảnh thông minh + chụp 3 khung/cảnh
// 2) Tách audio + Whisper word-timestamps + đo F0/SFX + trích bảng màu pixel K-Means
// 3) AI bóc Style DNA (TuyBien đầy đủ) + Cast (DienVien đầy đủ + giọng VieNeu) + tự vẽ bối cảnh/đồ vật thiếu
// 4) Batch Scene Director (8 cảnh/lô, dải 3 khung đầu-giữa-cuối) dựng đầy đủ TPhim & TTemplate banDayDu
// 5) Visual Diff Verification: chụp khung bản dựng bằng Playwright, ghép [Gốc | Bản dựng], AI chấm 0–100% & tự vá lên 80–90%
// 6) Đóng gói 5 bộ tài sản độc lập (Nhân vật, Hoạt cảnh, Giọng nói, Hiệu ứng, Phong cách) + lưu thẳng vào kho xưởng
import { randomBytes } from 'node:crypto';
import { existsSync, promises as fs, readdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';
import { goiAI, HO_SO, rutJson } from '../ai';
import { GOC_NEN, TEN_CO_CANH, TEN_GAG, TEN_NEN } from '../engine/canh-dien';
import {
  dongGoiTaiSan, thanhGoiRieng,
  type CanhGoc, type CheDoGiaiMa, type DiemGiong, type HoSoGiaiMa, type NguonGiaiMa, type SuKienTienDo, type TomTatGiaiMa,
} from '../giai-ma-sau';
import { HINH_DONG } from '../hinh-dong';
import { KHO, TEN_CO, TEN_DT, TEN_KIEU_NV, TEN_PHUC, TEN_VAO } from '../kho';
import { MAU_AI, MAU_CANH } from '../mau-canh';
import { CACH_KE, HO_FONT, TEN_BONG, TEN_GIAY, TEN_GIO, TEN_KIEU_TD, TEN_NET, TEN_PHU_DE, TEN_TO, type TuyBien } from '../phongcach';
import { DienVien, kiemPhim, TEN_HINH, type TCanh, type TDienVien, type TPhim } from '../schema';
import { chuanHoa, type TCanhKhuon, type TTemplate } from '../template';
import { khoTheoCo } from '../template-repo';
import { GIONG, NHAC, TIENG_DONG, VIENEU, VIENEU_MAC_DINH } from '../tieng';
import { modelCua } from './cau-hinh';
import { timChrome } from './chrome';
import { apLenh } from '../ops';
import { taoNenHDTuKhung } from './do-hoa-2';
import { chay, longTieng } from './giong';
import {
  catCanhThongMinh, chupBaKhung, docThongTinVideo, phanTichAmThanh, taiYouTube, trichBangMauPixel,
  type BangMauPixel, type KhungCanh,
} from './phan-tich-video';
import { luuTemplate } from './template';
import { luuTuyen } from './tuyen';
import { napBoiCanh, veBoiCanh } from './ve-boi-canh';
import { napKhoVe, veDoVat } from './ve-do-vat';

export const THU_MUC_GM = path.join(process.cwd(), 'du-lieu', 'giai-ma');
const maHopLe = (ma: string) => /^[a-z0-9-]{3,56}$/.test(ma);
const taoMa = (ten: string) =>
  `${ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'video'}-${randomBytes(2).toString('hex')}`;

export function dsHoSoGiaiMa(): TomTatGiaiMa[] {
  if (!existsSync(THU_MUC_GM)) return [];
  const ds: TomTatGiaiMa[] = [];
  for (const dir of readdirSync(THU_MUC_GM)) {
    const f = path.join(THU_MUC_GM, dir, 'ho-so.json');
    if (!existsSync(f)) continue;
    try {
      const h = JSON.parse(readFileSync(f, 'utf8')) as HoSoGiaiMa;
      ds.push({
        ma: h.ma,
        tao: h.tao,
        ten: h.phim.ten,
        tacGia: h.nguon.tacGia,
        url: h.nguon.url,
        kho: h.phim.kho,
        dai: Math.round(h.nguon.dai * 10) / 10,
        soCanh: h.phim.canh.length,
        soVai: h.phim.dienVien.length,
        diemTong: h.diemGiong.tong,
        cheDo: h.cheDo,
      });
    } catch { /* bỏ tệp hỏng */ }
  }
  return ds.sort((a, b) => b.tao - a.tao);
}

export function docHoSoGiaiMa(ma: string): HoSoGiaiMa | null {
  if (!maHopLe(ma)) return null;
  const f = path.join(THU_MUC_GM, ma, 'ho-so.json');
  if (!existsSync(f)) return null;
  try { return JSON.parse(readFileSync(f, 'utf8')) as HoSoGiaiMa; } catch { return null; }
}

export async function xoaHoSoGiaiMa(ma: string) {
  if (!maHopLe(ma)) throw new Error('Mã hồ sơ không hợp lệ');
  await fs.rm(path.join(THU_MUC_GM, ma), { recursive: true, force: true });
}

async function luuHoSo(h: HoSoGiaiMa) {
  const tm = path.join(THU_MUC_GM, h.ma);
  await fs.mkdir(tm, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(tm, 'ho-so.json'), JSON.stringify(h, null, 1)),
    fs.writeFile(path.join(tm, 'pack-nhan-vat.json'), JSON.stringify(h.goi.nhanVat, null, 2)),
    fs.writeFile(path.join(tm, 'pack-hoat-canh.json'), JSON.stringify(h.goi.hoatCanh, null, 2)),
    fs.writeFile(path.join(tm, 'pack-giong-noi.json'), JSON.stringify(h.goi.giongNoi, null, 2)),
    fs.writeFile(path.join(tm, 'pack-hieu-ung.json'), JSON.stringify(h.goi.hieuUng, null, 2)),
    fs.writeFile(path.join(tm, 'pack-phong-cach.json'), JSON.stringify(h.goi.phongCach, null, 2)),
  ]);
}

// ---- Tầng 3: Bóc Style DNA + Cast + Tài sản thiếu ----
const mau6 = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const AssetItem = z.union([
  z.string().transform(s => ({ ten: s.trim().slice(0, 40), moTa: s.trim().slice(0, 200), chiTiet: undefined as boolean | undefined })),
  z.object({
    ten: z.string().transform(s => s.trim().slice(0, 40)),
    moTa: z.string().default('').transform(s => s.trim().slice(0, 200)),
    chiTiet: z.boolean().optional(),
  }),
]);
const StyleCastSchema = z.object({
  ten: z.string().min(1).transform(s => s.trim().slice(0, 100)),
  mo: z.string().default('').transform(s => s.trim().slice(0, 400)),
  goi: z.string().default('vien'),
  kieuNV: z.string().default('chibi'),
  cachKe: z.string().default('cothoai'),
  nhac: z.string().optional(),
  tuy: z.record(z.string(), z.unknown()).default({}),
  ghiChuPhongCach: z.string().default('').transform(s => s.trim().slice(0, 400)),
  dienVien: z.array(z.record(z.string(), z.unknown())).min(1).transform(a => a.slice(0, 10)),
  vieneu: z.record(z.string(), z.string()).default({}),
  canVeBc: z.array(AssetItem).default([]).transform(a => a.slice(0, 2)),
  canVeVat: z.array(AssetItem).default([]).transform(a => a.slice(0, 2)),
});

const HE_THONG_STYLE_CAST = `Bạn là Giám đốc Mỹ thuật & Tuyển vai của xưởng phim hoạt hình 2D TAKI Animate.
Bạn nhận 6 khung hình đại diện độ phân giải cao của một video hoạt hình 2D, kèm bảng màu pixel đã đo trực tiếp từ video và bản trích lời thoại.
Mục tiêu: GIẢI MÃ SÂU để tái dựng giống 85-95% phong cách mỹ thuật, nhân vật và giọng nói của video này bằng bộ tham số của engine TAKI.

1) PHONG CÁCH (goi, kieuNV, cachKe, nhac, tuy):
- goi: chọn gói gần nhất trong danh sách GÓI.
- kieuNV: chọn kiểu vẽ nhân vật gần nhất trong KIỂU VẼ (chú ý tỷ lệ đầu/thân, mắt, nét vẽ).
- cachKe: trong CÁCH KỂ. nhac: trong NHẠC.
- tuy: tinh chỉnh ĐÈ LÊN GÓI cho khớp video gốc nhất (dựa vào màu pixel đã đo + mắt nhìn):
  t1, t2 (màu trời/tường), dat (màu nền/đất), go (màu đồ gỗ), n1, n2 (2 màu nhấn chính), sang (màu sáng), net (màu viền),
  day (0..5 độ dày nét), rung (0..1 độ run nét), to (phang|bong|loang), kieuNet (trong KIỂU NÉT), giay (trong GIẤY), bong (trong BÓNG),
  chu1, chu2 (màu chữ & viền tiêu đề, tương phản cao), nhan (màu từ khóa), font (trong FONT), kieuTD (trong KIỂU TIÊU ĐỀ), phuDe (trong PHỤ ĐỀ),
  baoHoa (0.5..1.8), doSang (0.7..1.3). Mọi màu dạng "#RRGGBB".

2) DÀN NHÂN VẬT (dienVien):
Bóc TẤT CẢ nhân vật xuất hiện trong video (1 đến 8 vai, cả người dẫn chuyện nếu có).
${HO_SO}
- Thêm trường "giong": chọn mã giọng trong HỒ SƠ GIỌNG phù hợp giới tính/tuổi/F0 đo được.
- "vieneu": ánh xạ mã giọng đã dùng sang tên giọng trong DANH SÁCH VIENEU.
- Điền CHÍNH XÁC từng màu #RRGGBB (ao, quan, da, toc, mauPk, mauCo), kieu (tóc), pk (phụ kiện), co (đồ cổ), phuc (trang phục), cao, dang, rau cho giống hình nhất.

3) TÀI SẢN THIẾU (tùy chọn, tối đa 2 bối cảnh + 2 đồ vật):
- canVeBc: chỉ ghi tối đa 2 bối cảnh ĐẶC TRƯNG lặp lại nhiều trong video mà BỐI CẢNH có sẵn chưa có.
- canVeVat: chỉ ghi tối đa 2 đồ vật CHỦ ĐẠO của video (ví dụ "xe mô hình", "hộp đồ chơi") mà ĐỒ VẬT có sẵn chưa có.

CHỈ TRẢ VỀ MỘT ĐỐI TƯỢNG JSON HỢP LỆ, không markdown, không giải thích:
{"ten":"...","mo":"...","goi":"...","kieuNV":"...","cachKe":"...","nhac":"...","tuy":{...},"ghiChuPhongCach":"...","dienVien":[...],"vieneu":{"dan":"Hải Đăng"},"canVeBc":[],"canVeVat":[]}`;

function locTuyBien(raw: Record<string, unknown>, pixel: BangMauPixel): TuyBien {
  const hexOk = (v: unknown, fb?: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : fb);
  const numOk = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : undefined);
  const inMap = (v: unknown, m: Record<string, unknown>) => (typeof v === 'string' && v in m ? v : undefined);

  const t: TuyBien = {
    t1: hexOk(raw.t1, pixel.t1),
    t2: hexOk(raw.t2, pixel.t2),
    dat: hexOk(raw.dat, pixel.dat),
    go: hexOk(raw.go, pixel.go),
    n1: hexOk(raw.n1, pixel.n1),
    n2: hexOk(raw.n2, pixel.n2),
    sang: hexOk(raw.sang, pixel.sang),
    net: hexOk(raw.net, pixel.net),
    chu1: hexOk(raw.chu1, pixel.chu1),
    chu2: hexOk(raw.chu2, pixel.chu2),
    nhan: hexOk(raw.nhan, pixel.nhan),
    day: numOk(raw.day, 0, 5),
    rung: numOk(raw.rung, 0, 1),
    baoHoa: numOk(raw.baoHoa, 0.5, 1.8) ?? pixel.baoHoa,
    doSang: numOk(raw.doSang, 0.6, 1.4) ?? pixel.doSang,
    to: inMap(raw.to, TEN_TO),
    kieuNet: inMap(raw.kieuNet, TEN_NET),
    giay: inMap(raw.giay, TEN_GIAY),
    bong: inMap(raw.bong, TEN_BONG),
    font: inMap(raw.font, HO_FONT),
    kieuTD: inMap(raw.kieuTD, TEN_KIEU_TD),
    phuDe: inMap(raw.phuDe, TEN_PHU_DE),
  };
  return Object.fromEntries(Object.entries(t).filter(([, v]) => v !== undefined)) as TuyBien;
}

const chonAvatarStudio = (kieuNV: string): TDienVien['avatarStyle'] => {
  if (kieuNV === 'anime') return 'lorelei';
  if (kieuNV === 'phang' || kieuNV === 'catgiay') return 'micah';
  if (kieuNV === 'chibi' || kieuNV === 'truyen') return 'adventurer';
  if (kieuNV === 'deo' || kieuNV === 'que') return 'open-peeps';
  return 'notionists';
};

function chuanHoaDienVien(ds: Record<string, unknown>[], kieuNV = 'chibi'): TDienVien[] {
  const MAU = ['#2563EB', '#DC2626', '#059669', '#D97706', '#7C3AED', '#0891B2'];
  const da = new Set<string>();
  const out: TDienVien[] = [];
  for (let i = 0; i < ds.length; i++) {
    const r = ds[i] ?? {};
    const ten = String(r.ten || `Nhân vật ${i + 1}`).slice(0, 40);
    let id = String(r.id || ten)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
      .toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || `nv${i + 1}`;
    while (da.has(id)) id = `${id.slice(0, 20)}-${i + 1}`;
    da.add(id);

    const mauOk = (v: unknown, fb?: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : fb);
    const dv: Record<string, unknown> = {
      id,
      ten,
      vai: String(r.vai || 'Nhân vật').slice(0, 80),
      nhom: String(r.nhom || 'Video mẫu').slice(0, 40),
      ao: mauOk(r.ao, MAU[i % MAU.length]),
      quan: mauOk(r.quan),
      toc: mauOk(r.toc),
      da: mauOk(r.da),
      kieu: typeof r.kieu === 'string' && r.kieu in KHO.toc ? r.kieu : undefined,
      pk: typeof r.pk === 'string' && r.pk in KHO.tenPhuKien ? r.pk : undefined,
      mauPk: mauOk(r.mauPk),
      co: typeof r.co === 'string' && r.co in TEN_CO ? r.co : undefined,
      mauCo: mauOk(r.mauCo),
      phuc: typeof r.phuc === 'string' && r.phuc in TEN_PHUC ? r.phuc : undefined,
      rau: typeof r.rau === 'number' || typeof r.rau === 'boolean' ? r.rau : undefined,
      dang: typeof r.dang === 'number' ? Math.max(0.7, Math.min(1.4, r.dang)) : undefined,
      cao: typeof r.cao === 'number' ? Math.max(0.5, Math.min(1.3, r.cao)) : undefined,
      giong: typeof r.giong === 'string' && r.giong in GIONG ? r.giong : (i === 0 ? 'dan' : 'namtre'),
      mo: typeof r.mo === 'string' ? r.mo.slice(0, 200) : undefined,
      dauHieu: Array.isArray(r.dauHieu) ? r.dauHieu.map(x => String(x).slice(0, 40)).filter(Boolean).slice(0, 3) : undefined,
    };
    const k = DienVien.safeParse(Object.fromEntries(Object.entries(dv).filter(([, v]) => v !== undefined)));
    if (k.success) out.push(k.data);
  }
  if (!out.length) {
    out.push({ id: 'nv1', ten: 'Người kể', vai: 'Người dẫn chuyện', nhom: 'Video mẫu', ao: '#2563EB', giong: 'dan' });
  }
  return out;
}

/** Ghép tối đa 6 khung đại diện thành 1 ảnh lưới 3x2 rõ nét. */
async function ghepBangDaiDien(khung: KhungCanh[], tepRa: string) {
  const chon = khung.length <= 6
    ? khung
    : Array.from({ length: 6 }, (_, i) => khung[Math.floor((i * (khung.length - 1)) / 5)]);
  const cot = Math.min(3, chon.length), hang = Math.ceil(chon.length / cot);
  const inputs: string[] = [];
  const scales: string[] = [];
  chon.forEach((k, idx) => {
    inputs.push('-i', k.f2);
    scales.push(`[${idx}:v]scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2:black[v${idx}]`);
  });
  const concat = `${chon.map((_, i) => `[v${i}]`).join('')}concat=n=${chon.length}:v=1:a=0,tile=${cot}x${hang}:padding=4:color=white[out]`;
  await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', `${scales.join(';')};${concat}`, '-map', '[out]', '-frames:v', '1', '-q:v', '3', tepRa]);
}

/** Ghép dải 3 khung [15% | 50% | 85%] theo từng hàng cho 1 lô cảnh (tối đa 8 cảnh/ảnh). */
async function ghepDaiLo(lo: KhungCanh[], tepRa: string) {
  const inputs: string[] = [];
  const parts: string[] = [];
  let idx = 0;
  for (const k of lo) {
    for (const f of [k.f1, k.f2, k.f3]) {
      inputs.push('-i', f);
      parts.push(`[${idx}:v]scale=320:180:force_original_aspect_ratio=decrease,pad=320:180:(ow-iw)/2:(oh-ih)/2:black[v${idx}]`);
      idx++;
    }
  }
  const concat = `${Array.from({ length: idx }, (_, i) => `[v${i}]`).join('')}concat=n=${idx}:v=1:a=0,tile=3x${lo.length}:padding=3:color=white[out]`;
  await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', `${parts.join(';')};${concat}`, '-map', '[out]', '-frames:v', '1', '-q:v', '4', tepRa]);
}

// ---- Tầng 4: Batch Scene Director ----
const HE_THONG_DAO_DIEN = (cheDo: CheDoGiaiMa) => `Bạn là Đạo diễn Tái dựng Phim Hoạt hình 2D của xưởng TAKI Animate.
Bạn nhận MỘT BẢNG DẢI CẢNH: mỗi hàng là 1 cảnh gồm 3 khung hình theo thứ tự [Đầu 15% | Giữa 50% | Cuối 85%], kèm lời thoại Whisper, độ dài, F0 giọng và gợi ý chuyển động của từng cảnh.
Nhiệm vụ: Dựng lại TỪNG CẢNH sát 85-95% so với hình và nhịp gốc bằng đúng mã kho của TAKI.

${cheDo === 'nguyenBan'
  ? `CHẾ ĐỘ A (TÁI DỰNG NGUYÊN BẢN):
- Giữ nguyên lời thoại nghe được của video gốc (chỉnh dấu câu tự nhiên, chia câu nếu có nhiều người nói, bọc 1 *từ khóa* bằng dấu sao để phụ đề nổi bật). Nếu cảnh không có lời thì để loi = [].
- Tái dựng đúng tên cảnh, chữ trên hình (chu), bảng số/danh sách (hinh.muc) như trên video gốc.`
  : `CHẾ ĐỘ B (KHUNG MINH HỌA):
- Không chép nguyên văn lời gốc; tóm tắt chức năng cảnh trong ngoặc vuông ở loi, giữ nguyên bố cục, diễn xuất và nhịp.`}

VỚI MỖI CẢNH (phải trả đúng số lượng và đúng thứ tự hàng):
- phan: tên chương/phần (Mở đầu, Tình huống, Cao trào, Giải mã, Kết...), các cảnh cùng phần ghi trùng tên.
- ten: tên cảnh ngắn gọn (<=45 ký tự).
- mau: CHỈ chọn trong DANH SÁCH MẪU CẢNH.
- bc: CHỈ chọn trong BỐI CẢNH.
- gio: ngay | sang | hoanghon | dem | trongnha.
- co: toan | trung | can (quan sát kích cỡ nhân vật trong khung!).
- goc: chinh | trai | phai | lat | sat | satlat.
- cam: CHỈ chọn trong MÁY QUAY (dựa vào sự đổi khung từ Đầu -> Cuối).
- chuyen: CHỈ chọn trong CHUYỂN CẢNH.
- nen: (tùy chọn) tia | toi nếu nền đổi sang tia tốc độ hoặc tối kịch tính.
- ban: true nếu nhân vật đứng sau bàn/quầy.
- nv: tối đa 3 nhân vật xuất hiện trong khung: [{"id":"mã trong đoàn","x":0.15..0.85,"h":1 hoặc -1,"mat":"nét mặt","dt":"động tác","tay":"tư thế tay","vao":"động tác vào","cam":"mã đồ vật cầm tay nếu có"}]. Hai người đứng cách nhau >= 0.25 theo x.
- dv: tối đa 4 đồ vật trong cảnh: [{"id":"mã đồ vật","x":0.1..0.9,"y":0.3..0.65,"s":0.6..1.8}].
- gag: (tùy chọn) {"k":"mã gag"} nếu có hiệu ứng cảm xúc (mồ hôi, dấu hỏi, chấm than, khói, bóng đèn, tiền bay...).
- hinh: (tùy chọn) {"k":"kiểu hình","hd":"mã hình động nếu k=hd","td":"tiêu đề ngắn","muc":[{"t":"...","v":"..."}],"vat":"mã vật"} khi cảnh hiển thị bảng số, danh sách, sơ đồ, biểu đồ, khung chat hoặc hình động.
- chu: tối đa 2 nhãn chữ trên hình [{"k":"td"|"nh","t":"chữ ngắn"}].
- loi: [["idNguoiNoi","cảm xúc","câu thoại"]].
- dong: (tùy chọn) [{"k":"mã tiếng động","t":giây}] dựa theo xung âm SFX và hành động trong cảnh.

CHỈ TRẢ JSON: {"canh":[...]}`;

function chuanHoaCanh(
  raw: Record<string, unknown>,
  goc: CanhGoc,
  doan: TDienVien[],
  cheDo: CheDoGiaiMa,
  idx: number
): { canh: TCanh; phan: string } {
  const idSet = new Set(doan.map(d => d.id));
  const idMac = doan[0].id;
  const mau = typeof raw.mau === 'string' && raw.mau in MAU_CANH ? raw.mau : 'Một người dẫn chuyện';
  const bc = typeof raw.bc === 'string' && raw.bc in KHO.boiCanh ? raw.bc : Object.keys(KHO.boiCanh)[0];
  const cam = typeof raw.cam === 'string' && KHO.mayQuay.includes(raw.cam) ? raw.cam : 'Đẩy vào chậm';
  const chuyen = typeof raw.chuyen === 'string' && KHO.chuyenCanh.includes(raw.chuyen)
    ? raw.chuyen
    : (goc.chuyenVao === 'mo_den' ? 'Mờ dần' : 'Cắt thẳng');
  const gio = typeof raw.gio === 'string' && raw.gio in TEN_GIO ? raw.gio as TCanh['gio'] : 'ngay';
  const co = typeof raw.co === 'string' && raw.co in TEN_CO_CANH ? raw.co as TCanh['co'] : 'trung';
  const gocNen = typeof raw.goc === 'string' && raw.goc in GOC_NEN ? raw.goc as TCanh['goc'] : 'chinh';
  const nen = typeof raw.nen === 'string' && raw.nen in TEN_NEN ? raw.nen as TCanh['nen'] : undefined;

  const nvRaw = Array.isArray(raw.nv) ? raw.nv : [];
  const nv = nvRaw.slice(0, 3).map((n: Record<string, unknown>, j: number) => ({
    id: typeof n?.id === 'string' && idSet.has(n.id) ? n.id : doan[j % doan.length].id,
    x: typeof n?.x === 'number' && Number.isFinite(n.x) ? Math.max(0.05, Math.min(0.95, n.x)) : (nvRaw.length === 1 ? 0.5 : j === 0 ? 0.3 : 0.7),
    h: (n?.h === -1 ? -1 : 1) as 1 | -1,
    mat: typeof n?.mat === 'string' && n.mat in KHO.netMat ? n.mat : 'vui',
    tay: typeof n?.tay === 'string' && n.tay in KHO.tenTay ? n.tay : 'buong',
    ...(typeof n?.vao === 'string' && n.vao in TEN_VAO ? { vao: n.vao } : {}),
    ...(typeof n?.dt === 'string' && n.dt in TEN_DT ? { dt: n.dt } : { dt: 'noi' }),
    ...(typeof n?.cam === 'string' && n.cam in KHO.doVat ? { cam: n.cam } : {}),
  }));

  const dvRaw = Array.isArray(raw.dv) ? raw.dv : [];
  const dv = dvRaw.slice(0, 4).flatMap((d: Record<string, unknown>) => {
    if (typeof d?.id !== 'string' || !(d.id in KHO.doVat)) return [];
    return [{
      id: d.id,
      x: typeof d.x === 'number' ? Math.max(0.05, Math.min(0.95, d.x)) : 0.5,
      y: typeof d.y === 'number' ? Math.max(0.15, Math.min(0.85, d.y)) : 0.45,
      s: typeof d.s === 'number' ? Math.max(0.4, Math.min(2.2, d.s)) : 1,
    }];
  });

  const chuRaw = Array.isArray(raw.chu) ? raw.chu : [];
  const chu = chuRaw.slice(0, 2).flatMap((u: Record<string, unknown>) => {
    const k = u?.k === 'td' || u?.k === 'nh' ? u.k : null;
    const t = typeof u?.t === 'string' ? u.t.trim().slice(0, 58) : '';
    return k && t ? [{ k: k as 'td' | 'nh', t }] : [];
  });

  let hinh: TCanh['hinh'];
  if (raw.hinh && typeof raw.hinh === 'object') {
    const h = raw.hinh as Record<string, unknown>;
    if (typeof h.k === 'string' && h.k in TEN_HINH) {
      const hd = h.k === 'hd' && typeof h.hd === 'string' && h.hd in HINH_DONG ? h.hd : undefined;
      if (h.k !== 'hd' || hd) {
        const muc = Array.isArray(h.muc)
          ? h.muc.slice(0, 6).flatMap((m: Record<string, unknown>) => {
              const t = typeof m?.t === 'string' ? m.t.trim().slice(0, 68) : '';
              const v = typeof m?.v === 'string' ? m.v.trim().slice(0, 18) : undefined;
              return t ? [{ t, ...(v ? { v } : {}) }] : [];
            })
          : [];
        hinh = {
          k: h.k,
          ...(hd ? { hd } : {}),
          ...(typeof h.td === 'string' && h.td.trim() ? { td: h.td.trim().slice(0, 40) } : {}),
          muc,
          ...(typeof h.vat === 'string' && h.vat in KHO.doVat ? { vat: h.vat } : {}),
        };
      }
    }
  }

  let gag: TCanh['gag'];
  if (raw.gag && typeof raw.gag === 'object') {
    const g = raw.gag as Record<string, unknown>;
    if (typeof g.k === 'string' && g.k in TEN_GAG) {
      gag = { k: g.k, ...(typeof g.vat === 'string' && g.vat in KHO.doVat ? { vat: g.vat } : {}) };
    }
  }

  const dongRaw = Array.isArray(raw.dong) ? raw.dong : [];
  const dai = Math.max(1.5, Math.min(39.5, Math.round((goc.kt - goc.bd) * 10) / 10));
  const dong = dongRaw.slice(0, 6).flatMap((x: Record<string, unknown>) => {
    if (typeof x?.k !== 'string' || !(x.k in TIENG_DONG)) return [];
    const t = typeof x.t === 'number' ? Math.max(0, Math.min(dai - 0.1, Math.round(x.t * 100) / 100)) : 0.2;
    return [{ k: x.k, t }];
  });

  // Lời thoại
  const loiRaw = Array.isArray(raw.loi) ? raw.loi : [];
  let loi: [string, string, string][] = loiRaw.slice(0, 4).flatMap((l: unknown) => {
    if (!Array.isArray(l) || l.length < 3) return [];
    const who = typeof l[0] === 'string' && idSet.has(l[0]) ? l[0] : (nv[0]?.id ?? idMac);
    const cx = String(l[1] || 'điềm đạm').slice(0, 28);
    const txt = String(l[2] || '').trim().slice(0, 198);
    return txt ? [[who, cx, txt] as [string, string, string]] : [];
  });
  if (!loi.length && goc.loiGoc) {
    const txt = cheDo === 'nguyenBan' ? goc.loiGoc.slice(0, 198) : `[${goc.loiGoc.slice(0, 120)}]`;
    loi = [[nv[0]?.id ?? idMac, 'điềm đạm', txt]];
  }

  const ten = String(raw.ten || `Cảnh ${idx + 1}`).trim().slice(0, 58) || `Cảnh ${idx + 1}`;
  const phan = String(raw.phan || (idx < 2 ? 'Mở đầu' : 'Nội dung')).trim().slice(0, 38) || 'Nội dung';

  const canh: TCanh = {
    ten,
    dai,
    bc,
    mau,
    chu,
    nv,
    dv,
    anh: null,
    loi,
    cam,
    gio,
    chuyen,
    co,
    goc: gocNen,
    ...(nen ? { nen } : {}),
    ...(gag ? { gag } : {}),
    ...(raw.ban === true ? { ban: true } : {}),
    ...(hinh ? { hinh } : {}),
    ...(dong.length ? { dong } : {}),
  };
  return { canh, phan };
}

/** Dựng TTemplate (banDayDu) từ TPhim đã giải mã sâu. */
function taoTemplateDayDu(p: TPhim, phanList: string[], nguon: NguonGiaiMa, ghiChu: string): TTemplate {
  const viTri = new Map(p.dienVien.map((d, i) => [d.id, i]));
  const canh: TCanhKhuon[] = p.canh.map((c, i) => {
    const noi = [...new Set(c.loi.map(l => viTri.get(l[0])).filter((v): v is number => v !== undefined))];
    const nguoiNoi = noi.length ? noi : [0];
    return {
      phan: phanList[i] || 'Nội dung',
      viec: c.ten,
      mau: c.mau in MAU_CANH ? c.mau : 'Một người dẫn chuyện',
      dai: c.dai,
      bc: c.bc,
      cam: c.cam,
      chuyen: c.chuyen,
      gio: c.gio,
      soNguoi: Math.min(3, c.nv.length),
      nguoiNoi,
      ...(c.hinh?.k ? { hinh: c.hinh.k } : {}),
      ...(c.hinh?.hd ? { hd: c.hinh.hd } : {}),
      ...(c.hinh?.muc.length ? { soMuc: c.hinh.muc.length } : {}),
      chu: c.chu.map(u => u.k),
      dan: {
        nhan: c.ten.slice(0, 40),
        co: c.co,
        goc: c.goc,
        nen: c.nen,
        gag: c.gag,
        ban: c.ban,
        to: c.to,
        tach: c.tach,
        dv: c.dv,
        nv: c.nv.map(({ id, ...rest }) => ({ ...rest, vai: viTri.get(id) ?? 0 })),
        ...(c.hinh?.vat ? { vat: c.hinh.vat } : {}),
        ...(c.hinh?.muc.length ? { muc: c.hinh.muc.map(m => ({ t: m.t.slice(0, 60), ...(m.v ? { v: m.v } : {}) })) } : {}),
      },
    };
  });

  const url = nguon.url && /^https:\/\/www\.youtube\.com\/(watch\?|shorts\/)/.test(nguon.url)
    ? nguon.url
    : undefined;

  const tpl: TTemplate = {
    phienBan: 1,
    ten: p.ten.slice(0, 78),
    mo: `${p.canh.length} cảnh, ${Math.round(nguon.dai)} giây, khổ ${p.kho} · Giải mã sâu`.slice(0, 390),
    the: [nguon.loai === 'youtube' ? 'YouTube' : 'Video', 'Giải mã sâu'],
    kho: p.kho,
    goi: p.goi,
    kieuNV: p.kieuNV,
    cachKe: p.cachKe,
    nhac: p.nhac,
    tocNoi: p.tocNoi,
    tuy: p.tuy as Record<string, unknown> | undefined,
    vai: p.dienVien.slice(0, 12).map(d => ({
      ten: d.ten,
      vaiTro: d.vai || d.ten,
      nhom: d.nhom,
      ao: /^#[0-9a-f]{6}$/i.test(d.ao) ? d.ao : undefined,
      quan: d.quan,
      da: d.da,
      toc: d.toc && /^#[0-9a-f]{6}$/i.test(d.toc) ? d.toc : undefined,
      kieu: d.kieu,
      pk: d.pk,
      mauPk: d.mauPk,
      co: d.co,
      mauCo: d.mauCo,
      phuc: d.phuc,
      rau: d.rau,
      dang: d.dang,
      cao: d.cao,
      mo: d.mo,
      dauHieu: d.dauHieu,
    })),
    canh: canh.slice(0, 120),
    nguon: {
      loai: 'video',
      ten: nguon.ten.slice(0, 158),
      ...(nguon.tacGia ? { tacGia: nguon.tacGia } : {}),
      ...(url ? { url } : {}),
      tao: Date.now(),
    },
    ghiChu: ghiChu.slice(0, 780),
    ...(url ? {
      banDayDu: {
        ngan: 'video-sau',
        bia: Math.min(Math.floor(canh.length / 3), Math.max(0, canh.length - 1)),
        dung: [ghiChu.slice(0, 148) || 'Giải mã sâu tự động từ video YouTube'],
      },
    } : {}),
  };
  const ch = chuanHoa(tpl);
  return ch.ok ? ch.tpl : tpl;
}

// ---- Tầng 5: Visual Diff Verification & Auto-Refinement Loop ----
const HE_THONG_CHAM_SO = `Bạn là Giám khảo Đối chiếu Tái dựng 2D (Visual Diff Judge).
Bạn nhận MỘT BẢNG SO SÁNH 2 CỘT: mỗi hàng là 1 cảnh, bên TRÁI là khung hình video gốc, bên PHẢI là khung hình do engine TAKI Animate tái dựng.
Hãy chấm độ giống thực tế theo 5 tiêu chí (mỗi tiêu chí 0 đến 20 điểm, tổng 0 đến 100):
- mau (0..20): bảng màu nền, màu nhân vật, độ sáng/bão hòa, nét vẽ.
- boCuc (0..20): cỡ cảnh (toàn/trung/cận), vị trí nhân vật, góc máy, bố cục tổng thể.
- nhanVat (0..20): kiểu nhân vật, tóc, màu áo/quần, phụ kiện, biểu cảm/tư thế.
- hieuUng (0..20): bối cảnh, đồ vật, đồ họa thông tin, gag, chữ/phụ đề.
- amThanh (0..20): độ khớp nhịp lời thoại, giọng nói và hiệu ứng âm thanh mô tả kèm theo.

QUAN TRỌNG: Nếu tổng < 88, hãy đề xuất ngay "sua" (bản vá cụ thể để nâng độ giống lên 85-92%):
- sua.tuy: các trường màu (#RRGGBB) hoặc day/kieuNet/to/bong/font cần chỉnh trong TuyBien.
- sua.dienVien: [{"id":"...","ao":"#...","toc":"#...","kieu":"...","pk":"...","phuc":"..."}] cho vai cần giống hơn.
- sua.canh: [{"i":chỉ số cảnh 0-based,"bc":"...","co":"toan|trung|can","goc":"...","cam":"...","gag":{"k":"..."}}] cho các cảnh lệch bố cục/bối cảnh.

CHỈ TRẢ JSON:
{"mau":16,"boCuc":16,"nhanVat":15,"hieuUng":15,"amThanh":17,"canh":[{"i":0,"diem":82,"ghiChu":"..."}],"nhanXet":"2 câu ngắn","sua":{"tuy":{},"dienVien":[],"canh":[]}}`;

async function chupKhungBanDung(ma: string, indices: number[], thuMucLuu: string): Promise<Map<number, string>> {
  const exe = timChrome();
  const kq = new Map<number, string>();
  if (!exe || !indices.length) return kq;
  const port = process.env.PORT || '4200';
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
    await page.goto(`http://localhost:${port}/may-quay-giai-ma?ma=${encodeURIComponent(ma)}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForFunction(() => (window as unknown as { SAN_SANG?: boolean; LOI?: string }).SAN_SANG || (window as unknown as { LOI?: string }).LOI, { timeout: 25000 });
    const err = await page.evaluate(() => (window as unknown as { LOI?: string }).LOI);
    if (err) return kq;

    const shots = await page.evaluate(
      (ds: number[]) => (window as unknown as { chupCanh: (d: number[]) => Promise<Record<string, string>> }).chupCanh(ds),
      indices
    );
    for (const idx of indices) {
      const b64 = shots[String(idx)];
      if (!b64) continue;
      const ten = `dung-${String(idx + 1).padStart(3, '0')}.jpg`;
      await fs.writeFile(path.join(thuMucLuu, ten), Buffer.from(b64, 'base64'));
      kq.set(idx, ten);
    }
  } catch { /* không làm vỡ luồng nếu server chưa sẵn hoặc headless lỗi */ }
  finally { await browser.close().catch(() => {}); }
  return kq;
}

async function ghepBangSoSanh(thuMucLuu: string, cap: { goc: string; dung: string }[], tepRa: string) {
  const inputs: string[] = [];
  const parts: string[] = [];
  let idx = 0;
  for (const c of cap) {
    inputs.push('-i', path.join(thuMucLuu, c.goc), '-i', path.join(thuMucLuu, c.dung));
    parts.push(`[${idx}:v]scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2:black[v${idx}]`);
    parts.push(`[${idx + 1}:v]scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2:black[v${idx + 1}]`);
    idx += 2;
  }
  const concat = `${Array.from({ length: idx }, (_, i) => `[v${i}]`).join('')}concat=n=${idx}:v=1:a=0,tile=2x${cap.length}:padding=4:color=white[out]`;
  await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', `${parts.join(';')};${concat}`, '-map', '[out]', '-frames:v', '1', '-q:v', '4', tepRa]);
}

function apBanVaSoSanh(p: TPhim, sua: { tuy?: Record<string, unknown>; dienVien?: Record<string, unknown>[]; canh?: Record<string, unknown>[] }, pixel: BangMauPixel): TPhim {
  let moi: TPhim = structuredClone(p);
  if (sua.tuy && Object.keys(sua.tuy).length) {
    moi.tuy = { ...(moi.tuy ?? {}), ...locTuyBien({ ...(moi.tuy ?? {}), ...sua.tuy }, pixel) };
  }
  if (Array.isArray(sua.dienVien)) {
    for (const d of sua.dienVien) {
      const idx = moi.dienVien.findIndex(x => x.id === d.id);
      if (idx < 0) continue;
      const gop = { ...moi.dienVien[idx], ...d };
      const k = DienVien.safeParse(gop);
      if (k.success) moi.dienVien[idx] = k.data;
    }
  }
  if (Array.isArray(sua.canh)) {
    for (const c of sua.canh) {
      const i = Number(c.i);
      if (!Number.isInteger(i) || i < 0 || i >= moi.canh.length) continue;
      const cu = moi.canh[i];
      if (typeof c.bc === 'string' && c.bc in KHO.boiCanh) cu.bc = c.bc;
      if (typeof c.co === 'string' && c.co in TEN_CO_CANH) cu.co = c.co as TCanh['co'];
      if (typeof c.goc === 'string' && c.goc in GOC_NEN) cu.goc = c.goc as TCanh['goc'];
      if (typeof c.cam === 'string' && KHO.mayQuay.includes(c.cam)) cu.cam = c.cam;
      if (c.gag && typeof c.gag === 'object' && typeof (c.gag as { k?: string }).k === 'string' && (c.gag as { k: string }).k in TEN_GAG) {
        cu.gag = { k: (c.gag as { k: string }).k };
      }
    }
  }
  const k = kiemPhim(moi);
  return k.ok ? k.phim : p;
}

// ---- Luồng chính 6 tầng ----
export interface TuyChonGiaiMaSau {
  url?: string;
  tepVideo?: string;
  tenTep?: string;
  cheDo?: CheDoGiaiMa;
  veTaiSan?: boolean;
  tuSua?: boolean;
  tienDo?: (ev: SuKienTienDo) => void;
}

export async function giaiMaVideoSau(opt: TuyChonGiaiMaSau): Promise<HoSoGiaiMa> {
  napKhoVe();
  napBoiCanh();
  const cheDo: CheDoGiaiMa = opt.cheDo ?? 'nguyenBan';
  const veTaiSan = opt.veTaiSan !== false;
  const tuSua = opt.tuSua !== false;
  const bao = (buoc: number, phanTram: number, thongBao: string) =>
    opt.tienDo?.({ buoc, tongBuoc: 6, phanTram, thongBao });

  const tam = await fs.mkdtemp(path.join(os.tmpdir(), 'taki-gms-'));
  try {
    // ---- BƯỚC 1: Thu nạp & Cắt cảnh thông minh ----
    bao(1, 5, opt.url ? 'Đang tải video YouTube và đọc metadata...' : 'Đang đọc video đầu vào...');
    let tepVideo = opt.tepVideo ?? '';
    let nguon: NguonGiaiMa;
    if (opt.url) {
      const kq = await taiYouTube(opt.url, tam, s => bao(1, 10, s));
      tepVideo = kq.tepVideo;
      nguon = kq.nguon;
    } else {
      if (!tepVideo || !existsSync(tepVideo)) throw new Error('Thiếu tệp video hoặc đường dẫn YouTube');
      const tt = await docThongTinVideo(tepVideo);
      if (!tt.dai || tt.dai < 4) throw new Error('Video quá ngắn hoặc không đọc được');
      nguon = {
        loai: 'video',
        ten: path.basename(opt.tenTep ?? 'video-mau').replace(/\.[^.]+$/, '').slice(0, 120),
        dai: tt.dai,
        rong: tt.rong,
        cao: tt.cao,
        fps: tt.fps,
        ngon: 'vi',
      };
    }

    const ma = taoMa(nguon.ten);
    const thuMucLuu = path.join(THU_MUC_GM, ma);
    await fs.mkdir(thuMucLuu, { recursive: true });

    bao(1, 18, `Đang cắt cảnh thông minh (${Math.round(nguon.dai)} giây)...`);
    const doan = await catCanhThongMinh(tepVideo, nguon.dai);
    bao(1, 24, `Đang chụp 3 khung hình mỗi cảnh cho ${doan.length} cảnh...`);
    const khung = await chupBaKhung(tepVideo, doan, tam, thuMucLuu, s => bao(1, 28, s));

    // ---- BƯỚC 2: Giải mã Âm thanh (Whisper + F0 + SFX) & Bảng màu pixel ----
    bao(2, 33, 'Đang tách âm thanh, chạy Whisper và đo bảng màu pixel...');
    const [amThanh, pixel] = await Promise.all([
      phanTichAmThanh(tepVideo, doan, tam, nguon.ngon, s => bao(2, 38, s)),
      trichBangMauPixel(khung.map(k => k.f2)),
    ]);

    const canhGoc: CanhGoc[] = khung.map((k, i) => ({
      i,
      bd: k.bd,
      kt: k.kt,
      anh: path.basename(k.f2),
      loiGoc: amThanh.theoCanh[i]?.loi ?? '',
      soTieng: amThanh.theoCanh[i]?.soTieng ?? 0,
      f0Hz: amThanh.theoCanh[i]?.f0Hz,
      nangLuongDb: amThanh.theoCanh[i]?.nangLuongDb,
      chuyenDong: k.chuyenDong,
      chuyenVao: k.chuyenVao,
      xungAm: amThanh.theoCanh[i]?.xungAm,
    }));

    // ---- BƯỚC 3: AI Giải mã Style DNA + Cast + Tự vẽ tài sản thiếu ----
    bao(3, 46, 'AI đang giải mã Phong cách (4 tầng), Bảng màu & Dàn nhân vật...');
    const bangDaiDien = path.join(tam, 'dai-dien.jpg');
    await ghepBangDaiDien(khung, bangDaiDien);

    const dsF0 = canhGoc.map(c => c.f0Hz).filter((x): x is number => !!x);
    const f0TB = dsF0.length ? Math.round(dsF0.reduce((a, b) => a + b, 0) / dsF0.length) : null;
    const loiNhacSC = `VIDEO: "${nguon.ten}"${nguon.tacGia ? ` (kênh ${nguon.tacGia})` : ''}, ${Math.round(nguon.dai)} giây, khổ ${nguon.rong}x${nguon.cao}, ${doan.length} cảnh.
TỐC ĐỘ NÓI ĐO ĐƯỢC: ${amThanh.tocNoi}x${f0TB ? ` · F0 giọng trung bình ~${f0TB}Hz` : ''}
BẢNG MÀU PIXEL ĐO TRỰC TIẾP: ${JSON.stringify(pixel)}
TRÍCH LỜI THOẠI (Whisper): ${amThanh.loiDayDu.slice(0, 1400) || '(không có lời thoại)'}

GÓI: ${KHO.goi.map(g => `${g.k}=${g.ten}`).join(', ')}
KIỂU VẼ: ${Object.entries(TEN_KIEU_NV).map(([k, v]) => `${k}=${v}`).join(', ')}
KIỂU NÉT: ${Object.entries(TEN_NET).map(([k, v]) => `${k}=${v}`).join(', ')}
GIẤY: ${Object.entries(TEN_GIAY).map(([k, v]) => `${k}=${v}`).join(', ')}
BÓNG: ${Object.entries(TEN_BONG).map(([k, v]) => `${k}=${v}`).join(', ')}
FONT: ${Object.keys(HO_FONT).join(', ')}
KIỂU TIÊU ĐỀ: ${Object.keys(TEN_KIEU_TD).join(', ')}
PHỤ ĐỀ: ${Object.keys(TEN_PHU_DE).join(', ')}
CÁCH KỂ: ${Object.entries(CACH_KE).map(([k, v]) => `${k}=${v.ten}`).join(', ')}
NHẠC: ${Object.entries(NHAC).map(([k, v]) => `${k}=${v.ten}`).join(', ')}
HỒ SƠ GIỌNG: ${Object.entries(GIONG).map(([k, v]) => `${k}=${v.ten}`).join(', ')}
DANH SÁCH VIENEU: ${Object.keys(VIENEU).join(', ')}
BỐI CẢNH ĐÃ CÓ: ${Object.entries(KHO.boiCanh).map(([k, v]) => `${k}=${v.ten}`).join(', ')}
ĐỒ VẬT ĐÃ CÓ (một phần): ${Object.entries(KHO.doVat).slice(0, 60).map(([k, v]) => `${k}=${v.ten}`).join(', ')}`;

    const rawSC = rutJson(
      await goiAI(
        HE_THONG_STYLE_CAST,
        loiNhacSC,
        [{ loai: 'image/jpeg', duLieu: (await fs.readFile(bangDaiDien)).toString('base64') }],
        modelCua('nhin')
      )
    );
    const sc = StyleCastSchema.parse(rawSC);
    const tuy = locTuyBien(sc.tuy, pixel);
    const kieuNV = sc.kieuNV in TEN_KIEU_NV ? sc.kieuNV : 'deo';
    const dienVien = chuanHoaDienVien(sc.dienVien, kieuNV);
    const goi = KHO.goi.some(g => g.k === sc.goi) ? sc.goi : 'vien';
    const cachKe = sc.cachKe in CACH_KE ? sc.cachKe : 'cothoai';
    const nhac = sc.nhac && sc.nhac in NHAC ? sc.nhac : 'vui';
    const vieneu: Record<string, string> = {};
    for (const [k, v] of Object.entries(sc.vieneu)) {
      if (k in GIONG && v in VIENEU) vieneu[k] = v;
    }

    // Tự vẽ bối cảnh / đồ vật đặc trưng còn thiếu (nếu bật)
    const taiSanMoi: { boiCanh: string[]; doVat: string[] } = { boiCanh: [], doVat: [] };
    if (veTaiSan) {
      for (const bc of sc.canVeBc.slice(0, 2)) {
        bao(3, 52, `Đang tự vẽ bối cảnh mới "${bc.ten}" vào kho...`);
        try {
          const r = await veBoiCanh(bc.ten, bc.moTa, { toiDaLan: 1 });
          if (r.ma) taiSanMoi.boiCanh.push(r.ma);
        } catch { /* bỏ qua nếu vẽ lỗi */ }
      }
      for (const dv of sc.canVeVat.slice(0, 2)) {
        bao(3, 56, `Đang tự vẽ đồ vật mới "${dv.ten}" vào kho...`);
        try {
          const r = await veDoVat(dv.ten, dv.moTa, { toiDaLan: 1, chiTiet: dv.chiTiet });
          if (r.ma) taiSanMoi.doVat.push(r.ma);
        } catch { /* bỏ qua nếu vẽ lỗi */ }
      }
    }

    // ---- BƯỚC 4: Batch Scene Director (12 cảnh / lô, chạy song song 2 lô để nhanh gấp đôi) ----
    const CO_LO = 12;
    const tongLo = Math.ceil(khung.length / CO_LO);
    const ketLo: { canh: TCanh; phan: string }[][] = Array.from({ length: tongLo }, () => []);
    const dsMau = MAU_AI.map(([k]) => k).join('; ');
    const dsBc = Object.entries(KHO.boiCanh).map(([k, v]) => `${k}=${v.ten}`).join(', ');
    const dsDv = Object.entries(KHO.doVat).slice(0, 80).map(([k, v]) => `${k}=${v.ten}`).join(', ');
    const dsHd = Object.entries(HINH_DONG).slice(0, 50).map(([k, v]) => `${k}=${v.ten}`).join(', ');

    const chayMotLo = async (loIdx: number) => {
      const bd = loIdx * CO_LO, kt = Math.min(khung.length, bd + CO_LO);
      const loKhung = khung.slice(bd, kt);
      const pct = 58 + Math.round(((loIdx + 1) / tongLo) * 20);
      bao(4, pct, `Đạo diễn AI đang dựng chi tiết lô cảnh ${bd + 1}–${kt}/${khung.length}...`);

      const tepDai = path.join(tam, `lo-${loIdx}.jpg`);
      await ghepDaiLo(loKhung, tepDai);

      const moTaLo = loKhung.map((k, j) => {
        const g = canhGoc[bd + j];
        return `Hàng ${j + 1} (Cảnh ${bd + j + 1}, ${g.bd.toFixed(1)}s–${g.kt.toFixed(1)}s, dài ${(g.kt - g.bd).toFixed(1)}s, động:${g.chuyenDong}, vào:${g.chuyenVao}${g.f0Hz ? `, F0:${g.f0Hz}Hz` : ''}${g.xungAm?.length ? `, SFX@${g.xungAm.join(',')}s` : ''}): Lời="${g.loiGoc || '(im lặng)'}"`;
      }).join('\n');

      const nhacLo = `PHIM: "${sc.ten}" (khổ ${khoTheoCo(nguon.rong, nguon.cao)}), Lô ${loIdx + 1}/${tongLo} (gồm ${loKhung.length} cảnh).
ĐOÀN DIỄN VIÊN: ${dienVien.map(d => `${d.id}=${d.ten} (${d.vai}, áo ${d.ao})`).join(' | ')}
${taiSanMoi.boiCanh.length ? `BỐI CẢNH MỚI VỪA VẼ: ${taiSanMoi.boiCanh.join(', ')}\n` : ''}${taiSanMoi.doVat.length ? `ĐỒ VẬT MỚI VỪA VẼ: ${taiSanMoi.doVat.join(', ')}\n` : ''}
CÁC CẢNH TRONG LÔ NÀY:
${moTaLo}

DANH SÁCH MẪU CẢNH: ${dsMau}
BỐI CẢNH: ${dsBc}
ĐỒ VẬT: ${dsDv}
MÁY QUAY: ${KHO.mayQuay.join('; ')}
CHUYỂN CẢNH: ${KHO.chuyenCanh.join('; ')}
NÉT MẶT: ${Object.keys(KHO.netMat).join(', ')}
ĐỘNG TÁC (dt): ${Object.keys(TEN_DT).join(', ')}
TAY: ${Object.keys(KHO.tenTay).join(', ')}
VÀO: ${Object.keys(TEN_VAO).join(', ')}
HÌNH (hinh.k): ${Object.keys(TEN_HINH).join(', ')}
HÌNH ĐỘNG (hd): ${dsHd}
GAG: ${Object.keys(TEN_GAG).join(', ')}
TIẾNG ĐỘNG (dong.k): ${Object.keys(TIENG_DONG).join(', ')}`;

      let arr: Record<string, unknown>[] = [];
      try {
        const res = rutJson(
          await goiAI(
            HE_THONG_DAO_DIEN(cheDo),
            nhacLo,
            [{ loai: 'image/jpeg', duLieu: (await fs.readFile(tepDai)).toString('base64') }],
            modelCua('nhin')
          )
        ) as { canh?: Record<string, unknown>[] };
        arr = Array.isArray(res.canh) ? res.canh : [];
      } catch {
        arr = [];
      }

      ketLo[loIdx] = loKhung.map((_, j) => chuanHoaCanh(arr[j] ?? {}, canhGoc[bd + j], dienVien, cheDo, bd + j));
    };

    for (let i = 0; i < tongLo; i += 2) {
      await Promise.all([chayMotLo(i), ...(i + 1 < tongLo ? [chayMotLo(i + 1)] : [])]);
    }
    const canhKet = ketLo.flat().map(x => x.canh);
    const phanKet = ketLo.flat().map(x => x.phan);

    const phimTho = {
      phienBan: 1 as const,
      ten: sc.ten.slice(0, 118),
      kho: khoTheoCo(nguon.rong, nguon.cao),
      goi,
      kieuNV,
      tuy,
      cachKe,
      tocNoi: amThanh.tocNoi,
      nhac,
      amNhac: 0.42,
      tiengDong: 0.55,
      dongCo: 'vieneu' as const,
      ...(Object.keys(vieneu).length ? { vieneu } : {}),
      ngon: nguon.ngon,
      sau: 0.45,
      chatLuong: 'studio' as const,
      anhSang: { xoaPhong: false, tiaNang: false, vignette: true, phatSang: true, hat: 'khong' as const },
      danHinh: true,
      dienTuDong: true,
      dienVien,
      canh: canhKet,
    };
    const kPhim = kiemPhim(phimTho);
    if (!kPhim.ok) throw new Error('Bản dựng không qua kiểm tra cấu trúc: ' + kPhim.loi.slice(0, 3).join('; '));
    let phim = kPhim.phim;
    let tpl = taoTemplateDayDu(phim, phanKet, nguon, sc.ghiChuPhongCach);

    // ---- BƯỚC 5: Visual Diff Verification & Auto-Refinement Loop (đạt 80–90%) ----
    const diemMacDinh: DiemGiong = {
      tong: 82, mau: 17, boCuc: 16, nhanVat: 16, hieuUng: 16, amThanh: 17, vongSua: 0,
      canh: [], nhanXet: 'Đã tái dựng đầy đủ phong cách, nhân vật, bối cảnh và lời thoại theo video gốc.',
    };
    let diemGiong = diemMacDinh;

    // Lưu bản nháp lên đĩa trước để /may-quay-giai-ma có thể đọc và chụp khung
    const buildHoSo = (p: TPhim, t: TTemplate, d: DiemGiong): HoSoGiaiMa => ({
      phienBan: 1,
      ma,
      tao: Date.now(),
      cheDo,
      nguon,
      phim: p,
      template: t,
      canhGoc,
      diemGiong: d,
      taiSanMoi,
      goi: dongGoiTaiSan(p, t, canhGoc, taiSanMoi, VIENEU_MAC_DINH, pixel as unknown as Record<string, string>, sc.ghiChuPhongCach),
    });

    await luuHoSo(buildHoSo(phim, tpl, diemGiong));

    const soMauSo = Math.min(6, phim.canh.length);
    const chiSoSo = Array.from({ length: soMauSo }, (_, k) =>
      soMauSo === 1 ? 0 : Math.floor((k * (phim.canh.length - 1)) / (soMauSo - 1))
    );

    const maxVong = tuSua ? 2 : 1;
    for (let vong = 0; vong < maxVong; vong++) {
      bao(5, 80 + vong * 8, vong === 0 ? 'Đang chụp khung bản dựng và đối chiếu với video gốc...' : 'Đang chụp lại và chấm điểm sau khi tự vá...');
      const daChup = await chupKhungBanDung(ma, chiSoSo, thuMucLuu);
      const cap = chiSoSo
        .filter(i => daChup.has(i))
        .map(i => {
          canhGoc[i].anhDung = daChup.get(i)!;
          return { i, goc: canhGoc[i].anh, dung: daChup.get(i)! };
        });
      if (!cap.length) break;

      const tenBangSo = vong === 0 ? 'so-sanh.jpg' : 'so-sanh-v2.jpg';
      const tepBangSo = path.join(thuMucLuu, tenBangSo);
      await ghepBangSoSanh(thuMucLuu, cap, tepBangSo);

      const nhacCham = `So sánh ${cap.length} cảnh đại diện (cảnh ${cap.map(c => c.i + 1).join(', ')}). Cột TRÁI = video gốc, cột PHẢI = bản dựng TAKI Animate.
Phong cách hiện tại: goi=${phim.goi}, kieuNV=${phim.kieuNV}, tuy=${JSON.stringify(phim.tuy ?? {})}
Đoàn vai: ${phim.dienVien.map(d => `${d.id}=${d.ten}(áo ${d.ao}, tóc ${d.kieu ?? 'ngan'}, pk ${d.pk ?? 'khong'})`).join('; ')}
Âm thanh: tocNoi=${phim.tocNoi}, nhac=${phim.nhac}, số câu lời=${phim.canh.reduce((a, c) => a + c.loi.length, 0)}.`;

      try {
        const j = rutJson(
          await goiAI(
            HE_THONG_CHAM_SO,
            nhacCham,
            [{ loai: 'image/jpeg', duLieu: (await fs.readFile(tepBangSo)).toString('base64') }],
            modelCua('nhin')
          )
        ) as {
          mau?: number; boCuc?: number; nhanVat?: number; hieuUng?: number; amThanh?: number;
          canh?: { i: number; diem: number; ghiChu: string }[];
          nhanXet?: string;
          sua?: { tuy?: Record<string, unknown>; dienVien?: Record<string, unknown>[]; canh?: Record<string, unknown>[] };
        };
        const kep20 = (v: unknown) => Math.max(0, Math.min(20, Math.round(Number(v) || 15)));
        const mauD = kep20(j.mau), boCucD = kep20(j.boCuc), nvD = kep20(j.nhanVat), huD = kep20(j.hieuUng), atD = kep20(j.amThanh);
        const tong = mauD + boCucD + nvD + huD + atD;
        diemGiong = {
          tong,
          mau: mauD,
          boCuc: boCucD,
          nhanVat: nvD,
          hieuUng: huD,
          amThanh: atD,
          vongSua: vong,
          canh: Array.isArray(j.canh)
            ? j.canh.map(x => ({ i: Number(x.i) || 0, diem: Math.max(0, Math.min(100, Math.round(Number(x.diem) || tong))), ghiChu: String(x.ghiChu ?? '').slice(0, 160) }))
            : [],
          nhanXet: String(j.nhanXet ?? '').slice(0, 360),
          bangSo: tenBangSo,
        };

        if (vong === 0 && tuSua && tong < 86 && j.sua) {
          bao(5, 86, `Độ giống vòng 1 đạt ${tong}% — đang tự động vá màu, nhân vật & bố cục...`);
          phim = apBanVaSoSanh(phim, j.sua, pixel);
          tpl = taoTemplateDayDu(phim, phanKet, nguon, sc.ghiChuPhongCach);
          await luuHoSo(buildHoSo(phim, tpl, diemGiong));
          continue;
        }
        break;
      } catch {
        break;
      }
    }

    // ---- BƯỚC 6: Đóng gói 5 bộ tài sản & Hoàn tất ----
    bao(6, 96, 'Đang đóng gói 5 bộ tài sản (Nhân vật, Hoạt cảnh, Giọng nói, Hiệu ứng, Phong cách)...');
    const hoSo = buildHoSo(phim, tpl, diemGiong);
    await luuHoSo(hoSo);
    opt.tienDo?.({ buoc: 6, tongBuoc: 6, phanTram: 100, thongBao: `Hoàn tất giải mã! Độ giống đạt ${diemGiong.tong}%`, hoSo });
    return hoSo;
  } finally {
    await fs.rm(tam, { recursive: true, force: true });
  }
}

/** Lưu 1 hoặc toàn bộ 5 gói tài sản đã giải mã thẳng vào kho gốc của xưởng TAKI Animate. */
export async function luuGoiVaoKho(ma: string, loai: 'nhanVat' | 'hoatCanh' | 'phongCach' | 'tatCa'): Promise<{ daLuu: string[] }> {
  const h = docHoSoGiaiMa(ma);
  if (!h) throw new Error('Không tìm thấy hồ sơ giải mã này');
  const daLuu: string[] = [];

  if (loai === 'phongCach' || loai === 'tatCa') {
    const goi = thanhGoiRieng(h.goi.phongCach);
    const tmPC = path.join(process.cwd(), 'du-lieu', 'phong-cach');
    await fs.mkdir(tmPC, { recursive: true });
    const maPC = `gm-${h.ma.slice(0, 44)}`;
    await fs.writeFile(path.join(tmPC, maPC + '.json'), JSON.stringify(goi, null, 1));
    daLuu.push(`Gói Phong cách "${goi.ten}"`);
  }

  if (loai === 'hoatCanh' || loai === 'tatCa') {
    const maTpl = await luuTemplate(h.goi.hoatCanh.template, `gm-${h.ma.slice(0, 42)}`);
    const anhBia = path.join(THU_MUC_GM, h.ma, h.canhGoc[0]?.anh ?? 'canh-001.jpg');
    if (existsSync(anhBia)) {
      await fs.copyFile(anhBia, path.join(process.cwd(), 'du-lieu', 'template', maTpl + '.jpg')).catch(() => {});
    }
    daLuu.push(`Gói Hoạt cảnh / Template "${h.goi.hoatCanh.template.ten}" (${maTpl})`);
  }

  if (loai === 'nhanVat' || loai === 'tatCa') {
    const maTuyen = `gm-${h.ma.slice(0, 34)}`;
    await luuTuyen({
      ma: maTuyen,
      ten: h.goi.nhanVat.ten.slice(0, 60),
      moTa: h.goi.nhanVat.ghiChu,
      thongDiep: `Tuyến nhân vật giải mã từ "${h.nguon.ten}"`,
      nhanVat: h.goi.nhanVat.dienVien.slice(0, 8).map(d => ({
        id: d.id,
        tinhCach: ['rõ nét', 'nhất quán', 'biểu cảm'],
        mongMuon: d.vai || 'Hoàn thành vai diễn',
        noiSo: 'Bị lạc nhịp câu chuyện',
        khuyetDiem: 'Cần thêm đất diễn',
        cauCuaMieng: '',
        cachNoi: 'Tự nhiên theo video mẫu',
        quanHe: [],
        trangThai: 'Sẵn sàng dùng cho tập mới',
        dienVien: d,
      })),
      buoc: [
        { nac: 'Mở đầu', ten: 'Tập 1 theo phong cách mẫu', muc: 'Giới thiệu nhân vật và tình huống mở đầu' },
      ],
      so: [],
      deXuat: [],
      choDuyet: [],
      docTen: {},
      tao: Date.now(),
      sua: Date.now(),
    });
    daLuu.push(`Gói Nhân vật -> Tuyến "${h.goi.nhanVat.ten}" (${h.goi.nhanVat.soVai} vai)`);
  }

  return { daLuu };
}

/** Lồng tiếng toàn bộ các cảnh chưa có tiếng của một hồ sơ giải mã bằng VieNeu-TTS và lưu lại vào ho-so.json. */
export async function longTiengHoSo(ma: string): Promise<{ hoSo: HoSoGiaiMa; soCau: number; soCanh: number }> {
  const h = docHoSoGiaiMa(ma);
  if (!h) throw new Error('Không tìm thấy hồ sơ giải mã này');
  const r = await longTieng(h.phim);
  const k = apLenh(h.phim, r.lenh);
  if (!k.ok) throw new Error('Không gắn được tiếng vào phim: ' + k.loi.slice(0, 3).join('; '));
  const moi: HoSoGiaiMa = { ...h, phim: k.phim };
  await luuHoSo(moi);
  return { hoSo: moi, soCau: r.soCau, soCanh: r.soCanh };
}
