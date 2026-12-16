# Øvelse 2 · Gør en regel til en mission

[Opskriften](opskrift.md) · [Duglygten](duglygte.md) · [Den komplette mission](../examples/nattevagt.patch) · [Figurer og baner](nyt-indhold.md)

**Nattevagten** stiller et enkelt spørgsmål. Hvad gør du, når to gæster er immune over for dit yndlingstårn? Du har 240 guld, fem liv, Holger Danske og fire mulige køb. Vi bruger den velkendte rute ved Christiansborg, så vi kan måle den nye regel uden samtidig at flytte vejen.

## Få missionen ind i din kopi

`--eksempel` installerer begge øvelser. Har du i stedet installeret [første øvelse](duglygte.md) i hånden, så kør også disse to linjer fra samme mappe.

```sh
git apply --check examples/nattevagt.patch
git apply examples/nattevagt.patch
```

Missionen forudsætter Duglygten på id 12. Git kan godt anvende ændringen uden tårnet, fordi filerne er forskellige. Kontrollér derfor også spillets regler.

```sh
node --test tests/duglygte.test.js tests/missioner.test.js tests/leksikon.test.js
npm test
npm run build
npm run dev
```

Start en anden terminal i samme mappe. Installér Chromium med `npx playwright install chromium`, hvis den mangler. Kør `node tools/nattevagt.mjs` og `node tools/missioner.mjs`. Begge bruger udviklingsserveren og accepterer `URL` i øvekopien. Den første åbner menuen med berøring, spiller på rigtigt terræn, genindlæser før bølge to og tjekker sejren. Den anden kontrollerer missionernes layout på små skærme og spiller en eksisterende mission.

## Hvad får en mission til at virke?

### Hold og regler

I [missioner.js](../src/missioner.js) er `missions.nattehave` en ny post med et stabilt id. Feltet `route:[0]` betyder ét stop på bane 0. Selve vejens koordinater ligger i `maps[0].route`. En mission med tre stop angiver tre **banenumre**. Spilleren får nye tårne på næste bane efter reglerne i `journeyState`, ikke en kopi af alle placeringer.

```js
{
  name:'Nattevagten', route:[0], waves:3, gold:240, lives:5,
  hero:0, types:[12,0,2,4],
  description:'Hold porten i tre bølger. Duglygten dækker begge ender af køen, men en lyskrans går fri.',
  tip:'Gem 75 guld til Livgarden før anden bølge.',
  stops:['En lygte i svinget kan nå samme flok to gange.']
}
```

De fire tal er Duglygten, Livgarden, Snedronningen og Rådhusklokken. Hvis du lader spilleren vælge selv, så udelad `types` og test holdvalget. `validJourney` kræver fire forskellige gyldige tårne. `hero:0` låser helten til Holger. `setupMission` giver startbudget og liv én gang ved hvert nyt stop.

### Tre bølger

Tilføj `challenges.nattehave` i samme fil. Hver række er `[navn,kø,interval i sekunder,hjælp]`. Første række gælder bølge 1. Sørg for, at antallet passer til `waves`.

| Bølge | Kø | Interval | Hvad lærer spilleren? |
| --- | --- | ---: | --- |
| Dug på broen | `sssssrss` | 0,85 | Se den første og sidste i cirklen lyse op. |
| Lys i mørket | `lssrrlssrr` | 0,66 | To Luciabærere, `l`, kræver hjælp fra en anden type. |
| Sidste nattevagt | `vslrrhsslrr` | 0,70 | Brug opsparingen, når de hurtige følges med de seje. |

`Game.start()` sender fem gæster ind med det samme. Lav derfor køer med mindst fem gyldige tegn. Intervallet påvirker især dem, der følger efter. `e.d` fortæller, hvor langt en gæst er nået. En hurtig gæst kan blive forrest, selv om den kom ind som nummer seks.

### Menu, genstart og gemte spil

1. Giv missionen et mærke i `badges` og føj dens id til listen over korte udfordringer i [expedition.js](../src/expedition.js). [Leksikonet](../src/leksikon.js) læser selve listen dynamisk. Man kan ellers ende med en mission i bogen, som ikke kan startes fra menuen.
2. [App.travel](../src/main.js) opretter eller gendanner spillet. `setupMission` skal kun kaldes på et nyt stop, så en gave eller et startbeløb ikke uddeles igen.
3. [progress.js](../src/progress.js) bruger `tripKey`, `journeyState` og `validJourney`. Test både den aktive mission, et skift til en anden mission og import af en tidligere kopi i [saves.js](../src/saves.js). Efter sidste sejr skal mærket stå tilbage og den aktive tur forsvinde.
4. Nye regler for køb skal håndhæves i `missionBuildBlock`. Nye måder at tabe på skal kontrolleres i modellen. Brug `failedObjective` ved passage af porten, som i Bagerens sidste chance. Giv spilleren en præcis forklaring på nederlaget.

