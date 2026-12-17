# Sådan bygger du dit eget tower defense-spil

[Spil originalen](https://svenskerne-kommer.svartalfheim.dk/) · [Spilguide](spilguide.md) · [Kildekode](../src/) · [Til udviklere](udvikling.md)

**Vil du bygge et nyt spil på niveau med originalen?** Læs først [hvad vi ændrede undervejs og hvorfor](spillets-valg.md). [Begynd på dit eget spil](#begynd-på-dit-eget-spil) med en kopi af hele spillet. De to øvelser herunder isolerer hver sin mekanik. De viser kun en lille del af et færdigt spil.

**Start med det valg, spilleren skal træffe i anden bølge.** I vores eksempel kan én lygte nå begge ender af optoget. Så kommer en gæst med sin egen lyskrans. Lygten kan intet stille op. Skal man sætte en hjælper ved udgangen, opgradere et andet forsvar eller gemme heltens evne til det afgørende sving?

Her lærer du at bygge det valg ind i et rigtigt spil. Eksemplerne er to små udvidelser af *Svenskerne Kommer!* i en selvstændig kopi. Du kan også bruge de samme arbejdsgange til et helt nyt univers.

| Jeg vil … | Begynd her | Det har du bagefter |
| --- | --- | --- |
| Give opgaven til en anden agent | [Kopiér opgaven](#giv-opgaven-til-en-agent) og [spilplanen](spilplan.md) | En konkret bestilling og en prøve på, om spillet virker |
| Prøve koden | [Lav en øvekopi](#spil-eksemplet) | Et spil med et nyt tårn, en mission og tilhørende tests |
| Ændre en spilregel og undgå tilbagefald | [Idealgraf og modprøver](../gdd/README.md) | Fra det ønskede valg til funktion, tekst og bevis |
| Ændre et tårn eller en effekt | [Duglygten](duglygte.md) | Målvalg, to opgraderingsveje, immunitet, lyd og grafik i to kameraer |
| Gøre et valg forståeligt | [Kan spilleren forklare sit valg?](forstaar-spilleren.md) | Tjeklister for tekster, opgraderinger, helte, fjender og vejen tilbage fra et opslag |
| Forbinde skærmene | [Designtjekliste](design-tjekliste.md) og [bredformat](bredformat.md) | Tegn de vigtigste veje. Afprøv menuer, betjening, pause og retur på forskellige skærme |
| Designe nye fjender | [Fjender og modtræk](fjender.md) | Knyt figuren til et valg fra varslet til det næste forsøg |
| Designe et forløb | [Nattevagten](nattevagt.md) | Tre bølger, et modtræk, en gemt mission og tal fra afprøvningen |
| Lave et nyt univers | [Figurer, baner og lyd](nyt-indhold.md) | En arbejdsrækkefølge fra første skitse til leksikon og quiz |
| Kontrollere og udgive | [Test, gemte spil og udgivelse](proevning.md) | Kontrol af balance, mobil, web, PWA og Android |

## Giv opgaven til en agent

Erstat haveidéen med din egen. Agenten kan læse [den lokale vejledning](../.agents/skills/byg-tower-defense/SKILL.md) som almindelig Markdown. I værktøjer, der opdager repoets skills, kan du også kalde `$byg-tower-defense`.

```text
Brug https://github.com/svartalfheim-dk/svensker-kommer som reference.
Læs AGENTS.md, docs/spillets-valg.md, docs/opskrift.md og
.agents/skills/byg-tower-defense/SKILL.md. Prøv originalen og følg
henvisningerne til de relevante undersøgelser, før du ændrer reglerne.

Byg et selvstændigt browser-spil med arbejdstitlen Nattehaven. En gartner
skal beskytte den sidste natblomst mod en kø af søvnige biller. Spilleren
skal opdage, at lys hjælper i begge ender af køen, men at blanke skjolde
sender det tilbage. Lad skjoldet kunne genkendes på afstand.

Arbejd i en separat kopi af hele spillet uden øvelsespatches. Brug
docs/spilplan.md til at forklare, hvad du bevarer og ændrer. Sigt efter
samme dybde og finish. Giv spillet egen identitet, egne gemte spil,
baner, figurer, replikker og musik. Bevar originalen og dens udgivelse.

Følg gdd/README.md i kopien. Beskriv valget og en konkret fejl, som
prøven skal opdage, før du retter koden. Brug npm run gdd og npm run pdd
til at sammenholde det færdige spil med den nye idealgraf.

Lad spilleren placere helt og forsvar frit på egnet jord. Gør virkninger
og undtagelser synlige i begge kameraer. Afprøv først en kort mission.
Fortsæt med opgraderingsvalg, forskellige sværhedsgrader, finale,
nye forsøg, gemte rejser og hjælp. Giv tempo, lydeffekter og stemmer
samme opmærksomhed som figurerne. Tilpas omfanget til det nye tema.

Tegn skærmene efter docs/design-tjekliste.md. Brug docs/bredformat.md
til at afprøve pladsen og docs/fjender.md til at designe modtræk.
Brug docs/forstaar-spilleren.md til at prøve kortene før køb og turen
fra bølgevarsel til modtræk og tilbage. Skeln mellem det, du har målt
i spillet, og det, en ny spiller faktisk har forstået.

Spil fra åbning til afslutning. Test ensidige og blandede hold,
genindlæsning, lyd og berøring i begge skærmretninger. Justér ud fra
resultaterne og gentag prøven. Aflever et spilbart lokalt spil, en kort
vejledning, målinger og en oversigt over eventuelle mangler.
```

*Nattehaven* er et forslag til et nyt spil. Øvekopien nedenfor bruger stadig Christiansborg, Holger og de svenske figurer, så du kan sammenligne den nye mekanik med resten af spillet.

## Spil eksemplet

Brug Git, `tar`, Node.js 24 med npm og en browser med WebGL 2. Kør i en mappe, hvor navnene `svensker-kommer` og `oevespil` er ledige. Har du allerede klonet projektet, så begynd med `node tools/spilkopi.mjs` fra dets rod.

```sh
git clone https://github.com/svartalfheim-dk/svensker-kommer.git
cd svensker-kommer
node tools/spilkopi.mjs ../oevespil --eksempel
cd ../oevespil
npm ci
npm test
npm run build
npm run dev
```

Åbn [spillet på port 4180](http://127.0.0.1:4180/) i en ny browserprofil. Hvis du allerede bruger porten, kan du starte med `PORT=4919 npm run dev` i en POSIX-terminal og åbne [port 4919](http://127.0.0.1:4919/). En anden port giver også et separat lokalt browserlager.

1. Vælg **Menu → Missioner → Nattevagten → Start udfordringen**.
2. Placér Holger ved første sving. Byg Duglygten ved broen og Livgarden ved porten. Hold øje med de to turkise glimt.
3. Genindlæs efter første bølge. Køb Snedronningen. Se, hvem der slipper gennem lyset. Prøv begge valg i [finalen](nattevagt.md#spil-det-samme-forsøg-to-gange).
4. Åbn en almindelig hurtig kamp for at se alle 13 kort. Brug **U** til Duglygten. Missionen viser kun sit hold på fire.

[![Byggemenu i øvekopien med Duglygtens turkise kort, rækkevidde og forklaring](billeder/duglygte.jpg)](duglygte.md)

[Spilkopi](../tools/spilkopi.mjs) læser den seneste lokale commit i den klonede mappe og opretter et tomt Git-repo med filerne som arbejdskopi. Det afviser en eksisterende målmappe og en mappe inde i kilderepoet. Det tager hverken lokale ændringer, Git-historik, remotes, `.openai` eller `.github` med. Det downloader ingen pakker. Med `--eksempel` kontrollerer og anvender det begge ændringsfiler, inden du starter spillet. Den almindelige webudgave bruger aldrig `examples/`.

Vil du gennemgå rettelserne i hånden, så brug en frisk kopi **uden** `--eksempel` og følg [øvelse 1](duglygte.md) og [øvelse 2](nattevagt.md) i rækkefølge. Eksemplerne findes også i [den afprøvede udgave](https://github.com/svartalfheim-dk/svensker-kommer/tree/57e28902ec71518eb69cf6ebbebfe4fbb960556c). Brug den som reference, hvis spillets kode senere ændrer sig.

## Begynd på dit eget spil

Kør dette i den oprindelige klon. Vælg dit eget mappenavn.

```sh
node tools/spilkopi.mjs ../nattehaven
cd ../nattehaven
npm ci
npm test
npm run build
git add .
git commit -m "Gem udgangspunktet før det nye tema"
```

Du har nu en selvstændig kopi af originalen. Hvis agenten allerede arbejder i et nyt projekt, kan den i stedet hente de ønskede dele ind dér. Bevar eksisterende filer og arbejdsgange. Før to spil deler en browserprofil eller en telefon, skal du adskille [spillets identitet, gemte spil og udgivelse](proevning.md#giv-spillet-sin-egen-identitet).

### Fra tema til spilbar bane

| Trin | Hvad du bygger | Sådan opdager du et problem tidligt |
| --- | --- | --- |
| 1. Skriv dilemmaet | Udfyld [én side](spilplan.md). Vælg fx mellem et lys ved indgangen og en hjælper ved udgangen. | Kan to spillere forklare hver sit rimelige valg? |
| 2. Byg en kort mission | Brug en eksisterende bane, ét hold og tre bølger. Behold de andre id'er i data, mens du afprøver idéen. | Start forfra med almindeligt startguld og slukket quiz. Er første køb overkommeligt? |
| 3. Gør reglen synlig | Skift ét målvalg, én effekt og ét modtræk. Giv hvert nyt fænomen form, lyd og en kort forklaring. | Slå lyden fra. Kan du se, hvor effekten lander, og hvem den springer over? |
| 4. Giv stedet karakter | Tegn ruten, vælg to kendemærker og byg scenen rundt om dem. Prøv den i oversigt og Gadeblik. | Kan du se vigtige sving og placere en hjælper på mobil? |
| 5. Skift hele temaet | Erstat øvemetaforer, ansigter, stemmer, kort, tekster, farver og sejrsbetingelser. Giv egen startskærm og hjælp. | Kan en ny spiller nå bølge to uden at kende Danmark eller originalen? |
| 6. Udvid det, der virker | Tilføj flere baner, nye modtræk, sværhedsgrader og længere rejser efter de første spilprøver. | Kør samme to strategier før og efter hver ændring. Gem resultater og et eksempel på et nederlag. |

En nyttig afgrænsning er at begynde med en mission, hvis menu kun viser fire tårne. Så kan du afprøve et helt nyt hold uden at fjerne gamle id'er overalt. Når prototypen fungerer, skal spillet have sin egen start, genstart og vej tilbage. Tilpas også indholdet i leksikon, træning og kampagne. En kopi med kun et nyt navn på forsiden er stadig fuld af gamle forløb.

### Lad den nye kamp være det første, man ser

I en selvstændig kopi kan du åbne din nye mission direkte. I [konstruktøren til App](../src/main.js) finder du først en eventuel aktiv rejse og kalder ellers `this.load(last)`. Bevar genoptagelse af en gemt runde. Her er en variant til **en særskilt prototype med begge øvelser**, hvor du vil vise Nattevagten ved første besøg. Erstat de to linjer, der vælger mellem `resumeJourney` og `load`, lige efter at `active` er fundet.

```js
if(active)this.resumeJourney(active)
else if(!this.completed.has('nattehave')&&!this.journeys.nattehave){
  const m=missions.nattehave
  this.travel({id:'nattehave',hero:m.hero,types:[...m.types],stage:0,origin:0})
}else this.load(last)
```

Her er både helt og hold låst på forhånd. Skal brugeren selv vælge, så åbn holdvalget i [expedition.js](../src/expedition.js) i stedet. Afprøv tom profil, en afbrudt tur og sejr. Efter sejr eller en bevidst afbrudt tur lander man her i det almindelige spil. Til en udgave der kun indeholder den nye verden, skal du også erstatte `leaveJourney`, returknapper og standardbanen med din egen startmenu. Brug de oprindelige browserprøver, før du skifter startskærmen, og tilpas derefter forventningerne til den nye åbning.

### Tre forskellige temaer med samme motor

| Tema | Spillerens første idé | Overraskelsen | Det nye valg |
| --- | --- | --- | --- |
| Nattehaven | En lygte lyser på begge ender af rækken | En bille har spejlblank ryg | Flyt hjælperen tættere på porten, eller brug dens aktive evne nu |
| Posthuset før jul | Et stempel mærker pakker, så næste sortering går hurtigere | Et bundt åbner sig i flere breve | Gem plads til et hurtigsorteringsbord efter åbningen |
| Det store bageri | En ovn fylder en bakke i pauserne | To hold gæster kommer lige efter hinanden | Brug straksåbning nu, eller køb tid med en køseddel |

Genbrug henholdsvis målvalg, mærkning og opladning. Skriv de nye regler ned, når metaforen ændrer dem. Et stempel, der øger fart i stedet for skade, kræver eksempelvis en særskilt regel og et ur.

## Hvordan vi byggede originalen

Projektet er et konkret spil med fælles JavaScript-moduler. Der er ikke en enkelt temafil. **En ny regel hører hjemme i kampens model.** Så kan både browseren og hurtige simulationer bruge den.

```mermaid
flowchart TD
  A["Tryk eller tast i ui.js"] --> B["Game i game.js"]
  P["missioner.js · procession.js · felttog.js"] --> B
  B --> C["tick · strike · evner"]
  C --> D["Hændelser i main.js"]
  D --> E["Visning, lyd og forklaringer"]
  D --> F["Gem bestemte øjeblikke i progress.js"]
  B --> G["Test og simulation uden grafik"]
  H["View og terrain.js"] -->|"Bygbar jord"| B
```

Følg et enkelt klik hele vejen.

1. [Byggemenuen](../src/build-menu.js) viser kortet. [HUD](../src/ui.js) og [markeringen](../src/field.js) omsætter trykket til en plads. `site` validerer jorden, `locate` reserverer et indeks, og `build` kontrollerer økonomi og plads igen.
2. [Game](../src/game.js) har tilstandene `ready`, `running`, `won` og `lost`. Spillerens startknap kræver en placeret helt. Den rå `Game.start()` kan køre uden, så en test af den alene dækker ikke introduktionen.
3. [App.loop](../src/main.js) deler tiden i skridt på højst 1/60 sekund. Hvert `tick` flytter gæster, tæller effekter ned, håndterer evner og angreb og afregner liv, guld og bølgeslutning. Den almindelige oversigt og Gadeblik ser samme kamp.
4. `Game.strike` ændrer livspointene. `App.event` sender blandt andet `shot` og `cast` videre til [grafikken](../src/fx.js) og [lyden](../src/audio.js). Et tabt animationsbillede må aldrig ændre udfaldet.
5. [Lagringen](../src/progress.js) gendanner en opstilling ved bølgestart. [Spilkopier](../src/saves.js) samler profilerne til eksport. [Byggeværktøjet](../tools/build.mjs) pakker spillet til web eller Android.

### Ændringer, der forklarer designet

| Spørgsmål undervejs | Hvad vi ændrede | Hvad du kan genbruge |
| --- | --- | --- |
| Hvorfor kan jeg kun bygge på plusserne? | [Fri placering, terræn og kamera](https://github.com/svartalfheim-dk/svensker-kommer/commit/59b50e45efd0e058c3426ad242aef29adae3f1c2) | Lad tårnets størrelse og den synlige jord afgøre, hvor det kan stå. Bevar gamle gemte koordinater. |
| Hvem i flokken kræver min opmærksomhed? | [Tydeligere optog, finale og forsøg igen](https://github.com/svartalfheim-dk/svensker-kommer/commit/b28e77246b50957c0d6073f9acccef803dbec18a) | Lad spilleren genkende faren og lære af en tabt bølge. |
| Kan jeg gå helt ned på gaden? | [Et nyt kamera](https://github.com/svartalfheim-dk/svensker-kommer/commit/7a95b8186a3368af783b495981526911652a1d88) og [fortsat kamp i gadehøjde](https://github.com/svartalfheim-dk/svensker-kommer/commit/c14fc8296c1df960d62a95c726ca11006bf1546d) | Lad begge kameraer vise samme kamp, og styr pause separat. |
| Hvorfor kan det samme hold vinde igen og igen? | [Lange forløb med immuniteter](https://github.com/svartalfheim-dk/svensker-kommer/commit/7b7a369c745e1e79c6238738ebc98fc80206edca) og [gentagne målinger](../research/felttog-proever.md) | Sammenlign billige, ensidige og blandede hold på de samme baner. |
| Hvad gør den kringle egentlig? | [Leksikon, opgaver og quiz](https://github.com/svartalfheim-dk/svensker-kommer/commit/209c0c0f510d1ce33d63c2e6ef775facea615568) og [navigation, tale og Android](https://github.com/svartalfheim-dk/svensker-kommer/commit/ee8d249640215b98b0a771bd62b87e122ca36e14) | Vis reglen før købet, vis ressourcen undervejs, og lad spilleren vende tilbage til samme sted. |
| Hvorfor lyder de danske helte svenske? | [Fra korte klip til hele roller i Eleven v4](../research/stemmer.md#fra-indlæsning-til-spil) | Giv stemmen dansk kontekst og retning. Lyt med portræt og handling i billedet. |

Vil du efterprøve idéerne bag forløbet, ligger [genreundersøgelsen](../research/tower-defense.md), [spildesignet](../research/spildesign.md), [de tidlige målinger](../research/balance-foer.md) og [arkitekturkilderne](udvikling.md#arkitektur-og-kilder) i repoet. Brug kildekode og test som facit, når en gammel plan afviger fra det aktuelle spil.

**Næste skridt** · [Udfyld en spilplan](spilplan.md) eller [byg Duglygten](duglygte.md).
