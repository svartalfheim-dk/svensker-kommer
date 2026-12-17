# Giv spillet et nyt univers

[Opskriften](opskrift.md) · [Spilplan](spilplan.md) · [Tårne og effekter](duglygte.md) · [Bølger](nattevagt.md) · [Test](proevning.md)

Brug [tjeklisten til hvert kort](forstaar-spilleren.md#tjekliste-for-hvert-nyt-kort). Skriv først, hvad en spiller skal kunne vælge ud fra to linjer. Afgør derefter, [hvad der skal stå i menuen, på banen og i leksikonet](forstaar-spilleren.md#hvor-skal-svaret-stå).

Start med en lille tabel, der knytter hvert stykke indhold til en beslutning. En have kan fx bruge følgende fire roller. De gamle id'er er forslag til prototypen. Nye regler kræver også nye prøver.

| I haven | Mulig model for reglen | Hvad spilleren kan se og høre |
| --- | --- | --- |
| Duglygte | [Det ekstra tårn](duglygte.md) | To lysbuer og et dobbelt kling |
| Spurv | Livgarden, type 0 | Hurtige hak mod den første bille |
| Dugblad | Snedronningen, type 2 | Dråber bremser en gruppe. En vandløber glider videre. |
| Humlebikube | Rådhusklokken, type 4 | En summende cirkel viser hvilke naboer der får hjælp |

Prøv én ændring pr. rolle. En spurv, der tager pause efter tre hurtige hak, kan skabe en anden rytme end Livgarden. Giv den en tæller på tårnet, tæl tiden i `Game.tick` og vis på kortet, hvornår den holder pause. Beslut om en ekstra handling fra en helt også tæller. Lad testen dække begge sider af pausen.

## Gør et tema færdigt

Brug fire gennemspilninger til at finde rester fra originalen.

1. **Første indtryk.** Åbn en tom profil. Tjek titel, symbol, introduktion, indgang, liv, valuta og første handling. [practice.js](../src/practice.js) bruger Christiansborg, specifikke pladser og bestemte tårne. [coach.js](../src/coach.js) hjælper spilleren gennem dem. Ret begge, hvis du ændrer startbanen.
2. **Kampen.** Byg, opgradér, sælg, flyt helten, åbn menuen og skift kamera. Ret også genveje, beskrivelser, stemmer, talebobler og meddelelser i [ui.js](../src/ui.js) og [main.js](../src/main.js). Tjek at ikonet svarer til figuren.
3. **Nederlaget.** Lad en ny gæst slippe igennem. Se [battle-hud.js](../src/battle-hud.js), [bølgeguiden](../src/wave-guide.js) og [missionens tekster](../src/expedition.js). Vis årsagen og mindst ét svar, der er til rådighed i netop denne mission.
4. **Tilbagekomsten.** Genstart, genåbn en gemt runde og prøv sejrsskærm, leksikon, lyd, appikon og eksport. Gentag i den byggede fil. Et nyt spil skal have [sin egen identitet](proevning.md#giv-spillet-sin-egen-identitet).

Søg fx med `git grep -nEi 'svensker|dansk|Holger|Christiansborg|Kanel|konge|kringle' -- src index.html public android/app/src/main tools` i et repo, hvor filerne er tilføjet til Git. Inspicér også billedark, lyde og modelnavne, som søgningen ikke afslører. Bevar ophav og kredittekster for det materiale, du genbruger.

## Lav en ny gæst

Udfyld først [kortet til en ny fjendetype](fjender.md#lav-en-ny-fjendetype). Sammenlign med [de elleve svenskere](fjender.md#de-elleve-svenskere) og planlæg [hvordan spilleren finder et modtræk i kampen](design-tjekliste.md#4-kamp-og-fjender).

Alle bølger bruger tegn som nøgler. `s` er Blåfrakke, `r` Fikaløber, `h` Dalahest, `v` Skjoldbærer og `b` Kong Kanel. `k c m i l f` er de seks ekstra typer. Du kan se deres egenskaber i [game.js](../src/game.js) og [felttog.js](../src/felttog.js).

**Eksempel på et designforsøg.** En blank bille går fri af lys, mens andre forsvar stadig kan nå den. I prototypen kan du genbruge Luciabærerens regel. Skal begge figurer findes i samme spil, så giv billen sit eget ledige tegn, fx `p`. Her er de relevante datastykker til øvekopien. De er uddrag, som indsættes i hver sin tabel.

```js
// visitors i felttog.js
p:{name:'Spejlbille',hp:110,speed:2.6,bounty:5,cost:2}

// exceptions i modtraek.js i kopien med Duglygten
p:{immune:[6,9,12],rule:'Går fri af lys.',warning:'Spejlbiller går fri.'}
```

1. **Regel.** `hp` er udgangspunktet før banens og bølgens skalering. `speed` er fart langs ruten. `bounty` giver guld ved nederlag for gæsten. `cost` er tabte liv ved passage, før eventuelle skjolde. Følg `arrivalStats` og `visitorStats` til de tal, der faktisk vises.
2. **Ankomst.** Angiv `debut.p` i [felttog.js](../src/felttog.js) og indsæt den i den tilsvarende kø. Vælg den første bølge med omtanke. Både en dato i tabellen og et tegn i køen er nødvendige. Øv først i en kort mission. `Game.newTroop` finder første optræden i en særlig mission ved at læse de tidligere køer. Tjek også `quickDebut`, hvis den er med i hurtige kampe.
3. **Modtræk.** Brug et symbol, som kan ses i en tæt række. Tilføj et kort råd i [wave-guide.js](../src/wave-guide.js) og en profil i [svenskere.js](../src/svenskere.js). Test at mindst ét foreslået tårn kan ramme via `canHit`, er med på holdet og kan betales før mødet. Helte har egne regler for deres evner.
4. **Udseende.** [pieces.js](../src/pieces.js) forbinder model, eventuelt tilbehør og `bodyScale`. [army.js](../src/army.js) har symbolerne til bølgeoversigten. [portraet.js](../src/portraet.js) viser den samme figur i leksikonet. [formation.js](../src/formation.js) forskyder figurer på skærmen. Afstande i simulationen måles stadig fra rutens midte.
5. **Stemning.** Skriv en håndfuld korte linjer i [replikker.js](../src/replikker.js). Vis først egenskaben på kortet og gem vittigheden til sidst. Til billen kunne det være *“Jeg har poleret ryggen hele formiddagen.”*
6. **Kanttilfælde.** Test alene, sammen med en hurtigere gæst, i en tæt flok, ved et sving og ved udgangen. For delbare gæster skal du vælge, om de små gæster tæller med i forhåndsvisning, mission og guld. Fladpakken slipper to løbere ud uden ekstra dusør.

Se [tests af gæsternes modtræk](../tests/leksikon.test.js), [bølgeplanerne](../tests/felttog.test.js) og [den særlige finale](../tests/procession.test.js). Hvis du skifter antallet af figurer, skal testen fortsat kunne opdage en manglende figur.

## Byg en helt med tre trin

Vælg erfaring, pointpris og klipnøgler i [helteregler.js](../src/helteregler.js). [training.js](../src/training.js) beregner næste trin og prisen på manglende erfaring. Prøv først med ét point og 79 guld og derefter med 80. Ved det sidste forsøg skal helten have tre point og nul guld. Sammenlign med kortet, opslaget og et genåbnet spil. [Idealgrafen](../gdd/README.md) forbinder de fire steder.

En helt placeres gratis og kan flyttes mellem bølger. Det er afgørende, om spilleren skal dække et godt sving med helten eller spare pladsen til et tårn. Vælg én styrke som bliver tydeligere, når helten vokser.

| Trin | Motorens regel | Eksempel med gartneren |
| --- | --- | --- |
| 1 | En automatisk puls inden for heltens radius og én almindelig evne pr. bølge | Pulsen ryster tre biller. Et tryk blæser de forreste tilbage. |
| 2 | Speciale fra 3 erfaringspoint | Pulsen giver den hurtigste bille klæbrig pollen i et kort øjeblik. |
| 3 | En ekstra områdeevne fra 7 erfaringspoint | Alle i cirklen går i stå, mens natblomsten folder sig ud. |

En placeret helt får et point ved en klaret bølge. `trainHero` lader spilleren købe resten af det næste trin. Prisen er 40 pr. manglende point frem til 3 og 55 frem til 7. I en mission på tre bølger kommer den sidste evne kun i spil med tidlig træning eller en særregel. Budgettér efter det.

- Match indekset i [helte.js](../src/helte.js), `powers` i [game.js](../src/game.js) og `heroSkills` i [evner.js](../src/evner.js). Brug `Game.rally` til den første aktive evne, `pulse` eller `syncSupport` til den passive og `pressBurst` til områdeevnen. Ved forsinkede forløb skal du opdatere `tickSkills` og rydde dem i `endSkills`.
- Tjek knapperne i [abilities.js](../src/abilities.js), forklaringerne i [forklaring.js](../src/forklaring.js) og portrætvalget i [collection.js](../src/collection.js). Der er særskilte tabeller med målgrænser, tekster og symboler. Søg efter den mest beslægtede helts id og efter lister med 13 elementer.
- Send placering, evne, puls og områdevirkning videre med spillets eksisterende hændelser. Tjek både det lille ikon og animationsforløbet i [fx.js](../src/fx.js). Et nyt portræt i en menu ændrer ikke automatisk de øvrige opslag.
- Prøv først med tom cirkel. Et afvist tryk skal forklare hvorfor og lade evnen være klar. Placér derefter en gruppe i cirklen. Tjek målantal, varighed, gentaget tryk, bølgeskift og genindlæsning. Se [evneprøverne](../tests/evner.test.js) og [udvidelserne](../tests/udvidelse.test.js).

## Byg en bane

Brug først én enkel rute med to sving og plads til et tidligt og et sent forsvar. Sæt tidligt et kamera på. Et smukt torv er svært at spille på, hvis den eneste gode plads er skjult bag et højt tag.

### 1. Find mål og kendetegn

For virkelige steder kan du følge [opmålingen med danske-data](udvikling.md#arkitektur-og-kilder) og [arbejdet med geometri](../research/geometri.md). Saml oversigt, facaderytme, bredde, højde og mindst én kilde til den detalje, spilleren skal lære. Markér egne skøn og udsnit. I et opdigtet univers kan du begynde med en plan af stier, vand og to silhuetter, der ikke kan forveksles.

### 2. Definér vej og felter

Se [fri placering i Aarhus](spillets-valg.md#fri-placering-af-helte-og-tårne). Tegn først det område, hvor både helte og tårne kan stå. Lad form og størrelse afgøre det enkelte valg. Faste tagpladser og markeringer i træningen er særlige tilfælde.

En bane har navn, kort introduktion, `route`, `pads`, `factor`, `terrain` og kameratal som `angle` og `pitch`. Se [Christiansborg](../src/game.js), [Aarhus](../src/vest-data.js) og [de østlige baner](../src/oest-data.js). Denne terminalprøve måler den faktiske vej. Du kan erstatte ruten i kopien af objektet og genberegne uden grafik.

```sh
node --input-type=module <<'JS'
import {maps,pathFor,troops} from './src/game.js'
const test={...maps[0],route:[[-20,4],[-8,4],[-8,10],[9,10],[9,1],[0,1]]}
for(const map of [maps[0],test]){
  const path=pathFor(map)
  console.log(path.length.toFixed(1), (path.length/troops.r.speed).toFixed(1))
}
JS
```

På Christiansborg giver prøven 67,3 og 16,2. Den korte rute giver 49,0 og 11,8. Første tal er rutens længde efter afrunding af svingene. Det andet er sekunder for én Fikaløber i grundtempo fra rutens start uden påvirkning. De forreste starter allerede et stykke inde på vejen. Et tættere sving kan give flere sekunders ekstra dækning uden at gøre banen meget længere.

- `route` bruger `[x,z]` fra indgang til mål. Undgå to ens nabopunkter. `pathFor` laver bløde sving og en opslagstabel til `route.at(d)`.
- `pads` bruger `[x,z]` på jord og `[x,z,y]` på et tag. Det er en anden rækkefølge end Three.js' `(x,y,z)`. Jordpunkterne bruges blandt andet i prøver og ældre gemte spil. Nye spillere vælger normalt selv på flad jord.
- [placement.js](../src/placement.js) afrunder til halve enheder og holder centrum plus radius inden for ±32. [terrain.js](../src/terrain.js) aflæser scenen ovenfra med otte prøver pr. enhed og skelner mellem vej, vand, høje genstande og fri jord. Farverne i jordlaget indgår i vandtesten. Prøv især en blå græsplæne eller mørk nattepalette i browseren, før du maler alle banerne om.
- [framing.js](../src/framing.js) beregner udsnittet fra rute, tage og skærmplads. Drej `angle` og justér `pitch`, før du flytter bygninger. Giv et højt kendemærke en post i `landmarks`, hvis det bliver skåret af. Test både 390 × 844 og 844 × 390 med det almindelige betjeningspanel.

### 3. Tilslut scenen

Originalens id'er 0–2 tegnes i [render.js](../src/render.js) fra [buildings.js](../src/buildings.js) og [city.js](../src/city.js). Id 3–9 bruger [vest.js](../src/vest.js) med `id-3`. Id 10–16 bruger [oest.js](../src/oest.js) med `id-10`. Nye baner fra id 3 skal have `paint` til jordlaget i [ground.js](../src/ground.js).

For en **ekstra** bane med det næste nummer, 17 i denne udgave, er den korteste vej at tilføje posten sidst i `oestData` og føje dens scenefunktion sidst i `drawOest`. Den bliver nummer 7 i scenens interne liste. Giv den passende `terrain`, jordlag, tre `kort` og tre `focus`-udsnit. Tjek `landscape`, især hvis der er hav. Indsætter du noget midt i `vestData`, flytter du alle de efterfølgende id'er og bryder blandt andet gamle rejser.

Brug **SolidCraft via CLI eller MCP** til nye 3D-modeller, inspektion og eksport. Se [arbejdsgangen](udvikling.md#solidcraft) og [modelfilerne](../cad/). Gem den redigerbare model og et reproducerbart script, kontrollér størrelse, retning og kontakt med jorden, og eksportér GLB til `assets/`. Følg importen og `paintedModel` i [oest.js](../src/oest.js) og [kit.js](../src/kit.js). Kontrollér farver og skala fra begge kameraer. Den almindelige webbygning kan genbruge de eksisterende GLB-filer.

### 4. Få banen med overalt

- Registrér id'et i [tour.js](../src/tour.js) og tilføj en frivillig opgave i [quests.js](../src/quests.js). Det geografiske visningsnummer kan være noget andet end det interne id.
- Udfyld `intro`, `kort` og `focus`. [steder.js](../src/steder.js) definerer de første tre og tager resten direkte fra `maps.slice(3)`. [collection.js](../src/collection.js) bruger `[x,y,z,span,pitch]` til nærbilleder.
- Tilføj et udsnit i den faste liste i [thumbs.mjs](../tools/thumbs.mjs). Kør fx `node tools/thumbs.mjs 17 18` på udviklingsserveren, når bane 17 findes. Slutnummeret er eksklusivt. Forbind `assets/map17.webp` til `.m17` i [style.css](../src/style.css).
- Udvid prøver for antal, alle ruter, kameravinkler, byggelige felter og gendannelse. Gamle eksporter kræver særlig opmærksomhed, fordi `perMap` i [saves.js](../src/saves.js) forventer præcis samme antal baner som spillet. Se [migrering](proevning.md#bevar-spillerens-fremskridt).

## Lær spilleren noget undervejs

Hvert sted har tre kort. Hvert kort har `titel`, `tekst`, `kilde`, `url`, `sporgsmaal`, tre `svar` og `rigtigt` som indeks 0, 1 eller 2. Skriv spørgsmålet, så det kan besvares ved at læse kortet. Brug en entydig titel, da [quiz.js](../src/quiz.js) finder korte kampforklaringer efter titel. Spørg fx hvilken detalje man kan se fra en bestemt vinkel, og lad kortet vise udsnittet.

En frivillig kampquiz stopper spillet. Et korrekt svar giver 20 guld. Et forkert eller oversprunget svar giver nul. Korte spil og missioner har plads til ét spørgsmål pr. kamp, lange almindelige spil til tre. Øvebanen er fri. Tjek at et svar ikke kan indkasseres igen efter genåbning. Brug [quiztesten](../tests/quiz.test.js) og [browserprøven](../tools/quiz.mjs).

## Skift lydbilledet

| Lag | Hvor du arbejder | Hvad du lytter efter |
| --- | --- | --- |
| Handlinger | [audio.js](../src/audio.js), [foley.js](../src/foley.js) og [lyde](../assets/sfx/) | Et køb skal kunne skelnes fra en opgradering uden at overdøve næste handling. |
| Musik | [score.js](../src/score.js) og [instruments.js](../src/instruments.js) | Samme motiv kan være roligt ved køb og tættere i kamp. Test alle tempi og pause. |
| Stemmer | [replikker.js](../src/replikker.js), [stemmer.js](../src/stemmer.js) og [stemmeindeks](../assets/stemmer.json) | Hver helt kan genkendes, teksten stemmer med lyden, og korte replikker har den rigtige udtale. |

[Musik og lydeffekter](../research/lyd.md) beskriver de konkrete lydkilder og prøver ved høj fart. Til de danske helte brugte vi ElevenLabs Eleven v4 med `language_code=da` og en dansk stemme pr. portræt. Giv hele rollen en optakt, indsæt `[long pause]` og klip ved tidskoderne. [Se Arne og Holgers faktiske manuskripter](../research/stemmer.md#fra-manuskript-til-fire-klip).

Indekset er `[startbyte,antal bytes]` i `assets/stemmer.bin`. `hero0-0` er placering, `-1` og `-2` skiftes ved den almindelige evne, `-3` er områdeevnen. Talebobler bruger teksten som nøgle. Selv en ændret stavemåde kræver derfor kontrol af lydindekset. Byg lydpakken og dens indeks sammen, og afprøv dem offline.

De færdige optagelser og modeller følger med. En ny rolle kræver nye lydvalg. Læg produktionsnøgler uden for repoet. Se [illustrationerne](../assets/Illustrationer.md), [musikkilderne](../assets/orchestra/Kilder.md) og [projektets kreditering](../LICENSER.md), når materiale genbruges eller udskiftes.

**Næste skridt** · [Test hele rejsen og adskil spillets udgivelse fra originalen](proevning.md).
