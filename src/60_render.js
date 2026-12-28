// Presentation of the running level.
const KEYN=()=>inp.usePad?{still:'LT',fire:'RT',dash:'A',use:'X',power:'Y',reload:'B',move:'STICK',pause:'START',map:'BACK'}:{still:OPT.lang==='it'?'SPAZIO':'SPACE',fire:OPT.lang==='it'?'CLIC':'CLICK',dash:'SHIFT',use:'E',power:'Q',reload:'R',move:'WASD',pause:'ESC',map:'TAB'};
function shadow(x,y,w,l){dDisc(x,y,w,P.K,l||9,w*.42);}
function drawCover(o,B){const x=o.c*16+8-(o.dx||0)*16*(o.an||0),y=o.r*16+16-(o.dy||0)*16*(o.an||0),s=SP.cover[run.level][o.v%SP.cover[run.level].length];const j=o.mv&&BR.t>.6?((GS.t*24|0)%2):0;
  // tall cover thins to a screen when someone stands behind it
  const hid=e=>!e.fly&&Math.abs(e.x-x)<17&&e.y<y&&e.y>y-s.height+6,cov=s.height>24&&((!GS.deadT&&hid(pl))||ents.some(hid));
  dS(cov?sieve(s):s,x+j,y+1);if(o.mv){pxLine(o.c*16+(o.mv[0]*16),o.r*16+15+o.mv[1]*16,o.c*16+15+(o.mv[0]*16),o.r*16+15+o.mv[1]*16,B.hi,2,2,GS.t*8);}}
function longShadow(o,V){ // covers cast hard shadows away from the nucleus
  if(!V)return;const x=o.c*16-(o.dx||0)*16*(o.an||0),y=o.r*16-(o.dy||0)*16*(o.an||0),n=10+rm.zone*9+GS.phase*4;g.fillStyle=dith(P.K,9);for(let i=1;i<=n;i++){g.fillRect(R(x-V[0]*i),R(y+3-V[1]*i*.8),16,V[0]?12:4);}}
