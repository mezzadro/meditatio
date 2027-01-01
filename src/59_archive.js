// The Silent Archive: floor id 7, last stop before the Military Base. Here sound is what gives the agent away.
// pl.noise is the noise meter. It fills with shots, dashes, blasts and returned shots; it drains by walking, by stopping and on carpets. Full, it wakes a Keeper.
const NOISE={cap:[100,100,70],shot:{standard:2.2,infiltrator:1.4,suppressor:8},dash:6,boom:8,bounce:2,drain:{still:20,slow:14,walk:7,carpet:16},wait:.4,after:.35,max:[2,2,1],cool:7,hurry:2.5,hear:120};
const WORD={warn:1,FUOCO:{w:104,h:44,c:'#F0783C',burn:1.1},GELO:{w:200,h:110,c:'#BFE3F0'}};   // step out of the first, stand still in the second
const WT={it:{FUOCO:'FUOCO',GELO:'GELO',hush:'SILENZIO ASSOLUTO',still:'ogni passo svelto fa rumore'},en:{FUOCO:'FIRE',GELO:'FROST',hush:'ABSOLUTE SILENCE',still:'every quick step makes noise'}};
const HUSH={warn:1,life:2.4,short:1.5,k:2.5,step:12,low:.1};
const CASE={w:60,x:[24,88,152,268,332,396],warn:1.1,slide:.32,hold:1.4,back:.35};
const BOOK={pages:[0,4,5,6],every:2,turn:.9};                                                 // the floors crossed on the way here
const INDEX={warn:1.6,fall:.5,plat:{c0:7,c1:22,r0:4,r1:12},orbit:{n:8,r:52},gap:.75};         // third phase: what is left standing, in cells
const FIRE={glow:.7,sheet:2.2,shelf:3.6,spread:.8,singe:.2};
const CUSTODE={v:30,rush:46,near:46,r:31,warn:.85,rest:1.1,calm:5};
const onArchive=()=>!!run&&run.level===7;
const hushOn=()=>!!GS.hush&&GS.hush.t>=HUSH.warn;
const noiseCap=()=>NOISE.cap[rm.type==='core'?clamp((GS.bp||1)-1,0,2):0];
const coverBi=()=>GS.book?GS.book.bi:run.level;
const cellAt=(x,y)=>clamp(F((y-1)/16),0,ROWS-1)*COLS+clamp(F(x/16),0,COLS-1);
const rugAt=(x,y)=>!!rm.rug&&!GS.book&&rm.rug[cellAt(x,y)]>0;
const isKeeper=q=>q.type==='custode';
const foesLeft=()=>marks.some(m=>!isKeeper(m))||ents.some(e=>!isKeeper(e)); // a Keeper answers to noise: it never holds a door shut
function archiveReset(){GS.book=GS.fall=GS.hush=null;GS.fire=new Map();GS.alarm=0;if(pl){pl.bind=null;pl.noise=0;pl.quiet=0;}if(AU.ctx)BGM.low(1);}

// ---- Noise -------------------------------------------------------------------------------------
function noisy(v){const p=pl;if(GS.hushT>0||!onArchive()||!GS.fight||GS.over||GS.deadT)return;p.noise=Math.min(noiseCap(),p.noise+v*(hushOn()?HUSH.k:1));p.quiet=NOISE.wait;p.nf=.22;}
const boomAt=(x,y)=>{if(dist(x,y,pl.x,pl.y)<NOISE.hear)noisy(NOISE.boom);};
function stepArchive(dt){const p=pl;p.nf=(p.nf||0)-dt;if(!onArchive())return;
  if(GS.fight&&!GS.noiseSaid&&!GS.banner&&!GS.trans&&rm.type!=='core'){GS.noiseSaid=true;const q=T('noise');banner(q[0],BM().hi,q[1]);}
  stepFire(dt);stepHush(dt);stepBook(dt);stepFall(dt);
  if(!GS.fight||GS.over){p.noise=Math.max(0,p.noise-60*dt);return;}
  const D=NOISE.drain,v=Math.hypot(p.vx,p.vy),cap=noiseCap();GS.alarm=Math.max(0,(GS.alarm||0)-dt);
  if(hushOn()&&!p.still&&v>55&&p.moving){p.noise=Math.min(cap,p.noise+HUSH.step*HUSH.k*dt);p.quiet=.2;}
  p.quiet=(p.quiet||0)-dt;if(p.quiet<=0)p.noise=Math.max(0,p.noise-dt*hushDrain()*((p.still?D.still:v<53?D.slow:D.walk)+(rugAt(p.x,p.y)?D.carpet:0)));
  if(p.noise>=cap&&!GS.alarm&&!(GS.book&&GS.book.turn>0)&&!GS.fall||p.noise>=cap&&GS.fall&&GS.fall.done&&!GS.alarm)alarm();
  if(p.noise<cap*.15){if((GS.calm=(GS.calm||0)+dt)>CUSTODE.calm&&ents.some(isKeeper))keepersOut();}else GS.calm=0;}
function alarm(){const p=pl,here=ents.filter(isKeeper),n=here.length+marks.filter(isKeeper).length,most=NOISE.max[rm.type==='core'?clamp(GS.bp-1,0,2):0];p.noise=noiseCap()*NOISE.after;GS.alarm=NOISE.cool;AU.play('custode');shake(1);
  if(n>=most){for(const e of here)e.rushT=NOISE.hurry;return;}
  const[x,y]=spawnPos(RNG(rm.seed+'keeper'+R(GS.t*60)),0);marks.push({t:0,d:1.1,x,y,type:'custode'});float(T('keeper'),p.x,p.y-32,BM().hi);}
function keepersOut(){let n=0;for(const q of ents.concat(marks))if(isKeeper(q)){n++;spark(q.x,q.y-10,14,['#B79CF0',P.D4,P.K],50,.6);}if(!n)return;ents=ents.filter(e=>!isKeeper(e));marks=marks.filter(m=>!isKeeper(m));AU.play('torchoff');}

// ---- Rooms: shelves, carpets, loose paper -------------------------------------------------------
function carveArchive(rm,r,put,sym){if(rm.type==='core'){sym(8,4);return;}if(rm.type==='shop')return;
  if(rm.type==='entry'||rm.type==='rest'||rm.type==='archive'){sym(r.int(4,7),4);return;}
  const k=r.int(0,4);if(k===0)for(let c=5;c<=8;c++)sym(c,5);else if(k===1){for(let c=6;c<=8;c++){put(c,4);put(29-c,11);}put(12,10);put(17,5);put(21,5);put(8,10);}
  else if(k===2){sym(6,4);sym(6,5);sym(11,5);}else if(k===3){for(let q=5;q<=6;q++)sym(10,q);sym(5,4);}else for(let i=0;i<9;i++)put(r.int(4,25),r.int(4,11));}
