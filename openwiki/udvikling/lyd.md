---
type: system
title: Fire melodier og lyden af en bølge
description: Hør banens melodi i pausen og find de 41 optagelser, deres kilder og svenskernes talebobler.
tags: [audio, music, web-audio, performance]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-14T14:24:11.481Z
sources:
  - id: openwiki-source-4a06cca645fd77f106b3ba64
    resource: repo://research/lyd.md
  - id: openwiki-source-77eb844581afe21436756ee8
    resource: repo://src/audio.js
  - id: openwiki-source-83de4b77bffb9021e224cd5f
    resource: repo://src/battle-hud.js
  - id: openwiki-source-d677b01fbcd0b07ac8c82777
    resource: repo://src/formation.js
  - id: openwiki-source-677bca0bf1c40c06e51fe737
    resource: repo://src/fx.js
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-8634fadd8036282804bce28c
    resource: repo://src/mixer.js
  - id: openwiki-source-b6f95766d97314a99986f1f2
    resource: repo://src/procession.js
  - id: openwiki-source-cb46fc3b77d8bf858bdde4ad
    resource: repo://src/replikker.js
  - id: openwiki-source-875b22b6abb228b5a11bf1bb
    resource: repo://src/saves.js
  - id: openwiki-source-fbd01915606a0377d7901a18
    resource: repo://src/score.js
  - id: openwiki-source-9cc4ea7cbd0f2f976e4f6550
    resource: repo://src/tour.js
  - id: openwiki-source-6eee6a84301809a2ccd46dea
    resource: repo://src/ui.js
  - id: openwiki-source-487919535a02f01874ab713d
    resource: repo://tests/audio.test.js
  - id: openwiki-source-3763285c7792f227f692030e
    resource: repo://tests/replikker.test.js
generated: { by: "codex", at: "2026-12-14T12:31:50.868Z" }
---

# Fire melodier og lyden af en bølge

Tryk for eksempel på **Byg forsvar** for at starte lyden. Tryk **P** og vælg **Lyt** for at høre musikken, mens spillet står stille. Brug [de to skydere](../../src/mixer.js) til at afstemme musikken og effekterne. Musik starter på 65 % og effekterne på 75 %. Når du slipper skyderen til effekter, kan du høre mønterne. **M** og højttaleren i spillets hjørne styrer al lyd. Spillet gemmer valgene i browseren. Både kontakter og lydstyrker følger med, når du [flytter et gemt spil](../../src/saves.js) til en anden enhed.

## Fire stykker i 6/8

| Område | Titel | Stemmer |
| --- | --- | --- |
| København | Slotstrappen | Klarinet, violin og fløjte |
| Jylland | Lyng over heden | Strygere og fløjte |
| Fyn og Storebælt | Færgemandens hopsa | Fløjte og klarinet |
| Sjælland og øerne | Lanterner i sundet | Fløjte, violin og klarinet |

[Musikken](../../src/score.js) er skrevet som korte takter med bastrin og seks ottendedele. Browseren vælger en optagelse af instrumentet og tilpasser tonehøjde, varighed og styrke. Området vælges ud fra [samme inddeling](../../src/tour.js) som Danmarkskortet. Hvert stykke har otte takter med harpe og cello til indkøb og 16 kamptakter. Efter otte takter er der to lette overgangstakter. Horn og slagtøj træder frem i bølge 5, 9 og 10. Når man starter en bølge, skifter den til kampens tempo. Skifter man spillet til 3×, beholder musikken sin puls. Web Audios ur holder rytmen, og afspilleren planlægger cirka 300 millisekunder frem.

## Fra optagelse til spil

[Listen over gratis biblioteker](../../research/lyd.md) viser alle fem udgivelser med deres licenser og filnavne. Kenney leverer bl.a. papirlyde til Bybogen og mønter ved salg. AntumDeluge og rubberduck leverer vinger og dragekald. De 18 [effekter](../../src/foley.js) og 23 [instrumentoptagelser](../../assets/orchestra/Kilder.md) fra VSCO 2 Community Edition er samlet i spillets HTML-fil. Der hentes ingen musik udefra under spillet.

## Når der sker meget

Ved første tryk eller tast aktiverer [spillet](../../src/main.js) browserens lyd. En skjult fane bliver stille. Musikken følger bølgens pause, også når du læser om et tårn eller vælger et sted på banen. Du kan stadig høre kvitteringen for et korrekt svar i Bybogen. Sejr og nederlag har hver sin afslutning.

De syv angribende forsvar har hver deres lyd. Tårnets placering på banen bidrager til placeringen i stereobilledet. Korte intervaller pr. type og en fælles grænse for gentagelser giver plads til [heltenes 13 signaler](../spil/helte.md). Ved træning og særlige evner sænker [lydmotoren](../../src/audio.js) musikken et øjeblik. En kompressor dæmper spidser i den samlede lyd.

## Hvad siger svenskerne?

De fem slags svenskere har hver 11 personlige replikker. Dertil kommer 16 samtaler med to replikker, en lokal vittighed på hver af de 17 baner og 16 reaktioner på ællinger, vind, frost og Ravdragen. [Replikkerne](../../src/replikker.js) trækkes fra hver sin bunke. Når alle er brugt, blandes bunken igen. I anden bølge får du altid stedets vittighed. I Jelling beder flokken for eksempel Rune om at læse runerne højt.

En blåfrakke kan udbryde “Kungen tappade en krona!” En anden svarer “Jag swishar honom.” Den første lille tone stiger. Svaret falder i tonehøjde, og [lyden](../../src/audio.js) kommer fra den talendes side af banen. Ordene står i [taleboblen](../../src/fx.js). Replikkerne har ingen indtalt stemme.

Spillet viser højst tre bobler i en bølge, én ad gangen. De har samme læsetid ved alle tre hastigheder. Hvis en figur forsvinder, bliver teksten ved dens sidste position, til boblen toner ud eller næste bølge starter. [Prøverne af replikkerne](../../tests/replikker.test.js) gennemgår de 170 bølger og kontrollerer bl.a. svar, rækkefølge og læsetid.

## Fra puls til Ravdrage

Placering og de to træningstrin har hver deres korte signal. Pulsen kan gentages ofte og er derfor dæmpet. Der er særskilte signaler til hver af de 13 områdeevner og til de ni aktive tårne. Tre vingeslag følger dragen til vejrs. Når [Ravdragen](../../src/evner.js) rammer en flok, følger vind og klokke dens position i stereobilledet. [Spillets lys](../../src/fx.js) følger dragens snude og halespids.

Figurerne går forskudt af hinanden. Taleboblerne følger figurernes synlige placering i de to rækker.

Finalens konge kalder på fire Fikaløbere ved halvt liv. Et klokkesignal og en nedtælling varsler ankomsten tre spilsekunder i forvejen. Løberne kommer fra den eksisterende kø.

## Afprøvning

`node --test tests/audio.test.js` kontrollerer valg af toner, pauser, samtidige hændelser og lagrede indstillinger. [Browserprøven ved Rubjerg](../../tools/expedition.mjs) skifter musik og lyd, genindlæser og udløser både Dybbøl Mølle og Solvognen. Med udviklingsserveren kørende afprøver `node tools/soundcheck.mjs` lydklip og betjening. Kør `node tools/lydspor.mjs MAPPE` for at gemme de fire stykker og et kort kampeksempel som WAV. Vurder også balancen på den konkrete højttaler eller med hovedtelefoner. [Øvrige prøver](byg-og-test.md) dækker bygning og offlinebrug.
