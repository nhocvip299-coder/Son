---
name: mau-son-bds
description: Dựng video dọc BĐS theo phong cách đã chốt của em Sơn (video Happy Home Phố Hiến, Liền kề Kinh Đô 7m, 12/2026) — hook chữ lớn đập vào, phối 3 kiểu chữ (khối chữ trên đầu kiểu huyvid / số chốt chuyên gia Phudu đỏ / chữ xanh gradient + chữ ký trên cảnh trám), chỉ trám khi không thấy người hoặc đang đọc kịch bản (đo gaze), cảnh minh họa động tự vẽ (bản vẽ căn nhà, voucher), khung người nói nhỏ khi trám kín, SFX bộ TikTok nhỏ dưới giọng, render 60fps (4K nếu file gốc 4K) + ảnh bìa + caption. Dùng khi người dùng gửi video BĐS mới và nói "dựng như Happy Home", "phong cách cũ", "mẫu Sơn", "dựng như video trước", hoặc không nói phong cách mà video là talking-head BĐS của em Sơn.
---

# Mẫu Sơn BĐS (phong cách Happy Home / Kinh Đô, 12/2026)

Mọi lựa chọn dưới đây **đã được người dùng duyệt qua nhiều vòng** — làm theo, đừng tự đổi. Ví dụ đầy đủ: `projects/happyhome-pho-hien/` (dài, nhiều cảnh trám) và **`projects/kinh-do-7m/build.mjs`** (gọn, dùng làm mẫu — bản sao ở `references/mau-build.mjs`).

## Quy trình
1. **Tải + proxy**: Drive `drive.usercontent.google.com/download?id=<id>&confirm=t` → `inputs/<x>/goc.mov` (không lên Git). Gốc thường là HEVC 4K → proxy H.264 1080x1920 để dựng (`ffmpeg -c:v libx264 -crf 18 -vf scale=1080:1920`). Cuối video hay có **logo CapCut** → cắt.
2. **Bóc lời**: `node scripts/pipeline/transcribe.mjs <proxy> work/<x> --model large-v3-turbo` → gộp token thành từ (`words-raw.json`), sửa tên riêng (`projects/<x>/asr-fixes.json`). Hỏi người dùng câu nào ASR nghe không rõ (tên dự án, số).
3. **Đo hướng nhìn**: `.venv/bin/python -I scripts/refedit/gaze.py <proxy> work/models/face_landmarker.task work/<x>/gaze.json 5` (cần `mediapipe`, `libegl1`, model từ storage.googleapis.com). Đoạn `D` = nhìn xuống đọc kịch bản, `_` = không thấy mặt.
4. **Viết `projects/<x>/build.mjs`** theo mẫu → `plan.json` (composition `CapcutEdit`). Tạo `public/inputs/<x>/goc.mp4` (hard link proxy).
5. **Khung hình duyệt**: still tại mọi mốc chữ (`npx remotion still src/index.ts CapcutEdit ... --frame=<giây×60> --scale=0.33`), ghép `montage`, gửi người dùng, **chờ duyệt**.
6. **Bản nhẹ**: props `fps=30`, `--scale=0.5 --crf=23` → `master-audio.mjs` → gửi.
7. **Bản gốc**: render từ **file gốc** (HEVC → `libx264 -crf 12` giữ độ phân giải, `--scale=2` nếu 4K), `--crf 16–18` → `master-audio.mjs` (-14 LUFS) → `qc.mjs --fps 60 --w --h --duration` → nén bản đăng (4K ~28 Mbps, ~220 MB) + bản xem nhanh 1080p ~55–60 MB.
8. **Luôn kèm**: ảnh bìa `RefThumbnail` (khung mặt biểu cảm; topLabel/topBig đỏ/bottomLabel/bottomBig/question) + `out/<x>/caption.txt`: caption ngắn **< 400 ký tự, không ký tự đặc biệt/emoji (% → "phần trăm", ² → 2), 5 hashtag**; bản TikTok; bản Facebook Reels; **content quảng cáo đầy đủ** (tiêu đề + đoạn mở + các ý gạch đầu dòng + CTA + lưu ý không cam kết lợi nhuận). Số liệu chỉ lấy từ lời nói.
9. Commit + push nhánh phiên. Gửi file qua SendUserFile (Drive connector chỉ nhận < 10 MB).