function carveCarpets(rm){const r=RNG(rm.seed+'paper'),n=COLS*ROWS;rm.rug=new Uint8Array(n);rm.paper=new Uint8Array(n);const s=solidGrid(rm),rug=(a,b,c,d)=>{for(let q=c;q<=d;q++)for(let i=a;i<=b;i++)rm.rug[q*COLS+i]=1;};
  if(rm.type==='core'){rug(3,5,6,9);rug(24,26,6,9);rug(12,17,11,12);}
  else if(r.chance(.5))rug(r.int(3,6),r.int(20,26),7,8);else{const c=r.int(7,19);rug(c,c+2,3,12);}
  if(rm.type==='rest'||rm.type==='shop'||rm.type==='entry')return;
  for(let k=0;k<(rm.type==='core'?4:6);k++){const c=rm.type==='core'?[5,24,5,24][k]:r.int(3,26),q=rm.type==='core'?[4,4,11,11][k]:r.int(3,12),a=r.int(15,26)/10;
    for(let y=3;y<13;y++)for(let x=2;x<28;x++)if(((x-c)/a)**2+((y-q)/(a*.75))**2<1&&!s[y*COLS+x]&&!rm.rug[y*COLS+x])rm.paper[y*COLS+x]=1;}}
const SPINES=['#6B2E3A','#3D5A45','#2B4A6B','#8C6A3A','#4A3A6B','#8F8578'];
function archiveFloor(rm,q,r,flat){const B=BIOMES[7];for(let y=32;y<224;y+=8){const o=(y>>3)%3*21;for(let x=16-o;x<464;x+=64){if(r()<.4)q(Math.max(16,x),y,Math.min(64,464-x),8,B.fl2);q(Math.max(16,x),y,1,8,'#2A2630');}q(16,y,448,1,'#2D2933');} // boards
  if(!flat)for(let i=0;i<22;i++)q(r.int(20,440),r.int(38,218),r.int(3,9),1,'#4C4553');}
function paintArchive(rm,q){const r=RNG(rm.seed+'sheets');for(let c=0;c<COLS;c++)for(let y=0;y<ROWS;y++){const i=y*COLS+c,X=c*16,Y=y*16;
    if(rm.rug&&rm.rug[i]){const on=(a,b)=>rm.rug[(y+b)*COLS+c+a]>0;for(let k=0;k<16;k++)for(let j=0;j<16;j++){const b=BAYER[(k&3)*4+(j&3)];if(b<11)q(X+j,Y+k,1,1,b<3?'#8A4450':'#6B2E3A');}
      if(!on(-1,0))q(X,Y,1,16,'#A9805A');if(!on(1,0))q(X+15,Y,1,16,'#A9805A');if(!on(0,-1))q(X,Y,16,1,'#A9805A');if(!on(0,1)){q(X,Y+15,16,1,'#A9805A');for(let j=1;j<16;j+=3)q(X+j,Y+16,1,2,'#A9805A');}}
    else if(rm.paper&&rm.paper[i])paintSheet(q,X,Y,rm.paper[i],r);}}
function paintSheet(q,X,Y,v,r){if(v===2){for(let k=0;k<16;k++)for(let j=0;j<16;j++)if(BAYER[((Y+k)&3)*4+((X+j)&3)]<7)q(X+j,Y+k,1,1,'#17131A');for(let k=0;k<3;k++)q(X+r.int(1,13),Y+r.int(1,13),2,1,'#6F6878');return;}
  for(let k=0;k<3;k++){const x=X+r.int(0,8),y=Y+r.int(0,8),w=r.int(5,7),h=r.int(4,6);q(x,y+h,w,1,'#1E1A22');q(x,y,w,h,k&1?'#8F8578':'#A79D8C');q(x+1,y+1,w-2,1,'#6F6878');if(h>4)q(x+1,y+3,w-3,1,'#6F6878');}}
function archiveWall(q,r){q(0,4,W,28,'#1C1821');for(let s=0;s<2;s++){const y=s?31:17;let x=0;while(x<W){const w=r.int(2,4),h=r.int(8,11);if(r()<.9){q(x,y-h,w,h,r.pick(SPINES));q(x,y-h,1,h,'#B9AFA0');if(w>2&&r()<.5)q(x+1,y-h+2,w-1,1,'#A9805A');}x+=w;}q(0,y,W,1,'#6A4A38');}for(let x=0;x<W;x+=60){q(x,4,4,28,'#4A3328');q(x,4,1,28,'#8A6248');}}

