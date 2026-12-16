# Svenskerne Kommer! · Musik og gratis lydbiblioteker

## Lyt i spillet

Tryk på et kort for at starte lyden. I **Pause** kan du høre banens melodi med **Lyt**, mens spillet står stille. **Musik**, **Effekter** og **Stemmer** har hver sin lydstyrke. De starter på henholdsvis 65 %, 75 % og 80 %. Indstillingerne gemmes i samme browser som spillet. **M** slår al lyd fra eller til under spillet.

## Fire originale danse

Hver landsdel har sin egen melodi i 6/8. Harpe og cello kommer frem i de rolige passager mellem bølgerne. Når kampen går i gang, følges de af korte strygerstrøg og slagtøj. Bølge 5, 9 og 10 har ekstra horn og rytme. Musikken holder sit eget tempo, selv når spillet kører tre gange så hurtigt.

| Landsdel | Melodi | Hvad kan man lytte efter? |
| --- | --- | --- |
| København | Slotstrappen | Klarinetten og violinen skiftes til at føre melodien gennem svingene. |
| Jylland | Lyng over heden | Fløjten svarer på den mørkere strygerklang. |
| Fyn og Storebælt | Færgemandens hopsa | En hurtigere dans med korte toner i fløjte og klarinet. |
| Sjælland og øerne | Lanterner i sundet | Molmelodi med fløjte, violin og klarinet over en rolig bas. |

Hvert stykke har otte takter til indkøb, 16 takter til kamp og to lettere overgangstakter. Instrumenterne får en kort rumklang. Når man træner en helt eller bruger en særlig evne, træder musikken kort tilbage. Sangene er skrevet til spillet og afspilles fra noder med korte enkeltoptagelser. De færdige MP3-udgaver samler rolige passager og kampvers, så man kan høre begge dele.

## Lydeffekter i en tæt bølge

Prøv et sving med mange billige tårne. Sæt spillet på 3× og brug en helteevne, mens en gæst taler. Hvis alt bliver højere, bliver det sværere at høre, at trykket virkede. Vi lod [lydmotoren](../src/audio.js) prioritere efter handling.

