window.CHECKS=()=>{const out=[],ok=(n,c,x)=>out.push((c?'ok   ':'FAIL ')+n+(x!==undefined?' '+x:''));
 let bad=0,types={},hashA='',hashB='';
 for(let s=0;s<500;s++)for(let b=0;b<4;b++){try{const L1=genLevel('T'+s,b);const need=b===3?['core','rest','relic']:['core','rest','relic','archive','shop'];const ks=Object.values(L1.rooms);if(!need.every(t=>ks.some(r=>r.type===t)))bad++;
   for(const r of ks){if(!connected(r))bad++;for(const d in r.doors)if(!L1.rooms[r.doors[d]]||L1.rooms[r.doors[d]].doors[OPP[d]]!==r.k)bad++;
     for(let ph=1;ph<4;ph++)if(r.type==='fight'&&!encounter(r,b,ph).flat().length)bad++;}
   if(s<20){hashA+=JSON.stringify(ks.map(r=>[r.k,r.type,r.cov]));hashB+=JSON.stringify(Object.values(genLevel('T'+s,b).rooms).map(r=>[r.k,r.type,r.cov]));}}catch(e){bad++;}}
 ok('2000 floors: reachable, linked, complete',bad===0,bad);ok('same seed, same floor',hashA===hashB);
 for(const k of['it','en'])for(const q in TX.it)if(JSON.stringify(Object.keys(TX.it[q]))!==JSON.stringify(Object.keys(TX.en[q]||'')))if(typeof TX.it[q]==='object')ok('text '+q,false);
 ok('translations complete',Object.keys(TX.it).sort().join()===Object.keys(TX.en).sort().join(),Object.keys(TX.it).filter(k=>TX.en[k]===undefined)+'|'+Object.keys(TX.en).filter(k=>TX.it[k]===undefined));
 let miss=new Set();const scan=o=>{if(typeof o==='string'){for(const c of o)if(!GL[c]&&c!=='\n')miss.add(c);}else if(o)Object.values(o).forEach(scan);};[TX,RELICS,POWERS,SHOP,FILES,KIT,SHT,SAY,WORDS,IN].forEach(scan);ok('every glyph exists',!miss.size,[...miss].join(' '));
 ok('icons for all relics',[...Object.keys(RELICS),...Object.keys(POWERS),...Object.keys(KIT)].every(k=>RI[k]));
 // Gaze, squad, powers, save and both endings, driven from fixtures
 const step=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);update(STEP);inp.h={};if(i%10===0)draw();}};
 window.__manual=true;booted=true;panels=[];META.tut=true;const fresh=(lv)=>{panels=[];newRun('CHK');run.level=lv;screen='play';startLevel();run.hp=run.max=50;inp.k={};step(30);};
 fresh(0);const next=L.rooms[L.cur].toCore;enterRoom(rm.doors[next],OPP[next]);step(90);ents=[];marks=[];GS.waves=[['moth']];GS.waveT=99;pl.res=90;inp.k.Space=true;for(let q=0;q<300&&!GS.gaze;q++)step(1);inp.k={};ok('gaze opens at full resonance',!!GS.gaze);GS.stop=0;let h0=run.hp;step(110);ok('gaze punishes standing around',run.hp<h0,h0-run.hp);inp.k.KeyD=1;let i=0;while(GS.gaze&&i++<900){inp.k.KeyD=i%60<30;inp.k.KeyA=i%60>=30;step(1);}ok('moving closes the gaze',!GS.gaze,(i/60).toFixed(1)+'s');
 for(const pw of['roots','kinetic','protocol']){fresh(1);enterRoom(L.path[1],'w');run.power=pw;pl.res=0;step(120);for(let k=0;k<5;k++)bul.push({x:pl.x+40,y:pl.y,vx:-10,vy:0,o:'e',d:1,r:3,t:0,k:'orb'});inp.k.KeyQ=true;inp.h.KeyQ=true;update(STEP);inp.h={};inp.k={};ok('power '+pw,pl.res>=24&&(pw!=='kinetic'||bul.some(b=>b.o==='r')));step(60);}
 fresh(1);run.sus=100;let sq=0;for(const k of L.path.slice(1,-1)){enterRoom(k,'w');if(GS.waves.flat().includes('exec'))sq++;}ok('squad hunts a suspected agent',sq>0,sq+' rooms');
 fresh(1);const sv=Store.get('run');ok('run saved at level start',sv&&sv.level===1&&sv.seed==='CHK');
 // saves: every old shape loads, damage never costs more than it must
 {const LS=localStorage,K='meditatio.',keep=JSON.stringify(META),put=(k,v)=>LS.setItem(K+k,typeof v==='string'?v:JSON.stringify(v)),D=DEFAULT_SAVE_STATE,warn=console.warn;console.warn=()=>{};
  const m1={v:1,agent:440,residue:77,files:[0,3,5],shop:{hp:2},tut:true,best:2,runs:9,ends:['A'],alertMax:1,alert:1},r1={v:1,seed:'OLD',level:1,agent:440,hp:4,max:7,relics:['echo','gone'],power:'roots',sus:33,spared:0,carry:0,st:{time:9,kills:4,ret:1,rooms:3,res:5},assist:false,al:0};
  put('meta',m1);const a=loadPart('meta');ok('save: 0.0.1 progress kept, new fields filled',Object.keys(m1).every(k=>k==='v'||JSON.stringify(a[k])===JSON.stringify(m1[k]))&&a.saveVersion===SAVE_VERSION&&a.v===undefined&&Object.keys(D.meta).every(k=>a[k]!==undefined));
  put('run',r1);const b=loadPart('run');ok('save: 0.0.1 run kept, new fields filled',b.hp===4&&b.sus===33&&b.conn===1&&b.st.kills===4&&b.wallet.coins===0&&b.relics.join()==='echo'&&b.floor===null);
  ok('save: migrating twice changes nothing',JSON.stringify(migrateSave(a))===JSON.stringify(a)&&m1.v===1);
  put('run',{...r1,wallet:{coins:7},kit:['plugs'],conn:2});const c=loadPart('run');ok('save: deep merge keeps values, fills holes',c.wallet.coins===7&&c.wallet.n===0&&c.kit.length===1&&c.conn===2);
  put('meta',{...m1,residue:'x',files:null,ends:{},shop:{hp:99}});const d=loadPart('meta');ok('save: wrong types fall back one by one',d.residue===0&&!d.files.length&&!d.ends.length&&d.agent===440&&d.shop.hp<=9);
  for(const[n,t]of[['cut','{"v":1,"agent":44'],['empty',''],['null','null'],['list','[1]'],['version','{"saveVersion":"x"}']]){put('meta',t);put('run',r1);LS.removeItem(K+'backup.meta');const e=loadPart('meta');ok('save: damaged progress ('+n+') is backed up and reset',e.agent===431&&LS.getItem(K+'backup.meta')===t&&!!loadPart('run'));}
  put('meta',m1);for(const[n,t]of[['cut','{"v":1,'],['level',JSON.stringify({...r1,level:9})],['dead',JSON.stringify({...r1,hp:0})]]){put('run',t);const e=loadPart('run');ok('save: unusable run ('+n+') goes alone',e===null&&LS.getItem(K+'run')===null&&LS.getItem(K+'backup.run')===t&&loadPart('meta').agent===440);}
  put('meta',{...a,saveVersion:99,future:{x:1}});const f=loadPart('meta');ok('save: a newer save is not downgraded',f.saveVersion===99&&f.future.x===1&&f.agent===440);
  // stop in a cleared room, come back to the same place
  const cont=()=>{panels=[];toTitle();titleM.items[0].go();panels[panels.length-1]&&(panels=[]);screen='play';startLevel();GS.trans=null;};
  fresh(1);const k1=L.path[1];enterRoom(k1,OPP[L.rooms[L.path[0]].toCore]);GS.trans=null;ents=[];marks=[];GS.waves=[];step(3);picks.length=0;drop('relic',200,140);run.wallet.coins=5;pl.x=300;pl.y=150;pl.res=0;GS.clock=33;saveNow();cont();ok('save: resumes in the same room',L.cur===k1&&rm.cleared&&!GS.fight&&picks.length===1&&run.wallet.coins===5&&Math.abs(pl.x-300)<20&&GS.clock>=33);
  const k2=L.path[2];enterRoom(k2,OPP[rm.toCore]);autosave();run.wallet.coins=50;step(90);cont();ok('save: a fight restarts from its door',L.cur===k2&&GS.fight&&run.wallet.coins===5&&L.rooms[k1].cleared);
  const s=Store.get('run');s.floor.print++;put('run',s);cont();ok('save: a changed floor restarts, the run stays',L.cur===L.path[0]&&!L.rooms[k1].cleared&&run.wallet.coins===5&&!!GS.banner);
  enterRoom(L.core,OPP[L.rooms[L.path[L.path.length-2]].toCore]);autosave();cont();ok('save: resumes at the boss',L.cur===L.core&&bosses.length>0);
  console.warn=warn;for(const k of['run','backup.meta','backup.run'])LS.removeItem(K+k);saveNote='';for(const k in META)delete META[k];Object.assign(META,JSON.parse(keep));saveMeta();}
 for(const e of['B','C']){fresh(3);enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);step(60);bosses.slice().forEach(b=>hitBoss(b,999,'r'));step(200);const th=!!GS.thr;pl.x=240;pl.y=190;if(e==='B'){inp.k.Space=true;step(60*8);}else{inp.k.KeyS=true;step(150);}inp.k={};ok('ending '+e,th&&screen==='end'&&META.ends.includes(e));step(30);}
 // cutscenes, every scripted level: length, short replay, hold-to-skip, pause, and every branch reaches its next screen
 for(const lv of[0,1,2]){const N='L'+(lv+1)+' ',core=()=>{fresh(lv);enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);GS.trans=null;},cnt=()=>{let n=0;while(GS.cs&&!GS.cs.done&&n<3000){step(1);n++;}return n/60;};
 {const seen=META.cs;META.cs=[];for(const ph of[1,2,3]){META.cs=[];core();GS.cs.P=[4,3.6,3.2][ph-1];const t=cnt();ok(N+'pre-boss length, phase '+ph,t>=8&&t<=15,t.toFixed(1)+'s');}
  ok(N+'fight waits for the scene',!GS.cs&&GS.fight&&bosses[0].hp===bosses[0].max&&!bul.length);core();let t=cnt();ok(N+'pre-boss replay is short',t<5.2,t.toFixed(1)+'s');
  META.cs=[];inp.k.KeyE=true;fresh(lv);inp.k.KeyE=true;enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);GS.trans=null;step(60);ok(N+'key held on entry does not skip',!!GS.cs);inp.k={};step(2);inp.k.KeyE=true;step(40);ok(N+'holding USE skips',!GS.cs);inp.k={};
  META.cs=[];core();step(60);const s0=GS.cs.s;inp.h.Escape=true;step(1);step(60);ok(N+'pause holds the scene',panels.length===1&&GS.cs.s-s0<.2);panels=[];
  for(const[i,k]of['obey','steal','spare'].entries())for(const rp of[0,1]){core();if(GS.cs)cnt();hitBoss(bosses[0],9999,'r');step(160);for(let q=0;q<i;q++){inp.h.ArrowRight=true;step(1);}step(10);inp.h.KeyE=true;step(1);const kd=GS.cs&&GS.cs.kind,t=cnt();ok(N+'post-boss '+k+(rp?' replay':''),kd===k&&(rp?t<5.6:t>=7.9&&t<=15)&&(k==='obey'||lv===2?panels.length===1&&screen==='play':screen==='brief'&&run.level===lv+1)&&!!run[['leaf','shell','sheet'][lv]]===(k==='steal'),t.toFixed(1)+'s');if(k==='obey'){step(20);inp.h.KeyE=true;step(1);ok(N+'requisition then next step',lv===2?panels.length===1&&run.relics.length===1:screen==='brief'&&run.level===lv+1);}}
  META.cs=seen;}}
 // the Ex-Agent: reachable counter, honest till, every item works, coins stay in the run
 {const sh=lv=>{fresh(lv);const r=Object.values(L.rooms).find(q=>q.type==='shop');enterRoom(r.k,Object.keys(r.doors)[0]);GS.trans=null;step(5);};
  sh(0);ok('shop: no fight, counter not in reach from the door',!GS.fight&&!shopNear());pl.x=240;pl.y=140;step(2);inp.h.KeyE=true;step(1);ok('shop: USE opens the counter',panels.length===1&&!!panels[0].shop);
  const st=run.shopState.stock;ok('shop: 3 trinkets, 2 upgrades',st.length===5&&st.filter(q=>KIT[q.id].up).length===2);step(12);inp.h.KeyE=true;step(1);ok('shop: no coins, no sale',!st[0].sold&&run.wallet.coins===0&&!run.kit.length);
  run.hp=1;run.sus=50;run.wallet.coins=st[0].price+3;inp.h.KeyE=true;step(1);ok('shop: buying takes the price once',st[0].sold&&run.wallet.coins===3);inp.h.KeyE=true;step(1);ok('shop: sold is sold',run.wallet.coins===3);
  const said=new Set();let rep=0;for(let i=0;i<14;i++){const l=shopLine(false);if(l!==ST('end')&&said.has(l))rep++;said.add(l);}ok('shop: lines never repeat, then he stops',!rep&&shopLine(false)===ST('end'),said.size);inp.h.Escape=true;step(1);ok('shop: BACK leaves',!panels.length);
  const again=JSON.stringify(st.map(q=>q.id)),sd=run.seed;fresh(0);ok('shop: same seed, same stock',JSON.stringify(shopStock().map(q=>q.id))===again);
  const buy=id=>{run.wallet.coins=99;return shopBuy({id,price:KIT[id].price,sold:false});};
  fresh(0);run.hp=3;run.max=9;buy('flask');const f1=run.hp===5;run.sus=40;buy('pass');const f2=run.sus===15;buy('lining');ok('shop: flask, pass, lining',f1&&f2&&run.max===11&&run.hp===7);
  buy('reserve');run.hp=1;pl.inv=0;hurt('bullet');const a=run.hp===1&&!GS.deadT;pl.inv=0;hurt('bullet');ok('shop: standby contract saves once',a&&GS.deadT>0);
  fresh(0);buy('thresh');pl.res=110;step(2);const g0=!GS.gaze;pl.res=131;step(1);ok('shop: high threshold moves the Gaze',g0&&!!GS.gaze);
  fresh(0);buy('bell');pl.res=60;pl.bell=true;inp.h.KeyR=true;step(1);const b1=pl.res<21;pl.res=60;inp.h.KeyR=true;step(1);ok('shop: hand bell once per room',b1&&pl.res>55);
  fresh(0);rm.type='fight';let dn=0,kn=400;for(let i=0;i<kn;i++){picks.length=0;dropCoins({type:'rifle',x:0,y:0});if(picks.length)dn++;}rm.type='entry';ok('coins: likely, never certain',dn/kn>.15&&dn/kn<.4,(dn/kn).toFixed(2));
  fresh(1);run.wallet.coins=7;snapshot();const sv=Store.get('run');ok('coins: saved with the run',sv.wallet.coins===7);delete run.wallet;delete run.kit;delete run.shopState;startLevel();step(5);draw();ok('older saves still load',coins()===0&&run.kit.length===0);newRun('X2');startLevel();ok('coins: a new agent starts with none',coins()===0&&!('coins' in META));}
 // synchrony: room-wide halt and reset, critical window, resonance cost, shots in the air untouched
 {ok('tutorial lines fit the screen',['it','en'].every(l=>['tut1','tut2','tut3','tut4','tut5'].every(k=>tw(TX[l][k])<=464)));
  const arm=()=>{fresh(1);enterRoom(L.path[1],'w');GS.trans=null;step(5);GS.waves=[['moth']];GS.waveT=99;marks=[];ents=[mkEnemy('stag',60,70),mkEnemy('rifle',430,200)];ents[0].st=1;ents[0].n=.5;ents[1].burst=3;ents[1].bt=.05;pl.x=240;pl.y=130;pl.res=20;bul=[{x:100,y:60,vx:60,vy:0,o:'e',d:1,r:3,t:0,k:'orb'}];};
  arm();BR.t=.49;inp.k.Space=true;update(STEP);inp.h={};ok('sync: halts and resets the whole room',ents.length===2&&ents.every(e=>e.stun>0&&!e.burst&&e.st===0));ok('sync: resonance rises',pl.res>=34,pl.res.toFixed(0));ok('sync: window of 3 s',pl.syncCritTimer>2.9);const x0=bul[0].x;for(let i=0;i<12;i++)update(STEP);ok('sync: shots keep flying',bul.length===1&&bul[0].x>x0+10&&!bul[0].h);inp.k={};
  for(let i=0;i<12;i++)update(STEP);bul=[];inp.mx=430;inp.my=190;inp.k.Mouse0=true;update(STEP);const c=bul.find(b=>b.o==='p');ok('sync: shots are critical',!!c&&c.crit&&c.d===SYNC.mul);inp.k={};
  const r1=pl.res;pl.still=false;BR.t=.52;pl.syncBar=GS.bar;enterStill();ok('sync: once per breath',pl.res<=r1);{const k=n=>{GS.bar+=n;BR.t=.5;pl.still=false;pl.res=0;enterStill();return pl.res;};k(5);ok('sync: a row of breaths costs more',pl.res===15&&k(1)===30&&k(1)===45&&k(2)===15);pl.res=0;pl.still=false;}inp.k={};update(STEP);for(let i=0;i<190;i++){ents.forEach(e=>e.stun=9);pl.inv=9;update(STEP);}bul=[];pl.fireT=0;pl.rel=0;pl.ammo=5;inp.k.Mouse0=true;update(STEP);const n=bul.find(b=>b.o==='p');ok('sync: window closes',!!n&&!n.crit&&n.d===1);inp.k={};
  arm();BR.t=.2;pl.cd=0;inp.k.Space=true;update(STEP);inp.k={};ok('off the peak: no halt, no window',!pl.syncCritTimer&&!ents[0].stun);}
 ok('siphon text fits its card',['it','en'].every(l=>['roots','kinetic','protocol'].every(k=>{const q=POWERS[k][l];return wrap(TX[l].stealD+' «'+q[0]+'»: '+q[1]+'. '+TX[l].stealD2,124).length<=8;})));
 // resonance: active sources, slow decay, notches
 {const S=resonanceGainSources,D=resonanceDecayRate,arm=(lv,z,ph)=>{fresh(lv);enterRoom(L.path[1],'w');GS.trans=null;step(5);GS.waves=[['moth']];GS.waveT=99;marks=[];ents=[mkEnemy('pod',40,60)];ents[0].stun=99;ents[0].cool=99;rm.zone=z;GS.phase=ph;GS.clock=ph>1?PH2+1:0;pl.inv=99;pl.res=0;pl.resPause=0;hz=[];bul=[];};
  arm(1,0,1);addRes(30);step(60);ok('resonance: holds right after a gain',pl.res===30);step(120);ok('resonance: then fades slowly in a fight',pl.res>22&&pl.res<26,pl.res.toFixed(1));
  arm(1,2,2);step(60*14);ok('resonance: a deep room pulls it up, never to the Gaze',pl.res>25&&pl.res<=S.peff.max&&!GS.gaze,pl.res.toFixed(0));arm(1,0,1);step(300);ok('resonance: the outskirts do not',pl.res===0);
  arm(1,0,1);for(let i=0;i<4;i++){ents.push(mkEnemy('moth',300,60));hitEnemy(ents[ents.length-1],99,'p');}ok('resonance: quick kills add up',pl.res>=8&&pl.streak===4,pl.res.toFixed(1));GS.t+=5;const s0=pl.res;ents.push(mkEnemy('moth',300,60));hitEnemy(ents[ents.length-1],99,'p');ok('resonance: slow kills do not',pl.res===s0);
  arm(1,0,1);const ks=[[39,0],[40,1],[60,2],[80,3],[100,4]].every(([r,k])=>{pl.res=r;return resK()===k;});run.kit=['thresh'];pl.res=52;ok('resonance: notches follow the cap',ks&&resK()===1);
  arm(1,0,1);addRes(100);step(1);const g1=!!GS.gaze;let n=0;while(GS.gaze&&n<1800){pl.inv=9;step(1);n++;}ok('resonance: the Gaze leaves at the first notch',g1&&pl.res<=40&&n<60*9,(n/60).toFixed(1)+' s');
  fresh(1);run.conn=1;run.resCarry=S.absorb;startLevel();const c0=pl.res;step(600);ok('resonance: a siphoned connection follows you',c0===S.layer+S.absorb&&pl.res===S.layer);
  arm(1,0,1);pl.res=85;update(STEP);const k3=AU.k===3;draw();panels=[];pl.res=0;update(STEP);ok('resonance: the music filter follows',k3&&AU.k===0);}
 // briefing: once by itself, skippable, never in the way of a retry; variants follow what past runs did
 {const keep=JSON.stringify(META),key=k=>{inp.h={[k]:true};update(STEP);inp.h={};},top=()=>panels[panels.length-1],lang=OPT.lang;
  let long=0;for(const l of['it','en']){OPT.lang=l;for(let i=0;i<3;i++)for(let v=0;v<3;v++)if(wrap(introText(i,v),390).length>2)long++;}OPT.lang=lang;ok('briefing: captions fit two lines',!long,long);
  Object.assign(META,{files:[],ends:[],trace:null,seenIntroBriefing:false,introKnown:0});panels=[];toTitle();beginRun();ok('briefing: opens before the first run',!!top().intro&&run.introVariant===0);
  draw();key('KeyE');draw();key('KeyE');ok('briefing: one key completes, the next turns the plate',top().intro()===1);key('ArrowLeft');ok('briefing: LEFT goes back',top().intro()===0);
  key('Escape');ok('briefing: BACK skips to the assignment',panels.length===1&&!top().intro&&screen==='brief'&&Store.get('meta').seenIntroBriefing===true);
  panels=[];toTitle();beginRun();ok('briefing: not shown twice',panels.length===1&&!top().intro);
  run.sus=45;screen='play';onDeath();ok('briefing: past suspicion raises variant 1',introLevel()===1&&introNew());key('KeyE');for(let i=0;i<9;i++)update(STEP);key('KeyE');ok('briefing: retry goes straight in',screen==='brief'&&!top().intro&&run.introVariant===1);
  run.leaf=run.shell=true;screen='play';onDeath();ok('briefing: kept connections raise variant 2',introLevel()===2);panels=[];toTitle();openIntro(introLevel());for(let i=0;i<6;i++){draw();key('KeyE');}ok('briefing: DOSSIER replays and returns to the menu',!panels.length&&screen==='title'&&!introNew());
  for(const k in META)delete META[k];Object.assign(META,JSON.parse(keep));saveMeta();}
 // HUD and full map
 {fresh(0);let near=0,on=0;for(let s=0;s<60;s++)for(let b=0;b<4;b++){run.level=b;const l=genLevel('M'+s,b),p=mapLayout(l),v=Object.keys(l.rooms).map(k=>p[k]);v.forEach((q,i)=>{if(q[0]<26||q[0]>284||q[1]<32||q[1]>252)on++;for(let j=0;j<i;j++)if(Math.max(Math.abs(q[0]-v[j][0]),Math.abs(q[1]-v[j][1]))<19)near++;});}
  ok('map: 240 floors, no icon overlaps or leaves the panel',!near&&!on,near+' '+on);
  const im=Object.keys(MI).map(k=>MI[k].join('/'));ok('map: nine distinct 11x11 icons, all named',new Set(im).size===9&&Object.values(MI).every(m=>m.length===11&&m.every(q=>q.length===11))&&Object.keys(MI).every(k=>TX.it.mk[k]&&TX.en.mk[k]));
  for(const close of['KeyM','Tab','Escape']){fresh(1);const tap=c=>{inp.h={[c]:true};update(STEP);inp.h={};};tap(close==='Escape'?'KeyM':close);const o=panels.length===1&&!!panels[0].map,t=GS.clock,x=GS.t;step(30);const still=GS.clock===t&&GS.t===x;tap(close);ok('map: '+close+' closes, game waits meanwhile',o&&still&&!panels.length,o+' '+still);}
  fresh(1);GS.deadT=.1;inp.h={KeyM:true};update(STEP);inp.h={};ok('map: not while dying',!panels.length);
  const wide=['it','en'].flatMap(l=>['floorNew','squad','gaze','gazeHint','phaseUp','spared'].map(k=>TX[l][k])).filter(q=>typeof q==='string'&&tw(q)>250);ok('hud: banners fit between the corners',!wide.length,wide.join('|'));}
 fresh(0);run.hp=1;pl.inv=0;hurt('bullet');step(150);ok('death clears the run save',screen==='end'&&!Store.get('run'));
 panels=[];run=null;toTitle();return out.join('\n');};