// ---- Sprites -------------------------------------------------------------------------------------
{const Lo=BIOMES[7].lo,Hh=BIOMES[7].hi,Pa='#D8CDB8',Ps='#8F8578',Wo='#5A3E30',WoH='#8A6248',Ink='#1A1524';
SP.tome=[0,1].map(f=>mk(15,11,p=>{const u=f?0:3;p(7,3,1,6,'#6B2E3A');p(1,u,6,6,'#6B2E3A');p(8,u,6,6,'#6B2E3A');p(2,u,5,5,Pa);p(8,u,5,5,Pa);p(3,u+2,3,1,Ps);p(9,u+2,3,1,Ps);p(5,u+1,2,5,P.W);p(8,u+1,2,5,P.W);}));
SP.blot=[0,1].map(f=>mk(24,18,p=>{const w=f?1:0;p(4-w,7+w,16+w*2,9-w,Ink);p(6,4+w,12,4,Ink);p(8,2+w*2,7,3,Ink);p(2-w,12,3,4,Ink);p(19+w,11,4,5,Ink);p(7,5+w,5,1,Lo);p(6,6+w,1,4,Lo);p(8,9,3,3,Hh);p(14,9,3,3,Hh);p(9,10,1,1,P.W);p(15,10,1,1,P.W);}));
SP.blotlet=[0,1].map(f=>mk(13,10,p=>{const w=f?1:0;p(2-w,4+w,9+w*2,5-w,Ink);p(4,2+w,5,3,Ink);p(4,3+w,2,1,Lo);p(4,5,2,2,Hh);p(8,5,2,2,Hh);}));
SP.marker=[0,1].map(f=>mk(14,26,p=>{p(1,15,12,10,'#4A3A6B');p(1,15,12,1,Hh);p(2,23,10,2,Pa);p(1,25,12,1,Ink);p(5,f?2:5,4,f?14:11,'#C53030');p(5,f?2:5,1,f?14:11,'#E8766E');p(4,f?0:3,6,3,'#C53030');p(6,f?1:4,2,1,P.W);}));
SP.custode=[0,1].map(f=>mk(26,36,p=>{p(5,10,16,24,'#2B2536');p(3,16,20,17,'#2B2536');p(5,10,3,23,'#4A3F5E');p(8,2,10,11,'#2B2536');p(9,1,8,2,'#4A3F5E');p(10,5,7,6,P.K);p(11,7,1,1,Hh);p(15,7,1,1,Hh);p(12,13,3,20,'#1B1724');p(3+f,33,8,2,P.K);p(15-f,33,8,2,P.K);p(20,15,4,3,'#2B2536');p(23,12,1,6,'#A9805A');p(21,18,5,7,'#A9805A');p(22,19,3,5,'#F0B44B');p(23,20,1,3,P.W);}));
SP.librarian=seated({robe:Lo,hi:'#8068B0',dk:BIOMES[7].lo2,skin:'#B9967C',skinS:'#7C5F4E',extra:(p,y)=>{p(11,0+y,14,5,Lo);p(11,0+y,14,1,Hh);p(10,3+y,3,11,Lo);p(23,3+y,3,11,Lo);p(10,3+y,1,10,'#8068B0');p(14,6+y,4,3,P.K);p(19,6+y,4,3,P.K);p(15,7+y,2,1,P.W);p(20,7+y,2,1,P.W);p(18,7+y,1,1,P.K);
  p(15,10+y,6,7,Pa);p(16,12+y,4,1,Ps);p(16,14+y,3,1,Ps);p(26,1+y,2,12,'#C53030');p(26,1+y,1,12,'#E8766E');p(10,24,16,5,'#6B2E3A');p(11,23,7,5,Pa);p(18,23,7,5,Pa);p(12,25,5,1,Ps);p(19,25,5,1,Ps);}}); // the page over the mouth, the ribbon that keeps the place
SP.cover[7]=[ // tall case, trolley of returns, lectern with a lamp
  mk(16,34,p=>{p(0,0,16,34,Wo);p(0,0,16,2,WoH);p(0,0,1,34,WoH);p(15,2,1,32,'#35241C');for(let s=0;s<3;s++){p(2,3+s*10,12,9,Ink);let x=2;for(let i=0;x<13;i++){const w=2+(i+s)%2,h=6+(i*3+s)%3;p(x,12+s*10-h,w,h,SPINES[(i*2+s)%6]);p(x,12+s*10-h,1,h,Ps);x+=w;}}}),
  mk(18,22,p=>{p(0,5,18,13,Wo);p(0,5,18,1,WoH);p(1,12,16,1,WoH);for(let i=0;i<5;i++){p(1+i*3,1+i%3,3,5-i%3+0,SPINES[i]);p(1+i*3,1+i%3,1,4,Ps);p(2+i*3,7,2,5,SPINES[(i+2)%6]);p(2+i*3,13,2,4,SPINES[(i+4)%6]);}p(1,18,3,4,P.K);p(14,18,3,4,P.K);}),
  mk(18,28,p=>{p(7,14,4,12,Wo);p(7,14,1,12,WoH);p(3,25,12,3,Wo);p(3,25,12,1,WoH);p(1,10,16,5,Wo);p(1,10,16,1,WoH);p(3,8,6,3,Pa);p(9,8,6,3,Pa);p(4,9,4,1,Ps);p(11,1,5,6,'#A9805A');p(12,2,3,4,'#F0B44B');p(13,3,1,2,P.W);p(12,0,3,1,WoH);})];
SP.caseTile=mk(CASE.w,192,p=>{p(0,0,60,192,Wo);p(0,0,2,192,WoH);p(58,0,2,192,'#35241C');for(let s=0;s<8;s++){p(3,3+s*24,54,19,Ink);let x=3;for(let i=0;x<55;i++){const w=3+(i*7+s)%3,h=12+(i*5+s*3)%6;if((i+s)%9!==4){p(x,22+s*24-h,w,h,SPINES[(i*5+s)%6]);p(x,22+s*24-h,1,h,Ps);}x+=w;}p(0,22+s*24,60,2,WoH);}},false);
ic('word',p=>{p(1,2,12,10,Pa);p(1,2,12,1,P.W);p(1,11,12,1,Ps);p(3,4,3,6,'#F0783C');p(4,3,1,3,'#F0783C');p(8,4,1,6,'#2B6CB0');p(10,4,1,6,'#2B6CB0');p(7,6,5,1,'#2B6CB0');});}

// ---- What lives among the shelves ----------------------------------------------------------------
Object.assign(ED,{tome:{hp:2,r:7,ch:8,fly:1,al:10,res:.25},blot:{hp:5,r:10,ch:8,hw:7,res:.5},blotlet:{hp:2,r:6,ch:5,res:.25},marker:{hp:6,r:8,ch:11,stat:1,res:1},custode:{hp:24,r:11,ch:15,hw:7,res:2}});
function updateArchive(e,dt,p,d,a,dx,dy){e.face=dx>0?1:-1;
  if(e.type==='tome'){ // a flock: the first to dive opens the line, the others close it
    if(e.st===0){const w=e.t*.9*e.sp+e.off*2+e.a,X=clamp(p.x+Math.cos(w)*92,28,452)-e.x,Y=clamp(p.y-10+Math.sin(w)*58,50,216)-e.y,m=Math.hypot(X,Y)||1,v=Math.min(88,m*3);e.vx=lerp(e.vx,X/m*v,dt*4);e.vy=lerp(e.vy,Y/m*v,dt*4);moveE(e,e.vx*dt,e.vy*dt);e.cool-=dt;
      if(e.cool<=0&&d<185){e.st=1;e.n=0;AU.play('page');let i=0;for(const q of ents)if(q!==e&&q.type==='tome'&&q.st===0)q.cool=Math.min(q.cool,.16*++i);}}
    else if(e.st===1){e.n+=dt;if(e.n<.34)e.a=Math.atan2(p.y-e.y,p.x-e.x);if(e.n>.56){e.st=2;e.n=0;AU.play('dash');}return 0;}
    else if(e.st===2){e.n+=dt;moveE(e,Math.cos(e.a)*205*dt,Math.sin(e.a)*205*dt);if(e.n>.66){e.st=0;e.vx=Math.cos(e.a)*80;e.vy=Math.sin(e.a)*80;e.cool=rnd(2.2,3.2);}}
    return 6;}
  if(e.type==='blot'||e.type==='blotlet'){const big=e.type==='blot',[fx,fy]=flowDir(e),k=d>58?1:-.4,v=(big?25:44)*k*(.5+.5*Math.sin(e.t*5)**2)*1.3;moveE(e,fx*v*dt,fy*v*dt);
    if(trigger(e,dt,big?2.8:2.4,big?1:2)){const n=big?GS.phase>=2?2:1:0;for(let i=-n;i<=n;i++)shoot(e,a+i*.3,big?82:96,{k:'ink',r:4});AU.play('ink');}return big?9:6;}
  if(e.type==='marker'){e.a=e.st===1&&e.n>.42?e.a:a;if(e.st===0){e.cool-=dt;if(e.cool<=0&&d<195&&!pl.bind&&los(e.x,e.y-3,p.x,p.y-3)){e.st=1;e.n=0;AU.play('warn');}}
    else{e.n+=dt;if(e.n>.72){e.st=0;e.cool=rnd(2.8,3.8);e.lash=.2;AU.play('crack');const c=Math.cos(e.a),s=Math.sin(e.a),X=pl.x-e.x,Y=pl.y-e.y,u=X*c+Y*s;if(u>0&&u<205&&Math.abs(Y*c-X*s)<9&&pl.dash<=0&&!(pl.inv>0)){pl.bind={e,x:pl.x,y:pl.y,t:2.2,r:30};AU.play('root');float(T('bound'),pl.x,pl.y-30,'#E8766E');}}}
    e.lash=(e.lash||0)-dt;return 0;}
  // the Keeper: slow, heavy, and it only came because of the noise
  e.rushT=(e.rushT||0)-dt;if(e.st===0){const[fx,fy]=flowDir(e),v=e.rushT>0?CUSTODE.rush:CUSTODE.v;moveE(e,fx*v*dt,fy*v*dt);if(F(e.t*1.6)!==F((e.t-dt)*1.6)&&d<170)AU.play('tread');
    if(d<CUSTODE.near){e.st=1;e.n=0;AU.play('warn');hz.push({sh:'c',x:clamp(e.x+dx/d*Math.min(d,26),30,450),y:clamp(e.y+dy/d*Math.min(d,26),46,216),r:CUSTODE.r,t:0,warn:CUSTODE.warn,k:'maul',by:e});}}
  else{e.n+=dt;if(e.n>CUSTODE.warn+CUSTODE.rest){e.st=0;e.n=0;}}return e.st===0?10:0;}
