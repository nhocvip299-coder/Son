# Dự án Son — dựng video BĐS dọc bằng Remotion

Người dùng điều khiển từ iPhone/iPad bằng tiếng Việt. Trả lời tiếng Việt, ngắn gọn.

## Yêu cầu cố định của người dùng (bắt buộc áp dụng)
- **Không xuất bản "chạy chữ từng chữ"** (`WordByWord`) trừ khi người dùng yêu cầu; chỉ xuất bản thường.
- Chữ hiệu ứng phải giống mẫu CapCut: đủ độ bóng/phát sáng, chuyển động mượt (có vào + thoát), **sound effect phải nghe rõ** trên giọng nói (kiểm bằng đo năng lượng cao tần quanh mốc SFX).
- **Khi nhân vật đang nói trong khung: chữ/hiệu ứng không được đè lên mặt.** Đặt chữ ở vùng ngực/dưới hoặc vùng trời trống; kiểm bằng ảnh tĩnh tại mọi mốc chữ có mặt người (tính cả punch-in phóng to).
- Gửi bản xem nhanh (~60 MB) qua SendUserFile; bản đầy đủ để trong `out/`.
- **Mỗi lần xong clip hoàn chỉnh: làm thêm ảnh bìa (thumbnail 1080×1920, composition `RefThumbnail`) và caption riêng cho TikTok và Facebook Reels** (lưu `out/<dự-án>/caption.txt`, số liệu chỉ lấy từ lời trong video).
- Không sửa/xóa file gốc; video gốc/mẫu không đưa lên Git.

## Quy trình chuẩn
1. Tải video (Drive: `drive.usercontent.google.com/download?id=...&confirm=t`), tạo proxy H.264 1080x1920 (HEVC không giải mã được trong Chromium).
2. `analyze` + `transcribe` (whisper.cpp large-v3-turbo, đường dẫn tuyệt đối) → sửa lỗi tên riêng bằng `projects/<du-an>/asr-fixes.json`.
3. Kịch bản neo theo chỉ số từ → plan → preview stills → render 60fps → `master-audio` (-14 LUFS) → `qc`.
4. Skills: `mau-son-bds` (phong cách đã chốt Happy Home / Kinh Đô — MẶC ĐỊNH cho video BĐS của em Sơn; gói zip: `scripts/mau-son/pack.sh`), `reference-video-edit-thinking` (phong cách + tư duy editor video mẫu — MẶC ĐỊNH cho video kiểu chia sẻ kiến thức/BĐS), `mau-hong-dang` (phong cách), `text-presets-bds` (40 preset CapCut từ dữ liệu thật).

## Sở thích đã chốt (video Happy Home, 11/2026)
- Font: chữ trắng **Phudu** (đổi 12/2026, trước là Nexa/Kasepi), chữ nhấn Phudu. Không Poppins/Anton/Netto (lỗi dấu).
- Font chữ (12/2026, người dùng chốt "tự triển khai"): cặp BĐS cao cấp theo Phú Films **Montserrat + Playfair Display Italic** cho khối chữ lớn/khối huyvid/sơ đồ tư duy; số chốt kiểu chuyên gia giữ Phudu. Nguyên tắc "không quá 3 font". Màu khối lớn: gradient xanh (lopphovlog). Có bộ font Phú Films (1FTV VIP Borish + UTM Bebas cho dự án đầu tư; VL Analogue + MTD Brand Pro cho shophouse) thì thay vào.
- Cảnh trám: CHỈ trám khi không có hình người hoặc người nói đang liếc đọc kịch bản (đo `gaze.py`); đoạn nói tự nhiên giữ mặt. Đoạn giải thích khái niệm (vd voucher) → cảnh minh họa động tự thiết kế.
- Cảnh trám không phủ kín: thu người nói vào khung góc; điểm nhấn dùng animation.
- Chữ hiện kiểu gõ (không tiếng gõ phím). SFX = bộ pack TikTok, nhỏ hơn giọng 10 dB (sfx-level.py -10); giọng giữ nguyên.
- Gửi khung hình timeline để duyệt TRƯỚC khi render; khi người dùng ưu tiên thời gian chỉ render 1 bản (có thể bỏ bản chạy chữ).
- Tài nguyên không lên Git (SFX pack, font Nexa): gói zip tạo bằng `scripts/refedit/pack-assets.sh`, cài bằng `install-assets.sh`.
- Cảnh trám: dùng cảnh minh họa động tông trầm sang (scenes.tsx), không nền đen; đoạn liếc kịch bản → cảnh trám (gaze.py). Xem thử nhanh: `scripts/refedit/_preview.mjs`.
- Chữ: viền tối sát cạnh (nét căng) + GIỮ quầng phát sáng; chữ đỏ có hiệu ứng thoát (lóe sáng, phóng to, tan nhòe 0.3s cuối).
- Màu chữ nhấn = ĐỎ GỐC của skill (lõi hồng-trắng, viền đỏ), chỉ thêm viền tối sát cạnh cho nét (`ACCENT_MODE = "goc"` trong tokens.ts). Đã thử xanh mệnh Mộc, vàng nghệ → người dùng quay về đỏ gốc.
