---
type: game-design
title: Tårne, økonomi og balance
description: Vælg mellem faste bonusser og aktive tårnevner. Følg Ravdragen og de gentagelige forsøg med guld, placering og timing.
tags: [game-design, economy, simulation]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-17T01:05:23.532Z
sources:
  - id: openwiki-source-06fcc74a77d8f3c58a207e2f
    resource: repo://docs/spilguide.md
  - id: openwiki-source-f1333bceb9b0897d497fe096
    resource: repo://docs/spillets-valg.md
  - id: openwiki-source-3d18fc8051c6ea9c6575b5fd
    resource: repo://research/evner.md
  - id: openwiki-source-b599c75cc50874dab9fc7073
    resource: repo://research/spildesign.md
  - id: openwiki-source-b7cf32026f92c22fe884c5ac
    resource: repo://src/abilities.js
  - id: openwiki-source-41821216e13f4680c1613489
    resource: repo://src/army.js
  - id: openwiki-source-22f83320e9e1f59e596cde64
    resource: repo://src/build-menu.js
  - id: openwiki-source-42922f6f5023be9002456157
    resource: repo://src/evner.js
  - id: openwiki-source-25455a37586d714db20f36aa
    resource: repo://src/felttog.js
  - id: openwiki-source-460c615c58c59b9cb25a0fd9
    resource: repo://src/field.js
  - id: openwiki-source-bff2462e1e71d99305b18c81
    resource: repo://src/forklaring.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-523c1cdad73c7d710dbf3450
    resource: repo://src/handbook.js
  - id: openwiki-source-02e4578e0542d3da73a3885d
    resource: repo://src/leksikon.js
  - id: openwiki-source-d108f687449b962ddcdaeba8
    resource: repo://src/main.js
  - id: openwiki-source-83bde58685ff98f013c13d98
    resource: repo://src/modtraek.js
  - id: openwiki-source-0471f53acef223bbba108e1d
    resource: repo://src/nye-forsvar.js
  - id: openwiki-source-11e494dea6d4e80350eb520c
    resource: repo://src/opslag.js
  - id: openwiki-source-af19782bf4a623a08a7984d3
    resource: repo://src/placement.js
  - id: openwiki-source-b6f95766d97314a99986f1f2
    resource: repo://src/procession.js
  - id: openwiki-source-2ac009d471a48d1ef294e16d
    resource: repo://src/quests.js
  - id: openwiki-source-20a66b609f665f3d13096546
    resource: repo://src/terrain.js
  - id: openwiki-source-6eee6a84301809a2ccd46dea
    resource: repo://src/ui.js
  - id: openwiki-source-3350ab70587f9687d9a90417
    resource: repo://src/wave-guide.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-e206bd923cef324b6a044a30
    resource: repo://tests/contracts.test.js
  - id: openwiki-source-18b4b1b7d47750c5cc9c3117
    resource: repo://tests/procession.test.js
  - id: openwiki-source-7cd02529226e48ae271d6f6c
    resource: repo://tests/quests.test.js
  - id: openwiki-source-c5905cd6a41500e3a102556d
    resource: repo://tests/udvidelse.test.js
  - id: openwiki-source-b48243bd64cb8cc22bea7927
    resource: repo://tools/branches.mjs
  - id: openwiki-source-522bdb7681740c200ac9c44d
    resource: repo://tools/build-menu.mjs
  - id: openwiki-source-09326379470a3449a6f41aaf
    resource: repo://tools/forklaring.mjs
  - id: openwiki-source-077d4d7195a7846a799bd0cd
    resource: repo://tools/free-placement.mjs
  - id: openwiki-source-f003df9e84f32e6129d751a9
    resource: repo://tools/strategies.mjs
generated: { by: "codex", at: "2026-12-17T01:05:23.532Z" }
---

# Tårne, økonomi og balance

## Hvordan bygger du?

Tryk på **Byg forsvar** eller træk op i knappen. De tolv kort viser, hvad hvert forsvar gør, og hvor meget det koster. Vælg et kort, så lukker menuen. Placér på en grøn flade eller brug en gylden pil på et tag. Har du allerede en bestemt plads i tankerne, så tryk på den først og vælg derefter kortet. Når bølgen er i gang, kan du bruge dine evner med menuen lukket.

