#!/bin/bash
# Rebuild the Word document and its PDF preview from project-elevate.md.
# Usage: ./update.sh [name ...]   (run from anywhere; no names rebuilds every .md)
set -e
D="$(cd "$(dirname "$0")" && pwd)"
SKILL=/root/.claude/skills/synced/23cc4801-305b-4804-b6a4-e53f1dedd8ed_34a58348-f49a-43b5-ba60-efc70a224d44/docx
if [ $# -gt 0 ]; then FILES=(); for f in "$@"; do FILES+=("$D/${f%.md}.md"); done; else FILES=("$D"/*.md); fi
for SRC in "${FILES[@]}"; do
  B=$(basename "$SRC" .md)
  node "$D/build-docx.cjs" "$B.md" "$B.docx" >/dev/null
  zip -d "$D/$B.docx" '*/' >/dev/null 2>&1 || true
  T=$(mktemp -d); cp "$D/$B.docx" "$T/"
  (cd "$T" && python3 "$SKILL/scripts/office/soffice.py" --headless --convert-to pdf "$B.docx" >/dev/null 2>&1)
  cp "$T/$B.pdf" "$D/$B-preview.pdf"
  echo "Rebuilt $B.docx and $B-preview.pdf ($(pdfinfo "$D/$B-preview.pdf" | awk '/Pages/{print $2}') pages)"
done
python3 "$D/build-preview.py" >/dev/null
