# Current Handoff: Automobile Quick / AutoHub

## Nachtrag 26. Dezember 2026: Regeldateien

- `CLAUDE.md` importiert jetzt `AGENTS.md`. Quelle bleibt `.rulesync/rules/`.
- Der globale Verweis zeigt auf `CANONICAL_STATE.md` und `NOW.md`; `active_state.json` wird nicht mehr gepflegt.
- Setup für Cloud-Sitzungen ergänzt (`npm ci`, Vorschau ohne Cloudflare-Zugang).
- Nachweis: `rulesync generate --check` ohne Abweichung, `npm run check` 0 Fehler, 38 Dateien/182 Tests bestanden, `npm run build` erfolgreich.
- **Offen:** `npm audit` meldet jetzt 32 Befunde, davon 2 kritische (vorher 21).

## Übernahme am 28. November 2026

- Zed wurde nicht weiter eingerichtet. Offizielle und deutsche Zed-App sowie
  Zed-Konfigurationen wurden entfernt oder in `~/.Trash/` verschoben; Standard-Editor
  für Orcas „Öffnen in“ ist nun VS Code (Deutsch, Telemetrie aus, `.env`-Schutz).
- Die Zed-CLI-Symlinks wurden entfernt.
- AGY: `useAiCredits` steht auf `false`; die CLI verwendet
  `aiCreditOverage: "never"`.
- Devin: Globale Anmeldung steht in
  `~/.local/share/devin/credentials.toml`; `devin auth status` meldet
  „Logged in“.
- Lokaler `main` (inkl. übernommener Codex-/Claude-Arbeit) wurde nach
  Mandantenprüfung (`cherinojoel-lang`) auf `origin/main` gepusht.

## Übernahme von Codex am 27. November 2026, 20:40 Uhr (Claude Code)

Codex brach um 20:24 Uhr mit „Your workspace is out of credits“ ab. Den letzten Auftrag (projektbasierte Agent-Dateien, Learnings aus dem archivierten Energievergleich NRW) hatte Codex nicht mehr begonnen. Claude Code hat ihn übernommen:

- Lokales `main` auf `origin/main` (`26c8c7b`) rebased. Der lokale Commit `236d1be` war inhaltsgleich mit dem Squash-Merge #781 und entfiel. Sicherung: Branch `backup/pre-sync-2970c4c`.
- Agent-Regeln liegen jetzt versioniert in `.rulesync/rules/`; `AGENTS.md` und `CLAUDE.md` werden daraus erzeugt (`~/KI-System/.tools/rulesync/node_modules/.bin/rulesync generate -c .rulesync/rulesync.jsonc`). Bereinigt: nicht existierender Pfad `_AI_Memory`, widersprüchliche Bewertungszahlen 204/4,96 (Zahlen stehen nur noch in `AGENT_RULES.md`/`SOURCES.md`). Neu: Abschnitt mit sechs Learnings aus dem Energievergleich-Archiv.
- `src/lib/lead-client.ts`: Lead-Anfragen brechen nach 10 Sekunden ab und zeigen den Telefon-Fallback, statt endlos zu laden. Neuer Test in `src/lib/__tests__/lead-client.test.ts`.
- `.github/workflows/gemini-review.yml`: `timeout-minutes: 10`, Trigger auf Pull Requests begrenzt, `issues: write` entfernt. Der Workflow scheitert weiterhin bei jedem Lauf nach etwa 20 Sekunden; die Ursache ist nicht geklärt (nicht repariert).
- `orca.yaml` und der Projekt-Skill `.agents/skills/deploy-preview/` sind jetzt versioniert.
- Nachweis: `npm run check` 0 Fehler/0 Warnungen/11 Hinweise, `npm run test:run` 38 Dateien/182 Tests bestanden, `npm run build` erfolgreich, Regressions-Grep ohne Treffer.

Offen: Push nach GitHub (Freigabe des Owners), 30+ offene Draft-PRs der Jules-Bots (Bolt/Sentinel/Palette, viele Duplikate), 21 npm-Audit-Befunde, OSSAR-Fehler, Ursache des Gemini-Review-Fehlers.

## Übergabe vom 27. November 2026

Die öffentliche Website ist unter `https://www.automobile-quick.de/` erreichbar. Die Ergebnisse zu Bestand, Tests, Build und offenen Befunden stehen in [PROJECT_STATUS.md](PROJECT_STATUS.md).

Der projektspezifische Test-Hook verarbeitet jetzt die Dateipfade von Claude-Änderungen und Codex-Patches. Der alte Codex-Hook übersah eine absichtlich fehlschlagende Assertion. Im direkten Test meldeten die reparierten Befehle den Testfehler mit Exit 2. Alle 18 Prüffälle bestanden. Codex erkennt die Registrierung für `apply_patch`. Für automatische Projekttests benötigt der Hook die Bestätigung in `/hooks`.

Im lokalen Codex-Nutzerprofil sind die PostToolUse-Hooks von `remember` und `vercel` deaktiviert. Der Codex-App-Server bestätigte für beide `enabled=false`. Nach dem Neuladen um 20:08 Uhr zeigten die ersten elf Werkzeugereignisse des Orca-Chats keinen weiteren PostToolUse-Fehler. Beim Laden erschienen vier separate SessionStart-Meldungen zu geänderten Plugins.

## Historische Übergabe
- **Basis-Repo:** `/Users/joelcherinodiaz/KI-System/02_Projects/active/auto-hub`
- **Branch:** `main` (Synchronisiert mit `origin/main`)
- **Live Edge Deployment:** `https://automobile-quick.cherinojoel.workers.dev` (Aktiv, HTTP/2 200 OK)

