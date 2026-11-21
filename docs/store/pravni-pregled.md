# Pravni pregled QuranALP (stanje 21. 11. 2026)

> Ovo je stručna provjera, a ne pravni savjet. Za porez i obrt pitaj poreznog savjetnika ili WKO (besplatno savjetovanje za osnivače).

## Sažetak

| Tema | Stanje | Šta treba |
|---|---|---|
| Impressum (§ 5 ECG) i Offenlegung (§ 25 MedienG) | ✅ ime, adresa, predmet, osnovni pravac, u aplikaciji i u Datenschutzerklärung | ❗ **e-mail adresa je obavezna**, još fali |
| Datenschutzerklärung (DSGVO) | ✅ napisana, uključene donacije, austrijska Datenschutzbehörde | objaviti na javnoj adresi i link upisati u Play Console |
| Copyright | ✅ „© 2026 Zejd Hadzic“ u postavkama i u Datenschutzerklärung | – |
| Open-Source licence (MIT, BSD, Apache …) | ✅ ekran „Open-Source-Lizenzen“: 558 paketa s tekstom licence | nakon novih paketa: `node content/licenses.mjs` |
| Tanzil (arapski tekst) | ✅ izvor, link tanzil.net i puna napomena o autorskim pravima; tekst nije mijenjan | – |
| Quranic Arabic Corpus (GPL) | ⚠️ izvor, link i napomena su tu | GPL traži da izvedeni podaci budu dostupni pod GPL-om; najjednostavnije je **pitati Kais Dukesa / corpus.quran.com** ili podatke o oblicima riječi ponuditi pod GPL-om |
| QuranEnc / Rowwad (njemački prijevod) | ❗ uslovi QuranEnc-a kažu „**no modification, addition, or deletion**“ i traže navođenje izvora i verzije | 18 ispravljenih tipfelera je **suprotno uslovima** ako QuranEnc to ne odobri; vidi dolje |
| Snimci „muallim“ (Apache 2.0) | ✅ tekst licence Apache 2.0 je u aplikaciji | ⚠️ provjeriti ko je učač i da li dataset smije dati ta prava |
| Donacije (Google Play) | ✅ nema paywalla, jasno „Geschenk, keine Zakat/Sadaqa“, plaćanje samo preko Google Play Billing | merchant profil u Austriji; prihod je oporeziv |
| OS-Plattform (EU) | ✅ ugašena 20. 7. 2025, link više nije potreban | – |

## 1. Impressum: Njemačka, Austrija, Švicarska

- **Mjerodavno je pravo zemlje u kojoj si ti** (načelo zemlje porijekla iz EU direktive o e-trgovini). Pošto živiš u Beču, važi **austrijsko** pravo:
  - **§ 5 ECG:** ime, adresa, **e-mail**, za obrt još i komora/organ nadzora ako postoji.
  - **§ 25 MedienG (Offenlegung):** ime, mjesto stanovanja, predmet djelatnosti i, za veće medije, „grundlegende Richtung“. Sve je upisano.
- **Njemačka (DDG § 5)** se primjenjuje na pružaoce sa sjedištem u Njemačkoj. Za tebe važi austrijsko pravo, a isti podaci pokrivaju i njemačke zahtjeve.
- **Švicarska (UWG čl. 3 st. 1 lit. s):** kod prodaje na internetu traži jasan identitet i kontakt (adresa i e-mail). Isti Impressum je dovoljan.
- **Može li u Impressumu biti adresa u Bosni?** **Ne, ako stvarno živiš u Beču.**
  - Mora stajati adresa na kojoj si stvarno dostupna za službenu poštu („ladungsfähige Anschrift“). Netačna adresa je prekršaj, a po ECG-u kazna ide do 3.000 €.
  - Google za aplikacije s plaćanjem javno prikazuje adresu iz merchant profila, a ta adresa mora biti ista kao u Impressumu.
  - Ako ne želiš kućnu adresu javno: može **poslovna adresa ili adresa za dostavu u Austriji** (npr. virtuelna kancelarija ili coworking s prijemom pošte). Poštanski pretinac (Postfach) nije dovoljan.

