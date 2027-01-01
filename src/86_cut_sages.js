// The Three Sages, before and after: plates like the dossier's, with the run written into them. One line each.
// The scene only lies over a game that is already in its next state: the fight sealed at the door, or the seat offered and saved. Skipping it, or closing the game under it, loses nothing.
const SAGE_CS={pre:['hall','founders','paradox','six','wear'],post:['fallen','stay','rest','seat']};
const SAGE_AGAIN={pre:['six','wear'],post:['stay','seat']}; // seen once, only what this run changes is shown again
const SAGE_T={it:{next:'AVANTI',go:'COMINCIA',back:'TORNA NELLA SALA',with:'CON TE',against:'CON LORO',hp:'INTEGRITÀ',am:'COLPI',re:'RISONANZA',su:'SOSPETTO',
  hall:['LA SALA','Tre seggi. Nessuno si alza dal 1871.'],
  founders:['I FONDATORI','Hanno passato la soglia per primi. Poi hanno scritto la regola che la vieta.'],
  paradox:['IL PARADOSSO','Da soli non sanno fare quasi più nulla. Ma ogni ordine parte da qui.'],
  six:['CHI HAI INCONTRATO',{none:'Sei arrivato fin qui senza incontrare nessuno. Loro lo sanno.',all:'Li hai lasciati vivere. Sono venuti con te.',out:'Li hai consegnati. Quello che sapevano fare, adesso, siede di là.',mix:n=>n[0]+' con te, '+n[1]+' con loro. Nessuno ha dimenticato.'}],
  wear:['COME ARRIVI',{whole:'Arrivi senza un graffio. Non lo avevano previsto.',worn:'Arrivi con quello che ti resta. Non cambieranno nulla per te.',torn:'Arrivi a pezzi. Nessuno ti curerà, nessuno ne approfitterà.',known:' Ti aspettavano da un pezzo.'}],
  fallen:['L’ULTIMO',n=>n+' teneva i poteri di tutti e tre. Non c’è più nessuno a cui passarli.'],
  stay:['CHI RESTA',{all:'Chi hai risparmiato guarda i seggi. Nessuno ne prende uno.',mix:'Chi hai risparmiato guarda i seggi. Gli altri mancano.',out:'Posti vuoti lungo la parete. Li hai svuotati tu.',none:'La parete è vuota. Nessuno ha visto.'}],
  rest:['IL RESTO',{sus:'I telefoni squillano ancora. Nessuno dà più l’ordine.',res:'La sala respira ancora. Adesso ha il tuo ritmo.',calm:'Il ronzio si è fermato. C’era da prima di te.'}],
  seat:['IL POSTO','Un posto è libero, e una porta è aperta. Puoi fermarti, o andartene.']},
 en:{next:'NEXT',go:'BEGIN',back:'BACK TO THE HALL',with:'WITH YOU',against:'WITH THEM',hp:'INTEGRITY',am:'ROUNDS',re:'RESONANCE',su:'SUSPICION',
  hall:['THE HALL','Three seats. Nobody has stood up since 1871.'],
  founders:['THE FOUNDERS','They crossed the threshold first. Then they wrote the rule that forbids it.'],
  paradox:['THE PARADOX','Alone they can do almost nothing any more. But every order starts here.'],
  six:['WHO YOU MET',{none:'You came this far without meeting anyone. They know.',all:'You let them live. They came with you.',out:'You handed them over. What they could do now sits on the other side.',mix:n=>n[0]+' with you, '+n[1]+' with them. Nobody has forgotten.'}],
  wear:['HOW YOU ARRIVE',{whole:'You arrive without a scratch. They had not planned for that.',worn:'You arrive with what you have left. They will change nothing for you.',torn:'You arrive in pieces. Nobody will heal you, nobody will take advantage.',known:' They have been expecting you.'}],
  fallen:['THE LAST ONE',n=>n+' held the powers of all three. There is nobody left to pass them to.'],
  stay:['WHO REMAINS',{all:'Those you spared look at the seats. Nobody takes one.',mix:'Those you spared look at the seats. The others are missing.',out:'Empty places along the wall. You emptied them.',none:'The wall is empty. Nobody saw.'}],
  rest:['WHAT IS LEFT',{sus:'The phones are still ringing. Nobody gives the order any more.',res:'The hall is still breathing. It has your rhythm now.',calm:'The hum has stopped. It was here before you.'}],
  seat:['THE PLACE','One place is free, and one door is open. You can stay, or leave.']}};
