---
type: game-design
title: Tårne, økonomi og balance
description: Vælg mellem faste bonusser og aktive tårnevner. Følg Ravdragen og de gentagelige forsøg med guld, placering og timing.
tags: [game-design, economy, simulation]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T14:08:25.406Z
sources:
  - id: openwiki-source-3d18fc8051c6ea9c6575b5fd
    resource: repo://research/evner.md
  - id: openwiki-source-b599c75cc50874dab9fc7073
    resource: repo://research/spildesign.md
  - id: openwiki-source-b7cf32026f92c22fe884c5ac
    resource: repo://src/abilities.js
  - id: openwiki-source-42922f6f5023be9002456157
    resource: repo://src/evner.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-2ac009d471a48d1ef294e16d
    resource: repo://src/quests.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-7cd02529226e48ae271d6f6c
    resource: repo://tests/quests.test.js
  - id: openwiki-source-c5905cd6a41500e3a102556d
    resource: repo://tests/udvidelse.test.js
  - id: openwiki-source-b48243bd64cb8cc22bea7927
    resource: repo://tools/branches.mjs
  - id: openwiki-source-f003df9e84f32e6129d751a9
    resource: repo://tools/strategies.mjs
generated: { by: "codex", at: "2026-12-12T14:08:25.406Z" }
---

# Tårne, økonomi og balance

## Hvad køber du for de sidste 150 guld?

En kanon og en garder bruger 200 af de 350 guld, man åbner med. Køber man et frosttårn, bliver de næste fjender længere i svinget. En klokke giver mere fart til de andre forsvar. En Møntgård bruger hele resten af beløbet og en byggeplads på at tjene guld til senere. Alle tre valg kan vendes ved salg, men man får kun en del af pengene tilbage.

## Hvor kommer valgene fra?

[Sammenligningen af seks spil](../../research/spildesign.md) indeholder kilder, designforslag og målinger. De offentliggjorte beskrivelser fortæller, hvordan spillene fungerer. De kan ikke alene forklare deres popularitet.

