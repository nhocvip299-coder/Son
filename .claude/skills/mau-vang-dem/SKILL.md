---
name: mau-vang-dem
description: Dựng video dọc theo mẫu "Vàng đêm" (học từ mẫu "Tích sản vàng đêm" của AutoSocial + đường cong 3 nút của "Chứng khoán chữ lớn", đổi sang vàng) — tông xanh đêm + vàng kim sang trọng: chữ Playfair vàng KHỔNG LỒ nằm sau đầu người có vệt sáng quét, dòng chữ đôi (nhãn in hoa vàng + câu serif trắng, từ khóa nghiêng vàng), thẻ toàn màn chữ Oswald lớn gradient trắng→vàng, đường cong vàng phát sáng "N lý do" sáng dần từng nút, vòng % kính, danh sách tick vàng; bộ SFX tự tổng hợp (không dùng whoosh/pop phổ thông). Dùng khi người dùng muốn "kiểu vàng đêm", "tích sản vàng đêm", video BĐS cao cấp/sang trọng, dạng "3 lý do nên mua", hoặc quay buổi tối.
---

# Mẫu Vàng đêm

Nguồn học: video xem trước công khai của mẫu `tich-san-vang-dem` và `chung-khoan-chu-lon` (autosocial.topexpert.vn/<id>/preview.mp4). Không đưa video mẫu/gốc lên Git. Dựng lần đầu cho dự án `happyhome-v4` (Happy Home Phố Hiến, "3 lý do nên mua liền kề"), người dùng đã duyệt bản cuối.

## Thông số
- Màu (`VD` trong `VangDemEdit.tsx`): vàng `#E8B84A`, vàng sáng `#F0CF7A`, kem `#FFF1C4`, vàng sẫm `#9A6A12`, gradient vàng `#FFF1C4→#E8B84A→#9A6A12`; xanh đêm `#16264A / #0A1228 / #04070F`; nhãn xám xanh `#9FB0D0`; thẻ kính gradient xanh đêm viền vàng .4.
- Font: Playfair Display 600/700 (+600 nghiêng), Inter 500–800 (nhãn in hoa, letter-spacing .18–.2em), Oswald 700 (thẻ toàn màn, scaleY 1.25).
- Grade: sáng 1.02, tương phản 1.06, bão hòa 1.04 + vignette.

## Cue (`VdCue`)
| type | Mô tả | Ghi chú |
|---|---|---|
| `sau` | Từ Playfair 700 vàng khổng lồ SAU đầu (matte), vệt sáng quét | cỡ `min(330, 980/(len*.6))`, mặc định `y 290` để lọt sau tóc |
| `pd` | Dòng nhỏ Inter in hoa vàng + dòng lớn Playfair 600 trắng, từ khóa (`v`) nghiêng vàng, hiện từng từ theo lời | lớn `min(108, 980/(len*.56))`, nhỏ `min(40,1000/(slen*.86))`; câu dài thì tách 2 cue |
| `the` | Thẻ toàn màn xanh đêm: dòng Playfair nghiêng 74px + chữ Oswald in hoa gradient trắng→vàng | cỡ `min(330, 660/(len*.42))` (đã sửa tràn viền), dòng nhỏ `marginBottom 56`; giữ ≥1,7 s sau khi chữ lớn hiện |
| `duong` | Thẻ toàn màn sọc: tiêu đề + heading nghiêng vàng + đường cong vàng phát sáng 3 nút, sáng dần tới nút `lit` | `title, heading, nodes[{t,at}], lit, prevLit, at`; `duong(n, "Điều thứ n", at, start, end)` trong build-plan |
| `vong` | Thẻ kính + vòng conic % + số vàng 130px | `label, num, sub, pct, at` |
| `ds` | Danh sách kính, tick vàng, hàng Playfair 56px hiện theo lời | `title, rows[{t,at}]` |

Thứ tự lớp: video → B-roll (`BrollLayer` của soLon) → `sau` → người (matte, `MatteGate`) → vignette → cue khác → WordByWord → thẻ toàn màn → SFX.

