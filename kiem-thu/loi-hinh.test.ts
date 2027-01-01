import { describe, expect, it } from 'vitest';
import { docKichBanKH, dongGio } from '../lib/khoa-hoc';
import { MAU_KH } from '../lib/khoa-hoc-mau';
import { nhacHinhKH } from '../lib/loi-hinh';
import { lyDoMatDiem } from '../lib/phim-3d';

const V = 'NỀN: bien\nVẬT bi | cau | -2,0 | viên bi sắt\nVẬT tau | tau | 1.5,0 | tàu thép\nVẬT khoi | hop | 0,0 | khối thép đặc';
const doc = (dan: string, vat = V) => docKichBanKH(`TÊN: x\n${vat}\n${dan}`, 4), lenh = (k: ReturnType<typeof doc>) => k.canh.flatMap(c => (c.kh as { lenh: string[] }[]).map(e => e.lenh));
describe('lời nói gì hình làm nấy', () => {
  it('nói chìm mà quên lệnh thì máy cho chìm, nói nổi lại thì đưa lên', () => {
    expect(lenh(doc('dan: Bi nặng hơn nước, nên bi chìm. | luc bi xuong 1\ndan: Hết chỗ chiếm, tàu chìm. | luc tau xuong 1\ndan: Bơm hết nước ra, tàu nổi lại. | soi tau')).map(x => x.at(-1))).toEqual(['di bi 0,-3.2', 'di tau 0,-3.2', 'di tau 0,3.2']);
    expect(lenh(doc('dan: Viên bi sắt bé tí, thả xuống là chìm. | roi bi'))[0]).toContain('di bi 0,-3.2');
  });
  it('đã có lệnh hoặc đã chìm rồi thì không thêm', () => { expect(lenh(doc('dan: Bi chìm. | di bi 0,-3.5\ndan: Thế là bi vẫn chìm. | soi bi'))).toEqual([['di bi 0,-3.5'], ['soi bi']]); });
  it('câu hỏi, câu giả định, phủ định, hay không rõ món nào thì để yên', () => {
    for (const l of ['Sao viên bi lại chìm nghỉm?', 'Vậy tàu phải chìm.', 'Tàu không chìm.', 'Nếu nước tràn vào thì tàu chìm.', 'Ta nghĩ đơn giản, vật nặng thì chìm.', 'Mà tàu thép nghìn tấn vẫn nổi.']) expect(lenh(doc(`dan: ${l} | soi bi`))[0], l).toEqual(['soi bi']);
    expect(lenh(doc('dan: Bi chìm. | soi bi', V.replace('bien', 'ban')))[0]).toEqual(['soi bi']);
  });
  it('chìm thêm một chút chỉ là lún, và lệnh di xuống có sẵn thì tôn trọng', () => { expect(lenh(doc('dan: Chở thêm hàng, tàu chìm sâu thêm một chút. | soi tau'))[0]).toEqual(['soi tau', 'di tau 0,-0.5']); expect(lenh(doc('dan: Tàu chìm. | di tau 0,-0.9'))[0]).toEqual(['di tau 0,-0.9']); });
  it('nghiêng rồi đứng thẳng lại', () => { expect(lenh(doc('dan: Gió lớn, tàu nghiêng. | rung tau\ndan: Trọng tâm thấp, tàu nghiêng rồi tự đứng thẳng lại. | soi tau'))).toEqual([['rung tau', 'xoay tau -20'], ['soi tau', 'xoay tau 0']]); });
  it('chỗ không chắc thì chỉ nhắc', () => { expect(nhacHinhKH(doc('dan: Viên bi sắt rơi xuống. | soi bi')).join()).toContain('rơi xuống'); expect(nhacHinhKH(doc('dan: Viên bi sắt rơi xuống. | roi bi'))).toEqual([]); });
  it('phim dài không người, đứng một cảnh thì nhắc; có người, đổi nền thì thôi', () => {
    const c = 'dan: Con tàu này cứ nằm yên ở đó mãi từ sáng tới chiều. | soi tau', n = nhacHinhKH(doc(Array(24).fill(c).join('\n'))).join(); expect(n).toContain('không có người nào'); expect(n).toContain('một khung cảnh kéo dài');
    const ng = 'dan: Bạn đứng nhìn con tàu ấy mà thấy lạ lùng lắm. | nen troi; cam ng ngac\ndan: Rồi bạn quay về chỗ cũ xem tiếp cho rõ hơn. | nen bien; soi tau'; expect(nhacHinhKH(doc(Array(12).fill(ng).join('\n'), `${V}\nVẬT ng | nguoi | 0,0`))).toEqual([]);
  });
  it('mười mẫu sẵn không bị máy thêm lệnh bừa', () => { for (const m of MAU_KH) { const them = lenh(docKichBanKH(m.kb, 4)).flat().filter(l => /^(di|xoay) /.test(l) && !m.kb.includes(l)); expect(them, m.ten).toEqual([]); } });
});
describe('người hiện ra kịp cú cắt', () => { it('câu có nét mặt thì người hiện trước lúc cắt, khỏi quay vào chỗ trống', () => { const { viec, doan } = dongGio(doc('dan: Tàu đây. | soi tau\ndan: Lạ quá. | soi tau; hien ng; cam ng ngac', `${V}\nVẬT ng | nguoi | 0,0`)); expect(viec.find(v => v.v === 'hien')!.t).toBeLessThan(doan[1].bd); }); });
describe('giữ điểm khi chỉ sửa hình', () => {
  const kb = `TÊN: x\n${V}\n${Array.from({ length: 12 }, (_, i) => `dan: Câu số ${i} nói về tàu. | soi tau${i === 3 ? ' | S: HỎNG' : ''}`).join('\n')}`, mat = (m: string) => lyDoMatDiem(kb, m, 'khoahoc', 60);
  it('đổi lệnh vài câu, đổi dòng khai món thì giữ', () => { expect(mat(kb.replace('| soi tau', '| rung tau'))).toBe(''); expect(mat(kb.replace('-2,0', '-1,0'))).toBe(''); });
  it('đổi lời, đổi nhãn thì mất', () => { expect(mat(kb.replace('Câu số 1 ', 'Câu một '))).toBe('Lời đã đổi'); expect(mat(kb.replace('HỎNG', 'VỠ'))).toBe('Lời đã đổi'); });
  it('đổi hình quá nhiều hoặc sinh lỗi mới thì cũng mất, khỏi lách cổng', () => { expect(mat(kb.replaceAll('soi tau', 'rung tau'))).toContain('12 trên 12'); expect(mat(kb.replace('| soi tau', '| soi khongco'))).toContain('lỗi mới'); });
  it('phim đời thường vẫn như cũ', () => { expect(lyDoMatDiem('dan: [can] Xin chào', 'dan: [xa] Xin chào', 'doithuong', 60)).toBe(''); expect(lyDoMatDiem('dan: [can] Xin chào', 'dan: [can] Chào', 'doithuong', 60)).toBe('Lời đã đổi'); });
});