## Aktueller Architektur- & Maximierungs-Stand
1. **Cloudflare Edge Ingestion:** Astro 5 SSR auf `@astrojs/cloudflare` mit 4 Bindings:
   - `SESSION`: Cloudflare KV (`a70a11f47ea1472fa95557e5d37ae763`)
   - `DB`: Cloudflare D1 (`auto-quick-db` @ Frankfurt FRA / EEUR, ID `e2a8a3fa-fb7d-4411-bef2-ff28365b80dc`)
   - `AI`: Workers AI (`@cf/meta/llama-3.1-8b-instruct`)
   - `ASSETS`: Statische Assets via Cloudflare Workers Assets (735 Client-Dateien)
2. **Qualitäts- und Test-Gate:**
   - Vitest Tests: 35 Test-Dateien, 174/174 Tests bestanden (0 Fehler).
   - Multi-Platform Sync Mapper für mobile.de und AutoScout24 implementiert und getestet.
   - Lead Capture mit Turnstile Replay-Schutz implementiert und getestet.
3. **Automatisierter Execution Runner:**
   - `run_all_phases.sh` (sowie Symlinks `run`, `run_all_phases.`, und `npm run phases`) führt alle 6 Phasen inklusive echtem DNS-Audit durch.


## 2026-09-15 — Sicherheits-Patch, Superpowers-Abgleich

**Verifikation (`npm run check`, `npm run test:run`, `npm run build`,
`npm run deploy:dry-run`, `npm audit`) vollständig durchgeführt:**
- `npm audit` fand 24 Schwachstellen (1 kritisch, 17 hoch, 4 moderat, 2
  niedrig), u.a. eine kritische Astro-Kette (RCE über AVIF-Bildoptimierung,
  Auth-Bypass, mehrere XSS) plus SSRF/DoS/CRLF-Findings in esbuild,
  react-router, undici, sharp, js-yaml u.a.
- Fix: `astro` `^6.4.2` → `^7.3.2`, `@astrojs/cloudflare` `^13.6.0` →
  `^14.3.1` (peer-kompatibel zu Astro 7; die alte Version war bereits vorher
  mit dem installierten Astro 6.4.8 peer-invalid). `npm audit fix`
  übernahm den Rest ohne weitere `package.json`-Änderungen.
- Alle vier Verifikationsschritte grün nach dem Bump (38 Testdateien/181
  Tests, sauberer Build, Tailwind-CSS-Output geprüft, Deploy-Dry-Run mit
  allen 4 Bindings). `@astrojs/tailwind` meldet weiterhin ein
  peer-Metadaten-Mismatch (`^3.0.0 || ^4.0.0 || ^5.0.0`) gegen Astro 7 —
  bereits vor diesem Patch gegen Astro 6 vorhanden, funktional unauffällig
  (Tailwind-Output im Build verifiziert), nicht produktionsblockierend.
  Verbleibend: 1 Low-Finding (`esbuild`, nur Windows-Dev-Server, transitiv
  über Vite/Wrangler ohne eigenen Fix-Pfad).
- `docs/superpowers/plans/2026-09-03-aq-p0-foundation.md` und
  `.../2026-09-03-aq-premium-implementation.md` als SUPERSEDED/HISTORICAL
  markiert: beide beschreiben eine Astro-Datei-Routing-Architektur bzw.
  Supabase-only-Lead-Speicherung, die seither durch den isomorphen
  AppRouter-Catch-all (`src/pages/[...slug].astro` +
  `src/components/AppRouterIsomorphic.tsx`) und D1-primäre Lead-Speicherung
  ersetzt wurde. `docs/ai/PROJECT_CONTEXT.md` und `PROJECT_STATUS.md` auf
  diesen Stand aktualisiert.
- Keine funktionalen Code-Änderungen an Business-Logik, Kontaktdaten oder
  Schema — nur Dependency-Sicherheitspatch und Doku-Abgleich.
- Offen/unverändert: die beiden DNS/Registrar-Schritte unter "Open Tasks
  for Full Public Release" in `PROJECT_STATUS.md` bleiben Owner-Aktionen
  außerhalb agentischer Ausführung; `docs/runbooks/GO_LIVE_P0.md` bleibt
  NO-GO.

## 2026-09-06 — E-Mail-Integrität & WhatsApp-Entfernung
Die Telefonnummer (`+49 2374 912912`) ist kein registrierter WhatsApp-Business-Account. Unregistrierte WhatsApp-Links wurden entfernt und durch direkte E-Mail-Anfragen an `auto-quick@t-online.de` ersetzt:
- `InquiryCta` (`src/components/ui/inquiry-cta.tsx`): Öffnet direkt ein `mailto:` an `auto-quick@t-online.de` mit vorausgefülltem Fahrzeug.
- `ContactSection`: Kontaktformular-Sprungmarke `#kontaktformular` mit Sticky-Header-Offset `scroll-mt-24`.
- E-Mail-Adresse `auto-quick@t-online.de` bleibt dauerhaft als primärer Kontakt unberührt.

## Verifizierte Public Business Data
- Firma: Automobile Quick (Inh. seit 1982 in Iserlohn-Letmathe)
- Adresse: Hagener Str. 126a, 58642 Iserlohn-Letmathe
- Telefon: `+49 (0)2374 912912`
- E-Mail: `auto-quick@t-online.de`
- Öffnungszeiten: Mo–Fr `09:00-18:00`, Sa `09:00-13:00`
- Bewertungen: mobile.de `157`, AutoScout24 `48` (205 Kundenbewertungen sichtbar)

## Sofortiger Ausführungsbefehl
```bash
cd /Users/joelcherinodiaz/KI-System/02_Projects/active/auto-hub && ./run_all_phases.sh
```
