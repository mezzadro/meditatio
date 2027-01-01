// The last floor: elite agents who learned to use meditation, and the Three Sages, who no longer need to.
// Elites carry one power each, always announced. No wave holds more than ELITE.max of them.
const ELITE={max:2,types:['adept','bender','reader'],
 adept:{every:2,again:.55,rush:1.2,cut:4}, // damage taken during the inhale that breaks the synchronisation
 bender:{n:5,fan:.24,sp:120,stop:.5},
 reader:{lock:1.15,aim:.4,sp:430,rest:1.5}};
Object.assign(ED,{adept:{hp:11,r:8,ch:10,res:3},bender:{hp:10,r:8,ch:10,res:3},reader:{hp:9,r:8,ch:10,res:3}});
humanSet('adept',{leg:P.D2,coat:P.S,hi:P.W,seam:P.G,shirt:P.W,hand:P.W,hood:P.S,hoodHi:P.W,mask:P.K,maskS:P.D1,eye:P.W,long:1});
humanSet('bender',{leg:P.K,coat:P.D3,hi:'#8C7A58',seam:P.K,shirt:'#E2C799',hand:'#E2C799',hood:P.D2,hoodHi:P.D4,mask:'#E2C799',maskS:'#8C7A58',eye:P.K,long:1});
humanSet('reader',{leg:P.K,coat:P.D1,hi:P.D4,seam:P.K,shirt:P.D2,hand:P.S,hood:P.D1,hoodHi:P.D4,mask:P.W,maskS:P.S,eye:'#C53030',long:1});
function encounterVault(rm,al){const r=RNG(rm.seed+'encV'),n=r.chance(.35)?3:2,out=[];
  for(let w=0;w<n;w++){const e=r.shuffle(ELITE.types.slice()).slice(0,w?ELITE.max:1),list=e.slice();let k=(12+18-e.length*3+w)*(1+.14*(al||0)),eye=0;
    while(k>=2){if(k>=3&&eye<2&&r.chance(.4)){list.push('eye');eye++;k-=3;}else{list.push('guard');k-=2;}}out.push(list);}
  return out;}
function meetElite(list){const t=list.find(q=>ELITE[q]&&ED[q]&&!GS.met[q]);if(!t)return;GS.met[t]=1;const q=T('elite')[t];banner(q[0],P.W,q[1]);}
function calmElite(e){e.sy=0;e.lk=0;e.fz=0;e.again=0;e.rush=0;} // stunned or synchronised: whatever it was preparing is lost
function updateElite(e,dt,p,d,a,dx,dy){const E=ELITE[e.type],see=los(e.x,e.y-3,p.x,p.y-3);
  const walk=(want,v)=>{const k=d>want+16?1:d<want-20?-1:0,[fx,fy]=flowDir(e);if(see)moveE(e,(dx/d*v*k-dy/d*v*.6*e.sp)*dt,(dy/d*v*k+dx/d*v*.6*e.sp)*dt)&&(e.sp*=-1);else moveE(e,fx*v*dt,fy*v*dt);};
  if(e.type==='adept'){ // breathes in for everybody: at the peak its companions act again, together
    if(BR.start&&(GS.bar+e.off)%E.every===0&&ents.some(q=>q!==e&&!q.dead)){e.sy=.001;e.h0=e.hp;AU.play('still');}
    if(e.sy>0){e.sy=clamp(BR.t*2,.001,1);
      if(e.hp<=e.h0-E.cut){calmElite(e);e.stun=.9;AU.play('halt');float(T('broken'),e.x,e.y-30,P.W);}
      else if(BR.peak){e.sy=0;AU.play('release');for(const q of ents)if(q!==e&&!q.dead&&!(q.stun>0)){if(q.type==='guard')q.rush=E.rush;else q.again=E.again;q.wired=Math.max(q.wired||0,E.again);}}
      else if(BR.t>.5)e.sy=0;}
    else walk(140,44);}
  else if(e.type==='bender'){walk(118,46);if(trigger(e,dt,2.8)){for(let i=0;i<E.n;i++)shoot(e,a+(i-(E.n-1)/2)*E.fan,E.sp,{k:'slug',tk:E.stop});AU.play('espit');}}
  else{ // reads where you are going, not where you are
    if(e.fz>0){e.fz-=dt;if(e.fz<=0){shoot(e,e.a,E.sp,{k:'slug',m:12});AU.play('shot');e.lk=0;e.cool=E.rest;}return;}
    walk(150,38);e.cool-=dt;if(e.cool>0)return;
    const l=E.aim+d/E.sp,m=p.moving&&p.dash<=0?l:0;e.tx=clamp(p.x+p.vx*m,22,AW-22);e.ty=clamp(p.y-9+p.vy*m,38,AH-28);e.a=Math.atan2(e.ty-(e.y-e.ch),e.tx-e.x);
    if(see){if(!e.lk)AU.play('warn');e.lk=(e.lk||0)+dt/E.lock;if(e.lk>=1){e.lk=1;e.fz=E.aim;AU.play('click');}}else e.lk=Math.max(0,(e.lk||0)-dt*3);}}