**Gør plads til hele foden.** På en plæne eller flad belægning viser grøn farve, hvor midten af den valgte enhed kan stå. Hold lidt ekstra afstand til vejen, træer og andre enheder med et stort tårn. Prøv at bygge langs indersiden af et sving, så flere dele af ruten ligger i cirklen. Se [terrænkontrollen](../../src/terrain.js) og [reglerne om afstand](../../src/placement.js).

På telefonen kan du [dreje og zoome med to fingre](../../src/touch.js), så du får plads til at se det ønskede sving, mens du bygger.

**Bølgen venter på dig.** Når du åbner byggemenuen eller undersøger en helt eller et tårn, bliver fjenderne stående. Du kan vælge en plads, læse om begge opgraderinger eller skifte målprioritet, uden at tiden løber fra dig. Tryk på den grønne pil, luk med krydset, eller byg på pladsen for at fortsætte med samme fart.

I **Pause → De tolv forsvar** kan du sammenligne alle kortene. Prøv at slå Snedronningen op. Hendes faste bonus Iskulde sænker altid farten med 60 %. Vælger du Vintertid, bestemmer du selv, hvornår fjenderne i området skal fryse i fem sekunder. På [øvebanen](../quickstart.md) får du prøvet det sidste valg.

| Tast | Forsvar | Hvad får du for pengene? |
| --- | --- | --- |
| 1 | Livgarden | Hurtige skud mod et enkelt mål |
| 2 | Tivolikanonen | Træffer hele flokken ved nedslaget |
| 3 | Snedronningen | H.C. Andersens frost sænker farten med 40 % |
| 4 | Ørsteds lyn | Et lyn springer mellem op til tre mål |
| 5 | Rådhusklokken | 25 % højere angrebstempo hos naboerne |
| 6 | Den Kgl. Mønt | 25 guld pr. hel bølge i Hurtig, 5 i lange spil |
| 7 | Solvognen | Stadig større skade mod samme fjende |
| 8 | Jellingstenen | En rune giver andre tårne 35 % ekstra skade på målet |
| 9 | Dybbøl Mølle | Vinden puster de tre forreste i området tilbage |
| I | Grisetåodde Fyr | Gennemlyser op til fire på række |
| J | Pølsevognen | De to hurtigste stiller sig i kø i 0,7 sekund |
| L | Kronkringlen | Starter med to kringler, bager én hvert 1,6 sekund og gemmer op til fire |

## Fri placering af helte og tårne

