/* Dinkmaxxing matchmaking engine. No dependencies. */
(function(root){
'use strict';
const key=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;
function model(players, matches){
 const ids=players.map(p=>p.id), n=ids.length, ix=new Map(ids.map((id,i)=>[id,i]));
 const counts=Array(n).fill(0), seen=Array.from({length:n},()=>Array(n).fill(0)), degree=Array(n).fill(0), result=Array(n).fill(null), last=Array(n).fill(-1), busy=new Set();
 for(const m of matches){
  const t=m.teams.map(team=>team.map(id=>ix.get(id)));
  for(const team of t){const [a,b]=team; if(!seen[a][b]){degree[a]++;degree[b]++;}seen[a][b]++;seen[b][a]++;for(const i of team){counts[i]++;if(m.status==='active')busy.add(i);}}
  if(m.status==='done')for(let side=0;side<2;side++)for(const i of t[side]){const order=m.finished||0;if(order>=last[i]){last[i]=order;result[i]=side===m.winner?'W':'L';}}
 }
 return {ids,n,counts,seen,degree,result,last,busy};
}
function eligible(s,a,b){return s.seen[a][b]===0||(s.degree[a]===s.n-1&&s.degree[b]===s.n-1);}
function apply(s,m,delta){for(const [a,b] of m){if(delta===1&&s.seen[a][b]===0){s.degree[a]++;s.degree[b]++;}s.seen[a][b]+=delta;s.seen[b][a]+=delta;if(delta===-1&&s.seen[a][b]===0){s.degree[a]--;s.degree[b]--;}s.counts[a]+=delta;s.counts[b]+=delta;}}
function valid(s,m,target,available){const flat=m.flat();if(flat.length!==4||new Set(flat).size!==4||flat.some(i=>i<0||i>=s.n||s.counts[i]>=target||(available&&!available.has(i))))return false;if(m.some(([a,b])=>!eligible(s,a,b)))return false;const low=Math.min(...s.counts); // Only the lowest count and next count may exist after assignment.
 const minAfter=s.counts.every((c,i)=>c>low||flat.includes(i))?low+1:low;
 return flat.every(i=>s.counts[i]+1<=minAfter+1);
}
function candidates(s,target,available,random=false,limit=Infinity){
 const ids=(available?[...available]:Array.from({length:s.n},(_,i)=>i)).filter(i=>s.counts[i]<target);
 const low=Math.min(...s.counts), globalLow=s.counts.filter(c=>c===low).length;
 // If four or more players are on the minimum, only they may be scheduled.
 // If fewer, every minimum player must join before a higher-count player advances.
 const lows=ids.filter(i=>s.counts[i]===low), highs=ids.filter(i=>s.counts[i]===low+1);
 if(globalLow>=4&&lows.length<4)return [];
 if(globalLow<4&&lows.length!==globalLow)return [];
 const pool=globalLow>=4?lows:lows.concat(highs); if(pool.length<4)return [];
 const out=[], waitScale=Math.max(1,...s.last)+1;
 const pairings=[[0,1,2,3],[0,2,1,3],[0,3,1,2]];
 for(let a=0;a<pool.length-3;a++)for(let b=a+1;b<pool.length-2;b++)for(let c=b+1;c<pool.length-1;c++)for(let d=c+1;d<pool.length;d++){
  const p=[pool[a],pool[b],pool[c],pool[d]];
  if(globalLow<4&&p.filter(i=>s.counts[i]===low).length!==globalLow)continue;
  const r=p.map(i=>s.result[i]);const w=r.filter(x=>x==='W').length,l=r.filter(x=>x==='L').length;
  const same=(w===4||l===4)?1:0, mix=w*l;
  for(const [i,j,k,h] of pairings){const m=[[p[i],p[j]],[p[k],p[h]]];if(m.some(([x,y])=>!eligible(s,x,y)))continue;
   const repeats=m.reduce((v,[x,y])=>v+s.seen[x][y],0);
   const teamBalance=Math.abs(m[0].filter(x=>s.result[x]==='W').length-m[1].filter(x=>s.result[x]==='W').length);
   const partnerPressure=m.reduce((v,[x,y])=>v+s.degree[x]+s.degree[y],0);
   const wait=p.reduce((v,i)=>v+s.last[i],0);
   const score=random?(-repeats*20+partnerPressure*.18+Math.random()*12):(same*1000-mix*35-Math.log1p(repeats)*12-teamBalance*3-wait/waitScale);
   out.push({m,score});
  }
 }
 out.sort((a,b)=>b.score-a.score);return out.slice(0,limit).map(x=>x.m);
}
function remaining(s,target){return s.counts.reduce((v,c)=>v+target-c,0)/4;}
function plan(s,target,{attempts=12,budget=180}={}){
 const until=Date.now()+budget;const need=remaining(s,target);if(!Number.isInteger(need)||need<0)return null;if(!need)return [];
 // Randomized greedy construction with bounded backtracking near dead ends.
 let visits=0;
 function dfs(path){if(path.length===need)return path.map(m=>m.map(t=>[...t]));if(Date.now()>until||++visits>1400)return null;
  const options=candidates(s,target,null,true,path.length>=need-7?12:3);
  for(const m of options){apply(s,m,1);path.push(m);const found=dfs(path);path.pop();apply(s,m,-1);if(found)return found;if(Date.now()>until)return null;}
  return null;
 }
 for(let a=0;a<attempts&&Date.now()<until;a++){visits=0;const found=dfs([]);if(found)return found;}
 return null;
}
function validatePlan(s,target,ms){if(!Array.isArray(ms)||ms.length!==remaining(s,target))return false;const done=[];let ok=true;for(const m of ms){if(!valid(s,m,target)){ok=false;break;}apply(s,m,1);done.push(m);}for(let i=done.length-1;i>=0;i--)apply(s,done[i],-1);return ok;}
function recommend(players,matches,target,witness){const s=model(players,matches),available=new Set(s.ids.map((_,i)=>i).filter(i=>!s.busy.has(i)));
 const decode=ms=>ms.map(m=>m.map(t=>t.map(id=>s.ids.indexOf(id))));const encode=ms=>ms.map(m=>m.map(t=>t.map(i=>s.ids[i])));
 let fallback=decode(witness||[]);if(!validatePlan(s,target,fallback))fallback=plan(s,target,{budget:450});
 if(!fallback)return {error:'No verified remaining schedule. Try undoing the latest match or starting a new session.'};
 if(!fallback.length)return {error:'All scheduled games have been assigned.'};
 const options=candidates(s,target,available,false,32);if(!options.length)return {error:'Waiting for players to finish their current games.'};
 const finish=(m,tail)=>{
  const rs=m.flat().map(i=>s.result[i]);const homogeneous=rs.every(r=>r==='W')||rs.every(r=>r==='L'), neutral=rs.every(r=>r===null);
  // Give unfinished games a chance to produce enough winners/losers for the next match.
  const busyEligible=[...s.busy].filter(i=>s.counts[i]<target);
  if(!homogeneous&&!neutral&&busyEligible.length){
   const low=Math.min(...s.counts), lowCount=s.counts.filter(c=>c===low).length;
   const eligibleCount=i=>s.counts[i]<target&&(lowCount>=4?s.counts[i]===low:s.counts[i]<=low+1);
   const pool=[...available].filter(eligibleCount), future=busyEligible.filter(eligibleCount);
   if(future.length&&['W','L'].some(r=>pool.filter(i=>s.result[i]===r).length+future.length>=4))return {error:'Waiting for current results so winners and losers can be matched separately.'};
  }
  return {teams:encode([m])[0],plan:encode(tail)};
 };
 const sameMatch=(a,b)=>a.map(t=>key(...t)).sort().join('|')===b.map(t=>key(...t)).sort().join('|');
 const start=Date.now();
 for(const m of options){const idx=fallback.findIndex(p=>sameMatch(p,m));if(idx>=0){const tail=fallback.filter((_,i)=>i!==idx);apply(s,m,1);const ok=validatePlan(s,target,tail);apply(s,m,-1);if(ok)return finish(m,tail);}
  if(Date.now()-start<320){apply(s,m,1);const tail=plan(s,target,{attempts:3,budget:Math.max(15,Math.min(80,320-(Date.now()-start)))});apply(s,m,-1);if(tail)return finish(m,tail);}
 }
 // Existing witness is guaranteed valid; wait rather than violate hard rules.
 if(valid(s,fallback[0],target,available))return finish(fallback[0],fallback.slice(1));
 return {error:'Waiting for a valid match that preserves equal games and partner rotation.'};
}
function initialize(players,target){const s=model(players,[]);const p=plan(s,target,{attempts:30,budget:2500});return p?p.map(m=>m.map(t=>t.map(i=>s.ids[i]))):null;}
function rotationTarget(n){let t=n-1;while(n*t%4)t++;return t;}
function continuous(players,matches,witness){
 const s=model(players,matches),available=new Set(s.ids.map((_,i)=>i).filter(i=>!s.busy.has(i)));
 if(s.degree.every(d=>d===s.n-1)){
  const options=candidates(s,Infinity,available,false,1);
  return options.length?{teams:options[0].map(t=>t.map(i=>s.ids[i])),plan:[]}:{error:'Waiting for available players to keep game counts balanced.'};
 }
 const target=rotationTarget(s.n);
 if(s.n<=12)return recommend(players,matches,target,witness);
 // Larger rosters: preserve the verified rotation and choose its best eligible match.
 // This avoids repeatedly rebuilding a hundreds-match plan on mobile devices.
 const decode=ms=>ms.map(m=>m.map(t=>t.map(id=>s.ids.indexOf(id))));
 const encode=ms=>ms.map(m=>m.map(t=>t.map(i=>s.ids[i])));
 let path=decode(witness||[]);if(!validatePlan(s,target,path))path=plan(s,target,{attempts:30,budget:2500});
 if(!path)return {error:'No verified remaining schedule. Start a new session if this persists.'};
 const choices=path.map((m,i)=>({m,i})).filter(({m})=>valid(s,m,target,available));
 const score=m=>{const rs=m.flat().map(i=>s.result[i]);const w=rs.filter(r=>r==='W').length,l=rs.filter(r=>r==='L').length;return (w===4||l===4?1000:0)-w*l*35-m.flat().reduce((v,i)=>v+s.last[i],0)/(Math.max(1,...s.last)+1);};
 choices.sort((a,b)=>score(b.m)-score(a.m));
 for(const {m,i} of choices){const tail=path.filter((_,j)=>i!==j);apply(s,m,1);const ok=validatePlan(s,target,tail);apply(s,m,-1);if(ok)return {teams:encode([m])[0],plan:encode(tail)};}
 return {error:'Waiting for a valid match that preserves partner rotation.'};
}
const api={model,valid,apply,eligible,candidates,plan,validatePlan,recommend,initialize,rotationTarget,continuous};if(typeof module!=='undefined')module.exports=api;else root.Dinkmaxxing=api;
})(typeof globalThis!=='undefined'?globalThis:this);