| Inspiration | Beslutning i København |
| --- | --- |
| [Bloons TD 6](https://store.steampowered.com/app/960090/Bloons_TD_6/) | Én [helt](helte.md) udvikler sig under kampen. Først ved niveau 3 skal du vælge mellem en fast bonus og en aktiv evne. |
| [Kingdom Rush](https://store.steampowered.com/app/246420/Kingdom_Rush___Tower_Defense/) og [Alliance](https://www.ironhidegames.com/News/Details/341) | Brug bølgetælleren som opslagsværk. Helteevnen overtager startknappen undervejs. |
| [Plants vs. Zombies](https://akamai.cdn.ea.com/eadownloads/u/f/manuals/GAME-PVZ/en_US_readme.html) | Lad spilleren bruge en plads på ekstra indtægt. Betal automatisk, så man kan holde blikket på banen. |
| [Infinitode 2](https://store.steampowered.com/app/937310/Infinitode_2__Infinite_Tower_Defense/) og [Isle of Arrows](https://store.steampowered.com/app/1946970/Isle_of_Arrows/) | Et tårn, der styrker naboer, gør afstanden mellem pladser til et selvstændigt valg. |

## Regler der ændrer placeringen

- **Målvalg.** Garder, kanon, lynspir, solspejl og runesten kan prioritere den forreste, den med flest aktuelle livspoint eller den med højest grundfart. Ved samme værdi vælges den, der er længst fremme. Frosttårnet påvirker allerede alle inden for rækkevidde.
- **Klokketårn.** Det faste klokketårn giver 25, 40 eller 60 % mere tempo. Kimning beholder de 40 % og kan fordoble tempoet i syv sekunder. To klokker kan dække den samme nabo, men kun højeste bonus gælder. Tårnenes grundflader måles i det vandrette plan. En klokke på et tag når længere.
- **Møntgård.** Bølgestarten låser den mulige indtægt. En opgradering midt i bølgen kan først øge næste bølges indtægt. Salg inden afslutning afbryder udbetalingen. Møntgården sælges for 30 % af investeringen, andre forsvar normalt for 75 %. Arne Jacobsens evne giver undtagelsesvis fuld pris ved ét salg af et angribende forsvar.

En Møntgård til 150 giver 25 pr. hel bølge og 45 ved salg. Køber man inden første bølge og sælger inden tiende, bliver det 9 × 25 + 45 − 150 = **120 guld ekstra**, hvis de øvrige indtægter er ens. Køb før bølge 6 ender i stedet på −5. Se [spillets regler](../../src/game.js) og [prøver af opgradering og salg](../../tests/collection.test.js).

## En fast bonus eller en ekstra knap?

På niveau 3 koster de to veje det samme. Vil du have en fast bonus som Middagssol, der lader Solspejlet nå tredobbelt styrke? Eller Ravdrage, der i syv sekunder søger tætte flokke over hele banen? Den aktive vej beholder grundskade og rækkevidde fra niveau 3 og den særlige virkning fra niveau 2.

Tryk på tårnets knap, når den lyser. Du har én aktivering pr. tårntype pr. bølge. Hvis to frosttårne har Vintertid, bestemmer du, ved hvilket af dem fjenderne skal fryse. Et forsøg uden mål koster ingenting. Se [alle ni valg og priser](../../research/evner.md), [aktiveringerne i koden](../../src/evner.js) og [tårnmenuen](../../src/abilities.js).

[Spilprøven med fem opstillinger](../../tools/branches.mjs) bruger én indkøbsplan pr. bane. Faste bonusser overalt gav alle liv på 16 af 17 baner. Ved kun at skifte Solspejlet til Ravdrage og bruge den fra sekund 5 i hver bølge blev det til 17 af 17. Ved Utzon Center faldt slutresultatet fra 20 til 16 liv, når dragen blev hjemme. Med aktive valg overalt kostede manglende aktivering sejren på Egeskov og i H.C. Andersens Hus.

## De sidste tre kort

**Solspejlet** bygger styrke op mod samme mål. Skift til *Stærkest*, når du skal holde lyset på Kong Kanel. En **runesten** giver et mærke i tre sekunder. Stil den dér, hvor flere andre tårne kan udnytte mærket. En **vindmølle** giver flokken et skub tilbage. De samme fjender får et kort pusterum mellem vindstødene, og Kong Kanel bliver stående. Se [reglerne for træf](../../src/game.js) og [tårnprøverne](../../tests/udvidelse.test.js).

Bølgetælleren viser, hvem der kommer. På de nye baner kan fikaløbere, ryttere eller skjoldbærere komme forrest. En hurtig afslutning belønner en gemt helteevne. Marchordenen ændrer hverken antallet af svenskere eller deres samlede dusør.

## Hvad viste det oprindelige forsøg?

Kør `node tools/strategies.mjs` og `node tools/strategies.mjs --sekund=16`. Hver kørsel giver 225 forløb fordelt på tre baner, tre placeringsrækkefølger, fem indkøbsplaner og fem valg af evne inklusive kontrol uden brug. De faste kontrolforløb går igen.

Ved aktivering efter 16 sekunder beholdt Tycho Brahe oprindeligt alle liv i 44 af 45 opstillinger. I den nye prøve med helte på banen, lavere tempo og mindre rækkevidde nåede han 38. De øvrige tre klarede hver 37. Ved 8 sekunder klarede Holger 38, Bohr 36, Andersen 40 og Brahe 39. Forsøgene måler både den valgte helts automatiske virkninger og den blå knap.

[Simulatoren](../../tools/strategies.mjs) bruger de samme regler som browseren. Den viser effekten af konkrete valg. Den kan ikke forudsige en ny spillers sejrsrate. En god næste prøve er at se, om en spiller efter to forsøg kan udpege nabotårnene og regne ud, hvornår en Møntgård er for sent købt.

## Hvad viser de nye prøver?

[Hver kanelopgave](../../src/quests.js) har sit eget gennemløb i [prøverne af sidste bølge](../../tests/quests.test.js). De bruger det normale budget, genindlæser opstillingen i bølge 6 og skal vinde med det lokale krav opfyldt gennem bølge 10. Fx kræver Roskilde to fuldt opgraderede lynspir, mens man ved Hammershus højst må have fem permanente forsvar og skal bruge mindst én høj plads. Se også [rejsen gennem landet](../danmark/nye-baner.md).
