// Authoritative simulation derived from the existing Arcade v1.5 rules.
'use strict';
module.exports=function makeEngine(slots){
const dummy={style:{},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},addEventListener(){},parentElement:{},querySelector(){return dummy}};
const $=()=>dummy,document={querySelectorAll:()=>[],body:{classList:{remove(){}}}},window={};
const humanInputs=new Map(),history=[];let rallyId=0,lastHistory=-1,pendingPoint=null;let eventSeq=0,eventKind='',toast='',lastPhase='',pointResult=null;
const W=360,H=460, SX=13.4,SY=9.1,CX=180,CY=230, X=10,Y=22,K=7,NET=3, G=32.174;let PACE=.8;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rand=(a,b)=>a+Math.random()*(b-a), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), side=y=>y>=0?0:1, sign=t=>t===0?1:-1, px=x=>CX+x*SX,py=y=>CY+y*SY;
const kinds=['dink','drive','drop','lob'],shotButtons=Array.from(document.querySelectorAll('.shot'));
let players=[],active=[],ball=null,score=[0,0],serverTeam=0,serverId=0,serveNumber=2,phase='menu',previous='serve',shotCount=0,mode='doubles',difficulty=1,aim=null,queued=null,hold=null,keys=new Set(),stick={x:0,y:0,id:null},clock=0,nextAt=0,aiAt=0,toastUntil=0,serveAt=0,rally=0,best=0,lastHitter=0,status='',audio=null,sound=true,raf=0,prev=0,acc=0,paused=false;
const names=['You','Partner','Rival A','Rival B'];
const ASSIST_STRENGTH=.40, SHOT_BUFFER=1.85;const timingBar=$('timing').firstElementChild;let manualUntil=0,lastReady=null,lastTiming='',lastQueued=null,lastMeter='',swingAt=-10;
// Charge timing is measured in real time, independent of the slower simulation pace.
const chargeMs={deadDink:360,aggressiveDink:420,block:280,punch:340,flick:360,reset:300,counter:330,speedup:320,roll:420,dink:430,drive:650,drop:560,lob:600,smash:480,servePower:650,serveTop:580,serveSlice:540,serveLob:720};
const serveKinds=['servePower','serveTop','serveSlice','serveLob'];
const serveNames=['Power serve','Topspin serve','Slice serve','Lob serve'];
const isServeKind=k=>serveKinds.includes(k);
const myServe=()=>phase==='serve'&&serverId===0;
function padKind(slot){return myServe()?serveKinds[kinds.indexOf(slot)]:contextKinds(players[0])[kinds.indexOf(slot)];}
function shotName(k){return ({deadDink:'Dead dink',aggressiveDink:'Attack dink',block:'Block',punch:'Punch',flick:'Flick'})[k]|| (k==='speedup'?'Speed-up':k==='roll'?'Roll':isServeKind(k)?serveNames[serveKinds.indexOf(k)]:k[0].toUpperCase()+k.slice(1));}
function syncPads(){const serving=myServe(),choices=serving?serveKinds:contextKinds(players[0]);const selected=choices.map((k,i)=>hold?.el===shotButtons[i]?hold.kind:k),state=selected.join('/');if(state===padState)return;padState=state;shotButtons[0].parentElement.classList.toggle('serving',serving);shotButtons.forEach((el,i)=>{const k=selected[i],label=shotName(k),special=!serving&&!kinds.includes(k);el.querySelector('.name').textContent=label;el.setAttribute('aria-label',label);const changed=el.dataset.context!==k;el.dataset.context=k;el.classList.toggle('smash',k==='smash');el.classList.toggle('tactical',special);if(changed){el.classList.remove('tacticalPulse');if(special){void el.offsetWidth;el.classList.add('tacticalPulse');}}});}
let padState='';

function chargeFraction(h,now=performance.now()){return h?clamp((now-h.start)/h.duration,0,1):0;}
function cancelCharge(){if(hold){clearAimIndicator(hold.el);hold.el.classList.remove('held');hold=null;}}
function startCharge(kind,id){if(hold||paused||!(phase==='rally'||(phase==='serve'&&serverId===0)))return false;audioUnlock();queued=null;const el=shotButtons.find(b=>padKind(b.dataset.shot)===kind);if(!el)return false;hold={kind,id,start:performance.now(),duration:chargeMs[kind],el};clearAimIndicator(el);el.classList.add('held');setStatus('Charging '+shotName(effectiveKind(players[0],kind))+' · release to swing');return true;}function updateAimIndicator(el,dx=0,dy=0){if(!el)return;const max=Math.max(12,el.clientWidth/2-12),mag=Math.hypot(dx,dy),length=Math.min(max,mag*max/40),scale=mag?length/mag:0;el.style.setProperty('--aimx',`${(dx*scale).toFixed(2)}px`);el.style.setProperty('--aimy',`${(dy*scale).toFixed(2)}px`);el.style.setProperty('--aim-length',`${length.toFixed(2)}px`);el.style.setProperty('--aim-angle',`${Math.atan2(dy,dx)}rad`);}
function clearAimIndicator(el){if(!el)return;updateAimIndicator(el);el.style.setProperty('--charge','0%');}
function releaseCharge(id){if(!hold||hold.id!==id)return;const kind=hold.kind,power=.18+.82*chargeFraction(hold);syncDragAim();cancelCharge();queueShot(kind,power);}

function clearMovement(){keys.clear();stick.id=null;stick.x=stick.y=0;$('knob').style.transform='translate(-50%,-50%)';manualUntil=0;}
let impactNoise=null;
let aiStyle='balanced',drill='mixed',practiceHits=0,practiceAttempts=0,practiceTarget='dink',receiverId=null,receiverBall=null,lastShot='';
const shotProfiles={
 deadDink:{speed:11.5,g:21,minZ:2.68,maxT:1.58,minT:.68,deep:[1.5,3.7],defaultDepth:2.4,bounce:.11,carry:.08,swing:.46,trail:1,spin:-.9},
 aggressiveDink:{speed:22,g:24,minZ:2.82,maxT:1.42,minT:.55,deep:[3.4,6.0],defaultDepth:5.1,bounce:.26,carry:.36,swing:1.02,trail:2,spin:1.15},
 block:{speed:19,g:28,minZ:3.00,maxT:1.7,minT:.58,deep:[2.2,6.2],defaultDepth:4.1,bounce:.20,carry:.20,swing:.45,trail:1,spin:-.55},
 punch:{speed:58,g:42,curve:148,minZ:3.02,maxT:1.38,minT:.24,deep:[7.5,17],defaultDepth:10.5,bounce:.40,carry:.77,swing:1.2,trail:4,spin:.55},
 flick:{speed:53,g:43,curve:140,minZ:3.00,maxT:1.42,minT:.26,deep:[7.0,14.7],defaultDepth:8.4,bounce:.36,carry:.64,swing:1.2,trail:3,spin:1.1},
 counter:{speed:64,g:42,curve:148,minZ:2.98,maxT:1.42,minT:.26,deep:[8,20],defaultDepth:11,bounce:.42,carry:.82,swing:1.6,trail:4,spin:.65},
 speedup:{speed:60,g:43,curve:152,minZ:2.98,maxT:1.38,minT:.24,deep:[7.3,16.5],defaultDepth:9.2,bounce:.34,carry:.78,swing:1.5,trail:4,spin:.85},
 roll:{speed:36,g:50,curve:88,minZ:2.95,maxT:1.7,minT:.42,deep:[7.0,14.2],defaultDepth:8.1,bounce:.46,carry:.64,swing:1.2,trail:3,spin:1.5},
 dink:{speed:18.8,g:24,minZ:2.76,maxT:1.18,minT:.52,deep:[1.6,5.0],defaultDepth:2.8,bounce:.18,carry:.15,swing:.62,trail:1,spin:-.2},
 drive:{speed:56,g:40,curve:112,minZ:3.00,maxT:1.55,minT:.33,deep:[7.8,21],defaultDepth:9.0,bounce:.41,carry:.86,swing:1.9,trail:4},
 drop:{speed:22,g:26,minZ:3.18,maxT:2.05,minT:.98,deep:[2.6,6.1],defaultDepth:4.4,bounce:.17,carry:.15,swing:1.15,trail:1,spin:-.5},
 lob:{speed:19,g:32,minZ:8.2,maxT:2.75,minT:1.95,deep:[15,21.7],defaultDepth:20.3,bounce:.48,carry:.48,swing:1.55,trail:2},
 smash:{speed:77,g:44,curve:160,minZ:2.96,maxT:1.42,minT:.22,deep:[8,20],defaultDepth:11.5,bounce:.26,carry:.86,swing:2.2,trail:5},
 reset:{speed:15,g:28,minZ:2.90,maxT:1.72,minT:.58,deep:[1.8,5.8],defaultDepth:3.0,bounce:.13,carry:.11,swing:.48,trail:1},
 serve:{speed:31,g:32,minZ:3.28,maxT:1.95,minT:.78,deep:[14,20],bounce:.43,carry:.67,swing:1.6,trail:2},
 servePower:{speed:53,g:39,curve:74,minZ:3.02,maxT:1.65,minT:.66,deep:[15.5,21.3],bounce:.39,carry:.83,swing:1.9,trail:4,spin:0},
 serveTop:{speed:43,g:45,curve:82,minZ:3.25,maxT:1.82,minT:.84,deep:[14,21],bounce:.56,carry:.83,swing:1.65,trail:3,spin:1.25},
 serveSlice:{speed:29,g:32,minZ:3.10,maxT:2.0,minT:1.08,deep:[10,18.5],bounce:.27,carry:.49,swing:1.15,trail:1,spin:-.8},
 serveLob:{speed:20,g:32,minZ:7.1,maxT:2.85,minT:2.08,deep:[16,21.4],bounce:.58,carry:.45,swing:1.5,trail:2,spin:0}
};
const profile=k=>shotProfiles[k]||shotProfiles.drive;
$('mode').addEventListener('change',()=>{$('drillRow').hidden=$('mode').value!=='practice';$('style').parentElement.hidden=$('mode').value==='practice';$('difficulty').parentElement.hidden=$('mode').value==='practice';});

