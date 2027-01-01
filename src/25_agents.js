// The three agents one can send: numbers, bodies, weapons, and the screen where one is chosen. run.selectedAgentClass is the only truth.
// Everything a class changes is read through cls(). Factors multiply the standard agent, so modules and requisitions weigh the same on all three.
const AGENT_CLASSES={
 standard:{speed:1,dash:1,dashV:270,aura:1,sync:.2,crit:2,decay:1,gain:1,hurtR:3.5,rel:1,reach:0,bar:[3,3,4,3],
  need:()=>null,
  it:['Bonifica','Fucile a Impulsi Sincronizzati','Equilibrato. Tiene la linea di tiro, si ferma sul culmine e rimanda indietro ciò che arriva.',['Colpi cadenzati, precisi a ogni distanza','Culmine ampio: 0,2 s prima o dopo','Colpi critici x2']],
  en:['Clearance','Synchronised Pulse Rifle','Balanced. Holds the line of fire, goes still on the peak and sends back whatever comes.',['Steady shots, true at any distance','Wide peak: 0.2 s before or after','Critical shots x2']]},
 infiltrator:{speed:1.18,dash:.62,dashV:290,aura:.8,sync:.13,crit:3,decay:1.25,gain:1,hurtR:3,rel:.8,reach:120,cut:2,bar:[5,5,2,4],
  dart:{n:3,d:.45,spread:.17,wait:.2,v:340,life:.33},
  need:()=>META.best>=1?null:['need1',Math.min(1,META.best),1],
  it:['Infiltrazione','Doppie Lame Risonanti','Rapido e fragile nei tempi. Entra, apre il ventaglio da vicino ed esce con uno scatto che taglia.',['Tre dardi a ventaglio: da vicino vanno tutti a segno','Lo scatto torna presto e fa 2 danni a chi attraversi','Culmine e aura più stretti, colpi critici x3']],
  en:['Infiltration','Twin Resonant Blades','Fast, with little room for error. Steps in, opens the fan up close and leaves with a dash that cuts.',['Three fanned darts: up close they all land','The dash returns early and deals 2 damage','Tighter peak and aura, critical shots x3']]},
 suppressor:{speed:.84,dash:1.35,dashV:240,aura:1.35,sync:.2,crit:2,decay:.8,gain:1.35,hurtR:4.5,rel:1.25,reach:0,bar:[1,1,5,2],
  wave:{full:.72,least:.25,d:4.2,r:9,v:225,eat:2,fed:.5,cost:2,wait:.18,res:.5},
  need:()=>{const n=Object.values(META.shop).reduce((s,k)=>s+k,0);return n>=3?null:['need2',n,3];},
  it:['Soppressione','Cannone a Risonanza Pesante','Lento e largo. Carica l’onda, trapassa la fila e svuota l’aria davanti a sé.',['Tieni premuto: l’onda piena trapassa i nemici e li respinge','Ogni onda assorbe fino a 2 proiettili e ne trae danno','Aura ampia. Fuori sincronia ogni onda alza la risonanza']],
  en:['Suppression','Heavy Resonance Cannon','Slow and wide. Charges the wave, cuts through the line and empties the air ahead.',['Hold to charge: a full wave pierces enemies and shoves them','Each wave absorbs up to 2 shots and feeds on them','Wide aura. Out of synchrony every wave raises resonance']]}};
const CLASSK=Object.keys(AGENT_CLASSES);
const classOf=k=>CLASSK.includes(k)?k:'standard'; // whatever a save or a caller says, one of the three
const classId=()=>run?classOf(run.selectedAgentClass):'standard';
const cls=()=>AGENT_CLASSES[classId()];
const classFree=k=>!AGENT_CLASSES[k].need();
const className=k=>AGENT_CLASSES[k][OPT.lang][0];
const critMul=()=>cls().crit;
const resGain=()=>pl.syncCritTimer>0?1:cls().gain; // the heavy agent pays more for resonance unless in tune
const CLT={it:{t:'SCEGLI L’AGENTE',bar:['Mobilità','Cadenza','Portata','Rigenerazione'],lock:'BLOCCATO',free:'DISPONIBILE',need1:'Supera la Foresta con un altro agente.',need2:'Acquista 3 requisizioni in magazzino.',at:'Finora',keys:['scegli','conferma','menu'],click:'clic',fresh:'NUOVO',news:'NUOVO AGENTE DISPONIBILE'},
 en:{t:'CHOOSE THE AGENT',bar:['Mobility','Fire rate','Reach','Regeneration'],lock:'LOCKED',free:'AVAILABLE',need1:'Get past the Forest with another agent.',need2:'Buy 3 requisitions at the depot.',at:'So far',keys:['choose','confirm','menu'],click:'click',fresh:'NEW',news:'NEW AGENT AVAILABLE'}};
