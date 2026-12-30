// After the Sitter. A floor never ends by itself: it stays open until the agent uses the way out in the arena (in the Sages' hall, the seat or the door).
// run.floorCleared: the Sitter of this floor is settled. run.extractionUnlocked: the way out works. Both go back to false on the next floor.
const EXT={it:{near:'LASCIA IL PIANO',lift:'PRENDI L’ASCENSORE',free:'PIANO LIBERO',freeS:'l’uscita è aperta, le stanze restano qui',t:'LASCIARE IL PIANO?',tEnd:'CHIUDERE LA MISSIONE?',unseen:'Stanze mai viste',left:'Lasciato indietro',no:'Non si torna indietro.',stay:'RESTA',map:'GUARDA LA MAPPA',go:'LASCIA',k:{relic:'MODULO',archive:'DOSSIER',rest:'RIFUGIO',med:'CURA'}},
 en:{near:'LEAVE THE FLOOR',lift:'TAKE THE LIFT',free:'FLOOR CLEAR',freeS:'the way out is open, the rooms are still here',t:'LEAVE THE FLOOR?',tEnd:'CLOSE THE MISSION?',unseen:'Rooms never seen',left:'Left behind',no:'There is no coming back.',stay:'STAY',map:'LOOK AT THE MAP',go:'LEAVE',k:{relic:'MODULE',archive:'DOSSIER',rest:'REFUGE',med:'HEALING'}}};
const XT=k=>EXT[OPT.lang][k];
// from the last word on the Sitter back to the live floor
function clearFloor(){Object.assign(GS,{cs:null,over:null,fight:false,choiceT:0,banner:null});bul=[];hz=[];ents=[];marks=[];parts=[];rm.cleared=true;settleCore();pl.inv=Math.max(pl.inv,.8);AU.play('open');banner(XT('free'),BM().hi,XT('freeS'));autosave();}
// the arena as the choice left it: drained and bare, or with the Sitter still breathing. Also run on every way back in
function settleCore(){run.floorCleared=run.extractionUnlocked=true;bosses=[];GS.bp=0;const id=BM().boss,o=OPP[Object.keys(rm.doors)[0]],D=DOOR[o];
  rm.exit={k:'exit',x:D.dx?D.x-D.dx*44:240,y:D.dy?(o==='n'?72:196):D.y+4};
  const kill=run.killedBossIds.includes(id),X=rm.exit;for(let i=covers.length-1;i>=0;i--){const c=covers[i];if(kill||Math.abs(c.c*16+8-X.x)<34&&Math.abs(c.r*16+8-X.y)<26)covers.splice(i,1);}rm.sg=solidGrid(rm);
  rm.sat=kill?null:{id,i:0,x:240,y:140,off:0,fl:0,calm:true};
  if(kill){csGrey();const G=CS.gc;G.x.putImageData(new ImageData(new Uint8ClampedArray(G.b.buffer),W,RH),0,0);GS.bg=G.c;}else for(const c of[14,15])rm.sg[8*COLS+c]=3;
  unstickP();}
function leftBehind(){const n={};let unseen=0;for(const k in L.rooms){const r=L.rooms[k];if(r.type==='core')continue;if(!r.seen){unseen++;continue;}
    const add=q=>n[q]=(n[q]||0)+1,hurt=run.hp<run.max;if(r.rest>0&&hurt)add('rest');for(const i of r.items||[])if(!i.dead){if(i.k==='relic')add('relic');else if(i.k==='file')add('archive');else if(i.k==='med'&&hurt)add('med');}}
  return{unseen,loot:Object.entries(n)};}
// asks only when something is still there. `sat`: seven seconds of stillness already said yes, so the cursor waits on it; its key also confirms, and used to pick STAY
function askLeave(go,end,sat){const b=leftBehind();if(!b.unseen&&!b.loot.length){go();return;}
  const m=new Menu([{s:()=>XT('stay'),go:pop},{s:()=>XT('map'),go(){push(mapPanel());AU.muffle(true);}},{s:()=>XT('go'),go(){pop();go();}}]);if(sat)m.i=2;AU.play('ui');
  push({leave:m,update(){if(inp.hit('back')||inp.hit('pause')){pop();return;}m.update();},draw(){frame(120,54,240,154,XT(end?'tEnd':'t'),BM().hi);let y=78;
    if(b.unseen){icon('entry',134,y-2,P.W);txt(XT('unseen'),152,y,P.S);txt(String(b.unseen),346,y,P.W,2);y+=17;}
    if(b.loot.length){txt(XT('left')+':',134,y,P.G);y+=13;b.loot.forEach(([k,n],i)=>{const x=134+(i&1)*108,Y=y+(i>>1)*15;icon(k==='med'?'rest':k,x,Y-2,k==='med'?P.S:kindCol(k));txt(XT('k')[k]+(n>1?' ×'+n:''),x+16,Y,P.S);});}
    txt(XT('no'),134,144,P.G);m.items.forEach((q,i)=>mrow(q,130,160+i*14,220,i===m.i));}});}
function useExit(){if(!run.extractionUnlocked)return;troLeave();askLeave(()=>{const next=ORDER[posOf(run.level)+1];if(next===LAST)openLift();else fadeTo(()=>nextFloor(next));});}
function nextFloor(lv){run.carry=0;run.level=lv;run.floorCleared=run.extractionUnlocked=false;snapshot();openBrief();}
// a slab with steps going down, two posts, and a column of light that breathes with the floor
function drawExit(B){const e=rm.exit;if(!e)return;const x=e.x,y=e.y,on=dist(x,y,pl.x,pl.y)<30,b=.5-.5*Math.cos(BR.t*TAU);dDisc(x,y,34+b*8,B.hi,2,22+b*5);
  g.fillStyle=P.K;g.fillRect(x-23,y-13,46,27);g.fillStyle=P.S;g.fillRect(x-22,y-12,44,25);g.fillStyle=P.W;g.fillRect(x-22,y-12,44,1);g.fillStyle=P.D4;g.fillRect(x-22,y+12,44,1);g.fillStyle=P.K;g.fillRect(x-17,y-8,34,17);
  for(let i=0;i<4;i++){g.fillStyle=[P.G,P.D4,P.D3,P.D2][i];g.fillRect(x-16+i*2,y+6-i*4,32-i*4,2);}
  const t=F(GS.t*4)%3;for(let k=0;k<3;k++){g.fillStyle=k===t||on?B.hi:P.D4;for(let i=0;i<4;i++){g.fillRect(x-1-i,y+4-k*5-i,2,1);g.fillRect(x-1+i,y+4-k*5-i,2,1);}}
  for(const s of[-1,1]){g.fillStyle=P.K;g.fillRect(x+s*20-2,y-23,5,14);g.fillStyle=P.D4;g.fillRect(x+s*20-1,y-22,3,12);g.fillStyle=B.hi;g.fillRect(x+s*20-1,y-22,3,3);}
  if(on)box(x-25,y-15,50,31,null,P.W);}
// the two lamps stay visible through the dark of the Seabed
function drawExitLamps(B){const e=rm.exit;if(!e||!onDeep())return;for(const s of[-1,1]){dDisc(e.x+s*20,e.y-21,7+(BR.open?2:0),B.hi,3);g.fillStyle=B.hi;g.fillRect(e.x+s*20-1,e.y-22,3,3);}}
