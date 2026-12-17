---
type: concept
title: Heltene og deres evner
description: Vælg en af de 13 helte, placér den ved ruten og lås op for en bonus og en ekstra områdeevne.
tags: [heroes, progression, history]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-17T01:05:23.532Z
sources:
  - id: openwiki-source-3d18fc8051c6ea9c6575b5fd
    resource: repo://research/evner.md
  - id: openwiki-source-4bf65f9bae2347a1ce509457
    resource: repo://research/stemmer.md
  - id: openwiki-source-b7cf32026f92c22fe884c5ac
    resource: repo://src/abilities.js
  - id: openwiki-source-22f83320e9e1f59e596cde64
    resource: repo://src/build-menu.js
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-42922f6f5023be9002456157
    resource: repo://src/evner.js
  - id: openwiki-source-460c615c58c59b9cb25a0fd9
    resource: repo://src/field.js
  - id: openwiki-source-bff2462e1e71d99305b18c81
    resource: repo://src/forklaring.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-1bb3d19311cd1172fc0b5a03
    resource: repo://src/helte.js
  - id: openwiki-source-0020548db3166cf7a080902d
    resource: repo://src/helteregler.js
  - id: openwiki-source-fc46cba87d257a7d42f4df6c
    resource: repo://src/heltevalg.css
  - id: openwiki-source-02e4578e0542d3da73a3885d
    resource: repo://src/leksikon.js
  - id: openwiki-source-af19782bf4a623a08a7984d3
    resource: repo://src/placement.js
  - id: openwiki-source-30ce55a69e666c089fae1867
    resource: repo://src/practice.js
  - id: openwiki-source-4a060f93bffef8afd8fe9c84
    resource: repo://src/stemmer.js
  - id: openwiki-source-e3c13813ae8a4a19a74fb385
    resource: repo://src/training.js
  - id: openwiki-source-6eee6a84301809a2ccd46dea
    resource: repo://src/ui.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-e206bd923cef324b6a044a30
    resource: repo://tests/contracts.test.js
  - id: openwiki-source-c1e49d3acc0d26972a2e5b40
    resource: repo://tests/evner.test.js
  - id: openwiki-source-405f6d1366493412ba81b97d
    resource: repo://tests/practice.test.js
  - id: openwiki-source-c5905cd6a41500e3a102556d
    resource: repo://tests/udvidelse.test.js
  - id: openwiki-source-0f10d408dd629cecdfcad9d2
    resource: repo://tools/design.mjs
  - id: openwiki-source-befde9ab9e00284521b2781d
    resource: repo://tools/stemmer.mjs
generated: { by: "codex", at: "2026-12-17T01:05:23.532Z" }
---

# Heltene og deres evner

Tryk på **Placér helt** og vælg en grøn flade eller en gylden pil på et tag for at spille med Holger Danske. Du kan også trykke på et frit stykke græs eller flad belægning og vælge **Placér her** ved siden af den åbne byggemenu. Tryk på **Vælg helt** ved portrættet eller brug **H** før første bølge. Helten er gratis. Sørg for, at hele foden kan være der. Vælg en tagplads, hvis du vil øge radius med 25 %. Tryk på portrættet mellem bølgerne for at flytte eller træne.

På små skærme kan du bladre mellem portrætterne. Vælg **Niv. 2** eller **Niv. 3** og skift portræt for at sammenligne samme trin. Den valgte helts navn bliver på den grønne knap. [Se Bohr før placering](../../docs/billeder/bohr-uden-rul.png). På de mindste skærme har **Puls** sin egen fane.

Når du placerer helten på en almindelig bane, viser den turkise streg på vejen, hvilke sving der er inden for rækkevidde.

På [øvebanen](../quickstart.md) begynder du altid med Holger. Første gang hans Kæmpeskridt kan skubbe hele gruppen, venter spillet på dit tryk. Efter anden bølge er han ét erfaringspoint fra Jernfod. Åbn hans portræt og træn ham for 40 guld. I kampagnen kan du også lade ham få det sidste point ved at klare en bølge mere.

Åbn helten under kampen for at se, hvor evnerne virker. Ved den lokale områdeevne viser spillet også antallet af mål. For Dronning Dagmar tæller højst fem.

Tryk på **Hør kampråb** på heltekortet eller i leksikonet. Du hører de to varianter af den blå evne, så råbet ved områdeevnen og til sidst heltens hilsen ved placering. Ved det fjerde tryk viser knappen **4/4**. Prøv Holgers søvnige brummen og Arnes bemærkning om den manglende stol. [Rollelisten](../../research/stemmer.md) viser alle 52 heltereplikker.

## Hvor kommer idéen fra?

