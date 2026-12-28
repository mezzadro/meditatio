// Scene two: the Soldier. Hooks used by 80_cutscene.js; same breath clock, same beats as the forest.
const niC=new WeakMap();
function nite(c){let o=niC.get(c);if(o)return o;o=newC(c.width,c.height);const x=o.getContext('2d'),im=c.getContext('2d').getImageData(0,0,c.width,c.height),d=im.data,rp=[P.K,'#1B3D2E','#2F855A','#5FB487','#BFE8CF'].map(hexRGB);
  for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,k=rp[l<.12?0:l<.3?1:l<.55?2:l<.85?3:4];d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];}
  x.putImageData(im,0,0);niC.set(c,o);return o;}
const ARC=[240,126],ARR=[[84,18,'rifle'],[60,16,'shell'],[60,8,'nade'],[36,14,'shell']];
function arsenal(){const L=[];ARR.forEach(([r,n,k],j)=>{for(let i=0;i<n;i++){const a=(i+(k==='nade'?.25:0))/n*TAU;const x=ARC[0]+Math.cos(a)*r,y=ARC[1]+Math.sin(a)*r;if(dist(x,y+12,pl.x,pl.y)<20)continue;L.push({x,y,a:a+Math.PI/2,k,r,q:hash('w'+j+'-'+i)%1000/1000});}});return L;}
function crateSeat(x,y,n){const f=n?c=>c:c=>c,q=(X,Y,w,h,c)=>{g.fillStyle=f(c);g.fillRect(x+X,y+Y,w,h);};const G=n?['#0A0A0C','#2F855A','#1B3D2E','#5FB487','#5FB487']:[P.K,'#2F6B4C','#1B3D2E','#5FB487','#DD6B20'];
  q(-23,-5,46,16,G[0]);q(-22,-4,44,14,G[1]);q(-22,-4,44,1,G[3]);q(-22,1,44,1,G[2]);q(-22,9,44,1,G[2]);for(const X of[-18,14]){q(X,-4,4,14,G[2]);q(X+1,2,2,2,G[3]);}for(let i=0;i<4;i++)q(-9+i*5,4,3,3,G[4]);}
function drawArm(w,h,ang,n){const c=w.k==='rifle'?rot(SP.rifle,ang):w.k==='nade'?SP.nade:SP.shell[Math.abs(Math.sin(ang))>.7?0:1];if(h>1&&h<60){g.fillStyle=P.K;g.fillRect(R(w.x)-(w.k==='rifle'?6:2),R(w.y+12),w.k==='rifle'?12:4,1);}dC(n?nite(c):c,w.x,w.y+12-h);}
function drawRadar(sw,col,dim,stop){const[x,y]=ARC;for(const r of[36,60,84])pxRing(x,y+6,r,dim,2);pxLine(x-88,y+6,x+88,y+6,dim,1,3);pxLine(x,y-82,x,y+94,dim,1,3);
  if(!stop)for(let i=0;i<7;i++){const a=sw-i*.07;pxLine(x,y+6,x+Math.cos(a)*84,y+6+Math.sin(a)*84,col,1,i);}else pxLine(x,y+6,x+Math.cos(sw)*84,y+6+Math.sin(sw)*84,col);}
function bunkerCorridor(from){const hor=from==='w'||from==='e',to=OPP[from],doors={};doors[to]='x';doors[from]='x';
  const c=bakeRoom({seed:rm.seed+'cor',zone:1,doors,toCore:to},1,1),x=c.getContext('2d'),C=SP.cover[1],r=RNG(rm.seed+'bk'),put=(q,X,Y)=>x.drawImage(q,R(X-q.width/2),R(Y-q.height)),B=BIOMES[1];
  if(hor){for(let i=0;i<11;i++)put(C[i%3===1?1:2%C.length],40+i*40,62);for(let i=0;i<11;i++)put(C[i%2],40+i*40+r.int(-3,3),214);}
  else for(let i=0;i<5;i++)for(const k of[-1,1]){put(C[2%C.length],240+k*70,66+i*36);put(C[i%2],240+k*98,66+i*36);}
  // blast door frame: hazard teeth round the opening
  const D=DOOR[to];for(let i=0;i<9;i++)for(const k of[-1,1]){x.fillStyle=i%2?P.K:B.hi;if(D.dx)x.fillRect(D.x+(D.dx>0?-6:0),D.y+k*18-(k<0?4:0)+(k>0?i*3:-i*3)+2,6,3);else x.fillRect(240+k*18+(k>0?i*3:-i*3-3),D.y+(D.dy>0?-6:0),3,6);}
  x.fillStyle=P.K;if(D.dx)for(const Y of[92,150])x.fillRect(D.x+(D.dx>0?-10:7),Y,3,26);
  return c;}
