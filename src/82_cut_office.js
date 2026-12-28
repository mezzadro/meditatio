// Scene three: the Manager. An endless symmetrical floor, one keystroke, one last sheet.
const DESK={};
function desk(hand,scr,head){const id=hand+scr+head;if(DESK[id])return DESK[id];const col={b:'#2B6CB0',r:'#C53030',o:P.D1}[scr],hi={b:'#6FA4DC',r:'#E58A84',o:P.D2}[scr];
  return DESK[id]=mk(30,27,p=>{
    if(head==='x'){p(9,11,13,5,P.S);p(9,11,5,1,P.W);p(4,10,9,7,P.D2);p(5,12,6,5,P.G);p(6,14,3,1,P.K);p(14,14,8,2,P.S);p(20,14,3,2,P.G);}
    else{const d=head==='l'?-2:head==='r'?1:0;p(9,8,12,8,P.S);p(9,8,5,1,P.W);p(14,9,2,5,'#C53030');p(11,0,8,8,P.D2);p(11,0,3,1,P.D4);p(12+(d<0?-1:d>0?1:0),2,6,6,P.G);
      if(head==='d'){p(13,6,1,1,P.K);p(16,6,1,1,P.K);}else if(head==='w'){p(12,3,2,2,P.W);p(16,3,2,2,P.W);p(13,4,1,1,P.K);p(16,4,1,1,P.K);p(14,6,2,1,P.K);}else{const y=head==='u'?3:4;p(13+d,y,2,1,P.W);p(16+d,y,2,1,P.W);}}
    p(0,16,30,3,P.G);p(0,16,30,1,P.S);p(1,19,28,6,P.D4);p(1,19,28,1,P.D2);p(3,21,8,3,P.D3);p(19,21,8,3,P.D3);p(1,25,3,2,P.D2);p(26,25,3,2,P.D2);
    p(21,7,9,9,P.D1);p(22,8,7,6,col);p(22,8,7,1,hi);if(scr!=='o'){p(23,10,4,1,hi);p(23,12,3,1,hi);}
    if(head!=='x'){p(10,15,10,1,P.D2);const L=hand===0?12:hand===1?15:10;const R0=hand===0?15:hand===1?12:10;p(9,L,3,2,P.G);p(18,R0,3,2,P.G);}
  });}
function altarSeat(x,y){const q=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(x+X,y+Y,w,h);};q(-27,3,54,10,P.K);q(-26,4,52,8,P.D3);q(-26,4,52,1,P.G);q(-23,-5,46,11,P.K);q(-22,-4,44,9,P.D4);q(-22,-4,44,3,P.S);q(-22,-4,44,1,P.W);q(-22,1,44,1,P.D2);for(const X of[-19,-6,7])q(X,2,12,2,P.D3);q(-26,8,52,1,'#C53030');}
function robot(x,y,m,a,b,red){const L=17,ex=x+m*Math.cos(a)*L,ey=y-14-Math.sin(a)*L,hx=ex+m*Math.cos(b)*14,hy=ey-Math.sin(b)*14,seg=(X0,Y0,X1,Y1,c,w)=>{g.fillStyle=c;for(let i=0;i<=16;i++)g.fillRect(R(lerp(X0,X1,i/16))-(w>>1),R(lerp(Y0,Y1,i/16))-(w>>1),w,w);};
  shadow(x,y,11);box(x-8,y-7,16,9,P.D4,P.K);g.fillStyle=P.G;g.fillRect(R(x)-7,y-6,14,1);seg(x,y-6,x,y-14,P.K,6);seg(x,y-14,ex,ey,P.K,6);seg(ex,ey,hx,hy,P.K,5);seg(x,y-6,x,y-14,P.G,4);seg(x,y-14,ex,ey,P.S,4);seg(ex,ey,hx,hy,P.S,3);
  g.fillStyle=red?'#C53030':'#2B6CB0';g.fillRect(x-1,y-15,2,2);g.fillRect(R(ex)-1,R(ey)-1,2,2);g.fillStyle=P.K;g.fillRect(R(hx)-3,R(hy)-1,7,5);g.fillStyle=P.G;g.fillRect(R(hx)-2,R(hy),2,3);g.fillRect(R(hx)+1,R(hy),2,3);}