function audioUnlock(){try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();impactNoise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.12),audio.sampleRate);const data=impactNoise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(e){}}
// Short synthesized paddle transients: no audio downloads or decoding.
const impactProfiles={dink:[650,2350,.028,.058,.055],drive:[235,3100,.075,.15,.19],drop:[340,900,.05,.075,.055],lob:[880,1600,.085,.07,.055],smash:[190,1050,.09,.17,.19],reset:[355,1800,.045,.075,.10],serve:[320,1550,.058,.11,.12],servePower:[220,2800,.07,.15,.18],serveTop:[390,2300,.065,.11,.13],serveSlice:[520,1150,.045,.08,.075],serveLob:[720,1600,.085,.08,.06],bounce1:[235,950,.045,.055,.065],bounce2:[150,650,.07,.07,.045]};
function impact(type){if(!audio||audio.state!=='running')return;const [f,cut,dur,vol,nvol]=impactProfiles[type],t=audio.currentTime;const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.48,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur);if(impactNoise){const n=audio.createBufferSource(),filter=audio.createBiquadFilter(),ng=audio.createGain();n.buffer=impactNoise;filter.type='bandpass';filter.frequency.value=cut;filter.Q.value=.8;ng.gain.setValueAtTime(nvol,t);ng.gain.exponentialRampToValueAtTime(.0005,t+dur);n.connect(filter).connect(ng).connect(audio.destination);n.start(t);n.stop(t+dur);}}
function tone(type){if(impactProfiles[type]){impact(type);return;}if(!audio||audio.state!=='running')return;const t=audio.currentTime;function note(f,dt,dur,vol,kind='sine'){let o=audio.createOscillator(),g=audio.createGain();o.type=kind;o.frequency.setValueAtTime(f,t+dt);o.frequency.exponentialRampToValueAtTime(f*.64,t+dt+dur);g.gain.setValueAtTime(vol,t+dt);g.gain.exponentialRampToValueAtTime(.001,t+dt+dur);o.connect(g).connect(audio.destination);o.start(t+dt);o.stop(t+dt+dur);}if(type==='hit')note(410,0,.05,.11,'triangle');else if(type==='bounce')note(210,0,.04,.055,'triangle');else if(type==='win'){note(590,0,.11,.075);note(800,.08,.13,.07);note(1060,.16,.17,.06);}else note(160,0,.14,.07,'triangle');}
function setStatus(t){if(status!==t){status=t;$('status').textContent=t;}}
function showToast(t){$('toast').textContent=t;$('toast').style.opacity='1';toastUntil=clock+1.05;}
function rightLane(team){return sign(team);}
function teamPlayers(t){return active.filter(p=>p.team===t);}
function rightPlayer(t){return teamPlayers(t).find(p=>p.lane===rightLane(t))||teamPlayers(t)[0];}
function scoreUI(){ if(mode==='practice'){$('s0').textContent=practiceHits;$('s1').textContent=practiceAttempts;$('v0').textContent='Successful';$('v1').textContent='Attempts';$('call').textContent='Practice';$('format').textContent=drill==='mixed'?'Mixed feeds':drill[0].toUpperCase()+drill.slice(1);return;} $('s0').textContent=score[0];$('s1').textContent=score[1];$('v0').textContent=serverTeam===0?'Serving':'';$('v1').textContent=serverTeam===1?'Serving':'';$('call').textContent=score[serverTeam]+'–'+score[1-serverTeam]+(mode==='doubles'?'–'+serveNumber:'');$('format').textContent=(mode==='doubles'?'Doubles':'Singles')+' · 11';}
function newMatch(){document.body.classList.remove('launch');audioUnlock();mode=$('mode').value;difficulty=+$('difficulty').value;aiStyle=$('style').value;drill=$('drill').value;PACE=+$('pace').value;practiceHits=practiceAttempts=0;receiverBall=null;receiverId=null;players=names.map((name,id)=>({id,name,team:id<2?0:1,lane:(id%2===0?1:-1)*sign(id<2?0:1),x:0,y:0,vx:0,vy:0}));active=players.filter(p=>mode==='doubles'||p.id===0||p.id===2);if(mode==='practice')players[2].name='Machine';score=[0,0];serverTeam=0;serverId=0;serveNumber=mode==='doubles'?2:1;rally=0;best=0;aim=null;queued=null;cancelCharge();swingAt=-10;keys.clear();stick.id=null;stick.x=stick.y=0;paused=false;manualUntil=0;$('knob').style.transform='translate(-50%,-50%)';$('overlay').hidden=true;$('pause').textContent='Pause';resetServe();resize();}
function resetServe(){if(mode==='practice'){resetPractice();return;}cancelCharge();swingAt=-10;phase='serve';ball=null;shotCount=0;rally=0;aim=null;queued=null;lastHitter=serverId;const srv=players[serverId];if(mode==='singles'){for(const p of active)p.lane=rightLane(p.team)*(score[p.team]%2===0?1:-1);srv.lane=rightLane(serverTeam)*(score[serverTeam]%2===0?1:-1);teamPlayers(1-serverTeam)[0].lane=-srv.lane;}
for(const p of active){const serving=p.team===serverTeam,receiver=p.team!==serverTeam&&p.lane===-srv.lane;p.x=p.lane*4.8;p.y=sign(p.team)*(p.id===serverId?23.0:receiver?21.5:serving?21:8.5);p.vx=p.vy=p.mvX=p.mvY=p.speed=p.moveX=p.moveY=0;p.motionAt=-1;p.swingAt=-10;p.volleyMomentumUntil=0;p.splitAt=-100;p.recoverUntil=0;p.feedbackAt=-10;}serveAt=clock+0.9;scoreUI();setStatus(serverId===0?'Your serve · hold, aim, release':`${srv.name} to serve`);syncPads();}
function finishPoint(winner,reason){if(phase!=='rally')return;pointResult={winner,reason};if(mode==='practice'){practiceAttempts++;if(winner===0)practiceHits++;phase='point';queued=null;cancelCharge();scoreUI();showToast(winner===0?'On target':'Try again');setStatus(reason);tone(winner===0?'win':'fault');nextAt=clock+1.2;return;}phase='point';queued=null;cancelCharge();best=Math.max(best,rally);const servingWins=winner===serverTeam;let msg=reason;if(servingWins){score[winner]++;if(mode==='doubles')for(const p of teamPlayers(winner))p.lane*=-1;msg+=' · point';}else if(mode==='doubles'&&serveNumber===1){serveNumber=2;serverId=teamPlayers(serverTeam).find(p=>p.id!==serverId).id;msg+=' · second serve';}else{serverTeam=1-serverTeam;serveNumber=1;serverId=rightPlayer(serverTeam).id;msg+=' · side out';}scoreUI();showToast(reason);tone('fault');setStatus(msg);syncPads();if(score[winner]>=11&&score[winner]-score[1-winner]>=2){phase='over';nextAt=clock+1.15;return;}nextAt=clock+1.5;}
// Effective spin/face model, shared by solo preview, solo flight and authoritative multiplayer.
function paddleFace(p,start,k,quality,serve){
 if(serve)return 0;
 const soft=['dink','deadDink','aggressiveDink','drop','reset','block'].includes(k),ideal=k==='smash'?5.9:soft?1.35:2.8;
 const reach=Math.hypot(start.x-p.x,start.y-p.y),off=clamp((reach-1.5)/2.6,0,1),moving=clamp((p.speed||0)/15,0,1);
 const behind=clamp((start.y-p.y)*sign(p.team)/2.5,0,1);
 return clamp((ideal-start.z)*(soft?3.1:2.3)+off*3.2+behind*2.4+moving*1.3+(1-quality)*2.0,-8,13);
}
// v6.2: return mechanics use the incoming serve, not a new independent shot.
const receiveProfiles={servePower:{height:.60,tol:.48,charge:[.34,.68],preferred:'either',hint:'Compact swing · absorb pace'},serveTop:{height:1.05,tol:.65,charge:[.48,.78],preferred:'rising',hint:'Meet the kick · steady paddle'},serveSlice:{height:.48,tol:.40,charge:[.55,.85],preferred:'either',hint:'Bend low · lift the slice'},serveLob:{height:2.35,tol:.95,charge:[.67,.94],preferred:'descending',hint:'Wait for waist height · fuller swing'}};
function receiveProfile(b){return b?.serve?receiveProfiles[b.kind]||null:null;}
function receiveZone(k,b){const r=receiveProfile(b);if(!r||k.startsWith('serve'))return powerZone(k);const shift=k==='drop'?-.13:k==='dink'?-.19:k==='lob'?.08:0;return [clamp(r.charge[0]+shift,.18,.82),clamp(r.charge[1]+shift,.38,.98)];}
function receiveHeight(k,b){const r=receiveProfile(b);return r?Math.max(.45,r.height-(['drop','dink','reset'].includes(k)?.4:0)):null;}
function receiveTimingOK(b){const r=receiveProfile(b);return !r||r.preferred==='either'||(r.preferred==='rising'?b.vz>=-2.0:b.vz<=.25);}
function receiveTransfer(p,b,k,power,quality){const r=receiveProfile(b);if(!r||!b.bounces)return null;
 const speed=Math.hypot(b.vx||0,b.vy||0),pace=clamp(speed/32,0,1.45),spin=clamp(b.spin||0,-2,2),top=Math.max(0,spin),back=Math.max(0,-spin),soft=['dink','drop','reset','block'].includes(k),[lo,hi]=receiveZone(k,b),over=Math.max(0,power-hi),under=Math.max(0,lo-power),ideal=receiveHeight(k,b),off=clamp(Math.abs(b.z-ideal)/2.4,0,1),balance=clamp((p.speed||0)/15,0,1);
 const loss=clamp((1-quality)*.55+off*.24+balance*.13,0,.85),lift=clamp((power-lo)*1.5+.25,0,1),paceGain=(pace-.42)*(soft?.13:.29)+over*.35-under*.40;
 const depth=(pace-.42)*(soft?1.0:2.0)+over*(soft?5:12)-under*(soft?3:9)+(1-quality)*pace*1.3;
 const face=clamp(back*(3+lift*3)-top*(2+off*2)+pace*loss*2.8,-6,8),netDrop=(!soft&&k!=='lob')?clamp(back*(1-lift)*(.45+loss*.65)+top*loss*.55+(b.z<.55?.22:0)-.25,0,.65):0;
 return {speedScale:clamp(1+paceGain,.76,1.34),depth:clamp(depth,-3.5,4),lateral:clamp(-(b.vx||0)*.045*loss,-1.4,1.4),spin:clamp(top*.24-back*.32,-.55,.55),face,netDrop:quality<.72||under>.10?netDrop:0};
}
function flightSpin(k,pr,power,quality){const base=pr.spin??(k==='drive'||k==='smash'?.9:k==='drop'?-.8:k==='reset'?-.95:0);return clamp(base*(.86+.23*power+.10*quality),-1.7,1.9);}
function solveFlight(p,target,kind,quality,power,serve=false,impactKind=kind){
 const k=impactKind,pr=profile(k);let g=pr.g;
 const start=ball?{x:ball.x,y:ball.y,z:Math.max(.25,ball.z)}:{x:p.x,y:p.y,z:2};
 const receive=serve?null:receiveTransfer(p,ball,k,power,quality);
 if(receive){const direction=-sign(p.team);target={x:target.x+receive.lateral,y:direction*clamp(Math.abs(target.y)+receive.depth,1.5,26)};}
 const dx=target.x-start.x,dy=target.y-start.y,d=Math.hypot(dx,dy),f=-start.y/dy;
 const spin=clamp(flightSpin(k,pr,power,quality)+(receive?.spin||0),-1.7,1.9),faceAngle=clamp(paddleFace(p,start,k,quality,serve)+(receive?.face||0),-12,18),spinGravity=1+Math.max(0,spin)*.18-Math.max(0,-spin)*.10;
 const faceLoft=faceAngle*.018;
 // Aim determines distance; the attack profile determines intended horizontal pace.
 // Use bounded effective downward curvature for aggressive shots instead of slowing
 // every low attack to a high float. This is an arcade approximation of spin/drag.
 const hard=!!pr.curve,pace=hard?(.70+power*.58)*(.84+.16*quality):(.75+power*.48);
 let T=clamp(d/(pr.speed*pace*(receive?.speedScale||1)),pr.minT,pr.maxT);
 if(k==='dink'&&Math.abs(start.y)<=12){T=clamp(d/(23*(.98+power*.16)),.45,.92);g=18.5;}
 if(k==='dink'&&Math.abs(start.y)>12)T=Math.max(T,.86);
 if(k==='dink'&&power>.82)T+=.10*(power-.82)/.18;
 g*=spinGravity;T*=1+faceAngle*.0035-.045*Math.max(0,spin)+.025*Math.max(0,-spin);
 if(k==='drop')T=Math.max(T,1.08);const resetPop=['reset','deadDink','block'].includes(k)?clamp((power-(k==='deadDink'?.55:.58))/.42,0,1):0;if(['reset','deadDink','block'].includes(k))T+=.48*resetPop;
 if(f>0&&f<1){const minZ=Math.max(NET+.035,pr.minZ)+faceLoft+(['reset','deadDink','block'].includes(k)?1.6*resetPop-(quality<.45?.35:0):k==='dink'&&power>.85?.7:0);
  const need=Math.max(0,2*(minZ-start.z*(1-f))/(f*(1-f)));
  if(hard){const curvatureCap=pr.curve*(.88+.12*power)*spinGravity;g=clamp(need/(T*T)*1.04,pr.g*spinGravity,curvatureCap);}
  else if(k==='dink'&&Math.abs(start.y)<=12){g=clamp(need/(T*T)*1.02,8*spinGravity,24*spinGravity);}
  T=Math.max(T,Math.sqrt(need/g)*1.015);
 }
 // Preserve the selected pace whenever possible, but do not let ordinary low contact undo net clearance.
 if(f>0&&f<1){const margin=quality<.28&&!serve?-.10:quality<.42&&!serve?.035:['dink','deadDink','reset','block','aggressiveDink'].includes(k)?.16:.24;
 const required=Math.max(0,2*((NET+margin+Math.max(-.12,faceLoft))-start.z*(1-f))/(f*(1-f)));
 if(quality<.28&&!serve)T*=.97;
 T=Math.max(T,Math.sqrt(required/g));
 if(!serve&&quality>=.55&&power<=.82&&['dink','deadDink','aggressiveDink'].includes(k)&&Math.abs(start.y)<=12){const loft=Math.max(NET+margin+faceLoft,NET+.06)+.08+resetPop*.8;const limit=Math.sqrt(Math.max(0,2*(loft-start.z*(1-f))/(f*(1-f)))/g);T=Math.min(T,Math.max(Math.sqrt(required/g),limit));}
 }
 // A mishit soft ball floats up; clean dinks retain their low trajectory.
 if(!serve&&quality<.55&&['dink','deadDink','aggressiveDink','drop'].includes(k))T*=1+(.55-quality)*.28;
 // Overhead attacks should descend toward the receiver's feet, not float above them.
 // Solve directly for a low net crossing at the selected landing point; preserve pace
 // unless a longer flight is necessary to clear the tape with bounded curvature.
 if(k==='smash'&&start.z>=5.1&&f>0&&f<1){
  const clearance=NET+.19+clamp(faceLoft,-.045,.10)+(1-quality)*.08;
  const required=Math.max(0,2*(clearance-start.z*(1-f))/(f*(1-f)));
  const cap=pr.curve*(.88+.12*power)*spinGravity;
  T=Math.max(clamp(d/(pr.speed*pace),pr.minT,pr.maxT)*(1+faceAngle*.0035-.045*Math.max(0,spin)),Math.sqrt(required/cap));
  g=Math.max(5,required/(T*T));
 }
 if(receive&&receive.netDrop>.04&&f>0&&f<1){const netHeight=start.z*(1-f)+.5*g*T*T*f*(1-f),desired=Math.min(netHeight,NET+.20)-receive.netDrop;T=Math.max(.18,Math.sqrt(Math.max(.001,2*(desired-start.z*(1-f))/(g*f*(1-f)))));}
 const bend=k==='serveSlice'?sign(p.team)*p.lane*1.35:k==='roll'?sign(p.team)*Math.sign(dx||p.lane)*.45:0,ax=2*bend/(T*T),vx=dx/T-.5*ax*T,vy=dy/T,vz=(-start.z+.5*g*T*T)/T;
 return {...start,vx,vy,vz,g,ax,resetPop,kind:k,bounces:0,from:p.team,last:p.id,serve,landX:target.x,landY:target.y,landT:T,age:0,spin,faceAngle,impactCompression:clamp((Math.hypot(vx,vy)-22)/55,0,.68)*(.65+.35*power),netPassed:false,receivedServe:receive?ball.kind:null};
}
function trajectory(p,target,kind,quality,power,serve=false,impactKind=kind){
 const prior=ball,wasVolley=!!prior&&!prior.bounces&&!serve,previousKind=p.lastPattern;
 ball=solveFlight(p,target,kind,quality,power,serve,impactKind);const k=ball.kind;
 p.volleyMomentumUntil=wasVolley&&Math.abs(p.y)>K+.1&&Math.abs(p.y)<K+2.5&&(p.speed||0)>2&&p.moveY*sign(p.team)<-.25?clock+.24:0;
 p.lastPattern=k;p.patternCount=previousKind===k?Math.min(5,(p.patternCount||0)+1):1;p.lastPlacement=target.x;
 for(const o of active){o.approachStart=Math.abs(o.y);if(o.team!==p.team)o.splitAt=clock+.075;}
 ball.approachSafe=safeApproach(ball);
 p.prepKind=null;p.prepCharge=0;p.receiveKind=!serve&&receiveProfile(prior)?prior.kind:null;clearAIPrep(p);p.contactX=ball.x;p.contactY=ball.y;p.contactZ=ball.z;p.swingPower=power;p.hitFlash=clock;p.recoverUntil=clock+({drive:.28,smash:.34,drop:.13,dink:.09,reset:.07,counter:.11,speedup:.14,roll:.16,lob:.20}[k]||.24);
 ball.contactScore=p.feedbackAt===clock?(p.feedbackScore??quality):quality;ball.contactPerfect=p.feedbackAt===clock&&!!p.feedbackPerfect;ball.contactLabel=ball.contactPerfect?'PERFECT':p.feedbackAt===clock?p.feedbackLabel:'GOOD';p.perfectFlash=ball.contactPerfect?clock:-100;
 lastShot=k;lastHitter=p.id;p.swingAt=clock;p.swingKind=k;p.forehand=ball.x>=p.x;if(p.id===0)swingAt=clock;shotCount++;rally++;phase='rally';queued=null;aiAt=clock+.14;tone(k);receiverBall=null;syncPads();
}
function serveTarget(p,kind,power,user){const pr=profile(kind),dir=-sign(p.team),a=user?aim:null;const depth=a?clamp(Math.abs(a.y),...pr.deep):user?pr.deep[0]+(pr.deep[1]-pr.deep[0])*.78:rand(pr.deep[0]+(pr.deep[1]-pr.deep[0])*.35,pr.deep[1]);const x=a?clamp(-p.lane*a.x,1.2,9.2):user?5.2:rand(3.6,6.5);const extra=(power-.55)*(kind==='servePower'?6:kind==='serveTop'?3:kind==='serveLob'?3.4:2);return{x:-p.lane*x,y:dir*(depth+extra)};}
function chooseAIServe(){return aiStyle==='lobber'?'serveLob':aiStyle==='banger'?'servePower':aiStyle==='wall'?'serveSlice':serveKinds[Math.floor(Math.random()*4)];}
function serveBall(kind,power=.55){if(phase!=='serve'||paused)return;audioUnlock();const p=players[serverId],user=humanInputs.has(serverId);if(!isServeKind(kind))kind=user?'servePower':p.prepKind||chooseAIServe();const actual=physicalPower(kind,power),target=serveTarget(p,kind,actual,user);markFeedback(p,kind,1,power);trajectory(p,target,kind,1,actual,true);aim=null;setStatus(shotName(kind)+' · return must bounce');}
function predict(b,seconds){return{x:b.x+b.vx*seconds+.5*(b.ax||0)*seconds*seconds,y:b.y+b.vy*seconds,z:b.z+b.vz*seconds-.5*b.g*seconds*seconds};}
function bounceTime(b){return Math.max(0,(b.vz+Math.sqrt(b.vz*b.vz+2*b.g*Math.max(0,b.z)))/b.g);}
function receiver(){if(!ball)return null;const team=1-ball.from,list=teamPlayers(team);if(receiverBall===ball&&receiverId!==null)return players[receiverId];if(ball.serve&&shotCount===1){const srv=players[ball.last],designated=list.find(p=>p.lane===-srv.lane);if(designated){receiverBall=ball;receiverId=designated.id;return designated;}}const t=ball.bounces===0?{x:ball.landX,y:ball.landY}:predict(ball,.2);let best=null,cost=Infinity;for(const p of list){const c=dist(p,t)+(p.lane*t.x<0?2.1:0);if(c<cost){cost=c;best=p;}}receiverBall=ball;receiverId=best.id;return best;}
function legalContact(p){return !!p&&contact(p)&&!(ball.bounces===0&&Math.abs(p.y)<K+.1);}
function canSmash(p){return legalContact(p)&&ball.z>=5.1;}
// A contextual option is an opportunity, not automatic contact. Sample the incoming path before its next bounce.
const fastKinds=['drive','smash','counter','speedup','punch','flick','servePower','serveTop'];
function incomingFast(b){return !!b&&(fastKinds.includes(b.kind)||Math.hypot(b.vx,b.vy)>27);}
function opportunity(p,b=ball){if(!p||!b||phase!=='rally'||b.from===p.team||b.bounces>=2)return null;let best=null,score=-Infinity;const end=Math.min(.95,bounceTime(b));for(let t=0;t<=end+.001;t+=.045){const q=predict(b,t);if(side(q.y)!==p.team||q.z<.25||q.z>8.3)continue;if(!b.bounces&&(shotCount<=2||Math.abs(q.y)<K+.1&&Math.abs(p.y)<K+.1))continue;const gap=dist(p,q);if(gap>3+Math.min(4,t*10))continue;const value=-gap-t*.9;if(value>score){score=value;best={...q,t,volley:!b.bounces};}}return best;}
// Look ahead across the incoming flight and its first rebound, not just the contact frame.
function futureOpportunity(p,b=ball,count=shotCount){if(!p||!b||b.from===p.team||b.bounces>=2)return null;let best=null,bestCost=Infinity;const evaluate=(segment,offset,volley)=>{const duration=Math.min(3,bounceTime(segment));if(volley&&count<=2)return;for(let i=0;i<=Math.max(1,Math.ceil(duration/.07));i++){const t=duration*i/Math.max(1,Math.ceil(duration/.07)),q=predict(segment,t),when=offset+t;if(side(q.y)!==p.team||Math.abs(q.x)>12||Math.abs(q.y)>25||q.z<.25||q.z>8.3)continue;if(volley&&Math.abs(q.y)<K+.1&&Math.abs(p.y)<K+.1)continue;const gap=dist(p,q);if(gap>3+when*runSpeed(p))continue;const cost=Math.max(0,gap-when*runSpeed(p))+.55*when;if(cost<bestCost){bestCost=cost;best={...q,t:when,volley};}}};evaluate(b,0,!b.bounces);if(!b.bounces&&b.g>0){const t=bounceTime(b),at=predict(b,t);if(side(at.y)===p.team&&Math.abs(at.x)<=X+.04&&Math.abs(at.y)<=Y+.04){evaluate(rebound(b,at),t,false);}}return best;}
function tacticalAllowed(p,k,b,count){
 if(kinds.includes(k))return true;
 if(!p||!b||b.serve||count<=2||b.bounces>=2||b.from===p.team||side(b.y)!==p.team||b.z<.25||b.z>8.3)return false;
 const volley=!b.bounces,fast=incomingFast(b),kitchen=Math.abs(p.y)<=13&&Math.abs(b.y)<=14;
 if(volley&&Math.abs(p.y)<K+.1)return false;
 if(k==='smash')return b.z>=5.1;
 if(k==='deadDink')return !fast&&kitchen&&b.z<=3.5;
 if(k==='aggressiveDink')return !fast&&kitchen&&b.z>=.65&&b.z<4.2;
 if(k==='block')return fast&&volley&&kitchen&&b.z<=4.8;
 if(k==='punch')return fast&&volley&&kitchen&&b.z>=1.9&&b.z<4.8;
 if(k==='flick')return !fast&&kitchen&&b.z>=1.65&&b.z<3.25;
 if(k==='reset')return fast&&b.z<=5.1;
 if(k==='counter')return fast&&b.z>=1.3&&b.z<5.1;
 if(k==='speedup')return !fast&&kitchen&&b.z>=1.65&&b.z<5.1;
 if(k==='roll')return !fast&&volley&&kitchen&&b.z>=2.15&&b.z<5.1;
 return false;
}
// Evaluate each tactical shot independently, including the legal first rebound.
function tacticalOpportunities(p,b,count){const allowed=new Set();if(!p||!b||b.serve||count<=2||b.from===p.team||b.bounces>=2)return allowed;
 const scan=(segment,offset,bounces)=>{const duration=Math.min(3,bounceTime(segment)),n=Math.max(1,Math.ceil(duration/.055));for(let i=0;i<=n;i++){const t=duration*i/n,q=predict(segment,t),when=offset+t;if(side(q.y)!==p.team||Math.abs(q.x)>12||Math.abs(q.y)>25||q.z<.25||q.z>8.3)continue;
 const pos={...p,x:clamp(q.x,-11.5,11.5),y:sign(p.team)*clamp(Math.abs(q.y),bounces?1.1:K+.15,24)};
 if(dist(pos,q)>contactReach(p,{bounces})||dist(p,pos)>contactReach(p,{bounces})+when*runSpeed(p))continue;
 const candidate={...b,...segment,...q,bounces};for(const k of ['reset','counter','speedup','roll','smash','deadDink','aggressiveDink','block','punch','flick'])if(tacticalAllowed(pos,k,candidate,count))allowed.add(k);
 }};scan(b,0,b.bounces);if(!b.bounces){const t=bounceTime(b),q=predict(b,t);if(side(q.y)===p.team&&Math.abs(q.x)<=X+.04&&Math.abs(q.y)<=Y+.04)scan(rebound(b,q),t,1);}return allowed;}
