// The Seabed: floor id 6, fourth stop of the run. The water always pushes, and light runs out on the way down.
// depthFactor decides dark and fauna; torchActive is the player's one choice: see, and be seen. On the other floors both are neutral.
const CURR={room:18,core:28,low:16};            // px per second; the agent walks at 88
const TORCH={from:.35,half:.4,len:235,lose:1.5,flash:.9}; // band it works from, half angle of the cone, reach, seconds before they lose you, how often a muzzle flash gives you away
const DARK={mid:[128,9],abyss:[60,14],calm:[150,7]}; // [radius seen around the agent, dither beyond it]
const WHIRL={r:66,life:2.5,pull:84,eat:13};
const onDeep=()=>!!run&&run.level===6;
const depthFactor=()=>onDeep()&&!roofed()?rm.depth||0:0;
const canTorch=()=>depthFactor()>=TORCH.from;
const torchOn=()=>canTorch()&&pl.torchActive&&!GS.deadT;
const deepCore=()=>onDeep()&&rm.type==='core';
function darkGoal(){const d=depthFactor();if(d<TORCH.from)return null;if(rm.type==='core')return GS.over||GS.thr?DARK.calm:(GS.bp|0)>=3?DARK.abyss:DARK.calm;return d>=.7?DARK.abyss:DARK.mid;}
const pitch=()=>onDeep()&&!!GS.dk&&GS.dk[1]>11.5; // dark enough to hide in
// px per second. Rooms: one way each, seeded. Nucleus: the Sitter breathes the water, in and then out.
const wetPage=()=>!!GS.book&&GS.book.bi===6&&!GS.book.turn;
function currentAt(x,y){if(!onDeep()&&!wetPage()||roofed()||GS.over||GS.thr)return null;
  if(rm.type==='core'){const b=bosses[0];if(!b||b.dead)return null;const dx=x-b.x,dy=y-b.y,m=Math.hypot(dx,dy)||1,v=-Math.sin(BR.t*TAU)*(GS.bp>=3?CURR.low:CURR.core);return[dx/m*v,dy/m*v];}
  const D=DIRS[rm.flow||(rm.flow=RNG(rm.seed+'flow').pick(['n','s','e','w']))];return[D[0]*CURR.room,D[1]*CURR.room];}
function drift(p,dt){const c=currentAt(p.x,p.y),k=ballast()*dt;if(c&&p.dash<=0)moveE(p,c[0]*k,c[1]*k);} // never through a door: the way out is a choice
function stepDeep(dt){const p=pl;if(!onDeep()){GS.seen=GS.dk=null;return;}
  const can=canTorch();if(inp.hit('torch')){if(can){p.torchActive=!p.torchActive;AU.play(p.torchActive?'torch':'torchoff');}else AU.play('empty');}
  if(can&&!GS.torchSaid&&!GS.banner&&!GS.trans){GS.torchSaid=true;const q=T('torch');banner(q[0],BM().hi,q[1].replace('KEY',KEYN().torch));}
  const w=darkGoal()||[300,0],k=Math.min(1,dt*3);GS.dk=GS.dk?[lerp(GS.dk[0],w[0],k),lerp(GS.dk[1],w[1],k)]:w.slice();
  // what the creatures of the deep know: the light, or the last flash of the gun
  const s=GS.seen||(GS.seen={x:p.x,y:p.y,t:0});if(!pitch()||torchOn())s.t=0;else s.t+=dt;s.f=(s.f||0)-dt;const flash=p.gun>0&&s.f<=0;if(flash)s.f=TORCH.flash;if(s.t<TORCH.lose||flash){s.x=p.x;s.y=p.y;}}
const spot=()=>GS.mir||GS.lost||GS.seen||pl;
const inCone=(x,y)=>{if(!torchOn())return false;const dx=x-pl.x,dy=y-(pl.y-9),a=Math.atan2(pl.ay-(pl.y-9),pl.ax-pl.x);return Math.hypot(dx,dy)<TORCH.len&&Math.cos(Math.atan2(dy,dx)-a)>Math.cos(TORCH.half);};
const quadOf=(x,y)=>(x<240?0:1)+(y<128?0:2);
const lit=(x,y)=>!onDeep()||!GS.dk||dist(x,y,pl.x,pl.y)<GS.dk[0]&&GS.dq!==quadOf(x,y)||dist(x,y,pl.x,pl.y)<DARK.abyss[0]||inCone(x,y)||GS.dk[1]<10&&GS.dq!==quadOf(x,y);
const glows=e=>e.type==='angler'||e.type==='siphon'?!!(e.burst>0||warning(e)||(e.t+e.off*.8)%1.7<.85):true; // their own lamps come and go, and stay on when they are about to act

