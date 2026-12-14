# Optog, Kong Kanel og nye forsøg

14. december 2026 · Se [opgavelisten](../TODO.md), [spilguiden](../docs/spilguide.md) og [den oprindelige undersøgelse](tower-defense.md). Alle målinger her er lokale simulationer eller Chromium-prøver. Ingen nye spillere har deltaget.

## Hvad man kan vinde ved at vælge en anden gren

I [prøven med 192 kampagner](../tools/optog.mjs) kæmper Holger, Bohr og H.C. Andersen på Christiansborg, Amalienborg, Kastellet og Aarhus Rådhus. Hver af de 96 kombinationer spilles med begge grene. Åbn med Tivolikanonen og Solvognen eller med Solvognen og Livgarden. Gør først Solvognen færdig. Brug hovedevnen fra sekund 8, områdeevnen fra sekund 11 og Ravdragen fra sekund 14. De øvrige tårne får faste bonusser.

Tre af fire placeringsplaner bruger græs og belægning med fri sigt fra standardkameraet. Browseren kontrollerer plads til det bredeste tårn på hver kandidatplads. Jordprøverne prioriterer enten flest dækkede rutepunkter, tidlig kontakt eller to adskilte passager inden for radius 6. Den sidste plan falder tilbage på lang dækning. Den fjerde plan bruger [de faste teststeder](../tools/plans.mjs). Resultaterne gælder de valgte strategier.

| Bane | Middagssol, sejre af 24 | Ravdrage, sejre af 24 | Flere slutliv med sol / drage |
|---|---:|---:|---:|
| Christiansborg | 23 | 24 | 0 / 6 |
| Amalienborg | 18 | 18 | 0 / 3 |
| Kastellet | 18 | 20 | 1 / 2 |
| Aarhus Rådhus | 20 | 23 | 0 / 8 |
| I alt | 79 | 85 | 1 / 19 |

Ved lang dækning og ved dobbeltdækning vandt begge grene samtlige 24 forsøg pr. plan. Ved første mulige kontakt vandt de 8 og 13. På Kastellet sluttede Holger med dobbeltdækning og Solvognen først med 20 liv mod dragens 12. På Christiansborg med Holger og de faste pladser reddede dragen samme åbning fra nederlag til 18 liv. 76 par endte lige. Resultaterne taler for at vise dækningsområdet ved placering og holde øje med, om Ravdragen bliver det oplagte valg.

I [en isoleret prøve](../tools/finale.mjs) fik én Solvogn på første testplads en hel vej alene mod kongen. Middagssol efterlod ham med 1.085 liv, Ravdrage med 1.179. Begge lod ham slippe igennem. I bølge 7 slap 18 igennem mod Middagssol, 10 mod Ravdragen aktiveret efter 10 sekunder. Forsøget bruger 100 spillerliv for at kunne tælle hele køen. Ingen af resultaterne viser, at man kan klare kampen med ét tårn.

## Hvor meget skal kongen kunne tåle?

Samme fem forsvar, Holger og 2.299 guld til indkøb før finalen. Fire forskydninger af placeringerne på hver af de 17 baner giver 68 forsøg pr. række. Én konge koster 8 liv og giver 48 guld. Uden fase står de fire reserverede løbere bagest.

| Grundliv i forhold til almindelig konge | Fikapause | Sejre | Uden tab | Sum af slutliv |
|---|---|---:|---:|---:|
| 100 % | Nej | 68 | 64 | 1.332 |
| 135 % | Nej | 68 | 58 | 1.276 |
| 200 % | Nej | 68 | 42 | 1.148 |
| 135 % | Ja | 68 | 60 | 1.292 |

Valget på 135 % giver plads til at spille med mindre perfekte opstillinger. Fikapausen gjorde i dette forsøg kampen lidt lettere samlet set. Den ændrer tidspunktet for løberne. Størrelsen er alene visuel. Slutkongen bruger dobbelt så stor skalering som en Blåfrakke. Det er en faktor på figuren, ingen præcis måling af højden inklusive krone. Den særlige livsbjælke og den tegnede krone følger også en forvandlet konge.

## Økonomi og timing

Ved fuld dusør uden køb, ekstra indkomst eller tab er den disponible sum inden hver bølge henholdsvis 350, 461, 596, 757, 944, 1.159, 1.401, 1.666, 1.957 og 2.299 guld. Det er et loft før køb. [Testen af alle 170 bølger](../tests/procession.test.js) rydder køerne kunstigt for at kontrollere dusørerne isoleret. En anden test spiller alle tre rejsebaner med normale penge og to forskellige hold.

Christiansborgs syvende bølge har ni figurer og derefter femten. Otte spilsekunder adskiller sidste og næste afgang. Overhalinger, vind og frost kan stadig bringe grupperne sammen længere fremme. Veteran betaler tre guld pr. resterende spilsekund rundet op. Bonus kan kun udløses én gang pr. pause. Aktiveringer og indkomst nulstilles ved bølgeskift.

## Sådan gentages prøverne

Kør `npm test`, `npm run build` og `node tools/finale.mjs`. Start `npm run dev` i et separat vindue. Kør derefter følgende fra projektets rod.

| Kommando | Hvad undersøges? |
|---|---|
| `node tools/optog.mjs` | 192 kampagner og budget |
| `node tools/formation-check.mjs` | Samme 15 figurer og helbred efter 355 trin med sideafstand 0,19 og 0,46 i 390 × 844, 844 × 390 og 768 × 1024 |
| `node tools/optog-browser.mjs` | Rejsevalg og tilbagevenden, veteranbonus, genforsøg og lydløst fikavarsel med ællinger. Baneskift fremtvinges for at teste knapperne. |
| `node tools/wave-guide.mjs` | Start, helterækkevidde og hærkort i fire skærmstørrelser |
| `node tools/skills.mjs` | Opgradering, målantal, genindlæsning og aktivering med mus og berøring |

## Resterende spillerprøve

Lad fem nye spillere åbne hver sin almindelige bane uden mundtlig instruktion. Start tiden, når banen er synlig. Notér første tryk, tid til bølge 1 og eventuelt behov for hjælp. Målet er mindst fire selvstændige starter inden 30 sekunder. Vis derefter bølge 7 før start og spørg hvilken del der er størst, og hvornår spilleren vil bruge sin evne. Vis de to opstillinger i skiftende rækkefølge og bed spilleren finde kongen og løberne. Gentag med og uden lyd på fysisk iPhone, Android og iPad.
