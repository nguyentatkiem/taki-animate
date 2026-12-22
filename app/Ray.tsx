'use client';
// Thanh menu trái: mỗi mục là một phòng của xưởng. Số cam ở góc là việc đang chờ bạn.
export type Man = 'motcham' | 'dai' | 'day' | 'kenh' | 'tpl' | 'movie' | 'skill' | 'flow' | 'tuyen' | 'kb' | 'dung' | 'pc' | 'dv' | 'kho' | 'mau' | 'at' | 'nao' | 'xuat';
export const MUC: { k: Man; ten: string; mo: string; ve: string }[] = [
  { k: 'motcham', ten: 'Phim 1 chạm', mo: 'Nói một câu, chọn một trong 3 phương án, máy làm tới MP4', ve: 'M4 5h16v10H9l-5 4ZM9 9h6M9 12h4' },
  { k: 'dai', ten: 'Phim dài', mo: 'Phim 3 đến 15 phút: dàn ý, viết từng chương, duyệt từng cảnh, chỉ sửa cảnh bị chê', ve: 'M3 5h18v6H3ZM3 14h5v5H3ZM10 14h5v5h-5ZM17 14h4v5h-4Z' },
  { k: 'day', ten: 'Điều phối AI', mo: 'Chạy cả dây chuyền 10 trạm, duyệt ở điểm dừng', ve: 'M4 12a2 2 0 104 0 2 2 0 10-4 0M16 6a2 2 0 104 0 2 2 0 10-4 0M16 18a2 2 0 104 0 2 2 0 10-4 0M8 11l8-4M8 13l8 4' },
  { k: 'kenh', ten: 'Kênh', mo: 'Template kênh: chọn kênh, đưa đề tài, agent làm phần còn lại', ve: 'M4 6h16v12H4ZM9 10l5 2-5 2ZM8 21h8' },
  { k: 'tpl', ten: 'Template phim', mo: 'Kéo một tập phim vào để giải mã thành template, nạp template từ repo, dựng phim theo khung', ve: 'M4 4h16v5H4ZM4 11h7v9H4ZM13 11h7v4h-7ZM13 17h7v3h-7Z' },
  { k: 'tuyen', ten: 'Tuyến nhân vật', mo: 'Dàn nhân vật có hồ sơ và trí nhớ qua từng tập, kế hoạch tuyến, sổ tập', ve: 'M7 7a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0M3 19c0-3 2-5 6.5-5M15 10a2 2 0 104 0 2 2 0 10-4 0M13 19c0-2.5 2-4 4-4s4 1.5 4 4M3 4h6M15 4h6' },
  { k: 'kb', ten: 'Kịch bản', mo: 'Lời từng cảnh, người nói, chữ trên hình, tốc độ đọc', ve: 'M6 3h9l4 4v14H6ZM14 3v5h5M9 12h7M9 16h7' },
  { k: 'dung', ten: 'Phòng dựng', mo: 'Xem phim, sửa từng cảnh, timeline', ve: 'M3 5h18v14H3ZM10 9l5 3-5 3Z' },
  { k: 'pc', ten: 'Phong cách', mo: '20 gói phong cách, bộ nét, màu, chữ, chiều sâu 2.5D', ve: 'M12 3a9 9 0 100 18c2 0 2-2 1-3s0-3 2-3h3a3 3 0 003-3c0-5-4-9-9-9ZM7.5 11h.01M10 7h.01M15 7h.01' },
  { k: 'dv', ten: 'Diễn viên', mo: 'Đoàn diễn viên, tạo từ mô tả, từ ảnh, từ kịch bản', ve: 'M12 4a4 4 0 100 8 4 4 0 000-8ZM4 21c0-4 4-6 8-6s8 2 8 6' },
  { k: 'kho', ten: 'Kho hình', mo: 'Đồ vật AI vẽ, bối cảnh, ảnh thật có giấy phép', ve: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z' },
  { k: 'mau', ten: 'Công thức', mo: 'Mẫu cảnh, công thức phim, sao chép từ video mẫu', ve: 'M12 3l9 5-9 5-9-5ZM3 13l9 5 9-5M3 17l9 5 9-5' },
  { k: 'at', ten: 'Phòng thu', mo: 'Phân vai giọng, lồng tiếng, nhạc, xuất MP4', ve: 'M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3ZM5 11a7 7 0 0014 0M12 18v3' },
  { k: 'movie', ten: 'Movie', mo: 'Ghép nhiều phim đã lưu thành một phim dài có chương', ve: 'M3 6h18v12H3ZM3 9h18M3 15h18M7 6v3M11 6v3M15 6v3M7 15v3M11 15v3M15 15v3' },
  { k: 'flow', ten: 'Nhân vật Flow', mo: 'Prompt Google Flow cho từng cảnh, nhập clip người thật vào phim', ve: 'M4 6h12v12H4ZM16 10l4-2v8l-4-2M8 10a2 2 0 104 0 2 2 0 10-4 0' },
  { k: 'skill', ten: 'Skill', mo: 'Luật nạp cho agent Biên kịch và agent viết gói đăng bài', ve: 'M13 3L4 14h7l-1 7 9-11h-7Z' },
  { k: 'nao', ten: 'Bộ não AI', mo: 'Model theo vai, nhật ký gọi AI, tay nghề', ve: 'M7 7h10v10H7ZM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4' },
  { k: 'xuat', ten: 'Xuất, đăng', mo: 'Video đã xuất, bản Shorts, gói đăng bài, phim đa ngôn ngữ', ve: 'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5' },
];
/** Nhóm của menu: tên nhóm đặt trước mục đầu tiên của nhóm. */
const NHOM: Partial<Record<Man, string>> = { motcham: 'Làm phim', pc: 'Chất liệu', movie: 'Mở rộng', nao: 'Hệ thống' };
export function Ray({ man, chon, dem }: { man: Man; chon: (m: Man) => void; dem: Partial<Record<Man, number>> }) {
  return <nav className="ray" aria-label="Các phòng của xưởng">
    <div className="dauray" title="TAKI Animate"><i>T</i><span>TAKI Animate<small>Xưởng phim hoạt hình AI</small></span></div>
    {MUC.map(m => [NHOM[m.k] ? <div key={'n' + m.k} className="nhomray">{NHOM[m.k]}</div> : null, <button key={m.k} className={'muc' + (man === m.k ? ' chon' : '')} title={m.mo} onClick={() => chon(m.k)} aria-current={man === m.k ? 'page' : undefined}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={m.ve} /></svg><span>{m.ten}</span>{dem[m.k] ? <em>{dem[m.k]}</em> : null}</button>])}
  </nav>;
}
