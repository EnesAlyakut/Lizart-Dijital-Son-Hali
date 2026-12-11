#!/usr/bin/env bash
# Lizart Dijital — paylaşımlı sunucuya (Caddy + Docker, başka müşteri siteleri) güvenli kurulum/güncelleme.
# Diğer sitelere, portlara ve güvenlik duvarına DOKUNMAZ. Site yalnızca Docker ağ geçidinde dinler; dışarıya Caddy açar.
#   bash deploy/sunucu-kur.sh          → kodu çeker, derler, PM2 ile (yeniden) başlatır
#   bash deploy/sunucu-kur.sh --caddy  → ayrıca Caddy'de lizartdijital.com'u bu siteye yönlendirir (bir kez yeterli)
set -euo pipefail

APP="$(cd "$(dirname "$0")/.." && pwd)"   # git deposu
DATA="/var/lib/lizart-yeni"                # kalıcı veri (veritabanı, ekler, yedekler) — git çekişleri bunu ezmez
ENVF="/root/lizart-yeni.env"               # gizli ayarlar
HOST="172.16.0.1"; PORT="3010"             # docker0: yalnızca sunucu ve kapsayıcılar erişir
NAME="lizart-yeni"
CADDYFILE="/root/lazoglukuruyemis/Caddyfile"; CADDY="lazoglukuruyemis-caddy-1"
DOMAIN="lizartdijital.com"

say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mHATA: %s\033[0m\n' "$*"; exit 1; }

node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=13)?0:1)' || die "Node 22.13 veya üstü gerekli."
command -v pm2 >/dev/null || die "pm2 bulunamadı."

say "1/5 Kod güncelleniyor"
git -C "$APP" pull --ff-only

say "2/5 Veri ve ayarlar"
mkdir -p "$DATA/uploads" "$DATA/media" "$DATA/backups"
if [ ! -f "$DATA/lizart.db" ]; then cp "$APP/data/lizart.db" "$DATA/lizart.db"; echo "İlk kurulum: depodaki veritabanı kopyalandı."; else echo "Mevcut veritabanı korunuyor."; fi
if [ ! -f "$ENVF" ]; then
  read -r -p "Yönetim e-postası: " ADMIN_EMAIL
  while :; do
    read -r -s -p "Yönetim şifresi (en az 12 karakter; tırnak, # ve boşluk kullanmayın): " P1; echo
    read -r -s -p "Şifre (tekrar): " P2; echo
    [ "$P1" = "$P2" ] || { echo "Şifreler aynı değil."; continue; }
    [ ${#P1} -ge 12 ] || { echo "En az 12 karakter."; continue; }
    case "$P1" in *\'*|*\"*|*\#*|*" "*) echo "Tırnak, # ve boşluk kullanmayın."; continue;; esac
    break
  done
  umask 077
  printf "NODE_ENV=production\nSITE_URL=https://%s\nDATA_DIR=%s\nADMIN_EMAIL='%s'\nADMIN_PASSWORD='%s'\nSESSION_SECRET='%s'\n" \
    "$DOMAIN" "$DATA" "$ADMIN_EMAIL" "$P1" "$(openssl rand -hex 32)" > "$ENVF"
  unset P1 P2
  echo "Ayarlar kaydedildi: $ENVF"
fi

say "3/5 Bağımlılıklar ve derleme"
cd "$APP"
npm ci --no-audit --no-fund
SITE_URL="https://$DOMAIN" DATA_DIR="$DATA" NODE_ENV=production npm run build

say "4/5 PM2 ile başlatılıyor ($HOST:$PORT)"
if pm2 describe "$NAME" >/dev/null 2>&1; then pm2 delete "$NAME" >/dev/null; fi
pm2 start "$APP/node_modules/next/dist/bin/next" --name "$NAME" --cwd "$APP" --node-args="--env-file=$ENVF" -- start -H "$HOST" -p "$PORT"
pm2 save >/dev/null
sleep 4
CODE="$(curl -s -o /dev/null -w '%{http_code}' "http://$HOST:$PORT/" || true)"
[ "$CODE" = "200" ] || die "Site yanıt vermedi (kod: $CODE). Loglar: pm2 logs $NAME"
echo "Site yerelde çalışıyor (200)."

say "Görseller önceden hazırlanıyor (ilk ziyaretçi beklemesin)"
# Site haritasındaki her sayfanın görsel boyutları bir kez istenir; aynı anda en çok 3 iş (diğer siteleri yormamak için).
BASE="http://$HOST:$PORT"
curl -s "$BASE/sitemap.xml" | grep -o '<loc>[^<]*' | sed -E "s#<loc>https?://[^/]+#$BASE#" | sort -u > /tmp/lizart-sayfalar.txt
while read -r u; do curl -s "$u"; done < /tmp/lizart-sayfalar.txt | grep -o '/_next/image?url=[^" ,]*' | sed 's/&amp;/\&/g' | sort -u > /tmp/lizart-gorseller.txt
xargs -P 3 -I{} curl -s -o /dev/null -H 'Accept: image/webp,*/*' "$BASE{}" < /tmp/lizart-gorseller.txt || true
echo "$(wc -l < /tmp/lizart-sayfalar.txt) sayfa, $(wc -l < /tmp/lizart-gorseller.txt) görsel boyutu hazırlandı."

if [ "${1:-}" = "--caddy" ]; then
  say "5/5 Caddy yönlendirmesi (yalnızca $DOMAIN bloğu)"
  BAK="$CADDYFILE.$(date +%Y%m%d-%H%M%S).bak"
  cp "$CADDYFILE" "$BAK"
  # Yalnızca lizartdijital.com bloğundaki reverse_proxy satırı değişir.
  sed -i "/^$DOMAIN, www.$DOMAIN {/,/^}/ s#reverse_proxy host.docker.internal:[0-9]*#reverse_proxy host.docker.internal:$PORT#" "$CADDYFILE"
  if docker exec "$CADDY" caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1 \
     && docker exec "$CADDY" caddy reload --config /etc/caddy/Caddyfile; then
    echo "Caddy yeniden yüklendi. Yedek: $BAK"
  else
    cp "$BAK" "$CADDYFILE"; die "Caddy ayarı doğrulanamadı; eski hâline döndürüldü."
  fi
  grep -A3 "^$DOMAIN" "$CADDYFILE"
else
  say "5/5 Caddy değiştirilmedi (yönlendirmek için: bash deploy/sunucu-kur.sh --caddy)"
fi
say "Bitti. Loglar: pm2 logs $NAME"
