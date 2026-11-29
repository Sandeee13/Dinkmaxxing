'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,i)=>({name:'P'+i,human:true}));
function point(a,b){const e=make(slots);for(let i=0;i<4;i++)e.input(i,{x:0,y:0,assist:false});const s=e.state();s.score[0]=a;s.score[1]=b;e.shot(0,{kind:'servePower',power:.55});Object.assign(e.state().ball,{x:0,y:-18,z:.001,vz:-2,vx:0,vy:0,bounces:1,netPassed:true});for(let i=0;i<160;i++){e.step(1/120);if(e.state().phase!=='rally')break;}return e.state();}
for(const [a,b,over] of [[6,0,false],[9,0,false],[10,0,true],[10,10,false],[11,10,true],[14,14,false]]){const s=point(a,b);assert.equal(s.score[0],a+1);assert.equal(s.phase==='over',over,`${a+1}-${b}`);}
console.log('PASS 11-point scoring, seven is not game over, win by two');
