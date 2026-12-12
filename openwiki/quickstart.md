---
type: guide
title: Find rundt i Københavns Forsvar
description: Spil en bølge, slå et sted op, eller find dokumentation, forskning, kilder og prøver til næste ændring.
tags: [quickstart, tower-defense, copenhagen]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T12:44:50.518Z
sources:
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
  - id: openwiki-source-b599c75cc50874dab9fc7073
    resource: repo://research/spildesign.md
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-b8ad925ff8608957375ba38a
    resource: repo://tools/build.mjs
generated: { by: "codex", at: "2026-12-12T12:44:50.518Z" }
---

# Find rundt i Københavns Forsvar

## Spil en bølge

Åbn `dist/index.html` i en browser med WebGL 2. Tryk på heltens portræt, vælg H.C. Andersen, og byg en kanon i svinget efter broen. Start bølgen. Når gruppen er samlet, tryk på **Ællingeflokken**. Læg mærke til, hvem der går fri af trylleriet. Brug derefter **Bybogen** for at undersøge Christiansborgs tre kroner, mens spillet venter.

Skjoldet skifter mellem Christiansborg, Amalienborg og Kastellet. Hver bane har ti bølger. Under et baneskift husker fanen den igangværende kamp. Ved genindlæsning begynder runden forfra. Stjerner, stempler og lydvalg kan overleve i browserens lokale lager.

## Hvad vil du undersøge?

| Spørgsmål | Læs først | Gå til grundlaget |
| --- | --- | --- |
| Hvilken helt passer til situationen? | [Fire helte og deres niveauer](spil/helte.md) | [13 historiske personer og sagnfigurer med kilder](../research/helte.md) |
| Hvornår betaler Møntgården sig? | [Strategi og balance](spil/strategi.md) | [Seks spilreferencer og simuleringer](../research/spildesign.md) |
| Hvad kan man lære på banerne? | [Bybogens ni stop](danmark/bybogen.md) | [Alle tekster, spørgsmål og kildehenvisninger](../src/steder.js) |
| Hvad skal vi bygge næste gang? | [Vurdering af 14 steder](danmark/nye-baner.md) | [Kilder, tvivlsspørgsmål og idéer til prototyper](../research/steder.md) |
| Hvordan bygger man en ny version? | [Modeller, browserfil og prøver](udvikling/byg-og-test.md) | [Kommandoer, betjening og forlæg](../README.md) |

## Fra idé til efterprøvet ændring

De tre researchnotater skelner mellem oplysninger fra eksterne kilder, forslag og erfaringer fra spillet. Følg en bestemt beslutning fra notatet til den relevante wikiside og koden. Et eksempel er Tycho Brahes rækkevidde. [Målingerne](../research/spildesign.md) forklarer, hvorfor styrken blev sat ned, [spilreglerne](../src/game.js) bestemmer den aktuelle effekt, og [prøverne](../tests/collection.test.js) undersøger hvilke tårne der påvirkes.

Vælg en konkret prøve til den næste ændring. Hvis en ny bygning kan genkendes på et nærbillede, bør man også undersøge, om man kan genkende den i normal spillehøjde med de seks kort foran sig.