// cues go over covers and bodies, under bullets
function drawEliteCues(){for(const e of ents){if(e.dead||e.stun>0)continue;const x=R(e.x),y=R(e.y);
  if(e.type==='adept'&&e.sy>0){pxRing(x,y-8,26-e.sy*17,P.W,1);for(const q of ents)if(q!==e&&!q.dead)pxLine(x,y-9,q.x,q.y-q.ch,P.W,2,6,GS.t*24);}
  if(e.type!=='reader'||!(e.lk>0||e.fz>0))continue;const c=Math.cos(e.a),s=Math.sin(e.a),X=x+c*10,Y=y-10+s*10;
  if(e.fz>0){let l=20;while(l<500&&!solid(x+c*l,y-3+s*l))l+=4;for(const o of[0,1])pxLine(X+(Math.abs(s)>.7?o:0),Y+(Math.abs(s)>.7?0:o),x+c*l,y-10+s*l,F(GS.t*20)%2?P.W:'#C53030');continue;}
  const l=dist(X,Y,e.tx,e.ty)*e.lk,w=9-R(e.lk*4);pxLine(X,Y,X+c*l,Y+s*l,'#C53030',3,2);g.fillStyle='#C53030';for(const i of[-1,1])for(const j of[-1,1]){g.fillRect(R(e.tx)+i*w-(i>0?2:0),R(e.ty)+j*w,3,1);g.fillRect(R(e.tx)+i*w,R(e.ty)+j*w-(j>0?2:0),1,3);}}}
function drawElite(e,B,hot){const x=R(e.x),y=R(e.y),a=Math.atan2(pl.y-e.y,pl.x-e.x),sd=Math.abs(Math.cos(a))>.6?1:Math.sin(a)>0?0:2,s=humC[e.type],top=y-30;
  dS(s[sd][e.sy>0||e.fz>0?4:F(e.t*7)%4],x,y+1,sd===1&&Math.cos(a)<0,hot);
  const px=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(x+X,top+Y,w,h);};px(-5,-1,11,7,P.K); // rank plate: what this one can do
  if(e.type==='adept'){px(-3,0,7,1,P.W);px(-3,4,7,1,P.W);px(-3,1,1,3,P.W);px(3,1,1,3,P.W);px(0,2,1,1,P.W);}
  else if(e.type==='bender'){px(-4,2,3,1,B.hi);px(0,1,1,3,P.W);px(2,2,3,1,B.hi);}
  else{px(-4,2,9,1,'#C53030');px(0,0,1,5,P.W);}}

// ---- The Three Sages ----------------------------------------------------------------------
// ---- The Three Sages ------------------------------------------------------------------------------
// One power each, weak alone. Their resonances get in each other's way: the fewer remain, the smaller interferenceFactor,
// the harder and more often the others act and the more they weigh on the agent's resonance. Who falls is absorbed by one who stays.
const SAGES={hp:108,heal:.3,seal:3,cut:.4,orbit:{x:448,y:240,rx:235,ry:105,w:.09},
 pull:[0,38,26,12],   // share of the bar their presence holds the agent at, by Sages alive: always under the first notch
 round:[0,4,5,6],     // surrendered powers take turns in a round of this many breaths, by Sages alive: each Sitter killed fills one of them
 ally:{every:[0,6,5,4,3,3,2,2],d:9,warn:1.1,life:2.2}}; // by number of spared Sitters
const SAGE_PHASES=['sealed','protocol','open','last','done'],SAGE_POW=['archive','protocol','threshold'];
const SITTER={hermit:0,soldier:1,manager:2,climber:4,nomad:5,diver:6,librarian:7}; // whose power it is, and the colour it keeps
// what the loop keeps for the fight; all of it is worked out again from the run at the door, none of it is saved
const SG={t:0,k:0,sagesAliveCount:3,interferenceFactor:1,inheritedPowersBySide:{sages:[],player:[]},ev:[],broken:[],ally:null,abs:null,rk:0,ak:0,end:null};
const sagesOn=()=>!!run&&run.level===3&&!!rm&&rm.type==='core'&&bosses.length===3&&run.sagesEncounterState.phase!=='done'&&!GS.over;
const sealed=()=>sagesOn()&&run.sagesEncounterState.phase==='sealed';
const sagePull=()=>sealed()?0:SAGES.pull[SG.sagesAliveCount]/100*RM();
const sageMight=()=>1+.25*(1-SG.interferenceFactor);
function countSages(){const n=bosses.filter(b=>!b.dead).length;SG.sagesAliveCount=n;SG.interferenceFactor=Math.max(0,n-1)/2;}
// the choice made after each Sitter: a siphoned one is gone as well, so it counts among the killed
function settleBoss(side,id){for(const k of['sparedBossIds','killedBossIds'])run[k]=run[k].filter(q=>q!==id);run[side+'BossIds'].push(id);troBoss(side,id);}
// what the floor has cost: written once, crossing the last door, and read back only when a run is resumed there
function readAttrition(){return{hp:run.hp,ammo:pl.ammo,resonance:pl.res,suspicion:run.sus,powers:clone(run.acquiredPowers)};}
function applyAttrition(q){run.hp=clamp(q.hp,1,run.max);pl.ammo=clamp(q.ammo,0,magSize());pl.res=clamp(q.resonance,0,RM()*.95);run.sus=clamp(q.suspicion,0,100);run.acquiredPowers=clone(q.powers);}
function checkSages(r,powers){const s=r.sagesEncounterState,q=r.preBossAttritionSnapshot;if(!SAGE_PHASES.includes(s.phase))s.phase='sealed';s.hp=s.hp.filter(Number.isFinite).slice(0,3);
  const ok=isObj(q)&&['hp','ammo','resonance','suspicion'].every(k=>Number.isFinite(q[k]))&&q.hp>0&&Array.isArray(q.powers);r.preBossAttritionSnapshot=ok?q:null;if(ok)q.powers=powers(q.powers);}
