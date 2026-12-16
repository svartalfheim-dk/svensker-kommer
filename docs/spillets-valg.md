# Fra faste plusser til fri placering

**Sådan udviklede vi Svenskerne Kommer!** · [Spil](https://svenskerne-kommer.svartalfheim.dk/) · [Byg et nyt spil](opskrift.md#begynd-på-dit-eget-spil) · [Designtjekliste](design-tjekliste.md) · [Find undersøgelserne](#find-de-oprindelige-undersøgelser)

Ved Aarhus Rådhus kan du sætte Holger i det sidste sving. Hvor skal Livgarden så stå? Tæt på indgangen får du et tidligt træf. Inde i svinget kan den samme garder nå en langt større del af vejen. Flyt markøren en smule, og følg den turkise streg. **Spilleren skal selv kunne opdage den forskel.**

![Aarhus Rådhus i spillet. Holger står i højre sving. En garder prøves på den grønne flade i venstre sving. Den turkise streg viser dækningen, og to gyldne pile viser tagene.](billeder/fri-placering.jpg)

*Fra det kørende spil i 0.1.1. Holger står ved (9, 4), og Livgarden prøves ved (−6, 6). Begge steder ligger uden for banens liste over faste punkter.*

## Brug det færdige spil som reference

Til et nyt tema kan du begynde i en [kopi af hele spillet](opskrift.md#begynd-på-dit-eget-spil). Prøv først den eksisterende oplevelse. Skriv i [spilplanen](spilplan.md), hvilke valg du bevarer, hvad du ændrer, og hvordan du vil se forskel i en kamp. En mission på tre bølger er god til at måle en ny regel. Prøv også en krævende bølge, et nederlag, en finale og en genåbning, før du vurderer helheden.

Her er de valg, vi endte med i 0.1.1. Antal baner, figurer og beløb er sammenligningsgrundlag. Et andet tema kan have sin egen skala. [Spilguiden](spilguide.md) beskriver spillerens muligheder. [Koden](../src/) og [prøverne](../tests/) afgør, hvad der faktisk sker. En ældre idé i en undersøgelse kan være fravalgt siden.

## Fri placering af helte og tårne

**De faste plusser forsvandt.** På de 17 almindelige baner kan både helten og forsvaret stå på synligt, fladt, ledigt terræn. Det gælder også egnet belægning. Et fint gitter hjælper spilleren med at ramme samme sted igen. De gyldne tagpile giver særlige positioner med 25 % ekstra rækkevidde. På øvebanen fører markeringer spilleren gennem bestemte valg.

1. Vælg kortet først eller tryk på jorden og vælg derefter kortet. Vis kun de brugbare flader under placering. Grønt viser, hvor enhedens **centrum** kan stå. Cirklen viser rækkevidden. Stregen på vejen viser, hvad den betyder i praksis.
2. [Feltet](../src/field.js) regner skærmtryk tilbage til jordens koordinater. Det tjekker også, om en bygning skjuler stedet. Drej kameraet for at få adgang til græsset bag rådhuset.
3. [Terrænet](../src/terrain.js) aflæser scenen ovenfra otte gange pr. baneenhed langs hver akse. [Placeringen](../src/placement.js) afrunder til halve enheder og tjekker den valgte radius mod vej, vand, bygninger, træer og banekant. To enheder skal have mindst summen af deres radier imellem sig. En lille enhed kan passe, hvor en stor må afvises.
4. [Spillet](../src/game.js) kalder `site`, `locate` og til sidst `build` eller `placeHero`. Først ved den sidste kontrol bliver pladsen taget. Ved afvisning skal spilleren kende grunden og beholde guldet. [Gem koordinaterne](../src/progress.js), så et nyt besøg genskaber præcis samme opstilling.

**Pas på `map.pads`.** Jordpunkterne bruges bl.a. til ældre spil, kameraberegning og gentagelige forsøg. Under spillet kan `game.pads` vokse. En simulation, som køber på plads 0 og 1, fortæller intet om, hvor en spiller kan trykke i 3D. Tagpunkter har formen `[x,z,y]` med positiv højde. [Ændringen i Git](https://github.com/svartalfheim-dk/svensker-kommer/commit/59b50e45efd0e058c3426ad242aef29adae3f1c2) viser overgangen.

**Prøv det i Aarhus.** [Browserprøven](../tools/free-placement.mjs) bruger begge rækkefølger og afviser bl.a. vej og overlap. Den flytter helten, udnytter den frigjorte plads og genåbner spillet. Med mus og ekstra testguld bygger den 12 forsvar på en bane med syv gamle jordpunkter og to tage. Med berøring afprøver den også et køb og salg på taget.

## Kamera, bygninger og kampens tempo

Til næste spil anbefaler vi [én bred spilleplade](bredformat.md), der kan tilpasses både en lav telefon og en tablet. Originalen understøtter begge skærmretninger. [Sammenlign samme opslag før og efter rul](bredformat.md#hvad-kunne-man-se-uden-at-rulle), før du giver en fast sidemenu plads.

En troværdig bygning hjælper kun spilleren, hvis vejen stadig kan læses. Da Aarhus fyldte en smal stribe på skærmen, ændrede vi [kameraets udsnit og vinkel](../src/framing.js). Ruten og tagpladserne skal være fri af knapperne. Giv derefter plads til bygningens kendetegn. Brug kilder til proportioner, materialer og placering. Bevar fx uret, tårnets åbne top og fløjenes indbyrdes retning. Forkort først derefter afstande, hvor spillet kræver det. [Se arbejdet med arkitekturen](udvikling.md#arkitektur-og-kilder).

| Hvad gør spilleren? | Hvad sker der med tiden? | Sådan prøver du det |
| --- | --- | --- |
| Vælger et forsvar, undersøger en enhed eller åbner Menu | Kamp og nedtællinger venter. Panelet kan lukkes igen. | Åbn under en spurt ved 3×. Læs det sidste kort og fortsæt i samme tempo. |
| Trækker garderen ud i Gadeblik | Kampen fortsætter, mens spilleren ser træffere i øjenhøjde. | Følg en figur fra oven og nede på vejen. Tjek at bevægelse, træf og bølgeslutning fortsætter. |
| Åbner Bybogen eller får et quizspørgsmål | Kampen venter, mens spilleren læser. | Svar eller spring over. Tjek tid, belønning og genoptagelse. |

[Appen](../src/main.js) ejer pausen. [Oversigten](../src/fx.js) og [Gadeblik](../src/gade-fx.js) viser hændelser fra samme kamp. Se [da vi lod kampen fortsætte](https://github.com/svartalfheim-dk/svensker-kommer/commit/c14fc8296c1df960d62a95c726ca11006bf1546d). [Kameraprøven](../tests/framing.test.js) måler alle baner i elleve skærmstørrelser. Se også på en rigtig lille skærm, om man kan trykke mellem to store tårne.

## Lær spilleren at skifte plan

- **Første bølge.** En ny spiller kunne ikke gennemskue, hvad der manglede. Startknappen beder nu om en gratis helt, før den starter bølgen. Prøv åbningen fra et rent spil. Direkte kald til `Game.start()` kan springe den hjælp over.
- **Heltens rolle.** Vælg placering, flyt mellem bølgerne og brug den blå evne undervejs. Tre erfaringspoint åbner en fast bonus og syv en områdeevne. Tidlig træning bruger guld, der også kunne have købt et tårn. [Se alle 13 helte](spilguide.md#vælg-en-helt).
- **Et rigtigt opgraderingsvalg.** På tredje trin konkurrerer en fast forbedring med en aktiv evne. Den aktive vej beholder særvirkningen fra andet trin. Tårne af samme type deler én aktivering pr. bølge. Prøv at gemme Solvognens Ravdrage til anden flok. [Se de 12 forsvar](spilguide.md#tolv-slags-forsvar).
- **Trængsel og modtræk.** [Forskyd figurerne visuelt](../src/formation.js), mens spillet måler fra samme rute. Giv særtyper en tydelig silhuet. Varsl i **Nu** og **Næste**, hvem der går fri af spillerens nuværende hold. På Let i bølge 5 springer Livgarden Knækbrødsvagten over. Ørsteds lyn kan hjælpe, hvis det dækker svinget. Giv tid og råd til at købe svaret.
- **Finale og nyt forsøg.** Slutkongen tegnes i dobbelt skala i forhold til en Blåfrakke. Kong Kanels krone og livsbjælke samler opmærksomheden. Ved halv styrke varsles fire løbere. Spilleren skal kunne lære af et gennembrud, se hvor dækningen slap op og ændre indkøbet, når bølgen prøves igen.

### Hvorfor beholdt vi rækkevidden?

Vi prøvede at forkorte rækkevidden med 10 %. Tre ensidige strategier vandt stadig **51 af 51** korte kampe. Samtidig mistede enkelte sving deres dobbeltdækning. [Førmålingen](../research/balance-foer.md) forklarer forsøget. Vi beholdt rækkevidden og tagbonussen på tværs af sværhedsgrader.

| Forløb | Bølger | Liv / startguld | Hvad ændrer spillerens plan? |
| --- | ---: | ---: | --- |
| Hurtig | 10 | 20 / 350 | Lær sving, opgraderinger og kongen. |
| Let | 40 | 20 / 400 | Seks nye typer introducerer undtagelser og modtræk. |
| Mellem | 60 | 12 / 350 | Hurtigere optog og sene spurter kræver timing. |
| Svær | 80 | 8 / 300 | Mindre råderum og stærkere fortropper presser åbning og slutspil. |

I de [lange forløb](../src/felttog.js) er indtægten fra Mønten begrænset, og den sidste konge kan koste hele kampen. Efter sejr kan spilleren fortsætte i Frit spil. [Efter seks justeringer](../research/felttog-proever.md) vandt de tre ensidige hold ingen lange kampe. Et blandet Holger-hold vandt 5 af 17 på Svær uden evner og 9 af 17 med evner. Tallene gælder de simulerede indkøb. Gentag målingen i det nye tema, og prøv også selv en anden placering.

## Humor og viden skal hjælpe i kampen

[Prøv kortet uden billede](forstaar-spilleren.md#prøv-teksten-alene), før du finpudser animationen. Kan en ny spiller forudsige, hvad der sker, når den sidste kringle er kastet? Prøv derefter, om spilleren selv kan finde og bruge forklaringen på en telefon.

**“Hvad gør den kringle?”** Et navn og en flyvende kringle fortalte for lidt. Kronkringlen starter med to på bakken, bager én hvert 1,6 sekund og gemmer op til fire. Derfor kan den ved sidste sving nå at sende fire kringler af sted hurtigt efter hinanden. Vis lager og ventetid. Lad spilleren vælge mellem større bakke og straks at fylde den igen. Pølsevognen viser samme princip med en kø. Den forsinker de to hurtigste. Selv en travl svensker har tid til ristede løg.

Lad spilleren gå fra bølgevarsel til [leksikon](../src/leksikon.js), se figuren, høre den og slå et modtræk op. Tilbage skal føre til det oprindelige valg. Alle elleve svenskere kan ses fra start. **Mødt** følger faktisk besøg. [Bybogen](spilguide.md#gå-på-opdagelse) har tre fortællinger pr. sted og egne stempler. Den valgfrie [bygningsquiz](spilguide.md#bygningsquiz) overrasker midt i kampen. Korrekt svar giver 20 guld. Forkert og spring over er gratis. Afprøv balancen med quizzen slået fra.

## Lydeffekter, musik og ElevenLabs Eleven v4

**Hvad skal kunne høres, når der sker mest?** En placering skal kvitteres med det samme. Et kampråb skal kunne høres gennem en tæt flok. En svensk vittighed må gerne vige. Slå stemmer fra, og tjek at talebobler og synlige varsler stadig fortæller historien.

| Lag | Hvad vi lærte | Gå til |
| --- | --- | --- |
| Lydeffekter | Et kort signal for valg, køb og salg gør det lettere at betjene med en finger. Gentagne træf overdøvede musikken. Begræns dem efter virkelige sekunder, også ved 3×. | [18 optagelser, syntetiske signaler og lytteprøver](../research/lyd.md#lydeffekter-i-en-tæt-bølge) · [Lydmotor](../src/audio.js) |
| Musik | Fire originale danse i 6/8 skifter mellem roligt indkøb og kamp. Musikken beholder sit tempo og træder kort tilbage ved vigtige handlinger. | [Noder](../src/score.js) · [23 instrumenttoner](../assets/orchestra/Kilder.md) |
| Danske helte | Korte råb lød undertiden svenske, selv med dansk sprogvalg. Vi valgte en dansk stemme pr. portræt og indtalte optakt og fire replikker i sammenhæng. | [Rolleliste og indstillinger](../research/stemmer.md) · [Originale manuskripter og klipning](../research/stemmer.md#fra-manuskript-til-fire-klip) |
| Svenske gæster | Én stemme binder 168 små replikker sammen. Klippet følger taleboblens ordlyd. Forsinkede vittigheder springes over. | [Replikker](../src/replikker.js) · [Prioritet og afspilning](../src/stemmer.js) |

I 0.1.1 brugte vi `model_id=eleven_v4`, `language_code=da` og `[long pause]` mellem de danske linjer. Arne Jacobsen fik en moden, tør stemme. Holger begynder med et brum og gemmer brølet til områdeevnen. Sammenlign i **Menu → Leksikon → Helte → Hør kampråb**. Lyt både alene og i kamp. Et grønt teknisk resultat siger intet om dialekt, alder eller timing af en vittighed.

Musik, effekter og stemmer kan reguleres hver for sig. De færdige 220 klip følger med spillet. En ny afspilning kræver hverken net eller en stemmetjeneste. Giv nye figurer egne instruktioner og tjek [kilder og kreditering](../LICENSER.md) ved udskiftning.

## Når spilleren kommer tilbage

[De seks missioner](spilguide.md#missioner) kombinerer korte udfordringer og rejser. På Københavnerrejsen binder valget af helt og fire forsvar tre baner sammen. Hver mission gemmes for sig. Efter en sejr er næste stop allerede gemt. Luk midt i en bølge og kontrollér efter genåbning, at bølgen starter forfra med de rigtige frie koordinater, liv, guld og opgraderinger. Prøv også den almindelige bane igen.

Spilleren kan blive i browseren, [installere webappen](spilguide.md#spil-fra-hjemmeskærmen) eller bruge [Android-udgaven](udvikling.md). Webappen henter opdateringer i baggrunden. Lad spilleren afslutte bølgen i fred. Test en [spilkopi](spilguide.md#tag-dit-spil-med-dig) på en anden enhed, og hold nye titlers gemte data adskilt fra originalen.

## Find de oprindelige undersøgelser

| Det vil jeg undersøge | Læs i denne rækkefølge |
| --- | --- |
| Hvordan hænger skærmene sammen? | [Skærmkort og 48 prøver](design-tjekliste.md) · [Bredformat, fuldskærm og vending](bredformat.md) · [Prøv hele spillerens vej](design-tjekliste.md#spil-hele-vejen-igennem) |
| Hvem slipper forbi, og hvad kan spilleren ændre? | [Alle 11 typer](fjender.md#de-elleve-svenskere) · [Fra varsel til valg](fjender.md#fra-ski-til-ristede-løg) · [Lav en ny gæst](nyt-indhold.md#lav-en-ny-gæst) |
| Hvordan kan spilleren læse op på et valg? | [11 skærmbilleder fra Bloons TD 6](../research/bloons-opslag.md) · [Bagerens første kort](../research/leksikon-og-missioner.md) · [Tjeklister og prøver med en ny spiller](forstaar-spilleren.md) |
| Hvordan giver en bølge spilleren et nyt valg? | [Grunddesign](../research/spildesign.md) · [Genren og 527 forsøg](../research/tower-defense.md) · [Optog og finale](../research/optog.md) |
| Hvad lærte vi om sværhedsgrad? | [Bloons TD 6](../research/bloons-svaerhed.md) · [Andre spil](../research/svaerhed-i-genren.md) · [Førmåling](../research/balance-foer.md) · [Plan](../research/felttog-plan.md) · [Resultater](../research/felttog-proever.md) |
| Hvem hører hjemme i det nye tema? | [Helte](../research/helte.md) · [Evner](../research/evner.md) · [Svenske figurer](../research/svenske-figurer.md) · [Danske forsvar](../research/danske-forsvar.md) |
| Hvordan genkender og lærer man stedet? | [Steder](../research/steder.md) · [Geometri](../research/geometri.md) · [Leksikon, quiz og missioner](../research/leksikon-og-missioner.md) |
| Hvordan får spillet sin egen lyd? | [Musik og lydeffekter](../research/lyd.md) · [Stemmer og manuskripter](../research/stemmer.md) |

[Agentvejledning](../.agents/skills/byg-tower-defense/SKILL.md) · [Spilplan](spilplan.md) · [Prøver i browseren](proevning.md#hvilke-prøver-skal-jeg-køre) · [Slå en mekanik op i wikien](../openwiki/quickstart.md)
