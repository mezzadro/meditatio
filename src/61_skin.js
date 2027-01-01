// What a synergy leaves on the agent, and the monolith that holds a module. Overlays on the same rig: same cell, same feet, same hit area.
const accOf=id=>TAGS[SYNX[id].tag].c;
const SKN={get b(){return CLASS_BODY[classId()];},set:{}}; // the plain body of the agent sent, and every coat worn so far
function dressAgent(mods){const k=classId(),key=mods.length?k+':'+mods.map(m=>m.zone+m.synergy).join():'';
  if(!key){humC.agent=SKN.b;return;}if(SKN.set[key]){humC.agent=SKN.set[key];return;}
  const sk={belt:[]},two=[];for(const m of mods){const c=accOf(m.synergy);if(m.zone==='belt'){sk.belt.push(c);continue;}if(!two.includes(c)&&two.length<2)two.push(c);sk[m.zone]={id:m.synergy,c:two.includes(c)?c:P.S};}
  humC.agent=SKN.set[key]=classSet(k,sk);}
// p paints on the bare rig before the outline. q: where the parts of this frame are. On the wide body tails and shoulders move one pixel out.
function paintSkin(p,sk,dir,f,q){const{T,X,H,N,y,h,sw,side,st}=q,A=RIG,front=dir===0,w=h-A.skirt-y,D=q.wide?1:0;
  // tails
  if(sk.tails){const{id,c}=sk.tails,x0=3+(side&&f===5?-1:0);
    if(id==='absent')for(let j=A.skirt+y+1;j<h;j++)for(let i=3-D;i<10+D;i++)if((i+j)&1)p(i,j,1,1,j>h-3?c:P.D4);
    if(id==='engine'){for(const[i,k]of[[0,1],[2,3],[3,1],[5,2],[6,4]])p(x0+i,h-k,1,k>2?2:1,c);p(x0+1,h-1,1,1,P.K);p(x0+4,h-2,1,2,P.K);p(x0+2,h-1,1,1,P.K);p(x0+6,h-2,1,2,P.K);if(D){p(2,h-2,1,2,c);p(10,h-3,1,3,c);}}
    if(id==='frame'){p(3-D,h-1,7+D*2,1,c);p(3-D,h-2,7+D*2,1,P.D3);p(2-D,h-1,1,1,c);p(10+D,h-1,1,1,c);}}
  // a bookmark hangs from the hem, on the side away from the weapon
  if(sk.tails&&sk.tails.id==='file'){const c=sk.tails.c,x=side?4+X:dir===2?8+D:3-D;p(x,A.skirt+y,2,h-A.skirt-y,c);p(x,h-1,1,1,P.K);p(3-D,A.skirt+y,7+D*2,1,P.S);}
  // seams
  if(sk.seams){const{id,c}=sk.seams,cx=side?8+X:6;
    if(id==='workshop'){if(side)for(const j of[1,3])p(8+X,T+j,1,1,c);else for(const[i,j]of[[4,1],[8,1],[4,4],[8,4]])p(i,T+j,1,1,c);p(4,A.skirt-1+y,5,1,P.S);}
    if(id==='cover'){for(let j=T+1;j<h;j+=2)p(cx,j,1,1,c);if(front&&!st){p(7,T+2,3,2,P.W);p(7,T+3,3,1,c);}else if(side)p(6+X,T+2,2,2,P.W);else if(!front)p(5,T+2,3,2,P.W);}
    if(id==='ground')for(let j=T+1;j<h;j++)p(cx,j,1,1,'#7E2024');}
  if(sk.seams&&sk.seams.id==='reading'){const c=sk.seams.c;if(side)for(const j of[1,3,5])p(6+X,T+j,3,1,j===3?c:P.S);else{p(6,T+1,1,Math.max(3,h-T-3),P.K);for(const j of[1,3,5]){p(4,T+j,2,1,P.S);p(7,T+j,2,1,j===3?c:P.S);}}}
  // shoulders
  if(sk.pads){const{id,c}=sk.pads;
    if(id==='workshop'){if(side){p(3+X,T-1,5,3,P.S);p(3+X,T-1,5,1,P.W);p(5+X,T,1,1,c);}else{p(1-D,T-1,4,3,P.S);p(8+D,T-1,4,3,P.G);p(1-D,T-1,4,1,P.W);p(8+D,T-1,4,1,P.S);p(2-D,T,1,1,c);p(10+D,T,1,1,c);}}
    if(id==='slope'){const x=side?5+X:dir===2?1-D:8+D;p(x,T-1,4,3,P.S);p(x,T-1,4,1,c);p(x+(dir===2?0:3),T-2,1,1,c);}
    if(id==='static'){if(side){p(4+X,T+1,1,1,c);p(5+X,T,1,1,c);p(6+X,T-1,1,1,c);}else for(const s of[[1-D,2-D,3-D],[11+D,10+D,9+D]])s.forEach((x,i)=>p(x,T+1-i,1,1,c));}}
  // folded sheets, lit from below
  if(sk.pads&&sk.pads.id==='ember'){const c=sk.pads.c;if(side){p(3+X,T-1,5,2,P.W);p(4+X,T+1,4,1,P.G);p(5+X,T,1,1,c);p(7+X,T,1,1,c);}else for(const s of[1-D,8+D]){p(s,T-1,4,2,P.W);p(s,T+1,4,1,P.G);p(s+1,T,1,1,c);p(s+3,T,1,1,c);}}
  // mask
  if(sk.mask){const{id,c}=sk.mask;
    if(id==='absent'){if(front){p(4,H+2,5,4,P.W);p(5,H+6,3,1,P.W);p(5,H+3,3,3,P.K);p(5,H+3,1,1,c);p(7,H+3,1,1,c);}else if(side){p(7+N,H+2,3,4,P.W);p(7+N,H+6,2,1,P.W);p(8+N,H+3,2,2,P.K);p(8+N,H+3,1,1,c);}else p(4,H+2,5,1,c);}
    if(id==='permit'){if(front){p(3,H+3,7,2,P.K);p(8,H+3,2,2,c);}else if(side){p(6+N,H+3,5,2,P.K);p(6+N,H+3,1,2,c);}else{p(3,H+3,7,1,P.K);p(6,H+3,1,1,c);}}
    if(id==='vow'){if(front){p(4,H+5,5,1,P.K);for(const i of[4,6,8])p(i,H+4,1,3,c);}else if(side){p(7+N,H+5,3,1,P.K);p(7+N,H+4,1,3,c);p(9+N,H+4,1,3,c);}else{p(4,H+4,5,1,P.S);p(6,H+4,1,2,c);}}
    if(id==='layer'){if(front){p(7,H+2,2,4,c);p(6,H+6,2,1,c);p(7,H+3,1,st?1:2,P.K);p(7,H+2,1,1,P.K);p(6,H+3,1,2,P.K);p(5,H+5,1,2,P.K);}else if(side){p(8+N,H+2,2,4,c);p(8+N,H+3,1,st?1:2,P.K);p(9+N,H+2,1,1,P.K);p(7+N,H+5,1,2,P.K);}else{p(7,H+2,1,1,c);p(6,H+3,1,1,c);p(5,H+4,1,1,c);}}}
  // whoever lost a part keeps a dot on the belt
  [6,4,8,5,7].slice(0,sk.belt.length).forEach((x,i)=>p(x,A.skirt-1+y,1,1,sk.belt[i]));}
