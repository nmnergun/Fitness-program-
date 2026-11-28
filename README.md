# Güç Günlüğüm — Railway / Docker

8 haftalık kişisel antrenman programı için iPhone uyumlu, Türkçe, kurulabilir PWA. 3 gün A/B/C programı; set başına kg, tekrar, RIR ve tamamlandı durumu; önceki antrenmandan kiloyu önerme; ölçü takibi; gelişim grafikleri; JSON yedekleme/geri yükleme; tek kullanıcı şifre girişi. Fotoğraf/video medya dosyaları pakete dahil değildir; hareket kartlarındaki Video bağlantısı YouTube'da form araması açar.

## Railway dağıtımı

1. ZIP dosyasını açıp içindeki klasörü bir **özel GitHub deposuna** yükleyin (deponun kökünde `Dockerfile` olmalı). Railway → New Project → Deploy from GitHub Repo.
2. Railway → Variables altında `APP_PASSWORD` (en az 12 karakterlik güçlü şifre) ve `SESSION_SECRET` (en az 32 karakterlik, farklı ve rastgele bir değer) tanımlayın. `DATA_DIR=/data` olarak ayarlayın; PORT Railway tarafından otomatik verilebilir.
3. Railway → Service → Volumes → Add Volume → **Mount Path: `/data`**. Volume bağlı olmadan antrenman kayıtları kalıcı değildir.
4. Networking / Public Domain bölümünden HTTPS alan adı oluşturun.
5. iPhone Safari ile domaini açın; giriş yapın; Paylaş → Ana Ekrana Ekle.
6. Ayarlar → JSON indir ile düzenli harici yedek alın.

**Önemli:** `APP_PASSWORD` ve `SESSION_SECRET` değerlerini GitHub'a, ZIP'e veya `.env` dosyasına koymayın. Bunları Railway Variables'dan yönetin. Bu uygulama tek kişilik kullanıma yöneliktir; çok kullanıcılı hesap sistemi yoktur. Railway Volume tek bir hizmete bağlanır; yatay ölçekleme yerine tek instance kullanın. Uygulama ve veri yedeği için Railway yedekleme imkanlarını da değerlendirin. `startDate` ilk haftanızın pazartesi günü olarak girilmeli.

## Yerel Docker

```bash
docker build -t guc-gunlugum .
docker run -p 3000:3000 -v fitness-data:/data -e APP_PASSWORD='GUCLU_SIFRENIZ_EN_AZ_12' -e SESSION_SECRET='EN_AZ_32_KARAKTER_RASTGELE_BIR_DEGER_123' guc-gunlugum
```

Tarayıcı: http://localhost:3000. **Production** için HTTPS kullanın; oturum cookie'si Secure olarak tanımlıdır (yerel HTTP'de login cookie tutulmayabilir). Üretimde doğrudan Railway HTTPS alan adını kullanın.

## Teknik yapı

- Node.js 22, ek paket bağımlılığı yok.
- State, sunucuda `/data/state.json` dosyasına atomik olarak kaydedilir.
- Uygulama kabuğu PWA cache ile çevrimdışı görüntülenebilir; **veri yazmak için internet bağlantısı gerekir**. Sunucuyla bağlantı kesikken kayıt garantisi yoktur.
- 30 günlük imzalı oturum çerezi; rate-limited şifre girişi.
- Sağlık/fitness uygulaması; tıbbi tavsiye değildir.
