# Hvordan får Bloons TD 6 den samme bane til at stille nye spørgsmål?

15. december 2026 · Designnotat til *Svenskerne Kommer!* · [Dansk udgangspunkt ved c14fc82](https://github.com/svartalfheim-dk/svensker-kommer/tree/c14fc82)

**Forslag til første prøve**
Bevar det korte spil til en hurtig tur. Giv den rutinerede spiller adgang til længere forløb fra begyndelsen. Prøv først at få en ellers fornuftig åbning med ens tårne til at miste terræn ved bølge 5. Varsl problemet under bølge 4, så spilleren kan nå at spare op. Mål så, om to forskellige ombygninger kan redde situationen.

Undersøgelsen bygger på udviklernes udgivelsesnoter, to tekniske spilleropslag og spillets kildekode. De detaljerede tal for Bloons er især fra Game Design Labs gennemgang af version 56. De er krydstjekket mod BTD6 Tech Wiki for de tre grundgrader. Specialregler og senere ændringer er angivet særskilt. Jeg har ikke selv gennemspillet Bloons som led i undersøgelsen.

## Standardreglerne

| Bloons TD 6 | Første og sidste runde | Faktisk antal | Liv | Startpenge | Pris i forhold til Medium | Fart i forhold til Easy |
|---|---|---:|---:|---:|---:|---:|
| Easy | 1–40 | 40 | 200 | 650 | 85 % | 100 % |
| Medium | 1–60 | 60 | 150 | 650 | 100 % | 110 % |
| Hard | 3–80 | 78 | 100 | 650 | 108 % | 125 % |

Der er to forskellige referencepunkter i tabellen. En fjende på Hard går cirka **13,6 % hurtigere end på Medium**. Prisen påvirker både køb og opgraderinger. Easy justerer også ét bestemt højdepunkt. Luftskibet i runde 40 har to tredjedele af sit normale helbred. En generel ændring af tårnenes radius indgår ikke blandt standardreglerne. [Game Design Lab om baner, grader og varianter](https://teemo.dev/game-design/bloons-td-6/systems/maps-and-modes/) og [BTD6 Tech Wiki med de enkelte faktorer](https://zlobinanton.ovh/btd6-tech-wiki/modes.html).

**Hvad køber det spilleren?** Ved 650 i startkapital koster en tænkt åbning til 600 på Medium omkring 510 på Easy og 648 på Hard før eventuel afrunding. Man har henholdsvis 140, 50 og 2 tilbage. På Hard bliver første indkøb svært at rette, og fjenderne opholder sig i kortere tid i skudfeltet. Samtidig er der færre liv til at købe sig tid med. Den effekt kan testes uden at flytte en eneste bygning.

## Først et enkelt problem, derefter to problemer samme sted

Bloons adskiller **kan finde målet**, **kan skade det** og **kan følge med**. Camo kræver opdagelse, som kan komme fra tårnets egen opgradering, en bygning i nærheden eller en helt. Lead afviser bl.a. almindelige spidse angreb. Black afviser eksplosioner, White afviser frost, og Purple afviser flere slags energi og ild. Regrow kan gendanne tabte lag. Fortified gør bestemte lag mere holdbare. Et lag kan ved brud frigive flere mål, så den sidste del af kampen mod en stor enhed kan kræve høj kapacitet mod flokke. [Gennemgang af egenskaber og lag](https://teemo.dev/game-design/bloons-td-6/systems/bloons-and-properties/).

| Standardrunde | Det dokumenterede forløb | Min fortolkning af spillerens opgave |
|---|---|---|
| [24](https://teemo.dev/game-design/bloons-td-6/wiki/rounds/round-24/) | Én grøn Camo blandt de almindelige | Opdag en blind vinkel, mens fejlen endnu er billig. |
| [28](https://teemo.dev/game-design/bloons-td-6/wiki/rounds/round-28/) | Seks Lead | Selv et opdaget mål kan være usårligt over for det valgte angreb. |
| [40](https://teemo.dev/game-design/bloons-td-6/wiki/rounds/round-40/) | Ét MOAB-luftskib | Saml skade på ét sted. Bevar dækning efter det store mål er brudt op. |
| [59](https://teemo.dev/game-design/bloons-td-6/wiki/rounds/round-59/) | 50 Camo Lead mellem to grupper med Ceramic | To uafhængige svar i hver sin ende af banen kan fejle. Mindst ét angreb skal kunne klare begge egenskaber samtidig. |
| [63](https://teemo.dev/game-design/bloons-td-6/wiki/rounds/round-63/) | 75 Lead over 42,25 sekunder og tre tætte bølger med 40, 40 og 42 Ceramic | Den ene store evne kan redde første flok. Hvilket forsvar rammer de næste to? |
| [90](https://teemo.dev/game-design/bloons-td-6/wiki/rounds/round-90/) | 50 forstærkede, camouflerede Lead med genvækst, derefter tre hurtige DDT | Test både fart, opdagelse og flere immuniteter. Denne prøve ligger efter alle tre standardsejre. |

Et andet greb findes i en **særskilt bossbegivenhed**. Dreadbloon bliver immun over for forskellige tårnkategorier, når panseret dannes igen. Der kommer hjælpere ved fasernes skift. En stor investering i ét enkelt system kan dermed efterlade en spiller uden effektiv skade i en del af kampen. [Ninja Kiwi om Dreadbloon i version 34](https://steamdb.info/patchnotes/10077619/). Et positivt incitament findes også. I version 58 kan den valgfrie bonus *United in our Differences* øge angrebstempoet for hvert tårn, når alle typer er forskellige. [Ninja Kiwis opdatering 58](https://steamdb.info/patchnotes/27023642/).

**Forslag til vores spil**
Varsl en type, hvis bemaling eller beklædning gør én konkret egenskab let at huske. Giv slottets gæst en tydelig silhuet samt en kort linje som “Frost virker ikke. Prøv vinden fra Dybbøl eller Ørsteds lyn.” Lad første forsøg koste højst et par liv ved manglende svar. Gentag senere typen i en flok med andre styrker. Vis i bølgeoversigten hvilke egne tårne der stadig virker. En spiller med korrekt svar i den forkerte ende af banen skal kunne skelne dette fra et forsvar, som slet ikke kan ramme typen.

Ved fuld immunitet bør et automatisk tårn gå videre til næste gyldige mål. Afgør eksplicit hvad der sker med kædespring, områdeskade, forsinkelse, helteevner og aktiverede tårnevner. Prøv at undgå et køb, der fjerner enhver immunitet på hele banen. Til den korte Københavnerrejse med fire medbragte typer skal spilleren før afrejse kunne se, om det valgte hold har et fungerende svar. Rådhusklokken og Den Kgl. Mønt angriber eksempelvis slet ikke.

## Forskellige grunde til at spille samme bane igen

Bloons kombinerer en grundgrad med en særregel. *Reverse* vender vejen, *Alternate Bloons Rounds* skifter bølgernes indhold, og *Half Cash* halverer både startpenge og indtægter. *Deflation* udbetaler 20.000 ved start til runde 31–60 og fjerner al videre indtjening. En fast opstilling er her selve opgaven. *CHIMPS* går fra 6 til 100 med ét liv uden bl.a. salg og ekstra indkomst. [Oversigt over varianter](https://teemo.dev/game-design/bloons-td-6/systems/maps-and-modes/), [regler i tal](https://zlobinanton.ovh/btd6-tech-wiki/modes.html) og [udvidelsen af det alternative bølgesæt](https://store.steampowered.com/news/posts/?appgroupname=Bloons+TD+6&appids=960090&enddate=1750205663&feed=steam_community_announcements).

Ninja Kiwi forklarede i version 41, at *CHIMPS* var vanskelig at gå til. Et gratis genforsøg på den tabte runde giver stadig adgang til den røde medalje. Den sorte kræver en gennemførsel uden dette genforsøg. [Udviklernes begrundelse](https://store.steampowered.com/news/posts/?appgroupname=Bloons+TD+6&appids=960090&enddate=1712546013&feed=steam_community_announcements).

**Forslag til vores spil**
Lad spilleren vælge sværhedsgrad uafhængigt af by. Gem bedste gennemførsel pr. grad, og bevar adgangen til at prøve den tabte bølge igen. Hvis en senere særudfordring skal teste en fast opstilling, kan en dansk “Finanslov” give et bestemt beløb til fem kendte bølger. Det er en valgfri variant. Den almindelige kamp skal give grund til at handle igen undervejs.

## Hvorfor et langt spil kræver en anden økonomi

En sejr i Bloons giver adgang til frivillig *Freeplay*. Standardforløbet har faste runder frem til 140. Siden sammensættes de fleste runder af grupper, der passer til rundens budget, med enkelte faste undtagelser. Fra 81 vokser fart og luftskibenes holdbarhed. Indtægten pr. sprængt lag er allerede faldet til 50 % fra runde 51 og til 20 % fra 61. Den faste bonus på 100 plus rundenummeret har en anden kurve. [Runder og økonomi](https://teemo.dev/game-design/bloons-td-6/systems/rounds-and-economy/) og [fortsættelse efter sejr](https://bloon.games/btd6-wiki/topics/freeplay/). Kilderne afviger for visse sene indtægtstrin. Vi bruger derfor kun de to første som eksempler.

Danske regneeksempler nedenfor tager udgangspunkt i [koden før ændringen](https://github.com/svartalfheim-dk/svensker-kommer/blob/c14fc82/src/game.js). Her udbetaler en vundet bølge 55 plus 8 gange **næste** bølgenummer, når der er en næste bølge. Højre kolonne regner med Den Kgl. Mønt på første niveau gennem alle de foregående bølger og viser bruttobeløbet før købsprisen på 150 guld. Der er ingen dusør, startpenge, salg eller aktiveringer i tabellen.

| Sidste bølge | Bonus frem til starten af sidste bølge | Ekstra fra én Mønt |
|---|---:|---:|
| 10 | 927 | 225 |
| 40 | 8.697 | 975 |
| 60 | 17.877 | 1.475 |
| 80 | 30.257 | 1.975 |

Dermed giver 80 bølger knap **33 gange** så meget bonus som ti. En Mønt på første niveau tjener sig selv hjem efter seks hele bølger. For en spiller med mange tidlige Mønter stiger råderummet yderligere. Samtidig har en helt normalt nået maksimal rang efter syv bølger. [Spillets tidligere målinger](optog.md) viste, at et forsvar på 2.299 guld med Holger vandt alle 68 isolerede finaler i den pågældende prøve. Tallene er et advarselssignal for lange forløb. De er hverken en prognose for menneskelige spillere eller en ny spiltest.

**Forslag til vores spil**

- Sæt et mål for køb pr. ti bølger, og regn baglæns til bonus, dusør og indtjening fra Mønten. Sammenlign ingen Mønt, én tidlig Mønt og gentagne køb. Hvis den sidste åbning både er sikker tidligt og automatisk dominerer sent, skal afkastet aftage eller investeringen kræve et større offer.
- Giv sene bølger konkrete skift mellem tæt flok, hurtig eftertrop og få tunge mål. Veksl mellem krævende og roligere bølger. Begræns antallet af samtidige figurer, og hæv efterhånden holdbarheden. Hold et positivt minimum mellem afgange. Den tidligere [standardforsinkelse](https://github.com/svartalfheim-dk/svensker-kommer/blob/c14fc82/src/procession.js) på 0,76 − 0,026 gange bølgenummeret ville blive negativ fra bølge 30.
- Gem sejren, inden spilleren vælger at fortsætte. Gem også bedste færdige bølge for fortsættelsen, og genskab samme sammensætning ved genforsøg. Et nederlag dér må hverken koste den optjente sejr eller fordoble belønningen.

## Hvad skal afprøves først?

1. **Rækkevidde mod fart.** På en lige strækning dækker et tårn med radius 6 i afstand 5,4 fra vejmidten omtrent 5,23 vejenheder. Med 10 % mindre radius forsvinder hele strækningen, fordi [angreb kræver kortere afstand end radius](https://github.com/svartalfheim-dk/svensker-kommer/blob/c14fc82/src/game.js). Ved 10 % højere fart bliver kontakttiden cirka 9 % kortere. Begynd med fart og råderum. Hvis radius ændres, vis den valgte grad i alle forhåndsvisninger, og mål hvor mange brugbare tagpladser der går tabt.
2. **Samme indkøb på forskellige baner.** Prøv Christiansborg, Amalienborg, Kastellet og Aarhus Rådhus med samme helt og lige stort budget. Sammenlign en spiller, der stopper med at købe efter fjerde bølge, en der fortsætter med én type, og to blandede hold. Notér første tabte liv, dødsbølge, overskud, byggeomkostninger, evner og sejr. Gentag både ved tidlig kontakt og god dobbeltdækning. Den gamle [sammenligning](optog.md) viste stor forskel på netop de placeringer.
3. **Retfærdigt modspil.** Spil hver debut med én uegnet type, dernæst med to forskellige svar. Registrér om et svar kunne købes for den tilgængelige sum inden bølgen, og om det kunne placeres på kortet. Vurder også om det er muligt at sælge og redde situationen. Ved en senere blandet bølge bør tårnet stadig gøre nytte mod de øvrige typer.
4. **Spillerens forklaring.** Vis en ny spiller optakten og bed vedkommende pege på det forsvar, der ikke virker. Lad en erfaren spiller forklare sit næste køb før start. En simulering kan måle skade og guld. Kun en spillerprøve kan vise, om tegnet er forståeligt og valget virker interessant.
