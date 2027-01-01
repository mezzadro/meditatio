// Seeded floor generation. Each purpose has its own sub-seed, so play never shifts a later floor.
const DIRS={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},OPP={n:'s',s:'n',e:'w',w:'e'};
const PATHLEN=[5,6,6,5,5,5,5,5];
const HARD=[0,2.4,3.6,0,1.4,1.2,1.4,1]; // difficulty of a floor's rooms, apart from its id: later stops meet an agent with one more exhibit and one more heart
function genLevel(seed,bi){setArena(null);
  for(let att=0;att<60;att++){const L=tryLevel(seed+':L'+bi+':'+att,bi);if(L)return L;}
  throw new Error('level generation failed '+seed);
}
function tryLevel(seed,bi){
  const r=RNG(seed),rooms={},key=(x,y)=>x+','+y,n=PATHLEN[bi],path=[];let x=0,y=0;
  const add=(x,y,type,zone)=>rooms[key(x,y)]={x,y,k:key(x,y),type,zone,doors:{},toCore:null,cleared:false,seen:false,near:false,seed:seed+key(x,y)};
  for(let i=0;i<=n;i++){const zone=i===n?3:i===n-1?2:i<Math.ceil((n-1)/2)?0:1;
    path.push(add(x,y,i===0?'entry':i===n?'core':'fight',bi===3?Math.max(2,zone):zone));
    if(i<n){const o=r.shuffle(['n','s','e','e','w']).filter(d=>!rooms[key(x+DIRS[d][0],y+DIRS[d][1])]&&Math.abs(y+DIRS[d][1])<=2);if(!o.length)return null;
      const d=o[0];path[i].next=d;x+=DIRS[d][0];y+=DIRS[d][1];}}
  for(let i=0;i<n;i++){const d=path[i].next;path[i].doors[d]=path[i+1].k;path[i].toCore=d;path[i+1].doors[OPP[d]]=path[i].k;}
  // side rooms: a guarded relic, an archive, an empty room with a mat
  const kinds=bi===3?['rest','relic']:['relic','archive','rest','shop']; // the shop comes last, so older seeds keep their floors
  for(const kd of kinds){const c=r.shuffle(path.slice(1,n-(bi===3?0:1)).concat(kd==='rest'?[path[n-1]]:[])).map(p=>({p,o:r.shuffle(['n','s','e','w']).filter(d=>!p.doors[d]&&!rooms[key(p.x+DIRS[d][0],p.y+DIRS[d][1])]&&Math.abs(p.y+DIRS[d][1])<=2)})).filter(q=>q.o.length);
    if(!c.length)return null;const{p,o}=c[0],d=o[0],s=add(p.x+DIRS[d][0],p.y+DIRS[d][1],kd,kd==='shop'?0:Math.min(p.zone,2));p.doors[d]=s.k;s.doors[OPP[d]]=p.k;s.toCore=OPP[d];}
  path[Math.max(1,n-2)].gift=true; // one relic is always on the main route
  if(bi===0)path[1].gift=true;
  if(bi===6){path.forEach((p,i)=>p.depth=i/n);for(const k in rooms){const s=rooms[k];if(s.depth===undefined)s.depth=rooms[s.doors[s.toCore]].depth;}} // how far down: decides light and fauna
  if(bi===3)path[n].big=true;
  for(const k in rooms){if(rooms[k].big){inArena(rooms[k],()=>carveHall(rooms[k]));continue;}carve(rooms[k],bi);if(bi===4)carveIce(rooms[k]);if(rooms[k].type==='relic'||rooms[k].gift)placePed(rooms[k]);if(bi===7)carveCarpets(rooms[k]);}
  return{seed,bi,rooms,path:path.map(p=>p.k),cur:path[0].k,core:path[n].k};
}
// The Sages' hall is the only room larger than the screen. Grid, bounds and doors read these values; every other room keeps its own.
const HALL={c:56,r:29};
function setArena(rm){const b=!!(rm&&rm.big);COLS=b?HALL.c:30;ROWS=b?HALL.r:15;AW=COLS*16;AH=ROWS*16;const q=F(ROWS/2),m=COLS/2;DOOR.n.x=DOOR.s.x=AW/2;DOOR.s.y=AH-16;DOOR.e.x=AW-16;DOOR.w.y=DOOR.e.y=(q+1)*16;
  doorCells.n=[[m-1,2],[m,2]];doorCells.s=[[m-1,ROWS-2],[m,ROWS-2]];doorCells.w=[[1,q],[1,q+1]];doorCells.e=[[COLS-2,q],[COLS-2,q+1]];}
