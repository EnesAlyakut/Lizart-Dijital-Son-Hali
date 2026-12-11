#!/usr/bin/env bash
# Lizart Dijital — Ubuntu 24.04 sunucu kurulumu / güncellemesi.
# Kullanım (root olarak):  bash /root/kurulum.sh
# İlk çalıştırmada: Node.js, nginx, HTTPS sertifikası, servis ve güvenlik duvarı kurulur; yönetim e-postası ve şifresi sorulur.
# Sonraki çalıştırmalarda: yalnızca site kodu güncellenir; veritabanı ve ayarlar KORUNUR.
set -euo pipefail

DOMAIN="lizartdijital.com"
APP="/var/www/lizart"          # site kodu
DATA="/var/lib/lizart"         # veritabanı, yüklenen dosyalar, yedekler (kalıcı)
ENVF="/etc/lizart.env"         # gizli ayarlar (yalnızca root ve servis okur)
SITE_TGZ="/root/lizart-site.tar.gz"
DATA_TGZ="/root/lizart-data.tar.gz"

say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mHATA: %s\033[0m\n' "$*"; exit 1; }

[ "$(id -u)" -eq 0 ] || die "Bu betiği root olarak çalıştırın."
[ -f "$SITE_TGZ" ] || die "$SITE_TGZ bulunamadı. Önce paketleri /root klasörüne yükleyin."

say "1/8 Sistem paketleri kuruluyor"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl ca-certificates gnupg nginx certbot python3-certbot-nginx ufw openssl tar

say "2/8 Node.js 24 kontrol ediliyor"
if ! command -v node >/dev/null || ! node -e 'process.exit(+process.versions.node.split(".")[0] >= 22 ? 0 : 1)'; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y nodejs
fi
node -v

say "3/8 Uygulama kullanıcısı ve klasörler"
id lizart >/dev/null 2>&1 || useradd --system --create-home --home-dir /home/lizart --shell /usr/sbin/nologin lizart
mkdir -p "$APP" "$DATA"

say "4/8 Site kodu açılıyor"
# Eski derleme ve paketler temizlenir; kod yeni paketten gelir.
rm -rf "$APP/.next" "$APP/src" "$APP/public"
tar -xzf "$SITE_TGZ" -C "$APP"

if [ -f "$DATA/lizart.db" ]; then
  echo "Mevcut veritabanı korunuyor: $DATA/lizart.db"
else
  [ -f "$DATA_TGZ" ] || die "$DATA_TGZ bulunamadı (ilk kurulumda veritabanı paketi gerekir)."
  tar -xzf "$DATA_TGZ" -C "$DATA"
  rm -f "$DATA/lizart.db-wal" "$DATA/lizart.db-shm"
  echo "Veritabanı yüklendi."
fi
mkdir -p "$DATA/uploads" "$DATA/media" "$DATA/backups"

say "5/8 Gizli ayarlar"
if [ ! -f "$ENVF" ]; then
  echo "Yönetim paneline giriş bilgilerini belirleyin (bunlar yalnızca bu sunucuda saklanır)."
  read -r -p "Yönetim e-postası: " ADMIN_EMAIL
  while :; do
    read -r -s -p "Yönetim şifresi (en az 12 karakter, tırnak ve ters bölü (\) kullanmayın): " P1; echo
    read -r -s -p "Şifre (tekrar): " P2; echo
    [ "$P1" = "$P2" ] || { echo "Şifreler aynı değil, tekrar deneyin."; continue; }
    [ ${#P1} -ge 12 ] || { echo "Şifre en az 12 karakter olmalı."; continue; }
    break
  done
  SECRET="$(openssl rand -base64 48 | tr -d '\n=+/')"
  umask 077
  cat > "$ENVF" <<EOF
NODE_ENV=production
SITE_URL=https://$DOMAIN
DATA_DIR=$DATA
ADMIN_EMAIL=$ADMIN_EMAIL
ADMIN_PASSWORD=$P1
SESSION_SECRET=$SECRET
EOF
  unset P1 P2 SECRET
  chmod 600 "$ENVF"
  echo "Ayarlar kaydedildi: $ENVF"
else
  echo "Mevcut ayarlar kullanılıyor: $ENVF (şifreyi değiştirmek için bu dosyayı düzenleyip 'systemctl restart lizart' çalıştırın)."
fi

chown -R lizart:lizart "$APP" "$DATA"

say "6/8 Bağımlılıklar kuruluyor ve site derleniyor (birkaç dakika sürebilir)"
sudo -u lizart -H bash -c "
  set -e
  cd '$APP'
  npm ci --no-audit --no-fund
  # Görsel optimizasyonu için Linux sharp modülü (eksikse kurulur)
  node -e \"require('sharp')\" 2>/dev/null || npm install --no-save --no-audit --no-fund sharp
  SITE_URL='https://$DOMAIN' DATA_DIR='$DATA' NODE_ENV=production npm run build
"

say "7/8 Servis (systemd) ve nginx"
cat > /etc/systemd/system/lizart.service <<EOF
[Unit]
Description=Lizart Dijital web sitesi
After=network.target

[Service]
Type=simple
User=lizart
WorkingDirectory=$APP
EnvironmentFile=$ENVF
ExecStart=$APP/node_modules/.bin/next start -H 127.0.0.1 -p 3000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable lizart >/dev/null
systemctl restart lizart

if [ ! -f /etc/nginx/sites-available/lizart ]; then
cat > /etc/nginx/sites-available/lizart <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name lizartdijital.com www.lizartdijital.com;
    client_max_body_size 15m;

    # www → alan adının kendisi
    if ($host = www.lizartdijital.com) { return 301 $scheme://lizartdijital.com$request_uri; }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 60s;
    }
}
EOF
fi
ln -sf /etc/nginx/sites-available/lizart /etc/nginx/sites-enabled/lizart
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

ufw allow OpenSSH >/dev/null
ufw allow 'Nginx Full' >/dev/null
ufw --force enable >/dev/null

say "8/8 HTTPS sertifikası"
IP="$(curl -4 -s https://api.ipify.org || true)"
DNS_IP="$(getent ahostsv4 "$DOMAIN" | awk 'NR==1{print $1}' || true)"
if [ -n "$IP" ] && [ "$IP" = "$DNS_IP" ]; then
  if [ ! -d "/etc/letsencrypt/live/$DOMAIN" ]; then
    certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --redirect --agree-tos --register-unsafely-without-email -n \
      || echo "Sertifika alınamadı. www kaydı henüz yayılmamış olabilir; birkaç dakika sonra şunu çalıştırın: certbot --nginx -d $DOMAIN -d www.$DOMAIN --redirect"
  else
    certbot renew --quiet || true
  fi
else
  echo "UYARI: $DOMAIN bu sunucuyu ($IP) göstermiyor (şu an: ${DNS_IP:-yok})."
  echo "Hostinger DNS'te A kaydı @ ve www için $IP girin; yayıldıktan sonra şunu çalıştırın:"
  echo "  certbot --nginx -d $DOMAIN -d www.$DOMAIN --redirect"
fi

sleep 3
CODE="$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/ || true)"
say "Bitti. Site yanıtı: $CODE"
echo "Site:  https://$DOMAIN"
echo "Panel: https://$DOMAIN/yonetim"
echo "Loglar: journalctl -u lizart -f"
