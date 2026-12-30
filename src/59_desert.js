// The Desert: floor id 5, third stop of the run. The sun feeds resonance, the shade lets it go, and the shade walks.
// thermalExposure is stepped here and read by stepRes; on the other floors it stays at 0. Sandstorms share the Summit's clock.
const HEAT={up:8,down:4,res:4,cap:.6};          // seconds to burn and to cool, resonance per second at full heat, share of the bar heat alone can reach
const SHADE={l:54,w:15,sq:.8,step:TAU/16,low:.72}; // what a cover casts; it turns by `step` on every exhale
const CAMEL={k:1.6};
const MIRAGE={life:4};
const onDesert=()=>!!run&&run.level===5,stormy=()=>onSummit()||onDesert();
const roofed=()=>rm.type==='rest'||rm.type==='shop';
function sunA(t=BR.t){const q=clamp((t-.5)*2,0,1);return(GS.bar+q*q*(3-2*q))*SHADE.step;}
const shadeL=()=>SHADE.l*(rm.type==='core'&&GS.bp>=3?SHADE.low:1);
const shadeAt=o=>[o.c*16+8-(o.dx||0)*16*(o.an||0),o.r*16+12-(o.dy||0)*16*(o.an||0)];
function inShade(x,y,a=sunA()){if(roofed())return true;const c=Math.cos(a),s=Math.sin(a),l=shadeL();
  return covers.some(o=>{const[bx,by]=shadeAt(o),dx=x-bx,dy=(y-by)/SHADE.sq,t=dx*c+dy*s;return t>-8&&t<l&&Math.abs(dy*c-dx*s)<SHADE.w;});}
function stepHeat(dt){const p=pl;if(GS.mir&&(GS.mir.t+=dt)>MIRAGE.life)GS.mir=null;
  if(!onDesert()){p.thermalExposure=0;p.sun=false;return;}
  p.sun=!inShade(p.x,p.y)&&!GS.over;p.thermalExposure=clamp(p.thermalExposure+dt*(p.sun?1/HEAT.up:-1/HEAT.down),0,1);
  if(!GS.heatSaid&&p.thermalExposure>.35&&!GS.banner){GS.heatSaid=true;banner(T('heat')[0],BM().hi,T('heat')[1]);}}
const sunK=()=>pl.sun?1-pl.thermalExposure*ballast():1; // how much of the fading survives the sun
function heatRes(p,dt){const cap=HEAT.cap*RM()*ballast();if(p.sun&&!GS.gaze&&p.res<cap)p.res=Math.min(cap,p.res+HEAT.res*p.thermalExposure*ballast()*dt);}

// ---- Floor -----------------------------------------------------------------------------------
function carveDesert(rm,r,put,sym){ // wide rooms, few covers: each one is a place to cool down
  if(rm.type==='core'){sym(8,4);return;}
  if(rm.type==='shop'){sym(6,4);return;}
  if(rm.type==='entry'||rm.type==='rest'||rm.type==='archive'){sym(r.int(5,8),r.int(4,5));return;}
  const k=r.int(0,4);if(k===0)sym(8,5);else if(k===1){sym(5,4);put(12,7);put(17,8);}else if(k===2){sym(r.int(5,7),4);sym(12,5);}else if(k===3){put(7,7);put(22,8);put(14,4);put(15,11);}else for(let i=0;i<6;i++)put(r.int(4,25),r.int(4,11));}
