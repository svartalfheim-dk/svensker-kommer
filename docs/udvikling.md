# Byg og test Svenskerne Kommer!

[Tilbage til forsiden](../README.md) · [Spilguide](spilguide.md) · [Arkitektur og kilder](#arkitektur-og-kilder) · [SolidCraft](#solidcraft) · [Testoversigt](#kontrol)

## Kør projektet

Se [idealgrafen og de to kontrolniveauer](../gdd/README.md). Kør `npm run gdd` under udviklingen. Den fulde `npm run pdd` med GDD 1.0.0 og Chromium kører også `npm run check` og tester hver aftalt fejl i en separat kopi.

Brug Node.js og npm. Kør kommandoerne fra projektets rod. Udviklingsserveren bygger igen, når fanen genindlæses.

```sh
npm ci
npm test
npm run build
npm run dev
```

Åbn [den lokale udviklingsserver](http://127.0.0.1:4180/). Startfilen i roden er en skabelon. Den færdige udgave ligger i `dist`.

Du kan åbne `dist/index.html` direkte i en browser med WebGL 2. Grafik, skrifter, 3D-modeller, lyd og [licenstekster](../LICENSE.md) er indlejret i filen. De valgfrie kildelinks til museer og andre faglige sider kræver internet.

## Udgiv webappen

Udgiv hele `dist/` over HTTPS. Sørg for, at browseren kan genvalidere `sw.js` ved hvert besøg. [Byggescriptet](../tools/build.mjs) beregner en version ud fra spillet, [service workeren](../src/service-worker.js), manifestet og ikonerne. Offlinekopien aktiveres først, når de enkelte filer har de forventede kontrolsummer. Udviklingsserveren bruger ingen service worker. Tilpas om nødvendigt ikonerne med `node tools/app-icons.mjs` inden bygning.

## Byg en APK til Android

Brug Node.js 24 eller nyere, JDK 21, Android SDK Platform 37.0 og Build Tools 36.0.0. Sæt `ANDROID_HOME` til SDK-mappen. På Linux og macOS kan du bygge fra projektets rod efter `npm ci`.

```sh
npm run android:apk
```

Kommandoen bygger `dist-android/`, kopierer filerne ind i [Capacitor-projektet](../capacitor.config.json) og kører Gradle. På Windows kan du køre `npm run android:sync` og derefter `gradlew.bat :app:assembleRelease` i mappen `android`. Til lokal udvikling kan du bruge `:app:assembleDebug` efter synkroniseringen. Den udgave har sit eget app-id med endelsen `.debug`.

Udgaven til distribution ligger i `android/app/build/outputs/apk/release/app-release-unsigned.apk`. Signér den med Androids `apksigner`. Hold keystore og adgangskode uden for projektmappen. Her peger `SK_KEYSTORE` på din keystore, og `apksigner` spørger efter adgangskoden.

```sh
apksigner sign --ks "$SK_KEYSTORE" --out Svenskerne-Kommer.apk android/app/build/outputs/apk/release/app-release-unsigned.apk
apksigner verify --verbose Svenskerne-Kommer.apk
adb install -r Svenskerne-Kommer.apk
```

Behold samme signeringsnøgle og app-id til opdateringer. Øg `versionCode` i [app/build.gradle](../android/app/build.gradle) og ret den viste version i [package.json](../package.json). Test en opdatering med en gemt runde. Kontrollér bane, bølge, opstilling, liv og guld efter genstart.

[Android-udgaven](../src/android.js) bruger den lokale WebView og WebGL 2. Den har sin egen mappe med grafik og skrifter og registrerer ingen service worker. Prøv første start i flytilstand. Placér en helt og et forsvar, start bølgen, og skift til en anden app. Kontrollér pause, tilbageknap, skærmrotation og eksport og import af en spilkopi gennem Androids filvælger. Se også efter, at selve byen er synlig under knapperne. På en Android 15-emulator gav flerdobbelt sampling af byens farve- og dybdedata en sort bane. Derfor bruger [bykortet](../src/light.js) én prøve pr. pixel på Android.

## Find rundt i koden

Kameraet tilpasses i [framing.js](../src/framing.js). [terrain.js](../src/terrain.js) aflæser højder fra byen set lodret ovenfra og holder vand og rute fri. [placement.js](../src/placement.js) kontrollerer afstanden mellem enheder og finder plads til bronzekopier. [field.js](../src/field.js) viser mulige placeringer og omsætter skærmtryk til koordinater.

Byggemenuen og dens genveje ligger i [build-menu.js](../src/build-menu.js), [ui.js](../src/ui.js) og [main.js](../src/main.js). Spilregler, baner og økonomi ligger i `src/game.js`. Heltenes og tårnenes opgraderinger ligger i `src/evner.js` og vises i `src/abilities.js`. Arkitekturen ligger i `src/buildings.js`, `src/vest.js` og `src/oest.js`, terrænet i `src/ground.js` og omgivelserne i `src/city.js`. Three.js tegner animerede figurer oven på det seneste 3D-billede af byen med samme dybdekort. Når kameraet flyttes, beregnes baggrunden, lyset og skyggerne på ny. Illustrationerne til kortene er beskrevet i [Illustrationer](../assets/Illustrationer.md). Se også [licenser for lyde, Three.js og skrifterne](../LICENSER.md).

## Bag om spillet

[Start i projektets OpenWiki](../openwiki/quickstart.md) for at følge beslutningerne fra kilder til kode og forsøg. Få overblik i [sammenligningen af seks spil](../research/spildesign.md), [de 13 danske helte og sagnfigurer](../research/helte.md) og [listen over danske vartegn](../research/steder.md). Alle 13 kan vælges. I researchnoterne er de tidlige mekanikforslag bevaret, så de kan sammenholdes med spillet. Tegningerne i spillet er kunstneriske fortolkninger.

## Arkitektur og kilder

Spillet bruger egne miniaturemodeller. Proportioner, taglinjer og placeringer er vurderet ud fra [Københavns Kommunes kort og data](https://www.kk.dk/om-kommunen/fakta-og-statistik/kort-og-data), herunder [København 3D bymodel fra 2013](https://www.opendata.dk/city-of-copenhagen/kobenhavn-3d-bymodel), Bydata, Københavns Kommune. Bygningernes DXF-filer blev brugt som målreference. Hverken de oprindelige datafiler eller referencefotos er indlejret i spillet.

- **Christiansborg** har en gennemgående port, de to buede facadepartier, kobbertag, rytterstatue, Slotskirken og tre kroner over tårnet. Se [Folketingets beskrivelse af tårnet](https://www.ft.dk/da/taarnetgl/historien), [Slotspladsen](https://commons.wikimedia.org/wiki/File:Christiansborg_Slotsplads_2.jpg) og [tårnets profil](https://commons.wikimedia.org/wiki/File:Christiansborg_Palace,_Copenhagen,_20220618_1354_7160.jpg).
- **Amalienborg** har fire palæer, ottekantet plads, rytterstatue, skilderhuse, kolonnade og kig mod Marmorkirken. Se [Aaberg Architects' Amalienborg](https://aabergarchitects.com/portfolio-items/amalienborg-the-royal-residence/) og [billeder af palæerne](https://www.burgen.de/burgen-und-schloesser/daenemark/amalienborg-slot/).
- **Kastellet** har fem bastioner, voldgrav, to broer, seks røde længer, den gule Kommandantgård og møllen med åbne trævinger. Se [Magasinet KBH's luftfotos](https://www.magasinetkbh.dk/foto/vandfly-luftfoto) og [Forsvarets side om Kommandantgården](https://www.forsvaret.dk/da/side/kastellet/kommandantgarden/).

Afstande er forkortet, og højder, farver, vinduesrytme og tagdetaljer er tilpasset spillets kamera. Veje, kanaler, broer, beplantning, huse i baggrunden og byggepladser er frit fortolket. Spillet er en fiktiv dyst med nutidige vartegn. De svenske figurer, helteevnerne og placeringen af forsvar er fri fantasi.

For de øvrige 14 baner findes kilder, spørgsmål og kameramål i [første sæt baner](../src/vest-data.js) og [andet sæt baner](../src/oest-data.js). Bygningerne er fortolket ud fra stedernes kendetegn. Storebæltsbroen og Sprogø er f.eks. komprimeret til ét spillebræt. Landets kontur bygger på [Natural Earth i 1:10 mio.](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/), som er [frigivet til fri anvendelse](https://www.naturalearthdata.com/about/terms-of-use/). Bornholm er rykket ind på kortet for at gøre plads i menuen.

Kataloget kan findes igen med `danske-data` via disse kommandoer.

```sh
danske-data katalog soeg 'bymodel' --kilde opendata --limit 120 --human
danske-data opendata hent --id 64685a65-b5e9-4119-9deb-806db0d3e8e8 --output kommune.json
```

## SolidCraft

Spiret over Christiansborg er opbygget og kontrolleret med [SolidCraft 0.62.0](https://github.com/tangency-labs/solidcraft/releases/tag/v0.62.0). Den redigerbare model er `cad/spir.sc`. CAD-modellen måler 222 × 222 × 413 mm og består af 77 geometriske legemer. De er samlet visuelt i spillets `assets/spir.glb`. Målene gælder kun spilaktivet. Ingen fysisk fremstilling er afprøvet.

`node cad/spir.mjs` gendanner og overskriver CAD-filerne og GLB-filen via `solidcraft-cli`. Det er kun nødvendigt ved ændringer i spirformen. Den almindelige bygning af spillet genbruger den inkluderede GLB-fil.

`node cad/enheder.mjs` bygger fem forsvar, de bevægelige møllevinger og ællingen. Det kræver SolidCraft ved ændringer i geometrien. Hver fil kontrolleres med `solidcraft-cli eval` for forventede ydermål, antal legemer, lukkede flader og samlet volumen før eksport. Målene er scenemodellernes lokale CAD-mål.

| Model | Mål i mm | Farvede legemer |
| --- | --- | ---: |
| Rådhusklokken | 202 × 202 × 265 | 27 |
| Den Kgl. Mønt | 196 × 196 × 258 | 31 |
| Ælling | 86 × 122 × 138 | 15 |
| Solvognen | 226 × 188 × 306 | 28 |
| Jellingstenen | 196 × 197 × 267 | 21 |
| Dybbøl Mølle | 188 × 188 × 283 | 20 |
| Vinger | 248 × 42 × 248 | 17 |

`node cad/rav.mjs` bygger ni SolidCraft-aktiver til ravdragen, heltepodiet og tårnkronerne. Vinger, hoved og hale har egne drejepunkter. Helteportrættet står stille over podiet.

`node cad/vest.mjs` og `node cad/oest.mjs` bygger hver syv bygningsdele eller hovedmodeller til de nye steder. Se [geometrioversigten](../research/geometri.md) med mål, antal legemer og redigerbare filer.

### Modeller til de lange kampe

Kør `node cad/felttog.mjs` med SolidCraft CLI og dernæst `node cad/felttog-kort.mjs` til illustrationerne. Målene gælder SolidCraft-geometrien før skalering i scenen. For de svenske figurer er det tilbehøret til de eksisterende figurer. Hvert legeme er kontrolleret for lukket geometri i SolidCraft. Filerne er lavet til skærmbrug.

| Model | Mål i mm | Lukkede legemer |
|---|---|---:|
| [Grisetåodde Fyr](../cad/grisetaaodde.sc) | 196 × 196 × 335 | 29 |
| [Pølsevognen](../cad/poelsevogn.sc) | 210 × 150 × 235 | 54 |
| [Kronkringlen](../cad/kronkringle.sc) | 204 × 182 × 295 | 27 |
| [Bagværk](../cad/bagvaerk.sc) | 32 × 14 × 17 | 4 |
| [Knækbrødsvagt](../cad/knaekbroed.sc) | 124 × 124 × 147 | 15 |
| [Krebsegæst](../cad/krebs.sc) | 144 × 96 × 165 | 10 |
| [Midsommerdanser](../cad/midsommer.sc) | 128 × 120 × 44 | 17 |
| [Vasaløber](../cad/vasalob.sc) | 94 × 159 × 207 | 8 |
| [Luciabærer](../cad/lucia.sc) | 98 × 98 × 175 | 18 |
| [Fladpakke](../cad/fladpakke.sc) | 136 × 110 × 62 | 9 |

## Kontrol

Kør `npm run check` før udgivelse. Det kører enhedsprøverne, [kontrollen af valg uden rul](spilproeve.md#kør-den-faste-kontrol) og `npm run build`. `npm run test:design` bruger Playwright og sin egen lokale side. Følg op med [spørgsmålene til prøvespilleren](spilproeve.md#faste-spørgsmål-til-alle-testere).

De følgende prøver bruger udviklingsserveren fra `npm run dev`. Se [prøver og resultater](../research/leksikon-og-missioner.md#resultater-og-begrænsninger).

- `node tools/forklaring.mjs` tester alle tolv kort med mus og berøring, pladsvalg, bagetid og opgraderinger.
- `node tools/leksikon.mjs` drejer en spilfigur, afprøver alle kapitler, søger i kortene, følger genvejene fra tårn og næste bølge og afprøver holdskift i Aarhus. Brug `WEBKIT=1` for WebKit.
- `node tools/missioner.mjs` gennemfører Bagerens sidste chance i browseren uden quizguld og prøver en mission med et gemt quizsvar bagefter. `node tools/rejse.mjs` tjekker den eksisterende Københavnerrejse.
- `node tools/quiz.mjs` tester automatisk pause og genoptagelse i oversigt og Gadeblik. `node tools/quiz-balance.mjs` sammenligner 119 par spil på Svær.


- [Regler og bølger](../src/felttog.js) styrer de lange spil. [Balancetesten](../research/felttog-proever.md) viser resultater og kommandoer. Start udviklingsserveren og kør `node tools/felttog-browser.mjs` for at teste et helt forløb til bølge 81, nederlag og genstart.
- `node tools/stemmer.mjs` afkoder de 220 replikker i Chromium og prøver synlige afspilningsknapper. Brug `WEBKIT=1` for WebKit. [Rollelisten](../research/stemmer.md) beskriver lydpakken.

- `npm test` afprøver økonomi, de tolv forsvar, de 13 helte, kanelopgaver, lyd, quizdata, ruter, byggepladser samt sejr og nederlag på hver bane.
- `node tools/pwa.mjs` afprøver installationsegnethed, en beskadiget opdatering, et versionsskift under en kamp, offlineåbning og flytning af et spil til en anden profil i Chromium. Den starter sin egen lokale server.
- `node tools/apple.mjs` tester touch, drejning, pause og genindlæsning med iPhone- og iPad-profiler i Playwright WebKit. Start udviklingsserveren først. Brug `npx playwright install webkit`, hvis browseren mangler.
- `node tools/build-menu.mjs` afprøver alle kort, priser, træk, genveje, begge måder at bygge på og automatisk pause under en bølge. Start udviklingsserveren først.
- `node tools/practice.mjs` følger markeringerne gennem hele øvebanen, tjekker hjælpeteksternes placering, åbner De tolv forsvar og vender tilbage til en igangværende bølge. Kør med udviklingsserveren. Brug eventuelt `SIZE=568x320` for en lille liggende telefon.
- `node tools/soundcheck.mjs` afprøver 41 instrument- og effektklip, lydstyrker og lytteknappen med udviklingsserveren kørende.
- `node tools/lydspor.mjs MAPPE` bruger Chromium og FFmpeg til at gemme de fire arrangementer og en kampprøve i stereo.
- `node tools/free-placement.mjs` kontrollerer placering med mus og emuleret touch, afvisning af blokeret terræn, flytning af helten, kamera og genindlæsning af 12 forsvar og en helt. Start udviklingsserveren først.
- `node tools/skills.mjs` afprøver valg, placering, flytning, træning, Ravdrage og Lysspektrum med mus og emuleret touch i Chromium. Brug udviklingsserveren og eventuelt `SHOTS=/tmp/evner` til skærmbilleder.
- `node tools/branches.mjs` sammenligner fem opgraderingsvalg på alle 17 baner og gentager Christiansborg ved seks andre tidspunkter.
- `node tools/strategies.mjs` og `node tools/strategies.mjs --sekund=16` sammenligner 225 forløb pr. tidspunkt. Se antagelserne i [spildesign](../research/spildesign.md).
- `node tools/collection.mjs` tester alle 51 quizzer, kamera, pause og bevarede stempler i Chromium mod udviklingsserveren.
- `node tools/balance.mjs` sammenligner spillemåder i simulationer. Resultaterne gælder de angivne strategier.
- Brug `npx playwright install chromium`, hvis Playwright mangler sin browser. Med udviklingsserveren kørende simulerer `node tools/campaign.mjs` alle 170 bølger i Chromium og skifter bane via resultatmenuen.
- `node tools/browser.mjs` åbner den kompilerede fil offline og afprøver mus og emuleret touch, køb, salg, opgraderinger, baneskift, pause og en bølge. Den kræver en opdateret bygning i `dist`.
- `node tools/thumbs.mjs` opdaterer de 17 billeder til banevælgeren fra udviklingsserverens 3D-visning. Kør `npm run build` bagefter.
- `node tools/expedition.mjs` spiller Rubjerg Knude Fyr med genindlæsning, musikvalg og kanelbolle, rejser via Bybogen og prøver en bronzekopi på Hammershus.
- `node tools/scenes.mjs` gemmer billeder og kontrollerer klikpunkter på alle baner. Angiv f.eks. `W=390 H=844` eller `W=844 H=390` og eventuelt `OUT` til målmappen.
- `node tools/geometry.mjs` gennemgår samtlige scripts med `solidcraft-cli eval` og kontrollerer, at kilde- og eksportfil findes.
