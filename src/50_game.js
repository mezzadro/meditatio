// Simulation: player, breath, enemies, hazards, rooms.
const META=loadPart('meta');
const saveMeta=()=>Store.set('meta',META);
if(Store.raw('meta')!==null)saveMeta(); // an upgraded save is written back at once
const shop=id=>META.shop[id]||0;
let run=null,L=null,rm=null,pl=null,ents=[],bul=[],hz=[],parts=[],texts=[],picks=[],bosses=[],covers=[],marks=[];
const G_={t:0,stop:0,shake:0,flash:0,clock:0,phase:1,bg:null,trans:null,banner:null,gaze:null,waves:[],waveT:0,fight:false,belt:null,black:0,over:null,choiceT:0,clockHold:0,flow:null,flowT:0,thr:null,bar:0,cause:'',tut:0,deadT:0,cs:null,synQ:[],syn:null,lost:null};
const GS=G_;
const BR={t:0,P:4,i:0,open:false,peak:false,start:false};
const bi=()=>run.level, BM=()=>BIOMES[run.level];
const PHT=[[75,165],[85,185],[100,215],[1e9,1e9],[80,175],[82,180],[84,185],[84,188]];let PH2=75,PH3=165;

function newRun(seed,k){
  META.runs++;saveMeta();
  const hp=5+shop('hp')+(OPT.assist?3:0);
  run=mergeDefaults(DEFAULT_SAVE_STATE.run,{seed:seed||('R'+(Date.now()%1e9).toString(36).toUpperCase()),level:0,agent:META.agent,selectedAgentClass:classOf(k),hp,max:hp,assist:OPT.assist,introVariant:introLevel(),al:Math.min(META.alert||0,META.alertMax||0)});
  GS.syn=null;GS.synQ=[];run.wallet.coins=4*shop('coins');if(shop('start'))run.acquiredUpgrades.push({id:pickMods(RNG(run.seed+'start'),0,1,null,'start')[0],floor:-1});refreshSynergies(false);
}
function snapshot(){if(!CS.pv)Store.set('run',run);}
let resuming=false,savedAt=0; // Continue puts the floor back; every other start builds it new
function autosave(){run.floor=captureFloor();savedAt=GS.t;snapshot();}
function saveNow(){if(run&&L&&screen==='play'&&!CS.pv&&!GS.fight&&!GS.over&&!GS.thr&&!GS.cs&&!GS.deadT&&!GS.trans)autosave();} // on entering a room, then once a second while no fight is on: a fight is resumed from its door
function startLevel(){const back=resuming?run.floor:null;resuming=false;GS.cs=null;GS.banner=null;if(AU.hd)AU.hold(false);pl=pl||mkPlayer();shopInit();{const q=GS.synQ;refreshSynergies(false);GS.synQ=q;}snapshot();L=genLevel(run.seed,run.level);L.print=floorPrint(L);GS.met={};[PH2,PH3]=PHT[run.level];GS.clock=run.carry||0;run.carry=0;GS.phase=phaseOf();pl=mkPlayer();pl.res=resFloor();pl.fuse=pl.lung=true;GS.trail=GS.steps=null;GS.gaze=null;GS.over=null;GS.deadT=0;GS.thr=null;GS.trans=null;GS.cause='';GS.stop=0;GS.storm=null;GS.heatSaid=GS.mounted=GS.torchSaid=false;GS.seen=GS.dk=GS.dq=GS.dqN=null;BR.t=0;BR.i=0;
  GS.tut=(run.level===0&&!META.tut)?1:0;
  const ok=back&&restoreFloor(back),q=ok?back.player||{}:0;if(ok){GS.clock=back.clock;GS.phase=phaseOf();if(Number.isFinite(q.res))pl.res=clamp(q.res,resFloor(),RM()*.95);if(q.ammo>0)pl.ammo=Math.min(magSize(),F(q.ammo));pl.fuse=q.fuse!==false;pl.lung=q.lung!==false;}
  if(!ok)run.tro.hurt=false;
  if(!ok&&!run.floorCleared){pl.res+=run.resCarry||0;run.resCarry=0;} // what was drawn from the Sitter is felt on the next floor
  if(run.floorCleared&&run.level!==LAST)L.rooms[L.core].cleared=true;
  if(!run.floorCleared&&(!ok||back.currentRoom!==L.core)){run.sagesEncounterState=clone(DEFAULT_SAVE_STATE.run.sagesEncounterState);run.preBossAttritionSnapshot=null;}
  enterRoom(ok?back.currentRoom:L.cur,ok&&DOOR[back.from]?back.from:null);if(ok&&rm.cleared&&Number.isFinite(q.x)&&Number.isFinite(q.y)){pl.x=clamp(q.x,20,460);pl.y=clamp(q.y,40,220);unstickP();}
  if(ok&&onDesert()){if(Number.isFinite(back.thermalExposure))pl.thermalExposure=clamp(back.thermalExposure,0,1);GS.mounted=back.mounted===true&&!!GS.camel&&!!rm.cleared;}
  if(ok&&onDeep())pl.torchActive=back.torchActive===true;
  autosave();GS.trans={t:0,k:null,d:.35,half:true};}
function mkPlayer(){return{x:240,y:150,vx:0,vy:0,kx:0,ky:0,still:false,stillT:0,cd:0,res:0,ammo:magSize(),rel:0,fireT:0,dash:0,dashCd:0,dx:1,dy:0,inv:0,dir:0,fl:false,walk:0,aim:0,held:0,moving:false,gun:0,ax:240,ay:100,free:0,hitF:0,slowT:0,syncCritTimer:0,critMax:SYNC.crit,brakeT:0,fuse:true,lung:true,carbon:true,press:true,office:true,clean:true,grazed:0,syncBar:-9,syncRun:0,thermalExposure:0,torchActive:false,sun:false,resPause:0,resFl:0,streak:0,lastKill:-9,charge:0,cuts:null,hand:1,noise:0,quiet:0,bind:null,wordN:0};}
// Permanent equipment (META.shop, never in the run): what it does here is all read through shop(id)
const dashWait=()=>.62*cls().dash*(1-.08*shop('dash'))*(has('bearing')?.75:1);
const magSize=()=>8+shop('ammo')*2+(has('drum')?4:0);
const auraR=()=>36*cls().aura*(1+.12*shop('aura'))*(has('tar')?1.3:1);
const phaseOf=()=>GS.clock>PH3?3:GS.clock>PH2?2:1;
function addSus(n){if(n>0){if(has('seal'))n*=.65;if(shop('cover'))n*=.75;}run.sus=clamp(run.sus+n,0,100);}
function banner(s,c,sub){GS.banner={s,c:c||P.W,t:0,sub};}
function float(s,x,y,c){texts.push({s,x,y,c:c||P.W,t:0});}
function spark(x,y,n,cols,sp,life){for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(.2,1)*(sp||60);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:rnd(.4,1)*(life||.45),c:cols[F(rnd(cols.length))],s:rnd()<.35?2:1});}}
function shake(a){if(OPT.shake)GS.shake=Math.max(GS.shake,a);}
function shk(){return GS.shake>0&&Math.random()*100<OPT.shake?R(rnd(-1,1)*Math.min(2,GS.shake)):0;} // the percentage is how many frames jolt: whole pixels either way

// ---- Rooms -------------------------------------------------------------------------
function enterRoom(k,from){
  L.cur=k;rm=L.rooms[k];setArena(rm);rm.seen=true;rm.from=from;GS.thr=null;for(const d in rm.doors)if(L.rooms[rm.doors[d]])L.rooms[rm.doors[d]].near=true;
  ents=[];bul=[];hz=[];parts=[];texts=[];picks=rm.items||(rm.items=[]);bosses=[];marks=[];covers=rm.cov;rm.sg=solidGrid(rm);GS.belt=null;GS.gust=null;GS.black=0;GS.waves=[];GS.waveT=0;GS.fight=false;GS.flowT=0;GS.mir=GS.seen=GS.dq=GS.dqN=null;archiveReset();for(const q of picks)if(q.k==='relic')pedOffer(q);
  GS.bg=bakeRoom(rm,run.level,GS.phase);
  if(from){const D=DOOR[from];pl.x=D.x-D.dx*13;pl.y=D.y-D.dy*(from==='n'?14:8)+(from==='w'||from==='e'?4:0);}else{pl.x=AW/2;pl.y=AH/2+20;}
  pl.vx=pl.vy=0;if(pl.still)leaveStill(true);pl.inv=Math.max(pl.inv,.5);roomReset();placeCamel(from);stepCam(0);
  if(rm.cleared){if(rm.type==='core')settleCore();return;}
  if(rm.type==='fight'||rm.type==='relic'||rm.type==='archive'){
    const w=encounter(rm,run.level,GS.phase,run.al);if(rm.type==='archive')w.length=1;
    const er=RNG(rm.seed+'squad');const n=run.sus>=75?(er.chance(.7)?2:1):run.sus>=40?(er.chance(.45)?1:0):0;
    if(n&&rm.type==='fight'&&run.level!==LAST){for(let i=0;i<n;i++)w[w.length-1].push('exec');w[w.length-1].splice(0,n);banner(T('squad'),'#C53030');}
    GS.waves=w;GS.fight=true;GS.waveT=.25;AU.play('door');
  }else if(rm.type==='core')setupBoss();
  else if(rm.type==='entry'&&GS.tut){GS.fight=true;ents.push(mkEnemy('pod',240,104));ents[0].tut=true;ents[0].hp=ents[0].max=3;pl.x=240;pl.y=190;rm.cov=covers=[];rm.sg=solidGrid(rm);}
  else{rm.cleared=true;if(rm.type==='rest')rm.rest=(run.level===3?1:2)+shop('rest');}
}
const doorsOpen=()=>!GS.fight&&!GS.over;
function clearRoom(){
  keepersOut();GS.fight=false;rm.cleared=true;run.st.rooms++;troRoom();AU.play('open');GS.belt=null;GS.black=0;
  for(const b of bul)spark(b.x,b.y,2,[P.G,P.S],30,.3);bul=[];hz=hz.filter(h=>h.sh==='cloud');
  const r=RNG(rm.seed+'loot');
  if(rm.ped){const q={k:'relic',x:(rm.ped.c+1)*16,y:rm.ped.r*16+16};pedOffer(q);if(!q.done)picks.push(q);}
  if(pl.clean&&has('ledger')&&run.sus>0){addSusRaw(-6);float('-6',pl.x,pl.y-30,TAGS.protocol.c);}
  if(has('samples')&&rm.zone>=1&&run.level!==LAST)for(const s of[-1,1])picks.push({k:'coin',x:clamp(pl.x+s*26,30,450),y:clamp(pl.y,50,214),vx:s*20,vy:-20,t:0});
  if(rm.type==='archive')drop('file',240,132);
  if(run.hp<run.max&&(run.level!==LAST&&rm.zone===2&&rm.type==='fight'||r.chance(run.level===LAST?.18:.32)))drop('med',240+r.int(-60,60),120+r.int(-20,40));
}
function drop(k,x,y){let bx=x,by=y;for(let i=0;i<120&&bodyHit(bx,by-3,8,6);i++){const a=i*2.4,q=4+i*1.1;bx=clamp(x+Math.cos(a)*q,40,440);by=clamp(y+Math.sin(a)*q,56,210);}picks.push({k,x:bx,y:by});}
const cellFree=(c,r)=>c>=1&&c<=COLS-2&&r>=2&&r<=ROWS-2&&!rm.sg[r*COLS+c];
// Nothing appears on the agent. A mark is drawn at least `spawnSafeRadius` away: a dash plus the ground covered while the mark is closing.
// If the agent walks into `hold` anyway, the mark moves instead of opening. What comes out is visible but neither acts nor hurts for `wake` seconds.
const SPAWN={spawnSafeRadius:112,hold:56,tele:.75,again:.55,wake:.35};
function spawnPos(r,min,open){const R0=min||SPAWN.spawnSafeRadius,far=(x,y)=>dist(x,y,pl.x,pl.y),busy=(x,y)=>marks.some(m=>dist(m.x,m.y,x,y)<26)||ents.some(e=>dist(e.x,e.y,x,y)<24);
  for(let i=0;i<200;i++){const c=r.int(2,27),q=r.int(3,12);if(!cellFree(c,q))continue;if(open&&i<150&&[[1,0],[-1,0],[0,1],[0,-1]].some(d=>rm.sg[(q+d[1])*COLS+c+d[0]]===2))continue;const x=c*16+8,y=q*16+12;if(far(x,y)<R0||busy(x,y))continue;return[x,y];}
  let b=null,bd=-1;for(let q=3;q<13;q++)for(let c=2;c<28;c++){if(!cellFree(c,q))continue;const x=c*16+8,y=q*16+12,d=far(x,y)-(busy(x,y)?60:0);if(d>bd){bd=d;b=[x,y];}}return b;} // no room left: the farthest cell, never a nearer one
