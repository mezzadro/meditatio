// The Ex-Agent's counter: run-only coins, a seeded stock per floor, a few dry words.
// run.wallet {coins,n}: n counts drop rolls, so a resumed floor repeats the same luck. run.kit: owned ids. run.shopState {level,stock,talk}.
const COIN='#E2C799';
const KIT={
 plugs:{price:6,it:['Tappi di cera','Da immobile la risonanza sale il 25% più piano.'],en:['Wax plugs','While still, resonance rises 25% slower.']},
 laces:{price:5,it:['Lacci nuovi','Lo scatto si ricarica il 25% più in fretta.'],en:['New laces','Your dash recharges 25% faster.']},
 first:{price:6,it:['Primo colpo','Il primo sparo di ogni caricatore fa danno triplo.'],en:['First round','The first shot of every magazine deals triple damage.']},
 bell:{price:7,it:['Campanella','Una volta per stanza: ricarica a caricatore pieno per perdere 40 risonanza.'],en:['Hand bell','Once per room: reload with a full magazine to shed 40 resonance.']},
 hole:{price:4,it:['Moneta bucata','I nemici lasciano monete più spesso.'],en:['Holed coin','Enemies drop coins more often.']},
 flask:{price:4,use:1,it:['Fiaschetta','Subito: +2 integrità.'],en:['Flask','Right now: +2 integrity.']},
 pass:{price:5,use:1,it:['Lasciapassare scaduto','Subito: sospetto -25.'],en:['Expired pass','Right now: suspicion -25.']},
 thresh:{price:16,up:1,it:['Soglia alta','Lo Sguardo arriva a 130 di risonanza, non a 100.'],en:['High threshold','The Gaze comes at 130 resonance, not 100.']},
 lining:{price:15,up:1,it:['Fodera d’acciaio','+2 integrità massima e +2 subito.'],en:['Steel lining','+2 maximum integrity, and +2 right now.']},
 counter:{price:18,up:1,it:['Contro-respiro','+30% danno ai bersagli in meditazione.'],en:['Counter-breath','+30% damage to meditating targets.']},
 reserve:{price:20,up:1,it:['Contratto di riserva','Una volta per piano: il colpo che ti ucciderebbe ti lascia a 1.'],en:['Standby contract','Once per floor: the hit that would kill you leaves you at 1.']}
};
const SHT={it:{name:'EX AGENTE 0117',off:'FUORI SERVIZIO',coins:'MONETE',talk:'DUE PAROLE',leave:'ESCI',sold:'VENDUTO',up:'POTENZIAMENTO',tr:'TRINKET',see:'Il banco dell’Ex Agente',saved:'Il contratto ti tiene in piedi',bell:'CAMPANELLA',
  talkD:'Risponde poco. Non ripete.',leaveD:'Il soggetto non aspetta.',
  poor:'Non è un ente benefico. Torna con le monete.',full:'Sei intero. Tienila per quando non lo sarai.',clean:'Il tuo fascicolo è pulito. Per ora.',
  buy:['Firmato. Niente resi.','Era in dotazione a uno più bravo di te.','Prendilo prima che cambi idea sul prezzo.','L’inventario dirà che è andato distrutto.'],
  end:'Basta parole. Costano anche quelle.'},
 en:{name:'EX-AGENT 0117',off:'OUT OF SERVICE',coins:'COINS',talk:'A FEW WORDS',leave:'LEAVE',sold:'SOLD',up:'UPGRADE',tr:'TRINKET',see:'The Ex-Agent’s counter',saved:'The contract keeps you standing',bell:'HAND BELL',
  talkD:'Few answers. No repeats.',leaveD:'The subject will not wait.',
  poor:'This is not a charity. Come back with coins.',full:'You are in one piece. Keep it for when you are not.',clean:'Your file is clean. For now.',
  buy:['Signed. No returns.','It was issued to someone better than you.','Take it before I change my mind about the price.','The inventory will say it was destroyed.'],
  end:'Enough words. Those cost too.'}};
