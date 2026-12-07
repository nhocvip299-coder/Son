---
name: mau-so-lon
description: Dựng video dọc theo mẫu "Số lớn" (học từ mẫu "Xây Nhà Số Lớn" của AutoSocial, thư viện BĐS – Nội thất) — tông xanh ngọc trên nền sáng: từ/số xanh ngọc KHỔNG LỒ nằm sau người, phụ đề trên thẻ trắng từng từ theo lời, chữ viết tay viền trắng, ô cam kết có biểu tượng, thẻ báo cáo có ô ảnh, chùm ô vuông chuyển ý, dòng CTA Playfair có hai vạch. Dùng khi người dùng muốn "kiểu Xây nhà số lớn", "số lớn", video dạng liệt kê "N điều cần biết" về nhà phố/BĐS.
---

# Mẫu Số lớn

Nguồn học: video xem trước + thông số công khai (`catalog.json`) của mẫu `xay-nha-so-lon` trên autosocial.topexpert.vn. Không dùng file SKILL.md trả phí; không đưa video mẫu lên Git.

## Thông số [XM = từ catalog/khung hình]
- Font: Be Vietnam Pro (300 xám mảnh, 500, 700, 800), Dancing Script 700 (viết tay), Playfair Display 700 (CTA).
- Màu: xanh ngọc `#19C2B8` (chữ khổng lồ), `#12A79E` (từ khóa, viết tay, CTA), gradient icon `#3FE0D4→#12A79E`, chữ đậm `#12313A`, xám `#52666C`/`#6C7A80`. Grade: sáng 1.02, tương phản 1.06, bão hòa 1.04, vignette .15.
- `big`: từ khổng lồ 800, letter-spacing -0.06em, trồi lên SAU người; 2 cụm xám mảnh 60px hai bên.
- `number`: số 360px sau người + chữ dọc in hoa 54px; số đếm lên.
- `card`: thẻ trắng .95 bo 34px ở ngực (y≈1120), dòng xám 44px + dòng đậm ≤96px, từ khóa xanh ngọc, từng từ theo lời.
- `hand`: Dancing Script 120px viền trắng 14px, nghiêng -4°, hiện từ nhòe.
- `chips`: ô trắng bóng, ô icon 84px gradient, chữ 42px 700, bật nghiêng theo lời (x=60).
- `report`: thẻ trắng 440px nghiêng 4°, nhãn xanh, 3 ô ảnh, dòng đậm — rơi vào.
- `pixels`: ô vuông 100px xanh ngọc phủ rồi tan (chuyển ý giữa các mục).
- `footer`: Playfair in hoa 96px có hai vạch 110px trượt lên ở đáy (CTA).

## Cách dùng
- Code: `src/styles/soLon/SoLonEdit.tsx` (composition `SoLonEdit`, plan `SoLonPlan`, cue `SlCue`, icon: home/key/money/map/check/chart/tree/pin).
- Ví dụ plan đầy đủ (video "5 điều khi mua nhà phố"): `projects/xay-nha/build-plan.mjs` — `big()` giữ suốt mục làm tiêu đề, `px()` chuyển mục, `card()` neo chỉ số từ; tạo luôn bản 4K (`*-4k.json`, render `--scale=2 --concurrency=2 --offthreadvideo-cache-size-in-bytes=1500000000` — để mặc định compositor bị SIGKILL vì hết RAM).
- Quy trình: proxy + nguồn 4K (delogo ✦ nếu video AI) → transcribe (đường dẫn tuyệt đối) → **căn mốc DTW** (`whisper-cli -dtw large.v3.turbo -ojf` → `scripts/pipeline/dtw_words.py`) → sửa ASR → tách người `scripts/style/person_matte.py --fps <fps>` → plan → still → render 60fps → `master-audio` → `qc` → đo SFX. Luôn xuất thêm bản chạy chữ.

## Lưu ý bố cục (rút ra khi dựng)
- Người đứng gần máy (đầu y≈180–330): đặt `big` sát mép trên (`y:-20`, `size:240`), cụm xám chuyển xuống dưới hai góc; nếu không đầu che mất từ ngắn ("Vị trí").
- `number` đặt bên phải đầu (x≈690); `hand`/`report` đặt dưới thẻ (y≈1240–1440), không đè mặt.
- Người dùng không thích tiếng "xoẹt" (swish/whoosh): dùng `sfxSound: "mouse"` (click chuột) cho mọi hiệu ứng, `sfxVolume≈0.3`.
- SFX mặc định theo loại (đo >5 kHz): big/card `swish`, number `hud`, hand/footer `sparkle`, chips `blip8`, report `paper`. Tắt bằng `sfx:false` nếu người dùng không muốn âm.

## Ảnh bìa TikTok/FB
- Still `SoLonThumb` (`src/styles/soLon/SoLonThumb.tsx`), props ví dụ `projects/xay-nha/thumb.json`: số xanh ngọc 620px bên trái đầu + chữ dọc đứng (upright) bên phải đầu, cả hai SAU người; thẻ trắng ở ngực (y 1060); chữ viết tay tên dự án (y 1400).
- Nền: `ffmpeg -ss <t> -i src4k.mp4 -frames:v 1 thumb-bg.png`; người: lấy alpha từ `person.webm` (giải mã `-c:v libvpx-vp9`, scale 2160x3840) rồi `alphamerge` với nền 4K → `thumb-person.png`. Chọn khung mỉm cười, ngậm miệng.
- Xuất `npx remotion still src/index.ts SoLonThumb out/<du-an>/thumbnail.png --props=<thumb.json> --scale=2`; kiểm cắt 3:4 ở giữa.
