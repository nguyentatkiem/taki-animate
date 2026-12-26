import type { HinhDong } from './but';

/** Mẫu tự vẽ. Tọa độ tương đối để giữ chữ trong vùng an toàn cả khi đổi khổ. */
export const KENH_HD: Record<string, HinhDong> = {
  hosoban: {
    ten: 'Hồ sơ dưới đèn bàn', goc: 'V02', nhom: 'Dẫn chứng', dai: 9, nen: '#51372B',
    mo: 'Một tờ hồ sơ trượt lên bàn. Bút đánh dấu từng dòng rồi khoanh kết luận.',
    o: 'Dòng đầu là tên hồ sơ, sau đó là 2 đến 4 dữ kiện ngắn', so: [3, 5],
    vd: [{ t: 'Đối chiếu hồ sơ' }, { t: 'Ngày tiếp nhận' }, { t: 'Chứng từ gốc' }, { t: 'Thiếu chữ ký' }],
    ve(k) {
      for (let y = k.T; y < k.B; y += 9) k.d([[k.L, y], [k.R, y + 2]], '#634635', .65);
      const w = Math.min(132, k.rong - 10), x = -w / 2;
      k.g(() => {
        k.r(x + 2, -42, w, 90, 1, '#251A1866');
        k.r(x, -45, w, 90, 1, '#FFFAEC');
        k.r(x + 7, -49, 7, 16, 3, undefined, '#8A9BA7', 1.2);
        k.s(k.m(0), 0, -26, 8, { rong: w - 18, mau: '#66351F', giua: true, dam: 900 });
        k.d([[x + 7, -18], [-x - 7, -18]], '#AB8062');
        k.M.slice(1).forEach((m, i) => {
          const y = -9 + 49 * i / (k.so - 1), p = k.e(k.D * (.19 + .56 * i / (k.so - 1)), .65);
          k.r(x + 8, y - 3, (w - 16) * p, 7, 1, '#FFE27A');
          k.s(m.t, x + 10, y, 5.7, { mau: '#292522', rong: w - 20, can: 'left', giua: true });
          if (i === k.so - 2) k.g(() => k.el(0, y, w / 2 - 5, 6.8, undefined, '#BB3932', 1.1, -.02), { a: k.e(k.D * .8) });
        });
      }, { x: 50, y: 50 + (1 - k.e(0, .65)) * 110, q: -.045 + .035 * k.t / k.D });
    },
  },
  bucsang: {
    ten: 'Sân khấu con số', goc: 'V03', nhom: 'Con số', dai: 7, nen: '#100F18',
    mo: 'Ba luồng sáng mở dần, số liệu tiến về phía máy quay.', o: 'Một mục, t là nhãn, v là số', so: [1, 1], vd: [{ t: 'Hồ sơ còn thiếu', v: '12' }],
    ve(k) {
      const c = k.c;
      for (const x of [16, 50, 84]) {
        k.g(() => {
          const g = c.createLinearGradient(x, k.T, x, 88);
          g.addColorStop(0, '#FFDB8D88'); g.addColorStop(1, '#FFDB8D08');
          c.beginPath(); c.moveTo(x - 2, k.T); c.lineTo(x + 2, k.T); c.lineTo(x + 22, 88); c.lineTo(x - 22, 88); k.to(g);
          k.el(x, 88, 21, 4, '#FFCA6944');
        }, { a: k.e(.006 * x, .7) });
      }
      k.g(() => {
        k.s(k.v(0), 0, -7, 29, { dam: 900, giua: true, rong: 92, mau: '#FFD480' });
        k.s(k.m(0), 0, 16, 7, { giua: true, rong: 93, dong: 2 });
      }, { x: 50, y: 47, s: .8 + .2 * k.e(.5, k.D * .7), a: k.e(.4) });
    },
  },
  sotaysoi: {
    ten: 'Sổ tay hai giả thuyết', goc: 'V04', nhom: 'Dẫn chứng', dai: 8, nen: '#E6C89E',
    mo: 'Hai trang mở lần lượt, kính lúp dò từ giả thuyết sang bằng chứng.', o: 'Hai mục, t là tiêu đề, v là ghi chú', so: [2, 2],
    vd: [{ t: 'Dự đoán', v: 'Tăng đều' }, { t: 'Kiểm tra', v: 'Chỉ một kỳ' }],
    ve(k) {
      const w = Math.min(76, k.rong / 2 - 3);
      for (const i of [0, 1]) {
        k.g(() => {
          k.r(1, -37, w, 78, 3, '#62422E'); k.r(0, -39, w, 77, 3, '#FFFDF5');
          for (let j = 0; j < 6; j++) k.d([[4, -3 + j * 7], [w - 4, -3 + j * 7]], '#BDD3E6', .5);
          k.s(k.m(i), w / 2, -20, 7, { mau: '#162F42', rong: w - 7, dong: 2, giua: true });
          k.s(k.v(i), w / 2, 3, 6, { mau: i ? '#B63530' : '#126959', rong: w - 6, dong: 2, giua: true });
        }, { x: 50 + (i ? 0 : -w), y: 50, sx: i ? k.e(.4, .7) : 1 });
      }
      const x = 50 + w * (k.e(.36 * k.D, .29 * k.D) - .5);
      k.d([[x + 8, 62], [x + 19, 75]], '#593725', 5);
      k.o(x, 53, 14, '#91E2FF25', '#24374C', 2);
    },
  },
  vutruot: {
    ten: 'Vệt tốc độ và vật bật lên', goc: 'V05', nhom: 'Vật thể', dai: 5, nen: '#A93827',
    mo: 'Các tia lao về tâm, vật xoay bật lên rồi nhường chỗ cho nhãn.', o: 'Một mục là tên vật hoặc chiêu', so: [1, 1], vd: [{ t: 'Vòng quay cuối' }],
    ve(k) {
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI / 18 + .12 * k.t, r = 19 + 12 * ((i / 7 + k.t * .8) % 1);
        k.g(() => k.d([[r, 0], [190, -13], [190, 7]], '#FFD360', 0, { kin: true, f: i % 2 ? '#F9902F' : '#FFCD4D' }), { x: 50, y: 45, q: a });
      }
      k.g(() => {
        k.o(0, 0, 28, '#172B4D', '#FFF4CB', 2);
        for (let i = 0; i < 3; i++) k.g(() => k.d([[1, -4], [9, -23], [19, -12], [11, 0]], '#172B4D', 1, { kin: true, f: '#67E7D5' }), { q: i * 2 * Math.PI / 3 });
        k.o(0, 0, 8, '#FFBC44', '#FFF', 2);
      }, { x: 50, y: 42, q: 7 * k.e(0, k.D * .7) + k.t * .4, s: k.n(.07, .65) });
      k.g(() => { k.r(3, 74, 94, 17, 3, '#172B4D'); k.s(k.m(0), 50, 82, 8, { rong: 86, giua: true }); }, { a: k.e(.7) });
    },
  },
  thamdo: {
    ten: 'Tàu dò theo độ sâu', goc: 'V06', nhom: 'Khoa học', dai: 7, nen: '#042040',
    mo: 'Tàu khảo sát lặn theo thước đo dọc, từng tầng nước tối dần.', o: 'Từ 2 đến 4 mốc, t là tầng, v là độ sâu', so: [2, 4],
    vd: [{ t: 'Mặt nước', v: '0 m' }, { t: 'Chạng vạng', v: '200 m' }, { t: 'Vùng tối', v: '1.000 m' }],
    ve(k) {
      const c = k.c, g = c.createLinearGradient(0, k.T, 0, k.B);
      g.addColorStop(0, '#23CBE5'); g.addColorStop(.45, '#075989'); g.addColorStop(1, '#020D25');
      k.r(k.L, k.T, k.rong, k.cao, 0, g);
      const p = k.e(.25, k.D * .85), y = 10 + p * 78;
      k.d([[38, 10], [38, 88]], '#AEDCEB', .6);
      for (let i = 0; i <= 24; i++) k.d([[35, 10 + 3.25 * i], [38, 10 + 3.25 * i]], '#AEDCEB', .6);
      k.M.forEach((m, i) => {
        const h = 10 + i * 78 / (k.so - 1);
        k.o(38, h, 1.7, h <= y ? '#FFDE67' : '#F8FFFF');
        k.r(1, h - 5, 32, 10, 2, '#042040'); k.s(m.v ?? '', 17, h, 5, { rong: 30, giua: true });
        k.s(m.t, 76, h, 5.5, { rong: 43, dong: 2, giua: true });
      });
      for (let i = 0; i < 10; i++) {
        const t = (i * .13 + k.t * .65) % 1;
        k.o(48 + Math.sin(i * 12 + t * 4) * 3, y - 8 - t * 29, .8 * (1 - t), '#BBEFFF');
      }
      k.g(() => {
        k.d([[-2, 6], [-10, 44], [10, 44], [2, 6]], '#FFF', 0, { f: '#D8FAFF44', kin: true });
        k.r(-5, -9, 10, 17, 5, '#FFBA43', '#142B49', .8); k.r(-6, -4, 12, 7, 2, '#FFF');
        k.o(0, 0, 2.8, '#287B9C', '#142B49', .9);
      }, { x: 48, y });
    },
  },
};
