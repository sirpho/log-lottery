#!/usr/bin/env bash
#
# One-click packaging: build the front-end and produce a ready-to-deploy
# Docker bundle at release/log-lottery-docker.zip
#
# Usage:
#   bash scripts/build-docker-package.sh              # build + pack
#   bash scripts/build-docker-package.sh --skip-build # pack existing dist/
#
# The generated bundle:
#   log-lottery/
#     dist/          static files
#     Dockerfile     nginx-only, no Node needed on the server
#     nginx.conf
#     README.txt
#
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

STAGE_DIR="$ROOT_DIR/release/log-lottery"
ZIP_FILE="$ROOT_DIR/release/log-lottery-docker.zip"
SKIP_BUILD=0

for arg in "$@"; do
  case "$arg" in
    --skip-build) SKIP_BUILD=1 ;;
    -h|--help)
      cat <<'USAGE'
Usage:
  bash scripts/build-docker-package.sh              # build + pack
  bash scripts/build-docker-package.sh --skip-build # pack existing dist/

Output:
  release/log-lottery-docker.zip
    log-lottery/
      dist/          static files
      Dockerfile     nginx-only, no Node needed on the server
      nginx.conf
      README.txt
USAGE
      exit 0
      ;;
    *)
      echo "[error] unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

step() {
  printf '\n[%s/4] %s\n' "$1" "$2"
}

# ---------- 1. build ----------
step 1 "Building front-end (vite build) ..."
if [ "$SKIP_BUILD" -eq 0 ]; then
  npx vite build
else
  echo "        skipped (--skip-build)"
fi

if [ ! -f "$ROOT_DIR/dist/index.html" ]; then
  echo "[error] dist/index.html not found, build failed" >&2
  exit 1
fi

# ---------- 2. assemble ----------
step 2 "Assembling release directory ..."
rm -rf "$STAGE_DIR"
mkdir -p "$STAGE_DIR"
cp -R "$ROOT_DIR/dist" "$STAGE_DIR/dist"
cp "$ROOT_DIR/docker/nginx.conf" "$STAGE_DIR/nginx.conf"
cp "$ROOT_DIR/docker/Dockerfile.prebuilt" "$STAGE_DIR/Dockerfile"
# inject build time into the deploy readme
BUILD_TIME="$(date '+%Y-%m-%d %H:%M')"
sed "s|__BUILD_TIME__|$BUILD_TIME|" "$ROOT_DIR/docker/README-deploy.txt" > "$STAGE_DIR/README.txt"
echo "        build time: $BUILD_TIME"

# ---------- 3. zip ----------
step 3 "Creating zip ..."
rm -f "$ZIP_FILE"
mkdir -p "$ROOT_DIR/release"

if command -v zip >/dev/null 2>&1; then
  (cd "$ROOT_DIR/release" && zip -qr "$ZIP_FILE" "log-lottery")
else
  # Windows / Git Bash fallback: use PowerShell Compress-Archive
  PS_BIN=""
  for candidate in powershell.exe powershell pwsh; do
    if command -v "$candidate" >/dev/null 2>&1; then
      PS_BIN="$candidate"
      break
    fi
  done
  if [ -z "$PS_BIN" ]; then
    echo "[error] neither 'zip' nor 'powershell' is available, cannot create the archive" >&2
    exit 1
  fi
  WIN_STAGE="$STAGE_DIR"
  WIN_ZIP="$ZIP_FILE"
  if command -v cygpath >/dev/null 2>&1; then
    WIN_STAGE="$(cygpath -w "$STAGE_DIR")"
    WIN_ZIP="$(cygpath -w "$ZIP_FILE")"
  fi
  "$PS_BIN" -NoProfile -NonInteractive -Command \
    "\$ProgressPreference='SilentlyContinue'; Compress-Archive -Path '$WIN_STAGE' -DestinationPath '$WIN_ZIP' -CompressionLevel Optimal -Force"
fi

if [ ! -f "$ZIP_FILE" ]; then
  echo "[error] failed to create $ZIP_FILE" >&2
  exit 1
fi

# ---------- 4. done ----------
step 4 "Done"
FILE_COUNT="$(find "$STAGE_DIR/dist" -type f | wc -l | tr -d ' ')"
ZIP_SIZE="$(du -h "$ZIP_FILE" | cut -f1)"
echo "        package   : $ZIP_FILE"
echo "        size      : $ZIP_SIZE"
echo "        dist files: $FILE_COUNT"

cat <<'EOF'

Deploy on the server:
  unzip log-lottery-docker.zip && cd log-lottery
  docker build -t log-lottery:2.0 .
  docker run -d --name log-lottery -p 8080:80 --restart=always log-lottery:2.0
  # then open http://<server-ip>:8080/log-lottery/

EOF
