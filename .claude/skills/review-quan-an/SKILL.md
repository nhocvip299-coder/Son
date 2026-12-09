---
name: review-quan-an
description: Dựng trọn gói video dọc REVIEW QUÁN ĂN / food vlog có lời thoại từ nhiều clip gốc (DJI/điện thoại, HEVC) — cắt lỗi + khoảng lặng, tua nhanh x2/x3 đoạn ăn không thoại (nhãn "x2 ▶▶"), đưa câu hook đắt nhất lên đầu, phụ đề karaoke + bản chạy chữ từng chữ (DT Phudu), chữ hiệu ứng kiểu CapCut đặt TRÁNH MẶT + SFX nhẹ, render 1080x1920 60fps từ file gốc, gửi bản xem nhanh + bản đầy đủ cắt phần, rồi làm thumbnail 4K + caption TikTok/Facebook. Dùng khi người dùng gửi link Drive clip review quán/món ăn, "dựng video review", "cắt ghép tua nhanh đoạn ăn", "làm thumbnail + caption".
---

# Review quán ăn — quy trình đóng gói (mẫu mới nhất: `projects/lau-1205` Bếp Tổ Chim; mẫu cũ `projects/ngon-eco`)

Trả lời tiếng Việt, ngắn. **Người dùng duyệt trước khi render bản cuối** (gửi `edl.txt` + bản xem nhẹ).

## Sở thích đã chốt của người dùng
- Cắt lỗi/nói lặp/khoảng lặng; đoạn ăn uống không thoại → **x2 hoặc x3, tắt tiếng gốc**, về 1x khi có thoại.
- **Giữ câu hook đắt nhất đưa lên đầu** (vd "được ăn là hạnh phúc nhất cuộc đời").
- **Đoạn nói không rõ → không phụ đề** (`noCaption` trong EDL). Phụ đề chỉ ở đoạn 1x.
- **Chữ/phụ đề không đè mặt** (faces.py + `y` cố định khi cần).
- Chữ hiệu ứng kiểu demo-phudu: `zoomPunch`/`popBounce`/`slideMask`/`typewriter`, **không dùng `neonGlitch` (hologram)**.
- **SFX nhẹ, hay, không to**: Mixkit, 1 tiếng/tiêu đề, ~8 dB dưới giọng (`gain = 10^((-22 - Mmax)/20)`), không SFX từng chữ.
- Có tiêu đề **giá thanh toán** ở cuối ("THANH TOÁN *90K*").
- Bản cuối **render từ file gốc, 1080x1920 60fps** (không dùng proxy — proxy làm mờ). Luôn 2 bản: thường + chạy chữ từng chữ.
- Font DT Phudu (`FONTS.phudu`).
- **Phong cách mới nhất (Bếp Tổ Chim, 12/2026):**
  - Cắt gọn đoạn "ề à", chỉ giữ câu hấp dẫn; **cắt đúng ranh giới từ** (không mất chữ đầu/cuối câu, không để đuôi câu cụt).
  - Phụ đề nhỏ hơn xíu: `"captionScale": 0.82` trong EDL.
  - **Chữ điểm nhấn đặt SAU LƯNG người** (`"titlesBehind": true`): tách người bằng MediaPipe, phủ lớp người lên trên chữ. Cảnh cận người kín khung → chữ ra trước, dưới cằm (y=1120).
  - **Đĩa đồ ăn zoom dần lên**: segment có `"zoom": 1.05, "zoomTo": 1.25` (hook đĩa món 1.0→1.18).
  - Chữ điểm nhấn **khớp đúng câu đang nói** (vd nói trang trí → "TRANG TRÍ *SIÊU ĐẸP*").
  - Lời kết có thoại → giữ 1x, có tiếng + phụ đề (không tắt/tua).

## Các bước
1. **Tải** clip vào `work/<du-an>/raw/` (Drive: `drive.usercontent.google.com/download?id=...&confirm=t`). Không đưa video lên Git.
2. **Nguồn**: `bash scripts/review/prep_sources.sh work/<du-an> <du-an>` → proxy 1080 H.264 + `source.mp4` (xem/phân tích) + `source-goc1080.mp4` (từ gốc, CRF 12, unsharp nhẹ) + hardlink vào `public/inputs/<du-an>/`; in ra offset từng clip cho `edl.json.clips`.
3. **Lời**: `node scripts/pipeline/transcribe.mjs` cho từng clip với **đường dẫn tuyệt đối** → `work/<du-an>/asr/<clip>/captions.json`. Rồi `.venv/bin/python -I scripts/review/speech_scan.py work/<du-an>` → `words.json`, `vad.json` + bảng từ theo vùng giọng (số trong ngoặc = năng lượng so p90; ≤ −15 thường là Whisper ảo giác, vd "Hãy subscribe...").
4. **Kịch bản** `projects/<du-an>/edl.json` (xem mẫu `projects/ngon-eco/edl.json`):
   - `clips` (offset), `segments: [{clip,a,b,speed,note}]` (giây theo clip; đoạn 1 = hook), `dropped`, `noCaption: [{clip,a,b}]`,
   - `titles: [{clip,at,dur,effect,text,y?}]` — `*từ*` = tô vàng, `|` = xuống dòng; 1 tiêu đề / 15–25 s: hook, giờ/tình huống, tên quán + địa chỉ, giá, món, nhận xét/chấm điểm, thanh toán.
   - Sửa tên riêng: `projects/<du-an>/asr-fixes.json` (khóa `"clip:từ"` hoặc `"từ"`).
