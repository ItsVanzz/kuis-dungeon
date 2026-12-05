#!/usr/bin/env bash
# Jalankan server dengan data, file sementara, dan HOME di folder ini (drive eksternal).
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$D/data" "$D/tmp" "$D/home"
export DATA_DIR="$D/data" TMPDIR="$D/tmp" HOME="$D/home" PYTHONDONTWRITEBYTECODE=1
if [ -x "$D/opt/usr/bin/tesseract" ]; then
  export PATH="$D/opt/usr/bin:$PATH"
  export LD_LIBRARY_PATH="$D/opt/usr/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
  export TESSDATA_PREFIX="$D/opt/usr/share/tessdata"
fi
exec python3 "$D/server.py"
