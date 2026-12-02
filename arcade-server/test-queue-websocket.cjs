'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
process.env.PORT='0';
const {server,wss,queueWss}=require('./server.cjs');const {WebSocket}=require('ws');
const {fresh,mutate}=require('./queue-state.cjs');
const pause=ms=>new Promise(r=>setTimeout(r,ms));async function until(fn,ms=4000){const t=Date.now();while(!fn()){if(Date.now()-t>ms)throw Error('Timed out');await pause(10);}}
const clients=[];
async function connect(base,id,key,origin){const ws=new WebSocket(base.replace('http','ws')+'/queue-live',{origin:origin||base});const c={ws,frames:[],closed:null};clients.push(c);ws.on('error',()=>{});ws.on('close',code=>c.closed=code);ws.on('message',b=>c.frames.push(JSON.parse(b)));await until(()=>ws.readyState===1||c.closed!==null);if(ws.readyState===1)ws.send(JSON.stringify({type:'subscribe',id,key}));c.latest=()=>c.frames.filter(x=>x.type==='snapshot').at(-1);return c;}
(async()=>{await until(()=>server.address());const base='http://127.0.0.1:'+server.address().port,api=base+'/queue-api/sessions';
 async function req(url,method='GET',data,key){const r=await fetch(url,{method,headers:{...(data?{'Content-Type':'application/json'}:{}),...(key?{Authorization:'Bearer '+key}:{})},body:data?JSON.stringify(data):undefined});return {status:r.status,data:await r.json()};}
 const state=mutate(mutate(fresh(),'add',{names:Array.from({length:12},(_,i)=>'P'+i)}),'start',{});const created=(await req(api,'POST',{state})).data,{id,key}=created,url=api+'/'+id;const other=(await req(api,'POST',{state})).data;
 const h=await connect(base,id,key),v=await connect(base,id,''),v2=await connect(base,id,'0'.repeat(64)),isolated=await connect(base,other.id,'');await until(()=>[h,v,v2,isolated].every(c=>c.latest()));assert.equal(h.latest().host,true);assert.equal(v.latest().host,false);assert.equal(v2.latest().host,false);assert.equal(v.latest().undoCount,0);assert(!('key'in h.latest()));assert(!('history'in v.latest()));
 const m=h.latest().state.matches.find(m=>m.status==='active').id;const cmd=(action,args,revision)=>({action,args,revision,requestId:crypto.randomBytes(16).toString('hex')});const send=(p,k=key)=>req(url+'/command','POST',p,k);
 let t=Date.now();const selection=cmd('select',{id:m,side:0},0);const r=await send(selection);assert.equal(r.status,200);await until(()=>[h,v,v2].every(c=>c.latest().revision===1));console.log('PASS immediate server push to three subscribers; local round trip '+(Date.now()-t)+' ms');assert.deepEqual(v.latest().selection,{id:m,side:0});assert.equal(v.latest().state.matches.filter(m=>m.status==='done').length,0);assert.equal(isolated.latest().revision,0);
 const count=v.frames.length;assert.equal((await send(selection)).data.duplicate,true);await pause(100);assert.equal(v.frames.length,count);assert.equal((await send(cmd('winner',{id:m,side:0},1),'0'.repeat(64))).status,403);
 v2.ws.close();await until(()=>v2.closed!==null);const pair=await Promise.all([send(cmd('winner',{id:m,side:0},1)),send(cmd('winner',{id:m,side:0},1))]);assert.deepEqual(pair.map(x=>x.status).sort(),[200,409]);await until(()=>v.latest().revision===2);assert.equal(v.latest().selection,null);assert.deepEqual(v.latest().state.matches.at(-1).teams,created.state.upNext.teams);assert.equal(h.latest().undoCount,1);assert.equal(v.latest().undoCount,0);
 const again=await connect(base,id,'');await until(()=>again.latest());assert.deepEqual(again.latest(),v.latest());assert.equal((await send(cmd('undo',{},2))).status,200);await until(()=>again.latest().revision===3);assert.deepEqual(again.latest().state,created.state);assert.equal(h.latest().undoCount,0);
 // A socket cannot mutate anything. A malicious origin cannot subscribe.
 again.ws.send(JSON.stringify({type:'winner',id:m,side:1}));await until(()=>again.closed!==null);assert.equal(again.closed,1008);assert.equal((await req(url)).data.revision,3);
 const denied=await connect(base,id,'','https://untrusted.example');await until(()=>denied.closed!==null);assert.equal(denied.closed,1008);assert.equal(denied.frames.length,0);
 const missing=await connect(base,'f'.repeat(24),'');await until(()=>missing.closed!==null);assert.equal(missing.closed,4004);
 const n=v.frames.length;await pause(1100);assert.equal(v.frames.length,n);console.log('PASS isolated rooms, host-only writes, duplicate/stale commands, exact promotion, resubscribe snapshot, undo, origin rejection, expired room and idle silence');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{for(const c of clients)c.ws.terminate();queueWss.close();wss.close();server.close();});
