import http from 'node:http';
import {readFile, mkdir, writeFile, rename} from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=path.dirname(fileURLToPath(import.meta.url));
const PORT=Number(process.env.PORT||3000);
const DATA_DIR=path.resolve(process.env.DATA_DIR||path.join(ROOT,'data'));
const FILE=path.join(DATA_DIR,'state.json');
const PASSWORD=process.env.APP_PASSWORD;
const SECRET=process.env.SESSION_SECRET;
if(!PASSWORD||PASSWORD.length<12||!SECRET||SECRET.length<32){ console.error('Set APP_PASSWORD (>=12 chars) and SESSION_SECRET (>=32 chars).'); process.exit(1); }
const template={version:1, startDate:null, activeWorkout:null, sessions:[], measurements:[], settings:{weight:88, protein:175, calories:2550}};
let state=structuredClone(template);
async function init(){await mkdir(DATA_DIR,{recursive:true});try{const parsed=JSON.parse(await readFile(FILE,'utf8'));state={...structuredClone(template),...parsed};}catch(e){if(e.code!=='ENOENT')throw e;}}
let queue=Promise.resolve();
const save=(s)=>{queue=queue.catch(()=>{}).then(async()=>{let tmp=FILE+'.'+crypto.randomUUID()+'.tmp'; await writeFile(tmp,JSON.stringify(s),{mode:0o600});await rename(tmp,FILE);});return queue;};
function sign(value){return crypto.createHmac('sha256',SECRET).update(value).digest('hex');}
function verify(req){const cookie=(req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith('fit_session='));if(!cookie)return false;const token=cookie.slice(12), parts=token.split('.');if(parts.length!==2)return false;const [payload,mac]=parts;const expected=sign(payload);if(mac.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(mac),Buffer.from(expected)))return false;try{const d=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));return d.exp>Date.now();}catch{return false;}}
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
async function body(req){let size=0,chunks=[];for await(const c of req){size+=c.length;if(size>750000)throw Error('Payload too large');chunks.push(c);}return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};
const attempts=new Map();
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');const route=url.pathname;
 if(route==='/api/health'){return json(res,200,{ok:true});}
 if(route==='/api/auth'&&req.method==='GET')return json(res,200,{authenticated:verify(req)});
 if(route==='/api/login'&&req.method==='POST'){
  const ip=req.headers['x-forwarded-for']?.split(',')[0]?.trim()||req.socket.remoteAddress||'unknown';const a=attempts.get(ip)||{n:0,until:0};if(a.until>Date.now())return json(res,429,{error:'Çok fazla deneme. 15 dakika sonra tekrar dene.'});
  const data=await body(req);const p=String(data.password||'');const actual=crypto.createHash('sha256').update(p).digest();const expect=crypto.createHash('sha256').update(PASSWORD).digest();
  if(!crypto.timingSafeEqual(actual,expect)){a.n+=1;if(a.n>=8){a.n=0;a.until=Date.now()+15*60*1000;}attempts.set(ip,a);return json(res,401,{error:'Şifre hatalı'});}
  attempts.delete(ip);const payload=Buffer.from(JSON.stringify({exp:Date.now()+30*24*3600*1000})).toString('base64url');res.setHeader('Set-Cookie',`fit_session=${payload}.${sign(payload)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`);return json(res,200,{ok:true});
 }
 if(route==='/api/logout'&&req.method==='POST'){res.setHeader('Set-Cookie','fit_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');return json(res,200,{ok:true});}
 if(route.startsWith('/api/')){
  if(!verify(req))return json(res,401,{error:'Oturum açmalısın'});
  if(route==='/api/state'&&req.method==='GET')return json(res,200,state);
  if(route==='/api/state'&&req.method==='PUT'){
   const s=await body(req);if(!s||!Array.isArray(s.sessions)||!Array.isArray(s.measurements)||!(s.activeWorkout===null||typeof s.activeWorkout==='object')||s.sessions.length>2000||s.measurements.length>5000)return json(res,400,{error:'Geçersiz veri'});
   state={version:1,startDate:typeof s.startDate==='string'?s.startDate:null,activeWorkout:s.activeWorkout,sessions:s.sessions,measurements:s.measurements,settings:s.settings&&typeof s.settings==='object'?s.settings:template.settings};await save(state);return json(res,200,{ok:true});
  }
  return json(res,404,{error:'Bulunamadı'});
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
 let loc=route==='/'?'index.html':route.slice(1);if(!['index.html','app.js','style.css','manifest.webmanifest','icon.svg','sw.js','exercises.js','apple-touch-icon.png','icon-512.png'].includes(loc)){res.writeHead(404);return res.end('Not found');}
 const file=path.join(ROOT,'public',loc);const content=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'text/javascript; charset=utf-8','Cache-Control':loc==='sw.js'?'no-cache':'public, max-age=300','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});res.end(req.method==='HEAD'?undefined:content);
 }catch(e){console.error(e);json(res,e.message==='Payload too large'?413:500,{error:'Sunucu hatası'});}});
await init();server.listen(PORT,'0.0.0.0',()=>console.log(`Fitness app running on ${PORT}`));