function maul(h){const p=pl;if(inHz(h,p.x,p.y-1)&&hurt('custode')&&run.hp>1&&!GS.deadT)run.hp--;ignite(h.x,h.y,14);} // two points, but the second never kills by itself
// a blot that bursts spits the shot back as it was: kind, size, front of the wave
function inkSplit(e){for(const s of[-1,1]){const q=mkEnemy('blotlet',e.x+s*7,e.y);q.kx=s*70;q.ky=-20;q.cool=1.2;ents.push(q);}spark(e.x,e.y-6,12,['#1A1524','#4A3A6B'],80,.5);AU.play('ink');}
function inkBack(e,b){if(b.reflected||e.type!=='blot')return;const q=Object.assign({},b,{dead:false,x:e.x,y:e.y-e.ch,skip:null});turnShot(q,Math.atan2(pl.y-9-q.y,pl.x-q.x),150,'blot');bul.push(q);noisy(NOISE.bounce);}
function stepBind(p,dt){const b=p.bind;if(!b)return;b.t-=dt;if(p.dash>0)noisy(6);if(b.t<=0||b.e.dead||b.e.stun>0||p.dash>0||GS.over){p.bind=null;spark(p.x,p.y-8,8,['#C53030','#E8766E'],60,.4);return;}
  const m=dist(p.x,p.y,b.x,b.y);if(m>b.r)moveE(p,(b.x-p.x)*(1-b.r/m),(b.y-p.y)*(1-b.r/m),true);}

// ---- Fire on paper ---------------------------------------------------------------------------------
function ignite(x,y,r){if(!rm.paper||GS.book||GS.fall)return;for(let i=0;i<rm.paper.length;i++)if(rm.paper[i]===1&&!GS.fire.has(i)&&dist(i%COLS*16+8,F(i/COLS)*16+8,x,y)<r+8)GS.fire.set(i,{t:0});
  for(const o of covers)if(o.fire===undefined&&dist(o.c*16+8,o.r*16+8,x,y)<r+11)o.fire=0;}
function lampHit(x,y){if(!onArchive()||GS.book||!rm.paper)return;const c=F(x/16),r=F((y+7)/16),o=covers.find(o=>o.c===c&&o.r===r&&o.v%3===2&&o.fire===undefined);if(!o)return;o.fire=0;ignite(o.c*16+8,o.r*16+14,16);AU.play('fire');boomAt(x,y);spark(x,y,14,['#F0B44B','#F0783C'],90,.5);}
function quench(x,y,w,h){for(const[i]of GS.fire){const X=i%COLS*16+8,Y=F(i/COLS)*16+8;if(Math.abs(X-x)<w/2&&Math.abs(Y-y)<h/2)GS.fire.delete(i);}for(const o of covers)if(o.fire>=0&&Math.abs(o.c*16+8-x)<w/2&&Math.abs(o.r*16+8-y)<h/2)o.fire=-1;}
function stepFire(dt){if(!GS.fire)GS.fire=new Map();if(!rm.paper)return;const burning=(x,y)=>{const f=GS.fire.get(cellAt(x,y));return!!f&&f.t>FIRE.glow;};
  const near=(c,r)=>{for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const i=(r+b)*COLS+c+a;if(rm.paper[i]===1&&!GS.fire.has(i))GS.fire.set(i,{t:0});const o=covers.find(o=>o.c===c+a&&o.r===r+b&&o.fire===undefined);if(o)o.fire=0;}};
  for(const[i,f]of GS.fire){const o=f.t;f.t+=dt;if(o<FIRE.glow+FIRE.spread&&f.t>=FIRE.glow+FIRE.spread)near(i%COLS,F(i/COLS));
    if(f.t>FIRE.glow+FIRE.sheet){GS.fire.delete(i);rm.paper[i]=2;const x=GS.bg.getContext('2d'),B=BIOMES[7],q=(X,Y,w,h,c)=>{x.fillStyle=c;x.fillRect(X,Y,w,h);};q(i%COLS*16,F(i/COLS)*16,16,16,B.fl);paintSheet(q,i%COLS*16,F(i/COLS)*16,2,RNG('ash'+i));}}
  for(const o of covers)if(o.fire>=0){const t=o.fire;o.fire+=dt;if(t<FIRE.glow+FIRE.spread&&o.fire>=FIRE.glow+FIRE.spread)near(o.c,o.r);if(o.fire>FIRE.glow+FIRE.shelf)o.fire=-1;}
  if(!GS.fight||GS.over)return;GS.singe=burning(pl.x,pl.y-1)?(GS.singe||0)+dt:0;if(GS.singe>singeTime())hurt('fire');GS.burn=(GS.burn||0)-dt;if(GS.burn<=0){GS.burn=.5;for(const e of ents)if(!isKeeper(e)&&burning(e.x,e.y-1))hitEnemy(e,1,'h');}}

