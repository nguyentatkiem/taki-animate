'use client';
// Trang một phim 3D: việc nên làm tiếp nằm trên cùng, hình ở giữa, mọi thứ để sửa nằm trong các ngăn bên phải.
import { useState } from 'react';
import { BUOC_3D, quaCong3D, TIEU_CHI_3D } from '@/lib/phim-3d';
import { TEN_CHAT3 } from '@/lib/ba-chieu/ten';
import { NHOM_KH } from '@/lib/khoa-hoc-nhom';
import { TEN_DANG, THE_LOAI, theLoaiCua } from '@/lib/the-loai-3d';
import { Chat, HoiXoa, mau, Menu, nghin, phutGiay, type ChiTiet } from './Phim3DChung';

export default function Phim3DChiTiet({ ct, ban, nhom, lenh, ve, moDung, tiepPhan, xoa }: { ct: ChiTiet; ban: boolean; nhom: string; lenh: (viec: string, b?: unknown) => Promise<boolean>; ve: () => void; moDung: () => void; tiepPhan: () => void; xoa: () => void }) {
  const { d, anh } = ct, [kb, datKb] = useState<string | null>(null), [gopY, datGopY] = useState(''), [ban2, datBan2] = useState<'nhanh' | 'da'>(d.mp4DA ? 'da' : 'nhanh');
  const chay = ct.dangChay, kh = d.kieu === 'khoahoc', dat = quaCong3D(d), n = NHOM_KH[nhom], tl = THE_LOAI[theLoaiCua(d)], dang = d.dang ?? (d.kieu === 'dautron' ? 'tron' : 'nguoi'), canSua = [...(d.loiMay ?? []), ...(d.loiCham ?? [])], khoa = ban || chay;
  const lyDoDA = !ct.dienAnh ? '' : !ct.dienAnh.blender ? 'máy này chưa có Blender' : ct.dienAnh.thieu.length ? `kho điện ảnh chưa có ${ct.dienAnh.thieu.join(', ')}` : '';
  const da = d.mp4DA && (ban2 === 'da' || !d.mp4), tep = da ? d.mp4DA : d.mp4, nhap = da ? d.nhapDA : d.nhap;
  const ttBuoc = (i: number) => (d.tt === 'xong' || i < d.buoc || (d.tt === 'cho' && i <= d.buoc) ? 'xong' : i === d.buoc ? (chay ? 'chay' : d.tt === 'loi' ? 'loi' : '') : '');

  return <div className="k3phim" style={mau(n?.mau ?? tl.mau)}>
    <div className="k3dau"><button type="button" className="nut" onClick={ve}>‹ Tất cả phim</button><h2>{d.ten}</h2>
      <Menu nhan="Việc khác">{anh.length ? <button type="button" disabled={chay} onClick={moDung}>Mở ở màn Dựng phim</button> : null}{kh ? null : <button type="button" disabled={chay} onClick={tiepPhan}>Viết phần tiếp</button>}{d.mp4 ? <a href={`/api/xuat?tep=${d.mp4}&tai=1`}>Tải bản nhanh</a> : null}{d.mp4DA ? <a href={`/api/xuat?tep=${d.mp4DA}&tai=1`}>Tải bản điện ảnh</a> : null}</Menu>
      <HoiXoa ten={d.ten} khoa={khoa} xoa={xoa} /></div>
    <p className="k3the"><span className="k3nhan">{n ? n.ten : tl.ten}</span>{d.dai ? <span>{phutGiay(d.dai)}</span> : null}{d.soCu ? <span>{d.soCu} cú máy</span> : null}<span>{d.luot ? `${d.luot} lượt AI, viết ${nghin(d.tok.ra)} token` : 'Chưa tốn token nào'}</span>{d.diem !== undefined ? <span className={'tem ' + (dat ? 'xanh' : 'cam')}>Kịch bản {d.diem}/100</span> : null}</p>

    <div className={'k3lam t-' + d.tt}>
      <ol className="k3buoc" aria-label="Các bước">{BUOC_3D.map((b, i) => <li key={b} className={'t-' + ttBuoc(i)} aria-current={i === d.buoc && chay ? 'step' : undefined}><span>{b}</span></li>)}</ol>
      <div className="k3viec"><p role="status" className={d.tt === 'loi' ? 'pdloi' : ''}>{d.chu}</p>
        {chay ? <button type="button" className="nut" onClick={() => lenh('dung')}>Dừng</button> : d.tt === 'loi' ? <button type="button" className="nut chinh to" disabled={ban} onClick={() => lenh('tiep')}>Chạy tiếp</button> : null}</div>
      {anh.length && !chay ? <div className="k3xuat">
        <button type="button" disabled={ban} className={d.mp4 || d.tt === 'loi' ? '' : 'chinh'} onClick={() => lenh('xuat')}><b>{d.mp4 ? 'Xuất lại bản nhanh' : dat ? 'Lồng tiếng và xuất' : 'Xuất bản nháp để xem'}</b><small>{dat ? 'Hoạt hình như ảnh bên dưới' : d.diem === undefined ? 'Kịch bản chưa chấm nên phim mang nhãn nháp' : 'Kịch bản dưới 85 điểm nên phim mang nhãn nháp'}</small></button>
        {ct.dienAnh ? <button type="button" disabled={ban || !!lyDoDA} onClick={() => lenh('dienAnh')}><b>{d.mp4DA ? 'Xuất lại bản điện ảnh' : 'Xuất bản điện ảnh'}</b><small>{lyDoDA ? `Chưa làm được: ${lyDoDA}` : 'Da, tóc, ánh sáng như phim 3D. Phim 26 giây mất khoảng 20 phút'}</small></button> : null}
      </div> : null}
    </div>

    <div className="k3hai"><div className="k3giua">
      {tep ? <div className={'cot k3video' + (d.kho === '9:16' ? ' doc' : '')}><video key={tep} controls preload="metadata" src={`/api/xuat?tep=${tep}`} /><div>
        {d.mp4 && d.mp4DA ? <div className="doan" role="group" aria-label="Bản phim"><button type="button" aria-pressed={!da} className={da ? '' : 'chon'} onClick={() => datBan2('nhanh')}>Bản nhanh</button><button type="button" aria-pressed={!!da} className={da ? 'chon' : ''} onClick={() => datBan2('da')}>Điện ảnh</button></div> : null}
        <b>{nhap ? 'Bản nháp, kịch bản chưa qua cổng 85' : 'Phim đã xuất'}</b><a className="nut chinh to" href={`/api/xuat?tep=${tep}&tai=1`}>Tải MP4</a>
        {d.caption ? <div className="k3cap"><b>Lời đăng</b><p>{d.caption}</p></div> : null}<small className="mo">Chưa đăng lên đâu cả.</small></div></div> : null}
      <h3>Các cảnh{anh.length ? <span className="mo">{anh.length}</span> : null}</h3>
      {anh.length ? <div className={'k3canh' + (d.kho === '9:16' ? ' doc' : '')}>{anh.map((x, i) => <figure key={i} title={x.loi}>{x.anh ? <img loading="lazy" alt={`Cảnh ${i + 1}: ${x.ten}`} src={`/api/phim-3d?id=${d.id}&anh=${x.anh}`} /> : <i>Chưa có hình</i>}<figcaption><b>{i + 1}</b> {x.loi}</figcaption></figure>)}</div> : <p className="mo">Hình các cảnh hiện ở đây khi kịch bản xong.</p>}
    </div>

    <aside className="k3ngan">
      {canSua.length ? <details name="k3ngan" open={!dat}><summary>Chỗ cần sửa<em className="cam">{canSua.length}</em></summary><div><ul>{canSua.map((x, i) => <li key={i}>{x}</li>)}</ul></div></details> : null}
      {d.kb ? <details name="k3ngan"><summary>Kịch bản</summary><div>
        <textarea rows={16} className="b3kb" readOnly={chay} value={kb ?? d.kb} onChange={e => datKb(e.target.value)} aria-label="Kịch bản" />
        {kb !== null && kb !== d.kb ? <div className="hang"><button type="button" className="nut chinh" disabled={khoa} onClick={async () => { if (await lenh('suaKB', { kb })) datKb(null); }}>Lưu và dựng lại</button><button type="button" className="nut" onClick={() => datKb(null)}>Thôi</button></div> : null}
        <small className="mo">Sửa tay ở đây không tốn token. {kh ? 'Sau dấu | là lệnh cho mô hình, N: là nhãn, S: là sự cố.' : 'Chữ trong ngoặc vuông là cú máy.'}</small></div></details> : null}
      {d.kb ? <details name="k3ngan"><summary>Nhờ AI viết lại</summary><div><textarea rows={3} value={gopY} onChange={e => datGopY(e.target.value)} placeholder="Ví dụ: đoạn giữa vui hơn" aria-label="Góp ý cho Biên kịch" /><button type="button" className="nut" disabled={khoa} onClick={async () => { if (await lenh('vietLai', { gopY })) datGopY(''); }}>Viết lại theo góp ý</button></div></details> : null}
      {anh.length ? <details name="k3ngan"><summary>Phong cách<em>{TEN_CHAT3[d.chat ?? 'hoathinh']}</em></summary><div>{kh ? null : <div className="k3giay" role="group" aria-label="Dáng nhân vật">{(['nguoi', 'tron'] as const).map(g => <button key={g} type="button" disabled={khoa} aria-pressed={dang === g} onClick={() => lenh('chat', { chat: d.chat ?? 'hoathinh', dang: g })}>{TEN_DANG[g].ten}</button>)}</div>}<Chat chon={d.chat ?? 'hoathinh'} khoa={khoa} doi={chat => lenh('chat', { chat })} /><small className="mo">Đổi phong cách không tốn token, lời và tiếng giữ nguyên. Đổi xong thì xuất lại.</small></div></details> : null}
      <details name="k3ngan"><summary>Điểm kịch bản<em className={d.diem === undefined ? '' : dat ? 'xanh' : 'cam'}>{d.diem === undefined ? 'Chưa chấm' : d.diem}</em></summary><div>{d.diem !== undefined ? Object.entries(TIEU_CHI_3D).map(([m, v]) => <small key={m} className="b3diem"><span>{v.ten}</span><b>{d.bang?.[m] ?? 0}/{v.toi}</b></small>) : d.kb ? <><small className="mo">Từ 85 điểm thì phim không còn nhãn nháp. Chấm tốn một lượt AI.</small><button type="button" className="nut" disabled={khoa} onClick={() => lenh('cham')}>Chấm kịch bản này</button></> : null}</div></details>
      {d.kiem?.length ? <details name="k3ngan"><summary>Kiểm lại kiến thức<em className={d.nguon ? (d.nguon.every(x => x.ket === 'dung') ? 'xanh' : 'cam') : 'cam'}>{d.nguon ? `${d.nguon.filter(x => x.ket === 'dung').length}/${d.nguon.length} có nguồn` : `${d.kiem.length} ý`}</em></summary><div>
        {d.nguon ? <ul className="b3nguon">{d.nguon.map((x, i) => <li key={i} className={'k-' + x.ket}><b>{x.ket === 'dung' ? 'Có nguồn' : x.ket === 'sai' ? 'Nguồn nói khác' : 'Chưa có nguồn'}</b> {x.y}<small>{x.vi}</small>{x.nguon.map(g => <a key={g.url} href={g.url} target="_blank" rel="noreferrer">{g.ten}</a>)}</li>)}</ul> : <ul>{d.kiem.map((x, i) => <li key={i}>{x}</li>)}</ul>}
        <button type="button" className="nut" disabled={khoa} onClick={() => lenh('kiem')}>{d.nguon ? 'Tra nguồn lại' : 'Tra nguồn các ý này'}</button>
        <small className="mo">{d.nguon ? 'Máy đọc trang web rồi đối chiếu. Ý màu đỏ thì bạn sửa lời hoặc tự kiểm.' : 'AI có thể sai kiến thức. Tra nguồn tốn một lượt AI.'}</small></div></details> : null}
      {d.soatHinh ? <details name="k3ngan"><summary>Máy soát hình<em className={d.soatHinh.loi.length ? 'cam' : 'xanh'}>{d.soatHinh.loi.length ? `${d.soatHinh.loi.length} chỗ` : 'Ổn cả'}</em></summary><div><small className="mo">Đã xem {d.soatHinh.cu} cú máy, tự đổi góc {d.soatHinh.doi} cú, làm mờ món che {d.soatHinh.mo} cú. Không tốn token.</small>{d.soatHinh.loi.length ? <ul>{d.soatHinh.loi.map((x, i) => <li key={i}>Giây {Math.round(x.giay)}: {x.loi}</li>)}</ul> : null}</div></details> : null}
      {d.nhacHinh?.length ? <details name="k3ngan"><summary>Gợi ý cho hình<em className="cam">{d.nhacHinh.length} gợi ý</em></summary><div><small className="mo">Máy tự soát, không tốn token. Không chặn xuất phim và không trừ điểm.</small><ul>{d.nhacHinh.map((x, i) => <li key={i}>{x}</li>)}</ul></div></details> : null}
      <details name="k3ngan"><summary>Nhật ký</summary><div>{[...d.nhatKy].reverse().map((x, i) => <small key={i} className="mo b3nk">{new Date(x.luc).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} {x.chu}</small>)}</div></details>
    </aside></div>
  </div>;
}
