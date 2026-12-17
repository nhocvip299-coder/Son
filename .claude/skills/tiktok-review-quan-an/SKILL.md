---
name: tiktok-review-quan-an
description: Quy trình làm video TikTok review quán ăn (giọng ElevenLabs "An Vũ Review", chữ hiệu ứng Remotion font Phudu, SFX Mixkit, 1080x1920 60fps) rồi hẹn giờ đăng TikTok 7:00 và 19:00. Dùng khi người dùng muốn làm video review quán mới từ thư mục clip gốc.
---

# Quy trình video TikTok review quán ăn

Gói này nằm ở `D:\Quy-trinh-TikTok-review-quan`. Làm lần đầu cho quán Cơm Tấm Sườn Khói (10/12/2026). Kết quả mẫu nằm ở `D:\Tiktok Cơm tấm`.

## Cấu trúc một dự án

```
D:\Tiktok <Tên quán>\              <- thư mục dự án, cũng là nơi để video cuối
  kich-ban\video1.txt, video2.txt
  work\edl.json, vo1.mp3, vo2.mp3, words1.json, words2.json
  remotion\                        <- chép từ remotion-template (render.py setup)
  kiem-tra\                        <- timeline, ảnh các mốc chữ, bản xem nhanh để duyệt
  <Ten-quan>-video-1.mp4, -thumbnail.jpg, -caption.txt
```

