'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,id)=>({name:'P'+id,human:true}));
const original=Math.random;Math.random=()=>.5;
function setup(){const e=make(slots);for(let i=0;i<4;i++)e.input(i,{assist:false,x:0,y:0});e.shot(0,{kind:'servePower',power:.55});for(let i=0;i<2;i++){const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=0;p.y=p.team===0?9:-9;Object.assign(s.ball,{x:p.x,y:p.y,z:3,bounces:1});e.shot(p.id,{kind:'drop',power:.5});}return e;}
function scenario(k,incoming,z,bounces,power,offset=0){const e=setup(),s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=3;p.y=p.team===0?8.5:-8.5;p.speed=0;Object.assign(s.ball,{x:p.x+offset*(p.team===0?1:-1),y:p.y,z,vx:0,vy:(p.team===0?1:-1)*(incoming==='drive'?35:8),vz:0,g:32,bounces,kind:incoming,serve:false});e.shot(p.id,{kind:k,power});return {e,p,b:e.state().ball};}
try {
const dead=scenario('deadDink','dink',1.2,1,.34),agg=scenario('aggressiveDink','dink',1.2,1,.6),block=scenario('block','drive',2.8,0,.34),punch=scenario('punch','drive',2.8,0,.7),flick=scenario('flick','dink',2.0,0,.6);
for(const [name,x] of Object.entries({dead,agg,block,punch,flick})){assert.equal(x.b.kind,{dead:'deadDink',agg:'aggressiveDink',block:'block',punch:'punch',flick:'flick'}[name]);const t=-x.b.y/x.b.vy;assert.ok(x.b.z+x.b.vz*t-.5*x.b.g*t*t>=3,'net '+name);assert.ok(Math.abs(x.b.landY)<22);assert.equal(x.p.swingKind,x.b.kind);assert.ok(Number.isFinite(x.p.feedbackTiming));}
assert.ok(Math.abs(dead.b.landY)<Math.abs(agg.b.landY));assert.ok(Math.hypot(punch.b.vx,punch.b.vy)>2*Math.hypot(block.b.vx,block.b.vy));assert.ok(Math.hypot(flick.b.vx,flick.b.vy)>Math.hypot(agg.b.vx,agg.b.vy));
const chicken=scenario('counter','drive',3.8,0,.7,.9);assert.equal(chicken.p.feedbackLabel,'CHICKEN WING');const defend=scenario('block','drive',3.8,0,.35,.9);assert.notEqual(defend.p.feedbackLabel,'CHICKEN WING');assert.equal(scenario('deadDink','dink',1.2,1,.99).p.feedbackLabel,'POP-UP');
assert.equal(scenario('block','dink',2,1,.4).b.kind,'dink');assert.equal(scenario('punch','drive',2.8,1,.7).b.kind,'counter');
console.log('PASS five new shot profiles, net clearance, distinct speeds, chicken-wing penalty, overcharge, invalid-shot fallback');
// Observe the off-ball AI/assist approach from the baseline on a third-shot drive and drop.
for(const kind of ['drive','drop']){const e=setup(),s=e.state(),p=s.players[s.ball.from===0?2:0],mate=s.players[p.id^1];p.x=4;p.y=p.team===0?17:-17;mate.x=-4;mate.y=p.y;Object.assign(s.ball,{x:p.x,y:p.y,z:2.6,bounces:1,kind:'drop'});e.shot(p.id,{kind,power:.6,aim:{x:7,y:-Math.sign(p.y)*10}});e.input(mate.id,{assist:true,x:0,y:0});for(let i=0;i<100;i++)e.step(1/120);console.log('advance',kind,mate.y);assert.ok(Math.abs(mate.y)<16.7,'partner advances on '+kind);assert.ok(Math.abs(mate.y)>7,'partner remains outside kitchen');}
console.log('PASS third-shot approach and shake-and-bake partner advance');
}finally{Math.random=original;}
