# Svenskerne Kommer! · Hvad skal spilleren lære af en bølge?

Designundersøgelse · 13. december 2026 · [spilversion 827dcbb](https://github.com/svartalfheim-dk/svensker-kommer/tree/827dcbb)

**Min anbefaling er at bruge næste iteration på én fremragende kamp på Christiansborg.** Spilleren skal kunne opdage, at løberne overhaler de tunge, se hvor det sker, vælge om de vil samle flokken eller dele den op og forstå udfaldet. Først derefter giver det mening at brede ændringerne ud til de andre 16 steder.

Baggrunden er feedback fra én spiller om første bølge, tæt trafik og kongernes rolle. Spilleren fremhævede banerne, humoren og det venlige udtryk. Bevar derfor arkitekturen, de små figurer og replikkerne. Undersøg, hvornår de konkurrerer om opmærksomheden.

Undersøgelsen bygger på udviklerkilder, spillerbeskrivelser, læsning af vores kildekode og 527 automatiske gennemspilninger. Jeg har valgt referencespillene efter hvilke designspørgsmål de kan besvare. Det er en mekanikanalyse uden salgsliste eller egne spiltests af konkurrenterne. Alle forsøg med nye regler nedenfor er forslag eller lokale simuleringer.

## 1 · Hvad Bloons TD 6 gør med tiden

### En fjende kan være en lektion

Se på rækkefølgen i standardspillet. Specialtilstande og begivenheder kan have andre runder. Tabellen er min analyse af spillerens beslutning ud fra [rundeguiden](https://btd6game.wiki/guides/btd6-rounds-to-watch) og [den spillerredigerede rundeliste](https://bloons.fandom.com/wiki/Rounds_%28BTD6%29).

| Runde | Hvad kommer der? | Hvilken antagelse bliver afprøvet? | Overført til København |
|---|---|---|---|
| 24 | En grøn Camo | Kan mit forsvar overhovedet opdage den? | Vis den første Fikaløber alene med fri vej. Lad spilleren se overhalingen. |
| 28 | Lead | Kan dét, der rammer, også gøre skade? | Lad en Skjoldbærer blive i synsfeltet længe nok til at vise forskellen på mange små træffere og opbygget varme. |
| 40 | Første MOAB | Kan vi både klare et stort mål og det, der kommer ud af det? | En kort kongelig generalprøve med en lille eskorte efter kongen. |
| 59 | Camo Lead | De to svar skal virke samme sted. To forsvar i hver sin ende kan stadig fejle. | Lad løberne indhente skjoldene præcis dér, hvor det første forsvar låser sit mål. |
| 63 | Tre tætte grupper med keramik blandt Lead | Hvor ofte kan vi gentage vores stærkeste svar? | Læg en lille pause mellem to optog. Kan spilleren klare det første uden at bruge begge evner? |

**Runde 63 fortjener et nærstudie.** Der er 122 Ceramic og 75 Lead. Keramikken er fordelt på 40, 40 og 42. Én voldsom effekt kan få første gruppe til at ligne en let sejr. Så kommer samme opgave igen, mens evnen måske stadig lader op. Spilleren kan investere i vedvarende gruppeskade, gemme en evne eller fordele forsvaret over flere sving. Den manøvre forsvinder, hvis alt ankommer som én lang strøm. [Rundedata](https://btd6data.com/tools/rounds/63) og [spilleranalyse af grupperne](https://bloons.fandom.com/wiki/Round_63_%28BTD6%29).

Hos os er en aktiv tårnevne delt inden for typen og kan bruges én gang pr. bølge. Et ekstra eksemplar giver derfor ingen ekstra aktivering. Vi kan skabe samme overvejelse med to tydeligt varslede grupper og bevare vores enklere regler. Vis fx **“2 optog · flest ryttere i det sidste”** og **“Ravdrage brugt · klar næste bølge”**. Det skal være muligt at vælge en anden løsning, selv om man brugte evnen tidligt.

### Hvorfor det gør en forskel at flytte et tårn

Bloons skelner mellem skade på hvert mål og hvor mange forskellige mål en del af et angreb kan ramme, kaldet *pierce*. Dertil kommer angrebshyppighed, retning og lag, der kan frigive nye mål. Et projektil langs et lige stykke har flere chancer for at udnytte sin kapacitet end et projektil på tværs. Det afhænger af angrebstypen. [Pierce](https://bloons.fandom.com/wiki/Pierce), [skade](https://bloons.fandom.com/wiki/Damage) og [målprioriteter](https://bloons.fandom.com/wiki/Targeting_Priority).

Et tænkt regnestykke viser hvorfor. Et angreb med 6 skade på ét mål og et med 2 skade på op til tre mål har begge et loft på 6 pr. træfferunde. Mod en ensom konge giver det første tre gange så meget. Mod tre små mål med 2 liv bruger det første 4 skade forgæves. Ét samlet tal for skade pr. sekund skjuler denne forskel.

Vores spil regner direkte på afstande. Det ville være misvisende at lære spilleren at sigte langs en vej. Vis i stedet ved placering de vejstykker, der er inden for rækkevidde. På Amalienborg kan ét sted dække to passager. På et tag bliver radius 25 % større. Vis forskellen direkte på vejen. En spiller kan derefter vælge lang kontakt med samme mål til Solvognen eller et mødepunkt for Tivolikanonen. [Beregning af rækkevidde og angreb](../src/game.js).

### Hvorfor en opgradering kan ændre planen

[Ninja Kiwi beskriver tre grene og helte](https://store.steampowered.com/app/960090/Bloons_TD_6/). Ved almindelig [krydsopgradering](https://bloons.fandom.com/wiki/Crosspathing) kan man kombinere to af tre grene. Med én hovedgren over trin to stopper sidegrenen senest på trin to. Et valg som 3–0–2 lukker således den midterste vej. Man køber også et fravalg. [Heltene](https://bloons.fandom.com/wiki/Heroes_%28BTD6%29) får erfaring undervejs, og spilleren kan bruge kampens penge på at fremskynde udviklingen.

I ti danske bølger er to slutvalg nok til at teste princippet. I vores [beregning af trin tre](../src/game.js) beholder begge veje samme grundskade og rækkevidde. Den aktive vej beholder specialet på trin to og får en [fælles evne](../src/evner.js). Vis præcis, hvad spilleren opgiver på én linje under hvert valg.

| Valg | Hvad fortæller vi spilleren? | Hvilken situation skal retfærdiggøre købet? |
|---|---|---|
| Middagssol | Samme mål får op til tredobbelt skade ved fuld varme. Målskift nulstiller varmen. | Lang ubrudt kontakt med kongen |
| Ravdrage | Op til dobbelt skade fra varme. Kald dragen i 7 sekunder én gang pr. bølge på tværs af alle Solvogne. | To grupper passerer forskellige steder på banen |
| Træn Holger | Ved 2 af 3 erfaring koster næste trin 40 guld nu. Vent én gennemført bølge med helten, så kommer trinnet gratis. | Er næste bølge farlig nok til at betale for et forspring? |

De to varmegrænser følger af 25 % ekstra pr. trin med henholdsvis otte og fire trin. De er lofter. Et tårn, der hele tiden skifter mål, når dem sjældent. Vis en lille varmemåler på det valgte tårn. **Stærkest** vælger efter resterende liv ved hvert angreb. To næsten lige stærke mål kan skifte plads i prioriteringen. Vis den aktuelle forbindelse, før vi overvejer en ny knap til at fastholde målet.

### Bossen som en tidsplan spilleren selv påvirker

I den særskilte bossaktivitet udsender Bloonarius grupper ved markerede livsgrænser. Ved tre mærker ligger de ved hver fjerdedel. Høj skade kan udløse næste gruppe, før den foregående er ryddet. Dermed får spilleren grund til at holde øje med både livsbjælke og vej. [Bossdata](https://btd6data.com/bosses/bloonarius) og [beskrivelse af udløsere](https://bloons.fandom.com/wiki/Bloonarius_the_Inflator_%28BTD6%29).

Hos os angriber tårne automatisk. Hvis spilleren mangler styring, kan det føles som en straf at være dygtig. Afprøv én markeret begivenhed ved halvt liv, med synligt forvarsel og plads på vejen. Se afsnit 5.

### De mindre synlige designvalg

- **Effekter kan skrues ned.** Ninja Kiwi tilføjede særskilt skalering af projektiler og effekter efter spillerønsker. I en miniatureby kan vi dæmpe konfetti, lys og snak under trængsel. Bevar information om stop, mål og bossfase. [Udviklernes opdateringsnoter](https://store.steampowered.com/news/posts/?appgroupname=Bloons+TD+6&appids=960090&enddate=1701822357&feed=steam_community_announcements).
- **Et nederlag kan være et eksperiment.** I Challenge Editor kan man afprøve afgrænsede regler og gentage en runde. Det gør det muligt at ændre én ting og se forskellen. [Challenge Editor](https://bloons.fandom.com/wiki/Challenge_Editor). Hos os bør **Prøv bølgen igen** genskabe starttilstanden før indkøb, med samme indgangsguld, liv, erfaringspoint og brugte ressourcer. Genbrug [lagringsarbejdet](../src/progress.js) efter kontrol af tidspunktet for gemning. Undgå dobbelt indkomst.
- **Genbrug af baner.** [Odysseys, opgaver og udfordringer](https://store.steampowered.com/app/960090/Bloons_TD_6/) giver nye formål til kendte redskaber. Et dansk forsøg kunne være en rejse over tre eksisterende baner med den samme valgte helt og fire valgte tårntyper. Afprøv først om mindst to forskellige hold kan vinde rejsen.

## 2 · Fire andre spil løser fire andre problemer

### Plants vs. Zombies · Hvilken handling viser reglen?

George Fan viser, hvordan en kort instruktion kan falde sammen med spillerens første nyttige handling. Man ser også på figuren, hvad der er særligt ved den. Se [Fans GDC-slides](https://media.gdcvault.com/gdc2012/slides/Design%20Track/Fan_George_How%20I%20Got.pdf) og [referatet af foredraget](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan).

Vores [hovedknap](../src/ui.js) skifter mellem **Placér helt**, **Annullér**, **Placér her**, **Start bølge** og senere en helteevne. Det er økonomisk på mobil, men en ny spiller, der leder efter Start, skal opdage en usynlig forudsætning. [Øvebanen](../src/coach.js) er valgfri. Gør første handling forståelig på enhver almindelig bane.

1. Vis **“Placér Holger Danske, så kan du starte bølge 1”** ved portrættet. Brug spillerens valgte navn. Lad tryk på en ledig flade virke direkte.
2. Ved valg vises en midlertidig figur, dens cirkel og den del af vejen, pulsen når. Markér fri jord kortvarigt uden permanente plusser. Et ugyldigt tryk forklares lokalt, fx **“På vejen går svenskerne. Prøv græsset ved siden af.”**
3. Når spilleren bekræfter, fremhæves **Start bølge 1**. Tårne er valgfrie her. Giv et diskret forslag før start, hvis der ikke er bygget et tårn. Bevar muligheden for at vente.
4. Ved første puls blinker det ramte område kort. Lad den aktive evne få sin egen opfordring, når der er mål. Fjern hjælpen ved mestring. Den skal kunne findes igen.

### Kingdom Rush · Hvornår er det værd at skynde sig?

[Kingdom Rush](https://store.steampowered.com/app/246420/Kingdom_Rush___Tower_Defense/) bruger bl.a. tropper på vejen og specialiserede forsvar. Fysisk og magisk modstand giver fjender forskellige svagheder. I [guiden til den oprindelige udgave](https://ayumilove.net/KINGDOM-RUSH-WALKTHROUGH-GUIDE/) belønnes tidligere indkaldelse af bølger med guld og hjælp til genopladning. [Spillernes oversigt over modstand](https://kingdomrushtd.fandom.com/wiki/Armor_and_Magic_resistance) beskriver hvorfor to ellers ens angreb kan give forskellige resultater.

Vi har gratis tænkepause ved indkøb og ressourcer, der nulstilles ved bølgeskift. Overlappende bølger rejser straks spørgsmål om Møntens udbetaling, heltens erfaring og dobbelte aktiveringer. Behold roen ved indkøb. Afprøv i en frivillig veteranudfordring én knap til at kalde **andet optog i samme bølge** frem for en lille bonus. Ingen nulstilling af evner. Mål om det bruges både tidligt og sent. Hvis erfarne spillere altid trykker straks, giver valget for lidt modstand.

[Ironhides beskrivelse af de to helte i Alliance](https://www.ironhidegames.com/News/Details/341) er en anledning til at spørge, hvad spilleren skal holde øje med samtidig. Hos os har en helt allerede en lokal puls, en særlig evne og senere en ekstra områdeevne. Gør forskellen synlig med **Her ved helten** og **Forrest på vejen** for Holger. Bohrs Lysspektrum deler en pulje på 520 skade med højst 260 til hver. To mål får op til 260 hver, ti får 52 hver. Her kan forhåndsvisning af antal mål ændre tidspunktet for trykket.

En vigtig advarsel fra samme studie kommer fra arbejdet på Genesis. Holdet [beskrev problemer med gentagelser](https://www.ironhidegames.com/News/Details/502) og [fjernede permanent udvikling af hvert enkelt tårn](https://www.ironhidegames.com/News/Details/522). Behold den korte udvikling i kampen. Brug Bybogens stempler til lokalhistorie og valgfrie udfordringer. En ny spiller på Ribe Domkirke skal kunne vælge et godt forsvar uden først at gentage Christiansborg.

### Defense Grid · Hvornår opdager jeg min fejl?

I [spillerguiden til Defense Grid](https://steamcommunity.com/sharedfiles/filedetails/?id=218777908) beskrives, hvordan fjender henter kerner, der efter nederlag flyder tilbage og kan samles op igen. Spændingen varer ved efter første gennembrud. En direkte overførsel ville kræve en returrute gennem vores miniaturebyer.

Prøv først en billigere løsning. Når en Fikaløber passerer sidste forsvar, markeres den kort ved udgangen. Efter bølgen kan man trykke på **“3 Fikaløbere slap forbi · 3 liv tabt”** og se sidste sted, de var inden for rækkevidde. Foreslå **Hurtigst** hvis et kompatibelt tårn stod i nærheden. Undlad at påstå at det ville have vundet kampen. Undgå beregnede advarsler om sikkert tab, mens spilleren stadig har en evne.

### Emberward · Hvad bidrager stedet med til taktikken?

I [Emberward](https://store.steampowered.com/app/2459550/Emberward/) bruges begrænsede byggeklodser til både at forme ruten og finde gode tårnplaceringer. Spilleren er med til at skabe sin egen bane. Vi kan bevare virkelighedstro gader og gøre valget af udsigtspunkt vigtigere.

- **Christiansborg** lærer spilleren at finde et sving, hvor hurtige enheder indhenter de langsomme.
- **Amalienborg** kan belønne dobbeltdækning på tværs af pladsen. Sammenlign to billigere tårne med ét opgraderet på taget.
- **Kastellet** kan sende adskilte grupper med lang afstand mellem dem, så varig dækning bliver værdifuld. Test, at de også ankommer adskilt efter første opbremsning.
- **Aarhus Rådhus** kan bruges til en prøve af overblik. Vis ruten kort fra indgang til udgang i begge mobilretninger og undersøg, om spillerne kan finde et godt sted uden først at bruge zoom.

De fire forslag skal vurderes på de faktiske kort. Brug en valgfri lille detalje fra Bybogen mellem bølgerne. En spiller, der kigger nærmere på bygningen, skal vende tilbage til samme kamera og samme planlægningspause.

## 3 · Hvilke regler kan spilleren faktisk se?

[Spilmodellen](../src/game.js) har fem grundtyper. Tallene her er før banefaktor og stigende liv gennem bølgerne.

| Type | Grundliv | Fart | Tab ved passage | Hvad bør hærkortet sige? |
|---|---:|---:|---:|---|
| Blåfrakke | 50 | 2,08 | 1 | Går i flok. Tivolikanonen rammer flere på én gang. |
| Fikaløber | 47 | 4,15 | 1 | Næsten dobbelt fart. Vælg Hurtigst, eller sæt farten ned med Snedronningen. |
| Dalahest | 140 | 2,90 | 2 | Både hurtig og sej. Dæk et langt vejstykke. |
| Skjoldbærer | 244 | 1,65 | 2 | Mange liv. Lad Solvognen holde strålen på samme mål. |
| Kong Kanel | 1.020 | 1,64 | 8 | Dybbøl Mølle kan ikke skubbe ham. Holgers Kæmpeskridt kan. |

**Skjoldet lover mere, end det gør.** Skjoldbæreren har mange liv, og almindelig skade virker fuldt ud. Jellingstenen forstærker skade mod flere typer. Der er ingen skjoldregel, der kræver den. Test de korrekte beskrivelser før vi indfører modstand. Hvis figuren stadig virker anonym, prøv et synligt engangsskjold der knækker efter en lille mængde skade fra enhver kilde. Flyt liv til skjoldet, så samlet holdbarhed er uændret i første test.

[Hærkortet](../src/ui.js) viser antal, replik og fx “8 liv”. Det tal er prisen for at lade kongen slippe igennem. Skriv **“Koster 8 liv ved passage”**. Vis første nye type før start med ét råd og dens form i samme vinkel som på banen. Behold den svenske replik i kortet. Når H.C. Andersen forvandler hele flokken til ænder, kan en krone og et lille skjold bevare identiteten på [figurerne](../src/pieces.js).

**Økonomi er også timing.** Den Kgl. Mønt koster 150, giver 25 pr. hel bølge og indbringer 45 ved salg. Efter fire bølger og salg har man 145, efter fem 170. Bygger man inden bølge 5 og sælger inden 10, er nettogevinsten 20. Et køb inden bølge 6 giver kun fire brugbare udbetalinger inden finalen. Vis derfor forventet beløb *inden sidste bølge* ved køb sent i kampen. Beregningen gælder grundtrinnet uden andre bonusser. Se [den tidligere analyse](spildesign.md) og [oversigten over evner](evner.md).

## 4 · Hvad 527 simulerede spil afslører

[Prøveprogrammet](../tools/boelgeproeve.mjs) bruger spillets egen model og [faste testplaceringer](../tools/plans.mjs). Kør `node tools/boelgeproeve.mjs` fra projektets rod. 11 varianter × 17 baner giver 187 spil. Fem af varianterne gentages på fire andre placeringsrækkefølger pr. bane, yderligere 340 spil. Forsøgene er deterministiske. De er hverken 527 forskellige spillere eller en vurdering af befolkningens vinderchancer.

**Kontrol.** Holger står på sidste testplads. Køb Tivolikanonen og Solvognen, færdiggør Solvognen først og dernæst Tivolikanonen. Fortsæt efter den faste liste i programmet med specialister. Vent til næste bølge ved pengemangel. Brug Kæmpeskridt fra sekund 8 og Kæmpebrøl fra sekund 11 på niveau 3, så snart spillet accepterer det. Tiden går i trin af 1/60 sekund. Hver variant sammenlignes med kontrollen.

### A · En måling af trængsel

For hver levende figur måles hver tiendedel sekund, om en anden figurs fodpunkt ligger mindre end 12 CSS-pixel væk i skærmplanet. Vi bruger [standardkameraet](../src/framing.js) og figurernes sideforskydning. Procenten er andelen af alle observerede figurøjeblikke på tværs af banerne. Tætte og lange bølger vejer derfor mere. Sidste kolonne ser kun på observationer af kongen i højformat.

| Forsøg | 390 × 844 | 844 × 390 | 1440 × 900 | Konge på højkant |
|---|---:|---:|---:|---:|
| 0 · I dag | 58,2 % | 64,2 % | 30,6 % | 51,9 % |
| 1 · Vis figurerne ±0,46 fra midten i stedet for ±0,19 | 37,3 % | 54,3 % | 20,7 % | 35,6 % |
| 2 · 20 % længere intervaller efter første ekstra figur | 57,2 % | 62,4 % | 33,5 % | 45,4 % |
| 3 · Saml finalens to konger i én | 57,7 % | 63,7 % | 30,0 % | 43,3 % |

**Første prototype bør være to forskudte rækker.** Forskellen på højkant er 20,9 procentpoint. I den beregning ændrer vi kun tegnepositionen, så kampresultatet er pr. konstruktion identisk. Undersøg om fødderne stadig er på vejen i hårnålesving, og om lysglimt og markeringer følger figuren. I vandret format er over halvdelen stadig tæt på en nabo. Prøv også en tydeligere krone og færre samtidige talebobler.

12 pixel er en valgt afstand, ikke en valideret grænse for genkendelse. Modellen måler hverken silhuet, bygningsdækning, tekst, lyseffekter, brugerzoom eller telefonens sikre skærmområde. Et større kongedesign skal derfor vurderes med rigtige billeder. På en større figur kan samme afstand skjule flere naboer.

Hvorfor hjælper mere pause så lidt? De fem første starter allerede på vejen med 1,4 enheds afstand. Den næste ankommer efter 0,55 sekund. Resten følger med 0,734 sekund i første bølge og 0,50 sekund i sidste. Ved et halvt sekunds forspring når en Skjoldbærer 0,825 enhed frem. En Fikaløber bagved indhenter den på cirka 0,33 sekund efter sin egen start under fri bevægelse. Et længere interval flytter også mødet i forhold til tårnene. På Christiansborg faldt slutlivet fra 20 til 12 i forsøg 2, mens det steg fra 4 til 12 på Kronborg. Det er en balanceændring.

### B · Kan den samme indkøbsliste klare alt?

Placeringerne i denne måling er faste for at gøre forsøgene sammenlignelige. I [det færdige spil](../docs/spillets-valg.md#fri-placering-af-helte-og-tårne) vælger spilleren frit blandt egnede flader.

| Forsøg med faste testplaceringer | Sejre | Observation |
|---|---:|---|
| 0 · Specialist | 17/17 | 13 med alle 20 liv |
| 3 · Én samlet konge | 16/17 | Egeskov går fra 8 liv til nederlag |
| 4 · Solvognen vælger Stærkest | 16/17 | H.C. Andersens Hus går fra 20 til 1 liv. Utzon Center stiger fra 12 til 15. |
| 5 · Kæmpeskridt fra sekund 3 | 15/17 | Christiansborg og Kronborg tabes |
| 6 · Kæmpeskridt fra sekund 14 | 17/17 | Kronborg slutter med 18 liv |
| 7, 8, 9 · Ravdrage fra sekund 0, 8 eller 14 | 17/17 hver | Alle 51 spil slutter med alle 20 liv |
| 10 · Køb Ravdrage uden at aktivere | 17/17 | Kronborg slutter med 2 liv |

Det er fristende at konkludere, at dragens timing er ligegyldig. Men med disse pladser er der intet rum til at måle forbedringer, når alle ender på 20 liv. Derfor gentog jeg de fem relevante forsøg med tårnenes købspladser roteret én til fire positioner. Helten står fast, og hvert par har samme plan. Tabellen sammenligner slutliv på de samme 68 kombinationer.

| Valg | Sejre af 68 | Alle 20 liv | Flere liv end specialist | Færre liv |
|---|---:|---:|---:|---:|
| Specialist | 59 | 41 | – | – |
| Ravdrage fra 0 s | 66 | 43 | 21 | 7 |
| Ravdrage fra 8 s | 65 | 49 | 20 | 3 |
| Ravdrage fra 14 s | 66 | 50 | 22 | 2 |
| Ravdrage ubrugt | 58 | 35 | 0 | 10 |

**Dragen opvejer ofte en dårligere placering.** Den sene variant forbedrede 22 resultater og forværrede to. Om det er ønskeligt afhænger af spillerens oplevelse. En redning på et vanskeligt kort kan være selve højdepunktet. Før vi ændrer skaden, skal vi give Middagssol en bølge med et langt, frit udsyn til ét tungt mål og måle, om fordelen skifter. Registrer også tidspunkt for sidste træffer, højeste varme og antal målskift. Nuværende data viser udfaldet, men isolerer ikke årsagen til hvert tab.

### C · Hvad hvis der kun er én konge?

I forsøg 3 fjernes den sidste konge i bølge 10. Den første bliver på sin plads og får dobbelt liv, dobbelt dusør og koster 16 liv ved passage. Ingen nye evner eller ændringer i billedstørrelse. De øvrige figurer bag det fjernede indslag rykker en plads frem. På Christiansborg falder slutlivet fra 20 til 4. På Egeskov taber strategien nu. Med to konger kan spilleren nå at få dusør for én eller nøjes med at miste 8 liv. En enkelt stor figur ændrer også udbyttet af gruppeskade og gentagne træffere. Vi kan ikke ud fra forsøget adskille de effekter.

**Afprøv størrelse, koncentration af liv og ny adfærd hver for sig.** Første visuelle prøve kan bruge en konge i dobbelt højde i forhold til Blåfrakken og en alternativ udgave med mindre krop, stor krone og tydelig skygge. Næste forsøg varierer liv med fast tab på 8. Tilføj først derefter en fase.

## 5 · Spilbart forsøgsdesign på papir

På tværs af de 17 baner er antallet af hver type i hver tilsvarende bølge ens. De tre første deler rækkefølge. De øvrige kan flytte op til fire af én type i køen. Kortgeometri og livsfaktor skaber allerede reelle forskelle. [Formationerne](../src/game.js) kan suppleres med små manuskripter til udvalgte bølger. Behold samme samlede dusør i første forsøg og kontroller, hvad spilleren har råd til inden hver bølge.

| Bølge på Christiansborg | Hvad ser spilleren? | Hvad kan spilleren prøve? |
|---|---|---|
| 1 | En rolig række Blåfrakker efter helteplacering | Se pulsens rækkevidde og køb første forsvar |
| 2 | En synlig løber efter forgarden, derefter flere | Skift ét tårn til Hurtigst, eller byg ved næste sving |
| 3 | En langsom skjoldbærer først med luft bag sig | Sammenlign vedvarende fokus og mange små træffere |
| 4 | Dalaheste med tydelige mellemrum | Sænk farten, eller dæk mere vej. Vis heltens nye passive evne, hvis den netop er opnået. |
| 5 | Kongelig forløber med lille eskorte | Øv et langt mål og hold noget tilbage til følget |
| 6 | Løbere indhenter ryttere ved et varslet sving | Kombinér opbremsning med områdeeffekt |
| 7 | To adskilte grupper, den sidste størst | Gem en aktivering eller fordel to forsvar |
| 8 | En tæt gruppe efterfulgt af få hurtige | Brug den lokale helteevne i cirklen og gem en anden evne til fronten |
| 9 | En tung fortrop og forsinkede løbere | Sammenlign målprioriteter. Brug en anden silhuet til fortroppen, så finalens konge er unik. |
| 10 | Kong Kanel alene i front, en markering ved halvt liv | Vælg mellem vedvarende fokus og at rydde eskorte |

**Kongens fikapause.** Når livsbjælken når mærket, løfter kongen en kaffekop. En lille lyd og et tydeligt skilt varsler **“Fika om 3 sekunder”**. De næste løbere fra den eksisterende kø kommer derefter i et kort optog ved indgangen. Reservér dem på forhånd, udløs kun én gang, og lad ingen nye fjender dukke op foran sidste forsvar. Hvis kongen falder før mærket ved et stort træf, send de reserverede løbere som normalt ved indgangen. En langsom kamp skal stadig kunne afsluttes, hvis kongen når udgangen først. Afprøv uden lyd og med H.C. Andersens forvandling.

**Hvordan afgør vi om prototypen er bedre?** Følgende er foreslåede acceptmål, endnu uden menneskelige testresultater.

1. Giv fem nye spillere en vilkårlig almindelig bane uden hjælp. Mindst fire skal starte bølge 1 inden 30 sekunder og bagefter kunne pege på helten. Skriv altid ned, hvor den femte gik i stå.
2. Vis korte sekvenser fra samme sving med nuværende og forskudt opstilling. Byt rækkefølge mellem deltagerne. Prøv begge mobilretninger og en tablet. Bed spillerne finde kongen, den hurtigste og den der koster to liv. Registrer tid og fejl separat. Brug både lydløs tilstand og almindelige effekter.
3. Ved bølge 7 skal mindst fire af fem kunne fortælle, hvilken gruppe der er størst, før de starter. Spørg bagefter, hvorfor de brugte evnen dér. Tidligt brug er et gyldigt valg.
4. Ved nederlag skal spilleren kunne nævne den dyreste passage og udpege én ændring. Lad spilleren gentage bølgen. Kontrollér særskilt at genstart ikke kopierer penge eller erfaring.
5. Gentag simuleringerne med Holger, Bohr og H.C. Andersen, en alternativ åbningsstrategi og flere frie placeringer. Hold hver ændring op mod sin egen kontrol. Se efter eksempler, hvor hver opgraderingsgren vinder. Et lille brugerstudie kan afsløre misforståelser, men kan ikke fastslå generelle vinderrater.

## 6 · Rækkefølge for næste iteration

1. **Første minut og hærkort.** Gør forudsætningen for start synlig. Ret betegnelsen for tabte liv og vis ét råd ved første møde. Test med spillerens feedback i hånden.
2. **Samme kamp, mere overblik.** Optag samme bølge med to afstande, to kongesilhuetter og færre forgrundseffekter. Behold kun det, der forbedrer genkendelsen uden at skjule gader og vartegn.
3. **To optog og én finale.** Byg først bølge 7 og 10 som prøve. Sammenlign med nuværende køer, samme guld og samme antal gennemførte bølger. Udsæt ændringer af Ravdragens styrke, indtil vi har en troværdig prøve af den anden gren.
4. **Spil igen med en grund.** Prioritér gentagelse af enkeltbølger og en forklaring på tabte liv. Test derefter tre lokale banevariationer før en landsdækkende udvidelse.

Det vigtigste tegn på fremskridt er, at en spiller efter et nederlag selv får lyst til at prøve noget bestemt, fx “Næste gang lader jeg Holger tage løberne og gemmer dragen til rytterne.”
