---
type: workflow
title: Læring midt i spillet
description: Bybogens 51 fortællinger, kamera, quizzer og personlige stempler.
tags: [learning, history, quiz, camera]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T23:34:25.013Z
sources:
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-523c1cdad73c7d710dbf3450
    resource: repo://src/handbook.js
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-fb11b2153ceb9e68041e2646
    resource: repo://src/render.js
  - id: openwiki-source-875b22b6abb228b5a11bf1bb
    resource: repo://src/saves.js
  - id: openwiki-source-e212e26a03ac8026ae182d90
    resource: repo://src/steder.js
  - id: openwiki-source-9cc4ea7cbd0f2f976e4f6550
    resource: repo://src/tour.js
  - id: openwiki-source-6eee6a84301809a2ccd46dea
    resource: repo://src/ui.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-dd768c0829ca393b94a7a10b
    resource: repo://tools/collection.mjs
generated: { by: "codex", at: "2026-12-15T23:34:25.013Z" }
---

# Læring midt i spillet

Åbn **Bybogen** ved skjoldet, eller tryk B. På Christiansborg kan man begynde med at tælle kronerne over slottet. Hvorfor ser de anderledes ud på gamle billeder? [Folketingets historie om tårnet](https://www.ft.dk/da/taarnetgl/historien) knytter den sidste ændring til 1934. På kortet kan man først kigge, så læse og til sidst prøve at svare fra hukommelsen.

## De første ni stop

| Bane | Hvad kan man finde? | Hvad er værd at spørge om? |
| --- | --- | --- |
| Christiansborg | Spiret, Frederik 7. og balkonen | Den oprindelige krone, grundloven og udråbelsen af en konge |
| Amalienborg | Ottekanten, kolonnaden og Marmorkirken | Pladsens form, den skjulte forbindelse og kuplens piller |
| Kastellet | Møllen, de røde stokke og Kommandantgården | Korn, antallet af længer og den gamle smedje |

Alle ni fortællinger har en faglig kilde i [steddata](../../src/steder.js). [Researchen om bygningsdetaljerne](../../research/steder.md) gemmer begrundelserne. Eksempelvis står der forskellige ryttere på Slotspladsen og Ridebanen ved Christiansborg. Spillets kort handler om Frederik 7. foran slottet.

## 42 stop uden for de tre første baner

Vælg **Danmark rundt** inde i bogen. Fold et sted ud og tryk **Se stedet**. [Kampagnens rækkefølge](../../src/tour.js) bruges også her. Du kan gå direkte til Bornholm eller til Rundetårn uden at vinde en kamp først.

Prøv først [Aarhus Rådhus, Rubjerg Knude Fyr eller Jelling](../../src/vest-data.js). Tårnet i Aarhus kom til efter debat. Ved fyret kan man skifte mellem nærbilleder og klitkant. I [det østlige sæt](../../src/oest-data.js) kan man følge Storebæltsbroens kabler, finde Sprogø og bagefter tage videre til Hammershus. Hvert stop har ét korrekt svar blandt tre muligheder. Spørgsmålene kan besvares uden forbindelse til museernes sider.

## Fra pause til nærbillede

Når du åbner Bybogen, går spillet på pause. Vil du læse om tårne og opgraderinger, så vælg **De tolv forsvar** i [pausemenuen](../spil/strategi.md). Heltens portræt og knapperne til aktive evner forsvinder, mens Bybogen er åben. Bybogen gemmer zoom, retning og forskydning, før den første historie åbner. Kameraet sigter mod den valgte detalje med plads til læsepanelet ved siden af eller under billedet. Se [kameraets beregning](../../src/render.js) og [opslaget med de ni synsvinkler](../../src/collection.js).

Under læsningen ser man den samme by med en anden overflade. Den gemmes før ruten tegnes, så ruten og pilene kan fjernes. Byggeområder, enheder og deres sokler skjules. På selve banen vises en sokkel først, når du bruger tagpladsen. Flag og møllevinger bliver stående. Når kortet lukkes, kommer den tidligere synsvinkel og forsvaret tilbage.

## Hvad får spilleren?

Quizzen skjuler fortællingen og dens titel. Et forkert svar kan prøves om. Det rigtige svar føjer ét stempel til samlingen. Man kan høre papiret, når man bladrer, og et ekstra dunk, når man får et nyt stempel. Den samme kombination af bane og kort kan kun give ét stempel. Stempler giver ingen guld eller ekstra liv. De gemmes under `kbh-stempler`, hvis browseren tillader lokal lagring. Brug **Pause → App og gemte spil → Flyt dit spil eller gem en kopi** for at tage stemplerne med, når du skifter enhed. Når siden genindlæses under en kamp, genskaber spillet [opstillingen ved bølgens start](../../src/progress.js).

Når et stop ændres, skal man sammenholde kortet med kamerakoordinaterne og den gemte nøgle. Begge følger rækkefølgen. En ny rækkefølge uden flytning af de gamle nøgler kan give et stempel for et andet spørgsmål.

[Browserprøven](../../tools/collection.mjs) gennemgår alle 51 spørgsmål, kontrollerer pausen og genindlæser fanen. Den viser, om mekanikken virker. For at undersøge læring kan man lade en ny spiller udpege detaljen fra en anden vinkel efter en bølge og forklare den uden svarmuligheder. [Forsøgsforslaget](../../research/spildesign.md) beskriver, hvad der bør observeres.

Se også [alle 17 baner](nye-baner.md) og [kontrol af den færdige fil](../udvikling/byg-og-test.md).
