// MEDITATIO — core: canvas, palette, dithering, bitmap font, input, rng
const W=480,H=270,RH=240,TS=16;
let COLS=30,ROWS=15,AW=480,AH=240; // the room in play: one screen, except the Sages' hall (setArena)
const CAM={x:0,y:0,fx:0,fy:0}; // top left corner of the view, whole pixels, always inside the room
const cv=document.getElementById('c');
const g=cv.getContext('2d',{alpha:false});
g.imageSmoothingEnabled=false;

const P={K:'#0A0A0C',D1:'#17161A',D2:'#26242A',D3:'#3A373E',D4:'#575159',G:'#80767B',S:'#C4C9CD',W:'#F2F2F0'};
const BIOMES=[
  {id:'forest',lo:'#3D5A45',hi:'#D99B26',lo2:'#24332A',fl:'#333337',fl2:'#3B3B3E',boss:'hermit'},
  {id:'base',  lo:'#2F855A',hi:'#DD6B20',lo2:'#1B3D2E',fl:'#36383C',fl2:'#3F4145',boss:'soldier'},
  {id:'office',lo:'#2B6CB0',hi:'#C53030',lo2:'#1B3654',fl:'#3C3D44',fl2:'#46474F',boss:'manager'},
  {id:'vault', lo:'#8C7A58',hi:'#E2C799',lo2:'#3B342A',fl:'#1E1D21',fl2:'#26242A',boss:'founders'},
  {id:'summit',lo:'#5B7C99',hi:'#BFE3F0',lo2:'#33475A',fl:'#3A3F46',fl2:'#454B53',boss:'climber'},
  {id:'desert',lo:'#9C4A2F',hi:'#F0A04B',lo2:'#5A2C1E',fl:'#4A3F38',fl2:'#54473E',boss:'nomad'},
  {id:'deep',lo:'#12405C',hi:'#4FD1C5',lo2:'#0B2233',fl:'#2A3840',fl2:'#32424B',boss:'diver'},
  {id:'silent',key:'ARCHIVIO_SILENTE',lo:'#4A3A6B',hi:'#B79CF0',lo2:'#261F3A',fl:'#37323C',fl2:'#413B46',boss:'librarian'}];
// `run.level` is a floor's identity and never changes meaning; ORDER is the road through them. A new floor gets the next id and a place here.
const ORDER=[0,4,5,6,7,1,2,3],LAST=3,MAINS=ORDER.length-1,posOf=l=>ORDER.indexOf(l);

const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
const R=Math.round, F=Math.floor, TAU=Math.PI*2;

function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function RNG(seed){let s=(typeof seed==='string'?hash(seed):seed)>>>0;
  const f=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
  f.int=(a,b)=>a+F(f()*(b-a+1)); f.pick=a=>a[F(f()*a.length)]; f.chance=p=>f()<p;
  f.shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=F(f()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  return f;}
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a); // cosmetic only / in-fight AI noise

function newC(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function hexRGB(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}

// ---- Bayer dithering -------------------------------------------------------
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const patCache={};
function dith(color,level){ // level 0..16
  level=clamp(R(level),0,16);const k=color+level;
  if(patCache[k])return patCache[k];
  const c=newC(4,4),x=c.getContext('2d');x.fillStyle=color;
  for(let i=0;i<16;i++)if(BAYER[i]<level)x.fillRect(i&3,i>>2,1,1);
  return patCache[k]=g.createPattern(c,'repeat');
}
function dRect(x,y,w,h,color,level){if(level<=0)return;g.fillStyle=level>=16?color:dith(color,level);g.fillRect(R(x),R(y),R(w),R(h));}
function dDisc(cx,cy,r,color,level,ry){ // hard-edged dithered ellipse, no antialiasing
  if(level<=0||r<1)return;ry=ry||r;cx=R(cx);cy=R(cy);g.fillStyle=level>=16?color:dith(color,level);
  const n=R(ry);for(let y=-n;y<=n;y++){const w=F(r*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));if(w>0)g.fillRect(cx-w,cy+y,w*2,1);}
}
function pxRing(cx,cy,r,color,step,ry){ // 1px ring; step>1 => dotted
  if(r<1)return;ry=ry||r;g.fillStyle=color;const n=Math.max(8,F(TAU*Math.max(r,ry)));step=step||1;
  for(let i=0;i<n;i+=step){const a=i/n*TAU;g.fillRect(R(cx+Math.cos(a)*r),R(cy+Math.sin(a)*ry),1,1);}
}
function pxLine(x0,y0,x1,y1,color,on,off,ph){ // bresenham with dash
  x0=R(x0);y0=R(y0);x1=R(x1);y1=R(y1);g.fillStyle=color;on=on||1;off=off||0;let i=F(ph||0);
  const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
  for(let k=0;k<900;k++){if(off===0||((i++)%(on+off))<on)g.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}
}
function box(x,y,w,h,fill,line){x=R(x);y=R(y);if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h);}if(line){g.fillStyle=line;g.fillRect(x,y,w,1);g.fillRect(x,y+h-1,w,1);g.fillRect(x,y,1,h);g.fillRect(x+w-1,y,1,h);}}