const zoneSyn=z=>{const m=run&&run.skinModifiers.find(q=>q.zone===z);return m?m.synergy:null;};
const agentFrame=p=>p.still?4:p.dash>0?5:p.moving?F(p.walk)%4:0;
// under the agent: a late silhouette, footprints that fade
function drawTrace(p){const z=zoneSyn('trace');
  if(z==='delay'&&GS.trail&&GS.trail.length>12){const[x,y,d,fl,f]=GS.trail[0];if(dist(x,y,p.x,p.y)>3){const s=halfTone(humC.agent[d][f]);dS(s,x,y+1,fl,accOf(z));}}
  if(z==='press'&&GS.steps)for(const[x,y,t]of GS.steps){const k=GS.t-t;if(k>1.6||k>1&&F(GS.t*12)%2)continue;g.fillStyle=accOf(z);g.fillRect(R(x)-1,R(y)-1,3,2);g.fillStyle=P.K;g.fillRect(R(x),R(y),1,1);}
  if(z==='reflux'&&GS.steps)GS.steps.forEach(([x,y,t],i)=>{const k=GS.t-t;if(k>1.6)return;const X=R(x),Y=R(y);g.fillStyle=P.K;g.fillRect(X-2,Y-1,4,2);if(k<1){g.fillStyle=accOf(z);g.fillRect(X-1,Y-1,2,1);g.fillRect(X+(i%2?3:-4),Y,1,1);}});}
