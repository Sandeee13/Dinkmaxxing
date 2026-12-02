'use strict';
const assert=require('node:assert/strict'), E=require('./queue-engine.cjs'),{fresh,mutate}=require('./queue-state.cjs');
const players=Array.from({length:16},(_,i)=>({id:'p'+(i+1),name:'P'+(i+1)}));
const matches=Array.from({length:4},(_,i)=>({id:'m'+(i+1),assigned:2*i+1,finished:2*i+2,status:'done',winner:0,teams:[[players[i*2].id,players[15-i*2].id],[players[i*2+1].id,players[14-i*2].id]]}));
const initial=E.model(players,matches),first=E.pick(players,matches);assert.equal(first.group,'mixed');assert.equal(first.restRepeats,0);assert(E.validLineup(players,matches,first.teams));const indices=first.teams.map(t=>t.map(id=>initial.ids.indexOf(id)));assert.equal(E.resultRank(initial,indices),-2);assert(indices.every(t=>t.map(i=>initial.result[i]).sort().join('')==='LW'));
// Test ranking in isolation: mixed teams first, same-result quartets second,
// W+W versus L+L and unknown outcomes receive no preference.
const fixture={result:['W','W','L','L','W','W','L','L',null],busy:new Set()};
assert.equal(E.resultRank(fixture,[[0,2],[1,3]]),-2);
assert.equal(E.resultRank(fixture,[[0,1],[4,5]]),-1);
assert.equal(E.resultRank(fixture,[[2,3],[6,7]]),-1);
assert.equal(E.resultRank(fixture,[[0,1],[2,3]]),0);
assert.equal(E.resultRank(fixture,[[0,2],[1,8]]),0);
fixture.busy.add(0);assert.equal(E.resultRank(fixture,[[0,2],[1,3]]),0);
// Restrict attendance to winners or losers to exercise the actual fallback.
for(const r of ['W','L']){const activePlayers=players.map((p,i)=>({...p,attendance:initial.result[i]===r?'active':'break'}));const pick=E.pick(activePlayers,matches);assert.equal(pick.group,r);assert(E.validLineup(activePlayers,matches,pick.teams));}
let total=0;for(const n of [8,12,16]){
 let s=mutate(fresh(),'add',{names:Array.from({length:n},(_,i)=>'P'+i)});s=mutate(s,'config',{courts:1});s=mutate(s,'start',{});
 const cycle=n*(n-1)/4;
 for(let k=1;k<cycle*2;k++){const old=s.upNext.teams,active=s.matches.find(m=>m.status==='active'),before=s.matches.length;s=mutate(s,'winner',{id:active.id,side:k%2});assert.equal(s.matches.length,before+1);assert.deepEqual(s.matches.at(-1).teams,old);const m=E.model(s.players,s.matches);assert(Math.max(...m.counts)-Math.min(...m.counts)<=1);if(s.matches.length%cycle===0)assert(m.seen.every((r,i)=>r.every((v,j)=>i===j||v===s.matches.length/cycle)),'every pair appears exactly once per full cycle');total++;}
}
console.log('PASS mixed-team priority, winner/loser-only fallback, unknown outcomes, exact locked promotion, two full partnership cycles per roster; '+total+' assignments');
