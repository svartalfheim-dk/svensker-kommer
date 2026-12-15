# Stemmer fra begge sider af Sundet

Åbn heltene og tryk på **Hør kampråb** for at skifte mellem tre råb. Når helten sættes på banen, får du en fjerde replik. Tryk på et citat i bølgeoversigten for at høre svenskeren. I pausen har **Stemmer** sin egen lydstyrke. En stum stemme fjerner ingen talebobler.

De 220 klip blev lavet til spillet med [ElevenLabs Eleven v4](https://elevenlabs.io/docs/overview/models). Rollenavnene nedenfor henviser til syntetiske standardstemmer. Ingen stemmer er klonet, og alle replikker er fiktive.

## Den danske rollebesætning

Første replik hører til placeringen. De næste to skiftes ved den blå evne. Sidste kolonne er til områdeevnen på niveau 3. En gentaget bølge fra Inge Lehmann udløser kun ét råb.

| Helt | Stemme | Placering | Evne A | Evne B | Områdeevne |
|---|---|---|---|---|---|
| Holger Danske | Brian | Hvem vækker mig nu? | Tilbage over Øresund! | Ét skridt er nok! | Hør mit kæmpebrøl! |
| Niels Bohr | Bill | Lad os prøve et forsøg. | Spring, små elektroner! | Det kalder jeg et kvantespring! | Alle regnbuens farver! |
| H.C. Andersen | George | Der var engang en svensker. | Og så blev de til ællinger! | Rap jer lidt! | Og så var det eventyr ude! |
| Tycho Brahe | Daniel | Stjernerne står godt i aften. | Sigt efter Nordstjernen! | Nu kan vi nå dem! | Lad stjernerne falde! |
| Gefion | Lily | Spænd okserne for! | Træk så, mine okser! | Så pløjer vi! | Tilbage i furen! |
| Anne Marie Carl-Nielsen | Matilda | Hvor skal skulpturen stå? | Se min flotte kopi! | Støbt i samme form! | Stå helt stille! |
| Arne Jacobsen | Chris | Her mangler en stol. | Vi bygger om! | Frem med tegnebrættet! | Giv plads på torvet! |
| Dronning Dagmar | Sarah | Jeg passer på jer. | Jeg beskytter porten! | Ingen liv går tabt her! | Lad dem passere! |
| Anna Ancher | Laura | Sikke et lys! | Solen gør det til guld! | Nu skinner solen! | En stribe Skagenslys! |
| Inge Lehmann | Alice | Kan I mærke jorden? | Hør ekkoet! | Nu ryster jorden igen! | Tre bølger fra dybet! |
| Margrete 1. | Bella | Her samles Norden. | Tre riger, én vilje! | Løft i flok! | Stærkere sammen! |
| H.C. Ørsted | Roger | Nålen rører på sig. | Følg kompasnålen! | Saml strømmen! | Fra pol til pol! |
| Carl Nielsen | Charlie | Alle klar til første takt? | Én, to, én, to! | I takt, tak! | Skru op for tempoet! |

## Én svensk stemme

Callum lægger stemme til alle 168 svenske replikker, også når to i køen taler sammen. Hver taleboble har sit eget klip. Replikkerne dækker alle elleve figurer, 16 spørgsmål med svar, 17 lokale bemærkninger og reaktioner på frost, vind, ællinger og Ravdragen. [Se de svenske tekster](../src/replikker.js).

Vi gav de korte sætninger forskellig betoning med [lydtags](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-audio-tags-work-with-eleven-v3-and-v4) og valgte sprog for hvert klip. De samme replikker har ingen tags i taleboblerne. Her er fem af anvisningerne.

- `[confused] Är det här kön till Danmark?`
- `[smug] Nej, det är kön till kön.`
- `[sleepy] Hvem vækker mig nu?`
- `[playful] Og så blev de til ællinger!`
- `[nervous] Jag sa ANFALL, inte ANKA!`

## Fra optagelse til browser

Klip blev genereret med `eleven_v4`, `language_code` sat til `sv` eller `da` og MP3 i 44,1 kHz. Lokal automatisk transskription hjalp med at opdage utydelig udtale. Efter 31 nye indlæsninger er der 52 danske og 168 svenske klip i den endelige pakke. Kontrollen er maskinel og kan overse udtale og dialekt.

Efter trimning og justering af lydstyrken er hvert klip en selvstændig MP3 i mono ved 24 kHz og 48 kbit/s. [Indekset](../assets/stemmer.json) gemmer startposition og længde i bytes i `assets/stemmer.bin`. Klip til helte har nøgler som `hero0-1`. Svenske klip bruger selve teksten som nøgle. Appen indeholder pakken og kan spille offline uden en tjeneste eller nøgle. Når man tilføjer et nyt klip med samme format, lægges det efter det sidste klip, og indekset udvides med filens hidtidige størrelse og klippets længde.

[Afspilleren](../src/stemmer.js) afkoder ét klip ad gangen efter behov og gemmer højst tolv i hukommelsen. Talebobler bruger tid i virkelige sekunder, også når spillet kører ved tredobbelt fart. Et kampråb kan afbryde en svensk replik. En forsinket vittighed springes over, så lyden ikke kommer bagefter. En pause stopper talen.

[Browserprøven](../tools/stemmer.mjs) afkodede alle 220 i Chromium og WebKit. De indeholdt lyd og havde en samlet spilletid på knap otte minutter. Prøven kontrollerer også skift af kampråb, et citat, stop og lydstyrke nul.
