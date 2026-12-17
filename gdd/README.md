# Fra spillerens valg til en afprøvet regel

[Spillets designvalg](../docs/spillets-valg.md) · [Kontrakter](kontrakter.md) · [Alle handlinger](gdd-graph.md) · [Førmåling](bestilling.md) · [Prøver med spillere](../docs/spilproeve.md)

En Vasaløber er på vej. Du har 75 guld. Før bølge syv skal både varslet og leksikonet fortælle, at frost ikke virker. Pølsevognen koster 75. Du mangler 50 til Dybbøl Mølle. Du kan lukke bogen igen med samme bølge, penge og mødeliste.

**Graph-Driven Development (GDD)** beskriver det valg, de regler det afhænger af og hvem der har ansvaret. **Proof-Driven Development (PDD)** knytter konkrete forventninger til en bestemt kodeudgave. Vi prøver også at give et forkert råd. Hvis browserprøven godkender »Bremses af frost«, mangler der en kontrol.

```mermaid
flowchart LR
  A["Bølge 6 · 75 guld"] --> B["Slå Vasaløberen op"]
  B --> C["Hvem kommer i bølge 7?"]
  B --> D["Hvad kan ramme?"]
  D --> E["Vasaløber går fri af frost"]
  B --> F["Hvad har jeg råd til?"]
  F --> G["Pølsevogn · 75"]
  F --> H["Mølle · mangler 50"]
  G --> I["Prøv et sted"]
  I --> J["Køb"]
  J -->|tjek prisen igen| F
  J --> K["Tjek hele foden igen"]
```

