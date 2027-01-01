// Dev-only automated player. Evaluated inside the game's scope; drives inp.k / inp.h like a real device.
window.BOT={
 nav(tx,ty){const s=clamp(F((ty-3)/16),2,ROWS-2)*COLS+clamp(F(tx/16),1,COLS-2),f=new Int16Array(COLS*ROWS).fill(-1),q=[s];f[s]=0;for(let h=0;h<q.length;h++){const i=q[h];for(const d of[1,-1,COLS,-COLS]){const j=i+d;if(!rm.sg[j]&&f[j]<0){f[j]=f[i]+1;q.push(j);}}}
  const c=clamp(F(pl.x/16),1,COLS-2),r=clamp(F((pl.y-3)/16),2,ROWS-2);let b=f[r*COLS+c],o=null;if(b<=0)return[tx-pl.x,ty-pl.y];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=f[(r+dy)*COLS+c+dx];if(v>=0&&v<b){b=v;o=[dx,dy];}}if(!o)return[tx-pl.x,ty-pl.y];return[(c+o[0])*16+8-pl.x,(r+o[1])*16+11-pl.y];},
 set(a,v){const c=BIND[a][0];if(v&&!inp.k[c])inp.h[c]=true;inp.k[c]=v;},
 move(x,y){const m=Math.hypot(x,y)||1;x/=m;y/=m;this.set('left',x<-.38);this.set('right',x>.38);this.set('up',y<-.38);this.set('down',y>.38);},
 think(pol,choice){const t=GS.t;inp.usePad=false;
  if(panels.length){this.move(0,0);inp.k={};const p=panels[panels.length-1];if(((this.pt=(this.pt||0)+1)%20)===0){inp.h={};if(p.shop){const it=p.shop.items,k=it.findIndex(q=>q.q&&!q.q.sold&&coins()>=q.q.price&&!(q.q.id==='flask'&&run.hp>run.max-2)&&!(q.q.id==='pass'&&run.sus<20)&&!has(q.q.id)&&(q.q.id!=='stitch'||stitchTag()));p.shop.i=k<0?it.length-1:k;if(k>=0)(this.bought=this.bought||[]).push(it[k].q.id);else rm.botDone=1;inp.h.KeyE=true;return;}if(p.leave){p.leave.i=2;inp.h.KeyE=true;return;}if(p.mods){const v=k=>{const h=helps(k);return h?(h.done?9:h.begun?4:1)-(h.need-h.have)*.1:0;};p.mods.i=p.mods.items.reduce((b,q,i)=>v(q.k)>v(p.mods.items[b].k)?i:b,0);inp.h.KeyE=true;return;}if(this.want===undefined&&screen==='play'&&GS.over==='wait'&&choice){const n={obey:0,steal:1,spare:2}[choice];this.nav_=(this.nav_||0);if(this.nav_<n&&!this.did){this.nav_++;inp.h.ArrowRight=true;return;}this.did=1;}inp.h.KeyE=true;}return;}
  this.did=0;this.nav_=0;
  // the Gaze: look for a cover to stand behind, step off the frame when it freezes
  const GZe=GS.gaze,p=pl;let gv=null;if(GZe&&!pol.dumbGaze){if(GZe.st==='aim'){if(GZe.n>(pol.gazeReact||.2))gv=[p.x<GZe.x?-1:1,p.y<GZe.y?-.5:.5];}else if(GZe.los){let b=null,bd=pol.cover||110;for(const o of rm.cov){const x=o.c*16+8,y=o.r*16+8,a=Math.atan2(y-GAZE.ey,x-GAZE.ex),X=x+Math.cos(a)*22,Y=y+Math.sin(a)*22;if(X<22||X>AW-22||Y<44||Y>AH-22||solid(X,Y-3))continue;const d=dist(X,Y,p.x,p.y);if(d<bd){bd=d;b=[X,Y];}}if(b)gv=this.nav(...b);}else gv=[0,0];}
  const foes=ents.concat(bosses.filter(b=>!b.dead));let e=null,bd=1e9;for(const q of foes){if(q.under)continue;let d=dist(q.x,q.y,p.x,p.y)+(q.type==='custode'?140:0);if(q.hp===undefined)continue;if(d<bd){bd=d;e=q;}}
  if(GS.thr){if(choice==='sit')this.set('still',true);else{const n=rm.way==='n',v=this.nav(AW/2,n?44:AH-20);(n?p.y<58:p.y>AH-35)?this.move(0,n?-1:1):this.move(...v);}return;}
  if(e){const ex=e.x+(e.vx||0)*.1-CAM.x,ey=e.y-(e.ch||16)-CAM.y,ax=p.x-CAM.x,ay=p.y-9-CAM.y,m=Math.max(1,Math.abs(ex-ax)/200,Math.abs(ey-ay)/90);inp.mx=ax+(ex-ax)/m;inp.my=ay+(ey-ay)/m+(pol.aimErr?rnd(-pol.aimErr,pol.aimErr):0);}
  if(GS.fight){
    let mx=0,my=0;if(e){const dx=p.x-e.x,dy=p.y-e.y,d=bd||1,w=cls().reach?cls().reach-56:bosses.length?95:105;const s=this.sp||(this.sp=1);if(rnd()<.006)this.sp*=-1;mx=(d<w?dx/d:-dx/d*.5)-dy/d*.8*s;my=(d<w?dy/d:-dy/d*.5)+dx/d*.8*s;}
    if(e&&ents.includes(e)&&!e.fly&&bd>30&&!los(p.x,p.y-3,e.x,e.y-3)){const v=this.nav(e.x,e.y),m=Math.hypot(...v)||1;mx=v[0]/m*1.3;my=v[1]/m*1.3;}let near=0;for(const b of bul)if(b.o==='e'&&!b.h){const d=dist(b.x,b.y,p.x,p.y-9)-(b.k==='wave'?b.r:0);if(d<(pol.see||50)){const tt=((p.x-b.x)*b.vx+(p.y-9-b.y)*b.vy)>0;if(tt){near++;if(pol.blind&&((b.vx*977|0)%10+10)%10<pol.blind)continue;const k=(50-d)/50*2.2,s=Math.sign((p.x-b.x)*b.vy-(p.y-9-b.y)*b.vx)||1;const v=Math.hypot(b.vx,b.vy)||1;mx+=b.vy/v*k*s;my+=-b.vx/v*k*s;}}}
    let inH=false;for(const h of hz)if((h.sh==='c'||h.sh==='r')&&!h.done&&h.k!=='snow'){const cx=h.sh==='c'?h.x:h.x+h.w/2,cy=h.sh==='c'?h.y:h.y+h.h/2;if(inHz(h,p.x,p.y)||Math.hypot(p.x-cx,p.y-cy)<(h.r||30)+5){inH=true;mx+=(p.x-cx||1)/8;my+=(p.y-cy||1)/8;}}
    // the Archive: out of one word, still in the other; away from the lanes, the fire and the edge; slow in the silence
    let frz=false;for(const h of hz){if(h.sh==='word'&&!h.ally&&h.t>-.3&&inWord(h,p.x,p.y)){if(h.w==='FUOCO'){inH=true;const u=h.W/2-Math.abs(p.x-h.x),v=h.H/2-Math.abs(p.y-h.y);if(u<v)mx+=(Math.sign(p.x-h.x)||1)*3;else my+=(Math.sign(p.y-h.y)||1)*3;}else if(h.t>h.warn-.28){if(h.miss===undefined)h.miss=rnd()<(pol.blind?.2:.05);frz=!h.miss;}}
      if(h.sh==='blaze'&&Math.abs(p.x-h.x)<h.W/2+10&&Math.abs(p.y-h.y)<h.H/2+10){const u=h.W/2-Math.abs(p.x-h.x),v=h.H/2-Math.abs(p.y-h.y);if(u<v)mx+=(Math.sign(p.x-h.x)||1)*2.4;else my+=(Math.sign(p.y-h.y)||1)*2.4;}
      if(h.sh==='case'&&h.t>.1&&h.t<h.warn+.4&&p.x>h.x-9&&p.x<h.x+69){inH=true;mx+=(p.x<h.x+30&&h.x>40||h.x>380?-1:1)*3;}}
    if(onArchive()){if(GS.fall&&!GS.fall.done){mx=(240-p.x)/30;my=(136-p.y)/30;if(Math.abs(p.x-240)<110&&Math.abs(p.y-136)<56)mx=my=0;}
      for(const[i,f]of GS.fire){const x=i%COLS*16+8,y=F(i/COLS)*16+8,d=dist(x,y,p.x,p.y);if(d<26){mx+=(p.x-x)/(d||1)*1.2;my+=(p.y-y)/(d||1)*1.2;}}
      if(hushOn()&&!near&&!inH&&F(t*12)%3)mx=my=0;}
    {const sn=hz.filter(h=>h.k==='snow'&&!h.done&&h.t>.45);if(sn.length){const l=[0,1,2,3].find(i=>!sn.some(h=>(h.y-32)/48===i)),y=56+l*48;if(Math.abs(p.y-y)>12){const v=this.nav(p.x,y),m=Math.hypot(...v)||1;mx=mx*.4+v[0]/m*2;my=v[1]/m*2.5;}else my*=.3;}} // walks to the lane left clear
    if(onDesert()&&pol.shade!==0&&(this.hot=p.thermalExposure>(this.hot?.12:.5))){let b=null,m=1e9;for(const o of covers){const[bx,by]=shadeAt(o),a=sunA();for(const l of[18,34]){const x=bx+Math.cos(a)*l,y=by+Math.sin(a)*l*SHADE.sq,d=dist(x,y,p.x,p.y);if(d<m&&x>26&&x<454&&y>46&&y<216&&!solid(x,y-3)){m=d;b=[x,y];}}}if(b&&m>5){const v=this.nav(...b),k=Math.hypot(...v)||1;mx=mx*.45+v[0]/k*1.3;my=my*.45+v[1]/k*1.3;}} // cools down in the shade
    if(canTorch()){const w=pol.torch!==0;this.set('torch',!BIND.torch.some(c=>inp.k[c])&&p.torchActive!==w);}
    // the Sages: step off the line, keep off the bars, dash the ring if quick enough
    for(const b of bosses)if(b.lk&&!b.dead){const c=Math.cos(b.lk.a),s=Math.sin(b.lk.a),u=(p.x-b.x)*c+(p.y-9-b.y+16)*s,v=-(p.x-b.x)*s+(p.y-9-b.y+16)*c;if(u>0&&Math.abs(v)<16&&b.lk.t>.85+(pol.blind?.22:.08)){const k=Math.sign(v)||1;mx=mx*.4-s*k*2.5;my=my*.4+c*k*2.5;}}
    for(const h of hz)if(h.sh==='bar'&&h.t>.5){const x=clamp(p.x,h.x,h.x+h.w),y=clamp(p.y,h.y,h.y+h.h),d=dist(x,y,p.x,p.y);if(d<16){const cx=h.x+h.w/2,cy=h.y+h.h/2;if(d<1){h.w<h.h?mx+=Math.sign(p.x-cx||1)*3:my+=Math.sign(p.y-cy||1)*3;}else{mx+=(p.x-x)/d*2.2;my+=(p.y-y)/d*2.2;}}}
    let ringNear=false;for(const h of hz)if(h.sh==='pulse'&&!h.hit&&h.t>0){const d=Math.hypot(p.x-h.x,(p.y-h.y)/.75)-h.sp*h.t;if(d>4&&d<14)ringNear=true;}
    if(p.x<50)mx+=1.2;if(p.x>AW-50)mx-=1.2;if(p.y<62)my+=1.2;if(p.y>AH-34)my-=1.2;
    if(GS.tut)near=bul.some(b=>b.o==='e'&&dist(b.x,b.y,p.x,p.y-9)<44)?3:0;
    if(pol.wobble&&rnd()<pol.wobble){mx=-mx;}
    if(bodyHit(p.x+Math.sign(mx)*6,p.y-3,4,3))my+=this.sp||1;
    if(gv){const m=Math.hypot(...gv)||1,k=GZe.st==='aim'?3:1.4;mx=mx*.5+gv[0]/m*k;my=my*.5+gv[1]/m*k;}
    if(frz)mx=my=0;this.move(mx,my);
    let wantStill=pol.still==='spam'?(p.res<92&&!GS.gaze&&(p.still?p.stillT<1.2:true)):pol.still==='good'?((p.still?(p.stillT<.55&&p.res<88):(near>=(pol.near||2)&&p.res<70&&!GS.gaze&&(rnd()<(pol.react||.25))))):false;
    if(pol.sync&&Math.abs(toPeak())<.13&&GS.bar-p.syncBar>=(pol.gap||1)&&p.res<(pol.cap||70)&&!GS.gaze)wantStill=true;
    this.set('still',wantStill);if(!wantStill||GS.tut)0;
    this.set('fire',!!e&&!wantStill&&!pol.pacifist&&!(onArchive()&&!pol.loud&&(this.mute=p.noise>noiseCap()*(this.mute?.55:.85)))&&(!bosses.length||pol.dumb||(pol.habit?BR.t>=.5:bOpen(e))||e.hp===undefined||ents.includes(e)));
    let ch=foes.find(q=>q.st===2&&dist(q.x,q.y,p.x,p.y)<60);this.set('dash',!frz&&!hushOn()&&((inH&&rnd()<.06)||(ch&&rnd()<.2)||(ringNear&&rnd()<(pol.blind?.05:.25)))&&p.dashCd<=0);
    if(run.acquiredPowers.length&&pol.still==='good'&&p.res<40&&rnd()<.01){run.activePowerIndex=F(rnd()*run.acquiredPowers.length);this.set('power',true);}else this.set('power',false);
    return;}
  this.set('fire',false);this.set('still',false);this.set('dash',false);
  if(GS.gaze){gv?this.move(...gv):this.move(Math.cos(t*2),Math.sin(t*2));return;}
  const it=picks.find(q=>q.k==='relic'||q.k==='file'||(q.k==='med'&&run.hp<run.max));if(it){if(dist(it.x,it.y,p.x,p.y)<(it.k==='relic'?26:20)){this.move(0,0);if(F(t*10)%3===0)this.set('use',true);else this.set('use',false);if(it.k==='med')this.move(it.x-p.x,it.y-p.y);}else this.move(...this.nav(it.x,it.y));return;}
  if(rm.type==='shop'&&!rm.botDone){if(shopNear()){this.move(0,0);this.set('use',F(t*10)%3===0);}else this.move(...this.nav(240,160));return;}
  if(rm.type==='rest'&&rm.rest>0&&run.hp<run.max){if(dist(p.x,p.y,240,132)<14){this.move(0,0);this.set('still',p.res<95&&!GS.gaze);}else this.move(...this.nav(240,132));return;}
  // explore: unseen side rooms first when the policy likes them, else follow the core
  let go=null;if(pol.explore){for(const d in rm.doors){const q=L.rooms[rm.doors[d]];if(!q.seen&&d!==rm.toCore)go=d;}}go=go||rm.toCore;if(!go&&rm.exit){const e=rm.exit;if(dist(e.x,e.y,p.x,p.y)<22){this.move(0,0);this.set('use',F(t*10)%3===0);}else this.move(...this.nav(e.x,e.y));return;}if(!go)return;
  const D=DOOR[go];if(D.dx?(p.x-D.x)*D.dx>-14&&Math.abs(p.y-131)<9:(p.y-D.y)*D.dy>-14&&Math.abs(p.x-240)<8){this.move(D.dx,D.dy);return;}if(Math.hypot(p.x-(D.x-D.dx*8),p.y-(D.y-D.dy*8+(D.dx?4:0)))<12)this.move(D.dx,D.dy);else this.move(...this.nav(D.x-D.dx*8,D.y-D.dy*(go==='n'?-10:8)+(D.dx?4:0)));
 },
 // plays one run; returns a trace
 play(seed,pol,o){o=o||{};window.__manual=true;booted=true;panels=[];META.tut=!o.tut;newRun(seed,o.cls);if(o.level!==undefined)run.level=o.level;if(o.setup)o.setup();openBrief();const log=[];let last='',t0=0,hp0=run.hp,lastS=0;this.want=undefined;
  for(let i=0;i<60*60*(o.min||14);i++){if(screen==='end'||(o.until&&o.until()))break;UT+=0;this.think(pol,o.choice);update(STEP);inp.h={};if((o.draw&&i%o.draw===0)||(panels.length&&i%20===0))draw();
    if(L&&run&&screen==='play'){const k=run.level+':'+L.cur;if(k!==last){if(last)log.push([last,this.rt,+(run.st.time-t0).toFixed(1),hp0-run.hp]);last=k;this.rt=rm.type+rm.zone;t0=run.st.time;hp0=run.hp;}}
    if(o.god)run.hp=Math.max(run.hp,3);}
  if(last)log.push([last,this.rt,+(run.st.time-t0).toFixed(1),hp0-run.hp]);
  inp.k={};inp.h={};return{seed,lvl:run.level,scr:screen,cause:GS.cause,hp:run.hp,room:rm&&rm.type+rm.zone,t:F(run.st.time),phase:GS.phase,ret:run.st.ret,kills:run.st.kills,rooms:run.st.rooms,res:run.st.res,sus:F(run.sus),relics:run.acquiredUpgrades.length,coins:coins(),got:run.activeSynergies.join(),log};}
};