const ST=k=>SHT[OPT.lang][k];
// [id, condition, it, en]. Context lines come first and are said once per run.
const SAY=[
 ['shell',()=>run.shell,'Un bossolo che non cade. Non l’hai scritto nel rapporto, vero?','A casing that will not fall. You left it out of the report, didn’t you?'],
 ['leaf',()=>run.leaf&&!run.shell,'Hai una foglia sul colletto. È ancora verde. Coprila, prima che la veda qualcuno.','There is a leaf on your collar. Still green. Cover it before someone sees.'],
 ['sus',()=>run.sus>=60,'Fanno domande su di te. Usano già il passato.','They are asking about you. Already in the past tense.'],
 ['res',()=>pl.res>=55,'Respira meno forte. Ti si sente da qui, e io ci sento poco.','Breathe quieter. I can hear you from here, and I am half deaf.'],
 ['hurt',()=>run.hp<=2,'Sanguini sul mio banco. La fiaschetta non è in omaggio.','You are bleeding on my counter. The flask is not free.'],
 ['spared',()=>run.spared>0,'Qualcuno respira ancora, là sotto. Non è una critica.','Someone is still breathing back there. That is not a criticism.'],
 ['l0',()=>run.level===0,'Stessa squadra, altro secolo. Guarda pure. Non toccare.','Same squad, another age. Look all you like. Do not touch.'],
 ['l1',()=>run.level===1,'Questa base l’ho bonificata io. Due volte. La seconda non c’era nessuno.','I cleared this base myself. Twice. The second time it was empty.'],
 ['l2',()=>run.level===2,'Al quarantesimo piano firmano gli ordini. Mai visto nessuno salire a vedere chi.','The orders are signed on the fortieth floor. Never saw anyone go up to check by whom.'],
 ['l4',()=>run.level===4,'Lassù l’aria è poca e la usa quasi tutta lui. Muoviti prima che geli.','Thin air up there, and most of it is already being used. Move before it freezes.'],
 ['l5',()=>run.level===5,'Laggiù non c’è riparo, solo ombra. E l’ombra cammina. Vacci dietro.','No shelter out there, only shade. And the shade walks. Walk with it.'],
 ['l6',()=>run.level===6,'Più scendi e meno vedi. La torcia aiuta. Anche loro, a trovarti.','The deeper you go, the less you see. The torch helps. It helps them, too.']];
const WORDS=[
 ['w1','Trentuno anni di servizio. Sul tesserino ne risultano nove.','Thirty-one years of service. My badge says nine.'],
 ['w2','Il cappotto era mio. Anche i rammendi.','That coat was mine. So was the mending.'],
 ['w3','Mi hanno offerto di restare per sempre. Ho chiesto quanto costava. Hanno smesso di sorridere.','They offered to keep me on forever. I asked what it cost. They stopped smiling.'],
 ['w4','Una volta ho bonificato un bambino di ottant’anni. Il fascicolo diceva: normale amministrazione.','I once cleared a man of eighty who looked twelve. The file said: routine.'],
 ['w5','Il direttore che mi ha assunto aveva la mia età. Ha ancora quella.','The director who hired me was my age. Still is.'],
 ['w6','Chi sta fermo dura. Chi lo ferma, meno. Fai tu il conto.','Those who keep still last. Those who stop them, less so. You do the sum.'],
 ['w7','Non chiedere chi compra le loro stuoie, dopo.','Do not ask who buys their mats, afterwards.'],
 ['w8','Io ho smesso di contare i giorni. Qualcuno, sopra, non ha mai cominciato.','I stopped counting the days. Someone upstairs never started.']];
