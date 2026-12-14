// Máy chủ khởi động: chạy tiếp hàng chờ dây chuyền, kể cả việc đang dở lúc máy chủ tắt.
// Hoãn vài giây để máy chủ sẵn sàng nhận lời gọi của trạm Dựng hình.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { kichHang } = await import('./lib/may-chu/day-chuyen');
  kichHang(8000);
}
