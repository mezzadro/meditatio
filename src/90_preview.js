// TEMPORARY: cutscene viewer on the title menu. Delete this file and rebuild to remove it; every hook checks for it.
const PVN={it:{t:'CUTSCENE (PROVVISORIO)',pre:'PRIMA DEL BOSS'},en:{t:'CUTSCENES (TEMPORARY)',pre:'BEFORE THE BOSS'}};
const PVL=[0,4,5,6,1,2]; // road order, two columns
function previewPanel(at){const it=[];PVL.forEach(lv=>['pre','obey','steal','spare'].forEach(k=>it.push({lv,k,s:()=>k==='pre'?PVN[OPT.lang].pre:T(k),go(){playPreview(lv,k,m.i);}})));it.push({s:()=>T('back'),go:pop});
  const m=new Menu(it);m.i=at||0;return{update(){if(inp.hit('back')){pop();return;}m.update();},draw(){frame(24,12,432,242,PVN[OPT.lang].t);it.forEach((q,i)=>{const n=it.length-1,s=F(i/4),x=i===n?132:36+(s/3|0)*212,y=i===n?238:48+(s%3)*64+(i%4)*12;if(q.k==='pre')txt(T('tn')[BIOMES[q.lv].boss].toUpperCase(),x,y-13,BIOMES[q.lv].hi);mrow(q,x,y,i===n?216:196,i===m.i);});}};}
function playPreview(lv,kind,at){ // a throwaway run: nothing here reaches the saves
  panels=[];CS.pv={at};run=mergeDefaults(DEFAULT_SAVE_STATE.run,{seed:'PV'+Date.now(),level:lv,agent:META.agent});refreshSynergies(false);
  L=genLevel(run.seed,lv);[PH2,PH3]=PHT[lv];Object.assign(GS,{cs:null,clock:0,phase:1,gaze:null,over:null,deadT:0,thr:null,banner:null,trans:null,stop:0,shake:0,flash:0,tut:0});pl=mkPlayer();screen='play';
  if(kind!=='pre'&&AU.ctx)AU.last.door=AU.ctx.currentTime;
  enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);if(kind!=='pre'){GS.cs=null;GS.banner=null;GS.fight=false;GS.over='wait';pl.x=196;pl.y=186;startPost(kind,endPreview);}}
function endPreview(){const at=CS.pv.at;CS.pv=null;GS.cs=null;GS.over=null;AU.hush(false);AU.rain(0);parts=[];toTitle();push(previewPanel(at));}
