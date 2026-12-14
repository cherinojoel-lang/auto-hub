import type { NormalizedLead } from '@/domain/lead';
import type { D1Database } from './types';

export async function saveLead(db: D1Database, l: NormalizedLead, key: string) {
  const ad = l.consent_marketing;
  const attribution = ad ? JSON.stringify({
    utm_source:l.utm_source, utm_medium:l.utm_medium, utm_campaign:l.utm_campaign,
    utm_term:l.utm_term, utm_content:l.utm_content, gclid:l.gclid,
    wbraid:l.wbraid, gbraid:l.gbraid
  }) : null;
  const consent = JSON.stringify({ analytics:l.consent_analytics, marketing:ad,
    contact:l.marketing_consent, updated:l.consent_updated_at, privacy:l.privacy_acknowledged_at });
  let path = null;
  try { if (l.landing_page) path = new URL(l.landing_page,'https://automobile-quick.de').pathname; } catch { /* optional */ }
  const row = await db.prepare(`INSERT INTO lead_inquiries
    (id,request_key,vehicle_id,vehicle_source_id,inquiry_type,customer_name,customer_email,
     customer_phone,message,turnstile_verified,status,source,channel,landing_page,attribution,consent_record)
    VALUES(?,?,(SELECT id FROM vehicles WHERE id=?),?,?,?,?,?,?,1,'NEW',?,?,?,?,?)
    ON CONFLICT(request_key) DO UPDATE SET request_key=excluded.request_key
    WHERE customer_name=excluded.customer_name AND customer_email=excluded.customer_email
      AND customer_phone IS excluded.customer_phone AND message IS excluded.message
      AND vehicle_source_id IS excluded.vehicle_source_id AND inquiry_type=excluded.inquiry_type
    RETURNING id`).bind(crypto.randomUUID(),key,l.vehicle_id,l.vehicle_id,l.intent,l.name,
      l.email ?? '',l.phone,l.message,l.source,l.channel,path,attribution,consent).first<{id:string}>();
  return row?.id;
}
