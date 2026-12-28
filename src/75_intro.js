// Pre-run briefing: three plates with a caption underneath. Plays by itself once, then waits behind the DOSSIER entry.
// META.seenIntroBriefing: already played. META.introKnown: highest variant read. META.trace {sus,mark}: the furthest any past run went.
// run.introVariant: 0 standard, 1 a note in the margin, 2 one sentence and one detail replaced.
const IN={it:{btn:'DOSSIER · BRIEFING',upd:'DOSSIER · AGGIORNATO',btnS:'DOSSIER',updS:'DOSSIER ■',next:'AVANTI',skip:'SALTA',end:'CHIUDI',
  p:[{t:'LA REGOLA',a:'Chi medita immobile abbastanza a lungo arriva alla soglia dell’immortalità.',b:'Per questo è vietato.',c:'Qualcuno l’ha già passata, e ha chiuso la porta.',n:'chiedere chi l’ha scritta',s:'ACCESSO RISERVATO'},
     {t:'IL RISCHIO',a:'Più resta fermo, più la risonanza sale: piega ciò che ha intorno',b:'e lo rende visibile agli Immortali.',c:'e avvisa gli Immortali. L’indirizzo te lo danno loro.',n:'visibile a chi, di preciso?',s:'GIÀ SEGNALATO'},
     {t:'IL TUO RUOLO',a:'Fai parte della squadra di eliminazione.',b:'Trova il bersaglio e interrompi il ciclo prima del collasso.',c:'Trova il bersaglio e interrompi il ciclo prima che chieda un posto.',n:'il collasso di chi?',s:'POSTI ESAURITI'}]},
 en:{btn:'DOSSIER · BRIEFING',upd:'DOSSIER · UPDATED',btnS:'DOSSIER',updS:'DOSSIER ■',next:'NEXT',skip:'SKIP',end:'CLOSE',
  p:[{t:'THE RULE',a:'Anyone who meditates motionless for long enough reaches the threshold of immortality.',b:'That is why it is forbidden.',c:'Someone has already crossed it, and shut the door.',n:'ask who wrote it',s:'RESTRICTED ACCESS'},
     {t:'THE RISK',a:'The longer they stay still, the higher the resonance: it bends what is around them',b:'and makes them visible to the Immortals.',c:'and alerts the Immortals. They send you the address.',n:'visible to whom, exactly?',s:'ALREADY REPORTED'},
     {t:'YOUR ROLE',a:'You belong to the elimination squad.',b:'Find the target and break the cycle before the collapse.',c:'Find the target and break the cycle before they ask for a seat.',n:'whose collapse?',s:'NO SEATS LEFT'}]}};
const INT=k=>IN[OPT.lang][k];
const introText=(i,v)=>{const q=INT('p')[i];return q.a+' '+(v>1?q.c:q.b);};
function introLevel(){const f=META.files.length,t=META.trace||{sus:0,mark:0};return f>=8||t.sus>=75||t.mark>=2||META.ends.length?2:f>=3||t.sus>=40||t.mark>=1?1:0;}
function introTrace(){const t=META.trace||{sus:0,mark:0};META.trace={sus:Math.max(t.sus,F(run.sus)),mark:Math.max(t.mark,(run.leaf?1:0)+(run.shell?1:0)+(run.sheet?1:0)+(run.rime?1:0)+(run.dune?1:0)+(run.tide?1:0))};}
const introNew=()=>!!META.seenIntroBriefing&&introLevel()>(META.introKnown||0);
const introLabel=short=>INT(introNew()?(short?'updS':'upd'):(short?'btnS':'btn'));
function beginRun(){resuming=false;newRun();if(META.seenIntroBriefing)openBrief();else{screen='brief';openIntro(run.introVariant,openBrief);}}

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
 (t,v)=>{const cx=240,b=PY+PH,hy=PY+62,B=P; // the squad, seen from behind, and one lit doorway
  g.fillStyle=P.D1;g.fillRect(PX,PY,PW,PH);for(let i=0;i<8;i++){const w=216-i*22,h0=R(62*(1-i/9)),h1=R(102*(1-i/9));g.fillStyle=i%2?P.D1:P.D2;g.fillRect(cx-w,hy-h0,w*2,h0+h1);g.fillStyle=P.D3;g.fillRect(cx-w,hy-h0,1,h0+h1);g.fillRect(cx+w-1,hy-h0,1,h0+h1);g.fillRect(cx-w,hy-h0,w*2,1);}
  const f=t%5<.12?P.G:P.W;g.fillStyle=f;g.fillRect(cx-34,hy-34,68,66);const s=tint(SP.sitter[Math.sin(t*TAU/4)>0?1:0],P.K);g.drawImage(s,cx-19,hy-3);
  for(let i=0;i<b-hy-32;i++){const w=34+i*1.5;dRect(cx-w,hy+32+i,w*2,1,f,8-i*.09);}
  const a=humC.agent[2][0],wk=Math.max(0,1-t/1.2),y0=R(wk*wk*20);for(const[x,d]of[[88,8],[338,10],[402,2]])big(tint(a,P.K),x,b+22+d+y0,4);
  for(const[ox,oy]of[[-1,0],[1,0],[0,-1]])big(tint(a,P.G),172+ox,b+26+y0+oy,5);big(a,172,b+26+y0,5);}
];
// only the white of the eye, so the variant can recolour it
function eyeMask(s){const c=newC(s.width,s.height),x=c.getContext('2d');x.drawImage(s,0,0);const d=x.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4)if(d.data[i]<200)d.data[i+3]=0;x.putImageData(d,0,0);return c;}

