// Opening briefing: six plates with a caption underneath. Plays by itself once, after the click on the start page and before the menu, then waits behind the DOSSIER entry.
// META.seenIntroBriefing: already played. META.introKnown: highest variant read. META.trace {sus,mark}: the furthest any past run went.
// run.introVariant: 0 standard, 1 a note in the margin, 2 one sentence and one detail replaced.
const IN={it:{btn:'DOSSIER · BRIEFING',upd:'DOSSIER · AGGIORNATO',btnS:'DOSSIER',updS:'DOSSIER ■',next:'AVANTI',skip:'SALTA',end:'CHIUDI',
  p:[{t:'LA REGOLA',a:'Chi medita immobile abbastanza a lungo arriva alla soglia dell’immortalità.',b:'Per questo è vietato.',c:'Qualcuno l’ha già passata, e ha chiuso la porta.',n:'chiedere chi l’ha scritta',s:'ACCESSO RISERVATO'},
     {t:'LA RISONANZA',a:'Più resta fermo, più la risonanza sale: piega ciò che ha intorno',b:'e lo rende visibile agli Immortali.',c:'e avvisa gli Immortali. L’indirizzo te lo danno loro.',n:'visibile a chi, di preciso?',s:'GIÀ SEGNALATO'},
     {t:'IL LUOGO',a:'Dopo qualche settimana il luogo respira con lui: bosco, caserma o ufficio.',b:'Chi ci vive smette di muoversi.',c:'Nessuno lì dentro ha mai chiesto aiuto.',n:'nessuno ha chiesto aiuto',s:'TESTIMONI: 0'},
     {t:'LA BONIFICA',a:'Dove il respiro si ferma, l’Organizzazione arriva e copre tutto.',b:'Cemento, un timbro, una pratica chiusa.',c:'Il cemento era già stato ordinato prima di te.',n:'ordinato il giorno prima',s:'PRATICA CHIUSA'},
     {t:'L’ORGANIZZAZIONE',a:'Assegna i bersagli, conta i giorni, archivia i nomi. Gli ordini scendono dall’ultimo piano.',b:'Nessuno ci è mai salito.',c:'Lassù nessuno si muove dal 1871.',n:'stessa firma dal 1871',s:'TRE SEGGI'},
     {t:'IL TUO RUOLO',a:'Fai parte della squadra di eliminazione.',b:'Trova il bersaglio e interrompi il ciclo prima del collasso.',c:'Trova il bersaglio e interrompi il ciclo prima che chieda un posto.',n:'il collasso di chi?',s:'POSTI ESAURITI'}]},
 en:{btn:'DOSSIER · BRIEFING',upd:'DOSSIER · UPDATED',btnS:'DOSSIER',updS:'DOSSIER ■',next:'NEXT',skip:'SKIP',end:'CLOSE',
  p:[{t:'THE RULE',a:'Anyone who meditates motionless for long enough reaches the threshold of immortality.',b:'That is why it is forbidden.',c:'Someone has already crossed it, and shut the door.',n:'ask who wrote it',s:'RESTRICTED ACCESS'},
     {t:'THE RESONANCE',a:'The longer they stay still, the higher the resonance: it bends what is around them',b:'and makes them visible to the Immortals.',c:'and alerts the Immortals. They send you the address.',n:'visible to whom, exactly?',s:'ALREADY REPORTED'},
     {t:'THE PLACE',a:'After a few weeks the place breathes with them: a wood, a barracks, an office.',b:'Whoever lives there stops moving.',c:'Nobody in there ever asked for help.',n:'nobody asked for help',s:'WITNESSES: 0'},
     {t:'THE CLEARANCE',a:'Where the breath stops, the Organization arrives and covers everything.',b:'Concrete, a stamp, a closed file.',c:'The concrete had been ordered before you came.',n:'ordered the day before',s:'FILE CLOSED'},
     {t:'THE ORGANIZATION',a:'It assigns targets, counts days, files names. Orders come down from the top floor.',b:'Nobody has ever been up there.',c:'Up there, nobody has moved since 1871.',n:'same signature since 1871',s:'THREE SEATS'},
     {t:'YOUR ROLE',a:'You belong to the elimination squad.',b:'Find the target and break the cycle before the collapse.',c:'Find the target and break the cycle before they ask for a seat.',n:'whose collapse?',s:'NO SEATS LEFT'}]}};