function tacticalPads(p,b,count){const result=kinds.slice(),a=tacticalOpportunities(p,b,count);if(a.has('reset'))result[0]='reset';if(a.has('smash'))result[1]='smash';else if(a.has('counter'))result[1]='counter';else if(a.has('speedup'))result[1]='speedup';if(a.has('roll'))result[2]='roll';return extendedPads(result,a,p,b,count);}
function extendedPads(result,a,p,b,count){
 if(!p||!b||b.serve||count<=2)return result;
 const near=Math.abs(p.y)<=14&&(incomingFast(b)||Math.abs(b.landY)<=15);
 if(incomingFast(b)){if(!b.bounces&&near&&a.has('block'))result[2]='block';if(!b.bounces&&near&&a.has('punch')&&result[1]!=='smash')result[1]='punch';}
 else if(near){if(a.has('deadDink'))result[0]='deadDink';if(a.has('aggressiveDink')&&(b.bounces||result[2]!=='roll'))result[2]='aggressiveDink';if(a.has('flick')&&result[1]!=='smash'&&result[2]!=='roll')result[1]='flick';}
 return result;
}
// Focus: shared deterministic policy; at most one modest slowdown per incoming flight.
const FOCUS_RATE=.60,FOCUS_DURATION=.98,FOCUS_COOLDOWN=.65;
let focusRate=1,focusLeft=0,focusCooldown=0,focusBall=null,focusScan=0;
function idealHeight(k){return k==='smash'?5.9:['deadDink','dink','reset','block','drop'].includes(k)?1.15:2.8;}
function focusPlan(p,b,count){
 if(!p||!b||b.serve||isServeKind(b.kind)||count<=2||b.from===p.team||b.bounces>=2)return null;
 const horizon=1.1,reach=contactReach(p,b),speed=runSpeed(p),tactical=['reset','counter','speedup','roll','smash','deadDink','aggressiveDink','block','punch','flick'];let best=null;
 const scan=(segment,offset,bounces)=>{const end=Math.min(horizon-offset,bounceTime(segment));if(end<0)return;
  for(let t=0;t<=end+.001;t+=.025){const q=predict(segment,t),when=offset+t;if(side(q.y)!==p.team||Math.abs(q.x)>12||Math.abs(q.y)>25||q.z<.25||q.z>8.3)continue;
   const pos={...p,x:clamp(q.x,-11.5,11.5),y:sign(p.team)*clamp(Math.abs(q.y),bounces?1.1:K+.16,24)},gap=dist(p,pos);
   if(dist(pos,q)>reach||gap>reach+speed*when)continue;
   for(const k of tactical){if(!tacticalAllowed(pos,k,{...b,...segment,...q,bounces},count))continue;
    const [lo,hi]=powerZone(k),fraction=clamp(((lo+hi)/2-.18)/.82,0,1),lead=clamp(PACE*(chargeMs[k]/1000*fraction+.23)+.045,.24,.55);
    const heightError=Math.abs(q.z-idealHeight(k))/(k==='smash'?3.4:4.3),remaining=Math.max(0,gap-speed*when),cost=when*.75+heightError*.44+remaining*.14;
    if(!best||cost<best.cost)best={kind:k,when,lead,height:q.z,cost};
   }
  }};
 scan(b,0,b.bounces);
 if(!b.bounces){const t=bounceTime(b),q=predict(b,t);if(t<horizon&&side(q.y)===p.team&&Math.abs(q.x)<=X+.04&&Math.abs(q.y)<=Y+.04)scan(rebound(b,q),t,1);}
 return best;
}
function focusOpportunity(p,b,count){const plan=focusPlan(p,b,count);return !!plan&&plan.when<=plan.lead;}
function tickFocus(dt,eligible){
 focusCooldown=Math.max(0,focusCooldown-dt);focusScan-=dt;
 if(phase!=='rally'||!ball||ball.bounces>=2){focusLeft=0;focusBall=null;focusScan=0;}
 else{
  if(focusLeft>0&&focusBall!==ball){focusLeft=0;focusCooldown=FOCUS_COOLDOWN;}
  if(focusLeft>0){focusLeft=Math.max(0,focusLeft-dt);if(!focusLeft)focusCooldown=FOCUS_COOLDOWN;}
  else if(focusCooldown===0&&focusBall!==ball&&focusScan<=0){focusScan=.045;const p=receiver();if(p&&eligible(p)&&focusOpportunity(p,ball,shotCount)){focusBall=ball;focusLeft=FOCUS_DURATION;}}
 }
 const target=focusLeft>0?FOCUS_RATE:1;const step=dt*(target<focusRate?2.0:1.6);focusRate+=clamp(target-focusRate,-step,step);return focusRate;
}
function resetFocus(){focusRate=1;focusLeft=focusCooldown=focusScan=0;focusBall=null;}

