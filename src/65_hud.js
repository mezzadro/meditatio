// HUD: life and magazine top left, map top right, the slow meters below the arena. The arena, its doors and the middle of the back wall stay free.
const MI={ // 11x11 room icons, one silhouette each
 entry:['...########','...#......#','.....#....#','.....##...#','########..#','#########.#','########..#','.....##...#','.....#....#','...#......#','...########'],
 fight:['.....#.....','...#####...','..#..#..#..','.#...#...#.','.#.......#.','####.#.####','.#.......#.','.#...#...#.','..#..#..#..','...#####...','.....#.....'],
 archive:['.####......','#....#.....','#.....#####','#.........#','#.#######.#','#.........#','#.#####...#','#.........#','#.....###.#','#.........#','###########'],
 relic:['...#####...','..#.#.#.#..','.#..#.#..#.','###########','#..#...#..#','.#.#...#.#.','.#..#.#..#.','..#.#.#.#..','...#.#.#...','....###....','.....#.....'],
 shop:['...#####...','...#####...','.#########.','...#...#...','...#.#.#...','....###....','..##.#.##..','.#.#.#.#.#.','.#..###..#.','.#...#...#.','.#########.'],
 altar:['.....#.....','....###....','...#####...','...##.##...','....###....','...........','###########','.#########.','...#...#...','...#...#...','.#########.'],
 rest:['.....#.....','....#.#....','...#...#...','..#..#..#..','.#...#...#.','#..#####..#','##...#...##','.#...#...#.','.#.......#.','.#.......#.','.#########.'],
 exit:['########...','#......#...','#.....#....','#.....##...','#.########.','#.#########','#.########.','#.....##...','#.....#....','#......#...','########...'],
 thr:['..#######..','.#.......#.','#..#####..#','#.#.....#.#','#.#..#..#.#','#.#.###.#.#','#.#..#..#.#','#.#..#..#.#','#.#..#..#.#','#.#.....#.#','###.....###'],
 core:['....###....','....###....','....###....','.....#.....','..#######..','.##.###.##.','.#..###..#.','.##.###.##.','..#######..','###########','####...####']};
function icon(k,x,y,c){g.fillStyle=c;MI[k].forEach((s,j)=>{for(let i=0;i<11;i++)if(s[i]==='#')g.fillRect(x+i,y+j,1,1);});}
const roomKind=r=>r.type==='core'?(run.level!==LAST&&r.k===L.cur&&GS.over?'altar':run.floorCleared?'exit':'core'):r.type==='fight'&&r.k===L.path[L.path.length-2]?'thr':r.type;
const roomLoot=r=>r.type==='shop'||r.rest>0||!r.cleared&&['relic','archive','rest'].includes(r.type)||(r.items||[]).some(i=>i.k!=='orb'&&i.k!=='coin');
const kindCol=k=>({relic:'#D99B26',archive:'#C53030',shop:COIN,altar:BM().hi,core:BM().hi,exit:BM().hi,thr:BM().hi}[k]||P.S);

// a panel on the back wall; it thins out when the agent walks behind it
function hudBox(x,y,w,h,line){const n=pl.y-CAM.y<60&&pl.x-CAM.x>x-12&&pl.x-CAM.x<x+w+12;if(n)dRect(x,y,w,h,P.K,7);box(x,y,w,h,n?null:P.K,line);}
// meter with thresholds: cells up to the next one are lit faintly, its tick is white and the number says how far it is
function meter(x,y,w,v,c,marks,hot,tgt){v=clamp(v,0,1);box(x,y,w,8,P.K,P.D4);const n=F((w-2)/3),k=Math.ceil(v*n-1e-6),nx=marks.find(m=>v<m-1e-6),lim=(nx||1)*n;
  for(let i=0;i<n;i++){g.fillStyle=i<k?c:i<lim?P.D4:P.D1;g.fillRect(x+2+i*3,y+2,2,4);}
  for(const m of marks)if(m<1){const X=x+1+R(m*(w-2));g.fillStyle=P.K;g.fillRect(X-1,y+1,3,6);g.fillStyle=m===nx?P.W:P.G;g.fillRect(X,m===nx?y-1:y+1,1,m===nx?10:6);}
  const p=F(v*100+1e-6),q=nx?R(nx*100):100,near=q-p<=8;if(tgt){const X=x+1+R(tgt*(w-2));g.fillStyle=P.K;g.fillRect(X-1,y-1,3,10);g.fillStyle=P.W;g.fillRect(X,y-1,1,10);txt(p+' » '+R(tgt*100),x+w+5,y+1,F(GS.t*6)%2?'#C53030':P.W);}else txt(p+'/'+q,x+w+5,y+1,near&&F(GS.t*6)%2?hot:near?P.W:P.S);}
