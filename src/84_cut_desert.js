// Scene for the Desert: the Sitter of the Dunes. Hooks used by 80_cutscene.js; same breath clock, same beats as the others.
// Before: every shadow turns with the breath, then noon takes them all away; what comes back belongs to people who are not there.
// After: the sand runs out like an hourglass, and what it covered stays on the ground.
const SHK='#1C100C',hot=newC(W,RH),hotX=hot.getContext('2d'); // one copy of the picture per frame, then rows are taken from it
const cQuad=(x,y,a,l,w,b)=>{const c=Math.cos(a),s=Math.sin(a);return[[b,-w],[l,-w],[l,w],[b,w]].map(([t,u])=>[x+t*c-u*s,y+(t*s+u*c)*SHADE.sq]);};
const cShade=(x,y,a,l,w,b,k)=>{if(l>2)quadFill(cQuad(x,y,a,l,w,b===undefined?-6:b),dith(SHK,k||12));};
function manShade(x,y,a,l,k){if(l<4)return;const c=Math.cos(a),s=Math.sin(a)*SHADE.sq;k=k||13; // legs, coat, head: a person lying on the sand with nobody attached
  cShade(x,y,a,l*.38,2.4,0,k);quadFill(cQuad(x,y,a,l*.8,4.6,l*.3),dith(SHK,k));if(l>14)dDisc(x+c*l*.91,y+s*l*.91,4,SHK,k,3.4);}
function sitShade(x,y,a,l){if(l<4)return;cShade(x,y,a,l*.55,19,0,14);cShade(x,y,a,l*.82,10,l*.55,14);dDisc(x+Math.cos(a)*l*.92,y+Math.sin(a)*l*.92*SHADE.sq,8,SHK,14,6.5);}
function lostOnes(){const r=RNG(rm.seed+'lost'),L=[];for(let i=0;i<11;i++){const a=(i+r()*.6)/11*TAU,k=.62+r()*.5,x=R(240+Math.cos(a)*118*k),y=R(150+Math.sin(a)*56*k);if(Math.abs(x-240)<34&&Math.abs(y-140)<24||covers.some(o=>dist(x,y,o.c*16+8,o.r*16+12)<18))continue;L.push({x,y,q:r()});}return L;}
const breathTurn=s=>{const n=F(s/16),q=clamp((s%16-8)/8,0,1);return(n+q*q*(3-2*q))*TAU/6;}; // still on the inhale, turning on the exhale
function duneCorridor(from){const hor=from==='w'||from==='e',to=OPP[from],doors={};doors[to]='x';doors[from]='x';const E=DOOR[to];
  const c=bakeRoom({seed:rm.seed+'cor',zone:1,doors,toCore:to},5,1),x=c.getContext('2d'),r=RNG(rm.seed+'trk'),q=(X,Y,w,h,k)=>{x.fillStyle=k;x.fillRect(X,Y,w,h);};
  for(const k of[0,1])for(let i=16;i<(hor?464:224);i+=2){const u=Math.sin(i*.017+k*2)*9+Math.sin(i*.05)*3; // the lee side of two dunes keeps the lane between them
    if(hor){const y=R(k?182+u:74+u);if(k){q(i,y,2,2,'#C98A56');q(i,y+2,2,222-y,dith('#1C100C',7));}else{q(i,y,2,2,'#C98A56');q(i,34,2,y-34,dith('#5A2C1E',6));}}
    else if(i>34){const X=R(k?322+u:158+u);q(X,i,2,2,'#C98A56');k?q(X+2,i,462-X,2,dith('#1C100C',7)):q(17,i,X-17,2,dith('#5A2C1E',6));}}
  // many went in; one came back, not in a straight line
  const N=hor?W:RH;for(let t=0;t<7;t++){const off=(t-3)*8+r.int(-2,2)+(t>2?6:-6),back=t===6;for(let i=18;i<N-18;i+=7){const v=off+(back?Math.sin(i*.06)*9:Math.sin(i*.03+t)*2)+(F(i/7)&1?2:-1),k=back?'#C9A37A':'#241814';if(hor)q(i,R(136+v),3,1,k);else if(i>34)q(R(240+v),i,1,3,k);}}
  const cx=hor?E.x-E.dx*62:172,cy=hor?112:E.y-E.dy*48,s=SP.camel[2];x.fillStyle=dith(P.K,9);x.fillRect(R(cx-17),R(cy-4),34,8);x.drawImage(s,R(cx-s.width/2),R(cy-s.height+2)); // it will not go any further
  return c;}