function agentGun(x,y,a,col){const ca=Math.cos(a),sa=Math.sin(a);for(let i=5;i<12;i++){g.fillStyle=P.K;g.fillRect(R(x+ca*i)-1,R(y+sa*i)-1,3,3);}for(let i=5;i<12;i++){g.fillStyle=col;g.fillRect(R(x+ca*i),R(y+sa*i),1,1);}}
function animF(e,sp){const f=GS.phase>=3||rm.zone>=3?5:sp||9;return F(F((e.t||0)*f)/f*8);} // limited animation when the domain is total
function drawEnemy(e,B){
  const w=e.fl>0?P.W:null,jt=(rm.zone>=2||GS.phase>=3)&&F(GS.t*9+e.x)%5===0?1:0,x=e.x+jt,y=e.y,warn=!e.stun&&(e.type==='stag'?e.st===1:!['moth','guard'].includes(e.type)&&!(e.type==='clerk'&&GS.phase<2&&rm.zone<1)&&warning(e,e.type==='clerk'?2:1));
  const hot=w||(warn&&F(GS.t*16)%2?B.hi:null),f=animF(e);
  switch(e.type){
   case'stag':{const m=e.st===2?2:e.st===3?0:f%2;if(e.st===1){const L0=Math.min(1,e.n/.4)*190;pxLine(x,y-3,x+Math.cos(e.a)*L0,y-3+Math.sin(e.a)*L0,B.hi,3,3,-GS.t*30);}dS(SP.stag[m],x+(e.st===1?(F(GS.t*30)%2):0),y+1,e.face<0,hot);break;}
   case'moth':dC(SP.moth[F(GS.t*14+e.off)%2],x,y-13+Math.sin(e.t*5)*2,false,w);break;
   case'pod':dS(SP.pod[e.n>0?2:warn?1:0],x,y+1,false,hot);if(e.tut)pxRing(x,y-9,15,P.S,3);break;
   case'rifle':case'turret':{if(e.type==='turret'){dS(SP.turretB,x,y+1,false,w);dC(rot(SP.barrel,e.a),x,y-10,false,hot);}else{if(warn)pxLine(x+Math.cos(e.a)*12,y-12+Math.sin(e.a)*12,x+Math.cos(e.a)*230,y-12+Math.sin(e.a)*230,B.hi,1,3);dC(rot(SP.rifle,e.a),x,y-12+Math.sin(e.t*3),false,hot);}break;}
   case'tank':dS(SP.tank[f%2],x,y+1,false,w);dC(rot(SP.tbar,e.a),x,y-12,false,hot);break;
   case'clerk':dS(humC.clerk[1][e.mv>0?1+(e.n%2)*2:0],x,y+1,e.face<0,hot);break;
   case'drone':dC(SP.drone[F(GS.t*20)%2],x,y-14+Math.sin(e.t*4)*1.5,false,hot);break;
   case'printer':dS(SP.printer[e.burst>0?1:0],x,y+1,false,hot);break;
   case'eye':dC(SP.eye[warn||e.t%4>.2?0:1],x,y-14+Math.sin(e.t*2)*2,false,hot);break;
   case'exec':case'guard':{const s=humC[e.type],a=Math.atan2(pl.y-e.y,pl.x-e.x),sd=Math.abs(Math.cos(a))>.6?1:Math.sin(a)>0?0:2,fr=e.aura>0?4:e.dsh>0?5:e.type==='guard'?(e.go?F(e.t*10)%4:0):F(e.t*8)%4;
     if(e.aura>0){dDisc(x,y-8,28,'#C53030',3);pxRing(x,y-8,28,'#C53030',2);}dS(s[sd][fr],x,y+1,sd===1&&Math.cos(a)<0,hot);if(e.type==='exec'&&!e.aura)agentGun(x,y-9,a,P.S);break;}
  }
  if(e.stun>0&&F(GS.t*8)%2)pxRing(x,y-e.ch,e.r+3,P.S,3);
  if(e.hp<e.max&&e.max>3){const n=16,q=Math.ceil(e.hp/e.max*n);g.fillStyle=P.K;g.fillRect(R(x-n/2)-1,R(y+3),n+2,3);g.fillStyle=B.hi;g.fillRect(R(x-n/2),R(y+4),q,1);}
}
function drawBullet(b,B){let x=b.x,y=b.y;const held=!!b.h;if(held){x+=F(GS.t*22+b.x)%2;}
  const mine=b.o==='p'||b.o==='r',c=mine?P.W:held?P.W:B.hi,x0=R(x),y0=R(y),a=Math.atan2(b.vy,b.vx);
  if(b.o==='p'){const l=b.crit?13:b.k==='heavy'?9:6;pxLine(x-Math.cos(a)*l,y-Math.sin(a)*l,x,y,b.crit||b.k==='heavy'?'#D99B26':P.S);g.fillStyle=P.W;g.fillRect(x0-1,y0-1,b.k==='heavy'?3:2,b.k==='heavy'?3:2);return;}
  if(b.o==='r')pxLine(x-Math.cos(a)*(b.crit?15:10),y-Math.sin(a)*(b.crit?15:10),x,y,b.crit?'#D99B26':P.S,b.crit?2:1,1);
  const bx=(X,Y,w,h,col)=>{g.fillStyle=col;g.fillRect(x0+X,y0+Y,w,h);};
  if(b.k==='paper'){bx(-5,-4,9,8,P.K);bx(-4,-3,7,6,c);if(!mine&&!held)bx(-3,-2,5,1,P.W);bx(-3,0,4,1,mine||held?P.G:P.W);}
  else if(b.k==='slug'){const ca=Math.cos(a),sa=Math.sin(a);for(let i=-3;i<=3;i++)bx(R(ca*i)-2,R(sa*i)-2,4,4,P.K);for(let i=-3;i<=2;i++)bx(R(ca*i)-1,R(sa*i)-1,2,2,c);bx(R(ca*2)-1,R(sa*2)-1,2,2,P.W);}
  else{const r=b.k==='shell'||b.k==='gold'||b.k==='tk'?4:3;bx(-r,-r+1,r*2,r*2-2,P.K);bx(-r+1,-r,r*2-2,r*2,P.K);bx(-r+1,-r+2,r*2-2,r*2-4,c);bx(-r+2,-r+1,r*2-4,r*2-2,c);bx(-1,-1,2,2,mine||held?P.K:P.W);}
  if(b.hs)pxRing(x,y,7-b.hs.t*6,P.W,2);
}
function drawHz(h,B){
  if(h.sh==='ring'){const q=h.t/h.l;pxRing(h.x,h.y,h.R*Math.sqrt(q),P.W,q>.5?3:1);return;}
  if(h.sh==='cloud'){const k=h.l-h.t<1?h.l-h.t:Math.min(1,h.t*3);dDisc(h.x+Math.sin(h.t*2)*2,h.y-2,h.r,B.hi,5*k,h.r*.75);dDisc(h.x-4,h.y-4,h.r*.6,B.lo,7*k,h.r*.45);return;}
  const q=clamp(h.t/h.warn,0,1),hot=h.k==='gaze'?P.W:B.hi;
  if(!h.done){
    if(h.sh==='c'){dDisc(h.x,h.y,h.r*q,hot,3+q*3,h.r*.75*q);pxRing(h.x,h.y,h.r,q>.8&&F(GS.t*20)%2?P.W:hot,2,h.r*.75);}
    else{const m=(1-q)*h.h/2;dRect(h.x+2,h.y+2+m,h.w-4,h.h-4-m*2,hot,h.soft?3+q*2:4+q*3);const c=q>.8&&F(GS.t*20)%2?P.W:hot;pxLine(h.x+1,h.y+1,h.x+h.w-2,h.y+1,c,3,2);pxLine(h.x+1,h.y+h.h-2,h.x+h.w-2,h.y+h.h-2,c,3,2);pxLine(h.x+1,h.y+1,h.x+1,h.y+h.h-2,c,3,2);pxLine(h.x+h.w-2,h.y+1,h.x+h.w-2,h.y+h.h-2,c,3,2);}
  }else{const u=(h.t-h.warn)/.28;
    if(h.k==='root'){const H0=R((1-u)*20);g.fillStyle=P.K;g.fillRect(R(h.x)-5,R(h.y)-H0,10,H0+2);g.fillStyle='#4A4244';g.fillRect(R(h.x)-4,R(h.y)-H0+2,8,H0);g.fillStyle='#6A5F5A';g.fillRect(R(h.x)-4,R(h.y)-H0+2,3,H0);g.fillStyle='#4A4244';g.fillRect(R(h.x)-2,R(h.y)-H0-4,4,7);}
    else if(h.k==='light'||h.k==='gaze'){const w=R(h.r*(1-u));dRect(h.x-w,0,w*2,h.y,h.k==='gaze'?P.W:B.hi,12);dDisc(h.x,h.y,h.r,P.W,14*(1-u),h.r*.75);}
    else if(h.k==='stamp'){dRect(h.x,h.y,h.w,h.h,u<.35?P.W:B.hi,h.soft?9*(1-u):15*(1-u));}
    else{dDisc(h.x,h.y-3,h.r*(.7+u*.4),u<.3?P.W:B.hi,15*(1-u),h.r*.8);pxRing(h.x,h.y-2,h.r*(1+u*.4),P.W,2);}}
}
function drawBoss(b,B){const s=b.id==='founders'?SP.founders[b.i]:b.id==='hermit'?SP.hermitM:SP[b.id],open=bOpen(b),x=b.x,y=b.y+6;
  if(b.id==='hermit')hermitSeat(x,y);else if(b.id==='soldier')crateSeat(x,y);else if(b.id==='manager')altarSeat(x,y);else{g.fillStyle=P.K;g.fillRect(x-22,y-4,44,12);g.fillStyle=P.D4;g.fillRect(x-21,y-3,42,4);g.fillStyle=P.G;g.fillRect(x-21,y-3,42,1);g.fillStyle=P.D3;g.fillRect(x-21,y+1,42,6);g.fillStyle=B.hi;g.fillRect(x-21,y+1,42,1);}
  if(b.gone)return;const f=GS.over||b.dead?0:(bT(b)<.5?0:1);if(b.dead){dS(s[1],x,y,false,P.D2);return;}
  dS(s[f],x,y,false,b.fl>0?P.W:null);
  if(!GS.over){if(!open){const q=bT(b)*2;pxRing(x,y-19,38,P.W,2);pxRing(x,y-19,38-q*4,B.hi,4);}else{const q=(bT(b)-.5)*2;pxRing(x,y-19,26+q*16,B.hi,5);}}
  if(bosses.length>1){const q=Math.ceil(b.hp/b.max*30);box(x-16,y+9,32,4,P.K,P.D4);g.fillStyle=B.hi;g.fillRect(x-15,y+10,q,2);}
}
function drawPlay(){if(GS.cs)return drawCS();
  const B=BM(),p=pl;g.setTransform(1,0,0,1,0,0);g.fillStyle=P.K;g.fillRect(0,0,W,H);
  const sx=GS.shake>0?R(rnd(-1,1)*Math.min(2,GS.shake)):0,sy=GS.shake>0?R(rnd(-1,1)*Math.min(2,GS.shake)):0;g.translate(sx,sy);
  g.drawImage(GS.bg,0,0);
  // third notch: the room leans toward the accent, under everything that moves
  if(OPT.corrupt&&!GS.deadT&&resK()>2){dRect(0,0,W,RH,B.lo,5+(BR.open?2:0));dRect(0,0,W,RH,B.hi,1);}
  // breath made visible around the nucleus
  if(rm.type==='core'&&!GS.thr){const t=BR.t<.5?BR.t*2:2-BR.t*2;for(const b of bosses)if(!b.dead){dDisc(b.x,b.y,50+t*50+GS.bp*10,B.lo,3+GS.bp,(50+t*50+GS.bp*10)*.75);dDisc(b.x,b.y,30+t*24,B.hi,1+GS.bp,(30+t*24)*.75);}}
  if(GS.belt){const[dx,dy]=GS.belt,o=(GS.t*30)%32;g.fillStyle=B.lo;for(let y=48;y<224;y+=32)for(let x=16;x<464;x+=32){let X=x+(dx?Math.sign(dx)*o:0),Y=y+(dy?Math.sign(dy)*o:0);X=16+((X-16)%448+448)%448;Y=32+((Y-32)%192+192)%192;for(let i=0;i<4;i++){if(dx){g.fillRect(R(X+(dx>0?i:-i)),R(Y+i),2,1);g.fillRect(R(X+(dx>0?i:-i)),R(Y+7-i),2,1);}else{g.fillRect(R(X+i),R(Y+(dy>0?i:-i)),1,2);g.fillRect(R(X+7-i),R(Y+(dy>0?i:-i)),1,2);}}}}
  drawDoors(B);
  for(const h of hz)if(!h.done||h.sh)if(!(h.done&&(h.k==='root'||h.k==='light'||h.k==='gaze')))drawHz(h,B);
  const V=rm.toCore?DIRS[rm.toCore]:null;for(const o of covers){longShadow(o,V);}
  for(const m of marks){const q=m.t/m.d;pxRing(m.x,m.y,14*(1-q)+3,B.hi,2,(14*(1-q)+3)*.6);dDisc(m.x,m.y,9*q,P.K,8,5*q);}
  if(rm.type==='shop')shopFloor();
  if(rm.type==='rest'){dS(SP.mat,240,140);if(rm.rest>0)pxRing(240,133,20+Math.sin(GS.t*2)*2,P.S,3,11);}
  for(const q of picks)if(q.k==='orb')dC(SP.orb[F(GS.t*5)%2],q.x,q.y-2);else if(q.k==='coin')dC(SP.coin[F(GS.t*4+q.x)%2],q.x,q.y-3);
  // player's breath ring: it closes on the body exactly at the peak
  if(GS.fight&&!GS.deadT){const q=toPeak();if(q<0){const r=9+(-q/(BR.P/2))*22;pxRing(p.x,p.y-1,r,q>-.2?P.W:P.S,q>-.2?1:3,r*.55);}else if(q<.2){pxRing(p.x,p.y-1,11+q*60,P.W,2,(11+q*60)*.55);}}
  if(p.syncCritTimer>0&&!GS.deadT){const n=24,k=Math.ceil(p.syncCritTimer/SYNC.crit*n);g.fillStyle='#D99B26';for(let i=0;i<k;i++){const a=-Math.PI/2+i/n*TAU;g.fillRect(R(p.x+Math.cos(a)*15)-1,R(p.y-1+Math.sin(a)*8),2,1);}}
  if(p.still){const r=auraR();dDisc(p.x,p.y-8,r,P.W,resK()>1?3:2);pxRing(p.x,p.y-8,r,P.W,2);if(p.free<=0)pxRing(p.x,p.y-8,r-3,resK()>1?'#C53030':P.G,5);}
  const list=[];for(const o of covers)list.push([o.r*16+14-(o.dy||0)*16*(o.an||0),()=>drawCover(o,B)]);
  for(const e of ents){list.push([e.y+(e.fly?14:0),()=>drawEnemy(e,B)]);}
  for(const b of bosses)list.push([b.y+4,()=>drawBoss(b,B)]);
  if(rm.type==='shop')shopList(list);
  for(const q of picks)if(q.k!=='orb'&&q.k!=='coin')list.push([q.y,()=>{const bob=Math.sin(GS.t*3)*1.5;if(q.k==='relic'){shadow(q.x,q.y,12);dS(SP.ped,q.x,q.y+4);dS(RI[q.opts?q.opts[0]:'echo'],q.x,q.y-11+bob,false,q.opts?null:P.S);}else{shadow(q.x,q.y,7);dS(q.k==='file'?SP.file:SP.medkit,q.x,q.y-2+bob);}}]);
  for(const h of hz)if(h.done&&(h.k==='root'||h.k==='light'||h.k==='gaze'))list.push([h.y,()=>drawHz(h,B)]);
  if(GS.trunks&&bosses.length&&!GS.over)for(const t of GS.trunks){const x=240+Math.cos(t.a)*68,y=134+Math.sin(t.a)*54;list.push([y+4,()=>{dDisc(x,y+4,24,P.K,8,9);dC(rot(SP.trunk,Math.atan2(Math.sin(t.a)*54,Math.cos(t.a)*68)),x,y-3);}]);}
  if(!GS.deadT||GS.deadT<.3)list.push([p.y,()=>{if(p.inv>0&&p.hitF<=0&&p.dash<=0&&F(GS.t*18)%2)return;const f=p.still?4:p.dash>0?5:p.moving?F(p.walk)%4:0,s=humC.agent[p.dir][f],j=resK()>1&&F(GS.t*11)%3===0?1:0,a=Math.atan2(p.ay-(p.y-9),p.ax-p.x);if(!p.still&&p.dir===2&&!GS.thr)agentGun(p.x,p.y-8,a,P.S);dS(s,p.x+j,p.y+1,p.fl,p.hitF>0?'#C53030':null);if(run.leaf&&p.dash<=0){const q=collar(p);drawLeaf(q[0]+j,q[1]+(p.moving&&f%2?1:0),p.fl);}if(run.sheet&&p.dash<=0)pocketSlip({x:p.x+j,y:p.y,dir:p.dir,fl:p.fl},p.moving&&f%2?1:0);if(run.shell&&p.dash<=0){const q=shoulder(p);drawCasing(q[0],q[1]+R(Math.sin(GS.t*3)),false);}if(!p.still&&p.dir!==2&&p.dash<=0&&!GS.thr)agentGun(p.x,p.y-8,a,P.S);if(p.gun>0){const c=Math.cos(a),q=Math.sin(a);dDisc(p.x+c*14,p.y-8+q*14,4,P.W,16);}if(p.hand){pxRing(p.x,p.y-9,13,'#D99B26',2);}}]);
  else list.push([p.y,()=>{dDisc(p.x,p.y,16,P.K,14,6);g.fillStyle=P.D2;g.fillRect(R(p.x)-9,R(p.y)-4,18,5);g.fillStyle=P.W;g.fillRect(R(p.x)+5,R(p.y)-5,5,5);g.fillStyle=P.K;g.fillRect(R(p.x)+7,R(p.y)-4,1,2);}]);
  for(const e of ents)shadow(e.x,e.y,e.type==='tank'?14:e.type==='stag'?12:7,e.fly?6:9);if(!GS.deadT)shadow(p.x,p.y,7);
  list.sort((a,b)=>a[0]-b[0]);for(const q of list)q[1]();
  for(const q of parts){if(q.ghost){if(F(q.t*60)%2)dS(q.ghost,q.x,q.y+1,q.fl,P.D4);}else{g.fillStyle=q.c;g.fillRect(R(q.x),R(q.y),q.s,q.s);}}
  if(GS.black>0){const l=F(GS.black*13);if(l>0){g.fillStyle=dith(P.K,l);const r=62,cy=R(p.y-8),cx=R(p.x);for(let y=0;y<RH;y++){const d=y-cy;if(Math.abs(d)>=r)g.fillRect(0,y,W,1);else{const w=F(Math.sqrt(r*r-d*d));g.fillRect(0,y,cx-w,1);g.fillRect(cx+w,y,W-cx-w,1);}}for(const e of ents){g.fillStyle=B.hi;g.fillRect(R(e.x)-3,R(e.y-e.ch),2,2);g.fillRect(R(e.x)+2,R(e.y-e.ch),2,2);}}}
  for(const b of bul)drawBullet(b,B);
  if(GS.gaze){const z=GS.gaze,f=z.t<.15?0:z.t<.3?1:2;dC(SP.gaze[z.cy>1.25?1:f],240,22);pxRing(z.x,z.y,24,z.cy>.75?P.W:P.S,z.cy>.75?1:3,18);dDisc(z.x,z.y,24*clamp(z.cy/1.25,0,1),P.W,4,18*clamp(z.cy/1.25,0,1));pxLine(240,30,z.x,z.y,P.W,1,5,GS.t*20);}
  for(const q of texts){const w=tw(q.s);dRect(q.x-w/2-2,q.y-2,w+4,11,P.K,12);txt(q.s,q.x,q.y,q.c,1);}
  // crosshair
  if(!GS.over&&!GS.deadT&&!GS.thr){const x=R(p.ax),y=R(p.ay),c=p.rel>0?P.G:P.W;for(const[a,b]of[[-6,0],[4,0],[0,-6],[0,4]]){g.fillStyle=P.K;g.fillRect(x+a-(a?0:1),y+b-(b?0:1),a?3:3,b?3:3);g.fillStyle=c;g.fillRect(x+a,y+b,a?3:1,b?3:1);}g.fillStyle=c;g.fillRect(x,y,1,1);if(p.rel>0){const q=1-p.rel/.95;g.fillStyle=P.K;g.fillRect(x-8,y+9,17,3);g.fillStyle=P.W;g.fillRect(x-7,y+10,R(15*q),1);}}
  g.setTransform(1,0,0,1,0,0);
  if(GS.flash>0){dRect(0,0,W,RH,P.W,6);}
  corrupt();drawHints(B);drawBanner(B);
  if(GS.trans){const t=GS.trans,q=t.half?1-t.t/t.d:t.t/t.d;dRect(0,0,W,RH,P.K,q*18);}
  if(GS.deadT>.9)dRect(0,0,W,RH,P.K,(GS.deadT-.9)*22);
  drawHUD(B);
}
function drawDoors(B){const open=doorsOpen();for(const s in rm.doors){const core=rm.toCore===s,D=DOOR[s];
  if(!open){const c=B.lo;if(s==='n'||s==='s'){const y=s==='n'?4:225;for(let i=0;i<8;i++){g.fillStyle=P.D4;g.fillRect(225+i*4,y,2,s==='n'?27:14);}g.fillStyle=c;g.fillRect(224,s==='n'?16:231,32,2);}else{const x=s==='w'?1:465;for(let i=0;i<8;i++){g.fillStyle=P.D4;g.fillRect(x,113+i*4,14,2);}g.fillStyle=c;g.fillRect(s==='w'?7:471,112,2,32);}}
  else{const t=F(GS.t*4)%3,c=core?B.hi:P.G;g.fillStyle=c;for(let k=0;k<3;k++){if(!core&&k)break;const o=(core?k*5+t:4)+ (s==='n'?4:2);for(let i=0;i<4;i++){const px=D.x-D.dx*0,py=D.y;if(D.dy){const y=py-D.dy*(o+i+(s==='n'?4:4));g.fillRect(px-1-i,y,2,1);g.fillRect(px-1+i,y,2,1);}else{const x=px-D.dx*(o+i+4);g.fillRect(x,py-1-i,1,2);g.fillRect(x,py-1+i,1,2);}}}}}}
