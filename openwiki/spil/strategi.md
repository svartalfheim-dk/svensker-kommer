---
type: game-design
title: Tårne, økonomi og balance
description: Seks inspirationsspil, to støttebygninger, tre målvalg og et reproducerbart forsøg med fire helte.
tags: [game-design, economy, simulation]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-12T12:44:50.518Z
sources:
  - id: openwiki-source-b599c75cc50874dab9fc7073
    resource: repo://research/spildesign.md
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-f17dac415363235bca07c2b4
    resource: repo://tests/collection.test.js
  - id: openwiki-source-f003df9e84f32e6129d751a9
    resource: repo://tools/strategies.mjs
generated: { by: "codex", at: "2026-12-12T12:44:50.518Z" }
---

# Tårne, økonomi og balance

## Hvad køber du for de sidste 150 guld?

En kanon og en garder bruger 200 af de 350 guld, man åbner med. Køber man et frosttårn, bliver de næste fjender længere i svinget. En klokke giver mere fart til de andre forsvar. En Møntgård bruger hele resten af beløbet og en byggeplads på at tjene guld til senere. Alle tre valg kan vendes ved salg, men man får kun en del af pengene tilbage.

## Hvor kommer valgene fra?

[Sammenligningen af seks spil](../../research/spildesign.md) indeholder kilder, designforslag og målinger. De offentliggjorte beskrivelser fortæller, hvordan spillene fungerer. De kan ikke alene forklare deres popularitet.

| Inspiration | Beslutning i København |
| --- | --- |
| [Bloons TD 6](https://store.steampowered.com/app/960090/Bloons_TD_6/) | Én [helt](helte.md) udvikler sig under kampen. Tre faste tårnniveauer holder de første køb enkle. |
| [Kingdom Rush](https://store.steampowered.com/app/246420/Kingdom_Rush___Tower_Defense/) og [Alliance](https://www.ironhidegames.com/News/Details/341) | Brug bølgetælleren som opslagsværk. Helteevnen overtager startknappen undervejs. |
| [Plants vs. Zombies](https://akamai.cdn.ea.com/eadownloads/u/f/manuals/GAME-PVZ/en_US_readme.html) | Lad spilleren bruge en plads på ekstra indtægt. Betal automatisk, så man kan holde blikket på banen. |
| [Infinitode 2](https://store.steampowered.com/app/937310/Infinitode_2__Infinite_Tower_Defense/) og [Isle of Arrows](https://store.steampowered.com/app/1946970/Isle_of_Arrows/) | Et tårn, der styrker naboer, gør afstanden mellem pladser til et selvstændigt valg. |

## Regler der ændrer placeringen

- **Målvalg.** Garder, kanon og lynspir kan prioritere den forreste, den med flest aktuelle livspoint eller den med højest grundfart. Ved samme værdi vælges den, der er længst fremme. Frosttårnet påvirker allerede alle inden for rækkevidde.
- **Klokketårn.** Opgraderinger giver 25, 40 eller 60 % mere tempo. To klokker kan dække den samme nabo, men kun højeste bonus gælder. Tårnenes grundflader måles i det vandrette plan. En klokke på et tag når længere.
- **Møntgård.** Bølgestarten låser den mulige indtægt. En opgradering midt i bølgen kan først øge næste bølges indtægt. Salg inden afslutning afbryder udbetalingen. Møntgården sælges for 30 % af investeringen, andre forsvar for 75 %.

En Møntgård til 150 giver 25 pr. hel bølge og 45 ved salg. Køber man inden første bølge og sælger inden tiende, bliver det 9 × 25 + 45 − 150 = **120 guld ekstra**, hvis de øvrige indtægter er ens. Køb før bølge 6 ender i stedet på −5. Se [spillets regler](../../src/game.js) og [prøver af opgradering og salg](../../tests/collection.test.js).

## Hvad viste forsøget?

Kør `node tools/strategies.mjs` og `node tools/strategies.mjs --sekund=16`. Hver kørsel giver 225 forløb fordelt på tre baner, tre placeringsrækkefølger, fem indkøbsplaner og fem valg af evne inklusive kontrol uden brug. De faste kontrolforløb går igen.

Ved aktivering efter 16 sekunder beholdt Tycho Brahe oprindeligt alle liv i 44 af 45 opstillinger. Efter en reduktion i rækkevidde, tempo og varighed endte han på 37. De øvrige tre klarede 34–35. Ved aktivering efter 8 sekunder klarede alle fire 35.

[Simulatoren](../../tools/strategies.mjs) bruger de samme regler som browseren. Den viser effekten af konkrete valg. Den kan ikke forudsige en ny spillers sejrsrate. En god næste prøve er at se, om en spiller efter to forsøg kan udpege nabotårnene og regne ud, hvornår en Møntgård er for sent købt.
