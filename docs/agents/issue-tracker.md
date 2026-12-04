# Issue tracker: Local Markdown

Issues and specs for this repo live as Markdown files in `.scratch/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is `.scratch/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, not one combined tickets file.
- Use a `Status:` line near the top of each issue to record its progress. No canonical triage labels are configured for this repo.
- Append conversation history under `## Comments`.

## Publishing and fetching

When a skill says to publish, create a file under `.scratch/<feature-slug>/`. When it says to fetch a ticket, read the referenced file; the user will normally provide its path or issue number.

## Wayfinding

- Map: `.scratch/<effort>/map.md`, with Notes / Decisions-so-far / Fog sections.
- Child ticket: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with a `Type:` (`research`/`prototype`/`grilling`/`task`) and `Status:` (`claimed`/`resolved`).
- Blocking: `Blocked by: NN, NN`; a ticket is unblocked when every listed ticket is resolved.
- Frontier: choose the first-numbered open, unblocked, unclaimed ticket.
- Claim: set `Status: claimed` before work. Resolve: add an `## Answer`, set `Status: resolved`, and add a context pointer to the map's Decisions-so-far.
