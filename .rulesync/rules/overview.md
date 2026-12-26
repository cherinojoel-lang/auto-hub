---
root: true
targets: ["codexcli", "antigravity-cli"]
description: "Gemeinsame Regeln (AGENTS.md) für Codex und agy"
globs: []
---
# AGENTS.md — Universal Agent Standard

## Identity
AutoHub (Automobile Quick) — Premium-Gebrauchtwagenhändler Plattform (Astro + React + Cloudflare)

## Source of Truth (SSoT)
- **Primary:** `docs/ai/PROJECT_STATUS.md`
- **Context:** `docs/ai/PROJECT_CONTEXT.md`
- **Handover:** `docs/ai/CURRENT_HANDOFF.md`
- **Rules:** `docs/ai/AGENT_RULES.md`
- **Global (Mac only):** binding standing rules in `~/KI-System/ObsidianVault/brain/CANONICAL_STATE.md` (section "Dauerhafte Regeln"), current state in `~/KI-System/ObsidianVault/brain/NOW.md`. Global handoffs go into a new file `~/KI-System/ObsidianVault/brain/06_handoffs/JJJJ-MM-TT-<client>-<thema>.md`. The older `active_state.json` is no longer maintained.
- **Cloud sessions:** `~/KI-System/` does not exist there. Skip every path below it and say so openly.
- **These rule files:** `AGENTS.md` and `CLAUDE.md` are generated. Edit `.rulesync/rules/`, then run `npx -y rulesync@38.0.0 generate -c .rulesync/rulesync.jsonc`.

## Governor Loop
This project enforces the **Autonomous AI System Governor (v1.1+)**.
Run `ai-governor-check --quick` at session start if it is installed (Mac only, not part of this repo). If it is missing, say so and continue.

## Setup
- Run `npm ci` first (Node 22, as in CI). Without `node_modules`, tests, build and the edit hook `scripts/check-edited-files.py` (runs on every `.ts`, `.tsx` or `.astro` edit) fail.
- Without Cloudflare credentials (cloud sessions), `npm run dev` does not start and `./run_all_phases.sh` stops at step 1 (needs `.dev.vars`). To view the site, run `npm run build`, then `CI=1 npm run preview`.

## Execution Guardrails
### Allowed Actions
- `npm run check`, `npm run test:run`, `npm run build`
- `git status`, `git log`, `git diff`
- `curl` for live verification
- Surgical code edits with `replace` or `write_file` (chunks <50 lines)

### Denied Actions
- No blind deletions (`rm`, `git reset`) without user approval
- No installation of new MCPs or Global Skills
- No credential/secret logging or exposure
- No unverified trust claims — verified numbers live only in `docs/ai/AGENT_RULES.md` / `docs/ai/SOURCES.md`

## Verification Commands
- **Type check:** `npm run check`
- **Tests:** `npm run test:run`
- **Build:** `npm run build`
- **Audit:** `npm audit --audit-level=low` (exits 1 while findings are open)

## Learnings aus Energievergleich NRW (archiviert 2026-11-27)
Quelle: `~/KI-System/ObsidianVault/brain/09_archive/energievergleich-nrw/2026-11-27_ARCHIVE_DOSSIER.md`, Bausteine: `~/KI-System/ObsidianVault/brain/04_config/templates/astro-cloudflare-kit/README.md`.
- `PUBLIC_*`-Variablen werden zur Build-Zeit eingebettet, nicht als Worker-Secret — Flags wie `PUBLIC_NOINDEX` gehören in Build-/CI-Variablen.
- Lead-Formulare fail-closed: kein Fake-Success, echter 2xx-Check mit Timeout, im Fehlerfall Telefon/E-Mail anbieten.
- Consent nur nach Live-Netzwerkprüfung als „sicher“ melden (kein Tracking-Request vor Einwilligung).
- Bot-Workflows und Bot-Branches (Jules/Bolt/Sentinel/Palette) regelmäßig auditieren; jeder Workflow braucht `timeout-minutes`.
- Vitest schließt `**/.worktrees/**` aus — beim Ändern von `vitest.config.ts` erhalten.
- Zahlen mit `Number.isFinite()` prüfen, deutsche Tausenderpunkte (`"3.500"`) bewusst parsen, kein `Math.random()` als React-Key.

## Handover Protocol
Before closing a session, update `docs/ai/CURRENT_HANDOFF.md` and commit all changes.
