'use client';
// Trang máy quay của dây chuyền: trình duyệt không giao diện mở trang này để chụp ảnh từng cảnh và xuất MP4
// bằng đúng bộ vẽ của khung xem trước. Người không cần mở trang này.
import { useEffect, useState } from 'react';
import { veKhung } from '@/lib/engine/khung';
import { chuBiCat } from '@/lib/engine/hinh';
import { batChu, tim as timLoiChu, type LoiChu } from '@/lib/engine/soat-chu';
import { napAnh } from '@/lib/engine/anh';
import { napKhoVeKhach } from '../KhoDoVat';
import { HO_FONT } from '@/lib/phongcach';
import { batDau, type TPhim } from '@/lib/schema';
import { chupKhung, coXuat, xuatMP4 } from '@/lib/xuat-khach';

type CuaSo = Window & { SAN_SANG?: boolean; LOI?: string; quay?: () => Promise<unknown>; soatChu?: () => Promise<unknown>; quayDoc?: () => Promise<unknown>; bia?: (chu: string, canh: number) => Promise<unknown> };
const tien = (k: number, chu: string) => console.log(`TIEN ${k.toFixed(3)} ${chu}`);

export default function MayQuay() {
  const [chu, datChu] = useState('Đang nạp phim');
  useEffect(() => {
    const w = window as CuaSo, id = new URLSearchParams(location.search).get('viec') ?? '';
    (async () => {
      await napKhoVeKhach(); // đồ vật AI vẽ phải có trong kho trước khi vẽ phim
      const r = await fetch(`/api/day-chuyen?id=${id}&tep=phim.json`); if (!r.ok) throw new Error('Không nạp được phim của việc ' + id);
      const p = (await r.json()) as TPhim;
      await Promise.all(Object.values(HO_FONT).flatMap(f => [400, 700, 800].map(d => document.fonts.load(`${d} 20px ${f}`, 'Tiếng Việt ắ').catch(() => null)))); await document.fonts.ready; await napAnh(p);
      const gui = (ten: string, b: Blob) => fetch(`/api/day-chuyen?viec=anh&id=${id}&ten=${ten}`, { method: 'POST', body: b }).then(r => { if (!r.ok) throw new Error('Gửi ảnh lỗi'); });
      // Soát chữ nhanh, không xuất MP4: dùng để thử máy soát chữ trên một phim.
      w.soatChu = async () => { const [W, H] = coXuat(p, 720), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, kq: unknown[] = [];
        for (let i = 0; i < p.canh.length; i++) { chuBiCat().clear(); const lay = batChu(x); veKhung(x, p, batDau(p, i) + p.canh[i].dai * 0.95, W, H, { dong: true, phuDe: true, khongMo: true }); const ds = lay();
          kq.push({ canh: i + 1, soChu: ds.length, cat: [...chuBiCat()], loi: timLoiChu(ds, W, H) }); } return kq; };
      w.quay = async () => {
        const [W, H] = coXuat(p, 720), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!;
        const cot = p.kho === '9:16' ? 6 : p.kho === '1:1' ? 5 : 4, o = 400, oh = Math.round(o * H / W), nh = 28, hang = Math.ceil(p.canh.length / cot);
        const b = document.createElement('canvas'); b.width = cot * o; b.height = hang * (oh + nh); const bx = b.getContext('2d')!; bx.fillStyle = '#111'; bx.fillRect(0, 0, b.width, b.height);
        const catChu: { canh: number; chu: string[] }[] = [], loiChu: ({ canh: number } & LoiChu)[] = [];
        for (let i = 0; i < p.canh.length; i++) {
          chuBiCat().clear(); const lay = batChu(x); veKhung(x, p, batDau(p, i) + p.canh[i].dai * 0.95, W, H, { dong: true, phuDe: true, khongMo: true }); // cuối cảnh: mọi mục đã hiện
          for (const l of timLoiChu(lay(), W, H)) loiChu.push({ canh: i + 1, ...l });
          if (chuBiCat().size) catChu.push({ canh: i + 1, chu: [...chuBiCat()] });
          veKhung(x, p, batDau(p, i) + p.canh[i].dai * 0.7, W, H, { dong: true, phuDe: true, khongMo: true });
          await gui(`canh-${String(i + 1).padStart(2, '0')}.png`, chupKhung(c, 'image/png'));
          // Nhãn số cảnh nằm ở dải tối phía trên ô, không đè lên hình, để model soát không nhầm nhãn là lỗi của phim.
          const cx = (i % cot) * o, cy = Math.floor(i / cot) * (oh + nh); bx.drawImage(c, cx, cy + nh, o, oh);
          bx.fillStyle = '#fff'; bx.font = '700 18px Montserrat'; bx.fillText(`Cảnh ${i + 1}`, cx + 8, cy + 20);
          bx.strokeStyle = '#111'; bx.lineWidth = 2; bx.strokeRect(cx, cy + nh, o, oh);
          tien(0.15 * (i + 1) / p.canh.length, `Chụp ảnh cảnh ${i + 1} trên ${p.canh.length}`);
        }
        await gui('bang.jpg', chupKhung(b, 'image/jpeg', 0.85));
        // Ảnh 3 giây đầu: bốn khung ở 0,3 / 1 / 2 / 3 giây, để giám khảo chấm phần mở đầu đúng như người lướt thấy.
        const MOC = [0.3, 1, 2, 3], d = document.createElement('canvas'); d.width = MOC.length * o; d.height = oh + nh; const dx = d.getContext('2d')!; dx.fillStyle = '#111'; dx.fillRect(0, 0, d.width, d.height);
        for (const [k, t] of MOC.entries()) { veKhung(x, p, Math.min(t, p.canh.reduce((a, cc) => a + cc.dai, 0) - 0.05), W, H, { dong: true, phuDe: true, khongMo: true }); dx.drawImage(c, k * o, nh, o, oh); dx.fillStyle = '#fff'; dx.font = '700 18px Montserrat'; dx.fillText(`${String(t).replace('.', ',')} giây`, k * o + 8, 20); }
        await gui('dau.jpg', chupKhung(d, 'image/jpeg', 0.85));
        const mp4 = await xuatMP4(p, { co: 1080, fps: 30, phuDe: true, tienDo: (k, chu) => { tien(0.15 + k * 0.85, chu); datChu(chu); } });
        return { soAnh: p.canh.length, mp4, catChu, loiChu };
      };
      // Bản Shorts: cùng phim, bố cục khổ dọc 9:16 do bộ vẽ tự xếp lại (hình lên trên, nhân vật thu nhỏ).
      w.quayDoc = async () => xuatMP4({ ...p, kho: '9:16' }, { co: 1080, fps: 30, phuDe: true, tienDo: (k, chu) => { tien(k, 'Bản Shorts 9:16: ' + chu); datChu(chu); } });
      // Ảnh bìa: khung đẹp nhất của một cảnh, phủ tối phía dưới, chữ bìa to hai màu thương hiệu. Làm cả khổ ngang và khổ dọc.
      w.bia = async (chuBia: string, canh: number) => {
        for (const [kho, ten] of [[p.kho, 'anh-bia.png'], ['9:16', 'anh-bia-doc.png']] as const) {
          if (ten === 'anh-bia-doc.png' && p.kho === '9:16') continue;
          const q = { ...p, kho } as TPhim, [W, H] = coXuat(q, 1080), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!;
          const i = Math.min(Math.max(0, canh), q.canh.length - 1); veKhung(x, q, batDau(q, i) + q.canh[i].dai * 0.7, W, H, { khongMo: true, dong: true, phuDe: false });
          const g = x.createLinearGradient(0, H * 0.35, 0, H); g.addColorStop(0, 'rgba(15,23,42,0)'); g.addColorStop(1, 'rgba(15,23,42,.88)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
          const co = Math.round(Math.min(W, H) * (kho === '9:16' ? 0.11 : 0.12)), le = W * 0.06, rong = W - le * 2; x.font = `800 ${co}px Montserrat`; x.textBaseline = 'alphabetic';
          const tu = chuBia.toUpperCase().split(/\s+/), dong: string[] = ['']; for (const t of tu) { const thu = dong[dong.length - 1] ? dong[dong.length - 1] + ' ' + t : t; if (x.measureText(thu).width > rong && dong[dong.length - 1]) dong.push(t); else dong[dong.length - 1] = thu; }
          // Khổ dọc: nhân vật đứng khoảng 45% đến 80% chiều cao, nên khối chữ nằm sát đáy khung để không đè mặt.
          const cao = co * 1.12, y0 = H * 0.9 - (dong.length - 1) * cao;
          dong.forEach((d, k) => { const y = y0 + k * cao, w2 = Math.min(rong, x.measureText(d).width);
            if (k === dong.length - 1) { x.fillStyle = '#F97316'; x.fillRect(le - co * 0.15, y - co * 0.88, w2 + co * 0.3, co * 1.08); }
            x.lineWidth = co * 0.12; x.strokeStyle = k === dong.length - 1 ? 'rgba(0,0,0,0)' : 'rgba(15,23,42,.9)'; x.lineJoin = 'round'; x.strokeText(d, le, y, rong); x.fillStyle = '#fff'; x.fillText(d, le, y, rong); });
          await gui(ten, chupKhung(c, 'image/png'));
        }
        return true;
      };
      datChu(`Sẵn sàng quay "${p.ten}"`); w.SAN_SANG = true;
    })().catch(e => { w.LOI = (e as Error).message; datChu('Lỗi: ' + w.LOI); });
  }, []);
  return <main style={{ padding: 24, fontFamily: 'Montserrat' }}>Máy quay dây chuyền · {chu}</main>;
}
