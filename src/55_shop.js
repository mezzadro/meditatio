// The Ex-Agent: run-only coins, a seeded stock per floor, a few dry words.
// run.wallet {coins,n}: n counts drop rolls, so a resumed floor repeats the same luck. run.shopState {level,stock,talk}.
const COIN='#E2C799';
const KIT={ // served at the counter and used up at once: not modules, no tag
 flask:{price:4,it:['Fiaschetta','Subito: +2 integrità.'],en:['Flask','Right now: +2 integrity.']},
 pass:{price:5,it:['Lasciapassare scaduto','Subito: sospetto -25.'],en:['Expired pass','Right now: suspicion -25.']}
};
const STITCH=18;
const SHT={it:{name:'EX AGENTE 0117',off:'FUORI SERVIZIO',coins:'MONETE',talk:'DUE PAROLE',leave:'ESCI',sold:'VENDUTO',see:'Parla con l’Ex Agente',serv:'SERVIZIO',
  talkD:'Risponde poco. Non ripete.',leaveD:'Il soggetto non aspetta.',
  poor:'Non è un ente benefico. Torna con le monete.',full:'Sei intero. Tienila per quando non lo sarai.',clean:'Il tuo fascicolo è pulito. Per ora.',
  buy:['Firmato. Niente resi.','Era in dotazione a uno più bravo di te.','Prendilo prima che cambi idea sul prezzo.','L’inventario dirà che è andato distrutto.'],
  end:'Basta parole. Costano anche quelle.'},
 en:{name:'EX-AGENT 0117',off:'OUT OF SERVICE',coins:'COINS',talk:'A FEW WORDS',leave:'LEAVE',sold:'SOLD',see:'Talk to the Ex-Agent',serv:'SERVICE',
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
 ['hurt',()=>run.hp<=2,'Sanguini sulla mia roba. La fiaschetta non è in omaggio.','You are bleeding on my things. The flask is not free.'],
 ['spared',()=>run.sparedBossIds.length>0,'Qualcuno respira ancora, là sotto. Non è una critica.','Someone is still breathing back there. That is not a criticism.'],
 ['l0',()=>run.level===0,'Stessa squadra, altro secolo. Guarda pure. Non toccare.','Same squad, another age. Look all you like. Do not touch.'],
 ['l1',()=>run.level===1,'Questa base l’ho bonificata io. Due volte. La seconda non c’era nessuno.','I cleared this base myself. Twice. The second time it was empty.'],
 ['l2',()=>run.level===2,'Al quarantesimo piano firmano gli ordini. Mai visto nessuno salire a vedere chi.','The orders are signed on the fortieth floor. Never saw anyone go up to check by whom.'],
 ['l4',()=>run.level===4,'Lassù l’aria è poca e la usa quasi tutta lui. Muoviti prima che geli.','Thin air up there, and most of it is already being used. Move before it freezes.'],
 ['l5',()=>run.level===5,'Laggiù non c’è riparo, solo ombra. E l’ombra cammina. Vacci dietro.','No shelter out there, only shade. And the shade walks. Walk with it.'],
 ['l6',()=>run.level===6,'Più scendi e meno vedi. La torcia aiuta. Anche loro, a trovarti.','The deeper you go, the less you see. The torch helps. It helps them, too.'],
 ['l7',()=>run.level===7,'Lì dentro cammina piano e spara poco. Ho visto cosa viene a prendere chi fa rumore.','Walk softly in there and shoot little. I have seen what comes for the loud ones.']];
const WORDS=[
 ['w1','Trentuno anni di servizio. Sul tesserino ne risultano nove.','Thirty-one years of service. My badge says nine.'],
 ['w2','Il cappotto era mio. Anche i rammendi.','That coat was mine. So was the mending.'],
 ['w3','Mi hanno offerto di restare per sempre. Ho chiesto quanto costava. Hanno smesso di sorridere.','They offered to keep me on forever. I asked what it cost. They stopped smiling.'],
 ['w4','Una volta ho bonificato un bambino di ottant’anni. Il fascicolo diceva: normale amministrazione.','I once cleared a man of eighty who looked twelve. The file said: routine.'],
 ['w5','Il direttore che mi ha assunto aveva la mia età. Ha ancora quella.','The director who hired me was my age. Still is.'],
 ['w6','Chi sta fermo dura. Chi lo ferma, meno. Fai tu il conto.','Those who keep still last. Those who stop them, less so. You do the sum.'],
 ['w7','Non chiedere chi compra le loro stuoie, dopo.','Do not ask who buys their mats, afterwards.'],
 ['w8','Io ho smesso di contare i giorni. Qualcuno, sopra, non ha mai cominciato.','I stopped counting the days. Someone upstairs never started.']];
const RM=()=>100;
const coins=()=>run&&run.wallet?run.wallet.coins:0;
function shopInit(){run.wallet=run.wallet||{coins:0,n:0};run.shopState=run.shopState||{level:-1,stock:[],talk:[]};} // also mends saves made before the shop
const coinChance=type=>Math.min(.6,.13+.13*ED[type].res);
function dropCoins(e){if(run.level===LAST||rm.type==='core'||e.tut||!run.wallet)return;const r=RNG(run.seed+'coin'+run.level+'|'+run.wallet.n++);if(r()>=coinChance(e.type))return;
  for(let n=1+(r()<.25?1:0)+(e.type==='exec'?1:0);n--;)picks.push({k:'coin',x:e.x+rnd(-6,6),y:e.y+rnd(-3,3),vx:rnd(-50,50),vy:rnd(-40,40),t:0});}
// three modules from the pool of the floor, one stitch, one service: the same seed shows the same counter
function shopStock(){const s=run.shopState;if(s.level===run.level)return s.stock;const r=RNG(run.seed+'shop'+run.level),sv=r.pick(['flask','flask','pass']);s.level=run.level;
  return s.stock=pickMods(r,run.level,3,null,'shop').map(id=>({id,price:MODS[id].price,sold:false})).concat({id:'stitch',price:STITCH,sold:false},{id:sv,price:KIT[sv].price+posOf(run.level),sold:false});}
const gone=q=>q.sold||has(q.id)&&q.id!=='stitch';
function itemText(q){if(q.id!=='stitch')return L2(MODS[q.id]||KIT[q.id]);const t=stitchTag(),s=UP('stitch');return[s[0],q.sold?'':t?s[1]+' '+tagName(t)+'.':UP('noStitch')];}
function shopBuy(q){if(gone(q))return null;if(coins()<q.price){AU.play('empty');return ST('poor');}const tag=q.id==='stitch'?stitchTag():null;
  if(q.id==='flask'&&run.hp>=run.max){AU.play('empty');return ST('full');}if(q.id==='pass'&&run.sus<=0){AU.play('empty');return ST('clean');}if(q.id==='stitch'&&!tag){AU.play('empty');return UP('noStitch');}
  run.wallet.coins-=q.price;q.sold=true;
  if(q.id==='flask')run.hp=Math.min(run.max,run.hp+2);else if(q.id==='pass')run.sus=Math.max(0,run.sus-25);else gainUpgrade(q.id,tag);
  tro('buy');AU.play('sold');const b=ST('buy');return b[(run.acquiredUpgrades.length+coins())%b.length];}
function shopLine(first){const s=run.shopState.talk,ix=OPT.lang==='it'?0:1,c=SAY.find(q=>!s.includes(q[0])&&q[1]());if(c){s.push(c[0]);return c[2+ix];}
  if(first)return ST('talkD');const w=WORDS.filter(q=>!s.includes(q[0]));if(!w.length)return ST('end');const q=RNG(run.seed+'w'+s.length).pick(w);s.push(q[0]);return q[1+ix];}

// ---- Art: base palette plus one accent, the coin's pale gold --------------------------------
SP.coin=[0,1].map(f=>mk(5,6,p=>{if(f)p(2,0,1,6,COIN);else{p(1,0,3,6,COIN);p(0,1,5,4,COIN);p(2,2,1,2,P.D3);p(1,1,1,2,P.W);}}));
// He is the shop: nothing else stands in the room. A pack taller than the man, greys of the base palette, buckles in the accent of the floor. 46x46, feet at the bottom centre
const exagArt=(c,f)=>mk(46,46,(p,x)=>{const d=(X,Y,w,h,col,l)=>{x.fillStyle=col;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(BAYER[((Y+j)&3)*4+((X+i)&3)]<(typeof l==='function'?l(i,j):l))x.fillRect(X+i,Y+j,1,1);};
  // bedroll across the top, strapped down
  p(5,1,36,7,P.G);p(5,1,36,1,P.W);d(5,2,36,2,P.S,7);d(5,5,36,3,P.K,7);p(3,2,2,5,P.S);p(41,2,2,5,P.S);p(3,4,2,1,P.K);p(41,4,2,1,P.K);for(const X of[12,31]){p(X,0,3,9,P.K);p(X,3,3,2,c);}
  // body: one slab, a corner cut away, lit from the upper left
  p(8,9,33,2,P.G);p(6,11,34,27,P.G);p(8,9,29,1,P.W);p(6,11,1,26,P.S);d(7,10,17,14,P.S,(i,j)=>9-(i+j)*.42);d(14,11,26,27,P.K,(i,j)=>(i+j)*.24-2);p(37,9,4,4,P.K);p(39,13,1,25,P.K);
  // seam under the flap, two closures
  p(6,19,34,1,P.K);p(7,20,32,1,P.S);for(const X of[11,33]){p(X,16,2,7,P.K);p(X,18,2,2,c);}
  // side pockets
  for(const X of[0,38]){p(X,22,8,14,P.G);p(X,22,8,1,P.W);p(X,22,1,14,P.S);d(X+1,28,7,8,P.K,X?9:6);p(X,26,8,1,P.K);p(X+3,25,2,3,c);p(X,36,8,1,P.K);p(X?37:8,22,1,14,P.K);}
  p(21,11,8,5,P.W);p(22,12,4,1,P.K);p(22,14,6,1,P.G); // an old tag, still pinned on
  // the man: black coat, cut out of the pack by his own outline; no mask on the face, one hanging from the lapel
  x.save();x.translate(15,23);p(4,-1,8,1,P.K);p(3,0,10,9,P.K);p(1,9,14,14,P.K);
  p(2,11,1,9,P.G);p(3,10,2,1,P.S);p(13,12,1,8,P.G);p(8,14,1,6,P.G);p(3,19,4,1,P.G);p(9,19,4,1,P.G);p(6,10,1,3,P.S);p(9,10,1,2,P.S);
  p(4,11,1,8,c);p(11,11,1,2,c);p(2,19,1,2,P.S);p(13,19,1,2,P.S);p(4,21,3,2,P.G);p(9,21,3,2,P.G); // straps, hands, shoes
  p(10,13,3,4,P.W);p(10,14,1,1,P.K);p(12,14,1,1,P.K);
  p(5,0,6,1,P.W);p(4,1,8,2,P.W);p(4,3,1,4,P.W);p(11,3,1,4,P.W);p(5,2,6,6,P.S);p(6,8,4,1,P.G);p(5,2,3,1,P.W);
  p(6,4,1,f?1:2,f?P.G:P.K);p(9,4,1,f?1:2,f?P.G:P.K);p(5,3,2,1,P.G);p(9,3,2,1,P.G);p(9,5,1,3,P.G);p(6,7,4,1,P.G);x.restore();});
const exC={},exag=f=>{const k=run.level*2+f;return exC[k]||(exC[k]=exagArt(BM().hi,f));};
// the room: thick poured walls, a lintel, his number left in the formwork
function shopWalls(rm,x,q,cap){const Z=SHOPR,X0=Z.c0*16,X1=(Z.c1+1)*16,Y0=Z.r0*16,Y1=(Z.r1+1)*16,d=(X,Y,w,h,c,l)=>{for(let j=Y;j<Y+h;j++)for(let i=X;i<X+w;i++)if(BAYER[(j&3)*4+(i&3)]<(typeof l==='function'?l(i,j):l)){x.fillStyle=c;x.fillRect(i,j,1,1);}};
  // floor: one slab, dark towards the walls
  q(X0,Y0,X1-X0,Y1-Y0,P.D2);d(X0,Y0,X1-X0,Y1-Y0,P.D3,(i,j)=>13-Math.hypot((i-240)/150,(j-134)/72)*11);for(let c=X0+64;c<X1;c+=64)q(c,Y0,1,Y1-Y0,P.D1);q(X0,Y0+96,X1-X0,1,P.D1);
  const no=(X,Y,w,h)=>{q(X,Y,w,h,cap);};
  const cor={n:rm.doors.n,s:rm.doors.s,w:rm.doors.w,e:rm.doors.e},side=(X,w,on)=>{if(on){no(X,0,w,112);no(X,144,w,RH-144);q(X,112,w,32,P.D2);d(X,112,w,32,P.D3,5);d(X,112,w,5,P.K,9);}else no(X,0,w,RH);};
  side(0,X0,cor.w);side(X1,W-X1,cor.e);
  const cap2=(Y,h,on)=>{if(on){no(X0,Y,224-X0,h);no(256,Y,X1-256,h);q(224,Y,32,h,P.D2);d(224,Y,32,h,P.D3,5);}else no(X0,Y,X1-X0,h);};cap2(Y1,RH-Y1,cor.s);cap2(0,Y0,cor.n);
  // the face of the far wall
  for(const[a,b]of cor.n?[[X0,222],[258,X1]]:[[X0,X1]]){q(a,14,b-a,34,P.D4);q(a,14,b-a,1,P.S);d(a,15,b-a,33,P.D2,(i,j)=>(j-15)*.32+(i-X0)/(X1-X0)*4);q(a,30,b-a,1,P.D2);for(let i=X0+32;i<X1;i+=32)if(i>a&&i<b){q(i,15,1,33,P.D2);q(i-26,22,2,2,P.D1);q(i-8,22,2,2,P.D1);}q(a,47,b-a,1,P.K);}
  {const G={0:'111101101101111',1:'010110010010111',7:'111001001010010'};let X=X1-62;for(const c of'0117'){for(let i=0;i<15;i++)if(G[c][i]==='1')q(X+i%3*3,F(i/3)*3+31,3,3,P.D1);X+=13;}} // 0117
  d(X0,Y0,X1-X0,7,P.K,(i,j)=>12-(j-Y0)*2);if(cor.n){q(224,Y0,32,7,P.D2);d(224,Y0,32,7,P.D3,5);}
  // one hard edge all round, open where there is a way out
  x.fillStyle=P.G;for(const[on,X]of[[cor.w,X0-1],[cor.e,X1]]){if(on){x.fillRect(X,Y0,1,112-Y0);x.fillRect(X,144,1,Y1-144);for(const y of[111,144]){x.fillRect(X<240?16:X1,y,X<240?X0-16:464-X1,1);}}else x.fillRect(X,Y0,1,Y1-Y0);}
  if(cor.s){x.fillRect(X0-1,Y1,224-X0+1,1);x.fillRect(256,Y1,X1-255,1);x.fillRect(223,Y1,1,224-Y1);x.fillRect(256,Y1,1,224-Y1);}else x.fillRect(X0-1,Y1,X1-X0+2,1);if(cor.n){x.fillRect(222,32,1,16);x.fillRect(257,32,1,16);}}
const ki=(k,fn)=>RI[k]=mk(14,14,fn);
ki('flask',p=>{p(5,0,4,2,P.D4);p(3,2,8,11,P.G);p(3,2,2,10,P.S);p(5,6,5,4,COIN);});
ki('pass',p=>{p(1,2,12,10,P.S);p(1,2,12,2,P.G);p(3,5,4,5,P.D3);p(4,6,2,2,P.W);p(8,6,4,1,P.D4);p(8,8,3,1,P.D4);p(7,10,5,1,COIN);});
const EXA={x:240,y:142,r:36}; // his feet, and how near you must be, from any side
function shopList(list){const f=F(GS.t*1.1)%5===0&&GS.t*1.1%1<.12?1:0,hid=Math.abs(pl.x-EXA.x)<28&&pl.y<EXA.y-1&&pl.y>EXA.y-48;
  list.push([EXA.y-1,()=>{shadow(EXA.x,EXA.y-1,19);dS(hid?sieve(exag(f)):exag(f),EXA.x,EXA.y+1);}]);}
function drawCoins(){if(run.level===LAST||!run.wallet||(!coins()&&rm.type!=='shop'))return;const s=String(coins()),w=tw(s)+16;box(365-w,4,w,13,P.K,P.D4);dC(SP.coin[0],373-w,10.5);txt(s,361,7,COIN,2);}
const shopNear=()=>rm.type==='shop'&&dist(pl.x,pl.y,EXA.x,EXA.y-4)<EXA.r;
function shopTag(q){const t=q.id==='stitch'?stitchTag():MODS[q.id]&&MODS[q.id].tag;if(!t){txt(q.id==='stitch'?UP('stitch')[0].toUpperCase():ST('serv'),166,196,COIN);return;}tagMark(t,166,197,TAGS[t].c);const n=tagName(t).toUpperCase();txt(n,174,196,P.S);if(MODS[q.id])rarMark(q.id,182+tw(n),196);const h=MODS[q.id]&&!gone(q)?helps(q.id):null;if(h)synHint(h,440,196,2);}
function openShop(){const stock=shopStock();let line=shopLine(true),key='sh'+UT;const say=s=>{if(s){line=s;key='sh'+UT;}};AU.hold(true);
  const close=()=>{AU.hold(false);pop();};
  const m=new Menu(stock.map(q=>({q,s:()=>itemText(q)[0],go(){say(shopBuy(q));}})).concat([{s:()=>ST('talk'),d:()=>ST('talkD'),go(){say(shopLine(false));}},{s:()=>ST('leave'),d:()=>ST('leaveD'),go:close}]));
  push({shop:m,update(){if(inp.hit('back')){close();return;}m.update();},draw(){frame(30,18,420,234,ST('name')+' — '+ST('off'),P.S);
    box(40,40,112,96,P.D1,P.D4);dDisc(96,92,46,P.G,2,40);const s=exag(UT%4<.14?1:0);g.save();g.beginPath();g.rect(41,41,110,94);g.clip();g.drawImage(s,0,0,s.width,s.height,96-s.width,43,s.width*2,s.height*2);g.restore();
    para(typed(line,key,70),40,144,116,P.W,11);
    dC(SP.coin[0],408,38);txt(String(coins()),440,35,COIN,2);txt(ST('coins'),398,35,P.G,2);
    m.items.forEach((it,i)=>{const sel=i===m.i,y=i<5&&it.q?50+i*20:158+(i-stock.length)*14;if(!it.q){it.r=[166,y-3,136,13];if(sel){g.fillStyle=P.W;g.fillRect(166,y-3,136,13);}txt(it.s(),172,y,sel?P.K:P.S);return;}
      const q=it.q,off=gone(q),can=!off&&coins()>=q.price;it.r=[166,y,274,19];if(sel)box(166,y,274,19,P.D2,P.W);g.drawImage(off?tint(RI[q.id],P.D3):RI[q.id],169,y+1);txt(it.s(),190,y+6,off?P.D4:can?P.W:P.G);if(MODS[q.id]&&!off){const z=RARITY[MODS[q.id].rarity];for(let k=0;k<z.n;k++){g.fillStyle=z.c;g.fillRect(414-k*4,y+8,3,3);}}if(off)txt(ST('sold'),434,y+6,P.D4,2);else txt(String(q.price),434,y+6,can?COIN:P.D4,2);});
    const c=m.items[m.i];g.fillStyle=P.D4;g.fillRect(166,190,274,1);if(c.q)shopTag(c.q);para(c.q?itemText(c.q)[1]:c.d(),166,c.q?209:196,270,P.S,11);
    txt('['+KEYN().use+'] '+T('take'),40,236,P.D4);}});}
