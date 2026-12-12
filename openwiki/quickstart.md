---
type: guide
title: Find rundt i Svenskerne Kommer!
description: Start Svenskerne Kommer!, rejs mellem 17 baner, og find vej til spilregler, kilder, kode, lyd og prøver.
tags: [quickstart, denmark, tower-defense]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T13:33:51.124Z
sources:
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
  - id: openwiki-source-b599c75cc50874dab9fc7073
    resource: repo://research/spildesign.md
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-caa3fdb5e9a561a0df6032be
    resource: repo://src/progress.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-b8ad925ff8608957375ba38a
    resource: repo://tools/build.mjs
  - id: openwiki-source-74d41a998af602e93effa063
    resource: repo://tools/expedition.mjs
generated: { by: "codex", at: "2026-12-12T13:33:51.124Z" }
---

# Find rundt i Svenskerne Kommer!

## Spil en bølge

Åbn `dist/index.html` i en browser med WebGL 2. Tryk på heltens portræt, vælg H.C. Andersen, og byg en kanon i svinget efter broen. Start bølgen. Når gruppen er samlet, tryk på **Ællingeflokken**. Læg mærke til, hvem der går fri af trylleriet. Brug derefter **Bybogen** for at undersøge Christiansborgs tre kroner, mens spillet venter.

Skjoldet eller **K** åbner Danmarkskortet med 17 baner fordelt på fire områder. Alle har ti bølger. I pausen står Kong Kanels frivillige udfordring. Skal du bruge en bestemt helt, skal du vælge den før første bølge.

## Sådan fortsætter du

Ved baneskift bliver den aktuelle kamp i fanen. Ved genindlæsning henter spillet en gemt opstilling. Hvis du lukkede midt i en bølge, begynder den på ny med de køb og den saldo, du havde ved bølgens start. Den afsluttede kamp ryddes. Stjerner, stempler, kanelboller og lydvalg bliver i browserens lokale lager, hvis browseren tillader det. [Gemmekoden](../src/progress.js) afviser bl.a. forkerte banenavne eller et andet antal byggefelter.

## Hvad vil du undersøge?

| Spørgsmål | Læs først | Gå til grundlaget |
| --- | --- | --- |
| Hvilken helt passer til situationen? | [Tretten helte og deres niveauer](spil/helte.md) | [13 historiske personer og sagnfigurer med kilder](../research/helte.md) |
| Hvornår betaler Møntgården sig? | [Strategi og balance](spil/strategi.md) | [Seks spilreferencer og simuleringer](../research/spildesign.md) |
| Hvad kan man lære på banerne? | [Bybogens 51 stop](danmark/bybogen.md) | [Alle tekster, spørgsmål og kildehenvisninger](../src/steder.js) |
| Hvor findes de enkelte steder? | [Danmarks 17 baner](danmark/nye-baner.md) | [Kilder, tvivlsspørgsmål og idéer til prototyper](../research/steder.md) |
| Hvorfor ændrer musikken sig? | [Fire melodier og lyden af en bølge](udvikling/lyd.md) | [Noder og afspilning](../src/audio.js) |
| Hvordan blev arkitekturen til? | [Geometrioversigt](../research/geometri.md) | [Stedernes særpræg og kilder](../research/steder.md) |
| Hvordan bygger man en ny version? | [Modeller, browserfil og prøver](udvikling/byg-og-test.md) | [Kommandoer, betjening og forlæg](../README.md) |

## Fra idé til efterprøvet ændring

Researchnotaterne skelner mellem oplysninger fra eksterne kilder, forslag og erfaringer fra spillet. Følg en bestemt beslutning fra notatet til den relevante wikiside og koden. Et eksempel er Tycho Brahes rækkevidde. [Målingerne](../research/spildesign.md) forklarer, hvorfor styrken blev sat ned, [spilreglerne](../src/game.js) bestemmer den aktuelle effekt, og [prøverne](../tests/collection.test.js) undersøger hvilke tårne der påvirkes.

Vælg en konkret prøve til den næste ændring. Hvis en ny bygning kan genkendes på et nærbillede, bør man også undersøge, om man kan genkende den i normal spillehøjde med de ni kort foran sig.