function sheet(x,y,t){x=R(x);y=R(y);if(t){g.fillStyle=P.K;g.fillRect(x-4,y-1,9,4);g.fillStyle=P.W;g.fillRect(x-3,y,7,2);return;}g.fillStyle=P.K;g.fillRect(x-3,y-4,7,9);g.fillStyle=P.W;g.fillRect(x-2,y-3,5,7);g.fillStyle=P.G;g.fillRect(x-1,y-1,3,1);g.fillRect(x-1,y+1,2,1);}
function bakeFloor(){const c=newC(W,RH),x=c.getContext('2d'),B=BIOMES[2],q=(X,Y,w,h,k)=>{x.fillStyle=k;x.fillRect(X,Y,w,h);};q(0,0,W,RH,B.fl);for(let j=0;j<15;j++)for(let i=0;i<30;i++)if((i+j)&1)q(i*16,j*16,16,16,B.fl2);
  // tubes overhead: hard blue bars of light between the rows, denser toward the altar, no wall in sight
  for(let y=0;y<RH;y++)for(let X=0;X<W;X++){const b=BAYER[(y&3)*4+(X&3)],r=((y-4)%36+36)%36,l=(r<9?6:2)+5*Math.max(0,1-Math.hypot(X-240,(y-130)*1.4)/170);if(b<l)q(X,y,1,1,b<l*.5?B.lo:B.lo2);const e=Math.min(X,W-1-X,y*1.3,(RH-1-y)*1.3);if(b<12-e*.4)q(X,y,1,1,P.K);}
  for(const X of[193,286])for(let y=0;y<RH;y+=4)q(X,y,1,2,B.lo);return c;}
function offLayout(){const d=[];for(let j=0;j<7;j++)for(let i=0;i<5;i++)for(const m of[-1,1]){const x=240+m*(66+i*40),y=24+j*36;if(Math.abs(x-pl.x)<26&&y-pl.y>-16&&y-pl.y<34)continue;d.push({x,y,m,i,j});}return d;}
const PRT=[[212,82],[268,82],[212,206],[268,206]].map(([x,y])=>({x,y}));
function offRoom(c,o){ // o: hand, scr, heads(d), slide, arms phase, red, printers
  g.drawImage(c.fl,0,0);if(o.red)dRect(0,0,W,RH,'#C53030',o.red);if(o.halo!==undefined)halo(o.halo,o.scr==='r'?BIOMES[2]:{lo:'#2B6CB0',hi:'#6FA4DC'},1);
  for(const q of c.pile)if(q.o<o.pile)sheet(q.x,q.y,q.f);
  const list=[],a=o.arm*TAU/8;for(const d of c.desks){const x=d.x+d.m*o.slide;if(x<-20||x>W+20)continue;list.push([d.y,()=>{dDisc(x,d.y,15,P.K,8,4);dS(desk(o.hand,o.scr,o.head(d)),x,d.y+1);}]);}
  for(const p of PRT)if(dist(p.x,p.y,pl.x,pl.y)>22)list.push([p.y,()=>dS(SP.printer[o.print?1:0],p.x+(p.x<240?-1:1)*o.slide*.6,p.y+1)]);
  for(const m of[-1,1])list.push([158,()=>robot(240+m*(42+o.slide*.6),158,-m,1.25+Math.sin(a)*.4,.35+Math.cos(a)*.55,o.scr==='r')]);
  list.push([146,()=>{altarSeat(240,146);dS(SP.manager[o.bf],240,146);if(o.eyes)openEyes(240,146);}]);if(o.agent!==false)list.push([pl.y,()=>csAgent(R(pl.x),R(pl.y),false)]);
  list.sort((p,q)=>p[0]-q[0]).forEach(q=>q[1]());}
function spew(c,s,from,to){ // printers never stop: one sheet per printer per tick, on fixed ballistic steps
  PRT.forEach((p,i)=>{for(let k=Math.max(F(from),F(s)-7);k<=Math.min(F(s),to);k++){const t=s-k;if(t<0)continue;const h=hash('sp'+i+'-'+k),a=(h%628)/100,v=5+(h>>10)%7;sheet(p.x+Math.cos(a)*v*t,p.y-14-Math.sin(Math.min(1,t/6)*Math.PI)*20+t*3.4,F(t*2+i)%3===0);}});}
