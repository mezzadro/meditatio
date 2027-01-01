// Saves. Three separate keys, each stamped with saveVersion:
//   meditatio.meta  what outlives a run (dossiers, unlocks, what was already seen)
//   meditatio.run   the run in progress (sheet, wallet, and `floor`: where on the floor it stopped)
//   meditatio.trophiesState   trophies (src/78_trophies.js). Neither a lost run nor erasing progress touches them
// Adding a field? Give it a default below: older saves receive it on load, no migration needed.
// Renaming, moving or changing a field's meaning? Raise SAVE_VERSION and add one step to MIGRATIONS. Never delete old steps.
const SAVE_VERSION=10;
// Rewrote the briefing or the cutscenes? Raise the number: everyone sees the new version in full, once.
const CONTENT_REV={intro:2,cs:1};
const DEFAULT_SAVE_STATE={
 meta:{saveVersion:SAVE_VERSION,agent:431,residue:0,files:[],shop:{},tut:false,best:0,runs:0,ends:[],alertMax:0,alert:0,
  cs:[],seenIntroBriefing:false,introKnown:0,trace:{sus:0,mark:0},rev:CONTENT_REV,lastClass:'standard',classSeen:['standard']},
 run:{saveVersion:SAVE_VERSION,seed:'',level:0,agent:431,selectedAgentClass:'standard',hp:5,max:5,assist:false,al:0,introVariant:0,
  acquiredUpgrades:[],activeSynergies:[],skinModifiers:[],upgradeMiss:0,acquiredPowers:[],activePowerIndex:0,sagesEncounterState:{phase:'sealed',hp:[]},preBossAttritionSnapshot:null,sus:0,sparedBossIds:[],killedBossIds:[],org:0,conn:0,leaf:false,shell:false,sheet:false,rime:false,dune:false,tide:false,ribbon:false,carry:0,resCarry:0,floorCleared:false,extractionUnlocked:false,lastUsed:false,tro:{hurt:false,hot:0,full:[]},
  st:{time:0,kills:0,ret:0,rooms:0,res:0},wallet:{coins:0,n:0},shopState:{level:-1,stock:[],talk:[]},
  floor:null}, // floorCleared: the Sitter of this floor is settled; extractionUnlocked: its way out works. acquiredPowers: [{id,ch:charges left,cd:seconds to the next one}]; floor: {level,print,currentRoom,from,clock,player:{x,y,res,ammo,fuse,lung},thermalExposure,mounted,torchActive,enemyStates:{room:'cleared'},rooms:{room:{seen,near,rest,cov,items}}}; tro: what the run's own trophies count (integrity lost on this floor, rooms cleared hot, floors left empty)
 trophiesState:{saveVersion:SAVE_VERSION,unlockedIds:[],unlockedAt:{},progressById:{},platinumUnlockedAt:null} // unlockedAt: {id:{at,run,agent}}; progressById: a number, or the list of distinct things seen
};
const BOSS_IDS=ORDER.slice(0,-1).map(l=>BIOMES[l].boss);
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),clone=o=>o===undefined?o:JSON.parse(JSON.stringify(o));
// Defaults first, saved values on top. A value of the wrong type falls back to its default; unknown keys are kept.
function mergeDefaults(def,src){
  if(src===undefined)return clone(def);
  if(def===null||def===undefined)return clone(src);
  if(Array.isArray(def))return clone(Array.isArray(src)?src:def);
  if(!isObj(def))return typeof src===typeof def&&(typeof def!=='number'||Number.isFinite(src))?src:def;
  const out={};if(!isObj(src))src={};for(const k of new Set([...Object.keys(def),...Object.keys(src)]))if(k!=='__proto__')out[k]=mergeDefaults(def[k],src[k]);return out;}
