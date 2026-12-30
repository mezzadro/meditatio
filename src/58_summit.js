// The Snowbound Summit: floor id 4, second stop of the run. Three rules of its own: ice, blizzards, cold that slows.
// surfaceFriction and visibilityMask are read by the loop at every step; on the other floors they stay at 1 and 0.
const ICE={grip:.18,slide:88};            // on ice the agent takes about .27 s to pick up or lose speed (.05 on snow)
const COLD={slow:.65,time:1.5};           // -35% speed, never stacked, never on the dash
const STORM={calm:14,warn:2,blow:6,see:90};
const SLAB={r:34,life:4,k:.4,at:46};      // the power: whatever crosses the slab goes at 40%
const onSummit=()=>!!run&&run.level===4;
const iceAt=(x,y)=>!!rm&&!!rm.ice&&rm.ice[clamp(F((y-1)/16),0,ROWS-1)*COLS+clamp(F(x/16),0,COLS-1)]>0;
const surfaceFriction=()=>iceAt(pl.x,pl.y)?has('ballast')?1-(1-ICE.grip)*.6:ICE.grip:1;
function visibilityMask(){if(!stormy()||!GS.storm)return 0;const t=GS.storm.t-STORM.calm-STORM.warn;return t<0?0:clamp(Math.min(t*2,(STORM.blow-t)*2),0,1);}
const stormNear=()=>stormy()&&GS.storm&&GS.storm.t>STORM.calm?clamp((GS.storm.t-STORM.calm)/STORM.warn,0,1):0;
function chill(){pl.slowT=COLD.time;}

// ---- Floor -----------------------------------------------------------------------------------
function icePatch(rm,c,r,a,b){for(let q=2;q<14;q++)for(let i=1;i<29;i++)if(((i-c)/a)**2+((q-r)/b)**2<1)rm.ice[q*COLS+i]=1;}
function carveIce(rm){rm.ice=new Uint8Array(COLS*ROWS);if(rm.type==='rest'||rm.type==='shop')return;const r=RNG(rm.seed+'ice');
  if(rm.type==='core'){for(const[c,q]of[[7,5],[22,5],[7,11],[22,11]])icePatch(rm,c,q,3.4,1.8);return;}
  for(let i=0,n=rm.type==='entry'?1:2+rm.zone;i<n;i++)icePatch(rm,r.int(4,25),r.int(4,11),r.int(3,5)+.3,r.int(2,3)+.2);}
function paintIce(rm,q){const I=rm.ice;if(!I)return;const on=(c,r)=>I[r*COLS+c]>0,hi='#BFE3F0';
  for(let r=2;r<14;r++)for(let c=1;c<29;c++)if(on(c,r)){const x=c*16,y=r*16;q(x,y,16,16,'#3E5A70');q(x,y,16,16,dith('#5B7C99',5));const k=(c*7+r*13)%5;
    if(k===0){for(let i=0;i<7;i++)q(x+3+i,y+11-i,2,1,'#8FB4C8');}else if(k===2){for(let i=0;i<4;i++)q(x+8+i,y+7-i,1,1,hi);}else if(k===3){q(x+4,y+9,5,1,'#2C4254');q(x+9,y+10,3,1,'#2C4254');}
    if(!on(c,r-1))q(x,y,16,1,hi);if(!on(c,r+1)){q(x,y+15,16,1,'#8FB4C8');}if(!on(c-1,r))q(x,y,1,16,hi);if(!on(c+1,r))q(x+15,y,1,16,'#8FB4C8');}}
