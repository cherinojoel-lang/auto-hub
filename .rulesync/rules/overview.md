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
- **Global:** `~/KI-System/ObsidianVault/brain/active_state.json` (`do_not_do` ist verbindlich)

## Governor Loop
This project enforces the **Autonomous AI System Governor (v1.1+)**.
All agents MUST run `ai-governor-check --quick` at session start.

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
- **Lint:** `npm run check`
- **Tests:** `npm run test:run`
- **Build:** `npm run build`
- **Audit:** `npm audit --audit-level=low`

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