| Helt | Kildestof | Spillerens valg |
| --- | --- | --- |
| Holger Danske | [Sagnet om den sovende ridder](https://kronborg.dk/viden/holger-danske) | Vent med Kæmpeskridt, til fronten har forladt et godt sving. Så kommer en del af flokken ind i svinget igen. |
| Niels Bohr | [Fysikleksikon om atomers energi og lys](https://fysikleksikon.nbi.ku.dk/b/bohrmodel) | Brug Kvantespring, mens der er nok mål til alle springene. |
| H.C. Andersen | [Det Kgl. Bibliotek om forfatteren](https://www.kb.dk/inspiration/hc-andersens-haandskrifter-og-breve/hc-andersens-liv) | Vent med Ællingeflokken, til den gruppe du vil ramme er på banen. |
| Tycho Brahe | [Niels Bohr Institutet om den nye stjerne](https://nbi.ku.dk/hhh/tycho/brahe/tycho_brahes_astronomi) | Brug Stjernekort, når flere forsvar netop mangler rækkevidde til et sving. |

Portrætter og biografier er faste kort. De fantastiske virkninger på banen er opdigtede til spillet. [Biografier](../../src/helte.js) og [spilevner](../../src/game.js) er adskilt og koblet via samme rækkefølge. Flyttes en helt, skal portræt, regler, effekt og tekst følge med.

## Hvad får man ved næste niveau?

Har du ét point og 79 guld, beholder du både pengene og pointet. Med 80 guld kan du købe de sidste to point til niveau 2. Så har du tre point og nul guld. Se [temaets satser](../../src/helteregler.js), [beregningen](../../src/training.js) og [den tilsvarende prøve](../udvikling/idealgraf.md).

Helten starter på niveau 1 i et nyt spil. En automatisk puls rammer normalt op til tre i cirklen hvert 1,65 sekund. Brug den blå knap til en selvstændig evne én gang pr. bølge.

Hver gennemført bølge giver 1 erfaring. I kamp viser portrættet næste trin. Mellem bølgerne kan du se gevinsten ved siden af træningsprisen. Efter 3 får du en fast bonus og efter 7 en ekstra områdeevne. Uden træning er du klar ved starten af bølge 4 og 8. Du kan betale 40 guld pr. manglende point på første trin og 55 på andet. På niveau 3 udløser **E** den nye evne én gang pr. bølge, når der er fjender i cirklen. Har du ingen mål, bevarer du aktiveringen.

Holger får Jernfod og senere Kæmpebrøl. Bohr rammer fem med pulsen på niveau 2, og Lysspektrum deler 520 skade mellem alle i cirklen, dog højst 260 til hver. [Alle 13 heltes evner](../../research/evner.md) beskriver valgene. [Spilreglerne](../../src/evner.js) og [scenarierne](../../tests/evner.test.js) viser, hvilke mål der kan påvirkes.

Den oprindelige blå knap bliver også stærkere.

| Evne | Niveau 1 | Niveau 2 | Niveau 3 |
| --- | --- | --- | --- |
| Kæmpeskridt | 5 fjender, 6 skridt, 2 s pause | 7 fjender, 8 skridt, 3 s pause | 9 fjender, 10 skridt, 4 s pause |
| Kvantespring | 6 mål, 50 point pr. mål | 9 mål, 105 point pr. mål | 12 mål, 185 point pr. mål |
| Ællingeflokken | 5 sekunder | 7 sekunder | 9 sekunder |
| Stjernekort | 6 sekunder | 8 sekunder | 10 sekunder |

En ælling bevæger sig med 35 % af det sædvanlige tempo og modtager 35 % ekstra skade. De svenskere, der kommer efter trylleriet, går fri. Stjernekort giver 50 % ekstra rækkevidde og 35 % ekstra angrebstempo. Det udvider ikke klokkens område. [Regeltestene](../../tests/collection.test.js) dækker varighed, låsning og udvalgte grænsetilfælde.

Under **Pause → Leksikon → Helte** kan du se, hvordan pulsen og den blå knap udvikler sig, og høre helten råbe. Prøv at gemme H.C. Andersens ællinger, til en Fladpakke er åbnet. Så fanger du begge løbere.

## Hvem giver dig en anden måde at spille på?

[Det oprindelige heltekatalog](../../research/helte.md) gemmer både kilderne og de tidlige idéer. Alle ni ekstra helte kan nu vælges. Evnerne virker med ét tryk. Bronzekopien leder selv efter den nærmeste frie flade ved de forreste svenskere.

| Helt | Evne | Et godt øjeblik |
| --- | --- | --- |
| Gefion | Plovfuren | De forreste er i sikker afstand, men der kommer flere lige efter. De bageste bremses først. |
| Anne Marie Carl-Nielsen | Bronzekopi | Du har en dyr angriber og en ledig plads nær fronten. Kopien forsvinder, når bølgen slutter. Du kan hverken sælge eller opgradere den. |
| Arne Jacobsen | Ny tegning | Sælg en angriber til fuld pris, og køb en anden med rabat i samme bølge. |
| Dronning Dagmar | Nådegaven | En fjende er ved porten. Skjoldet tager kun det næste tab af liv. |
| Anna Ancher | Solstrejf | Du kan snart vende flere af de forreste. De giver ekstra guld i sollyset. |
| Inge Lehmann | Ekko | Mange er lige på vej ind i forsvarets rækkevidde. Første træf på hver bliver kraftigere. |
| Margrete 1. | Tre riger | Samme svensker er inden for rækkevidde af tre forskellige slags forsvar. |
| H.C. Ørsted | Kompasnålen | En hårdfør svensker står tæt på andre. De nærmeste naboer får også gnister. |
| Carl Nielsen | Paukeslag | Begge dine dyreste angribere har fjender tæt på og kan bruge de ekstra ture. |

[Prøverne af de ni evner](../../tests/udvidelse.test.js) dækker også afviste aktiveringer, effekter på efternølere og salg mellem to slag. Se [samspillet med tårnene](strategi.md), [heltenes lyde og svenskernes svar](../udvikling/lyd.md) og [de stedbundne opgaver](../danmark/nye-baner.md).
