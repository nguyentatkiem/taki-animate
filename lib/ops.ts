// Lệnh sửa phim. Người, agent soát và AI đều sửa phim qua cùng một bộ lệnh này, nên mọi thay đổi đều kiểm được và hoàn tác được.
import { z } from 'zod';
import { kiemPhim, type KetQuaKiem, type TPhim } from './schema';

export const Lenh = z.discriminatedUnion('op', [
  z.object({ op: z.literal('dat'), duong: z.string(), giaTri: z.unknown() }),
  z.object({ op: z.literal('chen'), duong: z.string(), viTri: z.number().int().min(0).optional(), giaTri: z.unknown() }),
  z.object({ op: z.literal('xoa'), duong: z.string() }),
]);
export type TLenh = z.infer<typeof Lenh>;
const CAM = new Set(['__proto__', 'constructor', 'prototype']);

function di(goc: unknown, khoa: string[]): unknown {
  let o: unknown = goc;
  for (const k of khoa) {
    if (CAM.has(k)) throw new Error(`đường "${k}" không hợp lệ`);
    if (o === null || typeof o !== 'object' || !(k in (o as object))) throw new Error(`không tìm thấy "${k}" trên đường ${khoa.join('.')}`);
    o = (o as Record<string, unknown>)[k];
  }
  return o;
}
/** Áp một loạt lệnh lên bản sao của phim rồi kiểm lại toàn bộ. Sai một lệnh là bỏ cả loạt. */
export function apLenh(phim: TPhim, lenh: TLenh[]): KetQuaKiem {
  const p = structuredClone(phim) as unknown;
  try {
    for (const l of lenh) {
      const khoa = l.duong.split('.').filter(Boolean);
      if (!khoa.length) throw new Error('thiếu đường');
      if (l.op === 'chen') {
        const mang = di(p, khoa);
        if (!Array.isArray(mang)) throw new Error(`${l.duong} không phải danh sách`);
        mang.splice(Math.min(l.viTri ?? mang.length, mang.length), 0, l.giaTri);
        continue;
      }
      const cuoi = khoa[khoa.length - 1], cha = di(p, khoa.slice(0, -1));
      if (CAM.has(cuoi) || cha === null || typeof cha !== 'object') throw new Error(`đường ${l.duong} không hợp lệ`);
      if (l.op === 'dat') (cha as Record<string, unknown>)[cuoi] = l.giaTri;
      else if (Array.isArray(cha)) { const i = Number(cuoi); if (!Number.isInteger(i) || i < 0 || i >= cha.length) throw new Error(`không có phần tử ${cuoi} ở ${l.duong}`); cha.splice(i, 1); }
      else delete (cha as Record<string, unknown>)[cuoi];
    }
  } catch (e) { return { ok: false, loi: [(e as Error).message] }; }
  return kiemPhim(p);
}