// ---- Bitmap font 5x7, proportional ------------------------------------------
const FD="0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0005030000 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0050300000 0808080808 0060600000 2010080402 3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 0041221408 0201510906 324979413E 7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543 007F414100 0204081020 0041417F00 0402010204 4040404040 0001020400 2054545478 7F48444438 3844444420 384444487F 3854545418 087E090102 0C5252523E 7F08040478 00447D4000 2040443D00 7F10284400 00417F4000 7C04180478 7C08040478 3844444438 7C14141408 081414187C 7C08040408 4854545420 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 0C5050503C 4464544C44 0008364100 00007F0000 0041360800 1008081008".split(' ');
const GL={};
FD.forEach((h,i)=>{let c=[];for(let k=0;k<5;k++)c.push(parseInt(h.substr(k*2,2),16));
  if(i===0)c=[0,0,0];else if(!(i+32>=48&&i+32<=57)){while(c.length>1&&c[0]===0)c.shift();while(c.length>1&&c[c.length-1]===0)c.pop();}
  GL[String.fromCharCode(32+i)]={c,a:0};});
[['à','a',1],['è','e',1],['ì','i',1],['ò','o',1],['ù','u',1],['é','e',2],['À','A',1],['È','E',1],['Ì','I',1],['Ò','O',1],['Ù','U',1],['É','E',2]].forEach(([k,b,a])=>{GL[k]={c:b==='i'?[0x44,0x7C,0x40]:GL[b].c,a,up:b<'a'};});
GL['·']={c:[0x08],a:0};GL['—']={c:[8,8,8,8,8,8,8],a:0};GL['°']={c:[7,5,7],a:0};GL['’']=GL["'"];GL['«']={c:[8,0x14,0x2A,0x14,0x22],a:0};GL['»']={c:[0x22,0x14,0x2A,0x14,8],a:0};
GL['■']={c:[0x3E,0x3E,0x3E,0x3E,0x3E],a:0};GL['□']={c:[0x3E,0x22,0x22,0x22,0x3E],a:0};GL['▶']={c:[0x7F,0x3E,0x1C,0x08],a:0};
let fx=0;for(const k in GL){GL[k].x=fx;fx+=GL[k].c.length+1;}
const atlasCache={};
function atlas(col){if(atlasCache[col])return atlasCache[col];const c=newC(fx,10),x=c.getContext('2d');x.fillStyle=col;
  for(const k in GL){const q=GL[k],n=q.c.length;q.c.forEach((b,i)=>{for(let r=0;r<7;r++)if(b>>r&1)x.fillRect(q.x+i,r+3,1,1);});
    if(q.a){const m=n>>1,y=q.up?0:3;if(q.a===1){x.fillRect(q.x+m-1,y,1,1);x.fillRect(q.x+m,y+1,1,1);}else{x.fillRect(q.x+m+1,y,1,1);x.fillRect(q.x+m,y+1,1,1);}}}
  return atlasCache[col]=c;}
