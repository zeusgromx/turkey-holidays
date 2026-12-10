#!/usr/bin/env node
import { gunEkle, haftaninGunu, isGunuEkle, isGunuMu, isGunuSay, sonrakiTatil, tarihYaz, tatiller, tatilMi } from "./index.js";

const renk = process.stdout.isTTY || !!process.env.FORCE_COLOR;
const c = (kod: string, t: string) => (renk ? `\x1b[${kod}m${t}\x1b[0m` : t);
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const bugun = () => tarihYaz(new Date());
const okunur = (s: string) => `${+s.slice(8)} ${AYLAR[+s.slice(5, 7) - 1]} ${s.slice(0, 4)} ${GUNLER[haftaninGunu(s)]}`;

const YARDIM = `turkey-holidays (kısa adı: tatil) — Türkiye resmi tatilleri ve iş günü hesabı

  tatil [yıl]                     Yılın resmi tatilleri
  tatil takvim [YYYY-AA]          Aylık takvim
  tatil mi <YYYY-AA-GG>           O gün tatil / iş günü mü?
  tatil ekle <YYYY-AA-GG> <n>     n iş günü sonrası (n < 0: öncesi)
  tatil say <başlangıç> <bitiş>   Aradaki iş günü sayısı (uçlar dahil)
  tatil sonraki [YYYY-AA-GG]      Sıradaki resmi tatil`;

function liste(yil: number) {
  console.log(c("1", `${yil} resmi tatilleri`) + "\n");
  for (const t of tatiller(yil)) {
    const ad = t.tur === "dini" ? c("35", t.ad) : t.ad;
    console.log(`  ${c("36", okunur(t.tarih).padEnd(26))} ${ad}${t.yarimGun ? c("33", "  (13.00'ten sonra)") : ""}`);
  }
}

function takvim(ay: string) {
  const [yil, a] = ay.split("-").map(Number) as [number, number];
  console.log(c("1", `   ${AYLAR[a - 1]} ${yil}`.padEnd(22)) + "\n");
  console.log(c("2", "   Pzt Sal Çar Per Cum Cmt Paz"));
  const ilk = `${yil}-${String(a).padStart(2, "0")}-01`;
  const bosluk = (haftaninGunu(ilk) + 6) % 7;
  let satir = "   " + "    ".repeat(bosluk);
  const gunSayisi = new Date(Date.UTC(yil, a, 0)).getUTCDate();
  const tatilListesi = [];
  for (let g = 1; g <= gunSayisi; g++) {
    const s = `${ilk.slice(0, 8)}${String(g).padStart(2, "0")}`;
    const t = tatilMi(s);
    const hs = [0, 6].includes(haftaninGunu(s));
    const hucre = String(g).padStart(3);
    satir += (t ? c(t.yarimGun ? "1;33" : "1;31", hucre) : hs ? c("2", hucre) : hucre) + " ";
    if (t) tatilListesi.push(t);
    if ((bosluk + g) % 7 === 0) (console.log(satir), (satir = "   "));
  }
  if (satir.trim()) console.log(satir);
  console.log();
  for (const t of tatilListesi)
    console.log(`   ${c(t.yarimGun ? "33" : "31", "●")} ${String(+t.tarih.slice(8)).padStart(2)} ${t.ad}${t.yarimGun ? c("2", " (yarım gün)") : ""}`);
  const isg = isGunuSay(ilk, `${ilk.slice(0, 8)}${gunSayisi}`);
  console.log(`\n   ${c("1", `${isg} iş günü`)}${c("2", " (arefe yarım günleri iş günü sayıldı)")}`);
}

function main(argv: string[]) {
  const [komut, ...a] = argv;
  if (!komut) return liste(+bugun().slice(0, 4));
  if (/^\d{4}$/.test(komut)) return liste(+komut);
  switch (komut) {
    case "takvim":
      return takvim(a[0] ?? bugun().slice(0, 7));
    case "mi": {
      const s = tarihYaz(a[0] ?? bugun());
      const t = tatilMi(s);
      const ig = isGunuMu(s);
      console.log(`${okunur(s)}: ${ig ? c("32", "iş günü") : c("31", "iş günü değil")}${t ? ` — ${t.ad}${t.yarimGun ? " (13.00'ten sonra tatil)" : ""}` : [0, 6].includes(haftaninGunu(s)) ? " — hafta sonu" : ""}`);
      return;
    }
    case "ekle": {
      const s = tarihYaz(a[0] ?? "");
      const n = Number(a[1]);
      const sonuc = isGunuEkle(s, n);
      console.log(`${okunur(s)} ${n >= 0 ? "+" : "−"} ${Math.abs(n)} iş günü = ${c("1;32", okunur(sonuc))}`);
      // Atlanan tatilleri aynı ada göre grupla: "Kurban Bayramı (27–30 Mayıs)".
      const gruplar: { ad: string; gunler: string[] }[] = [];
      for (let d = s; d !== sonuc; ) {
        d = gunEkle(d, n >= 0 ? 1 : -1);
        const t = tatilMi(d);
        if (!t || t.yarimGun) continue;
        const ad = t.ad.replace(/ \d\. Gün$/, "");
        const son = gruplar[gruplar.length - 1];
        if (son?.ad === ad) son.gunler.push(d);
        else gruplar.push({ ad, gunler: [d] });
      }
      const gunAy = (d: string) => `${+d.slice(8)} ${AYLAR[+d.slice(5, 7) - 1]}`;
      const yazi = gruplar.map(({ ad, gunler }) => {
        const [ilk, son] = [gunler[0]!, gunler[gunler.length - 1]!].sort();
        return `${ad} (${ilk === son ? gunAy(ilk!) : `${+ilk!.slice(8)}–${gunAy(son!)}`})`;
      });
      if (yazi.length) console.log(c("2", `  atlanan: ${yazi.join(", ")}`));
      return;
    }
    case "say": {
      const [b, e] = [tarihYaz(a[0] ?? ""), tarihYaz(a[1] ?? "")];
      console.log(`${okunur(b)} – ${okunur(e)}: ${c("1;32", `${isGunuSay(b, e)} iş günü`)}`);
      return;
    }
    case "sonraki": {
      const s = tarihYaz(a[0] ?? bugun());
      const t = sonrakiTatil(s);
      if (!t) return console.log("Kapsam içinde sonraki tatil yok.");
      const kalan = Math.round((Date.parse(t.tarih) - Date.parse(s)) / 86_400_000);
      console.log(`${c("1", t.ad)}: ${okunur(t.tarih)} ${c("2", `(${kalan} gün sonra)`)}`);
      return;
    }
    default:
      console.log(YARDIM);
  }
}

try {
  main(process.argv.slice(2));
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
}
