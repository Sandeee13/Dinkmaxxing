'use strict';
const assert=require('node:assert/strict'),E=require('./queue-engine.cjs'),{fresh,mutate,importState}=require('./queue-state.cjs');
let assignments=0,checks=0,full=0,maxGap=0,maxMs=0,seed=171;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function verify(s){const m=E.model(s.players,s.matches),counts=m.counts;const gap=Math.max(...counts)-Math.min(...counts);maxGap=Math.max(maxGap,gap);assert(gap<=1);assert(s.upNext&&E.validLineup(s.players,s.matches,s.upNext.teams));assert.equal(s.plan.length,2);let history=structuredClone(s.matches),seq=s.seq;for(const f of [s.upNext,...s.plan]){assert(E.validLineup(s.players,history,f.teams),'invalid forecast');history.push({id:'m'+(++seq),assigned:seq,teams:f.teams,status:'active'});checks++;}}
for(let n=4;n<=24;n++)for(const courts of [1,3]){
 let s=mutate(fresh(),'add',{names:Array.from({length:n},(_,i)=>'P'+i)});s=mutate(s,'config',{courts});s=mutate(s,'start',{});verify(s);assignments+=s.matches.length;
 const horizon=Math.max(16,Math.ceil(n*(n-1)/4)*2+5);let reached=false;
 for(let i=0;i<horizon;i++){
  const active=s.matches.filter(m=>m.status==='active');assert(active.length,'deadlock '+n);const old=s.upNext.teams,oldlen=s.matches.length,t=performance.now();s=mutate(s,'winner',{id:active[Math.floor(rand()*active.length)].id,side:rand()<.5?0:1});maxMs=Math.max(maxMs,performance.now()-t);if(s.matches.length>oldlen){assert.deepEqual(s.matches[oldlen].teams,old);assignments+=s.matches.length-oldlen;}
  verify(s);if(E.model(s.players,s.matches).degree.every(d=>d===n-1)){reached=true;break;}
 }
 if(n%4===0){assert(reached,'circle coverage '+n);assert(E.model(s.players,s.matches.slice(0,n*(n-1)/4)).degree.every(d=>d===n-1));}if(reached)full++;console.log(n,courts,s.matches.length,reached?'full':'partial');
}
let s=mutate(fresh(),'add',{names:Array.from({length:12},(_,i)=>'P'+i)});s=mutate(s,'start',{});let old=structuredClone(s);old.plan=[];assert.deepEqual(importState(old).plan,s.plan);const target=s.upNext.teams.flat()[0];s=mutate(s,'attendance',{id:target,status:'break'});assert(![s.upNext,...s.plan].filter(Boolean).some(m=>m.teams.flat().includes(target)));s=mutate(s,'attendance',{id:target,status:'active'});assert(s.upNext);console.log({assignments,checks,full,maxGap,maxMutationMs:Math.round(maxMs)});