function tw(s,sc){let w=0;for(const ch of String(s)){const q=GL[ch]||GL['?'];w+=q.c.length+1;}return Math.max(0,w-1)*(sc||1);}
function txt(s,x,y,col,al,sc){s=String(s);sc=sc||1;col=col||P.W;const a=atlas(col);x=R(x);y=R(y);if(al===1)x-=F(tw(s,sc)/2);else if(al===2)x-=tw(s,sc);
  for(const ch of s){const q=GL[ch]||GL['?'],n=q.c.length;if(ch!==' ')g.drawImage(a,q.x,0,n,10,x,y-3*sc,n*sc,10*sc);x+=(n+1)*sc;}return x;}
function wrap(s,w){const out=[];for(const para of String(s).split('\n')){let line='';for(const word of para.split(' ')){const t=line?line+' '+word:word;if(tw(t)>w&&line){out.push(line);line=word;}else line=t;}out.push(line);}return out;}
function para(s,x,y,w,col,lh,max){let n=0;for(const l of wrap(s,w)){if(max!==undefined&&n>=max)break;txt(l,x,y+n*(lh||11),col);n++;}return n*(lh||11);}

// ---- Storage ------------------------------------------------------------------
const Store={get(k,d){try{const v=localStorage.getItem('meditatio.'+k);return v?JSON.parse(v):d;}catch(e){return d;}},
  set(k,v){try{localStorage.setItem('meditatio.'+k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem('meditatio.'+k);}catch(e){}},
  raw(k){try{return localStorage.getItem('meditatio.'+k);}catch(e){return null;}},backup(k,raw){try{localStorage.setItem('meditatio.backup.'+k,raw);return true;}catch(e){return false;}}};
// ---- Settings: their own key, outside progress and runs. Old `opt` preferences are carried over once and left in place.
const ACTS=['up','down','left','right','dash','fire','still','use','reload','power','cycle','slot1','slot2','slot3','slot4','slot5','slot6','torch','map','pause','mute'];
const DEFAULT_KEYS={up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],dash:['ShiftLeft','KeyK'],fire:['Mouse0','KeyJ'],still:['Space','Mouse2'],use:['KeyE','Enter'],
  reload:['KeyR',''],power:['KeyQ','KeyF'],cycle:['KeyC',''],slot1:['Digit1',''],slot2:['Digit2',''],slot3:['Digit3',''],slot4:['Digit4',''],slot5:['Digit5',''],slot6:['Digit6',''],torch:['KeyT',''],map:['Tab','KeyM'],pause:['KeyP',''],mute:['KeyN','']};
const DEFAULT_SETTINGS={settingsVersion:1,scale:'auto',scan:false,corrupt:true,flash:true,shake:100,master:10,sfx:8,amb:6,breath:8,mute:false,assist:false,lang:(navigator.language||'en').toLowerCase().startsWith('it')?'it':'en'};
function loadSettings(){const o=Object.assign({},DEFAULT_SETTINGS),K={};let s=Store.get('settingsState',null);
  if(!s||typeof s!=='object'){const q=Store.get('opt',null);s={};if(q&&typeof q==='object'){for(const k of['corrupt','flash','assist','lang','sfx'])s[k]=q[k];s.amb=q.music;s.shake=q.shake===false?0:100;s.scale=q.fill?'fit':'auto';if(q.music===0&&q.sfx===0){s.mute=true;s.amb=q._m;s.sfx=q._s;}}}
  for(const k in s)if(k!=='keys'&&(!(k in o)||typeof s[k]===typeof o[k]))o[k]=s[k];
  for(const k of['master','sfx','amb','breath'])o[k]=clamp(F(o[k])||0,0,10);o.shake=clamp(F(o.shake/10)*10||0,0,100);if(!/^(auto|fit|[1-8])$/.test(o.scale))o.scale='auto';if(o.lang!=='it'&&o.lang!=='en')o.lang='en';
  const used=new Set(),ks=s.keys&&typeof s.keys==='object'?s.keys:{}; // a damaged or missing entry gets its default back; no key serves two actions
  for(const a of ACTS)if(Array.isArray(ks[a]))K[a]=[0,1].map(i=>{const c=ks[a][i];if(typeof c!=='string'||!c||used.has(c)||!bindable(c))return'';used.add(c);return c;});
  for(const a of ACTS)if(!K[a]||!K[a][0]&&!K[a][1])K[a]=DEFAULT_KEYS[a].map(c=>{if(!c||used.has(c))return'';used.add(c);return c;});
  o.keys=K;return o;}