function corrupt(){if(!OPT.corrupt||!pl)return;if(resK()<3||GS.deadT)return;const q=pl.res/RM()*100,n=q>90?4:2;for(let i=0;i<n;i++){const h=F(1+((GS.t*7+i*37)%4)),y=F((GS.t*53*(i+1)+i*61)%(RH-h));if((F(GS.t*10)+i)%3===0)g.drawImage(cv,0,y,W,h,i%2?1:-1,y,W,h);}
  if(F(GS.t*6)%7===0){dRect(0,F(GS.t*97)%RH,W,1,BM().hi,8);}}
function drawBanner(B){const b=GS.banner;if(!b)return; // sits on the back wall, never over the arena
  const w=clamp(b.t*6,0,1)*clamp((2.6-b.t)*5,0,1),hh=b.sub?28:17,y=2;g.fillStyle=P.K;g.fillRect(0,R(y+hh/2*(1-w)),W,R(hh*w));if(w>.9){g.fillStyle=b.c;g.fillRect(0,y,W,1);g.fillRect(0,y+hh-1,W,1);txt(b.s,W/2,y+5,b.c,1);if(b.sub)txt(b.sub,W/2,y+16,P.S,1);}}
function prompt(s,x,y,c){const w=tw(s);x=clamp(x,w/2+6,W-w/2-6);box(x-w/2-4,y-3,w+8,14,P.K,c||P.D4);txt(s,x,y,P.W,1);}
function drawHints(B){const K=KEYN();if(GS.over||GS.deadT)return;
  if(GS.tut){const s=GS.tut===5?T('tut5'):GS.tut===4?T('tut4'):GS.tut===3?T('tut3'):T('tut2');const t=s.replace('STILL',K.still);prompt(t,240,206,GS.tut===3||GS.tut===4?P.W:P.D4);if(GS.tut<5){const k=[[K.move,T('t_move')],[K.still,T('t_still')],[K.fire,T('t_fire')],[K.dash,T('t_dash')]];let x=30;k.forEach(([a,b])=>{const w=tw(a)+6;box(x,42,w,13,P.K,P.S);txt(a,x+3,45,P.W);txt(b,x+w+4,45,P.S);x+=w+tw(b)+16;});}}
  else if(run.level===0&&rm.type==='entry'&&!GS.fight&&run.st.rooms===0)prompt(T('tut1'),240,206);
  if(GS.near){const q=GS.near;prompt('['+K.use+'] '+(q.k==='file'?T('file'):q.k==='shop'?ST('see'):T('pick')),q.x,q.y-42,B.hi);}
  if(rm.type==='rest'&&dist(pl.x,pl.y,240,132)<70)prompt(rm.rest>0?T('rest')+' ['+K.still+']':T('restUsed'),240,164);
  if(GS.thr){prompt(T('throne1'),240,46,B.hi);prompt(T('throne2'),240,62);if(GS.thr.still>0){box(200,80,80,5,P.K,P.G);g.fillStyle=B.hi;g.fillRect(201,81,R(78*Math.min(1,GS.thr.still/7)),3);}}}