## 2. Plaćanje i bankovni račun u Austriji

- U Play Console napravi **Zahlungsprofil (merchant)** s bečkom adresom i austrijskim IBAN-om. Austrija je podržana zemlja.
- **PDV (USt):** za prodaju krajnjim kupcima u EU i u Švicarskoj **Google obračunava i plaća PDV**, a ti dobiješ iznos bez PDV-a i bez Google-ove provizije (15 %).
- **Porez na dohodak:** primljene donacije su prihod (Einkünfte), pa idu u godišnju poreznu prijavu (Arbeitnehmerveranlagung / Einkommensteuer).
  - Prihod do 730 € godišnje uz plaću je oslobođen (Veranlagungsfreibetrag).
  - Prihod do 55.000 € godišnje se ne oporezuje PDV-om (Kleinunternehmerregelung).
  - Pitaj poreznog savjetnika.
- **Obrt (Gewerbe):** za povremene male prihode od jedne aplikacije obično nije potrebna Gewerbeanmeldung („Softwareentwicklung“ je slobodan obrt). Ako prihodi rastu, prijavi se u WKO.
- Bilježi sve isplate i izvještaje iz Play Console (porezni rok čuvanja je 7 godina).

## 3. Njemački prijevod (QuranEnc / Rowwad), važno

Uslovi za ponovno objavljivanje na QuranEnc.com:

- zabranjeno je mijenjati, dodavati ili brisati sadržaj
- obavezno je navesti QuranEnc kao izvor
- treba navesti broj verzije
- tekst treba ažurirati prema najnovijoj verziji
- ne smije biti neprimjerenih reklama
- primjedbe treba javiti QuranEnc-u

Šta to znači za aplikaciju:

- Navođenje izvora i verzije postoji, a reklama nema.
- **Ispravke tipfelera (18 ajeta) i rečenice „preise mit Lob deinen Herrn“** su izmjena teksta. **Preporuka:**
  - **(a)** napisati QuranEnc-u, poslati listu iz `docs/tippfehler-uebersetzung.md` i pitati smije li aplikacija prikazivati ispravljeni tekst, **ili**
  - **(b)** dok ne odgovore, vratiti originalni tekst (ispravke ostaju spremne u `content/text-fixes.json` i mogu se jednim potezom ponovo uključiti).
- Za komercijalnu upotrebu (donacije) uslovi nisu jasni, pa i to treba pitati u istom mailu.
- 36 „Arbeitsübersetzungen nach Rowwad formuliert“ su tvoje formulacije na osnovu Rowwada. I za njih je najsigurnije pitati QuranEnc.

## 4. Google Play

- Nalog za developere (privatna osoba): provjera identiteta, zatvoreni test sa 12 testera tokom 14 dana.
- Formulari: Datenschutz-URL, Data safety, starosna ocjena (IARC), ciljna grupa, „Enthält Werbung: Nein“, „In-App-Käufe: Ja“.
- Proizvodi za donacije: `spende_1`, `spende_3`, `spende_5`, `spende_10`, `spende_25`, svi kao verbrauchbar (vidi `play-store-de.md`).

## Izvori

- [WKO – Website-Impressum (nicht im Firmenbuch)](https://www.wko.at/internetrecht/website-impressum-nicht-im-firmenbuch)
- [USP – Offenlegungspflicht gemäß § 25 Mediengesetz](https://www.usp.gv.at/brancheninformationen/information-und-kommunikation/offenlegungspflicht-gemaess-para-25-mediengesetz.html)
- [WKO OÖ – OS-Plattform eingestellt](https://www.wko.at/ooe/news/os-plattform)
- [IHK Osnabrück – OS-Plattform seit 20.07.2025 eingestellt](https://www.ihk.de/osnabrueck/recht-und-fair-play/recht/internetrecht/einstellung-os-plattform-6474562)
- [QuranEnc – Bedingungen für die Wiederveröffentlichung](https://quranenc.com/bs/browse/afar_hamza)
