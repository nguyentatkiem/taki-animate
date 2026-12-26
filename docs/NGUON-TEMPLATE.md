# Nguồn template lấy từ repo mã nguồn mở

Soát ngày 20/12/2026. Phần mềm chỉ đọc cấu trúc trong các ví dụ của repo: số cảnh, độ dài, khổ, tên cảnh, kiểu lớp, kiểu chuyển cảnh. Phần mềm không lấy mã, hình, chữ, phông chữ hay nhạc của repo. Mỗi template trong `du-lieu/template/` ghi repo, đường dẫn tệp gốc và giấy phép ở trường `nguon`.

## Đã nạp

| Repo | Giấy phép | Số template | Lấy gì |
|---|---|---|---|
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache-2.0 | 7 | Ví dụ phim trong `registry/examples`: tên, mô tả, thời lượng, khổ, danh sách composition |
| [mifi/editly](https://github.com/mifi/editly) | MIT | 9 | Ví dụ `examples/*.json5`: độ dài từng clip, kiểu lớp, chuyển cảnh, khổ |
| [heristop/leclap](https://github.com/heristop/leclap) | MIT | 24 | Ví dụ `examples/**/*.json`: tên và độ dài từng section, hướng khung |

Ghi công: HyperFrames của HeyGen (heygen-com), Apache License 2.0, repo không có tệp NOTICE. editly, Copyright (c) 2020 Mikael Finstad, MIT License. leclap, Copyright (c) 2023-2026 Alexandre Mogère, MIT License. Khi đăng phim dựng từ các template này nên ghi công repo gốc trong phần mô tả.

## Đã xem, không nạp

| Repo | Giấy phép | Lý do |
|---|---|---|
| [shotstack/shotstack-templates](https://github.com/shotstack/shotstack-templates) | PolyForm Shield 1.0.0 | 222 template nhưng giấy phép cấm dùng cho sản phẩm cạnh tranh với Shotstack (dịch vụ dựng video và kho template) |
| [OpenMontageInc/OpenMontage](https://github.com/OpenMontageInc/OpenMontage) | AGPL-3.0 | Bắt mở mã toàn bộ phần mềm dùng lại |
| [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | Không ghi rõ | Không xác định được quyền dùng |
| [RenderComp/free-remotion-templates](https://github.com/RenderComp/free-remotion-templates), [Cuongyd196/remotion-cuongit-template](https://github.com/Cuongyd196/remotion-cuongit-template), [vargHQ/code2video-templates](https://github.com/vargHQ/code2video-templates) | MIT | Template viết bằng mã (Remotion, HTML), không có danh sách cảnh khai báo để bóc; chỉ tham khảo ý tưởng |
| [1968820297-hue/ai-shot-library](https://github.com/1968820297-hue/ai-shot-library) | Apache-2.0 | Kho 157 kiểu cảnh quay cho phim người thật, chưa khớp bộ máy quay 2D của xưởng |

## Học cách kể từ video mẫu công khai (26/12/2026)

Đã xem các video mẫu trên supabrand.vn và roimaster.vn để học cách kể bằng hình.

- 127 hình động trong `lib/hinh-dong/` được vẽ mới bằng mã, chữ ví dụ tự viết. Không dùng video, hình, mã, lời hay nhân vật của hai trang.
- 9 khung phim trong `du-lieu/template/` chỉ ghi thứ tự cảnh, độ dài, mẫu cảnh và máy quay, có ghi nguồn ở trường `nguon`. Ảnh khung hình của phim gốc không đưa lên kho.