const saveVer=d=>{const v=d.saveVersion===undefined?d.v===undefined?1:d.v:d.saveVersion;if(!Number.isInteger(v)||v<1)throw new Error('bad saveVersion');return v;};
const MIGRATIONS={
 // v1 (0.0.1-0.0.6, all stamped v:1) -> v2: connections are counted; older runs only kept the power and the keepsakes
 1:{meta:d=>d,run:d=>{if(d.conn===undefined)d.conn=Math.max(d.power?1:0,['leaf','shell','sheet'].filter(k=>d[k]).length);return d;}},
 // v2 -> v3: `v` becomes saveVersion; content revisions; the run remembers its floor
 2:{meta:d=>{delete d.v;d.rev={intro:1,cs:1};return d;},run:d=>{delete d.v;d.floor=null;return d;}},
 // v3 -> v4: one power slot becomes a list. The keepsakes tell which powers a run had taken, so the overwritten ones come back
 3:{meta:d=>d,run:d=>{const had=[['roots','leaf'],['kinetic','shell'],['protocol','sheet']].filter(([p,k])=>d.power===p||d[k]).map(q=>q[0]);
  d.acquiredPowers=had.map(id=>({id}));d.activePowerIndex=Math.max(0,had.indexOf(d.power));delete d.power;return d;}},
 // v4 -> v5: the Summit sits between Forest and Base. Floors keep their ids, so runs stay valid; `best` counts floors passed, one more from the Base on
 4:{meta:d=>{if(d.best>=1)d.best++;return d;},run:d=>d},
 // v5 -> v6: the Desert comes after the Summit; one more from the Base on, again
 5:{meta:d=>{if(d.best>=2)d.best++;return d;},run:d=>d},
 // v6 -> v7: the Seabed comes after the Desert
 6:{meta:d=>{if(d.best>=3)d.best++;return d;},run:d=>d},
 // v7 -> v8: exhibits, trinkets and upgrades give way to modules. What has an heir becomes it, the rest is paid back; counters and pedestals draw again
 7:{meta:d=>d,run:d=>{const heir={metronome:'kneeler',plugs:'kneeler',sole:'tar',mag:'drum',wire:'grit',casing:'shard',mica:'lens',tape:'valve',fake:'seal'},old=[d.relics,d.kit].flatMap(l=>Array.isArray(l)?l:[]);
  d.acquiredUpgrades=[...new Set(old.map(k=>heir[k]).filter(Boolean))].map(id=>({id,floor:d.level}));
  const back=old.filter(k=>!heir[k]).length*6;if(back){d.wallet=isObj(d.wallet)?d.wallet:{};d.wallet.coins=(+d.wallet.coins||0)+back;}
  delete d.relics;delete d.kit;if(isObj(d.shopState)){d.shopState.level=-1;d.shopState.stock=[];}
  if(isObj(d.floor)&&isObj(d.floor.rooms))for(const s of Object.values(d.floor.rooms))for(const q of(s&&s.items)||[])if(isObj(q))delete q.opts;return d;}},
 // v8 -> v9: the run remembers whom it spared and whom it killed. Keepsakes and powers name the siphoned; of the others only the counts were kept, so they are dealt out along the road
 8:{meta:d=>d,run:d=>{const road=[['hermit','leaf','roots',0],['climber','rime','frost',4],['nomad','dune','mirage',5],['diver','tide','whirl',6],['soldier','shell','kinetic',1],['manager','sheet','protocol',2]],at=d.level===3?6:road.findIndex(q=>q[3]===d.level),
  met=road.slice(0,Math.max(0,at)),took=met.filter(q=>d[q[1]]||(d.acquiredPowers||[]).some(p=>p&&p.id===q[2])),rest=met.filter(q=>!took.includes(q)),n=clamp(F(+d.spared||0),0,rest.length),cut=rest.length-n;
  d.sparedBossIds=rest.slice(cut).map(q=>q[0]);d.killedBossIds=met.filter(q=>took.includes(q)||rest.indexOf(q)>=0&&rest.indexOf(q)<cut).map(q=>q[0]);delete d.spared;return d;}},
 // v9 -> v10: the Silent Archive opens before the Military Base. The furthest floor moves by one for whoever had already got there; a run past it simply never met the Library
 9:{meta:d=>{if(d.best>=4)d.best++;return d;},run:d=>d}
};
function migrateSave(data,part='meta'){
  if(!isObj(data))throw new Error('not a save');
  let d=clone(data),v=saveVer(d);
  while(v<SAVE_VERSION){const f=MIGRATIONS[v][part];if(f)d=f(d);d.saveVersion=++v;}
  return d;}
