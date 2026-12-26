# Complete highlights (QuranALP)

Every example shows an Arabic verse part with ONE focus word (marked ⟦…⟧) and a German sentence (Rowwad, never changed).
In the German sentence the words that translate the focus word are highlighted. Learners reported that often only a PART
is highlighted, because German splits the translation over the sentence. Example: وَجَعَلْنَا „Und Wir haben euren Schlaf
zu einer Ruhe [gemacht].“ must be „Und [Wir haben] euren Schlaf zu einer Ruhe [gemacht].“

Task: review EVERY row of your chunk by reading it, and output a correction wherever the highlight is incomplete or wrong.

## Row format
`id | word type | meaning of the form | Arabic | gloss shown under the word | German with [current highlight]`

## Rule: highlight ALL German words that translate the focus word, and no others

1. **Verb**: subject pronoun (ich/du/Er/Wir/sie/ihr …, when the subject is inside the Arabic verb) + auxiliary or modal
   (haben, sein, werden, würde, sollen, lassen …) + main verb/participle + separable prefix (zieht … vor) + „sich“ / „zu“ /
   fixed parts of the expression (für Lüge). „Und Wir haben … herabkommen lassen“ → `Wir haben … herabkommen lassen`;
   „wirst du … sehen“ → `wirst du … sehen`; „das Wir zu dir hinabgesandt haben“ → `Wir … hinabgesandt haben`.
   - If the subject is a separate Arabic word (noun or pronoun), do NOT highlight it, only auxiliary + verb
     („Hat Allah … erschaffen“ → `Hat … erschaffen`).
   - An object suffix on the Arabic verb is part of the word: أَنزَلْنَٰهُ „Wir haben es als … hinabgesandt“ → `Wir haben es … hinabgesandt`.
   - If a pronoun/auxiliary stands with an EARLIER verb and is only shared („Er erschuf … und formte“; „Wir haben … gesetzt
     und ihn ausgeschmückt“), do not reach back to it: highlight only the words in the focus verb's own part (`formte`, `ihn ausgeschmückt`).
   - Imperative: verb + prefix/sich; also „soll(t)“ etc. when it renders the form.
2. **Negation / question / particle**: all parts. أَوَلَمْ „Hat denn der Mensch nicht gesehen“ → `Hat denn … nicht`;
   „Haben wir dir denn nicht untersagt“ → `Haben … denn nicht`; فَلَوْلَا „Wenn ihr doch …“ → `Wenn … doch`;
   إِنَّكَ „Du wirst (es) fürwahr …“ → `Du … fürwahr`; إِنَّمَا „nur“; „weder … noch“, „entweder … oder“ only if the focus word covers both.
   For plain لَمْ / لَا / مَا / لَن the highlight is just the negation word („nicht“, „kein…“, for لَن also „niemals“); the auxiliary belongs to the verb.
   For a verb after a negation, do not highlight „nicht“ (it is another Arabic word).
3. **Noun / preposition with suffix**: possessive/pronoun included (رَبِّكَ `deines Herrn`, إِلَيْهِ `zu ihm`), also when split.
   A pronoun rendered elsewhere in the clause counts. Add an article only if the gloss has it or neighbouring examples of the same form highlight it.
4. **ٱلدُّنْيَا** (user decision): with „Leben“ → highlight `diesseitige Leben` (also `diesseitigen Lebens` …), gloss „diesseitige (Leben)“ with matching ending.
   No similar extension for other adjectives.
5. The prefixed وَ / فَ („und“, „so“, „dann“, „da“) is NOT highlighted, as now — unless that is already the case or it is the word being taught.
6. Words that translate a NEIGHBOURING Arabic word are never highlighted (except rule 4). If the present highlight covers a neighbour's word, trim it.
7. Words in parentheses inside a highlighted run are fine („(es)“ between two parts may just be left out by splitting).
8. If a row is right, output nothing for it. Do not „improve“ style or meaning. When truly undecidable, leave it and mention it at the end.

## Output
JSON file, array of `{ "id": "F0131-E01", "target": "Wir haben … gemacht", "gloss": "Wir haben gemacht", "occ": 1 }`:
- `target`: parts in SENTENCE order, joined by ` … ` (space, U+2026, space). Each part is an exact, case-sensitive run of whole words
  from the German sentence. Adjacent words are one part. Punctuation at the edges is not included.
- `occ`: only if the FIRST part must be its 2nd/3rd… occurrence in the sentence. Later parts are taken as their first occurrence after
  the previous part, so extend a part or choose parts so that the right word is hit.
- `gloss`: keep the current gloss exactly, unless it lacks the subject/auxiliary now highlighted or is a fragment; then give the natural
  short German meaning in normal word order („du siehst“, „Wir haben gemacht“), without „ … “ whenever possible.
  Existing wordings in parentheses stay. No grammar jargon.

Then run `node content/highlight/verify.mjs <N>`: it prints each change as before → after. Read the output and fix mistakes. All rows must pass.
Final reply (short): number of rows read, number changed, and the ids you left undecided with a reason. Do not list the changes.