function moveMark(m){const b=bosses[0];spark(m.x,m.y-4,6,[BM().hi,P.K],50,.3);if(m.o&&m.o.orb&&b){m.x=2*b.x-m.x;m.y=2*b.y-m.y;}else[m.x,m.y]=spawnPos(RNG(rm.seed+'mv'+R(GS.t*60)),0,ED[m.type].stat);m.t=0;m.d=onDesert()?RISE:SPAWN.again;AU.play('warn');}
function stepMarks(dt){for(const m of marks){m.t+=dt;if(m.t<m.d)continue;if(dist(m.x,m.y,pl.x,pl.y)<SPAWN.hold){moveMark(m);continue;}
    m.dead=true;const e=mkEnemy(m.type,m.x,m.y,m.o);e.wake=SPAWN.wake;ents.push(e);if(has('badge')&&rm.type!=='core')e.stun=.6;spark(m.x,m.y-6,8,[BM().hi,P.K],60);}
  marks=marks.filter(m=>!m.dead);}
function spawnWave(list){const r=RNG(rm.seed+'pos'+GS.waves.length+'|'+list.length);for(const t of list){const[x,y]=spawnPos(r,0,ED[t].stat);marks.push({t:0,d:onDesert()?RISE:SPAWN.tele,x,y,type:t});}meetElite(list);AU.play('warn');}

// ---- Collision ------------------------------------------------------------------------
function solid(x,y){const c=F(x/16),r=F(y/16);if(c<0||r<0||c>=COLS||r>=ROWS)return true;return rm.sg[r*COLS+c]>0;}
function inDoor(x,y){for(const d in rm.doors){const D=DOOR[d];if(D.dy?Math.abs(x-D.x)<15&&(D.dy<0?y<34:y>AH-18):Math.abs(y-D.y)<16&&(D.dx<0?x<18:x>AW-18))return d;}return null;}
function bodyHit(x,y,hw,hh,player){for(const[a,b]of[[-hw,-hh],[hw,-hh],[-hw,hh],[hw,hh]])if(solid(x+a,y+b)&&!(player&&doorsOpen()&&inDoor(x+a,y+b)))return true;return false;}
function moveE(e,dx,dy,player){const hw=e.hw||5,hh=e.hh||3;let hit=false;if(!player&&e.root>0)return false;if(!player){const k=slabK(e.x,e.y)*(e.cold>0?.55:1);dx*=k;dy*=k;}if(e.fly){e.x=clamp(e.x+dx,24,AW-24);e.y=clamp(e.y+dy,46,AH-20);return false;}
  if(dx){if(!bodyHit(e.x+dx,e.y-3,hw,hh,player))e.x+=dx;else hit=Math.abs(dy)>Math.abs(dx)*.5||!corner(e,dx,0,hw,hh,player);}if(dy){if(!bodyHit(e.x,e.y+dy-3,hw,hh,player))e.y+=dy;else hit=Math.abs(dx)>Math.abs(dy)*.5||!corner(e,0,dy,hw,hh,player)||hit;}
  return hit;}
// slide round a corner clipped by a few pixels instead of snagging on it
function corner(e,dx,dy,hw,hh,player){const v=Math.min(1.2,Math.abs(dx+dy)*.8);for(let o=1;o<=6;o++)for(const s of[1,-1]){const ox=dy?o*s:0,oy=dx?o*s:0;if(!bodyHit(e.x+dx+ox,e.y+dy+oy-3,hw,hh,player)&&!bodyHit(e.x+Math.sign(ox)*v,e.y+Math.sign(oy)*v-3,hw,hh,player)){e.x+=Math.sign(ox)*v;e.y+=Math.sign(oy)*v;return true;}}return false;}
function unstick(e){if(!bodyHit(e.x,e.y-3,e.hw||4,e.hh||3))return;for(let r=4;r<60;r+=4)for(let a=0;a<8;a++){const x=e.x+Math.cos(a/8*TAU)*r,y=e.y+Math.sin(a/8*TAU)*r;if(!bodyHit(x,y-3,e.hw||4,e.hh||3)){e.x=x;e.y=y;return;}}}
function los(x0,y0,x1,y1){const n=Math.ceil(dist(x0,y0,x1,y1)/6);for(let i=1;i<n;i++)if(solid(lerp(x0,x1,i/n),lerp(y0,y1,i/n)))return false;return true;}
function buildFlow(){const f=GS.flow=new Int16Array(COLS*ROWS).fill(-1),z=tgt(),s=clamp(F((z.y-3)/16),2,ROWS-2)*COLS+clamp(F(z.x/16),1,COLS-2),q=[s];f[s]=0;for(let h=0;h<q.length;h++){const i=q[h];for(const d of[1,-1,COLS,-COLS]){const j=i+d;if(!rm.sg[j]&&f[j]<0){f[j]=f[i]+1;q.push(j);}}}}
function flowDir(e){const c=clamp(F(e.x/16),1,COLS-2),r=clamp(F((e.y-3)/16),2,ROWS-2),i=r*COLS+c;let b=GS.flow?GS.flow[i]:-1,o=null;if(b<=1&&b>=0){const z=tgt(),d=dist(e.x,e.y,z.x,z.y)||1;return[(z.x-e.x)/d,(z.y-e.y)/d];}
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=GS.flow[(r+dy)*COLS+c+dx];if(v>=0&&(b<0||v<b)){b=v;o=[dx,dy];}}
  if(!o)return[0,0];const tx=(c+o[0])*16+8-e.x,ty=(r+o[1])*16+11-e.y,m=Math.hypot(tx,ty)||1;return[tx/m,ty/m];}

// ---- Breath ------------------------------------------------------------------------------
function stepBreath(dt){BR.P=[4,3.6,3.2][(GS.phase|0)-1]||4;const o=BR.t;BR.t+=dt/BR.P;BR.peak=o<.5&&BR.t>=.5;BR.start=false;if(BR.t>=1){BR.t-=1;BR.start=true;GS.bar++;}
  const i=F(BR.t*16);BR.tick=i!==BR.i;if(BR.tick){BR.i=i;if(AU.k>2&&screen==='play'&&!panels.length&&i%8===0)AU.breath(i===0,BR.P*.4);AU.step(i,{biome:run?run.level:0,inten:GS.fight?GS.phase-1+(rm&&rm.zone>1?1:0):0,fight:GS.fight,bar:GS.bar,sages:sagesOn()?fragments():null});}
  BR.open=BR.t>=.5;}
const toPeak=()=>{let d=BR.t-.5;if(d>.5)d-=1;if(d<-.5)d+=1;return d*BR.P;}; // seconds, negative = before
const synced=()=>rm.zone>=1||GS.phase>=2||rm.type==='core';

// ---- Resonance: what feeds the bar, how it fades, and the four notches everything else reads ----
const resonanceGainSources={sync:15,power:{roots:25,kinetic:30,protocol:30,frost:25,mirage:25,whirl:25,word:25},absorb:30,layer:8,still:15,held:1.1,cloud:22,
 peff:{rate:3,zone:12,phase:6,max:35}, // a room deep in the domain pulls the bar up to this share, never to the Gaze by itself
 streak:{win:2.5,step:1.5,max:6}};