function contextKinds(p){return phase==='rally'?tacticalPads(p,ball,shotCount):kinds.slice();}

// Explicit selection is locked at charge start, including at server contact.
function effectiveKind(p,kind){if(tacticalAllowed(p,kind,ball,shotCount))return kind;const fallback=({reset:'dink',counter:'drive',speedup:'drive',roll:'drop',smash:'drive',deadDink:'dink',aggressiveDink:'dink',block:'reset',punch:'counter',flick:'drive'}[kind]||'drive');return tacticalAllowed(p,fallback,ball,shotCount)?fallback:({reset:'dink',counter:'drive'}[fallback]||'drive');}
function aiPlan(p,b){if(p.prepKind&&p.prepGeneration===shotCount)return p.prepKind;
 const q=opportunity(p,b)||futureOpportunity(p,b);if(!q)return null;
 const depth=Math.abs(q.y),pos={...p,x:q.x,y:sign(p.team)*Math.max(q.volley?K+.16:1.1,depth)},incoming={...b,...q,bounces:q.volley?0:1};
 const op=teamPlayers(1-p.team),deep=op.every(o=>Math.abs(o.y)>13),crowd=op.every(o=>Math.abs(o.y)<11),fast=incomingFast(b),style=p.team===0?'balanced':aiStyle;
 const choices=[];function add(k,w){if(w>0&&tacticalAllowed(pos,k,incoming,shotCount))choices.push([k,w]);}
 if(shotCount===1){add('drive',14);add('drop',1);add('lob',1);}else if(shotCount===2){add('drive',style==='banger'?8:4);add('drop',11);add('lob',1);}
 else if(fast){add('reset',depth<14?9:5);add('block',8);add('counter',q.z>2.4?6:2);add('punch',q.z>2.4?7:2);add('drop',depth>12?5:1);add('drive',2);add('smash',12);}
 else {add('dink',depth<13?(deep?10:5):1);add('deadDink',deep?12:5);add('aggressiveDink',crowd?7:3);add('drop',depth>13?10:2);add('drive',depth>13&&q.z>1.5?7:2);add('lob',crowd&&q.z>1.2?7:1);add('roll',q.z>2.3?7:1);add('flick',q.z>1.8?7:1);add('speedup',q.z>2.2?7:1);add('smash',18);}
 for(const item of choices){const attack=['drive','counter','punch','speedup','flick','roll'].includes(item[0]);if(attack&&q.z<NET-.4)item[1]*=[.75,.43,.25][difficulty];if(q.z>NET+.8&&attack)item[1]*=1.45;if(depth>11&&depth<17&&fast&&['reset','drop','block'].includes(item[0]))item[1]*=1.6;if((players[b.last]?.patternCount||0)>=3&&difficulty>0&&['block','counter','aggressiveDink'].includes(item[0]))item[1]*=1.45;if(style==='banger'&&['drive','counter','speedup','punch'].includes(item[0]))item[1]*=1.7;if(style==='dinker'&&['dink','deadDink','aggressiveDink','drop'].includes(item[0]))item[1]*=1.8;if(style==='lobber'&&item[0]==='lob')item[1]*=2.2;if(style==='wall'&&['reset','block','drop'].includes(item[0]))item[1]*=1.6;}
 let pick=Math.random()*choices.reduce((sum,x)=>sum+x[1],0),k='drop';for(const [kind,w] of choices){pick-=w;if(pick<=0){k=kind;break;}}
 const [lo,hi]=receiveProfile(b)?receiveZone(k,b):originalPowerZone(k);p.prepPower=clamp(rand(lo-.07,hi+.055),.18,.99);p.prepKind=k;p.prepGeneration=shotCount;p.prepCharge=.36;p.prepStarted=clock;return k;
}
function aiReturnPower(p){return p.prepPower??rand(.35,.64);}
function clearAIPrep(p){p.prepKind=null;p.prepCharge=0;p.prepGeneration=-1;p.prepPower=null;}
function chickenWing(p,b){if(!b||!incomingFast(b)||b.z<3.1||b.z>5.2)return false;const offset=(b.x-p.x)*sign(p.team);return offset>.15&&offset<1.65&&Math.abs(b.y-p.y)<1.8;}
function timingQuality(p,k,b=ball){if(!b)return 1;const reach=dist(p,b),ideal=receiveHeight(k,b)??(k==='smash'?5.9:['deadDink','dink','reset','block','drop'].includes(k)?1.15:2.8);const height=clamp(1-Math.abs(b.z-ideal)/((k==='smash'?3.4:4.3)*(humanPlayer(p)?1.15:1)),0,1);return clamp(.68*(1-clamp(reach/(humanPlayer(p)?4.1:3.3),0,1))+.32*height-(receiveProfile(b)&&!receiveTimingOK(b)?.13:0),0,1);}
function contactQuality(p,k,raw){const power=physicalPower(k,raw),reach=dist(p,ball),moving=Math.min(1,(p.speed||0)/15),height=ball.z;let q=clamp(1-reach/(humanPlayer(p)?7.2:5.8)+.1-moving*(humanPlayer(p)?.065:.10)-(height<.45?.13:0),.2,1);if(k==='drive'&&height<1.25)q-=receiveProfile(ball)?.035:.18;if(k==='dink'&&Math.abs(p.y)>13)q-=.20;if(k==='drop'&&Math.abs(p.y)<9)q-=.08;if(k==='dink'&&power>.85)q-=.12;if(k==='reset'){q+=.14*(1-moving);q-=.18*moving+Math.max(0,power-.58)*.8;if(!incomingFast(ball))q-=.12;if(height<.55)q-=.25;}if(k==='counter'){if(!incomingFast(ball))q-=.22;if(height<1.3)q-=.28;}if(k==='speedup'&&height<1.65)q-=.30;if(k==='roll'&&(ball.bounces||height<2.15||Math.abs(p.y)>13))q-=.40;if(k==='smash'&&height<5.1)q-=.45;
 const [lo,hi]=receiveZone(k,ball),miss=Math.max(0,lo-raw,raw-hi);q-=miss*(humanPlayer(p)?.30:.42);
 if(chickenWing(p,ball))q-= ['block','reset'].includes(k)?.09:.30+power*.12;
 if(k==='deadDink'&&power>.55)q-=.30;if(k==='block'&&power>.65)q-=.18;
 if(lowAttack(k,ball))q-=receiveProfile(ball)?clamp((receiveHeight(k,ball)-ball.z)*.09,0,.09):clamp((NET-ball.z)*.085,0,.19);
 if(incomingFast(ball)&&ball.z<.8&&Math.abs(p.y)>K+1&&Math.abs(p.y)<17&&!['reset','block','drop','dink','deadDink'].includes(k))q-=.10;
 const comfortable=humanPlayer(p)?2.7:2.1;if(reach>comfortable)q-=(humanPlayer(p)?.032:.045)*(reach-comfortable);if(moving>.55&&ball.vx*(p.moveX||0)<-5)q-=.075;
 if(!['reset','block','deadDink'].includes(k))q-=Math.abs(ball.spin||0)*.025;
 if(receiveProfile(ball)){const r=receiveProfile(ball),off=clamp(Math.abs(height-receiveHeight(k,ball))/(r.tol*2.2),0,1);q-=off*.14+miss*.30+(!receiveTimingOK(ball)?.075:0);if(ball.kind==='servePower')q-=moving*.065;if(ball.kind==='serveSlice'&&height<.55&&k==='drive')q-=.08;}
 q-=Math.max(0,.55-timingQuality(p,k))*(humanPlayer(p)?.24:.36);return clamp(q,.18,1);}

