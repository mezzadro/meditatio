// Scene for the Summit: the Sitter at the top. Hooks used by 80_cutscene.js; same breath clock, same beats as the others.
// Before: a ridge, one rope to follow, a storm that blows on the exhale. When the breath stops the air empties, and the rope has people on it.
// After: the snow goes back up. The rope stays.
const SNC=newC(W,RH),SNX=SNC.getContext('2d');
function whiteout(l,holes){if(l<1)return;const x=SNX,c='#9AA8B4';x.clearRect(0,0,W,RH);x.fillStyle=dith(c,R(l));x.fillRect(0,0,W,RH); // hard dithered steps, no blur
  for(const[cx,cy,r,k]of holes)for(let y=Math.max(0,R(cy-r));y<Math.min(RH,cy+r);y++){const w=F(Math.sqrt(Math.max(0,r*r-(y-cy)**2)));if(!w)continue;x.clearRect(R(cx)-w,y,w*2,1);if(k>=1){x.fillStyle=dith(c,R(k));x.fillRect(R(cx)-w,y,w*2,1);}}
  g.drawImage(SNC,0,0);}
function rope(x0,y0,x1,y1,sag,hot){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)),at=i=>[R(lerp(x0,x1,i/n)),R(lerp(y0,y1,i/n)+sag*4*(i/n)*(1-i/n))];
  g.fillStyle=P.K;for(let i=0;i<=n;i++){const[x,y]=at(i);g.fillRect(x,y,1,2);}
  for(let i=0;i<=n;i++){const[x,y]=at(i);g.fillStyle=hot?P.W:i%4<2?P.W:P.S;g.fillRect(x,y,1,1);}}
const KNOT=[CS.rx,CS.ry-13];
const ropeOut=(D,sag)=>rope(KNOT[0],KNOT[1],D.x+D.dx*8,D.y+(D.dx?6:D.dy*8),sag);
function summitRidge(from){const hor=from==='w'||from==='e',to=OPP[from],doors={};doors[to]='x';doors[from]='x';
  const c=bakeRoom({seed:rm.seed+'cor',zone:1,doors,toCore:to},4,1),x=c.getContext('2d'),r=RNG(rm.seed+'rdg'),q=(X,Y,w,h,k)=>{x.fillStyle=k;x.fillRect(X,Y,w,h);};
  // a crest one man wide: on both sides there is nothing but height
  const far=(X,Y)=>{const u=Math.sin(X*.021)*9+Math.sin(X*.057+2)*5;return Y>RH-40+u?'#5B7C99':Y>RH-62+u*1.6?'#33475A':null;};
  if(hor){let a=88,b=182;for(let X=0;X<W;X+=4){a=clamp(a+r.int(-2,2),76,96);b=clamp(b+r.int(-2,2),174,196);q(X,0,4,a,P.K);q(X,b,4,RH-b,P.K);q(X,0,4,a,dith('#33475A',3));
      q(X,a-3,4,2,P.W);q(X,a-1,4,3,P.S);q(X,b,4,3,P.W);q(X,b+3,4,4,'#8FB4C8');q(X,b+7,4,r.int(4,12),'#33475A');for(let Y=b+14;Y<RH;Y+=2){const k=far(X,Y);if(k)q(X,Y,4,2,dith(k,8));}}}
  else{let a=176,b=304;for(let Y=0;Y<RH;Y+=4){a=clamp(a+r.int(-2,2),162,186);b=clamp(b+r.int(-2,2),294,318);q(0,Y,a,4,P.K);q(b,Y,W-b,4,P.K);q(0,Y,a,4,dith('#33475A',3));q(b,Y,W-b,4,dith('#33475A',3));
      q(a-3,Y,3,4,P.W);q(a,Y,3,4,P.S);q(b,Y,3,4,P.W);q(b+3,Y,4,4,'#8FB4C8');q(b+7,Y,r.int(4,10),4,'#33475A');}}
  return c;}
