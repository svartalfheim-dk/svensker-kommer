# Geometri i Svenskerne Kommer!

Spillet bruger 31 redigerbare SolidCraft-modeller med i alt 587 lukkede legemer. Tabellen viser hvert aktiv i dets egne millimeter, afrundet til hele tal i rækkefølgen X × Y × Z. I spillet repræsenterer 100 mm som udgangspunkt én baneenhed. Modellerne indgår i større scener med facader, trapper, omgivelser og gentagne detaljer. De er lavet til skærmen. Der er ikke udført en fysisk fremstillingsprøve.

| Model i SolidCraft | Ydermål i mm | Legemer |
| --- | --- | ---: |
| [aelling](../cad/aelling.sc) | 86 × 122 × 138 | 15 |
| [klokke](../cad/klokke.sc) | 202 × 202 × 265 | 27 |
| [moent](../cad/moent.sc) | 196 × 196 × 258 | 31 |
| [oest-kirke](../cad/oest-kirke.sc) | 325 × 338 × 1719 | 10 |
| [oest-kridt](../cad/oest-kridt.sc) | 390 × 390 × 670 | 9 |
| [oest-langhus](../cad/oest-langhus.sc) | 707 × 244 × 262 | 18 |
| [oest-mantel](../cad/oest-mantel.sc) | 560 × 478 × 792 | 12 |
| [oest-pavillon](../cad/oest-pavillon.sc) | 778 × 778 × 345 | 7 |
| [oest-pylon](../cad/oest-pylon.sc) | 133 × 573 × 1011 | 15 |
| [oest-rundetaarn](../cad/oest-rundetaarn.sc) | 686 × 686 × 1214 | 13 |
| [ravarm](../cad/ravarm.sc) | 164 × 336 × 51 | 16 |
| [ravblad](../cad/ravblad.sc) | 86 × 111 × 34 | 11 |
| [ravdrage](../cad/ravdrage.sc) | 162 × 277 × 166 | 46 |
| [ravhale](../cad/ravhale.sc) | 58 × 125 × 84 | 5 |
| [ravhoved](../cad/ravhoved.sc) | 197 × 243 × 138 | 38 |
| [ravkrone](../cad/ravkrone.sc) | 166 × 166 × 44 | 15 |
| [ravpodium](../cad/ravpodium.sc) | 242 × 242 × 100 | 24 |
| [ravstjerne](../cad/ravstjerne.sc) | 32 × 15 × 36 | 3 |
| [ravvinge](../cad/ravvinge.sc) | 231 × 325 × 45 | 35 |
| [runesten](../cad/runesten.sc) | 196 × 197 × 267 | 21 |
| [solspejl](../cad/solspejl.sc) | 226 × 188 × 306 | 28 |
| [spir](../cad/spir.sc) | 222 × 222 × 413 | 77 |
| [vest3](../cad/vest3.sc) | 2752 × 1122 × 1356 | 15 |
| [vest4](../cad/vest4.sc) | 2076 × 815 × 1043 | 8 |
| [vest5](../cad/vest5.sc) | 2058 × 1113 × 818 | 16 |
| [vest6](../cad/vest6.sc) | 1885 × 934 × 997 | 8 |
| [vest7](../cad/vest7.sc) | 463 × 463 × 1338 | 7 |
| [vest8](../cad/vest8.sc) | 2125 × 842 × 265 | 6 |
| [vest9](../cad/vest9.sc) | 3562 × 1118 × 409 | 14 |
| [vindmoelle](../cad/vindmoelle.sc) | 188 × 188 × 283 | 20 |
| [vinger](../cad/vinger.sc) | 248 × 42 × 248 | 17 |

[Kontrolprogrammet](../tools/geometry.mjs) bruger `solidcraft-cli eval` på hvert sæt modelkommandoer, kontrollerer antallet af åbne legemer, måler yderpunkterne og sikrer, at både SC og GLB er til stede. En vellykket digital kontrol siger ikke noget om samlinger eller printbarhed.

## Fra form til sted

- [Christiansborgs tårn](../cad/spir.mjs) bærer de tre kroner.
- [Vestserien](../cad/vest.mjs) omfatter i filrækkefølge Aarhus Rådhus, Ribe Domkirke, Kronborg, Egeskov Slot, Rubjerg Knude Fyr, Utzon Center og Jellingmonumenterne.
- [Østserien](../cad/oest.mjs) bruges til de runde pavilloner i Odense, Storebæltsbroens pyloner, Trelleborgs langhus, Roskildes kirketårne, Rundetårn, kridtformationer på Møn og Manteltårnet på Hammershus.
- [Forsvar og ælling](../cad/enheder.mjs) leverer de fem nyeste forsvar, møllens roterende vingesæt og eventyrfiguren til H.C. Andersens evne.
- [Ravdragen](../cad/rav.mjs) omfatter hoved, krop, vinger, hale og mindre detaljer samt den magiske krone og heltens podie. De ni aktiver indeholder 193 lukkede legemer tilsammen. Podiet måler 2,42 × 2,42 × 1 baneenheder.

## Hvad blev ændret efter første skærmtest?

En placering kan se rigtig ud på plantegningen og alligevel være skjult af en gavl. På Kronborg er tagpladserne hævet og rykket frem. På Rundetårn og ved museet i Odense er udsynet til pladserne forbedret. Markedsboder og forreste huse i Ribe er trukket væk fra ruten. Roskildes tvillingespir er forlænget. Ved Rubjerg er bevoksningen trukket fri af vandet, og opgaveknappen er flyttet væk fra toppen af fyret.

Kontrollér både stillbilleder og aktive klikpunkter med [scenetesten](../tools/scenes.mjs). [Bybogens test](../tools/collection.mjs) kontrollerer separat, at kameraet retter sig mod det valgte motiv.
