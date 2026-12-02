'use strict';
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {mutate,importState}=require('./queue-state.cjs');
const QR=require('./queue-qr'), EC=require('./queue-qr/QRErrorCorrectLevel');
const rooms=new Map(),TTL=7*86400000, MAX_ROOMS=64;
const disk=process.env.QUEUE_DATA_DIR;const publicURL=process.env.QUEUE_PUBLIC_URL||'https://dinkmaxxing.onrender.com/';
const token=()=>crypto.randomBytes(32).toString('hex'),hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const clone=v=>JSON.parse(JSON.stringify(v));
if(disk){fs.mkdirSync(disk,{recursive:true});for(const f of fs.readdirSync(disk)){if(!/^[a-f0-9]{24}\.json$/.test(f))continue;try{const r=JSON.parse(fs.readFileSync(path.join(disk,f),'utf8'));if(r.updated>Date.now()-TTL&&f===r.id+'.json'&&rooms.size<MAX_ROOMS)rooms.set(r.id,r);}catch(e){console.error('Queue restore failed',f,e.message);}}}
function persist(r){if(!disk)return;const f=path.join(disk,r.id+'.json'),tmp=f+'.tmp';fs.writeFileSync(tmp,JSON.stringify(r),{mode:0o600});fs.renameSync(tmp,f);}
function cleanup(){for(const [id,r] of rooms)if(Date.now()-r.updated>TTL){rooms.delete(id);if(disk)try{fs.unlinkSync(path.join(disk,id+'.json'));}catch{}}}
function link(id){const u=new URL(publicURL);u.searchParams.set('session',id);return u.href;}
function view(r,host){return {id:r.id,revision:r.revision,state:r.state,host,undoCount:host?r.history.length:0,joinUrl:link(r.id)};}
function authorized(req,r){const v=req.headers.authorization||'';if(!/^Bearer [a-f0-9]{64}$/.test(v))return false;return crypto.timingSafeEqual(Buffer.from(hash(v.slice(7)),'hex'),Buffer.from(r.secret,'hex'));}
function send(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));}
async function body(req){let n=0,chunks=[];for await(const c of req){n+=c.length;if(n>2*1024*1024)throw Error('Request too large.');chunks.push(c);}const b=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!b||typeof b!=='object'||Array.isArray(b))throw Error('Invalid request.');return b;}
const createRate=new Map();
async function handle(req,res,url){
 const origin=req.headers.origin,host=req.headers.host;
 const allowed=!origin||origin===new URL(publicURL).origin||origin==='https://dinkmaxxing.onrender.com'||origin==='https://'+host||origin==='http://'+host||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
 if(!allowed)return send(res,403,{error:'Origin not allowed.'});
 if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');}res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
 if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
 cleanup();
 if(url.pathname==='/queue-api/sessions'&&req.method==='POST'){
  const ip=req.socket.remoteAddress,now=Date.now();for(const [k,v] of createRate)if(now-v.at>60000)createRate.delete(k);const rate=createRate.get(ip)||{at:now,n:0};if(rate.n>=12)return send(res,429,{error:'Too many new sessions. Try again in a minute.'});rate.n++;createRate.set(ip,rate);
  if(rooms.size>=MAX_ROOMS)return send(res,503,{error:'Session capacity reached.'});
  const b=await body(req);if(rooms.size>=MAX_ROOMS)return send(res,503,{error:'Session capacity reached.'});const state=importState(b.state||{});const id=crypto.randomBytes(12).toString('hex'),key=token();const r={id,secret:hash(key),revision:0,state,history:[],applied:{},updated:now};persist(r);rooms.set(id,r);return send(res,201,{...view(r,true),key});
 }
 const m=/^\/queue-api\/sessions\/([a-f0-9]{24})(?:\/(command|qr))?$/.exec(url.pathname);if(!m)return send(res,404,{error:'Not found.'});
 const r=rooms.get(m[1]);if(!r)return send(res,404,{error:'Session expired or not found.'});
 if(m[2]==='qr'&&req.method==='GET'){
  const q=new QR(-1,EC.M);q.addData(link(r.id));q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;
  res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff'});return res.end(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges"><path fill="white" d="M0 0h${n+8}v${n+8}H0z"/><path fill="black" d="${d}"/></svg>`);
 }
 const hostAccess=authorized(req,r);
 if(!m[2]&&req.method==='GET')return send(res,200,view(r,hostAccess));
 if(m[2]!=='command'||req.method!=='POST')return send(res,405,{error:'Method not allowed.'});
 if(!hostAccess)return send(res,403,{error:'Only the host can change the session.'});
 const b=await body(req);
 // Re-read after the asynchronous body read: concurrent requests may have committed.
 const current=rooms.get(r.id);if(!current)return send(res,404,{error:'Session expired.'});
 if(typeof b.requestId!=='string'||!/^[a-f0-9-]{16,80}$/.test(b.requestId)||!Number.isSafeInteger(b.revision))return send(res,400,{error:'Invalid command.'});
 if(Object.hasOwn(current.applied,b.requestId))return send(res,200,{...view(current,true),duplicate:true});
 if(b.revision!==current.revision)return send(res,409,{...view(current,true),error:'Session changed. Review the latest lineup before confirming again.'});
 let next;try{
  if(b.action==='undo'){if(!current.history.length)throw Error('Nothing to undo.');next={...current,state:current.history.at(-1),history:current.history.slice(0,-1)};}
  else {const state=mutate(clone(current.state),b.action,b.args||{});next={...current,state,history:[...current.history,current.state]};}
 }catch(e){return send(res,422,{...view(current,true),error:e.message});}
 next.revision=current.revision+1;next.updated=Date.now();next.applied={...current.applied,[b.requestId]:next.revision};
 // Atomic commit, no await between version check and publication.
 persist(next);rooms.set(next.id,next);return send(res,200,view(next,true));
}
module.exports=function queueAPI(req,res,url){if(!url.pathname.startsWith('/queue-api/'))return false;handle(req,res,url).catch(e=>{console.error('Queue API:',e.message);if(!res.headersSent)send(res,400,{error:'Could not process the request. No uncommitted change was applied.'});else res.end();});return true;};