function humanPlayer(p){return humanInputs.has(p.id);}
function contactReach(p,b=ball){return humanPlayer(p)?(b?.bounces===1?4.0:3.7):2.7;}
function contact(p){if(phase!=='rally'||!ball||ball.bounces>=2||ball.from===p.team||side(ball.y)!==p.team||ball.z<(humanPlayer(p)?.08:.12)||ball.z>(humanPlayer(p)?8.6:8.3))return false;if(shotCount<=2&&ball.bounces===0)return false;return dist(p,ball)<contactReach(p);}
function runSpeed(p){return humanInputs.has(p.id)?13.8:p.team===0?15:[12,14.2,17][difficulty];}
// Extend only the rebound, not the incoming shot. Preserve the intended short/long carry.
function rebound(b,at){const pr=profile(b.kind),spin=clamp(b.spin||0,-2,2),top=Math.max(0,spin),back=Math.max(0,-spin),soft=['dink','drop','reset','deadDink','aggressiveDink','block'].includes(b.kind),dead=b.kind==='deadDink',pop=b.resetPop||0;
 const t=bounceTime(b),impact=Math.abs(b.vz-b.g*t),lo=dead?1.6:soft?2.1:3.2,hi=b.kind==='lob'||b.kind==='serveLob'?14:11;
 const baseVz=clamp(impact*pr.bounce*(1+.15*top-.24*back),lo,hi);
 // Retain an accessible return window even for low slices. The effective rebound gravity is an arcade assist.
 const heightFloor=dead?.24+.32*pop:soft?Math.max(.30,.49-.12*back):Math.max(.43,.85-.24*back),stretch=(soft?1.46:1.25)*(1+.16*back+(dead?.18:0));
 const raisedVz=Math.min(b.kind==='smash'?Math.sqrt(2*pr.g*1.65):Infinity,Math.max(baseVz,Math.sqrt(2*pr.g*heightFloor))),g=pr.g/(stretch*stretch),vz=raisedVz/stretch;
 const carry=dead?clamp(.026+.16*pop,.018,.22):clamp((pr.carry+(['reset','block'].includes(b.kind)?.22*pop:0))*(1+.26*top+.10*back),.045,1.12);
 const carryScale=dead?1/stretch:back>0?(.86+.14*Math.min(1,baseVz/raisedVz))/stretch:1/stretch;
 const lateral=!dead&&['dink','aggressiveDink'].includes(b.kind)&&Math.abs(b.vx)>Math.abs(b.vy)*.65?1.22:1;
 return {x:at.x,y:at.y,z:0,ax:0,vx:((b.vx+(b.ax||0)*t)*carry*lateral+(b.kind==='serveSlice'?-(players[b.last]?.lane||1)*3.8:0))*carryScale,vy:b.vy*carry*carryScale,vz,g};}
