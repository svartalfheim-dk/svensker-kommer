---
type: roadmap
title: Hvilken by skal vi bygge næste gang?
description: Fjorten stedforslag med kilder og spilmuligheder samt vejen til en fjerde bane.
tags: [roadmap, landmarks, level-design]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T12:44:50.518Z
sources:
  - id: openwiki-source-fa7dd566ce666c98ed26d300
    resource: repo://research/steder.md
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-fb11b2153ceb9e68041e2646
    resource: repo://src/render.js
  - id: openwiki-source-e212e26a03ac8026ae182d90
    resource: repo://src/steder.js
generated: { by: "codex", at: "2026-12-12T12:44:50.518Z" }
---

# Hvilken by skal vi bygge næste gang?

I **Bybogen → Danmark rundt** kan man læse om fjorten steder. De er oplæg til fremtidige baner. De tre spilbare baner er fortsat Christiansborg, Amalienborg og Kastellet.

## Hvilke tre bør prøves først?

**Aarhus Rådhus** giver et enkelt forsøg. [Aarhus Stadsarkiv](https://stadsarkiv.aarhus.dk/nyheder/2019/hvad-var-byraadets-bedste-beslutning-i-1940-erne) fortæller om debatten, der førte til tårnet og marmoret. Lad spilleren vælge en side af uret før bølgen. Når klokken slår, arbejder forsvarene på den side hurtigere. Kan man genkende tårnet fra spillets kamera og forudsige, hvilke pladser der får hjælp?

**Ribe Domkirke** har et fladtoppet [Borgertårn med to gamle klokker](https://www.ribe-domkirke.dk/besoeg/borgertaarnet). Giv dem hver en funktion. Den ene redder et liv, den anden bremser flokken. Prøv først med et valg mellem bølgerne, så spilleren kun skal betjene helten midt i kampen.

**Kronborg** binder [sagnet om Holger](https://kronborg.dk/viden/holger-danske) til en genkendelig slotsgård. Skal kæmpen vågne nu, eller skal han sove endnu en bølge og blive stærkere? En stedbonus bør kunne anvendes med alle helte.

## Resten af Danmark

| Sted | Forslag, der bygger på stedets form eller historie |
| --- | --- |
| Egeskov Slot | Spejl to tårne ved søen, så de deler en forbedring. |
| Rubjerg Knude Fyr | Ryk én plads ind i landet, før sandet flytter sig. |
| Utzon Center | Vælg mellem læ i gården og skiftende vind på kajen. |
| Jellingmonumenterne | Brug en glød, der vandrer fra høj til høj. |
| H.C. Andersens Hus | Fold en eventyrsti ud af et papirklip. |
| Storebæltsforbindelsen | Fordel forsyninger mellem tog og biler. |
| Trelleborg | Drej hjælperne mellem voldens fire porte. |
| Roskilde Domkirke | Åbn pladser i samme rækkefølge som kapellerne kom til. |
| Rundetårn | Vælg, hvilken omgang af sneglegangen et tårn skal dække. |
| Møns Klint | Saml fossilpar og vælg, hvornår de skal bruges. |
| Hammershus | Byg murene op undervejs. |

[Kilder for alle fjorten steder og usikkerheder i målene](../../research/steder.md) hører til designarbejdet. De korte tekster til spillet findes i [stedkataloget](../../src/steder.js).

## Fra forslag til spilbar bane

En ny post i listen over udflugter giver kun et opslag. En spilbar bane skal have et kort med rute, pladser, kamera og sværhedsgrad i [spilreglerne](../../src/game.js). [Visningen](../../src/render.js) vælger bygninger og omgivelser ud fra samme indeks. Tilføj terræn, miniature, tre kildetjekkede stop og udsnit i [Bybogen](bybogen.md). Tilpas faste antal i menuer, kameravalg og prøver, især de ni stempler. Bevar rækkefølgen af de eksisterende baner, så deres lokale stjerner og stempler stadig passer.

Afprøv først, om man kan se ruten hele vejen rundt. Test dernæst et gennemspil med almindelig økonomi og et uden forsvar. Se [bygning og kontrol](../udvikling/byg-og-test.md).
