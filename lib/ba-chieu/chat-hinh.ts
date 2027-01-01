// Bảy chất hình của phim 3D. Mỗi chất là một bộ số cho chất liệu, đèn và bước phủ cuối, không đụng tới nhân vật hay bối cảnh.
import type { ChatLieu, HauKy } from './vat-lieu';
export type Chat3 = 'hoathinh' | 'datset' | 'nhua' | 'truyentranh' | 'giaycat' | 'neon' | 'dienanh';
type V = [number, number, number];
/** nang, troi: nhân độ sáng của nắng và trời; nhip: số tư thế mỗi giây (đất sét, giấy cắt cử động giật từng nấc như quay từng tấm); mo: nhân độ xóa phông; tia: nhân tia nắng. */
export interface BoChat { lieu: Partial<ChatLieu>; hk: Partial<HauKy>; nang: number; troi: number; nhip?: number; mo: number; tia: number; phu?: V; mauNang?: string; mauTroi?: string; mauDat?: string }
export const CHAT: Record<Chat3, BoChat> = {
  dienanh: { lieu: { mem: 1, bong: 0.55, guong: 0.26, nan: 0.18, dam: 1.1, ven: 0.28, ven1: [0.55, 0.78, 1], ven2: [1, 0.86, 0.66] }, hk: { day: 0, khe: 1.15, soi: 0, toiGoc: 0.2, hat: 0, toa: 0.14, nguong: 0.88, tuong: 1.03, phim: 0.65 }, nang: 1.5, troi: 0.68, mo: 1.9, tia: 0.7 },
  hoathinh: { lieu: {}, hk: { khe: 0.35 }, nang: 1, troi: 1, mo: 1, tia: 1 },
  datset: { lieu: { mem: 1, nan: 1.25, bong: 0, dam: 1.02 }, hk: { day: 0, khe: 1, soi: 0.12, toiGoc: 0.22, hat: 0, tuong: 1.04 }, nang: 1.3, troi: 0.82, nhip: 12, mo: 1.35, tia: 0.8 },
  nhua: { lieu: { mem: 1, bong: 1, guong: 0.62, dam: 1.22 }, hk: { day: 0, khe: 0.9, soi: 0, toiGoc: 0.12, hat: 0, san: 0.5, toa: 0.16, nguong: 0.85, tuong: 1.08 }, nang: 1.25, troi: 0.8, mo: 1.5, tia: 0.6 },
  truyentranh: { lieu: { dam: 1.2 }, hk: { net: '#0c0a14', day: 2.7, khe: 0, soi: 0.15, toiGoc: 0, hat: 0.85, nac: 5, tuong: 1.16 }, nang: 1.12, troi: 1, mo: 0, tia: 0 },
  giaycat: { lieu: { phang: 0.86, dam: 1.06 }, hk: { net: '#fffaf0', netSang: 0.96, day: 2.6, khe: 0, lop: 2.6, giay: 1, soi: 0, toiGoc: 0.1, hat: 0, tuong: 1.03 }, nang: 1.05, troi: 1, nhip: 12, mo: 0, tia: 0 },
  neon: { lieu: { mem: 0.6, ven: 1.5, ven1: [1, 0.12, 0.62], ven2: [0.08, 0.72, 1], dam: 1.15, bong: 0.25, sangMat: 0.17 }, hk: { net: '#ff3fa8', net2: '#2fd8ff', netSang: 0.85, day: 1.2, khe: 0.4, soi: 0, toiGoc: 0.42, hat: 0, san: 0.8, toa: 0.5, nguong: 0.34, tuong: 1.06 }, nang: 0.52, troi: 0.5, mo: 1.1, tia: 0, mauNang: '#d9b8ff', mauTroi: '#8f86ff', mauDat: '#3b1f73' },
};
export const boChat = (c?: string): BoChat => CHAT[(c ?? 'hoathinh') as Chat3] ?? CHAT.hoathinh;
