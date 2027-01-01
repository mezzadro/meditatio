// What the library's modules do: silence, ink, bookmarks, the Custode's shade, paper that will not burn. Catalogue and synergies are in 56_upgrades.js.
// Every one of them works on every floor; the noise meter is an extra, in the Archive only. Nothing here is saved: it lives in the room.
const INK={quiet:1.5,first:.35,hushed:1.6,every:4,bind:1,minor:9,slow:1.2,blot:2,blotR:28,backR:30,shade:6,rise:.5,margin:2,singe:1.2,flare:4,flareR:44,cost:15,hush:2,hushR:80,ember:3,tick:.5,fileR:50,read:2.5,again:12};
const INKC='#B79CF0';
const minor=e=>!e.dead&&!e.stat&&!e.orb&&!isKeeper(e)&&!ELITE[e.type]&&ED[e.type].hp<=INK.minor;
function bindFoe(e,t){if(!minor(e))return false;e.root=Math.max(e.root||0,t);e.kx=e.ky=0;spark(e.x,e.y-4,5,[INKC,'#C53030'],45,.3);return true;}
// before a shot lands: what it leaves on the target, and how much harder it hits
function inkTouch(e,b){let k=1;if(b.o==='p'){const p=pl;if(has('margin')&&!b.crit&&(e.stun>0||e.root>0)){k=critMul();critFx(b);}
    if(has('ink')){e.cold=Math.max(e.cold||0,INK.slow);e.ink=INK.slow;}
    if(syn('ember')&&p.res>=HOT){e.burn=INK.ember;e.burnT=e.burnT>0?e.burnT:INK.tick;}
    if(has('bookmark')){p.marks=(p.marks||0)+Math.min(1,b.cw||1);if(p.marks>=INK.every-.01&&bindFoe(e,INK.bind))p.marks=0;}}
  return k;}
function inkBlot(x,y,skip,R0){spark(x,y-6,12,['#1A1524','#4A3A6B',INKC],95,.35);hz.push({sh:'ring',x,y:y-6,t:0,l:.2,R:R0});
  for(const q of ents)if(q!==skip&&!q.dead&&!q.under&&dist(q.x,q.y,x,y)<R0){q.cold=Math.max(q.cold||0,INK.slow);hitEnemy(q,INK.blot,'h');}}
function inkKill(e){if(has('ink')&&e.ink>0)inkBlot(e.x,e.y,e,INK.blotR);
  if(has('shade')&&pl.shade&&!e.tut){let t=null,m=1e9;for(const q of ents.concat(bosses)){if(q===e||q.dead||q.under)continue;const d=dist(q.x,q.y,e.x,e.y);if(d<m){m=d;t=q;}}if(t){pl.shade=false;GS.shade={e:t,x:t.x,y:t.y,t:0};AU.play('custode');}}}
// the sealed index: nothing is heard, and what is already in the air near you falls
function hushNow(){const p=pl;GS.hushT=INK.hush;p.noise=0;for(const b of bul)if(b.o==='e'&&!b.h&&!b.dead&&dist(b.x,b.y,p.x,p.y-9)<INK.hushR)dropShot(b);hz.push({sh:'ring',x:p.x,y:p.y-6,t:0,l:.35,R:INK.hushR});AU.play('hush');}
function hushDash(){const p=pl;if(!has('index')||!p.index||p.syncCritTimer<=0||p.res-Math.min(p.res,resFloor())<INK.cost)return;p.index=false;loseRes(INK.cost);hushNow();}
function inkSync(){pl.index=true;if(syn('vow'))hushNow();}
function fileAway(){if(!syn('file'))return;const p=pl;for(const e of ents)if(!e.dead&&!e.under&&!e.filed&&dist(e.x,e.y-6,p.x,p.y-6)<16){e.filed=.6;for(const q of ents)if(dist(q.x,q.y,e.x,e.y)<INK.fileR)bindFoe(q,INK.bind);}}
// wounded with the paper coat on: it catches once per room, away from you
function flare(){const p=pl;if(!has('fireproof')||!p.flare||GS.deadT)return;p.flare=false;AU.play('fire');hz.push({sh:'ring',x:p.x,y:p.y-6,t:0,l:.3,R:INK.flareR});spark(p.x,p.y-9,26,['#F0783C','#F0B44B','#C53030'],150,.45);
  for(const b of bul)if(b.o==='e'&&dist(b.x,b.y,p.x,p.y-9)<INK.flareR)b.dead=true;for(const e of ents)if(!e.dead&&!e.under&&dist(e.x,e.y,p.x,p.y)<INK.flareR)hitEnemy(e,INK.flare,'h');}
