---
type: workflow
title: Fra SolidCraft til en afprøvet browserfil
description: Saml og afprøv spillets geometri, regler, brugerflade og lyd i browseren.
tags: [solidcraft, webgl, build, testing]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-17T01:05:23.532Z
sources:
  - id: openwiki-source-10fc9f1db7ae1085d38833ae
    resource: repo://.agents/skills/byg-tower-defense/SKILL.md
  - id: openwiki-source-cbb06d97ba6060270bf5d3dc
    resource: repo://cad/enheder.mjs
  - id: openwiki-source-3491adf3ad7fce78250a9093
    resource: repo://cad/felttog.mjs
  - id: openwiki-source-e70dfb66c6468e5b5c78305b
    resource: repo://cad/rav.mjs
  - id: openwiki-source-7ca86d9fef650a50f87808b4
    resource: repo://capacitor.config.json
  - id: openwiki-source-fadc3d1213529e2e60203732
    resource: repo://docs/design-tjekliste.md
  - id: openwiki-source-e50832b74c13bee0bb322d43
    resource: repo://docs/forstaar-spilleren.md
  - id: openwiki-source-fb36ccbec7cdfe80f8484f2d
    resource: repo://docs/opskrift.md
  - id: openwiki-source-ad737d87d329f019ded90644
    resource: repo://docs/proevning.md
  - id: openwiki-source-2afca51d9efc15c23c58bb82
    resource: repo://docs/spilplan.md
  - id: openwiki-source-5d0a1da83f89a354ca44c23f
    resource: repo://docs/spilproeve.md
  - id: openwiki-source-4fa84f3bd12b79bef52b5bb4
    resource: repo://docs/udvikling.md
  - id: openwiki-source-ba14ce8763de6c331b24dc71
    resource: repo://examples/duglygte.patch
  - id: openwiki-source-7e8465a20cf8fb0dec46d599
    resource: repo://examples/nattevagt.patch
  - id: openwiki-source-42f767c1a3898e2de8c4737e
    resource: repo://LICENSE.md
  - id: openwiki-source-e3e64164b557b7d90f59d4c9
    resource: repo://LICENSER.md
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-1ca442b5224341027c6b4637
    resource: repo://research/bloons-opslag.md
  - id: openwiki-source-2fdc06f06f2cb0073ae79101
    resource: repo://research/geometri.md
  - id: openwiki-source-4a06cca645fd77f106b3ba64
    resource: repo://research/lyd.md
  - id: openwiki-source-60c62c1b7bc8c2bdbb948fc8
    resource: repo://src/kit.js
  - id: openwiki-source-a60cbf301efb766a97d6b9f9
    resource: repo://src/light.js
  - id: openwiki-source-685cf0bb7ff861124f5cce5d
    resource: repo://src/oest.js
  - id: openwiki-source-6cf905562f7b4986bdefa699
    resource: repo://src/pieces.js
  - id: openwiki-source-fb11b2153ceb9e68041e2646
    resource: repo://src/render.js
  - id: openwiki-source-fc5213eb4c357daf822d8f61
    resource: repo://src/service-worker.js
  - id: openwiki-source-f4b9ece17b2f45ea11f3e9e3
    resource: repo://src/vest.js
  - id: openwiki-source-405f6d1366493412ba81b97d
    resource: repo://tests/practice.test.js
  - id: openwiki-source-ac5f69d150c5035873f4e722
    resource: repo://tests/progress.test.js
  - id: openwiki-source-ef01788c81069b491a6ef2b0
    resource: repo://tools/apple.mjs
  - id: openwiki-source-13cd06e6e26d2d0eb696b204
    resource: repo://tools/browser.mjs
  - id: openwiki-source-522bdb7681740c200ac9c44d
    resource: repo://tools/build-menu.mjs
  - id: openwiki-source-b8ad925ff8608957375ba38a
    resource: repo://tools/build.mjs
  - id: openwiki-source-be7bb1b64256359470c2bd3f
    resource: repo://tools/campaign.mjs
  - id: openwiki-source-dd768c0829ca393b94a7a10b
    resource: repo://tools/collection.mjs
  - id: openwiki-source-0f10d408dd629cecdfcad9d2
    resource: repo://tools/design.mjs
  - id: openwiki-source-74d41a998af602e93effa063
    resource: repo://tools/expedition.mjs
  - id: openwiki-source-2d96b7aa18352ef1f40ba5e9
    resource: repo://tools/felttog-browser.mjs
  - id: openwiki-source-4065ffeb0908a3476508c857
    resource: repo://tools/field-helper.mjs
  - id: openwiki-source-09326379470a3449a6f41aaf
    resource: repo://tools/forklaring.mjs
  - id: openwiki-source-077d4d7195a7846a799bd0cd
    resource: repo://tools/free-placement.mjs
  - id: openwiki-source-1efcfb0a3db77f4de98f5382
    resource: repo://tools/geometry.mjs
  - id: openwiki-source-fe80f7af0935c1aec06cc2c8
    resource: repo://tools/leksikon.mjs
  - id: openwiki-source-2a1353e915e65b85f7fadd4e
    resource: repo://tools/lydspor.mjs
  - id: openwiki-source-476977198447a8575ce6ffc0
    resource: repo://tools/missioner.mjs
  - id: openwiki-source-f9cda9b7f7cf13be53f3bf58
    resource: repo://tools/optog-browser.mjs
  - id: openwiki-source-70b80597e7ae94b8739f10ed
    resource: repo://tools/pdd.mjs
  - id: openwiki-source-c49672d6172a61529c9775d7
    resource: repo://tools/practice.mjs
  - id: openwiki-source-d2dd4476d6c710a7f63a7a9a
    resource: repo://tools/pwa.mjs
  - id: openwiki-source-5e4ade7c5fbce05a0b9b77f6
    resource: repo://tools/quiz-balance.mjs
  - id: openwiki-source-bbec25c7e272162253fb16b9
    resource: repo://tools/scenes.mjs
  - id: openwiki-source-da38d7a15473edf5bbb0a3db
    resource: repo://tools/skills.mjs
  - id: openwiki-source-b84498e76fda2eb9dea2d981
    resource: repo://tools/soundcheck.mjs
  - id: openwiki-source-3ea3d9546045e3fba68bdd0e
    resource: repo://tools/spilkopi.mjs
  - id: openwiki-source-befde9ab9e00284521b2781d
    resource: repo://tools/stemmer.mjs