const CLN=()=>CLT[OPT.lang];

// ---- Bodies: same 14x22 cell, same feet and axis (x=6) as the coat, so modules, keepsakes and scenes fit all three ----------
function legsFrom(p,o,q,top,w){const{f,st,ds,side}=q,k=RIG.hem-top;
  if(st){p(5,top,3,5+k,o.leg);p(5,top,1,4+k,o.legHi);return;}
  const xs=side?ds?[3,8]:f===1?[3,8]:f===3?[5,6]:[4,7]:[w>2?3:4,7],up=side?[ds||f===1?4:5,f===3?4:5]:[f===1?3:ds?3:5,f===3?3:5];
  xs.forEach((x,i)=>{p(x,top,w,up[i]+k,o.leg);p(x,top,1,up[i]+k-1,o.legHi);if(o.boot)p(x,top+up[i]+k-2,w,1,o.boot);});}
// short cape, long legs, a lit visor under a pointed hood
function rigLight(p,o,q){const{dir,f,st,ds,side,y,T,X,sw}=q,A=RIG,h=A.hem-2+(st?1:0),H=y,N=X*2;legsFrom(p,o,q,h,2);
  p(4+X,T,5,h-T,o.coat);p(4+X,T,1,h-T,o.seam);p(4,A.skirt-1+y,5,1,o.belt);
  if(side){const t=ds?-2:f===1?-1:0;p(3+X,T,6,2,o.cape);p(3+X,T,3,1,o.hi);p(2+X+t,T+2,4,h-T-3,o.cape);p(1+X+t,h-2,4,2,o.cape);p(2+X+t,T+2,1,h-T-3,o.hi);if(!o.free){p(7+X,T+3,1,2,o.hi);p(8+X,T+4,1,1,o.hand);}}
  else if(dir===2){p(2,T,9,2,o.cape);p(3,T+2,7,h-T-2,o.cape);p(3+sw,h,3,1,o.cape);p(2,T,4,1,o.hi);p(3,T+2,1,h-T-2,o.hi);p(6,T+3,1,h-T-3,o.seam);}
  else{p(2,T,9,2,o.cape);p(2,T,4,1,o.hi);p(2+Math.min(0,sw),T+2,2,h-T-3,o.cape);p(2+Math.min(0,sw),T+2,1,h-T-3,o.hi);p(9,T+2,2,2,o.cape);p(4,T+1,5,1,o.hood);p(4,T+2,2,1,o.hi);p(6,T+3,2,1,o.hi);if(!st&&!o.free){p(10,T+4,1,1,o.hand);p(2,h-1,1,1,o.hand);}}
  if(st){p(3,T+3,7,2,o.hi);p(5,T+3,3,2,o.hand);}
  p(5+X,A.neck+y,3,1,P.K);p(5+N-(side?1:0),H,3,1,o.hood);p(3+N,H+1,7,5,o.hood);p(4+N,H+6,5,1,o.hood);p(3+N,H+1,1,3,o.hoodHi);p(4+N,H+1,2,1,o.hoodHi);if(side)p(2+N,H+2,1,3,o.hood);
  if(dir===0){p(4,H+3,5,2,st?o.maskS:o.mask);if(st)p(4,H+3,5,1,o.hood);else p(4,H+4,5,1,o.maskS);}
  else if(side){p(6+N,H+3,4,st?1:2,o.mask);p(6+N,H+4,4,1,o.maskS);}
  return h;}