function desertFloor(rm,q,r,flat){const B=BIOMES[5];
  for(let i=0;i<(flat?7:13);i++){const w=r.int(60,150),X=r.int(16,460-w),Y=r.int(40,210),h=r.int(6,14);for(let k=0;k<h;k++){const v=R(w*Math.sqrt(1-((k-h/2)/(h/2+.5))**2));q(X+R((w-v)/2),Y+k,v,1,B.fl2);}} // long low dunes
  for(let i=0;i<(flat?16:34);i++){let X=r.int(20,400),Y=r.int(38,216);const n=r.int(4,11);for(let k=0;k<n&&X<456;k++){const w=r.int(4,8);q(X,Y,w,1,k%3?'#3D322C':'#6B5748');X+=w;Y=clamp(Y+r.int(-1,1),34,221);}} // wind ripples
  if(!flat){for(let i=0;i<60;i++)q(r.int(18,458),r.int(36,220),r.int(1,2),1,r()<.25?B.hi:r()<.5?'#7A6350':'#352B26');
    for(let i=0;i<2;i++){const X=r.int(50,400),Y=r.int(60,200);q(X,Y,13,1,P.S);for(let k=0;k<4;k++){q(X+2+k*3,Y-3,1,3,P.S);q(X+2+k*3,Y+1,1,2,P.G);}q(X-3,Y-1,3,3,P.S);q(X-2,Y,1,1,P.K);}}} // something that did not find shade
function desertWall(q,r){q(0,4,W,28,'#4A2A24');q(0,4,W,28,dith('#5A2C1E',8));const sx=r.int(70,400);for(let k=-8;k<=8;k++){const v=F(Math.sqrt(72-k*k)||0);q(sx-v,15+k,v*2,1,'#F0A04B');}
  for(const[c,h0,w0]of[['#6E3A29',12,70],['#7F4A34',7,46]])for(let i=-30;i<W;i+=r.int(38,w0)){const w=r.int(60,110),h=r.int(h0-3,h0+3);for(let k=0;k<h;k++){const v=R(w/2*Math.sqrt(k/h));q(i+w/2-v,31-h+k,v*2,1,k<1?'#C98A56':c);if(k)q(i+w/2+R(v*.25),31-h+k,R(v*.75),1,'#5A2C1E');}}}
function quadFill(a,col){let y0=1e9,y1=-1e9;for(const p of a){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}g.fillStyle=col;
  for(let y=Math.max(32,Math.ceil(y0));y<=Math.min(223,y1);y++){let l=1e9,h=-1e9;for(let i=0;i<4;i++){const p=a[i],q=a[(i+1)&3];if((p[1]<=y)===(q[1]<=y))continue;const x=p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]);l=Math.min(l,x);h=Math.max(h,x);}l=Math.max(16,R(l));h=Math.min(464,R(h));if(h>l)g.fillRect(l,y,h-l,1);}}
function shadeQuad(o,a){const[bx,by]=shadeAt(o),c=Math.cos(a),s=Math.sin(a),l=shadeL();return[[-8,-SHADE.w],[l,-SHADE.w],[l,SHADE.w],[-8,SHADE.w]].map(([t,u])=>[bx+t*c-u*s,by+(t*s+u*c)*SHADE.sq]);}
function quadLine(q,col,on,off,ph){for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)&3];pxLine(clamp(a[0],16,463),clamp(a[1],32,223),clamp(b[0],16,463),clamp(b[1],32,223),col,on,off,ph);}}
function drawShade(){if(!onDesert())return;if(roofed()){if(rm.type==='shop')dRect(80,48,320,160,P.K,4);else dRect(16,32,448,192,P.K,6);return;}
  const a=sunA(),q=covers.map(o=>shadeQuad(o,a));for(const s of q)quadLine(s,'#2A1712');for(const s of q)quadFill(s,dith(P.K,10));
  if(BR.t>.28&&BR.t<.62)for(const o of covers)quadLine(shadeQuad(o,sunA(1)),'#C98A56',2,3,0);} // where it is about to go

