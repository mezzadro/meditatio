// Trophies. One key of its own, `trophiesState`, read and migrated by 45_save.js like the others; runs and progress never touch it.
// A game event calls one of four one-line entries, all safe to call at any time and as often as wanted:
//   tro(id)          done          troMax(id,n)     best value reached so far, done at `goal`
//   troSee(id,key)   one more distinct thing seen, done at `goal`          troRetro()  what older saves already prove
// Adding one: a row here, an icon below, one call where it happens. Ids never change: saves know trophies by id, and unknown ids are kept.
const TIER={bronze:{c:'#B8693D',n:1,it:'BRONZO',en:'BRONZE'},silver:{c:P.S,n:2,it:'ARGENTO',en:'SILVER'},gold:{c:'#E0A92E',n:3,it:'ORO',en:'GOLD'},platinum:{c:'#BFE3F0',n:4,it:'PLATINO',en:'PLATINUM'}};
const TGROUP=[{id:'road',it:'PERCORSO',en:'PATH'},{id:'build',it:'CONTAGIO',en:'CONTAGION'},{id:'mastery',it:'DISCIPLINA',en:'DISCIPLINE'}];
// it/en: name, what to do, and for secret ones the hint shown until then
const TROPHIES=[
 {id:'forest',g:'road',tier:'bronze',it:['Fuori dal bosco','Supera l’Eremita, nella Foresta.'],en:['Out of the woods','Get past the Hermit, in the Forest.']},
 {id:'summit',g:'road',tier:'bronze',it:['Aria sottile','Supera il Meditante della Cima, sulla Vetta Innevata.'],en:['Thin air','Get past the Meditator of the Peak, on the Snowy Summit.']},
 {id:'desert',g:'road',tier:'bronze',it:['Senza ombra','Supera il Meditante delle Dune, nel Deserto.'],en:['No shade','Get past the Meditator of the Dunes, in the Desert.']},
 {id:'deep',g:'road',tier:'bronze',it:['Ultimo fiato','Supera il Meditante dell’Abisso, sul Fondale Marino.'],en:['Last breath','Get past the Meditator of the Abyss, on the Seabed.']},
 {id:'base',g:'road',tier:'bronze',it:['Cessate il fuoco','Supera il Soldato, nella Base Militare.'],en:['Cease fire','Get past the Soldier, in the Military Base.']},
 {id:'office',g:'road',tier:'bronze',it:['Fine turno','Supera il Dirigente, nell’Ufficio.'],en:['End of shift','Get past the Manager, in the Office.']},
 {id:'spare1',g:'road',tier:'bronze',it:['Ancora in vita','Risparmia un boss.'],en:['Still breathing','Spare a boss.']},
 {id:'purge',g:'road',tier:'silver',goal:6,it:['Ordini eseguiti','Uccidi tutti e sei i boss dei piani nello stesso incarico.'],en:['Orders followed','Kill all six floor bosses in the same assignment.']},
 {id:'mercy',g:'road',tier:'gold',goal:6,it:['Ordini rifiutati','Risparmia tutti e sei i boss dei piani nello stesso incarico.'],en:['Orders refused','Spare all six floor bosses in the same assignment.']},
 {id:'endA',g:'road',tier:'silver',it:['Promosso','Dopo l’Ufficio, torna in superficie e chiudi l’incarico.'],en:['Promoted','After the Office, go back up and close the assignment.']},
 {id:'endB',g:'road',tier:'gold',secret:1,it:['Il quarto seggio','Dopo i Tre Saggi, resta immobile e prendi il loro posto.','Quando i Tre Saggi tacciono, la sala chiede solo una cosa: quella che sai fare meglio.'],en:['The fourth seat','After the Three Sages, stay still and take their place.','When the Three Sages fall silent, the hall asks for one thing only: the one you do best.']},
 {id:'endC',g:'road',tier:'gold',secret:1,it:['Uscita','Dopo i Tre Saggi, lascia la sala dalla porta.','Quando i Tre Saggi tacciono, nella sala si apre qualcosa. Nessuno ti ha ordinato di restare.'],en:['Way out','After the Three Sages, leave the hall by the door.','When the Three Sages fall silent, something opens in the hall. No one ordered you to stay.']},
 {id:'steal1',g:'build',tier:'bronze',it:['Primo contagio','Assorbi il potere di un boss.'],en:['First contagion','Absorb a boss’s power.']},
 {id:'multi3',g:'build',tier:'silver',goal:3,it:['Più di una voce','Porta tre poteri insieme.'],en:['More than one voice','Carry three powers at once.']},
 {id:'multi6',g:'build',tier:'gold',goal:6,it:['Coro completo','Porta tutti e sei i poteri insieme.'],en:['Full choir','Carry all six powers at once.']},
 {id:'syn1',g:'build',tier:'bronze',it:['Cambio di pelle','Attiva una sinergia: la divisa cambia con te.'],en:['Change of skin','Activate a synergy: the uniform changes with you.']},
 {id:'syn8',g:'build',tier:'silver',goal:8,it:['Fuori ordinanza','Tieni attive otto sinergie insieme.'],en:['Out of uniform','Have eight synergies active at once.']},
 {id:'synAll',g:'build',tier:'silver',goal:SYN.length,it:['Guardaroba','Attiva tutte e 12 le sinergie, anche in incarichi diversi.'],en:['Wardrobe','Activate all 12 synergies, across any number of assignments.']},
 {id:'coat',g:'build',tier:'silver',goal:20,it:['Tasche piene','Raccogli 20 moduli nello stesso incarico.'],en:['Full pockets','Collect 20 modules in the same assignment.']},
 {id:'mirror',g:'build',tier:'silver',it:['Andata e ritorno','Rimanda indietro un colpo già riflesso. Serve il modulo raro Doppio specchio.'],en:['There and back','Send back a shot that was already reflected. It takes the rare module Double mirror.']},
 {id:'buy',g:'build',tier:'bronze',it:['Tra colleghi','Compra qualcosa dall’Ex Agente.'],en:['Between colleagues','Buy something from the Ex Agent.']},
 {id:'req1',g:'build',tier:'bronze',it:['Firma qui','Ottieni una dotazione fissa.'],en:['Sign here','Obtain a permanent requisition.']},
 {id:'reqAll',g:'build',tier:'gold',goal:SHOP.reduce((n,o)=>n+o.max,0),it:['Magazzino vuoto','Porta al massimo tutte le dotazioni fisse.'],en:['Empty stockroom','Bring every permanent requisition to its maximum.']},
 {id:'files',g:'build',tier:'silver',goal:FILES.length,it:['Senza omissis','Trova tutti e 12 i dossier.'],en:['Nothing redacted','Find all 12 dossiers.']},
 {id:'sync3',g:'mastery',tier:'bronze',goal:3,it:['A tempo','Sincronizzati in tre respiri di fila.'],en:['In time','Synchronise on three breaths in a row.']},
 {id:'gazeClean',g:'mastery',tier:'silver',it:['Mai stato qui','Fai chiudere lo Sguardo senza perdere integrità mentre è aperto.'],en:['Never here','Make the Gaze close without losing integrity while it is open.']},
 {id:'stare',g:'mastery',tier:'silver',secret:1,goal:25,it:['Chi fissa chi','Resta 25 secondi sotto lo Sguardo, poi fallo chiudere.','Lo Sguardo ha fretta di vederti cadere. Non dargli fretta di chiudersi.'],en:['Who watches whom','Stay 25 seconds under the Gaze, then make it close.','The Gaze is in a hurry to see you fall. Give it no hurry to close.']},
 {id:'hot',g:'mastery',tier:'silver',goal:8,it:['Febbre','Libera 8 stanze con la risonanza a 60 o più, nello stesso incarico.'],en:['Fever','Clear 8 rooms with resonance at 60 or more, in the same assignment.']},
 {id:'explore',g:'mastery',tier:'bronze',it:['Giro di ronda','Dopo il boss, esci da un piano che non ha più stanze da vedere né oggetti da prendere.'],en:['Night rounds','After the boss, leave a floor with no rooms left to see and nothing left to take.']},
 {id:'exploreAll',g:'mastery',tier:'gold',goal:MAINS,it:['Nulla da dichiarare','Esci così da tutti e sei i piani, nello stesso incarico.'],en:['Nothing to declare','Leave all six floors that way, in the same assignment.']},
 {id:'nohitBoss',g:'mastery',tier:'silver',it:['Distanza giusta','Supera il boss di un piano senza perdere integrità nello scontro.'],en:['The right distance','Get past a floor boss without losing integrity in the fight.']},
 {id:'nohitFloor',g:'mastery',tier:'gold',it:['Divisa pulita','Supera un piano intero, boss compreso, senza perdere integrità.'],en:['Clean uniform','Get past a whole floor, boss included, without losing integrity.']},
 {id:'nohitSages',g:'mastery',tier:'gold',it:['Respiro intatto','Supera i Tre Saggi senza perdere integrità nello scontro.'],en:['Breath unbroken','Get past the Three Sages without losing integrity in the fight.']},
 {id:'unarmed',g:'mastery',tier:'silver',secret:1,it:['Mani in tasca','Supera il boss di un piano senza sparare un colpo.','Loro non hanno mai premuto un grilletto. Ti basta quello che ti tirano addosso.'],en:['Hands in pockets','Get past a floor boss without firing a shot.','They never pulled a trigger. What they throw at you is enough.']},
 {id:'nomod',g:'mastery',tier:'silver',it:['Senza modifiche','Supera il boss del Deserto, o uno dopo, senza aver raccolto moduli. Quello di partenza non conta.'],en:['As issued','Get past the Desert boss, or a later one, with no modules collected. The starting one does not count.']},
 {id:'alert3',g:'mastery',tier:'gold',it:['Allerta rossa','Concludi un incarico con allerta 3 o più.'],en:['Red alert','Finish an assignment at alert 3 or more.']},
 {id:'platinum',g:null,tier:'platinum',it:['Archivio completo','Ottieni tutti gli altri trofei.'],en:['Complete archive','Earn every other trophy.']}
];
const TROX=Object.fromEntries(TROPHIES.map(t=>[t.id,t])),TROALL=TROPHIES.filter(t=>t.g).map(t=>t.id);
const TRT={it:{t:'TROFEI',one:'TROFEO',dry:'NON SALVATO',secret:'SEGRETO',hint:'INDIZIO',got:'OTTENUTO',lock:'BLOCCATO',run:'INCARICO',old:'da progressi precedenti',back:'accreditati',prog:'PROGRESSO',best:'MIGLIORE'},
 en:{t:'TROPHIES',one:'TROPHY',dry:'NOT SAVED',secret:'SECRET',hint:'HINT',got:'EARNED',lock:'LOCKED',run:'ASSIGNMENT',old:'from earlier progress',back:'credited',prog:'PROGRESS',best:'BEST'}};
