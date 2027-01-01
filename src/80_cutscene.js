// Cutscenes. One clock `s` counts sixteenths of a breath: every picture and every cue hangs on it.
// The live room is suspended while GS.cs exists; a finished scene stays on screen (done) until the next one opens.
const CS={rx:240,ry:146,gc:null};
const SCN=()=>({1:BASE,2:OFFICE,4:SUMMIT,5:DUNES,6:ABYSS,7:STACKS})[run.level]||null, csOn=id=>id!=='founders'; // the forest lives in this file
const KEEP={0:'leaf',1:'shell',2:'sheet',4:'rime',5:'dune',6:'tide',7:'ribbon'}; // what a stolen connection leaves on the agent
const csHas=k=>!CS.pv&&(META.cs||[]).includes(k);
function csSeen(k){if(!CS.pv&&!csHas(k)){META.cs=(META.cs||[]).concat(k);saveMeta();}}
function startPre(){
  const from=Object.keys(rm.doors)[0],D=DOOR[from],X=SCN(),key='pre'+run.level,full=!csHas(key),r=RNG(rm.seed+'cs');csSeen(key);
  const bugs=[];for(let i=0;i<200&&bugs.length<34;i++){const a=r()*TAU,q=40+r()*50,x=240+Math.cos(a)*q,y=130+Math.sin(a)*q;if(Math.abs(x-240)<24&&y<150&&y>104||bugs.some(b=>dist(b.x,b.y,x,y)<10)||dist(x,y,pl.x,pl.y)<16)continue;bugs.push({x:R(x),y:R(y),a:r.int(0,7)/8*TAU,fly:r.chance(.3)});}
  const s=full?0:22;GS.cs={id:'pre',dark:full?2:1,fade:full?1.2:.4,lit:0,s,end:full?48:38,rate:1,P:[4,3.6,3.2][GS.phase-1]||4,t:0,hold:0,armed:false,gl:0,from,D,bugs,bg:full&&!X?bakeCorridor(from):null,
    drops:[...Array(210)].map(()=>({x:r.int(0,W-1),y:r()*RH,v:.8+r()*.4,l:r.int(6,11)})),deer:from==='e'?-1:1,banner:GS.banner};if(X)X.pre(GS.cs,full,from,r);
  GS.banner=null;pl.dir=D.dx?1:D.dy>0?2:0;pl.fl=D.dx>0;pl.moving=false;AU.rain(0);AU.droneTo(0,90);
}
function startPost(kind,then){const X=SCN(),k='post'+run.level+kind,full=!csHas(k),r=RNG(rm.seed+kind);csSeen(k);csGrey();
  const a=Math.atan2(140-pl.y,240-pl.x);pl.dir=Math.abs(Math.cos(a))>.6?1:Math.sin(a)>0?0:2;pl.fl=pl.dir===1&&Math.cos(a)<0;pl.moving=false;
  const from=Object.keys(rm.doors)[0];GS.cs={id:'post',kind,then,s:0,end:32,rate:full?1:2,P:4,t:0,hold:0,armed:false,gl:0,from,D:DOOR[from],deer:pl.x>240?-1:1,bugs:[],
    sp:[...Array(150)].map((_,i)=>({x:r.int(-14,14),y:-r.int(2,32),a:r()*TAU,q:r()*.9+.1,o:4.5+r()*5,w:r()<.5?1:-1,b:r()<.3?2:1})),
    gr:[...Array(110)].map(()=>({a:r()*TAU,o:9+r()*11,l:3+r()*2})),
    drops:[...Array(210)].map(()=>({x:r.int(0,W-1),y:r()*RH,v:.8+r()*.4,l:r.int(6,11)}))};if(X)X.post(GS.cs,kind,r);
  AU.droneTo(0,90);
}
function csEnd(){const c=GS.cs;AU.hush(false);AU.rain(0);BR.t=0;BR.i=0;BR.peak=BR.start=false;const X=SCN();if(CS.pv){endPreview();return;}
  if(c.id==='pre'&&X){GS.cs=null;GS.banner=c.banner;pl.inv=Math.max(pl.inv,.8);X.endPre(c);}
  else if(c.id==='pre'){const q=GS.bg.getContext('2d');q.fillStyle=P.D2;for(const p of csRoots)p.forEach((v,i)=>{if(i>7&&i%4)q.fillRect(v[0],v[1],i<p.length*.5?3:2,2);});GS.cs=null;GS.banner=c.banner;pl.inv=Math.max(pl.inv,.8);AU.play('splash'); // the held rain falls: this is the starting signal
    for(const d of c.drops)parts.push({x:d.x,y:d.y,vx:0,vy:60,t:0,l:rnd(.15,.5),c:P.S,s:1,grav:900});}
  else{c.done=true;c.s=c.end;if(c.kind==='steal')run[KEEP[run.level]]=true;c.wind=0;c.then();}
}
function updateCS(dt){const c=GS.cs;if(c.done)return;if(c.id==='sages')return updateSagesCS(dt);c.t+=dt;c.gl-=dt;const o=c.s;c.s=Math.min(c.end,c.s+dt/c.P*16*c.rate);const s=c.s,at=n=>o<n&&s>=n,P0=c.P/c.rate,X=SCN();
  updateFx(dt);
  // holding USE skips; a key already down when the scene opens does not count
  if(!inp.down('use'))c.armed=true;c.hold=c.armed&&inp.down('use')?c.hold+dt:0;if(c.hold>.45){csEnd();return;}
  if(c.id==='pre'){
    // the door shuts on black: nothing but his breath, then the picture seeps back in through the dither
    if(c.dark>0){const d=c.dark;c.s=o;c.dark-=dt;if(d>.9&&c.dark<=.9)AU.breath(0,.9);if(c.dark<=0){if(X)X.light();else{AU.rain(.2);AU.droneTo(.05,110);}}return;}
    c.lit+=dt;
    if(X)X.preUp(c,o,s,at,dt,P0);else{
    if((o===0||at(0))&&!c.b0){c.b0=1;AU.breath(1,P0/2);}if(at(8))AU.breath(0,P0/2);if(at(16))AU.breath(1,P0/2);
    if(s<15&&c.end===48&&F(o/2)!==F(s/2))AU.play('step');
    const v=s<20?1:s<24?[1,.7,.4,.15][F(s-20)]:0;for(const d of c.drops){d.y+=v*d.v*330*dt;if(d.y>RH){d.y-=RH+8;d.x=F(rnd(W));}}
    if(s>=20&&s<24)AU.rain(.2*v);
    if(at(24)){AU.rain(0);AU.droneTo(0,90);AU.hush(true);}
    if(at(26)){AU.hush(false);AU.play('snap');c.gl=.05;}
    if(at(32)){AU.droneTo(.05,130);AU.breath(1,P0/2);}if(at(40)){AU.breath(0,P0/2);c.gl=.05;}}
  }else if(X)X.postUp(c,o,s,at,dt,P0);
  else if(c.kind==='spare'){
    if(at(8)){AU.breath(1,P0/2);AU.droneTo(.04,150);}if(at(16))AU.breath(0,P0/2);if(at(24))AU.breath(1,P0/2);
    if(s>8){AU.rain(Math.min(.09,(s-8)*.02));for(const d of c.drops){d.y+=d.v*(s<12?120:330)*dt;if(d.y>RH){d.y-=RH+8;d.x=F(rnd(W));}}}
  }else{
    if(at(4)){AU.play('spore');c.gl=.05;}
    for(const n of[11,14,17])if(at(n))AU.play('dull');if(at(19.5)){AU.play('dull');shake(1);}
    if(c.kind==='obey'){if(at(20))AU.tone(92,P0*.7,{w:'sawtooth',v:.07,a:.3,to:78});for(const n of[25,26.5,28,29.5])if(at(n)){AU.play('cement');shake(n===29.5?2:1);}}
    else if(at(28))AU.play('leaf');
  }
  if(c.s>=c.end)csEnd();
}

