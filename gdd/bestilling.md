# Udgangspunkt for idealgrafen

## Bestilling

> Byg det hele ind. Husk at vores kode så efterfølgende også gerne må ændres for at passe til idealgrafen, fordi vi jo til at starte med har bygget uden en idealgraf

## Beslutninger fra spilprøverne

Ved starten af arbejdet var [e877301](https://github.com/svartalfheim-dk/svensker-kommer/tree/e87730196cfcd6c5638bd2b49f6d4bc48363a37d) det fælles udgangspunkt for spil og vejledninger. Der var ingen tidligere GDD-model. Følg [fri placering og pause](../docs/spillets-valg.md), [de 48 designprøver](../docs/design-tjekliste.md), [valg uden rul](../docs/spilproeve.md), [fjender](../docs/fjender.md), [lyd](../research/lyd.md) og [stemmer](../research/stemmer.md) for begrundelserne.

## Observationer før ændringen

Graphify 0.9.103 fandt 971 noder og 2940 forbindelser i 66 JavaScript-filer fra src. Profilet graphify-node-link-v1 kunne genskabe inputtet byte for byte. SHA-256 var `06a0c332053c1c8a2615681bf23c591f3e626ea2e23bf628e9e22db40cf638c2`. CSS, billeder og lyd blev ikke analyseret. Retning i den sammenlagte graf er usikker, så nedenstående kald er også læst i koden.

Udvalget til det første forslag var claimPad, Game.build, canHit, skillTargets, trainingCost, buildAdvice, loadRound, Game.planFor og missionPlan. Køb bruger placering, evner bruger målreglen, og bølgevalg bruger missionsplanen. Den endelige model udvider deres ansvar fra enkeltfunktioner til spillerens handlinger. Navne og omkostninger i dag er eksempler for dette spil.

En isoleret prøve med et forkert råd i Vasaløberens opslag gav 248 beståede enhedsprøver. Varslet sagde »Frost virker ikke«, opslaget sagde »Bremses af frost«. I originalen var begge rigtige. Derfor skal modellen følge én beslutning fra virkning til skærm, og en kontrol skal kunne afvise det bevidst forkerte råd. Brug den samme metode til afviste køb og erfaringskrav. En anden agent skal kunne udskifte indholdet uden at miste disse prøver.