const TR=k=>TRT[OPT.lang][k];

// ---- State ------------------------------------------------------------------------------------
const TRO=loadPart('trophiesState'),troSave=()=>Store.set('trophiesState',TRO),troHas=id=>TRO.unlockedIds.includes(id);
const troCount=()=>TROPHIES.filter(t=>troHas(t.id)).length;
const troProg=id=>{const v=TRO.progressById[id];return Array.isArray(v)?v.length:v||0;};
// Cutscene previews never count. After a debug jump the banner still shows, once, but nothing is written.
const troDry=()=>typeof DBG!=='undefined'&&DBG.on||!!run&&!!run.debug,troTried=new Set();
const troQ=[];let troB=null; // banners waiting, and the one on screen: {id,dry,t} or {n,t}
function troGive(id,old){TRO.unlockedIds.push(id);const at=Date.now();TRO.unlockedAt[id]=old?{at}:{at,run:META.runs,agent:run?run.agent:META.agent};if(id==='platinum')TRO.platinumUnlockedAt=at;}
function tro(id){if(CS.pv||!TROX[id]||troHas(id))return;
  if(troDry()){if(!troTried.has(id)){troTried.add(id);troQ.push({id,dry:true,t:0});}return;}
  troGive(id);troQ.push({id,t:0});if(TROALL.every(troHas)&&!troHas('platinum')){troGive('platinum');troQ.push({id:'platinum',t:0});}troSave();}
