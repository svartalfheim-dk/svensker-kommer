# Københavns Forsvar

I København er der blågule besøg over broen. Kan garderne holde stand, inden Kong Kanel når frem?

Åbn **`dist/index.html`** direkte i en browser med WebGL 2. Den samme fil kan ligge på en almindelig webserver. Spillet indeholder al grafik, alle skrifter, 3D-modellen og lyden. Det kræver ingen serverforbindelse under spillet. Brug gerne en stor skærm eller vend telefonen på langs.

## Din første bølge

1. Tryk på skjoldet øverst til venstre for at skifte mellem Christiansborg, Amalienborg og Kastellet. Alle tre baner er åbne fra start.
2. Vælg et forsvar, og tryk på et plus. Du kan også vælge pladsen først. Et forsvar på en tagplads får 25 % længere rækkevidde.
3. Ved Christiansborg kan du åbne med en kanon i det første sving efter broen og en garder på venstre slotsfløj. Du har stadig råd til et frosttårn.
4. Tryk **Start bølge**. Brug **Kongens kald**, når mange svenskere er i nærheden af dine forsvar. Du får dobbelt angrebstempo i seks spilsekunder én gang pr. bølge.
5. Klik på en bygget enhed for at forbedre den op til niveau 3 eller sælge den for 75 % af det investerede guld, rundet ned. Du kan også bygge undervejs i bølgen.
6. Forsvar byen i ti bølger. Du får tre stjerner ved 20 liv, to ved 10–19 og én ved 1–9. Tryk på bølgetælleren for at se, hvem der kommer, og hvor mange liv de koster.

Du kan fortsætte et igangværende spil, mens du skifter bane i samme fane. Genindlæsning eller lukning nulstiller runderne. Browseren gemmer stjernerekorder og lydvalg lokalt, hvis den tillader lokal lagring.

| Forsvar | Guld | Særlig styrke |
| --- | ---: | --- |
| Garder | 75 | Hurtige skud mod den forreste svensker i området |
| Kanon | 125 | Rammer grupper, når de kommer tæt sammen |
| Frosttårn | 100 | Sænker fjenderne, så de andre forsvar får mere tid |
| Lynspir | 175 | Sender lyn videre mellem flere fjender |

## Betjening

| Handling | Mus, tastatur og berøring |
| --- | --- |
| Vælg forsvar | Tryk på kortet eller brug 1–4 |
| Næste bølge eller Kongens kald | Rød eller blå knap, eller mellemrum |
| Skift mellem 1×, 2× og 3× | Tempoknap eller F |
| Flyt byen | Træk i baggrunden eller brug piletaster |
| Zoom | Hjul, to fingre, plus eller minus |
| Drej og vip kameraet | Træk med højre museknap, eller hold Skift nede, mens du trækker |
| Gå tilbage til startvinklen | Sigtekorn eller 0 |
| Lyd og pause | M og P. Escape annullerer et valg eller åbner pausen |

## Arkitektur og kilder

