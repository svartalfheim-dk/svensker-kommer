---
type: workflow
title: Læring midt i spillet
description: De ni stop i Bybogen og vejen fra kildetekst til nærbillede, quiz og lokalt stempel.
tags: [learning, history, quiz, camera]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T12:44:50.518Z
sources:
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-fb11b2153ceb9e68041e2646
    resource: repo://src/render.js
  - id: openwiki-source-e212e26a03ac8026ae182d90
    resource: repo://src/steder.js
  - id: openwiki-source-6eee6a84301809a2ccd46dea
    resource: repo://src/ui.js
  - id: openwiki-source-dd768c0829ca393b94a7a10b
    resource: repo://tools/collection.mjs
generated: { by: "codex", at: "2026-12-12T12:44:50.518Z" }
---

# Læring midt i spillet

Åbn **Bybogen** ved skjoldet, eller tryk B. På Christiansborg kan man begynde med at tælle kronerne over slottet. Hvorfor ser de anderledes ud på gamle billeder? [Folketingets historie om tårnet](https://www.ft.dk/da/taarnetgl/historien) knytter den sidste ændring til 1934. På kortet kan man først kigge, så læse og til sidst prøve at svare fra hukommelsen.

## Ni stop

| Bane | Hvad kan man finde? | Hvad er værd at spørge om? |
| --- | --- | --- |
| Christiansborg | Spiret, Frederik 7. og balkonen | Den oprindelige krone, grundloven og udråbelsen af en konge |
| Amalienborg | Ottekanten, kolonnaden og Marmorkirken | Pladsens form, den skjulte forbindelse og kuplens piller |
| Kastellet | Møllen, de røde stokke og Kommandantgården | Korn, antallet af længer og den gamle smedje |

Alle ni fortællinger har en faglig kilde i [steddata](../../src/steder.js). [Researchen om bygningsdetaljerne](../../research/steder.md) gemmer begrundelserne. Eksempelvis står der forskellige ryttere på Slotspladsen og Ridebanen ved Christiansborg. Spillets kort handler om Frederik 7. foran slottet.

## Fra pause til nærbillede

Menuen sætter spillet på pause. Bybogen gemmer zoom, retning og forskydning, før den første historie åbner. Kameraet sigter mod den valgte detalje med plads til læsepanelet ved siden af eller under billedet. Se [kameraets beregning](../../src/render.js) og [opslaget med de ni synsvinkler](../../src/collection.js).

Under læsningen ser man den samme by med en anden overflade. Den gemmes før ruten tegnes, så ruten og pilene kan fjernes. Byggepladser, deres sokler og tropper skjules. Flag og møllevinger bliver stående. Når kortet lukkes, kommer den tidligere synsvinkel og forsvaret tilbage.

## Hvad får spilleren?

Quizzen skjuler fortællingen og dens titel. Et forkert svar kan prøves om. Det rigtige svar føjer ét stempel til samlingen. Den samme kombination af bane og kort kan kun give ét stempel. Stempler giver ingen guld eller ekstra liv. De gemmes under `kbh-stempler`, hvis browseren tillader lokal lagring. En genindlæsning starter kampen forfra.

Når et stop ændres, skal man sammenholde kortet med kamerakoordinaterne og den gemte nøgle. Begge følger rækkefølgen. En ny rækkefølge uden flytning af de gamle nøgler kan give et stempel for et andet spørgsmål.

[Browserprøven](../../tools/collection.mjs) gennemgår alle ni spørgsmål, kontrollerer pausen og genindlæser fanen. Den viser, om mekanikken virker. For at undersøge læring kan man lade en ny spiller udpege detaljen fra en anden vinkel efter en bølge og forklare den uden svarmuligheder. [Forsøgsforslaget](../../research/spildesign.md) beskriver, hvad der bør observeres.

Se også [forslag til nye baner](nye-baner.md) og [kontrol af den færdige fil](../udvikling/byg-og-test.md).
