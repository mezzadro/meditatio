// Scene for the Seabed: the Sitter of the Abyss. Hooks used by 80_cutscene.js; same breath clock, same beats as the others.
// Before: the cable ends at the door, the lamps go out one at a time, and what opens in the dark is under everybody's feet.
// After: the suit was empty of anyone who meant to come back; the water leaves, and the room turns out to have ribs.
const EYE={cx:240,cy:140,w:206,h:80,ix:92,iy:70,px:33,py:56};
const LAMPS=[[28,44],[452,212],[452,44],[28,212]]; // the order in which they fail
function wallLamp(x,y,on){g.fillStyle=P.K;g.fillRect(x-4,y-5,8,11);g.fillStyle='#6B4126';g.fillRect(x-3,y-4,6,9);g.fillStyle=on?'#4FD1C5':P.D2;g.fillRect(x-2,y-3,4,6);if(on){g.fillStyle=P.W;g.fillRect(x-1,y-2,1,3);dDisc(x,y,20,'#4FD1C5',2);}}
function cutDark(l,holes){const x=DKX;x.clearRect(0,0,W,RH);x.fillStyle=l>=16?P.K:dith(P.K,l);x.fillRect(0,0,W,RH);for(const[X,Y,r,q]of holes)if(r>1)dkDisc(R(X),R(Y),r,q);g.drawImage(DKC,0,0);}
const abyssAgent=(x,y,walk)=>{csAgent(x,y,walk);drawHelm({x,y,dir:pl.dir,moving:!!walk,walk:GS.cs.t*8,dash:0,still:false},0);}; // brass over the hood, as in play
// one eye, as wide as the room. o: how far the lids are open; (ax,ay): what it is looking at
function bigEye(o,ax,ay){if(o<=.02)return;const E=EYE,h=E.h*o,half=y=>{const q=1-Math.abs(y-E.cy)/h;return q>0?E.w*Math.sqrt(q):0;};
  const m=Math.hypot(ax-E.cx,ay-E.cy)||1,jx=E.cx+(ax-E.cx)/m*11,jy=E.cy+(ay-E.cy)/m*5;
  const oval=(cx,cy,rx,ry,k)=>{g.fillStyle=k;for(let y=Math.ceil(cy-ry);y<=cy+ry;y++){const v=half(y);if(!v||y<33||y>222)continue;const u=rx*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2)),a=Math.max(cx-u,E.cx-v),b=Math.min(cx+u,E.cx+v);if(b>a)g.fillRect(R(a),y,R(b)-R(a),1);}};
  oval(E.cx,E.cy,E.w,E.h,'#0B2233');oval(E.cx,E.cy,E.w-26,E.h-4,dith('#12405C',9));
  oval(jx,jy,E.ix+2,E.iy+2,P.K);oval(jx,jy,E.ix,E.iy,'#12405C');oval(jx,jy,E.ix-9,E.iy-7,dith('#2E7F93',12));oval(jx,jy,E.px+20,E.py+9,dith('#4FD1C5',7));
  for(let i=0;i<54;i++){const a=i/54*TAU,c=Math.cos(a),s=Math.sin(a),k=i%3;for(let q=k?.52:.4;q<(k===1?.96:.8);q+=.03){const x=jx+c*E.ix*q,y=jy+s*E.iy*q;if(Math.abs(x-E.cx)>=half(y)||y<33||y>222)continue;g.fillStyle=k===1?'#4FD1C5':k?'#0B2233':'#2E7F93';g.fillRect(R(x),R(y),2,1);}}
  oval(jx,jy,E.px+2,E.py+2,'#4FD1C5');oval(jx,jy,E.px,E.py,P.K);oval(jx-46,jy-32,7,5,P.W);oval(jx-34,jy-24,3,2,P.W);
  for(let x=-E.w;x<=E.w;x++){const v=h*(1-(x/E.w)**2);for(const k of[-1,1]){const y=E.cy+v*k;if(y<33||y>222)continue;g.fillStyle=P.K;g.fillRect(E.cx+x,R(y),1,3*k);g.fillStyle=Math.abs(x)%5?'#4FD1C5':'#2E7F93';g.fillRect(E.cx+x,R(y),1,1);}}}
function deepCorridor(from){const hor=from==='w'||from==='e',to=OPP[from],doors={};doors[to]='x';doors[from]='x';
  return bakeRoom({seed:rm.seed+'cor',zone:1,depth:.8,flow:'n',doors,toCore:to},6,1);}