function inArena(rm,f){const big=COLS!==30;if(big===!!rm.big)return f();setArena(rm);const v=f();setArena({big});return v;}
function carveHall(rm){rm.cov=[];let v=0;const at=(c,r)=>{for(const[x,y]of[[c,r],[COLS-1-c,r],[c,ROWS-r],[COLS-1-c,ROWS-r]])if(!rm.cov.some(o=>o.c===x&&o.r===y))rm.cov.push({c:x,r:y,v:v++%SP.cover[3].length});};
  for(const[c,r]of[[5,5],[6,5],[11,4],[19,4],[5,11],[23,11],[24,11],[19,14],[11,9]])at(c,r);}
function stepCam(dt){let tx=0,ty=0;if(AW>W){const mx=inp.usePad?W/2+Math.cos(pl.aim)*90:inp.mx,my=inp.usePad?RH/2+Math.sin(pl.aim)*60:inp.my;tx=clamp(pl.x-W/2+(mx-W/2)*.2,0,AW-W);ty=clamp(pl.y-8-RH/2+(Math.min(my,RH)-RH/2)*.25,0,AH-RH);}
  const k=dt?1-Math.exp(-7*dt):1;CAM.fx=lerp(CAM.fx,tx,k);CAM.fy=lerp(CAM.fy,ty,k);CAM.x=R(CAM.fx);CAM.y=R(CAM.fy);if(AW>W&&!inp.usePad){pl.ax=inp.mx+CAM.x;pl.ay=Math.min(inp.my,RH)+CAM.y;}} // the crosshair stays under the pointer while the view slides
const doorCells={n:[[14,2],[15,2]],s:[[14,13],[15,13]],w:[[1,7],[1,8]],e:[[28,7],[28,8]]};
function carve(rm,bi){
  const r=RNG(rm.seed+'grid');
  for(let t=0;t<40;t++){const cov=[];const put=(c,q)=>{if(c>1&&c<28&&q>2&&q<13&&!cov.some(o=>o.c===c&&o.r===q))cov.push({c,r:q,v:r.int(0,SP.cover[bi].length-1)});};
    const sym=(c,q)=>{put(c,q);put(29-c,q);put(c,15-q);put(29-c,15-q);};
    if(bi===5)carveDesert(rm,r,put,sym);else if(bi===7)carveArchive(rm,r,put,sym);
    else if(rm.type==='core'){if(bi!==3){sym(5,4);sym(9,3);}else{sym(3,4);for(const o of cov)o.v=0;}}
    else if(rm.type==='shop'); // empty but for him
    else if(rm.type==='entry'||rm.type==='rest'||rm.type==='archive'){sym(r.int(4,7),r.int(4,5));}
    else{const kind=r.int(0,6);
      if(kind===0){sym(6,5);sym(11,5);}
      else if(kind===1){sym(8,4);sym(8,5);sym(12,6);}
      else if(kind===2){for(let i=0;i<4;i++)sym(r.int(4,12),r.int(3,6));}
      else if(kind===3){for(let c=9;c<=12;c++)put(c,5),put(29-c,10);put(6,9);put(23,6);}
      else if(kind===4){sym(5,6);sym(10,4);sym(11,4);}
      else if(kind===5){for(let q=5;q<=6;q++)sym(9,q);sym(4,4);}
      else for(let i=0;i<9;i++)put(r.int(4,25),r.int(4,11));}
    rm.cov=cov;if(connected(rm))return;}
  rm.cov=[];
}
// where the monolith stands: two cells near the middle, never against a cover, never cutting the room in two
function placePed(rm){const s=solidGrid(rm),at=[];for(let r=5;r<=10;r++)for(let c=4;c<=24;c++)at.push([Math.abs(c-14)+Math.abs(r-7)*1.3,c,r]);at.sort((a,b)=>a[0]-b[0]);
  for(const strict of[1,0])for(const[,c,r]of at){let ok=true;for(let j=strict?-1:0;j<2;j++)for(let i=strict?-1:0;i<(strict?3:2);i++)if(s[(r+j)*COLS+c+i])ok=false;if(!ok)continue;rm.ped={c,r};if(connected(rm))return;}
  rm.cov=[];rm.ped={c:14,r:7};}
