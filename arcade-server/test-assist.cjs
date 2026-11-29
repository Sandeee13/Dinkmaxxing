'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,i)=>({name:'P'+i,human:true}));
for(const enabled of [true,false]){
 const e=make(slots);e.shot(0,{kind:'serveLob',power:.55,aim:{x:-8,y:-18}});
 for(let id=0;id<4;id++)e.input(id,{x:0,y:0,assist:enabled});
 const last=e.state().players.map(p=>({x:p.x,y:p.y})),travel=[0,0,0,0];
 for(let i=0;i<800&&e.state().phase==='rally';i++){
  e.step(1/120);const s=e.state();
  for(const p of s.players){travel[p.id]+=Math.hypot(p.x-last[p.id].x,p.y-last[p.id].y);last[p.id]={x:p.x,y:p.y};}
 }
 assert.ok(travel.every(v=>v<=4.50001),travel);
 if(enabled)assert.ok(travel.some(v=>v>.5),travel);else assert.ok(travel.every(v=>v<.00001),travel);
 console.log('PASS assist '+(enabled?'on':'off')+': per-flight travel (ft) '+travel.map(v=>v.toFixed(2)).join(', '));
}
const e=make(slots);e.shot(0,{kind:'serveLob',power:.55});const p=e.state().players[1],x=p.x;e.input(1,{x:1,y:0,assist:true});for(let i=0;i<30;i++)e.step(1/120);assert.ok(Math.abs(p.x-x-14.5*.25)<.01);console.log('PASS unchanged manual running speed with assist enabled');
