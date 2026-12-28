// All art is drawn in code: small rect-built sprites, baked once, optional 1px outline.
function mk(w,h,fn,ol){const c=newC(w,h),x=c.getContext('2d');fn((X,Y,w2,h2,col)=>{x.fillStyle=col;x.fillRect(X,Y,w2,h2);},x);return ol===false?c:outline(c,ol||P.K);}
function outline(c,col,max){const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data,o=newC(w+2,h+2),x=o.getContext('2d');x.fillStyle=col;
  const on=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&s[(j*w+i)*4+3]>0;
  for(let j=-1;j<=(max===undefined?h:max);j++)for(let i=-1;i<=w;i++)if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))x.fillRect(i+1,j+1,1,1);
  x.drawImage(c,1,1);return o;}
const tintC=new WeakMap();
function tint(c,col){let m=tintC.get(c);if(!m)tintC.set(c,m={});if(m[col])return m[col];const o=newC(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,o.width,o.height);return m[col]=o;}
const flipC=new WeakMap();
function flip(c){let f=flipC.get(c);if(f)return f;f=newC(c.width,c.height);const x=f.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);flipC.set(c,f);return f;}
const sieC=new WeakMap();
function sieve(c){let o=sieC.get(c);if(o)return o;o=newC(c.width,c.height);const x=o.getContext('2d'),n=c.height-14;x.drawImage(c,0,0);for(let j=1;j<n;j++)for(let i=1;i<c.width-1;i++)if(BAYER[(j&3)*4+(i&3)]<11)x.clearRect(i,j,1,1);sieC.set(c,o);return o;}
const rotC=new WeakMap();
function rot(c,a){ // 32-step nearest-neighbour rotation, baked with its own outline
  const N=32,i=((R(a/TAU*N)%N)+N)%N;let m=rotC.get(c);if(!m)rotC.set(c,m=[]);if(m[i])return m[i];
  const sz=Math.ceil(Math.hypot(c.width,c.height))+2,o=newC(sz,sz),x=o.getContext('2d'),sd=c.getContext('2d').getImageData(0,0,c.width,c.height).data,im=x.createImageData(sz,sz),ca=Math.cos(i/N*TAU),sa=Math.sin(i/N*TAU),fl=ca<-.01;
  for(let y=0;y<sz;y++)for(let X=0;X<sz;X++){const dx=X-sz/2+.5,dy=y-sz/2+.5;let u=dx*ca+dy*sa,v=-dx*sa+dy*ca;if(fl)v=-v;u=F(u+c.width/2);v=F(v+c.height/2);if(u>=0&&v>=0&&u<c.width&&v<c.height){const p=(v*c.width+u)*4,q=(y*sz+X)*4;for(let k=0;k<4;k++)im.data[q+k]=sd[p+k];}}
  x.putImageData(im,0,0);return m[i]=outline(o,P.K);}
function dS(c,x,y,f,col){if(f)c=flip(c);if(col)c=tint(c,col);g.drawImage(c,R(x-c.width/2),R(y-c.height));}   // feet anchored
function dC(c,x,y,f,col){if(f)c=flip(c);if(col)c=tint(c,col);g.drawImage(c,R(x-c.width/2),R(y-c.height/2));} // centre anchored

// Humanoid 14x21. dir 0 front 1 side(right) 2 back; frames 0-3 walk, 4 = standing in stasis, 5 = dash
function human(o,dir,f){return mk(14,22,p=>{
  const st=f===4,ds=f===5,b=(f===1||f===3)?1:0,y=ds?3:b;
  const ll=ds?3:f===1?2:4,rl=ds?2:f===3?2:4;
  if(st){p(5,18,4,4,o.leg);}
  else if(dir===1){const s=f===1?2:f===3?-1:0;p(5-s,17,2,5-(f===1?0:0),o.leg);p(7+s,17,2,f===0||f===2?5:4,o.leg);if(ds)p(1,18,4,2,o.leg);}
  else{p(4,18,2,ll,o.leg);p(8,18,2,rl,o.leg);}
  // coat
  const T=9+y;p(3,T,8,2,o.coat);p(2,T+1,10,6-(ds?1:0),o.coat);p(3,T+7-(ds?1:0),8,3,o.coat);
  if(!st&&!ds&&o.long){p(2+(f===1?-1:0),T+7,2,2,o.coat);p(10+(f===3?1:0),T+7,2,2,o.coat);}
  if(o.long){p(3,T+8,3,2,o.coat);p(8,T+8,3,2,o.coat);}
  // light from upper left
  p(2,T+1,1,5,o.hi);p(3,T,3,1,o.hi);
  if(dir===0){p(7,T+1,1,8,o.seam);p(5,T,1,2,o.shirt);p(8,T,1,2,o.shirt);if(o.tie){p(6,T,2,2,o.shirt);p(6,T+1,1,5,o.tie);}if(o.belt)p(3,T+5,8,1,o.belt);}
  else if(dir===1){p(9,T+1,1,7,o.seam);if(o.belt)p(3,T+5,8,1,o.belt);}
  else{p(6,T+2,1,7,o.seam);if(o.belt)p(3,T+5,8,1,o.belt);}
  if(o.band)p(dir===1?6:11,T+3,dir===1?2:1,2,o.band);
  // arms
  if(st){p(3,T+4,8,2,o.hi);p(6,T+4,2,2,o.hand);}
  else if(dir===1)p(6,T+2,2,4,o.hi);
  else{p(1,T+2,1,4,o.coat);p(12,T+2,1,4,o.coat);p(1,T+6,1,1,o.hand);p(12,T+6,1,1,o.hand);}
  // head
  const h=1+y;p(4,h-1,6,1,o.hood);p(3,h,8,7,o.hood);p(4,h+7,6,1,o.hood);p(3,h,1,4,o.hoodHi);p(4,h-1,3,1,o.hoodHi);
  if(dir===0){p(4,h+1,6,6,o.mask);p(5,h+7,4,1,o.mask);p(3,h+3,0,0,o.mask);p(5,h+3,1,st?1:2,o.eye);p(8,h+3,1,st?1:2,o.eye);if(o.mark)p(6,h+5,2,1,o.mark);p(9,h+2,1,4,o.maskS);}
  else if(dir===1){p(7,h+1,4,6,o.mask);p(7,h+7,3,1,o.mask);p(9,h+3,1,st?1:2,o.eye);if(o.mark)p(10,h+5,1,1,o.mark);}
  else{p(4,h+1,6,1,o.hoodHi);}
 });}
