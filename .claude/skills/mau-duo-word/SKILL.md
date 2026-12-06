---
name: mau-duo-word
description: Dựng video dọc theo mẫu "Duo Word" nam tính (học từ video mẫu đầu trang AutoSocial — người đàn ông nói ngoài trời khu đô thị): cặp chữ dẫn nhỏ trắng + từ khóa rất đậm vàng chanh/xanh dương vào bằng nhòe chuyển động ngang, đặt SAU người (tách người bằng MODNet). Dùng khi người dùng muốn video "nam tính", "kiểu AutoSocial", "chữ sau người", người vừa đi vừa nói (kể cả video AI).
---

# Mẫu Duo Word (nam tính)

Nguồn học: video `hero-landing.mp4` trên trang autosocial.topexpert.vn (chỉ xem, không đưa lên Git).

## Đặc trưng [XM = đã xem trên khung hình mẫu]
- Mỗi ý 1 cặp chữ: **chữ dẫn nhỏ** trắng mảnh (Be Vietnam Pro 500) + **từ khóa** Montserrat 900, chữ thường, màu `#EEF20A` vàng chanh / `#1F4EF2` xanh dương / trắng [XM].
- Từ khóa vào bằng nhòe ngang + giãn ngang → nét (~7 frame@30), thoát nhòe ngược + mờ 5 frame [XM vào, UD thoát].
- Từ khóa bật đúng lúc được nói (`keyAtMs`), chữ dẫn hiện trước.
- Chữ nằm **sau đầu/vai** người [XM] → cần lớp tách người.
- Không phụ đề liên tục ở bản thường; nhịp ~1 cặp / 1.5–3 s; punch-in nhẹ 1.08–1.1 ở ý chốt.
- SFX: `swish` lúc từ khóa vào (whoosh/impact bị giọng lấn — đã đo); `sparkle` ở tên dự án, `ding` ở CTA.

## Quy trình
1. Proxy 1080x1920 H.264; nếu video AI có logo ✦ góc dưới phải: `delogo` trước khi scale (Gemini/Veo 4K: `x=1712:y=3392:w=176:h=176`).
2. Tách người: `.venv/bin/python -I scripts/style/person_matte.py <proxy> <person.webm> --fps <fps nguồn>` (cần `onnxruntime numpy pillow huggingface_hub`; model `Xenova/modnet`; tải với `HF_HUB_DISABLE_XET=1`).
3. `transcribe` (đường dẫn tuyệt đối) → **căn mốc từ bằng DTW** (`whisper-cli ... -dtw large.v3.turbo -ojf` rồi `scripts/pipeline/dtw_words.py`; mốc mặc định lệch sớm ~2 s) → sửa ASR → `build-plan.mjs` (xem `projects/ocean-park-2/build-plan.mjs`, kịch bản neo chỉ số từ).
4. Ảnh xem trước: `npx remotion still src/index.ts DuoEdit ... --props=<plan.json> --frame=N`.
5. Render 60fps → `master-audio` → `qc`. Luôn xuất thêm bản chạy chữ (`words` trong plan).

## Quy tắc bố cục (rút ra khi dựng)
- Áo trắng / nền sáng: đặt cặp chữ ở vùng trời trên đầu (`y≈235`), chỉ chồng nhẹ lên đỉnh đầu; dùng `topShade≈0.3`.
- Chữ chạy từng chữ trên áo trắng: bật viền đen `wordsOutline` (mặc định 10px).
- Xanh dương trên trời xanh: component tự thêm viền sáng mảnh.
- Code: `src/styles/duoWord/DuoEdit.tsx` (`DuoPair`, `DuoEdit`, composition `DuoEdit`).
