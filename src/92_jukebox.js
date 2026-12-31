// TEMPORARY: the boss themes on demand, from the F8 panel. Delete this file and rebuild to remove it: 91_debug.js checks for it.
const JKN={it:{open:'MUSICA DEI BOSS »',t:'MUSICA DEI BOSS (PROVVISORIO)',theme:'TEMA',state:'SCONTRO',lay:'STRATI',f:['Fase I','Fase II','Fase III'],s:['Tre Saggi vivi','Due Saggi vivi','Ultimo Saggio'],crit:'SINCRONIA 3 s',res:'RISONANZA',check:'VERIFICA BUS',back:'INDIETRO',l:{drums:'Batteria',bass:'Basso',lead:'Melodia',chords:'Armonia',fx:'Accenti'},on:'SÌ',off:'NO',mute:'MUTO',solo:'SOLO',wait:'...',ok:'BUS A POSTO',bad:'FUORI POSTO: ',none:'AUDIO NON ATTIVO',g:['cassa','rullante','piatti','basso','melodia']},
 en:{open:'BOSS MUSIC »',t:'BOSS MUSIC (TEMPORARY)',theme:'THEME',state:'FIGHT',lay:'LAYERS',f:['Phase I','Phase II','Phase III'],s:['Three Sages alive','Two Sages alive','Last Sage'],crit:'SYNCHRONY 3 s',res:'RESONANCE',check:'CHECK THE BUSES',back:'BACK',l:{drums:'Drums',bass:'Bass',lead:'Melody',chords:'Harmony',fx:'Accents'},on:'YES',off:'NO',mute:'MUTE',solo:'SOLO',wait:'...',ok:'BUSES IN PLACE',bad:'OUT OF PLACE: ',none:'AUDIO IS OFF',g:['kick','snare','hats','bass','melody']}};
