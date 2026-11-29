'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,i)=>({name:'P'+(i+1),human:true}));
const e=make(slots);assert.equal(e.state().phase,'serve');assert.equal(e.state().humans.length,4);
e.shot(1,{kind:'servePower',power:.55});assert.equal(e.state().phase,'serve','Only the server may serve');
e.shot(0,{kind:'servePower',power:.55});assert.equal(e.state().phase,'rally');assert.equal(e.state().ball.kind,'servePower');
const start=e.state().players[1].x;e.input(1,{x:1,y:0,assist:false});for(let i=0;i<30;i++)e.step(1/120);assert.ok(e.state().players[1].x>start,'Human teammate moves');
e.disconnect(1);assert.equal(e.state().humans.length,3);assert.equal(e.state().players[1].name,'AI 2');
for(const kind of ['servePower','serveTop','serveSlice','serveLob']){const m=make(slots);m.shot(0,{kind,power:.55});assert.equal(m.state().ball.kind,kind);for(let i=0;i<1000;i++)m.step(1/120);assert.ok(m.state().eventSeq>1);}
const ai=make(slots.map((s,i)=>({...s,human:i===0||i===2})));assert.deepEqual(ai.state().humans,[0,2]);
for(let i=0;i<12000;i++){const s=ai.state();if(s.phase==='serve'&&s.humans.includes(s.serverId))ai.shot(s.serverId,{kind:'serveTop',power:.55});if(s.phase==='rally'&&i%30===0){for(const id of s.humans)ai.shot(id,{kind:'drop',power:.5});}ai.step(1/120);if(s.phase==='over')break;}assert.ok(ai.state().eventSeq>5);for(const p of ai.state().players)assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
console.log('PASS: server-only serving, human movement, four serve profiles, mixed simulation and disconnect-to-AI');