function summitFloor(rm,q,r,flat){const B=BIOMES[4];
  for(let i=0;i<(flat?8:20);i++){const w=r.int(20,70),h=r.int(4,12),X=r.int(18,460-w),Y=r.int(36,208);q(X,Y,w,h,B.fl2);q(X+4,Y-1,w-8,1,B.fl2);q(X+3,Y+h,w-6,1,P.D4);}
  for(let i=0;i<(flat?5:11);i++){const X=r.int(24,400),Y=r.int(40,206),w=r.int(24,72),h=r.int(5,11);for(let k=0;k<h;k++){const v=R(w*Math.sqrt(1-((k-h/2)/(h/2+.5))**2)),l=k<2?9:k<h/2?6:3;q(X+R((w-v)/2),Y+k,v,1,dith(P.S,l));}} // drifts
  for(const y of[32,216])for(let i=16;i<464;i+=16)q(i,y,16,8,dith(P.S,3+(i*7+y)%5));
  if(!flat)for(let i=0;i<70;i++){const X=r.int(18,458),Y=r.int(36,220);q(X,Y,r.int(1,3),1,r()<.3?P.S:P.G);}
  for(let i=0;i<4;i++){let X=r.int(40,430),Y=r.int(50,200);for(let k=0;k<6;k++){q(X,Y,2,2,P.D4);X+=r.int(5,9);Y+=k&1?3:-3;}}} // footprints that lead nowhere
function summitWall(q,r){for(let i=0;i<W;i+=r.int(18,34)){const w=r.int(22,46),h=r.int(12,25);for(let k=0;k<h;k++){const v=R(w/2*k/h);q(i+w/2-v,31-h+k,v*2+1,1,k<6?P.S:'#4B5563');if(k>=6)q(i+w/2,31-h+k,v,1,'#38414C');}}}

// ---- Sprites ---------------------------------------------------------------------------------
{const L=BIOMES[4].lo,Hh=BIOMES[4].hi,M='#8FB4C8',Dk='#33475A';
SP.wolf=[0,1,2].map(f=>mk(26,16,p=>{p(4,5,14,6,P.S);p(5,4,12,1,P.W);p(5,10,12,1,P.G);p(0,f===2?6:3,5,2,P.G);p(0,f===2?6:2,2,2,P.W);p(17,2,6,6,P.S);p(18,0,2,3,P.G);p(21,0,2,3,P.G);p(22,5,4,2,P.W);p(25,5,1,1,P.K);p(21,4,1,1,L);
  if(f<2){p(5,11,2,5-f,P.G);p(8,11,2,4+f,P.S);p(14,11,2,5-f,P.G);p(17,11,2,4+f,P.S);}else{p(1,11,5,2,P.G);p(17,10,6,2,P.G);p(16,12,4,1,P.S);}}));
SP.rime=[0,1].map(f=>mk(17,19,p=>{p(7,0,3,19,Hh);p(5,4,7,11,Hh);p(3,7,11,5,M);p(7,2,1,14,P.W);p(5,8,3,3,P.W);p(10,6,2,8,L);p(f?0:1,8,2,3,M);p(f?15:14,8,2,3,M);p(8,9,2,2,P.K);}));
SP.spire=[0,1].map(f=>mk(18,26,p=>{p(7,0,3,6,Hh);p(5,5,7,8,M);p(3,11,11,9,L);p(1,18,16,7,L);p(6,6,2,16,Hh);p(7,1,1,10,P.W);p(11,12,3,12,Dk);p(2,19,2,5,M);p(8,14,3,4,f?P.W:P.K);p(0,24,18,2,P.S);}));
SP.frozen=[0,1].map(f=>mk(20,27,p=>{p(4,20,4,6-f,P.D2);p(11,20,4,5+f,P.D2);p(3,9,13,12,'#46505C');p(3,9,3,11,M);p(2,8,15,3,P.S);p(5,1,9,8,'#46505C');p(5,0,9,3,P.S);p(7,4,5,3,P.K);p(8,5,1,1,Hh);p(10,5,1,1,Hh);p(0,11,3,8,L);p(16,11,3,8,L);p(0,18,3,3,Hh);p(16,18,3,3,Hh);p(7,12,2,7,Hh);p(12,14,1,5,M);p(5,9,1,3,P.W);}));
SP.climber=seated({robe:'#4A6278',hi:M,dk:Dk,skin:P.S,skinS:P.G,extra:(p,y)=>{p(12,1+y,12,3,L);p(11,2+y,2,10,L);p(23,2+y,2,10,L);p(12,0+y,12,2,P.W);p(14,9+y,8,5,P.W);p(16,14+y,4,3,Hh);p(9,13+y,5,2,P.W);p(22,13+y,5,2,P.W);p(4,24,8,1,P.W);p(24,24,8,1,P.W);p(2,27,9,1,P.W);p(12,18+y,12,1,Hh);p(13,19+y,2,4,Hh);p(9,20+y,2,1,P.W);}}); // still tied to a rope nobody holds
SP.cover[4]=[ // snowed-in boulder, ice block, cairn
  mk(18,24,p=>{p(1,7,16,16,P.D4);p(3,4,12,4,P.D4);p(3,3,12,4,P.W);p(1,6,16,3,P.S);p(2,10,4,11,P.G);p(12,10,5,12,P.D3);p(0,21,18,3,P.S);p(6,9,2,2,P.S);}),
  mk(16,28,p=>{p(0,3,16,25,L);p(0,0,16,6,Hh);p(0,0,16,1,P.W);p(2,7,3,17,M);p(6,8,1,9,P.W);p(12,7,4,21,Dk);p(8,16,4,1,Hh);p(9,17,1,5,Hh);p(0,26,16,2,P.S);}),
  mk(16,24,p=>{p(0,17,16,7,P.D4);p(2,11,12,6,P.G);p(4,6,8,5,P.D4);p(6,2,5,4,P.G);p(6,1,5,2,P.W);p(4,6,8,1,P.S);p(2,11,12,1,P.S);p(0,17,16,1,P.W);p(11,12,3,5,P.D3);p(12,18,4,6,P.D3);})];
ic('frost',p=>{p(6,0,2,14,Hh);p(0,6,14,2,Hh);p(3,3,2,2,M);p(9,3,2,2,M);p(3,9,2,2,M);p(9,9,2,2,M);p(6,6,2,2,P.W);p(5,1,4,1,M);p(5,12,4,1,M);p(1,5,1,4,M);p(12,5,1,4,M);});}

