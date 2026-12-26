---
root: true
targets: ["claudecode"]
description: "Claude-Code-Regeln (CLAUDE.md)"
globs: []
---
@AGENTS.md

# Claude Adapter: Automobile Quick / AutoHub

The shared rules are imported from `AGENTS.md` above. Before starting work, read in this order:
1. `docs/ai/PROJECT_CONTEXT.md`
2. `docs/ai/PROJECT_STATUS.md`
3. `docs/ai/CURRENT_HANDOFF.md`
4. `docs/ai/AGENT_RULES.md`

## Claude Code
- After each edit of a `.ts`, `.tsx` or `.astro` file, the hook in `.claude/settings.json` runs the related Vitest tests. `AutoHub-Testhook: ... No such file or directory` means that `npm ci` has not been run.
- `/deploy-preview` can only be started by the user. `npm run deploy` goes to production: only after the user's explicit approval.

Google Drive is only a curated exchange layer, not source of truth.