function bindable(c){return/^(Key[A-Z]|Digit\d|Numpad\w+|Arrow\w+|Mouse[0-4]|Space|Enter|Tab|Backspace|ShiftLeft|CapsLock|Insert|Delete|Home|End|PageUp|PageDown|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|IntlBackslash|IntlRo|IntlYen)$/.test(c);}
const OPT=loadSettings();
const saveOpt=()=>Store.set('settingsState',OPT);

// ---- Input: keyboard (physical keys), mouse, gamepad ---------------------------
const PADS={fire:['Pad7','Pad5'],still:['Pad6','Pad4'],dash:['Pad0'],use:['Pad2'],power:['Pad3'],cycle:['Pad11'],reload:['Pad1'],torch:['Pad10'],pause:['Pad9'],map:['Pad8']};
const BIND={};
// Game actions follow the player's keys. Menus always keep arrows, Enter and Esc, so no choice of keys can lock anyone out.
function rebind(){for(const a of ACTS)BIND[a]=OPT.keys[a].filter(c=>c).concat(PADS[a]||[]);BIND.pause.push('Escape');BIND.back=['Escape','Pad1'];
  const free=c=>!/^(Mouse|Arrow)/.test(c);BIND.ok=[...new Set(['Enter','Space',...OPT.keys.use.filter(c=>c&&free(c)),'Pad0'])];
  for(const[a,c]of[['up','ArrowUp'],['down','ArrowDown'],['left','ArrowLeft'],['right','ArrowRight']])BIND['n'+a]=[c,...OPT.keys[a].filter(q=>q&&!/^(Mouse|Arrow)/.test(q)&&!BIND.ok.includes(q))];}
rebind();
// Gives key `code` to cell i of an action. If another action has it, the two cells trade keys; refused if that would leave the other one without any.
function setKey(a,i,code){const K=OPT.keys,old=K[a][i];if(code===old)return{ok:true};
  const j=1-i;if(K[a][j]===code){K[a][j]=old;K[a][i]=code;}
  else{const o=ACTS.find(q=>q!==a&&K[q].includes(code));if(o){const k=K[o].indexOf(code);if(!old&&!K[o][1-k])return{ok:false,other:o};K[o][k]=old;K[a][i]=code;rebind();saveOpt();return{ok:true,other:o,swap:old};}K[a][i]=code;}
  rebind();saveOpt();return{ok:true};}
let LAY=null;try{if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(m=>{LAY=m;},()=>{});}catch(e){}
function keyName(c){const it=OPT.lang==='it';if(!c)return'—';const N={Space:it?'SPAZIO':'SPACE',Mouse0:it?'CLIC':'CLICK',Mouse1:it?'CLIC CEN':'MIDDLE',Mouse2:it?'CLIC DX':'R CLICK',ShiftLeft:'SHIFT',Enter:it?'INVIO':'ENTER',ArrowUp:it?'SU':'UP',ArrowDown:it?'GIÙ':'DOWN',ArrowLeft:it?'SIN':'LEFT',ArrowRight:it?'DES':'RIGHT',Backspace:'BACK',CapsLock:'CAPS',Insert:'INS',Delete:it?'CANC':'DEL',PageUp:'PAG+',PageDown:'PAG-'}[c];if(N)return N;
  const q=LAY&&LAY.get(c);if(q&&GL[q.toUpperCase()])return q.toUpperCase();return c.replace(/^Key|^Digit/,'').replace('Numpad','NUM').toUpperCase().slice(0,8);}
const inp={k:{},h:{},mx:W/2,my:H/2,mmoved:false,pad:null,usePad:false,grab:null,eat:false,ax:0,ay:0,rx:0,ry:0,wheel:0,
  down(a){return BIND[a].some(c=>this.k[c]);},hit(a){return BIND[a].some(c=>this.h[c]);},
  clear(){this.h={};this.mmoved=false;this.wheel=0;},release(){this.k={};this.h={};}};
