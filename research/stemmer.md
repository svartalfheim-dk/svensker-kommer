# Stemmer fra begge sider af Sundet

Åbn **Menu → Leksikon → Helte**, vælg en helt og tryk på **Hør kampråb**. På både heltekortet og i leksikonet kan du nu høre alle fire klip. Du hører de to skiftende evneråb først, så områdeevnen og til sidst hilsenen fra placeringen. I pausen har **Stemmer** sin egen lydstyrke. En stum stemme fjerner ingen talebobler.

De 220 klip blev lavet til spillet med [ElevenLabs Eleven v4](https://elevenlabs.io/docs/overview/models). De 13 helte bruger danske biblioteksstemmer. Vi har ikke brugt optagelser af de historiske personer. Alle replikker er fiktive.

## Den danske rollebesætning

Stemmerne følger [portrætterne](../assets/Illustrationer.md#heltegalleriet). Bohr skal lyde som en venlig, ældre professor. Arne Jacobsen har en moden baryton og kan blive distraheret af en manglende blyant. Inge Lehmann tiltaler spilleren med De. Holger brummer søvnigt, da han vågner, og gemmer sit store brøl til områdeevnen.

| Helt | Stemme og instruktion | Placering | Evne A | Evne B | Områdeevne |
|---|---|---|---|---|---|
| Holger Danske | Klaus Moller, dyb og ru | Hvem i alverden vækker mig nu? | Tilbage over Øresund med jer! | Ét skridt, så ryger I baglæns! | Så ryster hele Danmark! |
| Niels Bohr | Constantin Birkedal, ældre og nysgerrig | Skal vi prøve et lille forsøg? | Spring så, små elektroner! | Dét kalder jeg et kvantespring! | Se alle regnbuens farver! |
| H.C. Andersen | Frank, lun fortæller | Der var engang en svensker. | Og så blev de til ællinger! | Rap jer lidt, mine små! | Og så var dét eventyr ude! |
| Tycho Brahe | Brian, myndig og højtidelig | Stjernerne står godt i aften. | Sigt efter Nordstjernen! | Nu kan vi nå dem helt herfra! | Lad stjernerne falde! |
| Gefion | Astrid, kraftfuld med lidt rasp | Så spænder vi okserne for! | Træk så, mine stærke okser! | Nu pløjer vi lige igennem! | Tilbage i plovfuren med jer! |
| Anne Marie Carl-Nielsen | Anja Lysholm, moden og legende | Hvor skal skulpturen stå? | Se, jeg har støbt en kopi! | De er støbt i samme form! | Så står I helt stille! |
| Arne Jacobsen | Claus Christensen, ældre og tør | Næh, her mangler da en stol. | Så bygger vi det hele om. | Hvor har jeg nu lagt min blyant? | Fri bane på torvet, tak! |
| Dronning Dagmar | Amalie, ung og beroligende | Jeg skal nok passe på jer. | Jeg holder øje med porten. | Vi skåner den næste i køen! | Lad de forreste gå i fred! |
| Anna Ancher | Camilla, lys og begejstret | Sikke et dejligt lys! | Solen gør det hele til guld! | Nu bryder solen igennem! | En stribe lys fra Skagen! |
| Inge Lehmann | Susan, ældre og eftertænksom | Kan De mærke jorden ryste? | Hør engang det ekko! | Ja, dér kom den igen. | Tre bølger fra dybet! |
| Margrete 1. | Mia, moden og myndig | Her samles hele Norden. | Tre riger, én fælles vilje! | Nu løfter vi i flok! | Sammen står vi stærkere! |
| H.C. Ørsted | Kresten, ivrig formidler | Se, nålen rører på sig! | Følg kompasnålen! | Send strømmen videre! | Hele vejen fra pol til pol! |
| Carl Nielsen | Jan, munter dirigent | Er alle klar til første takt? | Én og to, og én og to! | I takt, tak, mine herrer! | Så skruer vi op for tempoet! |

## Én svensk stemme

Callum lægger stemme til alle 168 svenske replikker, også når to i køen taler sammen. Hver taleboble har sit eget klip. Replikkerne dækker alle elleve figurer, 16 spørgsmål med svar, 17 lokale bemærkninger og reaktioner på frost, vind, ællinger og Ravdragen. [Se de svenske tekster](../src/replikker.js).

## Fra indlæsning til spil

De første danske replikker i 0.1.0 var korte, enkeltstående optagelser med internationale standardstemmer. De havde allerede dansk som sprogvalg. Flere lød alligevel svenske. Fra 0.1.1 indtaler en dansk stemme hele rollen i sammenhæng. De svenske klip er bevaret byte for byte.

1. Vælg en dansk stemme efter portrættets alder, køn og udtryk. Giv rollen en hel sætning som optakt. Den skal ikke høres i spillet.
2. Brug [tale med tidskoder](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) med `model_id` sat til `eleven_v4`, `language_code` til `da` og `[long pause]` mellem replikkerne. Vælg [lydtags](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-audio-tags-work-with-eleven-v3-and-v4) efter handlingen. Holger får fx `[growls]` og Arne `[dryly]`.
3. Lyt til hele indlæsningen, vælg de bedste optagelser og klip i stilheden nær hver tidskode. Fjern optakten og de lange pauser. Bevar indånding, latter, brum og de sidste konsonanter. Holgers brøl er valgt fra en anden samlet indlæsning med samme stemme.
4. Afstem klang, tempo og lydstyrke. Holgers toneleje er sænket mest, til ca. 83 % af indlæsningen, mens taletempoet stort set er bevaret. De 52 færdige klip er justeret mod −17 LUFS og et spidsniveau på højst −2,5 dBTP før komprimering.
5. Kontrollér hver helts fire færdige klip samlet med automatisk sproggenkendelse uden at angive et sprog. Whisper large-v3 genkendte dansk for alle 13 roller i 0.1.1. Lyt også til de enkelte ord. Genkendelsen kan overse en accent og kan ikke afgøre, om stemmen passer til portrættet.

Hvert klip er en selvstændig MP3 i mono ved 24 kHz og 48 kbit/s. [Indekset](../assets/stemmer.json) gemmer startposition og længde i bytes i `assets/stemmer.bin`. Klip til helte har nøgler som `hero0-1`. Svenske klip bruger selve teksten som nøgle. Appen indeholder pakken og kan spille offline uden en tjeneste eller nøgle. Ved udskiftning af et klip skal indekset opdateres med alle nye positioner og længder.

[Afspilleren](../src/stemmer.js) afkoder ét klip ad gangen efter behov og gemmer højst tolv i hukommelsen. Talebobler bruger tid i virkelige sekunder, også når spillet kører ved tredobbelt fart. Et kampråb kan afbryde en svensk replik. En gentaget bølge fra Inge Lehmann udløser kun ét råb. En forsinket vittighed springes over, så lyden ikke kommer bagefter. En pause stopper talen.

[Browserprøven](../tools/stemmer.mjs) afkodede alle 220 i Chromium og WebKit. De indeholdt lyd og havde en samlet spilletid på knap 8 minutter og 9 sekunder. Prøven kontrollerer også rækkefølgen af heltenes klip i begge menuer, et citat, stop og lydstyrke nul.
