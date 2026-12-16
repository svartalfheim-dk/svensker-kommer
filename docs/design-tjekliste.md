# Designtjekliste til et tower defense-spil

[Skærmkort](#tegn-forbindelserne) · [Hvad folder man ud?](#hvad-skal-man-kunne-se-med-det-samme) · [Åbning](#1-åbning-og-valg-af-spil) · [Hold](#2-hold-og-helte) · [Bane](#3-banen-og-byggeri) · [Kamp](#4-kamp-og-fjender) · [Opslag](#5-menu-opslag-og-læring) · [Resultat](#6-efter-bølgen) · [App](#7-indstillinger-og-gemte-spil) · [Spilprøver](#spil-hele-vejen-igennem)

**Prøv først denne opgave.** »Du har 75 guld. Der kommer en svensker på ski i næste bølge. Find ud af, om dit frostforsvar kan holde ham tilbage, og vend tilbage til det sted, hvor du vil bygge.« Hvis spilleren skal kende navnet på fjenden, forlade kampen eller købe noget for at finde svaret, ved du, hvor du skal begynde.

Brug listen sammen med [spilplanen](spilplan.md). Kopiér den til dit eget spil, og udfyld én gang pr. udgivelse. Hvert felt er en prøve. Sæt kryds, når handlingen er afprøvet, og læg et kort resultat ved. Skriv **fravalgt** med en begrundelse, hvis spillet løser opgaven på anden vis. Lad uafprøvede felter stå åbne.

Eksemplerne bygger på [Svenskerne Kommer!](spilguide.md) og [11 skærmbilleder fra Bloons TD 6](../research/bloons-opslag.md). Listen beskriver, hvad vi vil opnå i et nyt spil. Nogle forslag går videre end originalen. Se fx [hvad søgningen finder i dag](../research/bloons-opslag.md#kan-man-finde-en-evne-på-navn) og [hvordan et bredt spilleformat kan fungere](bredformat.md).

## Vælg uden at rulle

**Brug denne prøve på hver af de 48 skærme og tilstande.** Skriv ned, hvad spilleren skal beslutte. Gem det mindste skærmbillede før første tryk. Kan spilleren se sit valg, den afgørende virkning, prisen og hele knappen på samme tid? Er det muligt at gå tilbage? En nødvendig rulning tæller som en fejl, også når en automatisk klikprøve består.

Brug sider til mange enheder og faner til forskellige spørgsmål om samme enhed. Lad bekræftelsen blive på plads ved rotation og ved det længste navn. Biografier og kilder må gerne rulle. [Prøv opgaven med en ny spiller, stil de seks spørgsmål og gentag efter rettelsen](spilproeve.md).

## Tegn forbindelserne

En skærm kan være en hel side, et kort oven på banen eller en ny tilstand af samme knap. Tegn en pil for, hvad spilleren vil gøre. Skriv, hvor spilleren vender tilbage, inden du designer den næste side.

```mermaid
flowchart TD
    Start["Åbn eller genoptag"] --> Valg["Bane og sværhedsgrad"]
    Start --> Øv["Øvebane"]
    Start --> Rejse["Mission og hold"]
    Start --> Gem["Gemt forsøg"]
    Valg --> Klar["Klar på banen"]
    Rejse --> Klar
    Gem --> Klar
    Øv --> Klar
    Klar <--> Helt["Vælg og placér helt"]
    Klar <--> Byg["Byg eller opgradér"]
    Klar --> Kamp["Bølgen kører"]
    Kamp <--> Byg
    Kamp --> Status["Bølgen slutter"]
    Status -->|Næste bølge| Klar
    Status --> Videre["Sejr eller nederlag"]
    Videre -->|Nyt forsøg eller frit spil| Klar
    Videre -->|Næste sted| Valg
```

**Sådan læses kortet** · Pilene viser spillerens veje. Hver kasse kan dele plads med andre. I originalen møder spilleren selve banen straks. Brug fx **Menu → Missioner** for at vælge en rejse. En separat titelskærm er kun nyttig, hvis spilleren får et valg dér. En dobbeltpil betyder, at man skal kunne komme tilbage til samme situation. [Prøv returen med Vasaløberen](fjender.md#fra-ski-til-ristede-løg).

**Når man er på banen** · Tegn et særskilt kort over de ture, der kan afbryde et valg. Lad en oplysning være tilgængelig fra flere steder. Vis på returknappen, hvilket sted spilleren kom fra.

```mermaid
flowchart TD
    Bane["På banen"] <--> Varsel["Nu og næste bølge"]
    Bane <--> Byg["Valgt tårn"]
    Bane <--> Menu["Menu og pause"]
    Varsel <--> Fjende["Fjende og undtagelser"]
    Fjende <--> Modtraek["Forsvar og pris"]
    Byg <--> Modtraek
    Menu <--> Opslag["Leksikon"]
    Opslag <--> Fjende
    Menu <--> Bog["Bybog og atlas"]
    Menu <--> App["Lyd, app og gemte spil"]
```

| Når spilleren tænker … | Korteste vej til et svar | Hvad skal være urørt bagefter? |
| --- | --- | --- |
| »Hvem kommer lige om lidt?« | Bølgetal → Næste → fjende → foreslået forsvar | Valgt bølge, faktisk bølge, kameravinkel og tempo |
| »Hvorfor holder bageren op?« | Tryk på bageren → se bakken → forklaring om bagetid | Valgt enhed, beholdning, optankning og penge |
| »Kan jeg bruge den dér evne nu?« | Helt eller tårn → næste trin → automatisk virkning eller egen knap | Eksisterende valg, niveau og ubrugt aktivering |
| »Hvilken af de to kampe er min?« | Sted → sværhedsgrad → gemt bølge eller Missioner → gemt stop | Det andet forsøg og dets hold |
| »Hvad er det for en bygning?« | Sted → historie → detalje og kilde → tilbage | Forsvar, tid, zoom og markering |
| »Hvad gik galt?« | Sidste bølge → hvem slap igennem → muligt modtræk → prøv igen | Den lovede startopstilling og allerede optjente belønninger |

## Hvad skal man kunne se med det samme?

Fordel viden efter det valg, spilleren er ved at træffe. Hold navn, billede og nøgleord ens. Lad tal følge den valgte bane, rabat, sværhedsgrad og enhed. Kobl opslag sammen i begge retninger.

| Visning | Tårn | Helt | Fjende |
| --- | --- | --- | --- |
| **Oversigt** · kan jeg bruge den? | Rolle, pris, købsstatus | Portræt, rolle, valgt eller ledig | Kendetegn, fare, antal, set før |
| **Før valg** · hvad sker der? | Mål, virkning, vigtigste undtagelse | Første angreb, aktiv evne og krav | Særregel, pris i liv, to mulige svar |
| **På banen** · hvor og hvornår? | Dækket vej, målvalg og aktuel tilstand | Placering, puls, klar eller brugt evne | Hvem går fri, hvem bliver påvirket, og hvad udløses? |
| **Detalje** · hvad ændrer sig? | Pris og forskel mellem de næste trin | Erfaring, træning, fast bonus og ny knap | Livspoint her, kommende ændringer og følge |
| **Leksikon** · hvad hænger sammen? | Gode mål, undtagelser, makker og opgraderinger | Alle trin, timing, stemme og rolle | Drejelig figur, modtræk, første møde og varianter |

**Vælg den mindste visning, som giver et sikkert valg.** Et kort svar ved knappen er bedst, når spilleren mangler én regel. Et sidepanel er godt, når man skal sammenligne med banen. Brug et helt opslag med historie og eksempler, når spilleren vælger at læse videre. Sæt frem for alt den oplysning, der kan ændre købet, dér hvor købet sker. [Prøv teksten uden billeder](forstaar-spilleren.md#prøv-teksten-alene).

### Brug samme visuelle sprog hele vejen

| Tegn disse tilstande ved siden af hinanden | Prøv med spillets egne billeder |
| --- | --- |
| Ledig, valgt, placeret og låst | Bevar portrættets farver og form. Vis markering, et ord og årsag til en lås. [Kan man se, at helten stadig skal bekræftes?](billeder/bohr-foer-rul.jpg) |
| Læs, vælg, køb og luk | Giv kun den vigtigste handling størst vægt. Hold pris og virkning sammen. Et kryds på kortet skal have samme betydning ved næste køb. [Se Kronkringlens kort](billeder/kronkringlen-kort.jpg). |
| På jorden, inden for rækkevidde og uden for rækkevidde | Brug særskilte tegn til lovlig jord, dækket vej og afvist sted. [Se et forsøg ved Aarhus Rådhus](billeder/fri-placering.jpg). |
| Første møde, kendt figur og undtagelse | Gentag samme silhuet i varsel, kamp og opslag. Hold mærket for **Mødt** adskilt fra råd om modtræk. [Se figuren i leksikonet](billeder/vasaloeber-tablet.jpg). |

### Eksempel på en skitse til et smalt panel

```text
‹ Bølge 7                 VASALØBER                   Luk
  Ski og kvast  ·  1 på vej  ·  koster 2 liv
  Snedronningen kan hverken ramme eller bremse ham.

  Pølsevognen      75 guld   Stopper kort            ›
  Dybbøl Mølle    125 guld   Skubber tilbage         ›
  Du har 75 guld. Du mangler 50 til møllen.

  Se figuren, bølgens tal og første optræden          v
```

Her åbner begge rækker et opslag, også når pengene mangler. Først **Vælg til byggeri** skal føre til placering. Et tryk på **Bølge 7** vender tilbage til varslet. En særregel i en mission skal erstatte et ubrugeligt købsråd. Skitsen er et forslag. [Sammenlign den første måling med den nye udgave](bredformat.md#hvad-kunne-man-se-uden-at-rulle).

## 1. Åbning og valg af spil

[Øvebanen](spilguide.md#lær-at-spille-på-øvebanen) · [Danmarkskortet](../src/campaign.js) · [Sværhedsgrader](../src/mode-menu.js) · [Referencebilleder fra start til gemt runde](../research/bloons-opslag.md#læs-to-billeder-sammen)

- [ ] **01 · Indlæsning.** Åbn en tom profil og en gemt kamp. Vis fremdrift ved ventetid. Afbryd nettet eller prøv uden nødvendig grafikstøtte. Giv en forståelig forklaring og en vej videre, før du beder spilleren begynde forfra.
- [ ] **02 · Første møde.** Lad en ny spiller finde **Spil**, **Lær at spille** og hjælp. Åbn igen med et gemt forsøg. Er **Fortsæt** let at skelne fra et nyt spil? Hvis der er en titel og en hovedmenu, hvad opnår spilleren på hver?
- [ ] **03 · Øvebane.** Vis én handling ad gangen. Prøv en forkert placering, et for tidligt tryk og en afbrudt øvelse. Afslut eller forlad den og genskab den rigtige kamp uden at uddele almindelige sejre.
- [ ] **04 · Kort, område og baneliste.** Vis ruten i miniature, stedets navn og særpræg. Skift område, åbn sidste bane og gå tilbage. Bevar området. Gennemført, i gang og utilgængelig skal kunne skelnes. Forklar en eventuel lås.
- [ ] **05 · Bane og sværhedsgrad.** Sammenlign samme bane på to niveauer. Vis bølger, liv, startguld og hvilke regler der ændres. Hold banens form og sværhedsgraden adskilt. I originalen findes Hurtig, Let, Mellem og Svær med 10, 40, 60 og 80 bølger.
- [ ] **06 · Fortsæt eller start forfra.** Vis sted, spiltype, bølge, resterende guld og liv, hvor det er relevant. Skeln mellem startbeløb, nuværende beholdning og tidligere rekord. Annullér en nulstilling, og kontrollér begge gemte forsøg.

## 2. Hold og helte

[Missioner](spilguide.md#missioner) · [Rejse og holdskift](../src/expedition.js) · [Helte](spilguide.md#vælg-en-helt) · [To skærme med skjulte valg](forstaar-spilleren.md#to-skærme-at-prøve-på-en-telefon)

- [ ] **07 · Missionsoversigt.** Vis forskellen på en kort udfordring og en rejse. Lad spilleren finde varighed, særlige regler, gennemførte missioner og næste gemte stop. Vis, at den almindelige bane kan genoptages.
- [ ] **08 · Missionskort og hold.** Fold rute og begrænsninger ud, før man starter. Prøv et hold med for få forsvar. Vis hvad der mangler, hvilke valg der er faste, og hvordan man ser virkningen af en ukendt figur uden at miste sine valg.
- [ ] **09 · Rejsens næste stop.** Vis hvad spilleren beholder, og hvad der fyldes op. Prøv både at beholde holdet og at bytte ét forsvar, hvor reglen tillader det. Genåbn midt i dette valg. Et eventuelt nyt hold må først erstatte det gamle efter tydelig bekræftelse.
- [ ] **10 · Helteoversigt og portræt.** Lad en spiller undersøge Bohr, mens en anden helt er valgt. Vis forskellen på den man læser om, den man har valgt, og den der står på banen. Vælg også den sidste helt, drej skærmen og sammenlign samme niveau hos to helte. Kræv nul rul frem til og med bekræftelsen. Ved træning skal både prisen og gevinsten være synlige.
- [ ] **11 · Heltens evner.** Vis første evne og angreb med det samme. Fold hvert senere trin ud med pris eller erfaringskrav, mål, tidspunkt, varighed og om spilleren selv skal trykke. Afspil en stemme uden at vælge helten.
- [ ] **12 · Første bølge.** Tryk Start uden helt. Forklar det manglende trin, vis ledig jord, og skift til **Start bølge**, når placeringen er gyldig. Bevis at en gratis helt kan starte alene. Prøv derefter at flytte og træne mellem bølger.

## 3. Banen og byggeri

[Fri placering](spillets-valg.md#fri-placering-af-helte-og-tårne) · [Byggemenu](../src/build-menu.js) · [Tårnkort](forstaar-spilleren.md#tjekliste-for-hvert-nyt-kort) · [To opgraderingsveje](forstaar-spilleren.md#sammenlign-opgraderinger)

- [ ] **13 · Spilleplade.** Find indgang, vejretning, udgang, liv, guld, bølgetal, tempo, menu og næste handling med ét blik. Skift bane og kameravinkel. Tjek første og sidste sving med menuen foldet både ud og ind.
- [ ] **14 · Byggemenu.** Vis genkendeligt billede, navn eller rolle og faktisk pris. Gør årsagen til grå kort tilgængelig. Find både det billigste forsvar og et, der kan sinke en gruppe. Luk uden køb.
- [ ] **15 · Læs før køb.** Prøv to kort efter hinanden med én finger. Gør det klart, om næste tryk læser, vælger eller køber. Gå tilbage til køb med valgt sted og penge i behold. Giv også adgang til kortene med mus og tastatur.
- [ ] **16 · Placering.** Vælg først sted, så tårn, og prøv den modsatte rækkefølge. Byg på egnet jord væk fra gamle faste punkter. Vis enhedens størrelse, lovlig midte, faktisk dækket vej og evt. tagbonus. Prøv også en støttebygning, der skal vise berørte naboer.
- [ ] **17 · Ugyldigt sted og fortrydelse.** Prøv på vej, vand, bag bygning, for tæt på et tårn og på for lille et stykke jord. Vis årsagen med ord eller symbol. Afbryd et træk. Et afvist køb koster nul og et gyldigt præcis én pris.
- [ ] **18 · Placeret enhed.** Vis niveau, rækkevidde, målvalg og hvad tårnet laver nu. Lad spilleren skelne mellem tom bakke, intet mål, ventetid og immunitet. Skift fra Forreste til Hurtigst, og følg næste valg af mål.
- [ ] **19 · Opgradering.** Hold den nuværende effekt synlig. Sammenlign før og efter, fælles forbedringer, pris og hvad man opgiver. Prøv et låst trin, for lidt guld og øverste niveau. Skeln mellem oplåsning i samlingen og køb i kampen, hvis begge findes.
- [ ] **20 · Salg og ombygning.** Vis det beløb man får tilbage efter afrunding og eventuel bonus. Prøv annullering, salg af en støttebygning og ny placering. Kontrollér penge, naboernes virkning og ledig jord bagefter.

## 4. Kamp og fjender

[Alle fjendetyper og modtræk](fjender.md#de-elleve-svenskere) · [Bølgevarsler](../src/army.js) · [Kampens meldinger](../src/battle-hud.js) · [Gadeblik](spilguide.md#betjening)

- [ ] **21 · Nu og næste bølge.** Vis antal, nye figurer, immuniteter, tab ved passage og særlige regler i tide til et indkøb. Skift mellem to bølger. Vis altid hvilken man læser om. Prøv i et kort spil og ved sidste bølge, hvor en næste bølge kan mangle.
- [ ] **22 · Den enkelte fjende.** Slå en ukendt figur op direkte fra varslet. Vis kendetegn, fart, livspoint her, fare og brugbare svar. Prøv det samme fra et forsvar, der går fejl af den. [Gennemgå hver type](fjender.md#prøv-begge-veje) med en lille og en stor beholdning.
- [ ] **23 · Blandede grupper.** Prøv to næsten ens silhuetter i samme sving ved 3×. Bed spilleren udpege den hårdføre og den immune figur. Gør begge genkendelige uden farver eller tale. Tjek at snakkebobler, tal og effekter ikke skjuler dem.
- [ ] **24 · Tempo og aktive evner.** Vis klar, utilgængelig, aktiv og brugt. Lad en spiller udløse både en helteevne og en tårnevne med menuen lukket. Følg resultatet på banen. Køb to ens tårne og kontrollér, om de deler aktiveringen som lovet.
- [ ] **25 · Optog og Veteran.** Vis hvor længe der er til næste gruppe, prisen eller gevinsten ved at kalde den frem og hvilke evner man har tilbage. Prøv både at vente og at trykke tidligt. Et nyt optog i samme bølge må ikke forveksles med en ny bølge.
- [ ] **26 · Boss og finale.** Hold kronen og livsbjælken synlige midt i flokken. Vis grænsen for en ny fase og konsekvensen ved passage. Varsl kongens følge og sammenlign det med de [ekstra løbere fra en pakke](fjender.md#når-optoget-ændrer-sig).
- [ ] **27 · Gadeblik.** Træk en figur ud på banen, og prøv også tryk og vælg sted. Se en træffer i øjenhøjde, kig rundt, skift sted, og kom op igen. Spillet kører videre. Afslut bølgen i Gadeblik, og se efter den forventede oversigt.

## 5. Menu, opslag og læring

[Opslag og retur](forstaar-spilleren.md#find-svaret-og-kom-tilbage) · [Leksikonets seks kapitler](../src/leksikon.js) · [Bybog](spilguide.md#gå-på-opdagelse) · [Quiz](spilguide.md#bygningsquiz)

- [ ] **28 · Pausemenu.** Angiv både menu og pause med ord og symbol. Vis sted, bølge og en tydelig vej tilbage. Åbn ved 3×. Tjek at tid, fjender, aktive virkninger og ventetid står stille, mens man læser. Gå tilbage i samme tempo.
- [ ] **29 · Kort hjælp og håndbog.** Find »Sådan spiller du« og en sammenligning af forsvar. Kan man løse et konkret problem som manglende rækkevidde fra den skærm, hvor det opstår? Lad spilleren læse videre uden at købe.
- [ ] **30 · Leksikonets forside.** Giv en tydelig indgang til fjender, forsvar, helte, steder, missioner og regler. Vis de endnu ukendte figurer. Hold Mødt, Gennemført og Valgt adskilt. Giv hvert kapitel et synligt navn, også på en lille telefon.
- [ ] **31 · Søgning, filter og tomt resultat.** Prøv et navn, en evne, et kendetegn og en undtagelse. Vis søgeområdet. Ved nul fund, tilbyd at rydde filter eller skifte kapitel. Bladr kun blandt fundene. [Prøv uden at kende navnet](forstaar-spilleren.md#når-spilleren-har-glemt-navnet).
- [ ] **32 · Detalje og henvisninger.** Gå fra en fjende til et forsvar og videre til en regel. Prøv både Tilbage, Oversigt, Forrige, Næste og Luk. Genfind søgetekst, valgt række, læseposition, bølge og pause. Gentag fra en valgt enhed på banen.
- [ ] **33 · Bybog, atlas og stempler.** Vælg et sted i samlingen, find en detalje på selve bygningen, læs historien og åbn kilden. Prøv spørgsmålene igen, følg stemplet, og returnér til den oprindelige bane. Gør en eventuel start af en anden bane til et tydeligt valg.
- [ ] **34 · Frivillig kampquiz.** Slå den til og fra. Ved et spørgsmål venter kampen og musikken, også i Gadeblik. Prøv korrekt svar, fejl og Spring over. Vis forklaring, kilde og den faktiske bonus. I originalen giver et korrekt svar 20 guld én gang. De andre to muligheder koster intet.

## 6. Efter bølgen

[Tab og sidste dækning](spilguide.md#to-optog-og-kong-kanel) · [Nyt forsøg](../src/main.js) · [Resultater på rejsen](../src/expedition.js) · [Frivillige mål](spilguide.md#frivillige-udfordringer)

- [ ] **35 · Mellem bølger.** Vis hvad spilleren fik, hvad der er blevet klar, og hvad der kommer. Åbn **Sidste bølge** efter et gennembrud. Vis type, antal, tab og sidste dækning. Forklar at en procent af ruten angiver et sted. Et tårn kan have dækket stedet uden at ramme.
- [ ] **36 · Frivillig udfordring.** Find målet, mens det stadig kan nås. Se forskel på opfyldt, stadig muligt og tabt i denne kamp. Vind en bane med og uden udfordringen. Skeln mellem banens stjerner og den særskilte præmie.
- [ ] **37 · Nederlag.** Forklar om liv eller en missionsregel afgjorde det. Giv et brugbart råd. Skeln mellem **Prøv bølgen igen** og **Start forfra**. Sammenlign penge, hold og opstilling med tidspunktet før bølgens indkøb. Afbryd en fuld nulstilling.
- [ ] **38 · Sejr og frit spil.** Vis resultat, belønning, rekord og valgene herfra. Prøv at lukke på sejrsskærmen og vende tilbage. Fortsæt en lang sejr i frit spil med samme opstilling. Vis tydeligt, at det oprindelige mål er nået.
- [ ] **39 · Afsluttet stop, rejse eller øvebane.** Vis præcis hvilket sted næste knap fører til. Luk før næste stop, og genoptag fra det gemte stop. Prøv sidste stop og retur til almindelig bane. Lad en gennemført øvelse føre videre til selvstændigt spil.

## 7. Indstillinger og gemte spil

[Lyddesign](../research/lyd.md) · [Stemmer](../research/stemmer.md) · [Installation](spilguide.md#spil-fra-hjemmeskærmen) · [Flytning](spilguide.md#tag-dit-spil-med-dig) · [Prøver af gemte spil](proevning.md#bevar-spillerens-fremskridt)

- [ ] **40 · Lyd og stemmeprøve.** Afspil en melodi og en replik. Justér musik, effekter og stemmer hver for sig. Luk midt i afspilningen. Tjek at stemmer stopper, kampens lyd vender tilbage, og valgene huskes. Spil en bølge helt uden lyd.
- [ ] **41 · Fuldskærm og retning.** Åbn fra link og hjemmeskærm. Prøv godkendt, afvist og manglende fuldskærm eller rotationslås. Bevar en vej ud. [Vend med et åbent panel](bredformat.md#prøv-at-vende-skærmen).
- [ ] **42 · Installation, offline og opdatering.** Spil uden at installere. Vis hvornår offlinekopien er klar. Start uden net, kom online igen, og tilbyd en ny version på et sikkert tidspunkt. Kontrollér både fremskridt og version efter genåbning.
- [ ] **43 · Gemning og lagerfejl.** Luk i en bølge, efter en sejr og midt i en rejse. Sig hvad der genoptages fra bølgestart. Afprøv en fuld eller afvist lagring i en testprofil. Vis en advarsel og tilbyd en kopi, mens spillet stadig er åbent.
- [ ] **44 · Kopi og gendannelse.** Prøv fil og kode i en tom testprofil. Tjek at en ugyldig kopi kan afvises uden tab. Vis hvad en gyldig kopi erstatter, annullér, og prøv derefter en rigtig import. Kontrollér også indstillinger, møder og den gemte rejse.

## På tværs af skærmene

| Når dette er øverst | Kampens tid | Når spilleren går tilbage |
| --- | --- | --- |
| Almindelig bølge eller Gadeblik | Kører ved valgt hastighed | Gendan kameraet ved udgang fra Gadeblik |
| Byggekort, inspektion eller placering under kamp | Venter, mens der vælges | Køb eller annullér én gang, behold tidligere tempo |
| Menu, håndbog, leksikon eller Bybog | Venter | Genskab det lag, der åbnede opslaget, med dets pause |
| Quiz | Venter til spilleren er færdig | Gå tilbage til samme perspektiv med højst én bonus |
| Vendebesked i et nyt spil | Venter, hvis kampen var i gang | Fjern kun denne pause, når fladen er brugbar igen |
| Bølge klar, rejsevalg, resultat | Afventer valg | Bevar valget. Et lukket opslag må aldrig starte en ny bølge |

- [ ] **45 · Tilbage og fokus.** Giv hver dialog et navn. Flyt tastaturfokus ind i den, hold det der, og før det tilbage til udgangspunktet ved lukning. Kontrollér telefonens tilbageknap, Esc og synlig returknap. Lad aldrig et tryk ramme banen gennem et panel. Se [W3C om dialoger](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- [ ] **46 · Læsbarhed.** Prøv forstørret tekst, længste navn, skærmtastatur, lyd fra, reduceret bevægelse og farver der er svære at skelne. Giv handlinger forklarende navne. Test en lang liste med både nul og mange resultater.
- [ ] **47 · Motorik og plads.** Gentag samme valg med finger, mus og tastatur. Giv alternativer til at trække, holde musen over og bruge to fingre. Kontrollér skærmens kanter og at første handling kan opdages før en automatisk prøve ruller. Brug [bredformatprøven](bredformat.md#hvilken-plads-bruger-vi).
- [ ] **48 · Afbrydelser.** Læg to pauser oven på hinanden, skift app, og vend tilbage. Tjek penge, position, tempo, lyd og resterende evnetid ved hvert skridt. Prøv dobbelttryk, lukning uden bekræftelse og en afbrudt netforbindelse. Ingen dobbelte køb eller belønninger.

## Spil hele vejen igennem

Vælg en rute. Læs kun opgaven højt. Giv spilleren den nødvendige starttilstand, og hold højre kolonne for dig selv. Brug anonymiserede noter og [prøveskemaet for en ny læser](forstaar-spilleren.md#skriv-hvad-du-fandt).

| Start og opgave | Hold øje med |
| --- | --- |
| Tom profil · »Få den første gruppe i gang.« | Finder spilleren øvelsen eller den gratis helt og placerer den uden hjælp? |
| Svær før bølge 6 · »Hvad kan du gøre mod ham på ski for 75 guld?« | Varsel, undtagelse, valg, retur og en placering som hjælper. Genkendelse af navnet alene er utilstrækkelig. |
| To kringler på bakken · »Hvad sker der efter to hurtige kast?« | Kan spilleren skelne bagetid fra manglende mål og forudse, hvornår bageren virker igen? |
| To ens tårne, ét aktivt slutvalg · »Hvad vil du gemme til anden gruppe?« | Kan spilleren forklare hvad der kræver et tryk og hvor mange gange? Prøv derefter med begge på den aktive vej. |
| Gennembrud · »Find ud af hvad du vil ændre, og forsøg igen.« | Finder spilleren årsag og nyt forsøg uden at nulstille hele banen? |
| Gemt rejse og almindelig kamp samme sted · »Fortsæt rejsen. Vend så tilbage til den anden kamp.« | Hvilket beløb og hvilket stop forventer spilleren? Overlever begge forsøg en genåbning? |

### Kopiér til en ny skærm eller et nyt tema

| Felt | Skriv dit svar |
| --- | --- |
| Spillerens opgave og indgang | Hvad prøver jeg at afgøre? Hvor kommer jeg fra? |
| Første blik | Hvad er valgt, hvad koster det, og hvad kan ændre min beslutning? |
| Udfoldning | Hvad ser jeg ved næste tryk? Hvilket andet opslag er relevant? |
| Handling | Hvilket tryk ændrer spillet? Hvad sker der ved fejl, lås eller manglende guld? |
| Retur | Hvilket lag, fokus, filter, sted, tempo og hvilken pause skal vende tilbage? |
| Kontrol | Hvilken kampregel leverer tallene? Hvilket billede viser det vigtigste før og efter? |

| Punkt, version og enhed | Forventet | Iagttaget eller ordret svar | Status | Ændring og ny prøve |
| --- | --- | --- | --- | --- |
| 22 · 0.1.1 · Chromium 844 × 390 | Spilleren kan se et modtræk i opslaget uden rul | [Knapperne ligger længere nede](bredformat.md#hvad-kunne-man-se-uden-at-rulle). Varslet nævner begge. | Målt i browser. Forståelse uprøvet. | Prøv et kort svar øverst og gentag med en ny læser. |
| 22 · 0.1.2 · Chromium 844 × 390 | Samme prøve efter ændring | [Begge modtræk og deres priser](billeder/vasaloeber-uden-rul.png) kan ses med det samme. | Målt og genprøvet af en agent. | [Prøv også med en ny spiller](spilproeve.md#faste-spørgsmål-til-alle-testere). |
| … | … | … | … | … |

Hold **regel**, **betjening** og **forståelse** hver for sig. En automatiseret prøve kan sammenligne livspoint eller returnere til bølge 7. Den kan ikke afgøre, om spilleren selv ville finde modtrækket. [Kør de relevante prøver](proevning.md#hvilke-prøver-skal-jeg-køre) og lad de ubesvarede spørgsmål stå åbne.