// ---- Sprites ---------------------------------------------------------------------------------
{const L=BIOMES[5].lo,Hh=BIOMES[5].hi,S1='#C9A37A',S2='#9A7654',S3='#6B4C38',Bk='#2E1E1A';
SP.spider=[0,1,2].map(f=>mk(24,14,p=>{const u=f===2?-2:0;p(8,4,9,7,Bk);p(10,3,5,1,S3);p(9,5,7,2,S3);p(11,4,3,2,Hh);p(9,9,2,1,Hh);p(14,9,2,1,Hh);
  for(const s of[0,1]){const X=x=>s?23-x:x;for(let k=0;k<3;k++){const y=4+k*2+(f===1&&k%2?1:0);p(X(6),y,2,1,S3);p(X(5),y-1+(f===2?2:0),1,2,S3);p(X(3),y-2-u,2,1,S3);p(X(2),y-1-u,1,5-k,S3);}}}));
SP.scorpion=[0,1].map(f=>mk(28,24,p=>{p(9,13,12,8,L);p(10,12,10,2,'#C2623F');p(9,16,12,1,Bk);p(9,19,12,1,Bk);p(11,21,8,1,S3);p(3,12,5,5,'#C2623F');p(20,12,5,5,'#C2623F');p(1,10,3,4,L);p(6,10,2,3,L);p(24,10,3,4,L);p(20,10,2,3,L);
  p(6,18,3,1,S3);p(5,19,1,3,S3);p(21,18,3,1,S3);p(24,19,1,3,S3);p(13,f?6:4,4,f?6:8,L);p(12,f?3:1,4,4,'#C2623F');p(10,f?1:0,4,3,f?P.W:Hh);p(9,f?2:2,2,3,f?P.W:Hh);p(12,14,1,2,P.W);p(17,14,1,2,P.W);}));
SP.snake=[0,1].map(f=>mk(20,22,p=>{p(2,17,16,4,S2);p(4,14,12,4,S1);p(5,16,10,1,S3);p(2,19,16,1,S3);p(f?9:8,5,4,10,S1);p(f?11:10,6,1,8,S3);p(6,1,9,5,S1);p(6,1,9,1,'#E2C799');p(4,3,3,3,S1);p(6,3,1,1,P.K);p(2,f?5:4,2,1,'#C53030');for(let i=0;i<3;i++)p(4+i*5,18,2,1,Hh);}));
SP.camel=[0,1,2].map(f=>mk(44,34,p=>{ // facing right; 2 is lying down
  const y=f===2?9:0;p(8,10+y,20,9,S2);p(8,10+y,20,3,S1);p(13,5+y,10,6,S1);p(15,3+y,6,3,S1);p(13,9+y,10,3,L);p(14,11+y,8,5,L);p(14,12+y,8,1,Hh);p(26,12+y,5,5,S2);p(29,6+y,4,9,S1);p(31,3+y,7,5,S1);p(37,5+y,3,3,S2);p(31,1+y,2,3,S2);p(35,4+y,1,1,P.K);p(6,11+y,2,7,S3);
  if(f<2){p(9,19,3,13,S3);p(14,19,3,12-f*2,S2);p(22,19,3,12-(1-f)*2,S2);p(26,19,3,13,S3);p(8,31,5,2,Bk);p(25,31,5,2,Bk);}else{p(8,28,9,4,S3);p(21,28,9,4,S3);}}));
SP.nomad=seated({robe:'#A8794F',hi:S1,dk:S3,skin:'#8A5E44',skinS:S3,extra:(p,y)=>{p(12,1+y,12,3,S1);p(11,2+y,2,11,S1);p(23,2+y,2,11,S2);p(12,0+y,12,2,'#E2C799');p(13,9+y,10,5,S1);p(13,11+y,10,1,S3);p(14,14+y,8,1,L);p(16,15+y,4,4,L);p(17,16+y,2,2,Hh);p(1,27,10,2,S1);p(25,27,9,2,S1);p(5,25,5,2,S1);p(27,25,4,2,S1);}}); // the dunes have reached the lap
SP.cover[5]=[ // wind-cut rock, broken column, standing slab
  mk(20,36,p=>{p(4,6,12,30,S3);p(2,20,16,16,S3);p(5,0,9,8,S2);p(3,8,7,12,S2);p(3,21,8,12,S2);p(5,0,9,1,S1);p(3,8,2,10,S1);p(3,21,2,9,S1);p(6,14,9,1,Bk);p(4,26,12,1,Bk);p(12,16,2,8,Bk);p(0,34,20,2,'#7A6350');}),
  mk(18,34,p=>{p(3,4,12,28,S2);p(3,4,3,28,S1);p(8,5,1,26,S3);p(12,5,3,27,S3);p(4,1,8,4,S2);p(4,1,5,1,S1);p(1,29,16,4,S2);p(1,29,16,1,S1);p(3,14,12,1,Bk);p(3,23,12,1,Bk);p(0,32,18,2,'#7A6350');}),
  mk(20,32,p=>{p(2,3,16,29,S3);p(2,3,13,27,S2);p(4,0,11,4,S2);p(4,0,11,1,S1);p(2,3,2,24,S1);p(6,9,6,1,Bk);p(6,12,4,1,Bk);p(6,15,7,1,Bk);p(13,5,1,20,S3);p(0,30,20,2,'#7A6350');})];
ic('mirage',p=>{p(5,1,4,4,P.W);p(4,5,6,5,P.W);p(4,10,2,3,P.W);p(8,10,2,3,P.W);p(1,3,1,8,Hh);p(12,3,1,8,Hh);p(3,2,1,3,L);p(10,2,1,3,L);p(6,2,1,2,P.K);p(6,7,2,1,Hh);});}