// ---- Floor -----------------------------------------------------------------------------------
function deepFloor(rm,q,r,flat){const B=BIOMES[6],d=rm.type==='core'?1:rm.depth||0;
  if(d<TORCH.from)for(let i=0;i<9;i++){let X=r.int(20,380),Y=r.int(44,204);for(let k=0;k<9&&X<452;k++){const w=r.int(6,12);q(X,Y,w,1,'#4C7383');X+=w;Y=clamp(Y+r.int(-3,3),36,220);}} // light through the surface
  for(let i=0;i<(flat?6:12);i++){const w=r.int(40,120),h=r.int(6,14),X=r.int(18,458-w),Y=r.int(38,206);for(let k=0;k<h;k++){const v=R(w*Math.sqrt(1-((k-h/2)/(h/2+.5))**2));q(X+R((w-v)/2),Y+k,v,1,B.fl2);}q(X+6,Y+h,w-12,1,'#1B262D');}
  for(let i=0;i<(flat?14:30);i++){let X=r.int(20,430),Y=r.int(38,218);for(let k=0;k<r.int(2,5);k++){q(X,Y,5,1,k&1?'#1B262D':'#4A5C66');X+=5;Y+=k&1?-1:1;}}
  if(!flat)for(let i=0;i<60;i++)q(r.int(18,458),r.int(36,220),r.int(1,2),1,r()<.2?'#A9BFC4':'#5C707A');
  for(let i=0,n=d<.7?7:3;i<n;i++){const X=r.int(24,450),Y=r.int(50,214);for(let k=0;k<3;k++){const h=r.int(4,9);q(X+k*3,Y-h,1,h,k&1?'#1F6B63':B.lo);q(X+k*3+(k&1?1:-1),Y-h,1,3,'#2C8A80');}} // weed
  if(d>=.7)for(let i=0;i<4;i++){const X=r.int(40,420),Y=r.int(50,204);q(X,Y,18,1,'#7C8D92');for(let k=0;k<6;k++)q(X+1+k*3,Y-3+Math.abs(k-2),1,7-Math.abs(k-2)*2,'#7C8D92');}} // ribs of something large
function deepWall(rm,q,r){const d=rm.depth||0;q(0,4,W,28,d<.35?'#1E5A78':d<.7?'#143C54':'#0D1F2C');if(d<.35)for(let i=0;i<14;i++){const X=r.int(0,470);q(X,4,r.int(2,6),r.int(8,20),'#2F7893');}
  for(const[c,h0,h1]of[['#16303F',12,20],['#22323B',6,14]])for(let i=-10;i<W;i+=r.int(14,30)){const w=r.int(24,52),h=r.int(h0,h1);for(let k=0;k<h;k++){const v=R(w/2*Math.sqrt((k+1)/h));q(i+w/2-v,32-h+k,v*2,1,k<1?'#4A6572':c);}}
  if(d>=.35&&d<.9){const X=r.int(60,360);q(X,14,62,18,'#2B2523');q(X,14,62,2,'#5A4438');for(let k=0;k<5;k++){q(X+6+k*11,20,4,4,P.K);q(X+6+k*11,20,4,1,'#5A4438');}q(X+28,4,3,12,'#3A2F2A');}} // a hull that never made port