## Spil det samme forsøg to gange

Vælg **Menu → Missioner → Nattevagten** og slå quiz fra. Sådan spillede browserprøven. Tallene er `[x,z]` på jorden til brug i testkoden.

1. Placér Holger ved `[-8,7.5]`, Duglygten ved `[-13.5,1.5]` og Livgarden ved `[7,6.5]`. Du bruger 195 guld. Start bølge 1.
2. Køb Snedronningen ved `[10,2]` før anden bølge. Lad være med at flytte helten.
3. Før sidste bølge har du 166 guld. Prøv først at bruge 144 på Duglygten. Gentag derefter med 90 på Livgarden.
4. I begge forsøg bruger du Kæmpeskridt, første gang nogen har passeret 48 % af ruten i hver bølge. `tools/nattevagt.mjs` automatiserer sejrsforsøget i trin på 1/60 sekund. I hånden vil timingen og resultatet variere.

| Måling | Bølge 1 | Bølge 2 | Bølge 3 |
| --- | --- | --- | --- |
| Livgarden opgraderes i finalen | 5 liv, 148 guld | 3 liv, 166 guld | **Sejr med 1 liv og 127 guld** |
| Duglygten opgraderes i finalen | 5 liv, 148 guld | 3 liv, 166 guld | **Nederlag med 57 guld** |

Genskab nederlaget ved at skifte `p.tower?.type===0` til `p.tower?.type===12` i opgraderingen i `tools/nattevagt.mjs`. Testen for sejr bliver nu rød med vilje. Gendan linjen før den samlede prøve. En stærkere lygte hjælper stadig ikke på en lyskrans.

**Sådan justerede vi bølgen.** Første finale havde 16 gæster med 0,44 sekund imellem. Begge opgraderinger tabte. Vi prøvede seks sammensætninger med tre intervaller hver. Med 11 gæster og 0,70 sekund lykkedes ét af de to valg. Dermed kunne vi vise, hvad modtrækket betyder. Et nyt spil til nybegyndere kunne give et større spillerum eller vise modtrækket en bølge tidligere.

## Tjek en anden strategi

`node tools/duglygte.mjs` bruger [trial](../tools/balance.mjs) til ni hurtige spil. På hver bane bruger holdene den samme rækkefølge af faste pladser, strategien `mixed` og en helteevne efter otte sekunder, hvis den kan bruges. Resultaterne gælder denne ene strategi. Her er de resterende liv ved sejr eller bølgen, hvor holdet tabte.

| Hold | Christiansborg | Amalienborg | Kastellet |
| --- | ---: | ---: | ---: |
| Kun Livgarden | 20 | 10 | 10 |
| Kun Duglygten | 12 | Tab i 9 | 4 |
| Duglygte, Livgarde, frost og lyn | 20 | 20 | 4 |

Vi ændrede derefter kun Duglygtens `delay` fra 1,2 til 1,5 sekund og gentog de samme ni spil. Det rene lygtehold tabte nu i bølge 8, 6 og 10. Det blandede hold vandt med 20, 18 og 4 liv. Vi beholdt 1,2 i eksemplet, så det også er muligt at vinde med det nye tårn alene på nogle af de hurtige baner. Hvis målet for dit spil er et andet, så begrund det med dine egne forsøg.

## Fra tre bølger til en hel rejse

- En almindelig opgave på en eksisterende bane, som at fylde to tage, hører til i [quests.js](../src/quests.js). Den er frivillig.
- En rejse som den gennem Jylland får `route`, én `stops`-tekst pr. stop, `journeys[id][stage][wave-1]` og et mærke i rejsemenuen. Kontrollér `chapters` og eventuelle særregler for holdskifte og stopbonus. Holdskiftet før Aarhus er bundet til `jylland` i både kode og validering.
- Den oprindelige Københavnerrejse følger de almindelige ti optog. [procession.js](../src/procession.js) reserverer fire `r` i bølge 10 i korte spil og i kongebølger i lange spil. De er med i forhåndsvisningen og kommer efter kongens pause. En ny tiende bølge kræver en konge og fire løbere eller en tilpasning af denne regel. De to løbere fra en åbnet Fladpakke er derimod ekstra.
- Skal en mission vare længere end ti bølger, så gennemgå også `validRound`, der bruger den korte profils grænse for runder uden lang spiltype, samt `heroXP`, `validJourney`, menuer og tests. Et større tal i `waves` alene vil give problemer ved genindlæsning.

**Næste skridt** · [Gør temaet til dit eget](nyt-indhold.md) eller [sammenlign sværhedsgrader](proevning.md#indstil-sværhedsgraden).
