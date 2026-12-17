---
name: byg-tower-defense
description: Byg et selvstændigt tower defense-spil med nyt tema ud fra Svenskerne Kommer!, eller udvid det eksisterende spil. Brug til spildesign, fri placering, baner, tårne, helte, balance, lyddesign, stemmer og afprøvning i repoet eller en kopi af det.
---

# Byg et tower defense-spil

Find projektroden tre niveauer over denne fil. Til en afgrænset ændring følger du kun de relevante afsnit og prøver. Bevar eksisterende id'er og gemte spil ved udvidelser.

## Når opgaven er et nyt spil

1. Læs [spillets designvalg](../../../docs/spillets-valg.md) først. Brug [forskningsoversigten](../../../docs/spillets-valg.md#find-de-oprindelige-undersøgelser) til at undersøge de valg, du vil ændre. Spil åbningen i originalen. Prøv fri placering med både helt og tårn, et bølgevarsel, en pause, Gadeblik og en stemme. Sammenhold ældre forslag med den kørende kode og prøverne.
2. Begynd med [en selvstændig kopi af hele spillet](../../../docs/opskrift.md#begynd-på-dit-eget-spil) uden `--eksempel` eller brug det målprojekt, brugeren har udpeget. Hold originalen intakt. Giv kopien egen identitet, gemmenøgler og udgivelse.
3. Udfyld [spilplanen](../../../docs/spilplan.md) med de valg, som skal bevares, tilpasses eller udgå i det nye tema, og hvorfor. Når brugeren ønsker et spil på niveau med originalen, er den første korte mission en delprøve. Arbejd videre gennem hele det aftalte forløb, herunder modtræk, progression, genbesøg og afslutning. Aflever en prototype som slutresultat, når det er det ønskede omfang.

## Fra idealgraf til kode

Læs [GDD og PDD](../../../gdd/README.md) og følg en relevant beslutning fra [spillerens vej](../../../gdd/spiller.json) til kontrakt, funktion og prøve. Læs også de handlinger, der afhænger af den. Tilpas kopiens tema og begrund ændrede krav. En afvigelse mellem ønsket spil og eksisterende kode kan kræve en rettelse i motoren. Bevar tidligere eksempler og deres faktiske resultater.

Kør `npm run gdd` for at opdage brud på de tilsigtede kald. Ved ændrede mekanikker skal den samlede kode kunne afvise de konkrete fejl i [prøveregistret](../../../tools/controls.mjs). Kør `npm run pdd` med GDD og Chromium og læs de nye resultater. Angiv åbne prøver særskilt, hvis et værktøj mangler.

## Når du bygger og prøver

- Hold valget, virkningen og bekræftelsen synlige samtidig. Lad spilleren bladre, når der er mange valg. Følg [prøverne uden rul](../../../docs/spilproeve.md) med de faste spørgsmål og en ny prøve efter rettelser. Kør `npm run check` før udgivelse, og tilpas [browserprøven](../../../tools/design.mjs) til et nyt temas navne og valg.

- Tegn vejen fra valg til konsekvens og tilbage med [designtjeklisten](../../../docs/design-tjekliste.md). Prøv [en bred spilleplade](../../../docs/bredformat.md) på både tablet og en lav telefon. Brug [fjendeguiden](../../../docs/fjender.md) til at give hver ny type et kendetegn, et varsel og mulige modtræk. Prøv opslag fra både fjenden og forsvaret.
- Bevar fri placering som udgangspunkt. Spilleren vælger selv egnet jord. `map.pads` er ingen facitliste over byggefelter. Tagpladser og styring på øvebanen er særtilfælde. Prøv begge købsrækkefølger og placering uden for de gamle punkter.
- Følg reglen fra simulation til effekter, menuer, lyd og gemt spil. [Duglygten](../../../docs/duglygte.md) og [Nattevagten](../../../docs/nattevagt.md) er øvelser. Anvend kun deres patches i en særskilt øvekopi, hvis eksemplerne ønskes.
- Brug [tjeklisterne for spillerens valg](../../../docs/forstaar-spilleren.md) ved nye kort, opgraderinger, helte og modtræk. Skriv en situation, som en ny læser skal kunne forudsige ud fra teksten alene. Afprøv også opslag og retur i en kamp. Hold kontrol af tal, betjening og faktisk spillerforståelse adskilt. Markér en prøve med en ny spiller som uprøvet, hvis ingen har deltaget.
- Følg [indholdsguiden](../../../docs/nyt-indhold.md) for figurer og baner. Brug SolidCraft via CLI eller MCP til ny CAD og 3D-modellering. Læs [lyddesignet](../../../research/lyd.md) og [arbejdsgangen for ElevenLabs Eleven v4](../../../research/stemmer.md) ved lydarbejde. Vælg stemme efter portræt og sprog, indtal hele rollen med pauser, lyt og klip lokalt. Spillet afspiller færdige klip offline.
- Kør [relevante prøver](../../../docs/proevning.md) før og efter. Sammenlign to strategier med samme budget og bane. Prøv også en rigtig kamp med mus og berøring, genindlæsning og den byggede udgave. Justér ud fra det, du observerer, og gentag.
- Aflever det aftalte spil med startkommando, målinger, resterende begrænsninger og henvisninger til de vigtigste justeringer. Angiv hvilke modeller, tekster og lyde der stadig er lånt. Brug kun en aftalt udgivelsesdestination.