function bar(x,y,w,v,c,mark,seg){box(x,y,w,7,P.K,P.D4);const n=F((w-2)/3);const k=Math.ceil(v*n);for(let i=0;i<n;i++){g.fillStyle=i<k?c:P.D1;g.fillRect(x+2+i*3-(1),y+2,2,3);}if(mark){g.fillStyle=P.W;for(const m of mark)g.fillRect(x+R(m*(w-2)),y,1,2);}}
function drawHUD(B){drawCoins();const y=RH,p=pl;g.fillStyle=P.K;g.fillRect(0,y,W,30);g.fillStyle=P.D4;g.fillRect(0,y,W,1);
  // integrity and magazine
  for(let i=0;i<run.max;i++){const x=6+i*8,on=i<run.hp,low=run.hp===1&&F(GS.t*5)%2;box(x,y+5,7,8,on?(low?'#C53030':P.W):P.D1,on?null:P.D4);if(on){g.fillStyle=P.K;g.fillRect(x+2,y+7,1,2);g.fillRect(x+4,y+7,1,2);}}
  const ms=magSize();if(p.rel>0){if(F(GS.t*8)%2)txt(T('reload'),6,y+18,P.G);}else for(let i=0;i<ms;i++){g.fillStyle=i<p.ammo?p.syncCritTimer>0?'#D99B26':(has('stamp')&&(p.shots+i)%4===3?'#C53030':P.S):P.D2;g.fillRect(6+i*4,y+18,2,6);}
  // resonance, suspicion
  const X=92;const lr=T('reson'),ls=T('susp'),rk=resK(),hot=rk>2;txt(lr,X,y+5,hot&&F(GS.t*8)%2?'#C53030':P.G);bar(X+60,y+5,70,p.res/RM(),p.resFl>0?P.W:[P.S,'#D99B26','#DD6B20','#C53030','#C53030'][rk],[.4,.6,.8,.985]);txt(ls,X,y+18,P.G);bar(X+60,y+18,70,run.sus/100,'#C53030',[.4,.6,.75]);
  // breath trace: the pulse everyone shares
  const bx=232,bw=88;box(bx,y+4,bw,22,P.D1,P.D3);g.fillStyle=P.D3;g.fillRect(bx+bw/2,y+5,1,20);for(let i=0;i<bw-2;i++){const t=i/(bw-2),v=t<.5?t*2:2-t*2,h=R(Math.pow(v,1.4)*15);g.fillStyle=t<BR.t?(BR.t>=.5?B.hi:P.S):P.D4;g.fillRect(bx+1+i,y+22-h,1,t<BR.t?2:1);}
  const q=toPeak();g.fillStyle=Math.abs(q)<.2?P.W:P.G;g.fillRect(bx+1+R(BR.t*(bw-3)),y+5,1,20);if(Math.abs(q)<.2){g.fillStyle=P.W;g.fillRect(bx+bw/2-3,y+5,7,2);}
  // meditation clock: moves in steps
  const base=[31,64,92,0][run.level],cx=328;if(run.level<3){const st=F(GS.clock/5);txt(T('day')+' '+(base+F(st/4)),cx,y+5,GS.clockHold>0&&F(GS.t*6)%2?P.D4:P.W);const pr=GS.phase===1?GS.clock/PH2:GS.phase===2?(GS.clock-PH2)/(PH3-PH2):1;for(let i=0;i<10;i++){g.fillStyle=i<F(pr*10)?B.hi:P.D2;g.fillRect(cx+i*5,y+20,4,3);}}else txt('1871',cx,y+5,P.W);
  const pn='I'.repeat(rm.type==='core'?Math.max(GS.phase,GS.bp||1):GS.phase);txt(pn,cx+56,y+18,B.hi);
  if(run.power){g.drawImage(RI[run.power],390,y+7);}
  drawMap(410,y+4,66,22);
  if(rm.type==='core'&&bosses.length===1&&!GS.over&&!GS.banner){const b=bosses[0],w=200;box(140,8,w,7,P.K,P.G);const op=bOpen(b);g.fillStyle=op?B.hi:P.G;g.fillRect(142,10,R((w-4)*b.hp/b.max),3);g.fillStyle=P.K;g.fillRect(142+R((w-4)*.36),10,1,3);g.fillRect(142+R((w-4)*.7),10,1,3);}
}
function drawMap(x,y,w,h){box(x,y,w,h,P.D1,P.D3);const c=L.rooms[L.cur];if(!c)return;const ox=x+w/2-4,oy=y+h/2-2;
  for(const k in L.rooms){const r=L.rooms[k];if(!r.seen&&!r.near)continue;const X=R(ox+(r.x-c.x)*11),Y=R(oy+(r.y-c.y)*7);if(X<x+2||X>x+w-10||Y<y+2||Y>y+h-7)continue;
    const cur=r===c,col=cur?P.W:r.type==='core'?BM().hi:r.cleared?P.G:r.seen?P.G:P.D4;if(r.cleared||cur||r.type==='core')box(X,Y,8,5,col);else box(X,Y,8,5,P.D1,col);
    if(!cur&&(r.near||r.seen)){const t={relic:'#D99B26',archive:'#C53030',rest:P.W,shop:COIN}[r.type];if(t&&(r.type==='shop'||!(r.cleared&&!(r.items||[]).some(i=>i.k!=='orb'&&i.k!=='coin')&&!(r.rest>0)))){g.fillStyle=t;g.fillRect(X+3,Y+1,2,3);}}
    if(r.seen)for(const d in r.doors){const V=DIRS[d];g.fillStyle=P.G;if(V[0])g.fillRect(V[0]>0?X+8:X-3,Y+2,3,1);else g.fillRect(X+4,V[1]>0?Y+5:Y-2,1,2);}}}
