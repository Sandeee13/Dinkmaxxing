'use strict';
const assert=require('node:assert/strict'), E=require('./queue-engine.cjs'),{fresh,mutate}=require('./queue-state.cjs');
const players=Array.from({length:16},(_,i)=>({id:'p'+(i+1),name:'P'+(i+1)}));
const matches=Array.from({length:4},(_,i)=>({id:'m'+(i+1),assigned:2*i+1,finished:2*i+2,status:'done',winner:0,teams:[[players[i*2].id,players[15-i*2].id],[players[i*2+1].id,players[14-i*2].id]]}));
const first=E.pick(players,matches);assert.equal(first.group,'W');assert.equal(first.restRepeats,0);assert(E.validLineup(players,matches,first.teams));const inverse=E.pick(players,matches.map(m=>({...m,winner:1})));assert.equal(inverse.group,'L');assert.deepEqual(inverse.teams,first.teams);
let total=0;for(const n of [8,12,16]){
 let s=mutate(fresh(),'add',{names:Array.from({length:n},(_,i)=>'P'+i)});s=mutate(s,'config',{courts:1});s=mutate(s,'start',{});
 const cycle=n*(n-1)/4;
 for(let k=1;k<cycle*2;k++){const old=s.upNext.teams,active=s.matches.find(m=>m.status==='active'),before=s.matches.length;s=mutate(s,'winner',{id:active.id,side:k%2});assert.equal(s.matches.length,before+1);assert.deepEqual(s.matches.at(-1).teams,old);const m=E.model(s.players,s.matches);assert(Math.max(...m.counts)-Math.min(...m.counts)<=1);if(s.matches.length%cycle===0)assert(m.seen.every((r,i)=>r.every((v,j)=>i===j||v===s.matches.length/cycle)),'every pair appears exactly once per full cycle');total++;}
}
console.log('PASS winner-only and loser-only choice with zero rest repeats, exact locked promotion, two full partnership cycles per roster; '+total+' assignments');