## SFX — bộ tự tổng hợp
`scripts/style/sfx_kit_vang.py [a|b|c]` → `public/sfx/vd-<bộ>-<tên>.wav`; plan đặt `sfxKit`. Ít âm: chữ `pd` không kêu nếu cách âm chính < 0,6 s; âm có "đà" (`pre` 0,4 s) được dịch sớm để điểm chạm trùng chữ.
- **C "UI công nghệ" (mặc định, người dùng chọn)** — theo mẫu TikTok tham khảo: `word` hạt granular + whoosh ngắn + bụp trầm; `key1-3` tick UI; `card` glitch → "Enter" + dreamy whoosh; `node1-3` dreamy whoosh → pluck Rê-Fa#-La; `row1-4` **pop** (nốt vút ~500→1300 Hz/60 ms + trầm 70 Hz, cao dần — người dùng yêu cầu cho danh sách); `ring` chuỗi tick + lấp lánh. Gain riêng `KIT_GAIN.c`.
- A "Ánh vàng" (piano nỉ + celesta Rê trưởng, vang hall), B "Chất liệu" (giấy trượt, đóng dấu, bút tick, marimba) — để dự phòng.
- `sfxKit` bỏ trống = bộ phổ thông cũ (whoosh/swish/hit…) — người dùng chê "quá phổ thông như video AI", không dùng lại.
- Đo nghe rõ: lọc >2,5 kHz, cửa sổ 40 ms quanh mốc, so với giọng gốc (tick ngắn nên cửa sổ 150 ms đo thấp giả).

## Cách dùng
- Code: `src/styles/vangDem/VangDemEdit.tsx` (composition `VangDemEdit`, plan `VangDemPlan`), đăng ký trong `src/Root.tsx`.
- Ví dụ plan: `projects/happyhome-v4/build-plan-vang.mjs` (neo chỉ số từ DTW `work/v4/captions-dtw.json`, sửa ASR `asr-fixes.json`; `SFXKIT=a|b|c|cu`) → `plan-vang.json` + `plan-vang-chay-chu.json` (WordByWord `wordsY 1690`).
- Quy trình: nguồn HEVC 4K → `hq1080.mp4` (lanczos, CRF 10, AAC 320k) → transcribe + DTW → `person_matte.py --fps 60` → plan → still kiểm (tuần tự, `--scale=0.5`) → render `--image-format=png --crf=14 --x264-preset=slow --concurrency=3 --offthreadvideo-cache-size-in-bytes=1500000000` → `master-audio` → `qc` → xem nhanh 5600k. Chuỗi tự động: `work/v4/final.sh`.
- Nghe thử nhanh nhiều bộ SFX: render video 1 lần đoạn ngắn (`--frames=`), bộ khác chỉ render `--codec=wav` rồi ghép vào hình.

## Ảnh bìa
- Still `VangDemThumb` (`src/styles/vangDem/VangDemThumb.tsx`), props ví dụ `projects/happyhome-v4/thumb.json`: nhãn in hoa vàng trên cùng, từ vàng Playfair khổng lồ sau đầu (`giantY` ≈ đỉnh đầu − 170), thẻ kính ở ngực (`cardY` 1170) "Mua để làm gì? / 3 lý do nên mua" (số vàng nghiêng, lining-nums), viên vàng ý chính.
- Nền: `ffmpeg -ss <t> -i hq1080.mp4 -frames:v 1 bg.png`; người: `ffmpeg -c:v libvpx-vp9 -ss <t> -i person.webm -frames:v 1 -pix_fmt rgba person.png`. Tìm đỉnh đầu bằng alpha để đặt `giantY` sao cho tóc che phần dưới chữ mà vẫn đọc được.

## Lưu ý rút ra
- Thẻ toàn màn chen giữa lời nói dồn dập: kéo dài thẻ, lùi thẻ sau và dời `at` của nút đường cong.
- Hình đứng yên >1,5 s trên thẻ `duong` là chủ ý (QC cảnh báo, không lỗi).
- Caption kiểm tên chủ đầu tư với người dùng (ASR nghe "Vim Home").
