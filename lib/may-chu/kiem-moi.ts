// Kiểm phim phía máy chủ sau khi nạp lại kho đồ vật AI vẽ, vì đồ vật có thể vừa được vẽ ở tiến trình khác (dây chuyền, lệnh đo).
import { kiemPhim } from '../schema';
import { napKhoVe } from './ve-do-vat';
import { napBoiCanh } from './ve-boi-canh';
export function kiemPhimMoi(p: unknown) { napKhoVe(); napBoiCanh(); return kiemPhim(p); }
