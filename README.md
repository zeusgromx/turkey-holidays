# 📅 turkey-holidays

**Türkiye resmi tatilleri ve iş günü hesabı.** Ramazan ve Kurban Bayramı tarihleri Diyanet'ten
(2024–2035), arefe yarım günleri, "5 iş günü sonra hangi gün?", "bu ay kaç iş günü var?".
Bağımlılık yok, TypeScript tipleri dahil, ESM + CommonJS, komut satırı aracıyla.

**[▶ Canlı demo](https://zeusgromx.github.io/turkey-holidays/)** · [English](#english)

![tatil demo: Mart 2026 takvimi, Kurban Bayramı'nı atlayan iş günü hesabı](assets/demo.gif)

```bash
npm install turkey-holidays
```

> **Not:** Paket henüz npm'de yayınlanmadı ([#1](https://github.com/zeusgromx/turkey-holidays/issues/1)). Yayınlanana kadar kaynaktan derleyip kullanabilirsin:
>
> ```bash
> git clone https://github.com/zeusgromx/turkey-holidays.git
> cd turkey-holidays
> npm install && npm run build
> npm link
> ```
>
> Sonra kendi projende `npm link turkey-holidays` ile bağlayabilirsin.

## Neden?

Kargo teslim tarihi, fatura vadesi, bordro, randevu, yasal süre… Türkiye'de iş günü hesaplayan herkes
bayram tarihlerini her yıl elle bir listeye yazıyor. Dini bayramlar her yıl ~11 gün kayar, arefe yarım
gündür, bayram yıl sınırını aşabilir (2033'te iki Ramazan Bayramı var). `turkey-holidays` bunu bir kere, test ederek yapar.

## Kullanım

```ts
import { isGunuMu, isGunuEkle, isGunuSay, tatiller, tatilMi, sonrakiTatil, bayramlar } from "turkey-holidays";

isGunuMu("2026-03-20");                 // false — Ramazan Bayramı 1. Gün
isGunuMu("2026-03-19");                 // true  — arefe; sabah çalışılır (ayarlanabilir)
isGunuEkle("2026-05-25", 3);            // "2026-06-02" — Kurban Bayramı ve hafta sonu atlanır
isGunuEkle("2026-06-02", -3);           // "2026-05-25"
isGunuSay("2026-05-01", "2026-05-31");  // 16 (uçlar dahil)
tatilMi("2026-10-28");                  // { tarih: "2026-10-28", ad: "Cumhuriyet Bayramı Arifesi", tur: "ulusal", yarimGun: true }
sonrakiTatil("2026-12-10");             // { tarih: "2027-01-01", ad: "Yılbaşı", ... }
bayramlar(2027);                        // [{ ad: "Ramazan Bayramı", bas: "2027-03-08", bit: "2027-03-11", gun: 4 }, ...]
tatiller(2026);                         // yılın tüm tatilleri, tarih sırasıyla
```

Tarihler `"YYYY-AA-GG"` dizgisi ya da `Date` olarak verilebilir (`Date`'in yerel takvim günü kullanılır);
sonuçlar saat dilimi sorunu yaşanmasın diye `"YYYY-AA-GG"` döner.

### Seçenekler

Tüm iş günü fonksiyonları son parametre olarak seçenek alır:

```ts
isGunuEkle("2026-05-25", 3, {
  yarimGunIsGunu: false,          // arefe günlerini iş günü sayma (varsayılan: true)
  cumartesiIsGunu: true,          // Cumartesi çalışılıyor (varsayılan: false)
  ekTatiller: ["2026-05-26"],     // idari izin, şirket tatili…
  ekIsGunleri: ["2026-05-30"],    // telafi çalışması…
});
```

### Komut satırı

```bash
npx turkey-holidays                       # bu yılın tatilleri
npx turkey-holidays 2027                  # 2027 tatilleri
npx turkey-holidays takvim 2026-03        # aylık takvim
npx turkey-holidays mi 2026-03-19         # o gün tatil / iş günü mü?
npx turkey-holidays ekle 2026-05-25 3     # 3 iş günü sonrası
npx turkey-holidays say 2026-05-01 2026-05-31
npx turkey-holidays sonraki               # sıradaki resmi tatil
```

## Veri ve kaynaklar

| Tatil | Kaynak |
|---|---|
| Yılbaşı, 23 Nisan, 1 Mayıs (2009'dan beri), 19 Mayıs, 15 Temmuz (2017'den beri), 30 Ağustos, 28 Ekim (13.00'ten sonra), 29 Ekim | 2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun |
| Ramazan Bayramı (arefe yarım + 3 gün), Kurban Bayramı (arefe yarım + 4 gün), 2024–2035 | [Diyanet İşleri Başkanlığı dini günler listeleri](https://vakithesaplama.diyanet.gov.tr/) |

- Testler her yılın bayram tarihlerini Diyanet listeleriyle karşılaştırır.
- Kapsam dışı bir yıl (2024 öncesi, 2035 sonrası) sorulursa sessizce yanlış sonuç vermek yerine `RangeError` fırlatılır.
- Hükümetin ilan ettiği **idari izinler** (köprü günleri) resmi tatil değildir ve yalnız kamuyu bağlar;
  gerekiyorsa `ekTatiller` ile ekleyin.
- Bir tarih hatası görürseniz lütfen kaynağıyla birlikte [issue](https://github.com/zeusgromx/turkey-holidays/issues) açın.

## Geliştirme

```bash
npm install
npm test           # vitest
npm run build      # dist/ + docs/tatil.js (demo sayfası gerçek paketi çalıştırır)
```

## Lisans

[MIT](LICENSE). İşine yaradıysa bir ⭐ başka geliştiricilerin de bulmasına yardım eder.
Aynı yazardan: [turkish-address-parser](https://github.com/zeusgromx/turkish-address-parser) (Türkçe adres ayrıştırıcı).

---

## English

**turkey-holidays** — Turkish public holidays and business-day calculations for JavaScript/TypeScript.
Includes the lunar Ramadan and Sacrifice feasts (Eid al-Fitr / Eid al-Adha) from the official Diyanet
calendar for 2024–2035, half-day eves (from 13:00), and helpers: `isGunuMu` (is business day),
`isGunuEkle` (add business days), `isGunuSay` (count business days, inclusive), `tatiller` (holidays of a year),
`tatilMi` (is holiday), `sonrakiTatil` (next holiday), `bayramlar` (feast ranges). Zero dependencies,
ESM + CJS, typed, with a CLI (`npx turkey-holidays`). Throws `RangeError` outside the covered years instead of guessing.