// ---- Words on the floor ------------------------------------------------------------------------------
function castWord(w,x,y,o){const D=WORD[w];o=o||{};const W1=o.W||D.w,H1=o.H||D.h;const Z=GS.fall?PLAT():[18,34,AW-18,AH-18];hz.push(Object.assign({sh:'word',w,x:clamp(x,Z[0]+W1/2,Z[2]-W1/2),y:clamp(y,Z[1]+H1/2,Z[3]-H1/2),W:W1,H:H1,t:0,warn:WORD.warn},o));if(!o.t)AU.play('word');}
const inWord=(h,x,y)=>Math.abs(x-h.x)<h.W/2-2&&Math.abs(y-h.y)<h.H/2-2;
function stepWord(h){if(h.t<0)return;if(!h.said){h.said=1;if(h.late)AU.play('word');}if(h.t<h.warn)return;h.dead=true;const p=pl,C=WORD[h.w].c,cold=h.w==='GELO';
  for(let i=0;i<(cold?26:20);i++)spark(h.x+rnd(-h.W/2,h.W/2),h.y+rnd(-h.H/2,h.H/2),1,[C,P.W],70,.5);AU.play(cold?'crack':'fire');shake(cold?1:2);
  if(h.ally){for(const e of ents)if(!e.under&&inWord(h,e.x,e.y-1)){if(cold)e.stun=Math.max(e.stun||0,1.8);hitEnemy(e,cold?1:5,'h');}for(const b of bosses)if(!b.dead&&inWord(h,b.x,b.y))hitBoss(b,cold?3:5,'r');if(cold)for(const b of bul)if(b.o==='e'&&!b.h&&inWord(h,b.x,b.y+9))b.dead=true;if(cold)quench(h.x,h.y,h.W,h.H);else ignite(h.x,h.y,h.H/2);return;}
  for(const e of ents)if(!e.under&&!isKeeper(e)&&inWord(h,e.x,e.y-1)){if(cold)e.stun=Math.max(e.stun||0,1.2);else hitEnemy(e,3,'h');}
  if(cold){if(onArchive())quench(h.x,h.y,h.W,h.H);if(inWord(h,p.x,p.y-1)&&!GS.over){if(p.dash>0){p.dash=0;chill();noisy(NOISE.bounce);}else if(!p.still&&Math.hypot(p.vx,p.vy)>22){if(hurt('word'))chill();}}}
  else{hz.push({sh:'blaze',x:h.x,y:h.y,W:h.W,H:h.H,t:0,l:WORD.FUOCO.burn});if(onArchive()){ignite(h.x,h.y,h.H/2);boomAt(h.x,h.y);}}}
function stepBlaze(h){if(h.t>h.l)h.dead=true;else if(!GS.over&&inWord(h,pl.x,pl.y-1)){h.on=(h.on||0)+STEP;if(!has('fireproof')||h.on>INK.singe)hurt('fire');}}
// ---- Sliding cases --------------------------------------------------------------------------------------
function slideCase(i,d,late){hz.push({sh:'case',x:CASE.x[i],d,t:-(late||0),warn:CASE.warn});}
const caseLen=h=>{const t=h.t-h.warn,C=CASE;return t<0?0:192*(t<C.slide?t/C.slide:t<C.slide+C.hold?1:clamp(1-(t-C.slide-C.hold)/C.back,0,1));};
const caseBox=h=>{const l=caseLen(h);return h.d>0?[32,32+l]:[224-l,224];};
function stepCase(h){if(h.t<0)return;const C=CASE,t=h.t-h.warn;if(!h.said){h.said=1;AU.play('warn');}if(t<0)return;if(!h.done){h.done=true;AU.play('slide');}if(t>C.slide&&!h.hit){h.hit=1;AU.play('boom');shake(2);boomAt(h.x+C.w/2,clamp(pl.y,60,200));}
  if(t>C.slide+C.hold+C.back){h.dead=true;return;}const[y0,y1]=caseBox(h),in_=(x,y,m)=>x>h.x-m&&x<h.x+C.w+m&&y>y0-m&&y<y1+m,go=t<C.slide+.05,p=pl;
  for(const b of bul)if(!b.h&&in_(b.x,b.y+7,0)){b.dead=true;spark(b.x,b.y,2,['#8A6248',P.G],40,.2);}
  for(const e of ents)if(!e.orb&&in_(e.x,e.y-2,3)){if(go&&!e.fly)hitEnemy(e,8,'h');if(!e.stat)e.x=e.x<h.x+C.w/2?h.x-8:h.x+C.w+8;}
  if(!GS.over&&in_(p.x,p.y-3,5)){if(go)hurt('shelf');p.dash=0;const s=p.x<h.x+C.w/2?-1:1;for(const k of[s,-s]){const X=k<0?h.x-6:h.x+C.w+6;if(X>20&&X<460&&!bodyHit(X,p.y-3,4,3)){p.x=X;break;}}p.vx=0;}}
function stepHush(dt){const h=GS.hush;if(!h)return;const o=h.t;h.t+=dt;if(o<HUSH.warn&&h.t>=HUSH.warn){BGM.low(HUSH.low);AU.play('hush');}if(h.t>=HUSH.warn+h.l||GS.over){GS.hush=null;BGM.low(1);}}
function callHush(l){GS.hush={t:0,l:l||HUSH.life};AU.play('zero');}

// ---- Second phase: inside the book -----------------------------------------------------------------------
const PAGEC={};
function pageOf(bi){if(PAGEC[bi])return PAGEC[bi];const B=BIOMES[bi],c=bakeRoom({seed:'leaf'+bi,zone:1,doors:{},toCore:null,type:'core',depth:.2},bi,1),x=c.getContext('2d'),im=x.getImageData(0,0,W,RH),d=im.data,ramp=['#1F1A17','#2E2620','#40362C','#55483A','#7A6A54'].map(hexRGB),keep=[B.lo,B.hi].map(hexRGB);
  for(let i=0;i<d.length;i+=4){if(keep.some(k=>k[0]===d[i]&&k[1]===d[i+1]&&k[2]===d[i+2]))continue;const l=(d[i]*3+d[i+1]*6+d[i+2])/10,q=ramp[clamp(F(l/30),0,4)];d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];}x.putImageData(im,0,0);
  const q=(X,Y,w,h,k)=>{x.fillStyle=k;x.fillRect(X,Y,w,h);};for(let k=0;k<14;k++)for(let y=32;y<224;y++)for(const s of[-1,1])if(BAYER[(y&3)*4+(k&3)]<13-k)q(240+(s<0?-k-1:k),y,1,1,'#17130F');
  for(const X of[20,246]){q(X,36,214,1,'#7A6A54');q(X,219,214,1,'#7A6A54');q(X,36,1,184,'#7A6A54');q(X+213,36,1,184,'#7A6A54');}for(let i=0;i<4;i++){q(2+i*3,8+i,1,224,'#A79D8C');q(477-i*3,8+i,1,224,'#A79D8C');}return PAGEC[bi]=c;}
function setCovers(l){const keep=rm.cov;rm.cov=l;const s=solidGrid(rm);rm.cov=keep;covers=l;if(rm.type==='core')for(const c of[14,15])s[8*COLS+c]=3;rm.sg=s;}
const LEAF_COV={0:[[6,4],[23,10],[9,10],[20,4]],4:[[7,7],[22,8]],5:[[9,4],[20,11]],6:[[5,5],[24,5],[5,10],[24,10]]};
function turnLeaf(){const k=GS.book?GS.book.i+1:0,bi=BOOK.pages[k%4],old=GS.book?pageOf(GS.book.bi):GS.bg;GS.book={i:k,bi,n:0,turn:BOOK.turn,old};hz=hz.filter(h=>h.ally);bul=bul.filter(b=>b.h==='p'||b.o!=='e');GS.hush=null;BGM.low(1);pl.bind=null;GS.fire.clear();
  setCovers(LEAF_COV[bi].map(([c,r],v)=>({c,r,v})));rm.ice=null;if(bi===4){rm.ice=new Uint8Array(COLS*ROWS);icePatch(rm,7,4.5,4.6,2.6);icePatch(rm,22,11,4.6,2.6);}pageOf(bi);unstickP();AU.play('leaf');shake(2);banner(WTITLE()[bi],BIOMES[bi].hi);}