// ---- Baked pieces ----------------------------------------------------------------------------
function bakeCorridor(from){const hor=from==='w'||from==='e',to=OPP[from],doors={};doors[to]='x';doors[from]='x';
  const c=bakeRoom({seed:rm.seed+'cor',zone:2,doors,toCore:to},0,GS.phase),x=c.getContext('2d'),r=RNG(rm.seed+'trk'),put=(q,X,Y)=>x.drawImage(q,R(X-q.width/2),R(Y-q.height/2));
  // uprooted trunks, thrown clear of the lane the agent walks
  const T0=[];if(hor)for(let i=0;i<9;i++){T0.push([36+i*52,68+r.int(-8,6),r()*.7-.35+(i%2?Math.PI:0)],[40+i*52,192+r.int(-6,8),r()*.7-.35+(i%2?0:Math.PI)]);}
  else for(let i=0;i<6;i++)for(const k of[-1,1])T0.push([240+k*66+r.int(-6,6),52+i*32,r()*.6-.3+(k<0?Math.PI:0)],[240+k*150+r.int(-20,20),56+i*32,r()*TAU]);
  T0.sort((a,b)=>a[1]-b[1]);for(const[X,Y,a]of T0){const q=rot(SP.trunk,a);x.globalAlpha=1;x.drawImage(tint(q,P.K),R(X-q.width/2)+2,R(Y-q.height/2)+5);put(q,X,Y);}
  return c;}