// Deterministic tape response: impact height, horizontal speed, descent and spin determine the outcome.
function netTapeResponse(b,x,z,vx,vz){
 const h=z-NET,forward=Math.abs(b.vy),spin=b.spin||0,dir=Math.sign(b.vy)||1;
 if(h>=-.18){b.tapeImpact={x,y:0,z:NET,age:b.age,at:clock};}
 if(h<-.14||(h<-.045&&vz<-11&&forward<22)||(h<-.105&&forward<9)){b.x=x;b.y=-dir*.035;b.z=Math.max(0,z);b.netOutcome='rejected';return false;}
 const glance=forward>23&&h>-.09,roll=!glance&&(vz>-.8||spin>.55)&&h>-.09;
 const scale=glance?clamp(.40+h*1.8,.27,.58):roll?.24:.10;
 b.x=x;b.y=dir*.035;b.z=NET+.06;b.vx=vx*(glance?.55:roll?.28:.12);b.vy=dir*forward*scale;
 b.vz=glance?clamp(vz*.32,-7,2):roll?1.8:-1.1;b.ax=0;b.spin=spin*(glance?.55:.25);b.netCord=true;b.netOutcome=glance?'glance':roll?'roll':'drop';b.netContactAge=b.age;
 const t=bounceTime(b),land=predict(b,t);b.landX=land.x;b.landY=land.y;b.landT=b.age+t;b.approachSafe=safeApproach(b);return true;
}
function intercept(p){const b=ball;if(!b)return null;const t=bounceTime(b),speed=runSpeed(p),delay=Math.max(0,(p.recoverUntil||0)-clock,humanInputs.has(p.id)?0:Math.max(0,.15-b.age));let best=null,bestCost=Infinity;
 const evaluate=(q,when,volley)=>{if(side(q.y)!==p.team||Math.abs(q.y)>24.8||Math.abs(q.x)>12||q.z<.15||q.z>7.4)return;const depth=Math.abs(q.y),canStep=!volley&&depth<K-1.25;let pos={x:clamp(q.x,-11.5,11.5),y:sign(p.team)*clamp(depth+1.25,canStep?1.7:K+.65,24)};if(dist(pos,q)>2.4)return;const distance=Math.max(0,dist(p,pos)-1.65),available=Math.max(0,when-delay),late=Math.max(0,distance/speed-available),cost=late*6+when*.20+distance*.012+(Math.abs(pos.y)<K+.25?.12:0)+(receiveProfile(b)?Math.abs(q.z-receiveHeight('drive',b))*.10:0);if(cost<bestCost){bestCost=cost;best=pos;}};
 if(!b.bounces){if(shotCount>2)for(let i=1;i<=6;i++){const dt=t*i/7;evaluate(predict(b,dt),dt,true);}const at=predict(b,t),r=rebound(b,at),next=2*r.vz/r.g;for(let i=1;i<=6;i++){const dt=next*i/7;evaluate(predict(r,dt),t+dt,false);}if(!best)best={x:at.x,y:sign(p.team)*Math.max(K+.65,Math.abs(at.y)+1.25)};}
 else{for(let i=1;i<=6;i++){const dt=t*i/7;evaluate(predict(b,dt),dt,false);}if(!best){const q=predict(b,t*.45);best={x:q.x,y:sign(p.team)*Math.max(Math.abs(q.y)<K-1.25?1.7:K+.65,Math.abs(q.y)+1.25)};}}
 const minDepth=b.bounces&&Math.abs(best.y)<K+.65?1.7:K+.65;return{x:clamp(best.x,-11.5,11.5),y:sign(p.team)*clamp(Math.abs(best.y),minDepth,24)};}
// Fixed 40% movement assist; manual input still overrides it.
function assistMove(p,t,dt,receiving){if(t&&ball&&dt>0)move(p,t.x,t.y,dt,(receiving||Math.abs(p.y)<K+.65?13.8:7)*ASSIST_STRENGTH*(splitHold(p)?.58:1));}
// Acceleration-limited movement, expressed in simulation seconds. No change to top speed.
function motionStep(p,tx,ty,dt){if(!(dt>0))return;const vx=p.mvX||0,vy=p.mvY||0,slowing=Math.hypot(tx,ty)<Math.hypot(vx,vy)-.01||vx*tx+vy*ty<0,tau=slowing?.045:.060,a=1-Math.exp(-dt/tau),dx=tx*dt+(vx-tx)*tau*a,dy=ty*dt+(vy-ty)*tau*a,ox=p.x,oy=p.y;
 p.mvX=vx+(tx-vx)*a;p.mvY=vy+(ty-vy)*a;p.x=clamp(ox+dx,-12.1,12.1);p.y=sign(p.team)*clamp(sign(p.team)*(oy+dy),.9,25);if(Math.abs(p.x-ox-dx)>1e-6)p.mvX=0;if(Math.abs(p.y-oy-dy)>1e-6)p.mvY=0;if(Math.hypot(p.mvX,p.mvY)<.035)p.mvX=p.mvY=0;p.speed=Math.hypot(p.mvX,p.mvY);p.moveX=p.speed?p.mvX/p.speed:0;p.moveY=p.speed?p.mvY/p.speed:0;}
function move(p,x,y,dt,speed){const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),v=Math.min(speed,d/.10);p.motionAt=clock;motionStep(p,d>.005?dx/d*v:0,d>.005?dy/d*v:0,dt);}
function coastIdle(dt){for(const p of active)if(p.motionAt!==clock)motionStep(p,0,0,dt);}

function defaultDepth(pr){return pr.defaultDepth??(pr.deep[0]+pr.deep[1])/2;}
function dinkAimX(p){return Math.abs(p.x)<1.5?0:-Math.sign(p.x)*7.8;}
function targetFor(p,kind,q,power,user,preview=false){const dir=-sign(p.team),op=teamPlayers(1-p.team),pr=profile(kind),a=user?aim:null;let tx=['dink','deadDink','aggressiveDink'].includes(kind)?dinkAimX(p):0,ty=kind==='drive'&&shotCount===1?19.1:defaultDepth(pr);
 if(a){tx=a.x;ty=clamp(Math.abs(a.y),...pr.deep);}else if(!user){let best=-Infinity;const depths=kind==='drive'?(shotCount===1?[18.2,19.4,20.2]:[8.6,13.5,19.4]):kind==='lob'?[19,21]:kind==='smash'?[8.5,11.5,14]:['drop','dink','reset','deadDink','aggressiveDink','block'].includes(kind)?[pr.deep[0]+.5,defaultDepth(pr),pr.deep[1]-.25]:[defaultDepth(pr)];for(const depth of depths)for(const x of [-8,-4,0,4,8]){let c=Infinity;for(const rival of op)c=Math.min(c,Math.hypot(rival.x-x,rival.y-dir*depth)+Math.max(0,(rival.recoverUntil||0)-clock)*3);const penalty=kind==='drive'&&shotCount!==1?.12*Math.abs(depth-10):0;c-=penalty;if(difficulty>0){const nearest=op.reduce((a,b)=>Math.hypot(a.x-x,a.y-dir*depth)<Math.hypot(b.x-x,b.y-dir*depth)?a:b);if((x-nearest.x)*sign(nearest.team)<0)c+=.35*difficulty;if(nearest.moveX&&Math.sign(x-nearest.x)!==Math.sign(nearest.moveX))c+=.48*difficulty;if(['drive','counter','punch','speedup','flick'].includes(kind)&&Math.abs(nearest.y)>10&&Math.abs(nearest.y)<17&&Math.abs(depth-Math.abs(nearest.y))<2)c+=1.25;}if(['drive','counter','punch','speedup','flick','roll'].includes(kind)&&op.length>1&&Math.abs(x-(op[0].x+op[1].x)/2)<2)c+=1.25;if(['dink','deadDink','aggressiveDink'].includes(kind)&&Math.abs(p.x)>1.5&&x*p.x<0)c+=1.4;c+=rand(0,.85);if(c>best){best=c;tx=x;ty=depth;}}}
 // Power changes speed/arc, with a small extra depth only for aggressive overcharge.
 if((kind==='drive'||kind==='smash')&&power>.88)ty+=(power-.88)*9;
 if(kind==='lob'&&power>.93)ty+=(power-.93)*4;
 if(kind==='dink'&&power>.82)ty+=(power-.82)*2.8;if(kind==='reset'&&power>.58)ty+=(power-.58)*5.5;
 if(['dink','deadDink','aggressiveDink'].includes(kind)){tx=clamp(tx,-8.9,8.9);ty=clamp(ty,1.6,5.35);}
 if(kind==='deadDink'&&power>.55)ty+=Math.max(0,power-.55)*4;
 if(['punch','flick','speedup'].includes(kind)&&!a&&user&&op.length){const victim=op.reduce((a,b)=>Math.abs(a.y)<Math.abs(b.y)?a:b);tx=clamp(victim.x+sign(victim.team)*.7,-9,9);}
 if(kind==='lob'&&!a&&op.every(o=>Math.abs(o.y)<11)){const deepLane=op.reduce((a,b)=>Math.abs(a.y)>Math.abs(b.y)?a:b);tx=clamp(-deepLane.x,-8.5,8.5);ty=21;}
 
 if(preview)return{x:tx,y:dir*ty};
 const error=(1-q)*(user?2.7:2.3)+Math.max(0,power-.9)*(kind==='drive'||kind==='smash'?5:1.8);
 if(!user&&Math.random()<(p.team===0?.04:[.09,.045,.02][difficulty])+(1-q)*.04){return Math.random()<.5?{x:Math.sign(tx||1)*rand(10.7,12),y:dir*ty}:{x:tx,y:dir*rand(22.8,24.5)};}
 return{x:tx+rand(-error,error),y:dir*(ty+rand(-error,error)*.55)};
}
function originalPowerZone(k){return ({deadDink:[.22,.43],aggressiveDink:[.43,.72],block:[.22,.49],punch:[.50,.80],flick:[.48,.77],dink:[.30,.59],reset:[.22,.48],drop:[.34,.66],roll:[.44,.76],lob:[.52,.82],smash:[.67,.94],drive:[.60,.91],counter:[.45,.78],speedup:[.52,.84],servePower:[.65,.93],serveTop:[.56,.86],serveSlice:[.42,.73],serveLob:[.52,.82]})[k]||[.35,.78];}
// Green range extends almost to full charge; safe soft shots keep their soft physical power.
function powerZone(k){const [lo,hi]=originalPowerZone(k);const cap=['reset','block','deadDink'].includes(k)?.97:['dink','drop','aggressiveDink','lob'].includes(k)?.96:['drive','roll'].includes(k)?.94:['counter','speedup','punch','flick','smash','servePower','serveTop'].includes(k)?.92:.95;return [lo,Math.max(cap,hi)];}
function physicalPower(k,raw){const [,hi]=originalPowerZone(k),cap=powerZone(k)[1];return raw<=hi?raw:raw<=cap?hi:hi+(1-hi)*(raw-cap)/(1-cap);}
function markFeedback(p,k,q,power){const [lo,hi]=receiveZone(k,ball),actual=physicalPower(k,power);p.feedbackAt=clock;p.feedbackPower=power;p.feedbackKind=k;p.feedbackTiming=timingQuality(p,k);p.feedbackScore=q;p.feedbackLo=lo;p.feedbackHi=hi;
 const awkward=ball&&chickenWing(p,ball)&&!['block','reset'].includes(k),pop=(['deadDink','block'].includes(k)&&actual>.65)||(k==='reset'&&actual>.75),late=ball?.bounces===1&&ball.vz<0&&ball.z<.40;
 const soft=['reset','block','deadDink','dink','drop'].includes(k),perfect=!awkward&&!pop&&!late&&q>=(soft?.74:.80)&&p.feedbackTiming>=(soft?.59:.68)&&power>=lo&&power<=hi;
 p.feedbackPerfect=perfect;p.feedbackLabel=awkward?'CHICKEN WING':pop?'POP-UP':late?'LATE':perfect?'PERFECT':k==='reset'&&q>=.64&&actual<=.58?'SOFT RESET':ball&&p.feedbackTiming<.48&&ball.vz>0?'EARLY':q<.48?'OFF BALANCE':power>hi?'OVERCHARGED':power<lo?'LIGHT CONTACT':receiveProfile(ball)&&!receiveTimingOK(ball)?'ADJUST TIMING':'GOOD';}
