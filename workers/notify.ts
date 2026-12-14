import type {D1Database} from '../src/lib/server/d1/types';
type Config = { DB:D1Database; RESEND_API_KEY:string; MAIL_FROM:string; ENABLE_MAIL:string };
export async function drain(env:Config, send:typeof fetch = fetch) {
  if(env.ENABLE_MAIL !== 'true' || !env.RESEND_API_KEY || !env.MAIL_FROM) return;
  for(let i=0;i<5;i++){
    const job=await env.DB.prepare(`UPDATE lead_notifications SET attempts=attempts+1,due=unixepoch()+300
      WHERE lead_id=(SELECT lead_id FROM lead_notifications WHERE state='pending' AND due<=unixepoch()
      ORDER BY due LIMIT 1) RETURNING lead_id,attempts`).first<{lead_id:string;attempts:number}>();
    if(!job) return;
    if(job.attempts>8){
      await env.DB.prepare("UPDATE lead_notifications SET state='review' WHERE lead_id=?").bind(job.lead_id).run();
      continue;
    }
    try {
      const response=await send('https://api.resend.com/emails',{
        method:'POST',signal:AbortSignal.timeout(8000),
        headers:{authorization:'Bearer '+env.RESEND_API_KEY,'content-type':'application/json','Idempotency-Key':'aq/'+job.lead_id},
        body:JSON.stringify({from:env.MAIL_FROM,to:['auto-quick@t-online.de'],subject:'Automobile Quick – neue Anfrage',
          text:'Eine neue Anfrage wurde gespeichert. Bitte im geschützten System prüfen. Vorgangsnummer '+job.lead_id})
      });
      if(!response.ok) throw new Error('provider');
      const result=await response.json() as {id?:string};
      if(!result.id) throw new Error('provider');
      await env.DB.prepare("UPDATE lead_notifications SET state='accepted',provider_id=?,sent_at=unixepoch() WHERE lead_id=?")
        .bind(result.id,job.lead_id).run();
    }catch{
      await env.DB.prepare("UPDATE lead_notifications SET due=unixepoch()+? WHERE lead_id=? AND state='pending'")
        .bind(Math.min(3600,60*2**job.attempts),job.lead_id).run();
    }
  }
}
export default {async scheduled(_event:unknown,env:Config){await drain(env)}};
