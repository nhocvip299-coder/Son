#!/usr/bin/env bash
# Cai goi mau-son-bds vao repo Son: skill + SFX pack (code da co san trong repo; ban trong goi de tham khao/khoi phuc).
# Dung (o thu muc goc repo): bash scripts/mau-son/install.sh <goi.zip> [--code]   (--code: ghi de ca code tu goi)
set -euo pipefail
ZIP="${1:?Can duong dan file goi .zip}"
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
TMP="$(mktemp -d)"; unzip -q "$ZIP" -d "$TMP"; S="$TMP/mau-son-bds"
mkdir -p "$ROOT/.claude/skills/mau-son-bds" "$ROOT/public/sfx/pack"
cp -r "$S/skill/." "$ROOT/.claude/skills/mau-son-bds/"
cp "$S"/assets/sfx/pack/*.wav "$ROOT/public/sfx/pack/"
if [ "${2:-}" = "--code" ]; then cp -r "$S/code/." "$ROOT/"; fi
rm -rf "$TMP"
echo "Da cai skill mau-son-bds + $(ls "$ROOT/public/sfx/pack" | wc -l) file SFX vao $ROOT"
