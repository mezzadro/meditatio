// Synthesised audio. Music is stepped by the game's breath clock, so sound and danger share one pulse.
const AU={ctx:null,init(){
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
  this.master=c.createDynamicsCompressor();this.master.threshold.value=-14;this.master.ratio.value=5;this.duck=c.createGain();this.vm=c.createGain();this.master.connect(this.vm);this.vm.connect(this.duck);this.duck.connect(c.destination);
  this.mus=c.createGain();this.sfx=c.createGain();this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=9000;
  this.amb=c.createGain();this.brt=c.createGain();this.cutG=c.createGain();this.fd=c.createGain();this.fd.connect(this.master);this.amb.connect(this.fd);this.brt.connect(this.fd);this.mus.connect(this.cutG);this.cutG.connect(this.lp);this.lp.connect(this.fd);this.sfx.connect(this.master);
  const n=this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  this.drone=[55,82.5,110.3].map((f,i)=>{const o=c.createOscillator(),q=c.createGain();o.type=i?'triangle':'sawtooth';o.frequency.value=f;q.gain.value=0;const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=220;o.connect(l);l.connect(q);q.connect(this.mus);o.start();return{o,q,l};});
  {const s=c.createBufferSource(),l=c.createBiquadFilter();this.rg=c.createGain();s.buffer=n;s.loop=true;l.type='bandpass';l.frequency.value=3400;l.Q.value=.5;this.rg.gain.value=0;s.connect(l);l.connect(this.rg);this.rg.connect(this.amb);s.start();}
  {const s=c.createBufferSource(),l=this.wf=c.createBiquadFilter();this.wdg=c.createGain();s.buffer=n;s.loop=true;s.playbackRate.value=.6;l.type='bandpass';l.frequency.value=380;l.Q.value=1.1;this.wdg.gain.value=0;s.connect(l);l.connect(this.wdg);this.wdg.connect(this.amb);s.start();}
  {const q=this.wg=c.createGain();q.gain.value=0;this.wo=[1,1.013].map(k=>{const o=c.createOscillator();o.frequency.value=1700*k;o.connect(q);o.start();return o;});q.connect(this.brt);}
  {const q=this.hg=c.createGain(),l=c.createBiquadFilter();q.gain.value=0;l.type='lowpass';l.frequency.value=170;for(const f of[41.2,41.9,82.4,123.9]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(l);o.start();}l.connect(q);q.connect(this.amb);}
  this.vol();try{BGM.build(c,this.mus,n);}catch(e){BGM.bad=true;console.warn('Meditatio: no boss music here',e);}},
 // cutscene desk: rain bed, true silence, drone level, one drawn breath
 rain(v){if(this.ctx)this.rg.gain.setTargetAtTime(v,this.ctx.currentTime,.03);},
 wv:0,wind(v){v=R(v*20)/20;if(!this.ctx||v===this.wv)return;this.wv=v;const t=this.ctx.currentTime;this.wdg.gain.setTargetAtTime(v*.5,t,.4);this.wf.frequency.setTargetAtTime(300+v*520,t,.6);}, // the Summit: 0 none, low when calm, 1 in a storm
 hush(on){if(!this.ctx)return;const q=this.duck.gain,t=this.ctx.currentTime;q.cancelScheduledValues(t);if(on)q.setTargetAtTime(0,t,.012);else q.setValueAtTime(1,t);},
 droneTo(v,f){if(!this.ctx)return;const t=this.ctx.currentTime;this.drone.forEach(d=>{d.q.gain.setTargetAtTime(v,t,.12);d.l.frequency.setTargetAtTime(f,t,.2);});},
 breath(inn,t){this.nz(t*1.05,inn?{b:1,f:320,to:900,v:.2,a:t*.75,q:1.4}:{b:1,f:820,to:260,v:.22,a:t*.12,q:1.4});},
 // four faders: master, dry effects, wet ambience (music and rain), breath and tension (breath, the Gaze)
 lev(k){return(OPT[k]/10)**2*.9;},
 vol(){if(!this.ctx)return;this.vm.gain.value=OPT.mute?0:(OPT.master/10)**2;this.mus.gain.value=this.amb.gain.value=this.lev('amb');this.sfx.gain.value=this.lev('sfx');this.brt.gain.value=this.lev('breath')*1.55;},
 // the Gaze: lock 0..1 raises a thin whine and, half way, takes the music out; -1 lets go
 gz:-1,gaze(l){l=l<0?-1:R(l*20)/20;if(!this.ctx||l===this.gz)return;this.gz=l;const t=this.ctx.currentTime;this.wg.gain.setTargetAtTime(l<0?0:.004+.03*l,t,.03);this.wo.forEach((o,i)=>o.frequency.setTargetAtTime((1700+1900*Math.max(0,l))*[1,1.013][i],t,.04));this.cutG.gain.setTargetAtTime(l>=.5?0:1,t,l>=.5?.008:.15);},
 fade(v,d){if(!this.ctx)return;const q=this.fd.gain,t=this.ctx.currentTime,a=q.value;q.cancelScheduledValues(t);q.setValueAtTime(a,t);q.linearRampToValueAtTime(v,t+d);}, // screens crossfade here: music, ambience and breath dip together, effects stay
 hv:0,sages(v){if(!this.ctx||v===this.hv)return;this.hv=v;this.hg.gain.setTargetAtTime(v*.16,this.ctx.currentTime,v?.5:.08);}, // the Sages' hum: low, level, never stopping while they sit
 cut0(d){if(!this.ctx)return;const q=this.duck.gain,t=this.ctx.currentTime;q.cancelScheduledValues(t);q.setValueAtTime(0,t);q.setValueAtTime(1,t+d);}, // zero-dB cut
 tone(f,t,o){const c=this.ctx;if(!c||c.state!=='running')return;o=o||{};const s=c.createOscillator(),q=c.createGain(),n=c.currentTime+(o.d||0);s.type=o.w||'square';
  s.frequency.setValueAtTime(f,n);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),n+t);
  q.gain.setValueAtTime(.0001,n);q.gain.linearRampToValueAtTime(o.v||.15,n+(o.a||.004));q.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(q);q.connect(o.m?this.mus:o.b?this.brt:this.sfx);s.start(n);s.stop(n+t+.02);},
 nz(t,o){const c=this.ctx;if(!c||c.state!=='running')return;o=o||{};const s=c.createBufferSource(),q=c.createGain(),l=c.createBiquadFilter(),n=c.currentTime+(o.d||0);s.buffer=this.noise;s.loop=true;
  l.type=o.ft||'bandpass';l.frequency.setValueAtTime(o.f||1200,n);if(o.to)l.frequency.exponentialRampToValueAtTime(o.to,n+t);l.Q.value=o.q||.8;
  q.gain.setValueAtTime(.0001,n);q.gain.linearRampToValueAtTime(o.v||.2,n+(o.a||.003));q.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(l);l.connect(q);q.connect(o.m?this.mus:o.b?this.brt:this.sfx);s.start(n,Math.random()*.5);s.stop(n+t+.02);},
 last:{},
 play(k){if(!this.ctx)return;const n=this.ctx.currentTime;if(n-(this.last[k]||-9)<.035)return;this.last[k]=n;BGM.dip(k);const v=1+rnd(-.05,.05),T=(f,t,o)=>this.tone(f*v,t,o),N=(t,o)=>this.nz(t,o);
  switch(k){
   case'shot':N(.09,{f:2200,to:500,v:.34});T(260,.07,{to:70,v:.2,w:'square'});break;
   case'dart':N(.07,{f:4200,to:1500,v:.26});T(1150,.06,{to:520,v:.09,w:'triangle'});break;
   case'charge':T(92,.62,{to:190,v:.13,w:'triangle',a:.35});N(.6,{f:240,to:900,v:.07,a:.4});break;
   case'wave':N(.24,{f:900,to:110,v:.4,ft:'lowpass'});T(150,.26,{to:46,v:.3,w:'sawtooth'});T(75,.3,{to:38,v:.22,w:'sine'});break;
   case'empty':T(900,.03,{v:.06});break;
   case'reload':N(.03,{f:3000,v:.2});N(.04,{f:1800,v:.25,d:.09});break;
   case'hit':N(.05,{f:1500,v:.25});T(180,.06,{to:90,v:.12});break;
   case'kill':N(.2,{f:900,to:150,v:.35});T(140,.22,{to:40,v:.25,w:'triangle'});break;
   case'hurt':T(110,.35,{to:38,v:.4,w:'sawtooth'});N(.25,{f:400,v:.4});break;
   case'freeze':T(1320,.25,{v:.07,w:'sine'});T(1980,.3,{v:.04,w:'sine'});break;
   case'still':T(196,.3,{to:147,v:.12,w:'sine',a:.05});N(.3,{f:300,v:.08,a:.1});break;
   case'release':N(.22,{f:600,to:3200,v:.3});T(330,.18,{to:990,v:.12,w:'triangle'});break;
   case'sync':[392,587,784].forEach((f,i)=>T(f,.7,{v:.1,w:'sine',d:i*.05}));N(.4,{f:5000,v:.04});break;
   case'dash':N(.14,{f:700,to:2400,v:.2});break;
   case'espit':{const u=BGM.on?2.4:1;T(420,.08*(BGM.on?1.4:1),{to:240,v:.07*u,w:'triangle'});N(.05,{f:900,v:.09*u});}break;
   case'warn':if(BGM.on)T(620,.13,{v:.2,w:'square'});else T(620,.06,{v:.05,w:'square'});break;
   case'boom':N(.4,{f:300,to:60,v:.6,ft:'lowpass'});T(80,.35,{to:30,v:.35,w:'sine'});break;
   case'root':N(.18,{f:420,to:120,v:.4});break;
   case'stamp':T(70,.16,{to:35,v:.5,w:'square'});N(.08,{f:900,v:.3});break;
   case'door':N(.3,{f:240,v:.3});T(58,.3,{v:.2,w:'square'});break;
   case'open':T(98,.4,{v:.14,w:'triangle'});T(147,.5,{v:.12,w:'triangle',d:.1});break;
   case'pick':T(523,.09,{v:.1,w:'triangle'});T(784,.16,{v:.1,w:'triangle',d:.07});break;
   case'relic':[262,330,392,523].forEach((f,i)=>T(f,.4,{v:.1,w:'triangle',d:i*.08}));break;
   case'ui':T(700,.03,{v:.05});break; case'ok':T(500,.05,{v:.08});N(.05,{f:2000,v:.12});break;
   case'gaze':T(55,1.6,{b:1,v:.35,w:'sawtooth',to:52,a:.3});for(let i=0;i<4;i++){N(.03,{f:1700,v:.5,d:.08*i});T(130,.05,{to:60,v:.25,d:.08*i});}break;
   case'shutter':N(.03,{f:1900,v:.55});T(110,.06,{to:48,v:.3});break;
   case'evade':T(880,.09,{to:440,v:.09,w:'triangle'});break;
   case'gust':N(1.5,{f:260,to:950,v:.3,a:.7,q:1.6});break;
   case'sand':N(.6,{f:2100,to:800,v:.15,a:.2,q:.6});break;
   case'sting':N(.07,{f:3400,to:1500,v:.22});T(720,.09,{to:210,v:.1,w:'sawtooth'});break;
   case'camel':T(150,.42,{to:92,v:.13,w:'sawtooth',a:.05});N(.3,{f:420,v:.08,a:.08});break;
   case'mirage':T(784,.6,{to:760,v:.07,w:'sine',a:.05});T(791,.7,{to:820,v:.06,w:'sine',a:.05});N(.4,{f:3600,v:.05,a:.1});break;
   case'bubble':T(190,.13,{to:520,v:.1,w:'sine'});T(260,.1,{to:640,v:.06,w:'sine',d:.06});N(.07,{f:700,v:.07});break;
   case'torch':N(.02,{f:3200,v:.4});T(520,.12,{to:760,v:.07,w:'triangle',d:.02});break;
   case'torchoff':N(.02,{f:2200,v:.35});T(420,.14,{to:170,v:.07,w:'triangle',d:.02});break;
   case'whirl':N(1.6,{f:240,to:1300,v:.28,a:.3,q:1.4});T(92,1.4,{to:180,v:.14,w:'sine',a:.2});break;
   case'crack':N(.05,{f:4200,v:.3});N(.14,{f:2600,to:900,v:.16,d:.04});T(1500,.05,{to:700,v:.05,w:'triangle'});break;
   case'type':N(.015,{f:2600,v:.07});break;
   case'phase':T(65,1.4,{v:.4,w:'sawtooth',to:49});T(98,1.4,{v:.2,w:'square',to:73});break;
   case'break':[660,440,220,110].forEach((f,i)=>T(f,.5,{v:.14,w:'triangle',d:i*.12}));N(.8,{f:2000,to:100,v:.35});break;
   case'step':N(.03,{f:260,v:.09});break;
   case'snap':N(.035,{f:3000,v:.6});T(210,.06,{to:70,v:.34});break;
   case'splash':N(.35,{f:4200,to:1200,v:.3});N(.18,{f:260,v:.25,ft:'lowpass'});break;
   case'spore':N(1.6,{f:700,to:3600,v:.12,a:.5});break;
   case'dull':N(.4,{f:170,to:50,v:.6,ft:'lowpass'});T(60,.32,{to:32,v:.4,w:'sine'});break;
   case'cement':N(.22,{f:420,to:110,v:.45,ft:'lowpass'});T(74,.16,{to:38,v:.35});break;
   case'leaf':T(988,.7,{v:.08,w:'sine',a:.02});T(1481,.9,{v:.03,w:'sine',d:.05});break;
   case'lights':T(58,.3,{to:36,v:.5,w:'square'});N(.09,{f:900,v:.4});N(.25,{f:300,to:80,v:.35,ft:'lowpass'});break;
   case'visor':T(1500,.5,{to:3800,v:.04,w:'sine',a:.1});N(.05,{f:4800,v:.15});break;
   case'radar':T(1180,.22,{v:.06,w:'sine'});break;
   case'ping':T(1180,1.3,{v:.13,w:'sine'});T(1770,.9,{v:.04,w:'sine'});break;
   case'click':N(.022,{f:5200,v:.8});T(1650,.035,{to:900,v:.25});T(240,.05,{to:90,v:.25});break;
   case'rise':N(.7,{f:300,to:3000,v:.25,a:.45});break;
   case'crash':N(1.1,{f:3600,to:420,v:.55});N(.5,{f:240,to:50,v:.7,ft:'lowpass'});T(52,.6,{to:28,v:.45,w:'sine'});[640,870,1130,1490].forEach((f,i)=>T(f,.5+i*.08,{v:.05,w:'square',d:i*.012}));break;
   case'casing':T(2500,.22,{v:.08,w:'triangle'});T(3150,.18,{v:.06,w:'triangle',d:.09});T(2800,.14,{v:.04,w:'triangle',d:.16});break;
   case'alarm':T(415,.34,{to:392,v:.13,w:'square'});break;
   case'gas':N(2,{f:5200,to:2600,v:.2,a:.35});break;
   case'crit':T(1240,.07,{to:620,v:.1});N(.05,{f:4200,v:.16});break;
   case'coin':T(2093,.05,{v:.07,w:'square'});T(3136,.12,{v:.06,w:'sine',d:.03});break;
   case'sold':N(.04,{f:1500,v:.5});T(190,.09,{to:80,v:.3});T(2637,.16,{v:.06,w:'sine',d:.07});break;
   case'absorb':[98,147,196,294].forEach((f,i)=>T(f,1.1-i*.15,{to:f*1.5,v:.16,w:'sawtooth',a:.12,d:i*.09}));N(1,{f:300,to:2400,v:.22,a:.7});break;
   case'ally':[523,784,1047,1568].forEach((f,i)=>T(f,1.2,{v:.09,w:'sine',a:.02,d:i*.07}));break;
   case'allyhit':T(1047,.5,{to:523,v:.14,w:'sine'});T(1568,.4,{v:.07,w:'sine',d:.03});N(.18,{f:2400,to:600,v:.3});break;
   case'pulse':T(73,1.3,{to:55,v:.32,w:'sine',a:.15});T(110,1,{to:82,v:.12,w:'triangle',a:.2});break;
   case'throb':T(92,.4,{to:61,v:.3,w:'sine'});T(185,.25,{to:123,v:.1,w:'triangle'});break;
   case'ram':N(.05,{f:2600,to:900,v:.28});T(320,.07,{to:90,v:.16});break;
   case'bell':T(1568,.9,{v:.12,w:'sine'});T(2349,.6,{v:.05,w:'sine'});break;
   case'hum':N(2.2,{f:140,to:110,v:.3,a:.3,ft:'lowpass'});break;
   case'trophy':T(1175,.5,{v:.07,w:'sine',a:.01});T(1760,.9,{v:.06,w:'sine',a:.01,d:.11});T(294,.5,{v:.04,w:'triangle',d:.11});break;
   case'ding':T(1319,1.1,{v:.13,w:'sine'});T(1047,1.3,{v:.1,w:'sine',d:.22});break;
   case'slide':N(.85,{f:260,to:900,v:.2,a:.15});T(70,.7,{to:52,v:.12,w:'sawtooth',a:.1});break;
   case'key':N(.018,{f:2500,v:.24});break;
   case'print':N(.1,{f:3100,to:2300,v:.11});break;
   case'clack':N(.03,{f:1900,v:.85});T(140,.075,{to:52,v:.45});break;
   case'halt':T(320,.5,{to:34,v:.28,w:'sawtooth'});N(.12,{f:700,v:.4});break;
   case'slump':N(.16,{f:320,to:90,v:.6});break;
   case'leafdown':N(.12,{f:1700,to:900,v:.12});break;
   case'rip':N(.09,{f:4600,v:.4});N(.24,{f:3600,to:1700,v:.4,d:.07});break;
   case'gavel':N(.05,{f:700,v:.7,d:.42});T(82,.9,{to:41,v:.5,w:'sine',d:.42});T(123,.5,{to:82,v:.16,w:'square',d:.42});break;
   case'page':N(.07,{f:3600,to:1500,v:.2});N(.05,{f:2400,v:.12,d:.05});break;
   case'ink':N(.16,{f:420,to:150,v:.26,ft:'lowpass'});T(210,.14,{to:82,v:.13,w:'sine'});break;
   case'word':T(146.8,.5,{v:.14,w:'square'});T(155.6,.5,{v:.07,w:'square'});N(.1,{f:900,v:.16});break;
   case'fire':N(.55,{f:520,to:1900,v:.34,a:.03});N(.3,{f:240,to:90,v:.3,ft:'lowpass'});break;
   case'slide':N(.34,{f:260,to:700,v:.42,a:.04});T(64,.34,{to:96,v:.2,w:'sawtooth'});break;
   case'custode':T(73.4,1,{to:69,v:.24,w:'sawtooth',a:.03});T(110,.9,{v:.12,w:'square',a:.05,d:.1});N(.2,{f:300,v:.3});break;
   case'tread':T(62,.12,{to:36,v:.2,w:'sine'});N(.05,{f:260,v:.12});break;
   case'zero':T(740,.5,{to:110,v:.1,w:'sine'});break;
   case'hush':T(55,1.2,{v:.12,w:'sine',a:.2});break;
   case'rumble':N(1.7,{f:90,to:220,v:.5,ft:'lowpass',a:.4});T(41,1.7,{to:33,v:.3,w:'sawtooth',a:.3});break;
   case'march':T(120,.05,{to:60,v:.1});break;
  }},
 scale:[[0,3,5,7,10],[0,1,5,7,8],[0,2,3,7,9],[0,1,4,7,11],[0,2,5,7,10],[0,1,4,5,7],[0,1,3,7,10],[0,2,3,7,8]],root:[55,49,58.27,51.91,61.74,65.41,46.25,49],
 // called 16 times per breath
 step(i,m){if(!this.ctx||this.ctx.state!=='running')return;if(BGM.on||BGM.demo){for(const d of this.drone)d.q.gain.setTargetAtTime(0,this.ctx.currentTime,.4);return;} // a boss theme is playing
  const b=m.biome|0,rt=this.root[b],sc=this.scale[b],inten=m.inten;
  const n=(d,o)=>rt*Math.pow(2,(sc[((d%5)+5)%5]+12*F(d/5)+(o||0)*12)/12);
  if(i===0){this.tone(rt,1.1,{m:1,v:.32,w:'sine'});}
  if(i===8){this.tone(rt*2,.7,{m:1,v:.2,w:'triangle',to:rt*1.98});if(m.fight)this.nz(.16,{m:1,f:180,v:.5,ft:'lowpass'});}
  if(m.sages){ // no tune of their own: only the breath, and off-beat scraps from the places whose power you carry
    for(const k of m.sages)if((i*5+m.bar*3+k*4)%16===2||(i*3+m.bar*7+k*5)%16===6)this.tone(this.root[k]*Math.pow(2,(this.scale[k][(i+m.bar)%5]+24)/12),.13,{m:1,d:.03+.05*k,v:.07,w:['triangle','square','sawtooth','sine','sine','triangle','sine','triangle'][k]});
  }else if(m.fight){
    if(i%4===0)this.tone(66,.1,{m:1,v:.3,to:36,w:'sine'});
    if(inten>0&&i%2===1)this.nz(.025,{m:1,f:7000,v:.05+.02*inten,ft:'highpass'});
    if(i%8===4)this.nz(.09,{m:1,f:1400,v:.13});
    const pat=[0,-1,0,2,-1,0,3,-1,1,-1,1,4,-1,3,2,-1][(i+m.bar*3)%16];
    if(pat>=0&&(inten>0||i%4===0))this.tone(n(pat,1),.16,{m:1,v:.08,w:b===0||b>3?'triangle':'square'});
  }
  if(!m.sages&&i%8===0&&(m.bar*7+i)%3===0)this.tone(n((m.bar*3+i/8)%7,3),1.8,{m:1,v:.045,w:'sine',a:.12});
  if(inten>1&&i===10)this.tone(n(1,2),1.2,{m:1,v:.035,w:'sawtooth',to:n(0,2)});
  const t=this.ctx.currentTime;this.drone.forEach((d,k)=>{d.o.frequency.setTargetAtTime(rt*[1,1.5,2.006][k],t,.4);d.q.gain.setTargetAtTime(m.menu?.05:.045+.015*inten,t,.5);d.l.frequency.setTargetAtTime(140+(i<8?i*22:(16-i)*22)+inten*50,t,.15);});
 },
 // resonance notches close the music filter; warnings live on the effects bus and stay clear
 k:0,muf:false,base(){return[9000,3200,1500,650,650][this.k];},
 dk:-1,res(k){if(this.dk>=0)k=this.dk;if(k===this.k)return;this.k=k;if(this.ctx&&!this.muf)this.lp.frequency.setTargetAtTime(this.base(),this.ctx.currentTime,.25);},
 hd:false,nudge(v){if(this.ctx)this.mus.gain.setTargetAtTime(this.lev('amb')*(v||this.hd?.55:1),this.ctx.currentTime,v?.04:.25);}, // the music steps back under a trophy
 hold(v){this.muf=this.hd=!!v;if(!this.ctx)return;const t=this.ctx.currentTime;this.lp.frequency.setTargetAtTime(v?1500:this.base(),t,.1);this.mus.gain.setTargetAtTime(this.lev('amb')*(v?.55:1),t,.12);}, // a light duck while he talks
 muffle(v){this.muf=!!v;this.hush(false);if(v)this.rain(0);if(this.ctx)this.lp.frequency.setTargetAtTime(v?420:this.base(),this.ctx.currentTime,.08);}
};
