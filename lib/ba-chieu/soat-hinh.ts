// Mắt của máy soát: vẽ mỗi món một màu trơn ra tấm ảnh nhỏ rồi đếm điểm ảnh, biết món nào bị che, tràn khung, quá nhỏ hay nằm dưới chữ. Không gọi AI, không tốn token.
import * as T from 'three';
import { mayVe } from './vat-lieu';
/* eslint-disable @typescript-eslint/no-explicit-any */
const RW = 96; let rt: any = null, den: any = null; const matMa = new Map<number, any>();
/** Giữ đúng mặt vẽ của vật liệu gốc: tường nhìn từ phía sau vốn không hiện thì cũng không được tính là đang che. */
const mat = (k: number, mat0: number) => { const khoa = k * 4 + mat0; let m = matMa.get(khoa); if (!m) { m = new T.MeshBasicMaterial({ side: mat0 as any, fog: false }); m.color.setRGB(k / 255, 0, 0); matMa.set(khoa, m); } return m; };
export const NEN_MA = 254;
/** Vẽ mã món. chi: chỉ vẽ riêng một mã (kể cả món trong suốt); bỏ trống thì vẽ mọi món đặc. */
export function veMa(nhom: { g: any; ma: number }[], cam: any, asp: number, chi?: number, boQua?: Set<number>, /** tính cả món trong suốt, trừ phông nền */ ca = false): Uint8Array | null {
  const r = mayVe(); if (!r) return null; const H = Math.round(RW / asp); if (!rt || rt.height !== H) { rt?.dispose(); rt = new T.WebGLRenderTarget(RW, H, { samples: 0, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); }
  const doi: { x: any; m: any; v: boolean }[] = [], sc = (den ??= new T.Scene()), cha: { g: any; p: any }[] = [];
  for (const { g, ma } of nhom) { if (!g.visible || (chi !== undefined ? ma !== chi : boQua?.has(ma))) continue; cha.push({ g, p: g.parent }); g.traverse((x: any) => { if (!x.isMesh) return; const m = Array.isArray(x.material) ? x.material[0] : x.material; doi.push({ x, m: x.material, v: x.visible }); if (chi === undefined && !(ca && ma !== NEN_MA) && m.transparent && m.opacity < 0.75) x.visible = false; x.material = mat(ma, ma === NEN_MA ? m.side ?? T.FrontSide : T.DoubleSide); }); }
  // Dời tạm vào sân trống để đèn, bóng, vòm trời không chen vào. Không đổi ma trận vì các nhóm đều đứng ở gốc.
  sc.children = cha.map(x => x.g); const tu = sc.matrixWorldAutoUpdate, bo = r.shadowMap.enabled; sc.matrixWorldAutoUpdate = false; r.shadowMap.enabled = false; const ra = new Uint8Array(RW * H * 4);
  try { r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, RW, H, ra); } finally { r.setRenderTarget(null); r.shadowMap.enabled = bo; sc.matrixWorldAutoUpdate = tu; sc.children = []; for (const { x, m, v } of doi) { x.material = m; x.visible = v; } }
  return ra;
}
/** Dưới mức này thì người xem thấy một khung chỉ có phông nền. */
export const TRONG_KHUNG = 0.012;
/** Phần khung hình có món, không kể phông nền. */
export function phuKhung(a: Uint8Array | null): number { if (!a) return 1; let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] && a[i] !== NEN_MA) n++; return n / (a.length / 4); }
export interface DoMon { thay: number; trong: number; co: number; chu: number; che: number[] }
/** Đo một món: thay (phần không bị che), trong (phần nằm trong khung), co (cỡ so với khung), chu (phần nằm dưới chữ), che (mã các món đang che). */
export function doMon(rieng: Uint8Array, het: Uint8Array, ma: number, dac: boolean, hop: { x0: number; y0: number; x1: number; y1: number }, asp: number, vungChu: [number, number][]): DoMon {
  const H = Math.round(RW / asp); let n = 0, bi = 0, duoi = 0; const che = new Map<number, number>();
  for (let y = 0; y < H; y++) for (let x = 0; x < RW; x++) { const i = (y * RW + x) * 4; if (rieng[i] !== ma) continue; n++; const k = het[i]; if (dac && k !== ma && k) { bi++; che.set(k, (che.get(k) ?? 0) + 1); } const tuTren = 1 - (y + 0.5) / H; if (vungChu.some(([a, b]) => tuTren > a && tuTren < b)) duoi++; }
  const S = Math.max(1e-6, (hop.x1 - hop.x0) * (hop.y1 - hop.y0)), w = Math.max(0, Math.min(1, hop.x1) - Math.max(-1, hop.x0)), h = Math.max(0, Math.min(1, hop.y1) - Math.max(-1, hop.y0));
  return { thay: n ? 1 - bi / n : 0, trong: Math.min(1, (w * h) / S), co: Math.max(w, h) / 2, chu: n ? duoi / n : 0, che: [...che].filter(([, v]) => v > n * 0.12).map(x => x[0]) };
}
/** Điểm phạt: 0 là hình rõ ràng. */
export const phatMon = (d: DoMon, xa: boolean) => Math.max(0, 0.6 - d.thay) * 2.4 + Math.max(0, 0.72 - d.trong) * 2 + Math.max(0, (xa ? 0.05 : 0.11) - d.co) * 7 + Math.max(0, d.chu - 0.4) * 1.2;
export function loiMon(d: DoMon, xa: boolean): string[] { const ra: string[] = []; if (d.thay < 0.4) ra.push('bị che'); if (d.trong < 0.55) ra.push('tràn ra ngoài khung'); if (d.co < (xa ? 0.035 : 0.075)) ra.push('quá nhỏ'); if (d.chu > 0.6) ra.push('nằm dưới chữ'); return ra; }