const resonanceDecayRate={fight:4,calm:14,pause:1.5,gaze:{hidden:14,dodge:12,kill:6}}; // under the Gaze nothing fades by waiting: hide from it, make it miss, or kill
const RT=[.4,.6,.8,1];
const resK=()=>{const q=pl.res/RM();let k=0;while(k<4&&q>=RT[k]-1e-6)k++;return k;};
const peff=()=>{if(sagesOn())return sagePull();const S=resonanceGainSources.peff;return GS.fight&&!GS.tut&&!GS.over&&rm.zone&&!(run.level===3&&rm.type==='core')?Math.min(S.max,rm.zone*S.zone+(GS.phase-1)*S.phase)/100*RM():0;};
const resFloor=()=>Math.min(4,run.conn|0)*resonanceGainSources.layer;
// raw: a price already shown to the player, as for powers; everything else weighs on the agent's own terms
function addRes(n,raw){const p=pl;if(!raw)n*=resGain();p.res=Math.min(RM(),p.res+n);p.resPause=resonanceDecayRate.pause;if(n>=1)p.resFl=.35;}
function stepRes(p,dt){const S=resonanceGainSources,D=resonanceDecayRate,low=Math.max(resFloor(),peff());p.resFl-=dt;
  if(p.still){p.stillT+=dt;p.free-=dt;let rate=p.free>0?0:S.still+Math.min(p.held,14)*S.held;if(rm.type==='rest'||rm.type==='shop'||GS.thr)rate*=.35;if(rate)addRes(rate*dt);}
  else if(GS.gaze){if(!GS.gaze.los)p.res=Math.max(Math.min(p.res,low),p.res-D.gaze.hidden*(GS.fight&&has('valve')?1.5:1)*dt);}
  else if(p.res>low){if(GS.fight&&p.resPause>0)p.resPause-=dt;else p.res=Math.max(low,p.res-(GS.fight?D.fight*(has('valve')?1.5:1):D.calm)*cls().decay*sunK()*dt);}
  heatRes(p,dt);
  if(p.res<low)p.res=Math.min(low,p.res+S.peff.rate*(has('lantern')?.5:1)*dt);
  p.res=clamp(p.res,0,RM());}
function loseRes(n){const p=pl;p.res=Math.max(Math.min(p.res,resFloor()),p.res-n);}
function streak(){const p=pl;if(GS.gaze){loseRes(resonanceDecayRate.gaze.kill);p.lastKill=GS.t;p.streak=0;return;}const S=resonanceGainSources.streak;p.streak=GS.t-p.lastKill<S.win?p.streak+1:1;p.lastKill=GS.t;if(p.streak>1)addRes(Math.min((p.streak-1)*S.step,S.max));if(p.streak>2)float(T('streak')+' x'+p.streak,p.x,p.y-30,'#D99B26');}

// ---- Player ---------------------------------------------------------------------------------
function updatePlayer(dt){
  const p=pl;let mx=(inp.down('right')?1:0)-(inp.down('left')?1:0),my=(inp.down('down')?1:0)-(inp.down('up')?1:0);
  if(inp.usePad&&(inp.ax||inp.ay)){mx=inp.ax;my=inp.ay;}const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;}
  // aim
  if(inp.usePad){if(inp.rx||inp.ry){p.aim=Math.atan2(inp.ry,inp.rx);}else if(m>.2&&!inp.down('fire')&&!p.still)p.aim=Math.atan2(my,mx);
    let best=null,bd=.35;for(const e of ents.concat(bosses)){const a=Math.atan2(e.y-9-(p.y-9),e.x-p.x);let d=Math.abs(((a-p.aim+Math.PI*3)%TAU)-Math.PI);if(d<bd){bd=d;best=e;}}
    if(best){p.ax=best.x;p.ay=best.y-9;}else{p.ax=p.x+Math.cos(p.aim)*120;p.ay=p.y-9+Math.sin(p.aim)*120;}}
  else{p.ax=inp.mx+CAM.x;p.ay=Math.min(inp.my,RH)+CAM.y;p.aim=Math.atan2(p.ay-(p.y-9),p.ax-p.x);}
  const aimA=Math.atan2(p.ay-(p.y-9),p.ax-p.x);
  p.cd-=dt;p.fireT-=dt;p.dashCd-=dt;p.inv-=dt;p.brakeT-=dt;p.gun-=dt;p.hitF-=dt;p.slowT-=dt;if(p.syncCritTimer>0&&(p.syncCritTimer-=dt)<=0){p.syncCritTimer=0;delayEcho();}
  // stillness
  const want=inp.down('still')&&!GS.mounted&&p.dash<=0&&!GS.gaze; // the Gaze itself is the lock: a flag of its own once outlived it and forbade stillness for good
  if(want&&!p.still&&p.cd<=0)enterStill();else if(!want&&p.still)leaveStill();
  const fr=surfaceFriction(),spd=88*cls().speed*(has('notch')&&p.res>=HOT?1.12:1)*(p.slowT>0?COLD.slow:1)*(GS.mounted?CAMEL.k:1);p.moving=false;
  if(p.dash>0){p.dash-=dt;moveE(p,p.dx*cls().dashV*dt,p.dy*cls().dashV*dt,true);if(p.dash<=0){p.brakeT=.6;if(fr<1){p.vx=p.dx*88;p.vy=p.dy*88;}}if(GS.t%.03<dt)parts.push({ghost:humC.agent[p.dir][5],fl:p.fl,x:p.x,y:p.y,vx:0,vy:0,t:0,l:.18,c:P.D4});
    dashThrough();dashCut(p);
  }else if(!p.still){
    const k=1-Math.pow(.0001,dt*2.2*fr);p.vx=lerp(p.vx,mx*spd,k);p.vy=lerp(p.vy,my*spd*.92,k);moveE(p,p.vx*dt,p.vy*dt,true);
    if(m>.15){p.moving=true;const o=F(p.walk);p.walk+=dt*9;if(F(p.walk)!==o&&F(p.walk)%2)AU.play('step');}
    if(inp.hit('dash')&&p.dashCd<=0&&!GS.mounted){let dx=mx,dy=my;if(m<.15){dx=Math.cos(aimA);dy=Math.sin(aimA);}const q=Math.hypot(dx,dy);p.dx=dx/q;p.dy=dy/q;p.dash=.17;p.cuts=[];p.dashCd=dashWait();p.inv=Math.max(p.inv,.24);AU.play('dash');noisy(NOISE.dash);hushDash();spark(p.x,p.y,5,syn('static')?[TAGS.friction.c,P.G]:[P.D4,P.G],40,.3);}
  }else if(fr<1){const q=Math.max(1,Math.hypot(p.vx,p.vy)/ICE.slide),k=Math.pow(.0001,dt*2.2*fr);p.vx*=k/q;p.vy*=k/q;moveE(p,p.vx*dt,p.vy*dt,true); // no brakes on ice
  }else{p.vx=p.vy=0;}
  if(GS.belt&&p.dash<=0)moveE(p,GS.belt[0]*dt,GS.belt[1]*dt,true);
  if(p.kx||p.ky){moveE(p,p.kx*dt,p.ky*dt,true);const k=Math.pow(.02,dt);p.kx*=k;p.ky*=k;if(Math.abs(p.kx)+Math.abs(p.ky)<6)p.kx=p.ky=0;}
  drift(p,dt);stepBind(p,dt);
  unstickP();
  // resonance
  stepRes(p,dt);
  if(p.res>=RM()&&!GS.gaze&&!GS.thr&&!blowFuse())openGaze();
  // weapon
  if(p.rel>0){p.rel-=dt*(p.still?1.8:1)*(1+.12*shop('reload'))/cls().rel;if(p.rel<=0){p.ammo=magSize();p.rel=0;AU.play('pick');}}
  if(inp.hit('reload')&&p.rel<=0&&p.ammo<magSize()){p.rel=.85;AU.play('reload');}
  stepWeapon(p,dt,aimA);
  stepPowers(dt);
  if(!GS.thr&&!GS.mounted){if(inp.hit('cycle'))cyclePower(1);else if(inp.wheel)cyclePower(Math.sign(inp.wheel));for(let i=0;i<6;i++)if(inp.hit('slot'+(i+1)))usePower(i);if(inp.hit('power'))usePower(run.activePowerIndex);}
  // facing
  const ca=Math.cos(aimA),sa=Math.sin(aimA);if(Math.abs(ca)>Math.abs(sa)*.8){p.dir=1;p.fl=ca<0;}else{p.dir=sa>0?0:2;p.fl=false;}
  // doors
  if(doorsOpen()&&!GS.trans){const d=p.y<22?'n':p.y>AH-9?'s':p.x<8?'w':p.x>AW-8?'e':null;if(d&&rm.doors[d]==='exit'){const D=DOOR[d];p.x-=D.dx*20;p.y-=D.dy*20;p.vx=p.vy=0;return askLeave(()=>finish('C'),true);}if(d&&rm.doors[d]){if(p.still)leaveStill(true);GS.trans={t:0,d:.16,k:rm.doors[d],from:OPP[d]};AU.play('step');}}
}
function unstickP(){const p=pl;if(bodyHit(p.x,p.y-3,3,2,true))unstick(p);}
// Synchrony: going still on the peak halts the room, wipes what every enemy was about to do and opens a critical window.
// It costs resonance, more for each breath in a row (15, 30, 45...), and it never touches `bul`: shots already in the air keep flying. Bosses keep their breath.
const SYNC={crit:3,stun:.8}; // the critical factor belongs to the agent: critMul()
function resetAction(e){if(e.aura>0){e.aura=0;relHeld(e);}e.st=0;e.n=0;e.burst=0;e.bt=0;e.dsh=0;e.mv=0;e.cool=Math.max(e.cool,rnd(.7,1.1));}
function enterStill(){const p=pl;p.still=true;p.stillT=0;p.held=0;p.free=has('kneeler')?.8:.12;AU.play('still');
  const q=toPeak();if(Math.abs(q)<cls().sync&&(GS.fight||GS.tut)&&p.syncBar!==GS.bar){p.syncRun=GS.bar-p.syncBar===1?p.syncRun+1:1;p.syncBar=GS.bar;troMax('sync3',p.syncRun);p.syncCritTimer=p.critMax=critTime();p.grazed=0;inkSync();if(syn('press')&&p.press&&rm.zone>=2)p.press=false;else addRes(resonanceGainSources.sync*p.syncRun);for(const b of bul)if(b.o==='e')b.resid=true;if(has('windup')){p.ammo=magSize();p.rel=0;}if(has('deadpoint'))for(const e of ents)e.cold=Math.max(e.cold||0,critTime());AU.play('sync');float(T('sync')+(p.syncRun>1?' x'+p.syncRun:''),p.x,p.y-30,p.syncRun>1?'#D99B26':P.W);hz.push({sh:'ring',x:p.x,y:p.y-6,t:0,l:.5,R:300});for(const e of ents)if(!e.tut){e.stun=Math.max(e.stun||0,has('sap')?1.2:SYNC.stun);resetAction(e);}}}