const orbitAt=a=>{const O=SAGES.orbit;return[O.x+Math.cos(a)*O.rx,O.y+Math.sin(a)*O.ry];};
function setupSages(){const S=run.sagesEncounterState,h=SAGES.hp*(1+.1*(run.al||0)),done=S.phase==='done';
  bosses=[0,1,2].map(i=>{const th=i*TAU/3-Math.PI/2,[x,y]=orbitAt(th);return{id:'founders',i,x,y,th,hp:h,max:h,off:[0,1/3,2/3][i],r:14,ch:16,fl:0,n:0,dead:done,powers:[SAGE_POW[i]],left:[],q:[],act:0,frz:0,mute:0};});
  Object.assign(SG,{t:0,k:0,ev:[],broken:[],ally:null,abs:null,rk:0,ak:0,inheritedPowersBySide:{sages:run.killedBossIds.slice(),player:run.sparedBossIds.slice()}});countSages();
  Object.assign(FINALE,{sagesDefeatedAt:done?FINALE.sagesDefeatedAt:null,meditationPromptAvailable:false,finalMeditationCompleted:false,deaf:0,said:false});
  if(done)return;
  SG.inheritedPowersBySide.sages.forEach((id,i)=>bosses[i%3].left.push(id));
  if(run.preBossAttritionSnapshot)applyAttrition(run.preBossAttritionSnapshot);else run.preBossAttritionSnapshot=readAttrition();
  S.phase='sealed';S.hp=bosses.map(b=>b.hp);AU.cut0(SAGES.cut);AU.play('gavel');banner(T('tn').founders,BM().hi,run.sparedBossIds.length?T('spared'):T('sages').sealed);}
// The end, traced: when the last Sage fell, whether sitting down is offered, whether it was carried through. Logged after a debug jump;
// a held key that does not still the agent is reported always, once
const FINALE={sagesDefeatedAt:null,meditationPromptAvailable:false,finalMeditationCompleted:false,deaf:0,said:false};
function finaleLog(k,v){if(FINALE[k]===v)return;FINALE[k]=v;if(typeof DBG!=='undefined'&&DBG.on)console.info('Meditatio finale: '+k+' = '+v);}
function watchFinale(dt){finaleLog('meditationPromptAvailable',true);FINALE.deaf=inp.down('still')&&!pl.still?FINALE.deaf+dt:0;
  if(FINALE.deaf>1&&!FINALE.said){FINALE.said=true;console.warn('Meditatio: stillness refused after the Sages '+JSON.stringify({gaze:!!GS.gaze,mounted:!!GS.mounted,dash:pl.dash,cd:pl.cd,over:GS.over,stop:GS.stop}));}}
function sagesPhase(k){const S=run.sagesEncounterState;if(k==='done')finaleLog('sagesDefeatedAt',+GS.t.toFixed(2));S.phase=k;SG.t=0;AU.cut0(SAGES.cut);GS.stop=Math.max(GS.stop,SAGES.cut);AU.play('gavel');if(k!=='done'){const q=T('sages')[k];banner(q[0],BM().hi,q[1]);}}
// a Sage falls: the most wounded of those left takes the powers and some of the life back
function sageFalls(b){countSages();SG.ev=SG.ev.filter(e=>e.b!==b);b.lk=null;const l=bosses.filter(q=>!q.dead);if(!l.length)return;
  const h=l.reduce((m,q)=>q.hp/q.max<m.hp/m.max?q:m);for(const p of b.powers)h.powers.push(p);h.left.push(...b.left);h.hp=Math.min(h.max,h.hp+h.max*SAGES.heal);
  SG.abs={x:b.x,y:b.y-14,b:h,t:0};AU.play('absorb');b.powers.forEach((p,i)=>float('+ '+T('sages').names[SAGE_POW.indexOf(p)],h.x,h.y-44-i*11,BM().hi));spark(h.x,h.y-14,30,[P.W,BM().hi],110,.8);}
