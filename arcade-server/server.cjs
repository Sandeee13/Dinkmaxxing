'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{WebSocketServer,WebSocket}=require('ws'),makeEngine=require('./engine.cjs');
const queueAPI=require('./queue-api.cjs');
const root=path.resolve(__dirname,'..'),rooms=new Map();
const logoFile=fs.existsSync(path.join(root,'logo.jpg'))?'logo.jpg':'logo.JPG';
const files={'/':'index.html','/index.html':'index.html','/logo.webp':'logo.webp','/logo.jpg':logoFile,'/logo.JPG':logoFile,'/arcade.html':'arcade.html','/arcade-online.js':'arcade-online.js','/arcade-config.js':'arcade-config.js','/Skibidinks-Kitchen-Rally.mp3':'Skibidinks-Kitchen-Rally.mp3'};
const server=http.createServer((req,res)=>{
 let url;try{url=new URL(req.url,'http://localhost');}catch{res.writeHead(400);return res.end();}
 if(queueAPI(req,res,url))return;
 if(url.pathname==='/health'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({ok:true,rooms:rooms.size}));}
 const sprite=/^\/arcade-sprites\/athlete-[0-3]-(?:[0-9]|1[0-5])(?:-(?:m|f|b?[012]))?\.png$/.test(url.pathname);if((!Object.hasOwn(files,url.pathname)&&!sprite)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end('Not found');}
 const file=sprite?url.pathname.slice(1):files[url.pathname],type=sprite?'image/png':file.endsWith('.js')?'text/javascript; charset=utf-8':file.toLowerCase().endsWith('.jpg')?'image/jpeg':file.endsWith('.webp')?'image/webp':file.endsWith('.mp3')?'audio/mpeg':'text/html; charset=utf-8';
 fs.stat(path.join(root,file),(e,st)=>{if(e){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':type,'Content-Length':st.size,'Cache-Control':sprite?'public, max-age=86400':file.endsWith('.mp3')?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();fs.createReadStream(path.join(root,file)).pipe(res);});
});
const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false});
const queueWss=queueAPI.attachSocket();
server.on('upgrade',(req,socket,head)=>{let pathname;try{pathname=new URL(req.url,'http://localhost').pathname;}catch{socket.destroy();return;}const target=pathname==='/play'?wss:pathname==='/queue-live'?queueWss:null;if(!target){socket.destroy();return;}target.handleUpgrade(req,socket,head,ws=>target.emit('connection',ws,req));});
const send=(s,m)=>{if(s&&s.readyState===WebSocket.OPEN&&s.bufferedAmount<128000)s.send(JSON.stringify(m));};
const round=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v;
const GRACE=300000, INPUT_IDLE=400, CONNECTION_IDLE=5500, MAX_STATE_BACKLOG=8000;
function statePacket(ws,encoded,at,tick){if(!ws||ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>MAX_STATE_BACKLOG)return false;ws.send('{"type":"state","state":'+encoded+',"at":'+at+',"tick":'+tick+',"ack":'+(ws.inputSeq??-1)+'}');return true;}
function resume(ws,m){const r=rooms.get(String(m.code));if(!r?.engine)return error(ws,'Room expired.');const i=r.slots.findIndex(s=>s&&s.token===m.token);if(i<0)return error(ws,'Reconnect token expired.');const s=r.slots[i];if(s.ws)return error(ws,'Player still connected.');if(s.until<Date.now())return error(ws,'Reconnect window expired.');s.ws=ws;s.until=0;ws.room=r;ws.slot=i;ws.lastMove=ws.lastMessage=Date.now();ws.nextState=0;ws.lastStateEvent=-1;r.engine.reconnect(i,s.name);if(!r.host||r.host.readyState!==WebSocket.OPEN)r.host=ws;send(ws,{type:'start',you:i,state:r.engine.state(),token:s.token,code:r.code,resumed:true,at:Date.now()});}
const error=(s,message)=>send(s,{type:'error',message});
const name=v=>String(v||'Player').trim().replace(/[\x00-\x1f\x7f]/g,'').slice(0,20)||'Player';
const roster=r=>r.slots.map((s,i)=>({id:i,name:s?s.name:'AI '+(i+1),human:!!s,ready:!!s?.ready}));
function lobby(r){for(const s of r.slots)if(s)send(s.ws,{type:'lobby',code:r.code,mode:r.mode,host:r.host===s.ws,you:s.ws.slot,slots:roster(r)});}
function rematchState(r){const connected=r.slots.filter(s=>s?.ws?.readyState===WebSocket.OPEN);const votes=connected.filter(s=>s.replay).length;for(const s of connected)send(s.ws,{type:'rematch',votes,total:connected.length,you:!!s.replay});if(!connected.length||votes!==connected.length)return;const seats=r.slots.map((s,i)=>({name:s?.ws?s.name:'AI '+(i+1),human:!!s?.ws}));r.engine=makeEngine(seats);for(const s of connected){s.replay=false;s.ws.lastMove=s.ws.lastMessage=Date.now();s.ws.nextState=0;send(s.ws,{type:'start',you:s.ws.slot,state:r.engine.state(),code:r.code,token:s.token,at:Date.now(),rematch:true});}}
function leave(ws,temporary=false){const r=ws.room;if(!r)return;const id=ws.slot,slot=r.slots[id];ws.room=null;ws.slot=null;if(!slot||slot.ws!==ws)return;if(r.engine){r.engine.disconnect(id);if(temporary){slot.ws=null;slot.replay=false;slot.until=Date.now()+GRACE;}else r.slots[id]=null;}else r.slots[id]=null;if(!r.slots.some(Boolean)){rooms.delete(r.code);return;}if(r.host===ws)r.host=r.slots.find(s=>s?.ws)?.ws||null;if(!r.engine)lobby(r);else if(r.engine.state().phase==='over')rematchState(r);}
function seat(ws,r,n){const i=r.slots.findIndex(x=>!x);if(i<0||r.engine)return error(ws,'Room is full or already playing.');ws.room=r;ws.slot=i;r.slots[i]={ws,name:name(n),ready:false,token:crypto.randomBytes(24).toString('hex'),until:0};lobby(r);}
wss.on('connection',(ws,req)=>{
 if(wss.clients.size>256){ws.close(1013,'Server busy');return;}
 const origin=req.headers.origin,host=req.headers.host;
 if(origin&&origin!=='https://dinkmaxxing.onrender.com'&&origin!=='https://'+host&&origin!=='http://'+host&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)){ws.close(1008,'Origin not allowed');return;}
 req.socket.setNoDelay(true);req.socket.setKeepAlive(true,10000);ws.alive=true;ws.inputSeq=-1;ws.shotSeq=-1;ws.rtt=80;ws.lastPing=0;ws.rate=0;ws.window=Date.now();ws.lastMove=Date.now();ws.lastMessage=Date.now();ws.inputTokens=12;ws.controlTokens=20;ws.tokenAt=Date.now();ws.neutralized=false;
 ws.on('pong',()=>{ws.alive=true;if(ws.lastPing)ws.rtt=ws.rtt*.7+Math.min(1500,Date.now()-ws.lastPing)*.3;});
 ws.on('message',raw=>{
  const now=Date.now();
  let m;try{m=JSON.parse(raw.toString());}catch{return;}if(!m||typeof m!=='object')return;
  const elapsed=Math.max(0,now-ws.tokenAt)/1000;ws.tokenAt=now;ws.inputTokens=Math.min(12,ws.inputTokens+elapsed*65);ws.controlTokens=Math.min(20,ws.controlTokens+elapsed*24);const bucket=m.type==='input'?'inputTokens':'controlTokens';if(ws[bucket]<1)return;ws[bucket]--;ws.lastMessage=now;
  if(m.type==='ping'){if(Number.isSafeInteger(m.id))send(ws,{type:'pong',id:m.id,at:Date.now()});return;}if(m.type==='leave'){leave(ws);return;}
  if(!ws.room){
   if(m.type==='resume'){resume(ws,m);return;}
   if(m.type==='create'){if(rooms.size>=64)return error(ws,'Server busy.');let code;do{code=String(crypto.randomInt(100000,1000000));}while(rooms.has(code));const r={code,mode:m.mode==='online'?'online':'mixed',host:ws,slots:[null,null,null,null],engine:null,created:now};rooms.set(code,r);seat(ws,r,m.name);}
   else if(m.type==='join'){const r=rooms.get(String(m.code));if(!r)return error(ws,'Room not found.');seat(ws,r,m.name);}return;
  }
  const r=ws.room;
  if(!r.engine){
   if(m.type==='seat'){const i=m.id;if(Number.isInteger(i)&&i>=0&&i<4&&!r.slots[i]){const old=r.slots[ws.slot];r.slots[ws.slot]=null;old.ready=false;r.slots[i]=old;ws.slot=i;lobby(r);}}
   if(m.type==='ready'){r.slots[ws.slot].ready=m.ready===true;lobby(r);}
   if(m.type==='start'&&r.host===ws){const humans=r.slots.filter(Boolean);if((r.mode==='online'&&humans.length!==4)||(r.mode==='mixed'&&humans.length<2)||!humans.every(s=>s.ready))return error(ws,'Wait for all required players to be ready.');r.engine=makeEngine(roster(r));for(const s of humans){s.ws.lastMove=s.ws.lastMessage=now;s.ws.nextState=0;s.ws.lastStateEvent=-1;s.ws.neutralized=false;send(s.ws,{type:'start',you:s.ws.slot,state:r.engine.state(),code:r.code,token:s.token,at:now});}}
   return;
  }
  if(m.type==='rematch'&&r.engine.state().phase==='over'){r.slots[ws.slot].replay=m.ready===true;rematchState(r);return;}
  if(m.type==='input'){if(Number.isSafeInteger(m.seq)){if(m.seq<=ws.inputSeq)return;ws.inputSeq=m.seq;}ws.lastMove=now;ws.neutralized=false;ws.hz=[15,20,30].includes(m.hz)?m.hz:30;r.engine.input(ws.slot,m);}
  if(m.type==='suspend'){r.engine.input(ws.slot,{x:0,y:0});ws.neutralized=true;return;}
  if(m.type==='shot'){if(Number.isSafeInteger(m.seq)){if(m.seq<=ws.shotSeq)return;ws.shotSeq=m.seq;}r.engine.shot(ws.slot,m,Math.min(.24,Math.max(.10,(Math.min(300,ws.rtt)/2+Math.min(160,Math.max(45,Number(m.buffer)||65))+45)*.0008)));}
 });
 ws.on('close',()=>leave(ws,true));ws.on('error',()=>ws.terminate());
});
let last=process.hrtime.bigint(),acc=0,tick=0;
const timer=setInterval(()=>{
 const now=process.hrtime.bigint();acc+=Math.min(.1,Number(now-last)/1e9);last=now;
 while(acc>=1/120){for(const r of rooms.values())if(r.engine){try{r.engine.step(1/120);}catch(e){console.error('Room simulation error',e);for(const s of r.slots)if(s?.ws){error(s.ws,'Match ended due to a server error.');s.ws.close(1011);}rooms.delete(r.code);}}acc-=1/120;tick++;}
 const wall=Date.now(),mono=performance.now();
 for(const r of rooms.values())if(r.engine){let encoded=null,state=null;for(const s of r.slots)if(s?.ws?.readyState===WebSocket.OPEN){const ws=s.ws;if(wall-ws.lastMove>INPUT_IDLE&&!ws.neutralized){r.engine.input(ws.slot,{x:0,y:0});ws.neutralized=true;}}for(const s of r.slots)if(s?.ws){const ws=s.ws;if(ws.readyState!==WebSocket.OPEN)continue;
  if(wall-ws.lastMessage>CONNECTION_IDLE){ws.terminate();continue;}
  if(ws.bufferedAmount>MAX_STATE_BACKLOG){ws.congestedAt??=wall;if(wall-ws.congestedAt>4500)ws.terminate();continue;}ws.congestedAt=null;
  state??=r.engine.state();const changed=ws.lastStateEvent!==state.eventSeq||ws.lastStatePhase!==state.phase;
  if(!changed&&mono<(ws.nextState||0))continue;
  const interval=1000/(state.phase==='over'?5:ws.hz||30);ws.nextState=changed?mono+interval:Math.max(mono-interval*.25,ws.nextState||mono)+interval;
  encoded??=JSON.stringify(state,round);if(statePacket(ws,encoded,wall,tick)){ws.lastStateEvent=state.eventSeq;ws.lastStatePhase=state.phase;}
 }}
},8);
const heartbeat=setInterval(()=>{const now=Date.now();for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue;}ws.alive=false;ws.lastPing=now;ws.ping();}for(const r of rooms.values()){if(r.engine){for(let i=0;i<4;i++)if(r.slots[i]&&!r.slots[i].ws&&r.slots[i].until<now)r.slots[i]=null;if(!r.slots.some(Boolean))rooms.delete(r.code);}else if(now-r.created>3600000){for(const s of r.slots)if(s?.ws)s.ws.close(1000,'Lobby expired');rooms.delete(r.code);}}},5000);heartbeat.unref();
server.on('close',()=>{clearInterval(timer);clearInterval(heartbeat);queueWss.close();});
server.listen(process.env.PORT||10000,'0.0.0.0');
module.exports={server,wss,rooms,queueWss};