const INT=k=>IN[OPT.lang][k];
const introText=(i,v)=>{const q=INT('p')[i];return q.a+' '+(v>1?q.c:q.b);};
function introLevel(){const f=META.files.length,t=META.trace||{sus:0,mark:0};return f>=8||t.sus>=75||t.mark>=2||META.ends.length?2:f>=3||t.sus>=40||t.mark>=1?1:0;}
function introTrace(){const t=META.trace||{sus:0,mark:0};META.trace={sus:Math.max(t.sus,F(run.sus)),mark:Math.max(t.mark,(run.leaf?1:0)+(run.shell?1:0)+(run.sheet?1:0)+(run.rime?1:0)+(run.dune?1:0)+(run.tide?1:0)+(run.ribbon?1:0))};}
const introNew=()=>!!META.seenIntroBriefing&&introLevel()>(META.introKnown||0);
const introLabel=short=>INT(introNew()?(short?'updS':'upd'):(short?'btnS':'btn'));
function beginRun(){resuming=false;panels=[];push(agentSelect());} // the run is only created once an agent is confirmed
// the click on the start page: the story the first time, then the menu
function leaveStart(){booted=true;inp.clear();toTitle();if(!META.seenIntroBriefing)openIntro(introLevel());}

SP.sitter=seated({robe:P.D4,hi:P.G,dk:P.D2,skin:P.S,skinS:P.G,extra:(p,y)=>{p(12,1+y,12,3,P.D3);p(12,3+y,2,4,P.D3);p(13,1+y,5,1,P.D4);}});
const big=(s,x,y,k)=>g.drawImage(s,0,0,s.width,s.height,R(x-s.width*k/2),R(y-s.height*k),s.width*k,s.height*k);
const PX=24,PY=18,PW=432,PH=164; // the plate
// each plate gets t (seconds on screen) and v (variant)
const PLATES=[
 (t,v)=>{const cx=240,b=PY+PH,k=1-Math.pow(1-Math.min(1,t/3),3),gap=v>1?3:6+R(k*26); // a threshold opens behind someone who does not move
  for(let i=5;i>=0;i--){const w=60+i*30,h=96+i*13;g.fillStyle=[P.D3,P.D2,P.D1][i>>1];g.fillRect(cx-w,b-h,w*2,h);g.fillStyle=i<2?P.G:P.D4;g.fillRect(cx-w,b-h,w*2,1);g.fillRect(cx-w,b-h,1,h);g.fillRect(cx+w-1,b-h,1,h);}
  g.fillStyle=P.K;g.fillRect(cx-46,b-88,92,88);g.fillStyle=P.W;g.fillRect(cx-gap,b-88,gap*2,88);dRect(cx-gap-10,b-88,10,88,P.W,5);dRect(cx+gap,b-88,10,88,P.W,5);
  for(let y=0;y<14;y++){const w=gap+y*7;dRect(cx-w,b-14+y,w*2,1,P.W,9-y*.5);}
  const n=Math.min(64,F(t*22)); // days, scratched on both sides
  for(let i=0;i<n;i++){const s=i%2,j=i>>1,c=j%16,X=(s?356:44)+(c%8)*9,Y=40+F(c/8)*24+F(j/16)*52;if(c%8===7)pxLine(X-60,Y+13,X-4,Y+3,P.G);else{g.fillStyle=P.G;g.fillRect(X,Y,1,15);}}
  dDisc(cx,b-4,58,P.K,10,8);big(SP.sitter[Math.sin(t*TAU/4)>0?1:0],cx,b-2,2);},
 (t,v)=>{const cx=240,cy=PY+116,b=PY+PH,br=Math.sin(t*TAU/4)*.5+.5,B=BIOMES[0],k=Math.min(1,t/4),eye=v>1?'#E2C799':P.W; // the wood leans in, and something looks back
  g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);for(let i=7;i>0;i--)dDisc(cx,cy,i*24+br*8,i%2?B.lo:B.lo2,2+(7-i)*1.1,i*17+br*6);
  for(let i=0;i<14;i++){const s=i%2?1:-1,d=1+(i>>1),x0=cx+s*(44+d*24),w=d%3===0?9:6,m=(1-d/9)*46*k;
    for(let y=PY;y<b-8;y+=2){const q=(y-PY)/(PH-8),X=R(x0-s*Math.sin(q*Math.PI*.9)*m*(.85+br*.15)+(k>.6&&(y>>2)%7===F(t*3)%7?s:0));g.fillStyle=P.K;g.fillRect(X-w/2-1,y,w+2,2);g.fillStyle='#4A4244';g.fillRect(X-w/2,y,w,2);g.fillStyle='#6A5F5A';g.fillRect(X-w/2,y,2,2);}}
  dRect(PX,b-22,PW,22,P.K,9);for(let i=0;i<4;i++)pxRing(cx,cy+8,((t*16+i*34)%136)+20,i%2?P.S:B.hi,3,(((t*16+i*34)%136)+20)*.62);
  const o=t<1.2?0:t<1.4?1:F(t*1.3)%6===0&&t*1.3%1<.14?1:2;[[240,1,0],[130,0,.5],[350,0,.9]].forEach(([x,m,d])=>{if(t>1.2+d||m){const s=SP.gaze[t>1.2+d?o:0],e=v>1?tint(s.eye||(s.eye=eyeMask(s)),eye):s;g.drawImage(s,x-F(s.width/2),PY+(m?6:20));if(v>1)g.drawImage(e,x-F(s.width/2),PY+(m?6:20));}});
  dDisc(cx,b-5,34,P.K,11,6);big(SP.sitter[br>.5?1:0],cx,b-3,2);},
 (t,v)=>{const cx=240,b=PY+PH,br=Math.sin(t*TAU/4)*.5+.5,op=Math.min(1,t/2.4); // one room, three places; everything in it leans with the breath, except whoever lives there
  for(let k=0;k<3;k++){const B=BIOMES[[0,1,2][k]],x0=PX+k*144,w=144,mx=x0+72,q=clamp(op*3-k,0,1);if(q<=0){g.fillStyle=P.K;g.fillRect(x0,PY,w,PH);continue;}
   g.fillStyle=P.D1;g.fillRect(x0,PY,w,PH);dRect(x0,PY,w,PH,B.lo2,5+br*4);dDisc(mx,b-46,40+br*16,B.lo,7,34+br*12);
   for(let i=0;i<5;i++){const s=i-2,lean=s*(4+br*5);if(!s)continue;if(k===0)for(let y=PY;y<b-20;y+=2){const u=(y-PY)/(PH-20),X=R(mx+s*27-lean*Math.sin(u*Math.PI));g.fillStyle='#4A4244';g.fillRect(X-4,y,8,2);g.fillStyle='#6A5F5A';g.fillRect(X-4,y,2,2);}
    else if(k===1){const X=R(mx+s*26-lean*.5),y=R(PY+58-br*5+Math.abs(s)*8);g.fillStyle=P.K;g.fillRect(X-13,y-1,27,5);g.fillStyle=P.S;g.fillRect(X-12,y,s<0?21:25,2);g.fillStyle=P.G;g.fillRect(X-12+(s<0?0:17),y,8,4);}
    else{const X=R(mx+s*27),y=b-34-(Math.abs(s)-1)*16;g.fillStyle=P.D3;g.fillRect(X-10,y,21,14);g.fillStyle=P.D4;g.fillRect(X-10,y,21,1);g.fillStyle=B.hi;g.fillRect(X-5,y-10,11,8);g.fillStyle=br>.5?P.W:B.lo;g.fillRect(X-4,y-9,9,6);}}
   dRect(x0,b-20,w,20,P.K,8);const y=b-6,d=k&&humC[k===1?'guard':'clerk'];if(!k)for(const s of[-1,1]){const q=SP.stag[0];g.save();g.translate(R(mx+s*42),y-R(q.height*1.5));g.scale(-s,1);g.drawImage(v>1?tint(q,P.K):q,-R(q.width*.75),0,R(q.width*1.5),R(q.height*1.5));g.restore();}
   big(SP.sitter[br>.5?1:0],mx,b-20,1);if(d)for(const s of[-1,1])big(v>1?tint(d[0][0],P.K):d[0][0],mx+s*38,y,2);
   if(q<1)dRect(x0,PY,w,PH,P.K,16*(1-q));if(k){g.fillStyle=P.K;g.fillRect(x0-2,PY,4,PH);g.fillStyle=P.G;g.fillRect(x0,PY,1,PH);}}},
 (t,v)=>{const cx=240,b=PY+PH,k=clamp((t-.7)/1.5,0,1),y=R(PY-70+(1-Math.pow(1-k,3))*132),hit=k>=1; // the slab comes down where someone was sitting
  g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);for(let i=0;i<9;i++){g.fillStyle=i%2?P.D2:P.D1;g.fillRect(PX+i*48,PY,48,PH-26);}
  g.fillStyle=P.D3;g.fillRect(PX,b-26,PW,26);g.fillStyle=P.D4;g.fillRect(PX,b-26,PW,1);for(let i=0;i<12;i++)g.fillRect(PX+i*40+(i%2)*9,b-14+(i%3)*4,18,1);
  if(!hit){dDisc(cx,b-28,54,BIOMES[0].lo,6,20);big(SP.sitter[0],cx,b-24,2);}
  const sx=cx-92,sh=88;for(const x of[sx+16,sx+168]){g.fillStyle=P.G;for(let q=PY;q<y;q+=5)g.fillRect(x-1,q,2,3);}
  g.fillStyle=P.K;g.fillRect(sx-2,y-2,188,sh+4);g.fillStyle=P.S;g.fillRect(sx,y,184,sh);g.fillStyle=P.W;g.fillRect(sx,y,184,2);g.fillStyle=P.G;g.fillRect(sx,y+sh-5,184,5);dRect(sx+120,y+2,64,sh-7,P.G,6);
  for(const[X,Y]of[[8,8],[172,8],[8,72],[172,72]]){g.fillStyle=P.D4;g.fillRect(sx+X,y+Y,4,4);}
  for(const s of[-1,1])for(let j=0;j<2;j++)big(tint(humC.agent[2][0],P.K),cx+s*(134+j*46),b+10+j*8,3);
  if(hit){const q=t-2.2,m=clamp(1-q/.7,0,1);if(m>0)for(let i=0;i<16;i++)dDisc(cx+(i-7.5)*15*(1+(1-m)*.3),b-22-(i%3)*5*(1-m),9*(1-m)+4,P.S,9*m);
   if(q>.5){const w=tw('N. 40 112')+18;box(cx-w/2,y+30,w,20,null,'#C53030');box(cx-w/2+2,y+32,w-4,16,null,'#C53030');txt('N. 40 112',cx,y+37,'#C53030',1);}}},
 (t,v)=>{const cx=240,b=PY+PH; // a wall of drawers, a lift that only comes down, and a light on the last floor
  g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);const n=F(t*9);
  for(let r=0;r<8;r++)for(let c=0;c<14;c++){const x=PX+8+c*30,y=PY+50+r*15;if(Math.abs(x+13-cx)<34)continue;const o=(c*7+r*13)%31===n%31;g.fillStyle=o?P.S:P.D2;g.fillRect(x,y,27,12);g.fillStyle=o?P.W:P.D3;g.fillRect(x,y,27,1);g.fillStyle=o?P.K:P.D4;g.fillRect(x+9,y+5,9,2);}
  g.fillStyle=P.K;g.fillRect(cx-30,PY,60,PH);g.fillStyle=P.D4;g.fillRect(cx-30,PY,1,PH);g.fillRect(cx+29,PY,1,PH);for(let y=PY+50;y<b;y+=15){g.fillStyle=P.D2;g.fillRect(cx-29,y,58,1);}
  const top=v>1?'#E2C799':P.W;g.fillStyle=P.K;g.fillRect(PX,PY,PW,44);g.fillStyle=top;g.fillRect(cx-72,PY+5,144,34);dRect(cx-114,PY+5,42,34,top,5);dRect(cx+72,PY+5,42,34,top,5);
  const s=tint(SP.sitter[0],P.K);for(const x of v>1?[-46,0,46]:[0])g.drawImage(s,cx+x-F(s.width/2),PY+39-s.height); // one shadow, or three
  for(let i=0;i<3;i++){const y=PY+45+((t*26+i*52)%156);if(y<b-16){g.fillStyle=P.W;g.fillRect(cx-9,R(y),18,13);g.fillStyle=P.G;g.fillRect(cx-6,R(y)+3,12,1);g.fillRect(cx-6,R(y)+6,8,1);g.fillStyle='#C53030';g.fillRect(cx+2,R(y)+9,5,2);}}
  const a=humC.agent[2][0];for(const[ox,oy]of[[-1,0],[1,0],[0,-1]])big(tint(a,P.G),cx+ox,b+18+oy,3);big(a,cx,b+18,3);},
 (t,v)=>{const cx=240,b=PY+PH,hy=PY+62,B=P; // the squad, seen from behind, and one lit doorway
  g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);for(let i=0;i<8;i++){const w=216-i*22,h0=R(62*(1-i/9)),h1=R(102*(1-i/9));g.fillStyle=i%2?P.D1:P.D2;g.fillRect(cx-w,hy-h0,w*2,h0+h1);g.fillStyle=P.D3;g.fillRect(cx-w,hy-h0,1,h0+h1);g.fillRect(cx+w-1,hy-h0,1,h0+h1);g.fillRect(cx-w,hy-h0,w*2,1);}
  const f=t%5<.12?P.G:P.W;g.fillStyle=f;g.fillRect(cx-34,hy-34,68,66);const s=tint(SP.sitter[Math.sin(t*TAU/4)>0?1:0],P.K);g.drawImage(s,cx-19,hy-3);
  for(let i=0;i<b-hy-32;i++){const w=34+i*1.5;dRect(cx-w,hy+32+i,w*2,1,f,8-i*.09);}
  const a=humC.agent[2][0],wk=Math.max(0,1-t/1.2),y0=R(wk*wk*20);for(const[x,d]of[[88,8],[338,10],[402,2]])big(tint(a,P.K),x,b+22+d+y0,4);
  for(const[ox,oy]of[[-1,0],[1,0],[0,-1]])big(tint(a,P.G),172+ox,b+26+y0+oy,5);big(a,172,b+26+y0,5);}
];
// only the white of the eye, so the variant can recolour it
function eyeMask(s){const c=newC(s.width,s.height),x=c.getContext('2d');x.drawImage(s,0,0);const d=x.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4)if(d.data[i]<200)d.data[i+3]=0;x.putImageData(d,0,0);return c;}

