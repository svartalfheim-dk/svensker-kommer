# Nye tower defense-spil

Når du bygger et nyt spil ud fra dette repo, begynd med [spillets designvalg og undersøgelser](docs/spillets-valg.md), [agentvejledningen](.agents/skills/byg-tower-defense/SKILL.md) og [opskriften](docs/opskrift.md). Tag udgangspunkt i det færdige spil i `src/`. Bevar som udgangspunkt fri placering af helt og tårne på egnet jord. Følg også beslutningerne om kamera, balance, lydeffekter og stemmer. Arbejd i en selvstændig kopi. Tre bølger i `examples/` er en øvelse.

## Idealgraf og beviser

Brug [arbejdsgangen for GDD og PDD](gdd/README.md). Find de berørte handlinger og deres brugere før ændringen. Fastlæg et forventet svar og en konkret fejl, prøven skal opdage. Ret koden efter de aftalte regler. Ved et nyt tema skal bevidst ændrede krav stå i kopiens graf, før de får nye planer. Bevar uafhængige forventninger i prøverne. Kør `npm run gdd` til et hurtigt eftersyn og `npm run pdd` ved ændringer i de dækkede regler. Fortæl, hvilke prøver der faktisk er gennemført. Genbrug aldrig en fremmed værts godkendelse.

## Spilprøver ved ændringer

Følg [princippet om valg uden rul](docs/spilproeve.md) og de berørte punkter på [designtjeklisten](docs/design-tjekliste.md). Vis valget, virkningen og handlingen samtidig. Kontrollér synligheden før et tryk. Kør `npm run check` før udgivelse og notér hvilke skærme, spillere og enheder der er afprøvet.

<!-- OPENWIKI:START -->

## OpenWiki

This repository has a generated `openwiki/` evidence index. It is optional just-in-time context, not required startup reading.

- Do not enumerate, preload, or search wikis at task start. Use retrieval when the user asks for it, when unfamiliar architecture or dependency behavior materially affects the task, or when source inspection leaves an important uncertainty. Stop once the question is grounded.
- When those conditions apply and OpenWiki retrieval tools are available, use `openwiki_search` for just-in-time context and `openwiki_read` for the relevant complete sections. If search returns `workspace_required`, ask which listed workspace to use and retry with its ID.
- Use `openwiki_list_workspaces` or `openwiki_list_wikis` when workspace membership itself needs to be discovered.
- If the retrieval tools are unavailable, read `openwiki/quickstart.md` and follow its links to the relevant pages.
- Treat source code and tests as authoritative. A brief's unknowns and review items are verification gaps, not automatic requirements.
- Prefer the narrowest quiet validation that proves the changed behavior. Preserve complete failure output.

Use the repository's documented maintenance process to refresh generated pages after source changes. Check its configuration and completed runs before relying on automatic updates. Do not hand-edit generated OpenWiki pages unless explicitly asked; prefer updating source code/docs and letting OpenWiki regenerate.

<!-- OPENWIKI:END -->
