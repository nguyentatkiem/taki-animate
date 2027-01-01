'use client';
// Phần dùng chung của màn Phim 3D: kiểu dữ liệu, cách ghi số, hàng chọn chất hình, menu và hộp hỏi.
// Menu, bảng chọn và hộp hỏi dùng thẳng thành phần có sẵn của trình duyệt theo chuẩn Open UI (popover, dialog, details name) nên không cần thư viện giao diện.
import { useId, useRef, type CSSProperties, type ReactNode } from 'react';
import type { DuAn3D, Kieu3D } from '@/lib/phim-3d';
import { TEN_CHAT3 } from '@/lib/ba-chieu/ten';
import type { NhanVat } from '@/lib/nhan-vat-3d';

export interface Tom { id: string; ten: string; tt: DuAn3D['tt']; chu: string; buoc: number; kieu: Kieu3D; kho: '9:16' | '16:9'; diem?: number; dai?: number; mp4?: string; mp4DA?: string; dangChay: boolean; nhom: string; theLoai: string }
export interface ChiTiet { d: DuAn3D; anh: { ten: string; loi: string; anh: string | null }[]; dangChay: boolean; dienAnh: { thieu: string[]; blender: boolean } | null }
export interface Form { theLoai: string; dang: 'nguoi' | 'tron'; doan: NhanVat[]; kieu: Kieu3D; deTai: string; giay: number; kho: '9:16' | '16:9'; phuDe: boolean; chat: string; them: string; treo: boolean; noi: string; kb: string; san: boolean; noiChon: string[]; nhom: string; ghim: string[]; /** món ghim lấy theo đề tài gợi ý, đổi đề tài thì bỏ */ ghimGoi: boolean; }

export const phutGiay = (s: number) => (s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút${s % 60 ? ` ${s % 60} giây` : ''}`);
export const nghin = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')}k` : String(n));
export const mau = (m: string) => ({ '--k3': m }) as CSSProperties;

export const Chat = ({ chon, doi, khoa }: { chon: string; doi: (m: string) => void; khoa?: boolean }) => (
  <div className="k3chat" role="group" aria-label="Chất hình">{Object.entries(TEN_CHAT3).map(([m, t]) => (
    <button key={m} type="button" disabled={khoa} aria-pressed={chon === m} onClick={() => doi(m)}><img alt="" loading="lazy" src={`/phim-3d/chat/${m}.jpg`} /><span>{t}</span></button>))}</div>);

/** Menu bật ra cạnh nút. Bấm ra ngoài hoặc Esc là đóng, trình duyệt tự lo. */
export function Menu({ nhan, children, khoa }: { nhan: string; children: ReactNode; khoa?: boolean }) {
  const id = useId(), r = useRef<HTMLDivElement>(null);
  return <><button type="button" className="nut" disabled={khoa} popoverTarget={id}>{nhan}</button><div ref={r} id={id} popover="auto" className="k3menu" onClick={e => { if ((e.target as HTMLElement).closest('button')) r.current?.hidePopover(); }}>{children}</div></>;
}

/** Hộp hỏi trước việc không lấy lại được. */
export function HoiXoa({ ten, xoa, khoa }: { ten: string; xoa: () => void; khoa?: boolean }) {
  const r = useRef<HTMLDialogElement>(null), id = useId();
  return <><button type="button" className="nut k3xoa" disabled={khoa} onClick={() => r.current?.showModal()}>Xóa phim</button>
    <dialog ref={r} className="k3hop" aria-labelledby={id} onClick={e => { if (e.target === r.current) r.current?.close(); }}><div>
      <h3 id={id}>Xóa phim “{ten}”?</h3><p>Kịch bản và ảnh cảnh sẽ mất, không lấy lại được. Tệp MP4 đã xuất vẫn còn trên máy.</p>
      <div className="hang"><button type="button" className="nut" autoFocus onClick={() => r.current?.close()}>Giữ lại</button><button type="button" className="nut k3xoa" onClick={() => { r.current?.close(); xoa(); }}>Xóa hẳn</button></div>
    </div></dialog></>;
}
