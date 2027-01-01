'use client';
// Thanh nút lớn bên trái: 7 nút theo đúng thứ tự làm một bộ phim, cộng nút Cài đặt. Mỗi nút gom vài màn, chuyển qua lại bằng tab ở đầu trang.
export type Man = 'nha' | 'motcham' | 'ba' | 'dai' | 'day' | 'kenh' | 'tpl' | 'movie' | 'skill' | 'flow' | 'tuyen' | 'kb' | 'dung' | 'pc' | 'dv' | 'kho' | 'mau' | 'at' | 'nao' | 'xuat';
export const MUC: Record<Man, { ten: string; mo: string }> = {
  nha: { ten: 'Nhà', mo: 'Làm phim mới hoặc mở phim đã có' },
  motcham: { ten: 'Phim ngắn', mo: 'Nói một câu, chọn một trong 3 phương án, máy làm ra video' },
  ba: { ten: 'Phim 3D', mo: 'Giải thích khoa học hoặc kể chuyện bằng hình 3D' },
  dai: { ten: 'Phim dài', mo: 'Phim 3 đến 15 phút, bạn duyệt từng cảnh' },
  tpl: { ten: 'Kho mẫu', mo: 'Hình động thêm thẳng vào phim, khung phim để làm tập mới' },
  kenh: { ten: 'Theo kênh', mo: 'Chọn kênh, đưa đề tài, máy làm đúng kiểu của kênh' },
  day: { ten: 'Phim đang làm', mo: 'Các phim máy đang làm và phim đang chờ bạn duyệt' },
  kb: { ten: 'Lời thoại', mo: 'Ai nói gì ở từng cảnh, chữ nào hiện trên hình' },
  mau: { ten: 'Mẫu cảnh', mo: 'Chọn kiểu cảnh và công thức kể chuyện có sẵn' },
  dv: { ten: 'Diễn viên', mo: 'Tạo, sửa và thử diễn các nhân vật' },
  tuyen: { ten: 'Phim nhiều tập', mo: 'Dàn nhân vật nhớ chuyện qua từng tập' },
  flow: { ten: 'Người thật', mo: 'Ghép clip người thật quay bằng Google Flow vào phim' },
  dung: { ten: 'Dựng phim', mo: 'Bấm vào hình để sửa, kéo để dời chỗ' },
  pc: { ten: 'Kiểu hình', mo: 'Đổi nét vẽ, màu và chữ cho cả phim' },
  kho: { ten: 'Đồ vật, bối cảnh', mo: 'Bấm một hình để đưa vào cảnh đang mở' },
  at: { ten: 'Lồng tiếng', mo: 'Chọn giọng cho từng vai, nhạc nền, rồi xuất video' },
  xuat: { ten: 'Video đã xong', mo: 'Xem lại, tải về, lấy ảnh bìa và bài đăng' },
  movie: { ten: 'Ghép phim', mo: 'Nối nhiều phim ngắn thành một phim dài' },
  nao: { ten: 'AI', mo: 'Chọn AI cho từng việc, xem nhật ký' },
  skill: { ten: 'Luật cho AI', mo: 'Điều AI phải theo khi viết phim và viết bài đăng' },
};
export type Nut = 'nha' | 'lam' | 'truyen' | 'nv' | 'canh' | 'tieng' | 'xuat' | 'dat';
export const NUT: { k: Nut; ten: string; mau: string; man: Man[] }[] = [
  { k: 'nha', ten: 'Nhà', mau: '#5BC0F8', man: ['nha'] },
  { k: 'lam', ten: 'Làm phim', mau: '#FF9A3D', man: ['motcham', 'ba', 'dai', 'tpl', 'kenh', 'day'] },
  { k: 'truyen', ten: 'Truyện', mau: '#FF8FAB', man: ['kb', 'mau'] },
  { k: 'nv', ten: 'Nhân vật', mau: '#6FD08C', man: ['dv', 'tuyen', 'flow'] },
  { k: 'canh', ten: 'Dựng cảnh', mau: '#B79CF5', man: ['dung', 'pc', 'kho'] },
  { k: 'tieng', ten: 'Tiếng', mau: '#4FD1C5', man: ['at'] },
  { k: 'xuat', ten: 'Xuất phim', mau: '#FF7461', man: ['xuat', 'movie'] },
  { k: 'dat', ten: 'Cài đặt', mau: '#C3CEDB', man: ['nao', 'skill'] },
];
export const nutCua = (m: Man) => NUT.find(n => n.man.includes(m)) ?? NUT[0];
/** Các nút sửa một phim đang mở: đầu trang hiện tên phim, hoàn tác, xuất. */
export const LA_SUA_PHIM = (m: Man) => ['truyen', 'nv', 'canh', 'tieng', 'xuat'].includes(nutCua(m).k);

