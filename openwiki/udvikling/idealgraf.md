---
type: workflow
title: Fra idealgraf til afprøvet spil
description: Find den regel, der bærer spillerens valg, ret motor eller tema og kontrollér målingerne mod den aktuelle kode.
tags: [gdd, pdd, architecture, testing, game-design]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-17T01:05:23.532Z
sources:
  - id: openwiki-source-3b236a2f40b89628b82a4f3e
    resource: repo://gdd/README.md
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-11e494dea6d4e80350eb520c
    resource: repo://src/opslag.js
  - id: openwiki-source-af19782bf4a623a08a7984d3
    resource: repo://src/placement.js
  - id: openwiki-source-e206bd923cef324b6a044a30
    resource: repo://tests/contracts.test.js
  - id: openwiki-source-864e7805f489d9fcb70471c4
    resource: repo://tests/graph.test.js
  - id: openwiki-source-a5c1b73a522535accb700440
    resource: repo://tools/calls.mjs
  - id: openwiki-source-463be940e61966cdbdf30886
    resource: repo://tools/controls.mjs
  - id: openwiki-source-0f10d408dd629cecdfcad9d2
    resource: repo://tools/design.mjs
  - id: openwiki-source-35bde2183f4c363be77bff0f
    resource: repo://tools/gdd.mjs
  - id: openwiki-source-70b80597e7ae94b8739f10ed
    resource: repo://tools/pdd.mjs
  - id: openwiki-source-d2dd4476d6c710a7f63a7a9a
    resource: repo://tools/pwa.mjs
generated: { by: "codex", at: "2026-12-17T01:05:23.532Z" }
---

# Fra idealgraf til afprøvet spil

**Start med et valg.** Du har 75 guld, og Vasaløberen er på vej. Følg [turen fra varsel til forsvar](../../gdd/README.md) og skriv det forventede svar, før du læser koden. Har du råd til Pølsevognen? Kan frost bremse løberen? Hvilket guldbeløb og hvilken bølge skal være tilbage, når du lukker opslaget?

## To måder at læse samme design

[Grundmodellen](../../gdd/gdd.json) samler motoren og det danske tema. [Spillerens vej](../../gdd/spiller.json) er en låst kilde. [Visningen](../../gdd/spil.json) anvender også de otte trin som en graf, så man kan følge en handling til de ansvarlige komponenter og data. Se [reglerne i almindeligt dansk](../../gdd/kontrakter.md) og [oversigten over handlinger](../../gdd/gdd-graph.md).

| Spørgsmål | Hvor begynder jeg? |
| --- | --- |
| Hvad skal være sandt efter et køb? | Find `action.buy`, `action.place` og `action.quote` i [motoren](../../gdd/motor.json). |
| Hvor bestemmes det, at en skiløber går fri? | Følg `action.guests` i [temaet](../../gdd/danmark.json) til [undtagelserne](../../src/modtraek.js). |
| Hvem kan en ændring ramme? | Brug [kortlægningen](../../gdd/alignment.json) og fx `gdd impact gdd/gdd.json --scope action.quote --format text`. |
| Hvordan kan vi opdage en forkert regel i den næste udgave? | Sammenlign [prøveregistret](../../tools/controls.mjs) med [prøverne af handlingerne](../../tests/contracts.test.js). |

## Fra fejl til rettelse

I et langt spil må du have én mønt ad gangen. [Kampen](../../src/game.js) giver nu samme vurdering af pris og adgang til [opslag](../../src/opslag.js), [placering](../../src/placement.js) og køb. Den nye prøve forsøger at købe en ekstra mønt og kontrollerer saldo og hold. Først når den oprindelige er solgt, kan man bygge en ny.

En anden prøve erstatter leksikonets svar om Vasaløberen med »Bremses af frost« i en midlertidig kopi. [Browseren](../../tools/design.mjs) skal opdage det forkerte svar. En syntaksfejl eller en browser, der aldrig åbner, tæller ikke som en afvist modprøve.

## Sådan bruger du resultatet

1. Kør `npm run gdd` for at kontrollere kilder, prøveplaner og navngivne kald i JavaScripts syntakstræ. [Prøverne af grafen](../../tests/graph.test.js) undersøger fx en navnebror fra et andet modul. Dynamiske kald kan kræve manuel efterprøvning.
2. Kør `npm run pdd` med GDD og Chromium for at afprøve den samlede kode. [Værtsprogrammet](../../tools/pdd.mjs) kører også `npm run check`, prøver en fejlbehæftet og en gyldig offlineopdatering og undersøger de aftalte fejl.
3. Find den nye mappe under `.gdd-runs/`. Sammenlign `before.json`, `calls.json`, `check.log`, `offline.log` og `after.json`. En kontrol med en ufuldstændig filliste skal give `UNKNOWN` i `stale.json`. Den fulde kørsel kræver `PASS` på hele filgrundlaget.
4. Ændrer du spillerens løfte, så gem den gamle model, angiv en begrundelse, og følg [vejledningen til en ny revision](../../gdd/README.md#når-selve-løftet-ændres). Fornyelse af planerne kræver en ændret modelrevision og en tidligere liste, som kun indeholder planer.

Undersøg også [spillerens forståelse](spillerens-valg.md) og [synlighed uden rul](design-tjekliste.md). Se [bygning og afprøvning](byg-og-test.md), hvis du vil prøve et nyt tema i en selvstændig kopi.