const hk=k=>!!(run&&run.kit)&&run.kit.includes(k);
const RM=()=>hk('thresh')?130:100;
const coins=()=>run&&run.wallet?run.wallet.coins:0;
function shopInit(){run.wallet=run.wallet||{coins:0,n:0};run.kit=run.kit||[];run.shopState=run.shopState||{level:-1,stock:[],talk:[]};pl.reserve=true;} // also mends saves made before the shop
const coinChance=type=>Math.min(.6,.13+.13*ED[type].res)*(hk('hole')?1.5:1);
function dropCoins(e){if(run.level===LAST||rm.type==='core'||e.tut||!run.wallet)return;const r=RNG(run.seed+'coin'+run.level+'|'+run.wallet.n++);if(r()>=coinChance(e.type))return;
  for(let n=1+(r()<.25?1:0)+(e.type==='exec'?1:0);n--;)picks.push({k:'coin',x:e.x+rnd(-6,6),y:e.y+rnd(-3,3),vx:rnd(-50,50),vy:rnd(-40,40),t:0});}
function shopStock(){const s=run.shopState;if(s.level===run.level)return s.stock;const r=RNG(run.seed+'shop'+run.level),free=k=>!run.kit.includes(k),ks=Object.keys(KIT);
  const tr=r.shuffle(ks.filter(k=>!KIT[k].up&&free(k))).slice(0,3),up=r.shuffle(ks.filter(k=>KIT[k].up&&free(k))).slice(0,2);
  s.level=run.level;return s.stock=tr.concat(up).map(id=>({id,price:KIT[id].price+(KIT[id].use?posOf(run.level):0),sold:false}));}
function shopBuy(q){const o=KIT[q.id];if(q.sold)return null;if(coins()<q.price){AU.play('empty');return ST('poor');}
  if(q.id==='flask'&&run.hp>=run.max){AU.play('empty');return ST('full');}if(q.id==='pass'&&run.sus<=0){AU.play('empty');return ST('clean');}
  run.wallet.coins-=q.price;q.sold=true;AU.play('sold');
  if(q.id==='flask')run.hp=Math.min(run.max,run.hp+2);else if(q.id==='pass')run.sus=Math.max(0,run.sus-25);else run.kit.push(q.id);
  if(q.id==='lining'){run.max+=2;run.hp+=2;}const b=ST('buy');return b[(run.kit.length+coins())%b.length];}
function shopLine(first){const s=run.shopState.talk,ix=OPT.lang==='it'?0:1,c=SAY.find(q=>!s.includes(q[0])&&q[1]());if(c){s.push(c[0]);return c[2+ix];}
  if(first)return ST('talkD');const w=WORDS.filter(q=>!s.includes(q[0]));if(!w.length)return ST('end');const q=RNG(run.seed+'w'+s.length).pick(w);s.push(q[0]);return q[1+ix];}

// ---- Art: base palette plus one accent, the coin's pale gold --------------------------------
SP.coin=[0,1].map(f=>mk(5,6,p=>{if(f)p(2,0,1,6,COIN);else{p(1,0,3,6,COIN);p(0,1,5,4,COIN);p(2,2,1,2,P.D3);p(1,1,1,2,P.W);}}));
SP.exag=[0,1].map(f=>mk(16,23,p=>{ // the same coat, unbelted and grey; no mask on the face, one hanging from the lapel
  p(3,10,10,2,P.G);p(2,11,12,9,P.G);p(3,20,10,3,P.G);p(3,10,4,1,P.S);p(2,11,1,7,P.S);p(8,11,1,12,P.D3);p(6,10,2,4,P.D2);p(9,10,1,3,P.D2);p(12,15,2,2,P.D4);p(2,18,2,1,P.S);p(12,18,2,1,P.S);
  p(10,13,3,4,P.W);p(10,14,1,1,P.K);p(12,14,1,1,P.K);
  p(5,0,6,1,P.W);p(4,1,8,2,P.W);p(4,3,1,4,P.W);p(11,3,1,4,P.W);p(5,2,6,6,P.S);p(6,8,4,2,P.G);p(5,2,3,1,P.W);
  p(6,4,1,f?1:2,f?P.G:P.K);p(9,4,1,f?1:2,f?P.G:P.K);p(5,3,2,1,P.G);p(9,3,2,1,P.G);p(9,5,1,3,P.G);p(6,7,4,1,P.D4);}));
