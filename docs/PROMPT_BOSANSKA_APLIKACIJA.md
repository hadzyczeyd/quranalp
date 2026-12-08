# Mega prompt: bosanska verzija – „Riječ po riječ kroz Kuran“

> Otvori novi Claude Code projekat u novom folderu `C:\Projekti\Arabic App Bosanski` i zalijepi sve ispod linije.
> Nova aplikacija je **kopija QuranALP** (`C:\Projekti\Arabic App Deutsch`, stanje commita `00645ce`, verzija 1.0.12),
> samo je sve na bosanskom, a put ne vodi kroz Alpe nego **kroz Bosnu**.

---

## 0. Ko sam i kako radimo

- Pišem na bosanskom i odgovaraj mi na bosanskom. **Aplikacija je u potpunosti na bosanskom**: sučelje, značenja riječi, rečenice i prijevod. Piši ijekavicom, latinicom, prirodnim jezikom za mlade.
- Imaš opću dozvolu za instalacije (Node paketi, alati).
- **Commituj lokalno nakon svakog radnog koraka i nikad ne pushaj.** Commit poruku završi s `Co-Authored-By: Claude …`.
- **Ne pravi APK ni AAB (EAS build) dok ti izričito ne kažem.** Prije svakog builda povećaj `version` i `versionCode` u `app/app.json`, jer se verzija vidi u postavkama.
- Mašina je Windows 11 s PowerShellom 5.1.
  - Python ne radi (samo Store-stub), koristi Node.
  - Piši `npx.cmd` i `npm.cmd`, jer je `.ps1` blokiran.
- **Nikad ne radi masovne zamjene preko PowerShell petlje ili hashtable-a**, jer je to već uništilo tri fajla. Koristi Edit alat ili Node skriptu koja provjeri da svaka zamjena postoji tačno jednom.
- **Workflow alat ne koristi bez mog izričitog zahtjeva.** Za paralelan posao koristi Agent (subagente).
- Expo nalog je `h.zejdd`. Za mene ne pravi naloge.
- Plaćanja, lozinke i Play Console radim ja (ili Emira), ti me samo vodiš korak po korak.
- Testiram na Android telefonu (Huawei) i na web previewu. Kad ne testiramo, ugasi Expo server ili tunel.
- `C:\arabic app` i `C:\Projekti\Arabic App Deutsch` **ne mijenjaj**, iz njih samo čitaš i kopiraš.

## 1. Ime i cilj

- **Ime aplikacije:** „Riječ po riječ kroz Kuran“ (25 znakova, stane u Play limit od 30)
- **Podnaslov:** „Korak po korak kroz Bosnu“
- Android package: **`app.rijecporijec.bs`**. Package se poslije ne može mijenjati, pa me pitaj da ga potvrdim prije `eas init`. Neka je drugačiji od `app.quranalp.de`, da se obje aplikacije mogu instalirati.
- Novi EAS projekat (`npx.cmd eas-cli@latest init`), `version` 1.0.0, `versionCode` 1.
- **Logo (moj, ne mijenjaj crtež):** karta Bosne i Hercegovine u tamnoplavoj boji sa zlatnim rubom, a preko nje niz bisera koji rastu (riječ po riječ) uz zlatne trake. Fajl: `app/assets/images/logo-original.png`.
  - U prazan plavi dio (gore desno) ide tekst **„Kuran riječ po riječ“**, bijelo ili zlatno, čitljivo i na maloj ikonici.
  - `content/icon.mjs` iz loga napravi ikonicu (s tekstom i bez teksta, za launcher), splash i logo-lockup. Pokaži mi rezultat prije ugradnje.

Aplikacija mora imati **sve što QuranALP ima danas**: isti tok lekcije, isti zvuk, istu brzinu i sigurnost, ista pravila nagrada. Razlike su samo dvije:
1. jezik je bosanski,
2. 21 etapa je put kroz Bosnu (vidi tačku 5).

## 2. Polazište