function drawHUD(B){if(!GS.banner)drawCoins();const y=RH,p=pl,K=KEYN();g.fillStyle=P.K;g.fillRect(0,y,W,30);g.fillStyle=P.D4;g.fillRect(0,y,W,1);
  // top left: integrity, then the magazine
  const ms=magSize(),hs=Math.min(9,96/run.max),low=run.hp===1,bl=F(GS.t*5)%2;hudBox(4,4,R(Math.max(run.max*hs,ms*5))+7,24,low&&bl?'#C53030':P.D4);
  for(let i=0;i<run.max;i++){const x=R(8+i*hs),on=i<run.hp;box(x,7,8,8,on?(low&&bl?'#C53030':P.W):P.K,on?null:P.D4);if(on){g.fillStyle=P.K;g.fillRect(x+2,9,1,3);g.fillRect(x+5,9,1,3);}}
  const crit=p.syncCritTimer>0,rl=p.rel>0,rn=rl?F((1-p.rel/.85)*ms):0;
  for(let i=0;i<ms;i++){const x=8+i*5;if(rl?i<rn:i<p.ammo){g.fillStyle=rl?P.G:crit?'#D99B26':i===ms-1&&has('hotplate')&&p.res>=HOT?TAGS.threshold.c:P.W;g.fillRect(x,18,4,6);}else box(x,18,4,6,P.K,rl&&F(GS.t*8)%2?P.G:P.D4);}
  if(crit){g.fillStyle='#D99B26';g.fillRect(8,25,R((ms*5-1)*p.syncCritTimer/p.critMax),1);}
  // top right: floor, pull of the nucleus (P_eff in steps of 6%), key, nearby rooms
  hudBox(368,4,43,24,P.D4);txt(run.level!==LAST?posOf(run.level)+1+'/'+MAINS:String(MAINS+1),372,7,P.S);const pn=Math.min(6,rm.zone*2+GS.phase-1),on=peff()>0;
  for(let i=0;i<6;i++){const h=2+i;g.fillStyle=i<pn?on&&i===pn-1&&bl?P.W:B.hi:P.D3;g.fillRect(390+i*3,14-h,2,h);}
  const km=K.map.slice(0,5),kw=tw(km)+6;box(371,16,kw,10,P.D1,P.G);txt(km,374,17,P.W);
  drawMap(410,4,66,24);
  // below: power and day, the two meters, the breath
  // powers: icon, charges below, a blind that lifts as the next charge comes; a frame marks the one in hand
  const pw=run.acquiredPowers;pw.forEach((s,i)=>{const x=5+i*19,on=i===run.activePowerIndex,w=PWR[s.id];if(on&&pw.length>1)box(x-1,y+2,19,19,null,P.W);g.drawImage(RI[s.id],x,y+3);if(s.ch<1)dRect(x,y+3,17,Math.ceil(17*s.cd/w.cd),P.K,12);
    for(let k=0;k<w.max;k++){g.fillStyle=k<s.ch?P.W:P.D4;g.fillRect(x+(w.max>1?2:5)+k*7,y+23,w.max>1?6:7,2);}if(pw.length>1){box(x+10,y+13,8,9,P.K);txt(i+1,x+12,y+14,on?P.W:P.G);}});
  if(pw.length===1)txt(K.power.slice(0,3),24,y+12,P.W);const mp=pw.length>1;
  const base=[31,64,92,0,47,55,60][run.level],m4=pw.length>2,cx=m4?8+pw.length*19:mp?64:42;if(run.level!==LAST){const st=F(GS.clock/5);txt((m4?'':T('day')+' ')+(base+F(st/4)),cx,y+6,GS.clockHold>0&&F(GS.t*6)%2?P.D4:P.W);const pr=GS.phase===1?GS.clock/PH2:GS.phase===2?(GS.clock-PH2)/(PH3-PH2):1;for(let i=0;i<10;i++){g.fillStyle=i<F(pr*10)?B.hi:P.D2;g.fillRect(cx+i*(m4?3:mp?4:5),y+20,m4?2:mp?3:4,3);}}else txt('1871',cx,y+6,P.W);
  txt('I'.repeat(rm.type==='core'?Math.max(GS.phase,GS.bp||1):GS.phase),cx+(m4?17:mp?43:54),y+(m4?6:18),B.hi);
  const X=122+Math.max(0,pw.length-4)*19,rk=resK(),RC=['#D99B26','#DD6B20','#C53030','#C53030','#C53030'];
  const mw=pw.length>5?90:pw.length>4?108:130;
  txt(T('reson'),X,y+6,rk>2&&F(GS.t*8)%2?'#C53030':P.S);meter(X+60,y+5,mw,p.res/RM(),p.resFl>0?P.W:rk?RC[rk-1]:P.S,RT,RC[rk],GS.gaze?RT[0]:0);
  if(onDesert()&&p.thermalExposure>.01){g.fillStyle=p.sun?B.hi:P.G;g.fillRect(X+60,y+14,R(mw*p.thermalExposure),2);}
  txt(T('susp'),X,y+18,P.S);meter(X+60,y+17,mw,run.sus/100,'#C53030',[.4,.6,.75,1],'#C53030');
  const bx=386,bw=88;box(bx,y+4,bw,22,P.D1,P.D3);g.fillStyle=P.D3;g.fillRect(bx+bw/2,y+5,1,20);for(let i=0;i<bw-2;i++){const t=i/(bw-2),v=t<.5?t*2:2-t*2,h=R(Math.pow(v,1.4)*15);g.fillStyle=t<BR.t?(BR.t>=.5?B.hi:P.S):P.D4;g.fillRect(bx+1+i,y+22-h,1,t<BR.t?2:1);}
  const q=toPeak();g.fillStyle=Math.abs(q)<.2?P.W:P.G;g.fillRect(bx+1+R(BR.t*(bw-3)),y+5,1,20);if(Math.abs(q)<.2){g.fillStyle=P.W;g.fillRect(bx+bw/2-3,y+5,7,2);}
  drawSynHud(X+60+mw+37,y);
  drawSagesHud(B);
  // boss: on the wall opposite the only door
  if(rm.type==='core'&&bosses.length===1&&!GS.over&&!GS.banner){const b=bosses[0],w=180,x=150,Y=rm.doors.n||GS.gaze?229:8;box(x,Y,w,7,P.K,P.G);const op=bOpen(b);g.fillStyle=op?B.hi:P.G;g.fillRect(x+2,Y+2,R((w-4)*b.hp/b.max),3);g.fillStyle=P.K;g.fillRect(x+2+R((w-4)*.36),Y+2,1,3);g.fillRect(x+2+R((w-4)*.7),Y+2,1,3);}
}
// active synergies as marks of their tag, and one next step: what is missing and how far it is
function drawSynHud(x,y){const S=synergyResolverState,a=S.active,n=S.next,m=F((384-x)/7);a.slice(0,a.length>m?m-1:m).forEach((k,i)=>tagMark(SYNX[k].tag,x+i*7,y+6,accOf(k)));if(a.length>m)txt('+',x+(m-1)*7,y+5,P.S);
  if(GS.syn&&F(GS.t*8)%2&&a.length<=m)box(x+a.indexOf(GS.syn.id)*7-1,y+5,7,7,null,P.W);
  if(n){const t=nextTag(n);tagMark(t,x,y+19,TAGS[t].c);txt(n.have+'/'+n.need,x+8,y+18,n.need-n.have===1?P.W:P.G);}
  // the name of a new one, low on the arena, never in the middle
  if(GS.syn&&!GS.banner){const s=SYNX[GS.syn.id],c=accOf(s.id),t=UP('on')+' — '+L2(s)[0],w=tw(t)+22;box(240-w/2,RH-19,w,14,P.K,c);tagMark(s.tag,240-w/2+6,RH-15,c);txt(t,240-w/2+16,RH-16,P.W);}}
