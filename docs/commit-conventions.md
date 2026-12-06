# Commit & PR Conventions

All commits and PR titles in this repo follow
[Conventional Commits](https://www.conventionalcommits.org/):
`type(scope): short imperative summary`.

## Types

| Prefix       | Use for                                        |
|--------------|------------------------------------------------|
| `fix():`     | Bug fixes, small corrections, hiding/removing things |
| `feat():`    | New features or new behaviour                  |
| `docs():`    | Documentation only                             |
| `chore():`   | Maintenance, deps, configs, gitignore          |
| `test():`    | Tests only                                     |
| `refactor():`| Code restructuring with no behaviour change    |

## Scopes

The scope names the area touched, e.g. `test`, `scene`, `traffic`,
`session`, `ui`, `docs`. Omit the scope (`fix(): ...`) only when no
single area fits.

## Rules

- Format: `type(scope): short imperative summary` (≤ 72 chars), e.g.
  `fix(test): add package.json for test imports`.
- Body (optional): explain *why*, not *what* — the diff shows the what.
- PR titles follow the same convention as commits.
- One logical change per commit; split unrelated work.
