# Spilplan for et nyt tema

[Spillets designvalg](spillets-valg.md) · [Designtjekliste](design-tjekliste.md) · [Tilbage til opskriften](opskrift.md) · [Et færdigt forsøg](nattevagt.md)

Kopiér denne side til `docs/mit-spil.md` i det nye projekt. Skriv så kort, at en anden udvikler kan overtage efter én gennemlæsning. Erstat eksemplerne i tabellerne, når du har valgt dit tema.

## Hvad prøver spilleren at gøre?

- **Arbejdstitel og målgruppe** — Hvem er spillet til, på hvilken skærm, og hvor lang tid tager den første kamp?
- **Sted og indsats** — Hvad må ikke nå frem? Hvad sker der, hvis det når frem? Hvordan ser man straks indgangen, målet og resterende liv?
- **Det første køb** — Hvilke to rimelige placeringer konkurrerer om det samme startbudget?
- **Overraskelsen** — Hvilket senere besøg gør det første valg utilstrækkeligt? Hvilket synligt kendetegn varsler det?
- **Vejen tilbage** — Hvad får spilleren at vide efter et nederlag? Hvilken tidligere beslutning må ændres?
- **Stemning** — Vælg tre farver, ét genkendeligt omrids, en lyd for en god beslutning og én sætning, en figur kunne finde på at sige.

## Hvad tager vi med fra originalen?