5. **Plan**: `.venv/bin/python -I scripts/review/build_plan.py projects/<du-an> work/<du-an>` → `plan.json` (karaoke), `plan-wbw.json`, `edl.txt` (gửi người dùng duyệt). Sau đó `.venv/bin/python -I scripts/review/faces.py projects/<du-an> work/<du-an>` (cần `opencv-python-headless<5`) rồi chạy lại build_plan để đặt tiêu đề tránh mặt. Tiêu đề vẫn đè mặt → đặt `"y"` cố định trong EDL (px tâm chữ @1920, vd 1190) + `noCaption` đoạn đó.
5b. **Chữ sau lưng** (khi `titlesBehind`), chạy SAU build_plan cuối cùng:
   `.venv/bin/python -I scripts/review/person_matte.py projects/<du-an>` (cần `mediapipe==1.3.0`, model `models/selfie_multiclass_256x256.tflite`, `apt-get install -y libegl1 libgles2`) → `public/inputs/<du-an>/fg/t<i>.webm` (VP9 alpha);
   rồi `.venv/bin/python -I scripts/review/behind_fit.py projects/<du-an>` → chọn y ít bị người che nhất (620/520/430/350/270), che >30% → ra trước y=1120.
   **Chạy lại build_plan sẽ xóa fg/y** → thứ tự luôn là: build_plan → faces.py → build_plan → person_matte → behind_fit → deliver.
6. **SFX**: `bash scripts/get_mixkit_sfx.sh` (→ `public/sfx/mixkit/`, gitignore). Map trong build_plan: zoomPunch→pop-whoosh, popBounce→bubble-pop, slideMask→small-sweep, typewriter→page-chime, có giá/điểm thêm correct-tone; vào đoạn tua nhanh → short-sweep.
7. **Xem thử** (trước duyệt): render `ReviewEdit` với `plan.json` (nguồn proxy) bản nhẹ, stills vài mốc tiêu đề để kiểm tra đè mặt.
8. **Bản cuối + giao**: `bash scripts/review/deliver.sh projects/<du-an> <du-an> <ten-file>` (~1 giờ cho 3.5 phút, chạy nền):
   - `out/<ten>.mp4`, `out/<ten>-wbw.mp4`: 1080p60 CRF 15, master −14 LUFS, QC.
   - `out/<ten>(-wbw)-xemnhanh.mp4`: ~58 MB 1080p30 → gửi bằng SendUserFile.
   - `out/phan/<ten>(-wbw)-phanNN.mp4`: bản 1080p60 17.5 Mbps cắt ~24 s/phần (≤ ~75 MB) → gửi khi người dùng muốn bản đầy đủ. **SendUserFile không nhận file lớn (~444 MB vẫn bị từ chối); Drive connector chỉ nhận < 10 MB** → luôn cắt phần, ghép theo thứ tự 00→NN trong CapCut.
9. **Thumbnail 4K**: chọn frame (mặt rõ + cầm món + biểu cảm mạnh, thường là câu hook; xem lưới ảnh nhỏ trước), rồi
   `node scripts/review/thumbnail.cjs work/<du-an>/raw/<clip>.mp4 <giây> out/<ten>-thumbnail-4k.jpg "<NHÃN TRÊN>" "<DÒNG 1>" "<DÒNG 2>" "<DÒNG PHỤ>"`
   → 2160x3840 JPG (+ `-xem.jpg` để tự kiểm). Clip DJI gốc 1728x3072 → nói rõ là phóng lên 4K + làm nét.
10. **Caption** (mẫu `caption-mau.txt`): TikTok < 400 ký tự, 3 dòng kể chuyện (tình huống → món/điểm ngon → giá + câu hook) + **5 hashtag**; Facebook < 100 ký tự. **Không ký tự đặc biệt** (không emoji, không dấu câu trang trí; chỉ giữ `#` của hashtag). Đếm ký tự bằng `python3 len()` trước khi gửi. Lưu `out/<ten>-caption.txt`.

## Lỗi đã gặp
- **Whisper ảo giác trên clip ồn** ("Hãy subscribe cho kênh Ghiền Mì Gõ") → đoạn có thoại bị coi là không thoại, bị tắt tiếng + tua. Sửa: nhận lại bằng âm đã lọc
  `ffmpeg -i raw/<clip>.mov -vn -af "highpass=f=120,lowpass=f=6000,afftdn=nf=-25,loudnorm" -ar 16000 -ac 1 asr2/<clip>.wav` → transcribe vào `asr2/<clip>/` (tạo thư mục trước) → thay `words.json[<clip>]` = `[startMs,endMs,text,0]`, `vad.json[<clip>]`.
- **Phụ đề lệch/mất chữ đầu câu**: build_plan chỉ lấy từ có start ∈ [a, b−0.12). Mốc Whisper lệch → đo năng lượng 50 ms tìm khoảng lặng, cắt a/b vào khoảng lặng, chỉnh mốc từ trong `words.json` cho khớp; kiểm bằng cách transcribe riêng đoạn [a,b] xem đủ câu.
- Chromium không giải mã HEVC → luôn dùng proxy/hq1080 H.264. Remotion không đọc symlink → hardlink.
- Node fetch bỏ qua proxy → tải model Whisper bằng curl. transcribe.mjs cần đường dẫn tuyệt đối.
- zoomPunch hiện dấu `*` → build_plan bỏ `*` cho zoomPunch. WordByWord giữ từ qua điểm cắt → `maxEndMs`.
- Bản xem nhanh 720p 2 Mbps trông mờ → dùng 1080p30 2-pass.