// ---- Sprites ---------------------------------------------------------------------------------
{const L=BIOMES[6].lo,Hh=BIOMES[6].hi,M='#2E7F93',Dk='#0B2233',Br='#B0703C',BrH='#E0A468',BrD='#6B4126',Bo='#A9BFC4';
SP.fish=[0,1].map(f=>mk(13,8,p=>{p(3,1,7,5,Bo);p(4,1,5,1,P.W);p(4,5,5,1,M);p(9,2,2,3,Bo);p(10,3,1,1,P.K);p(0,f?0:1,2,3,M);p(0,f?4:3,2,3,M);p(2,2,1,3,M);p(5,3,3,1,Hh);}));
SP.jelly=[0,1].map(f=>mk(18,22,p=>{const w=f?1:0;p(3-w,3+w,12+w*2,7-w,M);p(5,1+w,8,2,M);p(5,2+w,5,1,Hh);p(4-w,4+w,2,4,Hh);p(7,5+w,4,3,Hh);p(8,6+w,2,1,P.W);for(let i=0;i<4;i++){p(4+i*3,10,1,6+(i+f&1)*4,i&1?Hh:M);p(4+i*3+(f?1:-1),14,1,3,M);}}));
SP.pike=[0,1,2].map(f=>mk(32,14,p=>{p(6,4,18,6,'#3F6272');p(8,3,13,1,'#5F8797');p(6,9,18,1,Bo);p(23,5,7,3,'#3F6272');p(25,f===2?9:8,6,f===2?2:1,Bo);if(f===2)for(let i=0;i<3;i++)p(25+i*2,7,1,2,P.W);p(23,5,1,1,Hh);p(24,5,1,1,P.K);p(0,f&1?0:2,3,4,L);p(0,f&1?8:7,3,4,L);p(3,5,3,4,'#3F6272');p(13,0,5,3,L);p(14,10,4,2,L);for(let i=0;i<4;i++)p(9+i*4,5,1,2,L);}));
SP.angler=[0,1].map(f=>mk(26,20,p=>{p(5,5,15,11,Dk);p(7,3,11,3,'#16364A');p(5,7,2,7,'#16364A');p(0,f?6:4,5,4,'#16364A');p(0,f?12:11,5,4,Dk);p(16,f?11:10,9,2,P.K);p(17,f?13:12,8,3,Dk);for(let i=0;i<4;i++){p(17+i*2,9,1,3,P.W);p(18+i*2,f?12:11,1,2,Bo);}p(15,7,2,2,Hh);p(15,7,1,1,P.W);p(9,14,6,3,'#16364A');}));
SP.siphon=mk(16,18,p=>{p(3,2,10,12,'#16364A');p(5,0,6,2,M);p(5,4,6,7,M);p(6,5,4,4,Hh);p(7,6,2,2,P.W);p(1,6,2,6,Dk);p(13,6,2,6,Dk);p(4,14,2,4,M);p(8,14,1,4,Hh);p(10,14,2,4,M);});
SP.diver=seated({robe:'#1F4C63',hi:'#4F8BA0',dk:Dk,skin:Br,skinS:BrD,extra:(p,y)=>{p(12,1+y,12,12,Br);p(13,0+y,10,1,BrH);p(11,3+y,1,8,BrD);p(24,3+y,1,8,BrD);p(12,1+y,1,9,BrH);p(14,3+y,8,7,P.K);p(15,4+y,6,5,Dk);p(16,5+y,1,1,Hh);p(19,5+y,1,1,Hh);p(15,8+y,2,1,M);p(14,3+y,8,1,BrH);
  p(10,12+y,16,2,Br);p(10,12+y,16,1,BrH);p(12,13+y,1,1,P.K);p(23,13+y,1,1,P.K);p(10,2+y,2,3,M);p(23,0+y,3,2,'#1F6B63');p(25,2+y,1,6,'#1F6B63');p(8,15+y,2,3,Bo);p(27,17+y,2,3,Bo);p(3,25,5,2,'#1F6B63');p(24,26,7,2,'#1F6B63');p(6,28,3,2,Bo);p(16,16+y,4,3,Hh);p(17,17+y,2,1,P.W);}}); // the lead boots are off: nobody means to walk back
SP.cover[6]=[ // fan coral, barnacled rock, crate from the wreck
  mk(20,28,p=>{p(8,18,4,10,'#8A3F4A');for(const[x,h]of[[1,12],[4,17],[8,20],[12,18],[16,13]]){p(x,22-h,3,h,'#B5545F');p(x,22-h,1,h,'#DB8A86');p(x,21-h,3,1,'#F0B8AC');}p(1,19,18,3,'#8A3F4A');p(0,26,20,2,'#5C707A');}),
  mk(20,24,p=>{p(1,8,18,15,'#33434C');p(4,3,12,6,'#33434C');p(4,3,11,1,'#6F8790');p(1,8,3,11,'#4C616C');p(12,11,6,11,'#1F2A31');for(const[x,y]of[[5,7],[9,12],[6,16],[13,8],[3,12]]){p(x,y,3,2,Bo);p(x+1,y,1,1,P.K);}p(0,22,20,2,'#5C707A');}),
  mk(18,22,p=>{p(1,3,16,18,'#5A4438');p(1,3,16,2,'#8C6B54');p(1,10,16,1,P.K);p(1,16,16,1,P.K);p(3,3,2,18,'#3A2F2A');p(13,3,2,18,'#3A2F2A');p(1,5,1,14,'#8C6B54');p(6,0,4,3,'#1F6B63');p(9,1,2,5,'#2C8A80');p(11,13,3,2,Bo);p(0,20,18,2,'#5C707A');})];
ic('whirl',p=>{p(3,1,8,2,Hh);p(1,3,2,7,Hh);p(3,11,7,2,Hh);p(11,4,2,6,M);p(5,4,5,2,M);p(4,6,2,3,M);p(6,8,4,2,Hh);p(7,6,2,2,P.W);});}

