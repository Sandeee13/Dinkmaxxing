'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,id)=>({name:'P'+id,human:true}));
const oldRandom=Math.random;Math.random=()=>.5;
function trial(kind,power=.55,z=3,depth=9,incoming=kind==='counter'||kind==='reset'?'drive':'dink',target){
 const e=make(slots);for(let i=0;i<4;i++)e.input(i,{x:0,y:0,assist:false});
 e.shot(0,{kind:'serveLob',power:.55});
 for(let i=1;i<3;i++){const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=0;p.y=p.team===0?9:-9;Object.assign(s.ball,{x:p.x,y:p.y,z:3,bounces:1});e.shot(p.id,{kind:'drop',power:.5});}
 const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=0;p.y=(p.team===0?1:-1)*depth;p.speed=0;
 Object.assign(s.ball,{x:0,y:p.y,z,vx:0,vy:(p.team===0?1:-1)*(incoming==='drive'?35:10),vz:0,g:32,bounces:kind==='roll'?0:1,kind:incoming,netPassed:true,age:.4});
 e.shot(p.id,{kind,power,aim:target?{x:0,y:-Math.sign(p.y)*target}:undefined});const b=e.state().ball;assert.equal(b.kind,kind);
 const crossing=-b.y/b.vy,net=b.z+b.vz*crossing-.5*b.g*crossing**2;
 assert.ok(net>=3,`${kind}: net ${net}`);assert.ok(Math.abs(b.y+b.vy*b.landT-b.landY)<1e-9);assert.ok(Math.abs(b.z+b.vz*b.landT-.5*b.g*b.landT**2)<1e-9);
 const speed=Math.hypot(b.vx,b.vy)*.8,flight=b.landT/.8;
 let bounced=false;for(let i=0;i<600;i++){e.step(1/120);if(e.state().ball?.bounces===1){bounced=true;assert.ok(Math.abs(e.state().ball.g-({dink:24,drop:26,reset:28,lob:32,drive:40,speedup:43,counter:42,roll:50,smash:44})[kind]/(['dink','drop','reset'].includes(kind)?1.30**2:1.25**2))<1e-9);break;}if(e.state().phase!=='rally')break;}assert.ok(bounced,kind+' did not land legally');return {speed,flight,net};
}
try{
 const cases=['dink','drop','reset','lob','roll','drive','speedup','counter','smash'];const results={};for(const k of cases)results[k]=trial(k,.55,k==='smash'?6:3,9,k==='smash'?'lob':undefined);
 console.table(results);
 assert.ok(results.speedup.speed>results.dink.speed*2.2);assert.ok(results.speedup.speed>results.roll.speed*1.2);assert.ok(results.counter.speed>results.dink.speed*2.2);assert.ok(results.smash.speed>results.speedup.speed);assert.ok(results.reset.speed<results.speedup.speed*.45);
 const low=trial('speedup',.2),high=trial('speedup',.95);assert.ok(high.speed>low.speed*1.2);assert.ok(high.flight<low.flight);
 for(const depth of [8,10,12])for(const z of [1.7,2.5,4])for(const power of [.2,.55,.95])trial('speedup',power,z,depth);
 console.log('PASS differentiated pace, charge, legal net clearance, predicted landing and actual first bounce, 27 speed-up combinations');
}finally{Math.random=oldRandom;}
