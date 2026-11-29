'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,id)=>({name:'P'+id,human:true}));
function setup(kind='drive',z=3,bounces=1){const e=make(slots);e.shot(0,{kind:'servePower',power:.55});const s=e.state();for(const p of s.players)e.input(p.id,{x:0,y:0,assist:false});const p=s.players[2];p.x=0;p.y=-9;p.speed=0;Object.assign(s.ball,{x:0,y:-9,z,vx:0,vy:-35,vz:0,g:32,bounces,kind,from:0,last:0,netPassed:true,age:.4});return {e,p};}
const shots=['reset','counter','speedup','roll','smash'];
for(const k of shots){const {e,p}=setup(k==='roll'||k==='speedup'?'dink':'drive',k==='smash'?6:3);e.input(p.id,{prep:k,charge:.4});assert.equal(e.state().players[p.id].prepKind,k);e.shot(p.id,{kind:k,power:.4});const s=e.state();assert.equal(s.ball.kind,k);assert.equal(s.ball.last,p.id);assert.equal(s.players[p.id].swingKind,k);assert.equal(s.players[p.id].prepKind,null);assert.equal(s.eventKind,k);if(k==='roll')assert.ok(s.ball.spin>1);if(k==='reset')assert.ok(Math.abs(s.ball.landY)<7);}
const a=setup(),b=setup();a.e.shot(a.p.id,{kind:'reset',power:.25});b.e.shot(b.p.id,{kind:'reset',power:1});assert.equal(a.e.state().ball.resetPop,0);assert.equal(b.e.state().ball.resetPop,1);assert.ok(b.e.state().ball.landT>a.e.state().ball.landT);console.log('PASS tactical selection, server validation, swing and audio events, reset overcharge');
// AI telegraphs a committed shot, then performs it without reselecting.
const e=make(slots.map((p,i)=>({...p,human:i<2})));e.shot(0,{kind:'serveLob',power:.55});let cue=null,matched=false;
for(let j=0;j<1200;j++){const s=e.state();for(const p of s.players)if(p.team===1&&p.prepKind&&s.phase==='rally')cue={id:p.id,kind:p.prepKind};if(cue&&s.lastHitter===cue.id&&s.shotCount>=2){assert.equal(s.ball.kind,cue.kind);matched=true;break;}e.step(1/120);}assert.ok(matched,'AI telegraph must match the actual hit');console.log('PASS AI intent matches committed shot');