// ---- Fauna: what lives here changes with the band ---------------------------------------------
Object.assign(ED,{fish:{hp:2,r:6,ch:7,fly:1,al:5,res:.25},jelly:{hp:5,r:8,ch:12,fly:1,al:8,res:1},pike:{hp:7,r:10,ch:7,hw:7,hh:4,res:1},angler:{hp:9,r:10,ch:11,fly:1,al:6,res:1.5},siphon:{hp:8,r:8,ch:11,fly:1,al:6,stat:1,res:1}});
function updateDeep(e,dt,p,d,a,dx,dy){
  if(e.type==='fish'){ // a shoal circles; when one turns in, the others follow
    if(e.st===0){const w=e.t*1.1*e.sp+e.off*2+e.a,X=clamp(p.x+Math.cos(w)*88,28,452)-e.x,Y=clamp(p.y+Math.sin(w)*60,50,216)-e.y,m=Math.hypot(X,Y)||1,v=Math.min(96,m*3);e.vx=lerp(e.vx,X/m*v,dt*4);e.vy=lerp(e.vy,Y/m*v,dt*4);moveE(e,e.vx*dt,e.vy*dt);e.cool-=dt;
      if(e.cool<=0&&d<170){e.st=1;e.n=0;AU.play('warn');let i=0;for(const q of ents)if(q!==e&&q.type==='fish'&&q.st===0)q.cool=Math.min(q.cool,.14*++i);}}
    else if(e.st===1){e.n+=dt;if(e.n<.32)e.a=Math.atan2(p.y-e.y,p.x-e.x);if(e.n>.48){e.st=2;e.n=0;AU.play('dash');}return 0;}
    else if(e.st===2){e.n+=dt;moveE(e,Math.cos(e.a)*225*dt,Math.sin(e.a)*225*dt);if(e.n>.62){e.st=0;e.vx=Math.cos(e.a)*90;e.vy=Math.sin(e.a)*90;e.cool=rnd(1.9,2.8);}}
    return 7;}
  if(e.type==='jelly'){const c=currentAt(e.x,e.y)||[0,0],k=d>64?18+34*Math.max(0,Math.sin(e.t*3)):0;moveE(e,(dx/d*k+c[0]*.6)*dt,(dy/d*k+c[1]*.6)*dt);
    if(trigger(e,dt,2.9)){const n=GS.phase>=2||rm.zone>=1?8:6,o=rnd(TAU);for(let i=0;i<n;i++)shoot(e,o+i/n*TAU,58,{k:'bub',r:4});AU.play('bubble');}return 9;}
  if(e.type==='pike'){const[fx,fy]=flowDir(e); // one long line, broken by any cover
    if(e.st===0){if(d>130)moveE(e,fx*78*dt,fy*78*dt);else moveE(e,(-dy/d*70*e.sp-dx/d*16)*dt,(dx/d*70*e.sp-dy/d*16)*dt)&&(e.sp*=-1);e.cool-=dt;if(e.cool<=0&&d<210&&los(e.x,e.y-3,p.x,p.y-3)){e.st=1;e.n=0;AU.play('warn');}}
    else if(e.st===1){e.n+=dt;if(e.n<.4)e.a=Math.atan2(p.y-e.y,p.x-e.x);if(e.n>.6){e.st=2;e.n=0;AU.play('dash');}}
    else if(e.st===2){e.n+=dt;const h=moveE(e,Math.cos(e.a)*285*dt,Math.sin(e.a)*285*dt);if(h||e.n>.95){e.st=3;e.n=h?1.1:.6;if(h){shake(1);AU.play('stamp');}}return 12;}
    else{e.n-=dt;if(e.n<=0){e.st=0;e.cool=rnd(.8,1.5);e.sp*=rnd()<.5?1:-1;}}
    return 0;}
  // the two from the bottom aim at what they know, not at you
  const s=spot(),sx=s.x-e.x,sy=s.y-9-(e.y-e.ch),sd=Math.hypot(sx,sy)||1,sa=Math.atan2(sy,sx),hold=warning(e)&&(!synced()||toPeak()>-.3);e.face=sx>0?1:-1;
  if(e.type==='angler'){const k=sd>96?1:sd<60?-.7:0;moveE(e,(sx/sd*36*k-sy/sd*20*e.sp)*dt,(sy/sd*36*k+sx/sd*20*e.sp)*dt);if(e.x<30||e.x>450||e.y<52||e.y>214)e.sp*=-1;if(!hold)e.a=sa;
    if(trigger(e,dt,2.6)){const n=GS.phase>=3?2:1;for(let i=-n;i<=n;i++)shoot(e,e.a+i*.22,108,{k:'bub',r:4});AU.play('bubble');}return 11;}
  if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.09;e.burst--;shoot(e,e.a,165,{k:'slug',m:10});AU.play('espit');}}
  else{if(!hold)e.a=sa;if(trigger(e,dt,2.8)){e.burst=GS.phase>=2?5:4;e.bt=0;}}
  return 10;}
