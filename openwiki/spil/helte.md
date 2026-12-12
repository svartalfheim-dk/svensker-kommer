---
type: concept
title: Heltene og deres evner
description: Fire spilbare helte med kilder, progression og evner samt ni kandidater til fremtidige kort.
tags: [heroes, progression, history]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T12:44:50.518Z
sources:
  - id: openwiki-source-58d597f318e38c25586ab97e
    resource: repo://research/helte.md
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-1bb3d19311cd1172fc0b5a03
    resource: repo://src/helte.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
generated: { by: "codex", at: "2026-12-12T12:44:50.518Z" }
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

## Hvem er den næste?

[Hele kataloget med 13 kandidater, kilder og begrænsninger](../../research/helte.md) peger først på billedhuggeren **Anne Marie Carl Nielsen**, der kunne lave en midlertidig afstøbning af et eksisterende tårn. **Gefion** kunne pløje en kort omvej ved Kastellet, mens **Arne Jacobsen** kunne flytte en fejlanbragt bygning. Dronning Dagmar, Anna Ancher, Inge Lehmann, Margrete 1., H.C. Ørsted og Carl Nielsen er også beskrevet i kataloget. De ni er idéer til senere versioner.

Læs [målingerne af helte og tårne](strategi.md) og [forslag til næste by](../danmark/nye-baner.md).