// ---- Enemies: they wait under the sand -------------------------------------------------------
Object.assign(ED,{spider:{hp:3,r:8,ch:6,hw:5,hh:3,res:.5},scorpion:{hp:9,r:9,ch:9,stat:1,res:1},snake:{hp:6,r:8,ch:9,hw:5,hh:3,res:1}});
const RISE=.8,CLAWS=.95; // seconds of moving sand before anything comes out; half angle covered by the claws
function settleSand(e){e.under=false;if(e.type==='spider'){e.fly=0;e.z=0;}} // stopped by the agent: out in the open
const clawed=(e,b)=>e.type==='scorpion'&&!(e.stun>0)&&Math.cos(Math.atan2(-b.vy,-b.vx)-e.a)>Math.cos(CLAWS);
function updateSand(e,dt,p,d,a,dx,dy){const[fx,fy]=e.stat?[0,0]:flowDir(e);
  if(e.type==='spider'){ // marks a point, leaps on it: that point, not you
    if(e.st===0){e.fly=0;e.z=0;if(d>60)moveE(e,fx*64*dt,fy*64*dt);else moveE(e,(-dy/d*50*e.sp-dx/d*20)*dt,(dx/d*50*e.sp-dy/d*20)*dt)&&(e.sp*=-1);e.cool-=dt;if(e.cool<=0&&d<130){e.st=1;e.n=0;AU.play('warn');}return 8;}
    if(e.st===1){e.n+=dt;if(e.n<.3){e.tx=clamp(p.x,26,454);e.ty=clamp(p.y,46,216);}if(e.n>.45){e.st=2;e.n=0;e.sx=e.x;e.sy=e.y;e.fly=1;AU.play('dash');}return 0;}
    if(e.st===2){e.n+=dt;const q=Math.min(1,e.n/.42);e.x=lerp(e.sx,e.tx,q);e.y=lerp(e.sy,e.ty,q);e.z=Math.sin(q*Math.PI)*20;if(q>=1){e.st=3;e.n=.75;e.fly=0;e.z=0;AU.play('step');spark(e.x,e.y,7,['#C9A37A',P.G],60,.3);if(dist(e.x,e.y,pl.x,pl.y)<14)hurt('contact');}return 0;}
    e.n-=dt;if(e.n<=0){e.st=0;e.cool=rnd(.5,1.1);e.sp*=rnd()<.5?1:-1;}return 0;}
  if(e.type==='scorpion'){ // holds its ground: a straight sting, and claws in front
    if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.04;e.burst--;shoot(e,e.a,235,{k:'slug',m:12});}}
    else{if(!(warning(e)&&(!synced()||toPeak()>-.36)))e.a+=clamp(((a-e.a+Math.PI*3)%TAU)-Math.PI,-1.5*dt,1.5*dt);if(trigger(e,dt,2.4)){e.burst=GS.phase>=3?6:5;e.bt=0;AU.play('sting');}}
    return 11;}
  // snake: out for a moment, then under again; the trail tells where
  if(e.st===0){e.under=false;if(e.n===0)e.shot=0;e.n+=dt;if(!e.shot&&e.n>.4){e.shot=1;const n=GS.phase>=2||rm.zone>=2?2:1;for(let i=-n;i<=n;i++)shoot(e,a+i*.24,104);AU.play('espit');}if(e.n>1.7){e.st=1;e.n=0;AU.play('sand');spark(e.x,e.y,8,['#C9A37A','#6B4C38'],50,.4);}return 9;}
  e.under=true;e.n+=dt;
  if(e.st===1){if(d<52)moveE(e,-dx/d*84*dt,-dy/d*84*dt);else moveE(e,fx*84*dt,fy*84*dt);e.trT=(e.trT||0)-dt;if(e.trT<=0){e.trT=.07;(e.tr=e.tr||[]).push([e.x,e.y]);if(e.tr.length>9)e.tr.shift();}
    if(e.n>.9&&d>50&&(d<110||e.n>3.5)){e.st=4;e.n=0;AU.play('sand');}}
  else if(e.n>RISE){if(dist(e.x,e.y,pl.x,pl.y)<30){e.st=1;e.n=.4;}else{e.st=0;e.n=0;e.tr=[];spark(e.x,e.y,10,['#C9A37A',P.K],70,.4);}}
  return 0;}
