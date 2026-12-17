---
type: guide
title: Forstår spilleren tårnet før køb?
description: Find tjeklister til byggekort, opgraderinger, helte, fjender og leksikon. Prøv en tekst på en ny spiller og undersøg vejen fra et bølgevarsel til et modtræk og tilbage.
tags: [tower-defense, usability, information-architecture, playtesting]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-17T01:05:23.532Z
sources:
  - id: openwiki-source-6eff364a73551a61bf373544
    resource: repo://docs/fjender.md
  - id: openwiki-source-e50832b74c13bee0bb322d43
    resource: repo://docs/forstaar-spilleren.md
  - id: openwiki-source-1ca442b5224341027c6b4637
    resource: repo://research/bloons-opslag.md
  - id: openwiki-source-b7cf32026f92c22fe884c5ac
    resource: repo://src/abilities.js
  - id: openwiki-source-22f83320e9e1f59e596cde64
    resource: repo://src/build-menu.js
  - id: openwiki-source-94799c4e01d976ae4e795b96
    resource: repo://src/collection.js
  - id: openwiki-source-e5805400b2a7497852ce86f1
    resource: repo://src/expedition.js
  - id: openwiki-source-bff2462e1e71d99305b18c81
    resource: repo://src/forklaring.js
  - id: openwiki-source-02e4578e0542d3da73a3885d
    resource: repo://src/leksikon.js
  - id: openwiki-source-83bde58685ff98f013c13d98
    resource: repo://src/modtraek.js
  - id: openwiki-source-0471f53acef223bbba108e1d
    resource: repo://src/nye-forsvar.js
  - id: openwiki-source-11e494dea6d4e80350eb520c
    resource: repo://src/opslag.js
  - id: openwiki-source-fbab837ca343b88513fd2ec6
    resource: repo://src/svenskere.js
  - id: openwiki-source-463be940e61966cdbdf30886
    resource: repo://tools/controls.mjs
  - id: openwiki-source-0f10d408dd629cecdfcad9d2
    resource: repo://tools/design.mjs
  - id: openwiki-source-09326379470a3449a6f41aaf
    resource: repo://tools/forklaring.mjs
  - id: openwiki-source-fe80f7af0935c1aec06cc2c8
    resource: repo://tools/leksikon.mjs
generated: { by: "codex", at: "2026-12-17T01:05:23.532Z" }
---

# Forstår spilleren tårnet før køb?

