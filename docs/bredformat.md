# Én bred spilleplade på telefon, tablet og computer

[Designets tjekliste](design-tjekliste.md) · [Kamera i originalen](spillets-valg.md#kamera-bygninger-og-kampens-tempo) · [Prøven med Vasaløberen](#hvad-kunne-man-se-uden-at-rulle) · [Prøv at vende skærmen](#prøv-at-vende-skærmen)

**Anbefaling til næste spil** · Tegn kampen til en liggende flade. Brug den samme bane, det samme kameraarbejde og de samme handlinger fra en næsten kvadratisk tablet til en lang telefon. Det sparer et særskilt kampdesign i højformat. Bevar adgang til hjælp, indstillinger, gemte spil og en vej ud, også mens telefonen står oprejst.

**Svenskerne Kommer! i dag** · Spillet understøtter begge retninger. [Manifestet](../public/manifest.webmanifest) angiver `fullscreen` og `orientation: any`. [Webappen](../src/pwa.js) tilbyder et manuelt valg af liggende format, hvor det er muligt. [Android-udgaven](../src/android.js) bruger Capacitor. Vendebeskeden og den automatiske pause nedenfor er et forslag til nye spil.

## Hvilken plads bruger vi?

Start med at tegne det mindste synlige vindue **med browserens bjælker fremme**. Træk plads til skærmudskæringer og systemets bevægelser fra. Hold indgang, sidste sving, udgang og de valgbare tage fri. Beregn, hvor meget af ruten man kan se, før du placerer knapper. Se [udsnittet i originalen](../src/framing.js), [de to måder at bygge på](spilguide.md#vælg-et-sted) og [placering før køb i referencebillederne](../research/bloons-opslag.md#læs-to-billeder-sammen).

| Flade | Prøv først | Se efter |
| --- | --- | --- |
| 4∶3 · 1024 × 768 | Fold byggemenuen ind over den side, som er længst fra valget. Udnyt højden til at vise liste og forklaring sammen i opslag. | Kan man stadig placere ved begge kanter? Ligger en hel vej bag panelet? |
| 16∶9 · 1280 × 720 | Prøv en smal række kort i højre side. Lad et tryk folde den fulde tekst ud. | Giver den faste række hurtigere valg uden at skjule noget? Sammenlign med samme bane med lukket menu. |
| Ca. 20∶9 · 860 × 387 | Brug bredden til detaljer ved siden af listen. Giv **virkning og valg** højde før stort portræt, replik og samlertal. | Kan man finde næste handling uden først at opdage et skjult rulleområde? |
| Meget lavt vindue · 568 × 250 | Giv et opslag hele den pausede flade. Vis kort svar, tilbageknap og én handling. Flyt faner og billeder ind i indholdet om nødvendigt. | Kan man læse mindst én hel valgmulighed og nå dens knap? |

En fast højremenu er værd at afprøve, når den giver plads til vejen. Mål med samme kort, udsnit og opgave. Bed en spiller om at stille et tårn ved sidste sving og købe et andet. Notér skjulte felter, fejltryk, antal åbninger og behov for at flytte kameraet. Start med [originalens sammenklappelige menu](../src/build-menu.js), hvis det er svært at få plads.

## Hvad kunne man se uden at rulle?

**Ny måling i 0.1.2.** Tryk på **Slå op** direkte i varslet før bølge 6. Nu står reglen om frost ved figuren. Begge modtræk viser rolle og pris i det første billede. [Prøv samme opgave i otte størrelser](spilproeve.md#kør-den-faste-kontrol).

![Vasaløber og begge modtræk med 75 guld tilbage ved 844 × 390.](billeder/vasaloeber-uden-rul.png)

**Før ændringen i 0.1.1** lå den vigtigste oplysning for købet længere nede. Gem billedet ved åbning, før du trykker eller ruller.

| [844 × 390 ved åbning](billeder/vasaloeber-foer-rul.jpg) | [Samme opslag efter rul](billeder/vasaloeber-efter-rul.jpg) |
| --- | --- |
| ![Figur, replik og fart fylder den synlige del af opslaget.](billeder/vasaloeber-foer-rul.jpg) | ![Længere nede står reglen om frost samt knapper til Dybbøl Mølle og Pølsevognen.](billeder/vasaloeber-efter-rul.jpg) |

**Forslaget fra den første måling** · Prøv »Glider gennem frost. Prøv Pølsevognen« ved navnet. Lad et tryk på vognen åbne dens kort. Behold muligheden for at dreje figuren og høre en replik længere nede. Sammenlign med [det tidligere opslag på 1024 × 768](billeder/vasaloeber-tablet.jpg). Bed en ny spiller med 75 guld finde noget, der kan forsinke skiløberen. Notér det første valg og årsagen.

| Chromium med berøring i 0.1.1 | Hele knappen til Vasaløber i varslet | Hele knappen til Pølsevognen i opslaget | To gange Tilbage fører til Næste · 7 |
| --- | --- | --- | --- |
| 1024 × 768 og 1280 × 720 | Ja | Ja | Ja |
| 844 × 390 og 860 × 387 | Ja | Kræver rul | Ja |
| 568 × 250 | [Delvis](billeder/boelge-7-lav.jpg) | Kræver rul | Ja |

**Gentag målingen** · Start [udviklingsserveren](../README.md#kør-lokalt) med en tom profil. Brug samme fremgangsmåde som [prøven af bølge 5](../tools/leksikon.mjs). Klargør Christiansborg på Svær i browserkonsollen med de tre linjer nedenfor. Det er en opstillet situation uden enheder på banen. Undgå at bruge din egen gemte kamp.

```js
app.load(0, true, 'hard')
app.game.wave = 6
app.hud.refresh()
```

Tryk på bølgetallet → **Næste · 7** → **Slå op** ved Vasaløber → **Pølsevognen**. Før hvert tryk kontrollerede vi, om midten af både øverste og nederste kant, to pixels inde, tilhørte knappen eller et af dens børn i `document.elementFromPoint`. Et automatisk tryk kan selv rulle. Tjek derfor før trykket. Efter to tryk på Tilbage stod markeringen på 7, kampen på 6 og Mødt på 0. [Se hele turen](fjender.md#fra-ski-til-ristede-løg). Prøven måler synlighed og navigation i en simuleret browser. Fysiske telefoner og nye spilleres forståelse mangler stadig.

## Hvad kan man låse?

Det er spillet, der bestemmer, hvornår en bølge kan køre. Browseren og styresystemet afgør, om vinduet kan drejes. En spiller med bredt vindue skal kunne begynde med det samme, også uden fuldskærm.

| Hvor åbnes spillet? | Hvad kan vi gøre? | Når det bliver afvist |
| --- | --- | --- |
| Browser på Android | Tilbyd **Spil i fuld skærm** efter et tryk. Afvent [fuldskærm](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen), og forsøg [`screen.orientation.lock('landscape')`](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock), hvor det findes. | Mål vinduet igen. Åbn spillet, hvis der er plads. Lad spilleren vende telefonen, hvis der mangler bredde. |
| Installeret webapp | Angiv [`"orientation": "landscape"` som præference](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/orientation) for et nyt spil. Prøv både fra hjemmeskærmen og et almindeligt link. | Brug den samme vej ind ved manglende støtte. Installation er valgfri. |
| Safari på iPhone og iPad | Regn med manuel vending. [Understøttelse af orienteringslås](https://caniuse.com/mdn-api_screenorientation_lock) varierer mellem browsere. | Vis en brugbar vej videre ved låst rotation, delt skærm og små vinduer. Undgå en knap, der altid fejler. |
| App med indbygget browser | På Android kan [Capacitor](https://capacitorjs.com/docs/apis/screen-orientation) anmode om lås. [Androids regler for store skærme](https://developer.android.com/develop/adaptive-apps/guides/app-orientation-aspect-ratio-resizability) har bl.a. særregler for spil. | Kontrollér den faktiske app i vinduestilstand og på tablet. Frigiv en anmodet lås ved udgang. |
| Computer | Brug vinduets bredde. Giv samme adgang med mus og tastatur. | Skriv »Gør vinduet bredere« og tilbyd et tilpasset udsnit. |

Når spilleren har låst sin enhed eller bruger et fast stativ, kan en obligatorisk vending udelukke vedkommende. Tilbyd fx **Spil i vinduet** med en bred bane inde i det lodrette vindue, paneler nedenunder og mulighed for zoom. Bevar alle handlinger og afprøv læsbarheden. [WCAG om skærmretning](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html) kræver begge retninger, medmindre en bestemt retning er afgørende for funktionen. En lettere designopgave gør i sig selv ingen undtagelse gældende.

## Prøv at vende skærmen

> **Vend telefonen, gode dansker!** Svenskerne kommer fra siden.
>
> Kampen venter. Vend telefonen eller vælg **Spil i vinduet**.
>
> **Spil i vinduet** · **Til menuen**

Vis fx Holger, som vender en lille plade én gang. Giv samme vejledning med et stillbillede ved reduceret bevægelse. Brug et neutralt råd på en computer. Hvis pladen allerede passer, skal et afslag på automatisk lås gå ubemærket hen.

1. **Mål efter ændringen.** Brug vinduets reelle frie plads, [sikre skærmkanter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env) og [det synlige udsnit](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport). Et [skærmtastatur kan ændre billedforholdet](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/orientation). Bevar opslaget, mens spilleren skriver. Drejning af hele siden med CSS gør tryk og læsning sværere at afstemme.
2. **Læg én pause til.** Gem valgt tempo, kamera, åbne paneler, uafsluttet valg og de øvrige grunde til pause. Stop bølge, ventetider og kamplyd. Afbryd igangværende træk og kassér det efterfølgende slip, så en finger aldrig bekræfter et køb ved vending.
3. **Tilpas før fortsættelse.** Beregn bane, knapper, træffelter og rækkevidde igen. Gendan valget, og fjern kun pausen for skærmretning. Nulstil tidtagningen, så spillet undgår at indhente de sekunder, spilleren læste. Sammenlign med [spillets nuværende pausegrunde](../src/main.js).

| Vend midt i dette | Efter vendingen skal du se |
| --- | --- |
| Aktiv bølge ved 3× eller Gadeblik | Samme tid og position ved genoptagelse. Kun en kamp, som kørte før, kører videre. Gadeblik i sig selv lader tiden gå. |
| Klar før første bølge eller ventetid mellem optog | Samme startknap før en bølge. En nedtælling mellem optog genoptages fra samme sekund. |
| Menu → Leksikon med søgetekst, åben quiz eller resultat | Samme lag og fokus øverst. Kampen venter stadig. Ingen ny belønning. |
| Et frit sted er valgt, og fingeren trækker et kort | Kortet kan vælges igen. Der er hverken bygget eller trukket guld. |
| Skift app, luk fuldskærm, vend to gange og kom tilbage | Ingen dobbelt menu eller tidsspring. Kontrollér både oprindelig og modsat liggende retning. |

Brug [den samlede tjekliste](design-tjekliste.md#på-tværs-af-skærmene) på både den store og den lille flade. Skriv separat, hvad du har prøvet på en fysisk telefon, en tablet, en installeret app og i en simuleret browser.
