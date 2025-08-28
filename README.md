# Tahsilatlar Rapor Oluşturucu

Bu uygulama, haftalık tahsilat verilerini alarak pivotlanmış bir rapor oluşturan bir web uygulamasıdır. MODEL KUYUM MERKEZİ ve MODEL SANAYİ MERKEZİ için tahsilat tablosu oluşturur.

## Özellikler

- Excel (.xlsx) veya JSON dosyası yükleme
- USD tutarları için otomatik dönüşüm
- Hafta seçimi
- TL→USD kur girişi ile manuel dönüştürme
- Proje bazlı otomatik kategorizasyon (MSM, MKM, Diğer)
- Excel, PDF ve Panoya kopyalama özellikleri
- Koyu/Açık mod desteği
- Yazdırılabilir, temiz UI tasarımı

## Teknik Detaylar

- Next.js App Router
- TypeScript
- TailwindCSS
- Tamamen istemci taraflı işleme (Backend DB gerekmez)

## Başlarken

Geliştirme sunucusunu başlatmak için:

```bash
npm install
npm run dev
```

Uygulamaya tarayıcınızdan [http://localhost:3000](http://localhost:3000) adresinden erişebilirsiniz.

## Veri Formatı

Uygulama aşağıdaki formatta bir JSON veya Excel dosyası beklemektedir:

```json
[
  {
    "Müşteri Adı Soyadı": "Kadir Çıkan",
    "Satış Personeli": "Yasemin Kaya",
    "Aktivite No(14)": "679",
    "Tarih": "25/08/2025",
    "Tahsilat Şekli": "Banka Havalesi",
    "Hesap Adı": "KAPAKLI YAPI KREDİ TL",
    "Alacak Tutarı(Σ:91,784.18)": "4887.07",
    "Alacak Dovizi": "USD",
    "Ödenen Tutar(Σ:753,339.00)": "200000",
    "Ödenen Döviz": "TL"
  }
]
```

## Proje Kategorileri

- Hesap Adı içinde "KAPAKLI" → Proje = MSM
- Hesap Adı içinde "KUYUM" → Proje = MKM
- Diğer durumlar → Proje = Diğer

## Dönüşüm Kuralları

- "Alacak Dovizi" == "USD" → Alacak Tutarı kullanılır
- "Ödenen Döviz" == "USD" → Ödenen Tutar kullanılır
- Diğer durumlarda → Önce TCMB kurları otomatik olarak getirilir ve kullanılır
- TCMB kurları yoksa → TL→USD kuru girilerek manuel dönüşüm yapılabilir
- Dönüştürülen hücreler * ile işaretlenir

## TCMB Entegrasyonu

Uygulama, yüklenen veriler için otomatik olarak Türkiye Cumhuriyet Merkez Bankası'ndan (TCMB) günlük USD kurlarını getirir:

- Her tarih için o günün resmi TCMB USD/TL kurunu kullanır
- TCMB kurları otomatik olarak arka planda getirilir
- Kurlar bulunamazsa manuel kur girişi yapılabilir
- TCMB kurları manuel kurdan önceliklidir
- Hangi kayıtların hangi kurla dönüştürüldüğü bilgisi gösterilir