// pegs and rope along the crest, up to the threshold
function ridgeRope(D,V){const L=D.dx?W:RH,n=D.dx?6:4,p=i=>D.dx?[V[0]+(D.dx>0?0:W)+D.dx*i*L/n,V[1]+D.y+18]:[V[0]+262,V[1]+(D.dy>0?0:RH)+D.dy*i*L/n];
  for(let i=0;i<n;i++){const a=p(i),b=p(i+1);rope(a[0],a[1],b[0],b[1],D.dx?5:0);}
  for(let i=1;i<=n;i++){const a=p(i);g.fillStyle=P.K;g.fillRect(R(a[0])-2,R(a[1])-7,4,11);g.fillStyle='#8FB4C8';g.fillRect(R(a[0])-1,R(a[1])-6,2,9);g.fillStyle=P.W;g.fillRect(R(a[0])-1,R(a[1])-6,2,2);}}
function ropeTeam(){const L=[];for(let i=0;i<9;i++){const a=i/9*TAU+.35,x=R(240+Math.cos(a)*92),y=R(148+Math.sin(a)*40);if(dist(x,y,pl.x,pl.y)<30||covers.some(o=>dist(x,y,o.c*16+8,o.r*16+14)<17))continue;L.push({x,y,q:hash('rt'+i)%7});}return L;}
function drawTeam(m,awake,s){const f=awake?pl.x<m.x:240<m.x;shadow(m.x,m.y,9);dS(SP.frozen[0],m.x,m.y+1,f);const X=m.x+(f?-2:-1),Y=m.y-21; // snow has been on these shoulders for a long time
  g.fillStyle=P.K;g.fillRect(X-1,Y-1,6,3);if(awake&&s>26+m.q*.12){g.fillStyle=P.W;g.fillRect(X,Y,1,2);g.fillRect(X+3,Y,1,2);}}
const flakeC=new Map();
function snowAway(k){k=Math.min(17,F(k));if(k<=0)return SP.climber[0];if(flakeC.has(k))return flakeC.get(k);const s=SP.climber[0],c=newC(s.width,s.height),x=c.getContext('2d');x.drawImage(s,0,0);
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(BAYER[(j&3)*4+(i&3)]+j/c.height*7<k*1.4)x.clearRect(i,j,1,1);flakeC.set(k,c);return c;} // from the head down
const BEACON=mk(22,60,p=>{p(9,6,4,50,P.G);p(9,6,1,50,P.S);p(12,6,1,50,P.D4);for(let i=0;i<8;i++){p(9,10+i*6,4,1,P.K);p(10,13+i*6,2,1,P.D3);}p(8,0,6,6,P.D2);p(5,24,12,9,P.S);p(5,24,12,1,P.W);p(7,27,8,1,P.K);p(7,29,5,1,P.K);
  for(let i=0;i<8;i++){p(9-i,46+i,2,3,P.G);p(12+i,46+i,2,3,P.D4);}p(0,54,6,5,P.D4);p(16,54,6,5,P.D4);p(0,54,6,1,P.S);p(16,54,6,1,P.S);});