const later=(b,t,f)=>SG.ev.push({b,t,f});
// `who`: the agent, or the mirage that stands in for it
function castSage(b,p){const w=tgt(),m=sageMight(),n=SG.sagesAliveCount;b.act=1.6;b.cur=p;
  if(p==='archive'){ // a pen drawn around the agent, one side always open, then a lattice of shots
    const X=R(w.x/16)*16,Y=R(w.y/16)*16,l=2.4+.5*(3-n),bar=(x,y,w,h)=>hz.push({sh:'bar',x,y,w,h,t:0,warn:1.15,l});
    bar(X-62,Y-72,12,144);bar(X+50,Y-72,12,144);if(n<3)bar(X-50,w.y<AH/2?Y-66:Y+54,100,12);AU.play('warn');
    later(b,BR.P*.5,()=>{const t=tgt(),a=Math.atan2(t.y-9-(b.y-16),t.x-b.x),c=n<3?6:5;for(let i=0;i<c;i++)for(let j=0;j<3;j++)bul.push({x:b.x+(i-(c-1)/2)*30,y:b.y-16+(j-1)*30,vx:Math.cos(a)*80*m,vy:Math.sin(a)*80*m,o:'e',d:1,r:3,t:0,k:'gold',src:'founders'});AU.play('espit');});}
  else if(p==='protocol'){b.lk={t:0,a:0,n:0,bt:0,of:4+(3-n)};AU.play('warn');} // a line that follows, stops, and is struck
  else later(b,BR.P*.5,()=>{for(let i=0;i<(n>1?2:3);i++)hz.push({sh:'pulse',x:b.x,y:b.y-4,t:-i*.55,sp:74*m,R:360,n:8-n});AU.play('pulse');});}
function stepLock(b,dt){const L=b.lk;if(!L)return;const w=tgt();L.t+=dt;const aim=.85,hold=.4;
  if(L.t<aim){L.a=Math.atan2(w.y-9-(b.y-16),w.x-b.x);return;}if(L.t<aim+hold)return;
  L.bt-=dt;if(L.bt<=0){L.bt=.075;L.n++;shoot({x:b.x,y:b.y,ch:16,type:'founders'},L.a+((L.n%3)-1)*.025,300*sageMight(),{k:'slug',m:20,ram:1});AU.play('ram');if(L.n>=L.of)b.lk=null;}}
// a burst shakes the cover it meets: whoever is pressed against it is thrown off, and the fourth blow opens it until later
function ramHit(b){const c=F(b.x/16),r=F((b.y+7)/16),o=covers.find(q=>q.c===c&&q.r===r),p=pl;if(!o)return;o.cr=(o.cr||0)+1;hz.push({sh:'ring',x:b.x,y:b.y,t:0,l:.18,R:22});AU.play('stamp');
  if(dist(p.x,p.y-6,c*16+8,r*16+8)<34)shove(b.vx,b.vy);
  if(o.cr>3){covers.splice(covers.indexOf(o),1);rm.sg[r*COLS+c]=0;SG.broken.push({c,r,v:o.v,t:14});AU.play('crash');spark(c*16+8,r*16+6,22,[P.S,P.D4,BM().lo],100,.7);shake(2);}}
function shove(vx,vy){const p=pl,m=Math.hypot(vx,vy)||1;if(p.dash>0||p.still)return;p.kx=vx/m*210;p.ky=vy/m*210;} // standing still holds
function mendCovers(dt){for(const q of SG.broken){q.t-=dt;if(q.t>0)continue;const X=q.c*16+8,Y=q.r*16+10;if(rm.sg[q.r*COLS+q.c]||dist(X,Y,pl.x,pl.y)<26){q.t=1;continue;}rm.sg[q.r*COLS+q.c]=2;if(!connected(rm,rm.sg)){rm.sg[q.r*COLS+q.c]=0;q.t=2;continue;}covers.push({c:q.c,r:q.r,v:q.v});q.ok=1;AU.play('root');}SG.broken=SG.broken.filter(q=>!q.ok);}
// a slow ring: caught in the open it slows the step and lifts the resonance. Cover stops it, a dash goes through it
function stepPulse(h,dt){const p=pl,q=h.sp*h.t;if(h.t<0||GS.over)return;if(q>h.R){h.dead=true;return;}if(h.hit)return;const d=Math.hypot(p.x-h.x,(p.y-h.y)/.75);if(d>q+5)return;h.hit=1;
  if(d<q-12||p.dash>0||!los(h.x,h.y,p.x,p.y-3))return;addRes(h.n);chill();AU.play('throb');float('+'+h.n,p.x,p.y-30,'#D99B26');}
function stepBar(h){const p=pl;if(h.t>h.warn+h.l){h.dead=true;return;}if(h.t<h.warn||GS.over)return;if(!h.on){h.on=1;AU.play('stamp');}
  if(p.x>h.x-2&&p.x<h.x+h.w+2&&p.y>h.y&&p.y<h.y+h.h+3)hurt('hazard');for(const b of bul)if(b.o==='p'&&!b.h&&b.x>h.x&&b.x<h.x+h.w&&b.y+7>h.y&&b.y+7<h.y+h.h){b.dead=true;spark(b.x,b.y,2,[BM().hi],40,.2);}}