const htC=new WeakMap();
function halfTone(c){let o=htC.get(c);if(o)return o;o=newC(c.width,c.height);const x=o.getContext('2d');x.drawImage(c,0,0);for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if((i+j)&1)x.clearRect(i,j,1,1);htC.set(c,o);return o;}
// over the agent: seams that light up notch by notch, brass that takes the mask's accent, the flash of a new synergy
function drawSkinFx(p,j){const s=zoneSyn('seams'),m=zoneSyn('mask'),b=p.moving&&F(p.walk)%2?1:0,x=R(p.x+j),y=R(p.y);
  if(s==='ground'&&p.dash<=0){g.fillStyle=accOf(s);const cx=x+(p.dir===1?(p.fl?-3:1):-1);for(let k=0;k<resK();k++)g.fillRect(cx,y-7-k*2+(k>1?b:0),1,2);}
  if(m&&onDeep()&&!roofed()&&p.dir!==2){g.fillStyle=accOf(m);const Y=y-23+(p.still?0:p.dash>0?1:b);g.fillRect(x-5,Y,8,1);g.fillRect(x-5,Y+6,8,1);}
  const q=GS.syn;if(q&&q.t<.3){const c=accOf(q.id);dS(q.t<.1?humC.agent[p.dir][agentFrame(p)]:halfTone(humC.agent[p.dir][agentFrame(p)]),x,y+1,p.fl,q.t<.1?P.W:c);pxRing(x,y-9,10+q.t*60,c,q.t<.15?1:2);}}

// ---- The monolith ------------------------------------------------------------------------------------
// 32x40 on a 44px cell (the cable runs out to the right). Cut top corner, clamp above, one slit; the light is painted live.
const PEDM=[ // face, light edge, dark side, top, clamp
 ['#5B5750','#8A8478','#38343A','#80767B','#6A5F5A'],['#2F6B4C','#5FB487','#1B3D2E','#3E9A6B',P.G],[P.G,P.S,P.D3,P.S,P.D4],['#8C7A58','#E2C799',P.D1,'#E2C799','#8C7A58'],
 ['#5B7C99','#BFE3F0','#33475A','#A9C6D8','#7FA0B8'],['#A5673F','#E0A468','#6B3A24','#C98A56','#6B4126'],['#3F5A66','#8A959A','#1E333D','#5F8797','#B0703C'],['#5A3E30','#8A6248','#35241C','#8A6248','#A9805A']];
