// Bộ đèn theo giờ. Mỗi giờ có hướng nắng, màu trời và một đèn chính rọi vào người, nên người luôn sáng hơn nền và nhìn là biết mấy giờ.
export interface BoDen {
  /** hướng mặt trời hoặc mặt trăng, tính từ người: phải, lên, ra phía máy (âm là sau lưng) */ huong: [number, number, number];
  nang: string; k: number; troi: string; dat: string; kt: number;
  /** đèn chính rọi vào người */ den: string; kd: number; /** chỗ treo đèn so với người */ cho: [number, number, number];
  /** đèn viền sau lưng */ vien: string; kv: number;
  /** hạ sáng nền thêm theo giờ */ nen: number; phu: [number, number, number]; /** màu kính cửa sổ và độ tự sáng */ kinh: [string, number];
}
/** Khóa: giờ, thêm đuôi 2 khi ở ngoài trời. */
export const DEN: Record<string, BoDen> = {
  ngay: { huong: [3.2, 6.4, 4.6], nang: '#fff3e0', k: 1.9, troi: '#f3f1f4', dat: '#a89cb0', kt: 1.55, den: '#fff2e2', kd: 0.85, cho: [-1.4, 3.6, 4.4], vien: '#ffe2bd', kv: 0.6, nen: 0, phu: [1, 1, 1], kinh: ['#ffffff', 0.25] },
  ngay2: { huong: [3.2, 6.8, 4.2], nang: '#fff4e0', k: 2.3, troi: '#e6eefb', dat: '#a99aa0', kt: 1.45, den: '#fff2e2', kd: 0.4, cho: [-1.4, 3.6, 4.4], vien: '#ffe2bd', kv: 0.5, nen: 0, phu: [1, 1, 1], kinh: ['#ffffff', 0.25] },
  sang: { huong: [3.9, 4.6, 4.4], nang: '#ffe6b8', k: 2.5, troi: '#dfe6f6', dat: '#a097b2', kt: 1.25, den: '#fff0da', kd: 0.75, cho: [-1.6, 3.4, 4.4], vien: '#ffdca6', kv: 0.9, nen: 0.04, phu: [1, 1, 1], kinh: ['#fff6df', 0.55] },
  sang2: { huong: [4.4, 4.2, 2.6], nang: '#ffe3b0', k: 2.5, troi: '#d6e4fb', dat: '#9c93a8', kt: 1.25, den: '#fff0dc', kd: 0.55, cho: [-1.6, 3.4, 4.4], vien: '#ffdca6', kv: 0.9, nen: 0, phu: [1, 1, 1], kinh: ['#fff6df', 0.4] },
  hoanghon: { huong: [4.6, 3.3, 3.3], nang: '#ffb673', k: 2.35, troi: '#b9b4e0', dat: '#6f6392', kt: 0.82, den: '#fff0e2', kd: 1.15, cho: [-1.8, 3.2, 4.2], vien: '#ffa860', kv: 1.5, nen: 0.16, phu: [1.01, 0.98, 0.98], kinh: ['#ffb37a', 0.7] },
  hoanghon2: { huong: [4.4, 2.7, -3.2], nang: '#ffb478', k: 2.3, troi: '#c3b6e6', dat: '#77678f', kt: 0.95, den: '#fff0e2', kd: 1.3, cho: [-1.8, 3.2, 4.4], vien: '#ffb070', kv: 0.9, nen: 0.1, phu: [1.01, 0.98, 0.99], kinh: ['#ffc07c', 0.7] },
  dem: { huong: [3.4, 5.2, 3.8], nang: '#8fa6ee', k: 0.42, troi: '#93a0da', dat: '#55507e', kt: 0.72, den: '#ffd9a4', kd: 2.55, cho: [1.2, 3.3, 4.0], vien: '#86a4ff', kv: 1.5, nen: 0.26, phu: [1, 0.99, 1.02], kinh: ['#2f4288', 0.5] },
  dem2: { huong: [-3.4, 5.6, -3.4], nang: '#a9c0ff', k: 1.25, troi: '#7f93d8', dat: '#47467c', kt: 0.85, den: '#ffd7a0', kd: 2.25, cho: [1.4, 3.4, 4.0], vien: '#7fa2ff', kv: 1.2, nen: 0.2, phu: [0.97, 0.98, 1.06], kinh: ['#ffcf80', 1.1] },
  trongnha: { huong: [3.2, 6.4, 4.6], nang: '#fff0d8', k: 1.35, troi: '#efe7ea', dat: '#8f7c96', kt: 1.05, den: '#ffeace', kd: 1.35, cho: [-1.2, 3.5, 4.2], vien: '#ffdcae', kv: 0.8, nen: 0.14, phu: [1, 1, 1], kinh: ['#ffffff', 0.25] },
};
export const boDen = (gio: string | undefined, ngoai: boolean): BoDen => DEN[(gio ?? 'ngay') + (ngoai ? '2' : '')] ?? DEN[gio ?? 'ngay'] ?? DEN.ngay;