const chainAt=(e,i)=>[e.x-Math.cos(e.a)*(6+i*7)+Math.sin(e.t*2+i)*3,e.y-e.ch-e.al*.3-Math.sin(e.a)*(6+i*7)*.6+Math.cos(e.t*2.3+i)*3];
const lureAt=e=>[e.x+e.face*13,e.y-e.ch-14+Math.sin(e.t*3)*2];
function drawDeep(e,B,w){const x=R(e.x),y=e.y,slow=e.type==='angler'||e.type==='siphon'||e.type==='jelly',hot=w||(slow&&!e.stun&&warning(e)&&F(GS.t*16)%2?P.W:null);
  if(e.type==='fish')dC(SP.fish[F(e.t*10)%2],x+(e.st===1?F(GS.t*30)%2:0),y-9+Math.sin(e.t*4)*1.5,e.st?Math.cos(e.a)<0:e.vx<0,w||(e.st===1&&F(GS.t*16)%2?B.hi:null));
  else if(e.type==='jelly')dC(SP.jelly[Math.sin(e.t*3)>0?1:0],x,y-14+Math.sin(e.t*1.7)*2,false,hot);
  else if(e.type==='pike')dS(SP.pike[e.st===2?2:F(e.t*7)%2],x+(e.st===1?F(GS.t*30)%2:0),y,e.st===1||e.st===2?Math.cos(e.a)<0:e.face<0,w||(e.st===1&&F(GS.t*16)%2?B.hi:null));
  else if(e.type==='angler')dC(SP.angler[e.burst>0||warning(e)||F(e.t*2)%2?1:0],x,y-12+Math.sin(e.t*2)*2,e.face<0,hot);
  else{for(let i=6;i>=1;i--){const[X,Y]=chainAt(e,i);g.fillStyle=P.K;g.fillRect(R(X)-3,R(Y)-3,6,6);g.fillStyle=i&1?'#2E7F93':'#16364A';g.fillRect(R(X)-2,R(Y)-2,4,4);}dC(SP.siphon,x,y-12,false,hot);}}

// ---- Dark, torch, lamps ----------------------------------------------------------------------
const DKC=newC(W,RH),DKX=DKC.getContext('2d');
function dkDisc(cx,cy,r,l){const x=DKX,n=Math.ceil(r);for(let y=Math.max(0,cy-n);y<Math.min(RH,cy+n);y++){const d=y-cy,w=F(Math.sqrt(Math.max(0,r*r-d*d)));if(!w)continue;x.clearRect(cx-w,y,w*2,1);if(l>0){x.fillStyle=dith(P.K,l);x.fillRect(cx-w,y,w*2,1);}}}
function dkCone(cx,cy,a,h,len,l){const q=[[cx,cy]];for(let i=-4;i<=4;i++)q.push([cx+Math.cos(a+h*i/4)*len,cy+Math.sin(a+h*i/4)*len]);const x=DKX,n=q.length;
  for(let y=0;y<RH;y++){let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const p=q[i],s=q[(i+1)%n];if((p[1]<=y)===(s[1]<=y))continue;const X=p[0]+(y-p[1])/(s[1]-p[1])*(s[0]-p[0]);lo=Math.min(lo,X);hi=Math.max(hi,X);}lo=Math.max(0,R(lo));hi=Math.min(W,R(hi));if(hi<=lo)continue;x.clearRect(lo,y,hi-lo,1);if(l>0){x.fillStyle=dith(P.K,l);x.fillRect(lo,y,hi-lo,1);}}}