// ---- Enemies ---------------------------------------------------------------------------------
Object.assign(ED,{wolf:{hp:5,r:9,ch:8,hw:6,hh:3,res:.5},rime:{hp:4,r:8,ch:13,fly:1,al:10,res:1},spire:{hp:8,r:9,ch:10,stat:1,res:1},frozen:{hp:14,r:10,ch:12,hw:6,hh:4,res:2}});
const ICEB={k:'ice',slow:1};
function updateFrost(e,dt,p,d,a,dx,dy){
  if(e.type==='wolf'){const[fx,fy]=flowDir(e); // circles, stops, leaps in a straight line
    if(e.st===0){if(d>84)moveE(e,fx*76*dt,fy*76*dt);else moveE(e,(-dy/d*66*e.sp-dx/d*14)*dt,(dx/d*66*e.sp-dy/d*14)*dt)&&(e.sp*=-1);e.cool-=dt;if(e.cool<=0&&d<125&&los(e.x,e.y-3,p.x,p.y-3)){e.st=1;e.n=0;AU.play('warn');}}
    else if(e.st===1){e.n+=dt;if(e.n<.3){e.a=Math.atan2(p.y-e.y,p.x-e.x);}if(e.n>.46){e.st=2;e.n=0;AU.play('dash');}}
    else if(e.st===2){e.n+=dt;const h=moveE(e,Math.cos(e.a)*250*dt,Math.sin(e.a)*250*dt);if(h||e.n>.44){e.st=3;e.n=h?.9:.55;}return 11;}
    else{e.n-=dt;if(e.n<=0){e.st=0;e.cool=rnd(.6,1.2);e.sp*=rnd()<.5?1:-1;}}
    return 0;}
  if(e.type==='rime'){const want=96,k=d>want+14?1:d<want-16?-1:0;e.vx=lerp(e.vx,dx/d*48*k-dy/d*34*e.sp,dt*2.5);e.vy=lerp(e.vy,dy/d*48*k+dx/d*34*e.sp,dt*2.5);moveE(e,e.vx*dt,e.vy*dt);if(e.x<30||e.x>450||e.y<52||e.y>214)e.sp*=-1;
    if(trigger(e,dt,2.2)){for(let i=-1;i<=1;i++)shoot(e,a+i*.2,112,ICEB);AU.play('espit');}return 0;}
  if(e.type==='spire'){if(trigger(e,dt,3)){e.k=(e.k|0)+1;if(e.k&1)hz.push({sh:'c',x:p.x,y:p.y,r:26,t:0,warn:1,k:'frost'});else{for(let i=-2;i<=2;i++)shoot(e,a+i*.27,92,ICEB);AU.play('espit');}}return 0;}
  const[fx,fy]=flowDir(e);if(d>40)moveE(e,fx*30*dt,fy*30*dt);if(trigger(e,dt,3)){for(let i=0;i<10;i++)shoot(e,a+i/10*TAU,76,ICEB);hz.push({sh:'c',x:e.x,y:e.y,r:30,t:0,warn:.8,k:'frost'});AU.play('espit');}return 12;}
