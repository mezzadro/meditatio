window.CHECKS=()=>{const out=[],ok=(n,c,x)=>out.push((c?'ok   ':'FAIL ')+n+(x!==undefined?' '+x:''));
 let bad=0,types={},hashA='',hashB='';
 for(let s=0;s<500;s++)for(let b=0;b<4;b++){try{const L1=genLevel('T'+s,b);const need=b===3?['core','rest','relic']:['core','rest','relic','archive'];const ks=Object.values(L1.rooms);if(!need.every(t=>ks.some(r=>r.type===t)))bad++;
   for(const r of ks){if(!connected(r))bad++;for(const d in r.doors)if(!L1.rooms[r.doors[d]]||L1.rooms[r.doors[d]].doors[OPP[d]]!==r.k)bad++;
     for(let ph=1;ph<4;ph++)if(r.type==='fight'&&!encounter(r,b,ph).flat().length)bad++;}
   if(s<20){hashA+=JSON.stringify(ks.map(r=>[r.k,r.type,r.cov]));hashB+=JSON.stringify(Object.values(genLevel('T'+s,b).rooms).map(r=>[r.k,r.type,r.cov]));}}catch(e){bad++;}}
 ok('2000 floors: reachable, linked, complete',bad===0,bad);ok('same seed, same floor',hashA===hashB);
 for(const k of['it','en'])for(const q in TX.it)if(JSON.stringify(Object.keys(TX.it[q]))!==JSON.stringify(Object.keys(TX.en[q]||'')))if(typeof TX.it[q]==='object')ok('text '+q,false);
 ok('translations complete',Object.keys(TX.it).sort().join()===Object.keys(TX.en).sort().join(),Object.keys(TX.it).filter(k=>TX.en[k]===undefined)+'|'+Object.keys(TX.en).filter(k=>TX.it[k]===undefined));
 let miss=new Set();const scan=o=>{if(typeof o==='string'){for(const c of o)if(!GL[c]&&c!=='\n')miss.add(c);}else if(o)Object.values(o).forEach(scan);};[TX,RELICS,POWERS,SHOP,FILES].forEach(scan);ok('every glyph exists',!miss.size,[...miss].join(' '));
 ok('icons for all relics',[...Object.keys(RELICS),...Object.keys(POWERS)].every(k=>RI[k]));
 // Gaze, squad, powers, save and both endings, driven from fixtures
 const step=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);update(STEP);inp.h={};if(i%10===0)draw();}};
 window.__manual=true;booted=true;panels=[];META.tut=true;const fresh=(lv)=>{panels=[];newRun('CHK');run.level=lv;screen='play';startLevel();run.hp=run.max=50;inp.k={};step(30);};
 fresh(0);const next=L.rooms[L.cur].toCore;enterRoom(rm.doors[next],OPP[next]);step(90);ents=[];marks=[];GS.waves=[['moth']];GS.waveT=99;pl.res=90;inp.k.Space=true;for(let q=0;q<300&&!GS.gaze;q++)step(1);inp.k={};ok('gaze opens at full resonance',!!GS.gaze);GS.stop=0;let h0=run.hp;step(110);ok('gaze punishes standing around',run.hp<h0,h0-run.hp);inp.k.KeyD=1;let i=0;while(GS.gaze&&i++<900){inp.k.KeyD=i%60<30;inp.k.KeyA=i%60>=30;step(1);}ok('moving closes the gaze',!GS.gaze,(i/60).toFixed(1)+'s');
 for(const pw of['roots','kinetic','protocol']){fresh(1);enterRoom(L.path[1],'w');run.power=pw;pl.res=0;step(120);for(let k=0;k<5;k++)bul.push({x:pl.x+40,y:pl.y,vx:-10,vy:0,o:'e',d:1,r:3,t:0,k:'orb'});inp.k.KeyQ=true;inp.h.KeyQ=true;update(STEP);inp.h={};inp.k={};ok('power '+pw,pl.res>=24&&(pw!=='kinetic'||bul.some(b=>b.o==='r')));step(60);}
 fresh(1);run.sus=100;let sq=0;for(const k of L.path.slice(1,-1)){enterRoom(k,'w');if(GS.waves.flat().includes('exec'))sq++;}ok('squad hunts a suspected agent',sq>0,sq+' rooms');
 fresh(1);const sv=Store.get('run');ok('run saved at level start',sv&&sv.level===1&&sv.seed==='CHK');
 for(const e of['B','C']){fresh(3);enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);step(60);bosses.slice().forEach(b=>hitBoss(b,999,'r'));step(200);const th=!!GS.thr;pl.x=240;pl.y=190;if(e==='B'){inp.k.Space=true;step(60*8);}else{inp.k.KeyS=true;step(150);}inp.k={};ok('ending '+e,th&&screen==='end'&&META.ends.includes(e));step(30);}
 // cutscenes, every scripted level: length, short replay, hold-to-skip, pause, and every branch reaches its next screen
 for(const lv of[0,1,2]){const N='L'+(lv+1)+' ',core=()=>{fresh(lv);enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);GS.trans=null;},cnt=()=>{let n=0;while(GS.cs&&!GS.cs.done&&n<3000){step(1);n++;}return n/60;};
 {const seen=META.cs;META.cs=[];for(const ph of[1,2,3]){META.cs=[];core();GS.cs.P=[4,3.6,3.2][ph-1];const t=cnt();ok(N+'pre-boss length, phase '+ph,t>=8&&t<=15,t.toFixed(1)+'s');}
  ok(N+'fight waits for the scene',!GS.cs&&GS.fight&&bosses[0].hp===bosses[0].max&&!bul.length);core();let t=cnt();ok(N+'pre-boss replay is short',t<5.2,t.toFixed(1)+'s');
  META.cs=[];inp.k.KeyE=true;fresh(lv);inp.k.KeyE=true;enterRoom(L.core,Object.keys(L.rooms[L.core].doors)[0]);GS.trans=null;step(60);ok(N+'key held on entry does not skip',!!GS.cs);inp.k={};step(2);inp.k.KeyE=true;step(40);ok(N+'holding USE skips',!GS.cs);inp.k={};
  META.cs=[];core();step(60);const s0=GS.cs.s;inp.h.Escape=true;step(1);step(60);ok(N+'pause holds the scene',panels.length===1&&GS.cs.s-s0<.2);panels=[];
  for(const[i,k]of['obey','steal','spare'].entries())for(const rp of[0,1]){core();if(GS.cs)cnt();hitBoss(bosses[0],9999,'r');step(160);for(let q=0;q<i;q++){inp.h.ArrowRight=true;step(1);}step(10);inp.h.KeyE=true;step(1);const kd=GS.cs&&GS.cs.kind,t=cnt();ok(N+'post-boss '+k+(rp?' replay':''),kd===k&&(rp?t<5.6:t>=7.9&&t<=15)&&(k==='obey'||lv===2?panels.length===1&&screen==='play':screen==='brief'&&run.level===lv+1)&&!!run[['leaf','shell','sheet'][lv]]===(k==='steal'),t.toFixed(1)+'s');if(k==='obey'){step(20);inp.h.KeyE=true;step(1);ok(N+'requisition then next step',lv===2?panels.length===1&&run.relics.length===1:screen==='brief'&&run.level===lv+1);}}
  META.cs=seen;}}
 fresh(0);run.hp=1;pl.inv=0;hurt('bullet');step(150);ok('death clears the run save',screen==='end'&&!Store.get('run'));
 panels=[];run=null;toTitle();return out.join('\n');};