1. Kopiraj `C:\Projekti\Arabic App Deutsch` u `C:\Projekti\Arabic App Bosanski`. Ne kopiraj `node_modules`, `.expo`, `content/cache`, `.git`, `tmp-*`, `docs/store/grafike/*.png` ni `app/android`/`app/ios`, ako postoje.
2. Kopiraj i `data/sources/`: tu su Tanzil, QAC 0.4, QAC 2.0, njemački paket `de/` i **bosanski prijevod `bs/bosnian_rwwad_v2.0.4-csv.1.csv`**. Folder `data/sources/` ne ide u git.
3. Napravi novi git repo. Prvi commit je čista kopija.
4. Prije ikakve izmjene pročitaj `README.md`, `docs/ARHITEKTURA.md`, `content/build.mjs`, `content/quran.mjs`, `app/src/theme.ts`, `app/src/lib/i18n.ts`, `app/src/lib/progress.tsx` i sve ekrane u `app/src/app/`.
   README i ARHITEKTURA mjestimično opisuju starije stanje (970 riječi, 20 nivoa). Važi kod: **1.050 oblika, 21 etapa × 50 riječi, odmorište iza svakih 10.**
5. Pokreni `npm.cmd install` u `app/` i u `content/`.

## 3. Prijevod ajeta: Rowwad na bosanskom

- Izvor: **Rowwad Translation Center, QuranEnc.com, `bosnian_rwwad` v2.0.4-csv.1** (`data/sources/bs/bosnian_rwwad_v2.0.4-csv.1.csv`). Dostupan je javno, uz uslov da se tekst ne mijenja i da se navede izvor.
- CSV ima kolone `id,sura,aya,translation,footnotes` i zaglavlje „Translation Info“ u navodnicima, preko više redova.
  - Parsiraj ga pravim CSV parserom u Nodeu (navodnici, `""`, novi redovi unutar polja). Ne parsiraj ga po redovima.
  - Provjeri: 6.236 ajeta, sure 1–114, broj ajeta po suri jednak Tanzilu. Ako nije, `STOP:`.
  - Spremi ga kao `data/sources/bs/rowwad-bs-2.0.4.json` (`{ "s:a": tekst }`), kao njemački `rowwad-1.0.16.json`.
- **Tekst se prikazuje tačno kako jeste, bez ikakvih izmjena.** U tekstu ima 140 oznaka fusnota kao `[1]`. One ostaju, kao u njemačkoj verziji, a tekst fusnota se ne prikazuje.
- Tipfeleri ne idu u tekst nego u `content/text-fixes.json` → `rowwad_pending`, s popisom u `docs/greske-u-prijevodu.md`. Tamo čekaju moje odobrenje.
- Izvor se navodi samo jednom, u „Izvori“ u postavkama, nikad uz ajet.
- Ne koristi engleske glose, Saheeh International ni njemački tekst na ekranu.

## 4. Sadržaj: značenja riječi na bosanskom (najveći posao)

Bosanskog QAC paketa nema. Bosanski sadržaj se pravi od postojećeg njemačkog sadržaja i bosanskog Rowwada.
Oblici, rangovi, ajeti, pozicije riječi i arapski tekst ostaju **potpuno isti** kao u QuranALP, pa i zvuk odgovara 1:1.

### 4.1 Ulaz za svaki oblik (1.050)

Za svaki oblik već postoji:
- `form_ar`, `meaning_de`, `pos_de`, `grammar_de`, s ispravkama iz `content/meaning-fixes.json` i `grammar-fixes.json`;
- 2–3 primjera s `surah`, `ayah`, `start_word`, `end_word` (QAC numeracija riječi) i ciljnom riječi, s ispravkama iz `target-fixes.json` i `example-swaps.json`;
- 112 dodatnih riječi u `content/extra/QAC_Formen_EXTRA.json`;
- QAC word-by-word engleska glosa (`data/sources/qac2-word-by-word.txt`). Ona služi samo za orijentaciju i nikad se ne prikazuje.

