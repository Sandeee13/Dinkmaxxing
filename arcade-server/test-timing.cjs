'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,id)=>({name:'P'+id,human:true}));
function setup(){const e=make(slots);for(let i=0;i<4;i++)e.input(i,{assist:false,x:0,y:0});e.shot(0,{kind:'servePower',power:.55});for(let i=0;i<2;i++){const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=0;p.y=p.team===0?9:-9;Object.assign(s.ball,{x:p.x,y:p.y,z:3,bounces:1});e.shot(p.id,{kind:'drop',power:.5});}return e;}
function incoming(e,z=2.5,kind='drive',depth=9,offset=0){const s=e.state(),p=s.players[s.ball.from===0?2:0],dir=p.team===0?1:-1;p.x=2;p.y=dir*depth;p.speed=0;Object.assign(s.ball,{x:2,y:dir*(depth-offset),z,vx:0,vy:dir*19,vz:1,g:12,bounces:0,kind,serve:false,landX:2,landY:dir*18,netPassed:true,age:.2});s.players[p.id^1].x=-9;s.players[p.id^1].y=dir*20;return p;}
const old=Math.random;Math.random=()=>.5;
try{
 function reset(raw){const e=setup(),p=incoming(e,2.5);e.shot(p.id,{kind:'reset',power:raw});return {b:e.state().ball,p};}
 const low=reset(.48),high=reset(.94),over=reset(.99);assert.equal(high.b.resetPop,0);assert.equal(high.b.vy,low.b.vy);assert.equal(high.p.feedbackPower,.94);assert.notEqual(high.p.feedbackLabel,'POP-UP');assert.ok(over.b.resetPop>.1);assert.equal(over.p.feedbackLabel,'POP-UP');console.log('PASS safe reset power remains soft through green range; overcharge still produces pop-up');
 const e=setup(),p=incoming(e,3.6,'drive',18,18);e.step(1/120);assert.equal(e.state().focusActive,false,'focus must not trigger on distant return');
 const s=e.state();Object.assign(s.ball,{x:p.x,y:p.y-Math.sign(p.y)*4,z:3.3,vz:1,vy:Math.sign(p.y)*19,age:.4});for(let i=0;i<9;i++)e.step(1/120);assert.equal(e.state().focusActive,true,'focus begins shortly before contact');console.log('PASS delayed focus trigger, then activation in charge window');
 const ai=setup(),a=incoming(ai,2.8,"drive",9,5);ai.disconnect(a.id);ai.state().ball.age=.02;const n=ai.state().shotCount;ai.step(1/120);assert.equal(ai.state().shotCount,n,'AI cannot instantly attack');assert.ok(a.prepKind);for(let i=0;i<90;i++){ai.step(1/120);if(ai.state().shotCount>n)break;}assert.ok(ai.state().shotCount>n,'AI eventually returns reachable ball');console.log('PASS AI reads contact, prepares and waits for reaction time before returning');
}finally{Math.random=old;}