const humC={};
function humanSet(key,o){const s=[];for(let d=0;d<3;d++){s[d]=[];for(let f=0;f<6;f++)s[d][f]=human(o,d,f);}return humC[key]=s;}
const AG={leg:P.D1,coat:P.D2,hi:P.D4,seam:P.K,shirt:P.S,hand:P.S,hood:P.D1,hoodHi:P.D4,mask:P.W,maskS:P.S,eye:P.K,long:1,belt:P.K};
// The agent has a rig of his own: same 14x22 cell and feet anchor as human(), but a 9px body on axis x=6.
// Shoulders 9, waist 5, hem 7, split tails, 1px neck. Bob and lean move whole parts; nothing is ever squashed sideways.
const RIG={head:0,neck:7,sh:8,waist:11,skirt:13,hem:17,foot:22};
function agentRig(o,dir,f){const st=f===4,ds=f===5,b=f===1||f===3?1:0,side=dir===1,lean=ds&&side?1:0,y=ds?1:b,sw=f===1?-1:f===3?1:0;
  const c=mk(14,22,p=>{const A=RIG,T=A.sh+y,X=lean;
    // legs: 2px each with a gap; a lifted foot shortens from below
    if(st){p(5,A.hem,3,5,o.leg);p(5,A.hem,1,4,o.legHi);}
    else if(side){const q=ds?[3,8]:f===1?[3,8]:f===3?[5,6]:[4,7];p(q[0],A.hem,2,ds||f===1?4:5,o.leg);p(q[1],A.hem,2,f===3?4:5,o.leg);if(ds)p(2,A.hem+3,2,1,o.leg);p(q[0],A.hem,1,4,o.legHi);p(q[1],A.hem,1,4,o.legHi);}
    else{p(4,A.hem,2,f===1?3:ds?3:5,o.leg);p(7,A.hem,2,f===3?3:5,o.leg);p(4,A.hem,1,f===1||ds?2:4,o.legHi);p(7,A.hem,1,f===3?2:4,o.legHi);}
    // coat: square shoulders, waist in 1px a side, taut tails that arrive one beat late
    p((side?3:2)+X,T,side?7:9,1,o.coat);p(3+X,T+1,7,2,o.coat);p(4+X,A.waist+y,5,2,o.coat);
    const h=A.hem-(ds?1:0);p(3,A.skirt+y,7,h-A.skirt-y,o.coat);p(3+(side&&ds?-1:sw),h-1,side?6:7,1,o.coat);
    p(3,A.skirt+y,1,h-A.skirt-y,o.hi);p(4+X,A.waist+y,1,2,o.hi);p((side?3:2)+X,T,3,1,o.hi);
    // one vertical guide from collar to split
    if(side){p(8+X,T+1,1,A.skirt-A.sh,o.seam);p(6,A.skirt+2+y,1,h-A.skirt-2-y,o.seam);}
    else{p(6,T,1,h-T,o.seam);if(dir===0){p(5,T,1,2,o.shirt);p(7,T,1,1,o.shirt);}p(4,A.skirt-1+y,5,1,o.belt);}
    // arms: a column of floor shows between sleeve and waist
    if(st){p(2,T+1,1,3,o.hi);p(10,T+1,1,3,o.coat);p(3,T+3,7,2,o.hi);p(5,T+3,3,2,o.hand);}
    else if(side){const s=f===1?1:f===3?-1:0;const e=ds?-1:s;p(5+X,T+1,1,2,o.hi);p(5+X+e,T+3,1,2,o.hi);p(5+X+e,T+5,1,1,o.hand);p(4+X+e,T+3,1,2,o.seam);}
    else{const l=f===1?1:0,r=f===3?1:0;p(2,T+1,1,4-l,o.hi);p(10,T+1,1,4-r,o.coat);p(2,T+5-l,1,1,o.hand);p(10,T+5-r,1,1,o.hand);}
    // neck, then a head that tapers to the chin
    const H=A.head+y,N=X*2;p(5+X,A.neck+y,3,1,P.K);
    p(4+N,H,5,1,o.hood);p(3+N,H+1,7,5,o.hood);p(4+N,H+6,5,1,o.hood);p(4+N,H,3,1,o.hoodHi);p(3+N,H+1,1,3,o.hoodHi);
    if(dir===0){p(4,H+2,5,4,o.mask);p(5,H+6,3,1,o.mask);p(8,H+2,1,4,o.maskS);p(5,H+3,1,st?1:2,o.eye);p(7,H+3,1,st?1:2,o.eye);}
    else if(side){p(7+N,H+2,3,4,o.mask);p(7+N,H+6,2,1,o.mask);p(8+N,H+3,1,st?1:2,o.eye);}
    else p(4,H+2,5,1,o.hoodHi);
  },false);
  const out=outline(c,P.K,RIG.hem);out.bare=c;return out;} // below the hem the ground shadow does the outline's job
