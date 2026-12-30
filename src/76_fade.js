// Dissolves between screens: the picture closes in 16 px blocks, each filling through the Bayer thresholds, the switch happens on black, then it opens again.
// While one runs, the screen underneath gets no input, so a second click can neither skip a plate nor fire on the first frame. ESC still cuts it short.
const FADE={in:.2,hold:.05,out:.26,duck:.1};
let fade=null; // {t,fn,done}: done once the screen underneath has changed
function fadeTo(fn){if(fade&&!fade.done)return;fade={t:0,fn,done:false};inp.clear();AU.fade(FADE.duck,FADE.in);}
function fadeSwap(){const f=fade;f.done=true;f.t=0;f.fn();AU.fade(1,FADE.out);}
// true while it holds the loop
function stepFade(dt){const f=fade;if(!f)return false;const cut=inp.hit('back')||inp.hit('pause');
  inp.clear();for(const c of['Mouse0',...BIND.ok])delete inp.k[c]; // the key that confirmed must be pressed again
  if(cut){if(!f.done)fadeSwap();fade=null;AU.fade(1,.04);const p=panels[panels.length-1];if(p&&p.skip)p.skip();return true;}
  f.t+=dt;
  if(!f.done){if(f.t>=FADE.in+FADE.hold)fadeSwap();return true;}
  if(panels.length)panels[panels.length-1].update(); // a panel starts its own clock; the game waits on its first frame
  if(f.t>=FADE.out)fade=null;return true;}
function drawFade(){const f=fade;if(!f)return;const k=f.done?1-f.t/FADE.out:Math.min(1,f.t/FADE.in);
  for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=16){const o=BAYER[(y>>4&3)*4+(x>>4&3)]/15,l=F(clamp((k*1.7-o*.7),0,1)*16);if(l<=0)continue;dRect(x,y,16,16,P.K,l);
    if(l>3&&l<13){g.fillStyle=P.W;g.fillRect(x+6,y+6,4,4);}}}
