# Fjender, man kan kende og lægge en plan for

[Tjeklisten for hele spillet](design-tjekliste.md) · [De 11 svenskere](#de-elleve-svenskere) · [En ny fjendetype](#lav-en-ny-fjendetype) · [Prøv modtrækket](#prøv-begge-veje) · [Sådan kommer figuren ind i spillet](nyt-indhold.md#lav-en-ny-gæst)

**»Ham på ski slap forbi igen. Jeg havde jo sat frost lige ved vejen.«** En god forklaring skal hjælpe spilleren med det næste køb. Det kræver tre forskellige svar. Hvem var det? Hvorfor slap han forbi? Hvad kan jeg gøre med det guld og de forsvar, jeg har lige nu?

## Fra ski til ristede løg

**Korteste vej i 0.1.2.** Tryk på **Slå op** i varslet på banen. [Det første billede](billeder/vasaloeber-uden-rul.png) viser begge modtræk, deres virkning og pris. [Prisen og adgang til holdet](../src/opslag.js) følger den aktuelle kamp. En mission kan fx kræve, at du først sælger alle møller. Krydset lukker opslaget direkte til banen. Prøv også den længere vej via bølgetallet herunder.

![Næste bølge på Christiansborg. En Vasaløber koster to liv ved passage. Varslet forklarer, at Snedronningen hverken rammer eller bremser ham.](billeder/boelge-7.jpg)

*Christiansborg, Svær, før bølge 6. Spilleren ser frem til bølge 7. [Sådan blev situationen sat op](bredformat.md#hvad-kunne-man-se-uden-at-rulle).*

1. **Før bølgen** · Tryk på bølgetallet og vælg **Næste · 7**. Varslet oplyser antal, pris i liv, undtagelsen og to alternativer. Det er nok til at lægge en plan, selv om man endnu aldrig har mødt en Vasaløber.
2. **Slå op** · Åbn figuren. [Skiene og huen](billeder/vasaloeber-tablet.jpg) kan genkendes på banen. I netop denne prøve har han 140 livspoint ved ankomst og koster normalt to af spillerens liv ved passage. Hold tallene adskilt. Giv et billede og navn til begge forslag.
3. **Vælg ud fra budgettet** · Med 75 guld til grundpriser kan jeg få en Pølsevogn. De to hurtigste stiller sig i kø i 0,7 sekund. Samme gæst venter fire sekunder på næste køb. Med 125 kan jeg også vælge Dybbøl Mølle, der skubber op til tre tilbage på første trin. Placér den valgte hjælp, hvor de andre kan udnytte tiden. Ingen af forslagene garanterer en sejr.
4. **Tilbage** · Fra Pølsevognen skal ét skridt give Vasaløberen igen, på samme sted i teksten. Det næste giver **Næste · 7**. Tryk **Fortsæt** for at planlægge bølge 6. Et opslag bruger hverken guld eller en bølge og udløser intet møde.
5. **Se efter i kampen** · Sammenlign Fikaløberen og Vasaløberen inde i samme frostområde. Den ene bliver langsommere. Skiløberen fortsætter i sit eget tempo. Gør forskellen synlig, også med lyden slået fra og tre andre figurer i svinget.

En kort tekst til vognen kunne være *»De to hurtigste venter 0,7 sekund. Kong Kanel går forbi.«* Gem replikken *»Selv på ski må man holde i kø, når der er ristede løg«* til bagefter. Giv også spilleren adgang til reglen om ventetid mellem besøg.

## De elleve svenskere

Fra [figurerne](../src/svenskere.js), [bølgeplanen](../src/felttog.js), [kampen](../src/game.js) og [spillets råd](../src/wave-guide.js) i 0.1.1. **Lang** er første ordinære bølge i Let, Mellem og Svær. **Hurtig** er første bølge i det korte spil. Stregen betyder, at typen mangler der. **Tab** er spillerens normale tab af liv pr. passage før skjold og særlige regler. Se [grundpriser og virkninger](spilguide.md#tolv-slags-forsvar).

| Figur og kendetegn | Lang | Hurtig | Tab | Det afgørende ved mødet | To muligheder |
| --- | ---: | ---: | ---: | --- | --- |
| **Blåfrakke** · blå trekantet hat med gul kant | 1 | 1 | 1 | Marcherer i tætte flokke. | Tivolikanonen rammer flere i svinget. Ørsteds lyn springer mellem dem. |
| **Fikaløber** · kanelbolle på huen | 2 | 2 | 1 | Overhaler andre, mens et tårn følger den forreste. | Vælg Hurtigst hos Livgarden eller brems med Snedronningen. |
| **Dalahest** · rød træhest | 3 | 4 | 2 | Hurtig og sej. Et kort møde kan være for lidt. | Brems tidligt med Snedronningen eller brug Dybbøl Mølle til at gentage et vejstykke. |
| **Skjoldbærer** · gult kors på rundt skjold | 4 | 3 | 2 | Mange livspoint. Skjoldet giver ingen immunitet. | Lad Solvognen holde fokus med Stærkest, eller mærk målet med Jellingstenen, hvor andre rammer. |
| **Knækbrødsvagt** · stort rundt knækbrød | 5 | — | 2 | Livgarden springer ham over. | Supplér med Tivolikanonen eller Ørsteds lyn i samme sving. |
| **Vasaløber** · ski og kvast | 7 | — | 2 | Snedronningen kan hverken ramme eller bremse. | Stop ved Pølsevognen eller skub tilbage med Dybbøl Mølle. |
| **Kong Kanel** · guldkrone og rød kappe | 10 | 5 | 8 eller alle | Går forbi Pølsevognen. Møllen gør skade, men han står fast. Se [finalen](#når-optoget-ændrer-sig). | Hold Solvognen på kongen eller giv Kronkringlen tid til at fylde bakken. Gem en evne til følget. |
| **Krebsegæst** · røde kløer og festhat | 12 | — | 2 | Går fri af Tivolikanonen. | Lad Livgarden tage imod ham eller brug Solvognen på en lang strækning. |
| **Midsommerdanser** · blomsterkrans | 15 | — | 2 | Ørsteds lyn springer danseren over. | Tivolikanonen til flokken eller Livgarden til enkelte dansere. |
| **Luciabærer** · krans af lys | 18 | — | 2 | Går fri af både Solvognen og Grisetåodde Fyr. | Dæk optoget med Ørsteds lyn eller sæt Livgarden ved svinget. |
| **Fladpakke** · papkasse med blå bånd | 22 | — | 3 | En ødelagt kasse frigiver to ekstra Fikaløbere uden ekstra dusør. | Stil Livgarden ved udgangen eller skub løberne tilbage med Dybbøl Mølle. |

Disse råd gælder almindelige angreb. Tjek aktive evner særskilt. En helt kan ramme alle typer med sin puls inden for rækkevidde. En Rådhusklokke kan hjælpe en garder, men klokken er ingen ekstra angriber. [Bølgeoversigten](../src/army.js) ser på hvilke **typer** spilleren har bygget. »Kan ramme« siger intet om et bestemt vejstykke, om målet bliver prioriteret, eller om tiden rækker.

### Når optoget ændrer sig

| Situation | Det bør varslet fortælle | Kontrollér ved gennemspilning |
| --- | --- | --- |
| Kongens følge | I Hurtig bølge 10 og hver tiende lange bølge er fire Fikaløbere allerede talt med. Ved halvt liv varsles de tre spilsekunder før ankomst. | De fire kommer også, hvis kongen forsvinder. Det tidlige besøg i Hurtig bølge 5 har ingen sådan reserve. |
| Finale | Normalt koster kongen otte liv. I den sidste bølge i et langt, almindeligt spil koster han **alle resterende liv**. | Prøv med mere end otte liv. En spiller med otte vil ikke kunne se forskel i tabet. |
| Fladpakke | To mulige løbere pr. pakke **ud over** det planlagte optog. | Sammenlign antal i optoget, antal på vejen og udbetaling, når en kasse åbner ved udgangen. |
| Forstærket fortrop eller spurt | Det er en regel for denne bølge. De første fem har 60 % flere livspoint ved forstærkning. Ved spurt får andre end kongen 45 % mere fart på sidste tredjedel. | Kan opslaget vise to forskellige livstal for samme figur? Kan spilleren se, hvor spurten begynder? |
| Mission eller to optog | Angiv den lokale regel og tidspunktet. I **Den store skitur** kommer skiløberne allerede i bølge 1, og møllen og vognen udelukker hinanden. | Anbefal noget, holdet kan bruge. Fortæl fx, at en mølle skal sælges før vognen kan bygges. Angiv, om en evne skal række til begge optog. |

Se [reserven og tiden](../src/procession.js), [reglerne i missioner](../src/missioner.js), [beregningen ved ankomst](../src/svenskere.js), [det første arbejde med optogene](../research/optog.md) og [grundlaget for figurerne](../research/svenske-figurer.md).

## Lav en ny fjendetype

Begynd med én situation, hvor en ellers fornuftig plan skal ændres. Vælg derefter et kendetegn, der forklarer hvorfor. Lad spilleren møde reglen alene, kombinér den med en kendt figur næste gang, og skift senere terræn eller timing. [Nattevagten](nattevagt.md) viser, hvordan en kort mission kan afprøve et modtræk i et andet tema.

| Udfyld for hver type | Eksempel på et svar |
| --- | --- |
| Hvilken tidligere erfaring udfordres? | »Det var smart at bremse Fikaløberen med frost. Holder det på ski?« |
| Navn, genkendelig form, bevægelse og søgeord | Vasaløber, ski, kvast, glider, løber. Prøv i lille størrelse ved 3× og i Gadeblik. |
| Egenskab, undtagelse og synligt resultat | Hurtig. Almindelig frost gør nul skade og sænker ingen fart. Vis forskellen på at gå fri og at stå uden for rækkevidde. |
| Tidligste møde og varsel | Langt spil 7, skitur 1. Giv tid til et køb eller et gratis skift af mål, når det kan hjælpe. |
| To svar og en ubrugelig idé | Pølsevogn 75, mølle 125, mere frost løser det stadig ikke. Angiv holdkrav, rabatter og alternativer ved manglende guld. |
| Fast viden og tal i forsøget | Gem navn, særregel og kendetegn med typen. Hent livspoint, antal, tab af liv og brugbare køb fra den valgte bølge og spiltype. |
| Hvad skal være synligt efter et nederlag? | Navn, tab og sidste dækning samt ét muligt nyt valg. Stil et åbent spørgsmål om næste forsøg. |

### Prøv begge veje

- [ ] **Genkend.** Åbn et nyt spil. Find typen på billede og kendetegn, før navnet er kendt. Alle figurer kan læses fra start. Tjek at **Mødt** først sættes ved faktisk ankomst og bevares efter genåbning.
- [ ] **Fra fjende til forsvar.** Vælg en bølge med en ny regel. Slå op, vælg et lovligt modtræk, gå to skridt tilbage og prøv det på det ønskede sted. Kan spilleren forklare, hvad der bør ske?
- [ ] **Fra forsvar til fjende.** Skeln mellem **Virker godt mod** og **Går fri**. Tjek almindeligt angreb, aktiv evne og delvis virkning hver for sig. Et [søgefund på »løber«](../research/bloons-opslag.md#kan-man-finde-en-evne-på-navn) kan være en advarsel.
- [ ] **Sammenlign.** Kør samme bølge med samme budget, først med det gamle forsvar, dernæst med en ændring. Hold sted, helt, bølgehastighed og øvrige valg så ens som muligt. Notér ændret tab, ventetid og hvad spilleren så. Skriv nul effekt, hvis turen blev lige svær.
- [ ] **Kom tilbage.** Åbn tabte liv efter et gennembrud, læs om typen og prøv igen. Hvis den direkte vej mangler i dit spil, tegn den i [skærmkortet](design-tjekliste.md#tegn-forbindelserne). Genstart fra det lovede tidspunkt.
- [ ] **Kontrollér både data og forklaring.** Kør [leksikonprøverne](../tests/leksikon.test.js), [bølgeprøverne](../tests/felttog.test.js) og [prøverne for særlige forsvar](../tests/nye-forsvar.test.js). Bed derefter en ny spiller beskrive forskellen mellem Skjoldbærer og Knækbrødsvagt uden dine stikord. Gem [svaret ordret](forstaar-spilleren.md#skriv-hvad-du-fandt).
