// src/veri.ts
var SABIT = [
  { ay: 1, gun: 1, ad: "Y\u0131lba\u015F\u0131" },
  { ay: 4, gun: 23, ad: "Ulusal Egemenlik ve \xC7ocuk Bayram\u0131" },
  { ay: 5, gun: 1, ad: "Emek ve Dayan\u0131\u015Fma G\xFCn\xFC", baslangic: 2009 },
  { ay: 5, gun: 19, ad: "Atat\xFCrk'\xFC Anma, Gen\xE7lik ve Spor Bayram\u0131" },
  { ay: 7, gun: 15, ad: "Demokrasi ve Mill\xEE Birlik G\xFCn\xFC", baslangic: 2017 },
  { ay: 8, gun: 30, ad: "Zafer Bayram\u0131" },
  { ay: 10, gun: 28, ad: "Cumhuriyet Bayram\u0131 Arifesi", yarimGun: true },
  { ay: 10, gun: 29, ad: "Cumhuriyet Bayram\u0131" }
];
var RAMAZAN_AREFE = [
  "2024-04-09",
  "2025-03-29",
  "2026-03-19",
  "2027-03-08",
  "2028-02-25",
  "2029-02-13",
  "2030-02-03",
  "2031-01-23",
  "2032-01-13",
  "2033-01-01",
  "2033-12-22",
  "2034-12-11",
  "2035-11-30"
];
var KURBAN_AREFE = [
  "2024-06-15",
  "2025-06-05",
  "2026-05-26",
  "2027-05-15",
  "2028-05-04",
  "2029-04-23",
  "2030-04-12",
  "2031-04-01",
  "2032-03-21",
  "2033-03-10",
  "2034-02-28",
  "2035-02-17"
];
var KAPSAM = { ilk: 2024, son: 2035 };

// src/index.ts
var GUN_MS = 864e5;
var iki = (n) => String(n).padStart(2, "0");
function tarihYaz(t) {
  if (t instanceof Date) {
    if (Number.isNaN(t.getTime())) throw new TypeError("Ge\xE7ersiz tarih");
    return `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`;
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) throw new TypeError(`Tarih "YYYY-AA-GG" bi\xE7iminde olmal\u0131: ${t}`);
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCMonth() !== +m[2] - 1) throw new TypeError(`Ge\xE7ersiz tarih: ${t}`);
  return t;
}
var utc = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
var yaz = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${iki(d.getUTCMonth() + 1)}-${iki(d.getUTCDate())}`;
};
var ekle = (s, gun) => yaz(utc(s) + gun * GUN_MS);
function gunEkle(t, n) {
  return ekle(tarihYaz(t), n);
}
function kapsamKontrol(yil) {
  if (yil < KAPSAM.ilk || yil > KAPSAM.son)
    throw new RangeError(
      `${yil} y\u0131l\u0131 i\xE7in dini bayram verisi yok (kapsam ${KAPSAM.ilk}\u2013${KAPSAM.son}). Paketi g\xFCncelleyin.`
    );
}
var onbellek = /* @__PURE__ */ new Map();
function tatiller(yil) {
  if (!Number.isInteger(yil)) throw new TypeError("Y\u0131l tam say\u0131 olmal\u0131");
  kapsamKontrol(yil);
  const hazir = onbellek.get(yil);
  if (hazir) return hazir.map((t) => ({ ...t }));
  const liste = [];
  for (const s of SABIT) {
    if (s.baslangic && yil < s.baslangic) continue;
    liste.push({ tarih: `${yil}-${iki(s.ay)}-${iki(s.gun)}`, ad: s.ad, tur: "ulusal", yarimGun: !!s.yarimGun });
  }
  const bayram = (arefeler, ad, gunSayisi) => {
    for (const arefe of arefeler) {
      const gunler = [arefe, ...Array.from({ length: gunSayisi }, (_, i) => ekle(arefe, i + 1))];
      gunler.forEach((tarih, i) => {
        if (+tarih.slice(0, 4) !== yil) return;
        liste.push({ tarih, ad: i === 0 ? `${ad} Arifesi` : `${ad} ${i}. G\xFCn`, tur: "dini", yarimGun: i === 0 });
      });
    }
  };
  bayram(RAMAZAN_AREFE, "Ramazan Bayram\u0131", 3);
  bayram(KURBAN_AREFE, "Kurban Bayram\u0131", 4);
  liste.sort((a, b) => a.tarih.localeCompare(b.tarih) || Number(a.yarimGun) - Number(b.yarimGun));
  onbellek.set(yil, liste);
  return liste.map((t) => ({ ...t }));
}
function tatilMi(t) {
  const s = tarihYaz(t);
  return tatiller(+s.slice(0, 4)).find((x) => x.tarih === s);
}
function haftaninGunu(t) {
  return new Date(utc(tarihYaz(t))).getUTCDay();
}
function isGunuMu(t, ops = {}) {
  const s = tarihYaz(t);
  if (ops.ekIsGunleri?.includes(s)) return true;
  if (ops.ekTatiller?.includes(s)) return false;
  const g = haftaninGunu(s);
  if (g === 0 || g === 6 && !ops.cumartesiIsGunu) return false;
  const tatil = tatilMi(s);
  if (!tatil) return true;
  return tatil.yarimGun && (ops.yarimGunIsGunu ?? true);
}
function isGunuEkle(t, n, ops = {}) {
  if (!Number.isInteger(n)) throw new TypeError("\u0130\u015F g\xFCn\xFC say\u0131s\u0131 tam say\u0131 olmal\u0131");
  let s = tarihYaz(t);
  const adim = n < 0 ? -1 : 1;
  for (let kalan = Math.abs(n); kalan > 0; ) {
    s = ekle(s, adim);
    if (isGunuMu(s, ops)) kalan--;
  }
  return s;
}
function isGunuSay(bas, bit, ops = {}) {
  let s = tarihYaz(bas);
  const son = tarihYaz(bit);
  let n = 0;
  while (s <= son) {
    if (isGunuMu(s, ops)) n++;
    s = ekle(s, 1);
  }
  return n;
}
function sonrakiTatil(t) {
  const s = tarihYaz(t);
  for (let yil = +s.slice(0, 4); yil <= KAPSAM.son; yil++) {
    const bulunan = tatiller(yil).find((x) => x.tarih > s);
    if (bulunan) return bulunan;
  }
  return void 0;
}
function bayramlar(yil) {
  const out = [];
  for (const t of tatiller(yil).filter((x) => x.tur === "dini")) {
    const ad = t.ad.replace(/ (Arifesi|\d\. Gün)$/, "");
    const son = out[out.length - 1];
    if (son && son.ad === ad && ekle(son.bit, 1) === t.tarih) {
      son.bit = t.tarih;
      son.gun++;
    } else out.push({ ad, bas: t.tarih, bit: t.tarih, gun: 1 });
  }
  return out;
}
export {
  KAPSAM,
  bayramlar,
  gunEkle,
  haftaninGunu,
  isGunuEkle,
  isGunuMu,
  isGunuSay,
  sonrakiTatil,
  tarihYaz,
  tatilMi,
  tatiller
};
