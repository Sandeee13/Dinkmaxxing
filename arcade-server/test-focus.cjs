'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,id)=>({name:'P'+id,human:true}));
function setup(all=slots){const e=make(all);for(let i=0;i<4;i++)e.input(i,{assist:false,x:0,y:0});e.shot(0,{kind:'serveLob',power:.6});return e;}
const tick=e=>e.step(1/120);
let e=setup();for(let i=0;i<200;i++){tick(e);assert.equal(e.state().focusRate,1,'serve never triggers focus');}
function rally(e){for(let i=0;i<2;i++){const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=0;p.y=p.team===0?9:-9;Object.assign(s.ball,{x:p.x,y:p.y,z:3,bounces:1});e.shot(p.id,{kind:'drop',power:.5});}return e;}
function incoming(e){const s=e.state(),p=s.players[s.ball.from===0?2:0];p.x=2;p.y=p.team===0?9:-9;const dir=p.team===0?1:-1;Object.assign(s.ball,{x:2,y:dir*3,z:3.6,vx:0,vy:dir*19,vz:2,g:12,bounces:0,kind:'drive',serve:false,landX:2,landY:dir*18,netPassed:true,age:.2});s.players[p.id^1].x=-9;s.players[p.id^1].y=dir*20;return p;}
e=rally(setup());const p=incoming(e);let min=1,started=0,prev=1,active=0;for(let i=0;i<200;i++){tick(e);const s=e.state();if(s.focusActive)active++;if(s.focusRate<.999&&prev>=.999)started++;min=Math.min(min,s.focusRate);prev=s.focusRate;if(s.phase!=='rally')break;}
console.log({min,started,active});assert.ok(min<=.601&&min>=.599);assert.equal(started,1);assert.ok(active<=119);assert.equal(e.state().focusActive,false);console.log('PASS bounded focus on eligible incoming attack, once per flight, minimum rate',min,'active wall ms',Math.round(active/120*1000));
e=rally(setup());const receiver=incoming(e);for(let i=0;i<16;i++)tick(e);assert.ok(e.state().focusActive);const s=e.state();Object.assign(s.ball,{x:receiver.x,y:receiver.y,z:3,bounces:1});e.shot(receiver.id,{kind:'reset',power:.4});tick(e);assert.equal(e.state().focusActive,false);for(let i=0;i<30;i++)tick(e);assert.equal(e.state().focusRate,1);console.log('PASS focus ends at return and eases back to normal');
e=rally(setup());const target=incoming(e);e.disconnect(target.id);for(let i=0;i<12;i++){tick(e);assert.equal(e.state().focusRate,1);}console.log('PASS AI-only receiver does not trigger focus');
