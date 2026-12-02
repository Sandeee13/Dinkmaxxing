'use strict';
const assert=require('node:assert/strict'), E=require('./queue-engine.cjs'),{fresh,mutate}=require('./queue-state.cjs');
const players=['Yuri','Lars','Charles','Fiona','Reign','Sandre','Cess','Bimb'].map((name,i)=>({name,id:'p'+(i+1)}));
const matches=[{id:'m9',court:1,assigned:9,finished:10,status:'done',winner:0,teams:[['p1','p2'],['p3','p4']]},{id:'m11',court:1,assigned:11,finished:12,status:'done',winner:0,teams:[['p5','p6'],['p7','p8']]}];
const s=E.model(players,matches);
assert.equal(E.resultRank(s,[[0,2],[1,3]]),-4);
assert.equal(E.resultRank(s,[[0,6],[1,7]]),-3);
assert.equal(E.resultRank(s,[[0,2],[4,6]]),-2);
assert.equal(E.resultRank(s,[[0,4],[2,6]]),0);
assert.equal(E.resultRank({...s,busy:new Set([1])},[[0,2],[1,3]]),0);
const r=E.pick(players,matches);assert(E.validLineup(players,matches,r.teams));assert.equal(E.resultRank(s,r.teams.map(t=>t.map(id=>s.ids.indexOf(id)))),-4);
// With one court and four players, a valid locked mixed split survives the result.
let q=mutate(fresh(),'add',{names:players.slice(0,4).map(p=>p.name)});q=mutate(q,'config',{courts:1});q=mutate(q,'start',{});
const previous=q.matches[0], locked=structuredClone(q.upNext.teams);q=mutate(q,'winner',{id:previous.id,side:0});assert.deepEqual(q.matches.at(-1).teams,locked);assert(previous.teams[0].every(id=>q.matches.at(-1).teams.some(t=>t.includes(id)&&!t.includes(previous.teams[0].find(p=>p!==id)))));
console.log('PASS previous winning/losing pair split, ordinary mixed fallback, busy result neutrality, actual scheduler preference, exact locked promotion');
