# Hvad gør den kringle? · Plan og afprøvning af Svenskerne Kommer!

Spilleren kan se Kronkringlen kaste bagværk, men savner en forklaring på, hvad der sker ved et træf. Det samme spørgsmål skal være let at besvare for alle figurer. Brug [arbejdslisten](../TODO.md) til at følge arbejdet. Planen tog udgangspunkt i `7b7a369`. [Resultaterne](#resultater-og-begrænsninger) beskriver den gennemførte afprøvning.

## Besluttet sammen med spilleren

- Vis alle svenskere fra første åbning af leksikonet. Markér dem, man allerede har mødt.
- Tilbyd en frivillig bygningsquiz. Når den er slået til, skal et spørgsmål kunne overraske midt i kampen. Spillet sætter automatisk bølgen på pause. Rigtigt svar giver ekstra guld. Forkert svar giver hverken bonus eller straf.
- Lav både længere rejser som Københavnerrejsen og korte missioner med særlige regler.
- Giv forklaringerne en lille, venlig vittighed, der hjælper spilleren med at huske virkningen. Ved Pølsevognen kan der stå »Svenskerne kan ikke modstå en dansk pølse med ristede løg. Kongen har madpakke med.« Vis de præcise tal ved siden af.

Her følger de oprindelige forslag. De præcise tekster og regler i spillet kan følges i [spilguiden](../docs/spilguide.md).

## 1. Gør effekten tydelig, før man køber

I dag står der »Bager i pauserne«. Det kan læses som pausen mellem bølgerne. Faktisk begynder hver bølge med to kringler, og bageren arbejder under hele bølgen, så længe der er plads på bakken. Tårnpanelet viser antallet, men forklarer ikke, hvad der sker, når det rammer nul.

### Kronkringlen som første eksempel

**På byggekortet**

Kaster kringler mod én svensker ad gangen. En fyldt bakke giver flere hurtige træf.

**Når du trykker på bageren**

Hver kringle tager 45 livspoint fra én svensker. Bageren begynder bølgen med to kringler og bager en ny på 1,6 sekund. Der er plads til fire på bakken. Når den er tom, må du vente på den næste kringle.

**I leksikonet**

Stil bageren ved det sidste sving. Så kan den nå at fylde bakken, før de første svenskere kommer. Med fire på bakken kan den kaste fire gange på under ét sekund. Mod en lang, tæt kø slipper kringlerne hurtigt op. Prøv at sætte en Pølsevogn ved siden af, så løberne må vente.

| Valg | Det får du |
|---|---|
| Niveau 1 | 45 i grundskade pr. kringle. Med fire på bakken kan en enkelt stærk svensker miste 180 livspoint. |
| Niveau 2 | 84 pr. kringle og længere rækkevidde. |
| Niveau 3 · Natbagning | 138 pr. kringle og plads til seks. Du behøver ikke trykke på noget. |
| Niveau 3 · Søndagsåbent | 138 pr. kringle og plads til fire. Tryk, når bakken er tom og en flok er tæt på. Op til fire af de forreste i området mister 90 livspoint hver, og bakken fyldes straks. Alle dine Kronkringler deler én aktivering pr. bølge. |

- [x] Vis fx **3 af 4 klar** og **Tom bakke · Bager næste kringle** med et lille symbol i det eksisterende panel. Skeln mellem tom bakke og ingen mål i nærheden. Tal skal følge niveau, tempo og aktive bonusser.
- [x] Giv alle tolv forsvar en kort virkning, et eksempel på god placering, en begrænsning og en forklaring af begge valg på niveau 3. Hent tal fra spillereglerne, så en balanceændring også retter kortene.
- [x] Vis den vigtigste forklaring både i byggemenuen, på et placeret tårn og i håndbogen. Gør den tilgængelig med et tryk på mobil. Bevar den lille byggemenu.
- [x] Gennemgå heltene på samme måde. Skeln mellem den automatiske puls, den blå evne, den faste bonus og områdeevnen. Vis altid hvem evnen kan nå, og hvornår et tryk gør en forskel.

### Første udkast til de øvrige kort

| Forsvar | Kort forklaring på niveau 1 |
|---|---|
| Livgarden | Rammer én ad gangen næsten to gange i sekundet. Vælg **Hurtigst** for at fange Fikaløbere. Knækbrødsvagter går fri. |
| Tivolikanonen | Hver svensker tæt på nedslaget mister 43 livspoint. Lad flokken samle sig i et sving. Krebsegæster går fri. |
| Snedronningen | Bremser alle i cirklen med 40 %, så andre tårne får flere træf. Vasaløbere glider lige igennem. |
| Ørsteds lyn | Lynet springer fra den første svensker til op til to naboer. Det virker bedst i en tæt flok. Midsommerdansere går fri. |
| Rådhusklokken | Får tårnene i cirklen til at angribe 25 % hurtigere. Dækker to klokker samme tårn, tæller kun den stærkeste. |
| Den Kgl. Mønt | Tjener 25 guld for hver hel bølge, du klarer. Bygger du midt i en bølge, tæller den næste først. I lange spil vises i stedet 5 guld og grænsen på én mønt. |
| Solvognen | Første træf tager 12 livspoint. Hvert nyt træf på samme mål tager 3 mere, op til 24. Ved målskift starter den forfra. Luciabærere går fri. |
| Jellingstenen | Mærker én svensker med en rune. I tre sekunder gør dine tårne 35 % mere skade på den svensker. Stil stenen lige før et sving med flere tårne. |
| Dybbøl Mølle | Blæser de tre forreste i cirklen tilbage, så de må gennem dit forsvar igen. Kong Kanel tager skade, men bliver stående. |
| Grisetåodde Fyr | Lyser gennem op til fire svenskere på række. Stil det for enden af en lige vej. Luciabærere går fri. |
| Pølsevognen | Får de to hurtigste til at vente i 0,7 sekund. Der går fire sekunder, før samme gæst kan stoppe ved en vogn igen. Kong Kanel går forbi. |

**Prøve med en ny spiller.** Lad spilleren læse kortet, vælge en plads og se en hel bølge. Bed spilleren forklare, hvorfor bageren af og til står stille, og hvornår det betaler sig at bruge Søndagsåbent.

## 2. Ét leksikon med alle figurer

- [x] Saml **Svenskere**, **Forsvar**, **Helte**, **Steder**, **Missioner** og **Spilleregler** under én knap i pausen. Genbrug de eksisterende kort, replikker, kilder og nærbilleder. Bevar genvejene til bølgeoversigten og Bybogen.
- [x] Vis alle elleve svenske portrætter med navn og et let genkendeligt kendetegn. Et åbent opslag skal vise figuren, som den ser ud på banen, en afspillelig replik, fart, særlige evner, liv ved passage og konkrete modtræk. Link direkte til de relevante forsvar og tilbage igen.
- [x] Giv opslaget mærket **Mødt** første gang typen faktisk kommer ind på banen. At læse i leksikonet eller se næste bølge tæller ikke. Vis fx **Mødt 4 af 11**. Gem på tværs af baner og i spilkopier. Ældre spil uden historik skal stadig åbne.
- [x] Vis den aktuelle bølges tal, når opslaget åbnes fra kampen. I den generelle oversigt skal første møde skelne mellem Hurtig og de lange spil. Forklar ukendte ord som *grundskade*, *immun* og *målvalg* med et kort eksempel.
- [x] Åbn det rigtige opslag fra en fjende i bølgeoversigten eller fra et tårn. **Tilbage** skal føre til det samme kort og bevare pause, udsnit og valgt plads.

### Indhold til de elleve opslag

Tallene viser første bølge i de nuværende spil. En streg betyder, at figuren kun findes i de lange spil.

| Svensker | Se efter | Hurtig | Langt spil | Hvad gør den, og hvad kan du gøre? |
|---|---|---:|---:|---|
| Blåfrakke | Blå trekantet hat med gul kant | 1 | 1 | Går i flok. Lad Tivolikanonen ramme flere i svinget. |
| Fikaløber | Kanelbolle på huen | 2 | 2 | Overhaler de andre. Vælg **Hurtigst** hos Livgarden. |
| Dalahest | Rød træhest | 4 | 3 | Hurtig og sej. Sæt Snedronningen ved et langt sving. |
| Skjoldbærer | Rundt skjold med gult kors | 3 | 4 | Har mange livspoint. Skjoldet giver ingen immunitet. Lad Solvognen holde fokus. |
| Kong Kanel | Krone og rød kappe | 5 | 10 | I Hurtigs finale og på hver tiende bølge i lange spil kalder han fire løbere ved halvt liv. Han går forbi Pølsevognen. Sparer du en evne til løberne, kan Solvognen blive på kongen. I en lang finale koster han alle resterende liv ved passage. |
| Knækbrødsvagt | Rundt knækbrød | – | 5 | Går fri af Livgarden. Stil fx Ørsteds lyn ved samme sving. |
| Vasaløber | Ski og kvast på huen | – | 7 | Glider gennem frost. Pølsevognen kan stadig få løberen til at vente. |
| Krebsegæst | Røde kløer og festhat | – | 12 | Tivolikanonen kan ikke ramme. Brug Livgarden. |
| Midsommerdanser | Blomsterkrans | – | 15 | Undgår lyn. Brug Tivolikanonen mod en tæt danseflok. |
| Luciabærer | Lyskrans | – | 18 | Hverken fyret eller Solvognen kan ramme hende. Prøv Ørsteds lyn. |
| Fladpakke | Papkasse med blå bånd | – | 22 | Når pakken går i stykker, slipper to Fikaløbere ud. Dæk det sidste sving. |

## 3. Frivillig bygningsquiz midt i kampen

- [x] Tilføj **Bygningsquiz** før start og i pausen. Forslag til første prøve er slået fra ved første besøg og husket derefter. Spil med quiz slået fra skal følge den eksisterende økonomi.
- [x] Brug Bybogens 51 spørgsmål med kilder, tre pr. sted. Vælg blandt spørgsmål om den aktuelle bane. Giv spilleren en kort vej fra leksikonet til stedets fortællinger inden kamp.
- [x] Vælg et overraskende tidspunkt under en aktiv bølge. Frys bevægelse, evner, nedtællinger og musik, mens spørgsmålet er åbent. Undgå at åbne oven på byggeri, et andet vindue eller midt i en trækbevægelse. Spillerens sidste tryk må ikke vælge et svar.
- [x] Vis tre svar og **Spring over** uden tidsfrist. Forklar det rigtige svar med én sætning og en henvisning til historien. Vis gevinsten i guldbeholdningen. Forkert svar eller spring over ændrer hverken liv, guld eller stjerner.
- [x] **Fortsæt** vender tilbage til samme øjeblik, tempo og kamera, også i Gadeblik. Bevar en eventuel anden pause. Bybogens frie øvespørgsmål kan stadig give stempler og gentages uden at udløse kampguld.
- [x] Afprøv som udgangspunkt **20 guld** for et korrekt svar, ét spørgsmål på ti bølger og højst tre forskellige spørgsmål pr. lang kamp inklusive frit spil. Mål om det ændrer udfaldet for meget på Svær. Alle missioner skal kunne vindes uden bonus.
- [x] Gem udfaldet sammen med den relevante bølge. Ved genindlæsning eller nyt forsøg skal et korrekt svar tælle præcis én gang i den genskabte økonomi. Et forkert svar må ikke blive til et nyt gæt ved at lukke fanen. Afprøv også kopi til en anden enhed.

**Eksempel fra Christiansborg**

Hvor mange kroner havde spiret i 1928?

**Tre**　 **Én**　 **To**　 ·　 **Spring over**

Ved rigtigt svar vises fx »Rigtigt! +20 guld«. Efter svaret får alle forklaringen »Spiret havde én krone i 1928. Først i 1934 kom de sidste to på.« Se [Bybogens kort med kilde](../src/steder.js).

## 4. Flere missioner

Bevar Københavnerrejsen og dens gemte hold. Forslagene her bruger steder og figurer, der allerede er i spillet. De korte missioner skal give en anderledes situation fra første bølge. De 17 eksisterende kanelopgaver kan stadig vælges separat.

| Forsøg | Sted eller rute | Mål og særlig regel |
|---|---|---|
| **Bagerens sidste chance** · kort | H.C. Andersens Hus | Hold tre små optog med en Kronkringle ved sidste sving. Første gruppe viser bakken, næste kommer uden langt ophold, og den sidste gemmer en Fladpakke. Få alle gemte løbere standset. |
| **Den store skitur** · kort | Rubjerg Knude Fyr | Hold tre bølger med Vasaløbere uden at miste liv. Vælg mellem en mølle og en pølsevogn som hjælp til Snedronningen. |
| **Klokken slår** · kort | Aarhus Rådhus | Vind fem bølger med plads til tre angribende tårne og en Rådhusklokke. Vælg selv hvor klokken giver mest tempo. |
| **På tværs af Jylland** · rejse | Ribe Domkirke → Jellingmonumenterne → Aarhus Rådhus | Vind tre baner med én helt og fire valgte forsvar. Du må skifte ét forsvar inden sidste stop. Se næste banes særlige svenskere før skiftet. |
| **Fra eventyr til ringborg** · rejse | H.C. Andersens Hus → Storebæltsforbindelsen → Trelleborg | Behold Andersen og fire forsvar hele vejen. Hvert stop byder på et nyt optog, fra hurtige løbere over lyskranse til Fladpakker. |

- [x] Vis rute, varighed i bølger, særlige regler og sejrsmål, før spilleren vælger hold. Vis undervejs, hvad der mangler, og giv en konkret forklaring ved nederlag.
- [x] Knyt hvert stop til en detalje fra Bybogen, fx uret på rådhuset eller portene på Trelleborg. Tilbyd nærbilledet efter et stop. Lad spilleren fortsætte uden at besvare en quiz.
- [x] Lad hver mission huske hold, stop, bølge og gennemførelse. Test skift mellem missioner, Københavnerrejsen og almindelige kampe uden tab af fremskridt. Åbn også en kopi fra før udvidelsen.

## 5. Rækkefølge og kontrol

1. Afprøv Kronkringlens tekster og **Bagerens sidste chance** sammen. Kan spilleren forklare effekten og ændre sin placering efter første forsøg?
2. Udvid til de øvrige kort. Tjek alle elleve portrætter mod de faktiske figurer, og prøv at finde et modtræk fra både bølgeoversigten og leksikonet uden at miste sin plads.
3. Prøv quizzen på Christiansborg med rigtigt, forkert og oversprunget svar ved 1× og 3×. Gentag efter nederlag, genåbning og i Gadeblik. Sammenlign samme spil med og uden quiz.
4. Afprøv hver mission, justér budget og bølger, og test skærmlæsbarhed og betjening på telefon i begge retninger, tablet og computer. Dokumentér hvilke prøver der er simulerede, og hvilke der er spillet af mennesker.

### Hvor arbejdet starter i koden

- [Forsvar og bagehastighed](../src/nye-forsvar.js) · [Kampregler](../src/game.js) · [Evner](../src/evner.js) · [Tårnpanel](../src/abilities.js) · [Håndbog](../src/handbook.js) · [Bagerens prøver](../tests/nye-forsvar.test.js)
- [Svenske kort](../src/army.js) · [Bølger og immunitet](../src/felttog.js) · [Modtræk](../src/wave-guide.js) · [Figurer på banen](../src/pieces.js)
- [Helte og Bybogen](../src/collection.js) · [Spørgsmål og kilder](../src/steder.js) · [Rejser](../src/expedition.js) · [Gemte spil](../src/progress.js) · [Spilkopier](../src/saves.js)

## Resultater og begrænsninger

- **Kronkringlen.** På en telefon kan man trykke på **Læs kort** uden at bruge guld. Det placerede tårn viser antal, bagetid og forskel på en tom bakke og manglende mål. [Kortprøven](../tools/forklaring.mjs) dækker mus og berøring, og [motorprøverne](../tests/forklaring.test.js) sammenholder teksterne med reglerne.
- **Seks missioner.** Alle 71 nye bølger på ni stop kan vindes uden quizguld i [simulationen](../tests/missioner.test.js). I en første sammenligning klarede den samme opstilling otte af ni stop uden aktive helteevner. Vi sænkede tilskuddet mellem bølgerne ved de senere stop på de to nye rejser. Med 90, 65 og 45 guld på de tre stop klarede den seks af ni uden aktivering og ni af ni med. [Browserprøven](../tools/missioner.mjs) gennemførte bagerens mission med alle fem liv.
- **Quizøkonomi.** [Balancetesten](../tools/quiz-balance.mjs) sammenligner syv faste strategier på alle 17 baner på Svær. Med en fast placering af spørgsmålene og tre rigtige svar fik kampene op til 60 ekstra guld. Uden quiz vandt strategierne 32 af 119 kampe. Med quiz vandt de 33. Kun Hammershus med strategien `aktiv` gik fra nederlag i bølge 79 til sejr med ét liv. Det er en sammenligning af automatiserede valg, ikke et estimat af spillernes sejrsrate.
- **Spilkopier.** [Prøverne](../tests/leksikon.test.js) omfatter ældre kopier, seks uafhængige missioner, holdskift, ugyldige data og quizsvar før og efter genåbning eller nyt forsøg. Tidligere versioner gemte ingen mødehistorik, så første registrering af en svensker kræver et nyt møde.
- **Betjening.** Chromium og WebKit viste 3D-figurer og håndterede skift mellem kapitler, tårn, bølge og mission. [Leksikonprøven](../tools/leksikon.mjs) bruger seks skærmstørrelser. [Quizprøven](../tools/quiz.mjs) sammenligner før og efter pause, inklusive tempo og kameraretning i Gadeblik. Bybogens 51 stempler er prøvet separat.
- **Åben prøve.** Lad nye spillere forklare bagerens ventetid og de to valg på niveau 3 efter første spil. Test også på fysiske telefoner og tablets. Der er brugt emuleret berøring og browserprofiler.