function drawDark(B){if(!onDeep()||!GS.dk||GS.dk[1]<1)return;const p=pl,[r,l]=GS.dk,x=DKX,cx=R(p.x),cy=R(p.y-9),fl=p.gun>0?9:0;
  x.clearRect(0,0,W,RH);x.fillStyle=dith(P.K,l);x.fillRect(0,0,W,RH);dkDisc(cx,cy,r+26,l*.55);dkDisc(cx,cy,r,0);
  const Q=GS.dq,al=GS.dqN;for(const[q,k]of[[Q,14],[al,F(GS.t*12)%2?6:0]])if(q!==undefined&&q!==null&&k){const X=q&1?240:0,Y=q&2?128:0;x.clearRect(X,Y,240,q&2?112:128);x.fillStyle=dith(P.K,k);x.fillRect(X,Y,240,q&2?112:128);}
  if(Q!==undefined&&Q!==null){dkDisc(cx,cy,DARK.abyss[0],0);const b=bosses[0];if(b&&!b.dead)dkDisc(R(b.x),R(b.y-12),34,0);}
  if(fl)dkDisc(cx,cy,Math.min(r,DARK.abyss[0])+fl,0);
  if(torchOn()){const a=Math.atan2(p.ay-cy,p.ax-p.x);dkCone(cx,cy,a,TORCH.half+.13,TORCH.len+14,Math.min(6,l*.5));dkCone(cx,cy,a,TORCH.half,TORCH.len,0);}
  g.drawImage(DKC,0,0);
  // what must stay readable is drawn again on top: marks, telegraphs, ways out, lamps
  for(const h of hz)if(!h.done&&(h.sh==='c'||h.sh==='r'))drawHz(h,B);
  for(const m of marks){const q=m.t/m.d;pxRing(m.x,m.y,14*(1-q)+3,B.hi,2,(14*(1-q)+3)*.6);}
  if(doorsOpen())drawDoors(B);
  for(const q of picks)if(q.k!=='orb'&&q.k!=='coin'&&!lit(q.x,q.y)&&F(GS.t*3+q.x)%3){g.fillStyle=P.W;g.fillRect(R(q.x),R(q.y)-9,1,5);g.fillRect(R(q.x)-2,R(q.y)-7,5,1);}
  for(const b of bosses)if(!b.dead&&!b.gone){farCue(b);pxRing(b.x,b.y-13,bOpen(b)?26+openK(b)*16:38,bOpen(b)?B.hi:P.S,bOpen(b)?3:2);if(!lit(b.x,b.y)){g.fillStyle=B.hi;g.fillRect(R(b.x)-2,R(b.y)-16,1,2);g.fillRect(R(b.x)+1,R(b.y)-16,1,2);}}
  for(const e of ents){if(e.type==='angler'||e.type==='siphon'||lit(e.x,e.y-e.ch))continue;const X=R(e.x),Y=R(e.y-e.ch-e.al*.3);g.fillStyle=e.st===1&&F(GS.t*16)%2?P.W:B.hi;g.fillRect(X-3,Y,2,1);g.fillRect(X+1,Y,2,1);}}
function lamp(x,y,r,hot){dDisc(x,y,r+3,'#4FD1C5',hot?6:3);g.fillStyle=hot?P.W:'#4FD1C5';g.fillRect(R(x)-1,R(y)-1,hot?3:2,hot?3:2);}
function drawDeepCues(){if(!onDeep())return;const s=GS.seen;
  for(const e of ents){if(e.dead)continue;const st=e.stun>0,B=BM();
    if(!st&&(e.type==='pike'||e.type==='fish')&&e.st===1){const l=Math.min(1,e.n/.32)*(e.type==='pike'?210:60),c=Math.cos(e.a),q=Math.sin(e.a);pxLine(e.x,e.y-5,e.x+c*l,e.y-5+q*l,P.K,3,3,-GS.t*30);pxLine(e.x,e.y-6,e.x+c*l,e.y-6+q*l,e.type==='pike'?P.W:B.hi,3,3,-GS.t*30);}
    const hot=!st&&(warning(e)||e.burst>0),on=glows(e);
    if(e.type==='angler'){const[x,y]=lureAt(e);if(lit(e.x,e.y-9))pxLine(e.x+e.face*3,e.y-20,x,y,'#2E7F93');if(on)lamp(x,y,hot?5:3,hot);if(hot)pxLine(x,y,x+Math.cos(e.a)*46,y+Math.sin(e.a)*46,B.hi,2,3,-GS.t*30);}
    if(e.type==='siphon'){if(on)for(let i=0;i<7;i++){const[x,y]=chainAt(e,i);if(hot||(F(GS.t*8)+i)%4)lamp(x,y,1,hot&&(F(GS.t*18)+i)%3===0);}
      if(hot){const c=Math.cos(e.a),q=Math.sin(e.a);let l=12;while(l<420&&!solid(e.x+c*l,e.y-3+q*l))l+=5;pxLine(e.x+c*12,e.y-13+q*12,e.x+c*l,e.y-13+q*l,B.hi,2,4,-GS.t*40);}}}
  if(s&&s.t>TORCH.lose&&!GS.mir&&ents.some(e=>e.type==='angler'||e.type==='siphon')&&dist(s.x,s.y,pl.x,pl.y)>14)pxRing(s.x,s.y-6,7+Math.sin(GS.t*5)*2,P.G,3);} // where they think you are
