'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'queue-engine.cjs'),'utf8').trim(),html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert(html.includes(source),'Browser and server matchmaking implementations differ.');
const context=vm.createContext({});vm.runInContext(source,context);const browser=context.Dinkmaxxing,server=require('./queue-engine.cjs');
const normal=v=>JSON.parse(JSON.stringify(v));
for(const n of [4,8,12,17,24]){const players=Array.from({length:n},(_,i)=>({id:'p'+(i+1),name:'P'+i}));const matches=[];for(let j=0;j<6;j++){const a=server.lookAhead(players,matches),b=normal(browser.lookAhead(players,matches));assert.deepEqual(b,a);if(!a.next)break;matches.push({id:'m'+(j+1),status:'done',teams:a.next.teams,assigned:j*2+1,finished:j*2+2,winner:j%2});}}
console.log('PASS identical embedded engine and browser/server forecasts across five roster sizes');