function pedArt(lv,st){const[a,hi,dk,top,cl]=PEDM[lv];return mk(44,40,(p,x)=>{const d=(X,Y,w,h,c,n)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(BAYER[((Y+j)&3)*4+((X+i)&3)]<n)p(X+i,Y+j,1,1,c);};
  const X=4,Y=17;
  // cable
  if(lv===0){p(34,36,5,2,'#4A4244');p(38,35,4,2,'#6A5F5A');p(34,33,3,2,'#6A5F5A');}else if(st==='empty'){p(34,37,3,1,P.D4);p(40,38,3,1,P.D4);}else{p(34,31,2,1,P.D4);p(35,32,1,6,P.D4);p(35,37,8,1,P.D4);}
  // block with its right corner sawn off
  p(X,Y,30,22,a);p(X,Y,30,4,top);p(X,Y,30,1,hi);p(X,Y+4,1,18,hi);d(X+1,Y+4,24,18,dk,3);p(X+23,Y+4,7,18,dk);d(X+20,Y+4,3,18,dk,8);
  x.clearRect(X+24,Y,6,1);x.clearRect(X+26,Y+1,4,1);x.clearRect(X+28,Y+2,2,1);p(X+23,Y+1,3,1,hi);p(X+25,Y+2,3,1,hi);p(X+27,Y+3,3,1,hi);
  p(X-1,Y+20,32,3,dk);p(X-1,Y+20,24,1,a);
  p(X+13,Y+6,4,13,P.K);p(X+12,Y+5,6,1,dk);
  // material of the floor
  if(lv===0){p(X,Y+13,6,8,'#3D5A45');p(X+1,Y+11,3,2,'#3D5A45');p(X,Y+13,3,1,'#5E8069');p(X+18,Y,6,2,'#5E8069');p(X+19,Y+2,3,3,'#3D5A45');p(X+8,Y+7,1,7,dk);p(X+9,Y+13,1,4,dk);p(X-1,Y+20,9,2,'#5E8069');}
  if(lv===1){p(X+5,Y+4,2,16,P.D2);p(X+24,Y+4,2,16,P.D2);p(X+4,Y+9,4,3,P.S);p(X+8,Y+6,1,1,P.S);p(X+20,Y+6,1,1,P.S);for(let i=0;i<4;i++)p(X+8+i*4-(i>0?0:0),Y+17,2,2,i<1||i>2?'#DD6B20':a);p(X+19,Y+13,3,1,P.W);p(X+19,Y+15,2,1,P.W);}
  if(lv===2){for(const j of[6,13]){p(X+2,Y+j,10,6,dk);p(X+2,Y+j,10,1,P.W);p(X+5,Y+j+3,4,1,P.K);p(X+18,Y+j,5,6,dk);p(X+18,Y+j,5,1,P.S);}p(X+1,Y+14,12,5,P.S);p(X+1,Y+14,12,1,P.W);p(X+3,Y+12,8,2,P.W);p(X+5,Y+16,4,1,P.K);}
  if(lv===3){d(X+1,Y+4,22,16,P.K,9);p(X,Y+4,2,16,hi);p(X+10,Y+4,1,16,hi);p(X+19,Y+4,1,16,hi);p(X+3,Y+18,6,1,hi);p(X+21,Y+18,3,1,'#8C7A58');}
  if(lv===4){p(X,Y,14,3,P.W);p(X+2,Y+3,3,4,P.W);p(X+7,Y+3,2,6,hi);p(X+11,Y+3,1,3,P.W);p(X+19,Y+3,2,5,hi);p(X+5,Y+12,5,1,hi);p(X+4,Y+13,2,4,hi);p(X-1,Y+19,10,3,P.W);}
  if(lv===5){for(const j of[7,11,16])p(X+1,Y+j,j===11?10:11,1,dk);p(X+18,Y+9,5,1,dk);x.clearRect(X-1,Y+17,2,3);p(X-3,Y+20,8,3,top);p(X+22,Y+19,10,4,a);p(X+25,Y+18,4,1,top);p(X+2,Y+18,4,2,top);}
  if(lv===6){for(let i=0;i<5;i++){p(X+2+i*5+(i>2?1:0),Y+5,1,1,hi);p(X+2+i*5+(i>2?1:0),Y+18,1,1,hi);}p(X+3,Y+9,6,1,dk);p(X+8,Y+10,1,6,dk);p(X,Y+14,4,6,'#B0703C');p(X+1,Y+12,2,2,'#E0A468');p(X+20,Y+14,3,3,'#A9BFC4');p(X+19,Y+17,2,2,'#A9BFC4');}
  if(lv===7){for(let i=0;i<4;i++){p(X+4+i*4,Y+6,3,1,'#D8CDB8');p(X+4+i*4,Y+8,2,1,hi);}p(X+10,Y+3,3,13,'#C53030');p(X+10,Y+3,1,13,'#E8766E');p(X,Y+14,4,6,'#6B2E3A');p(X+1,Y+15,3,4,'#D8CDB8');p(X+20,Y+14,3,6,'#3D5A45');}
  // clamp
  if(st==='empty'){p(X+3,Y-2,9,2,cl);p(X+18,Y-2,8,2,cl);p(X+3,Y-2,9,1,hi);p(X+18,Y-2,8,1,hi);}
  else{const o=st==='shut'?3:0;p(X+5,Y-2,20,2,cl);p(X+5,Y-2,20,1,hi);p(X+3+o,Y-12,2,11,cl);p(X+25-o,Y-12,2,11,cl);p(X+3+o,Y-12,1,11,hi);p(X+3+o,Y-13,4,2,cl);p(X+23-o,Y-13,4,2,cl);p(X+3+o,Y-13,4,1,hi);p(X+23-o,Y-13,4,1,hi);
    if(o){p(X+9,Y-12,12,10,P.D3);p(X+9,Y-12,12,1,P.G);p(X+9,Y-7,12,1,P.K);p(X+14,Y-8,2,3,P.G);}
    if(lv===4&&o){p(X+7,Y-13,16,2,P.W);p(X+8,Y-11,2,4,hi);p(X+19,Y-11,2,6,hi);}}
 });}
