/* Dinkmaxxing matchmaking engine. No dependencies. */
(function(root){
'use strict';
const key=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;
function model(players, matches){
 const ids=players.map(p=>p.id), n=ids.length, ix=new Map(ids.map((id,i)=>[id,i]));
 const counts=Array(n).fill(0), seen=Array.from({length:n},()=>Array(n).fill(0)), opponents=Array.from({length:n},()=>Array(n).fill(0)), degree=Array(n).fill(0), result=Array(n).fill(null), last=Array(n).fill(-1), recent=Array(n).fill(null), lastGroup=Array(n).fill(null), busy=new Set();
 for(const m of matches){
  const t=m.teams.map(team=>team.map(id=>ix.get(id)));
  for(const team of t){const [a,b]=team; recent[a]=b;recent[b]=a; if(!seen[a][b]){degree[a]++;degree[b]++;}seen[a][b]++;seen[b][a]++;for(const i of team){counts[i]++;if(m.status==='active')busy.add(i);}}
  for(const i of t.flat())lastGroup[i]=t.flat().filter(j=>j!==i);
  for(const a of t[0])for(const b of t[1]){opponents[a][b]++;opponents[b][a]++;}
  if(m.status==='done')for(let side=0;side<2;side++)for(const i of t[side]){const order=m.finished||0;if(order>=last[i]){last[i]=order;result[i]=side===m.winner?'W':'L';}}
 }
 const rests=players.map(p=>Math.max(0,Number(p.restStreak)||0));
 // A rest opportunity is an assignment that starts AFTER a player's last match ends.
 const latestStart=matches.reduce((v,m)=>Math.max(v,Number(m.assigned)||Number(String(m.id||'').replace(/^m/,''))||0),-1);
 const cooling=last.map(t=>t>=0&&t>=latestStart);
 return {ids,n,counts,seen,opponents,degree,result,last,recent,lastGroup,busy,rests,cooling};
}
// A player may never partner with either player's most recent teammate.
function differentPartners(s,a,b){return s.recent[a]!==b&&s.recent[b]!==a;}
const pairings=[[0,1,2,3],[0,2,1,3],[0,3,1,2]];
function quartets(pool,visit){for(let a=0;a<pool.length-3;a++)for(let b=a+1;b<pool.length-2;b++)for(let c=b+1;c<pool.length-1;c++)for(let d=c+1;d<pool.length;d++){const p=[pool[a],pool[b],pool[c],pool[d]];if(visit(p))return true;}return false;}
function teamsFor(s,p){return pairings.map(([a,b,c,d])=>[[p[a],p[b]],[p[c],p[d]]]).filter(m=>m.every(([a,b])=>differentPartners(s,a,b)));}
function group(s,p){if(p.some(i=>s.busy.has(i)))return 'mixed';const r=s.result[p[0]];return p.every(i=>s.result[i]===r)?(r||'new'):'mixed';}
// Prefer splitting the actual previous winning pair across two mixed teams.
// If possible, split the losing pair from that same match too. Other result patterns are neutral.
// A busy player's next result is unknown, even if they have older results.
function resultRank(s,m){
 const p=m.flat();if(p.some(i=>s.busy.has(i)||!['W','L'].includes(s.result[i])))return 0;
 if(m.every(t=>t.some(i=>s.result[i]==='W')&&t.some(i=>s.result[i]==='L'))){
  const [w1,w2]=m.map(t=>t.find(i=>s.result[i]==='W'));
  const [l1,l2]=m.map(t=>t.find(i=>s.result[i]==='L'));
  // Only use the most recent teammates of both players, never a stale win.
  if(s.recent?.[w1]===w2&&s.recent?.[w2]===w1&&s.last?.[w1]===s.last?.[w2]){
   if(s.recent[l1]===l2&&s.recent[l2]===l1&&s.last[l1]===s.last[w1]&&s.last[l2]===s.last[w1])return -4;
   return -3;
  }
  return -2;
 }
 return 0;
}
function isAvailable(p){return !p.attendance||p.attendance==='active';}
// Reserve a four-player bench whenever eight or more active players are present.
function courtLimit(players,courts){const n=players.filter(isAvailable).length;return Math.min(courts,Math.max(1,Math.floor((n-(n>=8?4:0))/4)));}
// Count every assignment, including games in progress, exactly once.
// The four lowest counts across ALL active attendees define the only fair
// count profile. A busy low-count player cannot be skipped for a higher one.
function fairPool(players,s){
 const active=s.ids.map((_,i)=>i).filter(i=>isAvailable(players[i]));
 if(active.length<4)return {pool:[],error:'Waiting for four available players.'};
 const levels=active.map(i=>s.counts[i]).sort((a,b)=>a-b).slice(0,4);
 // Include currently playing players for reservation only. Never start a busy player.
 const pool=active.filter(i=>s.counts[i]<=levels[3]);
 return {pool,levels,active};
}
function fairQuartet(s,p,levels){return p.map(i=>s.counts[i]).sort((a,b)=>a-b).every((n,i)=>n===levels[i]);}
// Reorder unused circle factors while retaining every partnership in a cycle.
function circleOptions(s,f){
 const a=f.active.slice(),n=a.length,options=[];
 if(n%4!==0||n<4)return options;
 const min=Math.min(...a.map(i=>s.counts[i])),base=Math.floor(min/(n-1));
 if(a.some(i=>s.counts[i]>min+1))return options;
 const advanced=new Set(a.filter(i=>s.counts[i]>min));
 for(const i of a)for(const j of a)if(i!==j&&(s.seen[i][j]<base||s.seen[i][j]>base+1))return [];
 for(let r=0;r<n-1;r++){
  const pairs=[];let valid=true;
  for(let i=0;i<n/2;i++){
   const x=a[i],y=a[n-1-i],ax=advanced.has(x),ay=advanced.has(y);
   if(ax!==ay||s.seen[x][y]!==base+(ax?1:0)||(ax&&(s.recent[x]!==y||s.recent[y]!==x))){valid=false;break;}
   if(!ax)pairs.push([x,y]);
  }
  if(valid&&pairs.length>=2)options.push(pairs);
  a.splice(1,0,a.pop());
 }
 return options;
}
function validLineup(players,matches,teams){
 if(!Array.isArray(teams)||teams.length!==2||!teams.every(t=>Array.isArray(t)&&t.length===2))return false;
 const s=model(players,matches),m=teams.map(t=>t.map(id=>s.ids.indexOf(id))),p=m.flat(),f=fairPool(players,s);
 return !f.error&&new Set(p).size===4&&p.every(i=>f.pool.includes(i))&&fairQuartet(s,p,f.levels)&&m.every(([a,b])=>differentPartners(s,a,b));
}
function readyLineup(players,matches,teams){
 if(!validLineup(players,matches,teams))return false;
 const s=model(players,matches);return teams.flat().every(id=>!s.busy.has(s.ids.indexOf(id)));
}
// Bounded beam search: optimize a rolling three-assignment horizon rather than
// only the next match. Forecasts are never actual assignments or results.
const HORIZON=3, WIDTH=3, BRANCH=5;
const better=(a,b)=>{if(!b)return true;for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]<b[i];}return false;};
function candidates(players,s){
 const f=fairPool(players,s),pool=f.pool;if(f.error||pool.length<4)return [];
 const circles=circleOptions(s,f),best=[];
 function score(m){
  const p=m.flat(),used=m.map(([a,b])=>s.seen[a][b]);
  const opp=m[0].reduce((n,a)=>n+m[1].reduce((v,b)=>v+s.opponents[a][b]**2,0),0);
  // Give an extra reward to a first partnership for the least-connected players.
  const coverage=m.reduce((v,[a,b])=>v+(s.seen[a][b]?0:1/(1+s.degree[a])+1/(1+s.degree[b])),0);
  const repeatedGroup=p.filter(i=>s.lastGroup[i]?.length===3&&s.lastGroup[i].every(j=>p.includes(j))).length;
  const maxOpp=Math.max(...m[0].flatMap(a=>m[1].map(b=>s.opponents[a][b])));
  // Equal counts and immediate partner changes are hard constraints. Preserve
  // partnership-cycle coverage first; mixed results precede soft rest/group tie-breaks.
  const rank=[used.filter(n=>n>0).length,Math.max(...used),used[0]+used[1],resultRank(s,m),-coverage,p.filter(i=>s.busy.has(i)).length,p.filter(i=>s.cooling[i]).length,repeatedGroup,maxOpp,-p.reduce((v,i)=>v+s.rests[i],0),opp,p.reduce((v,i)=>v+s.last[i],0)];
  if(best.length>=BRANCH&&!better(rank,best.at(-1).rank))return;
  const pos=best.findIndex(x=>better(rank,x.rank));best.splice(pos<0?best.length:pos,0,{m,rank});if(best.length>BRANCH)best.pop();
 }
 // Compare all unused factors when a new round begins.
 if(circles.length){for(const pairs of circles){
  for(let a=0;a<pairs.length;a++)for(let b=a+1;b<pairs.length;b++){const m=[pairs[a],pairs[b]];if(fairQuartet(s,m.flat(),f.levels)&&m.every(([x,y])=>differentPartners(s,x,y)))score(m);}
 }if(best.length)return best;}
 quartets(pool,p=>{if(fairQuartet(s,p,f.levels))for(const m of teamsFor(s,p))score(m);return false;});return best;
}
function projected(s,m,players){
 const t={...s,counts:s.counts.slice(),seen:s.seen.map(r=>r.slice()),opponents:s.opponents.map(r=>r.slice()),degree:s.degree.slice(),recent:s.recent.slice(),lastGroup:s.lastGroup.slice(),result:s.result.slice(),last:s.last.slice(),rests:s.rests.slice(),cooling:Array(s.n).fill(false),busy:new Set()};
 const chosen=new Set(m.flat()),order=Math.max(0,...s.last)+1;
 // We forecast assignment order, not court completion times or winners.
 for(let i=0;i<s.n;i++){if(s.busy.has(i))t.result[i]=null;if(chosen.has(i)){t.counts[i]++;t.result[i]=null;t.last[i]=order;t.rests[i]=0;t.cooling[i]=true;}else if(isAvailable(players[i]))t.rests[i]++;}
 for(const [a,b] of m){if(!t.seen[a][b]){t.degree[a]++;t.degree[b]++;}t.seen[a][b]++;t.seen[b][a]++;t.recent[a]=b;t.recent[b]=a;}
 for(const i of m.flat())t.lastGroup[i]=m.flat().filter(j=>j!==i);
 for(const a of m[0])for(const b of m[1]){t.opponents[a][b]++;t.opponents[b][a]++;}return t;
}
function lineup(s,m){return {teams:m.map(t=>t.map(i=>s.ids[i])),group:group(s,m.flat()),restRepeats:m.flat().filter(i=>s.cooling[i]).length};}
function lookAhead(players,matches,locked=null){
 const initial=model(players,matches),f=fairPool(players,initial);if(f.error)return {error:f.error,plan:[]};
 const fixed=locked&&validLineup(players,matches,locked.teams)?locked:null;
 let beam=[{s:initial,path:[],rank:Array(12).fill(0)}];
 if(fixed){const m=fixed.teams.map(t=>t.map(id=>initial.ids.indexOf(id)));beam=[{s:projected(initial,m,players),path:[lineup(initial,m)],rank:Array(12).fill(0)}];}
 for(let depth=beam[0].path.length;depth<HORIZON;depth++){
  const next=[];
  for(const node of beam)for(const c of candidates(players,node.s)){
   const rank=node.rank.map((v,i)=>v+(i===3&&depth>0?0:c.rank[i]));const path=[...node.path,lineup(node.s,c.m)];
   if(next.length>=WIDTH&&!better(rank,next.at(-1).rank))continue;
   const pos=next.findIndex(x=>better(rank,x.rank));next.splice(pos<0?next.length:pos,0,{s:projected(node.s,c.m,players),path,rank});if(next.length>WIDTH)next.pop();
  }
  if(!next.length)break;beam=next;
 }
 const path=beam[0].path;
 if(!path.length)return {error:'Equal-count lineup blocked by previous partners. Adjust attendance to continue.',plan:[]};
 return {next:path[0],plan:path.slice(1).map(({teams})=>({teams}))};
}
function pick(players,matches){const p=lookAhead(players,matches);return p.next||{error:p.error};}
const api={model,pick,lookAhead,validLineup,readyLineup,group,courtLimit,resultRank};if(typeof module!=='undefined')module.exports=api;else root.Dinkmaxxing=api;
})(typeof globalThis!=='undefined'?globalThis:this);