// plates over plates: spaulders wider than the head, tassets, a tank on the back, no neck to speak of
function rigHeavy(p,o,q){const{dir,f,st,ds,side,y,T,X}=q,A=RIG,h=A.hem-1,H=y,N=X*2;legsFrom(p,o,q,h,3);
  p((side?3:2)+X,T,side?7:9,3,o.coat);p(3+X,T+3,7,2,o.coat);p(2,A.skirt+y,9,h-A.skirt-y,o.coat);
  p(2,A.skirt+y,9,1,o.belt);p(3,A.skirt+2+y,7,1,o.seam);p(3+X,T+3,7,1,o.seam);p(2,A.skirt+1+y,1,h-A.skirt-1-y,o.hi);
  if(side){p(1+X,T+1,2,5,o.tank);p(1+X,T+1,1,5,o.hi);const e=ds?-1:f===1?1:f===3?-1:0;if(!o.free){p(4+X+e,T+3,3,3,o.plate);p(5+X+e,T+6,2,1,o.hand);}p(3+X,T-1,6,4,o.plate);p(3+X,T-1,6,1,o.top);p(3+X,T+1,6,1,o.seam);}
  else{if(dir===2){p(4,T+1,5,4,o.tank);p(4,T+1,1,4,o.hi);p(6,T+1,1,4,o.seam);}else{p(5,T+1,3,2,o.plate);p(6,T+1,1,1,o.mask);}
    const l=f===1?1:0,r=f===3?1:0;if(!st&&!o.free){p(0,T+2,2,3-l,o.plate);p(11,T+2,2,3-r,o.plate);p(0,T+5-l,2,1,o.hand);p(11,T+5-r,2,1,o.hand);}
    p(0,T-1,4,3,o.plate);p(9,T-1,4,3,o.plate);p(0,T-1,4,1,o.top);p(9,T-1,4,1,o.top);p(0,T+1,4,1,o.seam);p(9,T+1,4,1,o.seam);}
  if(st){p(3,T+3,7,2,o.plate);p(5,T+3,3,2,o.hand);}
  p(3+N,H+1,7,6,o.hood);p(4+N,H,5,1,o.hood);p(4+N,H,5,1,o.hoodHi);p(3+N,H+1,1,5,o.hoodHi);p(4+X,A.neck+y,5,1,o.plate);
  if(dir===0){p(4,H+3,5,1,o.mask);if(!st)p(4,H+3,1,1,o.maskS);p(5,H+5,1,2,o.seam);p(7,H+5,1,2,o.seam);}
  else if(side){p(6+N,H+3,4,1,o.mask);p(8+N,H+5,1,2,o.seam);}else p(4,H+3,5,1,o.seam);
  return h;}
AGENT_CLASSES.standard.look={...AG,legHi:P.D3,belt:P.D1};
AGENT_CLASSES.infiltrator.look={...AG,leg:P.D2,legHi:P.D4,boot:P.K,coat:P.D1,seam:P.K,cape:P.D4,hi:P.G,hood:P.D3,hoodHi:P.G,belt:P.G,rig:rigLight};
AGENT_CLASSES.suppressor.look={...AG,leg:P.D2,legHi:P.D3,boot:P.D4,coat:P.D3,hi:P.D4,seam:P.K,plate:P.D4,top:P.S,tank:P.D2,hood:P.D4,hoodHi:P.S,hand:P.G,belt:P.D1,wide:1,rig:rigHeavy};
// every frame also carries `free`: the same body without its arms, for when they hold a weapon (src/26_weapon.js)
const classSet=(k,sk)=>[0,1,2].map(d=>[0,1,2,3,4,5].map(f=>{const o=AGENT_CLASSES[k].look,s=agentRig(o,d,f,sk);s.free=f===4?s:agentRig({...o,free:1},d,f,sk);return s;}));
const CLASS_BODY={standard:humC.agent=classSet('standard'),infiltrator:classSet('infiltrator'),suppressor:classSet('suppressor')};

// ---- Weapons -------------------------------------------------------------------------------------------------
// b: bonuses of the shot being fired {d: damage factor, crit, heavy, last}
function fireRifle(p,a,b){a+=rnd(-.025,.025);p.fireT=.17;p.gun=.08;const c=Math.cos(a),s=Math.sin(a);
  bul.push({x:p.x+c*9,y:p.y-9+s*9,vx:c*330,vy:s*330,o:'p',d:b.d,crit:b.crit,frag:b.last,r:b.heavy?3:2,t:0,k:b.heavy?'heavy':'shot'});
  parts.push({x:p.x-c*2,y:p.y-10,vx:-c*30+rnd(-20,20),vy:-50,grav:260,t:0,l:.4,c:'#D99B26',s:1});AU.play('shot');p.vx-=c*14;p.vy-=s*14;}
