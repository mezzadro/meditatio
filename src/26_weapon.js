// Where a weapon sits on the body, and who covers whom. Only drawing: shots are born and fly exactly as src/25_agents.js says.
// Everything is in whole pixels of the 14x22 rig cell (axis x=6, shoulders y=8, feet y=22). Bob, dash lean and jitter of the torso are added
// to every socket, then the cell is placed with the same rounding as the body: nothing can slide by a pixel.
// Each entry: [facing front, side, back] -> list of pieces {x,y: grip, a: fixed angle (none = aim), z: 1 over the torso, -1 under it, s: hand 0 or 1}
const AT=(x,y,z,a,s)=>({x,y,z,a,s:s||0});
const weaponAnchor={
 standard:{mount:'grip',len:9,kick:2,
  aim:[[AT(5,12,1)],[AT(7,12,1)],[AT(11,11,-1)]],
  idle:[[AT(4,12,1,.6)],[AT(6,13,1,.6)],[AT(8,12,-1,2.55)]],
  still:[[AT(5,12,-1,-.8)],[AT(3,12,-1,-1.95)],[AT(7,12,1,-2.35)]],
  sh:[[[2,10],[10,10]],[[5,10],[8,10]],[[10,10],[6,10]]],grip:[0,1],rest:[4,1],w:1},
 infiltrator:{mount:'forearm',len:8,kick:0,reach:2,
  aim:[[AT(2,12,1,undefined,0),AT(10,12,1,undefined,1)],[AT(7,12,1,undefined,0),AT(4,12,-1,undefined,1)],[AT(10,12,-1,undefined,0),AT(2,12,-1,undefined,1)]],
  idle:[[AT(2,13,1,1.95,0),AT(10,13,1,1.19,1)],[AT(7,14,1,2.35,0),AT(5,14,-1,2.55,1)],[AT(10,13,-1,1.19,0),AT(2,13,-1,1.95,1)]],
  still:[[AT(10,8,-1,2.35,0),AT(2,8,-1,.79,1)],[AT(3,8,-1,1.95,0),AT(4,8,-1,1.75,1)],[AT(9,9,1,2.35,0),AT(3,9,1,.79,1)]],
  sh:[[[3,10],[9,10]],[[6,10],[5,10]],[[9,10],[3,10]]],grip:[0,0],w:1},
 suppressor:{mount:'shoulder',len:11,kick:3,
  aim:[[AT(2,10,1)],[AT(5,10,1)],[AT(10,10,-1)]],
  idle:[[AT(2,9,-1,-1.77)],[AT(3,9,-1,-1.96)],[AT(10,9,1,-1.37)]],
  still:[[AT(6,11,-1,-.6)],[AT(2,12,-1,-1.57)],[AT(6,11,1,-2.55)]],
  sh:[[[1,11],[11,11]],[[5,12],[7,12]],[[11,11],[7,11]]],grip:[1,3],rest:[4,3],w:2,hang:[[11,14],[8,14],[1,14]]}};
// art: one letter a pixel, muzzle to the right; `at` is the grip
const WPN={standard:{at:[4,1],px:['....GSS.......','4GGGGGSSSSSSSW','44.3K4........','....34........']},
 infiltrator:{at:[2,1],px:['..G........','SGGSSSSSSSW','..G...444..']},
 suppressor:{at:[4,2],px:['..SSSSSSSSS.SS.','SGGGKGGGKGGSSSW','SGGGKGGGKGGSKKK','G444K444K44SSSW','..333333333.GG.']}};
const WPC={G:P.G,S:P.S,W:P.W,K:P.K,4:P.D4,3:P.D3},WPS=32,wpC={}; // 32 directions; the left half is the mirror image of the right one, pixel for pixel
const wpStep=a=>{const l=Math.cos(a)<-1e-9,q=l?Math.PI-a:a;return{l,n:((R(q/TAU*WPS)%WPS)+WPS)%WPS};};
function wpArt(k,n){const id=k+n;if(wpC[id])return wpC[id];const A=WPN[k],a=n/WPS*TAU,c=Math.cos(a),s=Math.sin(a);
  return wpC[id]=mk(33,33,p=>{for(let y=0;y<33;y++)for(let x=0;x<33;x++){const u=x-16,v=y-16,i=R(u*c+v*s)+A.at[0],j=R(v*c-u*s)+A.at[1],q=A.px[j]&&A.px[j][i];if(q&&q!=='.')p(x,y,1,1,WPC[q]);}});}
// along the barrel i, across it j (down when it points right), from the grip, in whole pixels
const wpAt=(q,i,j)=>{const a=q.n/WPS*TAU,x=R(i*Math.cos(a)-j*Math.sin(a));return[q.gx+(q.l?-x:x),q.gy+R(i*Math.sin(a)+j*Math.cos(a))];};

