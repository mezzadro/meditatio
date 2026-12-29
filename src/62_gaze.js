// The Gaze: a slab of concrete with a shutter in it. Straight edges, hard steps, no curves and no glow.
const GZ=x=>Math.min(12,F((47-Math.abs(x))/2)); // half height at a distance from the middle: a slab with two points, cut at 45 degrees
function drawEye(cx,cy,o,px,py,mode,B){ // o: how far the shutter is open, 0..12 px; mode 0 looking, 1 locking, 2 locked
  const red='#C53030',ac=mode?red:B.hi,hh=x=>Math.min(GZ(x),o);
  // lintel and jambs
  g.fillStyle=P.K;g.fillRect(cx-56,cy-15,112,30);g.fillStyle=P.D3;g.fillRect(cx-55,cy-14,110,28);g.fillStyle=P.D4;g.fillRect(cx-55,cy-14,110,1);g.fillRect(cx-55,cy-14,1,28);
  g.fillStyle=P.K;for(const s of[-1,1]){g.fillRect(cx+s*51-1,cy-10,2,2);g.fillRect(cx+s*51-1,cy+8,2,2);g.fillRect(cx+s*48,cy-14,1,28);}
  // socket, then the white, both in facets
  for(let x=-47;x<47;x++){const m=GZ(x+.5);if(!m)continue;g.fillStyle=P.K;g.fillRect(cx+x,cy-m-1,1,m*2+2);}
  if(o>0)for(let x=-45;x<45;x++){const h=hh(x+.5);if(h<1)continue;g.fillStyle=mode===2?red:Math.abs(x+.5)>24?P.S:P.W;g.fillRect(cx+x,cy-h,1,h*2);}
  // iris: a cut block with a slit in it
  if(o>1){const X=cx+px,Y=cy+py,c=(x,y,w,h,k)=>{const t=Math.max(y,cy-o),b=Math.min(y+h,cy+o);if(b>t){g.fillStyle=k;g.fillRect(x,t,w,b-t);}};
    const s=mode===2?1:2;c(X-9,Y-8,18,16,P.K);c(X-7,Y-6,14,12,ac);c(X-5,Y-4,10,8,P.K);c(X-s-1,Y-12,s*2+2,24,P.K);c(X-s,Y-10,s*2,20,mode===2?P.W:ac);if(mode<2)c(X-1,Y-10,2,20,P.K);c(X+5,Y-6,2,2,P.W);}
  // shutter plates: teeth meet in the middle
  if(o<12){for(let x=-46;x<46;x++){const m=GZ(x+.5);if(m<=o)continue;const t=(x+46)%8<4?1:0;g.fillStyle=(x+46)%8===0?P.K:P.D4;g.fillRect(cx+x,cy-m,1,m-o+(o?0:t));g.fillRect(cx+x,cy+o+(o?0:t),1,Math.max(0,m-o-(o?0:t)));
      if(o){g.fillStyle=P.K;g.fillRect(cx+x,cy-o-1,1,1+t);g.fillRect(cx+x,cy+o-t,1,1+t);}}
    if(!o){g.fillStyle=P.K;for(let x=-46;x<46;x++){const t=(x+46)%8<4?1:0;g.fillRect(cx+x,cy+t,1,1);}}}}
function drawGaze(z,B){const red='#C53030',S=[0,3,6,9,12],bl=F(GS.t*16)%2;
  const o=z.st==='open'?S[Math.min(4,F(z.n/.09))]:z.st==='rest'?S[z.n<.07?1:z.n<.2?0:Math.min(4,1+F((z.n-.2)/.07))]:z.st==='aim'?9:12,mode=z.st==='aim'?2:z.st==='seek'&&z.los&&z.lock>.15?1:0;
  drawEye(GAZE.ex,CAM.y+18,o,z.px,z.py,mode,B);if(z.st==='open'||z.st==='rest')return;
  const aim=z.st==='aim',ex=GAZE.ex+z.px,ey=CAM.y+32;
  // the line: dashed while it looks, whole when locked, a red cross where cover stops it
  if(!aim){if(z.los){pxLine(ex,ey,z.lx,z.ly,z.lock>.5?red:P.W,2+F(z.lock*6),4,GS.t*20);}else{pxLine(ex,ey,z.lx,z.ly,P.G,1,4);g.fillStyle=red;const x=R(z.lx),y=R(z.ly);for(let i=-3;i<=3;i++){g.fillRect(x+i,y+i,1,1);g.fillRect(x+i,y-i,1,1);}}}
  // the frame closes on the agent; its last size is exactly what gets struck
  if(z.lock<=0&&!aim)return;const e=aim?0:F((1-z.lock)*7)*2,x=R(z.x-GAZE.w/2)-e,y=R(z.y-GAZE.h/2)-e,w=GAZE.w+e*2,h=GAZE.h+e*2,c=aim?bl?P.W:red:z.lock>.5?red:P.W,n=aim?14:8;
  if(aim){dRect(x+1,y+1,w-2,h-2,red,5);pxLine(ex,ey,z.x,y,red);pxLine(ex+1,ey,z.x+1,y,P.W);}
  for(const[q,k]of[[P.K,1],[c,0]]){g.fillStyle=q;for(const X of[x,x+w-2])g.fillRect(X-k,y-k,2+k*2,n+k*2),g.fillRect(X-k,y+h-n-k,2+k*2,n+k*2);for(const Y of[y,y+h-2])g.fillRect(x-k,Y-k,n+k*2,2+k*2),g.fillRect(x+w-n-k,Y-k,n+k*2,2+k*2);}}
// optional post effects
let spC=null;function split(){if(F(GS.t*10)%4)return;const n=F(GS.t*10),y=(n*61)%(RH-26),h=8+n%3*6;spC=spC||newC(W,H);const x=spC.getContext('2d'); // now and then a band of the picture comes apart: red one pixel off
  x.globalCompositeOperation='copy';x.drawImage(cv,0,y,W,h,0,0,W,h);x.globalCompositeOperation='multiply';x.fillStyle='#C53030';x.fillRect(0,0,W,h);g.globalCompositeOperation='lighten';g.drawImage(spC,0,0,W,h,-2,y,W,h);g.globalCompositeOperation='source-over';}
function scanlines(){g.fillStyle='rgba(10,10,12,.32)';for(let y=1;y<H;y+=3)g.fillRect(0,y,W,1);}