function troMax(id,n){n=F(n);if(CS.pv||troHas(id))return;if(!troDry()&&n>troProg(id)){TRO.progressById[id]=n;troSave();}if(n>=TROX[id].goal)tro(id);}
function troSee(id,k){if(CS.pv||troDry()||troHas(id))return;const l=Array.isArray(TRO.progressById[id])?TRO.progressById[id]:[];if(l.includes(k))return;TRO.progressById[id]=l.concat(k);troSave();if(l.length+1>=TROX[id].goal)tro(id);}
const troReqs=()=>SHOP.reduce((n,o)=>n+Math.min(o.max,shop(o.id)),0);
// what `meta` proves on its own: dossiers, requisitions, endings, and bosses whose last scene was seen or that lie behind the furthest floor reached
function troRetro(){if(troDry()||CS.pv)return;const old=[],see=(id,c)=>{if(c&&!troHas(id)){troGive(id,true);old.push(id);}},cs=l=>META.cs.some(k=>k.startsWith('post'+l)),e=META.ends;let ch=false;
  see('forest',cs(0)||META.best>=1||e.length);see('summit',cs(4));see('desert',cs(5));see('deep',cs(6));see('base',cs(1)||META.best>=5||e.length);see('office',cs(2)||META.best>=6||e.length);
  see('spare1',META.cs.some(k=>/^post\d+spare$/.test(k)));see('steal1',META.cs.some(k=>/^post\d+steal$/.test(k)));for(const k of e)see('end'+k,true);
  for(const[id,n]of[['files',META.files.length],['reqAll',troReqs()]]){if(n>troProg(id)&&!troHas(id)){TRO.progressById[id]=n;ch=true;}see(id,n>=TROX[id].goal);}see('req1',troReqs()>0);
  see('platinum',TROALL.every(troHas));if(old.length||ch)troSave();if(old.length===1)troQ.push({id:old[0],t:0});else if(old.length)troQ.push({n:old.length,t:0});}

