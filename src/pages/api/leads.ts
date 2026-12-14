import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { normalizeLeadInput, type NormalizedLead } from '@/domain/lead';
import { isPreviewModeEnabled } from '@/domain/preview';
import { saveLead } from '@/lib/server/d1/save-lead';
import type { D1Database } from '@/lib/server/d1/types';

import {
  TurnstileRejectedError,
  TurnstileUnavailableError,
  verifyTurnstileToken,
} from '@/lib/turnstile-server';

export const prerender = false;

const runtimeEnv = env;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export const POST: APIRoute = async ({ request }) => {
  if (isPreviewModeEnabled(runtimeEnv.AQ_PREVIEW_MODE)) {
    return json({ ok: false, error: 'preview_mode' }, 503);
  }

  const limiter = (runtimeEnv as unknown as {LEAD_LIMIT?: {limit(input:{key:string}):Promise<{success:boolean}>}}).LEAD_LIMIT;
  if (limiter && !(await limiter.limit({key:request.headers.get('cf-connecting-ip') || 'unknown'})).success)
    return json({ok:false,error:'rate_limit'},429);
  let raw: Record<string, unknown>;

  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400);
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return json({ok:false,error:'invalid_json'},400);
  const turnstileToken = typeof raw.turnstile_token === 'string' ? raw.turnstile_token.trim() : '';
  if (!turnstileToken) {
    return json({ ok: false, error: 'turnstile_required' }, 400);
  }

  try {
    await verifyTurnstileToken(turnstileToken, request.headers.get('cf-connecting-ip'));
  } catch (error) {
    if (error instanceof TurnstileUnavailableError) {
      return json({ ok: false, error: 'turnstile_unavailable' }, 503);
    }
    if (error instanceof TurnstileRejectedError) {
      return json({ ok: false, error: 'turnstile_rejected' }, 400);
    }
    return json({ ok: false, error: 'turnstile_failed' }, 500);
  }

  let lead: NormalizedLead;
  try {
    lead = normalizeLeadInput(raw);
  } catch (error) {
    return json({
      ok: false,
      error: error instanceof Error ? error.message : 'invalid_lead',
    }, 400);
  }

  const key = raw.request_key ?? crypto.randomUUID();
  if (typeof key !== 'string' || !/^[a-f0-9-]{36}$/i.test(key)) return json({ok:false,error:'invalid_key'},400);
  try {
    const db = (runtimeEnv as unknown as { DB?: D1Database }).DB;
    if (!db) return json({ok:false,error:'backend_unavailable'},503);
    const id = await saveLead(db,lead,key);
    if (!id) return json({ok:false,error:'request_conflict'},409);
    return json({ok:true,lead_id:id},201);
  } catch {
    return json({ok:false,error:'backend_unavailable'},503);
  }
};