Clip gốc để ở thư mục riêng, ví dụ `D:\<Tên quán>\`. Ghi đường dẫn vào `"src"` trong edl.json.

## Các bước

1. **Lấy clip gốc.**
   - Tải từ Drive bằng connector, nhưng connector giới hạn 10 MB nên clip lớn thì nhờ người dùng tự tải file zip về.
   - Giải nén bằng PowerShell `Expand-Archive`.
2. **Xem nội dung clip.**
   - `ffprobe` để biết độ phân giải, fps và hướng xoay.
   - Trích vài khung hình mỗi clip để biết clip nào là món, mặt tiền, biển hiệu, đường đi, bếp nướng.
3. **Hỏi người dùng những gì không thấy trong clip.** Không bịa.
   - giá từng món
   - chỗ gửi xe máy, ô tô
   - đường đi, địa danh gần quán
   - món trong video là món gì
4. **Viết 2 kịch bản khác hẳn nhau**, mỗi bản khoảng 950–1100 ký tự (khoảng 55–60 giây).
   - Mỗi bản có góc mở đầu và thứ tự cảnh khác nhau.
   - Giọng: nữ, nhanh, đanh đá chanh chua, hỗn, ngông, bỗ bã.
   - Phải có: địa chỉ, đường đi, chất lượng món, giá, phục vụ, gửi xe.
   - Câu ngắn, dấu câu rõ (để căn phụ đề).
   - Mẫu: `mau\kich-ban-mau-*.txt`.
5. **Tạo giọng trên ElevenLabs** bằng tab Chrome đã đăng nhập.
   - Voice "An Vũ Review", model Eleven v4.
   - Không tự nhập mật khẩu hay API key. Cần đăng nhập hoặc trả phí thì để người dùng tự làm.
   - File tải về nằm ở `C:\Users\Admin\Downloads`. Chép sang `work\vo1.mp3`.
   - Độ dài 50–60 giây là đạt, không cần tạo lại. Nếu hơi dài thì dùng `"tempo": 1.03` trong edl.
6. **Căn thời gian từng từ** (không cần Whisper):
   `python -I scripts\align.py kich-ban\video1.txt work\vo1.mp3 <tempo> work\words1.json`
7. **Viết `work\edl.json`** (xem `mau\edl-mau-rong.json` và bản đầy đủ `mau\edl-com-tam-suon-khoi.json`).
   - **segments**: `t:[đầu,cuối]` tính theo thời gian video. Thêm `clip`, `a` (giây bắt đầu trong clip), rồi một trong hai:
     - `zoom:[1.0,1.12]` để zoom chậm
     - `speed:3` để tua nhanh, tự hiện nhãn "x3 ▶▶" và tắt tiếng gốc
   - Ghép cảnh theo đúng lời đọc, dựa vào words.json. Ví dụ: nói "đường đi" thì chiếu cảnh lái xe x3, nói "60K" thì chiếu đĩa cơm.
   - **titles**: `at`, `dur`, `effect` và `text`.
     - `effect` là một trong: `zoomPunch`, `popBounce`, `slideMask`, `typewriter`.
     - `text`: chữ in hoa, `|` để xuống dòng, `*...*` để tô vàng.
     - Khoảng 11 câu chữ mỗi video, mỗi câu 2–4 giây, đặt trùng lúc giọng nói ý đó.
     - Có giá tiền dạng "60K" thì tự kêu tiếng "ting".
   - **thumb**: `at` (giây lấy khung nền), `label` (nhãn vàng), `l1` (dòng trắng to), `l2` (dòng vàng), `sub` (dòng dưới).
   - **out**: tên file, ví dụ `Ten-quan-video-1`.
8. **Render bằng Remotion**:
   ```
   python -I scripts\render.py "D:\Tiktok <Tên quán>" setup     # lần đầu: chép template + npm install
   python -I scripts\render.py "D:\Tiktok <Tên quán>" prep      # dựng nền ffmpeg + giọng + data.json
   python -I scripts\render.py "D:\Tiktok <Tên quán>" stills    # ảnh các mốc chữ -> kiem-tra\
   python -I scripts\render.py "D:\Tiktok <Tên quán>" final     # ~10 phút/video, chạy nền
   ```
   - Gửi người dùng `kiem-tra\timeline-video-N.txt` và ảnh các mốc chữ, chờ họ duyệt rồi mới chạy `final`.
   - `final` tạo các file sau:

     | File | Nội dung |
     |---|---|
     | `<out>.mp4` | 1080x1920 60fps, âm lượng -14 LUFS |
     | `<out>-thumbnail.jpg` | thumbnail |
     | `kiem-tra\xem-nhanh-video-N.mp4` | bản xem nhanh dưới 30 MB, gửi được qua điện thoại |
   - Kiểm tra lại bằng `ffprobe` (1080x1920, 60/1) và `ebur128` (khoảng -14 LUFS).
9. **Caption TikTok** lưu ở `<out>-caption.txt`.
   - 3 dòng: tên quán + địa chỉ, món, giá + gửi xe.
   - 5 hashtag, không emoji, dưới 400 ký tự.
   - Mẫu: `mau\caption-mau-*.txt`.
10. **Hẹn giờ đăng TikTok** trên Chrome, trang `https://www.tiktok.com/tiktokstudio/upload`. Lịch: video 1 lúc **7:00**, video 2 lúc **19:00**.
    1. **Chọn video:** người dùng tự bấm "Chọn video". File video vượt giới hạn 10 MB của công cụ tải file, và TikTok chặn tải từ máy chủ cục bộ.
    2. **Hộp thoại "Bật kiểm tra nội dung tự động":** bấm **Hủy**, vì đây là cài đặt tài khoản. Hộp thoại "Đã hiểu" thì đóng.
    3. **Mô tả:** Ctrl+A, Delete, gõ caption, rồi gõ từng hashtag kèm một dấu cách.
    4. **Ảnh bìa:** bấm "Sửa ảnh bìa". Chép thumbnail vào thư mục của phiên trước (công cụ chỉ đọc được file trong phiên). Dùng `file_upload` vào ô "Tải ảnh bìa lên", rồi bấm Lưu.
    5. **Thời điểm đăng:** chọn "Lên lịch". Lần đầu TikTok hỏi "Cho phép lưu video…", phải hỏi người dùng trước khi bấm "Cho phép". Chọn ngày, giờ, phút, múi giờ GMT+7.
    6. **Duyệt:** chụp màn hình, gửi người dùng xem caption, ảnh bìa và giờ đăng. Chỉ bấm "Lên lịch" sau khi họ đồng ý.
    7. **Kiểm tra:** mở mục Bài đăng, phải thấy nhãn giờ hẹn dưới bài.

## Phong cách chữ (theo video mẫu `mau\phong-cach-chu-mau.png`)

- **Font:** Phudu Black, viết hoa. Chữ trắng, từ nhấn màu vàng `#FFD21F`, viền mảnh tối và bóng khối đổ chéo.
- **Chữ hiệu ứng** ở khoảng y≈520 (1/3 trên màn hình):

  | Hiệu ứng | Cách chạy | SFX |
  |---|---|---|
  | zoomPunch | từ to + nhòe về rõ | pop-whoosh |
  | popBounce | bật từng chữ | bubble-pop |
  | slideMask | trượt lên từ sau mặt nạ | short-sweep (kêu sớm 0.25 s) |
  | typewriter | gõ từng ký tự + con trỏ vàng | type-click |

- **Phụ đề:** 2–4 từ mỗi lần, ở y≈1390. Từ đang đọc tô vàng và nảy nhẹ. Không vắt qua dấu chấm.
- **SFX:** Mixkit (miễn phí, trong `remotion-template\public\sfx`), đỉnh khoảng -22 dB, nhỏ hơn giọng đọc.
- **Tiếng gốc:** giữ ở mức 18% để có không khí quán; tắt ở đoạn tua x3.

## Lưu ý kỹ thuật