## Cảnh trám (QUAN TRỌNG)
- **CHỈ trám** khi: không thấy người (máy chĩa xuống đường, khung lệch), người nói **đang đọc kịch bản** (gaze), người quá nhỏ trong khung, hoặc **đoạn giải thích khái niệm/thông số**. Đoạn nói tự nhiên → **giữ mặt**. Người dùng chủ động chọn đoạn "đẹp" để lộ mặt.
- Trám kín → **thêm khung người nói nhỏ** (`pip: {x,y,w,h}` trên broll, góc không đè chữ: dưới-phải hoặc trên-phải, ~240–280×320–360).
- Thứ tự ưu tiên hình trám: (1) **cảnh minh họa động tự vẽ** (`kind:"scene"`, `src/styles/refEdit/scenes.tsx`): `hhHouse` (bản vẽ mặt đứng căn liền kề: cues `floors/front|plot/area/shop/live/both` + `areaV`, `frontV`, `stay`), `hhVoucher` (voucher 30%: `what/pay/rest/deadline/stamp`) — tự thiết kế cảnh mới cho khái niệm mới; (2) video thật của dự án (flycam tiến độ, phim 3D, tư liệu lịch sử do người dùng gửi — `kind:"videofit"` cho video ngang: khung bo góc trên nền mờ; `kind:"video"` nếu dọc); (3) ảnh 360 (`scripts/style/pano360.py` → clip "hành tinh nhỏ" + lia); (4) trang salekit/ảnh phối cảnh (`fit`/`pan`) — người dùng chê ảnh tĩnh "chưa đẹp", hạn chế.
- 2 cảnh trám liền nhau → cắt thẳng (code tự xử lý `joinPrev/joinNext`) để không lóe mặt.
- **Đã bỏ**: sơ đồ tư duy (`mind`) — người dùng không thích ở video Kinh Đô ("bỏ trám tư duy"); chỉ dùng khi được yêu cầu.

## Chữ — phối 3 kiểu (font: Montserrat + Playfair Display Italic + Phudu)
| Kiểu | Khi nào | Khai báo |
|---|---|---|
| **Hook** chữ lớn đập vào, lóe trắng + rung | 0–3 s mở đầu | `{type:"hook", lines:[{style:"small"},{style:"big"},{style:"mid"}]}`; big ~158–170 px, không tràn khung |
| **Khối huyvid** trên đầu (dẫn nhỏ / *serif nghiêng cam to* / IN HOA đậm), hiện từng từ | khi có mặt người, mỗi câu ~1 khối | `huy(a,b,y,[W(text,kind,color,br,t,size?)])`, y 60–140 |
| **Số chốt chuyên gia** (Phudu trắng gõ + chữ đỏ, thoát lóe sáng) | giá, hạn, con số quyết định | `sp(a,b,setup,punch,punchT,{punchColor})` trong `items` (refLayer) |
| **Chữ xanh gradient + chữ phụ Playfair** | câu đắt trên cảnh trám | `cond(a,b,main,script,mainT,scriptT,why,{font,scriptPos,y})`; `y≈1330` dưới bản vẽ |
Tư duy text (huyvid): một khối = một ý, phân cấp theo **nghĩa** (giá trị/số/cảm xúc → to nhất), số luôn to nhất, câu hỏi giữ "?", đối lập nhấn 2 đầu, chữ minh họa nghĩa (vd đồng hồ cho "10 phút": word kind `"clock"`). Chi tiết: `references/tu-duy-text.md`.
- **Không đè mặt** — kiểm still mọi mốc chữ có người; người luôn ở giữa khung → khối chữ trên đầu căn giữa.
- Chữ IN HOA có dấu chồng (TẦNG) dùng background-clip → cần `lineHeight≥1.3 + paddingTop` (đã có trong `Cond`) nếu không sẽ mất dấu.
- `BigNumeral` của skill gốc chỉ hợp số 1 chữ số → số dài dùng `sp`.
- Đoạn kể chuyện cảm xúc (vd lịch sử Phố Hiến) → khối chữ **trồi nhẹ** (`soft`, dur 0.5 s), **tắt SFX chữ** đoạn đó.

## Âm thanh
- SFX bộ TikTok @tongkronganclipper (`public/sfx/pack/`): `tt-select` (khối hiện), `tt-cyber` (từ khóa to/số), `tt-bubble` (chữ phụ), `tt-clock` (hạn chót), `ty1..16` (gõ phím mỗi ký tự/mỗi từ).
- Mức đã chốt (Kinh Đô): **bíp (select/bubble) ×0.08**, còn lại ×0.25, gõ phím `keyVolume 0.2`. Người dùng nhiều lần phàn nàn "SFX to" → giữ nhỏ.
- Không nhạc nền, không watermark, **không bản chạy chữ từng chữ** (trừ khi yêu cầu).

## Code
- `src/styles/textPresets/capcut/CapcutEdit.tsx` — composition: segments (punch-in luân phiên 1.0/1.12), `broll` (pan/fit/video/videofit/scene + `pip`), `mix` (MixLayer), `refLayer` (items skill reference-video-edit-thinking + sfx + reveal gõ phím), `subs`.
- `src/compositions/MixBlocks.tsx` (hook/huy/cond/mind), `HuyText.tsx` (khối huyvid + đồng hồ), `src/styles/refEdit/scenes.tsx` (cảnh `hhHouse`, `hhVoucher`).
- Thử font/kiểu: compositions `FontTest`, `FontMatch`, `StyleTest`, `HuyTextTest`.
- Tài nguyên ngoài Git (SFX pack): đóng gói `bash scripts/mau-son/pack.sh` → `out/mau-son-bds-goi.zip`; cài lại `bash scripts/mau-son/install.sh <zip>`.