const SUMMIT={
 pre(c,full,from,r){c.team=ropeTeam();c.bg=full?summitRidge(from):null;c.fk=[...Array(170)].map(()=>({x:r()*W,y:r()*RH,v:.5+r()*.9,j:r()-.5}));},
 light(){AU.droneTo(.05,110);GS.cs.wind=.5;},
 preUp(c,o,s,at,dt,P0){const full=c.end===48,out=(s%16)>=8?1:.3;
  if((o===0||at(0))&&!c.b0){c.b0=1;AU.breath(1,P0/2);}if(at(8)){AU.breath(0,P0/2);AU.play('gust');}if(at(16))AU.breath(1,P0/2);
  if(s<15&&full&&F(o/2)!==F(s/2))AU.play('step');
  c.gale=s<16?out:s<24?1.2:0;c.wind=s<23?.35+.55*Math.min(1,c.gale):s<32?0:.12;
  if(c.gale){const V=[c.D.dx,c.D.dy];for(const f of c.fk){const v=f.v*c.gale*420*dt;f.x+=V[0]*v+(V[1]?f.j*60*dt:0);f.y+=V[1]*v+(V[0]?f.j*60*dt:0);f.x=(f.x+W)%W;f.y=(f.y+RH)%RH;}}
  if(at(23)){AU.droneTo(0,90);AU.hush(true);}
  if(at(26)){AU.hush(false);AU.play('snap');AU.play('crack');c.gl=.05;}
  if(at(32)){AU.droneTo(.05,130);AU.breath(1,P0/2);}if(at(40)){AU.breath(0,P0/2);c.gl=.05;}},
 preDraw(c,s,B){const q=c.bg?clamp((s-1)/14,0,1):1,V=[c.D.dx*W,c.D.dy*RH],ox=-F(V[0]*(1-q)),oy=-F(V[1]*(1-q)),x0=CS.rx,y0=CS.ry,w=c.bg?clamp(s/15,0,1):1,taut=s>=26,b=(s%16)/16;
  const ax=R(lerp(c.D.x+c.D.dx*170,pl.x,w)),ay=R(lerp(c.D.y+(c.D.dx?4:0)+c.D.dy*110,pl.y,w));
  g.translate(ox,oy);g.drawImage(GS.bg,0,0);if(c.bg&&q<1){g.drawImage(c.bg,V[0],V[1]);ridgeRope(c.D,V);}
  if(s<23||s>=30)halo(b,B,s<23?1:.7);
  ropeOut(c.D,taut?0:7);
  const list=[];for(const o of covers)list.push([o.r*16+14,()=>drawCover(o,B)]);
  list.push([y0,()=>{iceSeat(x0,y0);dS(SP.climber[s<23?(b<.5?0:1):s<32?1:b<.5?0:1],x0,y0);}]);
  const seen=s>=23?c.team:[]; // nobody is there until the air clears
  for(const m of seen)list.push([m.y,()=>drawTeam(m,taut,s)]);
  list.push([ay,()=>csAgent(ax,ay,w<1)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  const sh=taut&&s<27?F(c.t*30)%2:0; // the ropes hum for a moment
  for(const m of seen)rope(KNOT[0],KNOT[1],m.x,m.y-12+sh,taut?0:15,taut&&s<26.5);
  if(taut)rope(KNOT[0],KNOT[1],ax,ay-8+sh,0,s<26.5||F(s*2)%2===0);
  if(s>=30&&F(s)%2)pxRing(ax,ay-8,12,B.hi,2);
  g.setTransform(1,0,0,1,0,0);
  const clear=s<23?1:s<24?[.75,.5,.25,.1][F((s-23)*4)]:0;
  if(clear){const l=(c.gale>1?13:lerp(c.gale>.5?6:3,c.gale>.5?12:9,clamp((s-4)/9,0,1)))*clear;whiteout(l,[[ax+ox,ay-8+oy,78,l*.55],[ax+ox,ay-8+oy,56,0],...(s>=12?[[x0+ox,y0-15+oy,40,l*.72]]:[])]);
    const H=c.D.dx,n=R(c.fk.length*clear);for(let i=0;i<n;i++){const f=c.fk[i],k=R(3+f.v*c.gale*9);g.fillStyle=i%4?P.W:P.S;g.fillRect(R(f.x),R(f.y),H?k:1,H?1:k);}}
  if(taut){const L=Math.min(12,(s-26)*1.6);for(let i=0;i<7;i++){const l=L-i*1.7,m=i*6;if(l<=0)break;dRect(m,m,W-m*2,6,B.hi,l);dRect(m,RH-m-6,W-m*2,6,B.hi,l);dRect(m,m+6,6,RH-m*2-12,B.hi,l);dRect(W-m-6,m+6,6,RH-m*2-12,B.hi,l);}csAgent(ax,ay,false);}
  if(s>=24&&s<30)g.drawImage(cv,120,76,240,120,0,0,W,RH);
 },
 endPre(c){AU.play('gust');for(const m of c.team)for(let i=0;i<16;i++)parts.push({x:m.x+rnd(-8,8),y:m.y-rnd(0,25),vx:rnd(-30,30),vy:rnd(-20,30),t:0,l:rnd(.3,.8),c:i%3?P.W:'#BFE3F0',s:i%4?1:2,grav:160});}, // the storm closes on them again
 post(c,kind,r){c.up=[...Array(190)].map(()=>{const x=r.int(18,461),y=r.int(36,221);return{x,y,o:8+Math.hypot(x-240,(y-140)*1.2)/330*11,l:3+r()*4,h:50+r()*90,b:r()<.25?2:1,j:r()*TAU};});
  c.body=[...Array(130)].map(()=>({x:r.int(-15,14),y:-r.int(1,32),j:r()*TAU,h:60+r()*110}));c.calm=[...Array(90)].map(()=>({x:r.int(0,W-1),y:r()*RH,v:14+r()*16}));c.wind=.15;},
 postUp(c,o,s,at,dt,P0){
  if(at(2)){AU.hush(true);c.wind=0;}if(at(4))AU.hush(false);
  if(c.kind==='spare'){if(at(5))AU.play('dull');if(at(8)){AU.breath(1,P0/2);AU.droneTo(.04,150);}if(at(16))AU.breath(0,P0/2);if(at(24))AU.breath(1,P0/2);for(const f of c.calm){f.y+=f.v*dt;if(f.y>RH)f.y-=RH;}return;}
  if(at(4)){AU.play('crack');c.gl=.05;}if(at(7))AU.play('crack');if(at(8))AU.play('gust');if(at(13))AU.play('dull');
  if(c.kind==='obey'){if(at(20))AU.play('radar');if(at(24)){AU.play('stamp');AU.play('boom');shake(2);}for(const n of[25.5,26.5])if(at(n)){AU.play('cement');shake(1);}for(const n of[28,30])if(at(n))AU.play('alarm');}
  else for(const n of[26.5,28])if(at(n))AU.play('leaf');},
 postDraw(c,s,B){const spare=c.kind==='spare',x0=CS.rx,y0=CS.ry,list=[],fr=spare?0:clamp((s-8)/11,0,1)*330;csFloor(fr);
  if(spare&&s>8)halo(((s-8)%16)/16,B,Math.min(1,(s-8)/4));
  const gone=!spare&&s>=13,D=c.D;
  if(gone)rope(x0-6,y0+3,D.x+D.dx*8,D.y+(D.dx?6:D.dy*8),0);else ropeOut(D,s<4||spare?spare?clamp(s-4,0,7):0:(s-4)*1.6); // nobody at either end, and still there
  if(gone){for(let i=0;i<3;i++)pxRing(x0-5+i*4,y0+3+i%2,4,i%2?P.S:P.W,1,2);}
  for(const o of covers){const d=Math.hypot(o.c*16+8-240,(o.r*16+8-140)*1.2);if(d>fr)list.push([o.r*16+14,()=>{const q=SP.cover[4][o.v%3];dS(d<fr+34?sieve(q):q,o.c*16+8,o.r*16+17);}]);}
  if(spare)list.push([y0,()=>{iceSeat(x0,y0);const cl=s>=12;dS(SP.climber[cl&&((s-8)%16)>=8?1:0],x0,y0);if(!cl)openEyes(x0,y0);}]);
  else if(s<13)list.push([y0,()=>{if(s<12)iceSeat(x0,y0);const k=(s-4.5)/7*17;if(k<17)dS(snowAway(k),x0,y0);if(s<5)openEyes(x0,y0);}]);
  if(c.kind==='obey'&&s>=21){const k=clamp((s-21)/3,0,1),y=R(lerp(-10,y0+4,k*k));list.push([y0+4,()=>{if(k<1)dDisc(x0,y0+2,4+k*14,P.K,6,2+k*5);else shadow(x0,y0+3,16);dS(BEACON,x0,y);const on=s>=27.5&&F((s-27.5)*1.5)%2===0;g.fillStyle=on?'#C53030':'#4A1D20';g.fillRect(x0-2,y-59,4,4);if(on){g.fillStyle=P.W;g.fillRect(x0-1,y-58,1,1);}}]);}
  list.push([pl.y,()=>csAgent(R(pl.x),R(pl.y),false)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(spare){const k=clamp((s-5)/6,0,1),e=k*k;if(k<1)rope(KNOT[0],KNOT[1],lerp(pl.x,KNOT[0],e),lerp(pl.y-8,KNOT[1]+6,e),s<4?0:Math.min(14,(s-4)*5));} // the knot around you comes undone
  else if(s<4.5)rope(KNOT[0],KNOT[1],pl.x,pl.y-8,s<4?0:6);
  if(spare){const n=F(c.calm.length*clamp((s-7)/8,0,1));g.fillStyle=P.W;for(let i=0;i<n;i++){const f=c.calm[i];g.fillRect(R(f.x+Math.sin(c.t+i)*2),R(f.y),1+(i%5===0),1+(i%5===0));}}
  else{ // the mountain gives the snow back
    for(const f of c.up){const t=(s-f.o)/f.l;if(t<0||t>1)continue;g.fillStyle=t<.6?P.W:'#8FB4C8';g.fillRect(R(f.x+Math.sin(f.j+t*5)*4),R(f.y-t*t*f.h),f.b,f.b);}
    for(const f of c.body){const t=(s-4.5-(f.y+32)/32*6)/6;if(t<0||t>1)continue;g.fillStyle=t<.5?P.W:'#BFE3F0';g.fillRect(R(x0+f.x+Math.sin(f.j+t*6)*(3+t*16)),R(y0+f.y-t*f.h),1,1);}}
  if(c.kind==='obey'&&s>=24&&s<27)pxRing(x0,y0+3,(s-24)*30+8,P.W,2,((s-24)*30+8)*.5);
  if(c.kind==='obey'&&s>=27.5&&F((s-27.5)*1.5)%2===0)dDisc(x0,y0-52,34,'#C53030',3);
  if(c.kind==='steal'&&s>=15)for(const i of[0,1]){const T0=[pl.x+(i?3:-4),pl.y-13],k=clamp((s-15-i*1.5)/11.5,0,1);if(k<=0||k>=1)continue;const e=k*k*(3-2*k),x=lerp(x0,T0[0],e)+Math.sin(s*1.3+i*3)*9*(1-k),y=lerp(y0-52,T0[1],e)-Math.sin(k*Math.PI)*16;
    const X=R(x),Y=R(y),z=(a,b,w,h,k)=>{g.fillStyle=k;g.fillRect(X+a,Y+b,w,h);};z(-1,-3,3,7,P.K);z(-3,-1,7,3,P.K);z(-2,-2,5,5,P.K);z(0,-2,1,5,P.W);z(-2,0,5,1,P.W);for(const a of[-1,1])for(const b of[-1,1])z(a,b,1,1,'#8FB4C8');} // two flakes that do not go up
  if(c.kind==='steal'&&s>=28){drawRime(pl,0);if(s<29)pxRing(pl.x,pl.y-13,(s-28)*14+3,P.W,2);}
  if(c.kind==='steal'&&s>=25){g.setTransform(1,0,0,1,0,0);g.drawImage(cv,clamp(R(pl.x)-120,0,W-240),clamp(R(pl.y)-70,0,RH-120),240,120,0,0,W,RH);}
 }};