- **Clip:** clip iPhone hướng dọc có metadata xoay -90°, ffmpeg tự xoay. Clip 4K HEVC 60fps dựng được nhưng chậm, các đoạn được cache trong `work\tmp_vN`.
- **Python** chạy với `-I`. Trên Windows, in tiếng Việt cần `PYTHONIOENCODING=utf-8`.
- **Bash** không khớp được tên file Unicode trong thư mục Downloads, nên chép file bằng PowerShell `Copy-Item`.
- **Sửa lỗi phụ đề:** sai từ thì sửa kịch bản rồi chạy lại align.py. Lệch thời gian thì chỉnh `at` của title hoặc `t` của segment trong edl.json, rồi chạy lại `prep`.

## Chạy trên môi trường cloud (repo Son, Linux)

Gói gốc viết cho Windows (`D:\`, PowerShell, Chrome đã đăng nhập). Trong repo Son:

- **Thư mục:** skill ở `.claude/skills/tiktok-review-quan-an/`. Dự án đặt ở `projects/<ten-quan>/` (cấu trúc như trên: `kich-ban/`, `work/`, `remotion/`, `kiem-tra/`); video cuối chép thêm vào `out/`. Clip gốc để ở `inputs/<ten-quan>/` (đã gitignore), không đưa lên Git.
- **Lệnh:** dùng `/` thay `\`, giải nén bằng `unzip`, ví dụ
  `python3 -I .claude/skills/tiktok-review-quan-an/scripts/render.py projects/<ten-quan> setup`.
- **Clip gốc:** tải Drive bằng `curl` qua `drive.usercontent.google.com/download?id=...&confirm=t` (không bị giới hạn 10 MB). Clip HEVC vẫn dựng được vì `build_bg.py` giải mã bằng ffmpeg; Remotion chỉ đọc `bgN.mp4` H.264.
- **Giọng ElevenLabs:** không có Chrome đăng nhập ở đây → người dùng tự tạo giọng và gửi file mp3 (upload hoặc link Drive). Không tự nhập mật khẩu/API key.
- **Hẹn giờ TikTok (bước 10):** không làm được từ cloud nếu không có máy người dùng gắn vào; gửi video + thumbnail + caption để người dùng tự đăng.
- **Theo CLAUDE.md của repo:** luôn xuất thêm bản "chạy chữ từng chữ" (`WordByWord`, `src/styles/textPresets/capcut/`); SFX phải nghe rõ trên giọng (đo năng lượng cao tần quanh mốc SFX — mức -22 dB mặc định có thể phải nâng); bản xem nhanh gửi qua SendUserFile (~60 MB được, không cần ép <30 MB).
- **Căn từ chính xác hơn (ưu tiên trên cloud):** chạy Whisper large-v3-turbo (faster-whisper, `HF_HUB_DISABLE_XET=1` vì host xethub bị chặn; đưa âm thanh dạng float32 16 kHz thay vì đường dẫn) → `asr.json`, rồi
  `python3 -I scripts/asr_to_words.py kich-ban/video1.txt work/asr.json <tempo> work/words1.json <giây>`: giữ đúng chữ kịch bản, lấy mốc giờ của Whisper (đạt ~98% từ khớp). Cũng dùng để nhận ra file giọng thuộc kịch bản nào. `align.py` chỉ là phương án dự phòng.
- **Bản chạy chữ từng chữ:** template có composition `W1, W2…` (mỗi lúc 1 từ, Phudu, bật vào + phát sáng; từ nằm trong `*...*` của title và số thì vàng). `render.py final` render cả `V` và `W` → `<out>.mp4` và `<out>-chu-tung-chu.mp4` (+ bản xem nhanh). `WBW=0` để bỏ, `CONC=3` để chỉnh luồng render. Ảnh mốc chữ bản W: `COMP=W1 render.py ... stills`.
- **Chromium:** `remotion.config.ts` trong template trỏ tới headless shell có sẵn ở `/opt/pw-browsers` (remotion.media bị chặn); trên Windows không có file đó thì Remotion tự tải như cũ.
- **Title đè biển hiệu:** thêm `"y": 1000` vào title để hạ xuống (mặc định 520).
- **SFX nghe rõ (tự động trong `prep`):** dùng bản "sáng" `sfx/bright/*` (highshelf +8 dB từ 3.5 kHz), gain từng mốc tính theo năng lượng >4 kHz của giọng tại đó (mục tiêu SFX ≥ giọng −2 dB, trần đỉnh −4 dBFS; chỉnh bằng `SFX_TARGET_DB`, `SFX_PEAK_DB`), giọng tự hạ ~5 dB trong 0.45 s quanh mỗi SFX, 2 SFX cách nhau <0.35 s thì bỏ bớt. Thay cho mức −22 dB cũ (quá nhỏ, không nghe thấy trên giọng).