function founderSeal(x,y,k){ // the three seats, inside one closed breath
  for(const r of[50,48])pxRing(x,y,r,k);pxRing(x,y,44,k,3);for(let i=0;i<3;i++){const s=SP.founders[i][0],X=x+[0,-20,20][i],Y=y+[2,32,32][i];g.drawImage(tint(s,P.W),R(X-s.width/2),R(Y-s.height)-2);dS(s,X,Y,false,k);for(const e of[-3,1]){g.fillStyle=P.W;g.fillRect(X+e,Y-29,2,1);}}g.fillStyle=k;g.fillRect(x-34,y+33,68,2);}
function bigSheet(c,s,kind){g.fillStyle=P.K;g.fillRect(0,0,W,RH);dRect(0,0,W,RH,BIOMES[2].lo2,5);const x=70,y=11,w=340,h=218,n=F(clamp((s-23)/3.5,0,1)*h/4)*4;dRect(x+5,y+5,w,n,P.K,16);
  g.save();g.beginPath();g.rect(x,y,w,n);g.clip();g.fillStyle=P.W;g.fillRect(x,y,w,h);g.fillStyle=P.S;g.fillRect(x,y,w,1);for(let i=0;i<22;i++)for(const X of[x+4,x+w-8]){g.fillStyle=P.S;g.fillRect(X,y+4+i*10,4,4);}
  g.fillStyle=P.G;for(let i=0;i<4;i++){g.fillRect(x+18,y+14+i*6,[46,60,38,52][i],2);g.fillRect(x+w-18-[40,54,48,30][i],y+14+i*6,[40,54,48,30][i],2);}founderSeal(240,68,P.K);
  box(x+w-98,y+178,78,28,null,P.D4);g.fillStyle=P.G;g.fillRect(x+18,y+184,120,2);g.fillRect(x+18,y+191,96,2);g.fillRect(x+18,y+198,108,2);
  if(kind==='obey'&&s>=33){const q='0'+run.agent,X=x+w-59;box(x+w-92,y+181,66,22,null,'#C53030');box(x+w-91,y+182,64,20,null,'#C53030');txt(q,X,y+185,'#C53030',1,2);}
  if(s>=28){txt(T('order1'),240,y+128,'#C53030',1,2);txt(T('order2'),240,y+150,'#C53030',1,2);for(let i=0;i<70;i++){const z=hash('od'+i);g.fillStyle=P.W;g.fillRect(x+16+z%308,y+126+(z>>10)%40,1,1);}}
  g.restore();if(n<h){g.fillStyle=P.D2;g.fillRect(x-14,y+n-3,w+28,7);g.fillStyle=P.S;g.fillRect(x-14,y+n-3,w+28,1);g.fillStyle='#C53030';g.fillRect(R(x+((s*90)%w)),y+n-1,8,3);}
  if(kind==='steal'&&s>=34){const m=clamp((s-34)/2,0,1);for(let i=0;i<47;i++){const e=hash('rp'+(i>>1))%4,X=x+w-70+e-F(i*.9);g.fillStyle=P.G;g.fillRect(X-1,y+171+i,2,1);g.fillStyle='#101722';g.fillRect(X+1,y+171+i,x+w-X-1,1);}if(m<1){const X=x+w-60,Y=y+190-F(m*3)*14;box(X-30,Y-10,60,22,P.W,P.K);g.fillStyle=P.D4;g.fillRect(X-24,Y-5,48,1);g.fillRect(X-24,Y+5,48,1);}}}
