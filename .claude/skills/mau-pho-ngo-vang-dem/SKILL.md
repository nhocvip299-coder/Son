---
name: mau-pho-ngo-vang-dem
description: Dựng video dọc theo mẫu "Phở Ngõ Vàng Đêm" (tự viết lại bằng Remotion từ video xem trước công khai của AutoSocial) — đồ ăn/quán ăn/đặc sản, tông gỗ tối – vàng ấm; chữ viết tay vàng + chữ có chân trắng, phụ đề từ khóa vàng, thẻ cam đánh số, con số vàng nổi khối, huy hiệu tròn, thanh gỗ viền vàng, nút vàng, ba dải nâu–cam–vàng chuyển cảnh. Dùng khi người dùng nói "phở ngõ vàng đêm", "kiểu quán phở", hoặc cần video bán món ăn/đặc sản.
---

# Mẫu Phở Ngõ Vàng Đêm

Học từ `autosocial.topexpert.vn/pho-ngo-vang-dem/preview.mp4` (công khai). Bản gốc là mẫu trả phí (gói Pro): không tải/lách file của mẫu; nếu người dùng có file .zip thì họ tự gửi. Dự án đầu tiên: `projects/ga-dong-tao`.

- Code: `src/styles/phoNgo/PhoNgoEdit.tsx`, composition `PhoNgoEdit`, plan `PhoNgoPlan`.
- Màu: vàng `#F5B93A`, cam `#E8641B`, nâu gỗ `#2A1608`, trắng. Font: Dancing Script 700, Playfair Display 900 (số `lnum`), Be Vietnam Pro 700/800.
- Cue: `tieude` (đầu video), `pd` (phụ đề 2 tầng), `the` (thẻ cam, thay phụ đề trong đoạn liệt kê), `so`, `huyhieu`, `thanh`, `nut`, `dai` (chuyển cảnh; `at` = lúc phủ kín, đổi `shots` đúng mốc đó, đặt vào chỗ ngắt hơi).
- `shots`: phóng/dời khung. Nguồn cắt từ 4K (vd 1620x2880) để phóng gần vẫn nét.
- Bản từng chữ: bỏ `pd`, thêm `words` + `wordsY 1235`, giữ các khối còn lại.
- SFX: `sfxKit: "d"` = bộ game/reward theo mẫu TikTok người dùng gửi (`scripts/style/sfx_kit_game.py`, tự tổng hợp, không cắt âm gốc vì bản quyền): tiêu đề=chan, dải=riser+woosh, số=levelup/unlock, huy hiệu/thanh=reward, thẻ=coin, nút=click+choir, phụ đề=click, `extraSfx` blast khi phóng cận. Âm được khớp đường bao theo mẫu (`sfx_kit_game_env.npz`) và chuẩn hóa cùng độ to; giữ thấp hơn giọng ~16–22 dB (cửa sổ 200 ms; mức 4–9 và 10–15 dB người dùng đều chê to). Bỏ trống = bộ `vd-c-*`. Đổi SFX không cần render lại hình: render `--codec=wav` rồi ghép.
- giọng gốc to thì đặt `voiceVolume` để SFX nổi, master đưa về -14 LUFS. Kiểm bằng `scripts/style/sfx_check.py` (âm mix/giọng đã lọc highpass 2,5 kHz).
- Mốc từ: whisper `-dtw large.v3.turbo` + `scripts/pipeline/dtw_words.py`; DTW có thể bỏ sót câu, đối chiếu với `transcribe.mjs`.
- Phụ đề phải giữ ≥0,35 s sau từ cuối. Số/huy hiệu đặt bên phía trống, không đè mặt hoặc món ăn (kiểm bằng `scripts/style/stills.mjs`).
- Xuất 4K: nguồn `src-hq.mp4` (cắt từ file gốc 4K, x264 CRF 6), `remotion render ... --scale=2 --jpeg-quality=100 --crf=14 --muted`, ghép tiếng đã master bằng `-c copy`. Khoảng 25 phút/bản 40 giây, ~180 MB.
