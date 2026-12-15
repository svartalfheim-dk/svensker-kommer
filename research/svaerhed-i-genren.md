# Hvornår må spilleren ændre sit forsvar?

15. december 2026 · Undersøgelse før udvikling på [spilversion c14fc82](https://github.com/svartalfheim-dk/svensker-kommer/tree/c14fc82). Kilderne beskriver mekanikker i de angivne udgaver. Målingerne er egne, automatiserede forsøg med Svenskerne Kommer! på denne version. De siger noget om faste spillemåder. De kan ikke afgøre, hvad mennesker synes er sjovt, og de andre spil er undersøgt gennem kilder.

**En mindre radius kan koste et helt sving, men alle 48 forsøg med en opstilling, der prioriterer to passager, vandt stadig ved −5 %.** Min anbefaling er at lade variable fjendegrupper stå for det meste af udfordringen. Bevar spillerens investering ved at give en gammel opstilling mindst to måder at klare næste trussel på.

## Seks spil, seks valg

### Kingdom Rush · Hvornår skal en sværhedsgrad have flere penge?

I første opdatering af [Kingdom Rush Genesis](https://www.ironhidegames.com/News/Details/534) hævede Ironhide dusøren på Casual med 20 % med afrunding pr. fjende. En belønning på to guld forblev to. Den ændring gjaldt kun Casual. Holdet justerede særskilt bestemte tidlige bølger og tilføjede enkelte pladser ved udgangen på to baner. [Udviklernes begrundelse](https://www.ironhidegames.com/News/Details/532) kobler antallet af pladser sammen med indkomst og fjendepres.

To andre udgaver viser, hvordan man kan tage en investering med sig. I PvP-spillet [Battles](https://support.ironhidegames.com/support/solutions/articles/4000223666-armor-types-breakdown-kingdom-rush-battles-guide) har fysisk og magisk beskyttelse hvert sit skjold på fjendekortet. En spiller kan enten supplere med en anden skadetype eller bruge [et tårn, der svækker rustningen](https://support.ironhidegames.com/support/solutions/articles/4000223662-sorcerer-mage-skills-breakdown-kingdom-rush-battles-tower-guide). I [Alliance, Dragon Wars](https://www.ironhidegames.com/News/Details/452) kan nogle fjender få deres ledsagere til at udvikle sig. Spilleren kan skille flokken ad, ramme de små tidligt eller prioritere lederen.

**Hos os** bør en beskyttet flok kunne håndteres ved at sætte Solvognen til Stærkest og ramme lederen, skille den fra følget med Dybbøl Mølle eller bruge en anden type skade. Et særskilt symbol viser hvem der bærer beskyttelsen. Virkningen forsvinder synligt, når de andre er kommet fri.

### Dungeon Defenders II · Hvor smal må en immunitet være?

I [spillernes guide til Expeditions](https://wiki.dungeondefenders2.com/wiki/Expeditions) stopper den første særlige modstander projektiler forfra. Det kan stadig betale sig at stille sit forsvar bag et sving. Næste trin angriber bestemte felteffekter. Senere optræder en beskyttende kuppel sammen med det tidligere skjold, og i Chaos IV en hurtig modstander, der ikke kan sænkes. Trinene skifter kombination undervejs. Det er en progression efter kampagnen, så det ville være en omfattende mængde regler for en kort begynderrunde.

**Hos os** kan en skiløber være immun over for selve nedbremsningen fra Snedronningen. Skaden virker stadig. Brug samme regel for både almindelig frost og den særlige aktivering, eller forklar udtrykkeligt en undtagelse. Nedbremsning, fuldt stop og skub er tre forskellige handlinger. Hvis en hel type gør nul skade, bør tårnet prioritere et andet gyldigt mål, og fjendekortet bør nævne to anvendelige svar.

### Plants vs. Zombies · Hvilken information skal komme før købet?

[Den oprindelige manual fra EA](https://akamai.cdn.ea.com/eadownloads/u/f/manuals/GAME-PVZ/en_US_readme.html) beskriver, hvordan spilleren ser modstanderne i gaden før banen, vælger et begrænset udvalg af planter og senere kan slå evner op. Store angreb har markeringer på tidslinjen. [George Fans GDC-foredrag, refereret af Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan), fremhæver én handling ad gangen, synlige kendetegn og hjælp, der vises, når spilleren får brug for den.

**Hos os** skal Københavnerrejsens fire tårne vælges på et oplyst grundlag. Vis de væsentligste beskyttelser på de tre stop ved holdvalget. I en almindelig kamp varsles en kommende immunitet før det sidste indkøb, der kan binde alle pengene. Lad én ny figur ankomme alene, derefter med en velkendt ledsager. Kendte figurer beholder deres egenskaber på alle niveauer.

### Element TD 2 · Hvor stor behøver en forskel at være?

[Udviklernes beskrivelse](https://store.steampowered.com/app/1018830/Element_TD_2__Tower_Defense/) kobler seks elementer til 59 tårne og annoncerer et forløb på 55 bølger med en fortsat bosskamp. En [spillerforklaring af elementerne](https://steamcommunity.com/app/1018830/discussions/0/591783323961082828/) angiver halv skade mod én nabo, dobbelt mod den anden og normal mod resten. Det giver fire gange så stor effekt af det gunstigste valg som af det svageste ved ellers lige tal.

**Hos os** er selv halv skade et kraftigt greb. En beskyttelse på 50 % fordobler den nødvendige grundskade fra den berørte familie. Et forsvar med lige meget normal og berørt skade beholder 75 % af sin tidligere virkning. Brug det til at variere gruppesammensætningen, og reservér fuld immunitet til kendetegn, der straks kan genkendes.

### GemCraft Frostborn Wrath · Hvad får veteranen ud af flere runder?

[Game in a Bottle beskriver Chilling, Frostborn og Iron](https://store.steampowered.com/oldnews/?appgroupname=GemCraft+-+Frostborn+Wrath&appids=1106530&enddate=1790838000&feed=steam_community_announcements). Chilling giver blandt andet tre gratis bygninger, ekstra startmana og adgang til frost fra begyndelsen. Iron giver flere bølger og sværere fjender med andre regler for udvikling af evner. En fejl gav for mange evnepoint under balanceringen. Da fejlen blev rettet, måtte udvikleren afprøve og justere samtlige 120 baner igen. Se opslagene 27. april 2020, 10. og 18. marts 2021.

**Hos os** kommer det gamle bølgetillæg fra [55 + 8 gange det næste bølgenummer](https://github.com/svartalfheim-dk/svensker-kommer/blob/c14fc82/src/game.js#L538-L543). Forlænges det uændret, bliver summen af disse tillæg alene 8.697 guld før bølge 40, 17.877 før 60 og 30.257 før 80. Det er uden dusører, startguld og mønter. En fuldt udbygget Mønt producerer yderligere 95 pr. gennemført bølge. Afprøv en lavere, afgrænset indkomst pr. gennemført bølge før justering af modstandernes liv. Mål både med og uden tidlig Mønt.

### Infinitode 2 · Hvordan kan uendeligt spil blive ved med at variere?

[Prineside](https://store.steampowered.com/app/937310/Infinitode_2__Infinite_Tower_Defense/) kombinerer fortsatte bølger med voksende tårne, bonusser til naboer og en særskilt mulighed for fortsat forskning. [Udviklernes opdateringer](https://steamcommunity.com/app/937310/announcements/) beskriver både længere afstand i tid fra en bossbølge til den næste bølge, justering af fordelingen af fjendetyper, tydeligere visning af effektive og mindre effektive træffere og statistik over hvert tårns samlede skade.

**Hos os** kan en vundet bane give mulighed for at fortsætte med samme forsvar. Gem sejren straks og før særskilt rekord for antal afsluttede bølger. Variér mellem tæt gruppe, hurtig hale, beskyttet gruppe og to angreb med mellemrum. Gør mønstrene reproducerbare ud fra bane, sværhedsgrad og bølgenummer. Begræns antal samtidige figurer af hensyn til mobil og Gadeblik. Test også særlige regler på store bølgenumre. I den gamle [standardplan](https://github.com/svartalfheim-dk/svensker-kommer/blob/c14fc82/src/procession.js) bliver afstanden i tid mellem to almindelige ankomster negativ allerede ved bølge 30, hvis man blot forlænger formlen.

## Lokalt forsøg med rækkevidde

Jeg har prøvet tre radier i 576 hele kampe. Hver variant bruger de samme 192 forsøg fra [optog.mjs](https://github.com/svartalfheim-dk/svensker-kommer/blob/c14fc82/tools/optog.mjs) på Christiansborg, Amalienborg, Kastellet og Aarhus Rådhus. Samme tre helte, to åbninger, to opgraderingsveje, fire placeringsplaner og samme tidspunkter for aktiveringer som i [den tidligere prøve](optog.md). Under forsøget ganges returværdien fra Game.range med 0,95, 1 eller 1,05. Helteradius, klokke, priser, grundplacering og fjender er uændrede. Alle placeringer vælges med standardradius, så tallene tester prisen på at genbruge en kendt opstilling.

| Resultat | −5 % | Standard | +5 % |
|---|---:|---:|---:|
| Sejre af 192 | 157 | 164 | 168 |
| Alle 20 liv i behold af 192 | 121 | 131 | 139 |
| Faste testpladser, sejre af 48 | 44 | 47 | 47 |
| Længst mulig kontakt, sejre af 48 | 46 | 48 | 48 |
| Tidligst mulig kontakt, sejre af 48 | 19 | 21 | 25 |
| Prioritet til to passager, sejre af 48 | 48 | 48 | 48 |
| Prioritet til to passager, alle liv af 48 | 40 | 46 | 48 |

**En lille ændring af radius kan flytte en stor del af vejen ud af cirklen.** På en ret vej med vinkelret afstand d til tårnet og radius r har det dækkede stykke længden 2√(r² − d²), hvis r er større end d. Ved et sving kan en passage forsvinde helt.

Jeg udvidede søgningen i optog.mjs til alle 17 baner ved 1.366 × 768 i Chromium. Den udvælger synlige, lovlige felter til det bredeste forsvar uden for skærmens kanter med mindst ti dækkede stikprøver med en halv enheds mellemrum. Blandt 6.414 sådanne jordfelter målte jeg kontakt derefter for hver 0,05 enhed langs vejen ved Ørsteds grundradius 6. To passager kræver hver mindst 40 sammenhængende punkter og mindst 40 punkter uden for cirklen mellem første og sidste passage.

| Bane og punkt på jorden | Dækket vej ved 5,7 | Ved 6,0 | Ved 6,3 |
|---|---:|---:|---:|
| Christiansborg (7, 5) | 8,10 | 14,90 | 20,60 |
| Amalienborg (−5,5, 3) | 11,80 | 15,90 | 18,55 |
| Kastellet (4,5, −3,5) | 3,35 | 8,35 | 11,45 |
| Aarhus Rådhus (−6, 4) | 4,70 | 12,05 | 19,70 |

Rækkerne er udvalgte følsomme steder. På Kastellet er en hel passage væk ved −5 %. I hele stikprøven giver −5 % en medianændring på −8,6 % i dækket vejlængde. Blandt de 1.641 jordfelter med to passager ved normal radius falder 218 under kravet, heraf 79 med kun én sammenhængende passage tilbage. En større radius kan samle to adskilte passager til en lang passage, så antallet af passager alene fortæller ikke, hvor meget vej der dækkes. Målingen omfatter kun den direkte rækkevidde. Lynets spring til naboer tæller ikke med.

## Hvad jeg ville afprøve først

| Valg | Hvad møder spilleren? | Hvordan kan vi se, om det virker? |
|---|---|---|
| Let | Mere plads til at fortryde, evt. +5 % rækkevidde, god afstand mellem nye fjendetyper. | En spiller kan vende en dårlig åbning uden at genstarte. |
| Mellem | Standardradius. En ensidig åbningsstrategi presses tidligt af én varslet beskyttelse. | Ét nyt forsvar eller skift til et andet mål kan vende det samme nederlag. |
| Svær | To kendte egenskaber i samme gruppe, sent angreb efter et lokkeangreb og strammere budget. | Dobbeltdækning er værdifuld, og en fast købsplan efter fire bølger fejler. Mindst to forskellige løsninger kan klare hvert sted. |
| Efter sejren | Frivillig fortsættelse. Kendte figurer i skiftende grupper og regelmæssige bossbølger. | Rekord, kampagnesejr og genoptagelse bevares efter tab og genindlæsning. |

Prøv også −5 % på svær som et særskilt forsøg med tydelig visning af dækket vej både før og efter køb. De gamle [kanelbollekrav](https://github.com/svartalfheim-dk/svensker-kommer/blob/c14fc82/src/quests.js) kan kræve bestemte tårne eller sætte et loft over antal forsvar. Test hvert krav med det nye fjendeudvalg. Et tab skal helst kunne forklares med en konkret passage, en ubrugt mulighed eller et valg i indkøbet.
