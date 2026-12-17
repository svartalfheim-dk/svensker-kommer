---
type: roadmap
title: Danmarks 17 baner og deres vartegn
description: De fire landsdele, alle 17 steder og deres opgaver i sidste bølge.
tags: [level-design, architecture, landmarks, campaign]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-17T01:05:23.532Z
sources:
  - id: openwiki-source-fa7dd566ce666c98ed26d300
    resource: repo://research/steder.md
  - id: openwiki-source-c2c49edc99514948b55f74ad
    resource: repo://src/campaign.js
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-e5805400b2a7497852ce86f1
    resource: repo://src/expedition.js
  - id: openwiki-source-7568a58a5196694d0a798326
    resource: repo://src/framing.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-391d0ffe412bd8b78033e955
    resource: repo://src/missioner.js
  - id: openwiki-source-374ced9fdd2fac350a6352f2
    resource: repo://src/mode-menu.js
  - id: openwiki-source-685cf0bb7ff861124f5cce5d
    resource: repo://src/oest.js
  - id: openwiki-source-30ce55a69e666c089fae1867
    resource: repo://src/practice.js
  - id: openwiki-source-caa3fdb5e9a561a0df6032be
    resource: repo://src/progress.js
  - id: openwiki-source-2ac009d471a48d1ef294e16d
    resource: repo://src/quests.js
  - id: openwiki-source-fb11b2153ceb9e68041e2646
    resource: repo://src/render.js
  - id: openwiki-source-9cc4ea7cbd0f2f976e4f6550
    resource: repo://src/tour.js
  - id: openwiki-source-6eee6a84301809a2ccd46dea
    resource: repo://src/ui.js
  - id: openwiki-source-f4b9ece17b2f45ea11f3e9e3
    resource: repo://src/vest.js
  - id: openwiki-source-f7e0aadf3706849a01c6c8dd
    resource: repo://tests/framing.test.js
  - id: openwiki-source-7cd02529226e48ae271d6f6c
    resource: repo://tests/quests.test.js
  - id: openwiki-source-4e276734d0f7a365e7e8ad2b
    resource: repo://tests/touch.test.js
  - id: openwiki-source-0f10d408dd629cecdfcad9d2
    resource: repo://tools/design.mjs
generated: { by: "codex", at: "2026-12-17T01:05:23.532Z" }
---

# Danmarks 17 baner og deres vartegn

Tryk på skjoldet i spillet eller brug **K**. Vælg et område på kortet. Alle steder er åbne fra begyndelsen. På mindre skærme erstatter fire områdeknapper kortet. Når du rejser til en anden landsdel, skifter [musikken](../udvikling/lyd.md) også. En sejr med den lokale opgave opfyldt gennem hele sidste bølge giver en kanelbolle. Du finder kravet i pausen eller med **O**.

Øverst på Danmarkskortet ligger **Øvebane**. Her kan du prøve tre bølger ved Christiansborg uden at bruge kampagnens guld eller optjene stjerner og kanelboller. Se [guiden til din første kamp](../quickstart.md).

### Find en placering

På tværs af banerne kan helte og tårne stå frit på græs og flad belægning med plads til hele foden. Mens du placerer, viser en gylden pil et højt sted med ekstra rækkevidde. Sælger du enheden, forsvinder soklen igen. [Kameraet](../../src/framing.js) tager højde for skærmens form, pladsen til knapperne og enhedens skærmhak. Flyt, drej og zoom med [to fingre](../../src/touch.js). På en høj telefon drejer ruten i Rådhusparken ned langs skærmen. Tryk 0 for at få standardudsnittet tilbage efter et træk eller zoom.

Åbn **Pause → Missioner → Københavnerrejsen** og vælg én helt og fire forsvar til Christiansborg, Amalienborg og Kastellet. Du kan læse om heltens evne og gå tilbage til det samme hold. Selv før start husker spillet dine foreløbige ændringer, når du går frem og tilbage i missionslisten. Lagring mellem genåbninger begynder ved start. En aktiv rejse åbner automatisk igen på enheden. Vælger du at gå tilbage til kampagnen, kan du fortsætte fra rejsemenuen.

