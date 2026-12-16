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
2. Brug [tale med tidskoder](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) med `model_id` sat til `eleven_v4`, `language_code` til `da` og `[long pause]` mellem replikkerne. Vælg [lydtags](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-audio-tags-work-with-eleven-v3-and-v4) efter handlingen. Holger får fx `[growls]` og Arne `[gravelly, dryly]`.
3. Lyt til hele indlæsningen, vælg de bedste optagelser og klip i stilheden nær hver tidskode. Fjern optakten og de lange pauser. Bevar indånding, latter, brum og de sidste konsonanter. Holgers brøl er valgt fra en anden samlet indlæsning med samme stemme.
4. Afstem klang, tempo og lydstyrke. Holgers toneleje er sænket mest, til ca. 83 % af indlæsningen, mens taletempoet stort set er bevaret. De 52 færdige klip er justeret mod −17 LUFS og et spidsniveau på højst −2,5 dBTP før komprimering.
5. Kontrollér hver helts fire færdige klip samlet med automatisk sproggenkendelse uden at angive et sprog. Whisper large-v3 genkendte dansk for alle 13 roller i 0.1.1. Lyt også til de enkelte ord. Genkendelsen kan overse en accent og kan ikke afgøre, om stemmen passer til portrættet.

## Fra manuskript til fire klip

