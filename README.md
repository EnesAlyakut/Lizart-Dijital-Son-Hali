# Lizart Dijital web sitesi

Next.js 16 (App Router, TypeScript), Tailwind CSS 4 ve Node'un yerleşik SQLite veritabanı ile çalışır.
Ayrı bir veritabanı sunucusu gerekmez; veriler `data/lizart.db` dosyasında, yüklenen dosyalar `data/` altında tutulur.

## Kurulum

1. Node.js 22.13 ya da üstünü kurun (24 önerilir).
2. Bu klasörde: `npm install`
3. `.env.example` dosyasını `.env.local` adıyla kopyalayıp doldurun:
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` (en az 12 karakter): yönetim paneli girişi
   - `SESSION_SECRET`: en az 32 karakterlik rastgele bir değer
   - `SITE_URL`: sitenin yayındaki adresi (canonical, sitemap ve paylaşım etiketleri için)
   - `PAYMENT_PROVIDER=test`: geliştirmede test modu (yayında ayrıntı için “Yayına alma” bölümüne bakın)
   - `DATA_DIR` (isteğe bağlı): veri klasörü, varsayılan `./data`
4. Geliştirme: `npm run dev` → http://localhost:3000
5. Yayın: `npm run build` ardından `npm start`

İlk çalıştırmada veritabanı oluşturulur ve örnek içerik (hizmetler, paketler, konsept projeler, blog yazıları, yasal sayfa taslakları) eklenir.

## Yönetim paneli

`/yonetim` adresinden giriş yapın. Panelden şunları yönetebilirsiniz:
ana sayfa metinleri ve görselleri, SSS, hizmetler, paketler (fiyat ve satış durumu), projeler, blog (taslak ve yayın),
Hakkımızda ve yasal sayfalar, iletişim ve sosyal medya bilgileri, varsayılan SEO, medya yükleme,
teklif ve iletişim talepleri (durum ve iç not), siparişler.

## Satış ve teklif akışı

- Fiyatı girilmiş ve satış durumu “Satın alınabilir” olan paketler sitede **Satın Al** düğmesiyle sepete eklenir.
  Fiyat girilmeyen paketlerde **Teklif Al** görünür. Başlangıçta tüm paketler teklif modundadır.
- Sepetteki fiyatlar her adımda sunucuda veritabanından yeniden hesaplanır.
- Kart bilgileri bu uygulamada alınmaz ve saklanmaz.
- **Test modu:** `PAYMENT_PROVIDER=test` iken ödeme sayfası gerçek tahsilat yapmayan bir test ekranıdır. Siparişler panelde **TEST** etiketiyle görünür, sipariş sayfasında “gerçek ödeme alınmadı” uyarısı bulunur.
- **Gerçek ödeme bağlamak:** `src/lib/payments.ts` içindeki `PaymentProvider` arayüzünü seçtiğiniz sağlayıcı (iyzico, PayTR, Stripe vb.) için uygulayın, `PROVIDERS` listesine ekleyin, anahtarları `.env.local`'a koyun ve sağlayıcının bildirim adresini `/api/odeme/webhook` olarak tanımlayın. “Ödendi” durumu yalnızca sağlayıcı doğrulamasıyla yazılır; panelden elle verilemez.

## Güvenlik

- Yönetici oturumu `httpOnly` çerez ve veritabanındaki oturum kaydıyla tutulur; her panel sayfası ve eylemi yetkiyi yeniden denetler.
- Giriş denemeleri ve formlar hız sınırlıdır; formlarda bot tuzağı ve imzalı zaman damgası vardır; tüm girdiler sunucuda doğrulanır.
- Teklif ekleri (PDF, PNG, JPG, WEBP, DOCX, XLSX, PPTX, ZIP, en fazla 10 MB) dosya imzası kontrol edilerek rastgele adla saklanır ve yalnızca yönetici indirebilir.
- Gizli anahtarlar yalnızca `.env.local` içindedir; bu dosya ve `data/` klasörü sürüm kontrolüne girmez.

## Yayına almadan önce

- Panelden iletişim bilgilerini, sosyal medya bağlantılarını ve WhatsApp numarasını girin (boş alanlar sitede görünmez).
- Yasal sayfa taslaklarını bir hukuk danışmanıyla tamamlayın (`/yonetim/sayfalar`).
- Paket fiyatlarını belirleyecekseniz panelden girin; aksi hâlde teklif modu kalır.
- Gerçek müşteri işlerini, müşterinin izniyle ve “Konsept çalışma” işaretini kaldırarak ekleyin.
- `SITE_URL` değerini gerçek alan adınızla değiştirin; `data/` klasörünü düzenli yedekleyin.
- Barındırma: kalıcı diski olan bir Node sunucusu gerekir (VPS, Render, Railway vb.). Dosya sistemi her dağıtımda sıfırlanan ortamlarda (örneğin Vercel) SQLite yerine harici bir veritabanı gerekir.

## Yayına alma

### Gereksinimler

- Node.js **22.13 veya üstü** (24 önerilir). Yerleşik `node:sqlite` bu sürümden itibaren bayraksız çalışır.
- Kalıcı diski olan bir sunucu (VPS, Render, Railway vb.). Dosya sistemi her dağıtımda sıfırlanan ortamlar (örneğin Vercel) uygun değildir.
- HTTPS sağlayan bir ters vekil sunucu (nginx, Caddy). Uygulamanın portu (3000) internete doğrudan açık olmamalı.

### Ortam değişkenleri

Sunucuda ortam değişkeni olarak tanımlayın. **Geliştirmedeki `.env.local` dosyasını asla sunucuya kopyalamayın.**

| Değişken | Açıklama |
| --- | --- |
| `ADMIN_EMAIL` | Panel girişi e-postası. Geliştirmedeki demo değeri değiştirin. |
| `ADMIN_PASSWORD` | Yeni, başka yerde kullanılmayan güçlü bir şifre (en az 12, önerilen 16+ karakter). |
| `SESSION_SECRET` | En az 32 karakterlik yeni rastgele değer. Üretmek için: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`. Değiştirmek tüm oturumları kapatır. |
| `SITE_URL` | Sitenin gerçek adresi, sonda `/` olmadan (ör. `https://lizartdijital.com`). Hem `npm run build` hem `npm start` sırasında tanımlı olmalı; yoksa canonical, sitemap, robots ve paylaşım adresleri `localhost` olur. Değişirse yeniden derleyin. |
| `PAYMENT_PROVIDER` | Gerçek ödeme sağlayıcısının adı. Yayında tanımlı değilse online ödeme kapalıdır ve paketler “Satın al” moduna alınamaz. `test` canlı alan adında kullanılmamalı. |
| `DATA_DIR` | Veritabanı, yedekler ve yüklemelerin klasörü; kalıcı diskte mutlak bir yol (ör. `/var/lib/lizart`). Varsayılan: `./data`. |