function churn(x,y,q){dDisc(x,y,6+q*6,'#6B5748',7,(6+q*6)*.5);for(let i=0;i<7;i++){const a=i/7*TAU+GS.t*5,l=4+q*8;g.fillStyle=i&1?'#C9A37A':P.K;g.fillRect(R(x+Math.cos(a)*l),R(y+Math.sin(a)*l*.5-((GS.t*30+i*5)%6)*q),2,1);}pxRing(x,y,13,BM().hi,3,7);}
function drawSand(e,B,w){const x=R(e.x),y=e.y;if(e.under){if(e.st===4)churn(x,y,Math.min(1,e.n/RISE));else{dDisc(x,y-1,8,'#7A6350',14,4);g.fillStyle='#C9A37A';g.fillRect(x-5,R(y)-4,9,1);}return;}
  const warn=!e.stun&&e.type==='scorpion'&&warning(e),hot=w||(warn&&F(GS.t*16)%2?P.W:null);
  if(e.type==='spider')dS(SP.spider[e.st===2?2:e.st===0?F(e.t*10)%2:0],x+(e.st===1?F(GS.t*30)%2:0),y+1-(e.z||0),false,w||(e.st===1&&F(GS.t*16)%2?B.hi:null));
  else if(e.type==='scorpion')dS(SP.scorpion[warn||e.burst>0?1:0],x,y+1,Math.cos(e.a)>0,hot);
  else dS(SP.snake[F(e.t*4)%2],x,y+1,e.face>0,w||(!e.shot&&F(GS.t*16)%2?B.hi:null));}