function hit(p,kind,power,user){if(!contact(p))return false;if(ball.bounces===0&&Math.abs(p.y)<K+.1){finishPoint(1-p.team,'Kitchen volley fault');return true;}
 const k=effectiveKind(p,kind);let q=contactQuality(p,k,power);
 if(!user)q+= [-.12,.05,.19][difficulty]+rand(-.08,.08);q=clamp(q,.18,1);
 markFeedback(p,k,q,power);
 const actual=physicalPower(k,power)*(lowAttack(k,ball)&&q<.67?.82:1),target=targetFor(p,k,q,actual,user);trajectory(p,target,k,q,actual,false,k);if(user)aim=null;setStatus(p.name+' · '+shotName(k));return true;
}
function queueShot(kind,power=.5){if(paused)return;if(myServe()){if(isServeKind(kind))serveBall(kind,power);return;}if(isServeKind(kind))return;if(phase!=='rally')return;audioUnlock();if(hit(players[0],kind,power,true))return;queued={kind,power,until:clock+SHOT_BUFFER};setStatus(kind[0].toUpperCase()+kind.slice(1)+' ready for return');}
function resetPractice(){cancelCharge();queued=null;aim=null;ball=null;shotCount=2;rally=0;receiverBall=null;practiceTarget=drill==='mixed'?kinds[Math.floor(Math.random()*4)]:drill;const u=players[0],m=players[2];u.x=practiceTarget==='serve'?4.8:0;u.y=practiceTarget==='dink'?9:practiceTarget==='lob'?11:practiceTarget==='serve'?23:20;m.x=0;m.y=practiceTarget==='dink'? -8.5:-17;u.speed=u.mvX=u.mvY=u.moveX=u.moveY=0;u.motionAt=-1;serverId=practiceTarget==='serve'?0:2;phase='serve';serveAt=clock+.85;u.lane=1;scoreUI();setStatus(practiceTarget==='serve'?'Practice serve · hold, aim, release':'Practice '+practiceTarget+' · incoming feed');syncPads();}
function practiceFeed(){const p=players[2],near=practiceTarget==='dink',target={x:rand(-5,5),y:near?rand(3.8,6.5):practiceTarget==='lob'?rand(8,12):rand(15,19)};trajectory(p,target,near?'dink':'drive',1,.5);setStatus('Practice '+practiceTarget+' · return the feed');}
function aiKind(p,b){const y=Math.abs(p.y),op=teamPlayers(1-p.team),forward=op.every(o=>Math.abs(o.y)<10.8),deep=op.every(o=>Math.abs(o.y)>13),style=p.team===0?'balanced':aiStyle,fast=Math.hypot(b.vx,b.vy)>27||['drive','smash','servePower','serveTop'].includes(b.kind);
 if(canSmash(p)&&tacticalAllowed(p,'smash',b,shotCount))return 'drive';if(fast&&b.z<3.8&&y<13&&tacticalAllowed(p,'reset',b,shotCount))return 'reset';if(b.z<1.2)return y<12?'dink':'drop';if(shotCount===2&&style!=='banger')return Math.random()<.78?'drop':'drive';if(y<12&&deep)return 'dink';if(forward&&y<14&&b.z>1.8&&Math.random()<(style==='lobber'?.72:.23))return 'lob';if(style==='banger'&&y>8&&Math.random()<.77)return 'drive';if(style==='wall')return y<12?'dink':'drop';if(y<11)return Math.random()<(style==='dinker'?.9:.66)?'dink':'drive';return Math.random()<.65?'drop':'drive';}
// Evaluate the ball at the opponent's kitchen line, not just its shot name.
function safeApproach(b){if(!b||!['drop','reset','dink','deadDink','aggressiveDink','block'].includes(b.kind)||Math.abs(b.landY)>K+.15||Math.abs(b.landX)>X)return false;
 const t=bounceTime(b),at=predict(b,t),r=rebound(b,at),apex=r.vz*r.vz/(2*r.g);const netT=-b.y/b.vy,net=netT>=0&&netT<=t?predict(b,netT).z:NET;
 return net<NET+1.45&&apex<1.8&&!(b.resetPop>.27);}
function likelyOut(b){if(!b||b.bounces||b.serve)return false;const q=predict(b,bounceTime(b)),margin=[1.8,.75,.38][difficulty];return Math.abs(q.x)>X+margin||Math.abs(q.y)>Y+margin||side(q.y)===b.from;}
function splitHold(p){return clock>=(p.splitAt??1e9)&&clock<(p.splitAt??-1)+.085;}
function lowAttack(k,b){return ['drive','speedup','punch','counter','flick','roll'].includes(k)&&b.z<NET;}
function supportPosition(p,rec,b){
 const mate=teamPlayers(p.team).find(o=>o!==p),own=b.from===p.team,depth=Math.abs(p.y),soft=['drop','dink','reset','deadDink','aggressiveDink','block'].includes(b.kind);let y=shotCount<=2?17.5:8.55;
 const threatX=own?b.landX:b.x*.45+b.landX*.55,shift=clamp(threatX*.39,-3.6,3.6);let x=mode==='singles'?shift*.5:clamp(p.lane*4.65+shift,-9.15,9.15);
 if(mate){const left=p.lane<0;if(left)x=Math.min(x,mate.x-3.1);else x=Math.max(x,mate.x+3.1);x=clamp(x,-9.5,9.5);}
 if(shotCount===1){y=own?21:8.5;}
 else if(shotCount===2){y=own?8.35:Math.max(18,Math.abs(b.landY)-.6);}
 else if(own&&soft){y=depth<K+.8?8.25:b.approachSafe?Math.max(8.25,(p.approachStart??depth)-6.5):Math.max(8.5,p.approachStart??depth);}
 else if(own&&['drive','speedup','punch','flick','counter'].includes(b.kind)){const hitter=players[b.last];const bake=hitter&&hitter.id!==p.id&&Math.abs(hitter.y)>13&&shotCount>=3;y=bake&&b.contactScore>=.65?Math.max(8.3,(p.approachStart??depth)-5):depth>13?Math.max(11,(p.approachStart??depth)-2.8):8.6;}
 else if(!own&&Math.abs(b.landY)>15&&['lob','drive','servePower','serveTop','counter'].includes(b.kind))y=clamp(Math.abs(b.landY)-2,13,20);
 else if(mate&&Math.abs(mate.y)>14)y=Math.max(9,Math.abs(mate.y)-4);
 if(!own&&rec===mate&&Math.abs(mate.y)<K)y=8.3;if(!own&&b.kind==='drop'&&b.approachSafe===false&&depth>12)y=Math.max(y,depth-1);if(!own&&shotCount>2&&depth>10&&depth<17&&incomingFast(b))y=Math.max(K+.8,depth);if(!own&&b.kind==='lob'&&Math.abs(b.landY)>17)y=Math.max(y,Math.abs(b.landY)-2);
 if(depth<K+.65)x=p.x; // Retreat vertically before sliding laterally.
 return{x,y:sign(p.team)*Math.max(K+.8,y)};
}
function ballContactBand(k,b=ball){const r=receiveProfile(b);if(r){const h=receiveHeight(k,b);return [Math.max(.15,h-r.tol),h+r.tol];}const ideal=idealHeight(k);let tol=.85;if(['reset','block','deadDink'].includes(k))tol=1.1;else if(['dink','drop','aggressiveDink'].includes(k))tol=.92;else if(['drive','roll','lob'].includes(k))tol=.8;else if(['counter','speedup','punch','flick'].includes(k))tol=.62;else if(k==='smash')tol=.95;return [Math.max(.25,ideal-tol*1.18),Math.min(8.3,ideal+tol*1.18)];}
function smartBufferReady(p,pending,b=ball){if(!pending||!b||!contact(p))return false;const k=pending.kind,[low,high]=ballContactBand(k);const within=b.z>=low&&b.z<=high;const descending=receiveProfile(b)?receiveTimingOK(b):b.bounces?b.vz<=.25:b.vz<=0;const legal=tacticalAllowed(p,k,b,shotCount);const urgent=(pending.until-clock)<=.06;if(!legal)return urgent&&legalContact(p);if(within&&descending)return true;const next=predict(b,.10),leaving=dist(p,next)>=contactReach(p,b)||(b.bounces===1&&next.z<.12);return legalContact(p)&&(urgent||leaving);}

