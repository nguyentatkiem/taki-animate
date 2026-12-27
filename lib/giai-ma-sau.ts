// Cấu trúc dữ liệu thuần cho tính năng Giải mã Video Sâu (Deep Video Reverse-Engineering) và Bộ đóng gói 5 gói tài sản.
// Dùng chung cho máy chủ, giao diện so sánh đối chiếu và kiểm thử.
import type { TuyBien } from './phongcach';
import type { GoiRieng, TDienVien, TPhim } from './schema';
import type { TTemplate } from './template';

export type CheDoGiaiMa = 'nguyenBan' | 'khung';

export interface NguonGiaiMa {
  loai: 'youtube' | 'video';
  url?: string;
  id?: string;
  ten: string;
  tacGia?: string;
  dai: number;
  rong: number;
  cao: number;
  fps: number;
  ngon: 'vi' | 'en' | 'ja' | 'es' | 'fr' | 'ko' | 'zh';
  chapters?: { bd: number; kt: number; ten: string }[];
}

export interface CanhGoc {
  i: number;
  bd: number;
  kt: number;
  anh: string;        // tên tệp ảnh giữa cảnh gốc (canh-01.jpg)
  anhDung?: string;   // tên tệp ảnh bản dựng (dung-01.jpg) nếu đã chụp đối chiếu
  loiGoc: string;     // lời nghe được từ Whisper trong khoảng [bd, kt]
  soTieng: number;
  f0Hz?: number;      // cao độ giọng trung bình đo được trong cảnh
  nangLuongDb?: number;
  chuyenDong?: 'tinh' | 'zoom_vao' | 'zoom_ra' | 'lia' | 'manh';
  chuyenVao?: 'cat' | 'mo_den';
  xungAm?: number[];  // các mốc giây (tính từ đầu cảnh) có xung âm ngắn (gợi ý SFX)
}

export interface DiemCanhGiong {
  i: number;
  diem: number; // 0..100
  ghiChu: string;
}

export interface DiemGiong {
  tong: number;     // 0..100
  mau: number;      // 0..20
  boCuc: number;    // 0..20
  nhanVat: number;  // 0..20
  hieuUng: number;  // 0..20
  amThanh: number;  // 0..20
  vongSua: number;  // số vòng tự vá đã chạy
  canh: DiemCanhGiong[];
  nhanXet: string;
  bangSo?: string;  // tên tệp ảnh ghép đối chiếu [Gốc | Bản dựng]
}

export interface GoiNhanVat {
  loai: 'nhanVat';
  ten: string;
  soVai: number;
  dienVien: TDienVien[];
  ghiChu: string;
}

export interface GoiHoatCanh {
  loai: 'hoatCanh';
  ten: string;
  soCanh: number;
  tongGiay: number;
  kho: '16:9' | '9:16' | '1:1';
  boiCanhDung: string[];
  boiCanhMoi: string[];
  doVatMoi: string[];
  template: TTemplate;
}

export interface VaiGiong {
  id: string;
  ten: string;
  vai: string;
  giong: string;
  vieneu: string;
  cao: number;
  toc: number;
  f0Hz?: number;
}

export interface GoiGiongNoi {
  loai: 'giongNoi';
  ten: string;
  ngon: string;
  tocNoi: number;
  nhac?: string;
  amNhac: number;
  tiengDong: number;
  vaiGiong: VaiGiong[];
  banDoNhac: { canh: number; nhac: string }[];
  banDoDong: { canh: number; k: string; t: number }[];
  amNenChinh?: string;
}

export interface GoiHieuUng {
  loai: 'hieuUng';
  ten: string;
  cachKe: string;
  nhipTrungBinh: number;
  mayQuay: string[];
  chuyenCanh: string[];
  gag: string[];
  nenNhan: string[];
  hinhDong: string[];
  kieuHinh: string[];
  coCanh: string[];
}

export interface GoiPhongCach {
  loai: 'phongCach';
  ten: string;
  goi: string;
  kieuNV: string;
  cachKe: string;
  tuy: TuyBien;
  bangMau: Record<string, string>;
  ghiChu: string;
}

export interface BoGoiTaiSan {
  nhanVat: GoiNhanVat;
  hoatCanh: GoiHoatCanh;
  giongNoi: GoiGiongNoi;
  hieuUng: GoiHieuUng;
  phongCach: GoiPhongCach;
}

export interface HoSoGiaiMa {
  phienBan: 1;
  ma: string;
  tao: number;
  cheDo: CheDoGiaiMa;
  nguon: NguonGiaiMa;
  phim: TPhim;
  template: TTemplate;
  canhGoc: CanhGoc[];
  diemGiong: DiemGiong;
  taiSanMoi: { boiCanh: string[]; doVat: string[] };
  goi: BoGoiTaiSan;
}

export interface TomTatGiaiMa {
  ma: string;
  tao: number;
  ten: string;
  tacGia?: string;
  url?: string;
  kho: '16:9' | '9:16' | '1:1';
  dai: number;
  soCanh: number;
  soVai: number;
  diemTong: number;
  cheDo: CheDoGiaiMa;
}

export interface SuKienTienDo {
  buoc: number;      // 1..6
  tongBuoc: number;  // 6
  phanTram: number;  // 0..100
  thongBao: string;
  hoSo?: HoSoGiaiMa;
  loi?: string;
}

