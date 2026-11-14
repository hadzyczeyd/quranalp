# Handhold Darajah

Ime je izabrano 2026-11-08 uz naming skill (glacierphonk/naming). **Handhold**
je hvat pri penjanju, a svaka naučena riječ je jedan hvat. **Darajah** (دَرَجَة)
znači stepen: „Allah će uzdići za stepene one kojima je dato znanje“ (58:11).

Mobilna aplikacija (na engleskom) u stilu Duolinga za učenje kur'anskih riječi
iz konteksta. Uči se **975 oblika riječi** (paket korisnika QAC Forms EN, G01–G20;
učestalost ≥ 10, pokrivaju 63,9 % riječi Kur'ana), redom po učestalosti (مِن, لَا, …).
Uz svaki oblik prikazuju se ajeti u kojima se javlja, redom: El-Fatiha, pa od
sure 114 unazad. Njemačka verzija je posebna aplikacija (vidi `docs/PROMPT_NJEMACKA_APLIKACIJA.md`).

Lekcija: **New word** → **The word in verses** (2–3 ajeta; dodir na riječ
pokazuje njeno značenje u tom ajetu) → **Practice** (pronađi riječ u novom
ajetu · značenje · dopuni ajet · spoji parove) → **Done**.
**20 nivoa** (grupe G01–G20, po 50 oblika); svaki nivo je podijeljen na dionice od 10,
a iza svake dionice je **kamp** (međukorak: ponavljanje tih 10 riječi) koji otvara sljedeću dionicu.
Tema je „ledena“, a boja nivoa se mijenja s visinom (šuma → alpe → snijeg → glečer, vrh na 8.848 m).

Arhitektura i odluke: [docs/ARHITEKTURA.md](docs/ARHITEKTURA.md).

**Profili i nagrade** (lokalno na telefonu, više profila na istom telefonu):
XP određuje rang penjača (Trailhead → Guide of the Peaks), dragulji se zarađuju
učenjem (lekcija, 3 zvjezdice, dnevni cilj, ponavljanje, značke) i troše na perkove
(štit za niz dana, dvostruki XP). Niz dana je blag: jedan propušten dan se oprašta.
Pravila su u `app/src/lib/perks.ts`. Ikonica: `node content/icon.mjs`.

## Izvori

| Šta | Izvor | Uslovi |
|---|---|---|
| Arapski tekst | Tanzil Uthmani (`quran-uthmani.txt`) | CC BY-ND 3.0, navesti izvor |
| Oblici, značenja, rečenice primjera | paket korisnika QAC Forms EN (`data/sources/en_forms/`) | iz QAC 0.4 i QAC word-by-word |
| Raspored riječi i glose ostalih riječi | Quranic Arabic Corpus 0.4 + QAC 2.0 `word-by-word.txt` (Kais Dukes) | GNU GPL |
| Prijevod cijelog ajeta | Saheeh International, QuranEnc.com `english_saheeh` v1.1.2-csv.1 | bez izmjena teksta, navesti izvor i verziju |
| **Sav zvuk** (riječi i ajeti, jedan glas) | HF `zaibihassan/Quranic-Word-By-Word-Audio-Data` (muallim) | Apache 2.0, ugrađeno, radi bez interneta |

Zvuk je iz jednog izvora. `content/audio.mjs` spaja snimke riječi svakog primjera
(ajeta ili dijela ajeta) u jedan fajl i pamti gdje je koja riječ: ajet se pušta
cijeli, bez pauza, uz isticanje riječi koja se čuje, a riječ kao svoj dio fajla.
Primjeri istog ajeta koji se preklapaju dijele fajl (Opus/WebM 16 kbps), pa je zvuk ~40 MB
(Metro ne može spakovati 12.000 zasebnih fajlova).

Izvori se preuzimaju u `data/sources/` (ne idu u git):
QAC 0.4 (GitHub mirror cltk), QAC 2.0 (`kaisdukes/quranic-corpus-api`,
`src/main/resources/data/`), Tanzil, QuranEnc CSV.

## Struktura

| Folder | Šta je unutra |
|---|---|
| `app/` | Expo (React Native) aplikacija, ekrani u `app/src/app/` |
| `content/` | `build.mjs` pravi sadržaj (`app/src/content/*.json`), `audio.mjs` izgovor riječi |
| `data/` | lista lema (`leme_1_300.tsv`, Excel pregled `QAC_leme_1_300_provjereno.xlsx`) |
| `tools/` | PowerShell provjera lema prema QAC morfologiji |
| `docs/` | arhitektura |

## Pokretanje na telefonu

1. Na telefon instaliraj **Expo Go**, telefon i računar na istom Wi-Fi-ju.
2. U PowerShellu (`npx.cmd`, jer PowerShell blokira `npx.ps1`):

   ```powershell
   cd "C:\arabic app\app"
   npx.cmd expo start
   ```

3. Skeniraj QR kod. U browseru: `npx.cmd expo start --web`.

### Kad telefon nije na istom Wi-Fi-ju (tunel)

Najlakše: dvoklik na **`Pokreni na telefonu.cmd`** u folderu projekta. Ili u PowerShellu:

```powershell
cd "C:\arabic app\app"
npm.cmd run phone
```

Server pravi javnu adresu oblika `exp://xxxx-anonymous-8081.exp.direct` (ngrok).
U Expo Go: skeniraj QR ili „Enter URL manually“. Radi s bilo koje mreže
(mobilni podaci, druga Wi-Fi mreža), dok god je laptop upaljen i server radi.

## Ponovno pravljenje sadržaja

Iz foldera `C:\arabic app`:

```powershell
node content/build.mjs        # 1–300 iz tabele + nastavak iz QAC-a (≥10 pojava, glagoli umetnuti po učestalosti): 894 riječi, 45 nivoa
node content/audio.mjs        # izgovor riječi (treba npm install u content/)
```

Skripta staje s porukom `STOP:` umjesto da tiho upiše pogrešan podatak.