const CHECK={
 meta(m){const n=(k,lo,hi)=>m[k]=clamp(F(m[k]),lo,hi);n('agent',1,1e6);n('residue',0,1e9);n('alertMax',0,5);n('alert',0,m.alertMax);
  m.files=[...new Set(m.files)].filter(i=>Number.isInteger(i)&&i>=0&&i<FILES.length);m.ends=m.ends.filter(k=>'ABC'.includes(k));m.lastClass=classOf(m.lastClass);m.classSeen=[...new Set(m.classSeen)].filter(k=>CLASSK.includes(k));
  for(const o of SHOP)if(m.shop[o.id]!==undefined)m.shop[o.id]=clamp(F(+m.shop[o.id]||0),0,o.max);
  if(m.rev.intro<CONTENT_REV.intro)m.seenIntroBriefing=false;if(m.rev.cs<CONTENT_REV.cs)m.cs=[];for(const k in CONTENT_REV)m.rev[k]=Math.max(m.rev[k],CONTENT_REV[k]);return m;},
 // ids this build does not know are kept: they belong to a newer or older catalogue
 trophiesState(t){t.unlockedIds=[...new Set(t.unlockedIds.filter(k=>typeof k==='string'&&k))];const at={},pr={};
  for(const k of t.unlockedIds){const q=t.unlockedAt[k];if(isObj(q)&&Number.isFinite(q.at))at[k]=q;}t.unlockedAt=at;
  for(const k in t.progressById){const v=t.progressById[k];if(Array.isArray(v))pr[k]=[...new Set(v.filter(q=>typeof q==='string'))];else if(Number.isFinite(v))pr[k]=Math.max(0,v);}t.progressById=pr;
  if(!Number.isFinite(t.platinumUnlockedAt))t.platinumUnlockedAt=at.platinum?at.platinum.at:null;return t;},
 run(r){if(!r.seed||!Number.isInteger(r.level)||!BIOMES[r.level]||!(r.hp>0)||!(r.max>0))throw new Error('run cannot be resumed');r.selectedAgentClass=classOf(r.selectedAgentClass);
  {const got=new Set();r.acquiredUpgrades=r.acquiredUpgrades.filter(q=>{if(!isObj(q))return false;const k=q.id==='stitch'?'stitch:'+q.tag:q.id;return(q.id==='stitch'?!!TAGS[q.tag]:!!MODS[q.id])&&!got.has(k)&&got.add(k);});} // content removed by an update
  const powers=l=>{const got=new Set();return l.filter(q=>isObj(q)&&POWERS[q.id]&&PWR[q.id]&&!got.has(q.id)&&got.add(q.id)).map(q=>{const w=PWR[q.id],ch=Number.isInteger(q.ch)?clamp(q.ch,0,w.max):w.max;return{id:q.id,ch,cd:ch<w.max?clamp(+q.cd||w.cd,0,w.cd):0};});};r.acquiredPowers=powers(r.acquiredPowers);checkSages(r,powers);
  {const got=new Set(),ids=l=>l.filter(k=>BOSS_IDS.includes(k)&&!got.has(k)&&got.add(k));r.killedBossIds=ids(r.killedBossIds);r.sparedBossIds=ids(r.sparedBossIds);}
  {const id=BIOMES[r.level].boss;r.floorCleared=r.extractionUnlocked=r.floorCleared&&(r.level===LAST?r.sagesEncounterState.phase==='done':r.killedBossIds.includes(id)||r.sparedBossIds.includes(id));} // never a way out with the Sitter still there, nor the opposite
  r.tro.hot=Math.max(0,F(r.tro.hot));r.tro.full=[...new Set(r.tro.full)].filter(l=>l!==LAST&&ORDER.includes(l));
  r.activePowerIndex=clamp(F(r.activePowerIndex),0,Math.max(0,r.acquiredPowers.length-1));
  r.shopState.stock=r.shopState.stock.filter(q=>q&&(MODS[q.id]||KIT[q.id]||q.id==='stitch'));r.upgradeMiss=Math.max(0,F(r.upgradeMiss));r.wallet.coins=Math.max(0,F(r.wallet.coins));r.hp=Math.min(r.hp,r.max);{const s=resolveSynergies(r);r.activeSynergies=s.active;r.skinModifiers=skinOf(s.active);}return r;}};
