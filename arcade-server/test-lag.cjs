'use strict';
const assert=require('node:assert/strict'),make=require('./engine.cjs');
const slots=Array.from({length:4},(_,i)=>({name:'P'+i,human:true}));
function setup(){const e=make(slots);for(let i=0;i<4;i++)e.input(i,{x:0,y:0,assist:false});e.shot(0,{kind:'serveLob',power:.55});for(let i=0;i<1500;i++){e.step(1/120);const s=e.state();if(s.phase==='rally'&&s.ball?.bounces===1&&s.ball.z>.3){const p=s.players.find(p=>p.team!==s.ball.from);p.x=s.ball.x;p.y=s.ball.y;for(let j=0;j<4;j++)e.step(1/120);return {e,id:p.id,view:e.state().clock,shotCount:e.state().shotCount,rallyId:e.state().rallyId};}}throw Error('No legal bounce');}
{
 const {e,id,view,shotCount,rallyId}=setup();const p=e.state().players[id];p.x=11.9;p.y=-1;for(let j=0;j<12;j++)e.step(1/120);const beforeX=p.x;e.shot(id,{kind:'drop',power:.55,viewClock:view,shotCount,rallyId},.24);assert.equal(e.state().shotCount,shotCount+1);assert.equal(e.state().ball.last,id);assert.equal(p.x,beforeX);console.log('PASS bounded historical contact, current position preserved');
}
{
 const {e,id,view,shotCount,rallyId}=setup();e.shot(id,{kind:'drop',power:.55,viewClock:view,shotCount,rallyId:rallyId-1},.24);assert.equal(e.state().shotCount,shotCount);e.shot(id,{kind:'drop',power:.55,viewClock:view,shotCount:shotCount-1,rallyId},.24);assert.equal(e.state().shotCount,shotCount);console.log('PASS stale rally and shot generation rejected');
}
{
 const {e,id,shotCount,rallyId}=setup();let found=false;for(let j=0;j<200;j++){const s=e.state();if(s.ball.bounces===2){assert.equal(s.phase,'rally');found=true;break;}const p=s.players[id];p.x=s.ball.x;p.y=s.ball.y;e.step(1/120);}assert.ok(found);const s=e.state();e.shot(id,{kind:'drop',power:.55,viewClock:s.clock-.045,shotCount,rallyId},.24);assert.equal(e.state().shotCount,shotCount+1);assert.equal(e.state().phase,'rally');console.log('PASS second-bounce grace accepts previously legal late return');
}