Prvo napravi jednu Node skriptu (`content/bs/prepare.mjs`). Ona za svaki primjer izvadi:
- arapske riječi s brojevima,
- cijeli bosanski Rowwad ajet,
- njemački `context_de` / `target_de`,
- englesku glosu ciljne riječi.

Sve upiše u `content/bs/candidates.json`.

### 4.2 Šta se pravi (`content/bs/authored-*.json`)

Pravila napiši u `content/bs/AUTHOR_RULES.md`, po uzoru na `content/extra/AUTHOR_RULES.md`. Posao podijeli na Agent subagente po 50–100 oblika.

Za svaki oblik:
- **`meaning_bs`**: kratko značenje **tačno ovog oblika**, oko 40 znakova najviše. Primjeri stila:
  - „on je učinio, on je postavio“
  - „vi znate (množina)“
  - „kazna“
  - „drugovi, stanovnici“
  - Ako ima dva značenja: slična razdvoji sa „, “, a različita sa „; “.
  - Zamjenice spojene s riječi pripadaju obliku: يُدْخِلْهُ = „uvede ga“.
- **Gramatika** samo školskim izrazima: muški rod, ženski rod, jednina, množina, dvojina, zapovijed, trpno. Nikad latinski izrazi (maskulinum, singular, imperativ…).
- **`pos_bs`**: vrsta riječi (imenica, glagol, prijedlog, veznik, čestica, zamjenica, pridjev, prilog).
- **`grammar_bs`**: prijevod `grammar_de`, istim školskim jezikom.

Za svaki primjer:
- **`context_bs`**: bosanski dio Rowwad ajeta koji odgovara arapskom rasponu `start_word..end_word`.
  - Mora biti **znak po znak jedan neprekinut komad** bosanskog Rowwad teksta: ista interpunkcija, navodnici, zagrade i razmaci.
  - Biraš samo gdje počinje i završava, i to na granici riječi. Unutra ništa ne mijenjaš, ne skraćuješ i ne preformulišeš.
  - Ako se dio ne može čisto izdvojiti, uzmi cijeli ajet.
- **`target_bs`**: riječ(i) u `context_bs` koje prevode ciljnu arapsku riječ, cijele riječi, tačno prepisane.
  - Ako je značenje razdvojeno, dijelovi idu redom, spojeni s „ … “.
  - Ako rečenica tu riječ ne prevodi posebno, ostavi prazno. Tada se ispod arapske riječi vidi samo `gloss_bs`.
- **`gloss_bs`**: značenje ciljne riječi **u tom ajetu**, kratko.

### 4.3 Provjere (`content/bs/check.mjs`, staje sa `STOP:`)

- svih 1.050 oblika ima `meaning_bs`, `pos_bs` i `grammar_bs`;
- svaki primjer ima `context_bs`, koji je doslovan podniz bosanskog Rowwad ajeta;
- `target_bs` je prazan ili su to cijele riječi iz `context_bs`, redom;
- nigdje ne ostaje njemački ili engleski tekst;
- nema latinskih gramatičkih izraza.

Na kraju napravi `docs/pregled-znacenja-bs.md` za moj pregled: oblik, značenje i primjeri, po etapama. Sumnjiva mjesta posebno označi.

### 4.4 Pipeline

- `content/build.mjs` dobije izbor jezika `bs`. Čita bosanske autorske fajlove i bosanski Rowwad, a piše `app/src/content/text/bs.json`, iste strukture kao `de.json`:
  - `forms[key] = { meaning, short, pos, grammar }`
  - `ex[id] = [context_bs, target_bs, 0, gloss_bs, …]`
  - `verses[ref] = Rowwad bs`
  - `levels[i] = { name, subtitle }`
