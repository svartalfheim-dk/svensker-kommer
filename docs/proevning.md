# Test, justér og udgiv dit spil

[Opskriften](opskrift.md) · [Seks sammenhængende spilprøver](design-tjekliste.md#spil-hele-vejen-igennem) · [Bredformat og automatisk rul](bredformat.md#hvad-kunne-man-se-uden-at-rulle) · [Eksempel med målinger](nattevagt.md) · [Øvrige udviklingskommandoer](udvikling.md#kontrol)

Et mål for den første version kan være, at en ny spiller kan vinde med et blandet hold, forklare et nederlag med ét bestemt tårn og prøve igen med et andet køb. Det gør det muligt at afprøve en påstand som *“her er det altid bedst bare at opgradere”*.

**Før du ændrer balancen**, bed en prøvespiller vise sit første valg og forklare virkningen. Måske lå det afgørende modtræk uden for skærmen. [Gentag prøven uden rul](spilproeve.md) efter ændringen, og kør `npm run check` før udgivelse.

## Begynd med det mindste forsøg

Dette lille program spiller en bølge uden grafik med helten og to forsvar. Kør det fra projektets rod. De faste numre er pejlemærker på Christiansborg. Den normale spiller vælger selv en flade med plads nok til sin enhed. Brug `site` og `locate` til frie placeringer. [Prøv også med terrænet indlæst i browseren](spillets-valg.md#fri-placering-af-helte-og-tårne). Uden scenen kan prøven fx bygge et sted, hvor en facade ville have spærret for trykket.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {Game} from './src/game.js'

for(const types of [[0,0],[0,2]]){
  let shots=0
  const g=new Game(0,name=>{if(name==='shot')shots++},'quick')
  assert.ok(g.placeHero(2))
  assert.ok(g.build(0,types[0])&&g.build(1,types[1]))
  g.start()
  for(let i=0;i<60*120&&g.state==='running';i++)g.tick(1/60)
  assert.notEqual(g.state,'running','Bølgen er stadig i gang efter 120 sekunder')
  console.log({types,shots,state:g.state,wave:g.wave,lives:g.lives,coins:g.coins})
}
JS
```

I udgangspunktet går begge hold videre til bølge 2 med 20 liv og 36 angreb. De har henholdsvis 311 og 286 guld tilbage. Sammenlign antal angreb, guld og liv. `shots` tæller angrebshændelser, også når ét angreb rammer en hel flok. Holdene koster forskelligt. Sammenlign også den ubrugte saldo, før du erklærer en vinder.

Til en ny regel er det nyttigt at starte med et lille kontrolleret eksempel. Stil kendte mål inden for og uden for en cirkel. Gem deres livspoint og positioner før et enkelt kald til `strike`. Kontrollér både værdierne bagefter og de mål, der sendes i `shot`. [Eksempler med fyr, pølser og bagning](../tests/nye-forsvar.test.js) og [Duglygtens fire test](../examples/duglygte.patch) viser teknikken.

## Indstil sværhedsgraden

[Spiltyperne](../src/felttog.js) har følgende udgangspunkt. Faktorerne gælder, før banens egen skalering og væksten mellem bølgerne. Hurtig har en særskilt formel i `arrivalStats`.

| Spil | Bølger | Liv | Guld | Grundfaktor for livspoint | Grundfaktor for fart |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hurtig | 10 | 20 | 350 | 1 | 1 |
| Let | 40 | 20 | 400 | 0,73 | 1 |
| Mellem | 60 | 12 | 350 | 1 | 1,06 |
| Svær | 80 | 8 | 300 | 1,07 | 1,105 |

Rækkevidden følger tårn, niveau og tag i alle fire. I de lange spil kommer der nye immuniteter, særlige formationer, spurter og beskyttede fortropper. En konge, der slipper igennem på den sidste almindelige lange bølge, koster alle resterende liv. `continueEndless` lader vinderen fortsætte med stigende pres.

| Når du ser … | Prøv først én ændring | Tjek bagefter |
| --- | --- | --- |
| Alt afgøres ved første sving | Skift tidspunktet for anden gruppe i `longPlan` eller `missionPlan`. | Er den anden gode placering blevet nyttig? |
| Samme billige tårn vinder alt | Indfør en sjælden gæst, der kræver et nyt svar. Varsl den i god tid. | Kan spilleren betale for mindst ét alternativ? Kan helten hjælpe? |
| Kun én bane er for svær | Mål vejens længde og brugbare flader. Justér først lokal `factor`, ruten eller en placering. | Tjek om `routeFactor` også ændrer den på de lange spil. |
| Spillet bliver trivielt efter mange bølger | Sammenlign indtægt og købekraft. Se `longBonus`, dusører og Den Kgl. Mønt. | Et hold uden økonomitårn skal stadig kunne følge med. |
| Man taber uden at forstå hvorfor | Se `g.leaks`, `lastCover` og sidste bølges modtræk. Forbedr varslet og silhuetten. | Lad en anden spiller forklare tabet før næste forsøg. |

**Regn før du justerer.** En grov øvre grænse for skade pr. sekund er `grundskade × mål pr. angreb / interval`. Det forudsætter fuld dækning og ingen spildte træf. Forventet tid i en cirkel er den dækkede vejlængde divideret med fart. På et hårnålesving kan samme placering dække to vejstykker. Derfor kan en lille ændring af radius være vigtigere end en større ændring af skade.

Guld fra et køb eller en opgradering skal sammenlignes med guld ved næste mulighed for at købe. Mellem to hurtige bølger er standardbonussen `55 + 8 × næste bølgenummer`. I en lang kamp er den `max(41, 94 − 2 × næste bølgenummer)`. Den Kgl. Mønt udbetaler kun efter en hel bølge og har særregler for lange spil. Nogle rejser bruger faste stopbonusser. Se [afregningen i Game](../src/game.js) og [missionerne](../src/missioner.js).

### Mål flere spil

Kør `node tools/balance.mjs` til en hurtig sammenligning på de første tre baner. Ved ændringer af terræn eller sværhedsgrader kan du også bruge [felttog.mjs](../tools/felttog.mjs). Start udviklingsserveren på 4180, installér Chromium, og kør fx følgende i en anden terminal.

```sh
node tools/felttog.mjs easy vagt,blandet 0,1,2
node tools/felttog.mjs hard vagt,blandet,aktiv 0,1,2
FRIT=1 node tools/felttog.mjs hard aktiv 0
```

Første kørsel henter felter fra udviklingsserveren og gemmer dem i `.tur-felter.json`. Flyt den lokale cache til et ledigt backupnavn før en ny måling, hvis du har ændret terræn, kamera, placering eller rækkefølge af baner. Et nyt tårn indgår først i et simuleret hold, når du tilføjer det i `decks` eller giver `play` en `order`. Navnet `lygte` i det oprindelige værktøj er Grisetåodde Fyr, id 9.

Sammenlign samme bane, strategi, helt, timing og startbudget. Notér bølgen ved nederlag, første tabte liv, overskud, gennemførselstid og køb. Lad et forsøg med uændret kode være reference. Se [førmålingen](../research/balance-foer.md) og [seks justeringer på 17 baner](../research/felttog-proever.md). Simulationerne siger noget om netop de valgte strategier. Gennemspil altid mindst én kamp med mus eller berøring.

## Hvilke prøver skal jeg køre?

Ved ændringer i kort og hjælp skal du både sammenholde teksten med reglerne og [prøve den på en ny læser](forstaar-spilleren.md#prøv-teksten-alene). [Prøveskemaet](forstaar-spilleren.md#skriv-hvad-du-fandt) holder styr på, hvad der stadig mangler at blive prøvet.

Kør `npm ci` i et nyt projekt, `npm test` og `npm run build`. Brug `npx playwright install chromium` til browserprøver, eventuelt også `npx playwright install webkit`.

| Ændring | Regler uden grafik | Prøve i browseren |
| --- | --- | --- |
| Kort, opslag og retur | `node --test tests/forklaring.test.js tests/leksikon.test.js tests/nye-forsvar.test.js` | `node tools/forklaring.mjs`, `node tools/leksikon.mjs` og `node tools/build-menu.mjs` |
| Tårn eller helt | `node --test tests/evner.test.js tests/nye-forsvar.test.js tests/forklaring.test.js` | `node tools/build-menu.mjs`, `node tools/forklaring.mjs` og `node tools/skills.mjs` |
| Bane eller kamera | `node --test tests/placement.test.js tests/framing.test.js tests/touch.test.js` | `node tools/scenes.mjs 0 3` for bane 0 og 3, `node tools/free-placement.mjs` for Aarhus og `node tools/gade.mjs` |
| Bølger eller gæster | `node --test tests/procession.test.js tests/felttog.test.js tests/wave-guide.test.js` | `node tools/felttog-browser.mjs` og `node tools/leksikon.mjs` |
| Mission eller quiz | `node --test tests/missioner.test.js tests/quiz.test.js tests/leksikon.test.js` | `node tools/missioner.mjs`, `node tools/quiz.mjs` og `node tools/rejse.mjs` |
| Lyd og replikker | `node --test tests/audio.test.js tests/stemmer.test.js tests/replikker.test.js` | `node tools/soundcheck.mjs`, `node tools/stemmer.mjs` og `WEBKIT=1 node tools/stemmer.mjs` |
| Gemte spil og udgivelse | `node --test tests/progress.test.js tests/saves.test.js` | `node tools/browser.mjs` og `node tools/pwa.mjs` |

Mange scripts forventer præcis `http://127.0.0.1:4180/`. Sørg for, at det er den rigtige kopi, der kører dér. `window.app` findes kun på udviklingsserveren. [browser.mjs](../tools/browser.mjs) åbner den byggede `dist/index.html` offline, og [pwa.mjs](../tools/pwa.mjs) starter sin egen server. Flere prøver er skrevet til bestemte danske navne, kort og startbeløb. Når temaet ændres, opdatér forventningerne, så de stadig opdager en manglende funktion.

**Kør to forskellige lydprøver.** `soundcheck` kontrollerer bl.a. musik, effekter, lydstyrker og gemte valg. `stemmer` afkoder klippene og prøver også afspilning i menuerne. Lyt bagefter til en helts fire replikker sammen med portrættet og i kamp. Bedøm udtale, timing, alder og klang. Hold en svensk taleboble op mod en helteevne ved 3×. Se [lytteprøven](../research/stemmer.md#fra-manuskript-til-fire-klip).

**Afprøv på en lille skærm.** Køb med en finger, afbryd en placering, læs det sidste kort, drej skærmen med menuen åben, og følg en gæst i Gadeblik. Tiden skal stå stille under inspektion og quiz og gå videre i Gadeblik. Luk et dybt opslag i leksikonet, og se om du kommer tilbage til samme sted. Prøv uden lyd, med høretelefoner og med lavt batteri. En simuleret touchskærm kan afsløre overlap. Brug også en fysisk telefon, når du vurderer varme, respons og læsbarhed.

## Bevar spillerens fremskridt

Spillet gemmer lokalt. En genåbning midt i en bølge går tilbage til opstillingen ved bølgens start. Der er særskilt håndtering af quizsvar, forsøg igen og rejser. Et bølgeskift er derfor et godt tidspunkt at rydde midlertidige effekter.

1. Find mærkningen i [progress.js](../src/progress.js). `roundState` gemmer blandt andet `name`, `wave`, `pads` og eventuelle frie `sites`. `validRound` validerer navnet på banen, faste pladser, helten og de tilladte tårnfelter. `loadRound` gendanner og beregner afledte værdier.
2. En permanent ny tårnegenskab skal med i `roundState`, `validTower` og `loadRound` med en sikker standard for gamle spil. Kontrollér også `before`, midlertidige kopier, ledige felter og genstart. En værdi, der altid nulstilles ved start som bagerens bakke, kan ofte genskabes.
3. Bevar numre og rækkefølge for eksisterende baner, pladser, helte, tårne og quizkort. Skift visningsrækkefølgen separat. Ved omdøbning af en bane kræver `data.name===map.name` en bevidst oversættelse af det gamle navn ved indlæsning.
4. Ved flere baner, skriv en prøve med en ældre eksport. Efter kontrol af format og sum kan en kendt tidligere profil udvides i hukommelsen med `null` til nye runder og `0` til nye stjerner og rekorder. Validér derefter hele kopien, før noget overskrives. Lav også prøver med ukendt version, beskadiget kode og en fuld lagerplads.
5. [saves.js](../src/saves.js) samler profiler, rejser og indstillinger. Test eksport → import til tom profil → genoptagelse → eksport. Genindlæs en quiz efter et korrekt svar og bekræft, at gevinsten stadig kun er udbetalt én gang.

## Giv spillet sin egen identitet

Dette gælder et **selvstændigt nyt spil**. Behold den eksisterende identitet og migrér data ved en normal opdatering af originalen. [Kopieringsværktøjet](../tools/spilkopi.mjs) adskiller mapper og Git. Følgende oplysninger ligger stadig i kildefilerne.

| Område | Gennemgå i det nye projekt |
| --- | --- |
| Navn og visning | `package.json`, låsefil, `index.html`, [manifestet](../public/manifest.webmanifest), `public/icons/`, spillets tekster og [byggekommandoen](../tools/build.mjs). |
| Lokalt lager | Giv nøgler, der begynder med `sk-` og `kbh-`, en egen navnerække. Tjek alle læsninger, skrivninger og nulstillinger i bl.a. `progress.js`, `main.js`, `saves.js`, `coach.js`, `collection.js` og `audio.js`. To forskellige URL-stier på samme domæne kan dele lager. |
| Eksport | Skift `SK1.`, validering, hjælpetekst og filnavn i `saves.js`, [GameCopies.java](../android/app/src/main/java/dk/svartalfheim/svenskernekommer/GameCopies.java) og relevante tests. Prøv at afvise en kopi fra et andet spil med en forståelig fejl. |
| Webapp | Brug eget værtsnavn eller egen sti. Tjek `id`, `scope`, `start_url` og ikonstier. Giv `prefix` i [service-worker.js](../src/service-worker.js) et unikt navn, så oprydning ikke rammer et andet spil. Bevar sammenhængen med [pwa.js](../src/pwa.js). |
| Android | Vælg et unikt app-id i [Capacitor](../capacitor.config.json), `namespace` og `applicationId` i [Gradle](../android/app/build.gradle). Tilpas Java-pakker og filstier, manifest, `res/values/strings.xml`, ikon, versionsnumre og signering. Prøv begge apps side om side. |
| Projekt | Skriv din egen README og gennemgå mål, kilder, licenser og afbildninger. Bevar relevante meddelelser i [LICENSE.md](../LICENSE.md) og [LICENSER.md](../LICENSER.md). Den medfølgende wiki beskriver udgangspunktet. Opdatér den i det nye projekt eller henvis til originalen. |

## Byg det, du vil dele

- **Browser.** `npm run build` skriver `dist/`. Åbn først den byggede HTML-fil offline. Udgiv hele mappen over HTTPS, hvis du også vil have installation og offlinecache. Spillet skal kunne startes direkte i browseren.
- **PWA.** Afprøv en opdatering mens en kamp er i gang, sluk forbindelsen, og genåbn. Tjek at et versionsskift ikke mister kampens opstilling. Udviklingsserveren er ikke en udgivelsesprøve.
- **Android.** `npm run android:sync` bygger en særskilt pakke til WebView. `npm run android:apk` bygger en usigneret release. Følg [Android-vejledningen](udvikling.md#byg-en-apk-til-android) for SDK, signering og lokal installation. Hold nøgler og adgangskoder ude af repoet.
- **Aflevering.** Angiv både hvordan man spiller og hvordan man bygger. Gem et skærmbillede fra en rigtig kamp, en reproducerbar test, et kendt nederlag, et resultat efter justering og eventuelle rester fra referencen.

### Hvis Android-bygningen fejler på Linux med ARM64

På vores ARM64-maskine kunne Gradle ikke starte den medfølgende x86-64-udgave af AAPT2. Fejlloggen nævnte `ld-linux-x86-64.so.2`. Vi brugte maskinens QEMU med `QEMU_LD_PREFIX` sat til roden af et lokalt x86-64-miljø med de nødvendige biblioteker. Kontrollér først, at den valgte SDK-versions `aapt2 version` kan starte, og kør så `npm run android:apk` i samme miljø. Det ældre systemprogram på testmaskinen kunne starte, men kunne ikke læse ressourcerne fra Android 37.0. Dette ekstra trin gælder kun et miljø med den fejl.

## Hold øvelserne brugbare

Når originalen ændrer sig, så prøv `node tools/spilkopi.mjs ../ny-proeve --eksempel` fra den opdaterede commit. Hvis en patch ikke passer, sammenlign dens funktionsnavne med de aktuelle filer. Genskab ændringerne i en øvekopi og gem først forskellen for tårnet og derefter forskellen for missionen som to separate patches. Gentag begge øvelser fra en helt frisk kopi.

[Tilbage til opskriften](opskrift.md)
