'use client';
// Màn Skill: kho luật nạp cho agent. Bật skill nào thì luật đó vào lời nhắc của agent ở mọi phim sau.
import { useEffect, useState } from 'react';
import { VAI_SKILL, type TSkill, type VaiSkill } from '@/lib/skill';
import type { Tin } from './ui';

const maTu = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'skill';
export default function ManSkill({ noi, baoLoi }: { noi: (t: Tin) => void; baoLoi: (s: string) => void }) {
  const [ds, datDs] = useState<TSkill[]>([]), [moi, datMoi] = useState({ ten: '', vai: 'bienkich' as VaiSkill, luat: '' });
  useEffect(() => { fetch('/api/skill').then(r => r.json()).then(d => datDs(d.ds ?? [])).catch(() => baoLoi('Không đọc được kho skill')); }, [baoLoi]);
  const luu = async (x: TSkill[], chu: string) => { const r = await fetch('/api/skill', { method: 'PUT', body: JSON.stringify(x) }), d = await r.json(); if (!r.ok) { baoLoi((d.loi ?? ['Lỗi']).join('; ')); return; } datDs(d.ds); noi({ chu }); };
  const them = () => { const luat = moi.luat.split('\n').map(s => s.trim()).filter(s => s.length >= 3); if (!moi.ten.trim() || !luat.length) { baoLoi('Cần tên skill và ít nhất một luật (mỗi dòng một luật)'); return; }
    let ma = maTu(moi.ten); while (ds.some(s => s.ma === ma)) ma = (ma + '-2').slice(-40);
    luu([...ds, { ma, ten: moi.ten.trim(), mo: 'bạn tự thêm', vai: moi.vai, luat: luat.slice(0, 12), bat: true }], `Đã thêm skill "${moi.ten.trim()}" cho ${VAI_SKILL[moi.vai]}.`); datMoi({ ten: '', vai: moi.vai, luat: '' }); };
  return <section className="mkenh mtrang">
    <div className="khung cot rong">
      <h3>Skill: luật nạp cho agent</h3>
      <p className="mo nhoti">Skill bật được nối vào lời nhắc của agent ở mọi phim chạy sau đó. Tắt là agent không còn nhận luật đó.</p>
      {(Object.keys(VAI_SKILL) as VaiSkill[]).map(v => <div key={v}><h4>{VAI_SKILL[v]}</h4><div className="luoithe">
        {ds.filter(s => s.vai === v).map(s => <div key={s.ma} className={'thekenh theskill' + (s.bat ? '' : ' tat')}>
          <label className="hang"><input type="checkbox" checked={s.bat} onChange={e => luu(ds.map(x => (x.ma === s.ma ? { ...x, bat: e.target.checked } : x)), `${e.target.checked ? 'Bật' : 'Tắt'} skill "${s.ten}".`)} /> <b>{s.ten}</b> <small className="mo">{s.mo}</small></label>
          <ul>{s.luat.map((l, i) => <li key={i}>{l}</li>)}</ul></div>)}</div></div>)}
      <div className="themmoi"><h4>Thêm skill</h4>
      <div className="hang"><input type="text" value={moi.ten} onChange={e => datMoi({ ...moi, ten: e.target.value })} placeholder="Tên skill" maxLength={80} />
        <select value={moi.vai} onChange={e => datMoi({ ...moi, vai: e.target.value as VaiSkill })}>{Object.entries(VAI_SKILL).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
      <textarea rows={4} value={moi.luat} onChange={e => datMoi({ ...moi, luat: e.target.value })} placeholder="Mỗi dòng một luật, ví dụ: Câu kết là một việc người xem làm được trong 5 phút." />
      <button className="nut chinh" onClick={them}>Thêm skill</button></div>
    </div>
  </section>;
}