// A shot turns back once. `reflected` is set by whoever turns it, agent or enemy; from then on stillness still stops it, but it falls instead of leaving again.
// Only the rare module `mirror` returns it a second time, for +1 damage.
const canReflect=b=>!b.reflected||has('mirror');
function dropShot(b){b.dead=true;b.h=null;spark(b.x,b.y,4,[P.G,P.D4],35,.35);}
function leaveStill(silent){const p=pl;p.still=false;p.cd=.16;let n=0,first=null;
  for(const b of bul)if(b.h==='p'){if(silent){b.dead=true;continue;}if(!canReflect(b)){dropShot(b);continue;}n++;let dx=p.ax-b.x,dy=p.ay-b.y,m=Math.hypot(dx,dy);if(m<14){dx=Math.cos(p.aim);dy=Math.sin(p.aim);m=1;}b.h=null;b.o='r';b.vx=dx/m*285;b.vy=dy/m*285;b.crit=p.syncCritTimer>0;b.d=((b.resid&&has('cullet')?3:2)+(b.reflected?1:0))*dmgBonus(0)*(b.crit?critMul():1);if(b.reflected)tro('mirror');b.reflected=true;first=first||b;if(n<5)noisy(NOISE.bounce);b.t=0;b.tk=0;b.hom=0;b.r=Math.max(b.r,3);pierceOf(b);b.hs=null;}
  if(first&&has('prism'))for(const s of[-.2,.2]){const c=Math.cos(s),q=Math.sin(s);bul.push(Object.assign({},first,{vx:first.vx*c-first.vy*q,vy:first.vx*q+first.vy*c,d:first.d/2}));}
  if(n&&!silent){run.st.ret+=n;if(has('margin'))p.margin=INK.margin;AU.play('release');shake(1);hz.push({sh:'ring',x:p.x,y:p.y-6,t:0,l:.2,R:auraR()+14});}p.held=0;if(!silent)earth();}
// Powers taken from the Sitters live side by side: each has its own charges and its own clock. Using one costs resonance as well.
const PWR={roots:{max:2,cd:5},kinetic:{max:1,cd:6},protocol:{max:1,cd:9},frost:{max:1,cd:7},mirage:{max:1,cd:8},whirl:{max:1,cd:9},word:{max:2,cd:6}};
const hasPower=id=>run.acquiredPowers.some(q=>q.id===id);
function gainPower(id){if(!hasPower(id))run.acquiredPowers.push({id,ch:PWR[id].max,cd:0});run.activePowerIndex=run.acquiredPowers.findIndex(q=>q.id===id);tro('steal1');troMax('multi3',run.acquiredPowers.length);troMax('multi6',run.acquiredPowers.length);refreshSynergies(true);}
function stepPowers(dt){for(const q of run.acquiredPowers){const w=PWR[q.id];if(q.ch>=w.max)continue;q.cd-=dt*(1+.15*shop('power'));if(q.cd<=0){q.ch++;q.cd=q.ch<w.max?w.cd:0;if(q.ch===1)AU.play('pick');}}}
function cyclePower(d){const a=run.acquiredPowers,n=a.length;if(n<2)return;run.activePowerIndex=(run.activePowerIndex+d+n)%n;AU.play('ui');texts=texts.filter(q=>!q.pw);float(L2(POWERS[a[run.activePowerIndex].id])[0],pl.x,pl.y-30,P.W);texts[texts.length-1].pw=1;}
function usePower(i){const p=pl,q=run.acquiredPowers[i];if(!q)return;run.activePowerIndex=i;const id=q.id,c=resonanceGainSources.power[id]*(has('carbon')&&p.carbon?.5:1);
  if(q.ch<1||p.res+c>=RM()){AU.play('empty');float(q.ch<1?T('recharge')+' '+Math.ceil(q.cd):T('locked'),p.x,p.y-28,P.G);return;}
  if(q.ch===PWR[id].max)q.cd=PWR[id].cd;q.ch--;p.carbon=false;addRes(c,true);if(has('waiver')&&!GS.gaze&&p.syncCritTimer<2)p.syncCritTimer=p.critMax=2;AU.play('release');shake(1);
  if(id==='roots'){for(let i=0;i<7;i++){const a=i/6*TAU,x=p.ax+(i?Math.cos(a)*26:0),y=p.ay+6+(i?Math.sin(a)*18:0);hz.push({sh:'c',x,y,r:15,t:0,warn:.12+i*.02,k:'root',ally:true,d:5});}for(const e of ents)if(dist(e.x,e.y,p.ax,p.ay)<54)e.stun=1.6;}
  if(id==='kinetic'){hz.push({sh:'ring',x:p.x,y:p.y-6,t:0,l:.5,R:260});for(const b of bul)if(b.o==='e'){if(!canReflect(b)){dropShot(b);continue;}if(b.reflected)tro('mirror');b.reflected=true;noisy(NOISE.bounce);const d=dist(b.x,b.y,p.x,p.y-9)||1;b.o='r';b.h=null;b.hs=null;b.d=2;b.vx=(b.x-p.x)/d*280;b.vy=(b.y-p.y+9)/d*280;b.r=Math.max(b.r,3);b.tk=0;b.hom=0;}for(const e of ents)if(!e.stat&&dist(e.x,e.y,p.x,p.y)<90){e.kx=(e.x-p.x)*4;e.ky=(e.y-p.y)*4;e.stun=.6;}}
  if(id==='protocol'){hz.push({sh:'ring',x:p.x,y:p.y-6,t:0,l:.6,R:300});for(const e of ents)e.stun=2.5;}
  if(id==='frost')castSlab();
  if(id==='mirage')castMirage();
  if(id==='whirl')castWhirl();
  if(id==='word')castPower();
}
// The Gaze. It opens at full resonance and does not tire: it stays at least `min` seconds and closes only once resonance is under the first notch.
// Seen in a straight line, the agent is locked in `lock` seconds; meanwhile suspicion climbs, faster the longer it lasts. Cover breaks the line.
// The frame runs `lead` seconds ahead of the agent: running straight on ends inside it, turning, stopping or dashing does not.
// A finished lock freezes the frame for `aim` seconds, then strikes it. Opening ends the critical window and forbids stillness. Left open too long it calls the squad.
const GAZE={min:6,open:.45,lock:1.15,aim:.42,rest:.55,lead:.42,w:52,h:40,sus:2,susUp:.35,susMax:5,wave:[14,8,2],get ex(){return CAM.x+240;},get ey(){return CAM.y+30;}}; // the eye hangs above the view, wherever the view is
function openGaze(){const p=pl;GS.gaze={t:0,st:'open',n:0,x:p.x,y:p.y,lock:0,los:true,px:0,py:0,pt:0,k:L.cur,waves:0};p.syncCritTimer=0;if(p.still)leaveStill();AU.play('gaze');banner(T('gaze'),'#C53030',T('gazeHint'));GS.banner.low=true;shake(2);}
function closeGaze(){troGaze(GS.gaze);GS.gaze=null;AU.play('shutter');float(T('gazeOff'),pl.x,pl.y-30,P.W);loseSight();}
const inFrame=(z,p)=>Math.abs(p.x-z.x)<GAZE.w/2-2&&Math.abs(p.y-1-z.y)<GAZE.h/2-2;
// where the eye's line stops: the first cover on the way, or the agent
function gazeLine(z){const x1=pl.x,y1=pl.y-8,n=Math.ceil(dist(GAZE.ex,GAZE.ey,x1,y1)/4);for(let i=1;i<n;i++){const x=lerp(GAZE.ex,x1,i/n),y=lerp(GAZE.ey,y1,i/n);if(y>GAZE.ey+4&&solid(x,y))return[x,y,false];}return[x1,y1,true];}
function updateGaze(dt){const z=GS.gaze,p=pl,D=resonanceDecayRate.gaze;if(!z)return;z.t+=dt;z.n+=dt;
  if(z.k!==L.cur){z.k=L.cur;z.st='rest';z.n=0;z.lock=0;z.x=p.x;z.y=p.y;}
  const q=gazeLine(z);z.lx=q[0];z.ly=q[1];z.los=q[2];
  z.pt+=dt;if(z.pt>.045){z.pt=0;const tx=R(clamp((p.x-GAZE.ex)/210,-1,1)*18),ty=R(clamp((p.y-CAM.y-120)/90,-1,1)*3);z.px+=Math.sign(tx-z.px);z.py+=Math.sign(ty-z.py);}
  const go=s=>{z.st=s;z.n=0;};
  if(z.st==='open'){if(z.n>GAZE.open)go('seek');}
  else if(z.st==='seek'){const k=Math.min(1,dt*9),m=p.moving&&p.dash<=0?GAZE.lead:0;z.x=lerp(z.x,clamp(p.x+p.vx*m,30,AW-30),k);z.y=lerp(z.y,clamp(p.y-1+p.vy*m,46,AH-26),k);
    if(z.los){z.lock+=dt/(GAZE.lock*(1+.12*shop('low')));addSus(Math.min(GAZE.susMax,GAZE.sus+z.t*GAZE.susUp)*(syn('permit')&&p.res>=HOT?.5:1)*dt);if(z.lock>=1){z.lock=1;go('aim');AU.cut0(.12);}}else z.lock=Math.max(0,z.lock-dt*3);}
  else if(z.st==='aim'){if(z.n>GAZE.aim){const hit=inFrame(z,p)&&p.dash<=0;hz.push({sh:'r',x:z.x-GAZE.w/2,y:z.y-GAZE.h/2,w:GAZE.w,h:GAZE.h,t:0,warn:.001,k:'gaze'});z.lock=0;go('rest');AU.play('shutter');if(!hit){loseRes(D.dodge);AU.play('evade');float(T('evaded'),p.x,p.y-30,P.W);}}}
  else if(z.n>GAZE.rest)go('seek');
  if(GS.fight&&rm.type!=='core'&&!GS.tut&&z.waves<GAZE.wave[2]&&z.t>GAZE.wave[0]+z.waves*GAZE.wave[1]){z.waves++;spawnWave(['exec']);banner(T('squad'),'#C53030');GS.banner.low=true;}
  if(z.t>GAZE.min&&p.res<RM()*RT[0])closeGaze();}
function snapshotLast(){const s=CS.pv?null:Store.get('run');if(s){s.lastUsed=true;Store.set('run',s);}} // spent at once, even if the fight is then left halfway
function hurt(cause){const p=pl;if(p.inv>0||p.dash>0||GS.over||GS.thr||GS.deadT)return false;
  if(officeCover())return true;
  troHurt();p.clean=false;run.hp--;p.inv=1.15;p.hitF=.25;GS.stop=.09;shake(3);if(OPT.flash)GS.flash=.07;AU.play('hurt');spark(p.x,p.y-9,14,[P.W,'#C53030',P.K],90);
  if(p.still)leaveStill(true);for(const b of bul)if(b.o==='e'&&dist(b.x,b.y,p.x,p.y-9)<34)b.dead=true;
  if(has('overflow'))loseRes(25);flare();
  if(run.hp<=0&&shop('last')&&!run.lastUsed){run.lastUsed=true;run.hp=1;p.inv=2.2;AU.play('stamp');banner(T('lastS')[0],P.W,T('lastS')[1]);snapshotLast();}
  if(run.hp<=0){GS.cause=cause;GS.deadT=.01;GS.stop=.35;AU.play('break');AU.muffle(true);}return true;}