function fireDarts(p,a,b){const W=cls().dart;p.fireT=W.wait;p.gun=.12;p.hand=-(p.hand||1);
  for(let i=0;i<W.n;i++){const m=i-(W.n-1)/2,q=a+m*W.spread+rnd(-.02,.02),c=Math.cos(q),s=Math.sin(q);bul.push({x:p.x+c*8,y:p.y-9+s*8,vx:c*W.v,vy:s*W.v,o:'p',d:W.d*b.d,crit:b.crit,cw:1/W.n,frag:b.last&&!m,r:b.heavy?3:2,t:0,life:W.life,k:'dart'});}
  AU.play('dart');p.vx+=Math.cos(a)*22;p.vy+=Math.sin(a)*22;}
function fireWave(p,a,b,k){const W=cls().wave,c=Math.cos(a),s=Math.sin(a);p.fireT=W.wait;p.gun=.16;
  bul.push({x:p.x+c*12,y:p.y-9+s*12,vx:c*W.v,vy:s*W.v,o:'p',d:Math.max(1,W.d*k*k)*b.d,crit:b.crit,cw:k<1?1:3,frag:b.last,r:R(4+(W.r-4)*k)+(b.heavy?1:0),t:0,k:'wave',thru:[],eat:Math.round(W.eat*k),fed:0});
  if(!b.crit&&GS.fight)addRes(W.res*k);AU.play('wave');if(k>=1)shake(1);p.vx-=c*70;p.vy-=s*70;}
function shotBonus(p,cost,k){const hot=p.res>=HOT,one=hot&&has('hotplate')&&p.ammo===magSize(),br=has('brake')&&p.brakeT>0,note=has('margin')&&p.margin>0,qs=quietShot(),crit=critNow()||note,d=(one?3:1)*dmgBonus((hot&&has('lens')?.4:0)+(br?.5:0)+(qs?INK.first:0))*(crit?critMul():1);
  p.ammo=Math.max(0,p.ammo-cost);GS.bossShots++;p.brakeT=p.margin=p.quietT=0;return{d,crit,heavy:one||br||qs,last:crit&&p.ammo===0&&syn('workshop')};}
function stepWeapon(p,dt,aimA){const C=cls(),W=C.wave,ready=!p.still&&p.dash<=0&&p.fireT<=0&&p.rel<=0&&!GS.over&&!GS.noFire&&!GS.mounted&&p.ammo>0,held=inp.down('fire');let shot=false;
  if(W){if(!ready)p.charge=0;else if(held){if(!p.charge)AU.play('charge');p.charge=(p.charge||0)+dt;}
    else if(p.charge>0&&p.charge<W.least)p.charge+=dt; // a tap still becomes a small wave
    if(ready&&p.charge>=W.least&&(p.charge>=W.full||!held)){const k=Math.min(1,p.charge/W.full);fireWave(p,aimA,shotBonus(p,k<.6?1:W.cost),k);shot=k;p.charge=0;}}
  else if(held&&ready){(C.dart?fireDarts:fireRifle)(p,aimA,shotBonus(p,1));shot=true;}
  if(shot)noisy(NOISE.shot[run.selectedAgentClass]*shot);
  if(shot&&p.ammo===0){p.rel=.95;AU.play('reload');}}
// a wave drinks the shots it meets, a few at most, and hits harder for each
function waveEat(b){for(const q of bul){if(b.eat<=0)return;if(q.o!=='e'||q.h||q.dead||q.ram||dist(q.x,q.y,b.x,b.y)>b.r+q.r+2)continue;q.dead=true;b.eat--;b.fed++;b.d+=cls().wave?cls().wave.fed:.3;spark(q.x,q.y,4,[P.W,P.S],50,.25);AU.play('freeze');}}
// the light agent's dash is a blade of its own
function dashCut(p){const C=cls();if(!C.cut)return;for(const e of ents)if(!e.under&&!e.dead&&p.cuts&&!p.cuts.includes(e)&&dist(e.x,e.y-6,p.x,p.y-6)<16){p.cuts.push(e);hitEnemy(e,C.cut*dmgBonus(0)*(critNow()?critMul():1),'d');}}
// changing agent inside a room (debug): body, magazine and charge follow, the run stays as it is
function setAgentClass(k){if(pl)pl.hand=1;run.selectedAgentClass=classOf(k);refreshSynergies(false);if(pl){pl.charge=0;pl.cuts=null;pl.ammo=Math.min(pl.ammo,magSize());}}