/** Hình vẽ của từng nút, nét viền đậm và tô màu như đồ vật trong phim. */
export function BieuTuong({ k }: { k: Nut | 'ba' | 'dai' | 'tpl' | 'trong' }) {
  return <svg className="bt" viewBox="0 0 48 48" aria-hidden="true">{{
    nha: <><path d="M10 22v18h28V22" fill="#FFF6DC" /><path d="M5 24 24 7l19 17" fill="#FF7461" /><path d="M20 40V28h8v12Z" fill="#8A5A3B" /></>,
    lam: <><rect x="6" y="19" width="36" height="22" rx="3" fill="#FFFFFF" /><path d="M6 19 4.5 11 39 4l2 8Z" fill="#33415C" /><path d="m13 9 5 7M23 7l5 7" stroke="#FFFFFF" /><path d="m20 25 10 5-10 5Z" fill="#FF9A3D" /></>,
    truyen: <><path d="M24 12Q15 6 5 9v29q10-3 19 3Z" fill="#FFFFFF" /><path d="M24 12q9-6 19-3v29q-10-3-19 3Z" fill="#FFE3EA" /><path d="M10 17q5-1 9 1M10 24q5-1 9 1M29 18q5-2 9-1M29 25q5-2 9-1" /></>,
    nv: <><path d="M9 43q0-14 15-14t15 14Z" fill="#F2C230" /><circle cx="24" cy="19" r="13" fill="#F0C39A" /><path d="M10 18Q10 4 24 4t14 14l6 2H10Z" fill="#E2462F" /><path d="M19 22v2M29 22v2M20 28q4 3 8 0" /></>,
    canh: <><rect x="4" y="8" width="40" height="32" rx="4" fill="#BFE7FF" /><circle cx="34" cy="17" r="4.5" fill="#FFD23F" /><path d="m5 36 11-15 9 11 6-6 12 11q0 3-3 3H8q-3 0-3-4Z" fill="#6FD08C" /></>,
    tieng: <><path d="M10 22a14 14 0 0 0 28 0M24 36v7M16 43h16" fill="none" /><rect x="16" y="4" width="16" height="26" rx="8" fill="#FFD23F" /><path d="M17 13h7M17 20h7" /></>,
    xuat: <><rect x="4" y="9" width="40" height="28" rx="5" fill="#FFFFFF" /><path d="m19 16 13 7-13 7Z" fill="#FF7461" /><path d="M15 43h18" /></>,
    dat: <><path d="m20 5 8 0 1 6 5 2 5-3 5 7-4 4v6l4 4-5 7-5-3-5 2-1 6h-8l-1-6-5-2-5 3-5-7 4-4v-6l-4-4 5-7 5 3 5-2Z" transform="translate(0 -.5)" fill="#DDE5EE" /><circle cx="24" cy="24" r="6" fill="#FFFFFF" /></>,
    ba: <><path d="M24 5 41 14v20L24 43 7 34V14Z" fill="#FFE3EA" /><path d="M24 24 41 14v20L24 43Z" fill="#FF8FAB" /><path d="M7 14l17 10 17-10M24 24v19" fill="none" /></>,
    dai: <><rect x="3" y="12" width="42" height="24" rx="3" fill="#33415C" /><path d="M9 18h9v12H9ZM20 18h9v12h-9ZM31 18h9v12h-9Z" fill="#FFFFFF" /><path d="M9 15h.1M17 15h.1M25 15h.1M33 15h.1M40 15h.1M9 33h.1M17 33h.1M25 33h.1M33 33h.1M40 33h.1" stroke="#FFFFFF" /></>,
    tpl: <><rect x="14" y="4" width="28" height="30" rx="4" fill="#D9CCFF" /><rect x="6" y="13" width="28" height="30" rx="4" fill="#FFFFFF" /><path d="m16 21 10 7-10 7Z" fill="#B79CF5" /></>,
    trong: <><path d="M8 5h23l9 9v29H8Z" fill="#FFFFFF" /><path d="M31 5v9h9" fill="#D7F3DF" /><path d="M24 20v14M17 27h14" /></>,
  }[k]}</svg>;
}
export function Ray({ man, chon, dem }: { man: Man; chon: (m: Man) => void; dem: Partial<Record<Man, number>> }) {
  const nay = nutCua(man);
  return <nav className="ray" aria-label="Các bước làm phim">{NUT.map(n => { const so = n.man.reduce((a, m) => a + (dem[m] ?? 0), 0);
    return <button key={n.k} data-nut={n.k} className={'muc' + (nay.k === n.k ? ' chon' : '')} style={{ '--mm': n.mau } as React.CSSProperties} onClick={() => { if (nay.k !== n.k) chon(n.man[0]); }} aria-current={nay.k === n.k ? 'page' : undefined}>
      <BieuTuong k={n.k} /><span>{n.ten}</span>{so ? <em title={`${so} phim đang chờ bạn duyệt`}>{so}</em> : null}</button>; })}</nav>;
}
/** Tab các màn trong cùng một nút lớn. Nút chỉ có một màn thì không cần tab. */
export function TabMan({ man, chon, dem }: { man: Man; chon: (m: Man) => void; dem: Partial<Record<Man, number>> }) {
  const n = nutCua(man); if (n.man.length < 2) return null;
  return <div className="tabman" style={{ '--mm': n.mau } as React.CSSProperties}>{n.man.map(m => <button key={m} data-man={m} className={m === man ? 'chon' : ''} title={MUC[m].mo} onClick={() => chon(m)}>{MUC[m].ten}{dem[m] ? <em>{dem[m]}</em> : null}</button>)}</div>;
}