**Der er stadig svenskere i svinget. Hvorfor holder bageren op med at kaste?** Giv en ny spiller [teksten om Kronkringlen](../../docs/forstaar-spilleren.md#prøv-teksten-alene), og spørg, hvad der sker efter det sidste kast. Vis først bagefter bakken i spillet. En tom bakke kræver ventetid. En fyldt bakke uden mål kræver en anden forklaring.

## Find den rigtige tjekliste

| Det vil du undersøge | Begynd her |
| --- | --- |
| Hvordan forbinder vi skærmene i et helt spil? | [Skærmkort og designtjekliste](design-tjekliste.md) · [Prøv seks spilleropgaver](../../docs/design-tjekliste.md#spil-hele-vejen-igennem). |
| Hvad skal spilleren vide om hver fjende? | [Kendetegn, debut, tab af liv og modtræk](../../docs/fjender.md#de-elleve-svenskere) · [Se hvad den lave telefon skjuler](../../docs/bredformat.md#hvad-kunne-man-se-uden-at-rulle). |
| Er et tårnkort forståeligt uden billeder? | [Prøv teksten alene](../../docs/forstaar-spilleren.md#prøv-teksten-alene) og [tjek dit eget kort](../../docs/forstaar-spilleren.md#tjekliste-for-hvert-nyt-kort). |
| Hvilken information skal frem før et valg? | [Fordel oplysninger mellem kort, bane og opslag](../../docs/forstaar-spilleren.md#hvor-skal-svaret-stå). |
| Hvad får man ved en opgradering? | [Sammenlign Natbagning med Søndagsåbent](../../docs/forstaar-spilleren.md#sammenlign-opgraderinger). |
| Kan en spiller genkende en trussel og bruge en evne i tide? | [Prøv helte og fjender](../../docs/forstaar-spilleren.md#helte-og-fjender) og [læs om heltene](../spil/helte.md). |
| Kan man læse op på et modtræk midt i kampen? | [Find svaret og kom tilbage](../../docs/forstaar-spilleren.md#find-svaret-og-kom-tilbage). |
| Kender spilleren kun navnet på evnen eller fjendens udseende? | [Prøv forskellige søgeord](../../docs/forstaar-spilleren.md#når-spilleren-har-glemt-navnet). |
| Kan man se, hvad der er valgt, købt eller gemt? | [Følg valget fra menu til bane](../../docs/forstaar-spilleren.md#fra-menu-til-bane). |

## Fra kort til kamp

I **Byg forsvar** viser hvert kort navn, rolle og pris. Brug **Læs kort** på en telefon. Så åbner et tryk forklaringen uden køb. Vælg **Til køb**, når du er klar til at bygge. På en computer kan du også holde musen over kortet.

Følg værdierne gennem [bagerens regler](../../src/nye-forsvar.js) og [kortteksten](../../src/forklaring.js). [Byggemenuen](../../src/build-menu.js) viser grundreglen. [Panelet på banen](../../src/abilities.js) viser den aktuelle beholdning under en bølge og skelner mellem tom bakke og manglende mål. [Leksikonet](../../src/leksikon.js) sammenligner de to slutvalg og fører videre til Pølsevognen, der kan give bageren mere tid.

## Fra bølgevarsel til modtræk og tilbage

Åbn næste bølge fra bølge 4 på Svær. Slå Knækbrødsvagten op og følg henvisningen til Ørsteds lyn. Første **Tilbage** viser vagten igen. Næste **Tilbage** fører til bølge 5 i oversigten. Prøv også at søge efter »løber« fra menuen og bladre i søgeresultaterne. Leksikonets historik husker opslag, filter, rulleposition og fokus.

[Browserprøven](../../tools/leksikon.mjs) kan kontrollere, hvor spilleren vender tilbage. [Kortprøven](../../tools/forklaring.mjs) kan kontrollere, at læsning er gratis. [Gem tre særskilte resultater](../../docs/forstaar-spilleren.md#skriv-hvad-du-fandt) for reglens virkning, betjening og læserens egen forklaring.

## Hvem har Ravdrage og Lysspektrum?

I 0.1.2 kan du starte i Svenskere og søge på »Ravdrage«. [Søgningen](../../src/opslag.js) finder Solvognen. Åbn [resultatet](../../docs/billeder/ravdrage-opslag.png) og find de tre priser. Prøv derefter »Lysspektrum«. Hvem ejer evnen, og hvor meget erfaring kræver den? [Designprøven](../../tools/design.mjs) kontrollerer de to opslag og navne på tværs af kapitler. Alle 88 navne førte til den rigtige enhed i første resultat.

### Hvad manglede før?

I 0.1.1 stod begge evner i teksten. Søgningen i Forsvar brugte navn, rolle og kort beskrivelse. I Helte brugte den navn, virke og den første aktive evne.

[Prøven med alle navnene](../../research/bloons-opslag.md#kan-man-finde-en-evne-på-navn) fandt alle 25 enheder og alle 13 første helteevner. Ingen af navnene på de 24 slutvalg eller de 26 senere heltebonusser og områdeevner førte til den rigtige enhed. [Gentag prøven](../../research/bloons-opslag.md#gentag-alle-navnesøgninger), når indhold eller søgning ændres.

Et søgeresultat kan skyldes en undtagelse. »Løber« i Forsvar fandt i 0.1.1 Snedronningen, fordi Vasaløberen er immun over for frost. Under Svenskere kan du søge efter »ski«, vælge Vasaløber og følge henvisningen til Pølsevognen. [Fjendeprofilerne](../../src/svenskere.js) indeholder både kendetegn og forslag til modtræk.

## Hvad kan man se inden det første tryk?

Følg [Vasaløberens regel fra kilde til skærm](idealgraf.md). Leksikonet viser »Frost virker ikke« i sit eget felt. Browserprøven afviser et forkert svar i feltet. Bed også en spiller vælge et forsvar og forklare hvorfor.

Sammenlign [to skærme fra 0.1.1](../../docs/forstaar-spilleren.md#to-skærme-at-prøve-på-en-telefon) med [valget af Bohr i 0.1.2](../../docs/billeder/bohr-uden-rul.png). I [heltevalget](../../src/collection.js) kan man læse om en helt uden at ændre sit hold. Prøv selv at bladre og skifte helt. Hvilket navn står nu på knappen, og hvad sker der, hvis du lukker?

I [en gemt rejse](../../src/expedition.js) står bølge, liv og aktuel saldo øverst. Ved en ny rejse vises startbeløbet. Bed spilleren forudsige, hvor meget der er at købe for efter genoptagelse. Brug [samme spørgsmål før og efter rettelsen](../../docs/spilproeve.md#faste-spørgsmål-til-alle-testere).

## Hvad kan vi lære af Bloons TD 6?

[Undersøgelsen af 11 skærmbilleder](../../research/bloons-opslag.md) skelner mellem det synlige og det, der kræver en spilprøve. Ved Forbedret syn kan man se forskel på længere rækkevidde og evnen til at se en ny slags mål. Giv spilleren tilsvarende mulighed for at forklare, hvornår et køb giver en ny løsning. Brug eksemplet i [din egen spilplan](../../docs/spilplan.md#hold-og-modtræk), og [afprøv dit tema](byg-og-test.md#byg-et-helt-nyt-spil-med-en-agent).
