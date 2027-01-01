// Kho nhân vật của phim 3D: chọn sẵn người trước khi viết thì AI không phải tả, tập sau vẫn đúng người đó.
// Mỗi người là phần đuôi của một dòng VAI, nên máy đọc, máy vẽ và kịch bản dùng chung một khuôn.
export interface NhanVat { ma: string; ten: string; /** giới, tuổi, nghề: phần AI đọc */ vai: string; /** ngoại hình: phần máy vẽ đọc */ hinh: string; nhom: string }
export const NHOM_NV: Record<string, string> = { giadinh: 'Gia đình', muaban: 'Mua bán, làm nghề', congso: 'Công sở', truong: 'Trường học', la: 'Cổ tích, kỳ lạ' };
const n = (nhom: string, ma: string, ten: string, vai: string, hinh: string): NhanVat => ({ nhom, ma, ten, vai, hinh });
export const KHO_NV: NhanVat[] = [
  n('giadinh', 'thu', 'Thu', 'nữ, 34 tuổi, nội trợ', 'tóc=duoithap, áo=#EF5B8C, khuôn=traixoan, mắt=long, dáng=thuong'),
  n('giadinh', 'nam', 'Nam', 'nam, 37 tuổi, bố hai con', 'tóc=ngan, áo=#2F7FD6, khuôn=vuong, mắt=tron, dáng=thuong'),
  n('giadinh', 'ngoai', 'Bà Ngoại', 'nữ, 72 tuổi, ở quê', 'tóc=buithap, màu tóc=#d9d6d0, áo=#9B7BE0, trang phục=baba, khuôn=tron, mắt=cup, dáng=cong'),
  n('giadinh', 'noi', 'Ông Nội', 'nam, 74 tuổi, về hưu', 'tóc=hoi, màu tóc=#dcdad6, áo=#8A9A6B, khuôn=dai, mắt=cup, dáng=cong, râu bạc'),
  n('giadinh', 'bong', 'Bé Bông', 'bé gái, 6 tuổi', 'tóc=haibui, áo=#F2B705, khuôn=phinh, mắt=long, dáng=tre'),
  n('giadinh', 'ti', 'Tí', 'bé trai, 9 tuổi', 'tóc=ngan, áo=#2FA86A, khuôn=tron, mắt=cham, dáng=tre'),
  n('muaban', 'lan', 'Lan', 'nữ, 32 tuổi, bán hàng online', 'tóc=bob, áo=#E8502F, khuôn=nhon, mắt=hanhnhan, dáng=thuong, phụ kiện=tapde'),
  n('muaban', 'ba', 'Chú Ba', 'nam, 52 tuổi, chủ quán ăn', 'tóc=ngan, áo=#F2F0E8, khuôn=phinh, mắt=motmi, dáng=map, phụ kiện=mudaubep, ria mép'),
  n('muaban', 'hung', 'Hùng', 'nam, 26 tuổi, giao hàng', 'tóc=undercut, áo=#2FA86A, khuôn=dai, mắt=tron, dáng=gay, phụ kiện=mu'),
  n('muaban', 'mai', 'Cô Mai', 'nữ, 48 tuổi, bán rau ở chợ', 'tóc=buithap, áo=#3FA7B5, khuôn=le, mắt=tron, trang phục=baba, dáng=map, phụ kiện=non'),
  n('muaban', 'tuan', 'Tuấn', 'nam, 35 tuổi, thợ xây', 'tóc=ngan, áo=#F28C28, trang phục=baoho, khuôn=vuong, mắt=motmi, dáng=luc, phụ kiện=mubaohiem'),
  n('muaban', 'hoa', 'Hoa', 'nữ, 29 tuổi, thợ làm tóc', 'tóc=xoandai, màu tóc=#7A3B2E, áo=#C76A9A, khuôn=kimcuong, mắt=long, dáng=thuong'),
  n('congso', 'sep', 'Sếp Long', 'nam, 47 tuổi, giám đốc', 'tóc=vuot, áo=#33415C, trang phục=vest, khuôn=vuong, mắt=hanhnhan, dáng=map'),
  n('congso', 'ngan', 'Ngân', 'nữ, 27 tuổi, nhân viên văn phòng', 'tóc=duoi, áo=#8FB8DE, khuôn=traixoan, mắt=tron, dáng=thuong, phụ kiện=kinh'),
  n('congso', 'khoa', 'Khoa', 'nam, 25 tuổi, lập trình viên', 'tóc=roi, áo=#5B6B8C, trang phục=hoodie, khuôn=dai, mắt=cham, dáng=gay, phụ kiện=kinhvuong'),
  n('congso', 'trang', 'Chị Trang', 'nữ, 41 tuổi, trưởng phòng', 'tóc=bob, áo=#B23A48, trang phục=vest, khuôn=nhon, mắt=hanhnhan, dáng=cao'),
  n('congso', 'phuc', 'Bác sĩ Phúc', 'nam, 44 tuổi, bác sĩ', 'tóc=lech, áo=#DDEBF5, trang phục=blouse, khuôn=traixoan, mắt=motmi, dáng=cao, phụ kiện=kinh'),
  n('truong', 'diep', 'Cô Điệp', 'nữ, 36 tuổi, cô giáo', 'tóc=dai, áo=#F2A7B8, trang phục=aodai, khuôn=traixoan, mắt=hanhnhan, dáng=thuong'),
  n('truong', 'minh', 'Minh', 'nam, 15 tuổi, học sinh', 'tóc=lech, áo=#F2F4F8, trang phục=hocsinh, khuôn=tron, mắt=tron, dáng=gay'),
  n('truong', 'vy', 'Vy', 'nữ, 15 tuổi, học sinh', 'tóc=bim, áo=#F2F4F8, trang phục=hocsinh, khuôn=phinh, mắt=long, dáng=thuong'),
  n('truong', 'dat', 'Đạt', 'nam, 21 tuổi, sinh viên', 'tóc=xoan, áo=#8AC926, trang phục=hoodie, khuôn=le, mắt=cham, dáng=map'),
  n('truong', 'son', 'Thầy Sơn', 'nam, 50 tuổi, thầy thể dục', 'tóc=huicua, áo=#E8502F, trang phục=thethao, khuôn=vuong, mắt=motmi, dáng=luc'),
  n('la', 'lanh', 'Út Lành', 'nữ, 18 tuổi, cô gái mồ côi', 'tóc=hime, áo=#C9A27A, trang phục=baba, khuôn=traixoan, mắt=long, dáng=gay'),
  n('la', 'tieu', 'Chàng Tiều', 'nam, 22 tuổi, đốn củi', 'tóc=butoc, áo=#8A6A4A, trang phục=baba, khuôn=vuong, mắt=tron, dáng=luc'),
  n('la', 'tien', 'Ông Tiên', 'nam, 90 tuổi, tiên trên núi', 'tóc=butoc, màu tóc=#efeeea, áo=#EFE6C8, trang phục=aodai, khuôn=dai, mắt=cup, dáng=thuong, râu dài'),
  n('la', 'phuthuy', 'Bà Thuốc', 'nữ, 66 tuổi, bán thuốc lạ', 'tóc=song, màu tóc=#a99be0, áo=#5B3E8C, khuôn=nhon, mắt=hanhnhan, dáng=cong, phụ kiện=muvai'),
  n('la', 'thamtu', 'Thám tử Kha', 'nam, 39 tuổi, thám tử', 'tóc=vuot, áo=#7A5C3E, trang phục=vest, khuôn=kimcuong, mắt=motmi, dáng=cao, phụ kiện=muvanh, ria mép'),
  n('la', 'may', 'Rô Mai', 'nữ, 20 tuổi, người máy', 'tóc=tem, màu tóc=#6FC7E8, da=#C9D6E6, áo=#4FC3F7, khuôn=tron, mắt=cham, dáng=thuong, phụ kiện=robot'),
];
export const laMaNV = (s: unknown): s is string => typeof s === 'string' && /^[a-z][a-z0-9]{0,11}$/.test(s);
const gon = (s: unknown, n2: number) => String(s ?? '').replace(/[|\n\r;[\]]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n2);
/** Nhân vật từ giao diện gửi lên: bỏ ký tự làm hỏng khuôn kịch bản, thiếu tên hay mã thì bỏ. */
export function docNV(x: unknown): NhanVat | null {
  const o = (x ?? {}) as Partial<NhanVat>, ten = gon(o.ten, 30); return laMaNV(o.ma) && o.ma !== 'dan' && ten ? { ma: o.ma, ten, vai: gon(o.vai, 70), hinh: gon(o.hinh, 260), nhom: 'cuatoi' } : null;
}
export const dongVai = (v: NhanVat, ma = v.ma, ten = v.ten) => `VAI ${ma} | ${ten} | ${v.vai} | ${v.hinh}`;
/** Đoàn vai của phim. Thể loại gọi người xem là "bạn" thì người đầu tiên thành Bạn. */
export const vaiPhim = (doan: NhanVat[], ban: boolean): string[] => doan.map((v, i) => (ban && i === 0 ? dongVai(v, 'ban1', 'Bạn') : dongVai(v)));
const maVai = (d: string) => d.match(/^\s*VAI\s+([a-z0-9]+)\s*\|/iu)?.[1].toLowerCase();
/** Chép đoàn vai vào kịch bản. AI có lỡ viết lại dòng VAI của họ thì bỏ dòng đó. Chạy lại lần nữa không đổi gì. */
export function ghepDoan(kb: string, vai: string[] = []): string {
  if (!vai.length) return kb; const ma = new Set(vai.map(maVai)), dong = kb.split('\n').filter(d => !ma.has(maVai(d))), i = dong.findIndex(d => /^\s*(VAI|CẢNH)\s/iu.test(d));
  return i < 0 ? kb : [...dong.slice(0, i), ...vai, ...dong.slice(i)].join('\n');
}
/** Truyện dán sẵn: người kể lấy mặt của người đầu tiên trong đoàn, ai trùng tên thì lấy đúng người, còn lại chia theo giới. */
export function ghepDoanVan(kb: string, doan: NhanVat[] = []): string {
  if (!doan.length) return kb; const con = [...doan], la = (s: string) => (/(^|[\s,])(nữ|gái)(?=[\s,]|$)/i.test(s) ? 'nu' : 'nam'); let k = 0;
  const lay = (dk: (v: NhanVat) => boolean) => { const i = con.findIndex(dk); return i < 0 ? undefined : con.splice(i, 1)[0]; }, chu = (s: string) => s.toLowerCase().trim();
  return kb.split('\n').map(d => { const m = maVai(d); if (!m) return d; const p = d.split('|').map(x => x.trim()), v = k++ === 0 ? con.shift() : lay(x => chu(x.ten) === chu(p[1]) || chu(p[1]).endsWith(` ${chu(x.ten)}`)) ?? lay(x => la(x.vai) === la(p[2] ?? '')); return v ? dongVai(v, m, p[1]) : d; }).join('\n');
}
/** Nói cho Biên kịch biết ai đã được chọn, không bắt viết lại. */
export const nhacDoan = (vai: string[] = []): string => (vai.length ? `\nĐOÀN VAI đã chọn, máy tự chép dòng VAI của họ nên KHÔNG viết lại. Người đầu là vai chính: ${vai.map(d => { const p = d.replace(/^\s*VAI\s+/iu, '').split('|').map(x => x.trim()); return `${p[0]} = ${p[1]} (${p[2]})`; }).join('; ')}. Ai cũng phải có việc trong truyện. Chỉ khai thêm dòng VAI khi thật cần người phụ.` : '');
/** Chép dòng VAI của các nhân vật có sẵn vào trước cảnh đầu. */
export const danDoanMau = (kb: string, ma: string[]) => ghepDoan(kb, ma.map(m => dongVai(KHO_NV.find(v => v.ma === m)!)));