const rockSeam=(x,y)=>{const u=x+y*1.7+Math.sin(y*.11)*9+Math.sin(x*.05)*12;return u%74<1.3&&Math.sin(x*.07+y*.13)>-.35||(y+Math.sin(x*.09)*3|0)%37===0&&Math.sin(x*.045+y)>.45;}; // what was under the snow
function csGrey(){ // colour and bare versions of the clearing, joined by a dithered front
  const a=GS.bg.getContext('2d').getImageData(0,0,W,RH),b=new ImageData(W,RH),d=a.data,e=b.data,pal=[P.D2,P.D3,P.D4,run.level===1?P.S:P.G].map(hexRGB),seam=hexRGB(P.G),thr=new Float32Array(W*RH),clay=run.level===5?clayMap():null;
  for(let y=0;y<RH;y++)for(let x=0;x<W;x++){const i=y*W+x,p=i*4,l=(d[p]*.3+d[p+1]*.59+d[p+2]*.11)/255,fl=x>15&&x<464&&y>31&&y<224;const k=l<.06&&!fl?hexRGB(P.K):fl&&clay?(clay[i]?pal[1]:l>.45?pal[2]:pal[3]):fl&&run.level===4&&(l>.55||rockSeam(x,y))?pal[2]:fl&&run.level===1?(l<.06?pal[2]:(x%64===16||y%48===32)?seam:pal[3]):fl?(l<.17||l>.3&&l<.4&&d[p]>d[p+1]?pal[2]:pal[3]):pal[l<.12?0:l<.3?1:2];
    e[p]=k[0];e[p+1]=k[1];e[p+2]=k[2];e[p+3]=255;thr[i]=Math.hypot(x-240,(y-140)*1.2)+BAYER[(y&3)*4+(x&3)]*2.2;}
  const c=newC(W,RH),x=c.getContext('2d');CS.gc={c,x,a:new Uint32Array(d.buffer),b:new Uint32Array(e.buffer),out:x.createImageData(W,RH),thr,r:-1};}