const sgSprite=id=>id==='hermit'?SP.hermitM:SP[id], sgIds=l=>ORDER.map(v=>BIOMES[v].boss).filter(id=>l.includes(id));
// which variant this run gets: sides from the choices, wear from what was measured at the door, the rest from the moment the last one fell
const sgSide=()=>{const s=run.sparedBossIds.length,k=run.killedBossIds.length;return s&&k?'mix':s?'all':k?'out':'none';};
const sgWear=q=>q.hp<=run.max*.4?'torn':q.hp>=run.max?'whole':'worn';
const sgRest=e=>e.sus>=60?'sus':e.res>=.3?'res':'calm';
function sgLine(c,k){const q=SAGE_T[OPT.lang][k],v=q[1];if(typeof v==='string')return v;
  if(k==='fallen')return v(T('sages').names[c.last.i]);if(k==='six'){const x=v[sgSide()];return typeof x==='string'?x:x([run.sparedBossIds.length,run.killedBossIds.length]);}
  if(k==='wear')return v[sgWear(c.at)]+(c.at.suspicion>=60?v.known:'');return v[k==='stay'?sgSide():sgRest(c.last)];}
function startSages(kind,brief){const key='sages'+(kind==='pre'?'Pre':'Post'),full=CS.pv?!brief:!csHas(key);csSeen(key);
  GS.cs={id:'sages',kind,list:(full?SAGE_CS:SAGE_AGAIN)[kind],i:0,pt:0,t:0,n:0,hk:null,ht:0,banner:GS.banner,at:run.preBossAttritionSnapshot||readAttrition(),last:SG.end||{i:2,res:0,sus:run.sus}};
  GS.banner=null;pl.moving=false;AU.hold(true);AU.droneTo(kind==='pre'?.03:0,90);sgCue(GS.cs);}
function sgCue(c){const k=c.list[c.i],r=k==='rest'?sgRest(c.last):'';AU.breath(c.i%2===0,2);
  const s={hall:'hum',founders:'door',paradox:'stamp',six:run.sparedBossIds.length?'ally':'dull',wear:'step',fallen:'absorb',stay:run.sparedBossIds.length?'bell':'dull',seat:'open'}[k]||{sus:'alarm',res:'pulse',calm:'halt'}[r];if(s)AU.play(s);}
const sgHold=2.2,sgTime=s=>sgHold+s.length/21; // seconds a plate stays by itself
function updateSagesCS(dt){const c=GS.cs;c.t+=dt;c.pt+=dt;updateFx(dt);const s=sgLine(c,c.list[c.i]),n=Math.min(s.length,F(c.pt*75));if(n>c.n&&n<s.length&&n%3===0)AU.play('type');c.n=Math.max(c.n,n);
  // one press completes the line or turns the plate, kept down it skips the scene. Only keys pressed here count, never fire: whoever comes in shooting must not turn pages
  const ks=[...new Set([...BIND.ok,...BIND.use])];if(!c.hk&&c.t>.6)c.hk=ks.find(k=>inp.h[k])||null;const fresh=c.hk&&inp.h[c.hk];
  if(c.hk&&inp.k[c.hk]||fresh){c.ht+=dt;if(c.ht>=.45){AU.play('ok');endSages();return;}}else{c.hk=null;c.ht=0;}
  if(fresh){if(c.n<s.length)c.n=s.length;else return sgNext(c);}
  if(c.pt>sgTime(s))sgNext(c);}
function sgNext(c){if(c.i>=c.list.length-1)return endSages();c.i++;c.pt=0;c.n=0;sgCue(c);}
function endSages(){const c=GS.cs;if(!c)return;AU.hold(false);AU.hush(false);AU.rain(0);Object.assign(BR,{t:0,i:0,peak:false,start:false});if(CS.pv){endPreview();return;}
  GS.cs=null;GS.stop=0;GS.trans={t:0,k:null,d:.3,half:true};
  if(c.kind==='pre'){SG.t=0;GS.banner=c.banner;if(GS.banner)GS.banner.t=0;pl.inv=Math.max(pl.inv,.8);AU.play('gavel');} // the seal starts counting now, with all three seated
  else if(!GS.thr)startThrone(true);} // never needed: the seat is offered before the scene