const pedC={};
const pedSprite=(lv,st)=>pedC[lv+st]||(pedC[lv+st]=pedArt(lv,st));
const pedAt=()=>rm.ped?{x:(rm.ped.c+1)*16,y:rm.ped.r*16+16}:null;
function pedState(){const q=picks.find(i=>i.k==='relic'&&!i.dead);if(!rm.cleared)return{st:'shut'};if(!q||!q.opts)return{st:'empty'};
  let id=q.opts[0],b=null;for(const k of q.opts){const h=helps(k);if(h&&(h.begun||h.done)&&(!b||h.done>b.done||h.done===b.done&&h.need-h.have<b.need-b.have)){b=h;id=k;}}
  return{st:'open',id,done:!!(b&&b.done),c:b&&b.done?accOf(b.id):TAGS[MODS[id].tag].c};}
function drawPed(){const at=pedAt(),s=pedState(),c=pedSprite(run.level,s.st),x=at.x,y=at.y,hid=!GS.deadT&&Math.abs(pl.x-x)<19&&pl.y<y&&pl.y>y-34||ents.some(e=>!e.fly&&Math.abs(e.x-x)<19&&e.y<y&&e.y>y-34);
  const L0=x-23,T0=y-40;g.drawImage(hid?sieve(c):c,L0,T0);if(s.st!=='open')return;
  g.drawImage(RI[s.id],x-9,y-39+(F(GS.t*1.5)%2));{const q=RARITY[MODS[s.id].rarity];if(q.n>1)for(let i=0;i<q.n;i++){g.fillStyle=P.K;g.fillRect(x-2-q.n*2+i*4-1,y-45,5,5);g.fillStyle=q.c;g.fillRect(x-2-q.n*2+i*4,y-44,3,3);}}const lit=run.level!==LAST||s.done;if(!lit)return; // L0+18 is the slit
  g.fillStyle=s.c;if(s.done){const k=BR.open?1-(BR.t-.5)*2:BR.t*2,h=6+R(k*5);g.fillRect(L0+17,T0+25,1,h);g.fillRect(L0+20,T0+25,1,h);g.fillRect(L0+16,T0+23,6,1);}else g.fillRect(L0+18,T0+25,2,9);}
function pedGlow(){const s=pedState();if(s.st!=='open'||run.level===LAST&&!s.done)return;const at=pedAt(),k=s.done?BR.open?1-(BR.t-.5)*2:BR.t*2:.4;dDisc(at.x-3,at.y+4,20+k*10,s.c,3+k*3,7+k*3);}

// ---- Marks used by HUD and panels ----------------------------------------------------------------------
function tagMark(t,x,y,c){g.fillStyle=c;TAGS[t].px.forEach((s,j)=>{for(let i=0;i<5;i++)if(s[i]==='#')g.fillRect(x+i,y+j,1,1);});}
// rarity: one, two or three squares and, where there is room, the word. al: 1 centred, 2 right-aligned
function rarMark(id,x,y,al,on){const q=RARITY[MODS[id].rarity],s=q[OPT.lang],w=q.n*4+3+tw(s);x=R(al===1?x-w/2:al===2?x-w:x);for(let i=0;i<q.n;i++){g.fillStyle=q.c;g.fillRect(x+i*4,y+2,3,3);}txt(s,x+q.n*4+3,y,on===false?P.G:q.c);return w;}
function missing(s){return Array.isArray(s.need)?s.need.filter(k=>!metNeed(run,k)):[];}
// tag of the piece that is missing, so the mark says what to look for
const nextTag=n=>{const s=SYNX[n.id],m=missing(s);return m.length?needTag(m[0]):s.tag;};
function synHint(h,x,y,al){const s=h.have+'/'+h.need+' '+L2(SYNX[h.id])[0];txt(s,x,y,h.done?accOf(h.id):P.G,al);}
