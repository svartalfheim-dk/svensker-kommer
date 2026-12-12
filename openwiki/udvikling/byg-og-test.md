---
type: workflow
title: Fra SolidCraft til en afprøvet browserfil
description: Byg den selvstændige browserfil, forstå samspillet mellem CAD og WebGL, og vælg kontrol efter ændring.
tags: [solidcraft, webgl, build, testing]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T12:44:50.518Z
sources:
  - id: openwiki-source-cbb06d97ba6060270bf5d3dc
    resource: repo://cad/enheder.mjs
  - id: openwiki-source-a60cbf301efb766a97d6b9f9
    resource: repo://src/light.js
  - id: openwiki-source-6cf905562f7b4986bdefa699
    resource: repo://src/pieces.js
  - id: openwiki-source-fb11b2153ceb9e68041e2646
    resource: repo://src/render.js
  - id: openwiki-source-13cd06e6e26d2d0eb696b204
    resource: repo://tools/browser.mjs
  - id: openwiki-source-b8ad925ff8608957375ba38a
    resource: repo://tools/build.mjs
  - id: openwiki-source-be7bb1b64256359470c2bd3f
    resource: repo://tools/campaign.mjs
  - id: openwiki-source-dd768c0829ca393b94a7a10b
    resource: repo://tools/collection.mjs
generated: { by: "codex", at: "2026-12-12T12:44:50.518Z" }
---

# Fra SolidCraft til en afprøvet browserfil

## Byg og kør

Fra projektets rod med Node.js og npm kan man køre følgende.

```sh
npm ci
npm test
npm run build
node tools/browser.mjs
```

Installér først Playwrights Chromium med `npx playwright install chromium`, hvis browseren mangler. [Byggescriptet](../../tools/build.mjs) bruger esbuild med `src/main.js` som indgang. JavaScript, stilark, licenser, skrifter, billeder og GLB-data kommer i samme HTML-fil. Åbn `dist/index.html` direkte i en browser med WebGL 2. Den lille fil i projektroden er en skabelon.

## Fra form til scene

[SolidCraft-scriptet](../../cad/enheder.mjs) beskriver de farvede legemer i henholdsvis Klokketårn, Møntgård og ælling. Kommandoen `node cad/enheder.mjs` overskriver deres genererede filer. Før eksport undersøger `solidcraft-cli eval` ydermål, antal legemer, eventuelle åbne legemer og summen af volumenerne. Klokketårnet består af 27 legemer, Møntgården af 31 og ællingen af 15. Spiret på Christiansborg har et [særskilt script](../../cad/spir.mjs). De inkluderede eksportfiler er tilstrækkelige ved almindelige ændringer i spillet.

Geometrien er kontrolleret til visning i en miniatureverden. De farvede legemer kan overlappe, og den samlede volumen er en sum på tværs af dem. Ingen fysisk model er afprøvet.

[Visningen af figurer](../../src/pieces.js) samler hver af de tre eksporter til én geometri, som kan genbruges. Byens lys og dybde ligger i en separat [gengivelse af den faste scene](../../src/light.js). Kameraet får den genberegnet ved en ny vinkel. [Bybogen](../danmark/bybogen.md) bruger dette til at skifte til en belægning uden pile og skjule byggepladserne. Undersøg begge visninger ved ændringer i tagene, især hvis et flag eller en sokkel kommer foran detaljen.

## Vælg den relevante prøve

| Ændring | Kommando | Hvad undersøges? |
| --- | --- | --- |
| Regler, quizdata eller målvalg | `npm test` | Tilstandsskift, indtjening, ruter, effekt og slutning på de tre baner |
| Tal for styrke og økonomi | `node tools/strategies.mjs --sekund=16` | [Faste indkøbsplaner og starttidspunkter](../spil/strategi.md) |
| Knapper eller offlinefil | `node tools/browser.mjs` | Filåbning uden net, køb, salg, quiz, heltevalg og en bølge med mus og emuleret touch |
| Bybogen | `node tools/collection.mjs` | Placering af fokus, alle ni svar, pause, gendannet kamera og stempler ved genindlæsning |
| Bane eller sejrsmenu | `node tools/campaign.mjs` | Alle 30 bølger i simulation og skift via resultatmenuen |

De to sidste prøver bruger `npm run dev` i en anden terminal. Den server lytter lokalt på port 4180. Ved ændret arkitektur kan `node tools/thumbs.mjs` opdatere billederne til banevælgeren. Byg offlinefilen igen efter ændringen. De automatiske prøver måler ikke oplevelsen på en fysisk telefon eller spillerens udbytte af historierne.
