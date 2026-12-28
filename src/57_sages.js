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
  for(let w=0;w<n;w++){const e=r.shuffle(ELITE.types.slice()).slice(0,w?ELITE.max:1),list=e.slice();let k=(12+(MAINS-3)*6-e.length*3+w)*(1+.14*(al||0)),eye=0;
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
    const l=E.aim+d/E.sp,m=p.moving&&p.dash<=0?l:0;e.tx=clamp(p.x+p.vx*m,22,458);e.ty=clamp(p.y-9+p.vy*m,38,212);e.a=Math.atan2(e.ty-(e.y-e.ch),e.tx-e.x);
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
// Their own resonance is spent. They sit, one presides, and orders do the work. Nothing here gets faster as they fall,
// no strike takes more than one point: the fight is as hard as the state you arrive in.
const SAGES={hp:72+18*(MAINS-3),seal:3,turn:2,open:.55,cut:.4,escort:1};
const SAGE_PHASES=['sealed','protocol','open','done'];
const SG={t:0,k:0};
const sagesOn=()=>!!run&&run.level===3&&!!rm&&rm.type==='core'&&bosses.length===3&&run.sagesEncounterState.phase!=='done'&&!GS.over;
const sealed=()=>sagesOn()&&run.sagesEncounterState.phase==='sealed';
// what the floor has cost: written once, crossing the last door, and read back only when a run is resumed there
function readAttrition(){return{hp:run.hp,ammo:pl.ammo,resonance:pl.res,suspicion:run.sus,powers:clone(run.acquiredPowers)};}
function applyAttrition(q){run.hp=clamp(q.hp,1,run.max);pl.ammo=clamp(q.ammo,0,magSize());pl.res=clamp(q.resonance,0,RM()*.95);run.sus=clamp(q.suspicion,0,100);run.acquiredPowers=clone(q.powers);}
function checkSages(r,powers){const s=r.sagesEncounterState,q=r.preBossAttritionSnapshot;if(!SAGE_PHASES.includes(s.phase))s.phase='sealed';s.hp=s.hp.filter(Number.isFinite).slice(0,3);
  const ok=isObj(q)&&['hp','ammo','resonance','suspicion'].every(k=>Number.isFinite(q[k]))&&q.hp>0&&Array.isArray(q.powers);r.preBossAttritionSnapshot=ok?q:null;if(ok)q.powers=powers(q.powers);}
function setupSages(){const S=run.sagesEncounterState,q=(1-.51*Math.min(1,run.spared/MAINS))*(1+.1*(run.al||0)),h=SAGES.hp*q,done=S.phase==='done';
  bosses=[0,1,2].map(i=>({id:'founders',i,x:[240,150,330][i],y:[92,166,166][i],hp:h,max:h,off:[0,1/3,2/3][i],r:14,ch:16,fl:0,n:0,dead:done}));
  if(done)return;
  if(run.preBossAttritionSnapshot)applyAttrition(run.preBossAttritionSnapshot);else run.preBossAttritionSnapshot=readAttrition();
  S.phase='sealed';S.hp=bosses.map(b=>b.hp);SG.t=0;SG.k=0;AU.cut0(SAGES.cut);AU.play('gavel');banner(T('tn').founders,BM().hi,run.spared?T('spared'):T('sages').sealed);}
function sagesPhase(k){const S=run.sagesEncounterState;S.phase=k;SG.t=0;AU.cut0(SAGES.cut);GS.stop=Math.max(GS.stop,SAGES.cut);AU.play('gavel');if(k!=='done'){const q=T('sages')[k];banner(q[0],BM().hi,q[1]);}}
const presiding=()=>{const l=bosses.filter(b=>!b.dead),n=l.length;if(!n||sealed())return[];const i=F(SG.k/SAGES.turn)%n;return run.sagesEncounterState.phase==='open'&&n>1?[l[i],l[(i+1)%n]]:[l[i]];};
function updateSages(dt,alive){const p=pl,S=run.sagesEncounterState;SG.t+=dt;S.hp=bosses.map(b=>Math.max(0,b.hp));
  if(S.phase==='sealed'){if(SG.t>SAGES.seal)sagesPhase('protocol');}
  else{if(BR.start)SG.k++;if(S.phase==='protocol'&&(alive.length<3||S.hp.reduce((a,b)=>a+b,0)<SAGES.open*bosses.reduce((a,b)=>a+b.max,0)))sagesPhase('open');}
  const act=presiding();
  for(const b of alive){b.fl-=dt;const t=bT(b),o=b.pt===undefined?t:b.pt;b.pt=t;const peak=o<.5&&t>=.5,start=t<o;if(start)b.n++;
    sageAura(b,peak);if(dist(b.x,b.y-8,p.x,p.y-6)<16)hurt('contact');
    if(!act.includes(b))continue;const A=Math.atan2(tgt().y-9-(b.y-16),tgt().x-b.x),s={x:b.x,y:b.y,ch:16,type:b.id};
    if(b.i===0){if(peak){for(let i=0;i<10;i++)shoot(s,A+(i+.5)/10*TAU,60,{k:'gold',m:20});AU.play('espit');}if(start&&ents.length+marks.length<SAGES.escort)add('guard',p.x<240?430:50,60);} // summons
    else if(!peak)continue;
    else if(b.i===1){for(let i=-1;i<=1;i++)shoot(s,A+i*.55,84,{k:'gold',hom:1.5,r:4,m:20});AU.play('espit');} // review
    else{for(let i=0;i<5;i++)hz.push({sh:'c',x:clamp(p.x+(i?[-58,58,0,0][i-1]:0),30,450),y:clamp(p.y+(i?[0,0,-44,44][i-1]:0),46,216),r:20,t:0,warn:1.05+(i?.25:0),k:'light'});AU.play('warn');}}} // sanction: a cross, always the same
function sageAura(b,peak){const p=pl;if(!bOpen(b)){let n=bul.filter(q=>q.h===b).length;for(const q of bul)if(q.o==='p'&&!q.h&&dist(q.x,q.y,b.x,b.y-14)<38){if(n++<12){q.h=b;q.o='x';AU.play('freeze');}else q.dead=true;}}
  if(peak)for(const q of bul)if(q.h===b){const a=Math.atan2(p.y-9-q.y,p.x-q.x);q.h=null;q.o='e';q.vx=Math.cos(a)*165;q.vy=Math.sin(a)*165;q.d=1;q.k='slug';q.r=3;q.t=0;}}
// Direction: the institution is symmetrical and still; the powers you carry bring in pieces of other places, briefly and off the axis.
const fragments=()=>run.acquiredPowers.map(q=>['roots','kinetic','protocol','','frost','mirage','whirl'].indexOf(q.id)).filter(i=>i>=0);
function drawSages(B){const on=sagesOn();if(!on)return;const S=run.sagesEncounterState,seal=S.phase==='sealed';
  for(const k of fragments()){const r=RNG(run.seed+'frag'+k+':'+GS.bar),t=(BR.t-r()*.7);if(t<0||t>.26)continue;const x=r()<.5?r.int(24,150):r.int(300,420),y=r.int(48,176),C=BIOMES[k];
    for(let i=0;i<4;i++){const w=r.int(8,34),h=r.int(3,13),X=x+r.int(-14,20),Y=y+i*9;dRect(X,Y,w,h,i%2?C.hi:C.lo,i%2?4:10);}} // under everything that moves
  const c=[[240,98],[150,172],[330,172]];for(let i=0;i<3;i++){const a=c[i],b=c[(i+1)%3];pxLine(a[0],a[1],b[0],b[1],B.lo,seal?1:2,seal?1:4);}
  for(const[x,w]of[[36,2],[442,2]]){g.fillStyle=B.lo;g.fillRect(x,50,w,154);}for(const y of[50,202])for(const x of[36,424]){g.fillStyle=B.lo;g.fillRect(x,y,20,2);}
  for(const b of presiding()){const x=R(b.x),y=R(b.y)+12;g.fillStyle=B.hi;for(const s of[-1,1]){g.fillRect(x+s*28-(s>0?6:0),y-1,7,1);g.fillRect(x+s*28,y-6,1,6);}}}
function drawSageLabels(B){if(!sagesOn())return;const lab=(b,s,c)=>{const w=tw(s)+8,x=R(b.x-w/2),y=R(b.y)+20;box(x,y,w,12,P.K,c);txt(s,R(b.x),y+3,c,1);};
  if(sealed()){const q=clamp(SG.t/SAGES.seal,0,1);for(const b of bosses)lab(b,T('sages').seal,P.G);g.fillStyle=P.D4;g.fillRect(180,128,120,1);g.fillStyle=B.hi;const w=R(60*(1-q));g.fillRect(240-w,128,w*2,1);return;}
  for(const b of presiding())lab(b,T('sages').acts[b.i],B.hi);}
