#!/bin/bash
# Rebuild the Word document and its PDF preview from project-elevate.md.
# Usage: ./update.sh   (run from anywhere)
set -e
D="$(cd "$(dirname "$0")" && pwd)"
SKILL=/root/.claude/skills/synced/23cc4801-305b-4804-b6a4-e53f1dedd8ed_34a58348-f49a-43b5-ba60-efc70a224d44/docx
node "$D/build-docx.cjs"
zip -d "$D/project-elevate.docx" '*/' >/dev/null 2>&1 || true
T=$(mktemp -d)
cp "$D/project-elevate.docx" "$T/"
(cd "$T" && python3 "$SKILL/scripts/office/soffice.py" --headless --convert-to pdf project-elevate.docx >/dev/null 2>&1)
cp "$T/project-elevate.pdf" "$D/project-elevate-preview.pdf"
python3 "$D/build-preview.py" >/dev/null
echo "Rebuilt project-elevate.docx and project-elevate-preview.pdf ($(pdfinfo "$D/project-elevate-preview.pdf" | awk '/Pages/{print $2}') pages)"
