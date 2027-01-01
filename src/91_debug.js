// TEMPORARY: jumps to any floor and room, to test the game. F8 opens it, F9 restarts the room after a jump.
// Delete this file and rebuild to remove it (or set DEBUG_JUMP to false to switch it off): both hooks in 99_main.js check for it.
const DEBUG_JUMP=true;
// A session starts at the first jump and ends on the title. Meanwhile progress (`meta`) is never written, and the run only when dryRun is off.
const DBG={on:false,dryRun:true,seed:'',meta:null,arr:null,lv:0,peek:{},sock:false};
const DBN={it:{t:'DEBUG — SALTI (PROVVISORIO)',floor:'PIANO',room:'STANZA',state:'STATO',hall:'Saggi: arena',sages:'Saggi: accesso',reset:'RIAVVIA STANZA [F9]',end:'MEDITAZIONE FINALE',seed:'NUOVO SEME',dry:'SALVA LA RUN',no:'NO',yes:'SÌ',close:'CHIUDI [F8]',tag:'DEBUG F8',here:'qui',cls:'AGENTE',sock:'SOCKET ARMA',
  k:{entry:'Ingresso',fight:'Combattimento',relic:'Altare moduli',archive:'Archivio',rest:'Rifugio',shop:'Ex Agente',core:'Nucleo / Boss'},f:['Foresta','Base Militare','Ufficio','','Vetta Innevata','Deserto','Fondale','ARCHIVIO_SILENTE']},
 en:{t:'DEBUG — JUMPS (TEMPORARY)',floor:'FLOOR',room:'ROOM',state:'STATE',hall:'Sages: hall',sages:'Sages: access',reset:'RESTART ROOM [F9]',end:'FINAL MEDITATION',seed:'NEW SEED',dry:'SAVE THE RUN',no:'NO',yes:'YES',close:'CLOSE [F8]',tag:'DEBUG F8',here:'here',cls:'AGENT',sock:'WEAPON SOCKETS',
  k:{entry:'Entrance',fight:'Fight',relic:'Module altar',archive:'Archive',rest:'Shelter',shop:'Ex Agent',core:'Core / Boss'},f:['Forest','Military Base','Office','','Snowy Summit','Desert','Seabed','SILENT ARCHIVE']}};
const DT=k=>DBN[OPT.lang][k];
{const set=Store.set,del=Store.del,shut=k=>DBG.on&&(k==='meta'||k==='run'&&DBG.dryRun); // settings always go through
 Store.set=(k,v)=>{if(!shut(k))set(k,v);};Store.del=k=>{if(!shut(k))del(k);};
 const title=toTitle;toTitle=()=>{debugEnd();title();};}
function debugStart(){if(DBG.on)return;DBG.on=true;DBG.dryRun=true;DBG.meta=clone(META);META.tut=true;}
function debugEnd(){if(!DBG.on)return;for(const k in META)delete META[k];Object.assign(META,DBG.meta);Object.assign(DBG,{on:false,dryRun:true,seed:'',meta:null,arr:null,peek:{}});}
// the floor being played, or the same one the jump would build. Building resets the size of the room in play: put it back
const debugLive=lv=>!!run&&!!L&&screen==='play'&&L.bi===lv&&run.level===lv&&L.seed.startsWith(DBG.seed+':L'+lv+':');
function debugFloor(lv){if(debugLive(lv))return L;const k=DBG.seed+lv;if(!DBG.peek[k]){DBG.peek[k]=genLevel(DBG.seed,lv);setArena(rm);}return DBG.peek[k];}
const debugRooms=l=>l.path.concat(Object.keys(l.rooms).filter(k=>!l.path.includes(k)));
// the door one would have come through: from the previous room of the main road, or from the road for a side room
function debugDoor(l,k){const i=l.path.indexOf(k);return i===0?null:i>0?OPP[l.rooms[l.path[i-1]].toCore]:l.rooms[k].toCore;}
// everything that could outlive the room it belonged to
function debugClean(){const c=GS.clock;panels=[];pl=mkPlayer();pl.res=resFloor();Object.assign(GS,{cs:null,over:null,thr:null,gaze:null,deadT:0,stop:0,shake:0,flash:0,black:0,banner:null,trans:null,near:null,syn:null,synQ:[],lost:null,mir:null,trail:null,steps:null,clockHold:0,choiceT:0,cause:'',tut:0,mounted:false,storm:null,trunks:[],clock:c});
  CS.pv=null;Object.assign(BR,{t:0,i:0,peak:false,start:false});inp.release();AU.muffle(false);AU.hold(false);AU.hush(false);AU.rain(0);run.sagesEncounterState=clone(DEFAULT_SAVE_STATE.run.sagesEncounterState);run.preBossAttritionSnapshot=null;run.floorCleared=run.extractionUnlocked=false;}