// ---- Enemies ----------------------------------------------------------------------------------
const ED={moth:{hp:2,r:7,ch:8,fly:1,al:13,res:.25},stag:{hp:7,r:10,ch:9,hw:8,hh:4,res:1},pod:{hp:6,r:9,ch:9,stat:1,res:1},
 rifle:{hp:4,r:8,ch:12,fly:1,al:8,res:1},turret:{hp:8,r:9,ch:9,stat:1,res:1},tank:{hp:16,r:12,ch:9,hw:10,hh:5,res:2},
 clerk:{hp:4,r:7,ch:10,res:.5},drone:{hp:4,r:8,ch:12,fly:1,al:10,res:1},printer:{hp:9,r:10,ch:9,stat:1,res:1},
 exec:{hp:13,r:7,ch:10,res:3},guard:{hp:9,r:8,ch:10,res:2},eye:{hp:6,r:9,ch:12,stat:1,fly:1,al:8,res:1}};
function mkEnemy(type,x,y,o){const d=ED[type];return Object.assign({type,x,y,hp:d.hp,max:d.hp,r:d.r,ch:d.ch,hw:d.hw||5,hh:d.hh||3,fly:d.fly,al:d.al||0,stat:d.stat,t:rnd(3),cool:rnd(.7,1.7),st:0,fl:0,stun:0,face:1,a:rnd(TAU),n:0,kx:0,ky:0,vx:0,vy:0,sp:rnd()<.5?1:-1,off:F(rnd(2))},o||{});}
function shoot(e,a,sp,o){o=o||{};bul.push(Object.assign({x:e.x+Math.cos(a)*(o.m||8),y:e.y-e.ch+Math.sin(a)*(o.m||8),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,o:'e',d:1,r:3,t:0,k:'orb',src:e.type},o));}
function hitEnemy(e,d,src){if(e.dead)return;if(e.tut&&src!=='r'){AU.play('empty');spark(e.x,e.y-9,3,[P.G],40,.2);return;}
  if(has('dryseal')&&e.stun>0)d*=1.3;
  e.hp-=d;e.fl=.09;AU.play('hit');spark(e.x,e.y-e.ch,4,[P.W,BM().hi],70,.3);
  if(e.hp<=0){e.dead=true;GS.stop=Math.max(GS.stop,.04);shake(1);AU.play('kill');spark(e.x,e.y-e.ch,14,[BM().hi,BM().lo,P.W,P.K],110,.5);run.st.kills++;if(!e.tut)streak();
    if(has('recoil')&&pl.syncCritTimer>0){pl.ammo=Math.min(magSize(),pl.ammo+2);if(pl.rel>0&&pl.ammo===2)pl.rel=0;}
    if(has('flywheel')&&!e.tut){pl.dashCd=0;if(pl.rel<=0)pl.ammo=Math.min(magSize(),pl.ammo+1);}
    if(e.type==='blot')inkSplit(e);inkKill(e);
    if(e.type==='pod'&&!e.tut)hz.push({sh:'cloud',x:e.x,y:e.y,r:24,t:0,l:4});
    const q=ED[e.type].res;let n=F(q)+(rnd()<q%1?1:0);if(rm.type!=='core')while(n--)picks.push({k:'orb',x:e.x+rnd(-8,8),y:e.y+rnd(-4,4),vx:rnd(-40,40),vy:rnd(-40,40),t:0});
    dropCoins(e);if(e.type==='exec')addSus(4);if(e.tut){META.tut=true;saveMeta();GS.tut=5;}}}
// Sync: from the intermediate zone on, everyone exhales — and fires — together.
function trigger(e,dt,cd,every){if(e.again>0){e.again-=dt;if(e.again<=0)return true;}if(synced())return BR.peak&&(GS.bar+e.off)%(every||1)===0;e.cool-=dt;if(e.cool<=0){e.cool=cd*rnd(.9,1.15);return true;}return false;}
function warning(e,every){if(synced()){const q=toPeak();return q<0&&q>-.42&&(GS.bar+e.off)%(every||1)===0;}return e.cool<.38;}
function updateEnemies(dt){
  const p=tgt(),slow=GS.phase>=2&&GS.phase*.06||0,sm=1+slow;GS.flowT-=dt;if(GS.flowT<=0){GS.flowT=.25;buildFlow();}
  for(const e of ents){if(e.dead)continue;e.t+=dt;e.fl-=dt;if(e.wired)e.wired=Math.max(0,e.wired-dt);if(e.cold>0)e.cold-=dt;
    if(e.kx||e.ky){moveE(e,e.kx*dt,e.ky*dt);e.kx*=Math.pow(.02,dt);e.ky*=Math.pow(.02,dt);if(Math.abs(e.kx)+Math.abs(e.ky)<4)e.kx=e.ky=0;}
    if(!e.fly&&!e.stat)unstick(e);
    if(e.wake>0){e.wake-=dt;continue;}
    if(e.stun>0){e.stun-=dt;settleSand(e);if(e.held)relHeld(e);if(ELITE[e.type]||e.again||e.rush)calmElite(e);continue;}
    const dx=p.x-e.x,dy=p.y-9-(e.y-e.ch),d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);let touch=0;if(e.type!=='stag'||e.st===0)e.face=dx>0?1:-1;
    switch(e.type){
    case'moth':{const w=e.t*2.4+e.off*3,dive=(e.t%2.6)>1.7;const s=dive?92:42;let vx=dx/d*s+Math.cos(w)*36,vy=dy/d*s+Math.sin(w*1.3)*30;if(p.still&&p.stillT>.6&&d>46){vx=Math.cos(w)*40;vy=Math.sin(w*1.3)*36;}e.vx=lerp(e.vx,vx,dt*5);e.vy=lerp(e.vy,vy,dt*5);moveE(e,e.vx*dt*sm,e.vy*dt*sm);touch=9;break;}
    case'stag':
      if(e.st===0){const[fx,fy]=flowDir(e);if(d>70)moveE(e,fx*42*sm*dt,fy*42*sm*dt);else moveE(e,-dy/d*30*e.sp*dt,dx/d*30*e.sp*dt);e.cool-=dt;if(e.cool<=0&&d<190&&los(e.x,e.y-3,p.x,p.y-3)){e.st=1;e.n=0;AU.play('warn');}}
      else if(e.st===1){e.n+=dt;if(e.n<.4){e.a=Math.atan2(p.y-e.y,p.x-e.x);e.face=Math.cos(e.a)>0?1:-1;}if(e.n>.62){e.st=2;e.n=0;AU.play('dash');}}
      else if(e.st===2){e.n+=dt;const h=moveE(e,Math.cos(e.a)*245*dt,Math.sin(e.a)*245*dt);touch=12;if(h||e.n>.75){e.st=3;e.n=h?1:.45;if(h){shake(2);AU.play('stamp');spark(e.x+Math.cos(e.a)*10,e.y-6,8,[P.G,P.D4],70);}}}
      else{e.n-=dt;if(e.n<=0){e.st=0;e.cool=rnd(.9,1.6);}}
      if(e.st!==2&&d<11)touch=11;break;
    case'pod':if(e.tut?BR.peak:trigger(e,dt,3.1)){const n=e.tut?5:GS.phase>=2||rm.zone>=2?10:8;if(e.tut)for(let i=0;i<n;i++)shoot(e,a+(i-2)*.16,70,{k:'spore'});else for(let i=0;i<n;i++)shoot(e,a+i/n*TAU,58+GS.phase*5,{k:'spore'});AU.play('espit');e.n=.4;}e.n-=dt;break;
    case'rifle':{const want=112,k=d>want+14?1:d<want-14?-1:0;e.vx=lerp(e.vx,dx/d*46*k-dy/d*26*e.sp,dt*3);e.vy=lerp(e.vy,dy/d*46*k+dx/d*26*e.sp,dt*3);if(!e.orb)moveE(e,e.vx*dt,e.vy*dt);if(e.x<30||e.x>450||e.y<52||e.y>214)e.sp*=-1;
      if(!(warning(e)&&toPeak()>-.12&&synced()))e.a=a;if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.085;e.burst--;shoot(e,e.a+rnd(-.03,.03),150,{k:'slug',m:12,tk:run.level===1&&(GS.phase>=2||rm.zone>=2)&&rnd()<.6?.55:0});AU.play('espit');}}else if(trigger(e,dt,2.4)){e.burst=GS.phase>=3?4:3;e.bt=0;}break;}
    case'turret':e.a+=clamp(((a-e.a+Math.PI*3)%TAU)-Math.PI,-2.4*dt,2.4*dt);if(trigger(e,dt,2.7)){const n=GS.phase>=2?6:5;for(let i=0;i<n;i++)shoot(e,e.a+(i-(n-1)/2)*.2,95,{k:'slug',m:10});AU.play('espit');}break;
    case'tank':{const[fx,fy]=flowDir(e);if(d>90)moveE(e,fx*26*dt,fy*26*dt);e.a=a;if(trigger(e,dt,2.8)){for(let i=-1;i<=1;i++)shoot(e,a+i*.24,110,{k:'shell',r:4,m:14});hz.push({sh:'c',x:p.x,y:p.y,r:20,t:0,warn:.85,k:'shell'});AU.play('boom');e.kx=-Math.cos(a)*50;e.ky=-Math.sin(a)*50;}touch=12;break;}
    case'clerk':{ // moves on the beat, on the grid, in lockstep
      if(BR.tick&&BR.i%2===0){const[fx,fy]=flowDir(e);let sx=0,sy=0;if(Math.abs(fx)>Math.abs(fy))sx=Math.sign(fx);else sy=Math.sign(fy);e.tx=sx*16;e.ty=sy*16;if(sx)e.face=sx;e.mv=.2;e.n++;AU.play('march');}
      if(e.mv>0){const q=Math.min(dt,e.mv);e.mv-=dt;moveE(e,e.tx*q/.2*(GS.phase>=2?1:.85),e.ty*q/.2*(GS.phase>=2?1:.85));}
      if((GS.phase>=2||rm.zone>=1)&&trigger(e,dt,3,2)&&d<200){shoot(e,a,85,{k:'paper',r:4});AU.play('espit');}touch=9;break;}
    case'drone':{const want=88,k=d>want+16?1:d<want-16?-1:0;e.vx=lerp(e.vx,dx/d*62*k-dy/d*54*e.sp,dt*2.5);e.vy=lerp(e.vy,dy/d*62*k+dx/d*54*e.sp,dt*2.5);moveE(e,e.vx*dt*sm,e.vy*dt*sm);if(e.x<30||e.x>450||e.y<52||e.y>214)e.sp*=-1;if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.13;e.burst--;shoot(e,a,120,{k:'slug'});AU.play('espit');}}else if(trigger(e,dt,2.1)){e.burst=2;e.bt=0;}break;}
    case'printer':if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.2;e.burst--;const o=e.burst%2?.13:0;for(let i=-1;i<=1;i++)shoot(e,e.a+i*.27+o,78,{k:'paper',r:4});AU.play('espit');}}else if(trigger(e,dt,3)){e.burst=GS.phase>=2?4:3;e.bt=0;e.a=a;}break;
    case'exec':{const want=96,k=d>want+16?1:d<want-20?-1:0,[fx,fy]=flowDir(e);
      if(e.aura>0){e.aura-=dt;for(const b of bul)if(b.o==='p'&&!b.h&&dist(b.x,b.y,e.x,e.y-9)<30){b.h=e;b.o='x';AU.play('freeze');}e.held=true;if(e.aura<=0){relHeld(e);e.cool=1;}}
      else if(e.dsh>0){e.dsh-=dt;moveE(e,Math.cos(e.da)*230*dt,Math.sin(e.da)*230*dt);}
      else{if(los(e.x,e.y-3,p.x,p.y-3))moveE(e,(dx/d*56*k-dy/d*40*e.sp)*dt,(dy/d*56*k+dx/d*40*e.sp)*dt)&&(e.sp*=-1);else moveE(e,fx*58*dt,fy*58*dt);e.n+=dt;
        const thr=bul.find(b=>(b.o==='p'||b.o==='r')&&!b.h&&dist(b.x,b.y,e.x,e.y-9)<46);if(thr&&e.n>1.5){e.n=0;if(rnd()<.55){e.aura=1.1;AU.play('still');}else{e.dsh=.16;e.da=Math.atan2(thr.vy,thr.vx)+Math.PI/2*e.sp;AU.play('dash');}}
        if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.11;e.burst--;shoot(e,a+rnd(-.05,.05),165,{k:'slug',src:'exec'});AU.play('shot');}}else if(trigger(e,dt,1.9)){e.burst=3;e.bt=.15;}}
      break;}
    case'guard':{if(e.rush>0)e.rush-=dt;const go=p.still||e.rush>0||(!p.moving&&p.dash<=0);e.go=go;if(go){const[fx,fy]=flowDir(e);moveE(e,fx*98*dt,fy*98*dt);if(e.t%.3<dt)AU.play('step');}else{const[fx,fy]=flowDir(e);if(d>150)moveE(e,fx*14*dt,fy*14*dt);}touch=11;break;}
    case'adept':case'bender':case'reader':updateElite(e,dt,p,d,a,dx,dy);touch=9;break;
    case'wolf':case'rime':case'spire':case'frozen':touch=updateFrost(e,dt,p,d,a,dx,dy);break;
    case'spider':case'scorpion':case'snake':touch=updateSand(e,dt,p,d,a,dx,dy);break;
    case'fish':case'jelly':case'pike':case'angler':case'siphon':touch=updateDeep(e,dt,p,d,a,dx,dy);break;
     case'tome':case'blot':case'blotlet':case'marker':case'custode':touch=updateArchive(e,dt,p,d,a,dx,dy);break;
    case'eye':if(trigger(e,dt,2.8)){for(const s of[-.5,.5])shoot(e,a+s,82,{k:'gold',hom:1.9,r:4});AU.play('espit');}break;
    }
    if(touch&&dist(e.x,e.y-e.ch*.6,pl.x,pl.y-6)<touch)hurt('contact');
  }
  // soft separation
  for(let i=0;i<ents.length;i++)for(let j=i+1;j<ents.length;j++){const a=ents[i],b=ents[j];if(a.stat&&b.stat||a.st===2||b.st===2||a.orb||b.orb)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<14){const k=(14-d)*4*dt;if(!a.stat)moveE(a,-dx/d*k,-dy/d*k);if(!b.stat)moveE(b,dx/d*k,dy/d*k);}}
  ents=ents.filter(e=>!e.dead);
}
function relHeld(e){e.held=false;for(const b of bul)if(b.h===e){const a=Math.atan2(pl.y-9-b.y,pl.x-b.x);turnShot(b,a,170,'exec');}}

