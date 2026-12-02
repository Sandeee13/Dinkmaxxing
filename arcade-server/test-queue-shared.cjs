'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),crypto=require('node:crypto');
const {fresh,mutate}=require('./queue-state.cjs'),E=require('./queue-engine.cjs');
const route=require('./queue-api.cjs');
const server=http.createServer((req,res)=>{if(!route(req,res,new URL(req.url,'http://localhost')))res.writeHead(404).end();});
(async()=>{await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});const base='http://127.0.0.1:'+server.address().port+'/queue-api/sessions';
 async function req(url,method='GET',data,key){const r=await fetch(url,{method,headers:{...(data?{'Content-Type':'application/json'}:{}),...(key?{Authorization:'Bearer '+key}:{})},body:data?JSON.stringify(data):undefined});return {status:r.status,data:await r.json()};}
 let local=mutate(fresh(),'add',{names:Array.from({length:8},(_,i)=>'Player '+i)});local=mutate(local,'start',{});
 const c=await req(base,'POST',{state:local});assert.equal(c.status,201);let current=c.data;const key=current.key,url=base+'/'+current.id;const original=structuredClone(current.state);const ids=()=>current.state.matches.filter(m=>m.status==='active').map(m=>m.id);
 const spectator=await req(url);assert.equal(spectator.data.host,false);assert(!('key'in spectator.data));assert(!('history'in spectator.data));assert.deepEqual(spectator.data.state,original);
 const cmd=(action,args={},revision=current.revision)=>({action,args,revision,requestId:crypto.randomUUID()});const send=(p,k=key)=>req(url+'/command','POST',p,k);
 const a=cmd('winner',{id:ids()[0],side:0}),b=cmd('winner',{id:ids()[0],side:1});assert.equal((await req(url+'/command','POST',a)).status,403);assert.equal((await send(a,'0'.repeat(64))).status,403);
 const results=await Promise.all([send(a),send(b)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);current=results.find(r=>r.status===200).data;const accepted=results[0].status===200?a:b;assert.equal(current.state.matches.filter(m=>m.status==='done').length,1);assert.deepEqual(current.state.matches.at(-1).teams,original.upNext.teams);const dupe=await send(accepted);assert.equal(dupe.status,200);assert(dupe.data.duplicate);assert.equal(dupe.data.revision,current.revision);
 const qr=await fetch(url+'/qr');assert.equal(qr.status,200);assert.match(qr.headers.get('content-type'),/image\/svg/);assert.match(await qr.text(),/<svg/);
 const snapshots=[original];for(let i=0;i<40;i++){snapshots.push(structuredClone(current.state));const r=await send(cmd('winner',{id:ids()[0],side:i%2}));assert.equal(r.status,200);current=r.data;const s=E.model(current.state.players,current.state.matches);assert(Math.max(...s.counts)-Math.min(...s.counts)<=1);assert(s.busy.size===4);}
 assert.equal(current.undoCount,41);for(let i=0;i<41;i++){const r=await send(cmd('undo'));assert.equal(r.status,200);current=r.data;assert.deepEqual(current.state,snapshots.pop());}assert.equal(current.undoCount,0);assert.equal((await send(cmd('undo'))).status,422);assert.equal((await send(accepted)).data.duplicate,true);assert.deepEqual((await req(url)).data.state,original);
 let r=await send(cmd('reset'));assert.equal(r.status,200);current=r.data;assert.equal(current.state.started,false);r=await send(cmd('undo'));assert.equal(r.status,200);current=r.data;assert.deepEqual(current.state,original);
 console.log('PASS: shared API, host authorization, spectator state, concurrent result conflict, idempotency, exact locked promotion, 41 sequential undos, reset undo, fair counts and QR SVG');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