// What a killed Sitter surrendered: a third of what it could do, in its own colour
function castLeft(b,id){const p=tgt(),c=BIOMES[SITTER[id]].hi,A=Math.atan2(p.y-9-(b.y-16),p.x-b.x),X=clamp(p.x,60,AW-60),Y=clamp(p.y,70,AH-50),disc=(x,y,r,warn,k)=>hz.push({sh:'c',x:clamp(x,24,AW-24),y:clamp(y,46,AH-24),r,t:0,warn,k,c});b.act=1.6;float(L2(POWERS[SITTER_POW[id]])[0],b.x,b.y-46,c);AU.play('warn');
  if(id==='hermit')for(let i=-2;i<=2;i++)disc(X+Math.cos(A)*i*24,Y+Math.sin(A)*i*20,13,.95+(i+2)*.07,'root');
  else if(id==='soldier')later(b,BR.P*.25,()=>{for(let i=-2;i<=2;i++)shoot({x:b.x,y:b.y,ch:16,type:'founders'},Math.atan2(tgt().y-9-(b.y-16),tgt().x-b.x)+i*.24,120,{k:'slug',m:20,tk:.5,c});AU.play('espit');});
  else if(id==='manager')hz.push({sh:'r',x:X-24,y:Y-20,w:48,h:40,t:0,warn:1,k:'stamp',c},{sh:'r',x:clamp(X+(p.vx<0?-80:32),16,AW-64),y:Y-20,w:48,h:40,t:0,warn:1.3,k:'stamp',c});
  else if(id==='climber')disc(X,Y,30,1,'frost');
  else if(id==='nomad')for(let i=-1;i<=1;i++)disc(X-Math.sin(A)*i*44,Y+Math.cos(A)*i*36,19,1.05+Math.abs(i)*.15,'sand');
  else if(id==='librarian'){castWord('FUOCO',p.x,p.y-4);castWord('GELO',p.x,p.y-4,{t:-INDEX.gap,late:1,W:170,H:96});}
  else for(let i=0;i<4;i++)disc(X+Math.cos(i*TAU/4+.8)*48,Y+Math.sin(i*TAU/4+.8)*38,18,1.1+i*.12,'bubble');}
const SITTER_POW={hermit:'roots',soldier:'kinetic',manager:'protocol',climber:'frost',nomad:'mirage',diver:'whirl',librarian:'word'};
// Whoever was spared: white, with a bell. It appears beside a Sage, strikes with its own power and is gone
function callAlly(){const l=bosses.filter(b=>!b.dead),I=SG.inheritedPowersBySide.player;if(!l.length||!I.length)return;const b=l.reduce((m,q)=>dist(q.x,q.y,pl.x,pl.y)<dist(m.x,m.y,pl.x,pl.y)?q:m),id=I[SG.ak++%I.length],s=b.x<AW/2?1:-1;
  SG.ally={id,b,t:0,x:clamp(b.x+s*62,40,AW-40),y:clamp(b.y+26,60,AH-30)};AU.play('ally');float(T('tn')[id]+' '+T('sages').ally,SG.ally.x,SG.ally.y-42,P.W);}
function stepAlly(dt){const a=SG.ally;if(!a)return;const o=a.t,b=a.b,D=SAGES.ally;a.t+=dt;if(a.t>D.life){SG.ally=null;return;}if(!(o<D.warn&&a.t>=D.warn)||b.dead)return;
  AU.play('allyhit');shake(1);hz.push({sh:'ring',x:b.x,y:b.y-10,t:0,l:.4,R:54});spark(b.x,b.y-14,18,[P.W,BIOMES[SITTER[a.id]].hi],120,.6);const stop=()=>{b.lk=null;b.q=[];SG.ev=SG.ev.filter(e=>e.b!==b);};
  if(a.id==='hermit'){b.frz=2.2;stop();for(let i=0;i<6;i++)hz.push({sh:'c',x:b.x+Math.cos(i*TAU/6)*26,y:b.y+4+Math.sin(i*TAU/6)*16,r:12,t:0,warn:.05,k:'root',ally:true,d:0,c:P.W,mute:1});} // roots hold it, open
  else if(a.id==='soldier')for(let i=0;i<5;i++)bul.push({x:a.x,y:a.y-14,vx:Math.cos(Math.atan2(b.y-14-a.y+14,b.x-a.x)+(i-2)*.12)*230,vy:Math.sin(Math.atan2(b.y-14-a.y+14,b.x-a.x)+(i-2)*.12)*230,o:'r',d:1,r:3,t:0,k:'slug'});
  else if(a.id==='manager'){b.mute=2;stop();} // struck off the agenda for two breaths
  else if(a.id==='climber'){b.frz=3;stop();}
  else if(a.id==='nomad'){const q=pl;GS.mir={x:a.x,y:a.y,vx:0,vy:0,still:false,stillT:0,moving:false,dash:0,held:0,t:0,dir:q.dir,fl:q.fl};AU.play('mirage');} // for a while they aim at someone else
  else if(a.id==='librarian'){for(const s of bosses)if(!s.dead){s.q=[];s.mute=Math.max(s.mute||0,1);}SG.ev=[];hz=hz.filter(h=>h.ally||h.done||h.warn===undefined);AU.play('hush');float(WT[OPT.lang].hush,a.x,a.y-54,BIOMES[7].hi);} // not a word from any of the three, for a breath
  else for(const q of bul)if(q.o==='e'&&!q.h&&(dist(q.x,q.y,b.x,b.y-14)<130||dist(q.x,q.y,pl.x,pl.y-9)<90)){q.dead=true;spark(q.x,q.y,2,['#4FD1C5',P.W],50,.3);} // the water takes the shots back
  hitBoss(b,D.d,'r');}
