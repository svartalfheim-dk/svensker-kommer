---
type: system
title: Fire melodier og lyden af en bølge
description: Musik i fire landsdele, lyden af nye evner og forbindelsen mellem Ravdragens position, lys og lyd.
tags: [audio, music, web-audio, performance]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T14:08:25.406Z
sources:
  - id: openwiki-source-77eb844581afe21436756ee8
    resource: repo://src/audio.js
  - id: openwiki-source-677bca0bf1c40c06e51fe737
    resource: repo://src/fx.js
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-9cc4ea7cbd0f2f976e4f6550
    resource: repo://src/tour.js
  - id: openwiki-source-487919535a02f01874ab713d
    resource: repo://tests/audio.test.js
generated: { by: "codex", at: "2026-12-12T14:08:25.406Z" }
---

# Fire melodier og lyden af en bølge

Du kan lade tårnene og helten komme til orde uden baggrundsmusik. Åbn **Pause**, og slå **Musik** fra. Højttaleren i spillets øverste hjørne og **M** styrer al lyd. De to valg huskes hver for sig under `kbh-music` og `kbh-sound`.

## Fire stykker i 6/8

| Område | Titel | Stemmer |
| --- | --- | --- |
| København | Slotstrappen | Horn og fløjte |
| Jylland | Lyng over heden | Strygere og fløjte |
| Fyn og Storebælt | Færgemandens hopsa | Fløjte og knipsede strenge |
| Sjælland og øerne | Lanterner i sundet | Strygere og fløjte |

[Musikken](../../src/audio.js) er skrevet som korte takter med bastrin og seks ottendedele. Hver tone skabes af browseren. Området vælges ud fra [samme inddeling](../../src/tour.js) som Danmarkskortet. Melodien er roligere, mens man handler. Når man starter en bølge, skifter den til kampens tempo. Skifter man spillet til 3×, beholder musikken sin puls. Web Audios ur holder rytmen, og afspilleren planlægger cirka 300 millisekunder frem.

## Når der sker meget

Ved første tryk eller tast aktiverer [spillet](../../src/main.js) browserens lyd. En skjult fane bliver stille. Ved pause stopper den løbende melodi, mens der stadig kan komme en kvittering for et korrekt svar i Bybogen. Sejr og nederlag har hver sin afslutning.

De syv angribende forsvar har hver deres lyd. Tårnets placering på banen bidrager til placeringen i stereobilledet. Korte intervaller pr. type og en fælles grænse for gentagelser giver plads til [heltenes 13 signaler](../spil/helte.md). En kompressor dæmper spidser i den samlede lyd.

## Fra puls til Ravdrage

Placering og de to træningstrin har hver deres korte signal. Pulsen kan gentages ofte og er derfor dæmpet. Der er særskilte signaler til hver af de 13 områdeevner og til de ni aktive tårne. Når [Ravdragen](../../src/evner.js) rammer en flok, følger vind og klokke dens position i stereobilledet. [Spillets lys](../../src/fx.js) følger dragens snude og halespids.

## Afprøvning

`node --test tests/audio.test.js` kontrollerer valg af toner, pauser, samtidige hændelser og lagrede indstillinger. [Browserprøven ved Rubjerg](../../tools/expedition.mjs) skifter musik og lyd, genindlæser og udløser både vindmølle og solspejl. Vurder også balancen på den konkrete højttaler eller med hovedtelefoner. [Øvrige prøver](byg-og-test.md) dækker bygning og offlinebrug.