/** Đóng gói 5 bộ tài sản độc lập từ phim + template đã giải mã. Hàm thuần, chạy được cả client lẫn server. */
export function dongGoiTaiSan(
  p: TPhim,
  tpl: TTemplate,
  canhGoc: CanhGoc[],
  taiSanMoi: { boiCanh: string[]; doVat: string[] },
  vieneuMap: Record<string, string>,
  bangMau: Record<string, string>,
  ghiChuPhongCach = ''
): BoGoiTaiSan {
  const tenGoc = p.ten.slice(0, 60);
  const tongGiay = Math.round(p.canh.reduce((a, c) => a + c.dai, 0) * 10) / 10;

  // 1. Gói Nhân vật
  const nhanVat: GoiNhanVat = {
    loai: 'nhanVat',
    ten: `Dàn nhân vật · ${tenGoc}`.slice(0, 60),
    soVai: p.dienVien.length,
    dienVien: p.dienVien,
    ghiChu: `${p.dienVien.length} nhân vật kiểu ${p.kieuNV}, trích từ video mẫu.`,
  };

  // 2. Gói Hoạt cảnh
  const boiCanhDung = [...new Set(p.canh.map(c => c.bc))];
  const hoatCanh: GoiHoatCanh = {
    loai: 'hoatCanh',
    ten: `Hoạt cảnh · ${tenGoc}`.slice(0, 60),
    soCanh: p.canh.length,
    tongGiay,
    kho: p.kho,
    boiCanhDung,
    boiCanhMoi: taiSanMoi.boiCanh,
    doVatMoi: taiSanMoi.doVat,
    template: tpl,
  };

  // 3. Gói Giọng nói & Âm thanh
  const f0TheoVai = new Map<string, number[]>();
  p.canh.forEach((c, i) => {
    const f0 = canhGoc[i]?.f0Hz;
    if (!f0) return;
    const id = c.loi[0]?.[0];
    if (id) f0TheoVai.set(id, [...(f0TheoVai.get(id) ?? []), f0]);
  });
  const vaiGiong: VaiGiong[] = p.dienVien.map(d => {
    const g = d.giong || 'dan';
    const dsF0 = f0TheoVai.get(d.id);
    const f0Hz = dsF0?.length ? Math.round(dsF0.reduce((a, b) => a + b, 0) / dsF0.length) : undefined;
    return {
      id: d.id,
      ten: d.ten,
      vai: d.vai,
      giong: g,
      vieneu: p.vieneu?.[g] ?? vieneuMap[g] ?? 'Hải Đăng',
      cao: 0,
      toc: p.tocNoi ?? 1.15,
      ...(f0Hz ? { f0Hz } : {}),
    };
  });
  const banDoNhac: { canh: number; nhac: string }[] = [];
  const banDoDong: { canh: number; k: string; t: number }[] = [];
  p.canh.forEach((c, i) => {
    if (c.nhac !== undefined) banDoNhac.push({ canh: i + 1, nhac: c.nhac });
    if (c.dong?.length) c.dong.forEach(d => banDoDong.push({ canh: i + 1, k: d.k, t: d.t }));
  });
  const amNenDem = new Map<string, number>();
  p.canh.forEach(c => { if (c.amNen) amNenDem.set(c.amNen, (amNenDem.get(c.amNen) ?? 0) + 1); });
  const amNenChinh = [...amNenDem.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const giongNoi: GoiGiongNoi = {
    loai: 'giongNoi',
    ten: `Giọng & Âm thanh · ${tenGoc}`.slice(0, 60),
    ngon: p.ngon ?? 'vi',
    tocNoi: p.tocNoi ?? 1.15,
    nhac: p.nhac,
    amNhac: p.amNhac ?? 0.45,
    tiengDong: p.tiengDong ?? 0.5,
    vaiGiong,
    banDoNhac,
    banDoDong,
    ...(amNenChinh ? { amNenChinh } : {}),
  };

  // 4. Gói Hiệu ứng
  const hieuUng: GoiHieuUng = {
    loai: 'hieuUng',
    ten: `Hiệu ứng & Máy quay · ${tenGoc}`.slice(0, 60),
    cachKe: p.cachKe,
    nhipTrungBinh: Math.round((tongGiay / Math.max(1, p.canh.length)) * 10) / 10,
    mayQuay: [...new Set(p.canh.map(c => c.cam).filter(Boolean))],
    chuyenCanh: [...new Set(p.canh.map(c => c.chuyen).filter((x): x is string => !!x))],
    gag: [...new Set(p.canh.map(c => c.gag?.k).filter((x): x is string => !!x))],
    nenNhan: [...new Set(p.canh.map(c => c.nen).filter((x): x is string => !!x))],
    hinhDong: [...new Set(p.canh.map(c => c.hinh?.hd).filter((x): x is string => !!x))],
    kieuHinh: [...new Set(p.canh.map(c => c.hinh?.k).filter((x): x is string => !!x))],
    coCanh: [...new Set(p.canh.map(c => c.co).filter((x): x is string => !!x))],
  };

  // 5. Gói Phong cách
  const phongCach: GoiPhongCach = {
    loai: 'phongCach',
    ten: `Phong cách · ${tenGoc}`.slice(0, 40),
    goi: p.goi,
    kieuNV: p.kieuNV,
    cachKe: p.cachKe,
    tuy: (p.tuy ?? {}) as TuyBien,
    bangMau,
    ghiChu: ghiChuPhongCach || `Trích từ "${tenGoc}": gói ${p.goi}, nhân vật ${p.kieuNV}, cách kể ${p.cachKe}.`,
  };

  return { nhanVat, hoatCanh, giongNoi, hieuUng, phongCach };
}

/** Chuyển gói phong cách sang định dạng GoiRieng của du-lieu/phong-cach. */
export function thanhGoiRieng(pc: GoiPhongCach): typeof GoiRieng._output {
  return {
    ten: pc.ten.slice(0, 40),
    goi: pc.goi,
    tuy: Object.keys(pc.tuy).length ? pc.tuy : undefined,
    cachKe: pc.cachKe,
    kieuNV: pc.kieuNV,
  };
}