function csFloor(r){const G=CS.gc;r=F(r/3)*3;if(G.r!==r){G.r=r;const o=new Uint32Array(G.out.data.buffer);for(let i=0;i<o.length;i++)o[i]=G.thr[i]<r?G.b[i]:G.a[i];G.x.putImageData(G.out,0,0);}g.drawImage(G.c,0,0);}
const csRoots=(()=>{const r=RNG('roots'),L=[];for(let i=0;i<13;i++){let a=i/13*TAU+r()*.3,x=240,y=144,p=[];const n=r.int(26,44);for(let k=0;k<n;k++){a+=(r()-.5)*.5;x+=Math.cos(a)*3;y+=Math.sin(a)*2.5;p.push([R(x),R(y)]);}L.push(p);}return L;})();
function drawRoots(k){if(k<=0)return;for(const c of[0,1,2])for(const p of csRoots){const n=F(p.length*k);for(let i=4;i<n;i++){const w=i<p.length*.4?4:i<p.length*.75?3:2;g.fillStyle=[P.K,'#4A4244','#6A5F5A'][c];if(c===0)g.fillRect(p[i][0]-1,p[i][1]-1,w+2,w+2);else if(c===1)g.fillRect(p[i][0],p[i][1],w,w);else if(i%3)g.fillRect(p[i][0],p[i][1],w-1,1);}}}
function hermitSeat(x,y){dDisc(x,y+1,25,P.K,16,8);dDisc(x,y,24,'#4A4244',16,7);dDisc(x-2,y-2,20,'#6A5F5A',7,4);g.fillStyle='#3D5A45';g.fillRect(x-22,y-1,7,2);g.fillRect(x+13,y+2,8,2);g.fillStyle='#5E8069';g.fillRect(x-20,y-1,3,1);}
const disC={};
function hermitFade(k){if(k<=0)return SP.hermitM[0];k=Math.min(17,F(k));if(disC[k])return disC[k];const s=SP.hermitM[0],c=newC(s.width,s.height),x=c.getContext('2d');x.drawImage(s,0,0);for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(BAYER[(j&3)*4+(i&3)]+(j/c.height*6)<k*1.3)x.clearRect(i,j,1,1);return disC[k]=c;}
function openEyes(x,y){for(const e of[-3,1]){g.fillStyle=P.W;g.fillRect(x+e,y-30,2,2);g.fillStyle=P.K;g.fillRect(x+e+(e<0?1:0),y-29,1,1);}}
function drawLeaf(x,y,fl,big){x=R(x);y=R(y);const k=fl?-1:1,q=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(k>0?x+X:x+2-X-w,y+Y,w,h);};
  if(big){q(-2,-3,8,6,P.K);q(-1,0,5,2,'#5E8069');q(0,-2,5,3,'#5E8069');q(1,-2,4,1,'#9CC7A8');q(-2,1,2,1,'#9CC7A8');}
  else{q(-1,-2,6,5,P.K);q(0,-1,4,3,'#5E8069');q(1,-1,3,1,'#9CC7A8');q(0,1,1,1,'#9CC7A8');}}
const collar=p=>[p.x+(p.dir===1?(p.fl?0:-3):2),p.y-14];

// ---- Picture -----------------------------------------------------------------------------------
function csAgent(x,y,walk){const f=walk?F(GS.cs.t*8)%4:0;shadow(x,y,7);dS(humC.agent[pl.dir][f],x,y+1,pl.fl);if(run.leaf){const q=collar({x,y,dir:pl.dir,fl:pl.fl});drawLeaf(q[0],q[1],pl.fl);}if(run.shell){const q=shoulder({x,y,dir:pl.dir,fl:pl.fl});drawCasing(q[0],q[1]+R(Math.sin(GS.cs.t*3)),false);}if(run.sheet)pocketSlip({x,y,dir:pl.dir,fl:pl.fl});if(run.rime)drawRime({x,y},0);if(run.dune)drawDune({x,y,fl:pl.fl},0);if(run.tide)drawTide({x,y},0);if(run.ribbon)drawRibbon({x,y,fl:pl.fl},0);}
function csBug(b,a){const x=b.x,y=b.y-(b.fly?9:0),ca=R(Math.cos(a)),sa=R(Math.sin(a));if(b.fly){g.fillStyle=P.K;g.fillRect(x-1,b.y,3,1);}
  g.fillStyle=P.K;g.fillRect(x-2,y-2,5,4);g.fillRect(x+ca*3-1,y+sa*2-1,3,3);g.fillStyle='#D99B26';g.fillRect(x-1,y-1,3,2);if(b.fly){g.fillRect(x-3,y-2,1,2);g.fillRect(x+3,y-2,1,2);}g.fillStyle=P.W;g.fillRect(x+ca*3,y+sa*2,1,1);}