function updateSages(dt,alive){const p=pl,S=run.sagesEncounterState,n=alive.length,O=SAGES.orbit;SG.t+=dt;countSages();S.hp=bosses.map(b=>Math.max(0,b.hp));if(SG.abs&&(SG.abs.t+=dt)>1.2)SG.abs=null;
  for(const b of alive){b.fl-=dt;b.act-=dt;if(b.frz>0)b.frz-=dt;else{b.th+=O.w*(1+.6*(1-SG.interferenceFactor))*dt;[b.x,b.y]=orbitAt(b.th);}}
  if(S.phase==='sealed'){if(SG.t>SAGES.seal)sagesPhase('protocol');return;}
  const want=['','last','open','protocol'][n];if(S.phase!==want){sagesPhase(want);return;}
  stepAlly(dt);mendCovers(dt);
  if(BR.start){const k=++SG.k; // whose turn it is: one act a breath with three Sages, two with two, two or three with one
    alive.forEach((b,i)=>{b.q=[];if(b.mute>0){b.mute--;return;}const P=b.powers,j=b.cn=b.cn||0;if(n===3?k%3===i:true){b.q.push(P[j%P.length]);b.cn++;if(n===1){b.cn++;b.q.push(P[(j+1)%3]);if(k%2)b.q.push(P[(j+2)%3]);}}});
    const L=alive.filter(b=>b.left.length&&!(b.mute>0)&&!(b.frz>0));if(L.length&&k>1&&k%SAGES.round[n]<SG.inheritedPowersBySide.sages.length){const b=L[SG.rk%L.length];castLeft(b,b.left[F(SG.rk/L.length)%b.left.length]);SG.rk++;}
    const A=SG.inheritedPowersBySide.player.length;if(A&&k>1&&k%SAGES.ally.every[A]===0)callAlly();}
  for(const e of SG.ev.slice()){e.t-=dt;if(e.t<=0){SG.ev.splice(SG.ev.indexOf(e),1);if(!e.b.dead)e.f();}}
  for(const b of alive){if(b.dead)continue;const t=bT(b),o=b.pt===undefined?t:b.pt;b.pt=t;const peak=o<.5&&t>=.5;if(t<o)b.n++;
    sageAura(b,peak);if(dist(b.x,b.y-8,p.x,p.y-6)<16)hurt('contact');
    if(t<o&&!(b.frz>0)){const q=b.q;b.q=[];for(const w of q)castSage(b,w);}stepLock(b,dt);}}
function sageAura(b,peak){const p=pl;if(!bOpen(b)){let n=bul.filter(q=>q.h===b).length;for(const q of bul)if(q.o==='p'&&!q.h&&dist(q.x,q.y,b.x,b.y-14)<38){if(n++<12){q.h=b;q.o='x';AU.play('freeze');}else q.dead=true;}}
  if(peak)for(const q of bul)if(q.h===b){const a=Math.atan2(p.y-9-q.y,p.x-q.x);turnShot(q,a,165);}}
// Direction: the institution is symmetrical; the powers you carry bring in pieces of other places, briefly and off the axis.
const fragments=()=>run.acquiredPowers.map(q=>['roots','kinetic','protocol','','frost','mirage','whirl','word'].indexOf(q.id)).filter(i=>i>=0);
const POWM={archive:['#####','#.#.#','#####','#.#.#','#####'],protocol:['#....','###..','#####','###..','#....'],threshold:['.###.','#...#','#.#.#','#...#','.###.']};
function powMark(p,x,y,c){g.fillStyle=c;POWM[p].forEach((s,j)=>{for(let i=0;i<5;i++)if(s[i]==='#')g.fillRect(R(x)+i,R(y)+j,1,1);});}
function drawSages(B){const on=sagesOn();if(!on)return;const O=SAGES.orbit;
  for(const k of fragments()){const r=RNG(run.seed+'frag'+k+':'+GS.bar),t=(BR.t-r()*.7);if(t<0||t>.26)continue;const x=CAM.x+(r()<.5?r.int(24,150):r.int(300,420)),y=CAM.y+r.int(48,176),C=BIOMES[k];
    for(let i=0;i<4;i++){const w=r.int(8,34),h=r.int(3,13),X=x+r.int(-14,20),Y=y+i*9;dRect(X,Y,w,h,i%2?C.hi:C.lo,i%2?4:10);}} // under everything that moves
  const l=bosses.filter(b=>!b.dead);if(l.length>1)l.forEach((b,i)=>{if(l.length===2&&i)return;const c=l[(i+1)%l.length];pxLine(b.x,b.y,c.x,c.y,B.lo,2,l.length===3?2:5,-GS.t*16);}); // the interference between them
  for(const b of l){dDisc(b.x,b.y+14,24,P.K,8,6);if(b.act>0)pxRing(b.x,b.y+10,34+Math.sin(GS.t*10)*2,B.hi,3,13);}
  if(SG.sagesAliveCount<3){const r=60+BR.t*(SG.sagesAliveCount===1?190:120);for(const b of l)pxRing(b.x,b.y,r,B.lo,3,r*.75);}}