- U bosanskoj verziji nema „Arbeitsübersetzung“: svaka rečenica je doslovan izvod. Zato je treći element uvijek 0, a napomena se ne prikazuje.
- Vlastita imena ostaju izbačena (`NAME_SKIP`), a riječ „Allah“ se ne uči posebno, kao u njemačkoj verziji.
- Imena sura su na bosanskom (`content/surah-names.json` → bosanski oblici: El-Fatiha, El-Bekara, Ali Imran …).
- `app/src/content/index.ts` učitava `./text/bs.json`, a `Lang` je `'bs'`.

## 5. Put kroz Bosnu (21 etapa)

Struktura ostaje ista:
- 21 etapa × 50 riječi, odmorište iza svakih 10;
- isti predjeli u `theme.ts` → `ETAPPEN`: `tal`, `wiese`, `wald`, `lichtung`, `alm`, `hang`, `fels`, `hoch`, `gipfel`.

Mijenjaju se imena, crteži i visina. Ovo je **moj prijedlog, pitaj me za konačnu listu** prije crtanja:

| # | Etapa | Predio |
|---|---|---|
| 1 | Dolina Save | tal |
| 2 | Majevica | wiese |
| 3 | Panonska jezera (Tuzla) | lichtung |
| 4 | Konjuh | wald |
| 5 | Kladanj i Muška voda | wald |
| 6 | Bosna kod Visokog | tal/wiese |
| 7 | Sarajevo – Baščaršija | lichtung |
| 8 | Igman | wald |
| 9 | Bjelašnica | alm |
| 10 | Lukomir | alm |
| 11 | Kanjon Rakitnice | hang |
| 12 | Visočica | hang |
| 13 | Treskavica | fels |
| 14 | Neretva i Stari most | tal |
| 15 | Prenj | fels |
| 16 | Čvrsnica i Blidinje | hoch |
| 17 | Vran | hoch |
| 18 | Perućica (prašuma) | wald |
| 19 | Sutjeska | hang |
| 20 | Zelengora i Trnovačko jezero | hoch |
| 21 | **Maglić – vrh Bosne i Hercegovine (2.386 m)** | gipfel |

- **Visina:** vrh je Maglić, 2.386 m, a ne 8.848 m. Prilagodi `altitudeOf` i `altitudeAtWords` tako da visina raste od doline Save do Maglića.
- `EtappeArt.tsx`: novi minimalistički crteži za svaku etapu, u istom stilu (tri sloja za parallax, nježne boje, jasna staza), s prepoznatljivim motivom: Stari most, Lukomirske kuće, Trnovačko jezero u obliku srca, šuma Perućice, kameni vrh Maglića. Bez zastava i bez političkih simbola.
- **Odmorišta** (`REST`): Odmorište (klupa), Lugarnica (šumarska kuća), Planinarski dom, Katun (pastirske kolibe na planini), Sklonište; zadnje „Cilj“ (zastava). Kraj odmorišta ide u obliku „Stigao/la si do lugarnice!“, ali bez „/la“: napiši neutralno, npr. „Lugarnica – stigli smo!“.
- Kraj etape: znak etape (Wanderabzeichen → „planinarska značka“), naslovi iz `LEVEL_DONE` / `LEVEL_CHEER` na bosanskom.
- Tabla na početku etape: „Etapa n“; „START“ na prvoj, „50 % PUTA“ na pola, na kraju tabla „Maglić“ s trakom „CILJ“ / „CILJ DOSTIGNUT“. Na samom vrhu nema dugmeta START.
- Kiša kristala na vrhu ostaje **iznenađenje**: nigdje se ne najavljuje.

## 6. Nagrade i tekstovi (isti sistem, bosanski nazivi)

- Fähnchen → **zastavica** (1–3 po lekciji), a 1 zastavica = 1 **planinski kristal**.
- „Halal-Kiosk“ → **„Halal kiosk“** na odmorištu. Bira se 3 od 15 stvari, a sve ide u „Moj ruksak“.
  Prijedlog stvari: čaj, salep, boza, kakao, limunada, burek, sirnica, ćevapi, somun, kifla, tufahija, hurmašica, baklava, suhe smokve, jabuka.
