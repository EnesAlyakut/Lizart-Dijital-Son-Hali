# Lizart Dijital — teslim notları

Çalışma `D:\lizart\web` içindeki Next.js uygulamasına uygulandı. Yerel önizleme: http://localhost:3000. Eski kök ve `site/` statik sürümleri değiştirilmedi. Canlı yayın yapılmadı.

## Düzenlenen alanlar

- Ana sayfa: boş arayüz maketleri yerine dört fotoğraftan oluşan dengeli bir kompozisyon; açık hizmet mesajı ve belirgin teklif çağrısı.
- Ana sayfa akışı: uzun manifesto kısaltıldı, hareketli hizmet şeridi kaldırıldı, proje seçkisi iki çalışmaya indirildi. Tekrarlanan paket kartları yerine paket karşılaştırma sayfasına sade bir geçiş yerleştirildi.
- Hizmetler ve detayları: boş maket alanları konuya uygun mevcut fotoğraflar ve kısa hazırlık bilgileriyle tamamlandı. Her hizmette tekrar eden paket kartları kaldırıldı; kapsam ve teslimler daha açık listelendi.
- Hakkımızda, projeler ve blog: başlıklar, metin hiyerarşisi, görsel sunumu, alternatif metinler ve anlamsal tarihler iyileştirildi. Konsept proje açıklamaları yönetim içeriğine göre değişiyor.
- Projeler: filtre sonucu ekran okuyuculara bildiriliyor; ana sayfadaki seçkide filtre gösterilmiyor.
- Paketler: mobil başlık/rozet çakışması giderildi; satın alınabilir paket düğmesi yaptığı işlemi doğru anlatacak şekilde “Sepete ekle” oldu.
- İletişim ve teklif: açıklamalar kısaltıldı; hata mesajları alanlarla ilişkilendirildi ve ilk hatalı alana klavye odağı eklendi. Form alanlarının sınırları sunucu doğrulamasıyla eşleştirildi.
- Menü ve alt bilgi: tablet menü hizası, klavye dolaşımı, Escape ile kapanma, geniş ekran geçişi ve uzun iletişim metinlerinin taşması düzeltildi.
- Asistan: otomatik rehber olduğu açıklandı; soru eşleştirmesi ve bekleyen yanıt davranışı düzeltildi.

## Görseller ve hareket

- Yeni stok veya üretilmiş görsel eklenmedi. Projede bulunan, kaynakları `araclar/fotograf-kaynaklari.md` içinde kayıtlı WebP fotoğraflar kullanıldı.
- Temsili stok fotoğraflar gerçek ekip, ofis veya müşteri projesi olarak sunulmuyor.
- Ana görsel öncelikli yükleniyor; diğer görsellerde mevcut Next.js optimizasyonu, boyutlandırma ve gerektiğinde gecikmeli yükleme korunuyor.
- Girişler masaüstünde yaklaşık 450–500 ms, mobilde 300 ms; gecikmeler kısa ve sınırlı.
- Sürekli süzülme, dönme, paralaks ve büyük kaymalar kaldırıldı. Düğmelerde, fotoğraflarda, menü ve akordeonlarda hafif geçişler kullanıldı.
- `prefers-reduced-motion` destekleniyor. Giriş animasyonları yalnızca gözlemci kurulduktan sonra etkinleşiyor; JavaScript çalışmazsa içerik görünür kalıyor.

## Yapılan kontroller

- `npm run build`: başarılı; derleme, TypeScript ve rota üretimi tamamlandı.
- Derleme, mevcut veritabanı ve dosya yükleme kodunda iki dinamik dosya yolu izleme uyarısı veriyor (`src/lib/db.ts`, `src/lib/upload.ts`). Bunlar derlemeyi engellemiyor; ilgili veri ve yükleme davranışları değiştirilmedi.
- 21 genel sayfa ve SEO rotası HTTP 200 döndürüyor.
- 20 WebP dosyası geçerli; mevcut içerikteki tüm görsel dosyaları bulundu.
- 1440 px masaüstü, 820 px tablet ve 390 px mobil ekranlar görsel olarak incelendi.
- 320 px genişlikte 14 sayfa/sayfa türü kontrol edildi: ana sayfa, hizmet listesi, iki hizmet detayı, hakkımızda, paketler, blog listesi/detayı, proje listesi/detayı, iletişim, teklif, sepet ve yasal sayfa. Yatay taşma veya ilk ekranda kırık görsel bulunmadı; her sayfada tek H1 doğrulandı.
- Mobil menü, tablet menü üst hizası, Escape sonrası odak/scroll kilidi, proje filtresi, SSS, asistan ve SEO hizmetiyle teklif ön seçimi doğrulandı.
- İletişim formunda boş gönderimin reddedilmesi, alan hataları ve ilk hatalı alana odak doğrulandı. Gerçek iletişim talebi veya sipariş oluşturulmadı, ödeme yapılmadı.
- Eksik dört yasal sayfada taslak metnin ziyaretçiye gösterilmediği, `noindex` ve site haritasından çıkarma davranışı kontrol edildi.

## Sizden tamamlanması beklenen bilgiler

- Yönetim panelinde e-posta, telefon, WhatsApp, adres ve çalışma saatleri boş. Yalnızca doğrulanmış bilgilerinizi ekleyin.
- Şirket unvanı ve ilgili firma bilgileriyle tamamlanmış gizlilik, çerez, hizmet koşulları ve KVKK metinleri gerekiyor. Taslaklar yönetim panelinde korunuyor; ziyaretçi tarafında eksik bilgi açıklaması gösteriliyor. Onaylı metinler kaydedildiğinde normal sayfa ve site haritası davranışı otomatik geri gelir.
- Canlı yayın için gerçek alan adı `SITE_URL` ayarında belirtilmeli. Mevcut uygulama kalıcı diske sahip Node.js barındırma kullanıyor.
- Gerçek müşteri proje görselleri ve referanslar henüz sağlanmadı; mevcut konsept etiketleri korundu.
- Paket fiyatları ve gerçek ödeme sağlayıcısı başlangıç durumunda. Bunlar görsel çalışma kapsamında değiştirilmedi.

## Ekran görüntüleri

- `teslim/ana-sayfa-masaustu.jpg`
- `teslim/ana-sayfa-mobil.jpg`