// A press completes the line or turns the plate; the same press kept down for HOLD seconds skips everything. Only presses made here count.
const HOLD=.5;
function openIntro(v,done){let i=0,t=0,key='in'+UT,st=false,hk=null,ht=0;const sr=[0,0,0,0],last=PLATES.length-1;AU.hold(true);
  const go=n=>{i=n;t=0;st=false;key='in'+UT+'.'+n;},over=r=>inp.mx>=r[0]&&inp.mx<r[0]+r[2]&&inp.my>=r[1]&&inp.my<r[1]+r[3];
  const close=()=>fadeTo(()=>{AU.hold(false);META.seenIntroBriefing=true;META.introKnown=Math.max(META.introKnown||0,v);saveMeta();pop();if(done)done();});
  push({intro:()=>i,skip:close,update(){t+=STEP;
    if(!hk)hk=[...BIND.ok,'Mouse0'].find(c=>inp.h[c])||null;if(hk&&inp.k[hk]){ht+=STEP;if(ht>=HOLD){AU.play('ok');close();return;}}else{hk=null;ht=0;}
    if(v&&!st&&t>.9){st=true;AU.play(v>1?'stamp':'type');}
    if(inp.hit('back')||inp.h.Mouse0&&over(sr)){AU.play('ok');close();return;}
    if(inp.h.ArrowLeft&&i){go(i-1);AU.play('ui');return;}
    if(inp.hit('ok')||inp.h.Mouse0||inp.h.ArrowRight){const q=typeS[key],s=introText(i,v);if(q&&q.n<s.length)q.t=-99;else if(i<last){go(i+1);AU.play('ok');}else{AU.play('ok');close();}}},
   draw(){const q=INT('p')[i],K=KEYN(),red='#C53030';g.fillStyle=P.K;g.fillRect(0,0,W,H);
    g.save();g.beginPath();g.rect(PX,PY,PW,PH);g.clip();PLATES[i](t,v);const u=t/.45;if(u<1)dRect(PX,PY,PW,PH,P.K,16*(1-u));
    if(v===1&&st){const w=tw(q.n);g.fillStyle=P.K;const y=PY+PH-22;g.fillRect(PX+PW-w-18,y,w+12,17);txt(q.n,PX+PW-w-12,y+4,red);pxLine(PX+PW-w-12,y+14,PX+PW-12,y+13,red);}
    if(v>1&&st){const w=tw(q.s)+20,x=PX+PW-w-10,y=PY+PH-32;box(x,y,w,22,P.K,red);box(x+2,y+2,w-4,18,null,red);txt(q.s,x+w/2,y+8,red,1);}
    g.restore();box(PX-1,PY-1,PW+2,PH+2,null,P.S);
    g.fillStyle=P.W;g.fillRect(PX-1,190,30,30);txt(String(i+1),PX+14,197,P.K,1,2);txt(q.t,64,191,P.W);para(typed(introText(i,v),key,75),64,206,390,P.S,12);
    for(let n=0;n<=last;n++)box(PX+n*10,250,6,6,n===i?P.W:P.K,n===i?null:P.D4);
    const a='['+K.use+'] '+(i<last?INT('next'):done?T('begin'):INT('end')),s='['+(inp.usePad?'B':'ESC')+'] '+INT('skip'),wa=tw(a),ws=tw(s);
    txt(a,456,250,P.W,2);sr[0]=456-wa-24-ws-6;sr[1]=244;sr[2]=ws+12;sr[3]=18;txt(s,456-wa-24,250,ht>.12||over(sr)&&!inp.usePad?P.W:P.G,2);if(ht>.12){g.fillStyle=P.W;g.fillRect(456-wa-24-ws,260,R(ws*ht/HOLD),2);}}});}