humC.agent=[0,1,2].map(d=>[0,1,2,3,4,5].map(f=>agentRig({...AG,legHi:P.D3,belt:P.D1},d,f)));
humanSet('exec',{...AG,coat:P.G,hi:P.S,seam:P.D3,mask:'#C53030',maskS:'#7E2024',eye:P.K,hood:P.D2,belt:P.D2,band:P.W});
humanSet('clerk',{leg:P.D2,coat:P.S,hi:P.W,seam:P.G,shirt:P.W,hand:'#80767B',hood:P.D2,hoodHi:P.D3,mask:P.G,maskS:P.D4,eye:P.W,tie:'#C53030',belt:P.D2});
humanSet('guard',{leg:P.K,coat:'#8C7A58',hi:'#E2C799',seam:P.D2,shirt:'#E2C799',hand:'#E2C799',hood:'#8C7A58',hoodHi:'#E2C799',mask:P.K,maskS:P.D1,eye:'#E2C799',long:1});

// ---- Enemies -------------------------------------------------------------------
const SP={};
{const L=BIOMES[0].lo,Hh=BIOMES[0].hi,br='#6A5F5A';
SP.stag=[0,1,2].map(f=>mk(28,24,p=>{const a=f===1?1:0;
  p(5,11,15,6,br);p(4,12,2,4,br);p(6,10,12,1,P.G);p(6,16,12,1,P.D3);p(3,11,2,2,P.S);
  if(f<2){p(6,17,2,6-a,P.D3);p(9,17,2,5+a,br);p(15,17,2,6-a,P.D3);p(18,17,2,5+a,br);}else{p(3,17,5,2,br);p(1,19,3,2,P.D3);p(18,17,5,2,br);p(22,19,3,2,P.D3);}
  p(18,7,4,7,br);p(20,5,6,5,br);p(25,7,2,2,P.D2);p(23,6,1,1,Hh);p(19,7,1,5,P.G);
  p(20,1,1,4,P.S);p(18,0,1,3,P.S);p(18,2,3,1,P.S);p(23,1,1,4,P.S);p(25,0,1,3,P.S);p(23,2,3,1,P.S);p(16,1,2,1,P.S);p(26,1,2,1,P.S);
}));
SP.moth=[0,1].map(f=>mk(15,11,p=>{if(f===0){p(0,1,5,5,Hh);p(10,1,5,5,Hh);p(1,6,4,3,L);p(10,6,4,3,L);p(2,3,2,2,P.K);p(11,3,2,2,P.K);}else{p(3,3,3,6,Hh);p(9,3,3,6,Hh);p(4,8,2,2,L);p(9,8,2,2,L);}p(6,2,3,8,P.D2);p(7,1,1,1,P.W);p(5,0,1,1,P.S);p(9,0,1,1,P.S);}));
SP.pod=[0,1,2].map(f=>mk(18,20,p=>{p(7,14,4,5,L);p(3,17,4,2,L);p(11,17,4,2,L);const o=f===2?2:0;
  p(3-o,5,6,10,L);p(9+o,5,6,10,L);p(4-o,3,4,2,L);p(10+o,3,4,2,L);p(3-o,6,1,7,'#5E8069');p(4-o,4,2,1,'#5E8069');p(7,4+(f?0:1),4,10,f?Hh:'#A87820');if(f){p(8,2,2,2,Hh);p(8,6,2,3,P.W);}p(5-o,8,1,2,P.K);p(12+o,10,1,2,P.K);}));
}
{const L=BIOMES[1].lo,Hh=BIOMES[1].hi;
SP.rifle=mk(23,8,p=>{p(0,2,6,3,L);p(0,5,3,2,L);p(6,1,9,3,P.G);p(6,1,9,1,P.S);p(15,2,8,1,P.S);p(8,4,2,3,P.D3);p(11,4,3,4,P.D4);p(9,0,4,1,P.D4);p(20,1,1,1,Hh);},false);
SP.nade=mk(6,8,p=>{p(1,2,4,6,L);p(0,3,6,4,L);p(1,3,1,3,'#5FB487');p(2,0,2,2,P.S);p(4,0,1,3,P.G);p(0,5,6,1,'#1B3D2E');});
SP.shell=[mk(3,7,p=>{p(0,0,3,7,Hh);p(0,0,1,7,'#F0A060');p(0,6,3,1,'#8A4314');p(0,0,3,1,P.K);}),mk(7,3,p=>{p(0,0,7,3,Hh);p(0,0,7,1,'#F0A060');p(0,0,1,3,'#8A4314');p(6,0,1,3,P.K);})];
SP.turretB=mk(16,12,p=>{p(2,3,12,7,L);p(2,3,12,1,'#5FB487');p(0,9,16,3,P.D3);p(0,9,16,1,P.G);p(5,5,6,2,P.K);p(5,0,6,3,P.D4);});
SP.barrel=mk(16,5,p=>{p(7,1,9,3,P.S);p(7,3,9,1,P.G);p(4,0,6,5,L);p(14,0,2,5,Hh);},false);
SP.tank=[0,1].map(f=>mk(26,18,p=>{p(0,9,26,8,P.D2);for(let i=0;i<7;i++)p(1+i*4-(f?2:0)<0?0:1+i*4-(f?2:0),9,2,8,P.D4);p(2,4,22,8,L);p(2,4,22,1,'#5FB487');p(3,11,20,1,P.D1);p(8,1,10,5,'#3E9A6B');p(8,1,10,1,P.S);p(12,3,2,1,Hh);}));
SP.tbar=mk(20,4,p=>{p(9,1,11,2,P.S);p(17,0,3,4,P.G);},false);
}
{const L=BIOMES[2].lo,Hh=BIOMES[2].hi;
SP.drone=[0,1].map(f=>mk(18,11,p=>{p(f?0:2,1,f?7:3,1,P.S);p(f?11:13,1,f?7:3,1,P.S);p(3,2,1,2,P.G);p(14,2,1,2,P.G);p(3,4,12,3,L);p(5,3,8,6,L);p(5,3,8,1,'#6FA4DC');p(7,6,4,2,P.K);p(8,6,2,2,Hh);p(4,9,1,2,P.G);p(13,9,1,2,P.G);}));
SP.printer=[0,1].map(f=>mk(20,19,p=>{p(1,6,18,12,P.S);p(1,6,18,1,P.W);p(1,14,18,4,P.G);p(3,3,14,3,P.G);p(5,f?0:1,10,f?4:3,P.W);p(3,9,14,3,P.K);if(f)p(5,10,10,4,P.W);p(15,7,2,1,Hh);p(12,7,2,1,L);p(2,18,3,1,P.K);p(15,18,3,1,P.K);}));
}
{const L=BIOMES[3].lo,Hh=BIOMES[3].hi;
SP.eye=[0,1].map(f=>mk(20,14,p=>{p(4,1,12,12,Hh);p(2,3,16,8,Hh);p(0,6,20,2,Hh);if(!f){p(4,4,12,6,P.W);p(7,3,6,8,P.K);p(9,5,2,3,Hh);}else p(3,6,14,2,P.K);p(4,12,12,1,L);}));
}
// ---- Meditants: seated colossal calm, 34x34 ---------------------------------------
function seated(o){return [0,1].map(f=>mk(36,34,p=>{const y=f;
  p(4,25,28,6,o.robe);p(1,27,34,4,o.robe);p(6,24,24,2,o.hi);p(12,28,12,2,o.dk);p(3,27,5,1,o.hi);p(10,30,16,1,o.dk);
  p(11,12+y,14,14-y,o.robe);p(9,14+y,18,8,o.robe);p(8,17+y,3,9-y,o.robe);p(25,17+y,3,9-y,o.robe);p(9,14+y,2,6,o.hi);p(11,12+y,6,1,o.hi);p(5,24,5,2,o.skin);p(26,24,5,2,o.skin);
  p(17,14+y,2,12-y,o.dk);
  p(13,3+y,10,9,o.skin);p(14,2+y,8,1,o.skin);p(20,4+y,3,7,o.skinS);p(15,6+y,2,1,P.K);p(19,6+y,2,1,P.K);p(17,9+y,2,1,o.skinS);
  if(o.extra)o.extra(p,y);
}));}
SP.hermit=seated({robe:'#3D5A45',hi:'#6B8B72',dk:'#24332A',skin:P.S,skinS:P.G,extra:(p,y)=>{p(12,2+y,3,8,P.G);p(21,2+y,3,8,P.G);p(13,0+y,10,3,P.G);p(14,9+y,8,8,P.W);p(16,17+y,4,3,P.W);p(17,8+y,2,1,P.K);p(8,20+y,2,3,'#D99B26');p(27,18+y,2,3,'#D99B26');}});
// the same man after a season on the ground: moss, bark plates, a root over the knee
SP.hermitM=seated({robe:'#3D5A45',hi:'#6B8B72',dk:'#24332A',skin:P.S,skinS:P.G,extra:(p,y)=>{p(12,2+y,3,8,P.G);p(21,2+y,3,8,P.G);p(13,0+y,10,3,P.G);p(14,9+y,8,8,P.W);p(16,17+y,4,3,P.W);p(17,8+y,2,1,P.K);
  p(12,0+y,8,2,'#5E8069');p(12,2+y,2,3,'#3D5A45');p(19,1+y,4,1,'#3D5A45');p(14,14+y,3,3,'#5E8069');p(20,11+y,2,3,'#5E8069');p(8,15+y,4,7,'#4A4244');p(8,15+y,1,6,'#6A5F5A');p(24,17+y,4,6,'#4A4244');p(24,17+y,1,5,'#6A5F5A');p(8,14+y,3,1,'#5E8069');p(24,16+y,3,1,'#5E8069');
  p(1,26,9,3,'#4A4244');p(1,26,8,1,'#6A5F5A');p(9,28,4,2,'#4A4244');p(24,27,8,3,'#4A4244');p(25,27,6,1,'#6A5F5A');p(14,25,7,1,'#5E8069');p(29,24,2,2,'#D99B26');p(11,22,2,2,'#D99B26');}});
{const br='#6A5F5A';SP.deer=[0,1,2,3].map(v=>mk(34,33,p=>{ // grazing, facing us, looking back, facing away
  p(6,14,17,9,br);p(5,15,2,5,br);p(7,13,14,1,P.G);p(7,22,15,1,P.D3);p(4,14,2,3,P.S);p(10,16,1,1,P.G);p(14,17,1,1,P.G);p(18,16,1,1,P.G);
  p(7,23,2,9,P.D3);p(10,23,2,9,br);p(17,23,2,9,P.D3);p(20,23,2,9,br);
  if(v===0){p(21,15,5,5,br);p(24,18,4,6,br);p(25,23,7,4,br);p(31,25,2,2,P.D2);p(28,24,1,1,P.K);p(27,16,1,7,P.S);p(30,15,1,7,P.S);p(27,18,4,1,P.S);return;}
  p(19,8,5,8,br);p(19,9,1,6,P.G);
  if(v===2){p(14,5,9,5,br);p(11,7,5,3,br);p(11,8,1,1,P.K);p(15,6,2,1,P.W);p(22,4,3,2,br);p(18,0,1,5,P.S);p(21,0,1,5,P.S);p(15,1,4,1,P.S);p(21,1,4,1,P.S);p(15,0,1,1,P.S);p(24,0,1,1,P.S);return;}
  p(18,4,7,6,br);p(15,4,3,2,br);p(25,4,3,2,br);p(18,0,1,4,P.S);p(16,0,1,2,P.S);p(16,1,3,1,P.S);p(24,0,1,4,P.S);p(26,0,1,2,P.S);p(24,1,3,1,P.S);
  if(v===1){p(20,8,3,4,P.G);p(20,11,3,1,P.K);p(18,6,2,1,P.W);p(23,6,2,1,P.W);}
}));}
SP.odrone=[0,1].map(f=>mk(30,14,p=>{p(f?0:3,1,f?11:5,1,P.W);p(f?19:22,1,f?11:5,1,P.W);p(5,2,1,3,P.G);p(24,2,1,3,P.G);p(4,5,22,4,P.S);p(8,4,14,8,P.S);p(8,4,14,1,P.W);p(8,11,14,1,P.G);p(12,8,6,3,P.K);p(6,9,1,4,P.G);p(23,9,1,4,P.G);p(18,6,3,1,'#C53030');}));
SP.soldier=seated({robe:'#2F6B4C',hi:'#5FB487',dk:'#1B3D2E',skin:P.S,skinS:P.G,extra:(p,y)=>{p(12,0+y,12,5,'#2F855A');p(11,4+y,14,1,'#1B3D2E');p(12,0+y,5,1,'#5FB487');p(16,15+y,4,1,P.S);p(17,16+y,1,3,P.W);p(19,17+y,1,3,P.W);p(9,14+y,4,2,'#DD6B20');}});
SP.manager=seated({robe:P.D3,hi:P.G,dk:P.D1,skin:P.S,skinS:P.G,extra:(p,y)=>{p(13,1+y,10,2,P.D1);p(12,2+y,2,4,P.D1);p(16,12+y,4,4,P.W);p(17,13+y,2,9,'#C53030');p(14,5+y,3,3,'#2B6CB0');p(19,5+y,3,3,'#2B6CB0');p(17,6+y,2,1,P.K);}});
SP.founders=['#E2C799',P.W,'#8C7A58'].map((c,i)=>seated({robe:c,hi:P.W,dk:i===2?P.D2:'#8C7A58',skin:P.K,skinS:P.D1,extra:(p,y)=>{p(15,6+y,2,1,'#E2C799');p(19,6+y,2,1,'#E2C799');if(i===0){p(12,-0+y,12,2,'#E2C799');p(17,0,2,2,P.W);}if(i===1){p(12,1+y,2,14,P.W);p(22,1+y,2,14,P.W);p(13,0+y,10,2,P.W);}if(i===2){p(10,2+y,16,1,'#E2C799');p(13,0+y,10,2,'#8C7A58');}}}));

