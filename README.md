# VetPulse — Akıllı Veteriner Kliniği İçerik Yönetim Sistemi (CMS)

**MBIL 215 – İçerik Yönetim Sistemleri Final Projesi**

- **Seçilen Ana Konu:** 1. Akıllı Ev / Akıllı Klinik / Akıllı Fabrika tanıtım sitesi
- **Alt Seçenek (Öğrenci No Son Hanesi: 6):** Akıllı klinik: veteriner
- **Marka:** VetPulse
- **Slogan (TR):** Patili Dostlar İçin Akıllı Klinik Teknolojileri
- **Slogan (EN):** Smart Clinic Technologies for Companion Animals

## Özellikler

- **Sıfırdan Geliştirilmiş Çift Dilli CMS:** Hazır CMS (WordPress, Joomla, Drupal vb.) kullanılmadan geliştirilmiştir. Tüm sayfa, makale ve galeri içeriklerinin Türkçe (TR) ve İngilizce (EN) sürümleri yönetim panelinden ayrı ayrı düzenlenir. Otomatik çeviri eklentisi veya servisi kullanılmamıştır (`translate="no"`).
- **Özgün Kurumsal Kimlik:** El yapımı vektörel SVG logo (`public/logo.svg`) ve favicon (`public/favicon.svg`), hem başlıkta hem tarayıcı sekmesinde kullanılır.
- **Zorunlu 7 Alt Sayfa:**
  1. Anasayfa (`#/`)
  2. Kurumsal (`#/kurumsal`) — *Kullanılan Cihaz ve Teknolojiler* tablosu, sıralı ve sırasız listeler
  3. Çözümler (`#/cozumler`) — Otomasyon senaryoları, IoT sensör sistemleri, mobil uygulama, yapay zekâ triyaj
  4. Ekibimiz (`#/ekibimiz`) — 4 uzman ekip üyesi
  5. Galeri (`#/galeri`) — 8 fotoğraf + 1 tanıtım videosu (TR/EN başlık ve açıklamalar, filtre, lightbox)
  6. Makaleler (`#/makaleler`) — 3 özgün makale (kategori ve etiketleriyle, TR/EN tam metin)
  7. İletişim (`#/iletisim`) — İletişim bilgileri, çalışan iletişim formu ve Google Maps haritası
- **Yönetim Paneli (`#/admin`):** Kimlik doğrulamalı giriş ekranı, Sayfa Yönetimi (TR/EN ayrı alanlar), Makale Yönetimi (CRUD), Galeri Yönetimi (CRUD), İletişim Mesajları ve JSON Yedek İndir/İçe Aktar.
- **Responsive Tasarım (RWD):** Masaüstü, tablet ve mobil (hamburger menü, sıfır taşma) uyumlu.
- **Çift Modlu Çalışma:**
  - **Statik Barındırma (GitHub Pages / Vercel):** `./data/cms-db.json` başlangıç verisini kullanır; düzenlemeler `localStorage` ve `BroadcastChannel` ile kalıcı ve sekmeler arası anında senkronize çalışır.
  - **Node.js + Express Modu (`npm start` / Render.com):** REST API üzerinden doğrudan sunucudaki JSON veritabanına yazar ve iletişim mesajlarını kaydeder.

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev      # Geliştirme sunucusu
npm run build    # Üretim derlemesi (dist/)
npm start        # Express API + derlenmiş site sunucusu (http://localhost:3001)
```

## GitHub Pages Otomatik Yayın

`.github/workflows/deploy.yml` dosyası sayesinde `main` dalına yapılan her push işleminde proje otomatik olarak derlenip GitHub Pages üzerinde yayına alınır. GitHub deposunda **Settings → Pages → Build and deployment → Source: GitHub Actions** seçeneğini etkinleştirmeniz yeterlidir.

> **Güvenlik Notu:** Yönerge gereği yönetim paneli giriş bilgileri bu belgede paylaşılmamıştır.