// ---- Where the game tells -----------------------------------------------------------------------
const TRO_BOSS={hermit:'forest',climber:'summit',nomad:'desert',diver:'deep',soldier:'base',manager:'office'};
function troBoss(side,id){tro(TRO_BOSS[id]);if(side==='spared')tro('spare1');troMax('mercy',run.sparedBossIds.length);troMax('purge',run.killedBossIds.length);
  if(GS.bossHurt===false){tro('nohitBoss');if(!run.tro.hurt)tro('nohitFloor');}if(GS.bossShots===0)tro('unarmed');
  if(posOf(run.level)>=2&&!run.acquiredUpgrades.some(q=>q.floor>=0))tro('nomod');}
// integrity lost. The stored run learns it at once: leaving halfway through a fight gives the health back, not the clean floor
function troHurt(){GS.bossHurt=true;if(GS.gaze)GS.gaze.hurt=true;if(run.tro.hurt)return;run.tro.hurt=true;const s=CS.pv?null:Store.get('run');if(isObj(s)&&s.seed===run.seed&&s.level===run.level){s.tro=Object.assign({},run.tro);Store.set('run',s);}}
function troGaze(z){if(!z.hurt)tro('gazeClean');troMax('stare',z.t);}
function troRoom(){if(pl.res>=HOT)troMax('hot',++run.tro.hot);}
function troLeave(){const b=leftBehind();if(b.unseen||b.loot.length)return;tro('explore');if(!run.tro.full.includes(run.level))run.tro.full.push(run.level);troMax('exploreAll',run.tro.full.length);}
function troSyn(k){tro('syn1');troSee('synAll',k);troMax('syn8',synergyResolverState.active.length);}