function drawWater(){if(!onDeep()&&!wetPage()||roofed())return;const n=34,core=rm.type==='core'; // motes: the current, made visible
  for(let i=0;i<n;i++){const v=.7+(i*37%50)/80;let x,y,c;if(core){const a=i*2.399,b=bosses[0]||{x:240,y:140},q=30+((i*53)%170)-Math.cos(BR.t*TAU)*-9*v;x=b.x+Math.cos(a)*q;y=b.y-6+Math.sin(a)*q*.66;c=currentAt(x,y)||[0,0];}
    else{c=currentAt(240,128)||[0,0];x=16+(((i*97.3+c[0]*GS.t*2*v)%448)+448)%448;y=34+(((i*53.7+c[1]*GS.t*2*v)%188)+188)%188;}
    if(x<17||x>462||y<33||y>222)continue;const m=Math.hypot(c[0],c[1])||1,l=core?2+m*.14:4;g.fillStyle=i%3?'#5F8797':'#A9BFC4';for(let k=0;k<l;k++)g.fillRect(R(x-c[0]/m*k),R(y-c[1]/m*k),1,1);}}
// brass over the usual hood: same body, same feet, same hit area
function drawHelm(p,j){const x=R(p.x+j)-1,b=p.still?0:p.dash>0?1:p.moving&&F(p.walk)%2?1:0,y=R(p.y)-23+b,q=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(x+X,y+Y,w,h);};
  q(-4,-1,8,1,'#E0A468');q(-5,0,1,7,'#E0A468');q(4,0,1,7,'#6B4126');q(-4,7,8,1,'#B0703C');q(-5,8,10,1,'#6B4126');q(-6,1,1,5,P.K);q(5,1,1,5,P.K);q(-4,-2,8,1,P.K);
  if(p.dir===2){q(-4,0,8,7,'#B0703C');q(-3,0,4,1,'#E0A468');q(-3,9,6,6,'#8A959A');q(-3,9,2,6,'#C4C9CD');q(-1,9,1,6,P.K);}
  const t=(GS.t*.6+.2)%1.6;if(t<.7)for(let i=0;i<2;i++){g.fillStyle=i?'#A9BFC4':P.W;g.fillRect(x+2+i*2+R(Math.sin(t*9+i)),R(y-2-t*22-i*4),2-i,2-i);}}

// ---- The power: a whirlpool -------------------------------------------------------------------
function castWhirl(){const p=pl;hz.push({sh:'whirl',x:clamp(p.ax,40,AW-40),y:clamp(p.ay+6,58,AH-34),r:WHIRL.r,t:0,l:WHIRL.life});AU.play('whirl');}
function stepWhirl(h,dt){if(h.t>h.l){h.dead=true;return;}
  for(const e of ents){if(e.stat||e.orb||e.dead||e.under)continue;const dx=h.x-e.x,dy=h.y-e.y,m=Math.hypot(dx,dy);if(m<h.r&&m>4)moveE(e,(dx/m*WHIRL.pull-dy/m*30)*dt,(dy/m*WHIRL.pull+dx/m*30)*dt);}
  for(const b of bul){if(b.o!=='e'||b.h||b.hs)continue;const dx=h.x-b.x,dy=h.y-9-b.y,m=Math.hypot(dx,dy)||1;if(m>h.r)continue;if(m<WHIRL.eat){b.dead=true;spark(b.x,b.y,2,['#4FD1C5',P.W],30,.2);continue;}const v=b.wv||(b.wv=Math.max(60,Math.hypot(b.vx,b.vy))),k=Math.min(1,dt*7);b.vx=lerp(b.vx,dx/m*v,k);b.vy=lerp(b.vy,dy/m*v,k);b.hom=0;b.tk=0;}}
function drawWhirl(h){if(h.l-h.t<.5&&F(GS.t*14)%2)return;const k=Math.min(1,h.t*5),r=h.r*k;dDisc(h.x,h.y,r,'#12405C',9,r*.7);dDisc(h.x,h.y,r*.45,P.K,10,r*.3);
  for(let s=0;s<3;s++)for(let i=0;i<22;i++){const q=i/22,a=s*TAU/3+q*4.2-GS.t*7,R0=r*(1-q);g.fillStyle=q<.3?'#2E7F93':q<.8?'#4FD1C5':P.W;g.fillRect(R(h.x+Math.cos(a)*R0),R(h.y+Math.sin(a)*R0*.7),2,1);}}