// ---- Bosses: the level itself. The body never moves. ----------------------------------------------
function setupBoss(){GS.fight=true;GS.bossHurt=false;GS.bossShots=0;AU.play('door');const id=BM().boss;const hp=[110,170,215,0,140,155,165,205][run.level]*(1+.1*(run.al||0));
  if(id==='founders')setupSages();
  else bosses=[{id,i:0,x:240,y:140,hp,max:hp,off:0,r:14,ch:16,fl:0,n:0}];
  if(id!=='founders')for(const b of bosses){for(const[c,r]of[[F((b.x-8)/16),F((b.y-4)/16)],[F((b.x+7)/16),F((b.y-4)/16)]])rm.sg[r*COLS+c]=3;}
  GS.trunks=[];GS.belt=null;GS.bp=1;if(id==='founders'){if(run.sagesEncounterState.phase==='done')startThrone(true);else startSages('pre');return;}if(!run.sparedBossIds.length)banner(T('tn')[id],BM().hi);if(csOn(id))startPre();}
const bT=b=>(BR.t+b.off)%1, bOpen=b=>b.frz>0||(isFar(b)?farOpen(b):bT(b)>=.5);
function hitBoss(b,d,src,crit,resid){if(b.dead)return;if(sealed()){AU.play('empty');return;}if(isFar(b))d=farHurt(b,d,src,crit,resid);b.hp-=d;b.fl=.08;AU.play('hit');spark(b.x,b.y-14,5,[P.W,BM().hi],90,.35);
  if(b.hp<=0){b.dead=true;b.hp=0;shake(4);GS.stop=.18;AU.play('break');spark(b.x,b.y-14,50,[P.W,BM().hi,BM().lo],170,1);for(const q of bul)if(q.h===b)q.dead=true;if(b.id==='founders')sageFalls(b);
    if(bosses.every(q=>q.dead)){ents.forEach(e=>{spark(e.x,e.y-8,8,[BM().hi,P.K],80);});ents=[];marks=[];bul=[];hz=[];GS.trunks=[];GS.belt=null;GS.black=0;GS.gaze=null;GS.over='boss';if(b.id==='founders'){SG.end={i:b.i,res:pl.res/RM(),sus:run.sus};sagesPhase('done');if(GS.bossHurt===false)tro('nohitSages');}GS.choiceT=1.9;pl.res=Math.min(pl.res,40);run.st.rooms++;if(pl.still)leaveStill(true);if(b.id==='librarian')archiveEnd();}}}