// ---- Icons, 14x14 -------------------------------------------------------------------------------
{const A='#D99B26',R_='#C53030',N='#5E8069',I='#BFE3F0',m=(k,fn)=>ic('t_'+k,fn);
m('forest',p=>{p(6,0,2,2,N);p(5,2,4,2,N);p(4,4,6,2,N);p(3,6,8,2,N);p(2,8,10,2,N);p(6,10,2,4,P.G);p(6,2,1,6,P.W);});
m('summit',p=>{p(6,1,2,2,P.W);p(5,3,4,2,P.W);p(4,5,6,2,I);p(3,7,8,2,P.S);p(2,9,10,2,P.G);p(1,11,12,2,P.G);p(7,5,1,2,P.W);p(5,9,2,2,P.D4);});
m('desert',p=>{p(4,1,6,6,A);p(5,0,4,8,A);p(3,2,8,4,A);p(5,2,2,2,P.W);p(0,10,14,3,'#9C4A2F');p(2,9,5,1,'#9C4A2F');p(9,9,3,1,'#9C4A2F');p(2,9,3,1,'#F0A04B');p(9,9,2,1,'#F0A04B');});
m('deep',p=>{p(3,1,8,8,P.S);p(2,2,10,6,P.S);p(4,3,6,4,'#12405C');p(5,3,2,2,'#4FD1C5');p(1,4,1,3,P.G);p(12,4,1,3,P.G);p(3,9,8,2,P.G);p(2,11,10,2,P.D4);p(3,1,6,1,P.W);});
m('base',p=>{p(2,3,10,7,'#2F855A');p(4,2,6,1,'#2F855A');p(3,3,4,1,P.W);p(1,8,12,2,P.G);p(3,10,2,3,'#DD6B20');p(9,10,2,3,'#DD6B20');p(4,12,6,1,'#DD6B20');});
m('office',p=>{p(1,2,12,8,'#2B6CB0');p(2,3,10,6,P.K);p(3,4,5,1,P.S);p(3,6,7,1,P.S);p(9,4,2,1,R_);p(6,10,2,2,P.G);p(3,12,8,1,P.S);});
m('spare1',p=>{p(2,2,4,4,R_);p(8,2,4,4,R_);p(1,3,12,4,R_);p(2,7,10,2,R_);p(3,9,8,1,R_);p(4,10,6,1,R_);p(5,11,4,1,R_);p(6,12,2,1,R_);p(3,3,2,2,P.W);});
m('purge',p=>{p(1,1,12,12,P.S);p(1,1,12,1,P.W);for(let i=0;i<6;i++){const x=3+(i%3)*3,y=i<3?3:8;p(x,y,1,4,P.K);}p(2,7,10,1,R_);p(11,3,1,3,P.G);});
m('mercy',p=>{p(1,1,12,12,P.S);p(1,1,12,1,P.W);p(3,4,7,1,P.G);p(3,6,8,1,P.G);p(3,8,5,1,P.G);for(let i=0;i<12;i++)p(1+i,12-i,2,1,R_);});
m('endA',p=>{p(2,0,3,6,'#2B6CB0');p(9,0,3,6,'#2B6CB0');p(4,4,6,2,'#2B6CB0');p(4,6,6,7,A);p(3,7,8,5,A);p(5,7,2,3,P.W);p(8,10,1,1,P.D4);});
m('endB',p=>{p(4,0,6,2,'#E2C799');p(3,1,8,6,'#8C7A58');p(5,2,4,4,'#E2C799');p(2,7,10,3,'#E2C799');p(2,7,10,1,P.W);p(2,10,2,4,'#8C7A58');p(10,10,2,4,'#8C7A58');});
m('endC',p=>{p(2,0,10,14,P.G);p(4,2,6,12,P.W);p(4,2,2,12,P.D4);p(5,8,1,1,A);p(8,5,2,9,'#E2C799');});
m('steal1',p=>{p(6,0,2,3,A);p(5,3,4,3,A);p(4,5,6,4,A);p(6,5,2,3,P.W);p(1,9,3,2,P.S);p(10,9,3,2,P.S);p(2,11,10,2,P.S);p(4,10,6,1,P.G);});
m('multi3',p=>{for(const[x,y,c]of[[5,1,N],[1,8,'#DD6B20'],[9,8,'#4FD1C5']]){p(x,y,4,4,c);p(x+1,y,1,1,P.W);}p(6,5,2,3,P.G);p(5,8,4,1,P.G);});
m('multi6',p=>{[[5,0,N],[10,2,I],[10,8,'#F0A04B'],[5,10,'#4FD1C5'],[0,8,'#DD6B20'],[0,2,'#2B6CB0']].forEach(([x,y,c])=>{p(x,y,4,4,c);p(x+1,y+1,1,1,P.W);});p(5,5,4,4,P.W);});
m('syn1',p=>{p(4,1,6,2,P.S);p(2,2,10,3,P.S);p(1,4,3,5,P.G);p(10,4,3,5,P.G);p(4,3,6,10,P.S);p(7,3,3,10,A);p(6,3,2,3,P.K);p(10,2,2,3,A);});
m('syn8',p=>{for(const[x,c]of[[1,'#DD6B20'],[5,I],[9,N]]){p(x,2,4,9,c);p(x,2,4,1,P.W);p(x+1,5,2,2,P.K);}p(1,11,12,2,P.G);});
m('synAll',p=>{p(1,1,12,1,P.S);p(6,0,2,3,P.G);['#DD6B20',I,N,A].forEach((c,i)=>{p(1+i*3,3,3,9,c);p(1+i*3,3,1,9,P.W);p(2+i*3,12,1,1,c);});});
m('coat',p=>{p(2,1,10,12,P.G);p(2,1,10,2,P.S);p(6,3,2,10,P.K);p(3,7,3,4,A);p(8,7,3,4,A);p(3,6,1,1,P.W);p(5,5,1,2,P.W);p(8,5,1,2,P.W);p(10,6,1,1,P.W);});
m('mirror',p=>{p(0,1,2,12,I);p(12,1,2,12,I);p(0,1,1,12,P.W);p(13,1,1,12,P.W);p(3,4,7,1,P.S);p(9,3,1,3,P.S);p(4,9,7,1,A);p(4,8,1,3,A);p(6,6,2,2,P.W);});
m('buy',p=>{p(3,2,8,10,A);p(2,4,10,6,A);p(4,3,3,1,P.W);p(3,4,1,3,P.W);p(6,4,2,6,P.K);p(5,5,1,1,P.K);p(8,8,1,1,P.K);});
m('req1',p=>{p(1,1,9,12,P.S);p(1,1,9,1,P.W);p(3,3,5,1,P.G);p(3,5,5,1,P.G);p(2,10,5,1,R_);p(11,3,2,5,A);p(9,7,2,2,A);p(8,9,1,1,P.W);p(11,2,2,1,P.W);});
m('reqAll',p=>{for(const y of[1,5,9]){p(1,y+3,12,1,P.S);p(1,y,1,4,P.G);p(12,y,1,4,P.G);}p(3,2,3,2,A);p(8,5,3,3,P.D4);p(3,10,4,2,P.D4);p(1,13,12,1,P.W);});
m('files',p=>{p(4,0,9,10,P.G);p(2,2,9,10,P.S);p(1,3,9,10,P.W);p(3,5,5,1,P.D4);p(3,7,5,1,P.D4);p(3,9,3,1,P.D4);p(7,10,2,2,R_);});
m('sync3',p=>{for(const x of[0,5,10]){p(x,5,4,4,A);p(x+1,4,2,6,A);p(x+1,5,1,2,P.W);}p(0,12,14,1,P.S);p(1,1,2,2,P.G);p(6,1,2,2,P.G);p(11,1,2,2,P.G);});
m('gazeClean',p=>{p(3,4,8,1,P.S);p(1,5,12,4,P.S);p(3,9,8,1,P.S);p(5,5,4,4,P.K);p(6,6,2,2,R_);for(let i=0;i<12;i++)p(1+i,1+i,2,1,P.W);});
m('stare',p=>{p(3,3,8,1,P.S);p(1,4,12,5,P.S);p(3,9,8,1,P.S);p(4,4,6,5,R_);p(6,5,2,3,P.K);p(5,4,1,2,P.W);p(2,1,1,1,P.G);p(6,0,2,2,P.G);p(11,1,1,1,P.G);p(6,11,2,2,A);});
m('hot',p=>{p(5,0,4,9,P.S);p(6,1,2,8,P.K);p(6,3,2,7,R_);p(4,8,6,5,P.S);p(5,9,4,3,R_);p(5,9,1,1,P.W);p(11,2,2,1,P.G);p(11,4,2,1,P.G);p(11,6,2,1,P.G);});
m('explore',p=>{p(1,2,4,10,P.S);p(5,3,4,10,P.G);p(9,2,4,10,P.S);p(1,2,4,1,P.W);p(9,2,4,1,P.W);p(2,9,2,1,R_);p(4,7,2,1,R_);p(7,6,2,1,R_);p(10,4,2,2,R_);});
m('exploreAll',p=>{for(let i=0;i<6;i++){const x=1+(i%3)*4,y=i<3?1:8;p(x,y,4,5,i&1?P.G:P.S);p(x,y+2,2,1,A);p(x+1,y+3,1,1,A);p(x+2,y+1,1,2,A);}});
m('nohitBoss',p=>{p(1,1,12,7,P.S);p(2,8,10,2,P.S);p(4,10,6,2,P.S);p(6,12,2,1,P.S);p(7,2,5,6,P.G);p(7,8,4,2,P.G);p(7,10,2,2,P.G);p(1,1,12,1,P.W);});
m('nohitFloor',p=>{p(1,1,12,7,P.S);p(2,8,10,2,P.S);p(4,10,6,2,P.S);p(6,12,2,1,P.S);p(1,1,12,1,P.W);p(3,5,2,2,N);p(5,7,2,2,N);p(7,5,2,2,N);p(9,3,2,2,N);});
m('nohitSages',p=>{for(const[x,y]of[[5,0],[0,7],[10,7]]){p(x,y,4,3,'#E2C799');p(x+1,y+3,2,3,'#8C7A58');p(x+1,y,1,1,P.W);}p(6,8,2,2,P.W);p(4,10,6,1,P.S);});
m('unarmed',p=>{p(1,3,9,3,P.S);p(1,3,9,1,P.W);p(2,6,3,5,P.G);p(6,6,2,2,P.D4);for(let i=0;i<12;i++)p(1+i,12-i,2,1,R_);});
m('nomod',p=>{p(2,2,10,3,P.S);p(1,4,3,5,P.S);p(10,4,3,5,P.S);p(4,3,6,10,P.S);p(6,2,2,2,P.K);p(6,5,2,1,P.G);p(6,8,2,1,P.G);p(4,3,1,9,P.W);});
m('alert3',p=>{p(4,2,6,7,R_);p(5,1,4,1,R_);p(5,3,1,4,P.W);p(2,9,10,2,P.S);p(1,11,12,2,P.G);p(0,3,2,1,A);p(12,3,2,1,A);p(6,6,2,3,P.K);});
m('platinum',p=>{p(1,2,12,11,P.G);p(1,2,12,1,P.W);p(2,4,10,3,I);p(2,8,10,4,I);p(5,5,4,1,P.K);p(5,10,4,1,P.K);p(3,0,8,2,P.S);p(2,4,1,3,P.W);p(2,8,1,4,P.W);});}
// not earned yet: the same drawing in two dark greys
const troDk={},troDark=id=>{if(troDk[id])return troDk[id];const s=RI['t_'+id],c=newC(s.width,s.height),x=c.getContext('2d'),d=s.getContext('2d').getImageData(0,0,s.width,s.height).data;
  for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;x.fillStyle=l>140?P.D4:l>30?P.D3:P.K;x.fillRect(i/4%s.width,F(i/4/s.width),1,1);}return troDk[id]=c;};

