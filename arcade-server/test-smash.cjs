'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'engine.cjs'),'utf8'),html=fs.readFileSync(path.join(__dirname,'../arcade.html'),'utf8');
const between=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const parts=[['const shotProfiles={',"$('mode')"],['function paddleFace(','function trajectory('],['function predict(','function receiver('],['function rebound(','function intercept(']];
const c=vm.createContext({Math,NET:3,K:7,X:10,Y:22,players:[{lane:1}],ball:null,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),sign:t=>t===0?1:-1,safeApproach:()=>false});
vm.runInContext(parts.map(([a,b])=>between(s,a,b)).join('\n')+'\nthis.api={solveFlight,predict,rebound,bounceTime};',c);
const {solveFlight,predict,rebound,bounceTime}=c.api;let cases=0,maxChest=0,maxStandard=0,maxRebound=0;
for(const team of [0,1])for(const depth of [2,4,7.2,9,14,20])for(const z of [5.1,6,7,8.3])for(const targetDepth of [8,11.5,14,20])for(const power of [.35,.65,.95]){
 const dir=team===0?1:-1,p={x:0,y:dir*depth,team,lane:1,speed:0};c.ball={x:0,y:p.y,z};const target={x:4,y:-dir*targetDepth};const b=solveFlight(p,target,'smash',.9,power),net=predict(b,-b.y/b.vy),land=predict(b,b.landT),rb=rebound(b,land);
 assert.ok(net.z>=3.045-1e-8,'net clearance');assert.ok(Math.hypot(land.x-target.x,land.y-target.y,land.z)<1e-7,'landing');
 // Typical receiving players are behind the non-volley line. Test every point of incoming flight from there to landing.
 for(let d=7;d<targetDepth;d+=.25){const q=predict(b,(-dir*d-b.y)/b.vy);maxChest=Math.max(maxChest,q.z);if(targetDepth<=14)maxStandard=Math.max(maxStandard,q.z);if(targetDepth<=14)assert.ok(q.z<=4.4,`incoming height ${q.z} from ${depth}, ${z} to ${targetDepth} at ${d}`);}
 const height=rb.vz**2/(2*rb.g);maxRebound=Math.max(maxRebound,height);assert.ok(height<=1.65+1e-9);assert.ok(2*Math.sqrt(rb.vz**2-2*rb.g*.12)/rb.g/.8>.26,'playable rebound');cases++;
}
assert.ok(!/prepareAmbience|ambientSource|ambientGain/.test(html));assert.ok(html.includes('Footwork sounds')&&html.includes('musicPrepare()')&&html.includes('courtNoise('));
console.log('PASS',cases,'smash trajectories; maximum sampled receiving height',maxChest.toFixed(2),'ft; standard target max',maxStandard.toFixed(2),'ft; max rebound',maxRebound.toFixed(2),'ft; no ambience generator');