function drawBar(h,B){const q=clamp(h.t/h.warn,0,1);if(h.t<h.warn){const v=h.h>h.w,m=v?h.h/2*(1-q):h.w/2*(1-q);dRect(v?h.x:h.x+m,v?h.y+m:h.y,v?h.w:h.w-m*2,v?h.h-m*2:h.h,B.hi,3+q*3);for(const[a,b,c,d]of[[h.x,h.y,h.x+h.w,h.y],[h.x,h.y+h.h,h.x+h.w,h.y+h.h],[h.x,h.y,h.x,h.y+h.h],[h.x+h.w,h.y,h.x+h.w,h.y+h.h]])pxLine(a,b,c,d,q>.8&&F(GS.t*20)%2?P.W:B.hi,3,2);return;}
  if(h.warn+h.l-h.t<.4&&F(GS.t*16)%2)return;box(h.x,h.y,h.w,h.h,P.K,P.W);g.fillStyle=B.hi;for(let y=h.y+3;y<h.y+h.h-4;y+=8)for(let x=h.x+3;x<h.x+h.w-4;x+=8)g.fillRect(x,y,5,5);}
function drawPulse(h,B){const q=h.sp*h.t;if(h.t<0)return;const c=h.R-q<70?3:1;pxRing(h.x,h.y,q,h.hit?B.lo:B.hi,h.hit?3:c,q*.75);if(q>5&&!h.hit)pxRing(h.x,h.y,q-4,B.lo,2,(q-4)*.75);}
function sageList(list,B){const a=SG.ally;if(!a||!sagesOn())return;list.push([a.y,()=>{const D=SAGES.ally,s=a.id==='hermit'?SP.hermitM:SP[a.id],c=BIOMES[SITTER[a.id]].hi,on=a.t>.25&&a.t<D.life-.25;if(!on&&F(GS.t*20)%2)return;
  dDisc(a.x,a.y,26,P.W,4,11);pxRing(a.x,a.y,26,P.W,1,11);dS(sieve(s[a.t<D.warn?0:1]),a.x,a.y+4,false,P.W);const q=Math.min(1,a.t/D.warn);if(q<1&&!a.b.dead){pxRing(a.b.x,a.b.y-12,60-q*34,P.W,2);pxLine(a.x,a.y-14,lerp(a.x,a.b.x,q),lerp(a.y-14,a.b.y-14,q),c,3,1);}}]);}
function drawSageLabels(B){if(!sagesOn())return;const N=T('sages').names,lab=(b,s,c)=>{const w=tw(s)+8,x=R(b.x-w/2),y=R(b.y)+21;box(x,y,w,12,P.K,c);txt(s,R(b.x),y+3,c,1);};
  for(const o of covers)if(o.cr){g.fillStyle=P.K;for(let i=0;i<Math.min(3,o.cr);i++){g.fillRect(o.c*16+3+i*4,o.r*16+2+i*3,2,3);g.fillRect(o.c*16+5+i*4,o.r*16+5+i*3,1,3);}}
  if(sealed()){for(const b of bosses)lab(b,N[b.i],P.G);return;}
  for(const b of bosses){if(b.dead)continue;const L=b.lk;if(b.act>0&&!L)lab(b,N[SAGE_POW.indexOf(b.cur)]||N[b.i],B.hi);if(b.frz>0)pxRing(b.x,b.y-13,20,P.W,2);
    if(L){const f=L.t>=.85,x=b.x,y=b.y-16;pxLine(x,y,x+Math.cos(L.a)*900,y+Math.sin(L.a)*900,f?(F(GS.t*24)%2?P.W:B.hi):B.hi,f?1:3,f?0:4,f?0:-GS.t*40);}}
  const q=SG.abs;if(q){const u=Math.min(1,q.t/.8),b=q.b;for(let i=0;i<14;i++){const k=clamp(u*1.5-i*.035,0,1);if(k>0&&k<1){g.fillStyle=i%3?B.hi:P.W;const s=Math.sin(k*Math.PI)*((i%5)-2)*9;g.fillRect(R(lerp(q.x,b.x,k)+s),R(lerp(q.y,b.y-14,k)-Math.abs(s)),3,3);}}pxRing(b.x,b.y-14,10+(1-u)*40,P.W,2);}}