// fin: the Sages have already fallen and every room is spent, so the seat is offered at once and closes the run without a question
function debugEnter(k,fin){const f=genLevel(run.seed,run.level);L.rooms[k]=f.rooms[k];debugClean();if(fin){run.sagesEncounterState.phase='done';for(const r of Object.values(L.rooms))if(r.type!=='core')Object.assign(r,{seen:true,near:true,cleared:true,rest:0,items:[]});finaleLog('sagesDefeatedAt',+GS.t.toFixed(2));}screen='play';refreshSynergies(false);GS.phase=phaseOf();enterRoom(k,debugDoor(L,k));unstickP();stepCam(0);autosave();GS.trans={t:0,k:null,d:.25,half:true};}
function debugFinale(){debugJump(LAST,debugFloor(LAST).core,true);}
function debugJump(lv,k,fin){const live=debugLive(lv);debugStart();
  run=run?clone(run):mergeDefaults(DEFAULT_SAVE_STATE.run,{seed:DBG.seed,level:lv,agent:META.agent,hp:5+shop('hp'),max:5+shop('hp')});if(!(run.hp>0))run.hp=run.max;run.debug=true; // trophies show but are not kept, even if this run is saved and resumed
  if(!live){Object.assign(run,{seed:DBG.seed,level:lv,floor:null,carry:0,resCarry:0});run.shopState.level=-1;resuming=false;panels=[];screen='play';startLevel();} // the game's own way in: palette, clock, weather, heat, depth and pool of the floor
  DBG.arr={run:clone(run),k,clock:GS.clock,fin};debugEnter(k,fin);AU.play('door');}
function debugReset(){const a=DBG.arr;if(!DBG.on||!a)return;run=clone(a.run);
  if(!L||L.bi!==run.level||!L.rooms[a.k]||!L.seed.startsWith(run.seed+':L'))L=genLevel(run.seed,run.level);
  GS.clock=a.clock;debugEnter(a.k,a.fin);AU.play('door');}
// true when a key was taken: the loop skips that step
function debugKeys(){if(!DEBUG_JUMP||!booted||CS.pv||inp.grab)return false;
  if(inp.h.F8){inp.clear();const p=panels[panels.length-1];if(p&&p.debug)p.close();else{push(debugPanel());AU.muffle(true);AU.play('ui');}return true;}
  if(inp.h.F9&&DBG.on&&DBG.arr){inp.clear();debugReset();return true;}return false;}