I [missionerne](../../docs/spilguide.md#missioner) kan du også følge Andersen fra Odense til Trelleborg eller krydse Jylland med ét valgfrit bytte før Aarhus. De tre korte udfordringer lader dig prøve en bager ved sidste sving, en skitur med ét liv og en rådhusklokke med højst tre angribende tårne. Du kan skifte mellem missionerne og gemme hvert hold for sig.

## Fra Slotsholmen til Bornholm

| Område | Steder | Et valg på banen |
| --- | --- | --- |
| København | Christiansborg, Amalienborg, Kastellet, Rundetårn | Stil helten ved broen og sæt Livgarden på begge tagpladser på Christiansborg. På Rundetårn kræver opgaven Tycho Brahe og Solvognen på niveau 3. |
| Jylland | Aarhus Rådhus, Ribe Domkirke, Rubjerg Knude Fyr, Utzon Center, Jellingmonumenterne | I Aarhus skal arkitekten Arne Jacobsen med. I Ribe skal du bygge Rådhusklokken mindst to gange, så hver klokke hjælper et angribende tårn. |
| Fyn og Storebælt | Egeskov Slot, H.C. Andersens Hus, Storebæltsforbindelsen, Trelleborg | Egeskov belønner to ens forsvar på de høje pladser. På Trelleborg er opgaven at bygge præcis fire forskellige typer. |
| Sjælland og øerne | Kronborg, Roskilde Domkirke, Møns Klint, Hammershus | På Kronborg skal Holger klare sig med højst seks forsvar. Roskildes tvillingespir inspirerede kravet om to tårne af typen Ørsteds lyn på niveau 3. På Møns Klint kræver **Kridt og is** mindst to Snedronninger og ingen Tivolikanon. |

Se [alle opgaver](../../src/quests.js), [reglerne for forsvaret](../spil/strategi.md) og [vinderprøverne](../../tests/quests.test.js).

Du kan spille hvert sted i **Hurtig**, **Let**, **Mellem** og **Svær**. De fire valg har hver deres gemte opstilling og stjerner. [Se hvad bølgerne ændrer](../spil/strategi.md).

## Sådan blev stederne valgt

De første udvidelser var Aarhus Rådhus, Ribe Domkirke og Kronborg. Et sted skulle kunne genkendes, rumme en historie og inspirere til en beslutning. [Det oprindelige notat](../../research/steder.md) gemmer kilder og alternativer. Idéen om at lade klokken styre tempoet i Aarhus er stadig et forslag. I det færdige spil er det rådhusets arkitekt og tagpladser, der indgår i udfordringen.

## Tilføj et sted

Brug [idealgrafen](../udvikling/idealgraf.md) til at følge et stop fra rutevalg til en genåbnet kamp.

1. Modellér de karakteristiske former i SolidCraft. Brug [geometrioversigten](../../research/geometri.md) til at sammenligne størrelser. Afkort afstande med omtanke, så eksempelvis tårnene kan skelnes fra den normale spilvinkel.
2. Lad stedets interne indeks være stabilt. [Rækkefølgen på kortet](../../src/tour.js) er separat. Det gør det muligt at flytte en bane mellem kapitler og bevare dens stempler. Københavns tre oprindelige scener har egne funktioner. De næste fjorten fordeles mellem [vest](../../src/vest.js) og [øst](../../src/oest.js). Vælg den rigtige gruppe, og kontrollér forskydningen fra det globale nummer til gruppens lokale indeks.
3. Beskriv terræn, rute, høje pladser, perspektiv og tre kildebelagte kort med kameramål som i [vestdata](../../src/vest-data.js) eller [østdata](../../src/oest-data.js). Bygninger og [Bybog](bybogen.md) skal vise samme sted.
4. Afprøv [ruten](../../tests/game.test.js), de [frie placeringer](../../tools/free-placement.mjs) og den særlige opgave. Tjek billederne på telefon og computer. En gavl kan dække en græsplæne i én vinkel. Tjek, at fladen kan vælges, når man drejer den frem. Gem det opdaterede miniaturebillede, og [byg den selvstændige fil](../udvikling/byg-og-test.md).