SP.counter=mk(136,24,p=>{p(0,0,136,9,P.G);p(0,0,136,1,P.W);p(0,1,136,1,P.S);p(0,8,136,1,P.D4);p(2,9,132,15,P.D3);for(let i=0;i<8;i++){p(4+i*17,11,13,11,P.D2);p(4+i*17,11,13,1,P.D4);p(9+i*17,16,3,1,P.S);}p(0,9,136,1,P.K);});
SP.rack=mk(30,30,p=>{p(0,0,30,30,P.D3);p(0,0,30,2,P.G);for(const y of[2,11,20]){p(2,y,26,8,P.D1);p(2,y+7,26,1,P.G);}p(4,5,5,4,P.G);p(11,4,4,5,P.S);p(18,6,7,3,P.D4);p(4,14,8,4,P.D4);p(15,13,3,5,P.G);p(21,14,5,4,P.S);p(5,23,4,4,P.S);p(12,22,9,5,P.G);p(23,24,3,3,P.D4);});
const ki=(k,fn)=>RI[k]=mk(14,14,fn);
ki('plugs',p=>{p(2,3,4,7,P.S);p(2,3,1,6,P.W);p(1,9,6,2,P.G);p(8,4,4,7,P.S);p(8,4,1,6,P.W);p(7,10,6,2,P.G);p(5,1,5,1,COIN);});
ki('laces',p=>{p(1,2,3,1,P.S);p(10,2,3,1,P.S);for(let i=0;i<4;i++){p(3+i*2,3+i*2,2,2,P.W);p(9-i*2,3+i*2,2,2,P.G);}p(2,11,3,2,COIN);p(9,11,3,2,COIN);});
ki('first',p=>{p(5,1,4,4,COIN);p(4,5,6,7,P.G);p(4,5,2,7,P.S);p(3,12,8,1,P.S);p(6,7,2,4,P.W);});
ki('bell',p=>{p(6,0,2,2,P.G);p(5,2,4,2,COIN);p(3,4,8,6,COIN);p(3,4,2,6,P.W);p(2,10,10,1,P.G);p(6,11,2,2,P.S);});
ki('hole',p=>{p(4,1,6,12,COIN);p(2,3,10,8,COIN);p(5,5,4,4,P.K);p(3,4,1,5,P.W);});
ki('flask',p=>{p(5,0,4,2,P.D4);p(3,2,8,11,P.G);p(3,2,2,10,P.S);p(5,6,5,4,COIN);});
ki('pass',p=>{p(1,2,12,10,P.S);p(1,2,12,2,P.G);p(3,5,4,5,P.D3);p(4,6,2,2,P.W);p(8,6,4,1,P.D4);p(8,8,3,1,P.D4);p(7,10,5,1,COIN);});
ki('thresh',p=>{p(1,11,12,2,P.G);p(2,2,2,9,P.S);p(10,2,2,9,P.S);p(1,4,12,2,COIN);p(6,7,2,4,P.W);});
ki('lining',p=>{p(2,1,10,12,P.G);p(5,1,4,5,P.K);p(3,3,2,9,P.S);p(9,3,2,9,P.S);p(5,7,4,5,COIN);});
ki('counter',p=>{p(1,6,5,2,P.W);p(8,6,5,2,COIN);p(4,4,2,6,P.W);p(8,4,2,6,COIN);p(6,1,2,12,P.D4);});
ki('reserve',p=>{p(2,0,10,14,P.W);p(4,3,6,1,P.G);p(4,5,6,1,P.G);p(4,7,4,1,P.G);p(7,9,4,4,COIN);p(8,10,2,2,P.K);});
const SHX=[-56,-38,-20,22,42]; // trinkets to the left of him, upgrades to the right
function shopFloor(){dDisc(240,124,96,P.S,1.6,58);dDisc(240,122,64,COIN,1.4,38);dS(SP.rack,150,112);dS(SP.rack,330,112);}
function shopList(list){const f=F(GS.t*1.1)%5===0&&GS.t*1.1%1<.12?1:0;list.push([110,()=>{shadow(240,111,10);dS(SP.exag[f],240,113);}]);
  list.push([128,()=>{dS(SP.counter,240,130);shopStock().forEach((q,i)=>{const x=240+SHX[i];if(q.sold){g.fillStyle=P.D4;g.fillRect(x-5,108,10,1);}else{dS(RI[q.id],x,113);if(coins()>=q.price){g.fillStyle=COIN;g.fillRect(x-1,115,2,1);}}});}]);}