function drawFrost(e,B,w){const x=R(e.x),y=e.y,warn=!e.stun&&e.type!=='wolf'&&warning(e),hot=w||(warn&&F(GS.t*16)%2?P.W:null);
  if(e.type==='wolf')dS(SP.wolf[e.st===2?2:e.st===1||e.st===3?0:F(e.t*9)%2],x+(e.st===1?F(GS.t*30)%2:0),y+1,(e.st===2?Math.cos(e.a)<0:e.face<0),w);
  else if(e.type==='rime')dC(SP.rime[F(GS.t*5+e.off)%2],x,y-13+Math.sin(e.t*2.4)*2,false,hot);
  else if(e.type==='spire')dS(SP.spire[warn?1:0],x,y+1,false,hot);
  else dS(SP.frozen[F(e.t*3)%2],x,y+1,e.face<0,hot);}
// a frost mark never hurts: it slows, and the ground stays cold for a while
function frostBurst(h){AU.play('crack');spark(h.x,h.y-3,10,[P.W,'#BFE3F0'],70,.4);hz.push({sh:'rime',x:h.x,y:h.y,r:h.r,t:0,l:3});}
const inDisc=(h,x,y)=>Math.hypot(x-h.x,(y-h.y)/.75)<h.r;
function stepCold(h){ // lingering shapes: frozen ground (theirs) and the slab (yours)
  if(h.t>h.l)h.dead=true;else if(h.sh==='rime'&&!GS.over&&inDisc(h,pl.x,pl.y)&&pl.dash<=0)chill();}
function slabK(x,y){for(const h of hz)if(h.sh==='slab'&&!h.dead&&inDisc(h,x,y))return SLAB.k;return 1;}
function castSlab(){const p=pl,a=Math.atan2(p.ay-p.y,p.ax-p.x);hz.push({sh:'slab',x:clamp(p.x+Math.cos(a)*SLAB.at,36,AW-36),y:clamp(p.y+Math.sin(a)*SLAB.at*.85,50,AH-30),r:SLAB.r,t:0,l:SLAB.life});AU.play('crack');}
function drawCold(h){const q=h.l-h.t<.6&&F(GS.t*14)%2;if(q)return;const s=h.sh==='slab',k=Math.min(1,h.t*6);dDisc(h.x,h.y,h.r*k,s?'#BFE3F0':'#5B7C99',s?6:9,h.r*.75*k);pxRing(h.x,h.y,h.r*k,s?P.W:'#BFE3F0',s?1:2,h.r*.75*k);
  if(s)for(let i=0;i<6;i++){const a=i/6*TAU;pxLine(h.x,h.y,h.x+Math.cos(a)*h.r*.7*k,h.y+Math.sin(a)*h.r*.5*k,P.W,2,2);}}

// ---- Weather ---------------------------------------------------------------------------------
function stepWeather(dt){if(!stormy())return;const s=GS.storm||(GS.storm={t:0,said:false}),core=rm.type==='core',on=GS.fight&&!GS.over&&(core?(GS.bp|0)>=3:rm.zone>=1);
  if(!on&&s.t<STORM.calm+STORM.warn)s.t=Math.min(s.t,STORM.calm);else if(!on)s.t=0;
  if(!on)return;const o=s.t;s.t+=dt;if(o<=STORM.calm&&s.t>STORM.calm){AU.play('gust');if(!s.said&&!GS.banner){s.said=true;const q=T(onDesert()?'sandstorm':'storm');banner(q[0],P.W,q[1]);}}if(s.t>STORM.calm+STORM.warn+STORM.blow)s.t=0;}