const JKS=[[['archive'],['protocol'],['threshold']],[['archive','protocol'],['threshold']],[['archive','protocol','threshold']]];
function jukePanel(){const N=()=>JKN[OPT.lang],O=ORDER;let col=0,rows=[0,0,0,0],t=0,D=null,msg='',chk=0,p=0,crit=false,k=0;
  const state=()=>({lv:D.lv,p,pos:D.pos,bar:D.bar,P:[4,3.6,3.2][p],crit,k,seal:false,sg:D.lv===LAST?{v:JKS[p],inter:[1,.5,0][p],left:[0,5],with:[4],st:[1]}:null}),
   quiet=()=>{BGM.stop('cut');D=null;BGM.demo=true;},
   play=lv=>{if(D&&D.lv===lv){quiet();return;}BGM.stop('cut');D={lv,pos:0,bar:0};msg='';AU.dk=k;},
   close=()=>{BGM.reset();BGM.demo=null;AU.dk=-1;pop();AU.muffle(true);AU.play('ui');},
   check=()=>{BGM.reset();D=null;crit=false;k=0;AU.dk=0;msg=N().wait;chk=1.6;}; // everything back to rest, then read what the buses really hold
  BGM.stop('cut');BGM.demo=true;AU.muffle(false);AU.droneTo(0,90);AU.dk=0;
  const items=c=>c===0?O.map(l=>({s:()=>TUNES[l].name[OPT.lang],v:()=>D&&D.lv===l?'>':'',c:BIOMES[l].hi,go:()=>play(l)})):
   c===1?[0,1,2].map(i=>({s:()=>N()[(D?D.lv:O[rows[0]])===LAST?'s':'f'][i],v:()=>p===i?'<':'',go(){p=i;}})).concat([{s:()=>N().crit,v:()=>crit?N().on:N().off,go(){crit=!crit;}},{s:()=>N().res,v:()=>['0','40','60','80','100'][k]+'%',go(){k=(k+1)%5;AU.dk=k;}},{s:()=>N().check,go:check},{s:()=>N().back,go:close}]):
   LAYERS.map(l=>c===2?{s:()=>N().l[l],v:()=>BGM.mute[l]?N().mute:'',go(){BGM.mute[l]=!BGM.mute[l];BGM.apply();}}:{s:()=>N().solo,on:()=>BGM.solo===l,go(){BGM.solo=BGM.solo===l?null:l;BGM.apply();}});
  const X=[24,154,290,408],WD=[122,128,110,44],rect=(c,i)=>[X[c],44+i*13-3,WD[c],13];
  return{debug:true,close,update(){t++;if(inp.hit('back')){close();return;}
    if(D){const S=state();BGM.tick(S,STEP,true);D.pos+=STEP/S.P;if(D.pos>=1){D.pos-=1;D.bar++;}}
    if(chk>0&&(chk-=STEP)<=0){const b=BGM.status();msg=b.length?N().bad+b.join(', '):N().ok;}
    const mv=(c,i)=>{i=Math.min(i,items(c).length-1);if(c===col&&i===rows[c])return;col=c;rows[c]=i;};
    if(inp.hit('ndown')||inp.hit('nup')){const n=items(col).length;mv(col,(rows[col]+(inp.hit('ndown')?1:n-1))%n);}
    if(inp.hit('nright'))mv(Math.min(3,col+1),rows[Math.min(3,col+1)]);if(inp.hit('nleft'))mv(Math.max(0,col-1),rows[Math.max(0,col-1)]);
    let over=null;for(let c=0;c<4;c++)items(c).forEach((q,i)=>{const r=rect(c,i);if(inp.mx>=r[0]&&inp.mx<r[0]+r[2]&&inp.my>=r[1]&&inp.my<r[1]+r[3])over=[c,i];});
    if(over&&(inp.mmoved||inp.h.Mouse0))mv(...over);
    if(t>8&&(inp.h.Mouse0?over:inp.hit('ok'))){inp.clear();items(col)[rows[col]].go();}},
   draw(){frame(16,10,448,250,N().t,'#C53030');[N().theme,N().state,N().lay].forEach((s,i)=>txt(s,X[i]+6,30,P.G));
    for(let c=0;c<4;c++)items(c).forEach((q,i)=>{const r=rect(c,i),sel=c===col&&i===rows[c],y=r[1]+3;if(sel){g.fillStyle=P.W;g.fillRect(...r);}if(q.c){g.fillStyle=q.c;g.fillRect(X[0]+3,y+1,4,5);}txt(q.s(),X[c]+(c?6:11),y,sel?P.K:q.on&&!q.on()?P.D4:P.S);if(q.v)txt(q.v(),X[c]+WD[c]-5,y,sel?P.K:P.G,2);});
    // the breath as the theme sees it: one column a step
    const lv=D?D.lv:O[rows[0]],M=TUNES[lv],n=M.n,F0=FORM[p],line=D&&BGM.on?F0[Math.max(0,D.bar-BGM.s0-1)%F0.length]:F0[0],w=F(352/n),x0=84,hi=BIOMES[lv].hi,ln=[M.k[p],M.s[p],M.h[p],M.bs[p],M.tune[line]];
    ln.forEach((s,j)=>{const y=150+j*13;txt(N().g[j],24,y,P.G);for(let i=0;i<n;i++){const c=s[i%s.length],on=c!=='.',now=D&&F(D.pos*n)===i;g.fillStyle=now?P.W:on?c==='-'?P.D4:hi:P.D2;if(j===4&&on&&c!=='-')g.fillRect(x0+i*w,y+7-F(Math.min(24,semi(c))/3),w-1,2+F(Math.min(24,semi(c))/3));else g.fillRect(x0+i*w,on||now?y:y+7,w-1,on||now?9:2);}});
    const P0=[4,3.6,3.2][p];const e=M.beat===2;txt(M.name[OPT.lang]+' · '+(e?n/14+' x 7/8':n/M.beat+' x '+M.beat)+' · '+R(n/(e?4:M.beat)*60/P0)+' BPM',24,224,P.S);
    txt('dryRun: '+(DBG.dryRun?'true':'false'),452,224,P.D4,2);txt(!AU.ctx||BGM.bad?N().none:msg,24,240,msg.startsWith(N().bad)?'#C53030':P.W);}};}