const singeTime=()=>has('fireproof')?INK.singe:FIRE.singe;
const hushDrain=()=>has('carpet')?INK.hushed:1;
const quietShot=()=>has('carpet')&&pl.quietT>=INK.quiet;
function inkReset(){const p=pl;p.shade=p.flare=p.index=true;p.marks=p.margin=p.quietT=p.blz=0;p.read=0;GS.shade=null;GS.hushT=GS.singe=0;}
function stepInk(dt){const p=pl;p.quietT=(p.quietT||0)+dt;if(p.margin>0)p.margin-=dt;if(p.read>0)p.read-=dt;if(GS.hushT>0){GS.hushT-=dt;p.noise=0;}
  if(syn('reading')&&GS.fight&&rm.type!=='core'&&!GS.gaze&&!GS.lost&&!(p.read>0)&&p.quietT>=INK.read&&ents.length){p.read=INK.again;vanish();}
  for(const e of ents){if(e.dead)continue;if(e.ink>0)e.ink-=dt;if(e.root>0)e.root-=dt;if(e.filed>0)e.filed-=dt;if(e.burn>0&&(e.burnT-=dt)<=0){e.burn--;e.burnT=INK.tick;spark(e.x,e.y-8,3,['#F0783C','#F0B44B'],40,.3);hitEnemy(e,1,'h');}}
  const s=GS.shade;if(s){if(!s.e.dead){s.x=s.e.x;s.y=s.e.y;}const o=s.t;s.t+=dt;if(o<INK.rise&&s.t>=INK.rise){shake(1);AU.play('stamp');spark(s.x,s.y-6,10,[INKC,P.K],80,.3);if(!s.e.dead)bosses.includes(s.e)?hitBoss(s.e,INK.shade,'d'):hitEnemy(s.e,INK.shade,'h');}if(s.t>INK.rise+.35)GS.shade=null;}}
// under the foes: the ribbon that holds them; over them, the shade and its lantern
function drawInk(){for(const e of ents){if(e.dead||e.under)continue;const x=R(e.x),y=R(e.y);if(e.root>0){pxRing(x,y-1,e.r+3,'#C53030',2,4);g.fillStyle='#C53030';g.fillRect(x+e.r+2,y-1,2,5);}if(e.burn>0){g.fillStyle=F(GS.t*12)%2?'#F0783C':'#F0B44B';g.fillRect(x-3,y-e.ch-e.al-6,1,3);g.fillRect(x+2,y-e.ch-e.al-8,1,4);}if(e.ink>0){g.fillStyle=INKC;g.fillRect(x-4,y-3+F(GS.t*6)%3,1,2);g.fillRect(x+3,y-5+F(GS.t*5)%3,1,2);}}
  const s=GS.shade;if(s){const c=halfTone(SP.custode[0]),k=s.t<INK.rise?-R((1-s.t/INK.rise)*10):0;dS(c,s.x-14,s.y+1+k,false,s.t>INK.rise&&s.t<INK.rise+.08?P.W:null);}
  if(GS.hushT>0&&!pl.still)pxRing(pl.x,pl.y-9,15+R(Math.sin(GS.t*5)),INKC,4);}
