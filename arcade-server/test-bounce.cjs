'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,i)=>({name:'P'+i,human:true}));
const profiles={dink:[24,.18,.15],drop:[26,.17,.15],reset:[28,.13,.11],drive:[40,.41,.86],speedup:[43,.34,.78],counter:[42,.42,.82],roll:[50,.46,.64],smash:[44,.40,.86],lob:[32,.48,.48],servePower:[39,.39,.83],serveTop:[45,.56,.83],serveSlice:[32,.27,.49],serveLob:[32,.58,.45]};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function setup(kind){const e=make(slots);for(let i=0;i<4;i++)e.input(i,{x:0,y:0,assist:false});e.shot(0,{kind:kind.startsWith('serve')?kind:'serveLob',power:.55});if(kind.startsWith('serve'))return e;
 for(let i=0;i<2;i++){const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=0;p.y=p.team===0?9:-9;Object.assign(s.ball,{x:p.x,y:p.y,z:3,bounces:1});e.shot(p.id,{kind:'drop',power:.5});}
 const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=0;p.y=p.team===0?9:-9;p.speed=0;Object.assign(s.ball,{x:0,y:p.y,z:kind==='smash'?6:3,vx:0,vy:Math.sign(p.y)*(kind==='counter'||kind==='reset'?35:10),vz:0,g:32,bounces:kind==='roll'?0:1,kind:kind==='reset'||kind==='counter'?'drive':kind==='smash'?'lob':'dink',netPassed:true,age:.4});e.shot(p.id,{kind,power:.55});assert.equal(e.state().ball.kind,kind);return e;}
function oldRebound(b){const [g,bounce,carry]=profiles[b.kind],spin=b.spin||0,soft=['dink','drop','reset'].includes(b.kind),lo=soft?(b.kind==='reset'?2.15+4*(b.resetPop||0):2.65):3.8,hi=['lob','serveLob'].includes(b.kind)?14:11;const vz=clamp(Math.abs(b.vz-b.g*b.landT)*bounce*(1-spin*.08),lo,hi);return {vz,g,carry:clamp((carry+(b.kind==='reset'?.22*(b.resetPop||0):0))*(1+spin*.10),.12,.95)};}
function usableTime(vz,g){return 2*Math.sqrt(Math.max(0,vz*vz-2*g*.12))/g/.8;}
const oldRandom=Math.random;Math.random=()=>.5;
try {const results={};for(const kind of Object.keys(profiles)){
 const e=setup(kind),initial={...e.state().ball},old=oldRebound(initial),original=usableTime(old.vz,old.g),originalTime=2*old.vz/old.g;
 // First actual bounce; no human or AI takes a shot before it.
 let b;for(let i=0;i<1000;i++){e.step(1/120);const s=e.state();if(s.ball?.bounces===1){b=s.ball;break;}}assert.ok(b,kind+' lands');assert.equal(e.state().eventKind,'bounce1');
 // Recover the bounce's initial vertical speed despite the remainder of the simulation tick.
 const vz=Math.sqrt(b.vz*b.vz+2*b.g*b.z),extended=usableTime(vz,b.g),extendedTime=2*vz/b.g;
 assert.ok(extended>=original*1.249,kind+' return window extended');assert.ok(vz*vz/(2*b.g)>=(['dink','drop','reset'].includes(kind)?.60:.85)-1e-8,kind+' playable rebound height');
 assert.ok(Math.abs(Math.abs(initial.vy)*old.carry*originalTime-Math.abs(b.vy)*extendedTime)<1e-7,kind+' horizontal carry preserved');
 // Test a real shot at the midpoint of the rebound, within reach and after the required bounce.
 const count=e.state().shotCount,p=e.state().players.find(p=>p.team!==b.from);for(let i=0;i<Math.floor(extendedTime/2/.8*120);i++)e.step(1/120);const s=e.state();assert.equal(s.ball.bounces,1);p.x=s.ball.x;p.y=s.ball.y;e.shot(p.id,{kind:'drop',power:.55});assert.equal(e.state().shotCount,count+1,kind+' accepts post-bounce return');
 results[kind]={oldWindowMs:Math.round(original*1000),newWindowMs:Math.round(extended*1000)};
 }console.table(results);console.log('PASS all 13 shot types: longer legal-height return window, carry distance preserved, first-bounce event, real post-bounce return');
}finally{Math.random=oldRandom;}