De gamle plusser på jorden er væk. Vælg selv blandt de synlige grønne flader. På **Aarhus Rådhus** kan du fx placere Holger i højre sving og prøve Livgarden i det venstre. Flyt markøren lidt og se, hvor meget mere af vejen den turkise streg dækker. [Se et billede og prøv samme opstilling](../../docs/spillets-valg.md#fri-placering-af-helte-og-tårne).

Midten afrundes til halve enheder. Tårnets størrelse og afstanden til naboerne afgør, om der er plads. De gyldne pile er faste tagpladser med 25 % ekstra rækkevidde. På øvebanen viser en ring, hvor du skal bygge.

I en ny bane kan listen `map.pads` snyde. Den rummer også gamle jordpunkter, som bruges i målinger. [Aarhusprøven](../../tools/free-placement.mjs) bygger med ekstra testguld tolv forsvar på jorden og tjekker deres koordinater efter genindlæsning. Brug den sammen med [terrænet i browseren](../../src/field.js), når du bygger et nyt tema.

## Hvorfor står bageren stille?

Tryk på **Læs kort** i byggemenuen på en telefon. Vælg **Til køb**, og find det senest læste kort på markeringen. Når du har købt Kronkringlen, kan du trykke på den og se, om bageren venter på et mål eller på næste kringle. Stil den ved sidste sving, så bakken kan fyldes. Fire kast på niveau 1 kan koste én svensker 180 livspoint.

På niveau 3 giver **Natbagning** plads til seks. **Søndagsåbent** lader dig fylde en tom bakke og ramme de fire forreste i cirklen for 90 hver. Prøv den korte mission [Bagerens sidste chance](../../docs/spilguide.md#missioner).

## Sådan stopper du de nye svenskere

Når varslet tilbyder **Slå op**, fører det til figuren i den varslede bølge. [Sammenlign rolle og pris i det første billede](../../docs/billeder/vasaloeber-uden-rul.png). Du har råd til Pølsevognen for 75 guld. Der mangler 50 til Dybbøl Mølle, hvis du spiller uden rabat. Knapperne åbner opslag, så du kan sammenligne uden at bruge guld.

I de lange spil kan du trykke på bølgetallet og skifte mellem **Nu** og **Næste**. Knækbrødsvagten går fri af Livgarden, Vasaløberen slipper for frost, Krebsegæsten undviger Tivolikanonen og Midsommerdanseren undgår lyn. Solvognen og fyret springer Luciabæreren over. Gem plads til de to løbere, der kommer ud af en Fladpakke.

Let, Mellem og Svær har henholdsvis 400, 350 og 300 guld fra start. Du kan have én mønt. En ekstra mønt bliver afvist allerede ved valg af sted, og den koster dig ingenting. Sælg den første for at bygge en ny. Se [hvordan prisen bliver kontrolleret](../udvikling/idealgraf.md). Dens faste opgraderinger giver 5, 10 eller 15 guld pr. hel bølge. Du skal standse kongen i finalen. Se [spilguiden](../../docs/spilguide.md#vælg-sværhedsgrad) og [balancetesten på alle baner](../../research/felttog-proever.md).

## Hvad køber du for de sidste 150 guld?

Tivolikanonen og Livgarden koster tilsammen 200 af de 350 guld, du starter med i Hurtig. Vælger du Snedronningen, opholder fjenderne sig længere i svinget. Rådhusklokken giver de andre tårne mere fart. Den Kgl. Mønt bruger hele resten af beløbet og en byggeplads på at tjene guld til senere. Du kan sælge igen, men får kun en del af pengene tilbage.

På kortet for Den Kgl. Mønt viser beskrivelsen, hvor meget den kan tjene på første niveau inden finalen. En bølge i gang tæller ikke med ved nybyggeri.

## Hvor kommer valgene fra?

[Sammenligningen af seks spil](../../research/spildesign.md) indeholder kilder, designforslag og målinger. De offentliggjorte beskrivelser fortæller, hvordan spillene fungerer. De kan ikke alene forklare deres popularitet.

| Inspiration | Beslutning i København |
| --- | --- |
| [Bloons TD 6](https://store.steampowered.com/app/960090/Bloons_TD_6/) | Én [helt](helte.md) udvikler sig under kampen. Først ved niveau 3 skal du vælge mellem en fast bonus og en aktiv evne. |
| [Kingdom Rush](https://store.steampowered.com/app/246420/Kingdom_Rush___Tower_Defense/) og [Alliance](https://www.ironhidegames.com/News/Details/341) | Brug bølgetælleren som opslagsværk. Helteevnen overtager startknappen undervejs. |
| [Plants vs. Zombies](https://akamai.cdn.ea.com/eadownloads/u/f/manuals/GAME-PVZ/en_US_readme.html) | Lad spilleren bruge en plads på ekstra indtægt. Betal automatisk, så man kan holde blikket på banen. |
| [Infinitode 2](https://store.steampowered.com/app/937310/Infinitode_2__Infinite_Tower_Defense/) og [Isle of Arrows](https://store.steampowered.com/app/1946970/Isle_of_Arrows/) | Et tårn, der styrker naboer, gør afstanden mellem pladser til et selvstændigt valg. |

## Regler der ændrer placeringen

- **Målvalg.** Livgarden, Tivolikanonen, Ørsteds lyn, Solvognen, Jellingstenen, Grisetåodde Fyr og Kronkringlen kan prioritere den forreste, den med flest aktuelle livspoint eller den med højest grundfart. Ved samme værdi vælges den, der er længst fremme. Snedronningen rammer alle inden for rækkevidde, der kan påvirkes af frost.
- **Rådhusklokken** med faste opgraderinger giver 25, 40 eller 60 % mere tempo. Kimning beholder de 40 % og kan fordoble tempoet i syv sekunder. To klokker kan dække den samme nabo, men kun højeste bonus gælder. Tårnenes grundflader måles i det vandrette plan. En klokke på et tag når længere.
- **Den Kgl. Mønt** får fastsat sin indtægt ved bølgens start. En opgradering midt i bølgen kan først øge næste bølges indtægt. Salg inden afslutning afbryder udbetalingen. Den Kgl. Mønt sælges for 30 % af investeringen, andre forsvar normalt for 75 %. Arne Jacobsens evne giver undtagelsesvis fuld pris ved ét salg af et angribende forsvar.

I Hurtig koster Den Kgl. Mønt 150 guld og giver 25 pr. hel bølge og 45 ved salg. Køber man inden første bølge og sælger inden tiende, bliver det 9 × 25 + 45 − 150 = **120 guld ekstra**, hvis de øvrige indtægter er ens. Køb før bølge 6 ender i stedet på −5. Se [spillets regler](../../src/game.js) og [prøver af opgradering og salg](../../tests/collection.test.js).

## En fast bonus eller en ekstra knap?

På niveau 3 koster de to veje det samme. Vil du have en fast bonus som Middagssol, der lader Solvognen nå tredobbelt styrke? Eller Ravdrage, der i syv sekunder søger tætte flokke over hele banen? Dragen kan sende ti glimt. Hvert glimt rammer op til fem mål for 48 skade hver. Den aktive vej beholder grundskade og rækkevidde fra niveau 3 og den særlige virkning fra niveau 2.

Tryk på tårnets knap, når den lyser. Du har én aktivering pr. tårntype pr. bølge. Hvis to Snedronninger har Vintertid, bestemmer du, ved hvilken af dem fjenderne skal fryse. Et forsøg uden mål koster ingenting. Se [de første ni valg og priser](../../research/evner.md), [aktiveringerne i koden](../../src/evner.js) og [tårnmenuen](../../src/abilities.js).

[Spilprøven med fem opstillinger](../../tools/branches.mjs) bruger én indkøbsplan pr. bane. Faste bonusser overalt gav alle liv på 16 af 17 baner. Ved kun at skifte Solvognen til Ravdrage og bruge den fra sekund 5 i hver bølge blev det til 17 af 17. Ved Utzon Center faldt slutresultatet fra 20 til 16 liv, når dragen blev hjemme. Med aktive valg overalt kostede manglende aktivering sejren på Egeskov og i H.C. Andersens Hus.

## Solvognen, Jellingstenen og møllen

**Solvognen** bygger styrke op mod samme mål. Skift til *Stærkest*, når du skal holde lyset på Kong Kanel. **Jellingstenen** giver et mærke i tre sekunder. Stil den dér, hvor flere andre tårne kan udnytte mærket. **Dybbøl Mølle** giver flokken et skub tilbage. De samme fjender får et kort pusterum mellem vindstødene, og Kong Kanel bliver stående. Se [reglerne for træf](../../src/game.js) og [tårnprøverne](../../tests/udvidelse.test.js).

Bølgetælleren viser, hvem der kommer. I Hurtig på de nye baner kan fikaløbere, ryttere eller skjoldbærere komme forrest. En hurtig afslutning belønner en gemt helteevne. Marchordenen ændrer hverken antallet af svenskere eller deres samlede dusør.

## Hvad viste det oprindelige forsøg?

Kør `node tools/strategies.mjs` og `node tools/strategies.mjs --sekund=16`. Hver kørsel giver 225 forløb fordelt på tre baner, tre placeringsrækkefølger, fem indkøbsplaner og fem valg af evne inklusive kontrol uden brug. De faste kontrolforløb går igen.

Ved aktivering efter 16 sekunder beholdt Tycho Brahe oprindeligt alle liv i 44 af 45 opstillinger. I den nye prøve med helte på banen, lavere tempo og mindre rækkevidde nåede han 38. De øvrige tre klarede hver 37. Ved 8 sekunder klarede Holger 38, Bohr 36, Andersen 40 og Brahe 39. Forsøgene måler både den valgte helts automatiske virkninger og den blå knap.

[Simulatoren](../../tools/strategies.mjs) bruger de samme regler som browseren. Den viser effekten af konkrete valg. Den kan ikke forudsige en ny spillers sejrsrate. En god næste prøve er at se, om en spiller efter to forsøg kan udpege nabotårnene og regne ud, hvornår det er for sent at købe Den Kgl. Mønt.

I Hurtig på Christiansborg er syvende bølge delt i ni og femten. I veteranudfordringen kan du kalde andet optog frem. Bonussen er tre guld pr. resterende spilsekund rundet op. Du får ingen nye aktiveringer ved at kalde frem.

## Hvad viser de nye prøver?

[Hver kanelopgave](../../src/quests.js) har sit eget gennemløb i [prøverne af sidste bølge](../../tests/quests.test.js). De bruger det normale budget, genindlæser opstillingen i bølge 6 og skal vinde med det lokale krav opfyldt gennem bølge 10. Fx kræver Roskilde to tårne af typen Ørsteds lyn på niveau 3, mens man ved Hammershus højst må have fem permanente forsvar og skal bruge mindst én høj plads. Se også [rejsen gennem landet](../danmark/nye-baner.md).
