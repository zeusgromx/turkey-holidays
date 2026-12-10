import { describe, expect, it } from "vitest";
import { bayramlar, gunEkle, isGunuEkle, isGunuMu, isGunuSay, KAPSAM, sonrakiTatil, tarihYaz, tatiller, tatilMi } from "../src/index";

// Diyanet dini günler listelerinden (vakithesaplama.diyanet.gov.tr) elle aktarılan beklenen değerler.
const DIYANET: [number, string, string, string, string][] = [
  // yıl, Ramazan 1. gün, Ramazan 3. gün, Kurban 1. gün, Kurban 4. gün
  [2024, "2024-04-10", "2024-04-12", "2024-06-16", "2024-06-19"],
  [2025, "2025-03-30", "2025-04-01", "2025-06-06", "2025-06-09"],
  [2026, "2026-03-20", "2026-03-22", "2026-05-27", "2026-05-30"],
  [2027, "2027-03-09", "2027-03-11", "2027-05-16", "2027-05-19"],
  [2028, "2028-02-26", "2028-02-28", "2028-05-05", "2028-05-08"],
  [2029, "2029-02-14", "2029-02-16", "2029-04-24", "2029-04-27"],
  [2030, "2030-02-04", "2030-02-06", "2030-04-13", "2030-04-16"],
  [2031, "2031-01-24", "2031-01-26", "2031-04-02", "2031-04-05"],
  [2032, "2032-01-14", "2032-01-16", "2032-03-22", "2032-03-25"],
  [2034, "2034-12-12", "2034-12-14", "2034-03-01", "2034-03-04"],
  [2035, "2035-12-01", "2035-12-03", "2035-02-18", "2035-02-21"],
];

describe("tatiller", () => {
  it.each(DIYANET)("%i bayramları Diyanet ile aynı", (yil, r1, r3, k1, k4) => {
    const b = bayramlar(yil);
    expect(b).toContainEqual({ ad: "Ramazan Bayramı", bas: gunEkle(r1, -1), bit: r3, gun: 4 });
    expect(b).toContainEqual({ ad: "Kurban Bayramı", bas: gunEkle(k1, -1), bit: k4, gun: 5 });
  });

  it("2026: 8 ulusal gün + 2 bayram (arefeler dahil) = 17 kayıt", () => {
    const t = tatiller(2026);
    expect(t).toHaveLength(8 + 4 + 5);
    expect(t.filter((x) => x.yarimGun).map((x) => x.tarih)).toEqual(["2026-03-19", "2026-05-26", "2026-10-28"]);
    expect(t[0]).toEqual({ tarih: "2026-01-01", ad: "Yılbaşı", tur: "ulusal", yarimGun: false });
  });

  it("2033: iki Ramazan Bayramı ve Yılbaşı ile çakışan arefe", () => {
    const r = bayramlar(2033).filter((b) => b.ad === "Ramazan Bayramı");
    expect(r.map((b) => [b.bas, b.bit])).toEqual([["2033-01-01", "2033-01-04"], ["2033-12-22", "2033-12-25"]]);
    expect(tatilMi("2033-01-01")).toMatchObject({ ad: "Yılbaşı", yarimGun: false });
  });

  it("bayram yıl sınırını aşarsa her yıl kendi günlerini alır", () => {
    // 2035 Ramazan arefesi 30 Kasım; 2033 arefesi 1 Ocak. Yıl dışına taşan kayıt yok.
    for (let y = KAPSAM.ilk; y <= KAPSAM.son; y++) expect(tatiller(y).every((t) => t.tarih.startsWith(`${y}-`))).toBe(true);
  });

  it("kapsam dışı yılda hata verir", () => {
    expect(() => tatiller(2036)).toThrow(RangeError);
    expect(() => tatilMi("2023-05-01")).toThrow(/dini bayram verisi yok/);
  });

  it("dönen listeyi değiştirmek önbelleği bozmaz", () => {
    tatiller(2026)[0]!.ad = "x";
    expect(tatiller(2026)[0]!.ad).toBe("Yılbaşı");
  });
});

describe("iş günü", () => {
  it("hafta sonu, bayram ve arefe", () => {
    expect(isGunuMu("2026-03-20")).toBe(false); // Ramazan 1. gün
    expect(isGunuMu("2026-03-21")).toBe(false); // Cumartesi + bayram
    expect(isGunuMu("2026-03-19")).toBe(true); // arefe, sabah çalışılır
    expect(isGunuMu("2026-03-19", { yarimGunIsGunu: false })).toBe(false);
    expect(isGunuMu("2026-12-12")).toBe(false); // Cumartesi
    expect(isGunuMu("2026-12-12", { cumartesiIsGunu: true })).toBe(true);
    expect(isGunuMu("2026-07-15")).toBe(false);
  });

  it("ek tatil ve ek iş günü", () => {
    expect(isGunuMu("2026-12-10", { ekTatiller: ["2026-12-10"] })).toBe(false);
    expect(isGunuMu("2026-05-01", { ekIsGunleri: ["2026-05-01"] })).toBe(true);
  });

  it("isGunuEkle bayramları atlar", () => {
    // Çarşamba 18 Mart 2026 + 3 iş günü: 19 (arefe), [20 bayram, 21-22 hafta sonu], 23, 24
    expect(isGunuEkle("2026-03-18", 3)).toBe("2026-03-24");
    expect(isGunuEkle("2026-03-24", -3)).toBe("2026-03-18");
    expect(isGunuEkle("2026-05-22", 1)).toBe("2026-05-25"); // Cuma → Pazartesi
    expect(isGunuEkle("2026-05-25", 3)).toBe("2026-06-02"); // 26 arefe (1), 27-29 bayram, 30-31 hafta sonu, 1 (2), 2 (3)
    expect(isGunuEkle("2026-05-25", 2, { yarimGunIsGunu: false })).toBe("2026-06-02");
    expect(isGunuEkle("2026-12-10", 0)).toBe("2026-12-10");
  });

  it("isGunuSay (uçlar dahil)", () => {
    expect(isGunuSay("2026-05-01", "2026-05-31")).toBe(16); // 21 hafta içi − 1 May − 19 May − 27, 28, 29 May (26 arefe iş günü)
    expect(isGunuSay("2026-03-01", "2026-03-31")).toBe(21);
    expect(isGunuSay("2026-12-31", "2026-12-01")).toBe(0);
  });

  it("sonrakiTatil yıl değiştirir", () => {
    expect(sonrakiTatil("2026-12-10")).toMatchObject({ tarih: "2027-01-01", ad: "Yılbaşı" });
    expect(sonrakiTatil("2026-03-19")?.tarih).toBe("2026-03-20");
  });
});

describe("tarih", () => {
  it("Date ve dizgi kabul eder, geçersizi reddeder", () => {
    expect(tarihYaz(new Date(2026, 2, 20, 23, 59))).toBe("2026-03-20");
    expect(isGunuMu(new Date(2026, 2, 20))).toBe(false);
    expect(() => tarihYaz("2026-02-30")).toThrow(TypeError);
    expect(() => tarihYaz("20.03.2026")).toThrow(/YYYY-AA-GG/);
  });

  it("artık yıl ve ay sınırları", () => {
    expect(gunEkle("2028-02-28", 1)).toBe("2028-02-29");
    expect(gunEkle("2026-12-31", 1)).toBe("2027-01-01");
  });
});
