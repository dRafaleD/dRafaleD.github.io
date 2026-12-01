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

Ana menüdeki **Malware Atlas** bağlantısı, MITRE ATT&CK Enterprise, Malpedia ve MISP Galaxy fidye yazılımı kayıtlarında ad, takma ad veya kaynak kimliğiyle arama yapar. Kaynak, platform ve davranış filtreleri tarayıcıda çalışır. Dağılım grafiği filtrelenen MITRE kayıtlarının davranış kategorilerini özetler. İki MITRE kaydı seçerek belgelenen ortak ve farklı davranışları karşılaştırabilirsin. Arama, filtreler ve karşılaştırma seçimi URL’ye yazıldığı için görünüm bağlantıyla paylaşılabilir.

Yerel demo için depo kökünde `python -m http.server 8000` çalıştır ve `http://localhost:8000/malware-atlas/` adresini aç. Kataloğu yenilemek için internet bağlantısıyla `python scripts/update_malware_atlas.py` çalıştır. Betik MITRE TAXII, resmî ATT&CK STIX verisi, Malpedia aile API’si ve MISP Galaxy fidye yazılımı JSON kümesinden meta verileri alır. Dış aile kayıtları yalnızca ad eşleşmesi benzersiz ve mevcut platform bilgisi uyumlu olduğunda birleştirilir. Betik tamamlanınca `malware-atlas/catalog.json` güncellenir. Yeni veri, bu dosyanın sonraki Pages yayınında görünür.

**Analiz laboratuvarı** sayfasında basit, orta ve zor seviyelerde yedi alıştırma var. İndirilebilir eğitim dosyaları sentetik dizgi ve PE başlık dökümleri, özel biçimde ikili kayıtlar, ham x86-64 aritmetik baytları ve bir süreç olay izi içerir. Her alıştırmada ipucu ve çözüm bulunur.

Dridex ve WINELOADER vaka alıştırmaları [CERT-FR’nin açık MISP akışındaki](https://cert.cyber.gouv.fr/ioc/CERTFR-2022-IOC-001/) dosya meta verilerini kullanır. `python scripts/update_lab_certfr.py` komutu Dridex CSV’sini dosya boyutları ve kısaltılmış SHA-256 değerleriyle, WINELOADER CSV’sini ise rapor başına kayıt sayılarıyla yeniler.
