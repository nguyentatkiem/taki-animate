'use client';
import { useEffect, useState } from 'react';

export type Tin = { toi?: boolean; loi?: boolean; chu: string; buoc?: string[]; ghi?: string };
export const so = (n: number) => n.toFixed(1).replace('.', ',');
export function O({ nhan, children }: { nhan: string; children: React.ReactNode }) { return <label className="o"><span>{nhan}</span>{children}</label>; }
export function Chon({ gt, ds, doi }: { gt: string; ds: [string, string][]; doi: (v: string) => void }) { return <select value={gt} onChange={e => doi(e.target.value)}>{ds.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>; }
/** Ô chữ chỉ ghi vào phim khi rời ô hoặc nhấn Enter, để mỗi lần sửa là một bước hoàn tác. choRong: cho phép xóa trắng. */
export function Nhap({ gt, ghi, nhieuDong, className, choRong, goiY }: { gt: string; ghi: (v: string) => void; nhieuDong?: boolean; className?: string; choRong?: boolean; goiY?: string }) {
  const [v, datV] = useState(gt); useEffect(() => datV(gt), [gt]);
  const xong = () => { if (v !== gt) { if (v.trim() || choRong) ghi(v); else datV(gt); } };
  return nhieuDong ? <textarea rows={2} value={v} placeholder={goiY} onChange={e => datV(e.target.value)} onBlur={xong} />
    : <input type="text" className={className} value={v} placeholder={goiY} onChange={e => datV(e.target.value)} onBlur={xong} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />;
}