let onFirstInput=()=>{};
function press(c){if(inp.eat&&c.startsWith('Mouse'))return;if(!inp.k[c])inp.h[c]=true;inp.k[c]=true;}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(!/^F\d+$/.test(e.code))e.preventDefault();if(!e.repeat){const c=e.code==='ShiftRight'?'ShiftLeft':e.code;if(inp.grab){inp.grab(c);return;}press(c);inp.usePad=false;}onFirstInput();});
addEventListener('keyup',e=>{inp.k[e.code==='ShiftRight'?'ShiftLeft':e.code]=false;});
addEventListener('blur',()=>{inp.release();if(typeof onBlur==='function')onBlur();});
addEventListener('contextmenu',e=>e.preventDefault());
let view={s:2,x:0,y:0};
function mpos(e){const r=cv.getBoundingClientRect();inp.mx=clamp((e.clientX-r.left)/r.width*W,0,W-1);inp.my=clamp((e.clientY-r.top)/r.height*H,0,H-1);}
addEventListener('pointermove',e=>{mpos(e);inp.mmoved=true;inp.usePad=false;if(e.pointerType==='mouse')[[1,'Mouse0'],[2,'Mouse2']].forEach(([b,k])=>{if(e.buttons&b)press(k);else inp.k[k]=false;});});
addEventListener('pointerdown',e=>{mpos(e);window.focus();if(inp.grab){inp.eat=true;inp.grab('Mouse'+e.button);return;}press('Mouse'+e.button);inp.mmoved=true;inp.usePad=false;onFirstInput();});
addEventListener('pointerup',e=>{inp.k['Mouse'+e.button]=false;});
// chorded buttons only fire pointermove: mouse events keep every button honest
addEventListener('mousedown',e=>{press('Mouse'+e.button);if(e.button===1)e.preventDefault();});
addEventListener('mouseup',e=>{inp.eat=false;inp.k['Mouse'+e.button]=false;});
addEventListener('wheel',e=>{inp.wheel+=Math.sign(e.deltaY);},{passive:true});
function pollPad(){const ps=navigator.getGamepads?navigator.getGamepads():[];let p=null;for(const q of ps)if(q&&q.connected&&q.mapping==='standard'){p=q;break;}
  if(!p){if(inp.pad){for(const k in inp.k)if(k.startsWith('Pad'))inp.k[k]=false;inp.ax=inp.ay=inp.rx=inp.ry=0;inp.pad=null;}return;}
  inp.pad=p;const dz=(x,y)=>{const m=Math.hypot(x,y);if(m<.22)return[0,0];const k=Math.min(1,(m-.22)/.7)/m;return[x*k,y*k];};
  [inp.ax,inp.ay]=dz(p.axes[0]||0,p.axes[1]||0);[inp.rx,inp.ry]=dz(p.axes[2]||0,p.axes[3]||0);
  if(inp.ax||inp.ay||inp.rx||inp.ry)inp.usePad=true;
  p.buttons.forEach((b,i)=>{const c='Pad'+i,d=b.pressed||b.value>.4;if(d){if(!inp.k[c]){inp.usePad=true;onFirstInput();}press(c);}else inp.k[c]=false;});
  const m={12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};for(const i in m){const d=p.buttons[i]&&p.buttons[i].pressed;const c='PadD'+i;if(d&&!inp.k[c])inp.h[m[i]]=true;if(d)inp.k[m[i]]=true;else if(inp.k[c])inp.k[m[i]]=false;inp.k[c]=d;}
}
function resize(){const dpr=window.devicePixelRatio||1,pw=innerWidth*dpr,ph=innerHeight*dpr;let s=Math.min(pw/W,ph/H);if(OPT.scale!=='fit'&&s>=1){s=F(s);if(OPT.scale!=='auto')s=Math.min(s,+OPT.scale);}
  cv.style.width=(W*s/dpr)+'px';cv.style.height=(H*s/dpr)+'px';}
addEventListener('resize',resize);