generated: { by: "codex", at: "2026-12-17T01:05:23.532Z" }
---

# Fra SolidCraft til en afprøvet browserfil

## Byg og kør

Fra projektets rod med Node.js og npm kan man køre følgende.

```sh
npm ci
npm test
npm run build
node tools/browser.mjs
```

Installér først Playwrights Chromium med `npx playwright install chromium`, hvis browseren mangler. [Byggescriptet](../../tools/build.mjs) bruger esbuild med `src/main.js` som indgang. JavaScript, stilark, licenser, skrifter, billeder, WAV-lyde og GLB-data kommer i samme HTML-fil. Åbn `dist/index.html` direkte i en browser med WebGL 2. Den lille fil i projektroden er en skabelon.

[MIT-licensen](../../LICENSE.md) og [tredjepartslicenserne](../../LICENSER.md) følger med i HTML-filen under `id="licenses"`. Se [udviklingsvejledningen](../../docs/udvikling.md) for valg af værktøjer, bygningskilder og prøver.

## Byg et helt nyt spil med en agent

Begynd med [de valg, der formede spillet](../../docs/spillets-valg.md) og [agentvejledningen](../../.agents/skills/byg-tower-defense/SKILL.md). Prøv først selv at flytte en helt til fri jord, læse et bølgevarsel og se kampen fortsætte fra gaden. Åbn også en helts fire replikker i leksikonet.