const WTITLE=()=>({0:T('sub').forest,4:T('sub').summit,5:T('sub').desert,6:T('sub').deep});
function stepBook(dt){const b=GS.book;if(b&&b.turn>0&&(b.turn-=dt)<=0){b.turn=0;b.old=null;b.due=true;}}
function drawBook(){const b=GS.book;if(!b)return;const im=pageOf(b.bi);if(!(b.turn>0))g.drawImage(im,0,0);else{const u=1-b.turn/BOOK.turn,x=R(W*(1-u*u*(3-2*u))),w=R(Math.sin(u*Math.PI)*70)+6;g.drawImage(b.old,0,0);if(x<W)g.drawImage(im,x,0,W-x,RH,x,0,W-x,RH);
    dRect(x,0,26,RH,P.K,9);g.fillStyle='#A79D8C';g.fillRect(x-w,0,w,RH);dRect(x-w,0,F(w/2),RH,'#7A6A54',8);g.fillStyle='#D8CDB8';g.fillRect(x-2,0,2,RH);for(let y=40;y<216;y+=9){g.fillStyle='#7A6A54';g.fillRect(x-w+6,y,Math.max(0,w-14),1);}}
  if(b.bi===4&&rm.ice)paintIce(rm,(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(X,Y,w,h);});}

// ---- Third phase: the Empty Index --------------------------------------------------------------------------
const PLAT=()=>{const P0=INDEX.plat;return[P0.c0*16,P0.r0*16,(P0.c1+1)*16,(P0.r1+1)*16];};
function startFall(){GS.book=null;rm.ice=null;GS.hush=null;BGM.low(1);hz=hz.filter(h=>h.ally);bul=bul.filter(b=>b.h==='p'||b.o!=='e');pl.bind=null;GS.fire.clear();setCovers([]);GS.fall={t:0,done:false};AU.play('rumble');shake(3);}
function stepFall(dt){const f=GS.fall;if(!f)return;f.t+=dt;if(f.t<INDEX.warn&&F(f.t*5)!==F((f.t-dt)*5))shake(1);if(f.done||f.t<INDEX.warn)return;f.done=true;AU.play('boom');shake(4);const Z=INDEX.plat;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(c<Z.c0||c>Z.c1||r<Z.r0||r>Z.r1)rm.sg[r*COLS+c]=3;
  const p=pl,[x0,y0,x1,y1]=PLAT(),X=clamp(p.x,x0+8,x1-8),Y=clamp(p.y,y0+9,y1-3);if(X!==p.x||Y!==p.y){p.dash=0;hurt('fall');p.x=X;p.y=Y;p.vx=p.vy=0;unstickP();}
  for(const e of ents)if(!e.fly&&(e.x<x0||e.x>x1||e.y<y0||e.y>y1))e.dead=true;}
function drawFall(B){const f=GS.fall;if(!f)return;const[x0,y0,x1,y1]=PLAT(),u=clamp((f.t-INDEX.warn)/INDEX.fall,0,1),sides=[[0,0,W,y0],[0,y1,W,RH-y1],[0,y0,x0,y1-y0],[x1,y0,W-x1,y1-y0]];
  if(u<=0){const l=F(f.t*8)%2?5:2;for(const[x,y,w,h]of sides)dRect(x,y,w,h,P.K,l+f.t*4);pxLine(x0,y0,x1,y0,P.W,4,3,GS.t*20);pxLine(x0,y1,x1,y1,P.W,4,3,-GS.t*20);pxLine(x0,y0,x0,y1,P.W,4,3,-GS.t*20);pxLine(x1,y0,x1,y1,P.W,4,3,GS.t*20);return;}
  for(const[x,y,w,h]of sides)dRect(x,y,w,h,u<1?P.K:'#0B090E',u*16);
  for(let i=0;i<9;i++){const x=(i*83+20)%W,h=40+i*37%50,q=(f.t-INDEX.warn)*(60+i*9),y=i%2?150+q:-60+q*1.4;if(y<RH&&q<330&&(x<x0-22||x>x1+4))g.drawImage(SP.caseTile,0,0,30,h,x,R(y),30,h);} // the cases go down with the floor
  for(let i=0;i<26;i++){const x=(i*97+GS.t*(6+i%5*3))%W,y=(i*59+GS.t*(9+i%4*5))%RH;if(x>x0-6&&x<x1&&y>y0-4&&y<y1+10)continue;g.fillStyle=i%3?'#4A3F5E':'#8F8578';g.fillRect(R(x),R(y),i%2?4:3,2+(F(GS.t*3+i)%2));}
  g.fillStyle='#5A3E30';g.fillRect(x0,y1,x1-x0,9);g.fillStyle='#8A6248';g.fillRect(x0,y1,x1-x0,1);for(let i=0;i<16;i++){g.fillStyle=SPINES[i*5%6];g.fillRect(x0+2+i*16,y1+2,12,5);}dRect(x0,y1+9,x1-x0,8,'#5A3E30',5);
  g.fillStyle=B.hi;g.fillRect(x0,y0,x1-x0,1);g.fillRect(x0,y0,1,y1-y0);g.fillRect(x1-1,y0,1,y1-y0);}

