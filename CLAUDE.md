@AGENTS.md

## Agent skills

### Issue tracker

Issues and specs live as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Use the single-context `GLOSSARY.md` and `docs/adr/` layout. See `docs/agents/domain.md`.


### Via-Transitum Agent Rules 
1. use Conventional Commits:
`
feat(scene): add fuctionality to scene
fix(scene): correct scene functionality
docs(scene): update scene docs
test(scene): add validation tests for scene component
refactor(scene): extract scene engine`
2. if you are commiting a snapshot to git use the --no gpg command
3. make Atomic Commits 