// An enemy sends a shot back: it keeps what it is (projectileShape: kind, radius, critical, span) and only changes side and course.
// What the weapon had lent it stays behind: a wave no longer drinks shots, itself included, nor goes through a line.
const projectileShape=b=>({k:b.k,r:b.r,crit:b.crit,life:b.life});
function turnShot(b,a,v,src){const s=projectileShape(b);Object.assign(b,s,{h:null,o:'e',reflected:true,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d:1,t:0,eat:0,thru:null,vo:null,frag:false,pierce:0});if(b.k==='wave'){b.vx*=WAVE_BACK.v;b.vy*=WAVE_BACK.v;b.back=true;b.l=WAVE_BACK.t;}if(src)b.src=src;}
// a wave sent back is heavy: it returns slower than the other shots and dies out on the way, so distance is a defence
const WAVE_BACK={v:.6,t:.9};
// the front of a wave: at distance i from its middle, along the front, it lags i*i/r*.55 behind. Drawing and hit test share it
const waveLag=(b,i)=>i*i/b.r*.55;
const shotTouch=(b,x,y,pad)=>{if(b.k!=='wave'||!b.reflected)return dist(b.x,b.y,x,y)<b.r+pad;const v=Math.hypot(b.vx,b.vy)||1,c=b.vx/v,s=b.vy/v,dx=x-b.x,dy=y-b.y,u=dx*c+dy*s,w=dy*c-dx*s;for(let i=-b.r;i<=b.r;i++)if(Math.hypot(u+waveLag(b,i),w-i)<pad+1)return true;return false;};
const OWNK=['shot','heavy','dart','wave'];
function drawOwnShot(b,x,y,a,B){const c=Math.cos(a),s=Math.sin(a),foe=b.o==='e',gold='#D99B26',hot=foe?b.c||B.hi:b.crit||b.k==='heavy'?gold:P.S,X0=R(x),Y0=R(y);
  if(b.k==='wave'){ // pixel by pixel in the frame of the wave, so no angle leaves holes: white front, ink around it, a wake that thins through the Bayer matrix
    const n=b.r+9;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const w=j*c-i*s;if(Math.abs(w)>b.r+1.5)continue;const u=i*c+j*s+w*w/b.r*.55,in_=Math.abs(w)<=b.r+.5;let q=null;
      if(in_&&u>=-1&&u<1)q=P.W;else if(u>=-2&&u<2)q=P.K;else if(in_&&u<-2&&u>-9&&BAYER[((Y0+j)&3)*4+((X0+i)&3)]<(u+9)*1.7)q=u>-6?hot:P.D4;if(q){g.fillStyle=q;g.fillRect(X0+i,Y0+j,1,1);}}
    if(!foe)for(let i=0;i<b.fed;i++){g.fillStyle=gold;g.fillRect(R(x-c*(11+i*3))-1,R(y-s*(11+i*3))-1,2,2);}
    if(foe)for(let i=-b.r;i<=b.r;i+=3){const u=4-waveLag(b,i);g.fillStyle=P.W;g.fillRect(R(x+c*u-s*i),R(y+s*u+c*i),1,1);} // already turned once: the white ring of the other shots, as a second front
    return;}
  if(b.k==='dart'){pxLine(x-c*(b.crit?9:6),y-s*(b.crit?9:6),x,y,hot);g.fillStyle=P.W;g.fillRect(X0-(b.r>2?1:0),Y0-(b.r>2?1:0),b.r>2?3:2,b.r>2?3:2);}
  else{const l=b.crit?13:b.k==='heavy'?9:6,m=b.k==='heavy'?3:2;pxLine(x-c*l,y-s*l,x,y,hot);g.fillStyle=P.W;g.fillRect(X0-1,Y0-1,m,m);}
  if(foe){pxRing(x,y,7,P.K,1);pxRing(x,y,6,P.W,3);}}