// the cable he asked for, with a lamp every few steps. It was let go right at the door.
function cableLine(D,V,gone){const H=!!D.dx,N=H?W:RH,k=H?-D.dx:-D.dy,at=u=>H?[V[0]+(k>0?u:W-u),V[1]+D.y+15+R(Math.sin(u*.045)*4)]:[V[0]+D.x+17+R(Math.sin(u*.05)*3),V[1]+(k>0?u:RH-u)],L=[],end=N-46;
  let p=at(18);for(let u=22;u<=end;u+=4){const q=at(u);pxLine(p[0],p[1]+2,q[0],q[1]+2,P.K);pxLine(p[0],p[1],q[0],q[1],'#A9BFC4');pxLine(p[0],p[1]+1,q[0],q[1]+1,'#4A5C66');p=q;}
  for(let i=0;i<3;i++)pxRing(p[0]+k*(H?5+i*3:0),p[1]+(H?0:k*(5+i*3)),4,i&1?'#4A5C66':'#A9BFC4',1,2);const e=[p[0]+(H?k*15:0),p[1]+(H?0:k*15)];g.fillStyle=P.K;g.fillRect(e[0]-3,e[1]-3,7,7);g.fillStyle='#E0A468';g.fillRect(e[0]-2,e[1]-2,5,5);g.fillStyle=P.K;g.fillRect(e[0]-1,e[1]-1,3,2); // the hook, open
  for(let u=N>300?64:34;u<end-10;u+=N>300?66:46){const[x,y]=at(u),on=u>gone;g.fillStyle=P.K;g.fillRect(x-3,y-7,7,9);g.fillStyle='#B0703C';g.fillRect(x-2,y-6,5,7);g.fillStyle=on?'#4FD1C5':P.D2;g.fillRect(x-1,y-5,3,4);if(on){g.fillStyle=P.W;g.fillRect(x,y-4,1,2);L.push([x,y-3]);}}
  return L;}
const sag=new Map();
function emptySuit(k){k=clamp(R(k*12),0,12);if(sag.has(k))return sag.get(k);const s=SP.diver[0],T=13,b=s.height-T,h=R(lerp(b,8,k/12)),c=newC(s.width,s.height),x=c.getContext('2d');x.imageSmoothingEnabled=false; // cloth folds down, brass comes along
  x.drawImage(s,0,T,s.width,b,0,s.height-h,s.width,h);if(k<12)x.drawImage(s,0,0,s.width,T,0,s.height-h-T,s.width,T);sag.set(k,c);return c;}
const HELM=()=>{if(sag.has('h'))return sag.get('h');const s=SP.diver[0],c=newC(18,14),x=c.getContext('2d');x.drawImage(s,9,0,18,14,0,0,18,14);const q=(a,b,w,h,k)=>{x.fillStyle=k;x.fillRect(a,b,w,h);};q(5,4,8,6,P.K);q(6,5,3,1,'#2E7F93');sag.set('h',c);return c;}; // nothing behind the glass
function bones(fr){const far=(x,y)=>Math.hypot(x-240,(y-140)*1.2);for(const pass of[0,1,2])for(let i=0;i<11;i++)for(const k of[-1,1]){const X=52+i*37.6,L=1-Math.abs(i-5)/9,b=(i-5)*3.4;
    for(let t=0;t<=1;t+=.03){const x=X+b*Math.sin(t*2.4)+Math.sin(t*3)*5,y=140+k*(27+t*54*(.7+L*.4)),w=t>.86?2:t<.12?5:3;if(far(x,y)>fr-5||y<35||y>220)continue;g.fillStyle=pass===0?P.D2:pass===1?P.S:P.W;if(pass===0)g.fillRect(R(x)-1,R(y),w+2,3);else if(pass===1)g.fillRect(R(x),R(y),w,2);else g.fillRect(R(x),R(y),1,2);}}}