let saveNote=''; // key of the line shown on the title when something could not be used
function loadPart(part){
  const raw=Store.raw(part);if(raw===null)return part==='run'?null:clone(DEFAULT_SAVE_STATE[part]);
  try{
    const data=JSON.parse(raw);
    if(isObj(data)&&saveVer(data)>SAVE_VERSION){ // written by a newer build: never downgrade it
      Store.backup(part,raw);saveNote='saveNew';if(part==='run')return null;return CHECK[part](mergeDefaults(DEFAULT_SAVE_STATE[part],data));}
    return CHECK[part](mergeDefaults(DEFAULT_SAVE_STATE[part],migrateSave(data,part)));
  }catch(e){
    const kept=Store.backup(part,raw);console.warn('Meditatio: '+part+' save not usable, '+(kept?'copy kept in meditatio.backup.'+part:'no room for a copy')+'. '+e.message);
    if(part==='run'){saveNote=saveNote==='saveBad'?saveNote:'saveRun';if(kept)Store.del('run');return null;}
    if(part==='meta')saveNote='saveBad';else saveNote=saveNote||'saveTro';return clone(DEFAULT_SAVE_STATE[part]);}}

// ---- The floor of a run -----------------------------------------------------------------------
// The seed rebuilds the floor; the save only says what changed. If an update changes how floors are built, the print
// no longer matches and only the floor restarts: agent, relics, coins and dossiers stay.
const floorPrint=l=>hash(JSON.stringify([l.path,Object.values(l.rooms).map(r=>[r.k,r.type,r.doors,r.gift?1:0])]));
function captureFloor(){const f={level:run.level,print:L.print||floorPrint(L),currentRoom:L.cur,from:rm.from||null,clock:GS.clock,player:{x:pl.x,y:pl.y,res:pl.res,ammo:pl.ammo,fuse:pl.fuse,lung:pl.lung},thermalExposure:pl.thermalExposure,mounted:!!GS.mounted,torchActive:!!pl.torchActive,enemyStates:{},rooms:{}};
  for(const k in L.rooms){const r=L.rooms[k];if(!r.seen&&!r.near)continue;const o=f.rooms[k]={seen:r.seen,near:r.near};if(!r.cleared)continue;
    f.enemyStates[k]='cleared';o.rest=r.rest;o.cov=r.cov.map(c=>({c:c.c,r:c.r,v:c.v}));o.items=(r.items||[]).filter(q=>q.k!=='orb'&&!q.dead).map(q=>Object.assign({},q,{vx:0,vy:0}));}
  return f;}
function restoreFloor(f){ // true when the floor could be put back; otherwise the floor just built is left as new
  try{if(!isObj(f)||f.level!==run.level)return false;
    if(f.print!==floorPrint(L)||!L.rooms[f.currentRoom]||!Number.isFinite(f.clock)||!Object.keys(f.rooms).every(k=>L.rooms[k]))throw new Error('floor changed');
    const bad=o=>!Number.isInteger(o.c)||!Number.isInteger(o.r)||o.c<1||o.c>28||o.r<2||o.r>13||!SP.cover[run.level][o.v];
    const todo=Object.keys(f.rooms).map(k=>{const s=f.rooms[k],done=f.enemyStates[k]==='cleared',cov=done&&L.rooms[k].type!=='shop'&&Array.isArray(s.cov)&&!s.cov.some(bad)&&connected({type:L.rooms[k].type,cov:s.cov,ped:L.rooms[k].ped})&&!s.cov.some(o=>L.rooms[k].ped&&o.r===L.rooms[k].ped.r&&(o.c===L.rooms[k].ped.c||o.c===L.rooms[k].ped.c+1))?s.cov:null;
      return[L.rooms[k],{seen:!!s.seen,near:!!s.near,cleared:done},cov,done?(s.items||[]).filter(q=>['relic','file','med','coin'].includes(q.k)&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&(!q.opts||q.opts.every(i=>MODS[i]))).map(q=>q.k==='relic'&&L.rooms[k].ped?Object.assign(q,{x:(L.rooms[k].ped.c+1)*16,y:L.rooms[k].ped.r*16+16}):q).filter(q=>q.k!=='relic'||L.rooms[k].ped):null,s.rest];});
    for(const[r,o,cov,items,rest]of todo){Object.assign(r,o);if(cov)r.cov=cov;if(items)r.items=items;if(Number.isFinite(rest))r.rest=rest;}
    return true;
  }catch(e){console.warn('Meditatio: '+e.message+', the floor restarts');banner(T('floorNew'),P.W);return false;}}