// The Ex-Agent's room is smaller than the others: 20x10 cells instead of 28x12, with a short passage to each real door
const SHOPR={c0:5,c1:24,r0:3,r1:12};
function shopSolid(rm,s){const Z=SHOPR;for(let q=2;q<ROWS-1;q++)for(let c=1;c<COLS-1;c++)if(c<Z.c0||c>Z.c1||q<Z.r0||q>Z.r1)s[q*COLS+c]=1;
  for(const d in rm.doors||{})for(const[c,q]of doorCells[d]){const[x,y]=DIRS[d];for(let i=0;i<5;i++){const X=c-x*i,Y=q-y*i;if(X>=Z.c0&&X<=Z.c1&&Y>=Z.r0&&Y<=Z.r1)break;s[Y*COLS+X]=0;}}}
function solidGrid(rm){const s=new Uint8Array(COLS*ROWS);for(let c=0;c<COLS;c++)for(let q=0;q<ROWS;q++)if(c<1||c>COLS-2||q<2||q>ROWS-2)s[q*COLS+c]=1;if(rm.type==='shop')shopSolid(rm,s);for(const o of rm.cov)s[o.r*COLS+o.c]=2;if(rm.ped)s[rm.ped.r*COLS+rm.ped.c]=s[rm.ped.r*COLS+rm.ped.c+1]=2;if(rm.type==='shop')s[8*COLS+14]=s[8*COLS+15]=1;return s;}
const connected=(rm,grid)=>inArena(rm,()=>linked(rm,grid));
function linked(rm,grid){const s=grid||solidGrid(rm);let free=0,st=-1;for(let i=0;i<s.length;i++)if(!s[i]){free++;st=i;}
  const seen=new Uint8Array(s.length),q=[st];seen[st]=1;let n=0;while(q.length){const i=q.pop();n++;for(const d of[1,-1,COLS,-COLS]){const j=i+d;if(!s[j]&&!seen[j]){seen[j]=1;q.push(j);}}}
  if(n!==free)return false;for(const d of['n','s','e','w'])if(rm.type!=='shop'||rm.doors[d])for(const[c,r]of doorCells[d]){if(s[r*COLS+c])return false;}
  return true;}

// Encounter tables -----------------------------------------------------------------
const POOL=[ // [type,cost,minZone]
 [['moth',1,0],['stag',2,0],['pod',2,0],['pod',2,1]],
 [['rifle',2,0],['turret',2,0],['rifle',2,1],['tank',4,1]],
 [['clerk',1,0],['drone',2,0],['printer',2,1],['clerk',1,1]],
 [], // the last floor builds its own waves: encounterVault
 [['wolf',1.5,0],['rime',2,0],['spire',2,0],['frozen',4,1]],
 [['spider',1.5,0],['scorpion',2,0],['snake',2,0],['spider',1.5,1]],
 [['fish',1.5,0,1],['jelly',2,0,1],['pike',2,1,1],['pike',2,1,1],['angler',2.5,2],['siphon',2,2]],
 [['tome',2,0],['blot',2,0],['marker',2,0],['blot',2,1]]]; // [..,maxZone]: the fauna changes with the band
function encounter(rm,bi,phase,al){if(bi===3)return encounterVault(rm,al);const r=RNG(rm.seed+'enc'+phase);let b=5+HARD[bi]*1.3+rm.zone*1.7+(phase-1)*1.8;b*=1+.14*(al||0);const waves=r.chance(.35+rm.zone*.35)?2:1,out=[];b*=waves===2?1.55:1;
  const pool=POOL[bi].filter(p=>rm.zone>=p[2]&&rm.zone<=(p[3]===undefined?9:p[3]));
  for(let w=0;w<waves;w++){let k=b/waves,list=[],stat=0,guard=0;while(k>=1&&guard++<30){const p=r.pick(pool);if(p[1]>k+.5)continue;if((p[0]==='pod'||p[0]==='turret'||p[0]==='printer'||p[0]==='eye'||p[0]==='spire'||p[0]==='scorpion'||p[0]==='siphon'||p[0]==='marker')&&stat++>=3)continue;
      const n=p[0]==='moth'?2:p[0]==='clerk'?2:p[0]==='fish'||p[0]==='tome'?3:1;for(let i=0;i<n;i++)list.push(p[0]);k-=p[1];}out.push(list);}
  return out;}