Brug `node tools/spilkopi.mjs ../nyt-spil` i en klon, når du vil tage hele spillet med til en ny mappe. Følg [opskriften](../../docs/opskrift.md#begynd-på-dit-eget-spil) og skriv i [spilplanen](../../docs/spilplan.md), hvad der skal bevares, tilpasses og udgå. En kort mission kan afprøve et modtræk. Prøv også en finale, et nederlag, en genåbning og [lyden i en tæt bølge](lyd.md) i det nye spil.

Brug [tjeklisterne for spillerens valg](../../docs/forstaar-spilleren.md) i det nye tema. Skriv i spilplanen, hvad en læser skal kunne forudsige inden køb, og hvor man kan slå reglen op igen. Aflever observationer om læserens forståelse særskilt fra resultaterne af de automatiske prøver. Skriv »uprøvet«, hvis en ny læser endnu ikke har deltaget.

Tegn en tur gennem spillet med [skærmkort og designtjekliste](design-tjekliste.md). Tag fx en fjende fra næste bølge og følg den gennem opslag og valg af forsvar. Prøv den samme tur på en tablet og en lav telefon. Brug [skemaet til en ny skærm](../../docs/design-tjekliste.md#kopiér-til-en-ny-skærm-eller-et-nyt-tema) til at fastholde indgang, pris, retur og observationer.

## Prøv et nyt forsvar i en selvstændig kopi

Kør `node tools/spilkopi.mjs ../oevespil --eksempel` fra en klon og fortsæt med `npm ci`, `npm test` og `npm run dev` i den nye mappe. [Kopieringsværktøjet](../../tools/spilkopi.mjs) tager den seneste commit, udelader projektets udgivelsesopsætning og opretter et separat Git-repo. Uden `--eksempel` begynder du med originalens tolv forsvar. Giv et nyt spil [egne gemmenøgler og app-id](../../docs/proevning.md#giv-spillet-sin-egen-identitet).

I øvekopien afprøver `node tools/duglygte.mjs` det trettende forsvar og dets aktive evne. `node tools/nattevagt.mjs` genåbner en kort mission og spiller videre på banens terræn. Se [målvalg og grafik](../../docs/duglygte.md) og [to forsøg med forskellig opgradering](../../docs/nattevagt.md).

## Udgiv webappen

Læg hele `dist` på samme HTTPS-adresse, og lad browseren genvalidere `sw.js`. [Manifestet](../../public/manifest.webmanifest) tillader begge skærmretninger. Spillets skjold bruges som ikon. [Byggescriptet](../../tools/build.mjs) beregner versionen ud fra spillet, ikonerne, manifestet og [service workeren](../../src/service-worker.js). En manglende eller beskadiget fil får installationen til at stoppe, så den gamle offlinekopi stadig virker. En ny version overtager efter kontrol af alle filerne. Spillet i den åbne fane kører videre, indtil spilleren selv åbner den nye version.

[Appmenuen](../../src/pwa.js) viser, om spillet er klar til offlinebrug, og om der er en opdatering. [Gemte spil](../../src/saves.js) kan flyttes mellem profiler med fil eller kode. En kontrolsum afviser beskadigede kopier. Kontrollér både annullering, bekræftelse og det gendannede spil efter genindlæsning.

## Byg en APK til Android

Kør `npm run android:apk` fra projektets rod på Linux eller macOS. [Byggescriptet](../../tools/build.mjs) lægger spillet og licenserne i `dist-android/`. [Capacitor](../../capacitor.config.json) kopierer filerne ind i Android-projektet, hvorefter Gradle bygger en usigneret APK. Følg [vejledningen til signering](../../docs/udvikling.md#byg-en-apk-til-android). Ved en opdatering skal du beholde app-id og signeringsnøgle, hæve `versionCode` og kontrollere en gemt kamp efter genstart.

Kontrollér, at byen er synlig, når du starter en kamp og drejer skærmen. [Byens faste lag](../../src/light.js) tegnes uden multisampling på Android, da enkelte grafikdrivere ellers kan levere et sort billede. [Skyggekortet](../../src/render.js) er 2048 × 2048 i appen og 3072 × 3072 i browseren.

## Fra form til scene

[SolidCraft-scriptet](../../cad/enheder.mjs) beskriver de farvede legemer i Rådhusklokken, Den Kgl. Mønt, Solvognen, Jellingstenen, Dybbøl Mølle, det separate vingesæt og ællingen. Kommandoen `node cad/enheder.mjs` overskriver deres genererede filer. Før eksport undersøger `solidcraft-cli eval` ydermål, antal legemer, eventuelle åbne legemer og summen af volumenerne. Rådhusklokken består af 27 legemer, Den Kgl. Mønt af 31 og ællingen af 15. Spiret på Christiansborg har et [særskilt script](../../cad/spir.mjs). De inkluderede eksportfiler er tilstrækkelige ved almindelige ændringer i spillet.

[Vestserien](../../cad/vest.mjs) og [østserien](../../cad/oest.mjs) leverer hver syv former til de nye steder. [Ravdragen, podiet og kronerne](../../cad/rav.mjs) tilføjer ni modeller. Hoved, vinger og hale følger deres egne akser under flyvningen. [Tabellen over geometri](../../research/geometri.md) knytter 31 kildefiler til mål og i alt 587 legemer. Kør `node tools/geometry.mjs` med SolidCraft CLI for at gentage gennemgangen.

Geometrien er kontrolleret til visning i en miniatureverden. De farvede legemer kan overlappe, og den samlede volumen er en sum på tværs af dem. Ingen fysisk model er afprøvet.

[Den fælles indlæser](../../src/kit.js) omdanner de malede GLB-dele til genbrugelig geometri med farve pr. toppunkt. [Spilfigurerne](../../src/pieces.js) og de to nye grupper af baner deler metoden. Møllevingerne får deres egen rotationsakse. Byens lys og dybde ligger i en separat [gengivelse af den faste scene](../../src/light.js). Kameraet får den genberegnet ved en ny vinkel. De høje sokler følger deres enhed i [det bevægelige lag](../../src/render.js), så et tomt tag står frit. [Bybogen](../danmark/bybogen.md) bruger dette til at skifte til en belægning uden pile og skjule enheder og tagpladser. Undersøg begge visninger ved ændringer i tagene, især hvis et flag eller en sokkel kommer foran detaljen.

Med udviklingsserveren kørende kan du bruge `node tools/optog-browser.mjs` til at afprøve rejsevalg, veteranbonus, genforsøg og kongens fikavarsel i Chromium.

[SolidCraft-modellerne til de lange kampe](../../cad/felttog.mjs) omfatter tre forsvar, bagværk og tilbehør til de seks nye figurer. Se [mål og lukkede legemer](../../docs/udvikling.md#modeller-til-de-lange-kampe).

## Prøv leksikonet, missionerne og kampquizzen

Start udviklingsserveren og kør `node tools/leksikon.mjs`, `node tools/missioner.mjs` og `node tools/quiz.mjs`. De prøver opslag fra en kamp, holdskift, bagerens tre bølger og quiz midt i Gadeblik. Se også [balancetesten med 119 par spil](../../research/leksikon-og-missioner.md#resultater-og-begrænsninger).

[Prøven af leksikonet](../../tools/leksikon.mjs) søger på “løber”, bladrer mellem de to fund og kontrollerer fokus og rulleposition efter et opslag i spillereglerne. [Stemmeprøven](../../tools/stemmer.mjs) kontrollerer de fire replikker på heltekortet og i leksikonet. Den kontrollerer også, at den forrige helt bliver stille, når du bladrer.

Følg [Kronkringlen fra byggekort til opslag](spillerens-valg.md). Mens udviklingsserveren kører, afprøver `node tools/forklaring.mjs` alle tolv kort med mus og simuleret berøring, kontrollerer guldet under læsning og følger bageren frem til valget på niveau 3. Brug [prøven med teksten alene](../../docs/forstaar-spilleren.md#prøv-teksten-alene) til at undersøge, om en ny spiller forstår ventetiden.

## Tjek valg uden rul

Kør `npm run check` før udgivelse. Den kontrollerer først [idealgrafen](idealgraf.md) og kører så regelprøverne, [designprøven](../../tools/design.mjs) og bygger til sidst spilfilen. `npm run test:design` kan også køres alene med Playwrights Chromium. Den behøver ingen udviklingsserver.

Når en regel ændres, kan du køre `npm run pdd` med GDD og Chromium. Den afprøver også opdatering af den installerbare webapp og de aftalte fejl i en separat kopi, før GDD vurderer målingerne.

Lad helten stå på sidste side, drej skærmen og se efter navnet på valgknappen. Designprøven måler synlighed og dækning inden tryk i otte skærmstørrelser. Et almindeligt automatisk klik kan selv rulle hen til en skjult knap. [Prøv samme valg selv](../../docs/spilproeve.md#tjek-ved-hver-ændring) og brug de [faste spørgsmål](../../docs/spilproeve.md#faste-spørgsmål-til-alle-testere) til at undersøge, hvad spilleren forventer.

[Navnesøgningerne](../../research/bloons-opslag.md#gentag-alle-navnesøgninger) tager udgangspunkt i kapitlet Svenskere. Første fund skal have korrekt kapitel, ejer og navn. Slå fx Lysspektrum og Ravdrage op og læs, hvad det koster at få dem i spil.

## Vælg den relevante prøve

| Ændring | Kommando | Hvad undersøges? |
| --- | --- | --- |
| Valg uden rul og opslag på navn | `npm run test:design` | Synlighed før tryk, skift mellem skærme, søgning og vej tilbage |
| Regler, quizdata eller målvalg | `npm test` | Tilstandsskift, indtjening, ruter, effekt og slutning på alle 17 baner |
| Tal for styrke og økonomi | `node tools/strategies.mjs --sekund=16` | [Faste indkøbsplaner og starttidspunkter](../spil/strategi.md) |
| Helten på banen | `node tools/skills.mjs` | Placering, flytning, træning, Lysspektrum og Ravdrage med normal økonomi på Christiansborg |
| Faste og aktive tårne | `node tools/branches.mjs` | Fem strategier på alle 17 steder og seks ekstra tidspunkter på Christiansborg |
| Øvebane | `node tools/practice.mjs` | Følg alle markeringer, aktivér begge evner og vend tilbage til en afbrudt kamp. `SIZE=568x320` vælger en lille telefon. |
| Hele Svær | `node tools/felttog-browser.mjs` | 80 bølger på Christiansborg, fortsættelse i frit spil, nederlag og nyt forsøg |
| Stemmer | `node tools/stemmer.mjs` | Afkodning af 220 klip, eksempler og lydstyrke nul |
| Byggemenu | `node tools/build-menu.mjs` | Træk og tryk på mobil, valg med tastatur, alle tolv priser, terræn, tagpladser, køb i kamp og opgradering med stillestående fjender og uændret tid på evner |
| Webapp og gemte spil | `node tools/pwa.mjs` | Egen testserver med tre udgaver, fejl i et ikon, ny version under kampen, offlineåbning og flytning til en anden profil |
| iPhone og iPad | `node tools/apple.mjs` | Touch, skift mellem højformat og bredformat, pause og genindlæsning i Playwright WebKit |
| Knapper eller offlinefil | `node tools/browser.mjs` | Filåbning uden net, køb, salg, quiz, heltevalg og en bølge med mus og emuleret touch |
| Bybogen | `node tools/collection.mjs` | Placering af fokus, alle 51 svar, pause, gendannet kamera og stempler ved genindlæsning |
| Bane eller sejrsmenu | `node tools/campaign.mjs` | Alle 170 korte kampagnebølger med forsvar på frie flader eller høje pladser og skift via resultatmenuen |
| Genoptagelse og opgaver | `node tools/expedition.mjs` | Saldo, gemt opstilling, lydvalg, kanelbolle på Rubjerg og bronzekopi på Hammershus |
| Kamera og plads | `node tools/scenes.mjs` | Skærmbilleder, frit terræn og høje pladser i byggetilstand |
| Fri placering | `node tools/free-placement.mjs` | Træk på telefon, byggeri efter zoom og drejning, overlap, helteflytning, tagkøb og salg samt genindlæsning af 12 forsvar |
| [Musik og signaler](lyd.md) | `node --test tests/audio.test.js` | Klangvalg, kapacitet, scener og lydkontakter |
| Lyd i browseren | `node tools/soundcheck.mjs` | Lydklip, pauser, lytteknap, lydstyrker og bevarede valg med mus og emuleret touch |
| Prøvelytning | `node tools/lydspor.mjs MAPPE` | Fire musikstykker og ét kampeksempel gemmes som WAV med Chromium og FFmpeg |

Prøverne af iPhone og iPad, øvebanen, fri placering, byggemenuen, lydprøven i browseren, helteprøven, Bybogen, kampagneprøven, genoptagelse og skærmbilleder bruger `npm run dev` i en anden terminal. Den server lytter lokalt på port 4180. Ved ændret arkitektur kan `node tools/thumbs.mjs` opdatere billederne til banevælgeren. Byg offlinefilen igen efter ændringen. De automatiske prøver måler ikke oplevelsen på en fysisk telefon eller spillerens udbytte af historierne.