function drawMap(x,y,w,h){box(x,y,w,h,P.D1,P.D4);const c=L.rooms[L.cur];if(!c)return;const ox=x+w/2-4,oy=y+h/2-2;
  for(const k in L.rooms){const r=L.rooms[k];if(!r.seen&&!r.near)continue;const X=R(ox+(r.x-c.x)*11),Y=R(oy+(r.y-c.y)*7);if(X<x+2||X>x+w-10||Y<y+2||Y>y+h-7)continue;
    const cur=r===c,col=cur?P.W:r.type==='core'?BM().hi:r.seen?P.G:P.D4;if(r.cleared||cur||r.type==='core')box(X,Y,8,5,col);else box(X,Y,8,5,P.D1,col);
    if(!cur&&r.type!=='core'&&roomLoot(r)){g.fillStyle=kindCol(r.type==='fight'?'relic':r.type);g.fillRect(X+3,Y+1,2,3);}
    if(r.seen)for(const d in r.doors){const V=DIRS[d];g.fillStyle=P.G;if(V[0])g.fillRect(V[0]>0?X+8:X-3,Y+2,3,1);else g.fillRect(X+4,V[1]>0?Y+5:Y-2,1,2);}}}

// ---- Full map: rooms on rings around the nucleus. Rings are the zones, angles follow the real doors as far as they can.
const MCX=156,MCY=138,mapCache=new WeakMap();
const ringR=z=>z>2?[0,0]:run.level===3?[84,70]:[[116,98],[80,68],[44,38]][z];
function mapLayout(L){if(mapCache.has(L))return mapCache.get(L);const r=RNG(L.seed+'map'),ks=Object.keys(L.rooms),N=ks.length,ix={},E=[];ks.forEach((k,i)=>ix[k]=i);
  for(const k of ks)for(const d in L.rooms[k].doors){const j=ix[L.rooms[k].doors[d]];if(ix[k]<j)E.push([ix[k],j,DIRS[d][0],DIRS[d][1]]);}
  const S=36,at=(i,s)=>{const q=ringR(L.rooms[ks[i]].zone),a=s/S*TAU;return[Math.cos(a)*q[0],Math.sin(a)*q[1]];},cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const cost=P=>{let c=0;for(let i=0;i<N;i++)for(let j=0;j<i;j++){const d=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);if(d<36)c+=(36-d)*7;}
    E.forEach(([a,b,dx,dy],n)=>{const A=P[a],B=P[b],vx=B[0]-A[0],vy=B[1]-A[1],l=Math.hypot(vx,vy)||1;c+=l*.12+(1-(vx*dx+vy*dy)/l)*16;
      for(let i=0;i<N;i++)if(i!==a&&i!==b){const t=clamp(((P[i][0]-A[0])*vx+(P[i][1]-A[1])*vy)/l/l,0,1),d=Math.hypot(P[i][0]-A[0]-vx*t,P[i][1]-A[1]-vy*t);if(d<15)c+=40+(15-d)*8;}
      for(let m=0;m<n;m++){const[e,f]=E[m];if(e===a||e===b||f===a||f===b)continue;if(cr(A,B,P[e])*cr(A,B,P[f])<0&&cr(P[e],P[f],A)*cr(P[e],P[f],B)<0)c+=90;}});return c;};
  let best=null,bc=1e9;for(let t=0;t<8;t++){const s=ks.map(()=>r.int(0,S-1)),P=s.map((v,i)=>at(i,v));let c=cost(P);for(let n=0;n<420;n++){const i=r.int(0,N-1),o=P[i];P[i]=at(i,r.int(0,S-1));const q=cost(P);if(q<=c)c=q;else P[i]=o;}if(c<bc){bc=c;best=P;}}
  const out={cost:bc};ks.forEach((k,i)=>out[k]=[R(MCX+best[i][0]),R(MCY+best[i][1])]);mapCache.set(L,out);return out;}
