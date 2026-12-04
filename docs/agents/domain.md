# Domain Docs

How engineering skills should consume this repo's domain documentation.

## Before exploring

- Read root `GLOSSARY.md`, if present.
- If root `GLOSSARY-MAP.md` exists, use it to find the relevant context glossary.
- Read relevant decisions in `docs/adr/`; in multi-context repos, also check context-scoped ADR folders.
- If these files do not exist, proceed silently. The domain-modeling skill creates them when terms or decisions are resolved.

## Layout

This is a single-context repo: use a root `GLOSSARY.md` and `docs/adr/`.

## Vocabulary and decisions

Use glossary terms consistently in issues, proposals, and tests. If a needed term is missing, note the gap for domain modeling. If a proposed change conflicts with an ADR, surface the conflict explicitly rather than silently overriding it.
