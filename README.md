# Téssera – Website

Statik site: düz HTML/CSS/JS, build adımı yok. GitHub Pages'te repo kökünden yayınlanır, alan adı `tesseraberlin.com`.

```
index.html            Almanca ana sayfa
en/index.html         İngilizce ana sayfa
impressum.html        Impressum (künye) – DE
en/imprint.html       Imprint – EN
datenschutz.html      Datenschutzerklärung (gizlilik) – DE, şimdilik yer tutucu
en/privacy.html       Privacy – EN, şimdilik yer tutucu
404.html              Bulunamadı sayfası
assets/css/style.css  Tüm stiller (renkler/fontlar en üstte :root içinde)
assets/js/main.js     Menü kitabı, form, harita, navigasyon
assets/js/page-flip.browser.js  Sayfa çevirme kütüphanesi (StPageFlip 2.0.7, MIT)
assets/fonts/         Inter (yerel, Google Fonts yok – DSGVO/GDPR)
assets/img/           Görseller ve logolar
CNAME, .nojekyll, robots.txt, sitemap.xml
```

## 1. GitHub'a yükleme

1. GitHub'da yeni bir **public** repo aç (ör. `tessera-website`).
2. Bu klasörün **içeriğini** repo köküne yükle (`index.html` en üstte olmalı, klasörün kendisi değil). Web arayüzünde "Add file → Upload files" ile sürükle-bırak yeterli. `.nojekyll` gizli dosya; yüklendiğinden emin ol.
3. Repo → **Settings → Pages**: Source = "Deploy from a branch", Branch = `main`, Folder = `/ (root)` → Save.
4. Aynı sayfada **Custom domain** alanında `tesseraberlin.com` görünmeli (CNAME dosyasından gelir). DNS tamamlanınca **Enforce HTTPS** kutusunu işaretle.
5. Alan adı sağlayıcısında DNS:
   - `A` kayıtları (apex `tesseraberlin.com`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` kaydı: `www` → `<github-kullanıcı-adı>.github.io`
   - Güncel değerleri GitHub dokümanından kontrol et ("Managing a custom domain for your GitHub Pages site").
6. Yerelde test: klasörde `python3 -m http.server 8000` → http://localhost:8000

## 2. Formspree ID (rezervasyon formu)

1. formspree.io'da hesap aç, yeni form oluştur, alıcı e-posta: `reservation@tesseraberlin.com`.
2. Formspree bir ID verir (ör. `https://formspree.io/f/abcdwxyz` → ID `abcdwxyz`).
3. `assets/js/main.js` dosyasının en üstünde:
   ```js
   const FORMSPREE_ID = "FORMSPREE_ID";
   ```
   satırını `const FORMSPREE_ID = "abcdwxyz";` yap.
4. ID girilmeden form gönderilmez; kullanıcıya hata mesajı ve `reservation@tesseraberlin.com` mailto bağlantısı gösterilir.
5. Formspree ayarlarında alan adını (`tesseraberlin.com`) "allowed domains" olarak eklemen önerilir. Spam için `_gotcha` honeypot alanı zaten var.

## 3. Elfsight (Instagram akışı)

1. Elfsight'ta Instagram Feed widget'ı oluştur, "Embed code"u kopyala.
2. `index.html` **ve** `en/index.html` içinde `<!-- ELFSIGHT: ... -->` yorumunu bul (`data-insta-widget` div'i). Kodu bu div'in içine yapıştır.
3. Kod eklenince altındaki yedek kart (Instagram linki) otomatik gizlenir.
4. Elfsight dış sunuculardan içerik yükler: Datenschutz metnine ekle. Cookie kullanıyorsa onay banner'ı gerekir (aşağıdaki TODO).

## 4. Görselleri değiştirme (`assets/img/`)

Dosya adını aynı tutarak üzerine yazman yeterli:

| Dosya | Nerede | Öneri |
|---|---|---|
| `hero.jpg` + `hero.webp` | Açılış fotoğrafı | yatay, en az 1920 px genişlik, her biri ≤ 400 KB. İkisini de değiştir. |
| `interior.jpg` | "Über uns" sağdaki görsel (şu an düz mavi-gri yer tutucu) | dikey, ~1200×1400 px, JPG |
| `og-image.jpg` | WhatsApp/Facebook paylaşım önizlemesi | 1200×676 px |
| `logo.svg` / `logo-white.svg` / `logo-navy.svg` | Header, hero, 404 | SVG |
| `../favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Tarayıcı sekmesi ikonu ("é") | kökte |

Farklı boyutta görsel koyarsan HTML'deki `width`/`height` değerlerini de oran olarak güncelle.

## 5. Menü ve metinler

Menü sayfaları `index.html` (DE) ve `en/index.html` (EN) içinde düz HTML. Bir satır şöyle:

```html
<li class="mi"><span class="mi-name">Tzatziki</span><span class="mi-price">12</span><span class="mi-desc">…</span></li>
```

Masaüstünde sayfa yüksekliği sabit; bir sayfaya çok satır eklenirse taşabilir, kontrol et.

## 6. Font değiştirme

`assets/css/style.css` en üstte: `@font-face` bloklarını yeni marka fontuyla değiştir/ekle, sonra sadece `--font` değişkenini güncelle.

## 7. TODO listesi (yayına almadan önce)

Hukuki:
- [ ] **Impressum**: Amtsgericht (sicil mahkemesi), HRB numarası, USt-IdNr. (KDV numarası). `impressum.html` ve `en/imprint.html` içinde `[TODO]` olarak işaretli.
- [ ] **Datenschutzerklärung** (gizlilik metni): avukattan veya generator'dan (ör. eRecht24) al, `datenschutz.html` / `en/privacy.html` içindeki yer tutucuyu değiştir. Kapsaması gerekenler: GitHub Pages, Formspree, Elfsight, Google Maps (iki tıklama ile).
- [ ] Elfsight cookie/LocalStorage kullanıyor mu kontrol et. Kullanıyorsa cookie banner veya iki tıklamalı yükleme gerekir.

Teknik:
- [ ] `FORMSPREE_ID` (`assets/js/main.js`).
- [ ] Elfsight embed kodu (iki dil sayfası).
- [ ] Gerçek iç mekân fotoğrafı: `assets/img/interior.jpg`.
- [ ] Yol tarifi ("Weg"): şu an "Mit dem Aufzug in die 6. Etage …" yer tutucusu. Her iki `index.html` içinde `TODO: Wegbeschreibung` yorumu.

Menü (müşteriyle teyit edilecek, HTML'de `<!-- TODO -->` yorumlu):
- [ ] Fiyatı DE PDF'te olmayan şaraplar "—" gösteriliyor: Ktima Gerovassiliou (EN PDF: 60), Synoro Skouras (88), L'Esprit du Lac (52), Alma Pavlidis (64).
- [ ] Ovilos Biblia Chora: DE PDF 11, EN PDF 110 → 110 yazıldı. Blau Fuchs Kir-Yianni: DE 14, EN 140 → 140 yazıldı.
- [ ] Ouzo Tyrnavou: DE PDF 6 / 19, EN PDF 7 / 19 → her dil kendi PDF'indeki fiyatla duruyor.
- [ ] EN PDF'te "Téssera Latino" altında Santorini Bath'ın içerikleri yazıyor (kopyalama hatası). EN sitede DE menüden çevrildi: "Mezcal, lime, chili, agave".
