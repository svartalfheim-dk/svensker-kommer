# Hvordan kommer spilleren fra overblik til forklaring?

[Tjeklister](../docs/forstaar-spilleren.md) · [Billedpar](#læs-to-billeder-sammen) · [Søgeprøve i vores spil](#kan-man-finde-en-evne-på-navn) · [Tidligere arbejde med leksikonet](leksikon-og-missioner.md) · [Sværhedsgrader i Bloons](bloons-svaerhed.md)

Grundlaget er 11 danske skærmbilleder fra *Bloons TD 6*. På startbilledet står version 58.2.12456. Numrene er de oprindelige billednavne uden `.jpg`. Her kan man læse observationerne uden at have billederne. Profiloplysninger og originalbilleder følger ikke med.

**Det mest interessante valg er Forbedret syn.** Spilleren får to forskellige svar i samme lille tekst. Dart-aben kan nå længere. Den kan også se camouflerede mål. Det første forbedrer noget, den allerede kan. Det andet giver en grund til at vælge den netop i den næste bølge. Hvis vi nøjes med at skrive »bedre syn«, må spilleren gætte begge dele.

## Hvad kan vi se?

| Billeder | Det synlige | Hvad bør vi prøve i et andet spil? |
| --- | --- | --- |
| 52679, 52681 · Før kampen | Først én stor startknap. På næste billede ligger Spil centralt. Aber og Helte har egne indgange, og flere valg er mærket Nyt. | Giv en ny spiller en vej til første kamp og en erfaren spiller en vej til at læse om holdet. Prøv begge opgaver med alle nyhedsmarkeringer tændt. |
| 52683 · Find en type | Portræt, navn og erfaring står samlet. Fire kategorier er synlige. En låst figur har stadig navn, silhuet og en måler. | Bed en spiller finde noget, der sinker en flok, uden at nævne et navn. Kan man finde det via rollen? Kan man se forskel på at have læst, mødt og fået adgang til noget? |
| 52685, 52687 · Sammenlign to valg | Dart-abens korte beskrivelse nævner handling, rækkevidde og prisniveau. Tre rækker med fem trin bliver stående ved valg af Forbedret syn. Den valgte cirkel har en lys kant og en tekstboble. EP til oplåsning og prisen i kampen er forskellige oplysninger. | Vis det valgte trin i sammenhæng. Spørg hvad der ændrer sig, hvad det koster nu, og om spilleren allerede ejer det. Afprøv også det, boblen dækker, på en lille skærm. |
| 52689, 52691 · Vælg en helt | Gwendolin har portræt, personlighed, vælg-knap og pris i kampen. Den udvidede visning har nummererede trin. Trin 3 har et særskilt ikon. Trin 4 beskriver en effekt efter 40 angreb. | Lad spilleren skelne mellem det, helten gør fra start, det man selv udløser, og det der sker efter en betingelse. Prøv at forklare ikonet med ord. |
| 52693, 52695 · Vælg eller fortsæt | Banernes små billeder viser vejforløb, medaljer og i nogle tilfælde en diskette. Banegrupperne går fra Begynder til Ekspert. En anden skærm viser Nem, Mellem og Svær med belønninger samt en gemt runde 41 på Svær, Standard. | Adskil banens form, kampens regler og det gemte forsøg. Bed spilleren finde den gamle runde uden at begynde en ny. Hvad forventer spilleren at få igen? |
| 52697, 52699 · Prøv en placering | På banen ses vejen, ressourcer, bølge, priser og en indgang til opgraderinger. Med Dart-aben valgt ses navn, markeret kort, figur, cirkel over vejen og et kryds. | Lad spilleren pege på to vejstykker, der kan nås fra samme sted. Prøv derefter at fortryde og kontrollér guldet. |

Et billede viser, hvad der er synligt på et bestemt tidspunkt. Vi kan ikke aflæse, om et tryk skal være langt, om tiden står stille, eller om en ny spiller forstår et symbol. Et ikon med et lyn er grund til at undersøge, hvordan en evne bruges. Billedet alene afgør det ikke.

## Hvilke valg vil vi tage med?

Følg [skærmkortet og designtjeklisten](../docs/design-tjekliste.md) for at prøve valgene i et andet tema. Se også [den danske prøve med fem liggende skærmstørrelser](../docs/bredformat.md#hvad-kunne-man-se-uden-at-rulle) og [vejen fra fjende til modtræk](../docs/fjender.md#fra-ski-til-ristede-løg).

- **Behold sammenhængen, når spilleren læser en detalje.** I *Svenskerne Kommer!* kan man gå fra næste bølge til Knækbrødsvagten og videre til Ørsteds lyn. På vej tilbage skal den samme bølge være valgt. [Prøv turen begge veje](../docs/forstaar-spilleren.md#find-svaret-og-kom-tilbage).
- **Gør forskellen på to muligheder sammenlignelig.** De tre lange rækker i referencebilledet løser en opgave med mange trin. Vores bager har kun to slutvalg. Skriv den fælles grundskade én gang og brug pladsen på forskellen mellem ekstra lager og et velvalgt tryk. [Se eksemplet](../docs/forstaar-spilleren.md#sammenlign-opgraderinger).
- **Lad et kendt valg fylde lidt.** I en kamp kan navn, rolle og pris være nok til at genkende et forsvar. En spiller, der ser det for første gang, skal kunne læse virkningen inden køb. [Byggemenuen](../src/build-menu.js) har både en læsefunktion og et køb. Tjek især den rækkefølge, hvor spilleren vælger jorden først.
- **Undersøg hvor en forklaring stopper for tidligt.** Gwendolins personlighed siger meget om ild. Hvad kan hun i første runde? Hvad betyder »springkraft« for antallet af mål? En spiller kan genfortælle historien og stadig være i tvivl om sit valg. Bed om en forudsigelse, før du viser resultatet.

## Næste billeder der kan afgøre noget

| Åbent spørgsmål | Hvad vil hjælpe? | Hvad skal stadig prøves? |
| --- | --- | --- |
| Hvordan ser man, hvad et køb udelukker? | Samme tårn lige før og efter et valg samt et forsøg på den anden vej. | Lad en spiller udpege det tabte alternativ før købet. |
| Hvordan opdager man, at et mål går fri? | Varsel, mødet på banen og den hjælp, man kan åbne derfra. | Kan spilleren skelne immunitet fra for kort rækkevidde og finde et muligt svar? |
| Hvordan kommer man tilbage til sin plan? | Samme situation før et opslag, inde i opslaget og efter retur. | Kontrollér tid, valgte enhed, udsnit og om det næste tryk køber noget. |
| Hvad lærer man af at tabe? | Sidste gennembrud, resultat og næste forsøg. | Kan spilleren begrunde en ændring med det, resultatet viste? |

Ved flere billeder samles dem, der handler om samme beslutning, i én række. Skriv, hvad man kan se, hvad man tror hjælper, og hvilken prøve der kan afkræfte det. Flyt først et råd til [byggevejledningen](../docs/opskrift.md), når det kan forklares med en situation i det nye tema. Lad en uprøvet antagelse stå tydeligt som et forslag.

## Læs to billeder sammen

Læg billederne ved siden af hinanden. Dæk det andet til og bed en spiller forudsige, hvad der vil ændre sig. Vis begge og undersøg, hvilke tegn der gør det muligt at genkende det valg, man kom fra. Her er fem prøver på de samme 11 billeder.

| Udsnit | Det første billede gør synligt | Det næste billede gør synligt | Spørgsmål, som kan afsløre en misforståelse |
| --- | --- | --- | --- |
| Start og hovedmenu · 52679 → 52681 | Start er den tydelige handling. | Spil er centralt. Aber, Helte og andre emner har egne indgange. Flere er markeret med Nyt. | »Hvor vil du gå hen, hvis du vil undersøge dit hold, inden du spiller?« Navnet Kundskab alene fortæller os ikke, hvad der ligger bag knappen. |
| Katalog og detalje · 52683 → 52685 | Man kan genkende Dart-aben på navn og portræt. EP står på kortet. | Navnet og 85.636 EP følger med. Grundbeskrivelsen og tre rækker af forbedringer er kommet til. Ultra Kæmpepult viser 22.000 EP for oplåsning og 15.000 som pris i spillet. | »Hvilken af de to priser skal du have råd til nu? Hvad vil du stadig skulle betale i kampen?« |
| To forskellige trin · 52685 → 52687 | En sen forbedring har en grøn knap til oplåsning. | Forbedret syn er markeret som låst op, har en pris på 200 i spillet og en forklaring ved det valgte trin. Grundbeskrivelsen er stadig synlig. | »Har du allerede forbedringen på en enhed på banen?« Det er to forskellige valg i træet. Billederne viser ingen gennemført handel. |
| Helteportræt og udvikling · 52689 → 52691 | Gwendolin har en stor Vælg-knap. Et andet portræt har et grønt flueben. | Navn og portrætliste er synlige, mens niveauerne vises. På trin 4 står en udløser efter 40 angreb og en virkning for naboer. Trin 5 nævner bestemte andre forbedringer. | »Hvem ser du på, hvem er valgt, og hvem får hjælp?« Undersøg, om man kan slå navnene fra trin 5 op. Billederne viser ikke, om de er links. |
| Baner og gemte spil · 52693 → 52695 | Grønne disketter og medaljer kan stå på samme banekort. | Den store diskette står ved Svær, Standard, runde 41. De tre sværhedsgrader viser forskellige belønninger. | »Hvor vil du trykke for at spille videre på runde 41?« Kortets sværhed, kampens regler, tidligere sejre og aktuelt forsøg er fire forskellige oplysninger. |

**Prøv også at aflæse banen, 52697 → 52699.** Begge billeder viser 650, 200 liv og runde 1/40. Det markerede kort koster 170. Den hvide kontur, cirklen over flere vejstykker og krydset giver tegn på, at placeringen kan afprøves. Spørg, hvor meget der står på kontoen nu, og hvor meget der forventes efter ét køb til den viste pris. 480 er en forudsigelse. Billederne viser endnu ikke den betalte placering. Vi kan heller ikke udlede, at den gemte runde 41 blev åbnet.

## Kan man finde en evne på navn?

I Gwendolins beskrivelse møder man navne på andre forbedringer. Vi prøvede derfor at gå den modsatte vej i *Svenskerne Kommer!* Hvis en ven nævner Ravdrage, kan man så finde ud af, at den hører til Solvognen?

**Genprøve i 0.1.2.** [Den faste browserprøve](../tools/design.mjs) starter i Svenskere og søger på de samme 88 navne på tværs af kapitler. Alle 88 gav den rigtige enhed som første fund. [Se resultaterne med og uden forhåndsviden](../docs/spilproeve.md#hvad-fandt-vi-i-svenskerne-kommer). Tabellen herunder er førmålingen.

**Afprøvet i 0.1.1** med Chromium på et tomt spil ved Christiansborg, 390 × 844 med simuleret berøring og 1280 × 720 med mus. Begge størrelser gav samme resultat. Hver søgning foregik i det relevante kapitel. Tabellen tæller, hvor tit det rigtige opslag var blandt resultaterne ved søgning på hele navnet.

| Hvad blev skrevet i søgefeltet? | Fandt det rigtige opslag | Eksempel |
| --- | ---: | --- |
| Forsvarets navn | 12 af 12 | Pølsevognen |
| Navnet på tårnets faste eller aktive slutvalg | 0 af 24 | Natbagning, Ravdrage |
| Heltens navn | 13 af 13 | Niels Bohr |
| Heltens første aktive evne | 13 af 13 | Kvantespring |
| Heltens faste bonus eller områdeevne | 0 af 26 | Flere baner, Lysspektrum |

Vi åbnede også alle 25 opslag via enhedernes navne. Alle 24 slutvalg og alle 39 navne på heltenes evner og bonusser stod i teksten. Den daværende søgning sammenlignede søgeordet med navnet og udvalgte felter i hvert kapitel. For forsvar var det rolle og kort beskrivelse. For helte var det personens virke og den første aktive evne. Det forklarer, hvordan man kan læse noget i et opslag og bagefter søge forgæves efter det.

**Et fund kan også betyde det modsatte af det, spilleren ønsker.** »Løber« i Forsvar gav kun Snedronningen. Navnet Vasaløber indgår i teksten, fordi skiløberen går fri af frost. »Stop« førte til Pølsevognen, mens »sinke« og »hurtige fjender« intet gav. »Løber« i Svenskere gav to fund. Herfra kunne vi gå via Fikaløber til Pølsevognen og tilbage til de to fund med uændret søgning, 350 guld og ingen nye mødemærker.

**Gentag prøven.** Åbn Menu → Leksikon i en frisk browserprofil. Vælg Forsvar og søg efter hvert navn fra [tårnene](../src/game.js) og deres [slutvalg](../src/evner.js), herunder [de sidste tre](../src/nye-forsvar.js). Gentag i Helte med [portrætnavnene](../src/helte.js), `powers` og `heroSkills`. Kontrollér, at den rigtige enhed er blandt fundene, før du tæller et hit. Åbn derefter hvert opslag via enhedens navn og kontrollér ordene i selve artiklen. [Tjeklisten for søgning](../docs/forstaar-spilleren.md#tjek-søgning-og-genkendelse) tilføjer det, der stadig kræver en spiller.

## Når en automatisk prøve ruller for spilleren

**I 0.1.1** åbnede vi en ny kamp med Holger og læste om Niels Bohr. I [heltevalget](../src/collection.js) kan man se alle tre trin uden at have valgt ham. Lukning bevarede Holger. Efter bekræftelse og afbrudt placering var Bohr valgt, ingen helt stod på banen, og alle 350 guld var i behold.

På 390 × 844 og 1280 × 720 var kun en del af knappen til at placere Bohr synlig før rulning. Ved 844 × 390 lå hele knappen under det synlige område. Efter rulning virkede den alle tre steder. En bestået klikprøve kan derfor følges op med [en prøve af det første skærmbillede](../docs/forstaar-spilleren.md#to-skærme-at-prøve-på-en-telefon). Om en ny spiller opdager knappen på egen hånd, er uprøvet.

I samme version gennemførte vi også [fri placering i Aarhus](../tools/free-placement.mjs) og [valg, træning og brug af evner](../tools/skills.mjs) med mus og simuleret berøring. [Prøven af Københavnerrejsen](../tools/rejse.mjs) genåbnede en afbrudt bølge 2 med opstilling og træning bevaret. Prøven springer derefter frem til sidste bølge på hvert stop for at afprøve lagring ved baneskift og afslutning. Disse prøver gælder vores eget spil.

I 0.1.2 holder [heltevalget](../src/heltevalg.css) bekræftelsen i en fast række. [Se den nye skærm](../docs/billeder/bohr-uden-rul.png). Brug `npm run test:design` til at kontrollere alle helte og otte vinduesstørrelser.

### Gentag alle navnesøgninger

Brug [udviklingsserveren](../docs/udvikling.md) på port 4180. Kør nedenstående fra projektets rod i en anden terminal med Playwright og Chromium installeret. Det er en måling af det aktuelle spil. Ved forbedringer skal flere søgninger gerne finde den rigtige enhed. I en kopi med nye roller skal man tilpasse de felter, der leverer navnene.

```sh
node --input-type=module <<'JS'
import {chromium} from 'playwright'
import {towers,towerSkills,powers,heroSkills} from './src/game.js'
import {helte} from './src/helte.js'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try {
  for (const [width,height,touch] of [[390,844,true],[1280,720,false]]) {
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
    await page.goto('http://127.0.0.1:4180/')
    await page.waitForFunction(()=>window.app)
    const press=selector=>touch?page.locator(selector).tap():page.locator(selector).click()
    await press('#pause')
    await press('[data-page=lexicon]')
    for (const [chapter,groups] of [
      ['towers',{forsvar:towers.map(t=>[t.name]),slutvalg:towerSkills.map(s=>[s.master,s.active])}],
      ['heroes',{helte:helte.map(h=>[h.navn]),knap:powers.map(p=>[p.name]),
        senere:heroSkills.map(s=>[s.passive,s.burst])}]
    ]) {
      await press('[data-tab="'+chapter+'"]')
      for (const [label,rows] of Object.entries(groups)) {
        const missing=[]
        for (const [id,names] of rows.entries()) {
          for (const name of names) {
            await page.locator('#lexicon input').fill(name)
            if (!await page.locator('#lexicon .lex-grid [data-kind="'+chapter+'"][data-entry="'+id+'"]').count()) missing.push(name)
          }
        }
        const total=rows.flat().length
        console.log(width,label,total-missing.length,'af',total,missing)
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
}
JS
```

Målingen tæller, om enheden er blandt fundene. Tjek bagefter selv, om ordene står i det åbne opslag, og om fundet giver mening i den konkrete kamp.
