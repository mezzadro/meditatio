// ---- What the three Sitters off the route share: Summit, Desert, Seabed ---------------------------
// Held breath: some breaths stay closed until three quarters, then open for the usual half breath. The ring says so from the first instant.
// Poise: critical, returned and residual shots wear it down. Broken, it drops what was being prepared and leaves the Sitter open.
// Gate: a volley never skips a phase. At 70% and 36% the Sitter shuts for a moment. Answers: one blow where a dash lands, one under whoever stops too long.
const FAR={gap:{1:[2,3],2:[1,2],3:[1,2]},poise:22,mend:1.5,stag:1.7,rest:5,gate:1.2,aura:[38,46],
  dash:{r:19,warn:[.95,.85,.8]},stay:{r:25,near:24,after:2.3,hot:1.5,warn:.9}};
const FT={it:{held:'TRATTIENE IL RESPIRO',poise:'TENUTA SPEZZATA'},en:{held:'HOLDS THEIR BREATH',poise:'POISE BROKEN'}};
const isFar=b=>b.id==='climber'||b.id==='nomad'||b.id==='diver'||b.id==='librarian';
const openAt=b=>b.held?.75:.5;
function farOpen(b){if(b.stg>0)return true;if(b.gate>0)return false;const t=bT(b);return t>=openAt(b)||!!b.tail&&t<.25;}
const openK=b=>{const t=bT(b);return clamp(b.held?(t-.75)*2:b.tail&&t<.25?.5+t*2:(t-.5)*2,0,1);}; // how much of the opening is gone
const auraOf=b=>isFar(b)&&b.held&&!bOpen(b)?FAR.aura[1]:FAR.aura[0];
function farDrop(b){hz=hz.filter(h=>h.done||h.ally||h.warn===undefined);GS.gust=null;b.fz=b.av=null;}
function farHurt(b,d,src,crit,resid){ // returns the damage that goes through
  if(d>=b.max)return d;const LIM=[.7,.36];b.g=b.g||0;while(b.g<2&&b.hp<b.max*LIM[b.g])b.g++;
  if(b.g<2&&b.hp-d<b.max*LIM[b.g]){d=b.hp-b.max*LIM[b.g]+.01;b.g++;b.gate=FAR.gate;b.stg=0;farDrop(b);}
  else if(!(b.stg>0)&&!(b.prest>0)){b.po=(b.po===undefined?FAR.poise:b.po)-(src==='r'?1:0)-(+crit||0)-(resid?1:0);
    if(b.po<=0){b.po=FAR.poise;b.stg=FAR.stag;b.prest=FAR.rest;b.held=false;farDrop(b);AU.play('break');shake(3);spark(b.x,b.y-14,26,[P.W,'#D99B26',BM().hi],130,.6);float(FT[OPT.lang].poise,b.x,b.y-46,'#D99B26');}}
  return d;}
function farStep(b,B,start,dt){const p=pl,F0=FAR;b.stg=Math.max(0,(b.stg||0)-dt);b.gate=Math.max(0,(b.gate||0)-dt);b.prest=Math.max(0,(b.prest||0)-dt);if(b.po!==undefined)b.po=Math.min(F0.poise,b.po+F0.mend*dt);
  if(start){b.tail=b.held;b.ans=false;if(b.nh===undefined)b.nh=2;b.held=!b.tail&&--b.nh<=0&&!(b.stg>0);if(b.held){const[x,y]=F0.gap[B];b.nh=x+F(rnd(y-x+1))+1;AU.play('still');float(FT[OPT.lang].held,b.x,b.y-46,P.W);}}
  // a dash is answered where it lands, once a breath
  if(p.dash>0)b.dsh=true;else if(b.dsh){b.dsh=false;if(!b.ans&&!(b.gate>0)&&!(b.stg>0)&&!GS.gaze){b.ans=true;farBlow(b,F0.dash.r,F0.dash.warn[B-1]);}}
  // whoever stays put draws one underfoot, sooner when the resonance is high
  const z=tgt();if(!b.an||dist(z.x,z.y,b.an[0],b.an[1])>F0.stay.near){b.an=[z.x,z.y];b.at=0;}else if(!(b.gate>0)&&!(b.stg>0)&&!GS.gaze&&(b.at+=dt)>(resK()>=2?F0.stay.hot:F0.stay.after)){b.at=-1;farBlow(b,F0.stay.r,F0.stay.warn);}}
function farBlow(b,r,warn){const z=tgt();hz.push({sh:'c',x:clamp(z.x,30,450),y:clamp(z.y,46,216),r,t:0,warn,k:{climber:'rope',nomad:'sand',diver:'bubble',librarian:'sheaf'}[b.id],far:1});}
// drawn with the boss, and once more above darkness and storm
function farCue(b,ink){if(!isFar(b)||b.dead||GS.over)return;const x=b.x,y=b.y-13,c=ink||P.W;
  if(b.held&&bT(b)<.75&&!(b.stg>0)){const r=FAR.aura[1],f=F(GS.t*8)%2;pxRing(x,y,r,c,1);for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8,u=Math.cos(a),v=Math.sin(a);g.fillStyle=f?'#C53030':c;g.fillRect(R(x+u*r)-2,R(y+v*r)-2,5,5);}} // four locks on a wider ring
  if(b.gate>0)for(let i=0;i<3;i++)pxRing(x,y,38+((b.gate*40+i*9)%27),c,2);
  if(b.stg>0){const r=30+Math.sin(GS.t*18)*2;for(let i=0;i<8;i++){const a=i/8*TAU+GS.t;pxLine(R(x+Math.cos(a)*r),R(y+Math.sin(a)*r),R(x+Math.cos(a)*(r+7)),R(y+Math.sin(a)*(r+7)),'#D99B26');}}
  else if(b.po!==undefined&&b.po<FAR.poise-.5){const n=12,k=Math.ceil((1-b.po/FAR.poise)*n);for(let i=0;i<n;i++){g.fillStyle=i<k?'#D99B26':ink||P.D4;g.fillRect(R(x)-18+i*3,R(b.y)+16,2,2);}}}
