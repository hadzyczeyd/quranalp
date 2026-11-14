# Handhold Darajah — arhitektura (v0.3, 2026-11-08)

Samostalna mobilna aplikacija (Expo / React Native), na engleskom, u stilu
Duolinga, za učenje kur'anskih riječi **iz konteksta**.

## 1. Odluke korisnika

| Tema | Odluka |
|---|---|
| Proizvod | Nova mobilna aplikacija, potpuno na engleskom (UI i prijevodi) |
| Šta se uči | Riječi (leme) redom po QAC listi učestalosti; glagoli se za sada ne uče (kao i u QAC listi lema) |
| Kontekst | Uz svaku riječ ajeti u kojima se javlja: **El-Fatiha, pa od sure 114 unazad** (potvrđeno) |
| Ciljna grupa | Mladi (Duolingo stil), ali dovoljno jednostavno i za starije |
| Napredovanje | Nivoi po 20 riječi, kao uspon na planinu (300 m po nivou) |
| Streakovi | Zadržani, blagi: samo pohvale, jedan propušten dan se ne broji |
| Animacija | Bez animacije pri otvaranju lekcije |

## 2. Izvori (vidi README)

Tanzil (arapski tekst) · QAC 0.4 (leme) · QAC 2.0 `word-by-word.txt` (engleska
glosa svake riječi u kontekstu) · Saheeh International preko QuranEnc
(prijevod ajeta, bez izmjena teksta) · HF muallim (sav zvuk, jedan glas,
ugrađen; jedan fajl po primjeru, riječ = njen dio fajla, vidi `content/audio.mjs`).

## 3. Sadržaj (`content/build.mjs`)

- Lista riječi: provjerena tabela 1–300 (`data/leme_1_300.tsv`), zatim nastavak
  direktno iz QAC-a po učestalosti za sve leme s ≥ 10 pojava → **579 riječi, 29 nivoa**.
- Za svaku riječ 3 ajeta; dugi ajeti se prikazuju kao izvod (≤ 8–10 riječi) oko
  ciljne riječi, uz napomenu da je prijevod za cijeli ajet.
- Izgovor: za riječi 1–300 sve riječi prvog ajeta, dalje samo ciljne riječi;
  ostalo streamingom.

## 4. Lekcija

1. **New word** — arapski oblik, izgovor, učestalost, vrsta riječi
2. **The word in verses** — 2 ajeta; dodir na riječ pokazuje njenu glosu u tom ajetu; prijevod ajeta ispod
3. **Practice** (do 4) — pronađi riječ u novom, 3. ajetu · značenje u ajetu · dopuni ajet · spoji parove
4. **Done** — bodovi, 1–3 zvjezdice, značenje riječi u sva 3 ajeta; „Level conquered“ na kraju nivoa

## 5. Ponavljanje

Po lemi: razmaci 1 / 3 / 7 / 14 / 30 … dana; prepoznavanje u drugom ajetu
vrijedi više od izbora među ponuđenim odgovorima; bez kazni.

## 6. Tehnika

Expo SDK 58, expo-router, expo-audio, expo-haptics, reanimated; napredak lokalno
(expo-sqlite kv-store, na webu localStorage). Testiranje: Expo Go (isti Wi-Fi).

## 7. Otvoreno

- Glagoli (QAC verbs) — uključiti u isti put ili kao posebnu stazu
- Objava u trgovinama (EAS Build), ikona i splash ekran
- Ime učača „muallim“ snimaka nije navedeno u datasetu — provjeriti prije objave