// ---- Plates ----------------------------------------------------------------------------------
const sgEase=q=>{q=clamp(q,0,1);return q*q*(3-2*q);};
// the real hall through the plate, one pixel to one pixel
function sgHall(vx,vy){const B=BM();vx=R(clamp(vx,0,AW-PW));vy=R(clamp(vy,0,AH-PH));g.save();g.translate(PX-vx,PY-vy);g.drawImage(GS.bg,0,0);
  const l=bosses.filter(b=>!b.dead&&!b.gone),list=covers.map(o=>[o.r*16+14,()=>drawCover(o,B)]);l.forEach((b,i)=>{const n=l[(i+1)%l.length];pxLine(b.x,b.y,n.x,n.y,B.lo,2,2,-GS.t*16);});
  for(const b of l)list.push([b.y+4,()=>{dDisc(b.x,b.y+6,24,P.K,8,6);dS(SP.founders[b.i][F(GS.t/2+b.i)%2],b.x,b.y+6);}]);
  list.push([pl.y,()=>csAgent(R(pl.x),R(pl.y),false)]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());g.restore();}
function sgBack(k){g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);for(let i=0;i<k;i++){const m=i*22;box(PX+m,PY+m*.6,PW-m*2,PH-m*.6,i%2?P.D1:P.D2,P.D3);}} // nested frames: the same hall, drawn as an office would
function sgBar(x,y,s,q,c,red){txt(s,x,y,P.G);box(x,y+10,112,7,P.K,P.D4);const n=R(clamp(q,0,1)*108);if(n){g.fillStyle=red?'#C53030':c;g.fillRect(x+2,y+12,n,3);}}
const sgFades={};
function sgFade(i,k){k=F(k*17);const id=i+'.'+k;if(!k)return SP.founders[i][0];if(sgFades[id])return sgFades[id];const s=SP.founders[i][0],o=newC(s.width,s.height),x=o.getContext('2d');x.drawImage(s,0,0);for(let j=0;j<o.height;j++)for(let q=0;q<o.width;q++)if(BAYER[(j&3)*4+(q&3)]+j/o.height*9<k*1.5)x.clearRect(q,j,1,1);return sgFades[id]=o;}
const SAGE_PLATES={
 hall(c,t){const q=sgEase(t/sgTime(sgLine(c,'hall')));sgHall(lerp(0,AW-PW,q),lerp(40,AH-PH-90,Math.sin(q*Math.PI)*.5+.25));},
 founders(c,t){const b=PY+PH,k=sgEase((t-.4)/2.6),w=R(34*(1-k))+1;sgBack(4); // the door they came through closes behind them
  g.fillStyle=P.K;g.fillRect(200,PY+10,80,112);g.fillStyle=P.W;g.fillRect(240-w,PY+10,w*2,112);dRect(240-w-12,PY+10,12,112,P.W,5*(1-k)+1);dRect(240+w,PY+10,12,112,P.W,5*(1-k)+1);
  for(const[i,x,y]of[[1,112,b-16],[2,368,b-16],[0,240,b-6]]){const h=i?14:22;g.fillStyle=P.D3;g.fillRect(x-52,y-6,104,h+20);g.fillStyle=P.G;g.fillRect(x-52,y-6,104,1);dDisc(x,y-8,44,P.K,9,10);big(SP.founders[i][0],x,y-4,2);}
  const d=String(1871+R(sgEase(t/3.4)*155));box(PX+PW-62,PY+8,54,17,P.K,P.G);txt(d,PX+PW-35,PY+13,P.S,1);},
 paradox(c,t){const b=PY+PH,B=BM(),beat=F(t*2.2),n=F(t*14); // nothing moves above; below, everyone moves at once
  g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);g.fillStyle=P.K;g.fillRect(PX,PY,PW,58);g.fillStyle=P.G;g.fillRect(PX,PY+58,PW,1);
  for(let i=0;i<3;i++){const x=132+i*108;pxRing(x,PY+34,26-(t*5+i*7)%16,B.lo,3,9);dS(SP.founders[i][0],x,PY+52);
   for(let j=0;j<4;j++){const X=x-54+j*36;pxLine(x,PY+59,X,PY+84,j%2?P.D4:P.G,2,3,-t*22);g.fillStyle=P.W;const u=(n+j*5+i*3)%24;if(u<8)g.fillRect(R(lerp(x,X,u/8))-2,R(lerp(PY+59,PY+84,u/8)),5,3);}}
  for(let r=0;r<3;r++)for(let i=0;i<16;i++){const x=PX+14+i*27+(r%2)*6,y=PY+104+r*28,s=humC[r===1?'clerk':'guard'][0][beat%4];dS(r===2?tint(s,P.K):r===1?s:tint(s,P.D4),x,y+4);if(r===1&&beat%4===1){g.fillStyle='#C53030';g.fillRect(x+6,y-10,4,2);}}
  dRect(PX,b-12,PW,12,P.K,8);},
 six(c,t){const b=PY+PH,I=[sgIds(run.sparedBossIds),sgIds(run.killedBossIds)],on=i=>t>.5+i*.28;g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);g.fillStyle=P.K;g.fillRect(240,PY,PX+PW-240,PH);dRect(240,PY,PX+PW-240,PH,P.D2,6);g.fillStyle=P.G;g.fillRect(240,PY,1,PH);
  const A=humC.agent[2][0];for(const[ox,oy]of[[-1,0],[1,0],[0,-1]])big(tint(A,P.G),66+ox,b+18+oy,3);big(A,66,b+18,3);
  I[0].forEach((id,i)=>{if(!on(i))return;const wide=I[0].length>6,x=wide?104+(i%4)*36:122+(i%3)*42,y=PY+74+F(i/(wide?4:3))*66;dDisc(x,y-2,20,P.W,5,8);pxRing(x,y-2,20,P.W,2,8);dS(sgSprite(id)[F(t/2)%2],x,y);});
  for(let i=0;i<3;i++){const x=290+i*56;dDisc(x,PY+60,24,P.K,10,8);dS(SP.founders[i][0],x,PY+62);}
  I[1].forEach((id,i)=>{if(!on(I[0].length+i))return;const x=265+i*(I[1].length>6?29:34),y=b-14,X=290+(i%3)*56,C=BIOMES[SITTER[id]].hi,s=sgSprite(id)[0];pxLine(x,y-34,X,PY+64,C,2,3,-t*20);for(const[ox,oy]of[[-1,0],[1,0],[0,-1]])g.drawImage(tint(s,C),R(x-s.width/2)+ox,y-s.height+oy);dS(tint(s,P.K),x,y);});
  const W1=SAGE_T[OPT.lang];if(I[0].length)txt(W1.with,232,PY+6,P.W,2);if(I[1].length)txt(W1.against,PX+PW-8,PY+6,BM().hi,2);},
 wear(c,t){const b=PY+PH,q=c.at,T1=SAGE_T[OPT.lang],k=clamp((t-.3)/.9,0,1),w=sgWear(q),A=humC.agent[2][0];sgBack(5); // three small figures at the end of a long room, and your back
  g.fillStyle=P.W;g.fillRect(206,PY+54,68,40);for(let i=0;i<b-PY-94;i++){const m=34+i*1.3;dRect(240-m,PY+94+i,m*2,1,P.W,7-i*.09);}for(let i=0;i<3;i++)g.drawImage(tint(SP.founders[i][0],P.K),220+i*20-F(SP.founders[i][0].width/2),PY+93-SP.founders[i][0].height+(i===1?3:0));
  const j=w==='torn'&&F(t*9)%5===0?1:0;for(const[ox,oy]of[[-1,0],[1,0],[0,-1]])big(tint(A,P.G),240+ox+j,b+34+oy,5);big(A,240+j,b+34,5);
  if(w!=='whole')for(let i=0;i<(w==='torn'?9:4);i++){const h=hash('wr'+i);g.fillStyle=i%3?P.K:'#C53030';g.fillRect(222+h%34+j,b-52+(h>>8)%44,4+(h>>4)%5,2);}
  for(const X of[PX+5,PX+PW-128])box(X,PY+5,123,X<200?62:90,P.D1,P.D3);const x=PX+10;txt(T1.hp,x,PY+12,P.G);for(let i=0;i<run.max;i++)box(x+i*Math.min(9,F(112/run.max)),PY+23,7,9,i<R(q.hp*k)?(w==='torn'?'#C53030':P.W):P.K,P.D4);
  txt(T1.am,x,PY+44,P.G);for(let i=0;i<magSize();i++)box(x+i*Math.min(7,F(112/magSize())),PY+55,5,7,i<R(q.ammo*k)?P.S:P.K,P.D4);
  const X=PX+PW-122;sgBar(X,PY+12,T1.re,q.resonance/RM()*k,P.S,q.resonance>=RT[0]*RM());sgBar(X,PY+42,T1.su,q.suspicion/100*k,P.S,q.suspicion>=60);q.powers.forEach((p,i)=>{if(t>1+i*.15){box(X+i*19,PY+72,18,18,P.K,P.D4);g.drawImage(RI[p.id],X+1+i*19,PY+73);}});},
 fallen(c,t){const b=PY+PH,i=c.last.i,s=SP.founders[i][0],k=clamp((t-1)/3,0,1),K=SAGE_POW;sgBack(4);
  for(const m of[-1,1]){const x=240+m*132;g.fillStyle=P.D3;g.fillRect(x-40,b-26,80,40);g.fillStyle=P.G;g.fillRect(x-40,b-26,80,1);dDisc(x,b-28,26,P.K,9,6);box(x-22,b-70,44,42,null,P.D4);} // two seats already empty
  g.fillStyle=P.D3;g.fillRect(180,b-18,120,30);g.fillStyle=P.S;g.fillRect(180,b-18,120,1);dDisc(240,b-20,54,P.K,9,10);
  if(k<1)big(sgFade(i,k),240,b-18,3);
  K.forEach((p,j)=>{const a=t*.7+j*TAU/3,r=24+sgEase((t-1)/3)*70,x=R(240+Math.cos(a)*r*1.5),y=R(PY+70+Math.sin(a)*r*.55),out=t>4&&F(t*12+j)%2;if(out)return;box(x-8,y-8,17,17,P.K,BM().hi);g.save();g.translate(x-5,y-5);g.scale(2,2);powMark(p,0,0,BM().hi);g.restore();});},
 stay(c,t){const b=PY+PH,S=run.sparedBossIds,K=run.killedBossIds;g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);g.fillStyle=P.D2;g.fillRect(PX,b-40,PW,40);g.fillStyle=P.G;g.fillRect(PX,b-40,PW,1); // one place each along a wall
  ORDER.filter(v=>v!==LAST).forEach((v,i)=>{const id=BIOMES[v].boss,x=PX+37+i*F((PW-20)/MAINS),s=S.includes(id),k=K.includes(id),q=clamp((t-.4-i*.22)/.5,0,1),C=BIOMES[v].hi;box(x-29,PY+20,58,104,s?P.D3:P.K,s?P.W:P.D4);
   if(s){dRect(x-28,PY+21,56,102,C,5*q);dDisc(x,b-30,30,P.W,6*q,8);big(sgSprite(id)[F(t/2+i)%2],x,b-24,2);}
   else if(k){const m=sgSprite(id)[0];dDisc(x,b-30,26,P.K,8,7);if(q<1)big(tint(m,P.D4),x,b-24,2);else for(let j=0;j<5;j++){g.fillStyle=P.D4;g.fillRect(x-14+j*6,b-32-(j%2),4,1);}}});
  dRect(PX,PY,PW,18,P.K,9);},
 rest(c,t){const b=PY+PH,v=sgRest(c.last),B=BM();g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);
  if(v==='sus')for(let r=0;r<4;r++)for(let i=0;i<9;i++){const x=PX+10+i*47,y=PY+12+r*39,on=(hash('ph'+r+'.'+i)+F(t*5))%5<2,j=on&&F(t*24)%2;box(x,y,36,28,P.D2,P.D4);g.fillStyle=P.K;g.fillRect(x+5+j,y+5,26,6);g.fillRect(x+4+j,y+8,7,5);g.fillRect(x+25+j,y+8,7,5);g.fillStyle=P.G;g.fillRect(x+5+j,y+5,26,1);for(let q=0;q<6;q++){g.fillStyle=P.D4;g.fillRect(x+13+q%3*4,y+15+(q>2?4:0),2,2);}g.fillStyle=on?'#C53030':P.D4;g.fillRect(x+30,y+22,3,3);} // every line in the building
  else if(v==='res'){const q=.5-.5*Math.cos(t*TAU/4);for(let i=6;i>0;i--)dDisc(240,b-44,i*30+q*22,i%2?B.lo:B.lo2,2+(6-i)*1.4,i*16+q*12);for(let i=0;i<3;i++){const r=((t*18+i*42)%126)+18;pxRing(240,b-44,r,P.W,2,r*.55);}big(humC.agent[0][4]||humC.agent[0][0],240,b-22,2);}
  else{const y=PY+82,k=sgEase((t-.8)/2.4);g.fillStyle=P.D3;for(let x=PX;x<PX+PW;x+=24)g.fillRect(x,PY,1,PH);for(let j=0;j<7;j++)g.fillRect(PX,PY+10+j*24,PW,1);let o=y;for(let x=0;x<PW;x++){const e=x/PW>1-k?0:1,Y=R(y+e*(Math.sin(x*.42)*22+Math.sin(x*.13+1)*14));g.fillStyle=e?B.hi:P.W;g.fillRect(PX+x,Math.min(o,Y),1,Math.max(1,Math.abs(Y-o)));o=Y;}}}, // the hum, drawn, going flat
 seat(c,t){const D=DOOR[rm.way]||DOOR.n,q=t/sgTime(sgLine(c,'seat')),u=sgEase((q-.12)/.4),v=sgEase((q-.55)/.35),mx=lerp(lerp(D.x,AW/2,u),pl.x,v),my=lerp(lerp(D.y,AH/2,u),pl.y-8,v),vx=R(clamp(mx-PW/2,0,AW-PW)),vy=R(clamp(my-PH/2,0,AH-PH)),X=PX+D.x-vx,Y=PY+D.y-vy;sgHall(vx,vy);for(let i=0;i<46;i++){const w=17+i*.8,l=11-i*.24;if(D.dx)dRect(X-D.dx*i,Y-w,1,w*2,P.W,l);else dRect(X-w,Y-D.dy*i,w*2,1,P.W,l);}} // from the open door, across the empty middle, to you
};
function drawSagesCS(){const c=GS.cs,k=c.list[c.i],L1=SAGE_T[OPT.lang],q=L1[k],s=sgLine(c,k),K=KEYN(),last=c.i===c.list.length-1;g.setTransform(1,0,0,1,0,0);g.fillStyle=P.K;g.fillRect(0,0,W,H);
  g.save();g.beginPath();g.rect(PX,PY,PW,PH);g.clip();SAGE_PLATES[k](c,c.pt);if(c.pt<.45)dRect(PX,PY,PW,PH,P.K,16*(1-c.pt/.45));g.restore();box(PX-1,PY-1,PW+2,PH+2,null,P.S);
  g.fillStyle=P.W;g.fillRect(PX-1,190,30,30);txt(String(c.i+1),PX+14,197,P.K,1,2);txt(q[0],64,191,P.W);para(s.slice(0,c.n),64,206,390,P.S,12);
  c.list.forEach((_,n)=>box(PX+n*10,250,6,6,n===c.i?P.W:P.K,n===c.i?null:P.D4));
  const a='['+K.use+'] '+(!last?L1.next:c.kind==='pre'?L1.go:L1.back),h=T('skip'),wa=tw(a),wh=tw(h);txt(a,456,250,P.W,2);txt(h,456-wa-24,250,c.ht>.12?P.W:P.G,2);if(c.ht>.12){g.fillStyle=P.W;g.fillRect(456-wa-24-wh,260,R(wh*Math.min(1,c.ht/.45)),2);}
  if(GS.trans){const t=GS.trans,z=t.half?1-t.t/t.d:t.t/t.d;dRect(0,0,W,H,P.K,z*18);}}