const agentJit=()=>resK()>1&&F(GS.t*11)%3===0?1:0; // the tremor of resonance moves body and weapon together
const agentArmed=()=>!GS.thr&&!GS.mounted&&!GS.cs;
// drawn for good while fighting or just after a shot; carried low when nothing happens; on the back in stillness
const weaponState=p=>p.still?'still':GS.fight||p.gun>0||p.charge>0||p.fireT>-1.2?'aim':'idle';
function weaponPose(p){const k=classId(),W=weaponAnchor[k],st=weaponState(p),d=p.dir,fr=agentFrame(p),y=fr===5||fr===1||fr===3?1:0,X=fr===5&&d===1?1:0,x0=R(p.x+agentJit()),y0=R(p.y)-22,
   put=(cx,cy)=>[x0+(p.fl?6-cx-X:cx-7+X),y0+cy+y],aim=Math.atan2(p.ay-(p.y-9),p.ax-p.x),out=[];
  for(const q of W[st][d]){let a=q.a===undefined?aim:p.fl?Math.PI-q.a:q.a;const [bx,by]=put(q.x,q.y);let gx=bx,gy=by;
    if(st==='aim'){const left=Math.cos(aim)<0?-1:1;
      if(k==='infiltrator'){const t=p.gun>0?1-p.gun/.12:0,h=p.hand||1,s=q.s?-1:1;gx+=R(Math.cos(aim)*W.reach);gy+=R(Math.sin(aim)*W.reach);a+=(p.fl?-1:1)*(s*.4-(p.gun>0&&s===h?h*1.2*t:0));}
      else if(p.rel>0)a+=left*.5*Math.sin(Math.PI*clamp(1-p.rel/.95,0,1));}
    const o={...wpStep(a),gx,gy,bx,by,z:q.z,s:q.s,cell:[q.x,q.y]};
    if(p.gun>0&&W.kick&&st==='aim'){const u=wpAt(o,-Math.ceil(W.kick*clamp(p.gun/(k==='standard'?.08:.16),0,1)),0);o.gx=u[0];o.gy=u[1];}
    o.muzzle=wpAt(o,W.len+1,0);out.push(o);}
  const hands=[];
  if(st!=='still'){const m=out[0],sh=i=>put(...W.sh[d][i]);
    if(out.length>1)out.forEach(q=>hands.push({from:sh(q.s),to:[q.gx,q.gy],z:q.z,top:true}));
    else{hands.push({from:sh(1),to:W.hang&&st==='idle'?put(...W.hang[d]):wpAt(m,...W.rest),z:W.hang&&st==='idle'?1:m.z,top:false});hands.push({from:sh(0),to:wpAt(m,...W.grip),z:m.z,top:true});}}
  return{k,st,W,aim,parts:out,hands};}
const weaponMuzzle=p=>{const w=weaponPose(p);return w.parts.length>1?[R((w.parts[0].muzzle[0]+w.parts[1].muzzle[0])/2),R((w.parts[0].muzzle[1]+w.parts[1].muzzle[1])/2)]:w.parts[0].muzzle;};

function drawArm(h,w,hit){const L=AGENT_CLASSES[w.k].look,n=w.W.w,[x0,y0]=h.from,[x1,y1]=h.to,m=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1),c=hit||(w.k==='suppressor'?L.plate:L.hi);
  for(const ink of[1,0])for(let i=0;i<=m;i++){const x=R(x0+(x1-x0)*i/m),y=R(y0+(y1-y0)*i/m);g.fillStyle=ink?P.K:i>m-1?L.hand:c;ink?g.fillRect(x-(n>1?1:0),y,n+(n>1?1:0),n+1):g.fillRect(x-(n>1?1:0),y,n,n);}}
// z -1 before the torso, 1 after it: resting arm, weapon, hand that holds it
function drawWeaponLayer(p,w,z){const hit=p.hitF>0?'#C53030':null;
  for(const h of w.hands)if(h.z===z&&!h.top)drawArm(h,w,hit);
  for(const q of w.parts)if(q.z===z){let s=wpArt(w.k,q.n);if(q.l)s=flip(s);if(hit)s=tint(s,hit);g.drawImage(s,q.gx-17,q.gy-17);}
  for(const h of w.hands)if(h.z===z&&h.top)drawArm(h,w,hit);}
// light at the mouth of the barrel, arc of the blade
function drawWeaponFx(p,w){if(w.st!=='aim')return;const m=w.parts[0].muzzle,a=w.aim;
  if(w.k==='infiltrator'){if(p.gun>0){const t=1-p.gun/.12,h=p.hand||1,q=w.parts[h>0?0:1];for(let i=0;i<12;i++){const u=i/11;if(u>t+.25)break;const b=a+(p.fl?-h:h)*(.6-1.2*u);for(const[r,c]of i&1?[[9,P.W],[11,P.S]]:[[9,P.W]]){g.fillStyle=c;g.fillRect(q.gx+R(Math.cos(b)*r),q.gy+R(Math.sin(b)*r),1,1);}}}return;}
  if(w.k==='suppressor'){const c=clamp((p.charge||0)/cls().wave.full,0,1);if(c>0){dDisc(m[0],m[1],2+c*4,P.W,4+c*10);pxRing(m[0],m[1],10-c*5,c>=.98?'#D99B26':P.S,2);}if(p.gun>0)dDisc(m[0],m[1],7,P.W,14);return;}
  if(p.gun>0)dDisc(m[0],m[1],4,P.W,16);}
// a shot is drawn leaving the barrel and joins its true line within a tenth of a second
function shotShift(b){if(b.t>=.1||b.o!=='p')return null;if(!b.vo){const m=weaponMuzzle(pl);b.vo=[clamp(m[0]-(b.x-b.vx*b.t),-14,14),clamp(m[1]-(b.y-b.vy*b.t),-14,14)];}const k=1-b.t/.1;return[b.vo[0]*k,b.vo[1]*k];}