Følg [opslaget](gdd-graph.md#gdd-node-action.guide) fra [bølgevarslet](../src/wave-guide.js) til [leksikonets artikel](../src/leksikon.js). [Modtræk](../src/modtraek.js) bestemmer undtagelsen. [Game.quote](../src/game.js) giver samme pris og samme begrænsning til menu, opslag, placering og køb. [Browserprøven](../tools/design.mjs) sammenligner med spillerens forventede svar. Grafen og værktøjerne indgår kun i udviklingen. Spillet starter og fungerer offline uden dem.

## Kom i gang

Kør fra projektets rod. Vi har prøvet Node 24, npm, Playwright med Chromium og [GDD 1.0.0](https://github.com/mikkelkrogsholm/gdd/tree/v1.0.0).

```sh
npm ci
npm run gdd
npm test
npx playwright install chromium
npm run check
```

| Valg | Hvad undersøger det? | Hvad får du? |
| --- | --- | --- |
| `npm run gdd` | Passer kilders kontrolsummer, revision, planer, prøvefiler, modprøver og de valgte kald? | En hurtig lokal kontrol med Node og Acorn. [Koden](../tools/gdd.mjs) er projektspecifik. |
| `npm run check` | Ovenstående, enhedsprøver, det synlige valg før et tryk og en komplet webbygning | Spillet i `dist/`. De almindelige udviklingskommandoer kræver ingen GDD-installation. |
| `npm run pdd` | Plan, officielle validatorer, hele `check`, offlineopdatering, hver kontrolleret fejl og kontrollen af forældede beviser | Ny mappe i `.gdd-runs/` med målinger, diagram, kode- og modelrevision. Kræver `gdd` på PATH. |
| [Spilprøven](../docs/spilproeve.md) | Opdager en ny spiller knappen, forstår vedkommende undtagelsen og kan spilleren forklare sit valg? | Skriv observation, enhed og næste rettelse ned. Gentag efter ændringen. |

## Sådan ændrer du spillet

1. **Find valget.** Læs [spillerens otte trin](spiller.json) og [reglerne](kontrakter.md). Find de stabile id'er i tabellen nedenfor. Kontrollér både den ansvarlige funktion og dem, der bruger den.
2. **Beskriv udfaldet før koden.** Vælg et almindeligt og et svært tilfælde. Angiv udgangspunkt, handling, det synlige svar og alt, der skal være uændret. Fastlæg et konkret forkert svar i [modprøverne](../tools/controls.mjs). Bevar forventede tal uafhængigt af produktionskoden.
3. **Prøv den gamle udgave.** Gem svaret. En ny prøve kan godt bestå fra begyndelsen. Hvis den fejler, undersøg om fejlen ligger i forudsætningerne, produktet eller selve prøven. Se [eksemplet med Mønten](#hvad-fandt-vi).
4. **Ret den ansvarlige regel.** Lad alle visninger bruge den. Flytter du en funktion, så ret [forbindelsen til koden](alignment.json) og kontrollér [kald](../tools/calls.mjs). Et flyttet funktionsnavn ændrer sjældent spillerens forventning.
5. **Genprøv på den samlede kode.** Kør `npm run pdd` ved ændringer af kontrakter og deres implementering. Undersøg faktiske fejl i loggen. Kun den tilsigtede fejl tæller i en modprøve. Ved skærmændringer bruges også [de relevante punkter på designtjeklisten](../docs/design-tjekliste.md).

```sh
gdd --version
gdd capabilities
gdd wiki gdd/gdd.json --check
gdd impact gdd/gdd.json --scope action.quote --format text
gdd pdd gdd/gdd.json --scope action.buy --scope action.guide --format text
npm run pdd
```

En ny plan uden målinger viser `UNKNOWN`. GDD kører aldrig spillets prøver på egen hånd. [Værtsprogrammet](../tools/pdd.mjs) vælger de lokale kommandoer og sammenholder resultaterne med grafen. Ingen instruktion i importerede grafer eller dokumenter må afvikles som en kommando.

## Hvor hører en ændring hjemme?

Id'er i tabellen har forstavelsen `action.`. Korte navne i den sidste kolonne er de bevidste fejl i [prøveregistret](../tools/controls.mjs).

| Ansvar | Handlinger | Kode at læse først | Hvad skal fanges? |
| --- | --- | --- | --- |
| Spilleplade | `place` | [Placering](../src/placement.js) | `overlap` lader et tårn stå oven i helten |
| Indkøb | `quote` · `buy` | [Kamp](../src/game.js) · [Opslag](../src/opslag.js) | `false-price` skjuler underskud, `second-mint` tillader endnu en mønt |
| Spilregler | `level` · `train` | [Beregning](../src/training.js) · [Træning](../src/game.js) | `wrong-level` giver forkert pris, `overcharge` trækker for meget |
| Spilregler | `target` · `cast` · `wave` | [Mål og bølger](../src/felttog.js) · [Evner](../src/evner.js) | `ice-hit`, `duplicate-cast` og `lost-royal` bryder immunitet, fælles tryk eller kongerunde |
| Kamp og genoptagelse | `restore` · `offline` | [Gemt kamp](../src/progress.js) · [Opdatering](../src/service-worker.js) | `lost-xp` nulstiller erfaring, `bad-hash` beskadiger ikonet |
| Betjening | `choice` · `guide` | [Heltebog](../src/collection.js) · [Leksikon](../src/leksikon.js) | `hidden-pick` skjuler valg, `false-tip` giver modsatrettede råd |
| Billede og lyd | `frame` · `view` · `sound` | [Udsnit](../src/framing.js) · [Ur](../src/main.js) · [Stemmer](../src/stemmer.js) | `wrong-angle`, `freeze-street` og `echo-voice` afslører forkert udsnit, pause og gentaget råb |
| Dansk tema | `guests` | [Undtagelser](../src/modtraek.js) · [Profiler](../src/svenskere.js) | `lost-immunity` fjerner en undtagelse |
| Dansk tema | `roster` · `journey` · `quiz` | [Helteregler](../src/helteregler.js) · [Stop](../src/progress.js) · [Quiz](../src/quiz.js) | `wrong-threshold`, `wrong-stop` og `repeat-bonus` viser forkert trin, mister holdets helt eller betaler dobbelt |

## Når selve løftet ændres

De to indgange læser de samme [motorregler](motor.json) og [danske regler](danmark.json). [gdd.json](gdd.json) er grundlaget for beviser. [spil.json](spil.json) tilføjer [spillerens vej](spiller.json) som en visning med den medfølgende [produktudvidelse](product-0.1.json) og dens [licens](LICENSE.md). Spillerens vej er også en låst kilde i grundmodellen. Derfor har visningen sin egen revision. Brug den til at finde hjemstedet for en ændring.

```sh
gdd perspectives gdd/spil.json
gdd view gdd/spil.json --output spil.gddview
gdd validate gdd/spil.json --profile visualization --view spil.gddview
gdd-viewer spil.gddview
```

Vælg en ny fil til hver eksport. Den valgfrie fremviser viser rejsen, komponenterne og deres data offline. En godkendt visning siger kun, at modellen kan vises.

Ved et nyt tema skal den nye ejer tage stilling til hvert løfte i [spilplanen](../docs/spilplan.md). Gem den gamle model i Git og de gamle resultater med den udgave, de gælder for. Giv projektet sin egen identitet i begge indgange og tilpas `alignment.json`. Bevar id'er for ens handlinger. Angiv udgangspunkt, begrundelse, berørte id'er og eksempler, når spilleren får et andet løfte. Læs især `contract.postconditions` og de tilsvarende numre fra nul under `annotations → gdd.pdd`.

* Ændres kun spillets implementering, så behold grafen og genkør prøverne.
* Ændres en normativ tekst eller spillerens vej, så gennemgå ændringen og opdatér dens SHA-256 i de relevante `sources`. Brug fx `sha256sum gdd/kontrakter.md`.
* Nye handlinger får en ejer, kontrakt, blokerende regel, eksempler, forbindelser, en uafhængig prøve og en modprøve. Opdatér både [kortlægningen](alignment.json) og [prøveregistret](../tools/controls.mjs). Kontrollér hvordan de berørte valg vises i det nye tema.
* Først efter gennemgangen kan `npm run gdd -- --renew` oprette [planerne](checks.json) til **den nye revision**. Kommandoen nægter at omdøbe gamle resultater eller erstatte planer på samme revision. Gennemgå ændringerne i Git. Kør `gdd wiki gdd/gdd.json --publish-navigation` og `npm run pdd`.

## Hvad fandt vi?

Den oprindelige udgave afviste korrekt en ekstra mønt i lange kampe. Opslagets prisberegning kendte ikke grænsen. To af de første elleve nye prøver fejlede. Nu spørger opslag, forhåndsvisning og køb den samme `Game.quote`. Sælger spilleren mønten, må den bygges igen.

Tidligere kunne en prøve med en falsk tekst om Vasaløberen slippe gennem alle 248 enhedsprøver. Nu tjekker browseren varsel, fjendens navn, reglen, begge priser og tilstanden efter lukning. For Kong Kanel er forskellen mere fin. Han går forbi Pølsevognen, men tager skade fra møllen uden at blive skubbet. Det prøves med både almindeligt og aktivt angreb.

Den selvstændige [øvekopi](../docs/duglygte.md) udvider samme undtagelsestabel. Prøv den også, når en regel flytter. Nummeret på en helt eller et forsvar kan være gemt på en spillers enhed. Bevar numrene ved tilføjelser, eller afprøv en migrering med en gammel kamp.

## Læs målingerne

Hver mappe under `.gdd-runs/` har sit eget udgangspunkt (`before.json`), sine egne kildefiler i `model/`, et filaftryk i `code.json` og en afsluttende vurdering i `after.json`. `calls.json` knytter hvert tilsigtet kald til en linje. `check.log`, `offline.log`, `shots/` og filerne for de enkelte handlinger viser, hvad der skete. Modprøver i browseren skriver selve fejlbeskeden i `.log.stderr`. PWA-prøven skifter mellem tre lokale udgaver og kræver en rigtig afvisning af en beskadiget fil.

`host.json` angiver, hvilke lokale målinger værten anvendte. De gælder `implementation.web`, det navngivne miljø, den valgte plan og kontrolsummerne af spil, indhold, værktøjer, prøver, afhængighedslås og kortlægning. `stale.json` viser, at en anden filsamling ikke kan bruge resultatet. Modtagne rapporter er historik. Kør selv prøverne i en betroet arbejdskopi, før du lægger resultaterne til grund for en udgivelse.

[Graphify](bestilling.md) hjælper med at finde funktioner i en ældre kodebase. En urettet graf afslører ikke sikkert, hvem der kalder hvem. [Kaldkontrollen](../tools/calls.mjs) leder i JavaScripts syntakstræ efter de 13 angivne kald, herunder navngivne importer og enkle kald på `g` eller `this`. Den kan ikke afgøre alle dynamiske kald eller alle mulige omveje. En ændring af strukturen kan kræve en ny kortlægning. Prøverne afvikler derudover virkelige spilforløb. Ingen af delene afgør, om en stemme lyder dansk, eller om en ny spiller lærer noget. Brug også [spørgsmålene til en spiller](../docs/forstaar-spilleren.md).
