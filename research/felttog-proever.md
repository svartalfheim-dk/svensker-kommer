# Hvilke opstillinger holder til 80 bølger?

[Førmålingen](balance-foer.md) forklarer, hvordan to opgraderede lyn kunne vinde Danmark rundt, selv om kongen gik lige gennem porten. [Planen](felttog-plan.md) samler erfaringer fra [Bloons TD 6](bloons-svaerhed.md), [seks andre spil](svaerhed-i-genren.md) og de [svenske](svenske-figurer.md) og [danske](danske-forsvar.md) motiver.

## Resultater efter seks justeringer

Hver celle viser sejre i 17 simulerede spil, ét på hver bane. De samme placeringsregler gælder for alle opstillinger. Det er en sammenligning af indkøbsregler. Tallene kan ikke bruges til at forudsige, hvor ofte en bestemt spiller vinder.

| Opstilling | Let · 40 | Mellem · 60 | Svær · 80 |
|---|---:|---:|---:|
| Holger og kun Livgarden | 0 | 0 | 0 |
| Holger og kun Tivolikanonen | 0 | 0 | 0 |
| Holger og kun Ørsteds lyn | 0 | 0 | 0 |
| Holger med skiftevis Livgarden og lyn | 16 | 4 | 0 |
| Holger med blandet forsvar uden brug af evner | 17 | 16 | 5 |
| Samme forsvar med Holgers evner | 17 | 17 | 9 |
| Holger med bl.a. alle tre nye tårne og brug af evner | 17 | 17 | 4 |
| Anna Ancher med sol, frost, flokskade og evner | 17 | 17 | 14 |

I Hurtig vandt de første tre strategier tilsammen 51 af 51 kampe. På Svær faldt de i henholdsvis bølge 7, 13 og 16. På Svær blev de ti angribende tårne også afprøvet hver for sig med Holgers automatiske puls. Ingen vandt i de 170 forsøg. I de tre blandede forsøg med navnene `sollys`, `kulde` og `fest` blev hvert af de 17 steder vundet mindst én gang på Svær.

Anna Ancher med `sollys` giver stadig et godt afkast. På Svær tabte den opstilling ved Utzon Center, Trelleborg og Roskilde Domkirke. Hold øje med om hendes ekstra guld bliver en for oplagt fordel ved længere spil.

## Hvad ændrede prøverne?

1. Med 10 % kortere rækkevidde vandt de tre første strategier stadig alle 51 korte kampe. Enkelte sving mistede samtidig dobbeltdækningen. Derfor er rækkevidde og tagbonus ens på alle sværhedsgrader.
2. Første lange forsøg straffede den blandede opstilling uden aktiveringer for hårdt. Den vandt 8 på Let og ingen på Mellem og Svær. Næste forsøg gav 11 sejre på Svær. Både startøkonomi, styrke pr. bølge og dusør er justeret. Mønten er begrænset til én med lavere indtægt i lange spil.
3. I de sene bølger ændrer en spurt eller en stærk fortrop tidspunktet for brugen af evner. Efter prøver på terrænet blev livspointene sænket lokalt på Kastellet, ved H.C. Andersens Hus og på Trelleborg. Figurerne følger samme vej ved et nyt forsøg.
4. Fyret, vognen og bageren fik lavere startpriser og større effekt pr. træf. I den afsluttende prøve med alle tre, Livgarden først og Holger som helt blev det til fire sejre på Svær. En anden rækkefølge med Anna Ancher og alle tre nye tårne gav elleve.
5. Med frit spil aktiveret tabte den faste `sollys`-opstilling på bølge 59–69 på Let, 69–80 på Mellem og 83–95 på de 14 baner hvor den først vandt på Svær. Frit spil har ingen fast slutbølge. Det typiske udfald afhænger af spillerens ombygninger og brug af evner.

## Sådan gentages prøven

Kør `npm run dev` i én terminal. Brug derefter [prøvespillet](../tools/felttog.mjs) i en anden.

```sh
node tools/felttog.mjs quick vagt,tivoli,lyn,toLyn
node tools/felttog.mjs easy vagt,tivoli,lyn,par,blandet,aktiv,ny,sollys
node tools/felttog.mjs normal vagt,tivoli,lyn,par,blandet,aktiv,ny,sollys
node tools/felttog.mjs hard vagt,tivoli,lyn,par,blandet,aktiv,ny,sollys,kulde,fest,skagen
node tools/felttog.mjs hard sne,sol,rune,vind,lygte,poelse,kringle
FRIT=1 node tools/felttog.mjs hard sollys,kulde
node tools/felttog-browser.mjs
```

Første kørsel henter lovlige, synlige jordplaceringer i browseren ved 1366 × 768. Ved terrænændringer skal den lokale mellemfil `.tur-felter.json` gendannes. Her indgik 6.414 mulige placeringer. Hver placering sorteres efter hvor meget af ruten der ligger inden for seks enheder. Helten står først. Tårne købes i en fast rækkefølge, opgraderes til niveau tre og får så en nabo. Der spilles med 60 tidsskridt pr. sekund. I de aktive forsøg bruges heltens evne, når fronten når 48 % af ruten, og områdeevnen fra otte sekunder, hvis der er mål.

Den sidste kommando spiller i selve appen via Chromium med køb og evner styret af et script. På Christiansborg endte Svær med alle otte liv og 2.486 standsede svenskere. Prøven genåbnede sejren, skiftede til frit spil, genåbnede bølge 81 og solgte derefter forsvaret for at teste et nederlag og et nyt forsøg. Det er en teknisk test med hurtig fremrykning af spillets ur. En fysisk mobilprøve og observationer af nye spillere vil give andre oplysninger om læsbarhed og tempo.