// ---- The screen ------------------------------------------------------------------------------------------------
// w: 78x34, drawn at the pixel; the weapon on the bench
function weaponArt(k,x,y,off){const q=(X,Y,w,h,c)=>{g.fillStyle=off?P.D3:c;g.fillRect(x+X,y+Y,w,h);};
  if(k==='standard'){q(4,14,18,6,P.D4);q(4,14,18,1,P.G);q(2,16,4,8,P.D3);q(22,12,26,8,P.G);q(22,12,26,1,P.S);q(26,20,4,8,P.D4);q(36,20,7,7,P.D3);for(let i=0;i<4;i++)q(25+i*5,15,3,2,P.K);q(48,14,24,3,P.S);q(48,17,16,1,P.D4);q(70,12,4,7,P.W);q(30,8,12,4,P.D3);q(31,9,10,1,P.S);}
  if(k==='infiltrator')for(const[Y,d]of[[4,0],[20,8]]){q(4+d,Y+2,14,4,P.D4);q(4+d,Y+2,14,1,P.G);for(let i=0;i<3;i++)q(6+d+i*4,Y+3,2,3,P.K);q(18+d,Y,3,8,P.G);q(21+d,Y+2,38,4,P.S);q(21+d,Y+2,40,1,P.W);q(59+d,Y+3,4,2,P.S);q(63+d,Y+3,3,1,P.W);q(26+d,Y+4,24,1,P.D4);}
  if(k==='suppressor'){q(2,8,20,18,P.D3);q(2,8,20,2,P.G);q(5,12,3,11,P.K);q(11,12,3,11,P.K);q(17,12,2,11,P.K);q(22,10,32,14,P.D4);q(22,10,32,2,P.S);q(28,12,2,12,P.K);q(38,12,2,12,P.K);q(48,12,2,12,P.K);q(26,24,5,8,P.D3);q(54,6,12,22,P.G);q(54,6,12,2,P.W);q(57,10,9,14,P.K);q(66,4,4,26,P.S);q(66,4,1,26,P.W);q(59,15,4,4,P.W);}}