function update(dt){clock+=dt;if(toastUntil>0&&clock>=toastUntil){$('toast').style.opacity='0';toastUntil=0;}if(phase==='menu'||paused)return;if(phase==='over'){if(clock>=nextAt){paused=true;$('overlay').hidden=false;$('menuTitle').textContent=score[0]>score[1]?'Match won':'Match over';$('menuText').textContent=`${score[0]}–${score[1]} · Longest rally ${best} shots`; $('start').textContent='Play again';$('resume').hidden=true;}return;}if(phase==='point'){if(clock>=nextAt)resetServe();return;}
if(pendingPoint){if(clock>=pendingPoint.until){const winner=pendingPoint.winner;pendingPoint=null;finishPoint(winner,'Double bounce');}return;}
if(phase==='serve'){if(!humanInputs.has(serverId)){const p=players[serverId];if(!p.prepKind&&mode!=='practice')p.prepKind=chooseAIServe();p.prepCharge=clamp(1-(serveAt-clock)/.55,.15,1);if(clock>=serveAt){if(mode==='practice')practiceFeed();else serveBall();}}return;}
const b=ball;if(!b)return;let rec=receiver(),user=players[0];
for(const p of active){const input=humanInputs.get(p.id);if(input){
 const len=Math.hypot(input.x,input.y);
 if(len>.025){move(p,p.x+input.x*20,p.y+input.y*20,dt,14.5*Math.min(1,len)/PACE);input.manualUntil=clock+.32;}
 else if(clock>=input.manualUntil){const receiving=rec===p,t=receiving?intercept(p):supportPosition(p,rec,b);assistMove(p,t,dt,receiving);}
 }else{if(rec===p){if(likelyOut(b)||b.age<[.22,.18,.13][difficulty])continue;const t=intercept(p);if(t)move(p,t.x,t.y,dt,runSpeed(p)*(clock<(p.recoverUntil||0)?.44:splitHold(p)?.60:1));}
 else{const t=supportPosition(p,rec,b);move(p,t.x,t.y,dt,Math.abs(p.y)<K+.65?11:clock<(p.recoverUntil||0)?3.8:9.5);}}
}
coastIdle(dt);
for(const p of active){if((p.volleyMomentumUntil||0)>clock){if(Math.abs(p.y)<=K+.1){p.volleyMomentumUntil=0;finishPoint(1-p.team,'Kitchen momentum fault');return;}if((p.speed||0)<.5||p.moveY*sign(p.team)>=0)p.volleyMomentumUntil=0;}}

for(const p of active){const input=humanInputs.get(p.id);if(!input||!input.pending)continue;const s=input.pending;if(s.until<clock||s.rallyId!==rallyId||s.shotCount!==shotCount||ball.from===p.team){input.pending=null;clearAIPrep(p);continue;}if(legalContact(p)&&smartBufferReady(p,s)){aim=s.aim;input.pending=null;if(hit(p,s.kind,s.power,true)){aim=null;return;}aim=null;}}
for(const p of active)if(!humanInputs.has(p.id)){if(p!==rec)clearAIPrep(p);else{aiPlan(p,b);if(p.prepKind)p.prepCharge=clamp(.36+(clock-p.prepStarted)/.40,.36,1);}}if(clock>=aiAt&&b.age>=[.23,.18,.13][difficulty]&&rec&&!humanInputs.has(rec.id)&&legalContact(rec)&&!likelyOut(b)&&(!receiveProfile(b)||smartBufferReady(rec,{kind:rec.prepKind||'drive',until:clock+.2},b))){if(hit(rec,rec.prepKind||aiKind(rec,ball),aiReturnPower(rec),false))return;}
 const oldY=b.y,oldX=b.x,oldZ=b.z,oldVz=b.vz,oldVx=b.vx,ax=b.ax||0;b.age+=dt;b.x+=b.vx*dt+.5*ax*dt*dt;b.vx+=ax*dt;b.y+=b.vy*dt;b.z+=b.vz*dt-.5*b.g*dt*dt;b.vz-=b.g*dt;const impactT=b.z<=0?clamp((oldVz+Math.sqrt(oldVz*oldVz+2*b.g*Math.max(0,oldZ)))/b.g,0,dt):Infinity;if(!b.netPassed&&oldY*b.y<=0&&Math.abs(oldY-b.y)>.001&&(-oldY/b.vy)<=impactT){b.netPassed=true;const cross=clamp(-oldY/(b.y-oldY),0,1)*dt;const netZ=oldZ+oldVz*cross-.5*b.g*cross*cross;if(netZ<NET+.045&&Math.abs(oldX+oldVx*cross+.5*ax*cross*cross)<=10.8){const nx=oldX+oldVx*cross+.5*ax*cross*cross,nvx=oldVx+ax*cross,nvz=oldVz-b.g*cross;
 if(netTapeResponse(b,nx,netZ,nvx,nvz)){receiverBall=null;receiverId=null;setStatus('Net cord · '+b.netOutcome);tone('bounce2');return;}finishPoint(1-b.from,'Net fault');return;}}
if(b.z<=0){const groundT=impactT;b.x=oldX+oldVx*groundT+.5*ax*groundT*groundT;b.vx=oldVx+ax*groundT;b.y=oldY+b.vy*groundT;b.vz=oldVz-b.g*groundT;b.z=0;if(b.bounces===0){const targetTeam=1-b.from;if(side(b.y)!==targetTeam||Math.abs(b.x)>X+.04||Math.abs(b.y)>Y+.04){finishPoint(targetTeam,'Out');return;}if(b.serve&&(Math.abs(b.y)<=K+.04||b.x*players[b.last].lane>=0)){finishPoint(targetTeam,'Service fault');return;}b.bounces=1;b.firstBounce={x:b.x,y:b.y,at:clock};const rb=rebound({...b,z:0},{x:b.x,y:b.y});b.vz=rb.vz;b.vx=rb.vx;b.vy=rb.vy;b.g=rb.g;b.ax=0;const remainder=dt-groundT;b.x+=b.vx*remainder;b.y+=b.vy*remainder;b.z=Math.max(0,b.vz*remainder-.5*b.g*remainder*remainder);b.vz-=b.g*remainder;if(mode==='practice'&&b.from===0){const correct=practiceTarget==='serve'?b.serve:drill==='mixed'||b.kind===practiceTarget||(practiceTarget==='drive'&&['smash','counter','speedup'].includes(b.kind))||(practiceTarget==='dink'&&b.kind==='reset')||(practiceTarget==='drop'&&b.kind==='roll');tone('bounce1');finishPoint(correct?0:1,correct?'Legal landing':'Use the selected drill shot');return;}tone('bounce1');setStatus(rec===user?'First bounce · return now':'First bounce · rally');}else{b.bounces=2;b.secondBounce={x:b.x,y:b.y,at:clock};tone('bounce2');pendingPoint={winner:b.from,until:clock+.14};setStatus('Second bounce');return;}}
if(Math.abs(b.x)>27||Math.abs(b.y)>38){finishPoint(b.bounces?b.from:1-b.from,'Out');return;}
if(hold)setStatus(legalContact(user)?'Release now · ball in reach':'Charging '+effectiveKind(user,hold.kind)+' · release to swing');else if(rec===user&&legalContact(user)&&!queued)setStatus('Ball in reach · release your shot');else if(rec===user&&!queued&&ball.from!==0)setStatus(shotCount<=2&&!ball.bounces?'Let it bounce first':'Incoming · move to the ball');}

syncPads=()=>{};scoreUI=()=>{};audioUnlock=()=>{};tone=k=>{eventSeq++;eventKind=k;};showToast=t=>{toast=t;};setStatus=t=>{status=t;};cancelCharge=()=>{hold=null;};
const oldReset=resetServe;resetServe=()=>{pendingPoint=null;rallyId++;history.length=0;lastHistory=-1;for(const v of humanInputs.values())v.pending=null;for(const p of players){clearAIPrep(p);p.swingAt=-10;}toast='';pointResult=null;oldReset();};
players=slots.map((s,id)=>({id,name:s.name,team:id<2?0:1,lane:(id%2===0?1:-1)*sign(id<2?0:1),x:0,y:0,vx:0,vy:0}));
active=players.slice();mode='doubles';difficulty=1;PACE=.8;serverTeam=0;serverId=0;serveNumber=2;score=[0,0];
for(let id=0;id<4;id++)if(slots[id].human)humanInputs.set(id,{x:0,y:0,manualUntil:0,pending:null});
resetServe();
const validKinds=new Set(kinds.concat(serveKinds,['reset','counter','speedup','roll','smash','deadDink','aggressiveDink','block','punch','flick']));
function remember(){if(phase!=='rally'||!ball||ball.bounces>=2||clock-lastHistory<.014)return;lastHistory=clock;history.push({clock,rallyId,shotCount,ball:{...ball},players:players.map(p=>({...p}))});while(history.length>32||history[0].clock<clock-.32)history.shift();}
function lagHit(p,k,power,target,shown,maxAge){if(!ball||phase!=='rally'||!Number.isFinite(shown)||shown>clock+.04||clock-shown>maxAge+.03)return false;const candidates=history.filter(h=>h.rallyId===rallyId&&h.shotCount===shotCount&&clock-h.clock<=maxAge&&Math.abs(h.clock-shown)<=.045).sort((a,b)=>Math.abs(a.clock-shown)-Math.abs(b.clock-shown));for(const h of candidates){const old=ball,oldPos={x:p.x,y:p.y,speed:p.speed};ball=h.ball;Object.assign(p,{x:h.players[p.id].x,y:h.players[p.id].y,speed:h.players[p.id].speed});if(!legalContact(p)){ball=old;Object.assign(p,oldPos);continue;}aim=target;const ok=hit(p,k,power,true);Object.assign(p,oldPos);aim=null;if(!ok)ball=old;else pendingPoint=null;return ok;}return false;}const number=(v,fallback=0)=>typeof v==='number'&&Number.isFinite(v)?v:fallback;
return {
 step(dt){if(phase==='over')return;update(dt*PACE*tickFocus(dt,p=>humanInputs.has(p.id)));remember();if(phase!==lastPhase){if(phase!=='rally')for(const v of humanInputs.values())v.pending=null;lastPhase=phase;}},
 input(id,m){const v=humanInputs.get(id);if(!v)return;v.x=clamp(number(m.x),-1,1);v.y=clamp(number(m.y),-1,1);const p=players[id];p.prepKind=validKinds.has(m.prep)&&((phase==='serve'&&serverId===id&&isServeKind(m.prep))||(phase==='rally'&&!isServeKind(m.prep)))?m.prep:null;p.prepCharge=p.prepKind?clamp(number(m.charge),0,1):0;if(!p.prepKind&&v.pending&&v.pending.until>=clock&&v.pending.shotCount===shotCount){p.prepKind=v.pending.kind;p.prepCharge=v.pending.power;}},
 shot(id,m,maxAge=.12){const v=humanInputs.get(id);if(!v||!validKinds.has(m.kind))return;if(m.rallyId!==undefined&&m.rallyId!==rallyId)return;if(m.shotCount!==undefined&&m.shotCount!==shotCount)return;const p=players[id];p.prepKind=null;p.prepCharge=0;const k=m.kind,power=clamp(number(m.power,.5),.18,1),target=m.aim&&typeof m.aim==='object'?{x:clamp(number(m.aim.x),-10,10),y:-sign(p.team)*clamp(Math.abs(number(m.aim.y)),1.5,22)}:null;
  if(phase==='serve'&&id===serverId&&isServeKind(k)){aim=target;serveBall(k,power);aim=null;}
  else if(phase==='rally'&&!isServeKind(k)){if(lagHit(p,k,power,target,m.viewClock,clamp(maxAge,.06,.24)))return;if(pendingPoint)return;if(contact(p)){aim=target;hit(p,k,power,true);aim=null;}else if(ball&&ball.from!==p.team){v.pending={kind:k,power,aim:target,until:clock+SHOT_BUFFER,rallyId,shotCount};p.prepKind=k;p.prepCharge=power;}}
 },
 reconnect(id,name){humanInputs.set(id,{x:0,y:0,manualUntil:0,pending:null});players[id].name=name;clearAIPrep(players[id]);},
 disconnect(id){humanInputs.delete(id);clearAIPrep(players[id]);players[id].name='AI '+(id+1);},
 state(){return {focusRate,focusActive:focusLeft>0,rallyId,players:active,ball,score,serverTeam,serverId,serveNumber,phase,shotCount,clock,rally,best,lastHitter,status,eventSeq,eventKind,toast,pointResult,humans:[...humanInputs.keys()]};}
};
};
