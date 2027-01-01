// Scene for the Silent Archive: the Sitter of the Library. Hooks used by 80_cutscene.js; same breath clock, same beats as the others.
// Before: the lamps go out one after another behind the agent, and the letters leave their pages. What they write on the floor is the agent's own number.
// After: the letters fall back as dust, and the shelves stay empty.
const GLYPH='ABCDEFGHILMNOPQRSTUVZ0123456789';
function stackCorridor(from){const hor=from==='w'||from==='e',to=OPP[from],doors={};doors[to]='x';doors[from]='x';
  const c=bakeRoom({seed:rm.seed+'cor',zone:1,doors,toCore:to},7,1),x=c.getContext('2d'),q=(X,Y,w,h,k)=>{x.fillStyle=k;x.fillRect(X,Y,w,h);},T0=SP.cover[7][0];
  if(hor)for(const y of[84,206])for(let i=0;i<27;i++){if(y>200)q(24+i*16,y,16,14,dith(P.K,9));x.drawImage(T0,24+i*16,y-28);}
  else for(const X of[150,314])for(let j=0;j<6;j++){x.fillStyle=dith(P.K,8);x.fillRect(X+(X<240?16:-10),64+j*26,10,26);x.drawImage(T0,X,40+j*26);}
  return c;}
const lampsOf=c=>c.D.dx?[0,1,2,3,4].map(i=>[c.D.dx<0?52+i*94:428-i*94,58]):[0,1,2,3].map(i=>[i&1?142:338,c.D.dy<0?56+i*44:200-i*44]);
function lampGlow(x,y,on){dDisc(x,y+4,on?24:9,'#F0B44B',on?4:1,on?17:6);g.fillStyle=P.K;g.fillRect(x-3,y-4,6,8);g.fillStyle=on?'#F0B44B':P.D3;g.fillRect(x-2,y-3,4,6);if(on){g.fillStyle=P.W;g.fillRect(x-1,y-1,2,3);}}
function swirl(c,k,t,col){for(const p of c.letters){const q=clamp(k*1.6-p.o*.6,0,1);if(q<=0)continue;const e=q*q*(3-2*q),a=p.a+t*.35*p.v,r=p.r*(1-e*.15),X=lerp(p.x,240+Math.cos(a)*r,e),Y=lerp(p.y,132+Math.sin(a)*r*.6,e);if(X<4||X>474||Y<6||Y>230)continue;txt(p.g,X,Y-Math.sin(q*Math.PI)*14,p.h?col:P.G,1);}}
const STACKS={
 pre(c,full,from,r){c.bg=full?stackCorridor(from):null;c.letters=[...Array(74)].map(()=>{const wall=r()<.45;return{x:wall?r.int(20,460):r.int(30,450),y:wall?r.int(10,28):r.int(44,214),a:r()*TAU,r:58+r()*120,v:.6+r()*.9,o:r(),g:GLYPH[F(r()*GLYPH.length)],h:r()<.3};});c.num='0'+run.agent;},
 light(){AU.droneTo(.05,98);},
 preUp(c,o,s,at,dt,P0){const full=c.end===48;if((o===0||at(0))&&!c.b0){c.b0=1;AU.breath(1,P0/2);}if(at(8)){AU.breath(0,P0/2);AU.play('page');}if(at(16)){AU.breath(1,P0/2);AU.play('leaf');}
  if(s<15&&full&&F(o/2)!==F(s/2))AU.play('step');if(full)for(const n of[4,7,10,13])if(at(n))AU.play('torchoff');for(const n of[17.5,19,20.5,22])if(at(n))AU.play('page');
  if(at(23)){AU.droneTo(0,90);AU.hush(true);}if(at(26)){AU.hush(false);AU.play('snap');AU.play('word');c.gl=.05;}if(at(32)){AU.droneTo(.05,124);AU.breath(1,P0/2);}if(at(40)){AU.breath(0,P0/2);c.gl=.05;}},
 preDraw(c,s,B){const q=c.bg?clamp((s-1)/14,0,1):1,V=[c.D.dx*W,c.D.dy*RH],ox=-F(V[0]*(1-q)),oy=-F(V[1]*(1-q)),x0=CS.rx,y0=CS.ry,w=c.bg?clamp(s/15,0,1):1,b=(s%16)/16,back=s>=26;
  const ax=R(lerp(c.D.x+c.D.dx*170,pl.x,w)),ay=R(lerp(c.D.y+(c.D.dx?4:0)+c.D.dy*110,pl.y,w));
  g.translate(ox,oy);g.drawImage(GS.bg,0,0);if(c.bg&&q<1){g.drawImage(c.bg,V[0],V[1]);lampsOf(c).forEach(([x,y],i)=>lampGlow(V[0]+x,V[1]+y,s<4+i*3));}
  const dk=s<16?0:s<26?clamp((s-16)/7,0,1):.45;if(dk)dRect(16,32,448,192,P.K,dk*7);halo(b,B,back||s<23?1:0);
  if(back){const k=clamp((s-26)/1,0,1),z=4,X=pl.x,Y=pl.y-10;dDisc(pl.x,pl.y-2,46*k,'#F0783C',3,22*k);txt(c.num,clamp(X,60,420)+1,Y+5,P.K,1,z);txt(c.num,clamp(X,60,420),Y+4,s<27&&F(s*8)%2?P.W:B.hi,1,z);}
  const list=[];for(const o of covers)list.push([o.r*16+14,()=>drawCover(o,B)]);
  list.push([y0,()=>{pileSeat(x0,y0);dS(SP.librarian[s<23?(b<.5?0:1):s<32?1:b<.5?0:1],x0,y0);}]);list.push([ay,()=>csAgent(ax,ay,w<1)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(s>=14)swirl(c,s<23?clamp((s-14)/9,0,1):1,s<23?s:s<26?23:s,B.hi);g.setTransform(1,0,0,1,0,0);
  if(s>=24&&s<30)g.drawImage(cv,120,76,240,120,0,0,W,RH);},
 endPre(c){AU.play('page');for(const p of c.letters)for(let i=0;i<2;i++)parts.push({x:240+Math.cos(p.a)*p.r,y:132+Math.sin(p.a)*p.r*.6,vx:rnd(-50,50),vy:rnd(-40,10),t:0,l:rnd(.3,.7),c:i?'#B79CF0':'#8F8578',s:1,grav:160});},
 post(c,kind,r){c.letters=[...Array(90)].map(()=>({x:240+r.int(-150,150),y:60+r.int(0,140),a:r()*TAU,r:40+r()*150,v:.5+r()*.6,o:r(),g:GLYPH[F(r()*GLYPH.length)],h:r()<.3}));c.body=[...Array(150)].map(()=>({x:r.int(-15,14),y:-r.int(1,32),o:r(),v:r()-.5}));
  c.bars=[...Array(15)].map((_,i)=>({x:40+(i%3)*136+r.int(0,20),y:54+F(i/3)*34,w:r.int(70,112),t:20+i*.5}));},
 postUp(c,o,s,at,dt,P0){if(at(2))AU.hush(true);if(at(4))AU.hush(false);
  if(c.kind==='spare'){if(at(8)){AU.breath(1,P0/2);AU.play('page');AU.droneTo(.04,146);}for(const n of[11,13,15,17,19])if(at(n))AU.play('torch');if(at(16))AU.breath(0,P0/2);if(at(24))AU.breath(1,P0/2);return;}
  for(const n of[5,8,11,14])if(at(n))AU.play('page');if(at(16))AU.play('dull');
  if(c.kind==='obey'){for(const q of c.bars)if(at(q.t))AU.play('ui');if(at(28)){AU.play('stamp');shake(2);}}else if(at(27))AU.play('leaf');},
 postDraw(c,s,B){const spare=c.kind==='spare',x0=CS.rx,y0=CS.ry,list=[],fr=spare?0:clamp((s-7)/12,0,1)*330;csFloor(fr);
  const W4=[[60,46],[150,46],[330,46],[420,46],[60,196],[420,196]];if(spare)W4.forEach(([x,y],i)=>lampGlow(x,y,s>10+i*1.6));
  for(const o of covers){const d=Math.hypot(o.c*16-232,(o.r*16-132)*1.2);if(d>fr)list.push([o.r*16+14,()=>{const q=SP.cover[7][o.v%3];dS(d<fr+34?sieve(q):q,o.c*16+8,o.r*16+17);}]);}
  if(spare)list.push([y0,()=>{pileSeat(x0,y0);const shut=s>=12;dS(SP.librarian[shut&&((s-8)%16)>=8?1:0],x0,y0);if(!shut)openEyes(x0,y0);}]);
  else if(s<16)list.push([y0,()=>{pileSeat(x0,y0);const k=(s-5)/7;if(k<.45)dS(SP.librarian[0],x0,y0);else if(k<.9)dS(sieve(SP.librarian[0]),x0,y0);if(s<5)openEyes(x0,y0);}]);
  if(c.kind==='obey')for(const q of c.bars){const k=clamp((s-q.t)/.6,0,1);if(k<=0)continue;g.fillStyle=P.K;g.fillRect(q.x,q.y,R(q.w*k),9);g.fillStyle='#C53030';g.fillRect(q.x,q.y+9,R(q.w*k),1);} // every line of it struck out
  list.push([pl.y,()=>csAgent(R(pl.x),R(pl.y),false)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(!spare){for(const p of c.body){const o=5+(p.y+32)/32*6+p.o,t=(s-o)/2.2;if(t<0||t>1)continue;txt(t<.5?GLYPH[F(p.o*30)]:'.',R(x0+p.x*(1+t)+p.v*26*t),R(y0+p.y-8-t*26),t<.5?'#D8CDB8':'#8F8578',1);}
   if(s>6&&s<19)for(const p of c.letters){const t=clamp((s-6-p.o*6)/5,0,1);if(t<=0||t>=1)continue;txt(p.g,p.x,p.y+t*t*26,t>.7?P.D4:p.h?B.hi:P.G,1);}}
  else if(s>8)swirl(c,clamp((26-s)/14,0,1),s,B.hi);
  if(c.kind==='steal'&&s>=14){const k=clamp((s-14)/9,0,1),T0=[pl.x+(pl.fl?-4:3),pl.y-10];let X=x0+10,Y=y0-20;for(let i=1;i<=40;i++){const u=i/40;if(u>k)break;const nx=lerp(x0+10,T0[0],u),ny=lerp(y0-20,T0[1],u)+Math.sin(u*9+s*.6)*7*(1-u);pxLine(X,Y,nx,ny,'#C53030');pxLine(X,Y+1,nx,ny+1,'#E8766E',3,2);X=nx;Y=ny;}
    if(s>=26)drawRibbon({x:pl.x,y:pl.y,fl:pl.fl,moving:true},0);if(s>=28&&s<29)pxRing(pl.x,pl.y-6,(s-28)*14+3,P.W,2);}
  if(c.kind==='steal'&&s>=25){g.setTransform(1,0,0,1,0,0);g.drawImage(cv,clamp(R(pl.x)-120,0,W-240),clamp(R(pl.y)-70,0,RH-120),240,120,0,0,W,RH);}}};