const freshClasses=()=>CLASSK.filter(k=>classFree(k)&&!META.classSeen.includes(k)); // freed, and not yet shown on the screen
function agentSelect(){screen='brief';const fresh=freshClasses();if(fresh.length){META.classSeen.push(...fresh);saveMeta();}let t=0,no=0,i=classFree(META.lastClass)?CLASSK.indexOf(META.lastClass):0;const n=CLASSK.length,rect=j=>[12+j*153,30,150,112];
  const pick=j=>{if(j!==i){i=j;no=0;AU.play('ui');}},back=()=>{inp.clear();AU.play('ui');fadeTo(toTitle);},
   go=()=>{const k=CLASSK[i];inp.clear();if(!classFree(k)){no=.6;AU.play('empty');return;}AU.play('ok');META.lastClass=k;saveMeta();fadeTo(()=>{resuming=false;panels=[];newRun(undefined,k);openBrief();});};
  return{agents:()=>i,update(){t+=STEP;no-=STEP;if(inp.hit('back')){back();return;}
    if(inp.hit('nright')||inp.hit('ndown'))pick((i+1)%n);else if(inp.hit('nleft')||inp.hit('nup'))pick((i+n-1)%n);
    const over=CLASSK.findIndex((k,j)=>{const r=rect(j);return inp.mx>=r[0]&&inp.mx<r[0]+r[2]&&inp.my>=r[1]&&inp.my<r[1]+r[3];});if(inp.mmoved&&over>=0)pick(over);
    if(t<.15)return;if(inp.h.Mouse0){if(over<0)return;if(over!==i){inp.clear();pick(over);}else go();}else if(inp.hit('ok'))go();},
   draw(){const N=CLN(),K=KEYN(),lift=(x,y,w,h)=>{dRect(x+3,y+h,w,3,P.D4,7);dRect(x+w,y+3,3,h-3,P.D4,7);};g.fillStyle=P.K;g.fillRect(0,0,W,H);
    for(let j=0;j<6;j++){const h=[70,120,96,150,84,132][j];g.fillStyle=P.D1;g.fillRect(20+j*78,H-h,34,h);dRect(20+j*78,H-h,6,h,P.D2,10);} // slabs in the dark
    txt(N.t,14,8,P.W,0,2);{const s=T('agent')+' 0'+META.agent;txt(s,465,12,P.G,2);}
    CLASSK.forEach((k,j)=>{const[x,y,w,h]=rect(j),on=j===i,C=AGENT_CLASSES[k],free=classFree(k),cx=x+36;lift(x,y,w,h);box(x,y,w,h,on?P.D1:P.K,on?P.W:P.D4);g.fillStyle=on?P.W:P.D3;g.fillRect(x,y,w,13);txt(className(k).toUpperCase(),x+6,y+3,on?P.K:free?P.S:P.G);if(!free)for(const[X,Y,a,b]of[[0,4,7,5],[1,1,1,3],[5,1,1,3],[2,0,3,1]]){g.fillStyle=on?P.K:P.G;g.fillRect(x+w-13+X,y+2+Y,a,b);}
      else if(fresh.includes(k)){const s=N.fresh,l=tw(s)+6;g.fillStyle='#D99B26';g.fillRect(x+w-l-2,y+2,l,9);txt(s,x+w-l+1,y+3,P.K);}
      // the figure breathes from the waist up; now and then it goes still
      dDisc(cx,y+58,30,on?P.D4:P.D2,on?7:5,34);g.fillStyle=P.D3;g.fillRect(cx-26,y+97,52,3);dRect(cx-26,y+100,52,6,P.D4,6);
      const q=(t+j*1.3)%6,f=on&&free&&q>4.6?4:0,s0=CLASS_BODY[k][0][f],s=free?s0:tint(s0,P.D3),b=f?0:Math.sin((t+j)*TAU/4)>0?1:0,z=3,cut=15,X=cx-F(s.width*z/2),Y=y+98-s.height*z;
      if(on&&f)pxRing(cx,y+66,34,P.W,2);g.drawImage(s,0,cut,s.width,s.height-cut,X,Y+cut*z,s.width*z,(s.height-cut)*z);g.drawImage(s,0,0,s.width,cut,X,Y+b*2,s.width*z,cut*z);if(!free)dRect(X,Y,s.width*z,s.height*z,P.K,5);
      N.bar.forEach((l,m)=>{const Y=y+20+m*22;txt(l,x+73,Y,on?P.S:P.G);for(let c=0;c<5;c++){const v=c<C.bar[m];box(x+73+c*13,Y+10,11,5,v?free?on?P.W:P.S:P.D4:P.K,v?null:P.D3);}});});
    const k=CLASSK[i],C=AGENT_CLASSES[k][OPT.lang],free=classFree(k),q=AGENT_CLASSES[k].need(),red='#C53030';lift(12,150,456,90);box(12,150,456,90,P.K,P.S);g.fillStyle=P.D4;g.fillRect(118,154,1,82);
    dRect(16,154,98,58,P.D2,6);weaponArt(k,26,166,!free);txt(free?N.free:N.lock,65,222,free?P.S:no>0&&F(no*16)%2?P.W:red,1);
    txt(C[1],128,157,P.W);const yy=171+para(C[2],128,171,330,P.S,11);
    if(free)C[3].forEach((s,j)=>{g.fillStyle=P.G;g.fillRect(129,yy+5+j*11,3,3);txt(s,137,yy+3+j*11,P.G);});
    else{box(128,yy+5,330,28,null,red);txt(N[q[0]],136,yy+10,P.W);txt(N.at+': '+q[1]+'/'+q[2],136,yy+21,P.S);for(let c=0;c<q[2];c++)box(200+c*13,yy+22,11,5,c<q[1]?P.S:P.K,c<q[1]?null:P.D4);}
    let X=14;for(const[a,b]of[['« »',N.keys[0]],[K.use+' / '+N.click,N.keys[1]],['ESC',N.keys[2]]]){const s='['+a+'] ';txt(s,X,252,P.S);X+=tw(s);txt(b,X,252,P.G);X+=tw(b)+16;}}};}