function drawCoins(){if(run.level===LAST||!run.wallet||(!coins()&&rm.type!=='shop'))return;const s=String(coins()),w=tw(s)+16;box(365-w,4,w,13,P.K,P.D4);dC(SP.coin[0],373-w,10.5);txt(s,361,7,COIN,2);}
const shopNear=()=>rm.type==='shop'&&Math.abs(pl.x-240)<74&&pl.y>126&&pl.y<158;
function openShop(){const stock=shopStock();let line=shopLine(true),key='sh'+UT;const say=s=>{if(s){line=s;key='sh'+UT;}};AU.hold(true);
  const close=()=>{AU.hold(false);pop();};
  const m=new Menu(stock.map(q=>({q,s:()=>L2(KIT[q.id])[0],go(){say(shopBuy(q));}})).concat([{s:()=>ST('talk'),d:()=>ST('talkD'),go(){say(shopLine(false));}},{s:()=>ST('leave'),d:()=>ST('leaveD'),go:close}]));
  push({shop:m,update(){if(inp.hit('back')){close();return;}m.update();},draw(){frame(30,18,420,234,ST('name')+' — '+ST('off'),P.S);
    box(40,40,112,96,P.D1,P.D4);dDisc(96,92,46,P.G,3,40);const s=SP.exag[UT%4<.14?1:0];g.save();g.beginPath();g.rect(41,41,110,94);g.clip();g.drawImage(s,0,0,s.width,s.height,96-s.width*2,46,s.width*4,s.height*4);g.restore();
    para(typed(line,key,70),40,144,116,P.W,11);
    dC(SP.coin[0],408,38);txt(String(coins()),440,35,COIN,2);txt(ST('coins'),398,35,P.G,2);
    m.items.forEach((it,i)=>{const sel=i===m.i,y=i<5&&it.q?50+i*20:158+(i-stock.length)*14;if(!it.q){it.r=[166,y-3,136,13];if(sel){g.fillStyle=P.W;g.fillRect(166,y-3,136,13);}txt(it.s(),172,y,sel?P.K:P.S);return;}
      const q=it.q,can=!q.sold&&coins()>=q.price;it.r=[166,y,274,19];if(sel)box(166,y,274,19,P.D2,P.W);g.drawImage(q.sold?tint(RI[q.id],P.D3):RI[q.id],169,y+1);txt(it.s(),190,y+6,q.sold?P.D4:can?P.W:P.G);if(q.sold)txt(ST('sold'),434,y+6,P.D4,2);else txt(String(q.price),434,y+6,can?COIN:P.D4,2);});
    const c=m.items[m.i];g.fillStyle=P.D4;g.fillRect(166,190,274,1);if(c.q)txt(ST(KIT[c.q.id].up?'up':'tr'),166,196,COIN);para(c.q?L2(KIT[c.q.id])[1]:c.d(),166,c.q?209:196,270,P.S,11);
    txt('['+KEYN().use+'] '+T('take'),40,236,P.D4);}});}