// ---- Banner: right end of the strip under the arena, the one stretch the HUD never uses. No door, no meter, no enemy behind it -----------
const TB={x:387,y:244,w:91,h:24,in:.14,head:.95,end:3.9};
const troHold=()=>!!GS.cs&&screen==='play'||!!panels.length&&!!panels[panels.length-1].skip; // scenes and the intro are not interrupted
function stepTrophies(dt){if(troHold())return;if(!troB){if(!troQ.length)return;troB=troQ.shift();troB.t=0;AU.play('trophy');AU.nudge(true);}
  const o=troB.t;troB.t+=dt;if(o<.8&&troB.t>=.8)AU.nudge(false);if(troB.t>=TB.end-(troQ.length?1.1:0)&&troB.t>=.8)troB=null;}
function troPips(tier,x,y,c){for(let i=0;i<TIER[tier].n;i++){g.fillStyle=c||TIER[tier].c;g.fillRect(x+i*3,y,2,2);}}
function drawTrophyBanner(){const b=troB;if(!b||troHold())return;const k=Math.min(1,b.t/TB.in,Math.max(0,(TB.end-b.t)/TB.in)),x=TB.x+R((1-k)*(W-TB.x)),y=TB.y,q=TROX[b.id||'files'],c=b.n?P.S:TIER[q.tier].c;
  g.fillStyle=P.K;g.fillRect(x-1,y-1,TB.w+2,TB.h+2);box(x,y,TB.w,TB.h,P.K,c);g.fillStyle=c;g.fillRect(x+1,y+1,2,TB.h-2);g.drawImage(RI[b.n?'t_platinum':'t_'+b.id],x+4,y+2);if(!b.n)troPips(q.tier,x+R(12-(TIER[q.tier].n*3-1)/2),y+20);
  if(b.n){txt('+'+b.n+' '+TR('t'),x+23,y+4,P.W);txt(TR('back'),x+23,y+14,P.S);}
  else if(b.t<TB.head){txt(b.dry?TR('dry'):TR('one'),x+23,y+4,P.W);txt(TIER[q.tier][OPT.lang]||TIER[q.tier].en,x+23,y+14,c);}
  else{const l=wrap(L2(q)[0],TB.w-26);l.slice(0,2).forEach((s,i)=>txt(s,x+23,y+(l.length>1?4+i*10:9),P.W));}}

