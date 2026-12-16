# Svenskerne Kommer! · Spillerfeedback og spildesign

Se [målingerne fra 14. december](research/optog.md). Se [research og forsøgsresultater](research/tower-defense.md) og [testprogrammet](tools/boelgeproeve.mjs).

## Lær spillet og Danmark at kende

[Åbn arbejdsplanen med tekstforslag, alle 11 svenskere, missioner og prøveforløb](research/leksikon-og-missioner.md). Se også [resultater og begrænsninger](research/leksikon-og-missioner.md#resultater-og-begrænsninger).

- [x] **1. Forklar forsvarene.** Start med Kronkringlen. Vis hvad én kringle gør, hvorfor bageren venter, og hvor den står godt. Gennemgå alle 12 forsvar, heltenes evner og hjælpen før og efter køb.
- [x] **Giv kortene et glimt i øjet.** Lad Pølsevognen lokke med ristede løg, og giv hver figur en kort bemærkning, der passer til dens rolle. Hold tal og spilleregler lette at finde.
- [x] **2. Saml leksikonet.** Vis alle 11 svenskere fra første spil, og markér dem, spilleren faktisk har mødt. Forbind billeder, replikker, modtræk, forsvar, helte, bygninger, spilleregler og missioner.
- [x] **3. Tilbyd en bygningsquiz.** Når spilleren har slået den til, dukker et overraskelsesspørgsmål op midt i en bølge og sætter automatisk kampen på pause. Rigtigt svar giver ekstra guld. Forkert svar eller spring over koster ingenting.
- [x] **4. Udvid Københavnerrejsen med flere missioner.** Lav både rejser med et fast hold og korte udfordringer med egne regler. Bevar spillerens nuværende rejse og gem fremskridt for hver mission.
- [x] **5. Prøvespil og justér.** Kontrollér quiz med og uden belønning, sværhedsgrad, genoptagelse og betjening i browseren ved flere skærmstørrelser.
- [ ] Lad nye spillere forklare Kronkringlen og afprøve missionerne uden vejledning. Gentag på fysiske telefoner og tablets.

## Første bølge

Første gennemgang er afprøvet i Chromium med mus og simuleret berøring. Vejmarkering, startvejledning og forskudte rækker er på plads. Test med nye spillere og fysiske enheder mangler.

- [x] Gør det tydeligt fra start, at spilleren skal placere en helt, før første bølge kan begynde. Vis, hvor helten kan stå, og fremhæv **Start bølge**, når helten er på plads.
- [x] Vis heltens rækkevidde på vejen under placering. Forklar ugyldige placeringer dér, hvor spilleren trykker.
- [ ] Test på almindelige baner uden øvebanen. Målet er, at mindst fire af fem nye spillere starter første bølge inden 30 sekunder uden hjælp.

## Angribere i kamp

- [x] Gør det lettere at skelne angriberne, når de klumper sammen. Afprøv mere afstand og tydeligere silhuetter, især i sving og på små skærme.
- [x] Vis, hvilke fjender der kræver en særlig taktik, og hvad der virker mod dem. Gør det fx let at opdage, at Dybbøl Mølle ikke kan skubbe Kong Kanel tilbage.
- [x] Skriv **Koster 8 liv ved passage** på Kong Kanels hærkort. Brug samme formulering for de øvrige typer. Forklar, at Skjoldbæreren har mange liv, og at alle angreb gør fuld skade.
- [x] Vis én kort taktisk ledetråd, før en ny fjendetype dukker op første gang.
- [x] Sammenlign den samme bølge med de nuværende rækker og to bredere, forskudte rækker. Hold kampreglerne uændrede. Tjek sving, træffere og genkendelighed på mobil i begge retninger og på tablet.
- [x] Afprøv færre samtidige talebobler og dæmpede effekter i tætte grupper. Bevar kendetegn som kronen, også når H.C. Andersen forvandler flokken til ænder.

## Christiansborg som prøvebane

- [x] Afprøv først bølge 7 med to adskilte optog. Varsl, at det sidste er størst.
- [ ] Undersøg, om nye spillere kan forklare, hvornår de vil bruge Ravdragen og hvorfor.
- [x] Afprøv derefter finalen i bølge 10. Hold den samlede dusør uændret, så indkomsten kan sammenlignes med den nuværende bane.

## Kong Kanel som slutboss

- [x] Prøv at gøre Kong Kanel dobbelt så stor. Tjek, om han er nem at få øje på i flokken, og om de mindre figurer stadig kan ses.
- [x] Prøv én særlig slutboss i banens sidste bølge. Giv bossen et genkendeligt udseende og en evne, der får spilleren til at ændre taktik.
- [x] Test størrelse, liv og faseevner hver for sig. Mål konsekvensen af én konge med 8 liv i tab ved passage, før tabet eventuelt hæves.
- [x] Giv kongen en livsbjælke med et mærke ved halvt liv. Afprøv en **fikapause**, hvor lyd og et synligt varsel annoncerer forstærkninger tre sekunder før ankomst. Brug løbere fra den eksisterende kø. Test også uden lyd, og når kongen forsvinder før pausen.

## Helte, tårne og balance

- [x] Vis, hvor heltens evner virker, hvor mange mål de rammer, og hvornår næste gratis niveau kommer. Vis prisen for at træne nu.
- [x] Vis forskellen på de to opgraderinger på trin 3, herunder hvad spilleren opgiver, og at aktiveringen deles af alle tårne af samme type.
- [x] Vis Solvognens varme og målskift. Sammenlign Middagssol mod ét tungt mål med Ravdrage mod adskilte grupper, før dragens styrke ændres.
- [x] Gentag [balanceforsøgene](tools/boelgeproeve.mjs) med Holger, Bohr og H.C. Andersen, en anden indkøbsrækkefølge og flere frie placeringer. Find situationer, hvor hver gren har en fordel.
- [x] Vis, hvor meget Den Kgl. Mønt kan nå at tjene inden sidste bølge.

## Nederlag og nye forsøg

- [x] Vis, hvilke fjender der slap igennem, hvor mange liv de kostede, og hvor de sidst var inden for rækkevidde. Foreslå én relevant ændring.
- [x] Tilføj **Prøv bølgen igen**. Genskab tilstanden før bølgens indkøb, og test, at gentagelser ikke giver ekstra guld, erfaring eller aktiveringer.

## Flere forskellige baner

- [x] Udbyg Christiansborg til [ti individuelt designede bølger](research/tower-defense.md). Introducér én trussel ad gangen, kombinér dem senere, og kontrollér spillerens købekraft før hver bølge.
- [x] Afprøv dobbeltdækning på Amalienborg, adskilte grupper på Kastellet og tydelig rutevisning ved Aarhus Rådhus. Sammenlign spillernes placeringer og taktik, før resten af banerne ændres.
- [x] Afprøv senere en frivillig veteranudfordring med bonus for at kalde næste optog frem tidligt og en rejse over tre baner med samme helt og fire valgte tårntyper.

- [ ] Sammenlign de simulerede taktikker med nye spilleres valg på de fire prøvebaner. Test også genkendelse og berøring på fysiske enheder.

## Længere spil og stemmer

- [x] Undersøg [Bloons TD 6](research/bloons-svaerhed.md) og [seks andre spil](research/svaerhed-i-genren.md), og mål hvilke opstillinger der kan klare sig selv.
- [x] Giv hver bane flere sværhedsgrader, frit spil, egne rekorder og gemte spil. Varsl modtræk, før spilleren bruger sit guld.
- [x] Tilføj seks svenske figurer og tre danske forsvar. [Prøv opstillingerne på alle 17 steder](research/felttog-proever.md).
- [x] Giv hver helt sin egen stemme og svenskerne én fælles. Tilføj eksempler og særskilt lydstyrke.
- [ ] Sammenlign spillernes faktiske valg med simuleringerne. Se især på nye spilleres første møde med Knækbrødsvagten og på erfarne spilleres ombygninger efter bølge 60.

## Det skal vi bevare

Spilleren fremhævede de mange baner og spillets venlige, humoristiske stil. Spillet kørte fint, da først helten var placeret.
