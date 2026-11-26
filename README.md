# Eren Erdoğan — Kişisel tanıtım sitesi

Siyah zemin, nötr gri kartlar, beyaz Manrope başlıklar ve sınırlı yeşil vurgular kullanan Türkçe kişisel site. Arka planda siber operatör GIF’i oynar; hareket azaltıldığında veya animasyon durdurulduğunda sabit kare gösterilir. HTML, CSS ve JavaScript ile hazırlandı; derleme ya da paket kurulumu gerekmez.

## Bilgisayarında aç

`index.html` dosyasına çift tıkla. Tüm sayfa ve bağlantılar yerel olarak çalışır. Google Fonts için internet bağlantısı gerekir; çevrimdışı kullanımda sistem yazı tipleri kullanılır.

## GitHub Pages'e yükle

1. GitHub'da bu site için bir depo oluştur (örneğin `kisisel-site`).
2. `index.html`, `styles.css`, `script.js`, `favicon.svg` ve `.nojekyll` dosyaları ile `assets` klasörünü deponun köküne yükle.
3. Depoda **Settings → Pages → Build and deployment → Source → Deploy from a branch** seç.
4. Dal olarak `main`, klasör olarak **/ (root)** seçip **Save** düğmesine bas.
5. Yayın işlemi tamamlandığında Pages ekranındaki **Visit site** bağlantısından aç.

`kisisel-site` adlı bir depo için adres `https://dRafaleD.github.io/kisisel-site/` olur. Doğrudan `https://dRafaleD.github.io/` adresini kullanmak istersen deponun adı `dRafaleD.github.io` olmalıdır. Bu adresler depo oluşturulup Pages yayını tamamlandıktan sonra kullanılabilir.

## Düzenleme

- Kişisel metinler, proje ve sosyal bağlantılar: `index.html`
- Renkler, yazı tipleri ve mobil görünüm: `styles.css` (`:root` renk değişkenleri)
- Menüde bölüm vurgusu ve otomatik yıl: `script.js`

Tanıtım terminali ve proje görselleri ilgili GitHub README dosyalarındaki özgün varlıklardır; `assets/` altında yerel olarak saklanır. Terminaldeki istatistikler görselin oluşturulduğu anı gösterir. REPORA görseli, README dosyasındaki terminal ekran görüntüsüdür. Hareketi azaltmayı tercih edenlerde GIF yerine sabit kare gösterilir. Form veya sunucu gerektiren özellik bulunmaz. Bağlantılar doğrudan GitHub ve LinkedIn profillerine gider.

## Arayüz özellikleri

Projeler Analiz, Gizlilik ve Kod güvenliği alanlarına göre filtrelenebilir. Tanıtım terminalindeki düğme, sitedeki animasyonları durdurur veya yeniden başlatır. İşletim sisteminin hareketi azalt tercihi otomatik olarak uygulanır. JavaScript kapalıyken tüm projeler ve gezinme bağlantıları kullanılabilir.

## Malware Atlas

Ana menüdeki **Malware Atlas** bağlantısı, MITRE ATT&CK Enterprise kayıtlarında ad, takma ad veya kimlikle arama yapar. Platform ve davranış filtreleri tarayıcıda çalışır. Dağılım grafiği filtrelenen kayıtların davranış kategorilerini özetler. İki aile seçerek MITRE’de belgelenen ortak ve farklı davranış kategorilerini karşılaştırabilirsin. Arama, filtreler ve karşılaştırma seçimi URL’ye yazıldığı için görünüm bağlantıyla paylaşılabilir.

Yerel demo için depo kökünde `python -m http.server 8000` çalıştır ve `http://localhost:8000/malware-atlas/` adresini aç. Kataloğu yenilemek için internet bağlantısıyla `python scripts/update_malware_atlas.py` çalıştır. Betik malware kayıtlarını MITRE TAXII API'sinden, davranış ilişkilerini resmî ATT&CK STIX verisinden alır ve `malware-atlas/catalog.json` dosyasına yazar. Yeni veri, bu dosyanın sonraki Pages yayınında görünür.