function csDeer(c,alert){const x=240+c.deer*62,v=!alert?0:c.D.dx?(c.D.dx===-c.deer?2:1):c.D.dy<0?3:1;shadow(x,122,13);dS(SP.deer[v],x,123,c.deer<0);}
function drawRain(c,held,n){for(let i=0;i<(n===undefined?c.drops.length:n);i++){const d=c.drops[i],x=d.x,y=R(d.y);g.fillStyle=i%3?P.G:P.S;g.fillRect(x,y,1,held?3:d.l);if(held){g.fillStyle=P.W;g.fillRect(x,y+2,1,2);}}}
function halo(b,B,k){const t=b<.5?b*2:2-b*2;dDisc(240,140,50+t*50,B.lo,4*k,(50+t*50)*.75);dDisc(240,140,30+t*24,B.hi,2.5*k,(30+t*24)*.75);}
function drawCS(){if(GS.cs.id==='sages')return drawSagesCS();const c=GS.cs,B=BM(),s=c.s,b=(s%16)/16,x0=CS.rx,y0=CS.ry;
  g.setTransform(1,0,0,1,0,0);g.fillStyle=P.K;g.fillRect(0,0,W,H);const sh=shk();
  const X=SCN();if(X){if(c.id==='pre')X.preDraw(c,s,B);else{g.translate(sh,sh);X.postDraw(c,s,B);}g.setTransform(1,0,0,1,0,0);}
  else if(c.id==='pre'){
    const q=c.bg?clamp((s-1)/14,0,1):1,V=[c.D.dx*W,c.D.dy*RH],ox=-F(V[0]*(1-q)),oy=-F(V[1]*(1-q)),alert=s>=26;g.translate(ox,oy);
    g.drawImage(GS.bg,0,0);if(c.bg&&q<1)g.drawImage(c.bg,V[0],V[1]);
    drawRoots(1);halo(b,B,s>=24&&s<32?.5:1);
    for(const o of covers)drawCover(o,B);
    const list=[[122,()=>csDeer(c,alert)],[y0,()=>{hermitSeat(x0,y0);dS(SP.hermitM[s<24?(b<.5?0:1):s<32?1:b<.5?0:1],x0,y0);}]];
    const da=Math.atan2(c.D.y-140,c.D.x-240);for(const u of c.bugs)list.push([u.y,()=>csBug(u,alert?da:u.a)]);
    const w=c.bg?clamp(s/15,0,1):1,ax=lerp(c.D.x+c.D.dx*170,pl.x,w),ay=lerp(c.D.y+(c.D.dx?4:0)+c.D.dy*110,pl.y,w);list.push([ay,()=>csAgent(R(ax),R(ay),w<1)]);
    list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());g.setTransform(1,0,0,1,0,0);
    drawRain(c,s>=24);
    if(s>=26){const L=Math.min(12,(s-26)*1.6);for(let i=0;i<7;i++){const l=L-i*1.7,m=i*6;if(l<=0)break;dRect(m,m,W-m*2,6,B.hi,l);dRect(m,RH-m-6,W-m*2,6,B.hi,l);dRect(m,m+6,6,RH-m*2-12,B.hi,l);dRect(W-m-6,m+6,6,RH-m*2-12,B.hi,l);}csAgent(R(ax),R(ay),false);}
    // hard cut to a 2x close-up while the forest holds its breath and turns; whole pixels only
    if(s>=24&&s<30)g.drawImage(cv,120,70,240,120,0,0,W,RH);
  }else{g.translate(sh,sh);const spare=c.kind==='spare',fr=spare?0:clamp((s-8)/11,0,1)*330,list=[];
    csFloor(fr);drawRoots(spare?1:F((1-clamp((s-11)/8.5,0,1))*12)/12);
    if(spare&&s>8)halo(((s-8)%16)/16,B,Math.min(1,(s-8)/4));
    if(c.kind==='obey')for(let q=0;q<4;q++){const t=[25,26.5,28,29.5][q];if(s<t)break;for(let j=-Math.min(q,2);j<=Math.min(q,2);j++)for(let i=-q;i<=q;i++)if(Math.max(Math.abs(i),Math.abs(j))===q||q===3&&Math.abs(i)===3){const X=232+i*16,Y=134+j*16;g.fillStyle=s-t<.5?P.W:P.S;g.fillRect(X,Y,16,16);g.fillStyle=P.W;g.fillRect(X,Y,16,1);g.fillStyle=P.D4;g.fillRect(X,Y+15,16,1);g.fillRect(X+15,Y,1,16);g.fillRect(X+3,Y+4,1,1);}}
    for(const o of covers){const d=Math.hypot(o.c*16+8-240,(o.r*16+8-140)*1.2);if(d>fr)list.push([o.r*16+14,()=>{const q=SP.cover[0][o.v%3];dS(d<fr+34?sieve(q):q,o.c*16+8,o.r*16+17);}]);}
    if(spare&&s>=20)list.push([122,()=>csDeer(c,s<25)]);
    if(spare)list.push([y0,()=>{hermitSeat(x0,y0);const cl=s>=12;dS(SP.hermitM[cl&&((s-8)%16)>=8?1:0],x0,y0);if(!cl)openEyes(x0,y0);}]);
    else if(s<13)list.push([y0,()=>{if(s<11.5)hermitSeat(x0,y0);const k=(s-4)/7*17;if(k<17)dS(hermitFade(k),x0,y0);if(s<5.5)openEyes(x0,y0);}]);
    list.push([pl.y,()=>csAgent(R(pl.x),R(pl.y),false)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
    if(!spare){ // spores leave the body, circle with the front and draw the green inward
      for(const p of c.sp){const t=s-p.o;if(t<0||t>9+p.q*6)continue;const e=clamp(t/9,0,1),q=e*(24+p.q*150),a=p.a+p.w*t*.16;g.fillStyle='#D99B26';g.fillRect(R(x0+p.x*(1-e)+Math.cos(a)*q),R(y0+p.y*(1-e)+Math.sin(a)*q*.75-e*6),p.b,p.b);}
      for(const p of c.gr){const t=(s-p.o)/p.l;if(t<0||t>1)continue;const q=clamp((p.o-8)/11,0,1)*330*(1-t*t);if(q>250)continue;g.fillStyle=t<.5?'#5E8069':'#3D5A45';g.fillRect(R(240+Math.cos(p.a)*q),R(140+Math.sin(p.a)*q/1.2),2,1);}
    }
    if(c.kind==='obey'&&s>=19){const y=R(lerp(-20,84,clamp((s-19)/5,0,1)));if(s>=24){for(let i=0;i<44;i++){const w=4+i;g.fillStyle=dith(P.W,2);g.fillRect(240-w,y+6+i,w*2,1);}}dC(SP.odrone[F(c.t*20)%2],240,y);if(F(c.t*4)%2){g.fillStyle='#C53030';g.fillRect(239,y+3,2,2);}}
    if(c.kind==='steal'&&s>=20){const q=clamp((s-20)/8,0,1),T0=collar(pl),x=lerp(240,T0[0],q),y=lerp(132,T0[1],q)-Math.sin(q*Math.PI)*30+(q<1?R(Math.sin(s*1.6)*3):0);drawLeaf(x+(q<1?R(Math.cos(s*1.6)*5):0),y,q<1?F(s/2)%2:pl.fl,q<1);if(s>=28&&s<29)pxRing(T0[0]+1,T0[1],(s-28)*14+3,P.W,2);}
    if(c.kind==='steal'&&s>=26){g.setTransform(1,0,0,1,0,0);g.drawImage(cv,clamp(R(pl.x)-120,0,W-240),clamp(R(pl.y)-70,0,RH-120),240,120,0,0,W,RH);}
    if(spare)drawRain(c,s<8,F(c.drops.length*clamp(s/6,0,1)));
    g.setTransform(1,0,0,1,0,0);
  }
  for(const q of parts){if(!q.ghost){g.fillStyle=q.c;g.fillRect(R(q.x),R(q.y),q.s,q.s);}}
  if(c.gl>0&&OPT.corrupt)for(let i=0;i<5;i++){const y=[31,78,117,152,196][i],h=[5,9,3,12,4][i];g.drawImage(cv,0,y,W,h,i%2?1:-1,y,W,h);}
  if(c.id==='pre'){if(c.dark>0){g.fillStyle=P.K;g.fillRect(0,0,W,H);}else if(c.lit<c.fade)dRect(0,0,W,H,P.K,16-F(c.lit/c.fade*16));}
  // rigid 1px framing and one line of file
  if(c.dark>0&&!c.hold)return;
  g.fillStyle=P.K;g.fillRect(0,0,W,7);g.fillRect(0,RH-7,W,H);g.fillRect(0,0,7,RH);g.fillRect(W-7,0,7,RH);box(7,7,W-14,RH-14,null,s>=26&&c.id==='pre'?B.hi:P.G);
  if(c.id==='pre'&&s>=29)txt(T('subj')[run.level].slice(0,F((s-29)*(c.end===48?5:9))),12,RH+11,P.S);
  if(!c.done){const h='['+KEYN().use+'] '+T('skip'),w=tw(h);txt(h,W-12,RH+11,c.hold>0?P.W:P.D4,2);if(c.hold>0){g.fillStyle=P.W;g.fillRect(W-12-w,RH+21,R(w*Math.min(1,c.hold/.45)),1);}}
  if(GS.trans){const t=GS.trans,q=t.half?1-t.t/t.d:t.t/t.d;dRect(0,0,W,H,P.K,q*18);}
}