- Wanderschuhe → **planinarske cipele**: na početku narandžaste ili zelene, nove (ljubičaste, plave, crvene, zlatne) nakon etapa 5, 10, 15 i 20. Tekst na odmorištu: „Ovdje osvoji nove planinarske cipele!“.
- Početna kartica: بِسْمِ ٱللَّٰهِ, centrirano i veliko (26 pt), bez transliteracije, kao u QuranALP.
- Pohvale: „Elhamdulillah“, „Mašallah“, „Bravo!“, „Svaka čast!“ … (bosanski pravopis za arapske izraze).
- Na odmorištu naizmjence: „Duboko udahni.“, „Ovaj odmor si zaslužio/la.“ (bez „/la“: „Ovaj odmor je zaslužen.“), „Korak po korak do cilja.“
- „Von vorne beginnen“ → „Kreni ispočetka“, s istim pravilom kao u njemačkoj verziji (`restartPath`).
- „Auswendig lernen“ → **„Nauči napamet“**, uz 📌 spremanje i PDF.
- „Meine Wörter“ → **„Moje riječi“**, s preslušavanjem svih naučenih riječi.
- „So funktioniert’s“ → **„Kako ovo radi“**.
- **Citat na ekranu dobrodošlice** je doslovan izvod iz bosanskog Rowwada za 58:11 (prije ugradnje provjeri znak po znak):
  „Allah će na visoke stepene uzdignuti one među vama koji vjeruju i kojima je dato znanje.“ (58:11)

## 7. Bosansko sučelje

- Napravi `app/src/lib/i18n.bs.ts` sa **svim** ključevima iz `i18n.de.ts`. Ključ je i dalje engleski tekst iz koda.
  - Prevedi na prirodan bosanski. Njemački tekst je uzor za smisao i ton, a ne za doslovni prijevod.
  - Tekst neka se obraća korisniku na „ti“.
  - Pazi na rod: izbjegavaj oblike koji traže „-o/-la“ (napiši „Etapa je završena!“, a ne „Završio si etapu!“).
- `tr()` čita `BS`. Prilagodi `app/scripts/check-i18n.mjs` na `i18n.bs.ts`: **nijedan njemački ni engleski tekst ne smije ostati na ekranu.**
- `Intl` formateri su `'bs'` (2.386 m, „decembar 2026“). Hermes nema svaki locale, pa provjeri na telefonu, a ako treba, formatiraj ručno. Navodnici su „…“.
- Množina za brojeve (1 riječ, 2–4 riječi, 5+ riječi): napravi malu funkciju `plural(n, 'riječ', 'riječi', 'riječi')` umjesto njemačkog `tn`.

## 8. Postavke, Impressum, podrška

- **Izvori** (bosanski):
  - Arapski tekst: Tanzil Project (tanzil.net), Uthmani pismo, CC BY-ND 3.0
  - Oblici riječi i redoslijed: Quranic Arabic Corpus, Kais Dukes (corpus.quran.com), GNU GPL
  - Prijevod značenja: Rowwad Translation Center, QuranEnc.com (bosnian_rwwad v2.0.4-csv.1), bez izmjena
  - Svi snimci (riječi i ajeti, jedan glas): „muallim“, zaibihassan/Quranic-Word-By-Word-Audio-Data na Hugging Faceu (Apache 2.0)
  - Napomena: aplikacija ne nudi tefsir; prikazuje originalni tekst, objavljeni prijevod značenja i značenje svake riječi u njenom ajetu.
- **Impressum:**
  - Ponuđač: Emira Hadzic, Roesslergasse 11/18, 1230 Wien
  - „Ideja, sadržaj i razvoj: Zejd Hadzic“
  - e-mail: wientuzla@gmail.com