// ---- Covers & scenery -----------------------------------------------------------------
SP.cover=[
 [ // forest: trunk, monolith, stump
  mk(20,44,p=>{p(5,8,10,34,'#4A4244');p(5,8,3,34,'#6A5F5A');p(12,8,3,34,P.D2);p(3,38,14,5,'#4A4244');p(1,41,18,2,P.D2);p(9,14,1,20,P.D2);p(7,20,1,8,P.D2);p(0,2,20,10,'#3D5A45');p(2,0,15,4,'#3D5A45');p(1,2,8,2,'#5E8069');p(3,0,7,1,'#5E8069');p(2,10,16,3,'#24332A');p(12,5,5,2,'#24332A');p(4,6,4,2,'#24332A');}),
  mk(16,26,p=>{p(0,3,16,23,P.D4);p(0,0,16,6,P.G);p(0,0,16,1,P.S);p(0,6,1,20,P.G);p(12,7,3,18,P.D3);p(0,19,7,7,'#3D5A45');p(1,18,3,1,'#5E8069');p(10,1,5,3,'#3D5A45');p(7,10,1,7,P.D2);}),
  mk(16,18,p=>{p(1,4,14,13,'#4A4244');p(1,1,14,5,P.G);p(3,2,10,3,'#6A5F5A');p(6,3,4,1,P.D2);p(1,6,3,10,'#6A5F5A');p(0,14,16,4,P.D2);p(10,8,1,6,P.D2);p(0,12,3,2,'#D99B26');})],
 [ // base: concrete barrier, crate, locker
  mk(16,20,p=>{p(0,3,16,17,P.D4);p(0,0,16,5,P.G);p(0,0,16,1,P.S);for(let i=0;i<4;i++)p(i*4,14,2,3,'#DD6B20');p(13,5,3,15,P.D3);p(0,17,16,3,P.D2);}),
  mk(16,24,p=>{p(0,4,16,20,'#2F6B4C');p(0,0,16,6,'#2F855A');p(0,0,16,1,'#5FB487');p(0,12,16,1,P.D1);p(3,6,1,18,'#1B3D2E');p(12,6,1,18,'#1B3D2E');p(6,15,4,3,P.S);p(6,8,4,2,P.D1);}),
  mk(16,32,p=>{p(0,0,16,32,P.G);p(0,0,16,3,P.S);p(0,3,1,29,P.S);p(7,4,1,28,P.D2);p(2,7,4,1,P.D2);p(2,9,4,1,P.D2);p(10,7,4,1,P.D2);p(10,9,4,1,P.D2);p(5,18,1,3,P.D1);p(9,18,1,3,P.D1);p(14,3,2,29,P.D4);})],
 [ // office: desk, filing cabinet, server
  mk(16,20,p=>{p(0,6,16,14,P.D4);p(0,3,16,4,P.S);p(0,3,16,1,P.W);p(1,9,6,9,P.D2);p(9,9,6,9,P.D3);p(4,0,8,6,P.D1);p(5,1,6,3,'#2B6CB0');}),
  mk(16,30,p=>{p(0,0,16,30,P.S);p(0,0,16,3,P.W);for(let i=0;i<3;i++){p(1,4+i*9,14,8,P.G);p(1,4+i*9,14,1,P.S);p(6,7+i*9,4,1,P.K);p(3,9+i*9,3,2,P.W);}p(14,3,2,27,P.D4);}),
  mk(16,32,p=>{p(0,0,16,32,P.D2);p(0,0,16,3,P.D4);for(let i=0;i<6;i++){p(2,5+i*4,12,2,P.K);p(3,5+i*4,1,1,i%2?'#C53030':'#2B6CB0');p(5,5+i*4,1,1,'#2B6CB0');}})],
 [ // vault: column, slab
  mk(16,40,p=>{p(2,4,12,32,'#8C7A58');p(2,4,4,32,'#E2C799');p(11,4,3,32,'#3B342A');p(0,0,16,5,'#E2C799');p(0,0,16,1,P.W);p(0,35,16,5,'#8C7A58');p(0,35,16,1,'#E2C799');p(8,5,1,30,'#3B342A');}),
  mk(16,22,p=>{p(0,0,16,22,P.D2);p(0,0,16,5,'#8C7A58');p(0,0,16,1,'#E2C799');p(3,9,10,1,'#E2C799');p(7,7,2,11,'#8C7A58');})]
];
SP.trunk=mk(58,13,p=>{p(0,2,50,9,'#4A4244');p(0,2,50,3,'#6A5F5A');p(0,9,50,2,P.D2);p(48,0,8,13,'#3D5A45');p(52,2,6,9,'#5E8069');p(0,3,3,7,P.G);p(1,5,1,3,P.D2);p(12,6,9,1,P.D2);p(27,5,12,1,P.D2);},false);
// ---- Icons / pickups ----------------------------------------------------------------------
SP.orb=[0,1].map(f=>mk(5,5,p=>{p(1,0,3,5,P.W);p(0,1,5,3,P.W);p(2,2,1,1,f?P.G:P.K);}));
SP.file=mk(14,12,p=>{p(0,1,5,2,P.S);p(0,2,14,9,P.S);p(1,4,12,6,P.W);p(3,6,8,1,P.G);p(3,8,5,1,P.G);p(9,1,3,4,'#C53030');});
SP.medkit=mk(9,8,p=>{p(0,1,9,7,P.W);p(4,2,1,5,'#C53030');p(2,4,5,1,'#C53030');});
SP.mat=mk(34,14,p=>{p(0,0,34,14,P.D4);p(1,1,32,12,P.G);p(3,3,28,8,P.D4);p(5,5,24,1,P.S);p(5,8,24,1,P.S);});
SP.ped=mk(20,16,p=>{p(0,0,20,16,P.D4);p(0,0,20,5,P.G);p(0,0,20,1,P.S);p(16,5,4,11,P.D3);});
SP.gaze=[0,1,2].map(f=>mk(64,26,p=>{const h=[2,8,12][f];for(let y=-h;y<=h;y++){const w=F(31*Math.sqrt(1-(y*y)/((h+.5)*(h+.5))));p(32-w,13+y,w*2,1,P.W);}if(f){p(25,13-Math.min(h,8),14,Math.min(h,8)*2,P.K);p(29,9,6,7,P.W);p(31,11,2,3,P.K);}}));
// relic icons 14x14, one per relic id
const RI={};
const ic=(k,fn)=>RI[k]=mk(14,14,fn);
ic('metronome',p=>{p(4,1,6,2,P.G);p(3,3,8,5,P.G);p(2,8,10,5,P.G);p(7,2,1,8,P.W);p(8,4,3,2,P.W);p(2,12,10,1,P.D4);});
ic('casing',p=>{p(5,1,4,3,P.S);p(4,4,6,9,'#D99B26');p(4,4,2,9,P.W);p(3,12,8,1,P.S);});
ic('sole',p=>{p(3,1,6,6,P.G);p(3,7,9,4,P.G);p(2,11,11,2,P.S);});
ic('smoke',p=>{p(1,9,9,2,P.W);p(10,9,3,2,P.D4);p(11,5,1,3,P.G);p(12,2,1,3,P.G);});
ic('mag',p=>{p(4,1,6,12,P.G);p(5,2,4,2,'#D99B26');p(5,5,4,1,P.K);p(5,7,4,1,P.K);p(5,9,4,1,P.K);p(3,12,8,1,P.S);});
ic('stamp',p=>{p(5,1,4,4,P.D4);p(6,5,2,3,P.G);p(2,8,10,3,P.G);p(2,11,10,2,'#C53030');});
ic('wire',p=>{p(1,6,12,1,P.S);p(3,4,1,5,P.S);p(6,4,1,5,P.S);p(9,4,1,5,P.S);p(12,4,1,5,P.S);p(1,9,12,1,P.G);});
ic('wax',p=>{p(4,6,6,7,P.D2);p(4,6,2,7,P.G);p(6,2,2,4,'#D99B26');p(3,12,8,1,P.S);});
ic('watch',p=>{p(3,3,8,8,P.S);p(4,2,6,10,P.S);p(5,4,4,6,P.K);p(7,4,1,3,P.W);p(7,7,2,1,P.W);p(6,0,2,2,P.G);p(6,12,2,2,P.G);});
ic('tape',p=>{p(1,3,12,8,P.G);p(3,5,3,3,P.K);p(8,5,3,3,P.K);p(4,6,1,1,P.W);p(9,6,1,1,P.W);p(4,9,6,2,P.D4);});
ic('fake',p=>{p(2,2,10,11,P.S);p(3,4,8,8,P.W);p(4,6,6,1,P.K);p(4,8,6,1,P.K);p(8,9,3,3,'#C53030');});
ic('echo',p=>{p(6,6,2,2,P.W);p(4,4,6,1,P.S);p(4,9,6,1,P.S);p(4,4,1,6,P.S);p(9,4,1,6,P.S);p(1,1,12,1,P.G);p(1,12,12,1,P.G);p(1,1,1,12,P.G);p(12,1,1,12,P.G);});
ic('hand',p=>{p(4,1,2,7,P.S);p(6,0,2,8,P.W);p(8,1,2,7,P.S);p(4,7,7,5,P.S);p(2,5,2,4,P.S);p(5,12,5,2,P.D4);});
ic('mica',p=>{p(5,1,4,12,'#6FA4DC');p(3,3,8,8,P.S);p(5,2,2,9,P.W);p(8,5,2,5,'#2B6CB0');});
ic('breath',p=>{p(1,4,9,1,P.W);p(9,2,3,1,P.W);p(11,3,1,2,P.W);p(1,7,11,1,P.S);p(1,10,7,1,P.G);p(7,11,2,1,P.G);});
ic('plate',p=>{p(2,1,10,8,P.G);p(3,9,8,2,P.G);p(5,11,4,2,P.G);p(2,1,3,8,P.S);p(6,4,2,3,P.W);});
ic('roots',p=>{p(6,0,2,6,'#5E8069');p(3,5,8,2,'#5E8069');p(2,7,2,6,'#3D5A45');p(6,7,2,7,'#5E8069');p(10,7,2,5,'#3D5A45');});
ic('kinetic',p=>{p(6,6,2,2,P.W);p(1,6,3,2,'#DD6B20');p(10,6,3,2,'#DD6B20');p(6,1,2,3,'#DD6B20');p(6,10,2,3,'#DD6B20');});
ic('protocol',p=>{p(2,2,10,10,'#2B6CB0');p(4,4,6,1,P.W);p(4,6,6,1,P.W);p(4,8,3,1,P.W);p(8,8,3,3,'#C53030');});