// screen space: one bar each with the powers it holds, and an arrow on the edge for whoever is out of view
function drawSagesHud(B){if(GS.thr&&rm.way==='n'&&CAM.y>20){const x=clamp(DOOR.n.x-CAM.x,12,W-13),y=40+F(GS.t*3)%3;g.fillStyle=B.hi;for(let i=0;i<5;i++)g.fillRect(R(x)-4+i,y-i,9-i*2,1);}
  if(GS.thr&&rm.way==='s'&&CAM.y+RH<AH-20){const x=clamp(DOOR.s.x-CAM.x,12,W-13),y=RH-10-F(GS.t*3)%3;g.fillStyle=B.hi;for(let i=0;i<5;i++)g.fillRect(R(x)-4+i,y+i,9-i*2,1);} // the way out is below the view
  if(!sagesOn())return;const Q=T('sages');
  for(const b of bosses){if(b.dead)continue;const x=b.x-CAM.x,y=b.y-14-CAM.y;if(x>-8&&x<W+8&&y>20&&y<RH+6)continue;const X=clamp(x,12,W-13),Y=clamp(y,40,RH-14),hot=b.lk||b.act>0,c=hot&&F(GS.t*10)%2?P.W:B.hi,a=Math.atan2(y-Y,x-X);box(X-6,Y-6,13,13,P.K,c);powMark(b.lk?'protocol':SAGE_POW[b.i],X-2,Y-2,c);g.fillStyle=c;for(let i=0;i<4;i++){const s=4-i;if(Math.abs(Math.cos(a))>.7){const d=Math.sign(Math.cos(a));g.fillRect(R(X+d*(7+i)),R(Y-s/2),1,s);}else{const d=Math.sign(Math.sin(a));g.fillRect(R(X-s/2),R(Y+d*(7+i)),s,1);}}}
  if(sealed()&&!GS.banner||sealed()&&SG.t>.4){const I=SG.inheritedPowersBySide,row=(l,t,x,al)=>{if(!l.length)return;const w=Math.max(tw(t),l.length*19)+8,X=al?x-w:x;box(X,RH-38,w,34,P.K,al?B.hi:P.W);txt(t,X+4,RH-34,al?B.hi:P.W);l.forEach((id,i)=>g.drawImage(RI[SITTER_POW[id]],X+4+i*19,RH-24));};row(I.player,Q.with,6,0);row(I.sages,Q.against,W-6,1);
    const q=clamp(SG.t/SAGES.seal,0,1),w=R(60*(1-q));txt(Q.seal,W/2,RH-22,B.hi,1);g.fillStyle=P.D4;g.fillRect(180,RH-10,120,1);g.fillStyle=B.hi;g.fillRect(240-w,RH-10,w*2,1);}
  if(GS.banner)return;const Y=GS.gaze?RH-24:4;
  bosses.forEach((b,i)=>{const x=116+i*83,w=80;dRect(x,Y,w,20,P.K,12);box(x,Y,w,20,null,b.dead?P.D3:b.act>0?B.hi:P.D4);txt(Q.names[i],x+4,Y+3,b.dead?P.D4:P.S);if(b.dead)return;b.powers.forEach((p,k)=>powMark(p,x+w-8-(b.powers.length-1-k)*7,Y+3,B.hi));g.fillStyle=P.D2;g.fillRect(x+4,Y+13,w-8,3);g.fillStyle=b.fl>0?P.W:B.hi;g.fillRect(x+4,Y+13,R((w-8)*b.hp/b.max),3);});}
// the hall: concentric, exact, far larger than anything before it
function bakeHall(rm){const w=HALL.c*16,h=HALL.r*16,B=BIOMES[3],c=newC(w,h),x=c.getContext('2d'),r=RNG(rm.seed+'art'),q=(X,Y,a,b,k)=>{x.fillStyle=k;x.fillRect(X,Y,a,b);},cx=w/2,cy=h/2+8;q(0,0,w,h,B.fl);
  for(let j=2;j<HALL.r-1;j++)for(let i=1;i<HALL.c-1;i++)if((i>>1)+(j>>1)&1)q(i*16,j*16,16,16,B.fl2);
  for(let k=0;k<7;k++){const X=16+k*44,Y=32+k*22,W1=w-32-k*88,H1=h-48-k*44;q(X,Y,W1,1,B.lo2);q(X,Y+H1-1,W1,1,B.lo2);q(X,Y,1,H1,B.lo2);q(X+W1-1,Y,1,H1,B.lo2);}
  const im=x.getImageData(0,0,w,h),d=im.data,cl=hexRGB(B.lo),dk=hexRGB(B.lo2);
  for(let y=32;y<h-16;y++)for(let X=16;X<w-16;X++){const u=(X-cx)/SAGES.orbit.rx,v=(y-cy)/SAGES.orbit.ry,e=Math.hypot(u,v),b=BAYER[(y&3)*4+(X&3)];let k=null;if(Math.abs(e-1)<.006||Math.abs(e-.5)<.008)k=cl;else if(e<1.7&&b<(1-Math.abs(e-1))*5)k=dk;if(k){const p=(y*w+X)*4;d[p]=k[0];d[p+1]=k[1];d[p+2]=k[2];}}
  x.putImageData(im,0,0);for(let i=0;i<24;i++){const a=i/24*TAU;q(R(cx+Math.cos(a)*SAGES.orbit.rx)-1,R(cy+Math.sin(a)*SAGES.orbit.ry)-1,3,3,B.lo);}
  q(0,0,w,32,'#17161A');for(let i=0;i<w;i+=24){q(i,4,3,28,B.lo);q(i,4,1,28,B.hi);if((i/24)%6===3){q(i+6,8,15,20,P.K);q(i+6,8,15,1,B.lo);q(i+12,13,3,9,B.lo2);}}q(0,4,w,1,B.hi);
  q(0,0,w,4,P.K);q(0,31,w,1,P.K);q(0,0,16,h,P.K);q(w-16,0,16,h,P.K);q(0,h-16,w,16,P.K);q(15,32,1,h-48,P.D4);q(w-16,32,1,h-48,P.D4);q(16,h-16,w-32,1,P.D4);
  x.fillStyle=P.K;for(let X=16;X<w-16;X++)for(let k=0;k<6;k++)if(BAYER[(k&3)*4+(X&3)]<12-k*2)x.fillRect(X,32+k,1,1);
  for(const s in rm.doors){const D=DOOR[s];if(D.dy){const n=s==='n',y=n?0:h-16,t=n?32:16;q(D.x-18,y,36,t,P.D4);q(D.x-16,n?2:y,32,n?30:t,P.K);}else{const X=s==='w'?0:w-16;q(X,D.y-18,16,36,P.D4);q(X,D.y-16,16,32,P.K);}}
  return c;}
