# Øvelse 1 · Byg Duglygten

[Opskriften](opskrift.md) · [Den komplette ændring](../examples/duglygte.patch) · [Næste øvelse](nattevagt.md)

Duglygten koster 120 guld. Med 1,2 sekunds mellemrum lyser den på den forreste og den bageste gæst i cirklen. Hver mister 24 livspoint. En ensom gæst får kun ét træf. Luciabærere går fri. Det gør lygten interessant i et sving, hvor én cirkel kan dække to forskellige stykker af vejen.

![Duglygten i en byggemenu med tretten kort](billeder/duglygte.jpg)

## Kør den

Har du fulgt [Spil eksemplet](opskrift.md#spil-eksemplet), er begge øvelser allerede installeret. Gå direkte til prøverne. Ellers skal du stå i en ny spilkopi med `npm ci` gennemført.

```sh
git apply --check examples/duglygte.patch
git apply examples/duglygte.patch
node --test tests/duglygte.test.js
npm test
npm run build
npm run dev
```

Vælg en almindelig hurtig kamp ved Christiansborg. Tryk **U**, peg på et grønt felt, og tryk for at bygge. På en telefon kan du vælge **Byg forsvar → Duglygten**. Aktivér **Læs kort**, hvis du vil læse forklaringen før købet. Vælg **Til køb**, når du er klar. På niveau 3 får du valget mellem **Dobbelt lys** og **Morgendug**.

I en anden terminal fra øvekopien kan du køre følgende. Serveren skal køre på port 4180. Bruger du en anden port, kan du sætte fx `URL=http://127.0.0.1:4919/` foran hver af de tre `node`-kommandoer.

```sh
npx playwright install chromium
node tools/duglygte.mjs
node tools/forklaring.mjs
node tools/build-menu.mjs
```

`tools/duglygte.mjs` bygger med tast og mus, genindlæser, køber begge trin, aktiverer evnen og afventer bølge to. Prøven giver ekstra guld efter genindlæsning for at nå niveau 3 med det samme. De ni efterfølgende simulationer og [missionen](nattevagt.md) bruger almindelige budgetter. De nye testfiler ligger **inde i ændringsfilen** og findes først i din kopi, når den er anvendt.

## Start med reglen

Der er tre forskellige opgaver. Vælg mål. Ændr deres tilstand. Vis, hvad der skete. Hold dem adskilt, så en langsom telefon, slukket lyd eller et nyt kamera aldrig ændrer, hvem der blev ramt.

### 1. Giv typen et fast nummer

[Tårnlisten](../src/game.js) begynder med ni forsvar og slutter med `...newTowers` fra [nye-forsvar.js](../src/nye-forsvar.js). Fyr, Pølsevogn og Kronkringle bruger 9, 10 og 11. Derfor får Duglygten **12**. Sæt nye opslag sidst. Det er nummeret, som står i gemte spil og missionernes hold.

| Hvor | Hvad øvelsen ændrer | Hvad går galt, hvis du glemmer det? |
| --- | --- | --- |
| [nye-forsvar.js](../src/nye-forsvar.js) | Tilføj én post i `newTowers` og én samme sted i `newSkills`. | Knapperne kan fortælle om et andet tårn. |
| [game.js](../src/game.js) og [main.js](../src/main.js) | Føj `u` til `towerKeys`, tjek genveje. Behold fast målvalg. | En anden genvej kan opfange tastetrykket. |
| [placement.js](../src/placement.js) | Tilføj `1.21` i `radii`. Helten står på indeks 0, så type 12 bruger `radii[13]`. | Køb på jorden afvises, selv om kortet er der. |
| [pieces.js](../src/pieces.js) | `towerModels[type-4]` får den eksisterende `beacon`. Føj `3.63` til `haloY` på indeks 12. | Modellen mangler, eller niveau 3 har en forkert placering af glorien. |
| [abilities.js](../src/abilities.js) og [forklaring.js](../src/forklaring.js) | Eget SVG-ikon i `towerArt` og ny post i `forsvar`. | Kortet kan vise en gæst fra samme billedark. Et manglende opslag kan standse menuen. |
| [byg.css](../src/byg.css) og [handbook.css](../src/handbook.css) | Justér kolonner, højder og rækker til 13 kort. | På 568 × 250 røg infoboblen ud over toppen i vores første forsøg. |

Øvelsen genbruger fyrets 3D-model. Det turkise ikon og glimt er nye. Når du bygger et selvstændigt tema, skal en spiller også kunne kende tårnet på afstand på selve banen. Se [modelarbejdet](nyt-indhold.md#byg-en-bane).

### 2. Vælg mål én gang

`Game.strike(p)` sorterer levende, tilladte mål i rækkevidde. For tårne med justerbart målvalg kan magnetisme, livspoint eller fart få forrang. Duglygten skal altid kende rækkefølgen på vejen. Derfor er den udeladt af `canAim`. Listen er sorteret efter faldende `e.d`, som er tilbagelagt afstand langs ruten.

For typer fra 9 vælger `newHits` de konkrete træf. Tilføj dette **før** standardberegningen for fyrets lysstribe. Ellers kommer nye tårne let til at ramme på en lige linje.

```js
if(t.type===12){
  const n=t.stats.tier===3?2:1
  return list.length<=2*n?list:[...list.slice(0,n),...list.slice(-n)]
}
```

Ved fem gæster A B C D E rammer niveau 1 A og E. Dobbelt lys rammer A B D E. Ved tre gæster rammer Dobbelt lys A B C én gang hver. Et tomt felt udløser intet. Spillet beregner skade og bonusser centralt efter målvalget. Trækker du også liv fra inde i `newHits`, får gæsten dobbelt skade.

[Immunitet](../src/modtraek.js) står i `exceptions`. Udvid listen for `l` fra `[6,9]` til `[6,9,12]`, og tilføj Duglygten til forklaringen i `rule`. Både angrebet og `skillTargets` filtrerer gennem [canHit](../src/felttog.js). Bølgevarslet, tårnets kort og fjendens opslag læser nu samme undtagelse. Følg [målreglen og opslaget i grafen](../gdd/README.md), og prøv både et lovligt mål og en Luciabærer.

### 3. Gør opgraderingen til en beslutning

[specs](../src/game.js) bruger `rank` for købt niveau og `tier` for styrken af specialet. På niveau 3 giver `path=0` det fulde speciale. `path=1` beholder specialet fra niveau 2 og åbner en aktiv knap. Begge har samme grundskade og rækkevidde.

| Køb | Pris for trinnet | Grundskade pr. mål | Rækkevidde på jord | Valg |
| --- | ---: | ---: | ---: | --- |
| Ny | 120 | 24 | 6 | Ét mål i hver ende |
| Niveau 2 | 144 | 45 | 6,52 | Stærkere træf |
| Niveau 3, fast | 216 | 73 | 7,04 | To i hver ende |
| Niveau 3, aktiv | 216 | 73 | 7,04 | Ét i hver ende plus Morgendug |

Grundskaden afrundes efter multiplikation med 1, 1,86 eller 3,06. Opgraderingsprisen beregnes af grundprisen gange 1,2 eller 1,8. Et tag ganger rækkevidden med 1,25. Brug `g.specs(type,rank,roof,path)` og `g.price(type)` til visning af spillets værdier, så særregler og rabatter håndteres korrekt. Vis i forklaringen, hvad spilleren får for den samlede pris på 480.

I [pressTower](../src/evner.js) føjer øvelsen denne gren til `switch`-blokken for tårntyper. Filen har også en gren for helten med nummer 12.

```js
case 12:
  affected=affected.slice(0,5)
  for(const e of affected){stop(e,2);hurt(e,48)}
  break
```

`affected` er sorteret og filtreret. `stop` bevarer et længere igangværende stop. Spillet markerer først evnen som brugt, når der er gyldige mål. To aktive lygter deler **én aktivering pr. bølge**. `startSkills` nulstiller forbruget ved næste bølge. Det almindelige angreb bruger streng afstand `<`, mens områdets kant er med i `skillTargets` via `<=`. Test grænsen, når præcision er vigtig.

### 4. Få effekten til at lande

- [fx.js](../src/fx.js) modtager `shot` med `p`, `first` og `hit`. Tag alle mål fra `hit` for lygten. Med kun `first` bliver bagtroppen ramt usynligt. Brug `marchPosition`, så lyset finder den forskudte figur.
- Føj udgangshøjden 2,94 til `muzzle` og varigheden 0,45 sekund til `shotLife`. Tagets `p.y` tælles med. Beregn flyvningen med `f = min(1, 1.65 × t)`, hvor `t` er den forløbne andel af effekten. Buen løfter sig `1.6 × sin(π × f)` enheder i spillets verden.
- I oversigten trækkes højden fra den projicerede skærmposition. I [Gadeblik](../src/gade-fx.js) lægges den til verdens højde. Begge bruger samme mål og tidslinje. Tilføj et dråbesymbol i `towerSigns` og en gren i `towerMagic` til `cast`.
- [AudioFX.shot](../src/audio.js) giver to korte toner med 67 millisekunders mellemrum. `AudioFX.cast` giver en nedadgående frase ved Morgendug. Brug den eksisterende grænse for samtidige lyde og afprøv det med flere lygter og tredobbelt tempo.

Det lyse glimt er en kvittering. Skaden er allerede sket. Hvis en ny mekanik kræver reel rejsetid, så registrér målet og resterende flyvetid i simulationen. Beslut, hvad der sker, hvis målet forsvinder, og afprøv det uden grafik.

## Fire veje videre

| Hvis temaet kalder på … | Læs først | Beslut og test |
| --- | --- | --- |
| En rækkefølge af spring | Ørsteds lyn i `Game.strike` | Skal hvert spring kunne nå uden for første cirkel? Kan et mål vælges igen? |
| En pause, kø eller opbremsning | `guests`, `serve` og `onNewHit` i [nye-forsvar.js](../src/nye-forsvar.js) | Hvor længe varer virkningen? Deler flere tårne karens, så en gæst kan komme fri? |
| Et begrænset lager | `resetBaker`, `tickBaker`, `newHits` og `onNewHit` i samme fil | Kan det genoplades uden mål? Hvad sker der ved salg, tomt lager, genindlæsning og ekstra angreb? |
| Støtte eller indtægt | `syncSupport`, `attackRate` og udbetaling i [game.js](../src/game.js) | `hit:0` får ingen almindelige angreb. Genberegn ved køb, salg, opgradering og flytning. Test overlap og køb lige før bølgeslutning. |

**Prøv selv.** Skift timeren fra 1,2 til 1,5 sekund og kør `node tools/duglygte.mjs` igen. Ved to mål på niveau 1 falder det teoretiske maksimum fra 40 til 32 livspoint i sekundet. Se om ændringen også flytter udfaldet på en rigtig rute. Ret kun den ene værdi under forsøget, og slå den tilbage, hvis oplevelsen bliver dårligere.

**Næste skridt** · [Giv spilleren en grund til at blande forsvar](nattevagt.md).
