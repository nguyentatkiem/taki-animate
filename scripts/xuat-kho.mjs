// Rút kho hình, phong cách, diễn viên và phim mẫu từ mã bản xem trước giao diện ra lib/kho.json
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
const goc=path.resolve(import.meta.dirname,'../../src'),doc=f=>fs.readFileSync(path.join(goc,f),'utf8');
const them=doc('6-them.js'),dau=them.slice(them.indexOf('/* --- 36'),them.indexOf('/* --- nhân vật có khớp động')).replace(/^Object\.assign\(TENGOI.*$/m,'');
const dong=them.split('\n').filter(l=>l.startsWith('PHIM[')).join('\n');
const d3=doc('3-dung.js').split('\n').filter(l=>/^const (CAM|CHUYEN|MAUCANH)\b/.test(l)).join('\n');
const ma=doc('2-ve.js')+'\n'+d3+'\n'+dau+'\n'+dong+`
;KQ={BC,DVAT,NHOMDV,GOI,DV,PHIM,MAT,TENMAT,TENTAY,TENTOC,TENPK,PK,CAM,CHUYEN,MAUCANH,TOC:Object.fromEntries(Object.entries(TOC).map(([k,f])=>[k,f('{T}')]))}`;
const ctx={KQ:null,document:{},window:{}};vm.createContext(ctx);vm.runInContext(ma,ctx);
const K=ctx.KQ,kho={
 boiCanh:Object.fromEntries(Object.entries(K.BC).map(([k,v])=>[k,{ten:v[0],ve:v[1]}])),
 doVat:Object.fromEntries(Object.entries(K.DVAT).map(([k,v])=>[k,{ten:v[0],ve:v[1],diem:v[2],nhom:K.NHOMDV[k]}])),
 goi:K.GOI,dienVien:K.DV,netMat:K.MAT,tenNetMat:K.TENMAT,tenTay:K.TENTAY,tenToc:K.TENTOC,tenPhuKien:K.TENPK,phuKien:K.PK,toc:K.TOC,mayQuay:K.CAM,chuyenCanh:K.CHUYEN,mauCanh:K.MAUCANH};
fs.writeFileSync(path.resolve(import.meta.dirname,'../lib/kho.json'),JSON.stringify(kho));
const phim={phienBan:1,ten:'Vì sao bán 100 đơn mỗi ngày vẫn không có lãi',kho:'16:9',goi:'vien',dienVien:K.DV,canh:K.PHIM};
fs.mkdirSync(path.resolve(import.meta.dirname,'../du-lieu/phim'),{recursive:true});
fs.writeFileSync(path.resolve(import.meta.dirname,'../du-lieu/phim/phim-mau.json'),JSON.stringify(phim,null,1));
console.log(Object.keys(kho.doVat).length,'đồ vật',Object.keys(kho.boiCanh).length,'nền',kho.goi.length,'gói',kho.dienVien.length,'diễn viên',phim.canh.length,'cảnh');
