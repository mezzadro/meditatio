// TEMPORARY: cutscene viewer on the title menu. Delete this file and rebuild to remove it; every hook checks for it.
const PVN={it:{t:'CUTSCENE (PROVVISORIO)',pre:'PRIMA DEL BOSS',sg:'I TRE SAGGI »',p:['PRIMA DELLO SCONTRO','DOPO LO SCONTRO'],v:['tutti risparmiati','tre contro quattro','tutti consegnati'],c:['CONDIZIONE','senza un graffio','allo stremo'],b:['VERSIONE','intera','breve, dalla seconda volta']},en:{t:'CUTSCENES (TEMPORARY)',pre:'BEFORE THE BOSS',sg:'THE THREE SAGES »',p:['BEFORE THE FIGHT','AFTER THE FIGHT'],v:['all spared','three against four','all handed over'],c:['CONDITION','intact','worn out'],b:['VERSION','full','short, as seen later']}};
const PVL=[0,4,5,6,7,1,2]; // road order, three columns
function previewPanel(at){const it=[];PVL.forEach(lv=>['pre','obey','steal','spare'].forEach(k=>it.push({lv,k,s:()=>k==='pre'?PVN[OPT.lang].pre:T(k),go(){playPreview(lv,k,m.i);}})));it.push({s:()=>PVN[OPT.lang].sg,go(){push(sagesPreview());}},{s:()=>T('back'),go:pop});
  const m=new Menu(it);m.i=at||0;return{update(){if(inp.hit('back')){pop();return;}m.update();},draw(){frame(24,12,432,242,PVN[OPT.lang].t);it.forEach((q,i)=>{const n=it.length-2,s=F(i/4),x=i>=n?36+(i-n)*212:32+(s/3|0)*142,y=i>=n?238:48+(s%3)*64+(i%4)*12;if(q.k==='pre')txt(T('sub')[BIOMES[q.lv].id],x,y-13,BIOMES[q.lv].hi);mrow(q,x,y,i>=n?196:132,i===m.i);});}};}
function playPreview(lv,kind,at){ // a throwaway run: nothing here reaches the saves
  panels=[];CS.pv={at};run=mergeDefaults(DEFAULT_SAVE_STATE.run,{seed:'PV'+Date.now(),level:lv,agent:META.agent});refreshSynergies(false);
  L=genLevel(run.seed,lv);[PH2,PH3]=PHT[lv];Object.assign(GS,{cs:null,clock:0,phase:1,gaze:null,over:null,deadT:0,thr:null,banner:null,trans:null,stop:0,shake:0,flash:0,tut:0});pl=mkPlayer();screen='play';
  if(kind!=='pre'&&AU.ctx)AU.last.door=AU.ctx.currentTime;
  enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);if(kind!=='pre'){GS.cs=null;GS.banner=null;GS.fight=false;GS.over='wait';pl.x=196;pl.y=186;startPost(kind,endPreview);}}
function endPreview(){const at=CS.pv.at;CS.pv=null;GS.cs=null;GS.over=null;GS.thr=null;SG.end=null;AU.hush(false);AU.rain(0);parts=[];toTitle();push(previewPanel(at));if(at===PVL.length*4)push(sagesPreview());}
// the Sages' two scenes depend on the run: sides, condition, and whether they were seen before
const PVS={i:0,worn:false,brief:false};
function sagesPreview(){const N=()=>PVN[OPT.lang],it=[];['pre','post'].forEach(k=>[0,1,2].forEach(v=>it.push({s:()=>N().v[v],go(){PVS.i=m.i;playSages(k,v);}})));
  it.push({s:()=>N().c[0],v:()=>N().c[PVS.worn?2:1],adj(){PVS.worn=!PVS.worn;},go(){this.adj();}},{s:()=>N().b[0],v:()=>N().b[PVS.brief?2:1],adj(){PVS.brief=!PVS.brief;},go(){this.adj();}},{s:()=>T('back'),go:pop});
  const m=new Menu(it);m.i=PVS.i;return{update(){if(inp.hit('back')){pop();return;}m.update();},draw(){frame(24,12,432,242,T('tn').founders.toUpperCase());N().p.forEach((s,i)=>txt(s,42+i*212,44,BIOMES[LAST].hi));it.forEach((q,i)=>mrow(q,i<6?36+F(i/3)*212:36,i<6?62+(i%3)*16:i<8?132+(i-6)*18:238,i<6?196:i<8?408:196,i===m.i));}};}
function playSages(kind,v){const ids=ORDER.filter(l=>l!==LAST).map(l=>BIOMES[l].boss),n=[ids.length,3,0][v],w=PVS.worn;
  panels=[];CS.pv={at:PVL.length*4};run=mergeDefaults(DEFAULT_SAVE_STATE.run,{seed:'PV'+Date.now(),level:LAST,agent:META.agent,max:7,hp:w?2:7,sus:w?78:12,sparedBossIds:ids.slice(0,n),killedBossIds:ids.slice(n)});if(v)run.acquiredPowers=ids.slice(n).slice(0,v===1?1:3).map(id=>({id:SITTER_POW[id],ch:1,cd:0}));refreshSynergies(false);
  L=genLevel(run.seed,LAST);[PH2,PH3]=PHT[LAST];Object.assign(GS,{cs:null,clock:0,phase:1,gaze:null,over:null,deadT:0,thr:null,banner:null,trans:null,stop:0,shake:0,flash:0,tut:0});pl=mkPlayer();pl.res=w?37:4;if(w)pl.ammo=2;screen='play';
  enterRoom(L.core,OPP[L.rooms[L.path[L.path.length-2]].toCore]);GS.cs=null;if(kind==='pre'){startSages('pre',PVS.brief);return;}
  SG.end={i:v,res:v===1?.36:.05,sus:run.sus};run.sagesEncounterState.phase='done';bosses.forEach(b=>{b.dead=true;b.hp=0;});countSages();pl.x=AW/2-90;pl.y=AH/2+70;unstickP();startThrone(true);startSages('post',PVS.brief);}