// ---- The Sitter of the Library -----------------------------------------------------------------------------
// 1: cases, words, silence, one a breath. 2: the book, a place for every leaf. 3: what is left of the floor, two words in a row, pages in orbit.
// Phases follow the wounds only, never the clock: each of the three is always met.
function fan(S,A,n,sp,v){for(let i=0;i<n;i++)shoot(S,A+(i-(n-1)/2)*sp,v,{k:'page',r:4,m:20});AU.play('page');}
function librarianStep(b,B,peak,start,A,S,dt){const p=pl;
  if(b.ph!==B){b.ph=B;if(B>1)keepersOut();if(B===2){turnLeaf();b.gate=Math.max(b.gate,BOOK.turn+.3);}if(B===3){startFall();b.gate=Math.max(b.gate,INDEX.warn+INDEX.fall);p.noise=Math.min(p.noise,noiseCap()*.5);}b.k=0;b.fans=0;if(B>1)return;}
  const busy=GS.book&&GS.book.turn>0||GS.fall&&GS.fall.t<INDEX.warn+INDEX.fall;if(busy)return;const shut=b.gate>0||b.stg>0;if(B===2&&GS.book&&GS.book.due&&!shut){GS.book.due=false;leafAct(b,GS.book,A);}
  if(b.fans>0&&(b.ft-=dt)<=0){b.ft=.18;b.fans--;const j=b.fans-1;fan(S,A+j*.14,B===1?5:3,.21,88+(2-b.fans)*16);}
  if(start&&!shut){b.k=(b.k||0)+1;const k=b.k;
    if(B===1){const m=(k-1)%3;if(m===0){const mine=CASE.x.reduce((o,x,i)=>Math.abs(x+30-p.x)<Math.abs(CASE.x[o]+30-p.x)?i:o,0),far=[0,1,2,3,4,5].filter(i=>Math.abs(i-mine)>1),o=far[F(rnd(far.length))];slideCase(mine,p.y<128?1:-1);slideCase(o,k%2?1:-1,.35);}
      else if(m===1)castWord((k/3|0)%2?'GELO':'FUOCO',p.x,p.y-4);else callHush();}
    else if(B===2){const Q=GS.book;if(!Q||Q.n>=BOOK.every-1){turnLeaf();return;}Q.n++;leafAct(b,Q,A);}
    else{const m=(k-1)%3;orbitFill(b);if(m<2){const first=m?'GELO':'FUOCO',then=m?'FUOCO':'GELO';castWord(first,p.x,p.y-4,{W:first==='GELO'?170:80});castWord(then,p.x+rnd(-20,20),p.y-4,{t:-INDEX.gap,late:1,W:then==='GELO'?170:80});}else callHush(HUSH.short);}}
  if(peak&&!shut){const q=!!GS.hush;
    if(B===1){b.fans=q?1:3;b.ft=0;}
    else if(B===2&&GS.book){b.fans=1;b.ft=.2;const bi=GS.book.bi,n=bi===0?11:bi===5?0:10;for(let i=0;i<n;i++)shoot(S,A+b.n*.21+(i+.5)/n*TAU,62,Object.assign({m:20},bi===0?{k:'spore'}:bi===4?{k:'ice',r:4}:{k:'bub',r:4}));if(bi===5)for(let j=0;j<4;j++)for(let i=0;i<3;i++)shoot(S,A+.4+j/4*TAU+i*.1,58+i*15,{m:20});AU.play('espit');}
    else if(B===3){let i=0;for(const s of bul)if(s.ob&&!s.h){const o=s.ob;s.ob=null;const a=Math.atan2(p.y-9-s.y,p.x-s.x)+(i++%2?.16:-.16);s.vx=Math.cos(a)*96;s.vy=Math.sin(a)*96;s.t=0;}if(i)AU.play('page');if(!q){b.fans=1;b.ft=.45;}}}}
function leafAct(b,Q,A){const p=pl,odd=Q.n%2===1,c=(x,y,r,warn,k)=>hz.push({sh:'c',x:clamp(x,30,450),y:clamp(y,46,216),r,t:0,warn,k});
  if(odd&&Q.i%2)castWord(Q.i%4===1?'GELO':'FUOCO',p.x,p.y-4);
  if(Q.bi===0)for(let j=0;j<(odd?3:2);j++){const a=A+(j-(odd?1:.5))*.6;for(let i=0;i<8;i++)c(b.x+Math.cos(a)*(34+i*21),b.y+Math.sin(a)*(34+i*21)*.85,12,.8+i*.07,'root');}
  else if(Q.bi===4){if(odd)rope(b,A);else c(p.x,p.y,24,1.05,'frost');}
  else if(Q.bi===5){if(odd)hz.push({sh:'pulse',x:b.x,y:b.y-4,t:0,sp:74,R:360,n:6});else for(let i=-1;i<=1;i++)c(p.x-Math.sin(A)*i*42,p.y+Math.cos(A)*i*34,20,1.05+Math.abs(i)*.15,'sand');}
  else for(let i=-1;i<=1;i++)c(p.x-Math.sin(A)*i*46,p.y+Math.cos(A)*i*40,20,1.05+Math.abs(i)*.15,'bubble');}
function orbitFill(b){const O=INDEX.orbit,l=bul.filter(s=>s.ob&&!s.h);if(l.length>2)return;for(let i=0;i<O.n;i++)bul.push({x:b.x,y:b.y-12,vx:0,vy:1,o:'e',d:1,r:4,t:0,k:'page',src:'librarian',ob:{b,a:i/O.n*TAU,g:0}});AU.play('page');}
function orbitStep(s,dt){const o=s.ob,O=INDEX.orbit;o.g=Math.min(1,o.g+dt*1.6);o.a+=dt*1.7;s.t=0;const r=O.r*o.g+Math.sin(GS.t*2.2)*16*o.g,x=o.b.x+Math.cos(o.a)*r,y=o.b.y-12+Math.sin(o.a)*r*.8;s.vx=-Math.sin(o.a)*80;s.vy=Math.cos(o.a)*80;s.x=x;s.y=y;if(o.b.dead)s.dead=true;}
// the last blow: a cut to zero decibels, and the room is a room again
function archiveEnd(){AU.cut0(.42);const was=GS.book||GS.fall;archiveReset();rm.ice=null;setCovers(rm.cov);if(was)GS.trans={t:0,k:null,d:.35,half:true};GS.bg=bakeRoom(rm,run.level,GS.phase);unstickP();}

// ---- What is drawn ------------------------------------------------------------------------------------------
function flame(x,y,s,i){const f=(F(GS.t*11)+i*3)%4,h=s+f%3;g.fillStyle='#C53030';g.fillRect(x-3,y-h+2,6,h);g.fillStyle='#F0783C';g.fillRect(x-2,y-h+(f&1),4,h-1);g.fillStyle='#F0B44B';g.fillRect(x-1+(f>1?1:0),y-h+4,2,Math.max(1,h-5));if(f===0){g.fillStyle='#F0783C';g.fillRect(x+1,y-h-3,1,1);}}
function drawArchiveFloor(B){if(!onArchive())return;drawBook();drawFall(B);if(!GS.fire)return;for(const[i,f]of GS.fire){const X=i%COLS*16,Y=F(i/COLS)*16;if(f.t<FIRE.glow){dRect(X,Y,16,16,'#F0783C',2+f.t/FIRE.glow*8);}else{dRect(X,Y,16,16,'#C53030',8);flame(X+5,Y+11,7,i);flame(X+12,Y+15,6,i+1);}}}
function coverFire(o,x,y,h){if(o.fire===undefined)return;if(o.fire<0){dRect(x-8,y-h,16,h,P.K,9);return;}if(o.fire<FIRE.glow){dRect(x-8,y-h,16,h,'#F0783C',2+o.fire*7);return;}dRect(x-8,y-h,16,h,'#C53030',5);for(let i=0;i<3;i++)flame(x-5+i*5,y-h+4+i%2*8,9,o.c+i);}
function drawWord(h,B){if(h.t<0)return;const C=WORD[h.w].c,q=clamp(h.t/h.warn,0,1),x=h.x-h.W/2,y=h.y-h.H/2,hot=q>.8&&F(GS.t*20)%2,c=hot?P.W:C,m=(1-q)*h.H/2;dRect(x,y+m,h.W,h.H-m*2,C,h.w==='GELO'?2+q*3:3+q*5);for(const[a,b,d,e]of[[x,y,x+h.W,y],[x,y+h.H,x+h.W,y+h.H],[x,y,x,y+h.H],[x+h.W,y,x+h.W,y+h.H]])pxLine(a,b,d,e,c,h.w==='GELO'?6:3,2,GS.t*(h.w==='GELO'?0:30));
  const s=WT[OPT.lang][h.w],k=Math.max(1,Math.min(4,F((h.W-10)/tw(s)),F((h.H-6)/8))),X=h.x,Y=h.y-4*k;txt(s,X+1,Y+1,P.K,1,k);txt(s,X,Y,c,1,k);}
