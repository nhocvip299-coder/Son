#!/usr/bin/env bash
# Dong goi skill mau-son-bds + code + tai nguyen ngoai Git (SFX pack) -> 1 file zip.
# Dung (o goc repo): bash scripts/mau-son/pack.sh [out.zip]
set -euo pipefail
cd "$(dirname "$0")/../.."
OUT="${1:-out/mau-son-bds-goi.zip}"
TMP="$(mktemp -d)"; D="$TMP/mau-son-bds"
mkdir -p "$D/skill" "$D/assets/sfx/pack" "$D/code"
cp -r .claude/skills/mau-son-bds/. "$D/skill/"
cp public/sfx/pack/tt-*.wav public/sfx/pack/ty*.wav "$D/assets/sfx/pack/"
for f in src/styles/textPresets/capcut/CapcutEdit.tsx src/compositions/MixBlocks.tsx src/compositions/HuyText.tsx \
         src/compositions/FontTest.tsx src/compositions/FontMatch.tsx src/compositions/StyleTest.tsx src/fontsource.d.ts \
         src/styles/refEdit src/lib/fonts.ts src/Root.tsx scripts/style/pano360.py scripts/refedit/gaze.py \
         scripts/refedit/finalize-plan.mjs scripts/pipeline projects/kinh-do-7m/build.mjs projects/kinh-do-7m/asr-fixes.json \
         package.json scripts/mau-son/install.sh; do
  mkdir -p "$D/code/$(dirname "$f")"; cp -r "$f" "$D/code/$f"
done
cp scripts/mau-son/install.sh "$D/"
cat > "$D/DOC-TRUOC.txt" <<'TXT'
GOI SKILL mau-son-bds (phong cach video BDS em Son: Happy Home Pho Hien, Lien ke Kinh Do 7m - 12/2026)
- skill/          : SKILL.md (quy trinh + luat da duyet) + references (tu duy text, file build mau)
- assets/sfx/pack : SFX bo TikTok @tongkronganclipper (tt-*) + 16 tieng go phim (ty1..16) - chi dung noi bo
- code/           : ban sao component Remotion + script (ban chinh trong repo Son, nhanh claude/zen-knuth-88deys)
Cai vao repo Son: bash install.sh <duong-dan-goi.zip>   (chay o thu muc goc repo)
Font: Montserrat, Playfair Display, Phudu tu @fontsource (npm install) - khong can file rieng.
TXT
mkdir -p "$(dirname "$OUT")"; rm -f "$OUT"
(cd "$TMP" && zip -qr - mau-son-bds) > "$OUT"
rm -rf "$TMP"; ls -la "$OUT"