const BASE={
 pre(c,full,from,r){c.arm=arsenal();c.bg=full?bunkerCorridor(from):null;},
 light(){AU.droneTo(.05,130);},
 preUp(c,o,s,at,dt,P0){const full=c.end===48;
  if((o===0||at(0))&&!c.b0){c.b0=1;AU.breath(1,P0/2);}if(at(8))AU.breath(0,P0/2);
  if(s<15&&full&&F(o/2)!==F(s/2))AU.play('step');
  if(at(16)){AU.play('lights');AU.droneTo(0,90);}if(at(17.5))AU.play('visor');for(const n of[19,21,23])if(at(n))AU.play('radar');
  if(at(24))AU.hush(true);if(at(26)){AU.hush(false);AU.play('click');c.gl=.05;}
  if(at(32)){AU.droneTo(.05,130);AU.breath(1,P0/2);}if(at(40)){AU.breath(0,P0/2);c.gl=.05;}
  if(at(c.end-3))AU.play('rise');},
 preDraw(c,s,B){const full=c.end===48,q=c.bg?clamp((s-1)/14,0,1):1,V=[c.D.dx*W,c.D.dy*RH],ox=-F(V[0]*(1-q)),oy=-F(V[1]*(1-q)),x0=CS.rx,y0=CS.ry,w=c.bg?clamp(s/15,0,1):1;
  const ax=R(lerp(c.D.x+c.D.dx*170,pl.x,w)),ay=R(lerp(c.D.y+(c.D.dx?4:0)+c.D.dy*110,pl.y,w));
  if(c.bg&&s<16){ // the room is black: only the corridor throws a wedge of light across the threshold
    g.translate(ox,oy);g.drawImage(c.bg,V[0],V[1]);g.save();g.beginPath();for(let i=0;i<150;i+=3){const h=15+F(i*.34);if(c.D.dx)g.rect(c.D.dx<0?i:W-i-3,c.D.y-h,3,h*2);else g.rect(240-h,c.D.dy<0?i:RH-i-3,h*2,3);}g.clip();g.drawImage(GS.bg,0,0);
    for(let i=0;i<6;i++){const X=c.D.dx?(c.D.dx<0?i*25:W-i*25-25):0,Y=c.D.dx?0:(c.D.dy<0?i*25:RH-i*25-25);dRect(X,Y,c.D.dx?25:W,c.D.dx?RH:25,P.K,i*2.6);}g.restore();csAgent(ax,ay,w<1);g.setTransform(1,0,0,1,0,0);return;}
  if(s<17.5)return; // lights out
  const aim=s>=26,L=c.end-3,up=s>L?Math.pow((s-L)/3,2)*230:0,b=(s%16)/16;
  g.drawImage(nite(GS.bg),0,0);drawRadar(s*.42,'#5FB487','#2F855A',s>=24&&s<26);
  const dk='#1B3D2E';dDisc(ARC[0],ARC[1]+6,44+(b<.5?b:1-b)*50,aim?B.hi:'#2F855A',aim?2.5:3);
  const list=[];for(const o of covers)list.push([o.r*16+14,()=>dS(nite(SP.cover[1][o.v%SP.cover[1].length]),o.c*16+8,o.r*16+17)]);
  for(const a of c.arm)list.push([a.y+12,()=>drawArm(a,12+up,aim?Math.atan2(pl.y-9-a.y,pl.x-a.x):a.a,true)]);
  list.push([y0,()=>{crateSeat(x0,y0,true);dS(nite(SP.soldier[s<24?(b<.5?0:1):s<32?1:b<.5?0:1]),x0,y0);}]);
  list.push([pl.y,()=>{dS(nite(humC.agent[pl.dir][0]),ax,ay+1,pl.fl);}]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(aim&&!up){const n=c.arm.filter(a=>a.k==='rifle'),sh=F((s-26)*9);for(const a of n){const A=Math.atan2(pl.y-9-a.y,pl.x-a.x),d=dist(a.x,a.y,pl.x,pl.y-9);if(d<32)continue;pxLine(a.x+Math.cos(A)*12,a.y+Math.sin(A)*12,pl.x-Math.cos(A)*13,pl.y-9-Math.sin(A)*13,B.hi,s<26.4?1:4,s<26.4?0:3,sh);g.fillStyle=P.W;g.fillRect(R(a.x+Math.cos(A)*12)-1,R(a.y+Math.sin(A)*12)-1,2,2);}
    if(s>=30){pxRing(pl.x,pl.y-9,14,B.hi,1);if(F(s*2)%2)pxRing(pl.x,pl.y-9,17,B.hi,3);}}
  if(s>=24&&s<30)g.drawImage(cv,120,68,240,120,0,0,W,RH);
 },
 endPre(){AU.play('lights');GS.flash=OPT.flash?.05:0;},
 post(c,kind,r){c.arm=arsenal();for(const a of c.arm){a.fa=(a.k==='rifle'?0:0)+(r()-.5)*.9+(r()<.5?Math.PI:0);a.fx=a.x+r.int(-7,7);}
  const A=Math.atan2(pl.y-9-126,pl.x-240),d=dist(240,126,pl.x,pl.y-9);c.vol=[...Array(16)].map((_,i)=>({a:A+(i%4-1.5)*.13,d:clamp(d*(.3+F(i/4)*.11),30,150)}));
  let bi=0,bd=1e9;c.arm.forEach((a,i)=>{const q=dist(a.x,a.y,pl.x,pl.y);if(a.k==='shell'&&q<bd&&q>30){bd=q;bi=i;}});c.pick=bi;},
 postUp(c,o,s,at,dt,P0){
  if(c.kind==='spare'){if(at(3))AU.play('casing');if(at(8)){AU.breath(1,P0/2);AU.droneTo(.045,150);}if(at(16)){AU.breath(0,P0/2);AU.play('casing');}if(at(24))AU.breath(1,P0/2);for(const n of[12,20,28])if(at(n))AU.play('radar');return;}
  if(at(2)){AU.hush(true);}if(at(4))AU.hush(false);
  if(at(5.5)){AU.play('crash');shake(2);c.gl=.05;}if(at(7.5))AU.play('casing');for(const n of[8,10.5])if(at(n))AU.play('radar');if(at(13))AU.play('ping');
  if(c.kind==='obey'){for(const n of[15.5,17,18.5])if(at(n))AU.play('alarm');if(at(18))AU.play('gas');if(at(27)){AU.play('stamp');AU.play('boom');shake(2);}}
  else{if(at(17))AU.play('casing');if(at(27))AU.play('ping');}},
 postDraw(c,s,B){const spare=c.kind==='spare',x0=CS.rx,y0=CS.ry,list=[],fr=spare?0:clamp((s-5.5)/3,0,1)*330;csFloor(fr);
  const stop=!spare&&s>=13,sw=spare?s*.42:stop?-Math.PI/2:-Math.PI/2-(13-s)*(13-s)*.045-(s<8?(8-s)*.1:0);drawRadar(sw,B.lo,spare?B.lo2:P.G,stop);
  if(stop&&s<16)pxRing(x0,y0-18,20+((s-13)*9)%12,B.lo,1);
  if(spare&&s>8)halo(((s-8)%16)/16,B,Math.min(1,(s-8)/4));
  const fx=c.kind==='obey'?16+clamp((s-18)/8,0,1)*460:0,gone=x=>fx>16&&x<fx;
  for(const o of covers)if(!gone(o.c*16+8))list.push([o.r*16+14,()=>dS(SP.cover[1][o.v%SP.cover[1].length],o.c*16+8,o.r*16+17)]);
  c.arm.forEach((a,i)=>{let h=12,g0=a.a,x=a.x;if(spare){const k=clamp((s-6)/9,0,1);h=12*(1-F(k*6)/6);const to=Math.atan2(a.y-ARC[1],a.x-ARC[0]);g0=s<4?Math.atan2(pl.y-9-a.y,pl.x-a.x):to;}
    else{g0=Math.atan2(pl.y-9-a.y,pl.x-a.x);if(s>=4){const k=clamp((s-4)/1.5,0,1);h=12*(1-k*k);if(k>=1){g0=a.fa;x=a.fx;h=s<6.2?1:0;}}}
    if(gone(x)||(c.kind==='steal'&&i===c.pick&&s>=17))return;list.push([a.y+(h>1?12:4),()=>drawArm({x,y:a.y,k:a.k},h,g0,false)]);});
  if(!gone(x0+22))list.push([y0,()=>{const cut=gone(x0-22);if(cut){g.save();g.beginPath();g.rect(R(fx),0,W,H);g.clip();}crateSeat(x0,y0);const cl=spare&&s>=12;dS(SP.soldier[cl&&((s-8)%16)>=8?1:0],x0,y0);if(!cl)openEyes(x0,y0);if(cut)g.restore();}]);
  list.push([pl.y,()=>csAgent(R(pl.x),R(pl.y),false)]);
  if(fx>16){dRect(16,32,Math.min(fx,464)-16,192,P.W,9);for(let i=0;i<4;i++)dRect(16+i*112,32,1,192,P.S,16);if(fx<464){for(let i=0;i<7;i++)dRect(fx+i*8,32,8,192,P.W,13-i*2);g.fillStyle=P.W;g.fillRect(R(fx)-3,32,4,192);}}
  list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  // the last volley breaks off half way
  if(s<4.6){const m=spare?Math.min(s,2):Math.min(s,2);for(const v of c.vol){const d=v.d+m*7,x=240+Math.cos(v.a)*d,y=126+Math.sin(v.a)*d+(s>4?(s-4)*(s-4)*50:0);if(s>=2&&s<2.4)pxRing(x,y,3,P.W,2);drawBullet({x,y,vx:Math.cos(v.a),vy:Math.sin(v.a),k:'slug',o:'e'},s<2?B:{...B,hi:P.G});}}
  if(c.kind==='obey'&&s>=15.5&&s<27){const on=F((s-15.5)/.75)%2===0;for(let i=0;i<5;i++){const l=(on?9:4)-i*1.7,m=i*7;if(l>0){dRect(m,m,W-m*2,7,'#C53030',l);dRect(m,RH-m-7,W-m*2,7,'#C53030',l);dRect(m,m+7,7,RH-m*2-14,'#C53030',l);dRect(W-m-7,m+7,7,RH-m*2-14,'#C53030',l);}}}
  if(c.kind==='obey'&&s>=27){const t=T('steril'),w=tw(t,3)+30,x=240-F(w/2),y=88,k='#C53030';g.setTransform(1,0,0,1,0,0);box(x,y,w,50,P.W,k);box(x+1,y+1,w-2,48,null,k);box(x+2,y+2,w-4,46,null,k);box(x+6,y+6,w-12,38,null,k);txt(t,240,y+15,k,1,3);for(let i=0;i<90;i++){const z=hash('ink'+i);g.fillStyle=P.W;g.fillRect(x+z%w,y+(z>>9)%50,1+(z>>16)%2,1);}}
  if(c.kind==='steal'&&s>=17){const a=c.arm[c.pick],T0=shoulder(pl),q=clamp((s-17)/9,0,1),e=q*q*(3-2*q),x=lerp(a.fx,T0[0],e),y=lerp(a.y+12,T0[1],e)-Math.sin(q*Math.PI)*34;drawCasing(x,q<1?y:y+R(Math.sin(c.t*3)),F(q*10)%2&&q<1);if(s>=27&&s<28)pxRing(T0[0],T0[1],(s-27)*14+3,P.W,2);
    if(s>=25){g.setTransform(1,0,0,1,0,0);g.drawImage(cv,clamp(R(pl.x)-120,0,W-240),clamp(R(pl.y)-70,0,RH-120),240,120,0,0,W,RH);}}
 }};
const shoulder=p=>[p.x+(p.dir===1?(p.fl?10:-10):p.dir===2?-10:10),p.y-19];
function drawCasing(x,y,side){dC(SP.shell[side?1:0],x,y);}
