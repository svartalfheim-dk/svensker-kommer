---
type: concept
title: Heltene og deres evner
description: Alle 13 helte og sagnfigurer, deres kilder, progression og bedste tidspunkt for aktivering.
tags: [heroes, progression, history]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T13:33:51.124Z
sources:
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-1bb3d19311cd1172fc0b5a03
    resource: repo://src/helte.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-c5905cd6a41500e3a102556d
    resource: repo://tests/udvidelse.test.js
generated: { by: "codex", at: "2026-12-12T13:33:51.124Z" }
---

# Heltene og deres evner

Spil med Holger Danske, eller vælg en anden ved at trykke H eller på portrættet. Man kan skifte mening, indtil første bølge begynder. Når spillet er i gang, er den blå knap reserveret til den valgte helt. Vælg tidspunktet med omhu. Hver evne kan kun bruges én gang pr. bølge.

## Hvor kommer idéen fra?

| Helt | Kildestof | Spillerens valg |
| --- | --- | --- |
| Holger Danske | [Sagnet om den sovende ridder](https://kronborg.dk/viden/holger-danske) | Vent med Kæmpeskridt, til fronten har forladt et godt sving. Så kommer en del af flokken ind i svinget igen. |
| Niels Bohr | [Fysikleksikon om atomers energi og lys](https://fysikleksikon.nbi.ku.dk/b/bohrmodel) | Brug Kvantespring, mens der er nok mål til alle springene. |
| H.C. Andersen | [Det Kgl. Bibliotek om forfatteren](https://www.kb.dk/inspiration/hc-andersens-haandskrifter-og-breve/hc-andersens-liv) | Vent med Ællingeflokken, til den gruppe du vil ramme er på banen. |
| Tycho Brahe | [Niels Bohr Institutet om den nye stjerne](https://nbi.ku.dk/hhh/tycho/brahe/tycho_brahes_astronomi) | Brug Stjernekort, når flere forsvar netop mangler rækkevidde til et sving. |

Portrætter og biografier er faste kort. De fantastiske virkninger på banen er opdigtede til spillet. [Biografier](../../src/helte.js) og [spilevner](../../src/game.js) er adskilt og koblet via samme rækkefølge. Flyttes en helt, skal portræt, regler, effekt og tekst følge med.

## Hvad får man ved næste niveau?

Helten stiger automatisk i bølge 4 og 8. Niveauet er en del af den aktuelle bane. Et nyt spil starter igen på niveau 1.

| Evne | Niveau 1 | Niveau 2 | Niveau 3 |
| --- | --- | --- | --- |
| Kæmpeskridt | 5 fjender, 6 skridt, 2 s pause | 7 fjender, 8 skridt, 3 s pause | 9 fjender, 10 skridt, 4 s pause |
| Kvantespring | 6 mål, 50 point pr. mål | 9 mål, 105 point pr. mål | 12 mål, 185 point pr. mål |
| Ællingeflokken | 5 sekunder | 7 sekunder | 9 sekunder |
| Stjernekort | 6 sekunder | 8 sekunder | 10 sekunder |

En ælling bevæger sig med 35 % af det sædvanlige tempo og modtager 35 % ekstra skade. De svenskere, der kommer efter trylleriet, går fri. Stjernekort giver 50 % ekstra rækkevidde og 35 % ekstra angrebstempo. Det udvider ikke klokkens område. [Regeltestene](../../tests/collection.test.js) dækker varighed, låsning og udvalgte grænsetilfælde.

## Hvem giver dig en anden måde at spille på?

[Det oprindelige heltekatalog](../../research/helte.md) gemmer både kilderne og de tidlige idéer. Alle ni ekstra helte kan nu vælges. Evnerne virker med ét tryk. Har du ingen ledig plads til en kopi, kan du sælge et tårn og prøve igen.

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

[Prøverne af de ni evner](../../tests/udvidelse.test.js) dækker også afviste aktiveringer, effekter på efternølere og salg mellem to slag. Se [samspillet med tårnene](strategi.md), [heltenes lyde](../udvikling/lyd.md) og [de stedbundne opgaver](../danmark/nye-baner.md).
