---
type: workflow
title: Designtjekliste, bredformat og fjendetyper
description: Følg en spiller fra banevalg til nyt forsøg. Se hvad kortet skal fortælle før et køb, hvordan fjender fører til modtræk, og hvor en liggende telefon kan skjule dem.
tags: [tower-defense, design, navigation, enemies, landscape, playtesting]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-17T01:05:23.532Z
sources:
  - id: openwiki-source-46b705f19e08a0fc4f3fa2cf
    resource: repo://docs/bredformat.md
  - id: openwiki-source-fadc3d1213529e2e60203732
    resource: repo://docs/design-tjekliste.md
  - id: openwiki-source-6eff364a73551a61bf373544
    resource: repo://docs/fjender.md
  - id: openwiki-source-5d0a1da83f89a354ca44c23f
    resource: repo://docs/spilproeve.md
  - id: openwiki-source-e21de4e070e82eb7a1025ce0
    resource: repo://public/manifest.webmanifest
  - id: openwiki-source-41821216e13f4680c1613489
    resource: repo://src/army.js
  - id: openwiki-source-25455a37586d714db20f36aa
    resource: repo://src/felttog.js
  - id: openwiki-source-945324d469a9bd5bdcf56094
    resource: repo://src/game.js
  - id: openwiki-source-02e4578e0542d3da73a3885d
    resource: repo://src/leksikon.js
  - id: openwiki-source-83bde58685ff98f013c13d98
    resource: repo://src/modtraek.js
  - id: openwiki-source-1e45618076b7b7a063aaa73f
    resource: repo://src/pwa.js
  - id: openwiki-source-0f10d408dd629cecdfcad9d2
    resource: repo://tools/design.mjs
generated: { by: "codex", at: "2026-12-17T01:05:23.532Z" }
---

# Designtjekliste, bredformat og fjendetyper

Begynd med [de 48 prøver i Markdown](../../docs/design-tjekliste.md). Vælg først den tur, spilleren skal kunne gennemføre. En ny type fjende berører fx både bølgevarslet, tårnets beskrivelse, kampens tegn på immunitet, leksikonet og forklaringen på et tab.

## Vælg uden at rulle

[Prøv det på alle 48 skærme og tilstande](../../docs/design-tjekliste.md#vælg-uden-at-rulle). Hvad vælger jeg, hvad sker der, hvad koster det, og hvor trykker jeg? Reservér først plads til svarene og vejen tilbage. Del lange samlinger i sider og bevar valget, når spilleren bladrer. En biografi må gerne rulle.

[Se Bohr i 844 × 390](../../docs/billeder/bohr-uden-rul.png). Skift mellem heltene på samme fane og prøv også sidste side. Er både navnet og knappen til at vælge ham synlige? Brug [spilprøven](../../docs/spilproeve.md#faste-spørgsmål-til-alle-testere) til at få svar med spillerens egne ord. Notér, hvor der blev gættet, og gentag opgaven efter en rettelse.

## Hvordan hænger skærmene sammen?

[De to skærmkort](../../docs/design-tjekliste.md#tegn-forbindelserne) viser det almindelige forløb og vejene ud til hjælp og tilbage. Brug dem i [spilplanen](../../docs/spilplan.md). Vælg derefter en konkret prøve.

| Opgave | Find den rette del |
| --- | --- |
| Kom i gang eller fortsæt et gemt forsøg | [Åbning, øvebane, kort og sværhedsgrad](../../docs/design-tjekliste.md#1-åbning-og-valg-af-spil) · [Rejser og helte](../../docs/design-tjekliste.md#2-hold-og-helte) |
| Fold et valg ud uden at begå et køb | [Viden på hvert trin](../../docs/design-tjekliste.md#hvad-skal-man-kunne-se-med-det-samme) · [Fri placering, salg og opgraderinger](../../docs/design-tjekliste.md#3-banen-og-byggeri) · [Prøv teksten](spillerens-valg.md) |
| Genkend en figur og vælg et modtræk | [Kamp og fjender](../../docs/design-tjekliste.md#4-kamp-og-fjender) · [Alle elleve typer](../../docs/fjender.md#de-elleve-svenskere) |
| Læs en regel eller lær om en bygning | [Menu, leksikon, Bybog og quiz](../../docs/design-tjekliste.md#5-menu-opslag-og-læring) · [Pause og retur](../../docs/design-tjekliste.md#på-tværs-af-skærmene) |
| Forklar et tab, fortsæt efter en sejr eller flyt spillet | [Resultater](../../docs/design-tjekliste.md#6-efter-bølgen) · [App, lyd og gemte spil](../../docs/design-tjekliste.md#7-indstillinger-og-gemte-spil) |

## Fra fjendetyper til et modtræk

Følg [Vasaløberen fra varsel til Pølsevognen](../../docs/fjender.md#fra-ski-til-ristede-løg). Når spilleren står før bølge 6 og vælger **Næste · 7**, sender [bølgeoversigten](../../src/army.js) den valgte bølge med til [leksikonet](../../src/leksikon.js). Slå op og følg en henvisning. Ved Tilbage genskabes opslaget, og næste skridt fører ud til varslet. Selve kampen er stadig på bølge 6.

**Hvilket tårn kan ramme?** Oversigten sammenholder de byggede typer med [immuniteterne](../../src/modtraek.js) gennem [canHit](../../src/felttog.js). Ved angreb kontrollerer [kampen](../../src/game.js) også afstanden og vælger et mål. Undersøg derfor placeringen, selv om spilleren ejer et egnet forsvar. Brug [skemaet til en ny fjendetype](../../docs/fjender.md#lav-en-ny-fjendetype) til at beskrive modtræk og kendetegn.

[Browserprøven](../../tools/design.mjs) læser »Frost virker ikke« i både varsel og opslag. Efter lukning skal spilleren stadig have 75 guld. Se [hvordan et bevidst forkert råd afprøves](idealgraf.md).

## Bredformat på mobil og tablet

I 0.1.1 blev nogle valg skjult. [Prøven i fem liggende vinduer](../../docs/bredformat.md#hvad-kunne-man-se-uden-at-rulle) viste, at begge modtræk var synlige ved 1024 × 768. Ved 844 × 390 måtte vi rulle i opslaget. Returen til næste bølge fungerede ved begge størrelser. I [opslaget fra 0.1.2](../../docs/billeder/vasaloeber-uden-rul.png) kan man straks se reglen om frost og prisen på begge modtræk. En automatiseret prøve kan selv hente knappen frem, så gem også udsnittet før trykket. [Sammenlign de to runder med prøvespillere](../../docs/spilproeve.md#hvad-fandt-vi-i-svenskerne-kommer).

Det nuværende [manifest](../../public/manifest.webmanifest) tillader begge retninger. [Webappen](../../src/pwa.js) tilbyder et manuelt valg af lås, når betingelserne er opfyldt. Til nye spil foreslår guiden [én bred spilleplade og en vendebesked](../../docs/bredformat.md#prøv-at-vende-skærmen). Afprøv en vending med menu eller quiz åben. Fjern kun den pause, som vendingen selv udløste.

## Hvad har vi prøvet?

Kopiér [ét skema pr. skærm](../../docs/design-tjekliste.md#kopiér-til-en-ny-skærm-eller-et-nyt-tema) og vælg [en af seks hele spilleropgaver](../../docs/design-tjekliste.md#spil-hele-vejen-igennem). Brug [byggevejledningen](byg-og-test.md) til at vælge en teknisk kontrol. Gem en ny læsers egne ord særskilt fra målinger af knapper og spilleregler.
