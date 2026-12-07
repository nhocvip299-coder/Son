---
name: mau-dao-pho
description: Dựng video dọc theo mẫu "Dạo phố" (học từ mẫu "Thuê Nhà Dạo Phố" của AutoSocial, thư viện BĐS – Nội thất) — người vừa đi vừa nói ngoài phố: chữ mảnh nhiều lớp trắng + xanh ngọc hiện từ nhòe theo lời, từ đỏ cảnh báo trên đầu, danh sách kiểm viền mảnh, thẻ so hai mức, đường cung chấm sáng, viên xanh dương nhắc việc, nhãn chủ đề mờ góc, màn nhòe trắng. Dùng khi người dùng muốn "kiểu dạo phố", "thuê nhà dạo phố", video môi giới/BĐS gọn gàng tinh tế, kể cả video AI người di chuyển.
---

# Mẫu Dạo phố

Nguồn học: video xem trước + thông số công khai (`catalog.json`) của mẫu `thue-nha-dao-pho` trên autosocial.topexpert.vn. Không dùng file SKILL.md trả phí của họ; không đưa video mẫu lên Git.

## Thông số [XM = từ catalog/khung hình]
- Một font: Be Vietnam Pro (400 mảnh, 500, 600 nét vừa). Không dùng chữ siêu đậm.
- Xanh ngọc `#3FD9E8` (phát sáng 30px), đỏ cảnh báo `#FF4D5E` (150px, glow 40px), đỏ số `#FF6B79`, viên xanh `#1E8BFF`, nền kính `rgba(6,14,20,.55–.62)` viền trắng 3px.
- `duo` (y=1070): dòng nhỏ 46px + dòng to 124px (letter-spacing -0.04em) có từ xanh ngọc + dòng mảnh 44px lệch phải 260px; lớp đen mờ bầu dục phía sau. Từng từ hiện từ nhòe ĐÚNG lúc nói.
- `red` (y≈120–210): dòng nhỏ trắng + cụm đỏ rất to trên đầu (hậu quả, cảnh báo).
- `list` (x=90, y=1180): 2–3 dòng kính, nút tròn xanh ngọc, trượt từ trái theo lời.
- `compare` (y=1000, rộng 860): kính chia đôi, nửa phải tô đỏ; hai cụm to bật theo lời.
- `arc`: đường cung trắng vẽ từ chấm xanh ngọc + nhãn cạnh đầu.
- `pill` (x≈560, y≈760–820): dòng nhỏ + viên xanh dương (CTA).
- Nhãn chủ đề góc trái trên 84px trắng 55% suốt video; màn nhòe trắng ở đầu/chuyển cảnh.

## Cách dùng
- Code: `src/styles/daoPho/DaoPhoEdit.tsx` (composition `DaoPhoEdit`, plan `DaoPhoPlan`, cue `DpCue`).
- Plan neo theo chỉ số từ Whisper: xem `projects/ocean-park-2/build-plan-daopho.mjs` (hàm `W(a,b,[tu xanh])`).
- **Mẫu này KHÔNG dùng âm hiệu ứng** (người dùng yêu cầu, ngoại lệ so với CLAUDE.md): `sfx: false` mặc định. Bật lại bằng `sfx: true` thì tự gắn: duo `swish`, red `glitch`, list `hud`, arc `sparkle`, pill `mouse`.
- **Không cắt cứng chữ:** mỗi khối nổi lên từ dưới (8f), cuối trôi lên + nhòe + mờ (9f); các cue liền nhau chồng 0.2s (`OVERLAP` trong build-plan) và đặt so le vị trí (duo liền nhau: y 1070 ↔ 1240).
- Quy trình: proxy (+delogo nếu video AI) → transcribe (đường dẫn tuyệt đối) → **căn mốc từ bằng DTW** (`whisper-cli ... -dtw large.v3.turbo -ojf` rồi `scripts/pipeline/dtw_words.py`; mốc mặc định của Whisper có thể lệch sớm ~2 s) → plan → still → render 60fps → `master-audio` → `qc`. Luôn xuất thêm bản chạy chữ (`words`).

## Lưu ý bố cục
- Áo trắng: lớp đen mờ sau `duo` đủ tách chữ; chữ chạy từng chữ cần viền đen (`wordsOutline`).
- `red` không đặt trùng nhãn góc: dùng `y: 210` khi có `topic`.
- Không có cảnh trám thì bỏ phần b-roll của mẫu gốc; có ảnh/clip thì chèn kèm màn nhòe trắng.

## Ảnh bìa TikTok
- Still `DaoPhoThumb` (`src/styles/daoPho/DaoPhoThumb.tsx`), props ví dụ `projects/ocean-park-2/thumb.json`; nền = khung hình 4K đẹp nhất (mỉm cười, thấy biển dự án).
- Không để chữ che mặt: dòng nhỏ trên đầu (y≈230), tiêu đề chính ngang ngực có lớp đen mờ (y≈1060), viên xanh dưới. Kiểm thử cắt 3:4 ở giữa (lưới kênh TikTok).
- Xuất: `npx remotion still src/index.ts DaoPhoThumb out/<du-an>/thumbnail.png --props=<thumb.json> --scale=2`.
