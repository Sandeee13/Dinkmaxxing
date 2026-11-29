'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{WebSocketServer,WebSocket}=require('ws'),makeEngine=require('./engine.cjs');
const root=path.resolve(__dirname,'..'),rooms=new Map();
const files={'/':'index.html','/index.html':'index.html','/logo.jpg':'logo.jpg','/arcade.html':'arcade.html','/arcade-online.js':'arcade-online.js','/arcade-config.js':'arcade-config.js'};
const server=http.createServer((req,res)=>{
 let url;try{url=new URL(req.url,'http://localhost');}catch{res.writeHead(400);return res.end();}
 if(url.pathname==='/health'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({ok:true,rooms:rooms.size}));}
 if(!Object.hasOwn(files,url.pathname)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end('Not found');}
 const file=files[url.pathname],type=file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8';
 fs.stat(path.join(root,file),(e,st)=>{if(e){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':type,'Content-Length':st.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();fs.createReadStream(path.join(root,file)).pipe(res);});
});
const wss=new WebSocketServer({server,path:'/play',maxPayload:4096,perMessageDeflate:false});
const send=(s,m)=>{if(s&&s.readyState===WebSocket.OPEN&&s.bufferedAmount<128000)s.send(JSON.stringify(m));};
const error=(s,message)=>send(s,{type:'error',message});
const name=v=>String(v||'Player').trim().replace(/[\x00-\x1f\x7f]/g,'').slice(0,20)||'Player';
const roster=r=>r.slots.map((s,i)=>({id:i,name:s?s.name:'AI '+(i+1),human:!!s,ready:!!s?.ready}));
function lobby(r){for(const s of r.slots)if(s)send(s.ws,{type:'lobby',code:r.code,mode:r.mode,host:r.host===s.ws,you:s.ws.slot,slots:roster(r)});}
function leave(ws){const r=ws.room;if(!r)return;const id=ws.slot;r.slots[id]=null;if(r.engine)r.engine.disconnect(id);ws.room=null;ws.slot=null;if(!r.slots.some(Boolean)){rooms.delete(r.code);return;}if(r.host===ws)r.host=r.slots.find(Boolean).ws;if(!r.engine)lobby(r);}
function seat(ws,r,n){const i=r.slots.findIndex(x=>!x);if(i<0||r.engine)return error(ws,'Room is full or already playing.');ws.room=r;ws.slot=i;r.slots[i]={ws,name:name(n),ready:false};lobby(r);}
wss.on('connection',(ws,req)=>{
 if(wss.clients.size>256){ws.close(1013,'Server busy');return;}
 const origin=req.headers.origin,host=req.headers.host;
 if(origin&&origin!=='https://dinkmaxxing.onrender.com'&&origin!=='https://'+host&&origin!=='http://'+host&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)){ws.close(1008,'Origin not allowed');return;}
 ws.alive=true;ws.rate=0;ws.window=Date.now();ws.lastMove=Date.now();
 ws.on('pong',()=>ws.alive=true);
 ws.on('message',raw=>{
  const now=Date.now();if(now-ws.window>=1000){ws.rate=0;ws.window=now;}if(++ws.rate>80)return;
  let m;try{m=JSON.parse(raw.toString());}catch{return;}if(!m||typeof m!=='object')return;
  if(m.type==='leave'){leave(ws);return;}
  if(!ws.room){
   if(m.type==='create'){if(rooms.size>=64)return error(ws,'Server busy.');let code;do{code=String(crypto.randomInt(100000,1000000));}while(rooms.has(code));const r={code,mode:m.mode==='online'?'online':'mixed',host:ws,slots:[null,null,null,null],engine:null,created:now};rooms.set(code,r);seat(ws,r,m.name);}
   else if(m.type==='join'){const r=rooms.get(String(m.code));if(!r)return error(ws,'Room not found.');seat(ws,r,m.name);}return;
  }
  const r=ws.room;
  if(!r.engine){
   if(m.type==='seat'){const i=m.id;if(Number.isInteger(i)&&i>=0&&i<4&&!r.slots[i]){const old=r.slots[ws.slot];r.slots[ws.slot]=null;old.ready=false;r.slots[i]=old;ws.slot=i;lobby(r);}}
   if(m.type==='ready'){r.slots[ws.slot].ready=m.ready===true;lobby(r);}
   if(m.type==='start'&&r.host===ws){const humans=r.slots.filter(Boolean);if((r.mode==='online'&&humans.length!==4)||(r.mode==='mixed'&&humans.length<2)||!humans.every(s=>s.ready))return error(ws,'Wait for all required players to be ready.');r.engine=makeEngine(roster(r));for(const s of humans)send(s.ws,{type:'start',you:s.ws.slot,state:r.engine.state()});}
   return;
  }
  if(m.type==='input'){ws.lastMove=now;r.engine.input(ws.slot,m);}
  if(m.type==='shot')r.engine.shot(ws.slot,m);
 });
 ws.on('close',()=>leave(ws));ws.on('error',()=>ws.terminate());
});
let last=process.hrtime.bigint(),acc=0,tick=0;
const timer=setInterval(()=>{const now=process.hrtime.bigint();acc+=Math.min(.1,Number(now-last)/1e9);last=now;while(acc>=1/120){for(const r of rooms.values())if(r.engine){try{r.engine.step(1/120);}catch(e){console.error('Room simulation error',e);for(const s of r.slots)if(s){error(s.ws,'Match ended due to a server error.');s.ws.close(1011);}rooms.delete(r.code);}}acc-=1/120;tick++;if(tick%4===0){for(const r of rooms.values())if(r.engine){const state=r.engine.state();for(const s of r.slots)if(s){if(Date.now()-s.ws.lastMove>500)r.engine.input(s.ws.slot,{x:0,y:0,assist:false});send(s.ws,{type:'state',state});}}}}},8);
const heartbeat=setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue;}ws.alive=false;ws.ping();}for(const r of rooms.values())if(!r.engine&&Date.now()-r.created>3600000){for(const s of r.slots)if(s)s.ws.close(1000,'Lobby expired');rooms.delete(r.code);}},30000);heartbeat.unref();
server.on('close',()=>{clearInterval(timer);clearInterval(heartbeat);});
server.listen(process.env.PORT||10000,'0.0.0.0');
module.exports={server,wss,rooms};