const FLOOD=mk(16,22,p=>{p(2,2,12,9,'#5A5F66');p(3,3,10,7,P.S);p(2,2,12,1,'#C4C9CD');p(7,11,2,8,'#5A5F66');p(3,19,10,2,'#5A5F66');p(1,21,14,1,P.D3);p(6,0,4,2,'#5A5F66');});
const SPOTS=[[84,92],[396,92],[84,212],[396,212]];
const bub=(x,y,r)=>{x=R(x);y=R(y);if(r<2){g.fillStyle='#A9BFC4';g.fillRect(x,y,r<1?1:2,r<1?1:2);return;}pxRing(x,y,r+1,P.K,1);pxRing(x,y,r,'#A9BFC4',1);g.fillStyle=P.W;g.fillRect(x-R(r*.5),y-R(r*.5),1,1);};
const ABYSS={
 pre(c,full,from,r){c.bg=full?deepCorridor(from):null;c.mo=[...Array(46)].map(()=>({x:r.int(0,W-1),y:r.int(0,RH-1),v:.6+r()*.8,w:r()<.3}));},
 light(){AU.droneTo(.07,62);GS.cs.wind=.05;},
 preUp(c,o,s,at,dt,P0){const full=c.end===48;
  if((o===0||at(0))&&!c.b0){c.b0=1;AU.breath(1,P0/2);AU.play('hum');}if(at(8))AU.breath(0,P0/2);if(at(16))AU.breath(1,P0/2);
  if(s<15&&full&&F(o/2.5)!==F(s/2.5))AU.play('step');for(const n of[3,9,14])if(at(n)&&full)AU.play('bubble');
  for(const n of[17,18.5,20,21.5])if(at(n))AU.play('torchoff');
  c.wind=s<22?.05:0;if(at(23)){AU.droneTo(0,60);AU.hush(true);}
  if(at(26)){AU.hush(false);AU.play('dull');AU.play('boom');c.gl=.05;}if(at(34.4)||at(42.4))AU.play('dull');
  if(at(32)){AU.droneTo(.07,52);AU.breath(1,P0/2);}if(at(40)){AU.breath(0,P0/2);c.gl=.05;}},
 preDraw(c,s,B){const q=c.bg?clamp((s-1)/14,0,1):1,V=[c.D.dx*W,c.D.dy*RH],ox=-F(V[0]*(1-q)),oy=-F(V[1]*(1-q)),x0=CS.rx,y0=CS.ry,w=c.bg?clamp(s/15,0,1):1,b=(s%16)/16,eye=s>=26;
  const ax=R(lerp(c.D.x+c.D.dx*170,pl.x,w)),ay=R(lerp(c.D.y+(c.D.dx?4:0)+c.D.dy*110,pl.y,w)),holes=[],mv=[...Array(4)].map((_,i)=>s<17+i*1.5);
  g.translate(ox,oy);g.drawImage(GS.bg,0,0);
  if(c.bg&&q<1){g.drawImage(c.bg,V[0],V[1]);const N=c.D.dx?W:RH,go=c.D.dx?(c.D.dx<0?ax-V[0]:W-(ax-V[0])):(c.D.dy<0?ay-V[1]:RH-(ay-V[1]));for(const[x,y]of cableLine(c.D,V,go-6))holes.push([x+ox,y+oy,30]);} // each lamp fails as you walk past it
  if(!eye)halo(b,B,s<16?1:clamp((22-s)/6,0,1));
  LAMPS.forEach(([x,y],i)=>{wallLamp(x,y,mv[i]);if(mv[i])holes.push([x+ox,y+oy,58+Math.sin(s*2+i)*2]);});
  if(eye){const o=1-Math.pow(1-clamp((s-26)/1.8,0,1),3),bl=t=>1-Math.max(0,1-Math.abs(s-t)*2.2);dRect(16,32,448,192,P.K,16);bigEye(o*bl(35)*bl(43),ax,ay);}
  const list=[];for(const v of covers)list.push([v.r*16+14,()=>{if(eye)dS(tint(SP.cover[6][v.v%3],P.K),v.c*16+8,v.r*16+17);else drawCover(v,B);}]);
  list.push([y0,()=>{reefSeat(x0,y0);dS(SP.diver[s<23?(b<.5?0:1):s<32?1:b<.5?0:1],x0,y0);}]);
  list.push([ay,()=>abyssAgent(ax,ay,w<1)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());g.setTransform(1,0,0,1,0,0);
  if(!eye){const A=(s<16?-Math.cos(s/16*TAU):-1)*13,H=c.D.dx;g.fillStyle='#A9BFC4';for(const m of c.mo){const x=R((m.x+(H?A*m.v:0)+W)%W),y=R((m.y+(H?0:A*m.v)+RH)%RH);g.fillRect(x,y,m.w?2:1,1);} // the water, in and out
    const n=mv.filter(Boolean).length,l=n?lerp(15,12,n/4):16,rA=s<21.5?46:lerp(46,0,clamp((s-21.5)/1.3,0,1)),rS=s<16?34:s<21.5?30:lerp(30,0,clamp((s-21.5)/1.3,0,1)),all=[[ax+ox,ay-10+oy,rA],...holes,[x0+ox,y0-14+oy,rS]];
    cutDark(l,[...all.map(h=>[h[0],h[1],h[2]?h[2]+20:0,l*.55]),...all.map(h=>[...h,0])]);
    if(s>=22){for(const e of[-2,2]){g.fillStyle=B.hi;g.fillRect(x0+e,y0-26,1,1);}for(let i=0;i<3;i++){const t=(s*.35+i/3)%1;bub(ax+Math.sin(t*8+i)*3,ay-24-t*26,i===1?1:.5);}}} // two glints and your own air
  else{const L=Math.min(12,(s-26)*1.6);for(let i=0;i<7;i++){const l=L-i*1.7,m=i*6;if(l<=0)break;dRect(m,m,W-m*2,6,B.hi,l);dRect(m,RH-m-6,W-m*2,6,B.hi,l);dRect(m,m+6,6,RH-m*2-12,B.hi,l);dRect(W-m-6,m+6,6,RH-m*2-12,B.hi,l);}abyssAgent(ax,ay,false);}
  if(s>=24&&s<30)g.drawImage(cv,120,76,240,120,0,0,W,RH);
 },
 endPre(c){AU.play('lights');for(let i=0;i<70;i++){const a=rnd(TAU),q=Math.sqrt(rnd());parts.push({x:240+Math.cos(a)*q*190,y:140+Math.sin(a)*q*70,vx:rnd(-20,20),vy:rnd(-70,-20),t:0,l:rnd(.4,1),c:i%3?'#A9BFC4':'#4FD1C5',s:i%4?1:2});}}, // the lids close, the lamps come back
 post(c,kind,r){c.air=[...Array(170)].map((_,i)=>({o:4.5+i/170*7.5+r()*.6,x:r.int(-6,6),j:r()*TAU,l:2+r()*2,h:90+r()*70,b:r()<.12?3:r()<.4?1:.5}));
  c.pl=[...Array(150)].map(()=>({x:r.int(20,460),y:r.int(36,220),o:7+r()*14,v:.5+r(),j:r()*TAU,b:r()<.2}));c.wind=.05;},
 postUp(c,o,s,at,dt,P0){
  if(at(2)){AU.hush(true);c.wind=0;}if(at(4))AU.hush(false);
  if(c.kind==='spare'){if(at(8)){AU.breath(1,P0/2);AU.droneTo(.05,75);}if(at(16))AU.breath(0,P0/2);if(at(24))AU.breath(1,P0/2);for(const n of[9,11.5,14,16.5])if(at(n))AU.play('torch');return;}
  for(const n of[4.5,5.5,6.5,8,9.5])if(at(n))AU.play('bubble');if(at(8))AU.play('whirl');if(at(12)){AU.play('casing');AU.play('stamp');shake(1);}
  if(c.kind==='obey'){for(const n of[20,21.2,22.4,23.6])if(at(n+.5)){AU.play('cement');shake(1);}for(const n of[26,27.2,28.4,29.6])if(at(n))AU.play('lights');}
  else{if(at(14))AU.play('bubble');if(at(27))AU.play('bubble');if(at(28))AU.play('leaf');}},
 postDraw(c,s,B){const spare=c.kind==='spare',x0=CS.rx,y0=CS.ry,list=[],fr=spare?0:clamp((s-8)/11,0,1)*330,far=(x,y)=>Math.hypot(x-240,(y-140)*1.2);csFloor(fr);
  if(!spare){if(fr>20&&fr<325)for(let k=0;k<3;k++){const q=fr+k*4;for(let i=0;i<220;i++){const a=i/220*TAU+k,x=240+Math.cos(a)*q,y=140+Math.sin(a)*q/1.2;if(x<17||x>462||y<33||y>222||(i+k)%3===0)continue;g.fillStyle=k?'#4FD1C5':P.W;g.fillRect(R(x),R(y),2,1);}}bones(fr);} // the edge of the water, on its way out
  const on=i=>spare?s>=9+i*2.5:false;if(spare&&s>8)halo(((s-8)%16)/16,B,Math.min(1,(s-8)/4));
  if(spare||fr<215)LAMPS.forEach(([x,y],i)=>wallLamp(x,y,on(i)));
  for(const o of covers){const d=far(o.c*16+8,o.r*16+8);if(d>fr)list.push([o.r*16+14,()=>{const q=SP.cover[6][o.v%3];dS(d<fr+34?sieve(q):q,o.c*16+8,o.r*16+17);}]);}
  if(spare)list.push([y0,()=>{reefSeat(x0,y0);dS(SP.diver[s>=12&&((s-8)%16)>=8?1:0],x0,y0);if(s>=12)for(const e of[-1,2]){g.fillStyle='#0B2233';g.fillRect(x0+e,y0-SP.diver[0].height+5,1,1);}}]); // the two lights behind the glass go to rest
  else list.push([y0,()=>{if(fr<60)reefSeat(x0,y0);else dDisc(x0,y0+1,22,P.D3,14,6);const k=clamp((s-5)/7,0,1);dS(emptySuit(k),x0,y0);
    if(k>=1){const t=clamp((s-12)/2,0,1),h=rot(HELM(),t*1.1),X=x0+R(18*(1-(1-t)*(1-t))),Y=y0+5-R(Math.abs(Math.sin(t*Math.PI*2))*(1-t)*7);dDisc(X,y0+6,9,P.K,9,3);g.drawImage(h,R(X-h.width/2),R(Y-h.height/2-2));}}]);
  if(c.kind==='obey')SPOTS.forEach(([x,y],i)=>{const t=s-20-i*1.2;if(t<0)return;const k=Math.min(1,t/.5),Y=R(lerp(-8,y,k*k));list.push([y,()=>{if(k<1)pxLine(x,0,x,Y-22,P.S);dDisc(x,y+1,9,P.K,9,3);dS(FLOOD,x,Y);if(s>=26+i*1.2){g.fillStyle=P.W;g.fillRect(x-5,Y-19,10,7);}}]);});
  if(c.kind==='obey')SPOTS.forEach(([x,y],i)=>{if(s<26+i*1.2)return;const Y=y-14,a=Math.atan2(148-Y,240-x),n=(q,l)=>[x+Math.cos(a+q)*l,Y+Math.sin(a+q)*l*.9];quadFill([[x,Y-3],n(-.34,215),n(.34,215),[x,Y+3]],dith(P.W,2));quadFill([[x,Y-2],n(-.2,190),n(.2,190),[x,Y+2]],dith(P.W,3));}); // everything is lit, and there is nobody
  list.push([pl.y,()=>abyssAgent(R(pl.x),R(pl.y),false)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(!spare)for(const p of c.air){const t=(s-p.o)/p.l;if(t<0||t>1)continue;const k=clamp((p.o-5)/7,0,1);bub(x0+p.x+Math.sin(p.j+t*7)*(2+t*9),lerp(y0-20+k*14,y0-20+k*14-p.h,t),p.b);}
  const d=spare?7:7*clamp((10-s)/4,0,1);if(d>.5){const H=[];if(spare)LAMPS.forEach(([x,y],i)=>on(i)&&H.push([x,y,70,0]));cutDark(d,[[pl.x,pl.y-10,96,d*.5],[x0,y0-14,86,d*.5],[pl.x,pl.y-10,70,0],[x0,y0-14,60,0],...H]);}
  if(spare)for(const p of c.pl){if(s<p.o)continue;const a=-Math.cos(((s-8)/16)*TAU)*7*p.v,dx=p.x-240,dy=p.y-140,m=Math.hypot(dx,dy)||1,x=p.x+dx/m*a,y=p.y+dy/m*a-(s-p.o)*.6;if((s*1.4+p.j)%5<.6||y<33)continue;g.fillStyle=p.b?P.W:'#4FD1C5';g.fillRect(R(x),R(y),p.b?2:1,p.b?2:1);} // the dark was never empty
  if(c.kind==='steal'&&s>=13){const T0=[pl.x,pl.y-20],k=clamp((s-15)/12,0,1),e=k*k*(3-2*k),y=y0-24-Math.min(1,(s-13)/2)*16;if(k<1)bub(lerp(x0,T0[0],e)+Math.sin(s*1.4)*5*(1-k),lerp(y,T0[1],e)-Math.sin(k*Math.PI)*12+Math.sin(s*2.1)*2*(1-k),4);else{drawTide({x:pl.x,y:pl.y},0);if(s<28.2)pxRing(pl.x,pl.y-20,(s-27)*13+4,P.W,2);}} // one breath that did not go up
  if(c.kind==='steal'&&s>=25){g.setTransform(1,0,0,1,0,0);g.drawImage(cv,clamp(R(pl.x)-120,0,W-240),clamp(R(pl.y)-70,0,RH-120),240,120,0,0,W,RH);}
 }};