Spil den tilsvarende situation i originalen først. Skriv **behold**, **tilpas** eller **udelad** i hver række. Beskriv spillerens gevinst og angiv den relevante [undersøgelse eller spilprøve](spillets-valg.md#find-de-oprindelige-undersøgelser). Tilføj egne rækker, hvor det nye tema har andre behov.

| Valg | Beslutning og begrundelse | Sådan opdager vi en forringelse |
| --- | --- | --- |
| Fri jord, forskellige størrelser, særlige tage og styret træning | | Prøv en placering mellem gamle punkter. Flyt helten og genåbn spillet. |
| Genkendelige steder og brugbart udsnit | | Find to gode sving i begge skærmretninger uden først at zoome. |
| [Bred spilleplade](bredformat.md) og sammenhæng mellem skærme | | Prøv samme valg på en lav telefon og en tablet. Find vejen videre med telefonen i et fast stativ. |
| [Fjendetyper og modtræk](fjender.md#lav-en-ny-fjendetype) | | Vis hvilket køb det næste varsel kan ændre, og hvordan spilleren finder rådet igen. |
| Pause ved valg, fortsat kamp i Gadeblik | | Følg samme figur og tid under begge handlinger. |
| Helte, to opgraderingsveje, varsler og modtræk | | Kan spilleren se, hvorfor et ellers stærkt hold svigter? |
| Sværhedsgrader, finale og nyt forsøg | | Sammenlign samme hold med og uden aktivering. |
| Leksikon, korte opgaver, rejser og frivillig læring | | Slå en type op, gå tilbage og fortsæt fra samme sted. |
| Lydeffekter, musik, stemmer og humor | | Lyt til samme handling i ro og ved 3×. Gentag uden lyd. |
| Gemte spil, offlinebrug og opdateringer | | Genåbn efter baneskift, afbrudt bølge og ny version. |

## Første bane

Tegn rute og frie arealer. A, B og C viser tre mulige taktikker i samme åbne terræn. Spilleren skal også kunne vælge andre egnede steder. Beskriv, hvor helten, et lille og et stort forsvar kan stå, og hvad der blokerer hver af dem.

```text
Indgang ── A ──┐        A ser de første gæster og får tid til at lade op.
               │        B kan nå to vejstykker, men koster dyr plads.
Mål ── C ──┐   B        C er sidste chance. Hurtige gæster når let forbi.
           └───┘
```

Skriv banens id, længde, forventet tid til første fare, startguld, liv, terræn, to kendemærker og eventuelle tage. Angiv hvilket kamera der bedst viser valget. Til et spil om virkelige steder skal du vedlægge kilder og markere hvor proportioner er ændret for at give plads.

## Hold og modtræk

| Rolle | Grundregel | Begrænsning | Synligt tegn |
| --- | --- | --- | --- |
| Billigt forsvar | Et hurtigt træf på ét mål | Kan blive overhalet af en flok | Korte gentagne glimt |
| Særligt forsvar | Ram begge ender af rækken | Virker dårligt mod én stærk gæst | To adskilte glimt |
| Kontrol | Forlæng tiden i svinget | Nogle gæster kan gå fri | Langsommere skridt og et tydeligt spor |
| Støtte | Hjælp naboer | Har ingen værdi alene | Ring og tæller over berørte naboer |
| Helt | Gratis placering, evne, bonus og områdevirkning | Tidspunktet afgør værdien | Område, klar knap og kvittering |

Udfyld dette kort for hver ny type.

- **Id, navn, genvej og pris** —
- **Mål, rækkevidde, tid mellem handlinger og styrke** —
- **Træf, undtagelser og adfærd ved nul mål** —
- **Varighed, genbrugstid, overlap og nulstilling** —
- **Niveau 2, fast niveau 3 og aktivt niveau 3** —
- **Model, ikon, effekt fra oven, effekt fra jorden og lyd** —
- **Tekst før køb, råd efter nederlag og en kort vittighed** —
- **Hvad skal en ny spiller kunne forudsige [ud fra teksten alene](forstaar-spilleren.md#prøv-teksten-alene)?** — Vælg en situation, skriv spørgsmålet og hold dit forventede svar skjult.
- **Hvordan finder man reglen igen?** — Angiv [søgeord for navn, evne, problem og kendetegn](forstaar-spilleren.md#når-spilleren-har-glemt-navnet), en vej fra kampen til et opslag og hvad Tilbage skal genskabe.
- **Prøve med ét, mange og immune mål** —

## De første tre bølger

| Bølge | Hvad opdager spilleren? | Forsøg og modprøve | Det jeg vil måle |
| --- | --- | --- | --- |
| 1 | Hvor det nye forsvar virker | Første sving mod sidste sving | Tid til første træf, liv og guld |
| 2 | Hvilken type går fri | Ens hold mod blandet hold | Hvem slipper forbi, og kan man betale for et svar? |
| 3 | Hvornår en opgradering giver mening | Samme køb, forskelligt valg på sidste trin | Resultat, overskud og brugte evner |

## Resten af spillet

- **Efter åbningen** — Hvilke nye valg stiller midtspillet og finalen? Hvornår ændrer spilleren sin strategi? Hvilke placeringsfordele består på alle sværhedsgrader?
- **Efter nederlag** — Hvad viser vi om det sidste gennembrud, og hvad kan ændres ved et nyt forsøg?
- **Efter sejr** — Hvilke nye steder, missioner og udfordringer kan man vælge? Hvad er gemt ved næste besøg?
- **Første prøve og færdigt spil** — Hvilke dele af opgaven er stadig uprøvede efter tre bølger? Beskriv, hvad der skal virke ved aflevering.

## Hvordan lyder det?

Skriv et kort pr. rolle. Brug [de danske optagelser](../research/stemmer.md#fra-manuskript-til-fire-klip) som eksempel.

| Valg | Udfyld for dit tema |
| --- | --- |
| Portræt, sprog, alder, køn, klang og temperament | |
| Hvad hører man ved placering, evne A, evne B og områdeevne? | |
| Samlet indlæsning med optakt, pauser, ord der skal udtales rigtigt og en alternativ levering | |
| Hvilken replik må afbryde en anden? Hvad kan spilleren se uden lyd? | |
| Lyde for valg, køb, træf, advarsel og sejr. Hvad dæmpes under pres? | |
| Musik ved indkøb, kamp og overgange. Optagelser, kreditering og offlineprøve | |

## Før aflevering

Kopiér [skemaet til hver ny skærm](design-tjekliste.md#kopiér-til-en-ny-skærm-eller-et-nyt-tema). Skriv hvilke veje der er afprøvet fra start til slut, og hvad der skete ved første fejl.

Brug [prøveskemaet for forståelse](forstaar-spilleren.md#skriv-hvad-du-fandt) til at gemme spillerens forudsigelse før første forsøg. Markér det, der stadig mangler en læser.

| Prøve | Før | Én ændring | Efter | Behold eller forkast og hvorfor |
| --- | --- | --- | --- | --- |
| Forudsig virkningen af et ukendt tårn alene ud fra teksten | | | | |
| Find et modtræk i leksikonet og vend tilbage til samme bølge | | | | |
| Første køb med normal økonomi | | | | |
| Ensidigt hold mod blandet hold | | | | |
| Lille mobil, begge retninger | | | | |
| Luk og genåbn under en bølge | | | | |
| Spil uden lyd eller quizbonus | | | | |
| Helteråb, reaktion og musik i en tæt flok | | | | |
| Sen bølge, finale, nederlag og genforsøg | | | | |
| Fortsæt rejse og åbn samme profil offline | | | | |

Afslut med **hvad kan spilles nu**, **hvilke dele kommer stadig fra originalen**, **hvilke prøver er kørt** og **hvad er næste konkrete forbedring**. Angiv startkommandoer og den commit, du har målt på.