function drawTrails(){if(!onDesert())return;for(const e of ents)if(e.under&&e.tr)e.tr.forEach(([x,y],i)=>{dDisc(x,y,3+i*.4,i%2?'#7A6350':'#352B26',10,2);});}
function drawSandCues(){if(!onDesert())return;for(const e of ents){if(e.dead||e.stun>0)continue;
    if(e.type==='spider'&&(e.st===1||e.st===2)&&e.tx!==undefined){const q=e.st===2?1-e.n/.42:1;pxRing(e.tx,e.ty,6+q*7,P.K,1,(6+q*7)*.6);pxRing(e.tx,e.ty,5+q*7,BM().hi,e.n>.3||e.st===2?1:2,(5+q*7)*.6);}
    if(e.type==='scorpion'&&(warning(e)||e.burst>0)){const c=Math.cos(e.a),s=Math.sin(e.a);let l=14;while(l<420&&!solid(e.x+c*l,e.y-3+s*l))l+=5;pxLine(e.x+c*14,e.y-8+s*14,e.x+c*l,e.y-8+s*l,P.K,4,3,-GS.t*40);pxLine(e.x+c*14,e.y-9+s*14,e.x+c*l,e.y-9+s*l,BM().hi,4,3,-GS.t*40);}
    if(e.type==='scorpion'){for(const o of[-CLAWS,CLAWS])pxLine(e.x+Math.cos(e.a+o)*13,e.y-6+Math.sin(e.a+o)*11,e.x+Math.cos(e.a+o)*18,e.y-6+Math.sin(e.a+o)*15,P.S);}}
  const p=pl;if(p.sun&&p.thermalExposure>.3&&!GS.deadT){const n=p.thermalExposure>.75?3:p.thermalExposure>.5?2:1;for(let i=0;i<n;i++){const q=(GS.t*.9+i/n)%1;g.fillStyle=q<.6?BM().hi:'#C98A56';g.fillRect(R(p.x-5+i*5+Math.sin(GS.t*7+i)*1.5),R(p.y-25-q*9),1,3);}}}

// ---- Camel: only where nothing is trying to kill you ------------------------------------------
function placeCamel(from){const keep=GS.mounted;GS.mounted=false;GS.camel=null;if(!onDesert()||roofed()||rm.type==='core')return;
  const D=from&&DOOR[from];let x=196,y=150,bx,by;if(D){x=D.x-D.dx*34+(D.dy?42:0);y=D.y-D.dy*(from==='n'?34:26)+(D.dx?40:0);}bx=x;by=y;
  for(let i=0;i<120&&bodyHit(bx,by-3,12,6);i++){const a=i*2.4,q=4+i*1.1;bx=clamp(x+Math.cos(a)*q,36,444);by=clamp(y+Math.sin(a)*q,60,212);}
  GS.camel={x:bx,y:by,fl:bx>240};if(keep&&rm.cleared)GS.mounted=true;}
function stepCamel(){const c=GS.camel;if(!c||GS.fight||GS.over)return;const p=pl;
  if(GS.mounted){c.x=p.x;c.y=p.y;if(Math.abs(p.vx)>8)c.fl=p.vx<0;if(!GS.near&&inp.hit('use')||inp.hit('still')){if(inp.hit('use'))inp.clear();GS.mounted=false;c.x=clamp(p.x+(p.x>400?-20:20),36,444);AU.play('step');}}
  else if(!GS.near&&!p.still&&dist(c.x,c.y,p.x,p.y)<26){GS.near={k:'camel',x:c.x,y:c.y-6};if(inp.hit('use')){inp.clear();GS.mounted=true;AU.play('camel');float(T('rideOff'),p.x,p.y-40,P.S);}}}
function drawCamel(x,y,fl,f){shadow(x,y,17);dS(SP.camel[f],x,y+2,fl);}
function drawRider(p){const m=p.moving?F(GS.t*7)%2:0,c=GS.camel;drawCamel(p.x,p.y,c.fl,m);dS(humC.agent[1][0],p.x+(c.fl?4:-4),p.y-15-m,c.fl);}

// ---- The power: a mirage ----------------------------------------------------------------------
const tgt=()=>GS.mir||GS.lost||pl; // whoever aims, aims at this
function castMirage(){const p=pl;GS.mir={x:p.x,y:p.y,vx:0,vy:0,still:false,stillT:0,moving:false,dash:0,held:0,t:0,dir:p.dir,fl:p.fl};AU.play('mirage');spark(p.x,p.y-9,12,[P.W,'#F0A04B'],60,.4);}
function drawMirage(m){if(MIRAGE.life-m.t<.7&&F(GS.t*14)%2)return;const s=humC.agent[m.dir][F(m.t*3)%4];dS(sieve(s),m.x+Math.sin(GS.t*9),m.y+1,m.fl,'#F0A04B');pxRing(m.x,m.y,10+Math.sin(GS.t*6)*2,'#F0A04B',2,5);}