function drawSnow(){if(!stormy())return;const dry=onDesert();const n=visibilityMask(),w=stormNear(),k=Math.max(w*.5,n),N=(dry?8:26)+R(k*70);g.fillStyle=dry?'#E2B884':P.W; // hard pixels, no blur
  for(let i=0;i<N;i++){const v=.5+(i*37%50)/50,X=((i*97.3+GS.t*(14+k*330)*v)%(W+20))-10,Y=(i*53.7+GS.t*(16+k*50)*v)%RH;g.fillRect(R(X),R(Y),k>.2?3+R(k*6*v):1,1);}}
function drawStorm(B){const m=visibilityMask();if(m<=0)return;const cx=R(pl.x),cy=R(pl.y-8);
  for(const[r,l]of[[STORM.see,R(m*7)],[STORM.see+26,R(m*12)]]){if(l<1)continue;g.fillStyle=dith(onDesert()?'#B08A62':'#9AA8B4',l);for(let y=0;y<RH;y+=2){const d=y-cy;if(Math.abs(d)>=r)g.fillRect(0,y,W,2);else{const w=F(Math.sqrt(r*r-d*d));if(cx-w>0)g.fillRect(0,y,cx-w,2);if(cx+w<W)g.fillRect(cx+w,y,W-cx-w,2);}}}
  // whatever announces an attack is drawn again on top
  for(const h of hz)if(!h.done&&(h.sh==='c'||h.sh==='r')){drawHz(h,{hi:P.K,lo:P.K});if(h.sh==='r')dRect(h.x,h.y,h.w,h.h,P.K,4);} // black on white: the clear lane is the one left pale
  if(onDesert())for(const o of covers)quadLine(shadeQuad(o,sunA()),P.K);
  for(const q of marks){const k=q.t/q.d;pxRing(q.x,q.y,14*(1-k)+3,P.K,2,(14*(1-k)+3)*.6);}
  for(const b of bosses)if(!b.dead){farCue(b,P.K);pxRing(b.x,b.y-13,bOpen(b)?28:38,P.K,bOpen(b)?4:2);pxRing(b.x,b.y-13,bOpen(b)?27:37,P.W,bOpen(b)?4:2);} // closed or open: when to shoot
  for(const e of ents){if(e.under)continue;g.fillStyle=P.K;g.fillRect(R(e.x)-4,R(e.y-e.ch)-1,8,4);g.fillStyle=P.W;g.fillRect(R(e.x)-3,R(e.y-e.ch),2,2);g.fillRect(R(e.x)+1,R(e.y-e.ch),2,2);}}
function drawFrostCues(){if(!onSummit())return;for(const e of ents)if(e.type==='wolf'&&e.st===1){const l=Math.min(1,e.n/.3)*100;pxLine(e.x,e.y-4,e.x+Math.cos(e.a)*l,e.y-4+Math.sin(e.a)*l,P.K,3,3,-GS.t*30);pxLine(e.x,e.y-5,e.x+Math.cos(e.a)*l,e.y-5+Math.sin(e.a)*l,P.W,3,3,-GS.t*30);}
  if(pl.slowT>0&&!GS.deadT){g.fillStyle='#BFE3F0';for(let i=0;i<6;i++){const a=i/6*TAU+GS.t;g.fillRect(R(pl.x+Math.cos(a)*9)-1,R(pl.y-1+Math.sin(a)*4),2,2);}}}