// ---- Screen -------------------------------------------------------------------------------------
const troDate=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return z(d.getDate())+'.'+z(d.getMonth()+1)+'.'+d.getFullYear();};
function trophyPanel(){const X=[24,174,324],N=TROALL.length,cell=i=>i===N?[24,96]:[X[F(i/12)]+(i%6)*22,43+F(i%12/6)*23],BK=[376,242,80,13],at=i=>TROPHIES[i],inR=r=>inp.mx>=r[0]&&inp.mx<r[0]+r[2]&&inp.my>=r[1]&&inp.my<r[1]+r[3];
  let cur=Math.max(0,TROPHIES.findIndex(t=>!troHas(t.id)));const go=i=>{if(i!==cur){cur=i;AU.play('ui');}};
  return{trophies:true,cur:()=>cur,go,update(){if(inp.hit('back')||inp.hit('pause')||inp.h.Mouse0&&inR(BK)){AU.play('ok');pop();return;}
    if(cur===N){if(inp.hit('nup'))go(6);else if(inp.hit('ndown'))go(0);else if(inp.hit('nright'))go(0);else if(inp.hit('nleft'))go(N-1);}
    else{const row=F(cur%12/6),col=F(cur/12)*6+cur%6,to=(r,c)=>go(F(c/6)*12+r*6+c%6);
      if(inp.hit('ndown'))row?go(N):to(1,col);else if(inp.hit('nup'))row?to(0,col):go(N);else if(inp.hit('nright'))to(row,(col+1)%18);else if(inp.hit('nleft'))to(row,(col+17)%18);}
    if(inp.mmoved||inp.h.Mouse0)for(let i=0;i<=N;i++){const c=cell(i);if(inR([c[0],c[1],22,22]))go(i);}},
  draw(){const got=troCount();frame(16,10,448,250,TR('t'));txt(got+' / '+TROPHIES.length,458,14,P.K,2);
    TGROUP.forEach((q,i)=>{const l=TROPHIES.filter(t=>t.g===q.id);txt(L2(q),X[i],30,P.G);txt(l.filter(t=>troHas(t.id)).length+'/'+l.length,X[i]+131,30,P.G,2);});
    TROPHIES.forEach((t,i)=>{const[x,y]=cell(i),on=troHas(t.id),s=i===cur,c=TIER[t.tier].c;box(x,y,21,21,on?P.D2:P.K,s?P.W:on?c:P.D3);if(s)box(x-1,y-1,23,23,null,P.W);
      if(t.secret&&!on)txt('?',x+11,y+6,P.D4,1);else g.drawImage(on?RI['t_'+t.id]:troDark(t.id),x+3,y+1);troPips(t.tier,x+R(10.5-(TIER[t.tier].n*3-1)/2),y+18,on?c:P.D4);});
    // the whole archive, one mark per trophy
    let tx=52;for(const k in TIER){const l=TROPHIES.filter(t=>t.tier===k),s=TIER[k][OPT.lang]+' '+l.filter(t=>troHas(t.id)).length+'/'+l.length;tx=txt(s,tx,98,TIER[k].c)+14;}
    const st=TROPHIES.slice().sort((a,b)=>TIER[a.tier].n-TIER[b.tier].n);st.forEach((t,i)=>{g.fillStyle=troHas(t.id)?TIER[t.tier].c:P.D3;g.fillRect(52+i*11,110,9,5);});
    g.fillStyle=P.D4;g.fillRect(24,124,432,1);
    const t=at(cur),q=L2(t),on=troHas(t.id),hid=t.secret&&!on,c=TIER[t.tier].c,I=on?RI['t_'+t.id]:troDark(t.id);box(24,132,56,56,on?P.D1:P.K,on?c:P.D4);if(hid)txt('?',53,150,P.D4,1,3);else g.drawImage(I,0,0,I.width,I.height,28,136,I.width*3,I.height*3);
    txt(hid?TR('secret'):q[0],92,136,P.W,0,2);txt(TIER[t.tier][OPT.lang],92,156,c);let y=172;if(hid){txt(TR('hint'),92,y,'#D99B26');y+=12;}
    y+=para(hid?q[2]:q[1],92,y,360,P.S,12)+4;
    if(t.goal&&!on&&!hid){const n=Math.min(t.goal,troProg(t.id)),w=180;box(92,y,w,7,P.K,P.D4);g.fillStyle=c;g.fillRect(94,y+2,R((w-4)*n/t.goal),3);txt((['synAll','files','reqAll'].includes(t.id)?TR('prog'):TR('best'))+' '+n+'/'+t.goal,280,y,P.W);}
    if(t.id==='platinum'&&!on)txt(TR('prog')+' '+TROALL.filter(troHas).length+'/'+N,92,y,P.W);
    g.fillStyle=P.D4;g.fillRect(24,234,432,1);const d=TRO.unlockedAt[t.id];
    txt(on?TR('got')+(d?' · '+troDate(d.at)+' · '+(d.run?TR('run')+' '+d.run+' · '+T('agent')+' 0'+d.agent:TR('old')):''):TR('lock'),24,243,on?P.W:P.G);
    txt('['+(inp.usePad?'B':'ESC')+'] '+T('back'),456,243,inR(BK)&&!inp.usePad?P.W:P.G,2);}};}
