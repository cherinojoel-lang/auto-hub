import {it,expect,vi,beforeEach,afterEach} from 'vitest';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {POST} from '../src/pages/api/leads';
import {drain} from '../workers/notify';
const env=vi.hoisted(()=>({} as any));
vi.mock('cloudflare:workers',()=>({env}));
let sql:DatabaseSync;
const count=(t='lead_inquiries')=>sql.prepare('SELECT count(*) n FROM '+t).get()!.n;
const send=(data:any={})=>POST({request:new Request('https://automobile-quick.de/api/leads',{method:'POST',
 body:JSON.stringify({name:'Test',phone:'123',turnstile_token:'test',...data})})} as any);
beforeEach(()=>{
 sql=new DatabaseSync(':memory:');
 for(const file of ['0001_initial_schema','0002_lead_integrity']) sql.exec(readFileSync('migrations/'+file+'.sql','utf8'));
 Object.assign(env,{AQ_PREVIEW_MODE:'false',TURNSTILE_SECRET_KEY:'mock',TURNSTILE_ALLOWED_HOSTNAME:'automobile-quick.de',
 ENABLE_MAIL:'true',RESEND_API_KEY:'mock',MAIL_FROM:'mock@example.invalid',
 DB:{prepare:(q:string)=>{const stmt=sql.prepare(q);let values:any[]=[];
 const api={bind:(...args:any[])=>{values=args;return api},first:()=>stmt.get(...values),run:()=>stmt.run(...values)};return api}}});
 vi.stubGlobal('fetch',vi.fn(async()=>Response.json({success:true,hostname:'automobile-quick.de',action:'lead_form'})));
});
afterEach(()=>{sql.close();vi.unstubAllGlobals()});
for(const [i,intent] of ['general','general','finance','trade-in'].entries()){
 it('T0'+(i+1)+' API '+intent,async()=>{
  expect((await send({intent})).status).toBe(201);
  expect(sql.prepare('SELECT inquiry_type FROM lead_inquiries').get()?.inquiry_type).toBe(intent);
  expect(count('lead_notifications')).toBe(1);
 });
}
it('T05',async()=>{
 sql.exec("INSERT INTO vehicles(id,make,model,mileage,first_registration,fuel_type,transmission,power_hp,price_eur) VALUES('a','a','a',0,'2026','a','a',1,1)");
 await send({vehicle_id:'a'});expect(sql.prepare('SELECT vehicle_id FROM lead_inquiries').get()?.vehicle_id).toBe('a');
});
it('T06',async()=>{await send({vehicle_id:'external'});expect(sql.prepare('SELECT vehicle_id,vehicle_source_id FROM lead_inquiries').get()).toEqual({vehicle_id:null,vehicle_source_id:'external'})});
it('T07',async()=>expect((await send()).status).toBe(201));
it('T08',async()=>expect((await send({phone:null,email:'a@example.org'})).status).toBe(201));
it('T09',async()=>{expect((await send({phone:null})).status).toBe(400);expect(count()).toBe(0)});
it('T10',async()=>{expect((await send({turnstile_token:''})).status).toBe(400);expect(count()).toBe(0)});
it('T11 simulated replay',async()=>{
 await send();vi.mocked(fetch).mockResolvedValueOnce(Response.json({success:false,'error-codes':['timeout-or-duplicate']}));
 expect((await send()).status).toBe(400);expect(count()).toBe(1);
});
it('T12',async()=>{const request_key=crypto.randomUUID();const a=await send({request_key}),b=await send({request_key});
 expect(a.status).toBe(201);expect(await a.json()).toEqual(await b.json());expect(count()).toBe(1);expect(count('lead_notifications')).toBe(1);
 expect((await send({request_key,name:'Other'})).status).toBe(409)});
it('T13',async()=>{sql.exec('DROP TABLE lead_notifications');expect((await send()).status).toBe(503);expect(count()).toBe(0)});
it('T14 + T15',async()=>{
 await send();await drain(env,async()=>new Response(null,{status:503}));
 expect(count()).toBe(1);expect(sql.prepare('SELECT state FROM lead_notifications').get()?.state).toBe('pending');
 sql.exec('UPDATE lead_notifications SET due=0');
 const mail=vi.fn(async()=>Response.json({id:'accepted'}));await drain(env,mail);await drain(env,mail);
 expect(mail).toHaveBeenCalledTimes(1);expect(sql.prepare('SELECT state FROM lead_notifications').get()?.state).toBe('accepted');
});
it('T16',async()=>{env.AQ_PREVIEW_MODE='true';expect((await send()).status).toBe(503);expect(count()).toBe(0)});
it('T17',async()=>{await send({gclid:'no',utm_source:'no',landing_page:'https://example.org/a?gclid=no'});
 expect(sql.prepare('SELECT attribution,landing_page FROM lead_inquiries').get()).toEqual({attribution:null,landing_page:'/a'})});
it('T24 disabled transport',async()=>{await send();env.ENABLE_MAIL='false';const mail=vi.fn();await drain(env,mail);expect(mail).not.toHaveBeenCalled()});