function debugPanel(){
  if(run&&!DBG.seed)DBG.seed=run.seed;if(!DBG.seed)DBG.seed='DBG'+(Date.now()%1e6).toString(36).toUpperCase();
  const close=()=>{pop();if(!panels.length)AU.muffle(false);AU.play('ui');},live=run&&L&&screen==='play',FL=[...ORDER,'hall'];
  let col=0,rows=[0,0,0];const lvAt=()=>FL[rows[0]]==='hall'?LAST:FL[rows[0]];
  const acts=[{s:()=>DT('reset'),off:()=>!DBG.arr,go:debugReset},{s:()=>DT('end'),go:debugFinale},{s:()=>DT('seed'),go(){DBG.seed='DBG'+F(rnd(1e8)).toString(36).toUpperCase();rows[1]=0;}},{s:()=>DT('dry'),v:()=>DBG.dryRun?DT('no'):DT('yes'),off:()=>!DBG.on,go(){DBG.dryRun=!DBG.dryRun;if(!DBG.dryRun)snapshot();}},...(typeof jukePanel==='function'?[{s:()=>JKN[OPT.lang].open,go(){push(jukePanel());}}]:[]),{s:()=>DT('cls'),v:()=>run?className(classId()):'-',off:()=>!live,go(){debugStart();run.debug=true;setAgentClass(CLASSK[(CLASSK.indexOf(classId())+1)%CLASSK.length]);if(DBG.arr)DBG.arr.run.selectedAgentClass=run.selectedAgentClass;}},{s:()=>DT('sock'),v:()=>DBG.sock?DT('yes'):DT('no'),go(){DBG.sock=!DBG.sock;}},{s:()=>DT('close'),go:close}];
  if(live&&debugLive(run.level)){rows[0]=rm.big?FL.length-1:posOf(run.level);rows[1]=Math.max(0,debugRooms(L).indexOf(L.cur));}
  const items=c=>c===0?FL.map(f=>({s:()=>f==='hall'?DT('hall'):f===LAST?DT('sages'):DT('f')[f],c:BIOMES[f==='hall'?LAST:f].hi})):c===1?debugRooms(debugFloor(lvAt())).map((k,i)=>{const l=debugFloor(lvAt()),r=l.rooms[k];return{k,s:()=>(i<l.path.length?i+1:'+')+' '+DT('k')[r.type]+(r.gift?' *':''),v:()=>l===L&&k===L.cur?DT('here'):'z'+r.zone};}):acts;
  const pick=()=>{rows[1]=FL[rows[0]]==='hall'?debugFloor(LAST).path.length-1:0;},
   go=()=>{const q=items(col)[rows[col]];if(q.off&&q.off()){AU.play('empty');return;}inp.clear();AU.play('ok');if(col===0)col=1;else if(col===1)debugJump(lvAt(),q.k);else q.go();};
  const X=[24,150,296],WD=[120,140,160],RY=[44,44,154];let t=0;const rect=(c,i)=>[X[c],RY[c]+i*13-3,WD[c],13];
  return{debug:true,close,update(){t++;if(inp.hit('back')){close();return;}
    const mv=(c,i)=>{if(c===col&&i===rows[c])return;col=c;if(rows[c]!==i){rows[c]=i;if(c===0)pick();}AU.play('ui');};
    if(inp.hit('ndown')||inp.hit('nup')){const n=items(col).length;mv(col,(rows[col]+(inp.hit('ndown')?1:n-1))%n);}
    if(inp.hit('nright'))mv(Math.min(2,col+1),rows[Math.min(2,col+1)]);if(inp.hit('nleft'))mv(Math.max(0,col-1),rows[Math.max(0,col-1)]);
    let over=null;for(let c=0;c<3;c++)items(c).forEach((q,i)=>{const r=rect(c,i);if(inp.mx>=r[0]&&inp.mx<r[0]+r[2]&&inp.my>=r[1]&&inp.my<r[1]+r[3])over=[c,i];});
    if(over&&(over[0]!==0&&inp.mmoved||inp.h.Mouse0))mv(...over); // a floor changes on click only, or crossing the list would change the rooms
    if(t>8&&(inp.h.Mouse0?over:inp.hit('ok')))go();},
   draw(){const red='#C53030';frame(16,10,448,250,DT('t'),red);['floor','room','state'].forEach((k,i)=>txt(DT(k),X[i]+6,30,P.G));
    for(let c=0;c<3;c++)items(c).forEach((q,i)=>{const r=rect(c,i),sel=c===col&&i===rows[c],y=r[1]+3,off=q.off&&q.off();if(sel){g.fillStyle=off?P.D3:P.W;g.fillRect(...r);}else if(i===rows[c]&&c<col)box(...r,null,P.D4);if(q.c){g.fillStyle=q.c;g.fillRect(X[0]+3,y+1,4,5);}txt(q.s(),X[c]+(c?6:11),y,off?P.D4:sel?P.K:P.S);if(q.v)txt(q.v(),X[c]+WD[c]-5,y,off?P.D4:sel?P.K:P.G,2);});
    const l=live?L:null,rs=l?Object.values(l.rooms):[],lv=lvAt(),pool=upgradePoolByFloor[lv].weights,n=x=>(+x).toFixed(2);
    [['currentFloor',l?run.level+' '+BIOMES[run.level].id:'-'],['currentRoomId',l?l.cur:'-'],['visitedRooms',l?rs.filter(r=>r.seen).length+'/'+rs.length:'-'],['surfaceFriction',l?n(surfaceFriction()):'-'],['visibilityMask',l?n(visibilityMask()):'-'],['thermalExposure',l?n(pl.thermalExposure):'-'],['depthFactor',l?n(depthFactor()):'-'],['seed',DBG.seed]].forEach(([a,b],i)=>{txt(a,X[2]+6,41+i*9,P.D4);txt(b,X[2]+WD[2]-5,41+i*9,P.W,2);});
    txt('upgradePoolByFloor',X[2]+6,115,P.D4);TAGK.forEach((k,i)=>{tagMark(k,X[2]+7+i*25,127,TAGS[k].c);txt(pool[k],X[2]+16+i*25,126,P.W);});g.fillStyle=P.D4;g.fillRect(X[2],144,WD[2],1);}};}
