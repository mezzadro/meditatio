// Boss music, synthesised. Every theme cuts the breath into its own number of steps, so each has its own metre and speed and still leans where the danger does.
// Patterns are strings, one character a step: a digit or letter is a pitch in semitones over the root (base 36), - holds it, . is silence. Shorter strings repeat.
// Drums: x light, X accented. Three strings are the three intensities: the boss's phases, or the Sages that have fallen.
// prog: the chord under each equal part of the breath, for the four lines A1 A2 B1 B2. up: how far the third phase lifts the key.
const TUNES={
 0:{name:{it:'Radice che corre',en:'Running Root'},n:36,beat:3,bass:33,lead:69,scale:[0,2,3,5,7,8,10],up:3,ld:'wood',ap:'wood',
  tune:['0.03.5--7..53.50..0.03.5--8..75.35..','0.03.5--7..ac.a7..8.75.7--5..32.30..','c----a8--7----57..a----87--5----35..','c----fe--c----ac..8.87.75.53.32.20..'],
  prog:[[0,0,-4,-2],[0,3,-4,-5],[-4,-2,0,0],[-4,-2,-5,-5]],bs:['0.00.0','0.00.c0.00.7','00c00c00700c'],arp:'0.12.31.23.2',
  k:['x.....x.x...','x..x..x.xx..','x.xx.xx.xx.x'],s:['...X..','...X.x','...X.xx..X.x'],h:['..x','x.x','xxx'],m:['x.x...x..x..','x.xx..x.xx.x','xxxx.xxxxx.x'],mt:'tom'},
 1:{name:{it:'Adunata',en:'Muster'},n:32,beat:4,bass:31,lead:67,scale:[0,1,3,5,6,8,10],up:2,ld:'brass',ap:'stab',
  tune:['0..3..5.8-7.5.3.0..3..5.6-5.3.1.','0..3..5.8-a.c.a.8..7..5.3.1.0...','c-.c.cc.a-8-7-5-8-.8.88.7-5-3-1-','5-.5.55.6-8-a-b-c...b...a.8.7.1.'],
  prog:[[0,-4,0,1],[0,-4,-2,0],[-4,-2,-4,1],[-7,-7,-5,-5]],bs:['0.0.0.0.0.0.0.0.','000c000c000c0070','00c000c000c0c070'],arp:'0..0..2.0..0.3.2',
  k:['x...x...','x...x..x','x.x.x.xx'],s:['..x.X.xx','x.x.X.xxx.x.X.xX','xxx.X.xXxxxxX.XX'],h:['..x.','x.x.','xxxx'],m:['X...............','X.......X.....X.','X...X...X...X.X.'],mt:'metal'},
 2:{name:{it:'Quaranta piani',en:'Forty Floors'},n:40,beat:4,bass:29,lead:65,scale:[0,2,3,5,7,8,11],up:2,ld:'pulse',ap:'key',
  tune:['0.3.7.b.7.3.0.3.8-7.0.3.7.b.7.3.2.3.5-2.','0.3.7.b.c.b.7.3.8-7.5.8.b.e.b.8.7.5.3-2.','f---e-c-b-c-----7-8-a---8-7-5-7-----3-5-','8---7-5-3-5-7-8-a-b-c.c.b.b.8.8.7.7.5.2.'],
  prog:[[0,-5],[0,-7],[-4,-2],[-7,-5]],bs:['0...0.0...7.7...0.7.','0.0c0.0.0c7.7.7.c.7.','00c000c000c07770c07c'],arp:'0.1.2.3.2.1.3.2.1.2.',
  k:['x.....x...x.......x.','x...x.x...x...x...x.','x.x.x...x.x.x...x.xx'],s:['....X.......X.......','....X.......X...x.X.','....X.x.....X.x.X.XX'],h:['x.xx..x.xx','xxx.x.xxx.','xxxxxxxxxx'],m:['..................X.','........X.........X.','..X.....X.....X...X.'],mt:'bell'},
 3:{name:{it:'Quorum',en:'Quorum'},n:48,beat:4,bass:28,lead:64,scale:[0,2,3,5,7,8,10,11],up:0,ld:'brass',ap:'choir',
  tune:['c---j-----h-f-h-f---k-----j-h-j-m-k-j-h-f-e-f-c-','k---j-h-f-h-----j---h-f-e-f-----f-h-f-e-c-b-c---','c---j-----h-f-h-f---k-----j-h-j-m-k-j-h-f-e-f-c-','k---j-h-f-h-----j---h-f-e-f-----f-h-f-e-c-b-c---'],
  prog:[[0,-4,-5],[-7,3,-5],[0,-4,-5],[-7,3,-5]],bs:['0.....0.....','0..0..0.0...','0.00.00.0.0c'],arp:'0.1.2.1.',
  voice:{archive:['0.7.c.7.3.7.c.7.8.c.f.c.7.a.e.a.5.8.c.8.7.b.e.b.','organ'],protocol:['0--7-00-8--7-55-0--7-00-a--8-77-5--8-55-7--2-77-','brass'],threshold:['c---------------f-------c-------b-------e-------','choir']},
  k:['x...........','x.....x.....','x...x...x..x'],s:['............X...........','......X.....','....X.......X..x'],h:['........','..x...x.','..x.x.xx'],m:['X...............................................','X.......................X.......................','X.......X...X...X.......X...X...X.......X...X.X.'],mt:'gong'},
 4:{name:{it:'Vetro',en:'Glass'},n:48,beat:4,bass:35,lead:71,scale:[0,2,3,6,7,8,11],up:1,ld:'glass',ap:'glass',arpAll:true,
  tune:['0---..3-2---..7-6---..3-2-----..0---..3-2---..b-','0---..3-2---..7-b---a-7-6-7-----6-3-2-3---2-0---','e---f-e-b-----7-c---d-c-7-----6-7-8-7-6-3-6-7---','e---f-e-i-----h-f---e-b-c-b-7---6.7.6.3.2.3.0---'],
  prog:[[0,-4,-5],[0,3,-5],[-5,-4,-5],[0,-4,-5]],bs:['0.....0.0.....0.','0.0.0.0.0.0.0.7.','000c000c000c070c'],arp:'0123213201232132',
  k:['x.......x.......','x...x...x...x...','x...x...x..xx...'],s:['........X.......','....X.......X...','....X..x....X.xx'],h:['..x...x.','x.xxx.xx','xxxxxxxx'],m:['X.....x...x.....','x.....X...x...x.','X..x..X..x..X.x.'],mt:'ice'},
 5:{name:{it:'Sette passi',en:'Seven Steps'},n:42,beat:2,bass:38,lead:62,scale:[0,1,4,5,7,8,10],up:3,ld:'reed',ap:'oud',
  tune:['0-1-4---5-4-1-4-5-7---8-7-5-4-1-0-----1-0-','7---8-7-5-4-5-4---5-4-1-0-1-0-1-4-1-0-----','c---d-c-a-8-a-8---a-8-7-5-7-5-7-8-7-5-4-1-','c-d-g-d-c-a-8-7-8-a-8-7-5-4-5.4.1.0-------'],
  prog:[[0,0,0],[0,1,0],[-7,1,0],[-7,1,0]],bs:['0.....0...7...','0...0.0.7.7.c.','0.0c0.0c7.7.c7'],arp:'0..1..2.3.2.1.',
  k:['x.....x...x...','x...x.x...x..x','x..xx.x.x.x..x'],s:['....X.....X.X.','...xX..x..X.Xx','x.xxX.xxX.XxXx'],h:['x...x...x.x...','x.x.x.x.x.x.x.','xxxxxxxxxxxxxx'],m:['..x..x..x..x.x','x.x..x.xx..x.x','xxx.xx.xxx.xxx'],mt:'tek'},
 6:{name:{it:'Due atmosfere',en:'Two Atmospheres'},n:32,beat:4,bass:30,lead:66,scale:[0,2,3,5,6,7,10],up:1,ld:'deep',ap:'bubble',
  tune:['0-----6-5-----3-2-----3-0-------','0-----6-7-----a-9-----6-5-3-2-1-','c--b--a--7--6-3-5--6--7--a--9-6-','c--b--a--c--f-e-c--9--6--3--2-1-'],
  prog:[[0,-4],[0,-2],[-4,-5],[-4,-5]],bs:['0.0.0.0.0.0.0.0.','0.000.000.000.00','00c000c000c00070'],arp:'0..2..1..3..2.1.',
  k:['x..x............','x..x......x.....','x..x..x.x..x..x.'],s:['........X.......','........X......x','....X.......X..x'],h:['....x.......x...','..x...x...x...x.','x.xxx.xxx.xxx.xx'],m:['X...............................','X...............X...............','X.......X.......X.......X.....X.'],mt:'sonar'},
 7:{name:{it:'Undici scaffali',en:'Eleven Cases'},n:44,beat:11,bass:35,lead:71,scale:[0,2,3,5,7,8,11],up:3,ld:'organ',ap:'key',
  tune:['0---7---5.32---3---5..7---c---b.87---5---3.2','0---7---8.7c---b---c..8.7.5.3.2.30-------0.2','c.c.c.b.c.ef---e---c..8.8.8.7.8.bc---b---7..','f---e---c.bc---8---7.53.5.7.8.b.ce---b------'],
  prog:[[0,-5,-4,-5],[0,-4,-7,0],[0,-4,-7,-5],[-4,-7,0,-5]],bs:['0...0...0..','0.0.0.0.0.c','00c000c00c7'],arp:'0..1.2..3.2',
  k:['x...x...x..','x...x.x.x..','x.x.x.x.xx.'],s:['........X..','....X...X..','....X..xX.x'],h:['..x...x...x','x.x.x.x.x.x','xxxxxxxxxxx'],m:['X...........................................','X.....................X.....................','X..........x..........X..........x..........'],mt:'gong'}};