const sandC=new Map();
function sandAway(k){k=Math.min(17,F(k));if(k<=0)return SP.nomad[0];if(sandC.has(k))return sandC.get(k);const s=SP.nomad[0],c=newC(s.width,s.height),x=c.getContext('2d');x.drawImage(s,0,0);
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(BAYER[(j&3)*4+(i&3)]+j/c.height*9<k*1.55)x.clearRect(i,j,1,1);sandC.set(k,c);return c;}
const CANTEEN=[mk(9,8,p=>{p(1,1,7,6,'#5B4C44');p(1,1,7,1,'#8C7A6C');p(3,3,3,2,P.S);p(7,0,2,2,P.K);}),mk(8,10,p=>{p(1,3,6,6,'#6B4C38');p(1,3,1,6,'#9A7654');p(3,0,2,3,P.S);p(3,5,2,2,P.D2);})];
const STAKE=mk(5,17,p=>{p(2,0,2,16,P.S);p(2,0,1,16,P.W);p(1,1,4,4,'#C53030');p(1,1,4,1,'#E05A5A');});
const DUNES={
 pre(c,full,from,r){c.lost=lostOnes().filter(p=>dist(p.x,p.y,pl.x,pl.y)>26);c.bg=full?duneCorridor(from):null;c.a0=c.D.dx?(c.D.dx<0?.5:2.6):1.2;},
 light(){AU.droneTo(.05,104);GS.cs.wind=.1;},
 preUp(c,o,s,at,dt,P0){const full=c.end===48;
  if((o===0||at(0))&&!c.b0){c.b0=1;AU.breath(1,P0/2);}if(at(8)){AU.breath(0,P0/2);AU.play('sand');}if(at(16))AU.breath(1,P0/2);
  if(s<15&&full&&F(o/2)!==F(s/2))AU.play('step');
  c.wind=s<16?.1:s<23?.1*(23-s)/7:s<32?0:.08;
  if(at(23)){AU.droneTo(0,90);AU.hush(true);}
  if(at(26)){AU.hush(false);AU.play('snap');AU.play('dull');c.gl=.05;}
  if(at(32)){AU.droneTo(.05,130);AU.breath(1,P0/2);}if(at(40)){AU.breath(0,P0/2);c.gl=.05;}},
 preDraw(c,s,B){const q=c.bg?clamp((s-1)/14,0,1):1,V=[c.D.dx*W,c.D.dy*RH],ox=-F(V[0]*(1-q)),oy=-F(V[1]*(1-q)),x0=CS.rx,y0=CS.ry,w=c.bg?clamp(s/15,0,1):1,b=(s%16)/16,back=s>=26;
  const ax=R(lerp(c.D.x+c.D.dx*170,pl.x,w)),ay=R(lerp(c.D.y+(c.D.dx?4:0)+c.D.dy*110,pl.y,w)),A=c.a0+breathTurn(Math.min(s,16));
  const noon=s<16?1:clamp(1-(s-16)/7,0,1),g1=back?1-Math.pow(1-clamp((s-26)/1.2,0,1),3):0,pant=back&&s>30?1+Math.sin(s*TAU/16)*.06:1;
  g.translate(ox,oy);g.drawImage(GS.bg,0,0);if(c.bg&&q<1)g.drawImage(c.bg,V[0],V[1]);
  const gl=s<16?0:s<26?clamp((s-16)/7,0,1):Math.max(0,1-(s-26)*2);if(gl){dRect(16,32,448,192,B.hi,gl*6);dRect(16,32,448,192,P.W,Math.max(0,gl*8-5));} // noon
  halo(b,B,back||s<23?1:0);
  for(const o of covers){const[X,Y]=shadeAt(o),to=Math.atan2(ay-Y,ax-X);cShade(X,Y,back?to:A,SHADE.l*(back?g1*1.15*pant:noon),11);}
  if(back)for(const p of c.lost){const d=dist(p.x,p.y,ax,ay);manShade(p.x,p.y,Math.atan2((ay-p.y)/SHADE.sq,ax-p.x),Math.min(52+p.q*22,d-12)*g1*pant);}
  if(s<23)manShade(ax,ay,A,30*noon,10);else if(back)manShade(ax,ay,Math.atan2((y0-ay)/SHADE.sq,x0-ax),40*g1,11);
  if(s>=16)for(const p of c.lost){g.fillStyle=SHK;g.fillRect(p.x-3,p.y-1,2,3);g.fillRect(p.x+1,p.y,2,3);} // two footprints each, and that is all
  const list=[];for(const o of covers)list.push([o.r*16+14,()=>drawCover(o,B)]);
  list.push([y0,()=>{sandSeat(x0,y0);dS(SP.nomad[s<23?(b<.5?0:1):s<32?1:b<.5?0:1],x0,y0);}]);
  list.push([ay,()=>csAgent(ax,ay,w<1)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());g.setTransform(1,0,0,1,0,0);
  if(s<24){const m=1+(s>16?1:0);hotX.drawImage(cv,0,0);for(let y=9;y<RH-9;y+=3){const d=R(Math.sin(y*.21+c.t*5)*Math.sin(y*.047+c.t*1.7)*m);if(d)g.drawImage(hot,8,y,W-16,3,8+d,y,W-16,3);}} // hot air: whole rows, one or two pixels
  if(back){const L=Math.min(12,(s-26)*1.6);for(let i=0;i<7;i++){const l=L-i*1.7,m=i*6;if(l<=0)break;dRect(m,m,W-m*2,6,B.hi,l);dRect(m,RH-m-6,W-m*2,6,B.hi,l);dRect(m,m+6,6,RH-m*2-12,B.hi,l);dRect(W-m-6,m+6,6,RH-m*2-12,B.hi,l);}csAgent(ax,ay,false);}
  if(s>=24&&s<30)g.drawImage(cv,120,76,240,120,0,0,W,RH);
 },
 endPre(c){AU.play('sand');for(const p of c.lost)for(let i=0;i<14;i++)parts.push({x:p.x+rnd(-7,7),y:p.y+rnd(-2,3),vx:rnd(-40,40),vy:rnd(-60,-10),t:0,l:rnd(.25,.6),c:i%3?'#C9A37A':'#6B4C38',s:i%4?1:2,grav:240});}, // whoever they were, they go back under
 post(c,kind,r){c.lost=lostOnes().filter(p=>dist(p.x,p.y,pl.x,pl.y)>20);c.a0=2.4;
  c.in=[...Array(230)].map(()=>{const a=r()*TAU,o=7+r()*12;return{a,o,l:3+r()*2.5,q:70+r()*180,b:r()<.25?2:1};});
  c.body=[...Array(150)].map(()=>({x:r.int(-15,14),y:-r.int(1,32),o:r(),v:r()-.5}));
  c.thread=[...Array(90)].map((_,i)=>({o:15+i/90*12,j:r()-.5}));c.wind=.08;},
 postUp(c,o,s,at,dt,P0){
  if(at(2)){AU.hush(true);c.wind=0;}if(at(4))AU.hush(false);
  if(c.kind==='spare'){if(at(8)){AU.breath(1,P0/2);AU.droneTo(.04,150);}if(at(16)){AU.breath(0,P0/2);AU.play('sand');}if(at(24))AU.breath(1,P0/2);return;}
  for(const n of[4,7,10,13,16])if(at(n))AU.play('sand');if(at(8))AU.play('gust');if(at(19.5))AU.play('dull');
  if(c.kind==='obey'){for(const n of[20,21.5,23,24.5,26])if(at(n)){AU.play('cement');shake(1);}if(at(27.5)){AU.play('stamp');shake(2);}}
  else if(at(28))AU.play('leaf');},
 postDraw(c,s,B){const spare=c.kind==='spare',x0=CS.rx,y0=CS.ry,list=[],fr=spare?0:clamp((s-7)/12,0,1)*330,A=c.a0+(spare&&s>8?breathTurn(s-8)*.5:0),far=(x,y)=>Math.hypot(x-240,(y-140)*1.2);csFloor(fr);
  const hold=spare?1:clamp(1-(s-5)/6,0,1);
  for(const o of covers){const[X,Y]=shadeAt(o);if(far(X,Y)>fr+20)cShade(X,Y,A,SHADE.l*hold,11);}
  manShade(pl.x,pl.y,A,30*hold,10);
  if(spare&&s>8){halo(((s-8)%16)/16,B,Math.min(1,(s-8)/4)*.7);sitShade(x0,y0+3,A,74*clamp((s-8)/8,0,1));} // the first one he has ever cast
  for(const o of covers){const d=far(o.c*16+8,o.r*16+8);if(d>fr)list.push([o.r*16+14,()=>{const q=SP.cover[5][o.v%3];dS(d<fr+34?sieve(q):q,o.c*16+8,o.r*16+17);}]);}
  if(!spare)for(const[i,p]of c.lost.entries())if(far(p.x,p.y)<fr-6)list.push([p.y,()=>{dDisc(p.x,p.y,6,P.K,9,2);dS(CANTEEN[i%2],p.x,p.y+1,p.q>.5);}]);
  if(spare)list.push([y0,()=>{sandSeat(x0,y0);const cl=s>=12;dS(SP.nomad[cl&&((s-8)%16)>=8?1:0],x0,y0);if(!cl)openEyes(x0,y0);}]);
  else if(s<14)list.push([y0,()=>{if(s<11)sandSeat(x0,y0);else dDisc(x0,y0+1,30*(14-s)/3,'#9A7654',14,6*(14-s)/3);const k=(s-4.5)/6*17;if(k<17)dS(sandAway(k),x0,y0);if(s<5)openEyes(x0,y0);}]);
  if(c.kind==='obey'){const P5=[];for(let i=0;i<5;i++)for(let j=0;j<3;j++)P5.push([i,64+i*88,72+j*62]);
    if(s>=27.5)for(const[i,x,y]of P5){if(i<4)pxLine(x,y-12,x+88,y-12,'#C53030',3,2);if(y<190)pxLine(x,y-12,x,y+50,'#C53030',3,2);}
    for(const[i,x,y]of P5){const t=s-20-i*1.5;if(t<0)continue;const k=Math.min(1,t/.5);list.push([y,()=>{dDisc(x,y,4,P.K,9,2);dS(STAKE,x,y-(1-k)*60);if(t>.5&&t<1.1)pxRing(x,y,(t-.4)*14,P.W,2,(t-.4)*7);}]);}} // nobody's land, now in lots
  list.push([pl.y,()=>csAgent(R(pl.x),R(pl.y),false)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(!spare){
    for(const p of c.body){const o=4.5+(p.y+32)/32*5+p.o,t=(s-o)/2.2;if(t<0||t>1)continue;const y=lerp(p.y,3,t*t);g.fillStyle=t<.5?'#E2C799':'#C9A37A';g.fillRect(R(x0+p.x*(1+t*.6)+p.v*6*t),R(y0+y),1,2);}
    for(const p of c.in){const t=(s-p.o)/p.l;if(t<0||t>1)continue;const q=p.q*(1-t*t),a=p.a+t*t*1.1;if(q<5)continue;const x=240+Math.cos(a)*q,y=144+Math.sin(a)*q/1.5;if(x<17||x>462||y<33||y>222)continue;g.fillStyle=p.b>1?'#E2C799':'#C98A56';g.fillRect(R(x),R(y),p.b+1,1);} // round and down, through the neck of the glass
    if(s>10&&s<21){const k=Math.min(1,(21-s)/3);dDisc(240,145,11*k,P.K,16,5*k);pxRing(240,145,12*k,'#C98A56',1,6*k);}}
  if(c.kind==='steal'&&s>=15){const T0=[pl.x+(pl.fl?-5:4),pl.y];for(const p of c.thread){const t=(s-p.o)/3.5;if(t<0||t>1)continue;const x=lerp(240,T0[0],t),y=lerp(145,T0[1],t)+Math.sin(t*9)*3+p.j*3;g.fillStyle=t>.85?P.W:t>.4?'#F0A04B':'#E2C799';g.fillRect(R(x),R(t>.85?y-(t-.85)*70:y),2,1);}
    if(s>=26)drawDune({x:pl.x,y:pl.y,fl:pl.fl},0);if(s>=28&&s<29)pxRing(pl.x,pl.y-6,(s-28)*14+3,P.W,2);}
  if(c.kind==='steal'&&s>=25){g.setTransform(1,0,0,1,0,0);g.drawImage(cv,clamp(R(pl.x)-120,0,W-240),clamp(R(pl.y)-70,0,RH-120),240,120,0,0,W,RH);}
 }};
// dried clay under the sand: cracks between scattered cells
const clayMap=(()=>{let m=null;return()=>{if(m)return m;m=new Uint8Array(W*RH);const S=34,pt=(i,j)=>{const z=hash('cl'+i+','+j);return[i*S+z%S,j*S+(z>>>8)%S];};
  for(let y=0;y<RH;y++)for(let x=0;x<W;x++){const I=F(x/S),J=F(y/S);let a=1e9,b=1e9;for(let j=J-1;j<=J+1;j++)for(let i=I-1;i<=I+1;i++){const p=pt(i,j),d=Math.hypot(x-p[0],(y-p[1])*1.25);if(d<a){b=a;a=d;}else if(d<b)b=d;}if(b-a<1.5)m[y*W+x]=1;}return m;};})();