function add(type,x,y,o){if(!(o&&o.orb)&&dist(x,y,pl.x,pl.y)<SPAWN.spawnSafeRadius)[x,y]=spawnPos(RNG(rm.seed+'add'+R(GS.t*60)+marks.length),0,ED[type].stat);marks.push({t:0,d:SPAWN.tele,x,y,type,o});}
function updateBosses(dt){
  const p=pl,alive=bosses.filter(b=>!b.dead);if(!alive.length||GS.over)return;if(alive[0].id==='founders')return updateSages(dt,alive);const tot=alive.reduce((s,b)=>s+b.hp,0)/bosses.reduce((s,b)=>s+b.max,0);
  const hpP=tot<.36?3:tot<.7?2:1,ph=alive[0].id==='librarian'?Math.max(hpP,GS.bp):Math.max(hpP,GS.phase);if(ph>GS.bp){GS.bp=ph;AU.play('phase');shake(3);banner(T('phase')+' '+'I'.repeat(ph),BM().hi,T('phaseUp'));if(alive[0].id==='hermit'&&ph===3)GS.trunks=[0,Math.PI].map(a=>({a}));}
  if(alive[0].id==='hermit'&&GS.bp===3&&!GS.trunks.length)GS.trunks=[0,Math.PI].map(a=>({a}));
  const B=GS.bp;
  for(const b of alive){b.fl-=dt;const o=b.pt===undefined?bT(b):b.pt,t=bT(b);b.pt=t;const start=t<o;if(start)b.n++;if(isFar(b))farStep(b,B,start,dt);const peak=o<openAt(b)&&t>=openAt(b);const A=Math.atan2(tgt().y-9-(b.y-16),tgt().x-b.x),S={x:b.x,y:b.y,ch:16,type:b.id};
    // the aura mirrors yours: closed on the inhale, it keeps your shots and returns them on the exhale
    if(!bOpen(b)){let n=bul.filter(q=>q.h===b).length;for(const q of bul)if(q.o==='p'&&!q.h&&dist(q.x,q.y,b.x,b.y-14)<auraOf(b)){if(n++<12){q.h=b;q.o='x';AU.play('freeze');}else q.dead=true;}}
    let i=0;if(peak)for(const q of bul)if(q.h===b){const a=Math.atan2(p.y-9-q.y,p.x-q.x);turnShot(q,a+(b.held?(i++%3-1)*.16:0),b.held?225:165);}
    if(b.id==='hermit'){
      if(peak){const n=[12,16,18][B-1],off=b.n*.21;for(let i=0;i<n;i++)shoot(S,A+off+i/n*TAU,[58,64,70][B-1],{k:'spore',m:20});AU.play('espit');}
      if(start){const k=B;for(let j=0;j<k;j++){const a=A+(j-(k-1)/2)*.6;for(let i=0;i<9;i++)hz.push({sh:'c',x:b.x+Math.cos(a)*(34+i*21),y:b.y+Math.sin(a)*(34+i*21)*.85,r:12,t:0,warn:.75+i*.07,k:'root'});}
        if(B>=2&&b.n%2===0&&ents.length<4){const s=F(rnd(4)),q=[[60,60],[420,60],[60,205],[420,205]][s];add(b.n%4===0?'stag':'moth',q[0],q[1]);add('moth',q[0]+14,q[1]);}}
    }else if(b.id==='soldier'){
      const want=B+2;if(start&&b.n%2===0||b.n===0&&!b.init){b.init=1;const k=ents.filter(e=>e.orb).length+marks.length;const a0=Math.atan2(b.y-p.y,b.x-p.x);for(let i=k;i<want;i++){const a=a0+(i-(k+want-1)/2)*.55;add('rifle',b.x+Math.cos(a)*70,b.y+Math.sin(a)*50,{orb:1,oi:i});}} // they come out on the far side of him
      const os=ents.filter(e=>e.orb);os.forEach((e,i)=>{const a=GS.t*.45+i/os.length*TAU;e.x=lerp(e.x,b.x+Math.cos(a)*78,dt*4);e.y=lerp(e.y,b.y+Math.sin(a)*56+4,dt*4);});
      if(peak){const n=[6,9,12][B-1];for(let i=0;i<n;i++)shoot(S,A+i/n*TAU+(b.n&1?.2:0),B>=2?130:90,{k:'slug',m:20,tk:B>=2?.45:0});AU.play('espit');}
      if(start&&B>=2){for(let i=0;i<3;i++)hz.push({sh:'c',x:clamp(p.x+(i-1)*44,30,450),y:clamp(p.y+rnd(-20,20),46,216),r:22,t:0,warn:1.1+i*.2,k:'shell'});}
      if(start&&B>=3){const v=b.n%2;for(let i=0;i<6;i++)for(let j=0;j<2;j++)hz.push({sh:'c',x:v?52+i*75:90+i*60,y:j?196:60,r:22,t:0,warn:BR.P*.5,k:'shell'});}
      if(B>=2){const cyc=(b.n%3===2);GS.black=clamp(GS.black+(cyc?dt*2:-dt*2),0,1);}
    }else if(b.id==='climber')climberStep(b,B,peak,start,A,S);
    else if(b.id==='nomad')nomadStep(b,B,peak,start,A,S);
    else if(b.id==='diver')diverStep(b,B,peak,start,A,S);
    else if(b.id==='librarian')librarianStep(b,B,peak,start,A,S,dt);
    else if(b.id==='manager'){
      if(peak){const n=B>=2?7:5;for(let r=0;r<(B>=3?2:1);r++)for(let i=0;i<n;i++)shoot(S,A+(i-(n-1)/2)*.24+(r?.12:0),[92,98,104][B-1]-r*26,{k:'paper',r:4,m:20});if(B>=2)for(let i=0;i<6;i++)shoot(S,A+Math.PI+(i-2.5)*.4,70,{k:'paper',r:4,m:20});AU.play('espit');}
      if(start&&b.n%2===1&&ents.length<6){const s=b.n%4===1?40:440;for(let i=0;i<3;i++)add('clerk',s,80+i*48);if(B>=2)add('drone',480-s,120);}
      if(start&&B>=2){const w=48,h=40,X=clamp(p.x-24,16,416),Y=clamp(p.y-22,32,184);hz.push({sh:'r',x:X,y:Y,w,h,t:0,warn:.95,k:'stamp'});hz.push({sh:'r',x:clamp(X+(rnd()<.5?56:-56),16,416),y:Y,w,h,t:0,warn:1.25,k:'stamp'});}
      if(B>=3){if(start){const k=b.n%4;GS.belt=[[30,0],[0,22],[-30,0],[0,-22]][k];for(let c=0;c<7;c++)for(let q=0;q<3;q++)if((c+q+b.n)%2===0)hz.push({sh:'r',x:16+c*64,y:32+q*64,w:64,h:64,t:0,warn:BR.P*.62,k:'stamp',soft:1});}}
    }
    if(dist(b.x,b.y-8,p.x,p.y-6)<16){hurt('contact');}
  }
  for(const t of GS.trunks){t.a+=dt*.55;for(let k=0;k<4;k++){const R0=44+k*15,x=240+Math.cos(t.a)*R0,y=134+Math.sin(t.a)*R0*.8;if(dist(x,y,p.x,p.y-5)<9)hurt('contact');for(const q of bul)if(q.o==='p'&&!q.h&&dist(q.x,q.y+6,x,y)<8){q.dead=true;spark(q.x,q.y,3,['#6A5F5A'],40,.2);}}}
}

// ---- Bullets, hazards, pickups ------------------------------------------------------------------------
function updateBullets(dt){const p=pl,ar=auraR(),slab=hz.some(h=>h.sh==='slab');
  for(const b of bul){if(b.dead)continue;b.t+=dt;
    if(b.h){if(b.h==='p'&&!p.still)b.h=null;else if(b.h!=='p'&&b.h.dead)b.dead=true;else continue;}
    if(b.und>0){if((b.und-=dt)<=0)undertow(b);continue;}
    if(b.wait>0){b.wait-=dt;if(b.wait<=0)homeward(b);continue;}
    if(b.o==='e'&&graze(b))continue;if(b.eat>0)waveEat(b);
    if(b.o==='e'&&p.still&&dist(b.x,b.y,p.x,p.y-9)<ar){b.h='p';b.ob=null;p.held++;AU.play('freeze');spark(b.x,b.y,2,[P.W],20,.25);continue;}
    if(b.tk>0){b.tk-=dt;if(b.tk<=0){b.hs={t:0};}}
    if(b.hs){b.hs.t+=dt;if(b.hs.t>.55){const a=Math.atan2(tgt().y-9-b.y,tgt().x-b.x);if(!(p.still)){b.vx=Math.cos(a)*165;b.vy=Math.sin(a)*165;}b.hs=null;b.k='tk';}else continue;}
    if(b.hom>0&&!p.still){b.hom-=dt;const sp=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx),w=Math.atan2(tgt().y-9-b.y,tgt().x-b.x),q=clamp(((w-a+Math.PI*3)%TAU)-Math.PI,-2.1*dt,2.1*dt);b.vx=Math.cos(a+q)*sp;b.vy=Math.sin(a+q)*sp;}
    if(b.ob&&b.o!=='e')b.ob=null;
    if(b.ob)orbitStep(b,dt);else{const k=slab&&b.o==='e'?slabK(b.x,b.y+9):1;b.x+=b.vx*dt*k;b.y+=b.vy*dt*k;}
    if(b.life&&b.t>b.life){b.dead=true;spark(b.x,b.y,1,[P.S],20,.12);continue;}
    if(b.t>9||b.back&&b.o==='e'&&b.t>b.l||b.x<14||b.x>AW-14||b.y<18||b.y>AH-18||(solid(b.x,b.y+7)&&rm.sg[F((b.y+7)/16)*COLS+F(b.x/16)]!==3)){b.dead=true;if(b.ram)ramHit(b);if(b.o!=='e')lampHit(b.x,b.y);spark(b.x,b.y,3,b.o==='e'?[BM().hi]:[P.S,P.W],45,.2);continue;}
    if(b.o==='e'){if(shotTouch(b,p.x,p.y-9,cls().hurtR)&&p.dash<=0){if(hurt(b.src==='exec'?'exec':'bullet')){b.dead=true;if(b.slow)chill();if(b.ram)shove(b.vx,b.vy);}}}
    else if(b.o==='p'||b.o==='r'){
      for(const e of ents)if(!e.dead&&!e.under&&b.skip!==e&&!(b.thru&&b.thru.includes(e))&&dist(b.x,b.y,e.x,e.y-e.ch-e.al*.3)<e.r+b.r){if(b.crit)critFx(b);{const c=clawed(e,b);if(c)AU.play('empty');hitEnemy(e,(c?b.d*.5:b.d)*inkTouch(e,b),b.o);if(e.dead)inkBack(e,b);if(b.o==='r'&&syn('reflux'))inkBlot(e.x,e.y,e,INK.backR);}{const k=e.stat?0:b.thru?.1*b.r:.12;e.kx+=b.vx*k;e.ky+=b.vy*k;}if(b.o==='r'&&has('frostglass'))e.cold=2;if(b.frag){b.frag=false;splinters(b,e);}if(b.thru)b.thru.push(e);else if(b.pierce>0){b.pierce--;b.skip=e;if(b.up>0){b.up--;b.d++;}}else{b.dead=true;}break;}
      if(!b.dead)for(const q of bosses)if(!q.dead&&b.skip!==q&&dist(b.x,b.y,q.x,q.y-14)<q.r+b.r){if(b.crit)critFx(b);hitBoss(q,b.d+(b.o==='r'&&syn('reflux')?1:0),b.o,b.crit&&(b.cw||1),b.o==='r'&&b.resid);if(b.frag&&!q.dead)splinters(b,q);b.dead=true;break;}}
  }
  bul=bul.filter(b=>!b.dead);if(bul.length>420)bul.splice(0,bul.length-420);
  if(p.still)p.held=bul.reduce((n,b)=>n+(b.h==='p'?1:0),0);
}
function critFx(b){AU.play('crit');spark(b.x,b.y,7,['#D99B26',P.W],130,.3);}
function inHz(h,x,y){if(h.sh==='c')return Math.hypot(x-h.x,(y-h.y)/.75)<h.r;return x>h.x+2&&x<h.x+h.w-2&&y>h.y+2&&y<h.y+h.h-1;}
function updateHazards(dt){const p=pl;
  for(const h of hz){h.t+=dt;if(h.sh==='ring'){if(h.t>h.l)h.dead=true;continue;}
    if(h.sh==='cloud'){if(h.t>h.l)h.dead=true;else if(!GS.over&&Math.hypot(p.x-h.x,(p.y-h.y)/.75)<h.r)addRes(resonanceGainSources.cloud*dt);continue;}
    if(h.sh==='rime'||h.sh==='slab'){stepCold(h);continue;}
    if(h.sh==='pulse'){stepPulse(h,dt);continue;}if(h.sh==='bar'){stepBar(h);continue;}
    if(h.sh==='whirl'){stepWhirl(h,dt);continue;}
    if(h.sh==='word'){stepWord(h);continue;}if(h.sh==='blaze'){stepBlaze(h);continue;}if(h.sh==='case'){stepCase(h);continue;}
    if(h.k==='frost'){if(h.t>=h.warn){h.dead=true;frostBurst(h);}continue;}
    if(!h.done&&h.t>=h.warn){h.done=true;AU.play({root:'root',shell:'boom',stamp:'stamp',light:'sync',gaze:'boom',snow:'boom',sand:'sand',bubble:'bubble',sheaf:'page',lume:'sync',rope:'crack',maul:'stamp'}[h.k]);if(h.k==='shell'||h.k==='maul')boomAt(h.x,h.y);if(h.k!=='root')shake(h.soft?1:2);
      if(h.k==='maul')maul(h);else if(!h.ally&&inHz(h,p.x,p.y-1))hurt(h.k==='gaze'?'gaze':'hazard');for(const e of ents)if(!e.fly&&!e.orb&&!e.under&&e!==h.by&&inHz(h,e.x,e.y-1))hitEnemy(e,h.d||3,'h');
      if(h.ally&&!h.mute)for(const b of bosses)if(!b.dead&&inHz(h,b.x,b.y))hitBoss(b,3,'r');
      if(h.sh==='c')spark(h.x,h.y-3,h.k==='root'?4:10,h.k==='root'?['#6A5F5A','#3D5A45']:[P.W,BM().hi,P.G],h.k==='root'?50:110,.4);}
    if(h.done&&h.t>h.warn+.28)h.dead=true;}
  hz=hz.filter(h=>!h.dead);
  // ambient hazards by biome when the domain is strong
  if(GS.fight&&rm.type!=='core'&&BR.start&&(rm.zone+GS.phase>=4)){const n=1+(GS.phase>=3?1:0)+(rm.zone>=2?1:0);
    for(let i=0;i<n;i++){const x=clamp(p.x+(i?rnd(-80,80):0),34,446),y=clamp(p.y+(i?rnd(-50,50):0),48,214);if(run.level===0){const a=rnd(TAU);for(let k=-2;k<=2;k++)hz.push({sh:'c',x:x+Math.cos(a)*k*20,y:y+Math.sin(a)*k*17,r:11,t:0,warn:.95+Math.abs(k)*.07,k:'root'});}
      else if(run.level===1)hz.push({sh:'c',x,y,r:22,t:0,warn:1.1,k:'shell'});else if(run.level===2)hz.push({sh:'r',x:clamp(x-24,16,416),y:clamp(y-20,32,184),w:48,h:40,t:0,warn:1.05,k:'stamp'});else if(onSummit())hz.push({sh:'c',x,y,r:24,t:0,warn:1,k:'frost'});else if(onDesert())hz.push({sh:'c',x,y,r:22,t:0,warn:1.05,k:'sand'});else if(onDeep())hz.push({sh:'c',x,y,r:21,t:0,warn:1.05,k:'bubble'});else if(onArchive()){if(!i)castWord(GS.bar%4<2?'FUOCO':'GELO',x,y-4,GS.bar%4<2?null:{W:150,H:84});}else hz.push({sh:'c',x,y,r:20,t:0,warn:1,k:'light'});}}
  if(run.level===1&&GS.fight&&rm.type!=='core'&&GS.phase>=2&&rm.zone>=1)GS.black=clamp(GS.black+((GS.bar%4>=2)?dt*1.6:-dt*1.6),0,1);
  // the Gaze
  updateGaze(dt);
}
function updatePicks(dt){const p=pl;GS.near=null;
  for(const q of picks){if(q.dead)continue;q.t=(q.t||0)+dt;const d=dist(q.x,q.y,p.x,p.y);
    if(q.k==='orb'||q.k==='coin'){q.vx*=Math.pow(.01,dt);q.vy*=Math.pow(.01,dt);if(q.t>.4&&(d<60||!GS.fight)){q.vx+=(p.x-q.x)/d*900*dt;q.vy+=(p.y-6-q.y)/d*900*dt;}q.x+=q.vx*dt;q.y+=q.vy*dt;if(d<10&&q.t>.3){q.dead=true;if(q.k==='coin'){run.wallet.coins++;AU.play('coin');}else{run.st.res++;META.residue++;AU.play('pick');}}}
    else if(q.k==='med'){if(d<14&&run.hp<run.max){q.dead=true;run.hp++;AU.play('relic');float('+1',p.x,p.y-28,P.W);}}
    else if(d<26&&!GS.fight){GS.near=q;if(inp.hit('use')){inp.clear();if(q.k==='relic')openRelics(q,false);else if(q.k==='file'){q.dead=true;openFile();}}}}
  for(let i=picks.length-1;i>=0;i--)if(picks[i].dead)picks.splice(i,1);
  stepCamel();
  if(shopNear()){GS.near={k:'shop',x:240,y:214};if(inp.hit('use')){inp.clear();openShop();}}
  if(rm.exit&&!GS.near&&!GS.trans&&!p.still&&dist(rm.exit.x,rm.exit.y,p.x,p.y)<28){GS.near=rm.exit;if(inp.hit('use')){inp.clear();useExit();}}
  if(rm.type==='rest'&&rm.rest>0&&p.still&&dist(p.x,p.y,240,132)<24){GS.clock+=dt*1.5;rm.rt=(rm.rt||0)+dt;if(rm.rt>1.7){rm.rt=0;if(run.hp<run.max){run.hp++;float('+1',p.x,p.y-28,P.W);}rm.rest--;AU.play('sync');}}
}