const PITCH='0123456789abcdefghijklmnopqrstuvwxyz',semi=ch=>PITCH.indexOf(ch),midi=m=>440*Math.pow(2,(m-69)/12);
const LAYERS=['drums','bass','lead','chords','fx'],LAYER_V={drums:.5,bass:.3,lead:.85,chords:.55,fx:.5};
const FORM=[[0,1,0,1,2,3],[0,1,2,3],[2,3,0,1]]; // the third phase starts from the refrain
const LOUD=[.6,.68,.7,.52,.8,.58,.62,.6],DIP={warn:.25,espit:.35,throb:.4,pulse:.5,alarm:.4,gaze:.35,phase:.5,hurt:.5,stamp:.5,sync:.5};
const BGM={c:null,on:false,id:-1,bad:false,mute:{},solo:null,
 build(c,dest,noise){ // layers > pump (bass and chords breathe under the kick) > glue > env > the music bus, so every filter, duck and fader of the game still rules it
  this.c=c;this.noise=noise;const G=(v,to)=>{const q=c.createGain();q.gain.value=v;if(to)q.connect(to);return q;};
  this.dp=G(1,dest);this.env=G(0,this.dp);const glue=c.createDynamicsCompressor();glue.threshold.value=-16;glue.ratio.value=3;glue.attack.value=.004;glue.release.value=.12;glue.connect(this.env);
  this.lay={};for(const k of LAYERS)this.lay[k]=G(LAYER_V[k],glue);this.pump=G(1,null);this.pb=G(1,this.lay.bass);this.pc=G(1,this.lay.chords);
  this.dl=c.createDelay(1);this.fb=G(.32,this.dl);const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=500;this.snd=G(.26,this.dl);this.dl.connect(hp);hp.connect(this.fb);hp.connect(this.lay.lead);
  this.vox=G(1);for(const[f,q,v]of[[620,5,1.5],[1080,7,1],[2600,8,.5]]){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const a=G(v,this.pc);this.vox.connect(b);b.connect(a);}}, // a throat: three formants
 // one note: oscillators [wave, ratio, cents] through a closing filter
 v(bus,f,t,d,o){const c=this.c,q=c.createGain(),l=c.createBiquadFilter(),r=o.r||.05,e=t+d+r,a=o.a||.004,p=q.gain;l.type='lowpass';l.Q.value=o.q||.7;l.frequency.setValueAtTime(o.f||6000,t);if(o.to)l.frequency.exponentialRampToValueAtTime(o.to,t+(o.ft||.12));
  p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(o.v,t+a);p.setTargetAtTime(o.v*(o.s===undefined?.6:o.s)+.0001,t+a,o.dc||.1);p.setTargetAtTime(.0001,Math.max(t+a,t+d),r/3);l.connect(q);q.connect(bus);if(o.echo)q.connect(this.snd);
  let vb=null;if(o.vib&&d>.2){vb=c.createOscillator();const vg=c.createGain();vb.frequency.value=5.6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(o.vib,t+Math.min(d,.35));vb.connect(vg);vb.start(t);vb.stop(e);vb.g=vg;}
  for(const[w,k,ct]of o.w){const s=c.createOscillator();s.type=w;s.frequency.setValueAtTime(f*k*(o.sc||1),t);if(o.sc)s.frequency.exponentialRampToValueAtTime(f*k,t+(o.st||.05));s.detune.value=(ct||0)+(o.det||0);if(vb)vb.g.connect(s.detune);s.connect(l);s.start(t);s.stop(e);}},
 fm(bus,f,t,d,o){const c=this.c,m=c.createOscillator(),i=c.createGain(),s=c.createOscillator(),q=c.createGain();m.frequency.value=f*o.k;i.gain.setValueAtTime(f*o.i,t);i.gain.exponentialRampToValueAtTime(f*.05,t+d*.6);s.frequency.value=f;s.detune.value=o.det||0;m.connect(i);i.connect(s.frequency);
  q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(o.v,t+.002);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(bus);if(o.echo)q.connect(this.snd);m.start(t);s.start(t);m.stop(t+d);s.stop(t+d);},
 nz(bus,t,d,o){const c=this.c,s=c.createBufferSource(),l=c.createBiquadFilter(),q=c.createGain();s.buffer=this.noise;s.loop=true;l.type=o.ft||'bandpass';l.Q.value=o.q||.8;l.frequency.setValueAtTime(o.f,t);if(o.to)l.frequency.exponentialRampToValueAtTime(o.to,t+d);
  q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(o.v,t+(o.a||.001));q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l);l.connect(q);q.connect(bus);s.start(t,Math.random()*.7);s.stop(t+d+.01);},
 kick(t,v,id){const D=this.lay.drums,lo=id===6;this.v(D,lo?38:46,t,.13,{w:[['sine',1]],v:v*.85,s:.2,dc:.05,sc:lo?2.6:3.8,st:.055,f:9000,r:.07});if(!lo)this.nz(D,t,.012,{f:3200,v:v*.5});
  for(const q of[this.pb.gain,this.pc.gain]){q.setValueAtTime(q===this.pb.gain?.42:.55,t);q.linearRampToValueAtTime(1,t+.15);}},
 snare(t,v,id){const D=this.lay.drums;if(id===5){this.nz(D,t,.07,{f:1900,to:900,v:v*.85,q:1.3});this.v(D,330,t,.03,{w:[['triangle',1]],v:v*.35,sc:1.6,s:.1});return;}if(id===6){this.nz(D,t,.24,{f:900,to:300,v:v*.75,q:.9});this.v(D,110,t,.08,{w:[['sine',1]],v:v*.5,sc:1.6});return;}
  this.nz(D,t,id===1?.09:.14,{f:id===4?3400:2100,v:v*.9,q:.5});this.v(D,185,t,.04,{w:[['triangle',1]],v:v*.55,sc:1.7,s:.2});if(id===3)this.v(D,82,t,.2,{w:[['sine',1]],v:v*.8,sc:1.9,st:.09,s:.4});},
 hat(t,v,id){const D=this.lay.drums;if(id===2)this.nz(D,t,.016,{f:2700,v:v*.6,q:1.6});else if(id===6)this.nz(D,t,.05,{f:1300,v:v*.3});else this.nz(D,t,id===5?.045:.028,{f:id===5?5200:7800,v:v*.28,ft:'highpass'});},
 perc(k,t,v,i,f){const D=this.lay.drums;if(k==='tom')this.v(D,[98,131,98,165,131,110][i%6],t,.09,{w:[['sine',1],['triangle',1]],v:v*.38,sc:1.5,s:.3,r:.08});
  else if(k==='metal'){for(const r of[1,1.47,2.09,2.76])this.fm(D,310*r,t,.22,{k:1.41,i:2.2,v:v*.09});this.nz(D,t,.05,{f:4200,v:v*.25});}
  else if(k==='bell')this.fm(this.lay.fx,midi(f+31),t,.7,{k:3.01,i:1.2,v:v*.2});
  else if(k==='gong')for(const r of[1,1.52,2.31])this.fm(this.lay.fx,82.4*r,t,2.6,{k:1.41,i:1.6,v:v*.2});
  else if(k==='ice')this.fm(this.lay.fx,2640+(i*7%5)*330,t,.13,{k:2.76,i:1.4,v:v*.09});
  else if(k==='tek')this.v(D,[620,760,540][i%3],t,.018,{w:[['triangle',1]],v:v*.3,sc:1.3,s:.1,r:.03});
  else if(k==='sonar')this.fm(this.lay.fx,1108,t,1.5,{k:1,i:.25,v:v*.13,echo:true});},
 // timbres
 inst(k,f,t,d,v,bus,det){const L=bus||this.lay.lead,e=!bus;switch(k){
  case'wood':this.v(L,f,t,d,{w:[['sawtooth',1,-6],['square',1,6]],v:v*.3,f:Math.min(9000,f*9),to:f*3,ft:.09,s:.45,dc:.07,det,echo:e,vib:e?14:0});this.v(L,f*2,t,.03,{w:[['triangle',1]],v:v*.22,s:.05,dc:.02});break;
  case'brass':this.v(L,f,t,d,{w:[['sawtooth',1,-9],['sawtooth',1,9],['square',.5]],v:v*.26,f:f*2.2,to:Math.min(9000,f*7),ft:.05,s:.7,a:.008,det,echo:e,vib:e?16:0});break;
  case'stab':this.v(L,f,t,Math.min(d,.09),{w:[['sawtooth',1,-8],['sawtooth',1,8]],v:v*.24,f:f*8,to:f*2,s:.4,det});break;
  case'pulse':this.v(L,f,t,d,{w:[['square',1,-5],['square',1.003],['sawtooth',2,4]],v:v*.19,f:7000,to:f*4,ft:.1,s:.55,det,echo:e,vib:e?10:0});break;
  case'key':this.v(L,f,t,.05,{w:[['square',1]],v:v*.17,f:5200,to:1400,s:.2,dc:.03,det});break;
  case'glass':this.fm(L,f,t,Math.max(.28,d*1.2),{k:3.5,i:1.7,v:v*.28,det,echo:e});if(e)this.v(L,f,t,d,{w:[['sawtooth',1,-7],['sawtooth',1,7]],v:v*.17,f:f*6,s:.7,a:.01,det,vib:14});break;
  case'reed':this.v(L,f,t,d,{w:[['sawtooth',1],['square',1,7]],v:v*.25,f:f*4,to:f*6,q:3.5,s:.75,sc:.94,st:.045,a:.008,det,echo:e,vib:e?26:0});break;
  case'oud':this.v(L,f,t,.12,{w:[['sawtooth',1],['triangle',1,8]],v:v*.24,f:f*9,to:f*2,s:.25,dc:.05,sc:1.03,st:.02,det});break;
  case'deep':this.v(L,f,t,d,{w:[['sawtooth',1,-11],['triangle',1],['sawtooth',1,11]],v:v*.27,f:f*3,to:f*5,ft:.2,s:.8,a:.015,sc:.97,st:.07,det,echo:e,vib:e?20:0});break;
  case'bubble':this.v(L,f,t,.07,{w:[['sine',1]],v:v*.3,sc:.6,st:.05,s:.4,f:4000,det});break;
  case'organ':this.v(L,f,t,d,{w:[['square',.5],['square',1,5],['triangle',2]],v:v*.17,f:3200,s:.7,det});break;
  case'choir':for(const c of[-10,9])this.v(bus?this.vox:L,f,t,d,{w:[['sawtooth',1,c],['sawtooth',.5,-c]],v:v*.5,f:4200,s:.9,a:.06,r:.18,det:(det||0),vib:12});break;}},
 bassNote(id,m,t,d,v){const f=midi(m),sub=id===6;this.v(this.pb,f,t,d,{w:id===6?[['sine',1],['sawtooth',1,4]]:id===5?[['triangle',1],['square',1,5]]:[['sawtooth',1,-5],['square',1,5]],v:v*.5,f:id===1||id===2?1900:id===6?520:1300,to:id===6?170:320,ft:.1,q:id===2?4:2,s:.55,dc:.08,r:.03});
  if(sub||f<60)this.v(this.pb,f*(f<44?2:1),t,d,{w:[['sine',1]],v:v*.3,s:.8,r:.03,f:900});},
 // one step of the theme at an exact moment. S: {lv,p 0..2,fb breath since the start,seal,crit,k,sg}
 step(S,i,t,sd){const id=S.lv,M=TUNES[id],n=M.n,p=S.p,at=(s,j)=>s[j%s.length],intro=S.fb<=0,F0=FORM[p],line=F0[(intro?0:S.fb-1)%F0.length],up=p===2?M.up:0,R0=M.bass+up,LR=M.lead+up,C=M.prog[line],ch=C[F(i*C.length/n)],cs=i%(n/C.length)===0,drum=!S.seal,snap=m=>M.scale.includes(((m%12)+12)%12)?m:m-1;
  const hit=(s,j)=>{const c=at(s,j);return c==='X'?1:c==='x'?.55:0;},V=k=>.9+.1*Math.cos(i*TAU/(M.beat*2))*k;let a;
  if(drum){if(a=hit(M.k[p],i))this.kick(t,a===1?1:.85,id);if(a=hit(M.s[p],i))this.snare(t,a*.62,id);if(a=hit(M.h[p],i))this.hat(t,a*(i%M.beat?.8:1.2),id);if(a=hit(M.m[p],i))this.perc(M.mt,t,a,i,R0);
   if(S.crit&&!(i%2))this.hat(t,1.1,4);}
  else if(i%12===0)this.kick(t,.8,3);
  if(i===0&&(S.fresh||!intro&&(S.fb-1)%F0.length===0)){this.nz(this.lay.fx,t,1.5,{f:5200,to:2600,v:.34,q:.3});if(id===3)this.perc('gong',t,1,0,0);}
  if(i===n/2&&drum){this.nz(this.lay.fx,t,.35,{f:6200,to:3800,v:.2,q:.6});this.kick(t,.7,id);} // the peak of the breath, always marked: it is when the shots land
  if(i>=n*.75&&!(i%2)&&(intro||(S.fb-1)%F0.length===F0.length-1))this.nz(this.lay.fx,t,sd*2,{f:900+5200*(i/n-.75)*4,v:.05+.2*(i/n-.75)*4,q:1.2}); // a push into the next round
  const b=at(M.bs[p],i);if(drum&&b!=='.')this.bassNote(id,R0+(ch>4?ch-12:ch)+semi(b),t,sd*.9,1);
  if(cs){const third=M.scale.includes(((ch+3)%12+12)%12)?3:4,len=n/C.length*sd*.96,notes=p||id===3?[0,7,12,12+third]:[0,7,12];for(const q of notes)id===3?this.inst('choir',midi(R0+12+ch+q),t,len,S.seal?.2:.15+.05*p,this.pc):this.v(this.pc,midi(R0+(id===4?24:12)+ch+q),t,len,{w:[['sawtooth',1,-7],['sawtooth',1,7]],v:.075,f:id===6?600:1100+350*p,s:.8,a:.03,r:.08});}
  const tones=()=>{const third=M.scale.includes(((ch+3)%12+12)%12)?3:4;return[0,third,7,12];};
  if((p>0||M.arpAll)&&id!==3&&!intro){const q=at(M.arp,i);if(q!=='.')this.inst(M.ap,midi(LR+(id===4?12:0)+ch+tones()[+q]),t,sd*.9,id===4?.42:.46,this.lay.chords);}
  if(S.k>=2&&i%M.beat===0)for(const q of[0,6])this.v(this.pc,midi(R0+12+q),t,sd*M.beat*.5,{w:[['sawtooth',1,q]],v:.05+.035*(S.k-2),f:900,s:.5}); // the bar is filling: a tritone starts knocking
  if(S.crit&&drum)this.inst(id===6?'bubble':'glass',midi(LR+12+snap(ch+tones()[(i*3)%4])),t,sd*.8,id===6?.6:.34,this.lay.fx); // three seconds in which everything lands: a bright line on every step
  const sing=(s,ins,root,v,bus,det)=>{const c=s[i];if(c==='.'||c==='-'||c===undefined)return;let l=1;while(s[i+l]==='-')l++;this.inst(ins,midi(root+semi(c)),t,l*sd*.94,v,bus,det);};
  if(id===3){this.quorum(S,i,t,sd,sing,snap);if(p<2)return;}
  if(!intro&&drum){const s=M.tune[line],v=S.k>2?.8:1;sing(s,M.ld,LR,v*V(1));if(p===2)sing(s,id===3?'choir':M.ap==='glass'?'glass':'pulse',LR+(id===4||id===3?0:12),id===3?.3:.34,id===3?this.pc:this.lay.lead);if(p===2&&id===7)sing(s,'choir',LR-12,.5,this.pc);}},
 // the Sages: one voice a power. Three alive take turns, out of tune with each other; two sing together; one holds all three, and then the theme itself arrives over them
 quorum(S,i,t,sd,sing,snap){const M=TUNES[3],Q=S.sg;if(!Q||S.seal)return;const n=Q.v.length;Q.v.forEach((pw,j)=>{if(n===3&&(S.bar%3)!==j)return;const list=n===3?pw.slice(0,1):n===2?[pw[S.bar%pw.length]]:pw;
    list.forEach((w,h)=>{const q=M.voice[w];if(q)sing(q[0],q[1],M.lead+(w==='archive'?0:w==='protocol'?(n===1?-12:0):-12),n===1?.42:.85,w==='threshold'?this.pc:n===1?this.lay.chords:undefined,(j-1)*24*Q.inter+h*3);});});
  const quote=(ids,ins,v,when)=>{if(!ids.length||S.fb%4!==when)return;const T=TUNES[ids[(S.fb>>2)%ids.length]],s=T.tune[0],j=F(i*T.n/M.n);if(i&&F((i-1)*T.n/M.n)===j||j>=T.n/2)return;const c=s[j];if(c==='.'||c==='-'||c===undefined)return;this.inst(ins||T.ld,midi(M.lead+snap(semi(c))),t,sd*2.5,v,this.lay.lead);};
  quote(Q.left,null,.5,3);quote(Q.with,'glass',.6,1); // who was handed over comes back in their own voice, who was spared rings
  Q.st.forEach(k=>{if((i*5+S.bar*3+k*4)%48===2||(i*3+S.bar*7+k*5)%48===6)this.inst(TUNES[k].ap,midi(M.lead+12+snap(M.scale[(i+S.bar)%5])),t,.13,.4,this.lay.fx);});}, // stolen powers: scraps off the beat, as before
 // ---- the clock -------------------------------------------------------------------------------
 // steps are placed ahead at exact audio times; the game's clock only steers them, so frames never shake the rhythm and a hit stop still holds it
 T:0,off:null,nx:0,s0:0,cur:0,LOOK:.11,
 start(S){const c=this.c,t=c.currentTime,q=this.env.gain;if(this.fl!==1)this.low(1);this.on=true;this.id=S.lv;this.off=null;this.T=0;this.nx=null;this.lp=S.p;this.ls=!!S.seal;this.s0=S.bar;this.fresh=true;q.cancelScheduledValues(t);q.setValueAtTime(q.value,t);q.linearRampToValueAtTime(LOUD[S.lv],t+.08);this.apply();},
 // a warning outranks the tune: the music gets out of its way for a blink
 dip(k){const d=DIP[k];if(!this.on||!d)return;const q=this.dp.gain,t=this.c.currentTime;q.cancelScheduledValues(t);q.setTargetAtTime(d*this.fl,t,.004);q.setTargetAtTime(this.fl,t+.11,.05);},
 // absolute silence holds the music down; a warning dips from there and comes back there
 fl:1,low(v){this.fl=v;if(!this.c||!this.dp)return;const q=this.dp.gain,t=this.c.currentTime;q.cancelScheduledValues(t);q.setTargetAtTime(v,t,v<1?.03:.09);},
 stop(kind){if(!this.on)return;if(this.fl!==1)this.low(1);this.on=false;const c=this.c,t=c.currentTime,q=this.env.gain,M=TUNES[this.id];q.cancelScheduledValues(t);
  if(kind==='win'){q.setValueAtTime(LOUD[this.id],t);q.setTargetAtTime(0,t+.35,.35);try{this.kick(t+.02,1,0);this.snare(t+.02,.9,this.id);this.nz(this.lay.fx,t+.02,1.6,{f:4200,to:900,v:.4,q:.3});const r=M.bass+(this.lp===2?M.up:0);for(const k of[0,12,19,24])this.v(this.lay.chords,midi(r+k),t+.02,.9,{w:[['sawtooth',1,-8],['sawtooth',1,8]],v:.2,f:3000,to:300,ft:.9,s:.7,r:.5});}catch(e){}}
  else{q.setValueAtTime(q.value,t);q.linearRampToValueAtTime(0,t+(kind==='cut'?.02:.5));}
  this.id=-1;},
 apply(){if(!this.c)return;const t=this.c.currentTime;for(const k of LAYERS)this.lay[k].gain.setTargetAtTime(this.solo?this.solo===k?LAYER_V[k]:0:this.mute[k]?0:LAYER_V[k],t,.01);},
 tick(S,dt,run){ // S also carries pos 0..1 in the breath, bar, P seconds. run: whether the breath moved in this step
  const c=this.c;if(!c||this.bad)return;if(c.state!=='running'){this.off=null;return;}
  const pos=S.bar+S.pos;if(!this.on||this.id!==S.lv||pos<this.cur-.02)this.start(S);this.cur=pos;if(run)this.T+=dt; // a breath that went back is a room started over
  const now=c.currentTime,raw=now-this.T;if(this.off===null||Math.abs(raw-this.off)>.06)this.off=raw;else this.off+=(raw-this.off)*.05;
  const n=TUNES[S.lv].n,sd=S.P/n,cur=S.bar*n+S.pos*n;if(this.nx===null||this.nx<cur-1.5||this.nx>cur+n)this.nx=Math.ceil(cur-.001);
  if(S.p!==this.lp||!!S.seal!==this.ls){this.lp=S.p;this.ls=!!S.seal;this.s0=F(this.nx/n)+(this.nx%n?0:-1);this.fresh=true;} // a new phase: what is left of this breath pushes, and the next one opens the new form
  this.dl.delayTime.value=Math.min(.9,sd*TUNES[S.lv].beat*.75);
  if(!run)return;
  while(this.nx<cur+this.LOOK/sd){const i=this.nx%n,bar=F(this.nx/n),t=Math.max(now+.002,this.T+this.off+(this.nx-cur)*sd);
   this.step(Object.assign({},S,{fb:bar-this.s0,bar,fresh:this.fresh&&i===0}),i,t,sd);if(i===0)this.fresh=false;this.nx++;}},
 // what must be true again once a fight is over
 status(){const A=AU,bad=[];if(!A.ctx)return['no audio'];const eq=(k,p,v)=>{if(Math.abs(p.value-v)>.02*Math.max(1,v))bad.push(k);};if(this.on)bad.push('theme');eq('env',this.env.gain,0);eq('dip',this.dp.gain,1);eq('duck',A.duck.gain,1);eq('fade',A.fd.gain,1);eq('gaze',A.cutG.gain,1);if(!A.muf)eq('filter',A.lp.frequency,A.base());if(A.hd)bad.push('hold');for(const k of LAYERS)eq(k,this.lay[k].gain,LAYER_V[k]);if(this.solo||Object.values(this.mute).some(Boolean))bad.push('solo/mute');return bad;},
 reset(){this.mute={};this.solo=null;this.stop('cut');this.apply();}
};
// which theme the moment asks for, or null
function musicState(){if(screen!=='play'||!run||!rm||!pl||rm.type!=='core'||!GS.fight||GS.cs||GS.over||GS.thr||GS.deadT||CS.pv||!bosses.length||bosses.every(b=>b.dead)||!TUNES[run.level])return null;
 const S={lv:run.level,p:clamp((GS.bp|0)-1,0,2),pos:BR.t,bar:GS.bar,P:BR.P,crit:pl.syncCritTimer>0,k:resK(),seal:false,sg:null};
 if(run.level===LAST){const l=bosses.filter(b=>!b.dead);S.p=3-l.length;S.seal=sealed();S.sg={v:l.map(b=>b.powers),inter:SG.interferenceFactor,left:l.flatMap(b=>b.left).map(id=>SITTER[id]),with:SG.inheritedPowersBySide.player.map(id=>SITTER[id]),st:fragments()};}
 return S;}
let musT=-1;
function stepMusic(dt){if(!AU.ctx||BGM.bad||BGM.demo)return;
 try{const S=musicState();if(S){if(panels.length)return;const m=S.bar+S.pos,run=m!==musT;musT=m;BGM.tick(S,dt,run);}else if(BGM.on)BGM.stop(GS.over==='boss'&&screen==='play'?'win':GS.deadT||screen!=='play'?'die':'cut');}
 catch(e){BGM.bad=true;BGM.on=false;try{BGM.env.gain.value=0;}catch(x){}console.warn('Meditatio: boss music off, plain music back',e);}} // the old accompaniment takes over by itself
