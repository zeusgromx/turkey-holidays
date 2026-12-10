import { KAPSAM, KURBAN_AREFE, RAMAZAN_AREFE, SABIT } from "./veri.js";

export { KAPSAM } from "./veri.js";

/** "YYYY-AA-GG" biçiminde tarih ya da Date (yerel takvim günü kullanılır). */
export type Tarih = string | Date;

export interface Tatil {
  /** "YYYY-AA-GG" */
  tarih: string;
  ad: string;
  tur: "ulusal" | "dini";
  /** Arefe günleri: 13.00'ten sonra tatil. */
  yarimGun: boolean;
}

export interface Secenekler {
  /** Arefe (yarım gün) iş günü sayılsın mı? Varsayılan: true (sabah çalışılır). */
  yarimGunIsGunu?: boolean;
  /** Cumartesi iş günü mü? Varsayılan: false. */
  cumartesiIsGunu?: boolean;
  /** Ek tatiller (ör. idari izin, şirket tatili): "YYYY-AA-GG" listesi. */
  ekTatiller?: readonly string[];
  /** Tatil sayılmayacak günler (ör. telafi çalışması): "YYYY-AA-GG" listesi. */
  ekIsGunleri?: readonly string[];
}

const GUN_MS = 86_400_000;
const iki = (n: number) => String(n).padStart(2, "0");

/** Tarihi "YYYY-AA-GG" dizgisine çevirir; geçersizse hata verir. */
export function tarihYaz(t: Tarih): string {
  if (t instanceof Date) {
    if (Number.isNaN(t.getTime())) throw new TypeError("Geçersiz tarih");
    return `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`;
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) throw new TypeError(`Tarih "YYYY-AA-GG" biçiminde olmalı: ${t}`);
  const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
  if (d.getUTCMonth() !== +m[2]! - 1) throw new TypeError(`Geçersiz tarih: ${t}`);
  return t;
}

const utc = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const yaz = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${iki(d.getUTCMonth() + 1)}-${iki(d.getUTCDate())}`;
};
const ekle = (s: string, gun: number) => yaz(utc(s) + gun * GUN_MS);

/** Takvim günü ekler (n negatif olabilir). */
export function gunEkle(t: Tarih, n: number): string {
  return ekle(tarihYaz(t), n);
}

function kapsamKontrol(yil: number) {
  if (yil < KAPSAM.ilk || yil > KAPSAM.son)
    throw new RangeError(
      `${yil} yılı için dini bayram verisi yok (kapsam ${KAPSAM.ilk}–${KAPSAM.son}). Paketi güncelleyin.`,
    );
}

const onbellek = new Map<number, Tatil[]>();

/** Bir yılın resmi tatilleri, tarih sırasıyla. Aynı güne düşen iki tatil ayrı ayrı listelenir. */
export function tatiller(yil: number): Tatil[] {
  if (!Number.isInteger(yil)) throw new TypeError("Yıl tam sayı olmalı");
  kapsamKontrol(yil);
  const hazir = onbellek.get(yil);
  if (hazir) return hazir.map((t) => ({ ...t }));

  const liste: Tatil[] = [];
  for (const s of SABIT) {
    if (s.baslangic && yil < s.baslangic) continue;
    liste.push({ tarih: `${yil}-${iki(s.ay)}-${iki(s.gun)}`, ad: s.ad, tur: "ulusal", yarimGun: !!s.yarimGun });
  }
  const bayram = (arefeler: readonly string[], ad: string, gunSayisi: number) => {
    for (const arefe of arefeler) {
      const gunler = [arefe, ...Array.from({ length: gunSayisi }, (_, i) => ekle(arefe, i + 1))];
      gunler.forEach((tarih, i) => {
        if (+tarih.slice(0, 4) !== yil) return;
        liste.push({ tarih, ad: i === 0 ? `${ad} Arifesi` : `${ad} ${i}. Gün`, tur: "dini", yarimGun: i === 0 });
      });
    }
  };
  bayram(RAMAZAN_AREFE, "Ramazan Bayramı", 3);
  bayram(KURBAN_AREFE, "Kurban Bayramı", 4);
  liste.sort((a, b) => a.tarih.localeCompare(b.tarih) || Number(a.yarimGun) - Number(b.yarimGun));
  onbellek.set(yil, liste);
  return liste.map((t) => ({ ...t }));
}

/** O gün resmi tatil mi? Tam gün tatil varsa onu, yoksa yarım günü döndürür; değilse undefined. */
export function tatilMi(t: Tarih): Tatil | undefined {
  const s = tarihYaz(t);
  return tatiller(+s.slice(0, 4)).find((x) => x.tarih === s);
}

/** Cumartesi = 6, Pazar = 0 */
export function haftaninGunu(t: Tarih): number {
  return new Date(utc(tarihYaz(t))).getUTCDay();
}

/** O gün iş günü mü? Hafta sonu, tam gün resmi tatil ve ekTatiller iş günü değildir. */
export function isGunuMu(t: Tarih, ops: Secenekler = {}): boolean {
  const s = tarihYaz(t);
  if (ops.ekIsGunleri?.includes(s)) return true;
  if (ops.ekTatiller?.includes(s)) return false;
  const g = haftaninGunu(s);
  if (g === 0 || (g === 6 && !ops.cumartesiIsGunu)) return false;
  const tatil = tatilMi(s);
  if (!tatil) return true;
  return tatil.yarimGun && (ops.yarimGunIsGunu ?? true);
}

/**
 * Tarihe n iş günü ekler (n negatifse geriye gider). Başlangıç günü sayılmaz.
 * Örnek: Cuma'ya 1 iş günü eklemek, araya tatil yoksa Pazartesi'yi verir. n = 0 ise tarihin kendisi döner.
 */
export function isGunuEkle(t: Tarih, n: number, ops: Secenekler = {}): string {
  if (!Number.isInteger(n)) throw new TypeError("İş günü sayısı tam sayı olmalı");
  let s = tarihYaz(t);
  const adim = n < 0 ? -1 : 1;
  for (let kalan = Math.abs(n); kalan > 0; ) {
    s = ekle(s, adim);
    if (isGunuMu(s, ops)) kalan--;
  }
  return s;
}

/** İki tarih arasındaki iş günü sayısı; iki uç da dahildir. bas > bit ise 0. */
export function isGunuSay(bas: Tarih, bit: Tarih, ops: Secenekler = {}): number {
  let s = tarihYaz(bas);
  const son = tarihYaz(bit);
  let n = 0;
  while (s <= son) {
    if (isGunuMu(s, ops)) n++;
    s = ekle(s, 1);
  }
  return n;
}

/** Tarihten sonraki (o gün dahil değil) ilk resmi tatil. */
export function sonrakiTatil(t: Tarih): Tatil | undefined {
  const s = tarihYaz(t);
  for (let yil = +s.slice(0, 4); yil <= KAPSAM.son; yil++) {
    const bulunan = tatiller(yil).find((x) => x.tarih > s);
    if (bulunan) return bulunan;
  }
  return undefined;
}

/** Bayram tatilleri tek kayıt olarak: [başlangıç, bitiş] aralıkları (arefe dahil). */
export function bayramlar(yil: number): { ad: string; bas: string; bit: string; gun: number }[] {
  const out: { ad: string; bas: string; bit: string; gun: number }[] = [];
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