const OFFICE={
 pre(c,full,from,r){c.desks=offLayout();c.fl=bakeFloor();c.pile=[...Array(120)].map((_,i)=>({x:r.int(196,284),y:r.int(20,232),f:r.chance(.4),o:i/120}));},
 light(){AU.droneTo(.045,120);},
 preUp(c,o,s,at,dt,P0){const full=c.end===48;
  if((o===0||at(0))&&!c.b0){c.b0=1;AU.breath(1,P0/2);if(full)AU.play('hum');}if(at(7))AU.play('ding');if(at(8.5))AU.play('slide');
  if(s>10&&s<24&&F(o*2)!==F(s*2))AU.play('key');if(s>10&&s<24&&F(o/3)!==F(s/3))AU.play('print');if(at(16))AU.breath(1,P0/2);
  if(at(24)){AU.droneTo(0,90);AU.hush(true);}if(at(26)){AU.hush(false);AU.play('clack');c.gl=.05;}
  if(at(32)){AU.droneTo(.055,150);AU.breath(1,P0/2);}if(at(40)){AU.breath(0,P0/2);c.gl=.05;}
  if(s>32&&s<c.end-3&&F(o*4)!==F(s*4))AU.play('key');if(at(c.end-3))AU.play('slide');},
 preDraw(c,s,B){const full=c.end===48,alarm=s>=26,b=(s%16)/16,L=c.end-3,up=s>L?Math.pow((s-L)/3,2)*300:0,hold=s>=24&&s<32,dx=Math.sign(pl.x-240)*(Math.abs(pl.x-240)>30?1:0);
  offRoom(c,{hand:hold?2:F(s*(alarm?4:2))%2,scr:alarm?'r':'b',head:d=>{if(!alarm)return'd';const q=pl.x-d.x;return Math.abs(q)<34?(pl.y<d.y?'u':'w'):q<0?'l':'r';},slide:up,arm:hold?3:F(s),red:alarm?Math.min(3,(s-26)*.8):0,halo:s>=24&&s<32?undefined:b,pile:clamp(s/40,.1,1),print:!hold&&F(s*2)%2,bf:s<24?(b<.5?0:1):s<32?1:b<.5?0:1,agent:!full||s>=13});
  if(!hold)spew(c,s,full?0:14,L);else spew(c,24,16,24);
  if(full&&s<13){ // inside the lift: steel doors, a floor that stops counting
    const q=F(clamp((s-8.5)/3.5,0,1)*60)/60*236;for(const m of[-1,1]){const X=m<0?-q:240+q;g.fillStyle=P.D4;g.fillRect(R(X),0,240,RH);g.fillStyle=P.G;for(let i=0;i<6;i++)g.fillRect(R(X+20+i*40),0,1,RH);dRect(X,0,240,70,P.K,7);dRect(X,170,240,70,P.K,7);g.fillStyle=P.K;g.fillRect(R(m<0?X+238:X),0,2,RH);g.fillStyle=P.S;g.fillRect(R(m<0?X+236:X+2),0,2,RH);}
    g.fillStyle=P.K;g.fillRect(0,0,W,30);g.fillRect(0,0,24,RH);g.fillRect(W-24,0,24,RH);box(214,11,52,16,P.D1,P.G);const n=s<7?String(Math.max(33,Math.min(39,33+F(s)))):'40';txt(n,240,15,s<7?P.S:F(s*2)%2?'#C53030':P.W,1);
    const a=humC.agent[2][0],k=4,Y=RH-a.height*k+14;for(const[ox,oy]of[[-1,0],[1,0],[0,-1]])g.drawImage(tint(a,P.G),0,0,a.width,a.height,240-a.width*k/2+ox,Y+oy,a.width*k,a.height*k);g.drawImage(a,0,0,a.width,a.height,240-a.width*k/2,Y,a.width*k,a.height*k);
  }
  if(s>=24&&s<30)g.drawImage(cv,120,66,240,120,0,0,W,RH);
  if(alarm&&s>=30){const l0=Math.min(9,(s-30)*2+3);for(let i=0;i<5;i++){const l=l0-i*1.8,m=i*6;if(l>0){dRect(m,m,W-m*2,6,B.hi,l);dRect(m,RH-m-6,W-m*2,6,B.hi,l);dRect(m,m+6,6,RH-m*2-12,B.hi,l);dRect(W-m-6,m+6,6,RH-m*2-12,B.hi,l);}}csAgent(R(pl.x),R(pl.y),false);}
 },
 endPre(){AU.play('door');},
 post(c,kind,r){c.end=44;c.desks=offLayout();c.fl=bakeFloor();c.pile=[...Array(120)].map((_,i)=>({x:r.int(196,284),y:r.int(20,232),f:r.chance(.4),o:i/120}));
  c.fall=[...Array(420)].map((_,i)=>({x:r.int(4,W-4),y:r.int(12,RH-4),o:7+i/420*13+r(),l:4+r()*3,a:r()*TAU,f:r.chance(.4)}));c.lx=clamp(pl.x+(pl.x>240?-16:16),20,W-20);c.ly=clamp(pl.y+3,40,RH-14);},
 postUp(c,o,s,at,dt,P0){const spare=c.kind==='spare';
  if(s<4&&F(o*4)!==F(s*4))AU.play('key');if(at(.5))AU.play('print');
  if(at(4)){AU.play('halt');c.gl=.05;}if(at(6))spare?AU.breath(1,P0/2):(AU.play('dull'),AU.play('slump'),shake(1));
  if(at(9))AU.nz(P0*.9,{f:2600,to:1500,v:.09,a:P0*.4});if(spare&&at(14))AU.breath(0,P0/2);
  if(at(21))AU.play('leafdown');if(at(22))AU.hush(true);if(at(23))AU.hush(false);for(let n=23;n<26.5;n+=.5)if(at(n))AU.play('print');
  if(at(28)){AU.play('stamp');AU.play('boom');shake(2);c.gl=.05;}
  if(c.kind==='obey'&&at(33)){AU.play('stamp');shake(1);}if(c.kind==='steal'){if(at(34))AU.play('rip');if(at(39)){run.sheet=true;AU.play('leaf');}}if(spare&&at(35)){AU.breath(1,P0/2);AU.droneTo(.03,130);}},
 postDraw(c,s,B){const spare=c.kind==='spare',stop=s>=4;
  if(s>=23&&!(c.kind==='steal'&&s>=37)){bigSheet(c,s,c.kind);return;}
  offRoom(c,{hand:stop?2:F(s*4)%2,scr:stop?'o':'r',head:d=>!stop?'d':s<6?'d':spare?'w':'x',slide:0,arm:stop?4:F(s*2),red:stop?0:2,halo:spare&&s>=6?((s-6)%16)/16:undefined,pile:1,print:0,bf:stop&&!spare?1:0,eyes:s<(spare?12:99),agent:false});
  if(!stop)spew(c,s+8,0,99);else if(s<6)spew(c,12,0,99);
  for(const q of c.fall){const t=(s-q.o)/q.l;if(t<0)continue;if(t>=1)sheet(q.x,q.y,q.f);}
  if(s>8)dRect(0,0,W,RH,P.W,clamp((s-8)*.3,0,4));
  csAgent(R(pl.x),R(pl.y),false);
  for(const q of c.fall){const t=(s-q.o)/q.l;if(t>=0&&t<1){const k=F(t*14)/14;sheet(q.x+Math.sin(q.a+k*9)*7,lerp(-10,q.y,k),F(k*14+q.a)%3===0);}}
  if(s>=16){const t=F(clamp((s-16)/5,0,1)*20)/20,x=R(c.lx+Math.sin(t*9)*14*(1-t)),y=R(lerp(-14,c.ly,t));g.fillStyle=P.K;g.fillRect(x-7,y-8,15,18);g.fillStyle=P.W;g.fillRect(x-6,y-7,13,16);g.fillStyle=P.K;g.fillRect(x-2,y-5,5,5);g.fillStyle='#C53030';g.fillRect(x-4,y+3,9,1);g.fillRect(x-4,y+5,7,1);}
  if(c.kind==='steal'&&s>=37){g.setTransform(1,0,0,1,0,0);const ox=clamp(R(pl.x)-120,0,W-240),oy=clamp(R(pl.y)-70,0,RH-120);if(s<39)drawSlip(pl.x+lerp(14,0,F((s-37)*4)/8),pl.y-lerp(-2,11,F((s-37)*4)/8));if(s>=39&&s<40)pxRing(pl.x,pl.y-10,(s-39)*14+3,P.K,2);g.drawImage(cv,ox,oy,240,120,0,0,W,RH);}
 }};
function drawSlip(x,y){x=R(x);y=R(y);g.fillStyle=P.K;g.fillRect(x-1,y-1,5,6);g.fillStyle=P.W;g.fillRect(x,y,3,4);g.fillStyle='#C53030';g.fillRect(x,y+2,2,1);}
function pocketSlip(p,b){if(p.dir!==2)drawSlip(p.x+(p.dir===1?(p.fl?-3:1):2),p.y-11+(b||0));}