// ---- Room baking: floor, walls, directional dithering toward the nucleus ------------------------
function bakeRoom(rm,bi,phase){
  const B=BIOMES[bi],c=newC(W,RH),x=c.getContext('2d'),r=RNG(rm.seed+'art'),q=(X,Y,w,h,col)=>{x.fillStyle=col;x.fillRect(X,Y,w,h);};
  const z=rm.zone,flat=z>=2;
  q(0,0,W,RH,B.fl);
  // floor material: loses its practical detail as the nucleus gets close
  if(bi===0){
    for(let i=0;i<(flat?6:16);i++){const w=r.int(2,5)*16,h=r.int(1,3)*16;q(r.int(1,24)*16,r.int(2,11)*16,w,h,B.fl2);}
    if(!flat)for(let i=0;i<150;i++){const X=r.int(18,460),Y=r.int(36,220);if(r()<.6){q(X,Y,1,3,B.lo);q(X+2,Y+1,1,2,B.lo);if(r()<.3)q(X-2,Y+1,1,2,'#5E8069');}else q(X,Y,2,1,r()<.12?B.hi:P.D4);}
  }else if(bi===1){
    for(let j=2;j<14;j+=3)for(let i=1;i<29;i+=4){if(r()<.4)q(i*16,j*16,64,48,B.fl2);if(!flat){q(i*16,j*16,64,1,P.D2);q(i*16,j*16,1,48,P.D2);q(i*16+3,j*16+3,1,1,P.G);q(i*16+60,j*16+3,1,1,P.G);}}
    if(!flat){for(let i=0;i<9;i++){const X=r.int(20,440),Y=r.int(40,210);q(X,Y,r.int(5,18),1,P.D2);}for(let k=0;k<30;k++){q(18+k*15,125,8,1,P.D4);}}
  }else if(bi===2){
    for(let j=2;j<14;j++)for(let i=1;i<29;i++){if((i+j)&1)q(i*16,j*16,16,16,B.fl2);if(!flat&&r()<.05)q(i*16+2,j*16+2,12,12,B.fl2);}
    if(!flat){q(16,112,448,1,B.lo);q(16,143,448,1,B.lo);for(let i=0;i<8;i++){const X=r.int(20,440),Y=r.int(40,210);q(X,Y,6,8,P.S);q(X+1,Y+2,4,1,P.G);q(X+1,Y+4,3,1,P.G);}}
  }else if(bi===4)summitFloor(rm,q,r,flat);
  else if(bi===5)desertFloor(rm,q,r,flat);
  else if(bi===6)deepFloor(rm,q,r,flat);
  else{
    for(let k=0;k<6;k++){const X=16+k*36,Y=32+k*16;q(X,Y,448-k*72,1,B.lo2);q(X,223-k*16,448-k*72,1,B.lo2);q(X,Y,1,192-k*32,B.lo2);q(463-k*36,Y,1,192-k*32,B.lo2);}
    for(let j=2;j<14;j++)for(let i=1;i<29;i++)if((i*j)%7===0)q(i*16+7,j*16+7,2,2,B.lo2);
  }
  // directional dither: always densest on the side of the core
  const im=x.getImageData(0,0,W,RH),d=im.data,cl=hexRGB(B.lo),dk=hexRGB(B.lo2),ring=hexRGB(P.D4),V={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[rm.toCore];
  const maxA=[.1,.3,.52,.6][z]+.09*(phase-1);
  for(let y=32;y<224;y++)for(let X=16;X<464;X++){let t;
    if(z===3){t=1-Math.hypot(X-240,(y-128)*1.25)/230;t=Math.max(0,t);t=t*t*1.3;}else if(V){const u=((X-240)/224*V[0]+(y-128)/96*V[1]+1)/2,s=1-Math.min(1,Math.abs(V[0]?(y-128)/96:(X-240)/224));t=Math.pow(clamp(u,0,1),2.2)*(.55+.45*s)*1.5;}else t=.2;
    const lv=clamp(t,0,1)*maxA*16,b=BAYER[(y&3)*4+(X&3)];if(b<lv){const p=(y*W+X)*4,k=b<lv*.62?cl:dk;d[p]=k[0];d[p+1]=k[1];d[p+2]=k[2];}
    if(z===3&&bi===0){const e=Math.hypot(X-240,y-128),k=e>94&&e<95.5?ring:e>95.5&&b<8?dk:null;if(k){const p=(y*W+X)*4;d[p]=k[0];d[p+1]=k[1];d[p+2]=k[2];}}
    if(z===3&&bi===1){const e=Math.hypot(X-240,y-132);if([36,60,84].some(r=>Math.abs(e-r)<.6)&&(X+y)%2||e<88&&(X===240&&y%4===0||y===132&&X%4===0)){const p=(y*W+X)*4;d[p]=cl[0];d[p+1]=cl[1];d[p+2]=cl[2];}}} // the clearing is a perfect circle
  x.putImageData(im,0,0);if(bi===4)paintIce(rm,q);
  // walls
  const cap=bi===3?P.K:P.D1,face=[ '#2B2A2C','#4A4C50','#5A5C66','#17161A','#2A2E35','#4A2A24','#143C54'][bi],face2=['#3A3533','#3C3E42','#4C4E58',B.lo2,'#3A414B','#5A2C1E','#0D1F2C'][bi];
  q(0,0,W,32,face);
  if(bi===0){for(let i=0;i<W;i+=r.int(7,13)){const w=r.int(5,9);q(i,4,w,28,'#4A4244');q(i,4,2,28,'#6A5F5A');q(i+w-1,4,1,28,P.K);}
    for(let i=0;i<W;i+=5){const h=r.int(7,15);q(i,0,7,h,B.lo2);if(r()<.5)q(i,h-4,4,3,B.lo);}
    for(let i=0;i<6;i++){const X=r.int(1,28)*16;q(X,6,20,26,P.D4);q(X,6,20,2,P.G);q(X+4,14,12,1,P.D2);}}
  else if(bi===1){for(let i=0;i<W;i+=48){q(i,6,1,26,P.D2);q(i+1,6,1,26,P.G);q(i+8,12,2,2,P.D2);q(i+38,12,2,2,P.D2);}q(0,20,W,2,B.lo);for(let i=0;i<3;i++){const X=r.int(2,26)*16;q(X,9,24,8,P.K);for(let k=0;k<4;k++)q(X+2+k*6,10,2,6,P.G);}}
  else if(bi===2){for(let i=0;i<W;i+=32){q(i,8,30,16,P.D2);q(i+1,9,28,14,B.lo2);if(r()<.35)q(i+3,11,10,3,B.lo);if(r()<.2)q(i+18,16,6,4,P.S);}q(0,26,W,1,P.G);}
  else if(bi===4)summitWall(q,r);
  else if(bi===5)desertWall(q,r);
  else if(bi===6)deepWall(rm,q,r);
  else{for(let i=0;i<W;i+=24){q(i,4,3,28,B.lo);q(i,4,1,28,B.hi);}q(0,4,W,1,B.hi);}
  if(flat&&bi!==3){for(let y=4;y<32;y++)for(let X=0;X<W;X++)if(BAYER[(y&3)*4+(X&3)]<6){x.fillStyle=P.K;x.fillRect(X,y,1,1);}}
  q(0,0,W,4,cap);q(0,4,W,1,P.D4);q(0,31,W,1,P.K);
  q(0,0,16,RH,cap);q(464,0,16,RH,cap);q(0,224,W,16,cap);q(15,32,1,192,P.D4);q(464,32,1,192,P.D4);q(16,224,448,1,P.D4);
  for(let i=0;i<60;i++)q(r.int(0,29)*16,r.int(14,14)*16+r.int(4,13),r.int(2,9),1,P.D2);
  x.fillStyle=P.K;for(let X=16;X<464;X++)for(let k=0;k<6;k++)if(BAYER[(k&3)*4+(X&3)]<12-k*2)x.fillRect(X,32+k,1,1);
  // doors
  for(const s of['n','s','w','e'])if(rm.doors[s]){const D=DOOR[s];
    if(s==='n'){q(222,0,36,32,P.D4);q(222,0,36,2,P.S);q(224,2,32,30,P.K);}
    if(s==='s'){q(222,224,36,16,P.D4);q(224,224,32,16,P.K);}
    if(s==='w'){q(0,110,16,36,P.D4);q(0,112,16,32,P.K);}
    if(s==='e'){q(464,110,16,36,P.D4);q(464,112,16,32,P.K);}
    const main=rm.toCore===s;if(main){x.fillStyle=B.hi;if(s==='n'){x.fillRect(222,2,1,30);x.fillRect(257,2,1,30);}if(s==='s'){x.fillRect(222,224,1,16);x.fillRect(257,224,1,16);}if(s==='w'||s==='e'){const X=s==='w'?0:464;x.fillRect(X,110,16,1);x.fillRect(X,145,16,1);}}
  }
  return c;
}
const DOOR={n:{x:240,y:32,dx:0,dy:-1,op:'s'},s:{x:240,y:224,dx:0,dy:1,op:'n'},w:{x:16,y:128,dx:-1,dy:0,op:'e'},e:{x:464,y:128,dx:1,dy:0,op:'w'}};