// weapon sockets (weaponAnchor in src/26_weapon.js): red the anchor, white the grip after recoil, blue the hands, gold the muzzle; enlarged below on the right
let sockW=null;
function drawSockets(p,w){sockW=null;if(!DBG.sock)return;sockW=w;const d=(q,c)=>{g.fillStyle=c;g.fillRect(q[0],q[1],1,1);};for(const h of w.hands){d(h.from,'#2B6CB0');d(h.to,'#4FD1C5');}for(const q of w.parts){d([q.gx,q.gy],P.W);d([q.bx,q.by],'#C53030');d(q.muzzle,'#D99B26');}}
function drawSocketTag(){const w=sockW;if(!DBG.sock||!w||screen!=='play'||panels.length||GS.deadT)return;const x=R(pl.x-CAM.x)-20,y=R(pl.y-CAM.y)-30,X=352,Y=RH-132;g.drawImage(cv,x,y,40,40,X,Y+8,120,120);box(X-1,Y+7,122,122,null,'#C53030');
  const s=className(w.k)+' · '+w.W.mount+' · '+w.st,l=w.parts.map(q=>q.cell.join(',')+(q.z>0?' +1':' -1')).join('  ');for(const[i,q]of[s,'weaponAnchor '+l].entries()){box(X-1-tw(q)-10,RH-28+i*12,tw(q)+8,11,P.K,P.D4);txt(q,X-7-tw(q),RH-25+i*12,i?P.W:P.S);}}
function drawDebugTag(){drawSocketTag();if(!DBG.on||screen!=='play'||panels.length)return;const s=DT('tag')+(DBG.dryRun?'':' · '+DT('dry')),w=tw(s)+6;box(4,RH-14,w,11,P.K,'#C53030');txt(s,7,RH-11,'#C53030');
  if(run.level===LAST&&rm.type==='core')['sagesDefeatedAt','meditationPromptAvailable','finalMeditationCompleted'].forEach((k,i)=>{const s=k+': '+FINALE[k];box(4,RH-47+i*11,tw(s)+6,11,P.K,P.D4);txt(s,7,RH-44+i*11,P.S);});}