// Covers drift with the breath once the domain owns the room -------------------------------------------------
function updateCovers(dt){for(const o of covers){if(o.an>0)o.an=Math.max(0,o.an-dt/.32);}
  const act=GS.fight&&covers.length&&((rm.zone>=1&&GS.phase>=2)||rm.zone===2);if(!act)return;
  if(BR.peak){const n=GS.phase+(rm.zone>1?1:0),c=covers.slice().sort(()=>rnd()-.5);let k=0;for(const o of c){if(k>=n)break;const d=[[1,0],[-1,0],[0,1],[0,-1]][F(rnd(4))],c2=o.c+d[0],r2=o.r+d[1];if(c2<2||c2>COLS-3||r2<3||r2>ROWS-3||rm.sg[r2*COLS+c2])continue;o.mv=d;k++;}}
  if(BR.start)for(const o of covers)if(o.mv){const[dx,dy]=o.mv;o.mv=null;const c2=o.c+dx,r2=o.r+dy,X=c2*16+8,Y=r2*16+10;if(rm.sg[r2*COLS+c2]||dist(X,Y,pl.x,pl.y)<17||ents.some(e=>!e.fly&&dist(X,Y,e.x,e.y)<20))continue;
    rm.sg[o.r*COLS+o.c]=0;rm.sg[r2*COLS+c2]=2;if(!connected(rm,rm.sg)){rm.sg[o.r*COLS+o.c]=2;rm.sg[r2*COLS+c2]=0;continue;}o.c=c2;o.r=r2;o.dx=dx;o.dy=dy;o.an=1;AU.play('root');}
}
function updateFx(dt){for(const q of parts){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.grav)q.vy+=q.grav*dt;else{q.vx*=Math.pow(.05,dt);q.vy*=Math.pow(.05,dt);}}parts=parts.filter(q=>q.t<q.l);if(parts.length>400)parts.splice(0,parts.length-400);
  for(const q of texts){q.t+=dt;q.y-=14*dt;}texts=texts.filter(q=>q.t<.9);if(GS.banner){GS.banner.t+=dt;if(GS.banner.t>2.6)GS.banner=null;}GS.shake=Math.max(0,GS.shake-dt*14);GS.flash-=dt;}

function updatePlay(dt){
  GS.t+=dt;
  if(GS.trans){const t=GS.trans;t.t+=dt;if(!t.half&&t.t>=t.d){enterRoom(t.k,t.from);autosave();t.half=true;t.t=0;}else if(t.half&&t.t>=t.d)GS.trans=null;if(!t.half)return;}
  if(GS.cs){updateCS(dt);return;}
  if(GS.stop>0){GS.stop-=dt;return;}
  if(GS.deadT){GS.deadT+=dt;updateFx(dt*.4);if(GS.deadT>1.7)onDeath();return;}
  run.st.time+=dt;stepBreath(dt);
  // meditation clock: only the core suspends it
  if(GS.clockHold>0)GS.clockHold-=dt;else if(rm.type!=='core'&&!GS.tut&&!GS.over){GS.clock+=dt*(1+.12*(run.al||0))*(rm.type==='shop'?.5:1);const ph=phaseOf();if(ph>GS.phase){GS.phase=ph;GS.bg=bakeRoom(rm,run.level,ph);banner(T('phase')+' '+'I'.repeat(ph),BM().hi,T('phaseUp'));AU.play('phase');shake(3);}}
  stepUpgrades(dt);stepWeather(dt);stepHeat(dt);stepDeep(dt);stepArchive(dt);updatePlayer(dt);
  if(GS.fight){
    if(GS.waves.length&&!foesLeft()){GS.waveT-=dt;if(GS.waveT<=0){spawnWave(GS.waves[0]);GS.waves.shift();GS.waveT=.5;}}
    stepMarks(dt);
  }
  updateEnemies(dt);updateBosses(dt);updateBullets(dt);updateHazards(dt);updateCovers(dt);updatePicks(dt);updateFx(dt);stepCam(dt);
  if(GS.fight&&rm.type!=='core'&&!GS.waves.length&&!foesLeft()&&!GS.deadT)clearRoom();
  if(GS.tut&&GS.tut<5){if(GS.tut===1)GS.tut=2;if(GS.tut===2&&bul.length)GS.tut=3;if(GS.tut===3&&pl.held)GS.tut=4;if(GS.tut===4&&!pl.held&&!bul.some(b=>b.o==='r'))GS.tut=3;}
  if(GS.tut===5&&rm.type!=='entry')GS.tut=0;
  if(GS.over==='boss'){GS.choiceT-=dt;if(GS.choiceT<=0){GS.over='wait';if(run.level===3){startThrone();startSages('post');}else openChoice();}}
  if(GS.thr)updateThrone(dt);
  if(Math.abs(GS.t-savedAt)>1&&!panels.length)saveNow();
}
// the fight is over, whatever was going on: nothing left from it may keep the agent from sitting down
function startThrone(again){if(!again)autosave();Object.assign(pl,{syncCritTimer:0,slowT:0,cd:0,kx:0,ky:0,rel:0});Object.assign(GS,{stop:0,belt:null,noFire:false,mir:null});GS.over=null;GS.fight=false;GS.thr={t:0,still:0};bosses.forEach(b=>b.gone=true);run.floorCleared=run.extractionUnlocked=true;rm.way=rm.way||(rm.doors.s?'n':'s');rm.doors[rm.way]='exit';GS.bg=bakeRoom(rm,3,1);AU.play('open');for(const c of covers)rm.sg[c.r*COLS+c.c]=0;covers.length=0;GS.gaze=null;pl.res=0;if(!again){run.st.res+=20;META.residue+=20;saveMeta();snapshot();}}
function updateThrone(dt){const t=GS.thr;t.t+=dt;watchFinale(dt);if(pl.still){t.still+=dt;if(t.still>7){t.still=0;return askLeave(()=>{GS.thr=null;finaleLog('finalMeditationCompleted',true);finish('B');},true,true);}}else t.still=Math.max(0,t.still-dt*2);}