### Çalıştırma

- `npm ci && npm run build && npm start` komutlarını pm2 veya systemd gibi bir süreç yöneticisiyle çalıştırın.
- **Tek kopya** çalıştırın: SQLite (WAL modu) tek yazıcılıdır; birden fazla örnek aynı veritabanını paylaşmamalı.
- Ters vekil sunucu gerçek istemci adresini `X-Real-IP` başlığıyla iletmeli (nginx: `proxy_set_header X-Real-IP $remote_addr;`). Bu olmadan giriş ve form hız sınırları doğru çalışmaz.
- HTTPS alan adında doğrulandıktan sonra `next.config.ts` içindeki başlıklara HSTS (`Strict-Transport-Security`) ekleyin (dosyada not olarak duruyor).

### Veritabanını sunucuya taşıma

- Tercih edilen yol: panelde **Yedekler → Şimdi yedek al → İndir**. Bu tek ve tutarlı bir dosyadır; sunucuda `DATA_DIR/lizart.db` olarak koyun. Yanında `lizart.db-wal` / `lizart.db-shm` dosyası bulunmamalı.
- Alternatif: geliştirme sunucusunu durdurun, `PRAGMA wal_checkpoint(TRUNCATE);` çalıştırın ve yalnızca `lizart.db` dosyasını kopyalayın. Sunucu çalışırken kopyalamayın; son düzenlemeler `-wal` dosyasında kalmış olabilir.
- Dağıtım `DATA_DIR` klasörünün üzerine asla depodaki kopyayı yazmamalı.

### Yedekler

- Günde bir kez otomatik yedek alınır (uygulama açılışında ve panel kullanılırken); yedekler `DATA_DIR/backups` altında tutulur ve son 20 tanesi saklanır.
- Teklif ekleri (`DATA_DIR/uploads`) veritabanı yedeğine **dâhil değildir**. `DATA_DIR` klasörünün tamamını düzenli olarak sunucu dışına kopyalayın.
- Güncelleme: uygulamayı durdurun, yedek alın, yeni kodu dağıtın, başlatın. Şema değişiklikleri açılışta yedek alınarak otomatik uygulanır.

### Yayından önce zorunlu içerik

- Dört yasal sayfa (KVKK aydınlatma metni, gizlilik, çerez, hizmet koşulları) Türkçe ve İngilizce olarak gerçek şirket bilgileriyle doldurulmalı (`/yonetim/sayfalar`). Taslak hâlindeyken sitede yayımlanmazlar, oysa formlar bu metinlere onay ister.

## Görseller

Site görselleri veritabanında tutulur ve `/img/...` adresinden sunulur; fotoğraflar Unsplash lisansıyla alınmıştır (kaynaklar: `../araclar/fotograf-kaynaklari.md`).
Kendi görsellerinizi panelin Medya bölümünden yükleyebilirsiniz. Yapay zekâ ile üretmek isterseniz her alan için hazır
promptlar `../araclar/gorsel-promptlari.md` dosyasındadır.