// ---- The Sitter of the Abyss -------------------------------------------------------------------
// 1: water in, water out; every other breath the bubbles left in the room come back. 2: the four lamps of the room go out in turn, and something lives in the dark one. 3: almost no light; every blow brings its own.
function diverStep(b,B,peak,start,A,S){const p=pl,s=spot();if(B>=3)A=Math.atan2(s.y-9-(b.y-16),s.x-b.x);
  if(peak){const n=[10,12,12][B-1],o=b.n*.23;for(let i=0;i<n;i++)shoot(S,A+o+i/n*TAU,[60,70,74][B-1],{k:'bub',r:4,m:20});if(B>=2)for(let i=-B+1;i<B;i++)shoot(S,A+i*.2,[0,104,112][B-1],{k:'slug',m:20});AU.play('bubble');}
  if(peak&&B===2)GS.dqN=(b.n+1)%4;
  // undertow: what is still in the water stops, then comes back to him
  if(start&&(B>=3||b.n%2===0)){let k=0;for(const q of bul)if(q.o==='e'&&!q.h&&q.k==='bub'){q.und=.5;k++;}if(k)AU.play('bubble');}
  if(start){GS.dqN=null;if(B===2){GS.dq=b.n%4;AU.play('torchoff');}else GS.dq=null;
    if(b.n%2||B>=2){const u=p.x-b.x,v=p.y-b.y,m=Math.hypot(u,v)||1;for(let i=-1;i<=1;i++)hz.push({sh:'c',x:clamp(p.x-v/m*i*46,32,448),y:clamp(p.y+u/m*i*40,48,214),r:20,t:0,warn:1.05+Math.abs(i)*.15,k:'bubble'});}
    if(B>=3&&b.n%2===0){const a=rnd(TAU);for(let i=-4;i<=4;i++){const x=s.x+Math.cos(a)*i*42,y=s.y+Math.sin(a)*i*36;if(x>28&&x<452&&y>44&&y<216)hz.push({sh:'c',x,y,r:15,t:0,warn:1+(i+4)*.07,k:'lume'});}}
    if(B>=2&&b.n%2===0&&ents.length+marks.length<1){const q=B===2?GS.dq:p.x<240?1:0;add(B>=3&&b.n%4===0?'siphon':'angler',q&1?390:90,q&2?186:74);}}}
function undertow(q){const b=bosses[0];if(!b||b.dead){q.dead=true;return;}const a=Math.atan2(b.y-14-q.y,b.x-q.x),v=GS.bp>=2?96:72;q.vx=Math.cos(a)*v;q.vy=Math.sin(a)*v;q.back=true;q.t=0;q.l=dist(q.x,q.y,b.x,b.y-14)/v-.2;}
function drawDeepArena(B){if(!deepCore()||GS.over||!bosses.length)return;for(let i=0;i<4;i++){const x=i&1?452:28,y=i&2?212:44,off=GS.bp>=3||GS.dq===i||GS.dqN===i&&F(GS.t*12)%2;g.fillStyle=P.K;g.fillRect(x-4,y-5,8,11);g.fillStyle='#6B4126';g.fillRect(x-3,y-4,6,9);g.fillStyle=off?P.D2:B.hi;g.fillRect(x-2,y-3,4,6);if(!off){g.fillStyle=P.W;g.fillRect(x-1,y-2,1,3);dDisc(x,y,20,B.hi,2);}}}
function reefSeat(x,y){g.fillStyle=P.K;g.fillRect(x-26,y-5,52,13);g.fillStyle='#33434C';g.fillRect(x-25,y-4,50,11);g.fillStyle='#6F8790';g.fillRect(x-25,y-4,50,1);for(let i=0;i<6;i++){g.fillStyle=i&1?'#B5545F':'#1F6B63';g.fillRect(x-23+i*9,y-6-(i%3),2,7);g.fillStyle='#A9BFC4';g.fillRect(x-20+i*8,y+2+(i&1),2,2);}}
function drawTide(p,j){const x=R(p.x+j),y=R(p.y);for(let i=0;i<3;i++){const q=(GS.t*.8+i/3)%1;if(q>.8)continue;g.fillStyle=i&1?'#4FD1C5':'#A9BFC4';g.fillRect(x-4+i*3+R(Math.sin(q*8+i)),R(y-20-q*10),1,1);}} // a breath that still rises as if through water
