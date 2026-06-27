#!/bin/zsh

set -euo pipefail
umask 077

PROJECT_DIR="$HOME/Projects/soguk-depo"
BACKEND_DIR="$PROJECT_DIR/backend"
ENV_FILE="$BACKEND_DIR/.env"

BACKUP_DIR="$HOME/TAC-Soguk-Depo-Yedekleri"
LOG_DIR="$HOME/Library/Logs/TACSogukDepo"
LOG_FILE="$LOG_DIR/backup.log"

export PATH="/opt/homebrew/bin:/usr/local/bin:/Applications/Postgres.app/Contents/Versions/latest/bin:/usr/bin:/bin:/usr/sbin:/sbin"

mkdir -p "$BACKUP_DIR"
mkdir -p "$LOG_DIR"

log_message() {
  local MESSAGE="[$(date '+%Y-%m-%d %H:%M:%S')] $1"
  echo "$MESSAGE" | tee -a "$LOG_FILE"
}

if [[ ! -f "$ENV_FILE" ]]; then
  log_message "HATA: .env dosyası bulunamadı: $ENV_FILE"
  exit 1
fi

PG_DUMP_BIN="$(command -v pg_dump || true)"
PG_RESTORE_BIN="$(command -v pg_restore || true)"
NODE_BIN="$(command -v node || true)"

if [[ -z "$PG_DUMP_BIN" ]]; then
  log_message "HATA: pg_dump komutu bulunamadı."
  exit 1
fi

if [[ -z "$NODE_BIN" ]]; then
  log_message "HATA: node komutu bulunamadı."
  exit 1
fi

TODAY="$(date '+%Y-%m-%d')"
TIMESTAMP="$(date '+%Y-%m-%d_%H-%M-%S')"

# Bugünün yedeği varsa ve --force kullanılmadıysa tekrar alma.
if [[ "${1:-}" != "--force" ]] && \
   find "$BACKUP_DIR" \
     -maxdepth 1 \
     -type f \
     -name "tac-soguk-depo-${TODAY}_*.dump" \
     -print -quit | grep -q .; then
  log_message "BİLGİ: Bugünün yedeği zaten var. İşlem atlandı."
  exit 0
fi

# .env içindeki DATABASE_URL değerini oku.
# Prisma tarafından kullanılan schema parametresini kaldır.
DATABASE_URL="$(
  "$NODE_BIN" - "$ENV_FILE" <<'NODE'
const fs = require("fs");

const envFile = process.argv[2];
const content = fs.readFileSync(envFile, "utf8");

const line = content
  .split(/\r?\n/)
  .find((item) => /^\s*DATABASE_URL\s*=/.test(item));

if (!line) {
  console.error("DATABASE_URL bulunamadı.");
  process.exit(1);
}

let value = line
  .replace(/^\s*DATABASE_URL\s*=\s*/, "")
  .trim();

if (
  (value.startsWith('"') && value.endsWith('"')) ||
  (value.startsWith("'") && value.endsWith("'"))
) {
  value = value.slice(1, -1);
}

const databaseUrl = new URL(value);
databaseUrl.searchParams.delete("schema");

process.stdout.write(databaseUrl.toString());
NODE
)"

if [[ -z "$DATABASE_URL" ]]; then
  log_message "HATA: DATABASE_URL okunamadı."
  exit 1
fi

FILE_NAME="tac-soguk-depo-${TIMESTAMP}.dump"
FINAL_FILE="$BACKUP_DIR/$FILE_NAME"
TEMP_FILE="$BACKUP_DIR/.${FILE_NAME}.tmp"

cleanup() {
  rm -f "$TEMP_FILE"
}

trap cleanup EXIT

log_message "BAŞLADI: PostgreSQL yedeği oluşturuluyor."

"$PG_DUMP_BIN" \
  --dbname="$DATABASE_URL" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file="$TEMP_FILE"

if [[ ! -s "$TEMP_FILE" ]]; then
  log_message "HATA: Oluşturulan yedek dosyası boş."
  exit 1
fi

if [[ -n "$PG_RESTORE_BIN" ]]; then
  "$PG_RESTORE_BIN" \
    --list "$TEMP_FILE" \
    > /dev/null
fi

mv "$TEMP_FILE" "$FINAL_FILE"
trap - EXIT

FILE_SIZE="$(wc -c < "$FINAL_FILE" | tr -d ' ')"

log_message "BAŞARILI: $FILE_NAME oluşturuldu. Boyut: $FILE_SIZE bayt."

find "$BACKUP_DIR" \
  -maxdepth 1 \
  -type f \
  -name "tac-soguk-depo-*.dump" \
  -mtime +30 \
  -delete

log_message "BİTTİ: 30 günden eski yedekler temizlendi."
