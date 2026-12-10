// Resmi tatil verisi.
// Sabit tatiller: 2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun.
// Dini bayramlar: Diyanet İşleri Başkanlığı dini günler listeleri
// (https://vakithesaplama.diyanet.gov.tr/), 2024–2035. Arefe günleri 13.00'ten sonra yarım gün tatildir.

export interface SabitTatil {
  ay: number;
  gun: number;
  ad: string;
  /** Kanunla tatil olduğu ilk yıl. */
  baslangic?: number;
  yarimGun?: boolean;
}

export const SABIT: readonly SabitTatil[] = [
  { ay: 1, gun: 1, ad: "Yılbaşı" },
  { ay: 4, gun: 23, ad: "Ulusal Egemenlik ve Çocuk Bayramı" },
  { ay: 5, gun: 1, ad: "Emek ve Dayanışma Günü", baslangic: 2009 },
  { ay: 5, gun: 19, ad: "Atatürk'ü Anma, Gençlik ve Spor Bayramı" },
  { ay: 7, gun: 15, ad: "Demokrasi ve Millî Birlik Günü", baslangic: 2017 },
  { ay: 8, gun: 30, ad: "Zafer Bayramı" },
  { ay: 10, gun: 28, ad: "Cumhuriyet Bayramı Arifesi", yarimGun: true },
  { ay: 10, gun: 29, ad: "Cumhuriyet Bayramı" },
];

/** Ramazan Bayramı arefe günleri (bayram ertesi gün başlar, 3 gün sürer). Kaynak: Diyanet. */
export const RAMAZAN_AREFE: readonly string[] = [
  "2024-04-09", "2025-03-29", "2026-03-19", "2027-03-08", "2028-02-25", "2029-02-13", "2030-02-03",
  "2031-01-23", "2032-01-13", "2033-01-01", "2033-12-22", "2034-12-11", "2035-11-30",
];

/** Kurban Bayramı arefe günleri (bayram ertesi gün başlar, 4 gün sürer). Kaynak: Diyanet. */
export const KURBAN_AREFE: readonly string[] = [
  "2024-06-15", "2025-06-05", "2026-05-26", "2027-05-15", "2028-05-04", "2029-04-23", "2030-04-12",
  "2031-04-01", "2032-03-21", "2033-03-10", "2034-02-28", "2035-02-17",
];

/** Dini bayram verisinin kapsadığı yıllar. Bu aralığın dışında tatil listesi eksik olacağı için hata verilir. */
export const KAPSAM = { ilk: 2024, son: 2035 } as const;