- **„Wertschätzung zeigen“ → „Pokaži zahvalnost“**: dobrovoljna napojnica za autora, isti iznosi i isti tekstovi autorice, prevedeni.
  - Proizvodi u novoj aplikaciji na Play Console: `napojnica_1`, `napojnica_10`, `napojnica_25`, `napojnica_50`, `napojnica_100`.
  - Napomena: ništa ne otključava i nije zekat ni sadaka.
  - Merchant profil ostaje Emirin (AT), jer Google ne podržava merchant iz BiH.
- Politika privatnosti na bosanskom, u `docs/store/politika-privatnosti.md` i `.html`, po uzoru na `docs/store/datenschutz.md`.

## 9. Šta se ne smije izgubiti (brzina i sigurnost)

- Potpuno offline: blokiran je `INTERNET` i ostale dozvole, osim BILLING. `allowBackup: false`, `usesCleartextTraffic: false`, a `+native-intent.tsx` vodi svaki vanjski link na `/`.
- Oštećen zapis profila ne smije srušiti aplikaciju. U kodu i git historiji nema ključeva ni lozinki.
- Jedan globalni audio plejer, bez `preload()`; zvuk lekcije se priprema poslije prelaza.
- Napredak se upisuje jednom, na kraju lekcije. **Bez animacije pri otvaranju lekcije.** Lista je virtualizovana.
- Zvuk se kopira, ne pravi se ponovo: `app/assets/audio/v/*.webm` i `wordAudio.ts` iz QuranALP.
- Nema testmodusa ni skrivenih panela u verziji za Play.
- Web dev server na **portu 8083**, da se profili ne miješaju s njemačkom (8082) i engleskom (8081) verzijom.

## 10. Play Store (kad aplikacija bude gotova)

- `docs/store/play-store-bs.md`: naziv „Riječ po riječ kroz Kuran“, kratki opis do 80 znakova, puni opis po uzoru na `play-store-de.md`, ali bez najave kiše kristala.
- Grafike skriptom `docs/store/grafike/src/shoot.mjs`: ikonica 512, feature 1024×500 s tekstom „Korak po korak kroz Bosnu“ i 6 screenshotova 1080×1920 s bosanskim demo-profilom.
- Na istom developer računu se pravi nova aplikacija. Opet treba zatvoreni test s 12 testera kroz 14 dana; vodi me korak po korak, kao za QuranALP.

## 11. Redoslijed rada (commit nakon svakog koraka)

1. Kopija, git, install, čitanje koda.
2. Bosanski Rowwad: parser i provjera 6.236 ajeta.
3. `prepare.mjs` i `candidates.json`.
4. Značenja i primjeri preko subagenata, zatim `check.mjs`, dok ne bude 0 `STOP`.
5. `build.mjs` za `bs` i `text/bs.json`.
6. `i18n.bs.ts`, `check-i18n` bez ijednog nedostajućeg ključa.
7. Ime, logo, ikonica i splash (prvo mi pokaži prijedloge).
8. Etape kroz Bosnu: imena (moja potvrda), crteži, visina do 2.386 m, odmorišta, kiosk.
9. Postavke, Izvori, Impressum, Pokaži zahvalnost, politika privatnosti.
10. Provjere: `npx.cmd tsc --noEmit`, `npx.cmd eslint src`, `node scripts/check-i18n.mjs`.
11. Web preview: dobrodošlica → profil → cipele → staza → lekcija → odmorište s kioskom → kraj etape → Moje riječi → Nauči napamet → postavke. Bez grešaka u konzoli, a zvuk riječi i ajeta radi.
12. Pregled za mene: `docs/pregled-znacenja-bs.md`. **Build tek kad ja kažem.**

## 12. Gotovo je kad

- Svih 1.050 oblika ima bosansko značenje, a svaki primjer ima doslovan izvod iz bosanskog Rowwada.
- Na ekranu nema nijedne njemačke ni engleske riječi.
- Put vodi kroz 21 bosansku etapu do Maglića, a sve iz QuranALP radi isto.
- README i `docs/ARHITEKTURA.md` opisuju bosansku verziju, i sve je commitano lokalno.