I [den første udgave](https://github.com/svartalfheim-dk/svensker-kommer/blob/7b7a369c745e1e79c6238738ebc98fc80206edca/research/stemmer.md) havde Arne stemmen Chris og sagde bl.a. “Vi bygger om!” Den lyse stemme passede dårligt til det ældre ansigt. I [den næste udgave](https://github.com/svartalfheim-dk/svensker-kommer/commit/ee8d249640215b98b0a771bd62b87e122ca36e14) skiftede vi både stemme, ordlyd og optagelsesmetode. Begge brugte Eleven v4. Derfor kan vi ikke isolere effekten af én enkelt ændring.

Her er de danske tekster fra indlæsningerne. Linjeskift gør dem nemmere at læse. Hver blok blev sendt som én sammenhængende tekst med `model_id` sat til `eleven_v4` og `language_code` sat til `da`. Første sætning er en fiktiv instruktion i rollen. Kun det, der kommer efter første pause, høres i spillet.

### Arne Jacobsen

Claus Christensen fik en optakt om alder og stole. Prøv at lytte til forskellen mellem det tørre “Næh” ved placering og den klare besked til hele torvet.

```text
[elderly man] Jeg er halvfjerds år, og jeg har tegnet stole, siden jeg var en lille knægt.
[long pause] [gravelly, dryly] Næh, her mangler da en stol.
[long pause] [firmly] Så bygger vi det hele om.
[long pause] [wryly] Hvor har jeg nu lagt min blyant?
[long pause] [loudly] Fri bane på torvet, tak!
```

### Holger Danske

Klaus Moller lagde stemme til begge indlæsninger. Første optagelse leverede placering og de to almindelige evneråb.

```text
[deep gravelly voice] I århundreder har jeg sovet under Kronborg.
[long pause] [growls] Hvem i alverden vækker mig nu?
[long pause] [deep commanding voice] Tilbage over Øresund med jer!
[long pause] [gruffly] Ét skridt, så ryger I baglæns!
[long pause] [roaring] Nu skal I høre mit kæmpebrøl!
```

Den sidste sætning beskrev brølet. I den anden indlæsning fik brølet lov at slutte replikken. Vi valgte kun det fjerde klip herfra til `hero0-3`.

```text
[deep rumbling voice] Nu har jeg sovet under Kronborg i otte hundrede år.
[long pause] [growls] Hvem vover at vække mig?
[long pause] [growling] Tilbage over Øresund!
[long pause] [growls] Ét skridt, så ryger I baglæns!
[long pause] [roaring] Så ryster hele Danmark! [roars]
```

### Niels Bohr

Constantin Birkedal fik en nysgerrig, ældre professor. Lyt til det lille grin før ordet “kvantespring”. Det skal overleve klipningen.

```text
[kind old man] Jeg er en gammel professor her i København, og jeg er stadig lige så nysgerrig som dengang, jeg var dreng.
[long pause] [curious] Skal vi prøve et lille forsøg?
[long pause] [amused] Spring så, små elektroner!
[long pause] [chuckles] Dét kalder jeg et kvantespring!
[long pause] [delighted] Se alle regnbuens farver!
```

### Klipning og lytteprøve

Sådan gjorde vi ved de danske optagelser i 0.1.1. Brug tallene som udgangspunkt, og lyt igen ved nye stemmer.

1. Afkod optagelsen til mono ved 44,1 kHz. Find de fire `[long pause]` i tidskodernes tegnliste. Beregn midten af hver pause fra det første tegns start og det sidste tegns slutning. Er der færre end fire markører, så kontrollér optagelsen før opdeling.
2. Søg efter et roligt stykke på 100 ms inden for ca. 280 ms på hver side af det beregnede midtpunkt. Klip dér, og kassér optakten. Brug stykket efter fjerde pause til områdeevnen. Kontrollér forkerte snit manuelt, især efter en latter eller et brum.
3. Behold omtrent 70 ms før og 120 ms efter den hørbare del. Brug 10 ms ind- og udtoning. Holgers tonehøjde fik faktoren 0,826 og tempoet 0,99. Arnes fik 0,916 og 0,974. Justér hastighed og tonehøjde hver for sig, så et dybere råb stadig falder sammen med handlingen.
4. Afstem styrken og lyt i tre sammenhænge. Lyt først uden portræt efter sprog og udtale. Vis derefter billedet og vurder alder, køn og karakter. Udløs til sidst evnen ved 3×, mens en svensk replik er i gang. Kan man stadig høre det vigtige ord? Skru **Stemmer** helt ned og kontrollér taleboblen.
5. Sammenhold hvert klip med den rigtige handling. På heltekortet spilles `-1`, `-2`, `-3`, `-0`. I kamp hører man `-0` ved placering, skiftevis `-1` og `-2` ved den blå evne og `-3` ved områdeevnen. Et nyt tema kan bruge samme arbejdsgang med sit eget sprog og egne roller.

## Den færdige lydpakke

Hvert klip er en selvstændig MP3 i mono ved 24 kHz og 48 kbit/s. [Indekset](../assets/stemmer.json) gemmer startposition og længde i bytes i `assets/stemmer.bin`. Klip til helte har nøgler som `hero0-1`. Svenske klip bruger selve teksten som nøgle. Appen indeholder pakken og kan spille offline uden en tjeneste eller nøgle. Ved udskiftning af et klip skal indekset opdateres med alle nye positioner og længder.

Afspilleren regner med 6.000 bytes pr. sekund ved 48 kbit/s. Eksportér med fast bitrate uden filtags. Vi brugte bl.a. FFmpeg med `-ar 24000 -ac 1 -b:a 48k -map_metadata -1 -write_xing 0 -id3v2_version 0` efter lydbehandlingen. Skifter formatet, skal du også tjekke længdeberegningen i `Speech.duration`.

### Prøv at bygge indekset i en ny mappe

Kør i projektets rod. Eksemplet samler de eksisterende klip igen og bekræfter, at hele pakken kan genskabes. Der bruges hverken en API-nøgle eller en ny indlæsning. Det skriver kun i en ny, midlertidig mappe.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync, mkdtempSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const original = readFileSync('assets/stemmer.bin')
const index = JSON.parse(readFileSync('assets/stemmer.json', 'utf8'))
const clips = [], positions = Object.create(null)
let offset = 0
for (const [key, [start, length]] of Object.entries(index)) {
  const clip = original.subarray(start, start + length)
  assert.equal(clip[0], 255, key)
  positions[key] = [offset, clip.length]
  clips.push(clip)
  offset += clip.length
}
const bank = Buffer.concat(clips)
assert.deepEqual({...positions}, index)
assert.deepEqual(bank, original)
const dir = mkdtempSync(join(tmpdir(), 'stemmer-'))
writeFileSync(join(dir, 'stemmer.bin'), bank)
writeFileSync(join(dir, 'stemmer.json'), JSON.stringify(positions))
console.log(dir, clips.length, 'klip', bank.length, 'bytes')
JS
```

Ved en ny optagelse kan du fx hente `readFileSync('arne.mp3')` for nøglen `hero6-0` og genbruge de øvrige klip. Erstat de to sammenligninger med originalen med kontrol af det udskiftede klip, de uændrede klip og sammenhængende positioner. Flyt begge filer samlet til kopiens `assets/`. Kør [indeksprøven](../tests/stemmer.test.js) og [browserprøven](../tools/stemmer.mjs). Tilpasser du listen over replikker, skal nøglerne i pakken også ændres. Hold indlæsningsnøgler uden for spillet og repoet.

### Afspilning i kampen

[Afspilleren](../src/stemmer.js) afkoder ét klip ad gangen efter behov og gemmer højst tolv i hukommelsen. Talebobler bruger tid i virkelige sekunder, også når spillet kører ved tredobbelt fart. Et kampråb kan afbryde en svensk replik. En gentaget bølge fra Inge Lehmann udløser kun ét råb. En forsinket vittighed springes over, så lyden ikke kommer bagefter. En pause stopper talen.

[Browserprøven](../tools/stemmer.mjs) afkodede alle 220 i Chromium og WebKit. De indeholdt lyd og havde en samlet spilletid på knap 8 minutter og 9 sekunder. Prøven kontrollerer også rækkefølgen af heltenes klip i begge menuer, et citat, stop og lydstyrke nul.
