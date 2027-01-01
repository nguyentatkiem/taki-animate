/** Bối cảnh 2D gần nhất với bối cảnh 3D, để âm nền và các màn khác của app vẫn hiểu cảnh. */
const DOI2: Record<string, string> = { phongtap: 'phonghop', phongkhach: 'nha', phongngu: 'nha', quan: 'cafe', baixe: 'pho', truong: 'pho', lang: 'que', cauc: 'song', livestream: 'studio', sieuthi: 'shop', xuongmay: 'xuong', nganhang: 'vanphong', benhvien: 'phongkham', phongtro: 'nha', tiemtoc: 'shop', viahe: 'pho', congvien: 'que', benxe: 'pho', tieccuoi: 'sankhau', nhatranh: 'que', gieng: 'que', choxua: 'cho', giacmo: 'nui', vutru: 'quydao' };
export const bc2Cua = (k: string) => DOI2[k] ?? k;