function openIntro(v,done){let i=0,t=0,key='in'+UT,st=false;const nr=[0,0,0,0],sr=[0,0,0,0];AU.hold(true);
  const go=n=>{i=n;t=0;st=false;key='in'+UT+'.'+n;},over=r=>inp.mx>=r[0]&&inp.mx<r[0]+r[2]&&inp.my>=r[1]&&inp.my<r[1]+r[3];
  const close=()=>{AU.hold(false);META.seenIntroBriefing=true;META.introKnown=Math.max(META.introKnown||0,v);saveMeta();pop();if(done)done();};
  push({intro:()=>i,update(){t+=STEP;if(v&&!st&&t>.9){st=true;AU.play(v>1?'stamp':'type');}
    if(inp.hit('back')||inp.h.Mouse0&&over(sr)){AU.play('ok');close();return;}
    if(inp.h.ArrowLeft&&i){go(i-1);AU.play('ui');return;}
    if(inp.hit('ok')||inp.h.Mouse0||inp.h.ArrowRight){const q=typeS[key],s=introText(i,v);if(q&&q.n<s.length)q.t=-99;else if(i<2){go(i+1);AU.play('ok');}else{AU.play('ok');close();}}},
   draw(){const q=INT('p')[i],K=KEYN(),red='#C53030';g.fillStyle=P.K;g.fillRect(0,0,W,H);
    g.save();g.beginPath();g.rect(PX,PY,PW,PH);g.clip();PLATES[i](t,v);const u=t/.45;if(u<1)dRect(PX,PY,PW,PH,P.K,16*(1-u));
    if(v===1&&st){const w=tw(q.n);g.fillStyle=P.K;const y=PY+PH-22;g.fillRect(PX+PW-w-18,y,w+12,17);txt(q.n,PX+PW-w-12,y+4,red);pxLine(PX+PW-w-12,y+14,PX+PW-12,y+13,red);}
    if(v>1&&st){const w=tw(q.s)+20,x=PX+PW-w-10,y=PY+PH-32;box(x,y,w,22,P.K,red);box(x+2,y+2,w-4,18,null,red);txt(q.s,x+w/2,y+8,red,1);}
    g.restore();box(PX-1,PY-1,PW+2,PH+2,null,P.S);
    g.fillStyle=P.W;g.fillRect(PX-1,190,30,30);txt(String(i+1),PX+14,197,P.K,1,2);txt(q.t,64,191,P.W);para(typed(introText(i,v),key,75),64,206,390,P.S,12);
    for(let n=0;n<3;n++)box(PX+n*10,250,6,6,n===i?P.W:P.K,n===i?null:P.D4);
    const a='['+K.use+'] '+(i<2?INT('next'):done?T('begin'):INT('end')),s='['+(inp.usePad?'B':'ESC')+'] '+INT('skip'),wa=tw(a),ws=tw(s);
    txt(a,456,250,P.W,2);sr[0]=456-wa-24-ws-6;sr[1]=244;sr[2]=ws+12;sr[3]=18;txt(s,456-wa-24,250,over(sr)&&!inp.usePad?P.W:P.G,2);}});}