Spillet bruger egne miniaturemodeller. Proportioner, taglinjer og placeringer er vurderet ud fra [Københavns Kommunes kort og data](https://www.kk.dk/om-kommunen/fakta-og-statistik/kort-og-data), herunder [København 3D bymodel fra 2013](https://www.opendata.dk/city-of-copenhagen/kobenhavn-3d-bymodel), Bydata, Københavns Kommune. Bygningernes DXF-filer blev brugt som målreference. Hverken de oprindelige datafiler eller referencefotos er indlejret i spillet.

- **Christiansborg** har en gennemgående port, de to buede facadepartier, kobbertag, rytterstatue, Slotskirken og tre kroner over tårnet. Se [Folketingets beskrivelse af tårnet](https://www.ft.dk/da/taarnetgl/historien), [Slotspladsen](https://commons.wikimedia.org/wiki/File:Christiansborg_Slotsplads_2.jpg) og [tårnets profil](https://commons.wikimedia.org/wiki/File:Christiansborg_Palace,_Copenhagen,_20220618_1354_7160.jpg).
- **Amalienborg** har fire palæer, ottekantet plads, rytterstatue, skilderhuse, kolonnade og kig mod Marmorkirken. Se [Aaberg Architects' Amalienborg](https://aabergarchitects.com/portfolio-items/amalienborg-the-royal-residence/) og [billeder af palæerne](https://www.burgen.de/burgen-und-schloesser/daenemark/amalienborg-slot/).
- **Kastellet** har fem bastioner, voldgrav, to broer, seks røde længer, den gule Kommandantgård og møllen med åbne trævinger. Se [Magasinet KBH's luftfotos](https://www.magasinetkbh.dk/foto/vandfly-luftfoto) og [Forsvarets side om Kommandantgården](https://www.forsvaret.dk/da/side/kastellet/kommandantgarden/).

Afstande er forkortet, og højder, farver, vinduesrytme og tagdetaljer er tilpasset spillets kamera. Veje, kanaler, broer, beplantning, huse i baggrunden og byggepladser er frit fortolket. Spillet er en fiktiv dyst med nutidige vartegn. Det er ikke en målfast gengivelse af København eller en rekonstruktion af en historisk belejring.

Kataloget kan findes igen med `danske-data` via disse kommandoer.

```sh
danske-data katalog soeg 'bymodel' --kilde opendata --limit 120 --human
danske-data opendata hent --id 64685a65-b5e9-4119-9deb-806db0d3e8e8 --output kommune.json
```

## Videreudvikling

Brug Node.js og npm. Kør kommandoerne fra projektets rod. Udviklingsserveren bygger igen, når fanen genindlæses.

```sh
npm ci
npm test
npm run build
npm run dev
```

Åbn [den lokale udviklingsserver](http://127.0.0.1:4180/). Startfilen i roden er en skabelon. Den færdige fil ligger i `dist`.

Spilregler, baner og økonomi ligger i `src/game.js`. Arkitekturen ligger i `src/buildings.js`, terrænet i `src/ground.js` og omgivelserne i `src/city.js`. Three.js tegner animerede figurer oven på det seneste 3D-billede af byen med samme dybdekort. Når kameraet flyttes, beregnes baggrunden, lyset og skyggerne på ny. Illustrationerne til kortene er beskrevet i [Illustrationer](assets/Illustrationer.md). Se også [licenser for Three.js og skrifterne](LICENSER.md).

### SolidCraft

Spiret over Christiansborg er opbygget og kontrolleret med [SolidCraft 0.62.0](https://github.com/tangency-labs/solidcraft/releases/tag/v0.62.0). Den redigerbare model er `cad/spir.sc`. CAD-modellen måler 222 × 222 × 413 mm og består af 77 geometriske legemer. De er samlet visuelt i spillets `assets/spir.glb`. Målene gælder kun spilaktivet. Ingen fysisk fremstilling er afprøvet.

`node cad/spir.mjs` gendanner og overskriver CAD-filerne og GLB-filen via `solidcraft-cli`. Det er kun nødvendigt ved ændringer i spirformen. Den almindelige bygning af spillet genbruger den inkluderede GLB-fil.

### Kontrol

- `npm test` afprøver økonomi, de fire forsvar, Kongens kald, ruter, byggepladser samt sejr og nederlag på hver bane.
- `node tools/balance.mjs` sammenligner spillemåder i simulationer. Resultaterne gælder de angivne strategier.
- Brug `npx playwright install chromium`, hvis Playwright mangler sin browser. Med udviklingsserveren kørende simulerer `node tools/campaign.mjs` alle 30 bølger i Chromium og skifter bane via resultatmenuen.
- `node tools/browser.mjs` åbner den kompilerede fil offline og afprøver mus og emuleret touch, køb, salg, opgraderinger, baneskift, pause og en bølge. Den kræver en opdateret bygning i `dist`.
- `node tools/thumbs.mjs` opdaterer de tre billeder til banevælgeren fra udviklingsserverens 3D-visning. Kør `npm run build` bagefter.