function drawBlaze(h){const q=h.t/h.l;dRect(h.x-h.W/2,h.y-h.H/2,h.W,h.H,'#C53030',8*(1-q*.6));for(let i=0;i<14;i++){const x=h.x-h.W/2+6+(i*29%(h.W-12)),y=h.y-h.H/2+10+(i*17%(h.H-10));flame(R(x),R(y),q>.75?4:8,i);}}
function drawCase(h,B){if(h.t<0)return;const C=CASE;if(h.t<h.warn){const q=h.t/h.warn,l=R(6+Math.sin(GS.t*40)*1),f=q>.8&&F(GS.t*20)%2?P.W:B.hi;dRect(h.x,32,C.w,192,B.hi,2+q*4);for(const X of[h.x,h.x+C.w])pxLine(X,32,X,224,f,4,3,-GS.t*40*h.d);for(let k=0;k<4;k++){const y=48+((k*48+GS.t*90*h.d)%192+192)%192;if(y<216)for(let i=0;i<5;i++){g.fillStyle=f;g.fillRect(h.x+30-i-1,y-i*h.d,1,2);g.fillRect(h.x+30+i,y-i*h.d,1,2);}}g.drawImage(SP.caseTile,0,h.d>0?186:0,C.w,l,h.x,h.d>0?32:224-l,C.w,l);return;}
  const l=R(caseLen(h)),[y0]=caseBox(h);if(l<1)return;dRect(h.x+3,y0+3,C.w+3,l,P.K,9);g.drawImage(SP.caseTile,0,h.d>0?192-l:0,C.w,l,h.x,R(y0),C.w,l);}
function drawArchive(e,B,w){const x=R(e.x),y=e.y,hot=w||(!e.stun&&(e.type==='blot'||e.type==='blotlet')&&warning(e,e.type==='blot'?1:2)&&F(GS.t*16)%2?B.hi:null);
  if(e.type==='tome')dC(SP.tome[F(e.t*(e.st===1?18:9))%2],x+(e.st===1?F(GS.t*30)%2:0),y-11+Math.sin(e.t*4)*2,e.vx<0,w||(e.st===1&&F(GS.t*16)%2?B.hi:null));
  else if(e.type==='blot')dS(SP.blot[F(e.t*4)%2],x,y+1,e.face<0,hot);else if(e.type==='blotlet')dS(SP.blotlet[F(e.t*6)%2],x,y+1,e.face<0,hot);
  else if(e.type==='marker')dS(SP.marker[e.st===1||F(e.t*2)%2?1:0],x,y+1,false,w||(e.st===1&&F(GS.t*16)%2?P.W:null));
  else{const up=e.st===1&&e.n<CUSTODE.warn;dS(SP.custode[e.st?0:F(e.t*1.6)%2],x+(up?F(GS.t*30)%2:0),y+1-(up?2:0),e.face<0,w);dDisc(x+e.face*10,y-14,13,'#F0B44B',up?6:3);}}
function drawArchiveCues(){const p=pl;if(!onArchive())return;const B=BM();
  for(const e of ents){if(e.stun>0)continue;if(e.type==='tome'&&e.st===1){const l=Math.min(1,e.n/.34)*130,c=Math.cos(e.a),s=Math.sin(e.a);pxLine(e.x,e.y-11,e.x+c*l,e.y-11+s*l,B.hi,3,3,-GS.t*30);}
    if(e.type==='marker'&&(e.st===1||e.lash>0)){const c=Math.cos(e.a),s=Math.sin(e.a),l=e.lash>0?205:Math.min(1,e.n/.42)*205;pxLine(e.x,e.y-10,e.x+c*l,e.y-10+s*l,e.lash>0?'#E8766E':'#C53030',e.lash>0?1:3,e.lash>0?0:3,-GS.t*30);if(e.lash>0)pxLine(e.x,e.y-9,e.x+c*l,e.y-9+s*l,'#C53030');}}
  if(p.bind){const b=p.bind;pxRing(b.x,b.y-1,b.r+5,'#E8766E',2,(b.r+5)*.9);pxLine(b.e.x,b.e.y-16,p.x,p.y-9,'#C53030');pxLine(b.e.x,b.e.y-15,p.x,p.y-8,'#E8766E',3,2);}
  if(GS.fight&&!GS.deadT){const q=p.noise/noiseCap();if(p.nf>0)pxRing(p.x,p.y-8,12+(1-p.nf/.22)*(10+q*22),q>.7?'#C53030':P.S,3);if(q>.7&&F(GS.t*6)%2)txt('!',p.x+9,p.y-27,'#C53030',1);}
  const h=GS.hush;if(h){const on=h.t>=HUSH.warn,l=on?10:h.t*9,n=on?12:R(h.t*12);for(let i=0;i<n;i+=3){const k=Math.max(1,l-i*.7);dRect(0,i,W,3,P.K,k);dRect(0,RH-i-3,W,3,P.K,k);dRect(i,0,3,RH,P.K,k);dRect(W-i-3,0,3,RH,P.K,k);}if(on){const w=R(200*(1-(h.t-HUSH.warn)/h.l));g.fillStyle=P.W;g.fillRect(240-F(w/2),35,w,1);}else{const s=WT[OPT.lang].still,w=tw(s);box(240-w/2-5,38,w+10,25,P.K,F(GS.t*10)%2?P.W:P.G);txt(WT[OPT.lang].hush,240,42,P.W,1);txt(s,240,53,P.S,1);}}}
function pileSeat(x,y){const l=[[-27,6,54,'#6B2E3A'],[-24,1,49,'#3D5A45'],[-25,-4,46,'#2B4A6B']];for(const[a,b,w,c]of l){g.fillStyle=P.K;g.fillRect(x+a-1,y+b-1,w+2,6);g.fillStyle=c;g.fillRect(x+a,y+b,w,4);g.fillStyle='#D8CDB8';g.fillRect(x+a+w-9,y+b+1,9,2);g.fillStyle='#A9805A';g.fillRect(x+a+5,y+b,2,4);}}
function drawRibbon(p,j){const x=R(p.x+j)+(p.fl?-4:3),y=R(p.y),s=p.fl?-1:1;for(let i=0;i<8;i++){const q=R(Math.sin(GS.t*4+i*.7)*(p.moving?1.4:.5)*i/5);g.fillStyle=i%3?'#C53030':'#E8766E';g.fillRect(x-s*F(i/3)+q*s,y-12+i,2,1);}} // a bookmark that no longer keeps any place

// ---- The power: a word --------------------------------------------------------------------------------------------
function castPower(){const p=pl,w=(p.wordN=(p.wordN||0)+1)%2?'FUOCO':'GELO';castWord(w,p.ax,p.ay+6,w==='FUOCO'?{W:76,H:46,warn:.22,ally:true}:{W:112,H:66,warn:.22,ally:true});}