| Hændelse | Hvad spilleren hører | Hvorfor |
| --- | --- | --- |
| Valg, køb, bladring | Korte klik og enkeltoptagelser. To forskellige sider skiftes ved bladring. | Man kan høre forskel på at vælge, udføre og fortryde. |
| Mange samtidige angreb | Hver type har sin egen klang. `shot` tillader tre lyde straks og fylder puljen op med ti pr. sekund. Livgarden har mindst 120 ms mellem lyde, andre typer 200 ms. | Spillet kan fortsat registrere alle træf. Kun lydmængden begrænses. |
| Træning, helteevne eller tårnets særlige evne | `accent` dæmper kort musikken mod 57 % af dens indstillede niveau. Efter 420 ms begynder den at vende tilbage. | Spillerens aktive valg skal kunne skelnes fra den automatiske rytme. |
| En helt afbryder en svensk taleboble | Helteråbet får forrang. En for sen vittighed springes over. Spilleren kan stadig læse teksten med stumme stemmer. | [Stemmerne](stemmer.md#fra-manuskript-til-fire-klip) skal følge det, der sker på skærmen. |

Musik og begrænsningen af gentagne lyde bruger lydkortets ur. Prøv den samme bølge ved 1× og 3×. Lyt først til effekter alene, så med orkester og til sidst med stemmer. Vurdér den mest travle del af bølgen på en lille højttaler. [Prøverne af lydmotoren](../tests/audio.test.js) sender bl.a. tusind samtidige træffere og mønthændelser og kontrollerer, at den næste helteevne stadig får sit signal.

## Gratis kilder, der faktisk bruges

De fem udgivelser nedenfor er mærket [CC0 1.0 hos Creative Commons](https://creativecommons.org/publicdomain/zero/1.0/). Det gælder de anvendte optagelser. Melodierne, arrangementerne og spillets egne syntetiske signaler er lavet til Svenskerne Kommer!

| Udgiver og samling | Valgt til spillet | Antal klip |
| --- | --- | ---: |
| [Kenney · RPG Audio](https://kenney.nl/assets/rpg-audio) · [originalpakken hos OpenGameArt](https://opengameart.org/content/50-rpg-sound-effects) | Bogsider, bind, lås, mønter, to fodtrin og en dyb landingslyd | 10 |
| [Kenney · Interface Sounds](https://kenney.nl/assets/interface-sounds) · [originalpakken hos OpenGameArt](https://opengameart.org/content/interface-sounds) | Kortvalg, klik, en kort ploplyd og to glasklange | 5 |
| [AntumDeluge · Large Wings Flap](https://opengameart.org/content/large-wings-flap) | Ravdragens tre første vingeslag, bearbejdet fra en [original af dave.des](https://freesound.org/s/127197/) | 1 |
| [rubberduck · 80 CC0 Creature SFX](https://opengameart.org/content/80-cc0-creature-sfx) | Dragekaldet og et lille jubelråb ved en ny kanelbolle | 2 |
| [Versilian Studios · VS Chamber Orchestra 2 Community Edition](https://versilian-studios.com/vsco-community/) · [kilder på GitHub](https://github.com/sgossner/VSCO-2-CE) | Harpe, knipset og strøget cello, violin, klarinet, tværfløjte, horn, stortromme, lilletromme og tamburin | 23 |

## Hvilke filer er brugt?

| Pakke | Originale filnavne | I spillets lydmappe |
| --- | --- | --- |
| RPG Audio | bookOpen, bookFlip2, bookFlip3, bookClose | openBook, page, pageAlt, closeBook |
| RPG Audio | bookPlace1, metalLatch, handleCoins2, dropLeather | setDown, latch, coins, thud |
| RPG Audio | footstep01, footstep02 | stepA, stepB |
| Interface Sounds | glass_001, glass_006, select_002, click_001, drop_003 | glass, crystal, choose, tick, pop |
| Large Wings Flap | wings_flap_large.flac | wings |
| 80 CC0 Creature SFX | roar_02, cute_02 | roar, cheer |

Alle andre effektkilder i tabellen er OGG-filer. Klippene er omsamplet til 24 kHz mono, let filtreret, trimmet og forsynet med korte ind- og udtoninger. De er gemt som 16-bit PCM i WAV-filer. Instrumenternes præcise originale filnavne, kildelinks og optagere står i `assets/orchestra/Kilder.md` i projektet. Den selvstændige HTML-fil har alle 41 klip indbygget. Spillet henter ingen lyd undervejs.

## Sådan kan lydene genskabes

Der er ingen grund til at hente hele bibliotekerne for at spille. Hvis du vil genskabe eller ændre det konkrete udvalg, kan du lægge de fire originale pakker i samme mappe.

- [RPGsounds_Kenney.zip](https://opengameart.org/sites/default/files/RPGsounds_Kenney.zip)
- [kenney_interfaceSounds.zip](https://opengameart.org/sites/default/files/kenney_interfaceSounds.zip)
- [wings_flap_large.zip](https://opengameart.org/sites/default/files/wings_flap_large.zip)
- [80-CC0-creature-SFX_0.zip](https://opengameart.org/sites/default/files/80-CC0-creature-SFX_0.zip)

I projektmappen kontrollerer `node tools/foley.mjs MAPPE` pakkernes SHA-256 og gendanner de 18 effekter via unzip og FFmpeg. `python3 tools/orchestra.py` gendanner de 23 instrumenttoner fra en fast revision med NumPy og SciPy. Begge kommandoer erstatter de tilhørende lydfiler.

## Prøver af lyden

- `npm test` kontrollerer bl.a. melodier, niveausignaler, lydstyrker og at en skjult fane bliver stille.
- `node tools/soundcheck.mjs` afprøver browserens lydmotor med mus og emuleret touch. Start `npm run dev` først.
- `node tools/lydspor.mjs MAPPE` afspiller de fire arrangementer og en kort demonstration med spillets egne lydeffekter i Chromium. Den bruger FFmpeg til at gemme fem WAV-filer. Kampdemonstrationen er et tilrettelagt eksempel med skiftende lyde.
- Ved gennemlytningen fyldte især tamburin og gentagne træffere meget. Efter justering lå musikprøverne mellem −34,2 og −33,2 dBFS RMS. Kampdemonstrationen lå ved −30,0 dBFS RMS med den højeste spids omkring −10 dBFS. Målingerne er digitale og gælder de konkrete prøveforløb før tilpasning af lydstyrken til download.
