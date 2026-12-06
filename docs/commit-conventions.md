# Commit & PR Conventions

All commits and PR titles in this repo use a `type():` prefix
(note the empty scope — always `type():`, never bare `type:`).

## Types

| Prefix    | Use for                                    |
|-----------|--------------------------------------------|
| `fix():`  | Bug fixes, small corrections, hiding/removing things |
| `feat():` | New features or new behaviour              |
| `docs():` | Documentation only                         |
| `chore():`| Maintenance, deps, configs, gitignore      |
| `test():` | Tests only                                 |
| `refactor():` | Code restructuring with no behaviour change |

## Rules

- Format: `type(): short imperative summary` (≤ 72 chars), e.g.
  `fix(): hide look left/right indicator boxes`.
- Body (optional): explain *why*, not *what* — the diff shows the what.
- PR titles follow the same convention as commits.
- One logical change per commit; split unrelated work.
