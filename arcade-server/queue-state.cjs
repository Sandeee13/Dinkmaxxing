'use strict';
const E=require('./queue-engine.cjs');
const fresh=()=>({players:[],courts:2,started:false,matches:[],plan:[],upNext:null,queueReason:'',seq:0,notice:''});
function mutate(state,action,args){
function attendance(p){return p.attendance||'active';}
function availableCount(){return state.players.filter(p=>attendance(p)==='active').length;}
function enterRotation(p){delete p.rotationOffset;p.restStreak=0;p.attendance='active';}
function nextPick(){const p=E.lookAhead(state.players,state.matches);state.plan=p.plan;return p.next||{error:p.error};}
function queued(){return E.validLineup(state.players,state.matches,state.upNext?.teams)?state.upNext:null;}
function reserveNext(){const saved=queued();if(saved){state.queueReason=E.readyLineup(state.players,state.matches,saved.teams)?'':'Waiting for the locked lineup to finish playing.';const s=E.model(state.players,state.matches);saved.group=E.group(s,saved.teams.flat().map(id=>s.ids.indexOf(id)));return saved;}const invalid=Boolean(state.upNext);state.upNext=null;const pick=nextPick();state.queueReason=pick.error||'';if(pick.teams)state.upNext=pick;if(invalid)state.notice='Up next was updated because attendance or fair rotation eligibility changed.';return state.upNext;}
function trackRest(teams){
 const selected=new Set(teams.flat());
 const busy=new Set(state.matches.filter(m=>m.status==='active').flatMap(m=>m.teams.flat()));
 for(const p of state.players){
  if(selected.has(p.id)){p.restStreak=0;continue;}
  if(attendance(p)==='active'&&!busy.has(p.id))p.restStreak=(Number(p.restStreak)||0)+1;
 }
}
function fill(){if(!state.started)return;state.notice='';state.plan=[];for(let c=1;c<=state.courts;c++){if(state.matches.some(m=>m.status==='active'&&m.court===c))continue;if(state.matches.filter(m=>m.status==='active').length>=E.courtLimit(state.players,state.courts))break;const pick=reserveNext();if(!pick)break;if(!E.readyLineup(state.players,state.matches,pick.teams)){state.queueReason='Waiting for the locked lineup to finish playing.';break;}const teams=pick.teams;const model=E.model(state.players,state.matches);const consecutive=teams.flat().some(id=>model.cooling[model.ids.indexOf(id)]);state.upNext=null;trackRest(teams);state.matches.push({id:'m'+(++state.seq),court:c,teams,status:'active',assigned:state.seq});if(consecutive)state.notice='A consecutive game was selected to preserve equal games or rotate partners.';}const locked=reserveNext();state.plan=locked?E.lookAhead(state.players,state.matches,locked).plan:[];}

 const fail=(message)=>{throw new Error(message)};
 const id=args.id; const player=state.players.find(p=>p.id===id);
 function add(n){n=String(n||'').trim().slice(0,60);if(!n||state.players.length>=24||state.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))return false;state.players.push({id:'p'+(++state.seq),name:n});return true;}
 function attendanceChange(p,status){if(!p||!['active','break','left'].includes(status)||attendance(p)===status)fail('Attendance unchanged or invalid.');p.restStreak=0;if(status==='active')enterRotation(p);else p.attendance=status;state.dynamicRotation=true;state.plan=[];if(status==='break')E.replaceOnBreak(state,p.id);fill();}
 switch(action){
 case 'winner': {if(!state.started||![0,1].includes(args.side))fail('Invalid result.');const m=state.matches.find(x=>x.id===id&&x.status==='active');if(!m)fail('This match is no longer active.');m.status='done';m.winner=args.side;m.finished=++state.seq;fill();break;}
 case 'attendance': if(!state.started)fail('Session not started.');attendanceChange(player,args.status);break;
 case 'editPlaying': E.editPlaying(state,args);break;
 case 'manualGames': E.addManualGames(state,id,args.partners);fill();break;
 case 'join': {if(!state.started)fail('Session not started.');const n=String(args.name||'').trim().slice(0,60);if(!n)fail('Enter a player name.');const p=state.players.find(p=>p.name.toLowerCase()===n.toLowerCase());if(p){attendanceChange(p,'active');break;}if(!add(n))fail('Maximum 24 players.');enterRotation(state.players.at(-1));state.dynamicRotation=true;state.plan=[];fill();break;}
 case 'reset': {const {courts,seq}=state;const players=state.players.filter(p=>attendance(p)!=='left').map(({id,name})=>({id,name}));state={...fresh(),players,courts,seq};break;}
 case 'start': {if(state.started||state.players.length<4)fail('Add at least four players.');for(let i=state.players.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[state.players[i],state.players[j]]=[state.players[j],state.players[i]];}state.started=true;state.matches=[];state.plan=[];state.upNext=null;state.notice='';fill();break;}
 case 'config': if(state.started||!Number.isInteger(args.courts)||args.courts<1||args.courts>6)fail('Invalid court count.');state.courts=args.courts;break;
 case 'remove': if(state.started||!player)fail('Invalid player.');state.players=state.players.filter(p=>p.id!==id);break;
 case 'add': if(state.started||!Array.isArray(args.names)||args.names.length>100)fail('Invalid players.');if(!args.names.map(add).some(Boolean))fail('No new players added.');break;
 case 'toggle': {if(state.started||typeof args.name!=='string')fail('Invalid player.');const p=state.players.find(p=>p.name.toLowerCase()===args.name.toLowerCase());if(p)state.players=state.players.filter(x=>x.id!==p.id);else if(!add(args.name))fail('Cannot add player.');break;}
 case 'bulk': {if(state.started||!Array.isArray(args.names)||args.names.length>100)fail('Invalid roster.');const keys=new Set(args.names.map(n=>String(n).toLowerCase()));if(args.clear===true)state.players=state.players.filter(p=>!keys.has(p.name.toLowerCase()));else for(const n of args.names)add(n);break;}
 default: fail('Unknown action.');
 }
 validate(state);return state;
}
function validate(s){
 const bad=()=>{throw new Error('Invalid queue state.')};
 if(!s||!Array.isArray(s.players)||s.players.length>24||!Array.isArray(s.matches)||!Number.isInteger(s.courts)||s.courts<1||s.courts>6||!Number.isSafeInteger(s.seq)||s.seq<0||typeof s.started!=='boolean')bad();
 const ids=new Set(),names=new Set();for(const p of s.players){if(!p||typeof p.id!=='string'||!/^p\d{1,15}$/.test(p.id)||Number(p.id.slice(1))>s.seq||typeof p.name!=='string'||!p.name.trim()||p.name.length>60||ids.has(p.id)||names.has(p.name.toLowerCase())||![undefined,'active','break','left'].includes(p.attendance)|| (p.restStreak!==undefined&&(!Number.isSafeInteger(p.restStreak)||p.restStreak<0)))bad();ids.add(p.id);names.add(p.name.toLowerCase());}
 const ms=new Set(),courts=new Set(),busy=new Set();for(const m of s.matches){if(m?.status==='manual'){if(typeof m.id!=='string'||!/^m\d{1,15}$/.test(m.id)||Number(m.id.slice(1))>s.seq||ms.has(m.id)||!Array.isArray(m.teams)||m.teams.length!==1||!Array.isArray(m.teams[0])||![1,2].includes(m.teams[0].length)||new Set(m.teams[0]).size!==m.teams[0].length||!m.teams[0].every(i=>ids.has(i)))bad();ms.add(m.id);continue;}if(!m||typeof m.id!=='string'||!/^m\d{1,15}$/.test(m.id)||Number(m.id.slice(1))>s.seq||ms.has(m.id)||!Number.isInteger(m.court)||m.court<1||m.court>s.courts||!['active','done'].includes(m.status)||!Array.isArray(m.teams)||m.teams.length!==2||!m.teams.every(t=>Array.isArray(t)&&t.length===2)||new Set(m.teams.flat()).size!==4||!m.teams.flat().every(i=>ids.has(i)))bad();ms.add(m.id);if(m.status==='done'&&(![0,1].includes(m.winner)||!Number.isSafeInteger(m.finished)||m.finished>s.seq||m.finished<0))bad();if(m.status==='active'){if(courts.has(m.court))bad();courts.add(m.court);for(const i of m.teams.flat()){if(busy.has(i))bad();busy.add(i);}}}
 if(!s.started&&(s.matches.length||s.upNext))bad();if(s.upNext&&!E.validLineup(s.players,s.matches,s.upNext.teams))bad();
 return s;
}
function importState(raw){const s={...fresh()};for(const k of ['players','courts','started','matches','upNext','seq','notice','queueReason','dynamicRotation'])if(Object.hasOwn(raw,k))s[k]=raw[k];validate(s);s.players=s.players.map(p=>({id:p.id,name:p.name,attendance:p.attendance,restStreak:p.restStreak}));s.matches=s.matches.map(m=>({id:m.id,court:m.court,teams:m.teams,status:m.status,assigned:m.assigned,winner:m.winner,finished:m.finished}));s.upNext=s.upNext?{teams:s.upNext.teams,group:E.group(E.model(s.players,s.matches),s.upNext.teams.flat().map(id=>s.players.findIndex(p=>p.id===id)))}:null;s.notice=typeof s.notice==='string'?s.notice.slice(0,300):'';s.queueReason=typeof s.queueReason==='string'?s.queueReason.slice(0,300):'';s.plan=s.started&&s.upNext?E.lookAhead(s.players,s.matches,s.upNext).plan:[];return s;}
module.exports={mutate,validate,importState,fresh};