// ---- The Sitter of the Summit ----------------------------------------------------------------
// 1: gusts, announced on the inhale and blowing on the exhale, and the rope. 2: the floor freezes under you. 3: avalanches by lanes inside the storm: two lanes look clear, one shuts, one always stays.
const GUST={push:36,dirs:[[1,0],[0,1],[-1,0],[0,-1]]};
const SLIDE={late:.55,least:1.25};
const lane=(i,warn)=>hz.push({sh:'r',x:16,y:32+i*48,w:448,h:48,t:0,warn,k:'snow',soft:1});
// the rope pulls taut from him through you, and snaps outward
function rope(b,A){for(let i=0;i<8;i++){const x=b.x+Math.cos(A)*(40+i*25),y=b.y+Math.sin(A)*(40+i*25);if(x>24&&x<456&&y>40&&y<220)hz.push({sh:'c',x,y,r:14,t:0,warn:1.05+i*.05,k:'rope'});}}
function climberStep(b,B,peak,start,A,S){const p=pl,odd=b.n%2===1;
  if(peak){const n=[9,11,12][B-1],off=b.n*.19;for(let i=0;i<n;i++)shoot(S,A+off+i/n*TAU,[62,68,70][B-1],{...ICEB,m:20});AU.play('espit');}
  if(start){GS.gust=null;
    if(B===3&&!b.cl){b.cl=1;rm.ice.fill(0);GS.bg=bakeRoom(rm,run.level,GS.phase);} // the first slide buries the ice: storm and lanes are enough
    if(odd&&B<3){GS.gust=GUST.dirs[(b.n>>1)%4];AU.play('gust');}
    if(!odd&&B===2)b.fz=[F(p.x/16),F(p.y/16)];
    if(!odd&&B===3){const mine=clamp(F((p.y-33)/48),0,3),free=clamp(mine+F(rnd(3))-1,0,3),near=[free-1,free+1].filter(i=>i>=0&&i<4),late=near[F(rnd(near.length))];b.av={late,at:SLIDE.late,free};for(let i=0;i<4;i++)if(i!==free&&i!==late)lane(i,BR.P*.66);}
    if(B===1?!odd:B===2?b.n%3===1:odd)rope(b,A);
    if(B>=2&&b.n%3===0&&ents.length+marks.length<B)add(b.n%2?'rime':'wolf',p.x<240?430:50,p.y<130?200:60);}
  if(b.av&&BR.t*BR.P>=b.av.at){lane(b.av.late,Math.max(SLIDE.least,BR.P*.66-b.av.at));b.av=null;AU.play('warn');} // one of the two open lanes shuts
  if(peak&&b.fz){const I=rm.ice;let n=0;for(const v of I)n+=v;if(n>150){I.fill(0);}icePatch(rm,b.fz[0],b.fz[1],4.3,2.6);b.fz=null;GS.bg=bakeRoom(rm,run.level,GS.phase);AU.play('crack');}
  GS.belt=GS.gust&&BR.t>=.5&&!GS.over?GS.gust.map(v=>v*GUST.push):null;}
function drawSummitArena(B){if(!onSummit()||rm.type!=='core'||GS.over||!bosses.length)return;const b=bosses[0];
  if(GS.gust&&BR.t<.5){const[dx,dy]=GS.gust,q=BR.t*2;for(let i=0;i<14;i++){const X=40+(i*67)%400,Y=50+(i*41)%160,l=6+q*16;pxLine(X,Y,X+dx*l,Y+dy*l,P.W,1,i%2);if(dx){g.fillStyle=P.W;g.fillRect(R(X+dx*l),Y-1,1,3);}else{g.fillStyle=P.W;g.fillRect(X-1,R(Y+dy*l),3,1);}}}
  if(b.fz&&BR.t<.5){const[c,r]=b.fz;pxRing(c*16+8,r*16+8,69,P.W,2,42);dDisc(c*16+8,r*16+8,69*BR.t*2,'#BFE3F0',4,42*BR.t*2);}}
function iceSeat(x,y){g.fillStyle=P.K;g.fillRect(x-24,y-5,48,13);g.fillStyle='#5B7C99';g.fillRect(x-23,y-4,46,11);g.fillStyle=P.W;g.fillRect(x-23,y-4,46,3);g.fillRect(x-20,y-1,8,2);g.fillRect(x+6,y-1,12,2);g.fillStyle='#33475A';g.fillRect(x+12,y+1,11,6);g.fillStyle='#BFE3F0';g.fillRect(x-19,y+2,1,4);g.fillRect(x-4,y+2,1,3);}
function drawRime(p,j){const x=R(p.x+j),y=R(p.y);g.fillStyle=P.W;g.fillRect(x-5,y-13,3,1);g.fillRect(x+2,y-13,3,1);g.fillStyle='#BFE3F0';g.fillRect(x-5,y-12,1,1);g.fillRect(x+4,y-12,1,1);} // snow that does not melt
