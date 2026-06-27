#!/bin/zsh

set -euo pipefail

export PATH="/opt/homebrew/opt/node@24/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export NODE_ENV="production"
export HOST="127.0.0.1"
export PORT="5001"

BACKEND_DIR="$HOME/Projects/soguk-depo/backend"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] TAÇ Soğuk Depo başlatılıyor."

if [[ ! -d "$BACKEND_DIR" ]]; then
  echo "HATA: Backend klasörü bulunamadı: $BACKEND_DIR"
  exit 1
fi

if [[ ! -f "$BACKEND_DIR/server.js" ]]; then
  echo "HATA: server.js bulunamadı."
  exit 1
fi

cd "$BACKEND_DIR"

echo "PostgreSQL bağlantısı bekleniyor..."

for attempt in {1..60}; do
  if /opt/homebrew/bin/pg_isready \
    -h 127.0.0.1 \
    -p 5432 \
    >/dev/null 2>&1; then

    echo "[$(date '+%Y-%m-%d %H:%M:%S')] PostgreSQL hazır."
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Node sunucusu başlatılıyor."

    exec /opt/homebrew/opt/node@24/bin/node server.js
  fi

  sleep 2
done

echo "HATA: PostgreSQL 120 saniye içinde hazır olmadı."
exit 1
