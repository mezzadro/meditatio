let booted=false,lastT=0,acc=0;const STEP=1/60;
onFirstInput=()=>{AU.init();};
addEventListener('pagehide',()=>saveNow());
function onBlur(){saveNow();if(!CS.pv&&screen==='play'&&!panels.length&&!GS.deadT&&booted){push(pausePanel());AU.muffle(true);}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){onBlur();if(AU.ctx)AU.ctx.suspend();}else if(AU.ctx)AU.ctx.resume();});
function update(dt){UT+=dt;
  if(stepFade(dt))return;
  if(!booted){if(inp.h.Mouse0||inp.hit('ok'))fadeTo(leaveStart);return;}
  stepTrophies(dt);
  if(typeof debugKeys==='function'&&debugKeys())return; // temporary, src/91_debug.js
  if(inp.hit('mute')&&!inp.grab){OPT.mute=!OPT.mute;saveOpt();AU.vol();}
  if(panels.length){panels[panels.length-1].update();if(screen!=='play')stepBreath(dt);}
  else if(screen==='title'){titleM.update();stepBreath(dt);}
  else if(screen==='play'){if(CS.pv&&inp.hit('pause')){inp.clear();endPreview();}else if(inp.hit('pause')&&!GS.deadT){push(pausePanel());AU.muffle(true);AU.play('ui');}else if(inp.hit('map')&&!GS.deadT&&!GS.cs&&!GS.trans&&!GS.over&&!CS.pv){push(mapPanel());AU.muffle(true);AU.play('ui');}else updatePlay(dt);}
  stepMusic(dt);
  AU.gaze(screen==='play'&&!panels.length&&!GS.cs&&!GS.deadT&&GS.gaze&&GS.gaze.st!=='open'?GS.gaze.lock:-1);
  AU.sages(screen==='play'&&!panels.length&&!GS.deadT&&sagesOn()?1:0);
  AU.wind(screen==='play'&&!GS.cs&&!GS.deadT&&stormy()?(onDesert()?.05:.15)+.85*Math.max(stormNear()*.45,visibilityMask()):screen==='play'&&!GS.deadT&&onDeep()?.1:screen==='play'&&GS.cs?GS.cs.wind||0:0);
  AU.res(screen==='play'&&pl&&rm&&!GS.cs&&!GS.deadT?resK():0);
}
const NATIVE=!!(window.chrome&&window.chrome.webview);
if(NATIVE){addEventListener('keydown',e=>{if(e.code==='F11'&&!e.repeat){e.preventDefault();toggleFull();}});if(META.seenIntroBriefing)setTimeout(()=>{AU.init();booted=true;toTitle();},50);}
function draw(){drawScreen();drawFade();}
function drawScreen(){g.setTransform(1,0,0,1,0,0);
  if(!booted){g.fillStyle=P.K;g.fillRect(0,0,W,H);txt('MEDITATIO',W/2,104,P.W,1,3);const r=10+Math.abs(Math.sin(UT*1.2))*14;pxRing(W/2,160,r,P.G,2);if(F(UT*1.6)%2===0)txt(T('boxClick'),W/2,196,P.S,1);return;}
  if(screen==='title')drawTitle();else if(screen==='play')drawPlay();else{g.fillStyle=P.K;g.fillRect(0,0,W,H);}
  if(typeof drawDebugTag==='function')drawDebugTag(); // temporary, src/91_debug.js
  for(const p of panels)p.draw();
  drawTrophyBanner();
  if(OPT.scan)scanlines();
  if((panels.length||screen!=='play')&&!inp.usePad){const x=R(inp.mx),y=R(inp.my);g.fillStyle=P.K;for(let i=0;i<8;i++)g.fillRect(x-1,y-1+i,i<7?i+3:4,1);g.fillStyle=P.W;for(let i=0;i<6;i++)g.fillRect(x,y+i,i+1,1);}
}
function loop(t){requestAnimationFrame(loop);const d=Math.min(.1,(t-lastT)/1000||0);lastT=t;if(window.__manual)return;pollPad();acc+=d;let n=0;while(acc>=STEP&&n++<6){update(STEP);inp.clear();acc-=STEP;}if(n>=6)acc=0;draw();}
resize();requestAnimationFrame(loop);