function arrow(d,x,y,c){g.fillStyle=c;const V=DIRS[d];for(let i=0;i<4;i++)for(let j=-i;j<=i;j++)g.fillRect(x+3-V[0]*(i-2)+(V[0]?0:j),y+3-V[1]*(i-2)+(V[1]?0:j),1,1);}
function mapPanel(){const pos=mapLayout(L),close=()=>{pop();AU.muffle(false);AU.play('ui');};let t=0;
  return{map:true,update(){t+=STEP;if(inp.hit('map')||inp.hit('pause')||inp.hit('back'))close();},draw(){
    const B=BM(),N=T('mk'),c=L.rooms[L.cur],known=r=>r.seen||r.near,bl=F(t*3)%2===0;
    dRect(0,0,W,H,P.K,10);dRect(16,8,280,254,P.K,12);box(294,8,170,254,P.K);box(16,8,448,254,null,P.S);g.fillStyle=P.S;g.fillRect(16,8,448,14);txt(T('t_map')+(run.level!==LAST?' '+(posOf(run.level)+1)+'/'+MAINS:''),22,12,P.K);txt('['+KEYN().map+'] '+T('mapX'),458,12,P.K,2);
    for(const z of run.level===3?[2]:[0,1,2]){const q=ringR(z);dDisc(MCX,MCY,q[0],B.lo2,[2,4,7][z],q[1]);pxRing(MCX,MCY,q[0],P.D4,z===2?2:4,q[1]);}
    // links: the way to the nucleus in the accent colour, still unknown stretches dotted
    for(const k in L.rooms){const r=L.rooms[k];for(const d in r.doors){const o=L.rooms[r.doors[d]],main=L.path.includes(k);if(r.toCore!==d)continue;
      const kn=r.seen||o.seen;if(!kn&&!main)continue;const[a,b]=pos[k],[e,f]=pos[o.k];
      if(kn){pxLine(a,b,e,f,main?B.hi:P.G);if(main)Math.abs(e-a)>Math.abs(f-b)?pxLine(a,b+1,e,f+1,B.hi):pxLine(a+1,b,e+1,f,B.hi);if(main)pxLine(a,b,e,f,P.W,2,10,-F(t*12)+1200);}else pxLine(a,b,e,f,P.D4,2,3);}}
    for(const k in L.rooms){const r=L.rooms[k],[x,y]=pos[k],K=roomKind(r),cur=r===c,core=r.type==='core';
      if(!known(r)&&!core){if(L.path.includes(k))box(x-3,y-3,7,7,P.K,P.D4);continue;}
      const m=roomLoot(r),col=cur?P.K:core||m&&K!=='rest'&&K!=='fight'&&K!=='thr'?kindCol(K):r.seen?P.S:P.G;
      box(x-9,y-9,19,19,P.K);box(x-8,y-8,17,17,cur?P.W:r.seen?P.D3:P.K,cur?P.W:core?B.hi:r.seen?P.S:P.D4);
      if(!r.seen&&!core){g.fillStyle=P.K;for(let i=-6;i<8;i+=4){g.fillRect(x+i,y-8,2,1);g.fillRect(x+i,y+8,2,1);g.fillRect(x-8,y+i,1,2);g.fillRect(x+8,y+i,1,2);}}
      icon(K,x-5,y-5,col);if(m&&!cur&&r.seen){box(x+5,y-10,6,6,'#D99B26',P.K);}
      if(cur){const q=bl?11:12;g.fillStyle=P.W;for(const sx of[-1,1])for(const sy of[-1,1]){g.fillRect(x+(sx<0?-q:q-4),y+sy*q,5,1);g.fillRect(x+sx*q,y+(sy<0?-q:q-4),1,5);}}}
    // side column: where you are, where the doors lead, what the icons mean
    const X=304;g.fillStyle=P.D4;g.fillRect(X-10,28,1,228);txt(T('here'),X,29,P.G);icon(roomKind(c),X,41,P.W);txt(N[roomKind(c)],X+17,43,P.W);
    let y=58;for(const d of['n','e','s','w'])if(c.doors[d]&&L.rooms[c.doors[d]]){const o=L.rooms[c.doors[d]],m=c.toCore===d;arrow(d,X+2,y,m?B.hi:P.S);txt(N[roomKind(o)],X+17,y,m?B.hi:P.S);y+=11;}
    g.fillStyle=P.D4;g.fillRect(X,104,150,1);
    const G=run.level===3?['entry','fight','rest','relic','thr','core']:['entry','fight','archive','relic','shop','rest','thr','core','altar'];(run.floorCleared?G.filter(k=>k!=='altar').map(k=>k==='core'?'exit':k):G).forEach((k,i)=>{icon(k,X,108+i*13,kindCol(k));txt(N[k],X+17,110+i*13,P.S);});
    const ly=227;g.fillStyle=P.D4;g.fillRect(X,ly,150,1);box(X,ly+5,9,9,P.D3,P.S);txt(T('mSeen'),X+13,ly+6,P.S);box(X+76,ly+5,9,9,P.K,P.D4);txt(T('mNew'),X+89,ly+6,P.S);
    box(X+2,ly+19,6,6,'#D99B26',P.K);txt(T('mLoot'),X+13,ly+18,P.S);
  }};}
