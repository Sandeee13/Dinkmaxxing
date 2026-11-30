'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,i)=>({name:'P'+i,human:true}));
function setup(){const e=make(slots);for(let i=0;i<4;i++)e.input(i,{x:0,y:0,assist:false});e.shot(0,{kind:'servePower',power:.55});return e;}
function end(e,reason,winner){for(let i=0;i<200&&e.state().phase==='rally';i++)e.step(1/120);const s=e.state();assert.equal(s.phase,'point');assert.equal(s.eventKind,'fault');assert.deepEqual(s.pointResult,{winner,reason});assert.equal(s.toast,reason);assert.ok(s.status.startsWith(reason));const seq=s.eventSeq;for(let i=0;i<400&&e.state().phase!=='serve';i++)e.step(1/120);assert.equal(e.state().pointResult,null);assert.equal(e.state().eventSeq,seq);}
let e=setup();Object.assign(e.state().ball,{x:0,y:.02,z:.8,vx:0,vy:-12,vz:0,g:32,ax:0,netPassed:false});end(e,'Net fault',1);
e=setup();Object.assign(e.state().ball,{x:11.5,y:-12,z:.001,vx:0,vy:0,vz:-2,netPassed:true});end(e,'Out',1);
e=setup();Object.assign(e.state().ball,{x:3,y:-4,z:.001,vx:0,vy:0,vz:-2,netPassed:true});end(e,'Service fault',1);
e=setup();Object.assign(e.state().ball,{x:0,y:-18,z:.001,vx:0,vy:0,vz:-2,bounces:1,netPassed:true});end(e,'Double bounce',0);
console.log('PASS exact authoritative fault reasons, winner and single fault event; clears at next serve');
