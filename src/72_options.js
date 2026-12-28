// Options: three tabs. Everything here lives in `settingsState`, apart from progress and runs.
function optionsPanel(tab){let er=0,cur=0,note='',nt=0,m;const K0=()=>OPT.keys,save=()=>saveOpt(),tn=['video','audio','keys'];tab=tab||0;
  const sw=k=>{const f=()=>{OPT[k]=!OPT[k];save();if(k==='mute')AU.vol();};return{s:()=>T('o_'+k),v:()=>T(OPT[k]?'on':'off'),go:f,adj:f};};
  const sl=(k,max,st,f)=>({s:()=>T('o_'+k),bar:max/st,k,val:()=>OPT[k]/st,set(n){n=clamp(n,0,max/st);if(n*st===OPT[k])return;OPT[k]=n*st;save();f&&f();},go(){if(!inp.k.Mouse0)this.set(OPT[k]>=max?0:OPT[k]/st+1);},adj(d){this.set(OPT[k]/st+d);}});
  const fit=()=>{const d=window.devicePixelRatio||1;return Math.max(1,F(Math.min(innerWidth*d/W,innerHeight*d/H)));},sc=()=>['auto',...Array.from({length:Math.min(8,fit())},(_,i)=>String(i+1)),'fit'];
  const vid=()=>[{s:()=>T('o_scale'),v:()=>OPT.scale==='auto'?T('s_auto')+' x'+fit():OPT.scale==='fit'?T('s_fit'):T('s_int')+' x'+OPT.scale,go(){this.adj(1);},adj(d){const a=sc(),i=Math.max(0,a.indexOf(OPT.scale));OPT.scale=a[(i+d+a.length)%a.length];save();resize();}},
    {s:()=>T('full'),v:()=>document.fullscreenElement||window.__nativeFull?T('on'):T('off'),go:toggleFull},sw('scan'),sw('corrupt'),sl('shake',100,10,()=>{GS.shake=2;}),sw('flash'),
    {s:()=>T('lang'),gap:1,v:()=>OPT.lang==='it'?'ITALIANO':'ENGLISH',go(){OPT.lang=OPT.lang==='it'?'en':'it';save();},adj(){this.go();}},sw('assist'),
    ...(!run||screen==='title'?[{s:()=>[T('erase'),T('erase2'),T('erased')][er],go(){if(er===1){for(const k of['meta','run','backup.meta','backup.run'])Store.del(k);for(const k in META)delete META[k];Object.assign(META,clone(DEFAULT_SAVE_STATE.meta));saveNote='';er=2;}else if(er===0)er=1;}}]:[])];
  const aud=()=>[sl('master',10,1,()=>{AU.vol();AU.play('pick');}),sl('sfx',10,1,()=>{AU.vol();AU.play('shot');}),sl('amb',10,1,()=>AU.vol()),sl('breath',10,1,()=>{AU.vol();AU.breath(1,.4);}),sw('mute')];
  const X0=24,YT=30,TW=144,tr=i=>[X0+i*TW,YT,TW,15];
  const items=()=>tab===2?[]:[{s:()=>'',tabs:1,adj:d=>setTab(tab+d),go(){}},...(tab?aud():vid()),{s:()=>T('back'),go:pop}];
  const setTab=(i,keep)=>{tab=(i+3)%3;er=0;note='';m=new Menu(items());m.i=keep?0:1;cur=keep?-1:0;AU.play('ui');};
  // keys: a grid of cells, two per action, in two columns
  const N=ACTS.length,RW=Math.ceil(N/2),PT=F(153/RW),row=c=>c>>1,cell=c=>{const r=row(c),h=r<RW?0:1;return[X0+h*220+92+(c&1)*58,52+(r-h*RW)*PT,56,Math.min(14,PT-1)];},RST=N*2,BACK=RST+1,rr=[X0+220,205,150,14],rb=[X0+372,205,56,14],inR=r=>inp.mx>=r[0]&&inp.mx<r[0]+r[2]&&inp.my>=r[1]&&inp.my<r[1]+r[3];
  const say=s=>{note=s;nt=UT;},grab=c=>{const a=ACTS[row(c)],i=c&1;note='';inp.grab=k=>{inp.grab=null;inp.clear();
      if(k==='Escape'){AU.play('ui');return;}
      if((k==='Delete'||k==='Backspace')&&OPT.keys[a][i]){if(!OPT.keys[a][1-i]){AU.play('empty');say(T('k_last'));return;}OPT.keys[a][i]='';rebind();save();AU.play('ok');say(T('k_clear'));return;}
      if(!bindable(k)){AU.play('empty');say(T('k_no'));return;}
      const r=setKey(a,i,k);AU.play(r.ok?'ok':'empty');say(!r.ok?keyName(k)+' '+T('k_only')+' '+T('a_'+r.other):r.other?keyName(k)+' '+T('k_was')+' '+T('a_'+r.other)+(r.swap?' · '+T('k_swap'):''):'');};};
  const act=c=>{if(c===RST){OPT.keys=JSON.parse(JSON.stringify(DEFAULT_KEYS));rebind();save();AU.play('ok');say(T('k_reset'));}else if(c===BACK){AU.play('ok');pop();}else if(c>=0){AU.play('ok');inp.clear();grab(c);}};
  const nav=(dx,dy)=>{if(cur===-1){if(dx)return setTab(tab+dx,1);cur=dy>0?0:RST;}
    else if(cur>=RST){if(dy<0)cur=(N-1)*2;else if(dy>0)cur=-1;else if(dx)cur=cur===RST?BACK:RST;}
    else{let r=row(cur),i=cur&1;if(dy){if(dy<0&&r%RW===0)cur=-1;else if(dy>0&&(r===N-1||r===RW-1))cur=RST;else cur+=dy*2;}
      else{const h=r<RW?0:1,p=h*2+i+dx;if(p>=0&&p<4){const q=(p>>1)*RW+r%RW;cur=Math.min(q,N-1)*2+(p&1);}}}AU.play('ui');};
  m=new Menu(items());m.i=1;let t=0;
  return{options:true,tab:()=>tab,cur:()=>cur,update(){t++;if(inp.grab){if(inp.h.Pad1){inp.grab=null;inp.clear();}return;}
    if(inp.hit('back')){pop();return;}
    if(inp.h.Tab||inp.h.Pad5){setTab(tab+1);return;}if(inp.h.Pad4){setTab(tab+2);return;}
    if(inp.h.Mouse0)for(let i=0;i<3;i++)if(inR(tr(i))&&i!==tab){setTab(i);inp.clear();return;}
    if(tab<2){m.update();const q=m.items[m.i];if(q&&q.bar&&inp.k.Mouse0&&q.r&&inR(q.r)&&inp.mx>=q.bx-3)q.set(Math.round((inp.mx-q.bx)/q.bw*q.bar));return;}
    if(inp.hit('ndown'))nav(0,1);else if(inp.hit('nup'))nav(0,-1);else if(inp.hit('nleft'))nav(-1,0);else if(inp.hit('nright'))nav(1,0);if(tab!==2)return;
    let o=-9;for(let c=0;c<RST;c++)if(inR(cell(c)))o=c;if(inR(rr))o=RST;if(inR(rb))o=BACK;if(inp.mmoved&&o>-9&&o!==cur){cur=o;AU.play('ui');}
    if(t>8){if(inp.h.Mouse0){if(o>-9)act(cur=o);}else if(inp.hit('ok')&&cur>=0){act(cur);}}
  },draw(){frame(16,10,448,250,T('options'));txt('[TAB] '+T('nextTab'),458,14,P.K,2);
    const top=tab===2?cur===-1:m.i===0;
    for(let i=0;i<3;i++){const[x,y,w,h]=tr(i),on=i===tab;box(x,y,w,h,on?P.S:P.K,on?P.S:P.D4);if(on&&top)box(x,y,w,h,P.W,P.W);txt(T('tab_'+tn[i]),x+w/2,y+4,on?P.K:P.G,1);}
    g.fillStyle=P.S;g.fillRect(X0,YT+15,TW*3,1);
    if(tab<2){let y=56;m.items.forEach((q,i)=>{if(q.tabs)return;if(q.gap||i===m.items.length-1){g.fillStyle=P.D4;g.fillRect(X0+6,y-1,TW*3-12,1);y+=7;}mrow(q,X0+6,y,TW*3-12,i===m.i);
        if(q.bar){const s=i===m.i,n=q.bar,bw=100;q.bx=X0+270;q.bw=bw;for(let k=0;k<n;k++){g.fillStyle=k<q.val()?s?P.K:P.S:s?P.G:P.D3;g.fillRect(q.bx+k*bw/n,y,bw/n-2,7);}txt(q.k==='shake'?OPT.shake+'%':String(OPT[q.k]*10)+'%',X0+TW*3-12,y,s?P.K:P.W,2);}y+=17;});
      if(tab===1){let Y=y+10;for(const k of['h_master','h_sfx','h_amb','h_breath']){txt(T(k),X0+12,Y,P.G);Y+=11;}}
    }else{ACTS.forEach((a,r)=>{const c=cell(r*2);txt(T('a_'+a),c[0]-92,c[1]+4,row(cur)===r&&cur>=0&&cur<RST?P.W:P.S);for(let i=0;i<2;i++){const q=cell(r*2+i),s=cur===r*2+i,w=s&&inp.grab,k=K0()[a][i];box(q[0],q[1],q[2],q[3],s&&!w?P.W:P.K,s?P.W:P.D4);txt(w?F(UT*4)%2?'...':'':keyName(k),q[0]+q[2]/2,q[1]+4,s&&!w?P.K:k?P.W:P.D4,1);}});
      for(const[r,c,s]of[[rr,RST,T('k_def')],[rb,BACK,T('back')]]){const q=cur===c;box(...r,q?P.W:P.K,q?P.W:P.S);txt(s,r[0]+r[2]/2,r[1]+4,q?P.K:P.S,1);}
      g.fillStyle=P.D4;g.fillRect(X0,225,TW*3,1);txt(inp.grab?T('k_press')+' '+T('a_'+ACTS[row(cur)]):note&&UT-nt<5?note:T('k_help'),X0+4,231,inp.grab||note&&UT-nt<5?P.W:P.G);txt(inp.grab?T('k_esc'):T('k_fix'),X0+4,243,P.G);}
  }};}
