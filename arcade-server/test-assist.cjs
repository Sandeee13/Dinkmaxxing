'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,i)=>({name:'P'+i,human:true}));
function setup(enabled){const e=make(slots);e.shot(0,{kind:'serveLob',power:.55,aim:{x:-8,y:-18}});for(let id=0;id<4;id++)e.input(id,{x:0,y:0,assist:enabled});return e;}
const old=Math.random;Math.random=()=>.5;
try{
 const e=setup(true),f=setup(false);let max=0;
 for(let i=0;i<120;i++){e.step(1/120);f.step(1/120);const a=e.state(),b=f.state();for(let j=0;j<4;j++){const p=a.players[j];max=Math.max(max,p.speed||0);assert.equal(p.x,b.players[j].x);assert.equal(p.y,b.players[j].y);}}
 assert.ok(max>2.8&&max<=5.52+1e-8,`assist speed ${max}`);assert.ok(Math.abs(max-5.52)<.01);console.log('PASS fixed assist even with old opt-out packet, max receiving speed',max);
 const g=setup(true),p=g.state().players[1],x=p.x;g.input(1,{x:1,y:0});for(let i=0;i<30;i++)g.step(1/120);assert.ok(p.x-x>2.4&&p.x-x<3.625);assert.ok(p.speed>17&&p.speed<=14.5/.8);console.log('PASS acceleration ramp with unchanged manual top speed');
 for(const [bounce,offset,allowed] of [[1,3.8,true],[1,4.2,false],[0,3.5,true],[0,3.9,false]]){const h=setup(true),s=h.state(),u=s.players[2];u.x=0;u.y=-12;Object.assign(s.ball,{x:0,y:-12,z:2,bounces:1});h.shot(2,{kind:'drive',power:.7});Object.assign(h.state().ball,{x:0,y:12,z:2,bounces:1});s.players[0].x=0;s.players[0].y=12;h.shot(0,{kind:'drive',power:.7});u.x=0;u.y=-12;Object.assign(h.state().ball,{x:offset,y:-12,z:2,bounces:bounce,serve:false});const n=h.state().shotCount;h.shot(2,{kind:'drop',power:.55});assert.equal(h.state().shotCount,n+(allowed?1:0),`${bounce}/${offset}`);}
 console.log('PASS human volley reach 3.7 ft and bounced reach 4.0 ft; out-of-reach attempts remain buffered');
}finally{Math.random=old;}
