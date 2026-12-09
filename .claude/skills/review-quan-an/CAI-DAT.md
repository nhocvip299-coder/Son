# Cài skill review-quan-an sang phiên/kho khác
Giải nén `review-quan-an-skill.zip` vào gốc dự án Remotion (giữ nguyên đường dẫn):
- `.claude/skills/review-quan-an/` — skill (SKILL.md, caption-mau.txt)
- `scripts/review/` — prep_sources, speech_scan, build_plan, faces, person_matte, behind_fit, deliver, thumbnail
- `src/compositions/ReviewEdit.tsx`, `src/typography/KaraokeCaptions.tsx`, `src/styles/textPresets/capcut/WordByWord.tsx` — composition + phụ đề (có captionScale, zoom→zoomTo, lớp người sau chữ)
- `projects/lau-1205/` — mẫu EDL/plan mới nhất (Bếp Tổ Chim)
Cần thêm: `.venv` (numpy, opencv-python-headless<5, mediapipe==1.3.0), model `models/selfie_multiclass_256x256.tflite`, `apt-get install -y libegl1 libgles2`, whisper.cpp large-v3-turbo (scripts/pipeline/transcribe.mjs), SFX `bash scripts/get_mixkit_sfx.sh`.
Kho Son (nhánh claude/cool-knuth-71zh7l) đã có sẵn tất cả — phiên mới trên kho này chỉ cần gọi skill `review-quan-an`.
