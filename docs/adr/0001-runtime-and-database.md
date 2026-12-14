# ADR 0001 · Lead-Verarbeitung ab 14.12.2026

Entschieden für Astro 7, React, Workers und D1 mit EU-Jurisdiktion.
Diese Entscheidung ersetzt ältere Astro-5/6- und Supabase-Vorgaben für Leads.
Die bestehende D1-Bindung reduziert Betriebsaufwand. Die neue Datenbank
auto-quick-eu trennt externe Fahrzeugkennungen vom optionalen Fremdschlüssel.
Die bisherige auto-quick-db bleibt unverändert. Vor Umschaltung erneut alle
vier Tabellen zählen. Bei Änderungen Migration anhalten und Differenz übernehmen.
Supabase Preview ist inaktiv. Vor Stilllegung Bestände und Sicherungen prüfen.

## Betrieb und Abnahme

- Node 24, npm ci, npm run test:run, npm run check, CI=true npm run build.
- Nur lokal entwickeln. Keine produktiven Bindungen in Vorschauen aktivieren.
  AQ_PREVIEW_MODE=true in Preview setzen. Eigene D1/KV-IDs je Umgebung.
- Wrangler d1 migrations apply auto-quick-eu --remote vor dem ersten Release.
  Migration 0002 erfasst Statuswechsel und reiht Nachrichten atomar ein.
  Gleicher request_key mit abweichender Anfrage ergibt 409.
- PUBLIC_TURNSTILE_SITE_KEY beim Build, TURNSTILE_SECRET_KEY als Worker-Secret.
  Beide öffentlichen Domains und Aktion lead_form abnehmen.
- Separater Cron-Worker workers/wrangler.jsonc ist ab Werk ausgeschaltet.
  Vor Aktivierung Absenderdomain und Resend-Konto prüfen, MAIL_FROM und
  RESEND_API_KEY sicher hinterlegen. Erst nach Versandfreigabe ENABLE_MAIL
  bewusst aktivieren. Nur Vorgangsnummer senden. accepted ist keine Zustellung.
  Überfällige pending und review täglich prüfen. Nach acht Versuchen manuell klären.
- Händlerzugang separat absichern und prüfen. Keine öffentliche Lead-Lese-API.
- Rollback bei Fehlern durch Sperren des Eingangs und Deaktivieren des Cron.
  Neue Leads in D1 erhalten, vor Versionswechsel sichern und abgleichen.
  Keine Rückschaltung auf leere DB. Keine automatische Supabase-Ausweichroute.
- Keine Freigabe des Livebetriebs allein durch bestandene lokale Tests.
