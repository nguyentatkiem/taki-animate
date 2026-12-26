// Lô K1 (16/12/2026): 12 bối cảnh vẽ tay thêm vào kho, cho phim lịch sử, thiên nhiên và các ngành khách hay gặp (phòng khám, quán, xưởng).
// Hệ toạ độ 320 x 180, mặt đất từ y 135; khoảng giữa x 110 đến 210 để trống cho nhân vật. Màu chỉ dùng biến phong cách.
const NEN = (t = 't1') => `<rect class="ko" x="0" y="0" width="320" height="180" style="fill:var(--${t})"/>`;
const DAT = (y = 135) => `<rect x="-5" y="${y}" width="330" height="${185 - y}" style="fill:var(--dat)"/>`;
export const BOI_CANH_THEM: Record<string, { ten: string; ve: string }> = {
  song: { ten: 'Bến sông có thuyền', ve: NEN() + `<circle class="ko" cx="262" cy="34" r="14" style="fill:var(--sang)"/><path d="M-5 96q50-22 100-6q60-24 120-2q50-20 110 0v20H-5Z" style="fill:var(--n2)"/>
<rect class="ko" x="-5" y="104" width="330" height="40" style="fill:var(--t2)"/><path d="M10 118q14-5 28 0M70 128q14-5 28 0M220 116q14-5 28 0M262 130q14-5 28 0" fill="none"/>
<path d="M18 112h74l-10 14H28Z" style="fill:var(--go)"/><path d="M52 112V78M52 80l24 28H52Z" style="fill:var(--sang)"/><path d="M236 120h62l-8 11h-46Z" style="fill:var(--go)"/><path d="M246 120q12-14 30 0" style="fill:var(--n1)"/>` + DAT(140) + `<path d="M300 140v-40M292 104q8-16 16 0" style="fill:var(--n2)"/><rect x="2" y="134" width="40" height="6" style="fill:var(--go)"/>` },
  bien: { ten: 'Bờ biển', ve: NEN() + `<circle class="ko" cx="70" cy="40" r="16" style="fill:var(--sang)"/><rect class="ko" x="-5" y="88" width="330" height="50" style="fill:var(--t2)"/>
<path d="M-5 100q20-6 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none"/><path d="M-5 118q20-6 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none"/>
<path d="M232 84h40l-6 8h-28Z" style="fill:var(--go)"/><path d="M252 84V60l14 22Z" style="fill:var(--n1)"/>` + DAT(136) + `<path d="M28 136q6-40 2-62M30 76q-18-6-26 6M30 76q18-8 28 4M30 76q-6-16-18-18M30 76q10-14 22-14" fill="none" style="stroke-width:3px"/><circle cx="286" cy="150" r="6" style="fill:var(--n1)"/><path d="M264 160q6-10 12 0" style="fill:var(--sang)"/>` },
  rung: { ten: 'Rừng cây', ve: NEN() + `<rect class="ko" x="-5" y="70" width="330" height="70" style="fill:var(--t2)"/>
<path d="M0 135l30-80 30 80Z" style="fill:var(--n2)"/><path d="M44 135l26-64 26 64Z" style="fill:var(--n1)"/><path d="M226 135l28-74 28 74Z" style="fill:var(--n1)"/><path d="M270 135l26-90 28 90Z" style="fill:var(--n2)"/>
<rect x="26" y="120" width="8" height="16" style="fill:var(--go)"/><rect x="250" y="120" width="8" height="16" style="fill:var(--go)"/>` + DAT() + `<circle cx="100" cy="146" r="5" style="fill:var(--sang)"/><circle cx="214" cy="152" r="4" style="fill:var(--sang)"/><path d="M84 160q8-12 16 0M232 164q8-12 16 0" style="fill:var(--n2)"/>` },
  nui: { ten: 'Núi đồi', ve: NEN() + `<circle class="ko" cx="160" cy="34" r="13" style="fill:var(--sang)"/><path d="M-10 135L60 40l50 60 40-40 50 50 50-70 90 95Z" style="fill:var(--n2)"/>
<path d="M60 40l-12 16h24ZM250 30l-14 18h28Z" style="fill:var(--sang)"/><path d="M-5 135q80-30 160-4q80-26 170 0Z" style="fill:var(--t2)"/>` + DAT() + `<path d="M20 135v-18M14 122l6-10 6 10M290 135v-18M284 122l6-10 6 10" style="fill:var(--n1)"/><path d="M60 150q40 6 80 0" fill="none"/>` },
  ruong: { ten: 'Ruộng lúa', ve: NEN() + `<circle class="ko" cx="56" cy="34" r="14" style="fill:var(--sang)"/><path d="M-5 104q80-26 160 0q80-24 170 0v10H-5Z" style="fill:var(--n2)"/>
<rect class="ko" x="-5" y="110" width="330" height="30" style="fill:var(--t2)"/><path d="M10 126v-10M20 126v-12M30 126v-10M240 126v-10M250 126v-12M260 126v-10M290 128v-12M300 128v-10" fill="none" style="stroke-width:2px"/>
<path d="M262 92l18-12 18 12Z" style="fill:var(--n1)"/><rect x="266" y="92" width="28" height="16" style="fill:var(--go)"/>` + DAT(138) + `<path d="M-5 150h330" fill="none"/><path d="M30 146q10-8 20 0" style="fill:var(--n1)"/>` },
  thanhco: { ten: 'Cổng thành cổ', ve: NEN() + `<rect x="-5" y="60" width="104" height="78" style="fill:var(--t2)"/><rect x="221" y="60" width="104" height="78" style="fill:var(--t2)"/>
<path d="M-5 60h12v-8h12v8h12v-8h12v8h12v-8h12v8h12v-8h12v8h11M221 60h12v-8h12v8h12v-8h12v8h12v-8h12v8h12v-8h12v8h11" fill="none"/><path d="M240 138v-36q20-24 40 0v36Z" style="fill:var(--go)"/>
<rect x="6" y="20" width="80" height="40" style="fill:var(--n1)"/><path d="M0 22l46-18 46 18Z" style="fill:var(--n2)"/><rect x="20" y="86" width="14" height="18" style="fill:var(--go)"/><rect x="60" y="86" width="14" height="18" style="fill:var(--go)"/><path d="M290 60V30l16 8-16 8" style="fill:var(--n1)"/>` + DAT() },
  cungdien: { ten: 'Cung điện', ve: NEN('t2') + `<rect class="ko" x="0" y="0" width="320" height="22" style="fill:var(--n2)"/><path d="M0 22h320l-14 10H14Z" style="fill:var(--n1)"/>
<rect x="18" y="32" width="14" height="104" style="fill:var(--n1)"/><rect x="288" y="32" width="14" height="104" style="fill:var(--n1)"/><rect x="72" y="32" width="12" height="104" style="fill:var(--n1)"/><rect x="236" y="32" width="12" height="104" style="fill:var(--n1)"/>
<rect x="124" y="40" width="72" height="22" style="fill:var(--sang)"/><path d="M134 51h52" fill="none"/><rect x="40" y="62" width="20" height="40" rx="10" style="fill:var(--sang)"/><rect x="260" y="62" width="20" height="40" rx="10" style="fill:var(--sang)"/>` + DAT() + `<path d="M120 135h80v6h-80Z" style="fill:var(--n1)"/><path d="M96 150h128" fill="none"/>` },
  xuong: { ten: 'Xưởng sản xuất', ve: NEN('t2') + `<path d="M0 0h320v18H0Z" style="fill:var(--n2)"/><path d="M0 18l40 20 40-20 40 20 40-20 40 20 40-20 40 20 40-20" fill="none"/>
<rect x="8" y="66" width="90" height="38" style="fill:var(--n2)"/><rect x="18" y="74" width="22" height="16" style="fill:var(--sang)"/><circle cx="72" cy="84" r="12" style="fill:var(--n1)"/><path d="M72 76v16M64 84h16" fill="none"/>
<rect x="-5" y="104" width="120" height="10" style="fill:var(--go)"/><rect x="222" y="96" width="98" height="10" style="fill:var(--go)"/><rect x="232" y="76" width="20" height="20" style="fill:var(--n1)"/><rect x="258" y="80" width="20" height="16" style="fill:var(--n1)"/><rect x="284" y="72" width="20" height="24" style="fill:var(--n1)"/><rect x="226" y="106" width="6" height="30" style="fill:var(--go)"/><rect x="306" y="106" width="6" height="30" style="fill:var(--go)"/>` + DAT() },
  phongkham: { ten: 'Phòng khám', ve: NEN() + `<rect class="ko" x="0" y="96" width="320" height="40" style="fill:var(--t2)"/>
<rect x="20" y="24" width="70" height="50" rx="3" style="fill:var(--sang)"/><path d="M48 38h14v8h8v14h-8v8H48v-8h-8V46h8Z" style="fill:var(--n1)"/>
<rect x="226" y="102" width="88" height="12" rx="3" style="fill:var(--sang)"/><rect x="230" y="114" width="6" height="22" style="fill:var(--go)"/><rect x="304" y="114" width="6" height="22" style="fill:var(--go)"/><rect x="226" y="94" width="22" height="8" rx="3" style="fill:var(--t1)"/>
<rect x="250" y="24" width="50" height="58" rx="3" style="fill:var(--t2)"/><path d="M256 40h38M256 52h38M256 64h26" fill="none"/><rect x="40" y="96" width="34" height="40" style="fill:var(--n2)"/>` + DAT() },
  cafe: { ten: 'Quán cà phê', ve: NEN() + `<rect class="ko" x="0" y="88" width="320" height="48" style="fill:var(--t2)"/>
<rect x="14" y="20" width="96" height="40" rx="4" style="fill:var(--n2)"/><path d="M26 34h40M26 44h60M26 52h30" fill="none"/><path d="M236 20h60v26h-60Z" style="fill:var(--sang)"/><path d="M250 46v12M282 46v12" fill="none"/>
<rect x="-5" y="98" width="104" height="10" style="fill:var(--go)"/><rect x="4" y="108" width="86" height="28" style="fill:var(--n1)"/><rect x="22" y="84" width="10" height="14" rx="2" style="fill:var(--sang)"/><rect x="58" y="86" width="16" height="12" style="fill:var(--n2)"/>
<ellipse cx="272" cy="112" rx="26" ry="5" style="fill:var(--go)"/><rect x="269" y="112" width="6" height="24" style="fill:var(--go)"/><rect x="262" y="102" width="8" height="10" rx="2" style="fill:var(--sang)"/>` + DAT() },
  bep: { ten: 'Bếp nhà hàng', ve: NEN('t2') + `<rect class="ko" x="0" y="0" width="320" height="60" style="fill:var(--t1)"/><path d="M0 60h320" fill="none"/>
<rect x="10" y="16" width="90" height="30" style="fill:var(--n2)"/><path d="M14 46v6M96 46v6" fill="none"/><path d="M230 26h80M240 26v10M262 26v14M286 26v10" fill="none"/><circle cx="240" cy="40" r="5" style="fill:var(--sang)"/><circle cx="286" cy="40" r="5" style="fill:var(--sang)"/>
<rect x="-5" y="98" width="115" height="38" style="fill:var(--sang)"/><rect x="-5" y="94" width="115" height="6" style="fill:var(--n1)"/><ellipse cx="30" cy="88" rx="18" ry="6" style="fill:var(--n2)"/><rect x="62" y="78" width="26" height="16" style="fill:var(--n2)"/>
<rect x="220" y="96" width="100" height="40" style="fill:var(--n1)"/><path d="M230 110h80M230 122h80" fill="none"/>` + DAT() },
  phonghop: { ten: 'Phòng họp', ve: NEN() + `<rect class="ko" x="0" y="96" width="320" height="40" style="fill:var(--t2)"/>
<rect x="104" y="14" width="112" height="56" rx="3" style="fill:var(--sang)"/><path d="M118 58l20-16 16 10 24-22 22 14" fill="none" style="stroke-width:3px"/><rect x="156" y="70" width="8" height="10" style="fill:var(--n2)"/>
<rect x="14" y="20" width="56" height="70" style="fill:var(--n2)"/><path d="M42 20v70M14 55h56" fill="none"/><rect x="250" y="24" width="56" height="42" rx="3" style="fill:var(--t2)"/><path d="M258 36h40M258 46h40M258 56h26" fill="none"/>
<rect x="-5" y="104" width="90" height="8" style="fill:var(--go)"/><rect x="235" y="104" width="90" height="8" style="fill:var(--go)"/><rect x="10" y="112" width="6" height="24" style="fill:var(--go)"/><rect x="300" y="112" width="6" height="24" style="fill:var(--go)"/><rect x="250" y="92" width="18" height="12" rx="2" style="fill:var(--n1)"/>` + DAT() },
};