// ---- The Sitter of the Dunes ------------------------------------------------------------------
// 1: the shade turns, the arms of the pattern turn with it, and the shade itself opens. 2: a second wave between the arms; ambushes, two at a time at most. 3: storm, two rocks buried, short shade.
// the sand opens in the shade you are using, or in the nearest one
function shadeMouth(p){const a=sunA(1);let z=null,m=1e9;if(inShade(p.x,p.y))z=[p.x,p.y];else for(const o of covers){const[x,y]=shadeAt(o),X=x+Math.cos(a)*28,Y=y+Math.sin(a)*28*SHADE.sq,d=dist(X,Y,p.x,p.y);if(d<m){m=d;z=[X,Y];}}if(z)hz.push({sh:'c',x:clamp(z[0],32,448),y:clamp(z[1],48,214),r:23,t:0,warn:1.2,k:'sand'});}
function nomadStep(b,B,peak,start,A,S){const p=pl;
  if(peak){const n=[4,5,5][B-1],a0=sunA();for(let k=0;k<n;k++)for(let i=0;i<(B>1?3:4);i++)shoot(S,a0+k/n*TAU+i*.09,58+i*15,{m:20});if(B>=2&&b.n%2)for(let i=-1;i<=1;i++)shoot(S,A+i*.22,96,{m:20});AU.play('espit');}
  // the second wave fills the gaps of the first; a held breath has none
  if(B>=2&&!b.held&&b.w2!==b.n&&BR.t>=.72&&!(b.gate>0)&&!(b.stg>0)){b.w2=b.n;const n=5,a0=sunA();for(let k=0;k<n;k++)for(let i=0;i<2;i++)shoot(S,a0+(k+.5)/n*TAU+i*.09,66+i*15,{m:20});AU.play('espit');}
  if(start){if(b.n%2===0)shadeMouth(p);if(B===3&&!b.cl){b.cl=1;const out=covers.filter(o=>(o.c<15)===(o.r<8)).slice(0,2);for(const o of out){rm.sg[o.r*COLS+o.c]=0;spark(o.c*16+8,o.r*16+8,22,['#C9A37A','#6B4C38'],80,.7);}for(const o of out)covers.splice(covers.indexOf(o),1);AU.play('dull');shake(2);}
    if(b.n%2){const a=sunA(1);for(let i=-1;i<=1;i++)hz.push({sh:'c',x:clamp(p.x+Math.cos(a)*i*42,32,448),y:clamp(p.y+Math.sin(a)*i*34,48,214),r:20,t:0,warn:1.05+Math.abs(i)*.15,k:'sand'});}
    if(B>=2&&b.n%2===0&&ents.length+marks.length<2){const far=p.x<240?1:0;add(b.n%4?'spider':'snake',far?400:80,p.y<130?186:70);}}}
function sandSeat(x,y){for(let k=0;k<12;k++){const v=R(30*Math.sqrt((k+2)/13));g.fillStyle=k<2?'#C9A37A':k<6?'#9A7654':'#6B4C38';g.fillRect(x-v,y-5+k,v*2,1);}g.fillStyle='#5A2C1E';g.fillRect(x+4,y+1,20,1);g.fillRect(x-22,y+3,14,1);g.fillStyle='#C9A37A';g.fillRect(x-14,y,9,1);}
function drawDune(p,j){const x=R(p.x+j),y=R(p.y);for(let i=0;i<3;i++){const q=(GS.t*1.3+i/3)%1;g.fillStyle=i&1?'#F0A04B':'#C9A37A';g.fillRect(x+(p.fl?-5:4)+(i&1),R(y-7+q*7),1,1);}} // sand runs from the coat and never ends
