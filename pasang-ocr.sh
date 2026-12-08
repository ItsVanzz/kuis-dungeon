#!/usr/bin/env bash
# Unduh dan buka paket Tesseract ke folder ini, tanpa memasangnya ke sistem. Khusus Arch/CachyOS.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$D/pkg" "$D/opt"
if ! ln -sf x "$D/opt/.uji" 2>/dev/null; then
  echo "Drive ini tidak mendukung symlink (misalnya exFAT). OCR portabel butuh ext4 atau btrfs." >&2
  exit 1
fi
rm "$D/opt/.uji"
urls="$(pacman -Sp --print-format '%l' tesseract tesseract-data-ind tesseract-data-eng poppler)"
for url in $urls; do
  case "$url" in
    file://*) src="${url#file://}"; f="$D/pkg/$(basename "$src")"; cp "$src" "$f"; cp "$src.sig" "$f.sig" ;;
    *) f="$D/pkg/$(basename "$url")"; curl -fL "$url" -o "$f"; curl -fL "$url.sig" -o "$f.sig" ;;
  esac
  pacman-key --verify "$f.sig" "$f"   # berhenti bila tanda tangan paket tidak sah
  bsdtar -xf "$f" -C "$D/opt"
done
echo "Selesai. Jalankan: bash jalankan.sh"