/** Nền dành cho phim dọc. Đặt các chi tiết chính trong dải giữa khi đổi khổ. */
export const NEN_THAM_HIEM = {
  quydao: { ten: 'Trạm quan sát trên quỹ đạo', ve: NEN('n1') +
    Array.from({ length: 34 }, (_, i) => `<circle class="ko" cx="${(i * 79 + 21) % 310}" cy="${(i * i * 13 + i * 17 + 7) % 116}" r="${i % 4 ? .8 : 1.6}" style="fill:var(--sang)"/>`).join('') +
    `<circle cx="211" cy="49" r="29" style="fill:var(--t2)"/><path class="ko" d="M186 41Q205 21 230 32L221 41L212 40L204 52L193 51Z M213 54L231 50L227 65L214 73L216 62Z" style="fill:var(--t1)"/>
    <path d="M-4 147Q151 77 324 140V185H-4Z" style="fill:var(--dat)"/><ellipse cx="96" cy="138" rx="19" ry="5" style="fill:var(--n1)"/><ellipse cx="211" cy="160" rx="32" ry="7" style="fill:var(--n1)"/>` },
  khoangtau: { ten: 'Khoang tàu khảo sát', ve: NEN('n1') +
    `<rect x="49" y="9" width="222" height="123" rx="36" style="fill:var(--dat)"/><rect x="58" y="16" width="204" height="105" rx="30" style="fill:var(--n1)"/>
    <path class="ko" d="M84 17H127L86 120H67Z M157 17H171L129 120H115Z" style="fill:var(--t2)" opacity=".32"/>
    <path d="M83 66Q93 53 108 66Q93 79 83 66L76 72V60Z M206 45Q217 34 234 45Q217 56 206 45L199 51V39Z" style="fill:var(--t1)"/>
    <circle cx="215" cy="73" r="4" fill="none"/><circle cx="221" cy="62" r="2" fill="none"/>` + DAT() +
    `<path d="M34 105H99L114 149H25Z M221 105H286L295 149H206Z" style="fill:var(--t2)"/><circle cx="75" cy="123" r="11" style="fill:var(--sang)"/><path d="M75 123L79 116" fill="none"/><rect x="227" y="113" width="37" height="19" rx="3" style="fill:var(--n1)"/><path d="M231 124L239 121L243 126L248 117L255 127L260 121" fill="none" style="stroke:var(--sang)"/>` },
};
