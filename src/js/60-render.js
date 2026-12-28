function draw(){drawSeq++;
 const W=cv.width,H=cv.height;if(!W)return;
 const scale=H*camZoom/560;
 const viewW=W/scale,viewH=560/camZoom;
 camTarget=clamp(camTarget,0,camMaxX());camYTarget=camClampY(camYTarget);
 DRAW_SCALE=scale;
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high"; /* smooth picture style, no blur */
 {const wantLite=(SETTINGS.quality==="fast"||performance.now()<perfLiteUntil||drawEmaMs>13||perfEma>26)?2:(camZoom<.62||drawEmaMs>7||perfEma>15||perfScale<=.70)?1:0;
  if(wantLite>perfLite){perfLite=wantLite;perfLiteFastSince=0;}
  else if(wantLite<perfLite){const nowMs=performance.now();
   if(!perfLiteFastSince)perfLiteFastSince=nowMs;
   else if(nowMs-perfLiteFastSince>2600){perfLite=wantLite;perfLiteFastSince=0;}}
  else perfLiteFastSince=0;
  {const lite2=perfLite>=2;if(lite2ClassOn!==lite2){lite2ClassOn=lite2;
   try{document.body.classList.toggle("perfLite2",lite2);}catch(e){}}}  }
 const F={W:W,H:H,scale:scale,viewW:viewW,viewH:viewH,
  dark:darknessT(),wxNow:weatherNow(),
  snapPx:v=>Math.round(v*scale)/scale};
 F.camXs=F.snapPx(camX);F.camYs=F.snapPx(camY);
 if(perfLite>=1&&drawSceneCached(F)){cosyGrade(F);return;}
 drawStaticScene(F);drawDynamicScene(F);cosyGrade(F);}

function drawBasementSquares(q,col){
 ctx.strokeStyle=col||"rgba(255,255,255,.16)";ctx.lineWidth=1.6;ctx.setLineDash([5,5]);
 ctx.beginPath();
 for(let sx=q.x+BASE_SQ;sx<q.x+q.w-4;sx+=BASE_SQ){ctx.moveTo(sx,q.y+4);ctx.lineTo(sx,q.y+q.h-4);}
 ctx.stroke();ctx.setLineDash([]);}
function drawBasementSpaces(){
 const cost=basementSpaceCost();
 for(const sp of basementEmptySpaces()){
  const x=BASE_GX+sp.col*BASE_SQ,grow=sp.row===0?12:30,
   y=BASE_TOP+sp.row*190-grow,w=2*BASE_SQ,hh=148+grow;
  if(x+w<drawVisLeft||x>drawVisRight||y+hh<drawVisTop||y>drawVisBot)continue;
  /* a7 Concept-A buildable plot: purple wall + checker foundation,
     dashed gold outline, corner posts, one small pill — never a
     giant black EMPTY SPACE box */
  ctx.fillStyle="#3d2462";rr(x+3,y+3,w-6,hh-6,10);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.05)";
  for(let sx=x+12;sx<x+w-8;sx+=24)ctx.fillRect(sx,y+3,10,hh*.52);
  ctx.fillStyle="#f2e3c2";ctx.fillRect(x+3,y+hh*.52,w-6,hh*.14);
  ctx.fillStyle="#c9a86a";ctx.fillRect(x+3,y+hh*.52,w-6,3);
  for(let rI=0;rI<3;rI++){const ry=y+hh*.66+rI*hh*.11;
   for(let cx=x+3,i=0;cx<x+w-3;cx+=26,i++){
    ctx.fillStyle=(i+rI)%2?"#5a6d9e":"#e9e4d2";
    ctx.fillRect(cx,ry,Math.min(26,x+w-3-cx),hh*.11+.5);}}
  ctx.fillStyle="rgba(20,10,36,.38)";rr(x+3,y+3,w-6,hh-6,10);ctx.fill();
  const armed=basementUnlockArm&&basementUnlockArm.col===sp.col&&basementUnlockArm.row===sp.row;
  ctx.strokeStyle=armed?"#ffc857":"rgba(255,200,87,.75)";ctx.lineWidth=armed?3:2;
  ctx.setLineDash([8,7]);rr(x+10,y+10,w-20,hh-20,8);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle="#8a6a3a";
  for(const[cxp,cyp]of[[x+10,y+10],[x+w-10,y+10],[x+10,y+hh-10],[x+w-10,y+hh-10]]){
   ctx.fillRect(cxp-3,cyp-8,6,16);ctx.fillStyle="#c9a86a";
   ctx.beginPath();ctx.arc(cxp,cyp-9,3.4,0,7);ctx.fill();ctx.fillStyle="#8a6a3a";}
  const lbl=sp.unlocked?"🏚️ TAP TO BUILD"
   :armed?"🔓 Tap again · $"+cost:"🏚️ TAP TO BUILD · $"+cost;
  ctx.font="900 11px system-ui";ctx.textAlign="center";
  const lw=Math.min(w-36,ctx.measureText(lbl).width+24);
  ctx.fillStyle="rgba(16,18,34,.9)";rr(x+w/2-lw/2,y+hh/2-13,lw,26,13);ctx.fill();
  ctx.strokeStyle="rgba(255,200,87,.85)";ctx.lineWidth=1.6;
  rr(x+w/2-lw/2,y+hh/2-13,lw,26,13);ctx.stroke();
  ctx.fillStyle="#ffe9a8";roomNameText(lbl,x+w/2,y+hh/2+4);
  ctx.textAlign="left";}}
function drawFreezerRoom(){
 const q=basementRect("freezer");
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 /* 🧊 WALK-IN FREEZER in the style of Corey's picture: a long stainless
    commercial freezer display cabinet — curved glass end caps, tall
    glass doors with chrome handles, bright shelves of pale bottles,
    blood bags and meat trays behind the glass, frost along the bottom.
    Drawn in the game's own ink-outline style, like the morgue. Wider
    room = longer cabinet, more glass doors (4 squares max). Chopped-up
    knocked-out people go in here as 🍖 flesh + 🩸 blood. */
 const floorY=q.y+q.h-14;
 ctx.fillStyle="#1b2c3c";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h});
 ctx.save();ctx.beginPath();rr(q.x+3,q.y+3,q.w-6,q.h-6,8);ctx.clip();
 ctx.fillStyle="rgba(169,230,255,.07)";ctx.fillRect(q.x,q.y,q.w,36);
 ctx.strokeStyle="rgba(120,180,220,.16)";ctx.lineWidth=1.4;ctx.beginPath();
 for(let px2=q.x+46;px2<q.x+q.w-6;px2+=46){ctx.moveTo(px2,q.y+36);ctx.lineTo(px2,floorY);}
 ctx.stroke();
 ctx.fillStyle="#101c28";ctx.fillRect(q.x,floorY,q.w,q.y+q.h-floorY);
 ctx.fillStyle="rgba(190,225,255,.20)";ctx.fillRect(q.x,floorY,q.w,2);
 /* cold mist pooling along the floor */
 ctx.fillStyle="rgba(210,238,255,.13)";
 for(let i=0;i<Math.round(q.w/56);i++){ctx.beginPath();
  ctx.ellipse(q.x+34+i*56,floorY+5,30,5,0,0,7);ctx.fill();}
 ctx.restore();
 drawOfficeRoomShell(q,"freezer"); /* 🔴 over the room fill, under the cabinet */
 ctx.strokeStyle="rgba(169,230,255,.7)";ctx.lineWidth=2.4;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q,"rgba(169,230,255,.22)");
 /* the big display cabinet */
 const cabX=q.x+10,cabW=q.w-20,cabY=q.y+42,cabBot=floorY-2,cabH=cabBot-cabY;
 const _fc=baseItem("freezer","freezerCabinet","🧊 Freezer cabinet",{x:cabX,y:cabY,w:cabW,h:cabH});
 itemSave(_fc);
 ctx.fillStyle="rgba(0,0,0,.4)";ctx.beginPath();
 ctx.ellipse(q.x+q.w/2,cabBot+4,cabW*.48,5,0,0,7);ctx.fill();
 ctx.fillStyle="#c7d3de";rr(cabX,cabY,cabW,cabH,14);ctx.fill();
 oniInk(2.6);ctx.stroke();
 /* brushed-steel top + light strip */
 ctx.fillStyle="#e6eef5";rr(cabX+3,cabY+3,cabW-6,13,8);ctx.fill();
 ctx.fillStyle="#a9e6ff";rr(cabX+12,cabY+15,cabW-24,4,2);ctx.fill();
 glow(q.x+q.w/2,cabY+24,Math.min(170,cabW/2),"rgba(169,230,255,.85)",.30);
 /* curved glass end caps, like the picture */
 for(const dir of[-1,1]){
  const ex=dir<0?cabX+13:cabX+cabW-13;
  ctx.fillStyle="#17303f";ctx.beginPath();
  ctx.ellipse(ex,cabY+cabH/2+4,11,cabH/2-16,0,0,7);ctx.fill();
  ctx.strokeStyle="#8fa6ba";ctx.lineWidth=2.2;ctx.stroke();
  ctx.fillStyle="rgba(220,245,255,.35)";ctx.beginPath();
  ctx.ellipse(ex-dir*3,cabY+cabH/2-8,3.4,cabH/3.4,dir*.16,0,7);ctx.fill();}
 /* glass doors — one per square of room */
 const doors=clamp(Math.round(q.w/BASE_SQ),2,4);
 const glassX=cabX+26,glassW=cabW-52,glassY=cabY+22,glassH=cabH-42;
 const doorW=glassW/doors;
 const flesh=fridgeStock("flesh"),blood=fridgeStock("blood");
 for(let d=0;d<doors;d++){
  const dx=glassX+d*doorW;
  ctx.fillStyle="#122a3a";rr(dx+3,glassY,doorW-6,glassH,7);ctx.fill();
  ctx.strokeStyle="#7d8ea3";ctx.lineWidth=2.2;rr(dx+3,glassY,doorW-6,glassH,7);ctx.stroke();
  /* shelves neat down the middle: LEFT 50% meat, RIGHT 50% blood.
     Every picture on its own side, filled in neat rows — no mixing. */
  const rows=4,shelfH=glassH/rows;
  for(let r2=0;r2<rows;r2++){
   const sy=glassY+(r2+1)*shelfH-3;
   ctx.fillStyle="#9fb6c9";ctx.fillRect(dx+7,sy,doorW-14,3.4);
   const n=perfLite>=2?4:6,bw=(doorW-20)/n;
   for(let i=0;i<n;i++){
    const bx=dx+10+i*bw;
    const cols=doors*n,colGlobal=d*n+i,sideCols=cols/2;
    const kind=colGlobal<sideCols?"meat":"blood";
    const slotIdx=r2*sideCols+(kind==="meat"?colGlobal:colGlobal-sideCols);
    const filled=slotIdx<Math.min(kind==="meat"?flesh:blood,rows*sideCols);
    if(!filled){ctx.strokeStyle="rgba(190,215,235,.18)";ctx.lineWidth=1;
     rr(bx+1.5,sy-13,bw-3,13,3);ctx.stroke();continue;}
    if(kind==="blood"){ /* red blood bag */
     ctx.fillStyle="#a41623";rr(bx+1.5,sy-13,bw-3,13,3);ctx.fill();
     oniInk(1.2);ctx.stroke();
     ctx.fillStyle="rgba(255,255,255,.5)";ctx.fillRect(bx+3.5,sy-11,2.4,8);}
    else if(kind==="meat"){ /* 🥩 steak on a tray — food people eat */
     ctx.fillStyle="#e8edf2";rr(bx+.5,sy-5,bw-1,5,2);ctx.fill();oniInk(1.1);ctx.stroke();
     ctx.fillStyle="#a41623";ctx.beginPath();
     ctx.ellipse(bx+bw/2,sy-8,bw*.40,5.2,-.12,0,7);ctx.fill();oniInk(1.2);ctx.stroke();
     ctx.fillStyle="#c1272d";ctx.beginPath();
     ctx.ellipse(bx+bw/2,sy-8.4,bw*.30,3.7,-.12,0,7);ctx.fill();
     ctx.strokeStyle="#f6e3d3";ctx.lineWidth=1.5;ctx.lineCap="round";ctx.beginPath();
     ctx.moveTo(bx+bw*.30,sy-10);ctx.quadraticCurveTo(bx+bw*.5,sy-7,bx+bw*.72,sy-9.5);
     ctx.moveTo(bx+bw*.36,sy-6.4);ctx.quadraticCurveTo(bx+bw*.55,sy-9,bx+bw*.68,sy-6.8);
     ctx.stroke();ctx.lineCap="butt";
     ctx.fillStyle="#fff6e8";ctx.beginPath();
     ctx.ellipse(bx+bw*.52,sy-8.2,2.2,1.5,-.4,0,7);ctx.fill();}
    else{ /* meat side only — steak, neat row */
     ctx.fillStyle="#e8edf2";rr(bx+.5,sy-5,bw-1,5,2);ctx.fill();oniInk(1.1);ctx.stroke();
     ctx.fillStyle="#a41623";ctx.beginPath();
     ctx.ellipse(bx+bw/2,sy-8,bw*.40,5.2,-.12,0,7);ctx.fill();oniInk(1.2);ctx.stroke();
     ctx.strokeStyle="#f6e3d3";ctx.lineWidth=1.5;ctx.beginPath();
     ctx.moveTo(bx+bw*.30,sy-10);ctx.quadraticCurveTo(bx+bw*.5,sy-7,bx+bw*.72,sy-9.5);
     ctx.stroke();}}}
  /* glass shine + frost creeping up from the bottom */
  ctx.fillStyle="rgba(220,245,255,.13)";ctx.beginPath();
  ctx.moveTo(dx+doorW*.16,glassY+glassH);ctx.lineTo(dx+doorW*.52,glassY);
  ctx.lineTo(dx+doorW*.74,glassY);ctx.lineTo(dx+doorW*.38,glassY+glassH);
  ctx.closePath();ctx.fill();
  ctx.fillStyle="rgba(235,250,255,.55)";
  for(let i=0;i<4;i++){ctx.beginPath();
   ctx.ellipse(dx+14+i*(doorW-24)/3,glassY+glassH-2,9,3,0,0,7);ctx.fill();}
  /* long chrome handle on the opening edge */
  const hx=d%2?dx+9:dx+doorW-9;
  ctx.strokeStyle="#eef4f9";ctx.lineWidth=3.6;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(hx,glassY+16);ctx.lineTo(hx,glassY+glassH-22);ctx.stroke();
  ctx.strokeStyle="rgba(90,110,135,.8)";ctx.lineWidth=1.2;ctx.beginPath();
  ctx.moveTo(hx+1.6,glassY+16);ctx.lineTo(hx+1.6,glassY+glassH-22);ctx.stroke();
  ctx.lineCap="butt";}
 /* neat centre line: meat | blood, exactly half and half */
 ctx.fillStyle="#d7e6f0";ctx.fillRect(glassX+glassW/2-1.6,glassY,3.2,glassH);
 ctx.fillStyle="rgba(20,40,60,.55)";ctx.fillRect(glassX+glassW/2-0.6,glassY,1.2,glassH);
 /* base grille + chrome kick plate */
 ctx.fillStyle="#2c3a48";rr(cabX+8,cabBot-15,cabW-16,11,4);ctx.fill();
 oniInk(1.8);ctx.stroke();
 ctx.strokeStyle="rgba(190,215,235,.5)";ctx.lineWidth=1.6;ctx.beginPath();
 for(let gx=cabX+18;gx<cabX+cabW-16;gx+=13){ctx.moveTo(gx,cabBot-12.5);ctx.lineTo(gx,cabBot-6.5);}
 ctx.stroke();
 ctx.restore();
 /* room name plate, like the morgue and lounge */
 const pillW=Math.min(q.w-30,210),pillX=q.x+8;
 const _fs=baseItem("freezer","freezerSign","🏷️ Freezer sign",{x:pillX,y:q.y+5,w:pillW,h:29},{wall:true});
 itemSave(_fs);
 ctx.fillStyle="rgba(8,20,32,.94)";rr(pillX,q.y+5,pillW,20,7);ctx.fill();
 ctx.strokeStyle="#a9e6ff";ctx.lineWidth=1.8;rr(pillX,q.y+5,pillW,20,7);ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#e6f7ff";ctx.font="900 10.5px system-ui";
 roomNameText("FREEZER",pillX+pillW/2,q.y+19);
 ctx.restore();ctx.textAlign="left";}

function drawStorageRoom(){
 const q=ROOM0;
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 ctx.fillStyle="#171126";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h},false,false,false,"storage");drawOfficeRoomShell(q,"storage");
 ctx.strokeStyle="rgba(141,153,184,.55)";ctx.lineWidth=2.4;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q);
 const _st=baseItem("storage","storageSign","🏷️ Room 0 sign",{x:q.x+q.w/2-115,y:q.y+8,w:230,h:30},{wall:true});
 itemSave(_st);
 ctx.fillStyle="#cfc6ea";ctx.font="900 10.5px Georgia";ctx.textAlign="center";
 roomNameText("ROOM 0 — FOOD + STORAGE",q.x+q.w/2,q.y+22);
 ctx.fillStyle="#9d92c4";ctx.font="800 8.5px system-ui";
 ctx.fillText("food here · fridge in the walk-in freezer",q.x+q.w/2,q.y+34);
 ctx.restore();
 const units=Math.max(1,Math.round(q.w/BASE_SQ));
 for(let u=0;u<units;u++){const ux=q.x+u*BASE_SQ,storY=q.y+q.h-10;
  const _su=baseItem("storage","storageUnit"+u,"📦 Storage shelves",{x:ux+12,y:storY-92,w:BASE_SQ-24,h:92});
  itemSave(_su);
  if(lpSprite("furniture-storage-unit",ux+12,storY-92,BASE_SQ-24,92)){ctx.restore();continue;}
  ctx.fillStyle="rgba(51,38,26,.25)";rr(ux+12,storY-92,BASE_SQ-24,92,6);ctx.fill();
  ctx.strokeStyle="#57402a";ctx.lineWidth=2.2;rr(ux+12,storY-92,BASE_SQ-24,92,6);ctx.stroke();
  for(const sy of[storY-62,storY-32]){ctx.fillStyle="#4a3423";ctx.fillRect(ux+16,sy,BASE_SQ-32,5);}
  ctx.font="17px system-ui";ctx.textAlign="center";
  ctx.fillText(u%2?"🍞🥫":"📦🧺",ux+BASE_SQ/2,storY-68);
  ctx.fillText(u%2?"🫙🍯":"🥫🍞",ux+BASE_SQ/2,storY-38);
  ctx.fillText("📦",ux+BASE_SQ/2,storY-8);ctx.restore();}
 ctx.textAlign="left";}
function drawMorgueBlock(){
 const q=basementRect("morgue");
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 /* ❄️ MORGUE in the style of Corey's picture: cold blue-grey walls, a
    pale steel wall of body drawers (stored bodies show bare feet with
    toe tags), a sheeted gurney and a hanging dome lamp throwing a warm
    cone of light. It does NOT show everything at once — every morgue
    upgrade puts more in (Lv1 small 2x2 drawer bank + gurney, Lv2 a
    3x3 bank + instrument tray + clipboard, Lv3 the full 4x4 drawer
    wall + white-sheet table), and widening the room to 4 squares —
    the maximum of any room — connects the examination-table section on.
    It never goes past four; after that, a whole new room. */
 const lvl=clamp(S.basement.morgueLvl||0,0,3);
 const bodies=morgueBodies().length;
 const floorY=q.y+q.h-14;
 ctx.fillStyle=lvl?"#54687d":"#3d4c5e";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h});
 ctx.save();ctx.beginPath();rr(q.x+3,q.y+3,q.w-6,q.h-6,8);ctx.clip();
 ctx.fillStyle="rgba(255,255,255,.05)";ctx.fillRect(q.x,q.y,q.w,34);
 ctx.strokeStyle="rgba(20,32,46,.20)";ctx.lineWidth=1.6;ctx.beginPath();
 for(let px2=q.x+58;px2<q.x+q.w-6;px2+=58){ctx.moveTo(px2,q.y+34);ctx.lineTo(px2,floorY);}
 ctx.stroke();
 if(lvl>=2){ /* pale blue tile band low on the wall */
  ctx.fillStyle="rgba(190,215,235,.13)";ctx.fillRect(q.x,q.y+98,q.w,floorY-q.y-98);
  ctx.strokeStyle="rgba(190,215,235,.20)";ctx.lineWidth=1.2;ctx.beginPath();
  for(let px2=q.x+29;px2<q.x+q.w-6;px2+=29){ctx.moveTo(px2,q.y+98);ctx.lineTo(px2,floorY);}
  ctx.moveTo(q.x,q.y+114);ctx.lineTo(q.x+q.w,q.y+114);ctx.stroke();}
 ctx.fillStyle="#26384c";ctx.fillRect(q.x,floorY,q.w,q.y+q.h-floorY);
 ctx.fillStyle="rgba(190,225,255,.18)";ctx.fillRect(q.x,floorY,q.w,2);
 ctx.strokeStyle="rgba(140,180,215,.14)";ctx.lineWidth=1.2;ctx.beginPath();
 for(let px2=q.x+24;px2<q.x+q.w;px2+=48){ctx.moveTo(px2,floorY);ctx.lineTo(px2,q.y+q.h);}
 ctx.stroke();
 ctx.restore();
 drawOfficeRoomShell(q,"morgue"); /* 🔴 over the room fill, under the drawers */
 ctx.strokeStyle="rgba(159,198,226,.75)";ctx.lineWidth=2.4;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q,"rgba(169,230,255,.22)");
 /* bare feet with a toe tag, poking out of an open drawer */
 const feet=(cx,cy,s)=>{
  for(const dir of[-1,1]){
   ctx.fillStyle="#e2a06b";ctx.beginPath();
   ctx.ellipse(cx+dir*s*.17,cy+s*.05,s*.14,s*.30,dir*.10,0,7);ctx.fill();
   oniInk(1.6);ctx.stroke();
   ctx.fillStyle="#d98d5a";
   for(let t=0;t<3;t++){ctx.beginPath();
    ctx.arc(cx+dir*s*.17+(t-1)*s*.085,cy-s*.27-Math.abs(t-1)*-s*.02,s*.055,0,7);ctx.fill();}}
  ctx.strokeStyle="#5a4632";ctx.lineWidth=1.2;ctx.beginPath();
  ctx.moveTo(cx-s*.17,cy-s*.27);ctx.lineTo(cx+s*.02,cy-s*.02);ctx.stroke();
  ctx.fillStyle="#f4f1e6";rr(cx-s*.01,cy-s*.03,s*.24,s*.34,2);ctx.fill();
  oniInk(1.3);ctx.stroke();
  ctx.strokeStyle="#8a94a4";ctx.lineWidth=1.1;ctx.beginPath();
  ctx.moveTo(cx+s*.04,cy+s*.09);ctx.lineTo(cx+s*.20,cy+s*.09);
  ctx.moveTo(cx+s*.04,cy+s*.18);ctx.lineTo(cx+s*.17,cy+s*.18);ctx.stroke();};
 /* a bank of cold drawers; the first `occ` drawers hold stored bodies */
 const bank=(x,y,w,h,cols,rows,occ,name)=>{
  const _c=name?baseItem("morgue",name,"❄️ Cold drawer bank",{x:x,y:y,w:w,h:h}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-cold-drawer-bank",x,y,w,h)){
   /* occupied drawers: open-drawer marker + toe-tag feet, info preserved */
   const gap=4,dw=(w-gap*(cols+1))/cols,dh=(h-gap*(rows+1))/rows;let o2=occ;
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(o2<=0)break;o2--;
    const dx=x+gap+c*(dw+gap),dy=y+gap+r*(dh+gap);
    ctx.fillStyle="rgba(20,34,50,.88)";rr(dx+2,dy+2,dw-4,dh-4,3);ctx.fill();
    feet(dx+dw/2,dy+dh/2,Math.min(dw,dh)*.92);}
   if(_c)ctx.restore();return Math.max(0,occ-cols*rows);}
  ctx.fillStyle="rgba(0,0,0,.35)";rr(x+3,y+4,w,h,6);ctx.fill();
  ctx.fillStyle="#d9e4ee";rr(x,y,w,h,6);ctx.fill();
  oniInk(2.2);ctx.stroke();
  const gap=4,dw=(w-gap*(cols+1))/cols,dh=(h-gap*(rows+1))/rows;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const dx=x+gap+c*(dw+gap),dy=y+gap+r*(dh+gap),held=occ>0;
   if(held)occ--;
   if(held){ /* open drawer: dark inside, sheet edge, feet + toe tag */
    ctx.fillStyle="#1d2a38";rr(dx,dy,dw,dh,3);ctx.fill();
    ctx.strokeStyle="#5d7288";ctx.lineWidth=1.6;rr(dx,dy,dw,dh,3);ctx.stroke();
    ctx.fillStyle="#c8d6e2";ctx.fillRect(dx+2,dy+dh-6,dw-4,4);
    feet(dx+dw/2,dy+dh/2,Math.min(dw,dh)*.92);}
   else{
    ctx.fillStyle=(r+c)%2?"#8ea6ba":"#819db3";rr(dx,dy,dw,dh,3);ctx.fill();
    ctx.strokeStyle="#5d7288";ctx.lineWidth=1.6;rr(dx,dy,dw,dh,3);ctx.stroke();
    ctx.fillStyle="rgba(255,255,255,.20)";ctx.fillRect(dx+2,dy+2,dw-4,3);
    ctx.fillStyle="#33465c";rr(dx+dw/2-Math.min(11,dw*.22),dy+dh/2-2,Math.min(22,dw*.44),4,2);ctx.fill();
    ctx.fillStyle="rgba(244,241,230,.85)";
    ctx.fillRect(dx+4,dy+4,Math.min(13,dw*.3),5);}}
  /* frost creeping along the bottom of the bank */
  ctx.fillStyle="rgba(230,246,255,.75)";
  for(let i=0;i<Math.round(w/22);i++){ctx.beginPath();
   ctx.ellipse(x+12+i*22,y+h-2,9,3,0,0,7);ctx.fill();}
  if(_c)ctx.restore();return occ;};
 /* hanging dome lamp with its warm cone of light (the picture's lamp) */
 const lamp=(cx,coneBot,coneHalf,big,name)=>{
  const _c=name?baseItem("morgue",name,"💡 Morgue lamp",{x:cx-coneHalf*.75,y:q.y+30,w:coneHalf*1.5,h:coneBot-q.y-30},{wall:true}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-morgue-lamp",cx-32,q.y+30,64,64)){if(_c)ctx.restore();return;}
  const domeY=q.y+(big?54:50),domeW=big?30:24;
  const gr=ctx.createLinearGradient(0,domeY,0,coneBot);
  gr.addColorStop(0,"rgba(255,214,140,.30)");gr.addColorStop(1,"rgba(255,214,140,.02)");
  ctx.fillStyle=gr;ctx.beginPath();
  ctx.moveTo(cx-domeW*.7,domeY+4);ctx.lineTo(cx+domeW*.7,domeY+4);
  ctx.lineTo(cx+coneHalf,coneBot);ctx.lineTo(cx-coneHalf,coneBot);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="#2b3542";ctx.lineWidth=2.4;ctx.beginPath();
  ctx.moveTo(cx,q.y+34);ctx.lineTo(cx,domeY-9);ctx.stroke();
  ctx.fillStyle="#e8edf2";ctx.beginPath();
  ctx.moveTo(cx-domeW,domeY+5);ctx.quadraticCurveTo(cx,domeY-16,cx+domeW,domeY+5);
  ctx.closePath();ctx.fill();oniInk(2);ctx.stroke();
  ctx.fillStyle="#ffe6a3";ctx.beginPath();ctx.ellipse(cx,domeY+6,domeW*.62,3.6,0,0,7);ctx.fill();
  glow(cx,domeY+10,big?62:48,"rgba(255,214,140,.85)",.30);if(_c)ctx.restore();};
 /* wheeled gurney with a sheeted body, white X-frame like the picture */
 const gurney=(cx,baseY,w,sheet,name)=>{
  const _c=name?baseItem("morgue",name,"🛏️ Gurney",{x:cx-w/2,y:baseY-64,w:w,h:64}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-gurney",cx-w/2,baseY-64,w,64)){if(_c)ctx.restore();return;}
  ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(cx,baseY+3,w*.48,5,0,0,7);ctx.fill();
  ctx.strokeStyle="#e8edf2";ctx.lineWidth=3.4;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(cx-w*.34,baseY-8);ctx.lineTo(cx+w*.30,baseY-38);
  ctx.moveTo(cx+w*.34,baseY-8);ctx.lineTo(cx-w*.30,baseY-38);
  ctx.moveTo(cx-w*.38,baseY-22);ctx.lineTo(cx+w*.38,baseY-22);ctx.stroke();ctx.lineCap="butt";
  for(const dir of[-1,1]){ctx.fillStyle="#2b3542";ctx.beginPath();
   ctx.arc(cx+dir*w*.36,baseY-4,5,0,7);ctx.fill();
   ctx.fillStyle="#aebfd0";ctx.beginPath();ctx.arc(cx+dir*w*.36,baseY-4,2,0,7);ctx.fill();}
  ctx.fillStyle="#aebfd0";rr(cx-w/2,baseY-44,w,7,3);ctx.fill();oniInk(1.8);ctx.stroke();
  /* the body under its sheet: head bump, long mound, feet bump */
  ctx.fillStyle=sheet;ctx.beginPath();
  ctx.moveTo(cx-w/2+3,baseY-44);
  ctx.quadraticCurveTo(cx-w/2+4,baseY-56,cx-w*.36,baseY-57);
  ctx.quadraticCurveTo(cx-w*.24,baseY-63,cx-w*.10,baseY-58);
  ctx.quadraticCurveTo(cx+w*.22,baseY-55,cx+w*.38,baseY-54);
  ctx.quadraticCurveTo(cx+w/2-2,baseY-53,cx+w/2-3,baseY-44);
  ctx.closePath();ctx.fill();oniInk(2);ctx.stroke();
  ctx.strokeStyle="rgba(40,58,78,.35)";ctx.lineWidth=1.4;ctx.beginPath();
  ctx.moveTo(cx-w*.12,baseY-58);ctx.quadraticCurveTo(cx-w*.06,baseY-50,cx-w*.10,baseY-45);
  ctx.moveTo(cx+w*.20,baseY-55);ctx.quadraticCurveTo(cx+w*.25,baseY-50,cx+w*.21,baseY-45);
  ctx.stroke();if(_c)ctx.restore();};
 /* examination table, white sheet draped over the sides (second picture) */
 const examTable=(cx,baseY,w,name)=>{
  const _c=name?baseItem("morgue",name,"🩺 Examination table",{x:cx-w/2,y:baseY-68,w:w,h:68}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-exam-table",cx-w/2,baseY-68,w,68)){if(_c)ctx.restore();return;}
  ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(cx,baseY+3,w*.48,5,0,0,7);ctx.fill();
  ctx.fillStyle="#33506e";
  ctx.fillRect(cx-w*.40,baseY-40,8,40);ctx.fillRect(cx+w*.40-8,baseY-40,8,40);
  ctx.fillRect(cx-w*.40,baseY-14,w*.80,5);
  ctx.fillStyle="#46688c";rr(cx-w/2,baseY-47,w,8,3);ctx.fill();oniInk(1.8);ctx.stroke();
  ctx.fillStyle="#eef2f5";ctx.beginPath();
  ctx.moveTo(cx-w/2+2,baseY-47);
  ctx.quadraticCurveTo(cx-w/2+5,baseY-60,cx-w*.34,baseY-61);
  ctx.quadraticCurveTo(cx-w*.20,baseY-67,cx-w*.05,baseY-62);
  ctx.quadraticCurveTo(cx+w*.26,baseY-59,cx+w*.40,baseY-58);
  ctx.quadraticCurveTo(cx+w/2-1,baseY-57,cx+w/2-2,baseY-47);
  ctx.lineTo(cx+w/2-6,baseY-28);ctx.quadraticCurveTo(cx+w*.24,baseY-34,cx,baseY-28);
  ctx.quadraticCurveTo(cx-w*.24,baseY-34,cx-w/2+6,baseY-28);
  ctx.closePath();ctx.fill();oniInk(2);ctx.stroke();
  ctx.strokeStyle="rgba(70,104,140,.40)";ctx.lineWidth=1.4;ctx.beginPath();
  for(const fx of[-.30,-.08,.16,.34]){ctx.moveTo(cx+w*fx,baseY-56);
   ctx.quadraticCurveTo(cx+w*fx+3,baseY-44,cx+w*fx,baseY-31);}
  ctx.stroke();if(_c)ctx.restore();};
 const clipboard=(x,y,name)=>{
  const _c=name?baseItem("morgue",name,"📋 Clipboard",{x:x-2,y:y-4,w:30,h:42},{wall:true}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-clipboard",x-2,y-4,30,42)){if(_c)ctx.restore();return;}
  ctx.fillStyle="#6b4a2f";rr(x,y,26,36,3);ctx.fill();oniInk(1.8);ctx.stroke();
  ctx.fillStyle="#f4f1e6";rr(x+3,y+5,20,28,2);ctx.fill();
  ctx.fillStyle="#8d99b8";rr(x+8,y-2,10,7,2);ctx.fill();oniInk(1.2);ctx.stroke();
  ctx.strokeStyle="#8a94a4";ctx.lineWidth=1.2;ctx.beginPath();
  for(let i=0;i<4;i++){ctx.moveTo(x+6,y+12+i*6);ctx.lineTo(x+20-(i%2)*5,y+12+i*6);}
  ctx.stroke();if(_c)ctx.restore();};
 const trayStand=(x,baseY,name)=>{
  const _c=name?baseItem("morgue",name,"🧰 Instrument tray",{x:x-18,y:baseY-60,w:36,h:60}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-instrument-tray",x-20,baseY-62,40,62)){if(_c)ctx.restore();return;}
  ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.ellipse(x,baseY+2,15,3.6,0,0,7);ctx.fill();
  ctx.strokeStyle="#aebfd0";ctx.lineWidth=3;ctx.beginPath();
  ctx.moveTo(x,baseY-2);ctx.lineTo(x,baseY-40);ctx.stroke();
  ctx.fillStyle="#c8d6e2";rr(x-17,baseY-47,34,7,3);ctx.fill();oniInk(1.6);ctx.stroke();
  ctx.strokeStyle="#5d7288";ctx.lineWidth=1.8;ctx.beginPath();
  ctx.moveTo(x-11,baseY-50);ctx.lineTo(x-3,baseY-50);
  ctx.moveTo(x+2,baseY-52);ctx.lineTo(x+11,baseY-49);ctx.stroke();
  ctx.fillStyle="#7fd4c1";rr(x+5,baseY-58,7,9,2);ctx.fill();oniInk(1.2);ctx.stroke();if(_c)ctx.restore();};
 const sinkUnit=(x,baseY,w,name)=>{
  const _c=name?baseItem("morgue",name,"🚰 Sink + specimen jars",{x:x-3,y:q.y+36,w:w+6,h:baseY-q.y-36}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-sink-unit",x,baseY-96,w,96)){if(_c)ctx.restore();return;}
  /* shelf with specimen jars above */
  ctx.fillStyle="#46688c";rr(x-2,q.y+52,w+4,5,2);ctx.fill();oniInk(1.4);ctx.stroke();
  const jarCols=["#7fd4c1","#a9e6ff","#ffd76a"];
  for(let i=0;i<3;i++){const jx=x+4+i*(w/3);
   ctx.fillStyle=jarCols[i];rr(jx,q.y+38,w/3-9,14,3);ctx.fill();oniInk(1.3);ctx.stroke();
   ctx.fillStyle="rgba(255,255,255,.45)";ctx.fillRect(jx+2,q.y+40,3,10);}
  ctx.fillStyle="#3d5875";rr(x,baseY-42,w,42,4);ctx.fill();oniInk(2);ctx.stroke();
  ctx.fillStyle="#2e435c";rr(x+5,baseY-34,w/2-8,28,3);ctx.fill();
  rr(x+w/2+3,baseY-34,w/2-8,28,3);ctx.fill();
  ctx.fillStyle="#c8d6e2";rr(x-3,baseY-48,w+6,8,3);ctx.fill();oniInk(1.8);ctx.stroke();
  ctx.fillStyle="#8ea6ba";ctx.beginPath();ctx.ellipse(x+w/2,baseY-44,w*.30,3.4,0,0,7);ctx.fill();
  ctx.strokeStyle="#e8edf2";ctx.lineWidth=3;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(x+w/2,baseY-48);ctx.lineTo(x+w/2,baseY-60);
  ctx.quadraticCurveTo(x+w/2,baseY-66,x+w/2+9,baseY-63);ctx.stroke();ctx.lineCap="butt";
  if(_c)ctx.restore();};
 const parts=q.w>=4*BASE_SQ?2:1; /* 4 squares max = 2 full sections; 3 squares adds a sink corner */
 let occ=bodies;
 if(!lvl){ /* not bought yet: a faint preview of what will go in */
  ctx.save();ctx.globalAlpha=.38;
  bank(q.x+14,q.y+48,100,72,2,2,0,"drawerBank");
  gurney(q.x+172,floorY,104,"#33465c","gurney");
  ctx.restore();
  ctx.font="26px system-ui";ctx.textAlign="center";
  ctx.fillText("❄️",q.x+172,q.y+74);ctx.textAlign="left";}
 else for(let part=0;part<parts;part++){
  const px=q.x+part*2*BASE_SQ;
  if(part===0){
   /* the picture scene, growing with every morgue upgrade */
   if(lvl===1)occ=bank(px+10,q.y+48,104,74,2,2,occ,"drawerBank");
   else if(lvl===2)occ=bank(px+10,q.y+42,104,84,3,3,occ,"drawerBank");
   else occ=bank(px+8,q.y+40,112,88,4,4,occ,"drawerBank");
   if(lvl>=2)clipboard(px+122,q.y+38,"clipboard0");
   if(lvl>=2)trayStand(px+126,floorY,"trayStand0");
   gurney(px+176,floorY,102,lvl===1?"#22303f":lvl===2?"#5d7288":"#eef2f5","gurney");
   if(lvl>=3){const _go=itemOff("base:morgue","gurney");itemSave(_go);feet(px+216,floorY-50,20);ctx.restore();} /* toe-tag feet peeking out */
   lamp(px+176,floorY+2,58,lvl>=3,"morgueLamp0");}
  else{
   /* joined-on section: examination table, sink and specimen shelf */
   sinkUnit(px+12,floorY,58,"sinkUnit");
   if(lvl>=2)clipboard(px+82,q.y+38,"clipboard1");
   examTable(px+152,floorY,132,"examTable");
   lamp(px+152,floorY+2,66,lvl>=2,"morgueLamp1");
   if(lvl>=3)trayStand(px+222,floorY,"trayStand1");}
  /* cold mist pooling along the floor */
  ctx.fillStyle="rgba(210,238,255,.13)";
  for(let i=0;i<4;i++){ctx.beginPath();
   ctx.ellipse(px+34+i*56,floorY+4,30,5,0,0,7);ctx.fill();}}
 if(lvl&&q.w>2*BASE_SQ&&q.w<4*BASE_SQ){
  /* expanded to 3 squares: a sink corner connects on to the right;
     one more expansion (4, the maximum) makes it the full
     examination-table section */
  const px=q.x+2*BASE_SQ;
  sinkUnit(px+10,floorY,54,"sinkCorner");
  clipboard(px+76,q.y+38,"clipboard2");
  trayStand(px+90,floorY,"trayStand2");
  lamp(px+37,floorY+2,46,false,"morgueLamp2");
  ctx.fillStyle="rgba(210,238,255,.13)";ctx.beginPath();
  ctx.ellipse(px+58,floorY+4,44,5,0,0,7);ctx.fill();}
 /* room name plate, like the freezer and lounge */
 const pillW=Math.min(q.w-30,190),pillX=q.x+8;
 const _ms=baseItem("morgue","morgueSign","🏷️ Morgue sign",{x:pillX,y:q.y+5,w:pillW,h:29},{wall:true});
 itemSave(_ms);
 ctx.fillStyle="rgba(10,22,36,.94)";rr(pillX,q.y+5,pillW,20,7);ctx.fill();
 ctx.strokeStyle="#a9e6ff";ctx.lineWidth=1.8;rr(pillX,q.y+5,pillW,20,7);ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#e6f7ff";ctx.font="900 10.5px system-ui";
 roomNameText("❄️ MORGUE"+(lvl?" Lv"+lvl+" · "+bodies+"/"+morgueCap():""),pillX+pillW/2,q.y+19);
 ctx.restore();ctx.textAlign="left";}
function drawTableBlock(){
 const q=basementRect("table");
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 /* 🔪 CHOPPING BOARD in the style of Corey's butcher picture: cream
    tiled wall with a red stripe, meats hanging on a rail, a thick
    wooden chopping table with a big meat slab, and the butcher
    himself — white cap, white shirt, long red apron, cleaver in hand.
    Drawn in the game's own ink-outline style, like the morgue.
    💫 Knocked-out people are laid here, chopped up, then put into the
    🧊 walk-in freezer. Wider room = more hanging meats + a second
    block (4 squares max); Lv2 adds the mincer and a cleaver rack. */
 const lvl=clamp(S.basement.tableLvl||0,0,2);
 const floorY=q.y+q.h-14;
 const busy=S.guests.some(g=>g.bodyStage==="chopping"&&(g.state==="dead"||g.state==="fainted"));
 ctx.fillStyle=lvl?"#cfc4ae":"#8d8474";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h});
 ctx.save();ctx.beginPath();rr(q.x+3,q.y+3,q.w-6,q.h-6,8);ctx.clip();
 /* cream wall tiles + red stripe */
 ctx.strokeStyle="rgba(120,100,70,.28)";ctx.lineWidth=1.3;ctx.beginPath();
 for(let px2=q.x+29;px2<q.x+q.w-4;px2+=29){ctx.moveTo(px2,q.y+36);ctx.lineTo(px2,floorY);}
 for(let py2=q.y+62;py2<floorY;py2+=26){ctx.moveTo(q.x,py2);ctx.lineTo(q.x+q.w,py2);}
 ctx.stroke();
 ctx.fillStyle="#b03a3a";ctx.fillRect(q.x,q.y+36,q.w,7);
 ctx.fillStyle="rgba(255,255,255,.35)";ctx.fillRect(q.x,q.y+36,q.w,2);
 /* sawdust plank floor */
 ctx.fillStyle="#7a5a36";ctx.fillRect(q.x,floorY,q.w,q.y+q.h-floorY);
 ctx.strokeStyle="rgba(60,40,18,.5)";ctx.lineWidth=1.4;ctx.beginPath();
  for(let px2=q.x+34;px2<q.x+q.w;px2+=34){ctx.moveTo(px2,floorY);ctx.lineTo(px2,q.y+q.h);}
 ctx.stroke();
 ctx.fillStyle="rgba(230,200,150,.5)";
 for(let i=0;i<Math.round(q.w/30);i++){ctx.beginPath();
  ctx.ellipse(q.x+20+i*30,floorY+6,11,2.6,0,0,7);ctx.fill();}
 ctx.restore();
 drawOfficeRoomShell(q,"table"); /* 🔴 over the room fill, under the table */
 ctx.strokeStyle="rgba(176,58,58,.75)";ctx.lineWidth=2.4;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q,"rgba(120,90,50,.30)");
 const meat=(cx,cy,w,h,hang)=>{
  ctx.fillStyle="#c65b6b";ctx.beginPath();
  ctx.moveTo(cx-w/2,cy-h/2+4);
  ctx.quadraticCurveTo(cx-w/2,cy+h/2,cx,cy+h/2);
  ctx.quadraticCurveTo(cx+w/2,cy+h/2,cx+w/2,cy-h/2+4);
  ctx.quadraticCurveTo(cx,cy-h/2-3,cx-w/2,cy-h/2+4);
  ctx.closePath();ctx.fill();oniInk(2);ctx.stroke();
  ctx.strokeStyle="rgba(255,232,236,.85)";ctx.lineWidth=2.4;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(cx-w*.30,cy-h*.18);ctx.quadraticCurveTo(cx,cy-h*.34,cx+w*.30,cy-h*.14);
  ctx.moveTo(cx-w*.24,cy+h*.16);ctx.quadraticCurveTo(cx+w*.05,cy+h*.02,cx+w*.28,cy+h*.18);
  ctx.stroke();ctx.lineCap="butt";
  if(hang){ctx.fillStyle="#f2ead8";ctx.beginPath();
   ctx.ellipse(cx,cy-h/2-3,4.6,3.4,0,0,7);ctx.fill();oniInk(1.4);ctx.stroke();}};
 const rail=(x0,x1,n,name)=>{
  const _c=name?baseItem("table",name,"🥩 Hanging meats rail",{x:x0-4,y:q.y+44,w:(x1-x0)+8,h:62},{wall:true}):null;
  if(_c){itemSave(_c);}
  if(lpSprite("furniture-meat-rail",x0,q.y+44,x1-x0,62)){if(_c)ctx.restore();return;}
  ctx.strokeStyle="#4a4a52";ctx.lineWidth=3.6;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(x0,q.y+52);ctx.lineTo(x1,q.y+52);ctx.stroke();ctx.lineCap="butt";
  for(let i=0;i<n;i++){
   const hx=x0+(x1-x0)*(i+.5)/n;
   ctx.strokeStyle="#6a6a74";ctx.lineWidth=2.2;ctx.beginPath();
   ctx.moveTo(hx,q.y+52);ctx.quadraticCurveTo(hx+5,q.y+58,hx,q.y+63);ctx.stroke();
   meat(hx,q.y+82,26,34,true);}if(_c)ctx.restore();};
 const cleaver=(hx,hy,ang)=>{
  ctx.save();ctx.translate(hx,hy);ctx.rotate(ang);
  ctx.fillStyle="#5a4632";rr(-3,-4,20,7,3);ctx.fill();oniInk(1.6);ctx.stroke();
  ctx.fillStyle="#c8d2dc";ctx.beginPath();
  ctx.moveTo(14,-16);ctx.lineTo(38,-13);ctx.lineTo(38,7);ctx.lineTo(14,4);
  ctx.closePath();ctx.fill();oniInk(2);ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.55)";ctx.fillRect(16,-14,20,3.4);
  ctx.fillStyle="#33465c";ctx.beginPath();ctx.arc(33,-9,2.2,0,7);ctx.fill();
  ctx.restore();};
 const butcher=(cx,baseY)=>{
  if(jayDraw("monster-franken-handyman",cx,baseY,118,false,0,busy?timeNow*2:null)){
   const raise=busy?(REDUCED?.8:.8+.55*Math.sin(timeNow*7)):0;
   cleaver(cx+34+raise*10,baseY-64-raise*30,busy?(-.9+raise*.7):.5);return;}
  /* legs + shoes */
  seg(cx-7,baseY-40,cx-9,baseY-4,10,"#3a4666");
  seg(cx+8,baseY-40,cx+11,baseY-4,10,"#33405c");
  ctx.fillStyle="#26262e";ctx.beginPath();
  ctx.ellipse(cx-11,baseY-2,9,3.6,0,0,7);ctx.ellipse(cx+14,baseY-2,9,3.6,0,0,7);ctx.fill();
  /* white shirt body */
  ctx.fillStyle="#f2f0e8";rr(cx-17,baseY-84,34,48,9);ctx.fill();
  oniInk(2.4);ctx.stroke();
  /* long red apron, like the picture */
  ctx.fillStyle="#c1272d";ctx.beginPath();
  ctx.moveTo(cx-13,baseY-80);ctx.lineTo(cx+13,baseY-80);
  ctx.lineTo(cx+16,baseY-30);ctx.quadraticCurveTo(cx,baseY-24,cx-16,baseY-30);
  ctx.closePath();ctx.fill();oniInk(2.2);ctx.stroke();
  ctx.strokeStyle="#8f1d22";ctx.lineWidth=2.4;ctx.beginPath();
  ctx.moveTo(cx-13,baseY-80);ctx.lineTo(cx-7,baseY-92);
  ctx.moveTo(cx+13,baseY-80);ctx.lineTo(cx+7,baseY-92);ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.22)";rr(cx-9,baseY-46,18,12,3);ctx.fill();
  ctx.strokeStyle="rgba(90,10,14,.7)";ctx.lineWidth=1.4;rr(cx-9,baseY-46,18,12,3);ctx.stroke();
  /* head + white cap */
  ctx.fillStyle="#e8b08a";oniBlob(cx,baseY-96,13.6,12.8,7);ctx.fill();
  oniInk(2.6);ctx.stroke();
  ctx.fillStyle="#f7f5ee";ctx.beginPath();
  ctx.arc(cx,baseY-103,13.4,Math.PI,0);ctx.closePath();ctx.fill();
  oniInk(2.2);ctx.stroke();
  ctx.fillRect(cx-14,baseY-105,28,4.6);
  ctx.strokeStyle="#2a2018";ctx.lineWidth=1.9;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(cx-7,baseY-95);ctx.lineTo(cx-3,baseY-95);
  ctx.moveTo(cx+3,baseY-95);ctx.lineTo(cx+7,baseY-95);ctx.stroke();
  ctx.strokeStyle="#6a4a34";ctx.lineWidth=2.6;ctx.beginPath();
  ctx.moveTo(cx-6,baseY-88);ctx.quadraticCurveTo(cx,baseY-85,cx+6,baseY-88);ctx.stroke();
  ctx.lineCap="butt";
  /* left arm down to the meat, right arm with the cleaver */
  seg(cx-15,baseY-78,cx-30,baseY-52,8,"#f2f0e8");
  seg(cx-30,baseY-52,cx-38,baseY-42,6.5,"#e8b08a");
  const raise=busy?(REDUCED?.8:.8+.55*Math.sin(timeNow*7)):0;
  const hx=cx+16+raise*10,hy=baseY-56-raise*34;
  seg(cx+15,baseY-78,hx,hy,8,"#f2f0e8");
  ctx.fillStyle="#e8b08a";ctx.beginPath();ctx.arc(hx,hy,4.6,0,7);ctx.fill();
  cleaver(hx,hy,busy?(-.9+raise*.7):.5);};
 const block=(cx,baseY,w,slab,name)=>{
  /* the main block's cx already carries its moved offset via TABLE.x,
     so register its home spot and only shift it up/down here */
  const _home=name==="choppingBlock";
  const _c=name?baseItem("table",name,"🔪 Chopping block",
   {x:cx-w/2-(_home?itemOff("base:table",name).dx:0),y:baseY-68,w:w,h:68}):null;
  if(_c){const _cc3=itemCenter(_c);rotSave(_cc3.x,_cc3.y,_c,_home?0:_c.dx,_c.dy);}
  if(lpSprite("furniture-chopping-block",cx-w/2,baseY-68,w,68)){if(_c)ctx.restore();return;}
  ctx.fillStyle="rgba(0,0,0,.32)";ctx.beginPath();
  ctx.ellipse(cx,baseY+3,w*.52,5,0,0,7);ctx.fill();
  ctx.fillStyle="#6f4a26";
  ctx.fillRect(cx-w/2+8,baseY-34,9,34);ctx.fillRect(cx+w/2-17,baseY-34,9,34);
  ctx.fillRect(cx-w/2+12,baseY-13,w-24,5);
  /* crate under the table */
  ctx.fillStyle="#8a6238";rr(cx-20,baseY-24,40,20,3);ctx.fill();
  oniInk(1.8);ctx.stroke();
  ctx.strokeStyle="rgba(60,40,18,.65)";ctx.lineWidth=1.6;ctx.beginPath();
  ctx.moveTo(cx-20,baseY-14);ctx.lineTo(cx+20,baseY-14);ctx.stroke();
  /* thick wooden top */
  ctx.fillStyle="#b07a3f";rr(cx-w/2,baseY-46,w,13,4);ctx.fill();
  oniInk(2.4);ctx.stroke();
  ctx.fillStyle="#c99a5e";rr(cx-w/2+3,baseY-46,w-6,5,3);ctx.fill();
  ctx.strokeStyle="rgba(90,60,30,.55)";ctx.lineWidth=1.3;ctx.beginPath();
  ctx.moveTo(cx-w/2+8,baseY-37);ctx.lineTo(cx+w/2-8,baseY-37);ctx.stroke();
  if(slab)meat(cx-8,baseY-56,w*.62,20,false);if(_c)ctx.restore();};
 if(!lvl){ /* not bought yet: a faint preview of what will go in */
  ctx.save();ctx.globalAlpha=.38;
  rail(q.x+16,q.x+104,3,"meatRail0");
  block(TABLE.x-14,floorY,132,true,"choppingBlock");
  {const _bo=itemOff("base:table","choppingBlock");ctx.save();ctx.translate(0,_bo.dy);butcher(TABLE.x+76,floorY);ctx.restore();}
  ctx.restore();
  ctx.font="26px system-ui";ctx.textAlign="center";
  ctx.fillText("🔪",TABLE.x-14,q.y+74);ctx.textAlign="left";}
 else{
  const span=Math.round(q.w/BASE_SQ);
  rail(q.x+14,q.x+Math.min(112,q.w*.42),3,"meatRail0");
  if(span>=3)rail(q.x+q.w-118,q.x+q.w-14,3,"meatRail1");
  if(span>=4)block(q.x+64,floorY,104,true,"choppingBlock2");
  block(TABLE.x-16,floorY,142,!busy,"choppingBlock");
  {const _bo=itemOff("base:table","choppingBlock");ctx.save();ctx.translate(0,_bo.dy);butcher(TABLE.x+78,floorY);ctx.restore();}
  if(lvl>=2){ /* mincer + cleaver rack: chops finer */
   const mx=TABLE.x-74;
   const _mn=baseItem("table","mincer","⚙️ Mincer",
    {x:q.x+q.w/2-74-14,y:floorY-78,w:40,h:78});
   const _mnc=itemCenter(_mn);rotSave(_mnc.x,_mnc.y,_mn,_mn.dx-itemOff("base:table","choppingBlock").dx,_mn.dy);
   ctx.fillStyle="#8d99b8";rr(mx-11,floorY-64,22,18,3);ctx.fill();
   oniInk(2);ctx.stroke();
   ctx.fillStyle="#5d6a80";ctx.beginPath();
   ctx.moveTo(mx-13,floorY-64);ctx.lineTo(mx+13,floorY-64);
   ctx.lineTo(mx+6,floorY-76);ctx.lineTo(mx-6,floorY-76);
   ctx.closePath();ctx.fill();oniInk(1.8);ctx.stroke();
   ctx.strokeStyle="#39445f";ctx.lineWidth=3;ctx.lineCap="round";ctx.beginPath();
   ctx.moveTo(mx+11,floorY-58);ctx.lineTo(mx+22,floorY-66);ctx.stroke();ctx.lineCap="butt";
   ctx.fillStyle="#33465c";ctx.beginPath();ctx.arc(mx+23,floorY-67,3.4,0,7);ctx.fill();
   ctx.restore();
   const _cr=baseItem("table","cleaverRack","🔪 Cleaver rack",
    {x:q.x+q.w-54,y:q.y+76,w:46,h:64},{wall:true});
   itemSave(_cr);
   cleaver(q.x+q.w-34,q.y+96,.9);cleaver(q.x+q.w-34,q.y+118,.9);ctx.restore();}
  if(busy)glow(TABLE.x-16,floorY-62+itemOff("base:table","choppingBlock").dy,52,"rgba(255,143,163,.8)",.30);}
 /* room name plate, like the morgue and freezer */
 const pillW=Math.min(q.w-30,210),pillX=q.x+8;
 const _ts=baseItem("table","tableSign","🏷️ Chopping Board sign",{x:pillX,y:q.y+5,w:pillW,h:29},{wall:true});
 itemSave(_ts);
 ctx.fillStyle="rgba(36,16,14,.94)";rr(pillX,q.y+5,pillW,20,7);ctx.fill();
 ctx.strokeStyle="#ff8fab";ctx.lineWidth=1.8;rr(pillX,q.y+5,pillW,20,7);ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#ffe9ee";ctx.font="900 10.5px system-ui";
 roomNameText("🔪 CHOPPING BOARD"+(lvl?" Lv"+lvl:""),pillX+pillW/2,q.y+19);
 ctx.restore();ctx.textAlign="left";}

function drawDecoyBlock(){
 if(!(S.build&&S.build.decoy>0))return;
 const q=basementRect("decoy");
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 ctx.fillStyle="#2c1830";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h},false,false,false,"decoy");drawOfficeRoomShell(q,"decoy");
 ctx.strokeStyle="#b388ff";ctx.lineWidth=2.2;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q,"rgba(179,136,255,.35)");
 const _ds=baseItem("decoy","decoySign","🏷️ Room 13 sign",{x:q.x+q.w/2-52,y:q.y+16,w:104,h:24},{wall:true});
 itemSave(_ds);
 ctx.fillStyle="#e0c3fc";ctx.font="800 15px system-ui";ctx.textAlign="center";
 roomNameText("ROOM 13",q.x+q.w/2,q.y+34);ctx.restore();
 /* ⚰️🚪 the coffin-shaped door of Room 13, brass 13 plate and
    claw marks — paint on the wall behind the decoy core */
 {const dcx=q.x+q.w/2,dtop=q.y+38,dbot=q.y+q.h-14,dw=74;
  const coffin=()=>{ctx.beginPath();
   ctx.moveTo(dcx-dw*.32,dtop);ctx.lineTo(dcx+dw*.32,dtop);
   ctx.lineTo(dcx+dw/2,dtop+(dbot-dtop)*.3);
   ctx.lineTo(dcx+dw*.34,dbot);ctx.lineTo(dcx-dw*.34,dbot);
   ctx.lineTo(dcx-dw/2,dtop+(dbot-dtop)*.3);ctx.closePath();};
  ctx.fillStyle="rgba(0,0,0,.45)";ctx.save();ctx.translate(4,5);
  coffin();ctx.fill();ctx.restore();
  coffin();ctx.fillStyle="#4a2f1a";ctx.fill();
  ctx.strokeStyle="#241408";ctx.lineWidth=3;ctx.stroke();
  ctx.save();coffin();ctx.clip();
  ctx.fillStyle=cosyPatterns().wood;
  ctx.fillRect(dcx-dw/2,dtop,dw,dbot-dtop);
  ctx.fillStyle="rgba(40,20,8,.4)";
  ctx.fillRect(dcx-dw/2,dtop,dw,dbot-dtop);
  ctx.strokeStyle="rgba(24,12,4,.65)";ctx.lineWidth=2;
  for(const px of[-dw*.18,0,dw*.18]){ctx.beginPath();
   ctx.moveTo(dcx+px,dtop);ctx.lineTo(dcx+px,dbot);ctx.stroke();}
  cosyClawMarks(dcx-dw*.3,dtop+26,26,.85);
  ctx.restore();
  coffin();ctx.strokeStyle="#c9a86a";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#c9a86a";rr(dcx-15,dtop+7,30,15,3);ctx.fill();
  ctx.strokeStyle="#6e5220";ctx.lineWidth=1.4;rr(dcx-15,dtop+7,30,15,3);ctx.stroke();
  ctx.fillStyle="#2b1c08";ctx.font="900 12px Georgia";ctx.textAlign="center";
  ctx.fillText("13",dcx,dtop+18.5);ctx.textAlign="left";
  ctx.fillStyle="#e8c15a";ctx.beginPath();
  ctx.arc(dcx+dw*.3,(dtop+dbot)/2,4,0,7);ctx.fill();
  ctx.strokeStyle="#6e5220";ctx.lineWidth=1.4;ctx.stroke();}
 const _dc=baseItem("decoy","decoyCore","🫀 Decoy core",{x:q.x+q.w/2-23,y:q.y+64,w:46,h:40},{wall:true});
 itemSave(_dc);ctx.textAlign="center";ctx.font="30px system-ui";
 ctx.fillText("🫀",q.x+q.w/2,q.y+96);ctx.restore();ctx.textAlign="left";}
function drawWorkersChillRoom(){
 const q=CHILL_ROOM;
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 ctx.fillStyle="#24382e";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h});
 ctx.fillStyle="rgba(62,160,130,.20)";ctx.fillRect(q.x+4,q.y+34,q.w-8,q.h-48);
 drawOfficeRoomShell(q,"relax"); /* 🔴 over the room fill, under the furniture */
 ctx.strokeStyle="rgba(62,230,196,.55)";ctx.lineWidth=2.4;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q,"rgba(62,230,196,.3)");
 const _ls=baseItem("relax","loungeSign","🏷️ Lounge sign",{x:q.x+22,y:q.y+5,w:q.w-44,h:29},{wall:true});
 itemSave(_ls);
 ctx.fillStyle="rgba(10,24,20,.94)";rr(q.x+22,q.y+5,q.w-44,20,7);ctx.fill();
 ctx.strokeStyle="#3ee6c4";ctx.lineWidth=1.8;rr(q.x+22,q.y+5,q.w-44,20,7);ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#d8fff4";ctx.font="900 10.5px system-ui";
 roomNameText("🛋️ LOUNGE",q.x+q.w/2,q.y+19);
 ctx.fillStyle="#a8d8c8";ctx.font="800 8.5px system-ui";
 ctx.fillText("sleep on the couch on break · coffee · TV",q.x+q.w/2,q.y+30);
 ctx.restore();
 ctx.fillStyle="#7a1a2a";ctx.fillRect(q.x+28,q.y+q.h-20,176,13);
 ctx.fillStyle="#8e1f30";ctx.fillRect(q.x+34,q.y+q.h-17,164,7);
 const tvX=q.x+62,tvY=q.y+42,tvW=110,tvH=52;
 const _lt=baseItem("relax","loungeTv","📺 Lounge TV",{x:tvX,y:tvY,w:tvW,h:tvH+6},{wall:true});
 itemSave(_lt);
 ctx.fillStyle="rgba(0,0,0,.4)";rr(tvX+3,tvY+4,tvW,tvH,6);ctx.fill();
 ctx.fillStyle="#101418";rr(tvX,tvY,tvW,tvH,6);ctx.fill();
 ctx.strokeStyle="#3ee6c4";ctx.lineWidth=1.8;rr(tvX,tvY,tvW,tvH,6);ctx.stroke();
 ctx.fillStyle="#1d3a4a";rr(tvX+5,tvY+5,tvW-10,tvH-10,4);ctx.fill();
 ctx.fillStyle="#2b2f3d";ctx.fillRect(tvX+tvW/2-16,tvY+tvH,32,5);
 ctx.restore();
 const cx0=q.x+180; /* coffee stays in the first part of the lounge */
 const _cm=baseItem("relax","coffeeMachine","☕ Coffee machine + stand",{x:cx0-4,y:q.y+44,w:52,h:98});
 itemSave(_cm);
 ctx.fillStyle="#4a3423";rr(cx0,q.y+102,44,40,4);ctx.fill();
 ctx.fillStyle="#6b4a2f";rr(cx0-3,q.y+96,50,8,3);ctx.fill();
 ctx.strokeStyle="#c9a86a";ctx.lineWidth=1.4;rr(cx0-3,q.y+96,50,8,3);ctx.stroke();
 ctx.fillStyle="#20262f";rr(cx0+7,q.y+62,30,34,4);ctx.fill();
 ctx.strokeStyle="#8d99b8";ctx.lineWidth=1.6;rr(cx0+7,q.y+62,30,34,4);ctx.stroke();
 ctx.fillStyle="#39424f";rr(cx0+10,q.y+65,24,10,3);ctx.fill();
 ctx.fillStyle="#57b6ff";ctx.fillRect(cx0+12,q.y+68,20,4);
 ctx.fillStyle="#141824";ctx.fillRect(cx0+16,q.y+80,12,5);
 ctx.fillStyle="#fff6e0";rr(cx0+17,q.y+88,10,8,2);ctx.fill();
 ctx.fillStyle="#6f4527";ctx.fillRect(cx0+18,q.y+89,8,3);
 ctx.fillStyle="#3ee6c4";ctx.beginPath();ctx.arc(cx0+32,q.y+70,2.2,0,7);ctx.fill();
 ctx.font="11px system-ui";ctx.fillText("☕",cx0+22,q.y+58);
 ctx.fillStyle="#ffe9a8";ctx.font="800 8px system-ui";ctx.fillText("COFFEE",cx0+22,q.y+50);
 ctx.font="10px system-ui";ctx.fillText("☕☕",cx0+10,q.y+95);
 ctx.restore();
 chillSeats().forEach((sx,ci)=>{
  const by=q.y+q.h-14;
  const _cc=baseItem("relax","chillChair"+ci,"🛋️ Lounge chair",{x:sx-27,y:by-60,w:54,h:62});
  itemSave(_cc);
  if(jay71Sprite("furniture-armchair",sx-27,by-62,54,64)){ctx.restore();return;}
  ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(sx,by+3,27,5,0,0,7);ctx.fill();
  ctx.fillStyle="#5d3675";rr(sx-24,by-58,48,44,10);ctx.fill();
  ctx.strokeStyle="rgba(224,195,252,.45)";ctx.lineWidth=1.6;rr(sx-24,by-58,48,44,10);ctx.stroke();
  ctx.fillStyle="#71479c";rr(sx-19,by-53,38,30,8);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.14)";rr(sx-19,by-53,38,7,4);ctx.fill();
  ctx.fillStyle="#4b2a63";rr(sx-26,by-34,13,30,6);ctx.fill();rr(sx+13,by-34,13,30,6);ctx.fill();
  ctx.fillStyle="#6b4390";rr(sx-26,by-38,13,10,5);ctx.fill();rr(sx+13,by-38,13,10,5);ctx.fill();
  ctx.fillStyle="#7d52a8";rr(sx-16,by-24,32,16,6);ctx.fill();
  ctx.fillStyle="#3a2438";ctx.fillRect(sx-18,by-8,6,8);ctx.fillRect(sx+12,by-8,6,8);
  ctx.restore();});
 const _sd=baseItem("relax","sideTable","🪴 Side table",{x:q.x+10,y:q.y+92,w:36,h:52});
 itemSave(_sd);
 if(jay71Sprite("furniture-side-table",q.x+8,q.y+100,40,44)){
  jay71Sprite("furniture-potted-plant",q.x+16,q.y+72,24,30);
  ctx.restore();}else{
 ctx.fillStyle="#4a3423";rr(q.x+12,q.y+112,30,6,3);ctx.fill();
 ctx.fillRect(q.x+16,q.y+118,5,24);ctx.fillRect(q.x+33,q.y+118,5,24);
 ctx.font="15px system-ui";ctx.fillText("🪴",q.x+27,q.y+110);
 ctx.fillText("📚",q.x+27,q.y+134);
 ctx.restore();}
 /* as the lounge expands, a table goes in the extra part — a small
    one in the single extra square (3 squares), the full table with
    chairs at 4 squares */
 for(let part=1;part*2*BASE_SQ<q.w;part++){
  const partW=Math.min(2*BASE_SQ,q.w-part*2*BASE_SQ);
  const px=q.x+part*2*BASE_SQ+partW/2,by=q.y+q.h-14;
  if(partW<2*BASE_SQ){
   ctx.fillStyle="rgba(38,110,90,.6)";ctx.beginPath();ctx.ellipse(px,by-2,50,8,0,0,7);ctx.fill();
   const _ll=baseItem("relax","loungeLamp"+part,"💡 Lounge lamp",{x:px-17,y:q.y+32,w:34,h:38},{wall:true});
   itemSave(_ll);
   ctx.strokeStyle="#2b2f3d";ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(px,q.y+34);ctx.lineTo(px,q.y+52);ctx.stroke();
   ctx.fillStyle="#e8a91c";ctx.beginPath();ctx.moveTo(px-15,q.y+66);ctx.lineTo(px+15,q.y+66);ctx.lineTo(px+7,q.y+50);ctx.lineTo(px-7,q.y+50);ctx.closePath();ctx.fill();
   oniInk(2);ctx.stroke();
   ctx.fillStyle="#fff3c4";ctx.beginPath();ctx.ellipse(px,q.y+67,11,3.2,0,0,7);ctx.fill();
   glow(px,q.y+72,46,"rgba(255,201,87,.75)",.16);ctx.restore();
   const _lb=baseItem("relax","loungeTable"+part,"🪑 Lounge table",{x:px-44,y:by-56,w:88,h:58});
   itemSave(_lb);
   ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(px,by+3,40,5,0,0,7);ctx.fill();
   ctx.fillStyle="#4a3423";ctx.fillRect(px-32,by-30,6,30);ctx.fillRect(px+26,by-30,6,30);
   ctx.fillStyle="#6b4a2f";rr(px-42,by-40,84,11,5);ctx.fill();
   ctx.strokeStyle="#c9a86a";ctx.lineWidth=1.8;rr(px-42,by-40,84,11,5);ctx.stroke();
   ctx.font="13px system-ui";ctx.textAlign="center";
   ctx.fillText("☕",px-18,by-42);ctx.fillText("🃏",px+8,by-42);
   ctx.restore();continue;}
  ctx.fillStyle="rgba(38,110,90,.6)";ctx.beginPath();ctx.ellipse(px,by-2,92,9,0,0,7);ctx.fill();
  ctx.strokeStyle="rgba(62,230,196,.4)";ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(px,by-2,78,7,0,0,7);ctx.stroke();
  /* hanging lamp over the table */
  const _ll=baseItem("relax","loungeLamp"+part,"💡 Lounge lamp",{x:px-19,y:q.y+32,w:38,h:38},{wall:true});
  itemSave(_ll);
  ctx.strokeStyle="#2b2f3d";ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(px,q.y+34);ctx.lineTo(px,q.y+52);ctx.stroke();
  ctx.fillStyle="#e8a91c";ctx.beginPath();ctx.moveTo(px-17,q.y+66);ctx.lineTo(px+17,q.y+66);ctx.lineTo(px+8,q.y+50);ctx.lineTo(px-8,q.y+50);ctx.closePath();ctx.fill();
  oniInk(2);ctx.stroke();
  ctx.fillStyle="#fff3c4";ctx.beginPath();ctx.ellipse(px,q.y+67,13,3.4,0,0,7);ctx.fill();
  glow(px,q.y+72,58,"rgba(255,201,87,.75)",.16);ctx.restore();
  /* chairs either side */
  for(const dir of[-1,1]){const chx=px+dir*72;
   const _lc=baseItem("relax","loungeChair"+part+(dir<0?"L":"R"),"🛋️ Lounge chair",{x:chx-19,y:by-54,w:38,h:56});
   itemSave(_lc);
   ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(chx,by+3,22,4.6,0,0,7);ctx.fill();
   ctx.fillStyle="#5d3675";rr(chx-17,by-52,34,38,8);ctx.fill();
   ctx.strokeStyle="rgba(224,195,252,.45)";ctx.lineWidth=1.6;rr(chx-17,by-52,34,38,8);ctx.stroke();
   ctx.fillStyle="#71479c";rr(chx-13,by-47,26,24,6);ctx.fill();
   ctx.fillStyle="#7d52a8";rr(chx-13,by-22,26,12,5);ctx.fill();
   ctx.fillStyle="#3a2438";ctx.fillRect(chx-14,by-8,5,8);ctx.fillRect(chx+9,by-8,5,8);
   ctx.restore();}
  /* the table */
  const _lb=baseItem("relax","loungeTable"+part,"🪑 Lounge table",{x:px-60,y:by-60,w:120,h:62});
  itemSave(_lb);
  ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(px,by+3,58,6,0,0,7);ctx.fill();
  ctx.fillStyle="#4a3423";ctx.fillRect(px-46,by-34,7,34);ctx.fillRect(px+39,by-34,7,34);
  ctx.fillRect(px-40,by-12,80,5);
  ctx.fillStyle="#6b4a2f";rr(px-58,by-44,116,12,5);ctx.fill();
  ctx.strokeStyle="#c9a86a";ctx.lineWidth=1.8;rr(px-58,by-44,116,12,5);ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.16)";rr(px-58,by-44,116,4,2);ctx.fill();
  ctx.font="13px system-ui";ctx.textAlign="center";
  ctx.fillText("☕",px-34,by-46);ctx.fillText("🃏",px-6,by-46);
  ctx.fillText("🍪",px+20,by-46);ctx.fillText("📖",px+42,by-46);ctx.restore();}
 ctx.textAlign="left";}
function drawWorkersChilling(){
 const q=CHILL_ROOM;
 if(q.y>drawVisBot||q.y+q.h<drawVisTop||q.x>drawVisRight||q.x+q.w<drawVisLeft)return;
 const tvX=q.x+62,tvY=q.y+42,tvW=110,tvH=52;
 const _tvo=itemOff("base:relax","loungeTv");
 itemSave(_tvo);ctx.beginPath();rr(tvX+5,tvY+5,tvW-10,tvH-10,4);ctx.clip();
 const sky=ctx.createLinearGradient(0,tvY,0,tvY+tvH);
 sky.addColorStop(0,"#2a6a8a");sky.addColorStop(.65,"#7ab8c8");sky.addColorStop(1,"#c8e4d8");
 ctx.fillStyle=sky;ctx.fillRect(tvX+5,tvY+5,tvW-10,tvH-10);
 ctx.fillStyle="#ffe9a8";ctx.beginPath();ctx.arc(tvX+88,tvY+16,7,0,7);ctx.fill();
 const drift=REDUCED?0:(timeNow*3)%46;
 ctx.fillStyle="rgba(255,255,255,.85)";
 for(const off of[-30,16,62]){const cx2=tvX+((off+drift)%(tvW+30));
  ctx.beginPath();ctx.ellipse(cx2,tvY+14,13,4.6,0,0,7);ctx.ellipse(cx2+9,tvY+16,9,3.8,0,0,7);ctx.fill();}
 ctx.fillStyle="#3d7a52";ctx.beginPath();
 ctx.ellipse(tvX+22,tvY+tvH+6,44,17,0,0,7);ctx.ellipse(tvX+86,tvY+tvH+8,48,19,0,0,7);ctx.fill();
 ctx.fillStyle="#5d4030";ctx.fillRect(tvX+44,tvY+30,4,12);
 ctx.fillStyle="#2e6b46";ctx.beginPath();ctx.arc(tvX+46,tvY+27,8,0,7);ctx.fill();
 ctx.restore();
 glow(tvX+tvW/2+_tvo.dx,tvY+tvH/2+_tvo.dy,64,"rgba(140,210,230,.7)",.18);
 if(!REDUCED){ctx.strokeStyle="rgba(240,248,255,.55)";ctx.lineWidth=1.6;ctx.lineCap="round";
  const _cfo=itemOff("base:relax","coffeeMachine"),sx0=q.x+202+_cfo.dx;
  for(let i=0;i<2;i++){const ph=((timeNow*.5+i*.5)%1);
   ctx.globalAlpha=.55*(1-ph);ctx.beginPath();
   ctx.moveTo(sx0-3+i*6,q.y+86+_cfo.dy-ph*12);
   ctx.quadraticCurveTo(sx0-5+i*6+Math.sin(timeNow*2+i)*2,q.y+80+_cfo.dy-ph*12,sx0-3+i*6,q.y+74+_cfo.dy-ph*12);ctx.stroke();}
  ctx.globalAlpha=1;}
 for(const w of workerChillers()){
  /* on break: full sleep on the couch until back to work */
  const _cho=itemOff("base:relax","chillChair"+Math.max(0,chillSeats().indexOf(w.seat)));
  const sx=w.seat+_cho.dx,by=q.y+q.h-14+_cho.dy,b=REDUCED?0:Math.sin(timeNow*1.4+w.i*2.1)*1.1;
  ctx.fillStyle=w.col;rr(sx-14,by-36+b,42,16,8);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.26)";rr(sx-14,by-36+b,42,5,3);ctx.fill();
  ctx.fillStyle="#171310";ctx.beginPath();
  ctx.ellipse(sx+31,by-27+b,6.4,3.6,-.4,0,7);ctx.ellipse(sx+30,by-20+b,6.4,3.6,-.2,0,7);ctx.fill();
  ctx.fillStyle="#f2c49b";ctx.beginPath();ctx.arc(sx-18,by-34+b*.4,10.5,0,7);ctx.fill();
  oniInk(2.4);ctx.stroke();
  ctx.fillStyle=w.hair;ctx.beginPath();ctx.arc(sx-20,by-37+b*.4,10.6,Math.PI*.95,Math.PI*1.95);ctx.fill();
  ctx.strokeStyle="#5a3d24";ctx.lineWidth=1.8;ctx.lineCap="round";ctx.beginPath();
  ctx.arc(sx-15,by-34+b*.4,3.4,.15*Math.PI,.85*Math.PI);ctx.stroke();
  ctx.fillStyle="rgba(255,120,150,.45)";ctx.beginPath();ctx.ellipse(sx-11,by-30+b*.4,3.6,2.3,0,0,7);ctx.fill();
  const zt=REDUCED?.45:((timeNow*.3+w.i*.27)%1);
  ctx.save();ctx.globalAlpha=Math.sin(zt*Math.PI)*.95;
  ctx.fillStyle="#cfc6ea";ctx.font="900 "+(10+zt*7)+"px system-ui";ctx.textAlign="center";
  ctx.fillText("💤",sx-6+zt*12,by-50-zt*20);ctx.restore();ctx.textAlign="left";
  if(S.sel&&S.sel.kind==="staff"&&S.sel.id===w.role+":"+w.i)
   drawInfoPill(sx,by-92,(w.role==="cleaner"?"🧹 ":"🎟️ ")+w.name+" · 💤 break — asleep on the couch");}}
function drawSecurityRoom(){
 const q=SECURITY_ROOM;
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 ctx.fillStyle="#1a2432";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h});
 ctx.fillStyle="rgba(40,70,100,.35)";ctx.fillRect(q.x+4,q.y+34,q.w-8,q.h-48);
 drawOfficeRoomShell(q,"security"); /* 🔴 over the room fill, under the furniture */
 ctx.strokeStyle="rgba(87,182,255,.6)";ctx.lineWidth=2.4;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q,"rgba(87,182,255,.3)");
 const _ss=baseItem("security","securitySign","🏷️ Security Room sign",{x:q.x+66,y:q.y+5,w:q.w-132,h:29},{wall:true});
 itemSave(_ss);
 ctx.fillStyle="rgba(8,14,24,.96)";rr(q.x+66,q.y+5,q.w-132,29,9);ctx.fill();
 ctx.strokeStyle="#57b6ff";ctx.lineWidth=1.8;rr(q.x+66,q.y+5,q.w-132,29,9);ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#d8f2ff";ctx.font="900 14px system-ui";
 roomNameText("🛡️ SECURITY ROOM",q.x+q.w/2,q.y+20);
 ctx.fillStyle="#9fc8e8";ctx.font="800 8.5px system-ui";
 ctx.fillText("security drone on duty · 24/7 · staff only",q.x+q.w/2,q.y+31);
 ctx.restore();
 [q.x+16,q.x+q.w-118].forEach((sx,bi)=>{
  const _cb=baseItem("security","cameraBank"+bi,"📹 Camera screens",{x:sx,y:q.y+40,w:102,h:76},{wall:true});
  itemSave(_cb);
  ctx.fillStyle="#0b1018";rr(sx,q.y+42,102,74,6);ctx.fill();
  ctx.strokeStyle="rgba(87,182,255,.55)";ctx.lineWidth=1.8;rr(sx,q.y+42,102,74,6);ctx.stroke();
  for(let r2=0;r2<2;r2++)for(let c2=0;c2<2;c2++){
   const mx=sx+6+c2*48,my=q.y+48+r2*34;
   ctx.fillStyle=["#1d3448","#24382e","#38243a","#2e2a1a"][(r2*2+c2+(sx>q.x+100?1:0))%4];
   rr(mx,my,44,30,3);ctx.fill();
   ctx.strokeStyle="rgba(160,210,255,.4)";ctx.lineWidth=1.2;rr(mx,my,44,30,3);ctx.stroke();
   ctx.fillStyle="rgba(255,255,255,.16)";ctx.fillRect(mx+5,my+20,34,3);
   ctx.fillStyle="rgba(255,255,255,.28)";rr(mx+7,my+6,11,14,2);ctx.fill();
   ctx.fillStyle="#ff5470";ctx.beginPath();ctx.arc(mx+38,my+6,2.2,0,7);ctx.fill();}
  ctx.fillStyle="#9fc8e8";ctx.font="800 8px system-ui";
  ctx.fillText("📹 CAMERAS",sx+51,q.y+112);ctx.restore();});
 const dx=q.x+q.w/2;
 const _sk=baseItem("security","securityDesk","🖥️ Security desk + keyboards",{x:dx-94,y:q.y+104,w:188,h:42});
 itemSave(_sk);
 jay71Sprite("furniture-bar-counter",dx-94,q.y+102,188,44);
 ctx.fillStyle="rgba(35,44,61,.55)";rr(dx-92,q.y+116,184,12,4);ctx.fill();
 ctx.strokeStyle="rgba(87,182,255,.5)";ctx.lineWidth=1.5;rr(dx-92,q.y+116,184,12,4);ctx.stroke();
 ctx.fillStyle="#171e2b";ctx.fillRect(dx-84,q.y+128,12,16);ctx.fillRect(dx+72,q.y+128,12,16);
 for(const kx of[dx-72,dx-24,dx+24]){
  ctx.fillStyle="#10161f";rr(kx,q.y+108,44,10,3);ctx.fill();
  ctx.strokeStyle="rgba(160,210,255,.45)";ctx.lineWidth=1.2;rr(kx,q.y+108,44,10,3);ctx.stroke();
  ctx.fillStyle="rgba(160,210,255,.55)";
  for(let i=0;i<6;i++)ctx.fillRect(kx+5+i*6.4,q.y+111.5,4,3);}
 ctx.restore();
 for(let i=0;i<5;i++){ctx.fillStyle=i%2?"#f6d365":"#20262f";
  ctx.save();ctx.translate(q.x+14+i*14,q.y+q.h-12);ctx.transform(1,0,-.6,1,0,0);ctx.fillRect(0,0,9,7);ctx.restore();}
 const _bp=baseItem("security","batteryPack","🔋 Battery pack",{x:q.x+q.w-36,y:q.y+q.h-36,w:24,h:24});
 itemSave(_bp);
 ctx.font="13px system-ui";ctx.fillText("🔋",q.x+q.w-26,q.y+q.h-18);ctx.restore();
 ctx.textAlign="left";}
function drawSecurityDrone(){
 const q=SECURITY_ROOM;
 if(drawVisBot<520||q.x>drawVisRight||q.x+q.w<drawVisLeft)return;
 const _dr=baseItem("security","securityDrone","🛸 Security drone",
  {x:q.x+q.w/2-72,y:q.y+28,w:144,h:104},{wall:true});
 const cx=q.x+q.w/2+_dr.dx,hover=REDUCED?0:Math.sin(timeNow*1.7)*3.2,cy=q.y+82+hover+_dr.dy;
 glow(cx,cy-6,120,"rgba(87,182,255,.75)",.16);
 ctx.lineCap="round";
 const keys=[[cx-58,q.y+110],[cx-18,q.y+112],[cx+22,q.y+110],[cx+60,q.y+112]];
 keys.forEach((k,i)=>{
  const tap=REDUCED?0:Math.sin(timeNow*7+i*1.9)*3.4;
  const sx=cx+(i-1.5)*17,sy=cy+16;
  ctx.strokeStyle="#4a2a6b";ctx.lineWidth=9;ctx.beginPath();
  ctx.moveTo(sx,sy);
  ctx.quadraticCurveTo(sx+(k[0]-sx)*.4,sy+26,k[0],k[1]+tap*.4);ctx.stroke();
  ctx.strokeStyle="#6b4390";ctx.lineWidth=5.4;ctx.beginPath();
  ctx.moveTo(sx,sy);
  ctx.quadraticCurveTo(sx+(k[0]-sx)*.4,sy+26,k[0],k[1]+tap*.4);ctx.stroke();
  ctx.fillStyle="#8a5fb5";ctx.beginPath();ctx.arc(k[0],k[1]+tap*.4,4.6,0,7);ctx.fill();  });
 const sway=REDUCED?0:Math.sin(timeNow*1.3)*3;
 ctx.strokeStyle="#5d3675";ctx.lineWidth=8;ctx.beginPath();
 ctx.moveTo(cx-30,cy+6);ctx.quadraticCurveTo(cx-58,cy-2+sway,cx-56,cy-24+sway);ctx.stroke();
 ctx.strokeStyle="#5d3675";ctx.beginPath();
 ctx.moveTo(cx+30,cy+6);ctx.quadraticCurveTo(cx+58,cy-2-sway,cx+56,cy-24-sway);ctx.stroke();
 ctx.font="13px system-ui";ctx.textAlign="center";
 ctx.fillText("☕",cx-56,cy-26+sway);ctx.fillText("📹",cx+56,cy-26-sway);
 ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(cx,q.y+128,44,6,0,0,7);ctx.fill();
 const bg=ctx.createRadialGradient(cx-12,cy-16,4,cx,cy,42);
 bg.addColorStop(0,"#7d52a8");bg.addColorStop(.6,"#4b2a63");bg.addColorStop(1,"#2c183f");
 ctx.fillStyle=bg;ctx.beginPath();ctx.ellipse(cx,cy,38,30,0,0,7);ctx.fill();
 oniInk(3);ctx.stroke();
 ctx.strokeStyle="rgba(160,210,255,.65)";ctx.lineWidth=3;ctx.beginPath();
 ctx.ellipse(cx,cy+4,37,27,0,Math.PI*.12,Math.PI*.88);ctx.stroke();
 ctx.fillStyle="#a9c8e8";
 for(const rx of[-30,-15,15,30]){ctx.beginPath();ctx.arc(cx+rx,cy+18-Math.abs(rx)*.16,2.2,0,7);ctx.fill();}
 ctx.strokeStyle="#8d99b8";ctx.lineWidth=2.6;ctx.beginPath();
 ctx.moveTo(cx,cy-29);ctx.lineTo(cx,cy-42);ctx.stroke();
 ctx.fillStyle="#ff5470";ctx.beginPath();ctx.arc(cx,cy-45,3.6,0,7);ctx.fill();
 glow(cx,cy-45,20,"rgba(255,84,112,.85)",.45);
 for(const side of[-1,1]){
  const px=cx+side*46,py=cy-20;
  ctx.strokeStyle="#39424f";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx+side*30,cy-14);ctx.lineTo(px,py);ctx.stroke();
  ctx.fillStyle="#20262f";rr(px-11,py-4,22,9,4);ctx.fill();
  ctx.strokeStyle="rgba(200,225,255,.75)";ctx.lineWidth=2.6;ctx.lineCap="round";
  const ra=REDUCED?.5:Math.sin(timeNow*26+side)*11;
  ctx.beginPath();ctx.moveTo(px-14,py-6+ra*.14);ctx.lineTo(px+14,py-6-ra*.14);ctx.stroke();}
 const look=REDUCED?0:Math.sin(timeNow*.45)*7;
 ctx.fillStyle="#0b1018";ctx.beginPath();ctx.arc(cx,cy-2,17,0,7);ctx.fill();
 ctx.strokeStyle="#57b6ff";ctx.lineWidth=2.6;ctx.stroke();
 ctx.fillStyle="#d8f2ff";ctx.beginPath();ctx.arc(cx,cy-2,12.5,0,7);ctx.fill();
 ctx.fillStyle="#1a2432";ctx.beginPath();ctx.arc(cx+look,cy-2+Math.cos(timeNow*.45)*2.4,6.4,0,7);ctx.fill();
 ctx.fillStyle="#ff5470";ctx.beginPath();ctx.arc(cx+look,cy-2+Math.cos(timeNow*.45)*2.4,2.6,0,7);ctx.fill();
 ctx.fillStyle="rgba(255,255,255,.9)";ctx.beginPath();ctx.arc(cx+look-3,cy-7,2.4,0,7);ctx.fill();
 ctx.strokeStyle="#e8d8ff";ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(cx,cy+13,9,.2,Math.PI-.2);ctx.stroke();
 ctx.fillStyle="#fff";
 for(const fx of[-6,6]){ctx.beginPath();ctx.moveTo(cx+fx-2.4,cy+17);ctx.lineTo(cx+fx+2.4,cy+17);ctx.lineTo(cx+fx,cy+22);ctx.closePath();ctx.fill();}
 if(S.sel&&S.sel.kind==="securityRoom")
  drawInfoPill(cx,q.y+38+_dr.dy,(securityStaff().length
   ?"🛸 Security drone + "+securityStaff().map(m=>m.icon+" "+m.name).join(", ")+" · 🛡️ Security Room · working 24/7"
   :"🛸 Security drone · 🛡️ Security Room · hire monsters on their cards in 🤝 Hire")
   +" · 📵 jammer Lv"+jammerLvl()+"/3 · 👂 listening Lv"+listeningLvl()+"/3"
   +((S.phoneUploads||[]).length?" · 📱 deleting footage "+Math.min(100,Math.round(S.phoneUploads[0].wipe||0))+"% ("+Math.max(0,Math.ceil(S.phoneUploads[0].t))+"s left)":""));
 ctx.textAlign="left";}
function octopusStation(i){const q=SECURITY_ROOM;
 return[{x:q.x+54,y:q.y+94,s:1},{x:q.x+q.w-54,y:q.y+94,s:1},{x:q.x+q.w/2,y:q.y+112,s:.8}][i]||{x:q.x+q.w/2,y:q.y+94,s:1};}
function drawOctopusDemons(){
 const q=SECURITY_ROOM,team=securityStaff(),n=team.length;
 if(!n||drawVisBot<520||q.x>drawVisRight||q.x+q.w<drawVisLeft)return;
 const treats=["☕","📹","🍩"];
 for(let i=0;i<n;i++){
  const mon=team[i],st=octopusStation(i),c=mon.cols,sc=st.s;
  const _oc=baseItem("security","octopusStation"+i,"🐙 Camera post",
   {x:st.x-46*sc,y:q.y+52,w:92*sc,h:76});
  const bob=REDUCED?0:Math.sin(timeNow*1.9+i*2.2)*2.2,cx=st.x+_oc.dx,cy=st.y+bob+_oc.dy;
  const _mp=charProxyPos("octopus:"+i);
  ctx.save();
  if(_mp)ctx.translate(_mp.x-cx,_mp.y-(q.y+124+_oc.dy));
  charBegin("octopus:"+i,cx,cy-20,{feetY:_mp?_mp.y:q.y+124+_oc.dy,
   auto:true,ent:_mp?_mp.ent:null});
  if(mon.human||mon.skinwalker){
   /* 📹📻 a hired person (or skinwalker) filling the camera officer
      job — at the screens, radio in hand, same post as the octopus */
   ctx.save();ctx.lineCap="round";
   ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(cx,q.y+124+_oc.dy,26*sc,5*sc,0,0,7);ctx.fill();
   const baseY=q.y+124+_oc.dy,hipY=baseY-34*sc,shY=baseY-62*sc+bob;
   ctx.strokeStyle="#141824";ctx.lineWidth=7*sc;
   ctx.beginPath();ctx.moveTo(cx-5*sc,hipY);ctx.lineTo(cx-8*sc,baseY-2);ctx.stroke();
   ctx.beginPath();ctx.moveTo(cx+5*sc,hipY);ctx.lineTo(cx+9*sc,baseY-2);ctx.stroke();
   ctx.fillStyle=c.body;rr(cx-13*sc,shY,26*sc,34*sc,6*sc);ctx.fill();
   oniInk(2.2);ctx.stroke();
   ctx.fillStyle="#ffc857";ctx.beginPath();ctx.arc(cx-7*sc,shY+10*sc,3*sc,0,7);ctx.fill();
   const tap2=REDUCED?0:Math.sin(timeNow*7+i*2.4)*2.4*sc;
   ctx.strokeStyle=c.body;ctx.lineWidth=6*sc;
   ctx.beginPath();ctx.moveTo(cx-11*sc,shY+6*sc);
   ctx.quadraticCurveTo(cx-24*sc,shY+22*sc,cx-20*sc,baseY-14*sc+tap2);ctx.stroke();
   ctx.beginPath();ctx.moveTo(cx+11*sc,shY+6*sc);
   ctx.quadraticCurveTo(cx+23*sc,shY+16*sc,cx+19*sc,shY+2*sc);ctx.stroke();
   drawWalkie(cx+19*sc,shY-4*sc,sc,1);
   if(mon.skinwalker){
    ctx.fillStyle=c.body;
    for(const sd of[-1,1]){ctx.beginPath();
     ctx.moveTo(cx+sd*8*sc,shY-16*sc);ctx.lineTo(cx+sd*13*sc,shY-30*sc);
     ctx.lineTo(cx+sd*2*sc,shY-20*sc);ctx.closePath();ctx.fill();oniInk(2);ctx.stroke();}
    oniBlob(cx,shY-12*sc,12*sc,13*sc,3);ctx.fillStyle=c.light;ctx.fill();oniInk(2.4);ctx.stroke();
    ctx.fillStyle=c.body;ctx.beginPath();
    ctx.ellipse(cx+9*sc,shY-7*sc,8*sc,5*sc,.25,0,7);ctx.fill();oniInk(2);ctx.stroke();
    ctx.fillStyle="#141824";ctx.beginPath();ctx.arc(cx+16*sc,shY-9*sc,2.6*sc,0,7);ctx.fill();
    ctx.fillStyle="#fff";ctx.beginPath();
    ctx.moveTo(cx+11*sc,shY-3*sc);ctx.lineTo(cx+14*sc,shY-3*sc);ctx.lineTo(cx+12.5*sc,shY+2*sc);
    ctx.closePath();ctx.fill();
    ctx.fillStyle="#ffc857";ctx.beginPath();ctx.arc(cx+4*sc,shY-15*sc,2.4*sc,0,7);ctx.fill();
    ctx.fillStyle="#141824";ctx.beginPath();ctx.arc(cx+4*sc,shY-15*sc,1.1*sc,0,7);ctx.fill();
   }else{
    oniBlob(cx,shY-13*sc,11.4*sc,12.6*sc,3);ctx.fillStyle=c.light;ctx.fill();oniInk(2.4);ctx.stroke();
    ctx.fillStyle="#241a12";ctx.beginPath();
    ctx.arc(cx,shY-16*sc,11.8*sc,Math.PI*.95,Math.PI*2.05);ctx.fill();
    ctx.fillStyle="#1d3557";ctx.beginPath();ctx.ellipse(cx,shY-21*sc,13*sc,6*sc,0,Math.PI,0);ctx.fill();
    oniInk(2);ctx.stroke();
    ctx.fillStyle="#16283f";rr(cx-14*sc,shY-23*sc,28*sc,4.4*sc,2.2*sc);ctx.fill();
    ctx.fillStyle="#ffc857";ctx.beginPath();ctx.arc(cx,shY-24.4*sc,3*sc,0,7);ctx.fill();
    oniBeadEyes(cx+3*sc,shY-13*sc,4.6*sc,2.2*sc,1,0);
    ctx.strokeStyle="#7a3b2e";ctx.lineWidth=1.8*sc;ctx.beginPath();
    ctx.arc(cx+3*sc,shY-7*sc,4*sc,.3,Math.PI-.3);ctx.stroke();}
   if(S.sel&&S.sel.kind==="staff"&&S.sel.id==="octopus:"+i)
    drawInfoPill(cx,cy-52*sc,mon.icon+" "+mon.name+" · 📹📻 camera officer · "+mon.spec);
   ctx.restore();charEnd();ctx.restore();continue;}
  ctx.save();ctx.lineCap="round";
  ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(cx,q.y+124+_oc.dy,34*sc,5.5,0,0,7);ctx.fill();
  for(let k=0;k<8;k++){
   const side=k<4?-1:1,kk=k%4;
   const sx=cx+side*(8+kk*6)*sc,sy=cy+(14+kk*2)*sc;
   let tx,ty;
   if(kk===3){tx=cx+side*40*sc;ty=cy-16*sc+(REDUCED?0:Math.sin(timeNow*1.4+i+k)*3);}
   else{tx=cx+side*(16+kk*15)*sc;ty=q.y+116+_oc.dy+(REDUCED?0:Math.sin(timeNow*7+k*1.7+i*2.4)*2.6);}
   ctx.strokeStyle=c.dark;ctx.lineWidth=8.5*sc;ctx.beginPath();
   ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx+side*16*sc,sy+16*sc,tx,ty);ctx.stroke();
   ctx.strokeStyle=c.body;ctx.lineWidth=5*sc;ctx.beginPath();
   ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx+side*16*sc,sy+16*sc,tx,ty);ctx.stroke();
   ctx.fillStyle=c.light;ctx.beginPath();ctx.arc(tx,ty,3.8*sc,0,7);ctx.fill();
   ctx.fillStyle="rgba(255,255,255,.55)";ctx.beginPath();ctx.arc(tx-side*3*sc,ty+3*sc,1.7*sc,0,7);ctx.fill();}
  ctx.font=Math.round(13*sc)+"px system-ui";ctx.textAlign="center";
  ctx.fillText(treats[i%3],cx-40*sc,cy-20*sc);
  drawWalkie(cx+42*sc,cy-24*sc,sc,1);
  const bg=ctx.createRadialGradient(cx-9*sc,cy-13*sc,3,cx,cy,34*sc);
  bg.addColorStop(0,c.light);bg.addColorStop(.55,c.body);bg.addColorStop(1,c.dark);
  ctx.fillStyle=bg;ctx.beginPath();ctx.ellipse(cx,cy,27*sc,25*sc,0,0,7);ctx.fill();
  oniInk(2.8);ctx.stroke();
  ctx.fillStyle="#f2e3c9";
  for(const side of[-1,1]){ctx.beginPath();
   ctx.moveTo(cx+side*15*sc,cy-19*sc);ctx.lineTo(cx+side*24*sc,cy-32*sc);ctx.lineTo(cx+side*7*sc,cy-23*sc);
   ctx.closePath();ctx.fill();oniInk(2);ctx.stroke();}
  ctx.fillStyle="#1d3557";ctx.beginPath();ctx.ellipse(cx,cy-20*sc,15*sc,8*sc,0,Math.PI,0);ctx.fill();
  oniInk(2.2);ctx.stroke();
  ctx.fillStyle="#16283f";rr(cx-17*sc,cy-22*sc,34*sc,5*sc,2.5*sc);ctx.fill();
  ctx.fillStyle="#ffc857";ctx.beginPath();ctx.arc(cx,cy-24*sc,3.4*sc,0,7);ctx.fill();
  const look=REDUCED?0:Math.sin(timeNow*.5+i*2.1)*3.2*sc;
  for(const side of[-1,1]){
   ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(cx+side*10*sc,cy-4*sc,7.6*sc,0,7);ctx.fill();
   oniInk(2.2);ctx.stroke();
   ctx.fillStyle="#1a0b24";ctx.beginPath();ctx.arc(cx+side*10*sc+look,cy-4*sc,3.6*sc,0,7);ctx.fill();
   ctx.fillStyle="#ff3b47";ctx.beginPath();ctx.arc(cx+side*10*sc+look,cy-4*sc,1.7*sc,0,7);ctx.fill();  }
  ctx.strokeStyle="#f6e8ff";ctx.lineWidth=2.2*sc;ctx.beginPath();ctx.arc(cx,cy+9*sc,8*sc,.2,Math.PI-.2);ctx.stroke();
  ctx.fillStyle="#fff";
  for(const fx of[-5,5]){ctx.beginPath();ctx.moveTo(cx+fx*sc-2.2*sc,cy+13*sc);ctx.lineTo(cx+fx*sc+2.2*sc,cy+13*sc);ctx.lineTo(cx+fx*sc,cy+18*sc);ctx.closePath();ctx.fill();}
  ctx.fillStyle="#ffc857";ctx.beginPath();ctx.arc(cx+16*sc,cy+15*sc,4.6*sc,0,7);ctx.fill();
  oniInk(1.8);ctx.stroke();
  ctx.fillStyle="#7a5410";ctx.font="900 "+Math.round(7*sc)+"px system-ui";ctx.fillText("★",cx+16*sc,cy+17.6*sc);
  if(mon.card==="dark"){ctx.font=Math.round(15*sc)+"px system-ui";ctx.textAlign="center";
   ctx.fillText("🖤",cx+30*sc,cy-30*sc);}
  if(S.sel&&S.sel.kind==="staff"&&S.sel.id==="octopus:"+i)
   drawInfoPill(cx,cy-52*sc,mon.icon+" "+mon.name+" · "+(mon.card==="dark"?"🖤 DARK card":"🤍 LIGHT card")+" · "+mon.spec);
  ctx.restore();charEnd();ctx.restore();}
 ctx.textAlign="left";}
function drawTempleBedroom(){
 const q=basementRect("temple");
 if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)return;
 ctx.fillStyle="#211830";rr(q.x,q.y,q.w,q.h,10);ctx.fill();
 roomDepthBack({x:q.x,y:q.y,w:q.w,h:q.h},false,false,false,"temple");drawOfficeRoomShell(q,"temple");
 ctx.strokeStyle="rgba(255,183,3,.65)";ctx.lineWidth=2.6;rr(q.x,q.y,q.w,q.h,10);ctx.stroke();
 drawBasementSquares(q,"rgba(255,183,3,.3)");
 ctx.strokeStyle="rgba(255,217,168,.5)";ctx.lineWidth=2;ctx.beginPath();
 ctx.moveTo(q.x+q.w/2,q.y+30);ctx.lineTo(q.x+q.w/2,q.y+q.h-4);ctx.stroke();
 const _tp=baseItem("temple","templeSign","🏷️ Temple sign",{x:q.x+14,y:q.y+4,w:q.w-28,h:24},{wall:true});
 itemSave(_tp);
 ctx.fillStyle="rgba(29,22,40,.95)";rr(q.x+14,q.y+4,q.w-28,24,8);ctx.fill();
 ctx.strokeStyle="rgba(255,217,168,.65)";ctx.lineWidth=1.6;rr(q.x+14,q.y+4,q.w-28,24,8);ctx.stroke();
 ctx.fillStyle="#ffd9a8";ctx.font="900 12.5px Georgia";ctx.textAlign="center";
 roomNameText("🕯️ SACRIFICE TEMPLE + 🛏️ YOUR BEDROOM — one piece",q.x+q.w/2,q.y+20);
 ctx.restore();ctx.textAlign="left";
 {const ay=ritualY(),bx0=CORE_HOME.x0,bx1=CORE_HOME.x1;if(onScreenX(bx0-30,bx1-bx0+60)&&ay>drawVisTop-60&&ay-210<drawVisBot){
  ctx.fillStyle="#2a2138";rr(bx0,ay-168,bx1-bx0,178,8);ctx.fill();
  ctx.strokeStyle="rgba(255,183,3,.45)";ctx.lineWidth=2;rr(bx0,ay-168,bx1-bx0,178,8);ctx.stroke();
  ctx.fillStyle="rgba(94,18,32,.55)";
  for(let cx4=bx0+10;cx4<bx1-8;cx4+=26)ctx.fillRect(cx4,ay-162,13,150);
  ctx.fillStyle="#3a2a1c";rr(bx0+6,ay-10,bx1-bx0-12,10,4);ctx.fill();
  ctx.fillStyle="#7a1a2a";ctx.fillRect(BED.cx-96,ay-14,192,13);
  ctx.fillStyle="#8e1f30";ctx.fillRect(BED.cx-90,ay-11,180,7);
  const _tw=baseItem("temple","templeWardrobe","👕 Your wardrobe",{x:bx1-44,y:ay-104,w:36,h:104});
  itemSave(_tw);
  if(jay71Sprite("furniture-wardrobe",bx1-46,ay-104,40,104,false,true)){
   ctx.restore();}
  else{
  ctx.fillStyle="#4a2f1d";rr(bx1-44,ay-104,36,104,5);ctx.fill();
  ctx.strokeStyle="#2c1c10";ctx.lineWidth=2;rr(bx1-44,ay-104,36,104,5);ctx.stroke();
  ctx.beginPath();ctx.moveTo(bx1-26,ay-104);ctx.lineTo(bx1-26,ay);ctx.stroke();
  ctx.fillStyle="#c9a86a";ctx.beginPath();ctx.arc(bx1-31,ay-52,2.6,0,7);ctx.arc(bx1-21,ay-52,2.6,0,7);ctx.fill();
  ctx.font="15px system-ui";ctx.fillText("👕",bx1-26,ay-88);ctx.restore();}
  const _yb=baseItem("temple","yourBed","🛏️ Your bed",
   {x:q.x+q.w/4-79,y:ay-84,w:BED.w+18,h:88});
  const _ybc=itemCenter(_yb);rotSave(_ybc.x,_ybc.y,_yb,0,_yb.dy); /* BED.x already carries the sideways move */
  if(jay71Sprite("furniture-double-bed",BED.x-6,ay-88,BED.w+12,88)){
   if(!S.spirit.sleeping){const bp2=.6+Math.sin(timeNow*3.2)*.4;ctx.strokeStyle="rgba(169,230,255,"+(.45+bp2*.4)+")";ctx.lineWidth=2.2;ctx.setLineDash([6,5]);rr(BED.x-9,ay-84,BED.w+18,88,9);ctx.stroke();ctx.setLineDash([]);}
   ctx.fillStyle="#cfc6ea";ctx.font="800 10.5px system-ui";
   ctx.fillText(S.phase==="build"?"🛏️ YOUR BED 💤→🌙":"🛏️ YOUR BED",BED.cx,ay-60);
   ctx.restore();}
  else{
  ctx.fillStyle="#4a2f1d";rr(BED.x,ay-34,BED.w,10,4);ctx.fill();
  ctx.fillRect(BED.x+4,ay-24,8,24);ctx.fillRect(BED.x+BED.w-12,ay-24,8,24);
  ctx.fillStyle="#5a3d24";rr(BED.x-4,ay-78,15,78,5);ctx.fill();
  ctx.fillStyle="#e8e2d2";rr(BED.x+9,ay-50,38,16,6);ctx.fill();
  ctx.fillStyle="#31556e";rr(BED.x+6,ay-42,BED.w-10,19,7);ctx.fill();
  ctx.fillStyle="#3e6b8a";rr(BED.x+6,ay-42,BED.w-10,7,3);ctx.fill();
  if(!S.spirit.sleeping){const bp2=.6+Math.sin(timeNow*3.2)*.4;ctx.strokeStyle="rgba(169,230,255,"+(.45+bp2*.4)+")";ctx.lineWidth=2.2;ctx.setLineDash([6,5]);rr(BED.x-9,ay-84,BED.w+18,88,9);ctx.stroke();ctx.setLineDash([]);}
  ctx.fillStyle="#cfc6ea";ctx.font="800 10.5px system-ui";
  ctx.fillText(S.phase==="build"?"🛏️ YOUR BED 💤→🌙":"🛏️ YOUR BED",BED.cx,ay-60);
  ctx.restore();}
  const _yc=baseItem("temple","yourCore","🫀 Your core",
   {x:q.x+q.w/4-60,y:ay-132,w:120,h:62},{wall:true});
  const _ycc=itemCenter(_yc);rotSave(_ycc.x,_ycc.y,_yc,_yc.dx-itemOff("base:temple","yourBed").dx,_yc.dy);
  {const cpu=.6+Math.sin(timeNow*3.2)*.4;
   glow(BED.cx,ay-100,76,"rgba(255,59,71,.85)",.30+cpu*.18);
   ctx.save();ctx.translate(BED.cx,ay-100+Math.sin(timeNow*1.8)*3);ctx.scale(1+cpu*.13,1+cpu*.13);
   ctx.fillStyle="#ff3b47";
   ctx.beginPath();ctx.moveTo(0,13);ctx.bezierCurveTo(-18,-2,-11,-16,0,-7);ctx.bezierCurveTo(11,-16,18,-2,0,13);ctx.fill();ctx.restore();
   ctx.fillStyle="#ffb3c6";ctx.font="800 10.5px system-ui";ctx.textAlign="center";
   ctx.fillText("🫀 YOUR CORE · "+Math.ceil(S.coreHP)+"/"+S.coreMax,BED.cx,ay-120);
   ctx.fillStyle="rgba(0,0,0,.65)";rr(BED.cx-55,ay-80,110,9,4.5);ctx.fill();
   ctx.fillStyle=S.coreHP>35?"#ff7080":"#ff3b47";rr(BED.cx-54,ay-79,108*clamp(S.coreHP/S.coreMax,0,1),7,3.5);ctx.fill();
  ctx.restore(); /* core put down; the bedroom door below stays put */
   {const dhp=bedDoorHp(),dmax=bedDoorMaxHp(),dtough=bedDoorTough(),dtmax=bedDoorToughMax(),dfr=(dhp+dtough)/(dmax+dtmax);
   const bdm=bedDoorMat(),bdpal=bdm==="wood"
     ?{base:"#7a4a26",light:"#8a5a30",brace:"#5d3a1e",edge:"rgba(255,200,140,.75)",crack:"rgba(20,10,4,.9)"}
     :bdm==="gold"?{base:"#c9971f",light:"#e8bc4a",brace:"#9a7414",edge:"rgba(255,243,196,.85)",crack:"rgba(40,26,4,.9)"}
     :bdm==="silver"?{base:"#aeb8c4",light:"#ccd5df",brace:"#8b96a5",edge:"rgba(242,246,251,.85)",crack:"rgba(20,26,34,.9)"}
     :bdm==="steel"?{base:"#7e8a99",light:"#9aa7b8",brace:"#5d6878",edge:"rgba(215,222,232,.8)",crack:"rgba(10,14,20,.9)"}
     :{base:"#5b6675",light:"#7d8898",brace:"#46505e",edge:"rgba(215,222,232,.8)",crack:"rgba(10,14,20,.9)"};
   if(dhp<=0){
     ctx.fillStyle="#0a0608";ctx.fillRect(bx0-2,ay-118,14,118);
     ctx.strokeStyle=bdpal.base;ctx.lineWidth=3.4;ctx.lineCap="round";
     ctx.beginPath();ctx.moveTo(bx0+1,ay-116);ctx.lineTo(bx0+13,ay-84);
     ctx.moveTo(bx0+12,ay-118);ctx.lineTo(bx0+2,ay-92);
     ctx.moveTo(bx0+1,ay-30);ctx.lineTo(bx0+13,ay-8);ctx.stroke();
   }else{
     ctx.fillStyle=bdpal.base;ctx.fillRect(bx0-2,ay-118,14,118);
     ctx.fillStyle=bdpal.light;ctx.fillRect(bx0-2,ay-118,5,118);ctx.fillRect(bx0+7,ay-118,5,118);
     if(bdm!=="wood"){ctx.fillStyle="rgba(16,20,28,.8)";
       for(const ry2 of[-112,-88,-64,-40,-16]){ctx.beginPath();ctx.arc(bx0+1,ay+ry2,1.4,0,7);ctx.arc(bx0+10,ay+ry2,1.4,0,7);ctx.fill();}}
     ctx.strokeStyle="rgba(46,26,12,.8)";ctx.lineWidth=1.5;
     ctx.beginPath();ctx.moveTo(bx0+3,ay-118);ctx.lineTo(bx0+3,ay);ctx.moveTo(bx0+8,ay-118);ctx.lineTo(bx0+8,ay);ctx.stroke();
     ctx.fillStyle=bdpal.brace;ctx.fillRect(bx0-2,ay-108,14,8);ctx.fillRect(bx0-2,ay-26,14,8);
     if(dfr<=.5){ctx.strokeStyle=bdpal.crack;ctx.lineWidth=1.7;ctx.beginPath();
       ctx.moveTo(bx0+2,ay-100);ctx.lineTo(bx0+8,ay-82);ctx.lineTo(bx0+3,ay-64);ctx.stroke();
       ctx.fillStyle="rgba(20,12,6,.55)";ctx.beginPath();
       ctx.ellipse(bx0+6,ay-72,3.6,11,.3,0,7);ctx.fill();}
     if(dfr<=.25){ctx.strokeStyle=bdpal.crack;ctx.beginPath();ctx.moveTo(bx0+11,ay-92);ctx.lineTo(bx0+4,ay-70);ctx.lineTo(bx0+10,ay-44);ctx.lineTo(bx0+3,ay-24);ctx.stroke();
       ctx.fillStyle="#050308";ctx.beginPath();
       ctx.moveTo(bx0+2,ay-66);ctx.lineTo(bx0+10,ay-60);ctx.lineTo(bx0+8,ay-48);
       ctx.lineTo(bx0+11,ay-40);ctx.lineTo(bx0+3,ay-38);ctx.lineTo(bx0+1,ay-52);
       ctx.closePath();ctx.fill();}
     ctx.strokeStyle=bdpal.edge;ctx.lineWidth=1.8;ctx.strokeRect(bx0-2,ay-118,14,118);
     ctx.strokeStyle="#9aa3b5";ctx.lineWidth=2.4;
     for(let i=0;i<S.build.door;i++){ctx.beginPath();ctx.moveTo(bx0-6,ay-104+i*20);ctx.lineTo(bx0+16,ay-88+i*20);ctx.stroke();}
     ctx.fillStyle="#c9a86a";ctx.beginPath();ctx.arc(bx0+5,ay-58,3,0,7);ctx.fill();
     /* no door health bar in the background — crack/dent/hole only */}}}
  ctx.textAlign="left";}}
 {const ay=ritualY(),ax=CIRCLE.x,pu=.6+Math.sin(timeNow*3.2)*.4;if(onScreenX(ax-140,280)&&ay>drawVisTop-60&&ay-200<drawVisBot){
  const _al=baseItem("temple","altar","🕯️ Sacrificing altar",
   {x:q.x+q.w*3/4-118,y:ay-138,w:236,h:140});
  const _alc=itemCenter(_al);rotSave(_alc.x,_alc.y,_al,0,_al.dy); /* CIRCLE.x already carries the sideways move */
  glow(ax,ay-70,120,"rgba(255,120,80,.85)",.30+pu*.16);
  jay71Sprite("furniture-altar",ax-70,ay-118,140,106);
  ctx.fillStyle="#3a3f52";rr(ax-104,ay-118,20,118,4);ctx.fill();rr(ax+84,ay-118,20,118,4);ctx.fill();
  ctx.fillStyle="#232839";rr(ax-118,ay-12,236,12,4);ctx.fill();
  ctx.strokeStyle="rgba(255,170,90,.95)";ctx.lineWidth=2.6;
  ctx.beginPath();ctx.ellipse(ax,ay-6,86,16,0,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(255,84,112,.8)";ctx.lineWidth=1.8;
  ctx.beginPath();ctx.ellipse(ax,ay-6,64,12,0,0,7);ctx.stroke();
  ctx.beginPath();
  for(let i=0;i<=5;i++){const a1=-Math.PI/2+i*4*Math.PI/5;
    const px=ax+Math.cos(a1)*64,py=ay-6+Math.sin(a1)*12;
    if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
  ctx.stroke();
  ctx.fillStyle="rgba(150,16,32,.55)";ctx.beginPath();ctx.ellipse(ax,ay-6,40,5.4,0,0,7);ctx.fill();
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;
    const cx2=ax+Math.cos(a)*86,cy2=ay-6+Math.sin(a)*16;
    ctx.fillStyle="#e8dcc8";ctx.fillRect(cx2-2.4,cy2-11,4.8,11);
    ctx.fillStyle="#ffb703";ctx.beginPath();
    ctx.ellipse(cx2,cy2-14.5,2.6,4.4+Math.sin(timeNow*9+i*2.3)*1.1,0,0,7);ctx.fill();
    glow(cx2,cy2-15,17,"rgba(255,183,3,.95)",.7);}
  ctx.save();ctx.translate(ax,ay-84+Math.sin(timeNow*1.8)*4);ctx.scale(1+pu*.13,1+pu*.13);
  ctx.fillStyle="#ff3b47";
  ctx.beginPath();ctx.moveTo(0,13);ctx.bezierCurveTo(-18,-2,-11,-16,0,-7);ctx.bezierCurveTo(11,-16,18,-2,0,13);ctx.fill();ctx.restore();
  ctx.fillStyle="#ffd9a8";ctx.font="800 10.5px system-ui";
  roomNameText("🕯️ SACRIFICING ALTAR",ax,ay-124);ctx.textAlign="left";ctx.restore();}}
}
function drawStaticScene(F){
 const W=F.W,H=F.H,scale=F.scale,viewW=F.viewW,viewH=F.viewH;
 const dark=F.dark,wxNow=F.wxNow,snapPx=F.snapPx,camXs=F.camXs,camYs=F.camYs;
 drawVisTop=camY-44;drawVisBot=camY+viewH+44;
 drawVisLeft=camX-64;drawVisRight=camX+viewW+64;
 ctx.setTransform(1,0,0,1,0,0);
 const isDay=S.phase!=="night";const skyCols=skyColors();
 const skyKey=H+"|"+skyCols[0]+"|"+skyCols[1];
 if(skyGradCache.key!==skyKey){const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,skyCols[0]);g.addColorStop(1,skyCols[1]);skyGradCache={key:skyKey,g};}
 ctx.fillStyle=skyGradCache.g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.scale(scale,scale);
 ctx.save();ctx.translate(-snapPx(camX*.15),-snapPx(camY*.12));
 const skyY0=camY*.12;
 if(dark>.02){ctx.fillStyle="rgba(255,255,255,.75)";
 for(let i=0;i<(perfLite?26:70);i++){const sx=camX*.15+((i*173)%Math.max(600,viewW)),sy=skyY0+((i*97)%Math.max(160,viewH*.55));ctx.globalAlpha=dark*(.35+((i*37)%60)/100);ctx.fillRect(sx,sy,2,2);}
 ctx.globalAlpha=clamp(dark*1.25,0,1);
 const moonX=camX*.15+viewW-150,moonY=skyY0+74;
 ctx.fillStyle="#f4f1de";ctx.beginPath();ctx.arc(moonX,moonY,34,0,7);ctx.fill();
 ctx.fillStyle=skyCols[0];ctx.beginPath();ctx.arc(moonX-16,moonY-10,30,0,7);ctx.fill();
 ctx.globalAlpha=1;}
 if(isDay){const sp2=clamp((S.clock-6)/16,0,1);
   const sunX=camX*.15+110+sp2*Math.max(300,viewW-260);
   const sunY=skyY0+176-Math.sin(sp2*Math.PI)*112;
   ctx.globalAlpha=clamp((S.clock-6)/.4,0,1)*clamp((22-S.clock)/.45,0,1);
   const sunMul=seasonNow().sunMul*(globalEventNow()&&(globalEventNow().key==="drought"||globalEventNow().key==="heatwave")?1.25:1);
    glow(sunX,sunY,(86+40*dark)*sunMul,"rgba(255,183,71,.9)",.55);
   ctx.fillStyle=mixHex("#ffd94d","#ff7b3d",dark);
   ctx.beginPath();ctx.arc(sunX,sunY,(24+11*dark)*sunMul,0,7);ctx.fill();ctx.globalAlpha=1;}
 {const wx=wxNow,drift=REDUCED?0:timeNow*(wx.kind==="windy"?46:15);
  if(["cloudy","rain","storm","snow"].includes(wx.kind)){
   ctx.fillStyle=mixHex("#f5f8fc","#26304a",dark);ctx.globalAlpha=.9;
   for(let i=0;i<(perfLite?4:6);i++){const cx2=camX*.15+(((i*263+drift)%(viewW+340))-170),cy2=skyY0+38+(i%3)*34;
    ctx.beginPath();ctx.ellipse(cx2,cy2,72,19,0,0,7);ctx.ellipse(cx2+44,cy2+5,52,15,0,0,7);
    ctx.ellipse(cx2-46,cy2+6,48,14,0,0,7);ctx.fill();}}
  ctx.globalAlpha=1;
  if(wx.kind==="rain"||wx.kind==="storm"){
   ctx.strokeStyle="rgba(174,216,255,.55)";ctx.lineWidth=1.6;ctx.beginPath();
   const fall=REDUCED?0:(timeNow*430)%viewH;
   for(let i=0;i<(perfLite?36:90);i++){const rx=camX*.15+((i*149)%Math.max(600,viewW)),ry=skyY0+((i*211+fall)%Math.max(300,viewH));
    ctx.moveTo(rx,ry);ctx.lineTo(rx-7,ry+20);}
   ctx.stroke();
   if(wx.kind==="storm"&&!REDUCED&&Math.sin(timeNow*1.7)>0.985){
    ctx.fillStyle="rgba(220,232,255,.30)";ctx.fillRect(camX*.15-40,skyY0-30,viewW+80,viewH+60);}}
  if(wx.kind==="snow"){ctx.fillStyle="rgba(255,255,255,.9)";
   const fallS=REDUCED?0:(timeNow*60)%viewH;
   for(let i=0;i<(perfLite?30:70);i++){const sx2=camX*.15+((i*149)%Math.max(600,viewW))+Math.sin(timeNow+i)*8,sy2=skyY0+((i*211+fallS)%Math.max(300,viewH));
    ctx.beginPath();ctx.arc(sx2,sy2,2.2,0,7);ctx.fill();}}
  if(wx.kind==="fog"){
   ctx.fillStyle="rgba(220,228,240,.20)";
   for(let i=0;i<4;i++){const fy=skyY0+120+i*86+((REDUCED?0:Math.sin(timeNow*.3+i)*8));
    ctx.beginPath();ctx.ellipse(camX*.15+viewW/2,fy,viewW*.62,24,0,0,7);ctx.fill();}}
  if(wx.kind==="windy"){
   ctx.strokeStyle="rgba(255,255,255,.4)";ctx.lineWidth=2;ctx.beginPath();
   for(let i=0;i<7;i++){const wy2=skyY0+52+i*36,wx2=camX*.15+(((i*311+drift*2.4)%(viewW+260))-130);
    ctx.moveTo(wx2,wy2);ctx.quadraticCurveTo(wx2+42,wy2-9,wx2+88,wy2);}
   ctx.stroke();}}
 ctx.restore();
 ctx.save();ctx.translate(-snapPx(camX*.34),-camYs);drawCity(viewW,dark);ctx.restore();
 ctx.translate(-camXs,-camYs);
 {const seasG=seasonNow(),evG=globalEventNow();
  poly([[-80,546],[2410,546],[2530,720],[-200,720]],mixHex((evG&&evG.ground)||seasG.ground,"#101623",dark*.85));
  if(seasG.key==="winter"){ctx.fillStyle="rgba(240,246,255,"+(.75-.4*dark)+")";ctx.fillRect(-80,543,2490,5);}}
 ctx.strokeStyle=isDay?"rgba(0,0,0,.18)":"rgba(255,255,255,.05)";ctx.lineWidth=2;ctx.beginPath();
 for(let x=-80;x<=2410;x+=160){ctx.moveTo(x,546);ctx.lineTo(x+(x-880)*.22,720);}
 for(const gy of[584,632,692]){ctx.moveTo(-160,gy);ctx.lineTo(2490,gy);}
 ctx.stroke();
 ctx.fillStyle="#1a2030";ctx.fillRect(-80,512,2490,34);
 ctx.fillStyle="rgba(255,255,255,.14)";ctx.fillRect(-80,512,2490,3);
 ctx.fillStyle="#e8dcc8";for(let x=10;x<2600;x+=64){if(x+34<drawVisLeft||x>drawVisRight)continue;ctx.fillRect(x,527,34,4);}
 ctx.fillStyle="rgba(0,0,0,.35)";ctx.fillRect(-80,543,2490,4);
 if(onScreenX(-10,200)&&drawVisBot>110){
 ctx.fillStyle="#2a2f3d";ctx.fillRect(84,338,12,182);ctx.fillRect(48,338,84,8);
 const flick=(S.phase==="night"&&!REDUCED&&Math.sin(timeNow*17.3)>.965)?.25:1;
 const signFull=motelFull(),signTourOpen=tourOpenNow(),signClosed=vacancyClosed();
 ctx.save();ctx.globalAlpha=flick;
 ctx.fillStyle="#14060a";rr(8,128,164,214,14);ctx.fill();
 ctx.strokeStyle="#ff5470";ctx.lineWidth=3.4;rr(8,128,164,214,14);ctx.stroke();
 ctx.strokeStyle="rgba(255,200,87,.55)";ctx.lineWidth=1.6;rr(15,135,150,200,10);ctx.stroke();
 ctx.textAlign="center";ctx.font="900 36px Georgia";ctx.fillStyle="#ff7080";
 ctx.shadowColor="#ff3b47";ctx.shadowBlur=perfLite?0:18;ctx.fillText("HELL",90,172);
 ctx.font="900 29px Georgia";ctx.fillStyle="#3ee6c4";ctx.shadowColor="#3ee6c4";ctx.fillText("MOTEL",90,204);
 ctx.shadowBlur=0;ctx.fillStyle=signTourOpen?"rgba(20,83,45,.85)":"rgba(40,16,24,.85)";rr(22,214,136,62,8);ctx.fill();
 ctx.strokeStyle=signTourOpen?"#3ee6c4":"#7a4a55";ctx.lineWidth=2;rr(22,214,136,62,8);ctx.stroke();
 ctx.font="900 19px system-ui";ctx.fillStyle=signTourOpen?"#3ee6c4":"#ff8fa3";
 ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=perfLite?0:signTourOpen?12:4;
 ctx.fillText(signTourOpen?"🎟️ OPEN":"🎟️ CLOSED",90,237);
 ctx.font="800 11.5px system-ui";ctx.fillStyle="#fff";ctx.shadowBlur=perfLite?0:6;
 ctx.fillText("HAUNTED MOTEL TOUR",90,254);
 const signPrice=fmt$(tourTicketPrice(false))+" ADULT · "+fmt$(tourTicketPrice(true))+" KIDS";
 ctx.font="800 "+Math.max(6.5,Math.min(11,132/(signPrice.length*.6)))+"px system-ui";ctx.fillStyle="#ffc857";
 ctx.fillText(signPrice,90,269);
 ctx.shadowBlur=0;ctx.fillStyle=signClosed?"rgba(30,26,40,.92)":signFull?"rgba(90,10,20,.9)":"rgba(8,60,52,.9)";rr(22,284,136,46,8);ctx.fill();
 ctx.strokeStyle=signClosed?"#6a7288":signFull?"#ff3b47":"#3ee6c4";ctx.lineWidth=2.4;rr(22,284,136,46,8);ctx.stroke();
 ctx.font="900 "+(signClosed||signFull?"17px":"20px")+" system-ui";
 ctx.fillStyle=signClosed?"#a9b0c2":signFull?"#ff5c6c":"#3ee6c4";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=perfLite?0:signClosed?4:14;
 if(true&&!signClosed&&!signFull){ctx.shadowBlur=0;
   jayDraw("prop-neon-vacancy",90,340,96,false);}
 else ctx.fillText(signClosed?"🔒 CLOSED":signFull?"🚫 NO VACANCY":"✅ VACANCY",90,306);
 ctx.font="700 9.5px system-ui";ctx.fillStyle="#e8e3d5";ctx.shadowBlur=perfLite?0:4;
 ctx.fillText(signClosed?(S.phase==="night"?"CLOSED UP FOR NIGHT":"LEFTOVER GUESTS ONLY"):signFull?"ALL ROOMS FULL":freeBeds()+" BED"+(freeBeds()===1?"":"S")+" FREE",90,322);
 ctx.restore();ctx.textAlign="left";}
 if(onScreenX(2580,180)&&drawVisBot>270){ctx.strokeStyle="#17121f";ctx.lineCap="round";
 ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(2666,540);ctx.quadraticCurveTo(2658,430,2668,340);ctx.stroke();
 ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(2664,420);ctx.quadraticCurveTo(2626,380,2602,392);
 ctx.moveTo(2666,392);ctx.quadraticCurveTo(2702,352,2726,364);ctx.moveTo(2668,352);ctx.quadraticCurveTo(2648,316,2626,308);ctx.stroke();
 ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(2626,308);ctx.lineTo(2608,286);ctx.moveTo(2726,364);ctx.lineTo(2742,340);ctx.stroke();
 if(S.phase==="night"){ctx.fillStyle="#ffc857";ctx.beginPath();ctx.arc(2656,404,2.4,0,7);ctx.arc(2664,404,2.4,0,7);ctx.fill();}}
 const topY=towerTopY(),shellY=topY-22;
 ctx.fillStyle="rgba(0,0,0,.4)";ctx.beginPath();ctx.ellipse(1440,696,1165,22,0,0,7);ctx.fill();
 poly([[232,shellY],[2380,shellY],[2410,shellY-22],[262,shellY-22]],mixHex("#39466a","#2c3550",dark));
 poly([[2380,shellY],[2410,shellY-22],[2410,666],[2380,690]],"#141a2a");
 ctx.fillStyle="rgba(255,214,140,.16)";
 for(let f=0;f<=maxFloor();f++){const wy=FLOOR_Y[f]-120;if(wy<drawVisTop||wy>drawVisBot)continue;ctx.fillRect(2389,wy,11,30);}
 ctx.strokeStyle="rgba(255,255,255,.10)";ctx.lineWidth=2;ctx.beginPath();
 ctx.moveTo(2380,shellY);ctx.lineTo(2410,shellY-22);ctx.lineTo(262,shellY-22);ctx.stroke();
 ctx.fillStyle="#232a3d";rr(232,shellY,2148,690-shellY,10);ctx.fill();
 {const extHi=backStairsTopFloor(),extTop=FLOOR_Y[extHi]-190;
 poly([[2370,extTop],[2560,extTop],[2590,extTop-22],[2400,extTop-22]],mixHex("#39466a","#2c3550",dark));
 poly([[2560,extTop],[2590,extTop-22],[2590,666],[2560,690]],"#141a2a");
 ctx.fillStyle="rgba(255,214,140,.16)";
 for(let ef=0;ef<=extHi;ef++){const wy=FLOOR_Y[ef]-120;if(wy<drawVisTop||wy>drawVisBot)continue;ctx.fillRect(2569,wy,11,30);}
 ctx.fillStyle="#232a3d";ctx.fillRect(2370,extTop,190,690-extTop);
 ctx.fillStyle="#171d2e";ctx.fillRect(2370,extTop,190,14);}
 ctx.fillStyle="#171d2e";ctx.fillRect(1800,518,760,172);
 ctx.fillStyle="#cfc6ea";ctx.font="800 12px system-ui";ctx.textAlign="center";
 roomNameText("✦ HELL MOTEL ✦",2275,560);ctx.textAlign="left";
 ctx.strokeStyle="rgba(255,255,255,.07)";ctx.lineWidth=2;
 for(let vy=586;vy<680;vy+=24){ctx.beginPath();ctx.moveTo(1818,vy);ctx.lineTo(2542,vy);ctx.stroke();}
 if(!facadeGrad){facadeGrad=ctx.createLinearGradient(232,0,2380,0);
  facadeGrad.addColorStop(0,"rgba(255,230,190,.07)");facadeGrad.addColorStop(.55,"rgba(0,0,0,0)");
  facadeGrad.addColorStop(1,"rgba(0,0,0,.22)");}
 ctx.fillStyle=facadeGrad;rr(232,shellY,2148,690-shellY,10);ctx.fill();
 poly([[232,664],[2380,664],[2380,690],[232,690]],"rgba(0,0,0,.28)");
 ctx.fillStyle="#171d2e";ctx.fillRect(232,shellY,2148,16);
 if(onScreenX(226,60))drawEndGlassFacade(dark);
 const roofY=shellY-8;
 ctx.fillStyle="#2c3449";ctx.fillRect(226,roofY,2160,12);
 ctx.strokeStyle="#3a4566";ctx.lineWidth=5;ctx.beginPath();
 ctx.moveTo(1668,roofY);ctx.lineTo(1682,roofY-48);ctx.moveTo(1736,roofY);ctx.lineTo(1722,roofY-48);ctx.moveTo(1674,roofY-24);ctx.lineTo(1730,roofY-24);ctx.stroke();
 ctx.fillStyle="#3d2c33";rr(1658,roofY-94,88,50,8);ctx.fill();
 ctx.fillStyle="#57262e";ctx.beginPath();ctx.moveTo(1652,roofY-92);ctx.lineTo(1702,roofY-116);ctx.lineTo(1752,roofY-92);ctx.closePath();ctx.fill();
 ctx.fillStyle="rgba(255,217,222,.75)";ctx.font="900 17px Georgia";ctx.textAlign="center";roomNameText("HELL",1702,roofY-62);ctx.textAlign="left";
 ctx.strokeStyle="#4a546e";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(262,roofY);ctx.lineTo(262,roofY-68);
 ctx.moveTo(240,roofY-48);ctx.lineTo(284,roofY-48);ctx.moveTo(246,roofY-30);ctx.lineTo(278,roofY-30);ctx.stroke();
 if(S.phase==="night"){ctx.fillStyle=Math.sin(timeNow*3)>0?"#ff3b47":"#5e1220";
   ctx.beginPath();ctx.arc(262,roofY-72,4,0,7);ctx.fill();}
 if(maxFloor()>=2){ctx.fillStyle="rgba(255,217,222,.9)";ctx.font="900 15px Georgia";ctx.textAlign="center";
   ctx.fillText("🏙️ "+S.rooms.length+" / "+MAX_ROOMS+" ROOMS",378,roofY-14);  ctx.textAlign="left";}
 for(let f=0;f<=maxFloor();f++){const sy=FLOOR_Y[f]+10;if(sy<drawVisTop||sy>drawVisBot)continue;
   const sw=f<=backStairsTopFloor()?2328:2148;
   ctx.fillStyle="rgba(0,0,0,.35)";ctx.fillRect(232,sy+12,sw,7);
   ctx.fillStyle="#1a2134";ctx.fillRect(232,sy,sw,12);
   ctx.fillStyle="#4a5a85";ctx.fillRect(232,sy,sw,3);
   ctx.fillStyle="rgba(255,255,255,.10)";
   for(let rx=252;rx<232+sw-20;rx+=46){if(rx<drawVisLeft||rx>drawVisRight)continue;ctx.beginPath();ctx.arc(rx,sy+6,1.8,0,7);ctx.fill();}}
 /* 🧱 Corey: rooms grew taller so everything fits — the band of
    building between floors is a slim 12-deep slab now, right
    across the motel. Stairs and the elevator shaft cross it. */
 for(let f=0;f<=maxFloor();f++){
   const by=FLOOR_Y[f]-180,bx=f===0?1230:232,bw=(f<=backStairsTopFloor()?2560:2380)-bx;
   if(by+12<drawVisTop||by>drawVisBot)continue;
   ctx.fillStyle="#1a2134";ctx.fillRect(bx,by,bw,12);
   ctx.fillStyle="#4a5a85";ctx.fillRect(bx,by,bw,3);
   ctx.fillStyle="rgba(255,255,255,.10)";ctx.fillRect(bx,by+3,bw,1.6);
   ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillRect(bx,by+9,bw,3);
   ctx.fillStyle="rgba(255,255,255,.12)";
   for(let rx=bx+20;rx<bx+bw-12;rx+=46){if(rx<drawVisLeft||rx>drawVisRight)continue;
     ctx.beginPath();ctx.arc(rx,by+6,2,0,7);ctx.fill();}}
 for(let bx2=380;bx2<2630;bx2+=150){if(bx2+40<drawVisLeft||bx2-40>drawVisRight||drawVisBot<490)continue;ctx.fillStyle="#16281e";
   ctx.beginPath();ctx.arc(bx2,516,17,0,7);ctx.arc(bx2+20,519,13,0,7);ctx.arc(bx2-19,520,12,0,7);ctx.fill();
   ctx.fillStyle="rgba(62,230,196,.14)";ctx.beginPath();ctx.arc(bx2-6,508,7,0,7);ctx.fill();}
 drawMainFloor();
 drawElevatorBack();
 if(drawVisBot>520&&onScreenX(230,2330)){
  const depth=basementDepth();
  for(let row=0;row<depth;row++){const y=BASE_TOP+row*190,grow=row===0?12:30,yt=y-grow;
   if(y+148<drawVisTop||yt>drawVisBot)continue;
   ctx.fillStyle="#191423";ctx.fillRect(240,yt,2320,148+grow);
   ctx.fillStyle="#241a30";ctx.fillRect(240,y+106,2320,42);
   ctx.strokeStyle="rgba(0,0,0,.45)";ctx.lineWidth=1.6;ctx.beginPath();
   for(let gx2=240;gx2<=2560;gx2+=145){ctx.moveTo(gx2,y+106);ctx.lineTo(gx2,y+148);}
   ctx.moveTo(240,y+127);ctx.lineTo(2560,y+127);ctx.stroke();
   ctx.strokeStyle="rgba(255,214,160,.12)";ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(258,y+106);ctx.lineTo(2542,y+106);ctx.stroke();
   /* empty square grid — clearance for moving/upgrading */
   ctx.strokeStyle=(basementMoveId||basementDrag)?"rgba(62,230,196,.4)":"rgba(255,255,255,.07)";
   ctx.lineWidth=1.4;ctx.setLineDash([4,6]);ctx.beginPath();
   for(let col=0;col<=BASE_COLS;col++){const gx=BASE_GX+col*BASE_SQ;
    ctx.moveTo(gx,yt+4);ctx.lineTo(gx,y+144);}
   ctx.stroke();ctx.setLineDash([]);
   /* stairs column serving every basement level */
   ctx.fillStyle="#14101f";ctx.fillRect(300,yt,170,148+grow);
   ctx.fillStyle="#0d2b26";rr(316,y+8,138,19,8);ctx.fill();
   ctx.strokeStyle="#3ee6c4";ctx.lineWidth=1.6;rr(316,y+8,138,19,8);ctx.stroke();
   ctx.fillStyle="#b8fff2";ctx.font="800 10.5px system-ui";ctx.textAlign="center";
   roomNameText(row===0?"STAIRS ↑ WAITING AREA":"STAIRS ↕ LEVEL "+(row+1),385,y+21);ctx.textAlign="left";
   ctx.strokeStyle="#574b7a";ctx.lineWidth=5;ctx.lineCap="round";ctx.beginPath();
   ctx.moveTo(STAIR_BOT_X,y+138);ctx.lineTo(STAIR_TOP_X,y+36);ctx.stroke();
   ctx.fillStyle="#4a3b2a";
   for(let i=0;i<8;i++){const sx2=STAIR_BOT_X+8+i*8.4,sy2=y+128-i*12;ctx.fillRect(sx2-15,sy2,34,6);}
   ctx.strokeStyle="#8a6a3a";ctx.lineWidth=3.4;ctx.beginPath();
   ctx.moveTo(STAIR_BOT_X-4,y+102);ctx.lineTo(STAIR_TOP_X-4,y+2);ctx.stroke();
   ctx.fillStyle="#c9a86a";ctx.fillRect(STAIR_TOP_X-29,y,58,7);}
  drawBasementSpaces();
  drawFreezerRoom();
  drawWorkersChillRoom();
  drawStorageRoom();
  drawMorgueBlock();
  drawTableBlock();
  drawDecoyBlock();
  drawSecurityRoom();
  drawTempleBedroom();
 }
 for(const r of S.rooms){const q=roomRect(r);
   if(q.y+q.h<drawVisTop||q.y>drawVisBot||q.x+q.w<drawVisLeft||q.x>drawVisRight)continue;
   gridReset(r); /* fresh hidden squares for this room's furniture */
   const crossesElev=roomCrossesElevator(r);
   if(crossesElev){ctx.save();ctx.beginPath();ctx.rect(q.x-6,q.y-6,q.w+12,q.h+12);
     ctx.rect(1230,q.y-6,190,q.h+12);ctx.clip("evenodd");}
   const showInfo=!!(S.sel&&S.sel.kind==="room"&&S.sel.id===r.id);
   if(!r.repaired){ctx.fillStyle="#141824";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);
     oniInk(5.5);ctx.strokeRect(q.x+3,q.y+3,q.w-6,q.h-6);
     roomDepthBack(q,false,false,false,"boarded");drawOfficeRoomShell(q,"boarded");
     /* 🏚️ boarded = dark unlit shell, not a furnished room behind
        planks: heavy blue-grey veil kills the cosy composite,
        two slim boards + a build pill say "tap to build" */
     ctx.fillStyle="rgba(10,12,26,.42)";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);
     ctx.fillStyle="rgba(70,90,140,.16)";ctx.fillRect(q.x+3,q.y+3,q.w-6,44);
     /* front-facing: three horizontal boards, no plank-X */
     for(const by of[q.y+56,q.y+92,q.y+128]){
      ctx.fillStyle="rgba(122,90,58,.92)";rr(q.x+14,by-8,q.w-28,16,3);ctx.fill();
      ctx.strokeStyle="rgba(20,12,6,.8)";ctx.lineWidth=2;rr(q.x+14,by-8,q.w-28,16,3);ctx.stroke();
      ctx.fillStyle="rgba(255,220,170,.18)";ctx.fillRect(q.x+14,by-8,q.w-28,4);
      ctx.fillStyle="#2b1c10";
      for(const nx of[q.x+28,q.x+q.w-28]){ctx.beginPath();ctx.arc(nx,by,3.2,0,7);ctx.fill();}}
     ctx.fillStyle="rgba(10,8,20,.85)";rr(q.x+6,q.y+6,44,17,5);ctx.fill();
     ctx.strokeStyle="rgba(201,168,106,.8)";ctx.lineWidth=1.2;rr(q.x+6,q.y+6,44,17,5);ctx.stroke();
     ctx.fillStyle="#ffe9a8";ctx.font="900 10px system-ui";ctx.textAlign="center";
     roomNameText(r.num,q.x+28,q.y+18.5);
     ctx.fillStyle="rgba(16,18,34,.88)";rr(q.x+q.w/2-58,q.y+q.h-46,116,24,12);ctx.fill();
     ctx.strokeStyle="rgba(255,200,87,.75)";ctx.lineWidth=1.6;
     rr(q.x+q.w/2-58,q.y+q.h-46,116,24,12);ctx.stroke();
     ctx.fillStyle="#ffe9a8";ctx.font="900 11.5px system-ui";
     ctx.fillText("🏚️ TAP TO BUILD",q.x+q.w/2,q.y+q.h-30);ctx.textAlign="left";
     if(crossesElev)ctx.restore();continue;}
   const dollWalls=r.kind==="dollhouse";
   const spiderWalls=r.kind==="crawl";
   const robotWalls=r.kind==="lair";
   const kingWalls=isKingRoom(r);
   const wall=kingWalls?"#f8f3e7":robotWalls?"#ffffff":dollWalls?"#fff8fa":spiderWalls?"#0b0b14":["#3a2f4a","#43304a","#4a2f42","#50304a","#5a2a44","#66263f"][clamp(S.build.wallpaper,0,5)];
   ctx.fillStyle=wall;ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);
   ctx.save();ctx.beginPath();ctx.rect(q.x+3,q.y+3,q.w-6,q.h-6);ctx.clip();
   /* 🔷 Jay's platform IS the room (Corey) — full strength, not a
      shadow ghosted over the classic walls. Every room, all of them.
      🏢 Office style (Corey): a single room keeps its original
      platform exactly as it was; once a second room joins it, the
      joined room takes the office image itself ("room-lobby", the
      same scene the office is drawn with) as ONE wide scene stretched
      across the whole joined room in the same dimensions as the
      office — one draw across the full width, never a repeated
      platform per square — every joined room, whatever kind it is;
      each room's own furniture, walls and tints still draw over it.
      The office room
      itself is NOT in this loop — it is drawn separately in
      drawMainFloor and is not touched by this at all. */
   /* 🏢📐 every room is the office room now: the office
      shell (cream/purple walls, one seam, brown straight-
      grid floor, red skirting + rug) at the office
      dimensions, whatever kind of room it is and however
      many squares are joined — one shell across the whole
      joined room. The room's own furniture and decor draw
      over it below. */
   const hybridRoom=true;
   if(hybridRoom){}
   else if(kingWalls){
     if(perfLite<2)for(let by=q.y+3,row=0;by<q.y+q.h-3;by+=38,row++){
       for(let bx=q.x+3-((row%2)*52);bx<q.x+q.w-3;bx+=104){
         ctx.fillStyle=row%2?"rgba(255,255,255,.34)":"rgba(232,222,200,.28)";
         ctx.fillRect(bx+1.5,by+1.5,101,35);
         ctx.fillStyle="rgba(255,255,255,.5)";ctx.fillRect(bx+1.5,by+1.5,101,3);
         ctx.fillStyle="rgba(190,175,150,.28)";ctx.fillRect(bx+1.5,by+33.5,101,3);}
       ctx.fillStyle="rgba(178,164,140,.42)";ctx.fillRect(q.x+3,by,q.w-6,1.8);}
     const sheen=ctx.createLinearGradient(q.x,q.y,q.x+q.w,q.y+q.h);
     sheen.addColorStop(0,"rgba(255,255,255,.20)");sheen.addColorStop(.45,"rgba(246,231,255,.10)");
     sheen.addColorStop(.72,"rgba(255,244,214,.14)");sheen.addColorStop(1,"rgba(255,255,255,0)");
     ctx.fillStyle=sheen;ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);}
   else if(dollWalls){
     for(let sx=q.x+3,i2=0;sx<q.x+q.w-3;sx+=18,i2++){
       if(i2%2){ctx.fillStyle="#f6a5bb";ctx.fillRect(sx,q.y+3,18,q.h-6);}
       ctx.fillStyle="rgba(201,24,74,.16)";ctx.fillRect(sx,q.y+3,1.6,q.h-6);}}
   else if(spiderWalls){
     if(perfLite<2)for(let sx=q.x+26;sx<q.x+q.w-6;sx+=46){ctx.fillStyle="rgba(190,200,230,.05)";
       ctx.fillRect(sx,q.y+3,2,q.h-6);}}
   else{
   if(perfLite<2)for(let sx=q.x+9;sx<q.x+q.w-6;sx+=24){ctx.fillStyle=robotWalls?"rgba(120,120,150,.10)":"rgba(255,255,255,.055)";
     ctx.fillRect(sx,q.y+3,10,q.h-6);}
   if(perfLite<2){ctx.fillStyle=robotWalls?"rgba(190,150,180,.22)":"rgba(255,217,222,.13)";
   /* 🟩 straight squares on the wallpaper — no diamond squares */
   for(let dy=q.y+22;dy<q.y+q.h-52;dy+=30)for(let dx=q.x+21;dx<q.x+q.w-10;dx+=24){
     const cy2=dy+((dx/24|0)%2)*15;ctx.fillRect(dx-4.3,cy2-4.3,8.6,8.6);}}}
   if(!hybridRoom){ctx.fillStyle=kingWalls?"rgba(253,250,242,.96)":robotWalls?"rgba(243,243,249,.97)":dollWalls?"rgba(249,211,220,.92)":spiderWalls?"rgba(18,18,30,.92)":"rgba(24,16,30,.55)";ctx.fillRect(q.x+3,q.y+q.h-52,q.w-6,40);}
   if(!hybridRoom){ctx.fillStyle=kingWalls?"#c9a86a":robotWalls?"rgba(165,165,190,.60)":dollWalls?"#fff8fa":spiderWalls?"rgba(190,200,230,.28)":"rgba(255,217,222,.2)";ctx.fillRect(q.x+3,q.y+q.h-54,q.w-6,3);}
   ctx.strokeStyle=kingWalls?"rgba(178,164,140,.55)":robotWalls?"rgba(120,120,150,.40)":dollWalls?"rgba(201,24,74,.35)":spiderWalls?"rgba(190,200,230,.18)":"rgba(0,0,0,.35)";ctx.lineWidth=2;
   if(!hybridRoom&&perfLite<2)for(let px=q.x+16;px<q.x+q.w-12;px+=30)ctx.strokeRect(px,q.y+q.h-47,22,30);
   ctx.restore();
   if(!hybridRoom){
    ctx.save();ctx.beginPath();ctx.rect(q.x+3,q.y+3,q.w-6,q.h-6);ctx.clip();
    ctx.strokeStyle=kingWalls?"rgba(178,164,140,.16)":robotWalls?"rgba(90,90,120,.13)":dollWalls?"rgba(201,24,74,.13)":"rgba(255,255,255,.07)";ctx.lineWidth=1.6;
    if(perfLite<2){ctx.beginPath();
    for(let tx=q.x+3;tx<q.x+q.w-3;tx+=47.5){ctx.moveTo(tx,q.y+3);ctx.lineTo(tx,q.y+q.h-3);}
    for(let ty=q.y+3;ty<q.y+q.h-3;ty+=44.5){ctx.moveTo(q.x+3,ty);ctx.lineTo(q.x+q.w-3,ty);}
    ctx.stroke();}
    const sd=hashStr("peel|"+r.id+"|"+r.kind);
    if(perfLite<2&&!dollWalls&&!spiderWalls&&!robotWalls&&!kingWalls)for(let i=0;i<3;i++){
     const px=q.x+24+((sd>>(i*7))%Math.max(40,q.w-70)),py=q.y+26+((sd>>(i*5+3))%74);
     ctx.fillStyle="rgba(214,196,168,.5)";ctx.beginPath();
     ctx.moveTo(px,py);ctx.quadraticCurveTo(px+17,py+4,px+15,py+19);
     ctx.quadraticCurveTo(px+7,py+13,px+2,py+21);ctx.quadraticCurveTo(px-3,py+9,px,py);
     ctx.closePath();ctx.fill();oniInk(1.8);ctx.stroke();
     ctx.fillStyle="rgba(120,96,74,.55)";ctx.beginPath();
     ctx.ellipse(px+7,py+10,5.4,7.4,.4,0,7);ctx.fill();}
    if(perfLite<2&&!robotWalls&&ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].monster){
     ctx.fillStyle="rgba(62,230,196,.34)";
     for(let i=0;i<4;i++){const dx=q.x+30+((sd>>(i*6))%Math.max(40,q.w-60));
      const dl=16+((sd>>(i*4+2))%30);
      ctx.beginPath();ctx.moveTo(dx-4,q.y+3);ctx.lineTo(dx+4,q.y+3);
      ctx.quadraticCurveTo(dx+3,q.y+3+dl,dx,q.y+9+dl);
      ctx.quadraticCurveTo(dx-3,q.y+3+dl,dx-4,q.y+3);ctx.closePath();ctx.fill();}
     ctx.beginPath();ctx.ellipse(q.x+q.w*.72,q.y+q.h-17,26,5,0,0,7);ctx.fill();
     ctx.fillStyle="rgba(184,255,242,.5)";
     ctx.beginPath();ctx.ellipse(q.x+q.w*.72-7,q.y+q.h-18.6,8,1.8,0,0,7);ctx.fill();}
    ctx.restore();}
   if(!hybridRoom)roomDepthBack(q,false,robotWalls,kingWalls);
   /* 🏢📐 office room shell, straight, in every room */
   drawOfficeRoomShell(q,r.kind);
   /* 🎨 break the copy-paste: deterministic per-room light wash
      (warm/cool/rose by room id+floor) over the shared shell */
   {const vt=["rgba(255,190,110,.10)","rgba(140,180,255,.09)",
      "rgba(255,140,170,.08)","rgba(170,255,210,.06)"]
      [Math.abs((r.id||0)*7+(r.floor||0)*3)%4];
    ctx.fillStyle=vt;ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);}
   oniInk(5.5);ctx.strokeRect(q.x+3,q.y+3,q.w-6,q.h-6);
   if(robotWalls){
    const lvlCols=["#ff5f57","#ff9f43","#ffd76a","#7ed957","#4cc9f0","#b388ff"];
    for(let px=q.x+3,i2=0;px<q.x+q.w-3;px+=26,i2++){ctx.fillStyle=lvlCols[i2%lvlCols.length];
     ctx.fillRect(px,q.y+q.h-14,Math.min(26,q.x+q.w-3-px),11);}}
   else if(kingWalls){ctx.fillStyle="#fbf8f0";ctx.fillRect(q.x+3,q.y+q.h-14,q.w-6,11);}
   else{ctx.fillStyle="#7a1a2a";ctx.fillRect(q.x+3,q.y+q.h-14,q.w-6,11);
    ctx.fillStyle="rgba(255,217,222,.30)";ctx.fillRect(q.x+3,q.y+q.h-14,q.w-6,2);}
   ctx.strokeStyle=kingWalls?"rgba(178,164,140,.5)":"rgba(0,0,0,.4)";ctx.lineWidth=1.4;
   if(perfLite<2)for(let px=q.x+18;px<q.x+q.w-8;px+=26){ctx.beginPath();ctx.moveTo(px,q.y+q.h-14);ctx.lineTo(px,q.y+q.h-3);ctx.stroke();}
   if(kingWalls){
    const rx0=q.x+22,rx1=q.x+q.w-58,ry0=q.y+q.h-35,ry1=q.y+q.h-5;
    ctx.fillStyle="#4b1d6b";ctx.fillRect(rx0,ry0,rx1-rx0,ry1-ry0);
    ctx.fillStyle="#5d2a82";ctx.fillRect(rx0+8,ry0+3,rx1-rx0-16,ry1-ry0-6);
    ctx.strokeStyle="#c9a86a";ctx.lineWidth=2;
    ctx.strokeRect(rx0+4,ry0+1.6,rx1-rx0-8,ry1-ry0-3.2);
    ctx.fillStyle="rgba(255,233,168,.85)";ctx.font="10px system-ui";ctx.textAlign="center";
    if(perfLite<2)for(let gx=rx0+52;gx<rx1-34;gx+=52)ctx.fillText("✦",gx,ry1-9);
    ctx.textAlign="left";}
   /* 🔴 the straight red office rug from the pattern above is
      the rug in every room now — no ellipse rug over it */
   const sleepDark=roomSleepLightsOff(r);
   if(!hybridRoom&&r.kind!=="worship"&&r.kind!=="crawl"&&r.kind!=="lair"&&!(r.kind==="shop"&&q.w<300)){ctx.strokeStyle="#141824";ctx.lineWidth=2.4;ctx.beginPath();
   ctx.moveTo(q.x+95,q.y+3);ctx.lineTo(q.x+95,q.y+17);ctx.stroke();
   ctx.fillStyle="#2b2f3d";ctx.beginPath();ctx.moveTo(q.x+82,q.y+29);ctx.lineTo(q.x+108,q.y+29);
   ctx.lineTo(q.x+101,q.y+16);ctx.lineTo(q.x+89,q.y+16);ctx.closePath();ctx.fill();
   if(dark>.05&&!sleepDark){ctx.globalAlpha=dark;ctx.fillStyle="#ffe6a3";  ctx.beginPath();ctx.arc(q.x+95,q.y+30,4.4,0,7);ctx.fill();ctx.globalAlpha=1;
     glow(q.x+95,q.y+44,74,"rgba(255,214,140,.85)",.42*dark);}}
   if(r.kind==="dollhouse")drawDollRoomPicture(q,dark);
   else if(!hybridRoom&&r.kind!=="worship"&&r.kind!=="crawl"&&r.kind!=="shop"&&r.kind!=="lair"){
   ctx.save();ctx.translate(q.x+152,q.y+52);ctx.rotate(.045);
   ctx.fillStyle="#241a12";rr(-17,-22,34,44,3);ctx.fill();
   ctx.strokeStyle="#c9a86a";ctx.lineWidth=2.6;rr(-17,-22,34,44,3);ctx.stroke();
   ctx.fillStyle="#4a3a4a";ctx.fillRect(-13,-18,26,36);
   ctx.fillStyle="#1c1420";ctx.beginPath();ctx.arc(0,-6,7.4,0,7);ctx.fill();
   ctx.beginPath();ctx.ellipse(0,13,10,8,0,Math.PI,0);ctx.fill();
   if(dark>.1){ctx.globalAlpha=dark;ctx.fillStyle="#ff8fa3";
     ctx.beginPath();ctx.arc(-2.6,-7,1.3,0,7);ctx.arc(2.6,-7,1.3,0,7);ctx.fill();ctx.globalAlpha=1;}
   ctx.restore();}
   const lit=dark>.35&&!sleepDark;
   const winCol=mixHex(mixHex("#a8d2f0","#e88a5c",clamp(dark/.65,0,1)),"#1c2a4a",clamp((dark-.65)/.35,0,1));
   if(r.kind==="worship")drawGhostBoardedWindow(r,q.x+18,q.y+26,(r.id||0)*17+3,true);
   else if(!hybridRoom&&!(r.kind==="shop"&&r.repaired)) {
   ctx.fillStyle=winCol;ctx.fillRect(q.x+18,q.y+26,44,56);
   if(dark>.08){ctx.globalAlpha=dark;ctx.fillStyle="#f4f1de";ctx.beginPath();ctx.arc(q.x+50,q.y+40,6.4,0,7);ctx.fill();
     ctx.fillStyle=winCol;ctx.beginPath();ctx.arc(q.x+47,q.y+37,5.6,0,7);ctx.fill();
     ctx.fillStyle="rgba(255,255,255,.85)";ctx.fillRect(q.x+26,q.y+36,2,2);ctx.fillRect(q.x+34,q.y+58,2,2);ctx.fillRect(q.x+54,q.y+66,2,2);ctx.globalAlpha=1;}
   if(dark<.92){ctx.globalAlpha=1-dark;ctx.fillStyle="rgba(255,255,255,.9)";ctx.beginPath();
     ctx.ellipse(q.x+34,q.y+44,11,5.4,0,0,7);ctx.ellipse(q.x+46,q.y+40,9,4.6,0,0,7);ctx.fill();ctx.globalAlpha=1;}
   ctx.strokeStyle="#141824";ctx.lineWidth=3;ctx.strokeRect(q.x+18,q.y+26,44,56);
   ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q.x+40,q.y+26);ctx.lineTo(q.x+40,q.y+82);
   ctx.moveTo(q.x+18,q.y+54);ctx.lineTo(q.x+62,q.y+54);ctx.stroke();
   ctx.fillStyle=r.kind==="dollhouse"?"#e75480":r.kind==="crawl"?"#17172a":"#5e1220";
   for(const cx3 of[q.x+14,q.x+58]){ctx.beginPath();ctx.moveTo(cx3,q.y+22);
     ctx.quadraticCurveTo(cx3+5,q.y+54,cx3+2,q.y+86);ctx.lineTo(cx3+9,q.y+86);
     ctx.quadraticCurveTo(cx3+11,q.y+54,cx3+9,q.y+22);ctx.closePath();ctx.fill();}
   ctx.fillStyle="#c9a86a";ctx.fillRect(q.x+12,q.y+20,56,3.4);
   ctx.fillStyle="#3a2c20";ctx.fillRect(q.x+14,q.y+82,52,5);}
   if(r.kind==="coffin"){
     /* 🏢 office shell walls like every room — coffins,
        banners and portrait draw over it */
     const kingCx=vampireKingCenterX(r)-(roomSpan(r)===1?17:0),standCx=roomSpan(r)>=2?standingCoffinCenters(r)[1]:kingCx;
     ctx.fillStyle="rgba(94,18,32,.5)";ctx.beginPath();ctx.ellipse((kingCx+standCx)/2,backBase(q)-8,Math.abs(standCx-kingCx)/2+72,8,0,0,7);ctx.fill();
     {const c=roomItem(r,"kingCoffin","⚰️ King coffin",{x:kingCx-74,y:backBase(q)-114,w:136,h:124});
      itemSave(c);
      if(!jay71Sprite("furniture-coffin-bed",kingCx-68,backBase(q)-64,136,74))
       drawVampireCoffin(kingCx,backBase(q)+10,false,roomSpan(r)>=2);
      ctx.restore();}
     drawJoinedCoffinWall(r,q);
     drawVampireBanners(r,q);
     drawVampireCupboardPortrait(r,q);
     ctx.font="17px system-ui";if(showInfo)ctx.fillText("⚰️",kingCx-8,q.y+44);
     {const c=roomItem(r,"coffinCandle0","🕯️ Candle",{x:kingCx-(roomSpan(r)===1?72:93),y:backBase(q)-32,w:20,h:20});
      itemSave(c);
      ctx.fillText("🕯️",kingCx-(roomSpan(r)===1?64:85),backBase(q)-14);ctx.restore();}
     {const c=roomItem(r,"coffinCandle1","🕯️ Candle",{x:standCx+(roomSpan(r)===1?50:70),y:backBase(q)-32,w:20,h:20});
      itemSave(c);
      ctx.fillText("🕯️",standCx+(roomSpan(r)===1?58:78),backBase(q)-14);ctx.restore();}
   }else if(r.kind==="wailing"){
     const wcx=q.x+q.w/2;
     const _wmc=roomItem(r,"wailingMouth","😱 Wailing mouth",{x:wcx-54,y:q.y+44,w:108,h:108},{wall:true});
     itemSave(_wmc);
     ctx.strokeStyle="rgba(168,210,240,.8)";ctx.lineWidth=3;ctx.lineCap="round";
     for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(wcx,q.y+98,20+i*17,-.9,.9);ctx.stroke();
       ctx.beginPath();ctx.arc(wcx,q.y+98,20+i*17,Math.PI-.9,Math.PI+.9);ctx.stroke();}
     ctx.fillStyle="#141824";ctx.beginPath();ctx.ellipse(wcx,q.y+98,10,15,0,0,7);ctx.fill();
     ctx.restore();
     ctx.font="17px system-ui";if(showInfo)ctx.fillText("😱",q.x+84,q.y+44);
   }else if(r.kind==="dollhouse"){
     drawDollRoom(r,q,showInfo,dark);
   }else if(r.kind==="crawl"){
     drawSpiderRoom(r,q,showInfo,dark);
   }else if(r.kind==="lair"){
     const _bnc=roomItem(r,"bones","🦴 Bones",{x:q.x+22,y:backBase(q)-44,w:24,h:24});
     itemSave(_bnc);
     ctx.font="17px system-ui";ctx.fillText("🦴",q.x+30,backBase(q)-24);
     ctx.restore();
   }else if(r.kind==="kitchen"){
     drawTierKitchen(r,q,showInfo);
   }else if(r.kind==="shop"){
     drawShopRoom(r,q,showInfo);
   }else if(r.kind==="storage"){
     const shp=gridPlace(r,"storageShelves",0,0,Math.max(2,gridLayer(r).cols-2),3);
     const _ssc2=itemCenter(shp.claim);rotSave(_ssc2.x,_ssc2.y,shp.claim,shp.x-(q.x+16),shp.baseY-backBase(q));
     const cap=Math.max(1,lootStorageCap()),fill=clamp(lootStoredCount()/cap,0,1);
     for(let row=0;row<3;row++){const sy2=q.y+84+row*40;
       ctx.fillStyle="#4a3423";ctx.fillRect(q.x+16,sy2,q.w-84,6);
       const nBox=Math.round(fill*5)+ (row===2?1:0);
       for(let i=0;i<Math.min(5,nBox);i++){const bx2=q.x+20+i*((q.w-124)/5);
         ctx.fillStyle=i%2?"#a67c52":"#b98a5e";rr(bx2,sy2-30,30,30,2);ctx.fill();
         ctx.strokeStyle="rgba(90,60,30,.8)";ctx.lineWidth=1.6;rr(bx2,sy2-30,30,30,2);ctx.stroke();
         ctx.beginPath();ctx.moveTo(bx2,sy2-22);ctx.lineTo(bx2+30,sy2-22);
         ctx.moveTo(bx2+15,sy2-30);ctx.lineTo(bx2+15,sy2-22);ctx.stroke();}}
     const sIcons=Object.keys(S.lootStorage||{}).slice(0,4);
     ctx.font="16px system-ui";ctx.textAlign="center";
     sIcons.forEach((it,i)=>{ctx.fillText(it.split(" ")[0],q.x+40+i*30,q.y+58);});
     ctx.fillStyle="#ffe9a8";ctx.font="900 12px system-ui";
     roomNameText("📦 STORAGE "+lootStoredCount()+"/"+lootStorageCap(),q.x+q.w/2,q.y+32);ctx.textAlign="left";
     ctx.restore();
   }else if(r.kind==="trap"){
     const tw2=Math.min(q.w-96,94+70*(roomSpan(r)-1));
     const tcp=gridPlace(r,"trapCage",gridColOf(r,q.x+q.w/2-14-tw2/2),0,Math.round(tw2/GRID_CELL/.9),3);
     const tcx=tcp.cx,tx0=tcx-tw2/2;
     const _tcc=itemCenter(tcp.claim);rotSave(_tcc.x,_tcc.y,tcp.claim,0,0);
     if(!jay71Sprite("furniture-cage",tx0,tcp.baseY-112,tw2,98)){
      ctx.strokeStyle="#9aa3b5";ctx.lineWidth=3;
      for(let i=0;i<6;i++){const bx=tx0+6+i*(tw2-12)/5;ctx.beginPath();ctx.moveTo(bx,tcp.baseY-108);ctx.lineTo(bx,tcp.baseY-20);ctx.stroke();}
      ctx.strokeRect(tx0,tcp.baseY-112,tw2,96);}
     ctx.fillStyle="#e8dcc8";for(let i=0;i<5;i++){const bx=tx0+10+i*(tw2-36)/4;ctx.beginPath();ctx.moveTo(bx,tcp.baseY-14);ctx.lineTo(bx+8,tcp.baseY-38);ctx.lineTo(bx+16,tcp.baseY-14);ctx.fill();}
     ctx.restore();ctx.font="18px system-ui";if(showInfo)ctx.fillText("🪤",q.x+84,q.y+44);
   }else if(r.kind==="seance"){
     const srx=Math.min(q.w/2-51,44+34*(roomSpan(r)-1));
     const scp=gridPlace(r,"seanceTable",gridColOf(r,q.x+q.w/2-srx),1,Math.round(srx*2/GRID_CELL/.9),2);
     const scx=scp.cx;
     const _scc2=itemCenter(scp.claim);rotSave(_scc2.x,_scc2.y,scp.claim,0,0);
     if(!jay71Sprite("furniture-coffee-table",scx-srx,scp.baseY-64,srx*2,50)){
      ctx.fillStyle="#2b1b3d";ctx.beginPath();ctx.ellipse(scx,scp.baseY-44,srx,20,0,0,7);ctx.fill();}
     glow(scx,scp.baseY-72,44,"rgba(179,136,255,.9)",.65);
     ctx.fillStyle="#b388ff";
     ctx.beginPath();ctx.arc(scx,scp.baseY-72,15,0,7);ctx.fill();
     ctx.font="16px system-ui";ctx.fillText("🕯️",scx-srx-6,scp.baseY-30);ctx.fillText("🕯️",scx+srx-12,scp.baseY-30);ctx.restore();if(showInfo)ctx.fillText("🔮",q.x+84,q.y+44);
   }else if(r.kind==="worship"){
     ctx.fillStyle="rgba(43,16,48,.42)";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);
     const gbp=gridPlace(r,"ghostBed",0,0,4,3);
     const _gbc=itemCenter(gbp.claim);rotSave(_gbc.x,_gbc.y,gbp.claim,0,0);
     ctx.save();ctx.translate(gbp.cx+6,gbp.baseY-16);ctx.rotate(-.07);
     ctx.fillStyle="rgba(94,18,32,.5)";ctx.beginPath();ctx.ellipse(0,0,58,9,0,0,7);ctx.fill();
     ctx.strokeStyle="rgba(224,195,252,.35)";ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,0,48,6.5,0,0,7);ctx.stroke();
     ctx.fillStyle="rgba(140,40,60,.75)";ctx.beginPath();
     ctx.moveTo(38,4);ctx.lineTo(56,-2);ctx.lineTo(44,-9);ctx.closePath();ctx.fill();
     ctx.restore();
     ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(gbp.cx,gbp.baseY-13,50,6,0,0,7);ctx.fill();
     ctx.save();ctx.translate(gbp.cx,gbp.baseY-40);ctx.rotate(-.035);
     ctx.fillStyle="#3a2438";
     ctx.fillRect(-34,-38,7,24);ctx.fillRect(32,-38,7,24);
     ctx.fillStyle="#241722";ctx.fillRect(-37,-42,13,6);ctx.fillRect(29,-42,13,6);
     ctx.fillStyle="#3a2438";rr(-48,-15,12,50,5);ctx.fill();
     ctx.strokeStyle="#8a6a24";ctx.lineWidth=1.8;rr(-45,-11,6,40,3);ctx.stroke();
     ctx.fillStyle="rgba(255,200,87,.8)";
     for(let by=-4;by<26;by+=10){ctx.beginPath();ctx.arc(-42,by,1.8,0,7);ctx.fill();}
     ctx.fillStyle="#d8cdb4";rr(-36,-16,82,26,6);ctx.fill();
     ctx.strokeStyle="rgba(120,104,80,.85)";ctx.lineWidth=1.8;rr(-36,-16,82,26,6);ctx.stroke();
     ctx.strokeStyle="rgba(140,124,96,.55)";ctx.lineWidth=1.3;ctx.beginPath();
     for(let sx=-28;sx<42;sx+=10){ctx.moveTo(sx,-12);ctx.lineTo(sx+5,6);ctx.lineTo(sx+10,-12);}
     ctx.stroke();
     ctx.fillStyle="#5e1220";ctx.beginPath();
     ctx.moveTo(2,-16);ctx.lineTo(46,-16);ctx.lineTo(46,8);
     ctx.quadraticCurveTo(38,22,30,12);ctx.quadraticCurveTo(22,26,14,13);
     ctx.quadraticCurveTo(6,22,2,10);ctx.closePath();ctx.fill();
     ctx.fillStyle="rgba(255,255,255,.20)";ctx.fillRect(2,-16,44,6);
     ctx.strokeStyle="rgba(0,0,0,.30)";ctx.lineWidth=1.5;ctx.beginPath();
     ctx.moveTo(16,-10);ctx.lineTo(15,12);ctx.moveTo(30,-10);ctx.lineTo(30,10);ctx.stroke();
     ctx.restore();ctx.restore();
     {const c=roomItem(r,"ghostPillow","🛏️ Pillow",{x:q.x+19,y:backBase(q)-24,w:30,h:18});
      itemSave(c);}
     ctx.save();ctx.translate(q.x+34,backBase(q)-14);ctx.rotate(.32);
     ctx.fillStyle="#fff6e0";rr(-15,-8,30,16,6);ctx.fill();
     ctx.strokeStyle="rgba(160,140,110,.8)";ctx.lineWidth=1.6;rr(-15,-8,30,16,6);ctx.stroke();
     ctx.restore();ctx.restore();
     const paintFrame=(cx,cy,kind,tilt)=>{
       ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);
       ctx.fillStyle="rgba(0,0,0,.4)";rr(-14,-18,34,44,4);ctx.fill();
       ctx.fillStyle="#241a30";rr(-17,-22,34,44,4);ctx.fill();
       ctx.strokeStyle="#8a6a24";ctx.lineWidth=2.4;rr(-17,-22,34,44,4);ctx.stroke();
       ctx.save();ctx.beginPath();rr(-14.5,-19.5,29,39,3);ctx.clip();
       if(kind==="demon"){
         ctx.fillStyle="#a3131b";ctx.fillRect(-14.5,-19.5,29,39);
         ctx.fillStyle="rgba(255,42,42,.38)";ctx.beginPath();ctx.ellipse(0,-1,13,17,0,0,7);ctx.fill();
         ctx.fillStyle="#050505";
         ctx.beginPath();
         ctx.moveTo(-13,19.5);ctx.quadraticCurveTo(-9,11,0,11);
         ctx.quadraticCurveTo(9,11,13,19.5);ctx.closePath();ctx.fill();
         ctx.strokeStyle="rgba(255,70,70,.45)";ctx.lineWidth=1;
         ctx.beginPath();
         ctx.moveTo(-7.5,-5);ctx.quadraticCurveTo(-14,-9,-12.5,-16.5);
         ctx.quadraticCurveTo(-9,-10,-5,-7.5);ctx.closePath();ctx.fill();ctx.stroke();
         ctx.beginPath();
         ctx.moveTo(7.5,-5);ctx.quadraticCurveTo(14,-9,12.5,-16.5);
         ctx.quadraticCurveTo(9,-10,5,-7.5);ctx.closePath();ctx.fill();ctx.stroke();
         ctx.beginPath();
         ctx.moveTo(-8.5,-1);ctx.lineTo(-13.5,-4.5);ctx.lineTo(-10.5,4);ctx.closePath();
         ctx.moveTo(8.5,-1);ctx.lineTo(13.5,-4.5);ctx.lineTo(10.5,4);ctx.closePath();ctx.fill();
         ctx.beginPath();ctx.ellipse(0,.5,9.5,11,0,0,7);ctx.fill();
         ctx.beginPath();
         ctx.moveTo(-4.5,9);ctx.lineTo(0,14.5);ctx.lineTo(4.5,9);
         ctx.lineTo(2.5,7.5);ctx.lineTo(-2.5,7.5);ctx.closePath();ctx.fill();
         ctx.fillStyle="rgba(255,42,42,.35)";
         ctx.beginPath();ctx.arc(-3.8,0,3,0,7);ctx.arc(3.8,0,3,0,7);ctx.fill();
         ctx.fillStyle="#ff2a2a";
         ctx.beginPath();ctx.ellipse(-3.8,0,1.6,1.1,0,0,7);
         ctx.ellipse(3.8,0,1.6,1.1,0,0,7);ctx.fill();
         ctx.strokeStyle="#ff2a2a";ctx.lineWidth=1.3;ctx.lineCap="round";
         ctx.beginPath();ctx.arc(0,3.5,4.6,.35,Math.PI-.35);ctx.stroke();
         ctx.fillStyle="#f4ead2";
         ctx.beginPath();ctx.moveTo(-3.4,6.4);ctx.lineTo(-2,6.6);ctx.lineTo(-2.7,8.8);ctx.closePath();
         ctx.moveTo(2,6.6);ctx.lineTo(3.4,6.4);ctx.lineTo(2.7,8.8);ctx.closePath();ctx.fill();
       }else{
         ctx.fillStyle="#170f26";ctx.fillRect(-14.5,-19.5,29,39);
         ctx.fillStyle="rgba(179,136,255,.20)";ctx.beginPath();ctx.ellipse(0,-1,12,16,0,0,7);ctx.fill();
         ctx.fillStyle="rgba(232,220,200,.92)";ctx.beginPath();
         ctx.arc(0,-4,8.5,Math.PI,0);
         ctx.lineTo(8.5,14);
         ctx.quadraticCurveTo(5.5,10.5,3,14);
         ctx.quadraticCurveTo(.5,10.5,-2.5,14);
         ctx.quadraticCurveTo(-5.5,10.5,-8.5,14);
         ctx.closePath();ctx.fill();
         ctx.fillStyle="#241233";
         ctx.beginPath();ctx.arc(-3,-5,1.7,0,7);ctx.arc(3,-5,1.7,0,7);ctx.fill();
         ctx.beginPath();ctx.ellipse(0,1.5,2,2.7,0,0,7);ctx.fill();
       }
       ctx.restore();
       ctx.strokeStyle="#8a6a24";ctx.lineWidth=2.4;rr(-17,-22,34,44,4);ctx.stroke();
       ctx.restore();};
     const night=S.phase==="night";
     {const c=roomItem(r,"ghostPicture0","🖼️ Painting",{x:q.x+104,y:q.y+18,w:34,h:44},{wall:true});
      itemSave(c);
      paintFrame(q.x+121,q.y+40,night?"demon":"ghost",-.05);ctx.restore();}
     {const c=roomItem(r,"ghostPicture1","🖼️ Painting",{x:q.x+84,y:q.y+32,w:34,h:44},{wall:true});
      itemSave(c);
      paintFrame(q.x+101,q.y+54,night?"ghost":"demon",.07);ctx.restore();}
     if(roomSpan(r)===1){
     {const c=roomItem(r,"ghostCouch","🛋️ Flipped couch",{x:q.x+92,y:backBase(q)-72,w:46,h:64});
      itemSave(c);}
     ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(q.x+115,backBase(q)-12,28,5.5,0,0,7);ctx.fill();
     ctx.save();ctx.translate(q.x+115,backBase(q)-8);ctx.rotate(.03);ctx.scale(.82,1);
     ctx.fillStyle="#5d3675";rr(-27,-27,54,25,7);ctx.fill();
     ctx.strokeStyle="rgba(224,195,252,.4)";ctx.lineWidth=1.6;rr(-27,-27,54,25,7);ctx.stroke();
     ctx.fillStyle="#71479c";rr(-24,-24,22,19,5);ctx.fill();rr(2,-24,22,19,5);ctx.fill();
     ctx.fillStyle="rgba(255,255,255,.16)";ctx.fillRect(-24,-24,48,5);
     ctx.fillStyle="#2e1c3d";rr(-23,-42,46,17,5);ctx.fill();
     ctx.strokeStyle="rgba(160,130,190,.6)";ctx.lineWidth=1.4;rr(-23,-42,46,17,5);ctx.stroke();
     ctx.beginPath();ctx.moveTo(-19,-38);ctx.lineTo(19,-29);ctx.moveTo(19,-38);ctx.lineTo(-19,-29);ctx.stroke();
     ctx.fillStyle="#5d3675";rr(-31,-46,11,36,6);ctx.fill();rr(20,-46,11,36,6);ctx.fill();
     ctx.fillStyle="#6b4390";rr(-31,-46,11,9,5);ctx.fill();rr(20,-46,11,9,5);ctx.fill();
     ctx.fillStyle="#3a2438";ctx.fillRect(-19,-58,6,17);ctx.fillRect(13,-58,6,17);
     ctx.fillStyle="#241722";ctx.fillRect(-21,-62,10,5);ctx.fillRect(11,-62,10,5);
     ctx.restore();ctx.restore();
     {const c=roomItem(r,"ghostCushion0","🛋️ Cushion",{x:q.x+86,y:backBase(q)-22,w:28,h:16});
      itemSave(c);}
     ctx.save();ctx.translate(q.x+100,backBase(q)-13);ctx.rotate(-.22);
     ctx.fillStyle="#6b4390";rr(-14,-7,28,14,6);ctx.fill();
     ctx.strokeStyle="rgba(224,195,252,.5)";ctx.lineWidth=1.5;rr(-14,-7,28,14,6);ctx.stroke();
     ctx.fillStyle="rgba(255,255,255,.35)";ctx.beginPath();ctx.arc(0,0,2.2,0,7);ctx.fill();
     ctx.restore();ctx.restore();
     {const c=roomItem(r,"ghostCushion1","🛋️ Cushion",{x:q.x+112,y:backBase(q)-30,w:24,h:18});
      itemSave(c);}
     ctx.save();ctx.translate(q.x+124,backBase(q)-20);ctx.rotate(.5);
     ctx.fillStyle="#5d3675";rr(-12,-8,24,16,6);ctx.fill();
     ctx.strokeStyle="rgba(224,195,252,.45)";ctx.lineWidth=1.5;rr(-12,-8,24,16,6);ctx.stroke();
     ctx.restore();ctx.restore();
     if(S.phase==="night")glow(q.x+115,backBase(q)-52,44,"rgba(179,136,255,.7)",.30);}
     {const fg=ghostCandleGeom(r,q);
      if(roomSpan(r)===1){
        const _fgc=itemCenter(fg.claim);rotSave(_fgc.x,_fgc.y,fg.claim,0,0);
        drawGhostPentagon(fg.cx,fg.cy,fg.rx,fg.ry,.4,false);
        for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;
          const cx2=fg.cx+Math.cos(a)*fg.rx,cy2=fg.cy+Math.sin(a)*fg.ry*1.5,ch=10+((i*29)%7);
          ctx.fillStyle="#f6f1e3";ctx.fillRect(cx2-2.6,cy2-ch,5.2,ch);
          ctx.fillStyle="rgba(176,164,140,.75)";ctx.fillRect(cx2+1.1,cy2-ch,1.5,ch);
          ctx.fillStyle="#fffaf0";ctx.fillRect(cx2-2.6,cy2-ch,5.2,2.2);
          if(!staticCachePaint){ctx.fillStyle="#9333ea";ctx.beginPath();
          ctx.ellipse(cx2,cy2-ch-3.6,2.3,4,0,0,7);  ctx.fill();
          ctx.fillStyle="rgba(233,213,255,.95)";ctx.beginPath();
          ctx.ellipse(cx2,cy2-ch-2.7,1.1,2.1,0,0,7);ctx.fill();
          glow(cx2,cy2-ch-4,15,"rgba(168,85,247,.9)",.5);}}ctx.restore();}}
     {const c=roomItem(r,"fallenLamp","🛋️ Fallen lamp",{x:q.x+22,y:backBase(q)-28,w:84,h:22});
      itemSave(c);}
     ctx.fillStyle="rgba(205,232,255,.9)";
     for(const sh of[[24,-9,7],[38,-6,9],[52,-11,6],[64,-7,8],[45,-16,5],[30,-18,5]]){
       ctx.beginPath();ctx.moveTo(q.x+sh[0],backBase(q)+sh[1]);
       ctx.lineTo(q.x+sh[0]+sh[2],backBase(q)+sh[1]+2);
       ctx.lineTo(q.x+sh[0]+sh[2]*.4,backBase(q)+sh[1]-4);ctx.closePath();ctx.fill();}
     ctx.strokeStyle="#2b2f3d";ctx.lineWidth=3.4;ctx.lineCap="round";
     ctx.beginPath();ctx.moveTo(q.x+96,backBase(q)-10);ctx.lineTo(q.x+82,backBase(q)-16);ctx.stroke();
     ctx.fillStyle="#2b2f3d";ctx.beginPath();ctx.ellipse(q.x+98,backBase(q)-9,6,3,0,0,7);ctx.fill();
     ctx.fillStyle=lit?"#ffe6a3":"#6c757d";ctx.beginPath();
     ctx.moveTo(q.x+82,backBase(q)-24);ctx.lineTo(q.x+70,backBase(q)-20);
     ctx.lineTo(q.x+72,backBase(q)-8);ctx.lineTo(q.x+84,backBase(q)-10);ctx.closePath();ctx.fill();
     ctx.restore();
     ctx.font="15px system-ui";if(showInfo)ctx.fillText("👻",q.x+84,q.y+44);
   }else if(r.kind==="bunk"){
     drawBunkRoom(r,q);
   }else if(bedGeom(r)){
     if(r.kind==="guest"||r.kind==="luxury")drawGuestWardrobe(r,q,bedGeom(r));
     drawTierBed(r,q,bedGeom(r));
     if(r.kind==="guest"||r.kind==="luxury")drawGuestDoorTable(r,q);
   }else{
     if(r.kind==="guest"||r.kind==="luxury")drawGuestWardrobe(r,q,null);
     const sbp=singleBedPlace(r),sbx=sbp.x,sbw=sbp.w,sbb=sbp.baseY;
     const _sbc=itemCenter(sbp.claim);rotSave(_sbc.x,_sbc.y,sbp.claim,0,0);
     if(jay71Sprite("furniture-double-bed",q.x+50,sbb-64,98,64)){
      ctx.restore();
      if(r.kind==="guest"||r.kind==="luxury")drawGuestDoorTable(r,q);
     }else{
     ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(sbp.cx,sbb-16,sbw/2+4,6,0,0,7);ctx.fill();
     ctx.fillStyle=r.kind==="luxury"?"#6b4e16":"#4a3423";rr(sbx,sbb-86,14,64,5);ctx.fill();
     ctx.fillStyle=r.kind==="luxury"?"#8a6a24":"#5d4030";rr(sbx+3,sbb-82,8,40,4);ctx.fill();
     ctx.fillStyle="#e8e0cc";rr(sbx+12,sbb-56,sbw-12,26,6);ctx.fill();
     ctx.fillStyle="#fff6e0";rr(sbx+14,sbb-64,30,17,6);ctx.fill();
     ctx.strokeStyle="rgba(160,140,110,.7)";ctx.lineWidth=1.6;rr(sbx+14,sbb-64,30,17,6);ctx.stroke();
     if(r.kind==="luxury"){ctx.fillStyle="#fff6e0";rr(sbx+46,sbb-64,28,17,6);ctx.fill();
       ctx.strokeStyle="rgba(160,140,110,.7)";rr(sbx+46,sbb-64,28,17,6);ctx.stroke();}
     ctx.fillStyle=r.kind==="luxury"?"#c9184a":"#b56576";rr(sbx+sbw*.36,sbb-54,sbw*.64,28,6);ctx.fill();
     ctx.fillStyle="rgba(255,255,255,.28)";rr(sbx+sbw*.36,sbb-54,sbw*.64,8,4);ctx.fill();
     ctx.strokeStyle="rgba(0,0,0,.25)";ctx.lineWidth=1.6;
     for(let bx4=sbx+sbw*.36+12;bx4<sbx+sbw-4;bx4+=12){ctx.beginPath();ctx.moveTo(bx4,sbb-46);ctx.lineTo(bx4,sbb-28);ctx.stroke();}
     /* 3D depth: bed top running toward you + side face */
     poly([[sbx+12,sbb-56],[sbx+sbw,sbb-56],[sbx+sbw+10,sbb-41],[sbx+22,sbb-41]],
       r.kind==="luxury"?"rgba(224,49,98,.85)":"rgba(205,138,152,.85)");
     poly([[sbx+sbw,sbb-56],[sbx+sbw+10,sbb-41],[sbx+sbw+10,sbb-17],[sbx+sbw,sbb-30]],
       r.kind==="luxury"?"rgba(140,18,52,.9)":"rgba(140,84,98,.9)");
     ctx.fillStyle="#3a2c20";ctx.fillRect(sbx+12,sbb-28,6,12);ctx.fillRect(sbx+sbw-8,sbb-28,6,12);
     ctx.restore();
     if(r.kind==="guest"||r.kind==="luxury")drawGuestDoorTable(r,q);}
     if(r.kind==="luxury"){ctx.font="16px system-ui";if(showInfo)ctx.fillText("👑",q.x+84,q.y+44);
       ctx.fillStyle="rgba(255,200,87,.35)";ctx.fillRect(q.x+6,q.y+20,8,70);ctx.fillRect(q.x+q.w-14,q.y+20,8,70);}
   }
   if(roomSpan(r)>1){
     if(r.kind!=="coffin"&&!(r.kind==="shop"&&r.repaired)){
       for(let seg=1;seg<roomSpan(r);seg++){
         const sx=q.x+seg*190+(roomCrossesElevator(r)&&seg>=4-r.idx?190:0)+72;
         const loungeBg=bedGeom(r);
         if(loungeBg&&loungeBg.lounge&&sx+44>loungeBg.lounge.tvX-8&&sx<loungeBg.lounge.x1+8)continue;
         if(loungeBg&&loungeBg.king&&sx+44>loungeBg.x&&sx<loungeBg.x+loungeBg.w)continue;
         if(r.kind==="worship")drawGhostBoardedWindow(r,sx,q.y+26,(r.id||0)*17+seg*7+3,seg<roomSpan(r)-1);
         else{ctx.fillStyle=winCol;ctx.fillRect(sx,q.y+26,44,56);
         ctx.strokeStyle="#141824";ctx.lineWidth=3;ctx.strokeRect(sx,q.y+26,44,56);
         ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx+22,q.y+26);ctx.lineTo(sx+22,q.y+82);
         ctx.moveTo(sx,q.y+54);ctx.lineTo(sx+44,q.y+54);ctx.stroke();
         ctx.fillStyle=r.kind==="crawl"?"#17172a":"#5e1220";ctx.fillRect(sx-4,q.y+22,8,64);ctx.fillRect(sx+40,q.y+22,8,64);}}}
     if(r.kind==="worship"){
       const jgX0=crossesElev?1420:q.x+112,jgX1=q.x+q.w-44,jgW=Math.max(90,jgX1-jgX0);
       const jgFloor=backBase(q)-14;
       const _jg=ghostCandleGeom(r,q),jgCx=_jg.cx,jgCy=_jg.cy,jgRx=clamp(jgW*.19,30,66);
       const _jgc=itemCenter(_jg.claim);rotSave(_jgc.x,_jgc.y,_jg.claim,0,0);
       ctx.fillStyle="rgba(20,10,32,.55)";ctx.beginPath();ctx.ellipse(jgCx,jgCy,jgRx+9,11.5,0,0,7);ctx.fill();
       drawGhostPentagon(jgCx,jgCy,jgRx,9.5,.42,false);
       glow(jgCx,jgCy-18,jgRx+18,"rgba(168,85,247,.8)",.34);
       for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.35;
         const cx2=jgCx+Math.cos(a)*jgRx,cy2=jgCy+Math.sin(a)*9.5,ch=11+((i*37)%9);
         ctx.fillStyle="#f6f1e3";ctx.fillRect(cx2-2.6,cy2-ch,5.2,ch);
         ctx.fillStyle="rgba(176,164,140,.75)";ctx.fillRect(cx2+1.1,cy2-ch,1.5,ch);
         ctx.fillStyle="#fffaf0";ctx.fillRect(cx2-2.6,cy2-ch,5.2,2.4);
         if(!staticCachePaint){ctx.fillStyle="#9333ea";ctx.beginPath();
         ctx.ellipse(cx2,cy2-ch-3.6,2.3,4,0,0,7);  ctx.fill();
         ctx.fillStyle="rgba(233,213,255,.95)";ctx.beginPath();
         ctx.ellipse(cx2,cy2-ch-2.7,1.1,2.1,0,0,7);ctx.fill();
         glow(cx2,cy2-ch-4,15,"rgba(168,85,247,.9)",.55);}}
       ctx.fillStyle="rgba(246,241,227,.55)";ctx.beginPath();
       ctx.ellipse(jgCx,jgCy,jgRx*.34,3.6,0,0,7);ctx.fill();ctx.restore();
       const jgKw=clamp(jgW*.30,44,112),jgFw=clamp(jgKw*.30,16,30);
       const jgSeg=roomSpan(r)-1;
       const jgWinCx=q.x+jgSeg*190+(crossesElev&&jgSeg>=4-r.idx?190:0)+94;
       const jgKx=jgWinCx-(jgFw+3)-(jgKw-jgFw-3)/2,jgTop=jgFloor-46;
       {const wx=jgWinCx-22,wy=q.y+22,ww=44,wh=64;
        const sway2=0;
        ctx.fillStyle="#5e1220";ctx.beginPath();
        ctx.moveTo(wx-4,wy);ctx.lineTo(wx+8,wy);
        ctx.quadraticCurveTo(wx+4+sway2,wy+30,wx+sway2*.7,wy+56);
        ctx.lineTo(wx-5,wy+46);ctx.lineTo(wx-3,wy+32);
        ctx.lineTo(wx-6,wy+16);ctx.closePath();ctx.fill();
        ctx.beginPath();
        ctx.moveTo(wx+ww-7,wy);ctx.lineTo(wx+ww+4,wy);
        ctx.lineTo(wx+ww+3,wy+28);ctx.lineTo(wx+ww-2,wy+20);
        ctx.lineTo(wx+ww-4,wy+34);ctx.lineTo(wx+ww-8,wy+14);
        ctx.closePath();ctx.fill();
        ctx.strokeStyle="rgba(0,0,0,.35)";ctx.lineWidth=1.4;
        ctx.beginPath();ctx.moveTo(wx+2,wy+2);
        ctx.quadraticCurveTo(wx+1+sway2,wy+28,wx-1+sway2*.7,wy+50);ctx.stroke();
        ctx.fillStyle="#c9a86a";ctx.fillRect(wx-6,wy-2,ww+12,3.4);
        ctx.beginPath();ctx.arc(wx-7,wy-.4,3,0,7);ctx.arc(wx+ww+7,wy-.4,3,0,7);ctx.fill();
        ctx.save();ctx.translate(jgWinCx,wy+wh/2);ctx.rotate(-.62);
        ctx.fillStyle="rgba(0,0,0,.4)";rr(-37,-4,76,15,2);ctx.fill();
        ctx.fillStyle="#7a4a26";rr(-38,-8,76,15,2);ctx.fill();
        ctx.fillStyle="#8a5a30";rr(-38,-8,76,5,2);ctx.fill();
        ctx.strokeStyle="rgba(46,26,12,.7)";ctx.lineWidth=1.3;
        ctx.beginPath();ctx.moveTo(-34,-1);ctx.quadraticCurveTo(0,1.6,34,-1);
        ctx.moveTo(-34,3.6);ctx.quadraticCurveTo(0,5.4,34,3.6);ctx.stroke();
        ctx.strokeStyle="rgba(20,12,6,.55)";rr(-38,-8,76,15,2);ctx.stroke();
        ctx.fillStyle="#2b2f3d";
        for(const nx of[-32,32])for(const ny of[-3.5,3.5]){
          ctx.beginPath();ctx.arc(nx,ny,1.9,0,7);ctx.fill();}
        ctx.restore();
        const copyFrame=(cx,cy,kind,tilt)=>{
          ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);
          ctx.fillStyle="rgba(0,0,0,.45)";rr(-10,-13,24,31,3);ctx.fill();
          ctx.fillStyle="#241a30";rr(-12,-15,24,31,3);ctx.fill();
          ctx.strokeStyle="#8a6a24";ctx.lineWidth=2;rr(-12,-15,24,31,3);ctx.stroke();
          ctx.save();ctx.beginPath();rr(-10,-13,20,27,2);ctx.clip();
          if(kind==="demon"){
            ctx.fillStyle="#a3131b";ctx.fillRect(-10,-13,20,27);
            ctx.fillStyle="rgba(255,42,42,.4)";ctx.beginPath();ctx.ellipse(0,0,9,12,0,0,7);ctx.fill();
            ctx.fillStyle="#050505";
            ctx.beginPath();ctx.moveTo(-9,14);ctx.quadraticCurveTo(-6,7,0,7);
            ctx.quadraticCurveTo(6,7,9,14);ctx.closePath();ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-6,-4);ctx.quadraticCurveTo(-10,-13,-6,-13);ctx.quadraticCurveTo(-4,-8,-3,-5);ctx.closePath();
            ctx.moveTo(6,-4);ctx.quadraticCurveTo(10,-13,6,-13);ctx.quadraticCurveTo(4,-8,3,-5);ctx.closePath();ctx.fill();
            ctx.beginPath();ctx.ellipse(0,-1,6.4,7.6,0,0,7);ctx.fill();
            ctx.fillStyle="#ff2a2a";
            ctx.beginPath();ctx.arc(-2.6,-2.4,1.4,0,7);ctx.arc(2.6,-2.4,1.4,0,7);ctx.fill();
            ctx.strokeStyle="#ff2a2a";ctx.lineWidth=1.5;ctx.lineCap="round";
            ctx.beginPath();ctx.arc(0,1.6,3.4,.25,Math.PI-.25);ctx.stroke();
            ctx.fillStyle="#fff6e0";
            ctx.beginPath();ctx.moveTo(-2.8,3.4);ctx.lineTo(-1.6,3.5);ctx.lineTo(-2.2,5.6);ctx.closePath();
            ctx.moveTo(1.6,3.5);ctx.lineTo(2.8,3.4);ctx.lineTo(2.2,5.6);ctx.closePath();ctx.fill();
          }else{
            ctx.fillStyle="#170f26";ctx.fillRect(-10,-13,20,27);
            ctx.fillStyle="rgba(179,136,255,.22)";ctx.beginPath();ctx.ellipse(0,0,8.5,11,0,0,7);ctx.fill();
            ctx.fillStyle="rgba(232,220,200,.94)";ctx.beginPath();
            ctx.arc(0,-3,6,Math.PI,0);ctx.lineTo(6,10);
            ctx.quadraticCurveTo(4,7.4,2,10);ctx.quadraticCurveTo(0,7.4,-2,10);
            ctx.quadraticCurveTo(-4,7.4,-6,10);ctx.closePath();ctx.fill();
            ctx.fillStyle="#241233";
            ctx.beginPath();ctx.arc(-2.1,-3.6,1.2,0,7);ctx.arc(2.1,-3.6,1.2,0,7);ctx.fill();
            ctx.beginPath();ctx.ellipse(0,.8,1.4,1.9,0,0,7);ctx.fill();}
          ctx.restore();
          ctx.strokeStyle="#8a6a24";ctx.lineWidth=2;rr(-12,-15,24,31,3);ctx.stroke();
          ctx.restore();};
        const copyNight=S.phase==="night";
        {const c=roomItem(r,"ghostPictureCopy0","🖼️ Painting",{x:wx+ww-9,y:wy-2,w:24,h:31},{wall:true});
         itemSave(c);
         copyFrame(wx+ww+3,wy+13,copyNight?"demon":"ghost",-.06);ctx.restore();}
        {const c=roomItem(r,"ghostPictureCopy1","🖼️ Painting",{x:wx+ww-21,y:wy+9,w:24,h:31},{wall:true});
         itemSave(c);
         copyFrame(wx+ww-9,wy+24,copyNight?"ghost":"demon",.08);ctx.restore();}}
       {const c=roomItem(r,"ghostShelf","🫙 Kitchenette shelf",{x:jgKx,y:jgTop-54,w:jgKw,h:42},{wall:true});
        itemSave(c);}
       ctx.fillStyle="#4a3423";ctx.fillRect(jgKx+2,jgTop-36,jgKw-4,4.5);
       for(let i=0;i<3;i++){const jx=jgKx+7+i*Math.max(10,(jgKw-22)/2);
         ctx.fillStyle=["#b388ff","#e8dcc8","#ff8fa3"][i];rr(jx,jgTop-50,10,14,2.5);ctx.fill();
         ctx.fillStyle="#5d4030";ctx.fillRect(jx+1,jgTop-53,8,3.4);}
       ctx.strokeStyle="#9aa3b5";ctx.lineWidth=2;ctx.lineCap="round";
       for(const px3 of[jgKx+jgKw*.62,jgKx+jgKw*.84]){
         ctx.beginPath();ctx.moveTo(px3,jgTop-32);ctx.lineTo(px3,jgTop-24);ctx.stroke();
         ctx.fillStyle="#39424f";ctx.beginPath();ctx.arc(px3,jgTop-18,6.4,0,7);ctx.fill();
         ctx.strokeStyle="rgba(200,210,225,.6)";ctx.lineWidth=1.3;
         ctx.beginPath();ctx.arc(px3,jgTop-18,4.2,0,7);ctx.stroke();
         ctx.strokeStyle="#9aa3b5";ctx.lineWidth=2;}
       ctx.restore();
       {const c=roomItem(r,"ghostFridge","🧊 Kitchenette fridge",{x:jgKx,y:jgFloor-76,w:jgFw,h:76});
        itemSave(c);}
       ctx.fillStyle="#8d99b8";rr(jgKx,jgFloor-76,jgFw,76,4);ctx.fill();
       ctx.strokeStyle="rgba(20,24,40,.6)";ctx.lineWidth=1.6;rr(jgKx,jgFloor-76,jgFw,76,4);ctx.stroke();
       ctx.beginPath();ctx.moveTo(jgKx+2,jgFloor-52);ctx.lineTo(jgKx+jgFw-2,jgFloor-52);ctx.stroke();
       ctx.strokeStyle="#e8ecf4";ctx.lineWidth=2.4;ctx.beginPath();
       ctx.moveTo(jgKx+jgFw-5,jgFloor-48);ctx.lineTo(jgKx+jgFw-5,jgFloor-36);ctx.stroke();
       ctx.fillStyle="#fff6e0";ctx.fillRect(jgKx+4,jgFloor-70,9,11);
       ctx.fillStyle="#ff5470";ctx.beginPath();ctx.arc(jgKx+8.5,jgFloor-71,1.9,0,7);ctx.fill();
       ctx.restore();
       {const c=roomItem(r,"ghostCounter","🍳 Kitchenette counter",{x:jgKx+jgFw+1,y:jgTop-24,w:jgKw-jgFw,h:70});
        itemSave(c);}
       ctx.fillStyle="#3d2b4a";rr(jgKx+jgFw+3,jgTop,jgKw-jgFw-3,46,3);ctx.fill();
       ctx.strokeStyle="rgba(224,195,252,.35)";ctx.lineWidth=1.4;
       const jgCabW=(jgKw-jgFw-3)/2;
       ctx.strokeRect(jgKx+jgFw+6,jgTop+6,jgCabW-6,34);
       ctx.strokeRect(jgKx+jgFw+3+jgCabW+3,jgTop+6,jgCabW-6,34);
       ctx.fillStyle="#ffc857";
       ctx.beginPath();ctx.arc(jgKx+jgFw+jgCabW-2,jgTop+22,1.9,0,7);
       ctx.arc(jgKx+jgFw+jgCabW+8,jgTop+22,1.9,0,7);ctx.fill();
       ctx.fillStyle="#6b4a2f";rr(jgKx+jgFw+1,jgTop-5,jgKw-jgFw+1,7,3);ctx.fill();
       const jgStoveX=jgKx+jgFw+4+jgCabW/2;
       ctx.fillStyle="#141824";ctx.beginPath();ctx.ellipse(jgStoveX,jgTop-5,10,3,0,0,7);ctx.fill();
       ctx.strokeStyle="rgba(255,120,80,.8)";ctx.lineWidth=1.4;
       ctx.beginPath();ctx.ellipse(jgStoveX,jgTop-5,6,1.9,0,0,7);ctx.stroke();
       ctx.fillStyle="#c7cedb";ctx.beginPath();
       ctx.moveTo(jgStoveX-7,jgTop-6);ctx.quadraticCurveTo(jgStoveX-8,jgTop-18,jgStoveX,jgTop-19);
       ctx.quadraticCurveTo(jgStoveX+8,jgTop-18,jgStoveX+7,jgTop-6);ctx.closePath();ctx.fill();
       ctx.strokeStyle="#8d99b8";ctx.lineWidth=2.2;ctx.beginPath();
       ctx.arc(jgStoveX,jgTop-19,5,Math.PI,0);ctx.stroke();
       ctx.beginPath();ctx.moveTo(jgStoveX+6,jgTop-14);ctx.lineTo(jgStoveX+11,jgTop-19);ctx.stroke();
       if(!REDUCED){ctx.fillStyle="rgba(220,232,245,.5)";
         const st=(timeNow*.7)%1;
         ctx.beginPath();ctx.ellipse(jgStoveX+12+Math.sin(timeNow*3)*2,jgTop-24-st*12,3.4+st*3,2.4+st*2,0,0,7);ctx.fill();}
       const jgSinkX=jgKx+jgFw+3+jgCabW+jgCabW/2;
       ctx.fillStyle="#9fc6e8";ctx.beginPath();ctx.ellipse(jgSinkX,jgTop-4,11,3.2,0,0,7);ctx.fill();
       ctx.strokeStyle="#c7cedb";ctx.lineWidth=2.6;ctx.lineCap="round";ctx.beginPath();
       ctx.moveTo(jgSinkX+8,jgTop-5);ctx.lineTo(jgSinkX+8,jgTop-17);
       ctx.quadraticCurveTo(jgSinkX+8,jgTop-22,jgSinkX+1,jgTop-21);ctx.stroke();
       ctx.fillStyle="#b56576";ctx.fillRect(jgKx+jgKw-9,jgTop+2,7,17);
       ctx.fillStyle="rgba(255,255,255,.55)";ctx.fillRect(jgKx+jgKw-9,jgTop+6,7,2.4);
       glow(jgKx+jgKw/2,jgTop-16,42,"rgba(255,214,140,.7)",.26);
       ctx.restore();
      }}
   if(r.kind==="lair")drawRobotStage(r,q,showInfo);
   if(r.kind!=="guest"&&r.kind!=="luxury")if(r.kind!=="guest"&&r.kind!=="luxury")drawVentGrille(q.x+16,q.y+12,r.floor,r);
   if(roomSpan(r)>1&&ROOM_KINDS[r.kind].bookable)
     for(let seg=1;seg<roomSpan(r);seg++)
       drawVentGrille(q.x+seg*190+(crossesElev&&seg>=4-r.idx?190:0)+16,q.y+12,r.floor,r);
   if(r.trap&&showInfo){ctx.font="15px system-ui";ctx.fillText(TRAP_TYPES[r.trap].icon,q.x+q.w-52,q.y+96);}
   roomDecor(r).forEach((did,i)=>{const dx3=q.x+16+i*27;
     const c=roomItem(r,"decor:"+did,DECOR_TYPES[did].icon+" "+(DECOR_TYPES[did].label||did),
       {x:dx3-3,y:q.y+34,w:24,h:24},{wall:true});
     itemSave(c);
     if(showInfo){ctx.fillStyle="rgba(8,10,18,.62)";rr(dx3-3,q.y+34,24,24,7);ctx.fill();
     ctx.strokeStyle="rgba(255,200,87,.55)";ctx.lineWidth=1.2;rr(dx3-3,q.y+34,24,24,7);ctx.stroke();}
     const decorSpr={candles:"prop-candle",portrait:"furniture-ghost-picture",
       mirror:"furniture-vanity-mirror",bedding:"prop-towel-stack",
       roses:"furniture-potted-plant",tv:"furniture-tv-stand",
       plant:"furniture-monster-plant"}[did];
     if(!decorSpr||!jay71Sprite(decorSpr,dx3-3,q.y+32,24,26)){
      ctx.font="16px system-ui";ctx.fillText(DECOR_TYPES[did].icon,dx3,q.y+52);}
     ctx.restore();});
   if(r.kind!=="dollhouse"&&r.kind!=="worship"&&r.kind!=="crawl"&&r.kind!=="shop"&&r.kind!=="lair"&&r.kind!=="guest"&&r.kind!=="luxury"&&vampireCupboardPortraitSeg(r)<0){
   const _rlc=roomItem(r,"roomLamp","🛋️ Floor lamp",{x:q.x+60,y:backBase(q)-94,w:24,h:42});
   itemSave(_rlc);
   if(jay71Sprite("furniture-floor-lamp",q.x+58,backBase(q)-96,28,84)){
    ctx.restore();}
   else{
   ctx.fillStyle="#2b2f3d";ctx.fillRect(q.x+70,backBase(q)-78,4,26);
   ctx.fillStyle=lit?"#ffe6a3":"#6c757d";ctx.beginPath();ctx.moveTo(q.x+60,backBase(q)-78);ctx.lineTo(q.x+84,backBase(q)-78);ctx.lineTo(q.x+78,backBase(q)-94);ctx.lineTo(q.x+66,backBase(q)-94);ctx.closePath();ctx.fill();
   ctx.restore();}}
   roomDepthShade(q,lit,r.kind==="worship",sleepDark&&dark>.35);
    {const dm=roomDoorMat(r);
    /* 🪦 Corey: every wooden door is the coffin door from the
       picture — dark wood, gold bat/cross/key, red glow under
       it, number plate on top. Upgraded doors keep the shape
       in their own material. */
    const dBot=q.y+q.h-10,dOpen=roomDoorOpen(r),dFrac=roomDoorFrac(r); /* door zone: right 44wu, h118 */
    if(jay71On()){
     const dName=dOpen&&!roomDoorBroken(r)?"prop-door-open"
      :(ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].monster)?"prop-door-haunted"
      :"prop-door-closed";
     if(dm!=="wood"||!jay71Sprite(dName,q.x+q.w-47,dBot-118,44,118,false,true))
      picCoffinDoor(q.x+q.w-25,dBot,44,118,r.num,dm,dOpen&&!roomDoorBroken(r));
    }else{
     ctx.fillStyle="#5d3a20";ctx.fillRect(q.x+q.w-40,dBot-92,30,92);
     ctx.strokeStyle="#2e1a0e";ctx.lineWidth=2.4;
     ctx.strokeRect(q.x+q.w-40,dBot-92,30,92);
     ctx.fillStyle="#e8c15a";ctx.beginPath();
     ctx.arc(q.x+q.w-17,dBot-46,3,0,7);ctx.fill();}
    if(!roomDoorBroken(r)&&dFrac<=.5){
     ctx.strokeStyle="rgba(14,8,4,.9)";ctx.lineWidth=1.8;ctx.lineCap="round";
     ctx.beginPath();ctx.moveTo(q.x+q.w-34,dBot-78);
     ctx.lineTo(q.x+q.w-26,dBot-56);ctx.lineTo(q.x+q.w-33,dBot-38);
     ctx.lineTo(q.x+q.w-25,dBot-16);ctx.stroke();ctx.lineCap="butt";}
    if(!roomDoorBroken(r)&&dFrac<=.25){
     ctx.fillStyle="#050308";ctx.beginPath();
     ctx.ellipse(q.x+q.w-28,dBot-48,6,11,.3,0,7);ctx.fill();
     ctx.strokeStyle="rgba(20,12,6,.9)";ctx.lineWidth=1.6;ctx.stroke();}}
   ctx.fillStyle="#c9a86a";rr(q.x+q.w-32,q.y+q.h-104,20,9,3);ctx.fill();
   ctx.fillStyle="#241a12";ctx.font="900 8px system-ui";ctx.textAlign="center";
   roomNameText(r.num,q.x+q.w-22,q.y+q.h-97);ctx.textAlign="left";
   /* Room name back at the top of the room, like the shop/storage/
      basement signs. Shop + storage already have their name sign;
      kitchen + robot room signs sit at the top, so their name plaque
      hangs just under them. */
   if(r.kind!=="shop"&&r.kind!=="storage"&&r.kind!=="kitchen"&&r.kind!=="lair"){
    const kd=ROOM_KINDS[r.kind]||ROOM_KINDS.guest;
    /* a8: short pill (icon+number for bedrooms) so labels never clip */
    const nm=(r.kind==="guest"||r.kind==="luxury"||r.kind==="bunk")
      ?kd.icon+" "+r.num:kd.icon+" "+kd.label+" "+r.num;
    const wing=roomMainWing(r);
    const ny=q.y+(r.kind==="kitchen"?48:r.kind==="lair"?40:26);
    ctx.font="900 10.5px system-ui";
    const nw=Math.min(wing.w-14,ctx.measureText(nm).width+16);
    const nx=wing.x+6;
    ctx.fillStyle="rgba(10,8,20,.82)";rr(nx,ny,nw,16,5);ctx.fill();
    ctx.strokeStyle="rgba(201,168,106,.8)";ctx.lineWidth=1.2;rr(nx,ny,nw,16,5);ctx.stroke();
    ctx.fillStyle="#ffe9a8";ctx.textAlign="left";
    ctx.save();ctx.beginPath();ctx.rect(nx+4,ny,nw-8,16);ctx.clip();
    roomNameText(nm,nx+8,ny+12);ctx.restore();ctx.textAlign="left";}
   if(lit)glow(q.x+q.w-21,q.y+q.h-108,30,"rgba(255,214,140,.85)",.5);
   if(r.kind==="worship"){
     const fanG=ghostFanGeom(r,q),
       fanCx=fanG.cx,fanCy=fanG.cy,fanR=fanG.R,fanSpin=fanG.spin,
       fanLight=ghostFanLight(r),fanOn=fanLight.on,
       fanRGB=fanLight.red?"255,45,45":"255,205,45";
     ctx.save();ctx.beginPath();ctx.rect(q.x+3,q.y+3,q.w-6,q.h-6);ctx.clip();
     const coneA=(fanOn&&!staticCachePaint)?.10+.12*dark:0,cone=ctx.createLinearGradient(0,fanCy,0,q.y+q.h);
     cone.addColorStop(0,"rgba("+fanRGB+","+coneA+")");
     cone.addColorStop(1,"rgba("+fanRGB+","+(coneA*.18)+")");
     if(fanOn&&!staticCachePaint){ctx.fillStyle="rgba("+fanRGB+","+(.06+.06*dark)+")";
       ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);}
     ctx.fillStyle=cone;ctx.beginPath();
     ctx.moveTo(fanCx-15,fanCy+10);ctx.lineTo(fanCx+15,fanCy+10);
     ctx.lineTo(fanCx+fanR+16,q.y+q.h-6);ctx.lineTo(fanCx-fanR-16,q.y+q.h-6);
     ctx.closePath();ctx.fill();
     ctx.restore();
     if(fanOn&&!staticCachePaint)glow(fanCx,fanCy+12,80,"rgba("+fanRGB+",.85)",.40*(.45+.55*dark));
     rotSave(fanCx,fanCy,fanG.claim,0,0);
     ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();
     ctx.ellipse(fanCx,q.y+7,fanR*.72,4.5,0,0,7);ctx.fill();
     ctx.fillStyle="rgba(190,170,220,.10)";ctx.beginPath();
     ctx.ellipse(fanCx,fanCy,fanR,fanR*.24,0,0,7);ctx.fill();
     const fanBlade=(i)=>{const a=fanSpin+i*Math.PI/2,
         bx=fanCx+Math.cos(a)*fanR*.58,by=fanCy+Math.sin(a)*fanR*.14;
       ctx.save();ctx.translate(bx,by);
       ctx.rotate(Math.atan2(Math.sin(a)*.24,Math.cos(a)));
       ctx.fillStyle="#4a2f5e";ctx.beginPath();
       ctx.ellipse(0,0,fanR*.44,6.5+3*Math.abs(Math.sin(a)),0,0,7);ctx.fill();
       ctx.strokeStyle="rgba(224,195,252,.45)";ctx.lineWidth=1.3;ctx.stroke();
       ctx.fillStyle="rgba("+fanRGB+",.28)";ctx.beginPath();
       ctx.ellipse(0,-2,fanR*.36,2.2,0,0,7);ctx.fill();
       ctx.restore();};
     if(!staticCachePaint)for(let i=0;i<4;i++)if(Math.sin(fanSpin+i*Math.PI/2)<0)fanBlade(i);
     ctx.strokeStyle="#141824";ctx.lineWidth=3.4;ctx.lineCap="round";
     ctx.beginPath();ctx.moveTo(fanCx,q.y+3);ctx.lineTo(fanCx,fanCy-4);ctx.stroke();
     ctx.fillStyle="#2b2f3d";ctx.beginPath();
     ctx.moveTo(fanCx-11,q.y+11);ctx.lineTo(fanCx+11,q.y+11);
     ctx.lineTo(fanCx+6,q.y+3);ctx.lineTo(fanCx-6,q.y+3);ctx.closePath();ctx.fill();
     ctx.strokeStyle="rgba(201,168,106,.8)";ctx.lineWidth=1.4;ctx.stroke();
     if(!staticCachePaint)for(let i=0;i<4;i++)if(Math.sin(fanSpin+i*Math.PI/2)>=0)fanBlade(i);
     ctx.fillStyle="#39424f";ctx.beginPath();
     ctx.ellipse(fanCx,fanCy,13,8.5,0,0,7);ctx.fill();
     ctx.strokeStyle="#c9a86a";ctx.lineWidth=1.6;ctx.stroke();
     ctx.fillStyle="#20262f";ctx.beginPath();
     ctx.ellipse(fanCx,fanCy-2.5,8,4,0,0,7);ctx.fill();
     const domeA=(fanOn&&!staticCachePaint)?.65+.35*dark:.10;
     ctx.fillStyle=(fanOn&&!staticCachePaint)?"rgba("+fanRGB+","+domeA+")":"rgba(70,76,92,.92)";ctx.beginPath();
     ctx.ellipse(fanCx,fanCy+7,11.5,7,0,0,Math.PI);ctx.closePath();ctx.fill();
     ctx.strokeStyle="rgba(201,168,106,.9)";ctx.lineWidth=1.5;ctx.stroke();
     ctx.fillStyle="rgba(255,255,255,"+(.5*domeA)+")";ctx.beginPath();
     ctx.ellipse(fanCx-3.5,fanCy+9.5,4,2.2,-.4,0,7);ctx.fill();
     if(fanOn&&!staticCachePaint)glow(fanCx,fanCy+11,42,"rgba("+fanRGB+",.9)",.58*(.45+.55*dark));
     ctx.strokeStyle="rgba(199,206,219,.85)";ctx.lineWidth=1.4;
     ctx.beginPath();ctx.moveTo(fanCx+12,fanCy+4);
     ctx.quadraticCurveTo(fanCx+15,fanCy+16,fanCx+13.5,fanCy+26);ctx.stroke();
     ctx.fillStyle="#ffc857";ctx.beginPath();ctx.arc(fanCx+13.5,fanCy+29,2.6,0,7);ctx.fill();ctx.restore();}
   if(isGhostRoom(r)){
     const closed=monsterHouseClosed(r)||(S.phase==="build"&&S.clock>=20.5),tourOpen=tourOpenNow();
     if(tourOpen){
       ctx.fillStyle="rgba(255,214,140,.28)";ctx.fillRect(q.x+q.w-30,q.y+q.h-100,26,86);
       glow(q.x+q.w-22,q.y+q.h-110,30,"rgba(62,230,196,.8)",.45);
     }else if(closed){
       ctx.fillStyle="rgba(6,6,14,.55)";ctx.fillRect(q.x+q.w-17,q.y+q.h-100,14,86);
       ctx.strokeStyle="#c7cedb";ctx.lineWidth=3.2;ctx.lineCap="round";
       ctx.beginPath();ctx.moveTo(q.x+q.w-20,q.y+q.h-92);ctx.lineTo(q.x+q.w-1,q.y+q.h-56);
       ctx.moveTo(q.x+q.w-20,q.y+q.h-56);ctx.lineTo(q.x+q.w-1,q.y+q.h-92);ctx.stroke();
       glow(q.x+q.w-22,q.y+q.h-74,34,"rgba(255,59,71,.85)",.5);
     }else if(S.phase==="night"&&S.nightT<MONSTER_DOOR_CLOSED_T+6){
       ctx.fillStyle="rgba(255,214,140,.20)";ctx.fillRect(q.x+q.w-15,q.y+q.h-100,7,86);
     }
   }
   if(showInfo&&S.build.wallpaper>0&&isGhostRoom(r)){ctx.font="13px system-ui";ctx.fillText("🩸",q.x+8,q.y+q.h-24);}
   if(showInfo&&r.lvl>1){ctx.font="11px system-ui";ctx.fillStyle="#ffc857";ctx.fillText("⭐".repeat(r.lvl),q.x+8,q.y+22);}
   if(r.coldT>0){ctx.fillStyle="rgba(168,210,240,.20)";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);
     ctx.strokeStyle="rgba(220,240,255,.75)";ctx.lineWidth=2;
     for(const fx3 of[q.x+26,q.x+92,q.x+158]){ctx.beginPath();
       ctx.moveTo(fx3,q.y+6);ctx.lineTo(fx3-6,q.y+34);ctx.moveTo(fx3,q.y+6);ctx.lineTo(fx3+7,q.y+30);
       ctx.moveTo(fx3-3,q.y+20);ctx.lineTo(fx3-13,q.y+24);ctx.moveTo(fx3+3,q.y+18);ctx.lineTo(fx3+13,q.y+22);ctx.stroke();}
     if(showInfo){ctx.font="16px system-ui";ctx.fillText("🥶",q.x+q.w-58,q.y+44);}}
   if(r.flickerT>0&&!noFlashRoom(r)&&!staticCachePaint&&Math.sin(timeNow*23+(r.id||0)*7.3)>-.1){ctx.fillStyle="rgba(4,6,14,.55)";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);}
   if(S.phase==="build"&&isGhostRoom(r)&&roomGuestsInside(r).length){
     const pulse2=(REDUCED||staticCachePaint||noFlashRoom(r))?.5:Math.sin(timeNow*1.7+r.id*2.3)*.5+.5;
     ctx.fillStyle="rgba(90,50,140,"+(.10+pulse2*.08)+")";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);
     if(!staticCachePaint){ctx.fillStyle="rgba(200,220,245,.16)";
     for(let i=0;i<3;i++){const mx=q.x+38+i*56+(REDUCED?0:Math.sin(timeNow*.7+r.id+i*2)*10);
       ctx.beginPath();ctx.ellipse(mx,q.y+q.h-24-i*5,34,7,0,0,7);ctx.fill();}}
     if(!REDUCED&&!staticCachePaint&&!noFlashRoom(r)&&Math.sin(timeNow*7+r.id*13)>.86){
       ctx.fillStyle="rgba(4,6,14,.38)";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);}
     if(r.kind!=="dollhouse"){
     ctx.fillStyle="#ff8fa3";ctx.beginPath();
     ctx.arc(q.x+149.4,q.y+45,1.3,0,7);ctx.arc(q.x+154.6,q.y+45,1.3,0,7);ctx.fill();}
     const cues=["🥶","💡","🗣️"];
     if(showInfo){ctx.font="14px system-ui";ctx.globalAlpha=.55+pulse2*.45;
     ctx.fillText(cues[Math.floor(timeNow/3.5+r.id)%cues.length],q.x+8,q.y+44);
     ctx.globalAlpha=1;}}
   if(r.cameraLvl>0){
     const liveCam=cameraLive(r);
     const camPlaces=cameraPlacements(r),by=q.y+14,ballR=10.5;
     for(const [camIdx,camPlace] of camPlaces.entries()){
     const bx=camPlace.x,dir=camPlace.dir,ang=camPlace.ang,isMiddle=camPlace.corner==="top-middle";
     const lx=isMiddle?bx:bx+Math.cos(ang)*ballR,ly=isMiddle?q.y+16:by+Math.sin(ang)*ballR;
     if(isMiddle){
       const cy=q.y+8;
       ctx.save();
       ctx.beginPath();ctx.rect(bx-15,q.y+1,30,20);ctx.clip();
       const housingGrad=ctx.createRadialGradient(bx-4,q.y+3,1,bx,cy,14);
       housingGrad.addColorStop(0,"#191c22");housingGrad.addColorStop(.55,"#07080a");housingGrad.addColorStop(1,"#000000");
       ctx.fillStyle=housingGrad;ctx.beginPath();ctx.ellipse(bx,cy,13.5,8,0,0,7);ctx.fill();
       ctx.strokeStyle="rgba(0,0,0,.9)";ctx.lineWidth=1;
       ctx.beginPath();ctx.ellipse(bx,cy,13.5,8,0,0,7);ctx.stroke();
       ctx.strokeStyle="rgba(85,95,112,.28)";ctx.lineWidth=.8;
       ctx.beginPath();ctx.ellipse(bx,cy,11.4,6.6,0,0,7);ctx.stroke();
       const faceGrad=ctx.createRadialGradient(bx-3,cy-2,1,bx,cy+.5,10);
       faceGrad.addColorStop(0,"#14171d");faceGrad.addColorStop(.5,"#050608");faceGrad.addColorStop(1,"#000000");
       ctx.fillStyle=faceGrad;ctx.beginPath();ctx.ellipse(bx,cy+.5,9.6,5.8,0,0,7);ctx.fill();
       ctx.strokeStyle="rgba(85,95,112,.22)";ctx.lineWidth=.8;
       ctx.beginPath();ctx.ellipse(bx,cy+.5,9.6,5.8,0,0,7);ctx.stroke();
       ctx.strokeStyle="rgba(115,130,150,.16)";ctx.lineWidth=1.2;ctx.lineCap="round";
       ctx.beginPath();ctx.ellipse(bx,cy+.5,8,4.7,0,Math.PI*1.08,Math.PI*1.42);ctx.stroke();
       ctx.beginPath();ctx.ellipse(bx,cy+.5,8,4.7,0,Math.PI*.12,Math.PI*.4);ctx.stroke();
       ctx.fillStyle="#0a0c0f";ctx.beginPath();ctx.ellipse(bx,cy+.5,6.2,3.9,0,0,7);ctx.fill();
       ctx.strokeStyle="rgba(85,95,112,.3)";ctx.lineWidth=.8;
       ctx.beginPath();ctx.ellipse(bx,cy+.5,6.2,3.9,0,0,7);ctx.stroke();
       ctx.fillStyle="#020304";ctx.beginPath();ctx.ellipse(bx,cy+.5,5,3.2,0,0,7);ctx.fill();
       const glassGrad=ctx.createRadialGradient(bx-1,cy-.2,.4,bx,cy+.5,3.6);
       glassGrad.addColorStop(0,liveCam?"#16222e":"#0d1117");glassGrad.addColorStop(.5,"#05080c");glassGrad.addColorStop(1,"#000000");
       ctx.fillStyle=glassGrad;ctx.beginPath();ctx.ellipse(bx,cy+.5,3.2,2.1,0,0,7);ctx.fill();
       ctx.fillStyle="#000000";ctx.beginPath();ctx.ellipse(bx,cy+.5,1.5,1,0,0,7);ctx.fill();
       ctx.fillStyle="rgba(160,190,220,.32)";
       ctx.beginPath();ctx.arc(bx-1.2,cy-.4,.45,0,7);ctx.fill();
       ctx.fillStyle="rgba(70,78,92,.5)";
       for(const side of[-1,1])for(let row=0;row<2;row++)for(let col=0;col<2;col++){
         ctx.beginPath();
         ctx.arc(bx+side*(8.6+col*1.4-(row%2)*.6),cy+2.8+row*1.7,.42,0,7);ctx.fill();}
       ctx.restore();
     }else{
     ctx.fillStyle="#232a3d";ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=1;
     {const wallX=bx-dir*14;
       const cx0=Math.min(wallX+dir*1,bx+dir*9),cw=Math.abs(bx+dir*9-(wallX+dir*1));
       rr(cx0,q.y+2,cw,6,2.5);ctx.fill();rr(cx0,q.y+2,cw,6,2.5);ctx.stroke();
       const wx0=dir>0?wallX+1:wallX-6;
       rr(wx0,q.y+2,5,24,2.5);ctx.fill();rr(wx0,q.y+2,5,24,2.5);ctx.stroke();
       ctx.strokeStyle="#39466a";ctx.lineWidth=3.4;ctx.lineCap="round";
       ctx.beginPath();ctx.moveTo(wallX+dir*4,q.y+7);ctx.lineTo(bx-dir*5,by-5);ctx.stroke();}
     const ballGrad=ctx.createRadialGradient(bx-3.5,by-4,1.5,bx,by,ballR+1);
     ballGrad.addColorStop(0,"#46557c");ballGrad.addColorStop(.55,"#1a2236");ballGrad.addColorStop(1,"#070a12");
     ctx.fillStyle=ballGrad;ctx.beginPath();ctx.arc(bx,by,ballR,0,7);ctx.fill();
     ctx.strokeStyle="rgba(255,255,255,.45)";ctx.lineWidth=1.1;
     ctx.beginPath();ctx.arc(bx,by,ballR,0,7);ctx.stroke();
     ctx.strokeStyle="rgba(255,255,255,.18)";ctx.lineWidth=1;
     ctx.beginPath();
     if(dir>0)ctx.arc(bx,by,ballR-2.6,Math.PI*.72,Math.PI*1.62);
     else ctx.arc(bx,by,ballR-2.6,Math.PI*1.38,Math.PI*.28);
     ctx.stroke();
     const lensX=bx+Math.cos(ang)*5.2,lensY=by+Math.sin(ang)*5.2;
     ctx.fillStyle="#0a0d15";ctx.beginPath();ctx.arc(lensX,lensY,4.7,0,7);ctx.fill();
     ctx.strokeStyle="rgba(140,190,255,.6)";ctx.lineWidth=1;
     ctx.beginPath();ctx.arc(lensX,lensY,4.7,0,7);ctx.stroke();
     ctx.fillStyle=liveCam?"#57b6ff":"#3d4a66";
     ctx.beginPath();ctx.arc(lensX,lensY,3.4,0,7);ctx.fill();
     ctx.fillStyle="#0a0d15";ctx.beginPath();ctx.arc(lensX,lensY,1.7,0,7);ctx.fill();
     ctx.fillStyle="rgba(255,255,255,.9)";
     ctx.beginPath();ctx.arc(lensX-1.3,lensY-1.4,.9,0,7);ctx.fill();
     ctx.fillStyle=liveCam?((REDUCED||staticCachePaint||noFlashRoom(r)||Math.sin(timeNow*4+r.id)>0)?"#ff3b47":"#5e1220"):"#5a6a8a";
     ctx.beginPath();ctx.arc(bx-dir*6.4,by-3.2,1.7,0,7);ctx.fill();
     if(liveCam&&!staticCachePaint)glow(bx-dir*6.4,by-3.2,11,"rgba(255,59,71,.8)",.55);
     }
     if(showInfo&&bx===camPlaces[0].x){ctx.fillStyle="rgba(255,255,255,.85)";ctx.font="700 8px system-ui";
     ctx.fillText(cameraCountTxt(r)+" Lv"+r.cameraLvl+(cameraCount(r)>=3?" · 45° + fisheye-dome down":" · 45°")+" · 180°",clamp(bx-16,q.x+4,q.x+q.w-92),by+25);}}}
   {const web=doorWebForRoom(r);
    if(web){const dxw=q.x+q.w-23,dyw=q.y+q.h-100,dww=20,dwh=86,frac=clamp(web.hp/web.maxHp,0,1);
     ctx.fillStyle="rgba(220,232,240,.14)";ctx.fillRect(dxw,dyw,dww,dwh);
     ctx.strokeStyle="rgba(235,242,248,"+(.35+.55*frac)+")";ctx.lineCap="round";
     const cxw=dxw+dww/2,cyw=dyw+dwh/2;
     ctx.lineWidth=2.2;
     for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.4;
       ctx.beginPath();ctx.moveTo(cxw,cyw);
       ctx.lineTo(cxw+Math.cos(a)*dww*.72,cyw+Math.sin(a)*dwh*.55);ctx.stroke();}
     ctx.lineWidth=1.7;
     const rings=frac>.66?4:frac>.33?3:2;
     for(let i=1;i<=rings;i++){ctx.beginPath();
       ctx.ellipse(cxw,cyw,dww*.13*i,dwh*.11*i,0,0,7);ctx.stroke();}
     ctx.font="15px system-ui";ctx.textAlign="center";
     ctx.fillText("🕸️",cxw,dyw-8);ctx.textAlign="left";
     ctx.fillStyle="rgba(8,10,18,.72)";rr(dxw-3,dyw+dwh+3,dww+6,7,3);ctx.fill();
     ctx.fillStyle=frac>.5?"#95d5b2":frac>.25?"#ffc857":"#ff8fa3";
     rr(dxw-2,dyw+dwh+4,(dww+4)*frac,5,2.5);ctx.fill();
     glow(cxw,cyw,34,"rgba(149,213,178,.8)",.3);}}
   if(r.locked){ctx.strokeStyle="#c7cedb";ctx.lineWidth=3.4;ctx.lineCap="round";
     ctx.beginPath();ctx.moveTo(q.x+q.w-20,q.y+q.h-96);ctx.lineTo(q.x+q.w-1,q.y+q.h-58);
     ctx.moveTo(q.x+q.w-20,q.y+q.h-58);ctx.lineTo(q.x+q.w-1,q.y+q.h-96);ctx.stroke();
     ctx.font="17px system-ui";ctx.textAlign="center";ctx.fillText("🔒",q.x+q.w-11,q.y+q.h-68);ctx.textAlign="left";
     glow(q.x+q.w-11,q.y+q.h-76,30,"rgba(255,200,87,.9)",.55);}
   if(roomDoorBroken(r)){
     ctx.fillStyle="rgba(4,4,10,.88)";
     ctx.beginPath();ctx.moveTo(q.x+q.w-34,q.y+q.h-96);ctx.lineTo(q.x+q.w-12,q.y+q.h-88);
     ctx.lineTo(q.x+q.w-20,q.y+q.h-62);ctx.lineTo(q.x+q.w-9,q.y+q.h-38);
     ctx.lineTo(q.x+q.w-24,q.y+q.h-18);ctx.lineTo(q.x+q.w-35,q.y+q.h-30);
     ctx.lineTo(q.x+q.w-28,q.y+q.h-58);ctx.closePath();ctx.fill();
     ctx.strokeStyle="rgba(20,12,6,.9)";ctx.lineWidth=2;ctx.lineCap="round";
     ctx.beginPath();ctx.moveTo(q.x+q.w-36,q.y+q.h-24);ctx.lineTo(q.x+q.w-6,q.y+q.h-14);
     ctx.moveTo(q.x+q.w-34,q.y+q.h-92);ctx.lineTo(q.x+q.w-16,q.y+q.h-70);ctx.stroke();}
   drawHideSpotsRoom(r,q);drawDayHideProps(r,q);
   drawGhostDoorSwing(r,q);
   if(crossesElev)ctx.restore();
 }
 drawMotelHideSpots();
 for(const px of[280,470,660,850,1040,1230,1420,1610,1800,1990,2180,2370,2560])for(let pf=1;pf<=maxFloor();pf++){if(px<drawVisLeft||px>drawVisRight)continue;if(px===2560&&pf>backStairsTopFloor())continue;
   if(S.rooms.some(r2=>r2.kind!=="crawl"&&roomSpan(r2)>1&&r2.floor===pf&&px>roomRect(r2).x+4&&px<roomRect(r2).x+roomRect(r2).w-4
     &&!(roomCrossesElevator(r2)&&(px===1230||px===1420))))continue;
   let spiderPart=0;
   for(const r2 of S.rooms){if(r2.kind!=="crawl"||!r2.repaired||r2.floor!==pf||roomSpan(r2)<2)continue;
     const q2=roomRect(r2),divs=[];
     for(let seg=1;seg<roomSpan(r2);seg++){const dx=q2.x+seg*190+(roomCrossesElevator(r2)&&seg>=4-r2.idx?190:0);
       if(roomCrossesElevator(r2)&&(dx===1230||dx===1420))continue;
       divs.push(dx);}
     const di=divs.indexOf(px);if(di>=0){spiderPart=di<2?1:2;break;}}
   if(spiderPart===2)continue;
   {const py=518-190*pf-ROOM_H;if(py+ROOM_H<drawVisTop||py>drawVisBot)continue;
   if(spiderPart===1){
     ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillRect(px-11,py+4,30,ROOM_H-8);
     ctx.fillStyle="#9aa1b1";ctx.fillRect(px-14,py+20,9,ROOM_H-40);
     ctx.fillStyle="#767e90";ctx.fillRect(px-5,py+20,11,ROOM_H-40);
     ctx.fillStyle="#4c5263";ctx.fillRect(px+6,py+20,8,ROOM_H-40);
     ctx.strokeStyle="rgba(18,20,28,.65)";ctx.lineWidth=1.8;ctx.beginPath();
     for(let by=py+44;by<py+130;by+=24){ctx.moveTo(px-14,by);ctx.lineTo(px+14,by);}
     ctx.stroke();
     ctx.strokeStyle="rgba(18,20,28,.45)";ctx.lineWidth=1.4;ctx.beginPath();
     for(let i=0;i<5;i++){const jx=px+(i%2?4:-6),jy=py+20+i*24;
       ctx.moveTo(jx,jy);ctx.lineTo(jx,jy+24);}
     ctx.stroke();
     ctx.fillStyle="rgba(230,236,248,.35)";
     for(let i=0;i<9;i++){const sx2=px-11+((px*7+pf*31+i*17)%22),sy2=py+28+((px+pf*13+i*29)%96);
       ctx.fillRect(sx2,sy2,2.2,1.6);}
     ctx.strokeStyle="rgba(14,16,22,.8)";ctx.lineWidth=1.5;ctx.lineCap="round";ctx.beginPath();
     ctx.moveTo(px+7,py+30);ctx.lineTo(px+3,py+52);ctx.lineTo(px+8,py+74);
     ctx.lineTo(px+2,py+98);ctx.lineTo(px+6,py+120);ctx.stroke();
     ctx.lineWidth=1.1;ctx.beginPath();
     ctx.moveTo(px+3,py+52);ctx.lineTo(px-5,py+64);ctx.stroke();
     ctx.fillStyle="#a8afc0";ctx.fillRect(px-19,py,38,13);
     ctx.fillStyle="#6b7285";ctx.fillRect(px-19,py+9,38,4);
     ctx.fillStyle="#8b93a6";ctx.fillRect(px-16,py+13,32,7);
     ctx.fillStyle="#8b93a6";ctx.fillRect(px-16,py+ROOM_H-20,32,7);
     ctx.fillStyle="#7d8499";ctx.fillRect(px-19,py+ROOM_H-13,38,13);
     ctx.fillStyle="rgba(0,0,0,.35)";ctx.fillRect(px-19,py+ROOM_H-4,38,4);
     ctx.strokeStyle="rgba(10,12,18,.85)";ctx.lineWidth=2;
     ctx.strokeRect(px-19,py,38,13);ctx.strokeRect(px-14,py+20,28,ROOM_H-40);
     ctx.strokeRect(px-19,py+ROOM_H-13,38,13);
     ctx.strokeStyle="rgba(232,238,248,.5)";ctx.lineWidth=1.1;
     for(const[wx3,wy3,wd]of[[px-19,py+2,-1],[px+19,py+2,1],[px-19,py+ROOM_H-2,-1],[px+19,py+ROOM_H-2,1]]){
       ctx.beginPath();ctx.moveTo(wx3,wy3);
       ctx.quadraticCurveTo(wx3+wd*16,wy3+(wy3<py+74?14:-14),wx3+wd*30,wy3+(wy3<py+74?4:-4));ctx.stroke();
       ctx.beginPath();ctx.moveTo(wx3,wy3+(wy3<py+74?10:-10));
       ctx.quadraticCurveTo(wx3+wd*14,wy3+(wy3<py+74?20:-20),wx3+wd*28,wy3+(wy3<py+74?16:-16));ctx.stroke();}
   }else{
   ctx.fillStyle="rgba(255,230,190,.10)";ctx.fillRect(px-5,py,4,ROOM_H);
   ctx.fillStyle="rgba(0,0,0,.42)";ctx.fillRect(px-1,py,6,ROOM_H);
   ctx.fillStyle="#39466a";ctx.fillRect(px-6,py,12,7);ctx.fillRect(px-6,py+ROOM_H-7,12,7);}}}
 if(S.sel&&S.sel.kind==="room"){
   if(swapFromId!=null){const from=S.rooms.find(r=>r.id===swapFromId);
    for(const r of S.rooms){if(r.id===swapFromId)continue;const q=roomRect(r);
     if(!from||swapBlockReason(from,r))continue;
     ctx.strokeStyle="rgba(62,230,196,.8)";ctx.lineWidth=2.6;ctx.setLineDash([8,7]);
     ctx.strokeRect(q.x+5,q.y+5,q.w-10,q.h-10);ctx.setLineDash([]);
     ctx.font="900 14px system-ui";ctx.textAlign="center";ctx.fillStyle="#d9fff4";
     ctx.fillText(!r.repaired?"⇄ blank — move in":"⇄ "+roomSizeTxt(r)+" · lines match",q.x+q.w/2,q.y+q.h-22);ctx.textAlign="left";}}
   const sr=S.rooms.find(r=>r.id===S.sel.id);
   if(sr){const q=roomRect(sr),pulse=REDUCED?0:Math.sin(timeNow*4.5)*.5+.5;
     ctx.strokeStyle="rgba(62,230,196,"+(.75+pulse*.25)+")";ctx.lineWidth=4.5;
     ctx.strokeRect(q.x+2,q.y+2,q.w-4,q.h-4);
     ctx.strokeStyle="#ffc857";ctx.lineWidth=5;ctx.lineCap="round";
     const cl=24,ox=q.x-3,oy=q.y-3,ow=q.w+6,oh=q.h+6;
     ctx.beginPath();
     ctx.moveTo(ox,oy+cl);ctx.lineTo(ox,oy);ctx.lineTo(ox+cl,oy);
     ctx.moveTo(ox+ow-cl,oy);ctx.lineTo(ox+ow,oy);ctx.lineTo(ox+ow,oy+cl);
     ctx.moveTo(ox+ow,oy+oh-cl);ctx.lineTo(ox+ow,oy+oh);ctx.lineTo(ox+ow-cl,oy+oh);
     ctx.moveTo(ox+cl,oy+oh);ctx.lineTo(ox,oy+oh);ctx.lineTo(ox,oy+oh-cl);ctx.stroke();
     glow(q.x+q.w/2,q.y+q.h/2,120,"rgba(62,230,196,.55)",.16+pulse*.1);
     const occ=roomOccupant(sr),kd2=ROOM_KINDS[sr.kind];
     const line1=sr.repaired?("Room "+sr.num+" · "+kd2.icon+" "+kd2.label+(roomSpan(sr)>1&&roomTier(sr)?" · "+roomTierTxt(sr):"")+(sr.lvl>1?" ⭐"+sr.lvl:""))
                            :("Room "+sr.num+" · 🏚️ Boarded up");
     let line2=!sr.repaired?"hold to fix / build it"
       :occ?(occ.name+(occ.asleep?" 💤 asleep":"")+" · fear "+Math.round(occ.fear)+(S.phase==="night"?" · "+guestHpTxt(occ):""))
       :roomBooked(sr)?"📋 booked for tonight"
       :kd2.bookable?"free tonight"
       :(roomResidentMonsters(sr).length?roomMonstersTxt(sr):"");
     if(sr.trap)line2+=(line2?" · ":"")+TRAP_TYPES[sr.trap].icon+" trap";
     if(sr.cameraLvl)line2+=(line2?" · ":"")+"📹 "+cameraCountTxt(sr)+" Lv"+sr.cameraLvl+(cameraCount(sr)>=3?" corner 45° + middle fisheye-dome down":" round 45°")+" · 180°";
     if(sr.repaired)line2+=(line2?" · ":"")+roomDoorTxt(sr);
     ctx.font="900 13.5px system-ui";const bw1=ctx.measureText(line1).width;
     ctx.font="800 11.5px system-ui";const bw2=line2?ctx.measureText(line2).width:0;
     const bw=Math.max(bw1,bw2)+26,bh=line2?42:26;
     const bx=clamp(q.x+q.w/2,240+bw/2,2372-bw/2),by=q.y+8;
     ctx.fillStyle="rgba(8,10,18,.88)";rr(bx-bw/2,by,bw,bh,11);ctx.fill();
     ctx.strokeStyle="#3ee6c4";ctx.lineWidth=1.8;rr(bx-bw/2,by,bw,bh,11);ctx.stroke();
     ctx.textAlign="center";ctx.font="900 13.5px system-ui";ctx.fillStyle="#fff";
     ctx.fillText(line1,bx,by+18);
     if(line2){ctx.font="800 11.5px system-ui";ctx.fillStyle="#ffe9a8";ctx.fillText(line2,bx,by+35);}
     ctx.textAlign="left";}
 }
 for(let blo=0;blo<maxFloor();blo++)drawBackFlight(blo);
 drawFrontStairs();
 drawExteriorFireEscape();
 if(fireDrag&&fireDrag.col!==fireEscapeCol()){
   drawExteriorFireEscape(fireDrag.col,.55);
   const fg=escGeom(fireDrag.col);
   if(fg){ctx.strokeStyle="#ffc857";ctx.lineWidth=3;ctx.setLineDash([9,7]);
     ctx.strokeRect(fg.x0-6,towerTopY()-24,(fg.x1-fg.x0)+12,518-(towerTopY()-24));ctx.setLineDash([]);
     ctx.font="900 15px system-ui";ctx.textAlign="center";ctx.fillStyle="#ffe9a8";
     ctx.fillText("let go: "+fg.label,(fg.x0+fg.x1)/2,towerTopY()-34);ctx.textAlign="left";}}
 if(roomDrag){
   const src=S.rooms.find(r=>r.id===roomDrag.id),over=S.rooms.find(r=>r.id===roomDrag.overId);
   if(over&&over.id!==roomDrag.id){const why=src?swapBlockReason(src,over):"x";
     const place=!why&&src&&roomSpan(src)!==roomSpan(over)
       ?(isBlankBlock(over)?blankRunPlacement(src,over):blankRunPlacement(over,src)):null;
     const q=place?roomRect({floor:place.floor,idx:place.idx,span:roomSpan(isBlankBlock(over)?src:over)}):roomRect(over);
     ctx.strokeStyle=why?"#ff5470":"#3ee6c4";ctx.lineWidth=4;ctx.setLineDash([10,7]);
     ctx.strokeRect(q.x+4,q.y+4,q.w-8,q.h-8);ctx.setLineDash([]);
     ctx.font="900 15px system-ui";ctx.textAlign="center";ctx.fillStyle=why?"#ff8fa3":"#d9fff4";
     ctx.fillText(why?"🚫 "+shortWhy(why)
       :place?"⇄ let go to move into the blank blocks at Room "+roomNumFor(place.floor,place.idx)+" ✓"
       :"⇄ let go to swap with "+roomSizeTxt(over)+" Room "+over.num+" — lines match ✓",q.x+q.w/2,q.y-10);ctx.textAlign="left";}
   if(src){const gw=roomSpan(src)*190,gh=150,gx=roomDrag.wx-gw/2,gy=roomDrag.wy-gh/2;
     ctx.save();ctx.globalAlpha=.88;
     ctx.fillStyle="rgba(16,21,36,.92)";rr(gx,gy,gw,gh,14);ctx.fill();
     ctx.strokeStyle="#ffc857";ctx.lineWidth=3;rr(gx,gy,gw,gh,14);ctx.stroke();
     ctx.strokeStyle="rgba(255,200,87,.55)";ctx.lineWidth=2;
     for(let seg=1;seg<roomSpan(src);seg++){ctx.beginPath();
       ctx.moveTo(gx+seg*190,gy+6);ctx.lineTo(gx+seg*190,gy+gh-6);ctx.stroke();}
     ctx.font="42px system-ui";ctx.textAlign="center";
     ctx.fillText(src.repaired?ROOM_KINDS[src.kind].icon:"🏚️",roomDrag.wx,roomDrag.wy-14);
     ctx.font="900 14px system-ui";ctx.fillStyle="#fff";
     ctx.fillText("Room "+src.num+" · "+roomSizeTxt(src)+" · "+(src.repaired?ROOM_KINDS[src.kind].label:"boarded up"),roomDrag.wx,roomDrag.wy+18);
     ctx.font="800 11.5px system-ui";ctx.fillStyle="#ffe9a8";
     ctx.fillText("drag onto blank blocks, or a "+roomSizeTxt(src)+" room · let go to move",roomDrag.wx,roomDrag.wy+40);
     ctx.restore();ctx.textAlign="left";}}
 if(furnDrag){const c=furnDrag.claim;
    /* checkerboard stays hidden — only the item outline shows,
       turned to the item's ⟳ angle */
    const _fc=itemCenter(c);
    ctx.save();ctx.translate(_fc.x,_fc.y);
    ctx.rotate(normRot(c.rot)*Math.PI/180);
    const _ds=angScale(c);ctx.scale(_ds.sx,_ds.sy);
    ctx.strokeStyle="#3ee6c4";ctx.lineWidth=3;ctx.setLineDash([8,6]);
    ctx.strokeRect(-c.w/2-3,-c.h/2-3,c.w+6,c.h+6);ctx.setLineDash([]);
    ctx.restore();
    ctx.fillStyle="rgba(62,230,196,.20)";ctx.beginPath();
    ctx.ellipse(c.x+c.w/2,c.y+c.h+2,Math.max(14,c.w/2),7,0,0,7);ctx.fill();
    const label="✋ "+furnDrag.label+" — let go to put it down · ⟳ "
      +normRot(c.rot)+"° ↔ "+normRot(c.lon)+"° ↕ "+normRot(c.lat)+"°";
    ctx.font="900 13px system-ui";const lw=ctx.measureText(label).width+24;
    const lx2=clamp(c.x+c.w/2,240+lw/2,2372-lw/2),
          ly2=Math.max(c.zoneRect.y+6,c.y-32);
    ctx.fillStyle="rgba(8,10,18,.90)";rr(lx2-lw/2,ly2,lw,24,11);ctx.fill();
    ctx.strokeStyle="#3ee6c4";ctx.lineWidth=1.8;rr(lx2-lw/2,ly2,lw,24,11);ctx.stroke();
    ctx.textAlign="center";ctx.fillStyle="#d9fff4";
    ctx.fillText(label,lx2,ly2+16);ctx.textAlign="left";}
 ctx.textAlign="left";
 if(carriedBody()){
   const dp=.6+Math.sin(timeNow*4.2)*.4;
   const spots=[[CIRCLE.x,ritualY()-2,"🕯️ TAP: temple altar"],[TABLE.x,FLOOR_Y[basementRect("table").floor]-2,"🔪 TAP: table"],
     [MORGUE.cx,FLOOR_Y[basementRect("morgue").floor]-2,"❄️ TAP: morgue"]];
   ctx.font="800 11px system-ui";ctx.textAlign="center";
   for(const[dx3,dy3,dl]of spots){
     ctx.strokeStyle="rgba(224,195,252,"+(.55+dp*.45)+")";ctx.lineWidth=3;
     ctx.beginPath();ctx.ellipse(dx3,dy3,52+dp*7,11+dp*2,0,0,7);ctx.stroke();
     const dw=ctx.measureText(dl).width+14;
     ctx.fillStyle="rgba(26,16,48,.88)";rr(dx3-dw/2,dy3-108,dw,18,9);ctx.fill();
     ctx.strokeStyle="#b388ff";ctx.lineWidth=1.6;rr(dx3-dw/2,dy3-108,dw,18,9);ctx.stroke();
     ctx.fillStyle="#efe8ff";ctx.fillText(dl,dx3,dy3-95);}
   ctx.textAlign="left";}
}
function drawRoomEffectsLive(){
 const dark=darknessT();
 for(const r of S.rooms){
  if(!r.repaired)continue;
  const q=roomRect(r);
  if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)continue;
  const crossesElev=roomCrossesElevator(r);
  if(r.kind==="worship"){
   if(roomSpan(r)===1)drawGhostBoardedWindow(r,q.x+18,q.y+26,(r.id||0)*17+3,true);
   else for(let seg=1;seg<roomSpan(r);seg++){
     const sx=q.x+seg*190+(crossesElev&&seg>=4-r.idx?190:0)+72;
     drawGhostBoardedWindow(r,sx,q.y+26,(r.id||0)*17+seg*7+3,seg<roomSpan(r)-1);}
   const fanG=ghostFanGeom(r,q),fanCx=fanG.cx,fanCy=fanG.cy,fanR=fanG.R,fanSpin=fanG.spin;
   const fanLight=ghostFanLight(r),fanOn=fanLight.on,fanRGB=fanLight.red?"255,45,45":"255,205,45";
   if(fanOn){
    ctx.save();ctx.beginPath();ctx.rect(q.x+3,q.y+3,q.w-6,q.h-6);ctx.clip();
    ctx.fillStyle="rgba("+fanRGB+","+(.06+.06*dark)+")";ctx.fillRect(q.x+3,q.y+3,q.w-6,q.h-6);
    const cone=ctx.createLinearGradient(0,fanCy,0,q.y+q.h);
    cone.addColorStop(0,"rgba("+fanRGB+","+(.10+.12*dark)+")");
    cone.addColorStop(1,"rgba("+fanRGB+","+((.10+.12*dark)*.18)+")");
    ctx.fillStyle=cone;ctx.beginPath();
    ctx.moveTo(fanCx-15,fanCy+10);ctx.lineTo(fanCx+15,fanCy+10);
    ctx.lineTo(fanCx+fanR+16,q.y+q.h-6);ctx.lineTo(fanCx-fanR-16,q.y+q.h-6);
    ctx.closePath();ctx.fill();ctx.restore();
    glow(fanCx,fanCy+12,80,"rgba("+fanRGB+",.85)",.40*(.45+.55*dark));}
   rotSave(fanCx,fanCy,fanG.claim,0,0);
   for(let i=0;i<4;i++){const a=fanSpin+i*Math.PI/2;
    const bx=fanCx+Math.cos(a)*fanR*.58,by=fanCy+Math.sin(a)*fanR*.14;
    ctx.save();ctx.translate(bx,by);ctx.rotate(Math.atan2(Math.sin(a)*.24,Math.cos(a)));
    ctx.fillStyle="#4a2f5e";ctx.beginPath();
    ctx.ellipse(0,0,fanR*.44,6.5+3*Math.abs(Math.sin(a)),0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(224,195,252,.45)";ctx.lineWidth=1.3;ctx.stroke();
    if(fanOn){ctx.fillStyle="rgba("+fanRGB+",.28)";ctx.beginPath();
     ctx.ellipse(0,-2,fanR*.36,2.2,0,0,7);ctx.fill();}
    ctx.restore();}
   ctx.fillStyle="#39424f";ctx.beginPath();ctx.ellipse(fanCx,fanCy,13,8.5,0,0,7);ctx.fill();
   ctx.strokeStyle="#c9a86a";ctx.lineWidth=1.6;ctx.stroke();
   ctx.fillStyle="#20262f";ctx.beginPath();ctx.ellipse(fanCx,fanCy-2.5,8,4,0,0,7);ctx.fill();
   const domeA=fanOn?.65+.35*dark:.10;
   ctx.fillStyle=fanOn?"rgba("+fanRGB+","+domeA+")":"rgba(70,76,92,.92)";ctx.beginPath();
   ctx.ellipse(fanCx,fanCy+7,11.5,7,0,0,Math.PI);ctx.closePath();ctx.fill();
   ctx.strokeStyle="rgba(201,168,106,.9)";ctx.lineWidth=1.5;ctx.stroke();
   if(fanOn)glow(fanCx,fanCy+11,42,"rgba("+fanRGB+",.9)",.58*(.45+.55*dark));
   ctx.restore();
   const g=ghostCandleGeom(r,q),flames=[];
   if(g.expanded){for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.35;
     flames.push([g.cx+Math.cos(a)*g.rx,g.cy+Math.sin(a)*9.5,11+((i*37)%9)]);}}
   else{for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;
     flames.push([g.cx+Math.cos(a)*g.rx,g.cy+Math.sin(a)*g.ry*1.5,10+((i*29)%7)]);}}
   const _gcf=itemCenter(g.claim);rotSave(_gcf.x,_gcf.y,g.claim,0,0);
   flames.forEach((f,i)=>{
    ctx.fillStyle="#9333ea";ctx.beginPath();
    ctx.ellipse(f[0],f[1]-f[2]-3.6,2.3,4,0,0,7);  ctx.fill();
    ctx.fillStyle="rgba(233,213,255,.95)";ctx.beginPath();
    ctx.ellipse(f[0],f[1]-f[2]-2.7,1.1,2.1,0,0,7);ctx.fill();
    glow(f[0],f[1]-f[2]-4,15,"rgba(168,85,247,.9)",.5);});ctx.restore();}
  {const bg=(r.kind==="guest"||r.kind==="luxury")&&roomSpan(r)>=2?bedGeom(r):null;
   if(bg&&bg.lounge){
    drawFireplaceFire(r,q,bg);
    const L=bg.lounge,base=backBase(q),tvY=base-142+BACK_LIFT,tvH=38;
    if(!REDUCED&&!(roomSleepLightsOff(r)&&dark>.35)){
     const sweep=((timeNow*.14+r.id*.37)%1.4)-.2;
     const _tvo=itemOff("room:"+r.id,"loungeTv");
     itemSave(_tvo);
     ctx.beginPath();ctx.rect(L.tvX,tvY,L.tvW,tvH);ctx.clip();
     ctx.fillStyle="rgba(190,220,255,.13)";ctx.beginPath();
     ctx.moveTo(L.tvX+sweep*L.tvW,tvY+tvH);ctx.lineTo(L.tvX+sweep*L.tvW+16,tvY);
     ctx.lineTo(L.tvX+sweep*L.tvW+30,tvY);ctx.lineTo(L.tvX+sweep*L.tvW+14,tvY+tvH);
     ctx.closePath();ctx.fill();ctx.restore();}}}
  if(r.kind==="kitchen"){
   const base=backBase(q);
   if(roomSpan(r)===1){const stp=gridPlace(r,"stove",3,0,2,2);
    const _stc2=itemCenter(stp.claim);rotSave(_stc2.x,_stc2.y,stp.claim,0,stp.dy);
    drawModernCooktop(stp.cx,base-70,.82);ctx.restore();}
   else{const main=roomMainWing(r);
    const stp=gridPlace(r,"stove",gridColOf(r,main.x)+4,0,3,2);
    const _stc2=itemCenter(stp.claim);rotSave(_stc2.x,_stc2.y,stp.claim,0,stp.dy);
    drawModernCooktop(stp.cx,base-70,1);ctx.restore();}}
  if(r.kind!=="guest"&&r.kind!=="luxury")drawVentGrille(q.x+16,q.y+12,r.floor,r);
  if(roomSpan(r)>1&&ROOM_KINDS[r.kind].bookable)
   for(let seg=1;seg<roomSpan(r);seg++)
    drawVentGrille(q.x+seg*190+(crossesElev&&seg>=4-r.idx?190:0)+16,q.y+12,r.floor,r);
  if(r.cameraLvl>0&&cameraLive(r)){
   for(const camPlace of cameraPlacements(r)){
    if(camPlace.corner==="top-middle")continue;
    const bx=camPlace.x,dir=camPlace.dir,by=q.y+14;
    const on=REDUCED||noFlashRoom(r)||Math.sin(timeNow*4+r.id)>0;
    ctx.fillStyle=on?"#ff3b47":"#5e1220";
    ctx.beginPath();ctx.arc(bx-dir*6.4,by-3.2,1.7,0,7);ctx.fill();
    if(on)glow(bx-dir*6.4,by-3.2,11,"rgba(255,59,71,.8)",.55);}}
  if(r.flickerT>0&&!noFlashRoom(r)&&Math.sin(timeNow*23+(r.id||0)*7.3)>-.1){
   ctx.fillStyle="rgba(4,6,14,.55)";
   for(const wing of roomWings(r))ctx.fillRect(wing.x+3,q.y+3,wing.w-6,q.h-6);}
  if(S.phase==="build"&&isGhostRoom(r)&&roomGuestsInside(r).length){
   const pulse2=(REDUCED||noFlashRoom(r))?.5:Math.sin(timeNow*1.7+r.id*2.3)*.5+.5;
   ctx.fillStyle="rgba(90,50,140,"+(pulse2*.08)+")";
   for(const wing of roomWings(r))ctx.fillRect(wing.x+3,q.y+3,wing.w-6,q.h-6);
   ctx.fillStyle="rgba(200,220,245,.16)";
   for(let i=0;i<3;i++){const mx=q.x+38+i*56+(REDUCED?0:Math.sin(timeNow*.7+r.id+i*2)*10);
    ctx.beginPath();ctx.ellipse(mx,q.y+q.h-24-i*5,34,7,0,0,7);ctx.fill();}
   if(!REDUCED&&!noFlashRoom(r)&&Math.sin(timeNow*7+r.id*13)>.86){
    ctx.fillStyle="rgba(4,6,14,.38)";
    for(const wing of roomWings(r))ctx.fillRect(wing.x+3,q.y+3,wing.w-6,q.h-6);}}
 }}
const drawScratchM=[],drawScratchG=[];
function drawSeasonParticles(viewW,viewH,dark,wxNow){
 const seas=seasonNow(),ev=globalEventNow();
 const kind=(ev&&ev.particle)||seas.particle;
 if(kind==="none"||kind==="rain")return; /* rain/storm already drawn */
 const heavy=!!ev&&(ev.key==="blizzard"||ev.key==="longwinter"||ev.key==="bloom"||ev.key==="harvest"||ev.key==="pollen");
 const n=perfLite>=2?12:perfLite?22:(heavy?64:40);
 const fallSpd=kind==="snow"?46:kind==="leaf"?38:kind==="petal"?26:14;
 const tNow=REDUCED?0:timeNow;
 const cols=kind==="petal"?["rgba(255,183,213,.85)","rgba(255,214,232,.85)","rgba(255,255,255,.8)"]
  :kind==="leaf"?["rgba(232,126,45,.9)","rgba(201,74,36,.9)","rgba(240,180,60,.9)"]
  :kind==="snow"?["rgba(255,255,255,.95)"]
  :["rgba(255,236,160,.75)","rgba(255,220,110,.6)"]; /* pollen / summer sparkle */
 for(let i=0;i<n;i++){
  const spanX=viewW+80,spanY=Math.max(200,viewH);
  const px=camX-40+(((i*173)%spanX)+tNow*(kind==="leaf"?22:10)*(1+(i%3)*.3))%spanX
   +Math.sin(tNow*1.3+i*2.1)*(kind==="snow"?10:16);
  const py=camY+(((i*211)%spanY)+tNow*fallSpd*(0.7+(i%4)*.18))%spanY;
  ctx.fillStyle=cols[i%cols.length];
  ctx.globalAlpha=(kind==="pollen"?.35+.4*Math.abs(Math.sin(tNow*2+i)):.55+.35*((i*29)%40)/40)*(1-dark*.35);
  if(kind==="leaf"||kind==="petal"){ctx.save();ctx.translate(px,py);ctx.rotate(tNow*1.6+i);
   ctx.beginPath();ctx.ellipse(0,0,kind==="leaf"?5:4.4,2.6,0,0,7);ctx.fill();ctx.restore();}
  else{ctx.beginPath();ctx.arc(px,py,kind==="snow"?2.4:1.8,0,7);ctx.fill();}}
 ctx.globalAlpha=1;}
function drawDynamicScene(F,cachedRooms){
 const W=F.W,H=F.H,viewW=F.viewW,viewH=F.viewH;
 const dark=F.dark,wxNow=F.wxNow,snapPx=F.snapPx,camYs=F.camYs;
 drawVisTop=camY-44;drawVisBot=camY+viewH+44;
 drawVisLeft=camX-64;drawVisRight=camX+viewW+64;
 drawElevatorCabinBack();
 for(const f of fx){if(f.x<drawVisLeft-130||f.x>drawVisRight+130||f.y<drawVisTop-90||f.y>drawVisBot+90)continue;if(f.kind==="ring"){ctx.strokeStyle="rgba(179,136,255,"+(1-f.t)+")";ctx.lineWidth=4;
   ctx.beginPath();ctx.arc(f.x,f.y,f.r*f.t,0,7);ctx.stroke();}
  else if(f.kind==="soul"){
   const sy=f.y-f.t*76,sx=f.x+(REDUCED?0:Math.sin(f.t*9+f.x)*7);
   ctx.globalAlpha=1-f.t;
   glow(sx,sy-8,30,"rgba(179,136,255,.8)",.5*(1-f.t));
   ctx.fillStyle="rgba(232,240,255,.95)";ctx.beginPath();
   ctx.arc(sx,sy-14,11,Math.PI,0);ctx.quadraticCurveTo(sx+12,sy+2,sx+8,sy+9);
   ctx.lineTo(sx+3,sy+3);ctx.lineTo(sx-2,sy+10);ctx.lineTo(sx-7,sy+3);ctx.lineTo(sx-11,sy+8);
   ctx.quadraticCurveTo(sx-12,sy+1,sx-11,sy-14);ctx.closePath();ctx.fill();
   oniInk(2.6);ctx.stroke();
   oniBeadEyes(sx,sy-15,3.8,1.9,1,0);
   ctx.fillStyle="#5e1220";ctx.beginPath();ctx.ellipse(sx,sy-8.4,2.4,3.2,0,0,7);ctx.fill();
   ctx.fillStyle="#e0c3fc";
   for(let i=0;i<3;i++){const a=f.t*7+i*2.1;
    ctx.beginPath();ctx.arc(sx+Math.cos(a)*17,sy-8+Math.sin(a)*13,1.9,0,7);ctx.fill();}
   ctx.globalAlpha=1;}
  else if(f.kind==="trail"){ctx.fillStyle="rgba(62,230,196,"+(.5*(1-f.t/.8))+")";
   ctx.beginPath();ctx.arc(f.x,f.y,5*(1-f.t/.8)+1.5,0,7);ctx.fill();}
  else if(f.kind==="flake"){const px=f.x+(f.vx||0)*f.t,py=f.y+(f.vy||0)*f.t+125*f.t*f.t;
   ctx.save();ctx.translate(px,py);ctx.rotate((f.rot||0)+f.t*7);
   ctx.globalAlpha=Math.max(0,1-f.t/1.1);ctx.fillStyle=f.col||"#a9743f";
   ctx.fillRect(-2.4,-1.3,4.8,2.6);ctx.restore();ctx.globalAlpha=1;}
  else if(f.kind==="flash"){ctx.fillStyle="rgba(255,240,180,"+(.7*(1-f.t))+")";
   ctx.beginPath();ctx.arc(f.x,f.y,60*f.t+10,0,7);ctx.fill();}}
 drawMess();
 if(!(perfLite>=2&&camZoom<.42))drawJayProps();
 if(cachedRooms)drawRoomEffectsLive();
 drawPathLines();
 draw4DObjects(); /* 🌀 every object's 4D hyper-prism, under everybody */
 drawFootShadows(); /* 👣 little shadow under everybody's feet */
 {const list=drawScratchM;list.length=0;
  for(const m of S.monsters){if(m.type==="doll"){list.push(m);continue;}
   const my=entityY(m);
   if(my>drawVisTop-20&&my<drawVisBot+60&&m.x>drawVisLeft-80&&m.x<drawVisRight+80)list.push(m);}
  list.sort((a,b)=>(entityY(a)-entityY(b))||((isCatBot(a)?1:0)-(isCatBot(b)?1:0)));
  for(const m of list){
   if(m.type==="doll"||m.type==="altar")drawMonster(m);
   else charDraw("monster:"+m.uid,m.x,entityY(m)-59,
    ()=>drawMonster(m),{feetY:entityY(m)});}
  list.length=0;}
 {const list=drawScratchG;list.length=0;
  for(const g of S.guests){const gy=entityY(g);
   if(gy>drawVisTop-20&&gy<drawVisBot+60&&g.x>drawVisLeft-70&&g.x<drawVisRight+70)list.push(g);}
  list.sort((a,b)=>entityY(a)-entityY(b));
  for(const g of list){
   if(g.bodyStage==="morgue")continue;
   if(g.dayHideRoomId!=null&&(g.bodyStage==="dayHidden"||g.state==="fainted"))continue;
   const gy=entityY(g);
   if(completelyHidden(g))ctx.globalAlpha=.45;
   charDraw("guest:"+g.id,g.x,gy-55,
    ()=>drawPerson(g.x,gy,g,{scale:laneScale(gy,g)}),{feetY:gy});
   ctx.globalAlpha=1;}
  list.length=0;}
 drawVampireEyes();
 drawBatVision();
 syncCooks();cooks.forEach(c=>charDraw("cook:"+c.key,c.x,
  entityY(c)-69,()=>drawCook(c),{feetY:entityY(c)}));
 {const sv=syncServant();
  if(sv)charDraw("servant",sv.x,entityY(sv)-75,drawServant,
   {feetY:entityY(sv)});else drawServant();}
 drawElevShadow();
 drawElevatorRounds();
 charDraw("altar",S.altarGuy.x,entityY(S.altarGuy)-56,
  ()=>drawAltarGuy(),{feetY:entityY(S.altarGuy)});
 drawMonsterPhones();
 drawGhostThrows();
 drawSoloWebs();
 drawGhostRoomFog();
 drawGhostRoomSOSDark();
 drawVentFog();
 drawGhostDoorFlakes();
 drawHiredStaff();
 drawFrontLady();
 drawWorkersChilling();
 if(basementDrag||basementMoveId){
  const did=basementDrag?basementDrag.id:basementMoveId,o=basementBlock(did);
  const cell=basementDrag?basementCellAt(basementDrag.wx,basementDrag.wy):{col:o.col,row:o.row};
  /* 🟩 every available slot this room can go into, on every level */
  for(let srow=0;srow<basementDepth();srow++){const sy=BASE_TOP+srow*190;
   if(sy+148<drawVisTop||sy>drawVisBot)continue;
   for(let scol=0;scol+o.span<=BASE_COLS;scol++){
    if(!basementCanPlace(did,scol,srow,o.span))continue;
    const sx=BASE_GX+scol*BASE_SQ,sw=o.span*BASE_SQ;
    if(sx+sw<drawVisLeft||sx>drawVisRight)continue;
    if(scol===o.col&&srow===o.row)continue;
    ctx.fillStyle="rgba(46,230,120,.13)";rr(sx+2,sy+2,sw-4,144,10);ctx.fill();
    ctx.strokeStyle="rgba(46,230,120,.75)";ctx.lineWidth=2.2;rr(sx+2,sy+2,sw-4,144,10);ctx.stroke();
    ctx.fillStyle="#2ee678";ctx.beginPath();ctx.arc(sx+15,sy+15,8,0,7);ctx.fill();
    ctx.fillStyle="#062b16";ctx.font="900 11px system-ui";ctx.textAlign="center";
    ctx.fillText("✓",sx+15,sy+19);ctx.textAlign="left";}}
  /* 🟨 rooms it can ⇄ swap with — same size, or footprint matches the bigger room */
  for(const oid in BASE_DEFS){if(oid===did||!basementVisible(oid))continue;
   const plan=basementSwapPlan(did,oid);
   if(!plan)continue;
   const q=basementRect(oid);
   if(q.x+q.w<drawVisLeft||q.x>drawVisRight||q.y+q.h<drawVisTop||q.y>drawVisBot)continue;
   const ax=BASE_GX+plan.moves[did][0]*BASE_SQ,ay=BASE_TOP+plan.moves[did][1]*190,aw=o.span*BASE_SQ;
   if(ax!==q.x||aw!==q.w){ctx.strokeStyle="rgba(255,200,87,.85)";ctx.lineWidth=2.4;
    ctx.setLineDash([7,5]);rr(ax+2,ay+2,aw-4,144,10);ctx.stroke();ctx.setLineDash([]);}
   ctx.fillStyle="rgba(255,200,87,.16)";rr(q.x+2,q.y+2,q.w-4,144,10);ctx.fill();
   ctx.strokeStyle="#ffc857";ctx.lineWidth=3.4;rr(q.x+2,q.y+2,q.w-4,144,10);ctx.stroke();
   ctx.fillStyle="rgba(40,26,2,.88)";rr(q.x+q.w/2-86,q.y+6,172,24,12);ctx.fill();
   ctx.strokeStyle="#ffc857";ctx.lineWidth=1.6;rr(q.x+q.w/2-86,q.y+6,172,24,12);ctx.stroke();
   ctx.fillStyle="#ffe9a8";ctx.font="900 13px system-ui";ctx.textAlign="center";
   ctx.fillText("⇄ SWAP · "+q.span+" squares"+(plan.same?" · same size":""),q.x+q.w/2,q.y+23);
   ctx.textAlign="left";}
  /* the room being carried / its current slot */
  const gx=BASE_GX+cell.col*BASE_SQ,ggrow=cell.row===0?12:30,gy=BASE_TOP+cell.row*190-ggrow,gw=o.span*BASE_SQ,gh=148+ggrow;
  const ok=basementCanPlace(did,cell.col,cell.row,o.span);
  const overId=basementDrag?basementBlockAt(basementDrag.wx,basementDrag.wy):null;
  const swapPlan=!ok&&overId&&overId!==did?basementSwapPlan(did,overId,cell.col,cell.row)
   :!ok?basementGroupSwapPlan(did,cell.col,cell.row):null;
  ctx.fillStyle=swapPlan?"rgba(255,200,87,.30)":ok?"rgba(62,230,196,.25)":"rgba(255,59,71,.28)";
  rr(gx,gy,gw,gh,10);ctx.fill();
  ctx.strokeStyle=swapPlan?"#ffc857":ok?"#3ee6c4":"#ff3b47";ctx.lineWidth=3.4;rr(gx,gy,gw,gh,10);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 14px system-ui";ctx.textAlign="center";
  ctx.fillText(BASE_DEFS[did].icon+" "+o.span+" squares · level "+(cell.row+1)+
   (swapPlan?" · ⇄ SWAP":ok?" · ✓ fits here":overId&&overId!==did?" · ✕ cannot swap":" · NO CLEARANCE"),gx+gw/2,gy+24);
  ctx.textAlign="left";}
 drawSecurityDrone();
 drawOctopusDemons();
 {const bt=syncButler();
  charDraw("butler",bt.x,entityY(bt)-75,drawSecurityGuard,
   {feetY:entityY(bt)});}
 drawPhoneTorches();drawSpeechBubbles();
 if(S.spirit.riding)charDraw("player",S.spirit.x,
  entityY(S.spirit)-56,drawTrickster,{feetY:entityY(S.spirit)});
 drawElevatorOperator();
 draw4DEntities(); /* 🌀 every person's + monster's 4D hyper-prism */
 drawElevatorFront();
 drawOfficeElevatorDoor(); /* 🚪🪵 wooden door on the gold line, office⇄elevator */
 ctx.fillStyle=S.phase==="night"?"rgba(255,230,180,.34)":"rgba(255,255,255,.4)";
 for(let i=0;i<(perfLite>=2?10:34);i++){const mx=280+((i*173+timeNow*(6+i%5))%2150);
   if(mx<drawVisLeft||mx>drawVisRight)continue;
   const my=camY+40+((i*97)%Math.max(200,viewH-80))+Math.sin(timeNow*.7+i*1.9)*9;
   ctx.globalAlpha=.25+((i*29)%50)/90;ctx.beginPath();ctx.arc(mx,my,1.7,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 if(!S.spirit.riding){
  if(S.spirit.sleeping||S.spirit.officeResting)drawTrickster();
  else charDraw("player",S.spirit.x,entityY(S.spirit)-56,
   drawTrickster,{feetY:entityY(S.spirit)});}
 drawKnifePrompts();
 drawEscapeHighlights(); /* 🏃 escaping person stays lit up so you can find them */
 drawBatFlock();
 ctx.font="800 14px system-ui";ctx.textAlign="center";
 ctx.lineJoin="round";ctx.lineWidth=4;ctx.strokeStyle="rgba(5,6,12,.72)";
 let floatDrawn=0;for(const f of floaters){if(f.x<drawVisLeft-90||f.x>drawVisRight+90)continue;
  if(perfLite>=2&&++floatDrawn>10)break;
  ctx.globalAlpha=1-f.t/1.6;ctx.fillStyle=f.color;ctx.strokeText(f.txt,f.x,f.y-f.t*38);ctx.fillText(f.txt,f.x,f.y-f.t*38);}
 ctx.globalAlpha=1;ctx.textAlign="left";
 drawSeasonParticles(viewW,viewH,dark,wxNow);
 if(wxNow.kind==="storm"){ctx.strokeStyle="rgba(160,190,255,.35)";ctx.lineWidth=1.4;ctx.beginPath();
  for(let i=0;i<(REDUCED?24:perfLite?36:90);i++){const rx=camX-40+((i*137+timeNow*420)%(viewW+80)),ry=camY+((i*89+timeNow*640)%Math.max(200,viewH));
   ctx.moveTo(rx,ry);ctx.lineTo(rx-5,ry+15);}ctx.stroke();}
 ctx.save();ctx.translate(-snapPx(camX*.22),-(camYs-108));drawForeground(viewW);ctx.restore();
 drawOniOverlay(viewW,viewH);
 drawPastWallItems(); /* 🧱 past-the-wall items stay findable */
 drawRotRing(); /* ⟳ 360° ring on the picked-up item */
 ctx.restore();
 {const warm=S.phase==="build"?Math.sin(Math.PI*clamp((S.clock-16)/5,0,1)):0;
  const oKey=W+"x"+H+"|"+Math.round(dark*24)+"|"+Math.round(warm*24);
  if(overlayCache.key!==oKey){
   const ow=Math.max(2,W>>2),oh=Math.max(2,H>>2);
   if(!overlayCache.cv)overlayCache.cv=document.createElement("canvas");
   const oc=overlayCache.cv;oc.width=ow;oc.height=oh;
   const g2=oc.getContext("2d");g2.clearRect(0,0,ow,oh);
   if(warm>.02){const wg2=g2.createLinearGradient(0,0,0,oh);
    wg2.addColorStop(0,"rgba(255,140,80,"+(.05*warm)+")");
    wg2.addColorStop(1,"rgba(255,110,60,"+(.17*warm)+")");
    g2.fillStyle=wg2;g2.fillRect(0,0,ow,oh);}
   if(dark>.02){const vg=g2.createRadialGradient(ow/2,oh/2,oh*.35,ow/2,oh/2,oh*.95);
    vg.addColorStop(0,"rgba(2,4,12,"+(.16*dark)+")");vg.addColorStop(1,"rgba(2,4,12,"+(.55*dark)+")");
    g2.fillStyle=vg;g2.fillRect(0,0,ow,oh);
    const mg=g2.createLinearGradient(ow,0,ow*.35,oh);
    mg.addColorStop(0,"rgba(150,180,255,"+(.13*dark)+")");mg.addColorStop(1,"rgba(150,180,255,0)");
    g2.fillStyle=mg;g2.fillRect(0,0,ow,oh);}
   if(dark<.98){const sg=g2.createLinearGradient(0,0,0,oh);
    sg.addColorStop(0,"rgba(255,236,190,"+(.10*(1-dark))+")");sg.addColorStop(1,"rgba(255,236,190,0)");
    g2.fillStyle=sg;g2.fillRect(0,0,ow,oh);}
   const eg=g2.createLinearGradient(0,0,ow,0);
   eg.addColorStop(0,"rgba(2,4,12,.26)");eg.addColorStop(.12,"rgba(2,4,12,0)");
   eg.addColorStop(.88,"rgba(2,4,12,0)");eg.addColorStop(1,"rgba(2,4,12,.26)");
   g2.fillStyle=eg;g2.fillRect(0,0,ow,oh);
   overlayCache.key=oKey;}
  if(!(perfLite>=2||(perfLite>=1&&dark<.05&&warm<.05)))ctx.drawImage(overlayCache.cv,0,0,W,H);    }
}
function clockTxt(){if(S.phase==="over")return "Dark";
 const c=S.clock==null?6:S.clock;let h=Math.floor(c)%24,m=Math.floor((c%1)*60);
 const ap=h>=12?"PM":"AM";let hh=h%12;if(hh===0)hh=12;
 return (S.phase==="night"?"🌙 ":c>=19?"🌆 ":c>=AFTERNOON_START?"🌇 ":"☀️ ")+hh+":"+(m<10?"0":"")+m+" "+ap;}
let weatherCache={key:"",val:null};
function weatherNow(){
 const clock=S.clock||6,block=Math.floor((((clock)+24)%24)/4);
 const seas=seasonNow(),ev=globalEventNow();
 const key=(S.night||1)+"|"+block+"|"+S.phase+"|"+Math.floor(clock*4)+"|"+seas.key+"|"+(ev?ev.key:"");
 if(weatherCache.key===key)return weatherCache.val;
 const h=hashStr("wx|"+S.night+"|"+block),roll=h%100,night=S.phase==="night";
 const w=seas.wx;
 let kind=roll<w[0]?"clear":roll<w[1]?"cloudy":roll<w[2]?"windy":roll<w[3]?"fog":roll<w[4]?"rain":"storm";
 const curve=Math.sin((((clock)-6)/24)*Math.PI*2)*5;
 const evTemp=globalEventsActive().reduce((a,e)=>a+(e.tempAdd||0),0);
 let temp=Math.round(clamp(17+seas.tempAdd+evTemp+curve+((h>>5)%5)-2,-4,42));
 if(ev&&ev.wxForce&&hashStr("wxforce|"+S.night+"|"+block)%100<ev.wxForce[1])kind=ev.wxForce[0];
 if(kind==="rain"&&temp<=3)kind="snow"; /* winter rain falls as snow */
 if(kind==="snow"&&temp>3)kind="rain";
 const def={clear:night?["🌙","Clear"]:(clock>=19?["🌆","Sunset"]:clock>=AFTERNOON_START?["🌇","Afternoon"]:["☀️","Sunny"]),cloudy:["☁️","Cloudy"],windy:["💨","Windy"],
  fog:["🌫️","Foggy"],rain:["🌦️","Rain"],storm:["⛈️","Storm"],snow:["🌨️","Snow"]}[kind];
 const adj={clear:3,cloudy:0,windy:-1,fog:-2,rain:-3,storm:-2,snow:-2}[kind];
 temp=Math.round(clamp(temp+adj,-4,42));
 const val={kind,icon:def[0],label:def[1],temp,season:seas.key};
 weatherCache={key,val};return val;}
function radarNow(){
 const heat=clamp(Math.round(S.heat||0),0,100);
 const policeHere=S.guests.some(g=>g.type==="police"&&g.state!=="dead"&&g.state!=="gone");
 const securityHere=S.guests.some(g=>g.type==="security"&&g.state!=="dead"&&g.state!=="gone");
 if(policeHere)return{heat,cls:"danger",lab:"POLICE HERE"};
 if(heat>=68)return{heat,cls:"danger",lab:"Police coming"};
 if(heat>=55)return{heat,cls:"warn",lab:"Police near"};
 if(heat>=40||securityHere)return{heat,cls:"warn",lab:"Security watch"};
 if(heat>=25)return{heat,cls:"warn",lab:"Rumours"};
 return{heat,cls:"",lab:"Clear"};}
function chatterLines(){
 const lines=[],bucket=Math.floor(timeNow/20);
 const people=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone")
  .sort((a,b)=>(b.fear||0)-(a.fear||0)).slice(0,5);
 for(const g of people){
  const inside=roomInsideGuest(g),own=guestRoom(g);
  const where=g.state==="dining"||g.state==="seekDining"?"🍽️ dining hall"
   :inside?"Room "+inside.num:own&&g.floor===own.floor?"Room "+own.num:floorLabel(g.floor);
  const fear=Math.round(g.fear||0),pickQ=arr=>arr[hashStr(g.id+"|"+bucket)%arr.length];
  let line;
  if(g.type==="police")line="🚔 "+g.name+" · "+where+": “Police. We're investigating the disappearances.”";
  else if(g.type==="security")line="🔦 "+g.name+" · "+where+": “Patrolling. Nothing gets past me.”";
  else if(g.esc)line="🔥 "+g.name+" · fire escape: “Down, down, down!” · fear "+fear;
  else if(g.state==="flee"||g.state==="fleeCore")line="🏃 "+g.name+" · "+where+": “LET ME OUT!” · fear "+fear;
  else if(g.state==="fainted")line="💫 "+g.name+" fainted · "+where+" · fear "+fear;
  else if(g.asleep||g.state==="sleep")line="💤 "+g.name+" · "+where+" sleep-talking… fear "+fear;
  else if(g.tourVisitor)line="🎟️ "+g.name+" · "+where+": “"+pickQ(fear>=25&&fear<=50
    ?["This tour is amazing!","I love this terror!","Best haunted motel ever!","Scare me more!"]
    :fear<25?["Did that portrait just move?","I felt a cold spot…","It's scary in here…","My heart is pounding…"]
    :fear<65?["Okay… that's enough now.","My heart is pounding…","It's getting too real…"]
    :["LET ME OUT!","That's real! That's really real!","I want to go home…"])
   +"” · fear "+fear;
  else if(g.state==="dining"||g.state==="seekDining")line="🍽️ "+g.name+" · dining hall: “"+pickQ(fear>=45?["Did you hear that last night?","I'm not sleeping here again…","Something watches us eat."]:["Nice dinner…","Room "+(own?own.num:"?")+" is lovely.","Great little motel, this."])+"” · fear "+fear;
  else line="💬 "+g.name+" · "+where+": “"+pickQ(fear>=65
     ?["Something is in here with me!","I want to go home…","It whispered my name!"]
    :fear>50?["This place feels cold…","Did you hear that?","The lights keep flickering…"]
    :fear>=25?["This terror is brilliant!","I'm scared and I love it!","Best haunted house ever!"]
    :["Nice and quiet here.","Time for a rest.","What a spooky little motel."])
   +"” · fear "+fear;
  lines.push(line);}
 if(timeNow<doorGreet.until)lines.unshift("🤵 Front door man: “"+doorGreet.txt+"”");
 {const users=monsterPhoneUsers();
  for(let k=0;k<Math.min(2,users.length);k++){
   const u=users[(bucket+k)%users.length],a=phoneActivity(u);
   lines.push("📱 "+u.label+" on "+a.app.nm+": “"+a.txt+"”");}}
 if(!lines.length)lines.push("💬 Motel quiet — nobody talking yet.");
 {const bal=balanceNow();
  if(bal.state==="underfed")lines.push("👹💬 Monsters: “We're starving. Book more guests or sign a contract.” · ⚖️ "+bal.label);
  else if(bal.state==="overhunted")lines.push("🧳💬 Guests whisper: “Too many monsters here. Tell everyone.” · ⚖️ "+bal.label);
  else lines.push("⚖️ Balance: "+bal.label+".");}
 for(const l of (S.log||[]).slice(0,3))if(l&&l.t)lines.push("📰 "+l.t);
 return lines;}
function motelRating(){
 const bookable=S.rooms.filter(r=>r.repaired&&ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].bookable);
 const avgLvl=bookable.length?bookable.reduce((a,r)=>a+(r.lvl||1),0)/bookable.length:1;
 const lux=S.rooms.filter(r=>r.repaired&&r.kind==="luxury").length;
 const decorAvg=bookable.length?bookable.reduce((a,r)=>a+roomDecor(r).length,0)/bookable.length:0;
 const kitchens=S.rooms.filter(r=>r.repaired&&r.kind==="kitchen");
 const kitchenSpan=kitchens.length?Math.max.apply(null,kitchens.map(roomSpan)):0;
 const mess=(S.mess||[]).length;
 const service=clamp(clamp(avgLvl-1,0,1)*25+clamp(lux/3,0,1)*15+clamp(decorAvg/2,0,1)*20
  +(kitchenSpan?10+clamp(kitchenSpan-1,0,2)*2.5:0)+(diningUnlocked()?10:0)
  +clamp(hiredTotal()/3,0,1)*15-mess*2,0,100);
 const people=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
 const avgFear=people.length?people.reduce((a,g)=>a+(g.fear||0),0)/people.length:0;
 const fear=people.length?people.reduce((a,g)=>{const f=g.fear||0;
   return a+(f<25?f/25*80:f<=50?80+(f-25)/25*20:f<65?100-(f-50)/15*45:Math.max(15,55-(f-65)*1.15));},0)/people.length:0;
 const zones=fearZoneCounts(people);
 const avgHappy=people.length?people.reduce((a,g)=>a+happyOf(g),0)/people.length:0;
 const happy=people.length?people.reduce((a,g)=>{
  let h=35;const room=guestRoom(g),f=g.fear||0;
  if(room){if(room.kind==="luxury")h+=15;if(room.kind==="bunk")h-=12;h+=clamp((room.lvl||1)-1,0,2)*5;
   h+=clamp(roomDecor(room).length,0,3)*4;}
  if(g.state==="dining"||g.state==="tourDining")h+=10;
  if(g.tourVisitor){if(f>=25&&f<=50)h+=18;else if(f>=65)h-=(f-65)*1.1;}
  else if(f>=25&&f<=50)h+=14;else if(f<25)h+=6;else if(f>=65)h-=(f-65)*1.1;
  if(g.asleep)h+=5;
  if(g.state==="fainted")h-=25;
  if(g.hypnotised)h-=10;
  h-=Math.min(15,mess*2);
  return a+clamp((clamp(h,0,100)+happyOf(g))/2,0,100);},0)/people.length:0;
 const score=(service+fear+happy*HAPPY_RISE)/(2+HAPPY_RISE)*clamp(.7+ensureBalance().word/100*.6,.7,1.3),stars=clamp(score/20,0,5);
 return {service:service,fear:fear,happy:happy,score:score,stars:stars,
  people:people.length,avgFear:avgFear,avgHappy:avgHappy,zones:zones,
  feeMult:1+stars*0.04};}
function starsTxt(stars){const full=Math.round(clamp(stars,0,5));
 return "★".repeat(full)+"☆".repeat(5-full);}
let topBarSig="",topBarAt=0,topBarDur=90,topBarStart=0;
function renderTopBar(){
 try{
  const nowEl=$("topNow"),track=$("topTickerTrack");
  if(!nowEl||!track||typeof S==="undefined"||!S)return;
  const wx=weatherNow(),seas=seasonNow();
  const phase=S.over?"💀 Core fallen":S.phase==="night"?"🌙 Night hunt":S.timeHold==="dawn"?"⏸ Dawn — press ▶":S.timeHold==="closeup"?"⏸ Close-up — press 🌙":"☀️ Daytime";
  const nowHtml="<b>📅 Day "+S.night+" · "+clockTxt()+"</b><span>"+wx.icon+" "+wx.label+" "+wx.temp+"° · "+seas.icon+" "+seas.label+" Yr "+seas.year+"</span>";
  if(nowEl._h!==nowHtml){nowEl._h=nowHtml;nowEl.innerHTML=nowHtml;
   nowEl.title="Day "+S.night+" · "+clockTxt()+" · "+phase+" · "+wx.icon+" "+wx.label+" "+wx.temp+"° · "+seasonTxt();}
  const nowMs=performance.now();
  if(topBarSig&&nowMs-topBarAt<3500)return;
  topBarAt=nowMs;
  const rate=motelRating(),bal=balanceNow(),radar=radarNow();
  try{const _pp=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
   const _af=_pp.length?Math.round(_pp.reduce((a,g)=>a+(g.fear||0),0)/_pp.length):0;
   const _fb=$("picFearBar");if(_fb)_fb.style.width=clamp(_af,0,100)+"%";
   const _st=$("picStars");if(_st)_st.textContent=rate.stars.toFixed(1);
   const _po=$("picPolice");if(_po)_po.textContent=Math.round(radar.heat)+"%";
   const _co=$("picCoins");if(_co)_co.textContent=Math.floor(S.cash).toLocaleString();
   const _rq=(S.requests||[]).length;
   for(const _id of["picCheckBadge","picTaskBadge"]){const _b=$(_id);
    if(_b){_b.hidden=!_rq;_b.textContent=_rq;}}
   const _dock=$("picDock");
   if(_dock)_dock.hidden=(bootMode==="startup"||!$("gameMenu").hidden||pcOpen
    ||document.body.classList.contains("clean"));
  }catch(e){}
  const people=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
  const avgF=people.length?Math.round(people.reduce((a,g)=>a+(g.fear||0),0)/people.length):0;
  const avgH=people.length?Math.round(people.reduce((a,g)=>a+happyOf(g),0)/people.length):0;
  const repaired=S.rooms.filter(r=>r.repaired).length;
  const cams=S.rooms.reduce((a,r)=>a+cameraCount(r),0);
  const ev=globalEventNow(),warn=globalWarning();
  const items=[
   phase+" · 📅 Day "+S.night+" · "+clockTxt(),
   wx.icon+" "+wx.label+" "+wx.temp+"° · "+seas.icon+" "+seas.label+", Year "+seas.year+" (day "+seas.dayInSeason+" of "+SEASON_DAYS+")"+(ev?" · 🌍 "+ev.icon+" "+ev.label+" — no one comes until it ends":warn?" · 📺 "+warn.ev.icon+" "+warn.ev.label+" in "+warn.days+" day"+(warn.days===1?"":"s"):""),
   "💵 "+fmt$(S.cash)+" · 👻 "+Math.floor(S.ess)+" · ✨ "+(S.souls||0)+" · 🩸 "+(S.blood||0),
   "😱 "+avgF+" · 😊 "+avgH+" · ⭐ "+starsTxt(rate.stars)+" "+rate.stars.toFixed(1)+"/5",
   bal.icon+" "+bal.label+" · 👹 "+bal.monsters+" · 🧳 "+people.length,
   "🚔 "+radar.heat+"% "+radar.lab+" · 🔥 "+Math.round(S.heat||0)+"/100",
   "🫀 "+Math.ceil(S.coreHP)+"/"+S.coreMax+" · ⭐ Lv"+(S.level||1)+" "+Math.floor(S.xp||0)+"/"+xpNextForLevel(S.level||1)+" XP",
   "🛏️ "+freeBeds()+" free"+(freeBeds()?" ✅":" 🚫")+" · 🏨 "+repaired+"/"+S.rooms.length+" · 📹 "+cams,
   "🎟️ "+(tourOpenNow()?"OPEN":"closed")+" · 🛎️ "+(customersOpen()?"welcome":"closed")+" · 🍳 "+(kitchenOpen()?"OPEN":"CLOSED")+" · 🛍️ "+(shopOpen()?"OPEN":"CLOSED"),
   "💼 "+hiredTotal()+" · ☠️ "+(S.kills||0)+" · 🏃 "+(S.fled||0)+" · 🌅 "+(S.survived||0),
   (()=>{const sp=basementEmptySpaces(),lk=sp.filter(x=>!x.unlocked).length;
    return "🏚️ Basement: "+lk+" 🔒 ("+fmt$(basementSpaceCost())+") · "+(sp.length-lk)+" open";})()
  ];
  for(const line of chatterLines())items.push(line);
  const txt=items.join("   ◆   ")+"   ◆   ";
  if(txt===topBarSig)return;
  const progress=topBarDur?(((nowMs-topBarStart)/1000)%topBarDur)/topBarDur:0;
  topBarSig=txt;
  $("topTickerText").textContent=txt;
  $("topTickerText2").textContent=txt;
  topBarDur=Math.max(45,Math.min(200,txt.length*.30));
  track.style.animationDuration=topBarDur+"s";
  track.style.animationDelay=(-progress*topBarDur)+"s";
  topBarStart=nowMs-progress*topBarDur*1000;
 }catch(e){/* the bar must never break the game or a save */}
}
function updateHUD(){
 syncTimeHoldBtn();
 renderTopBar();
 renderWorldIcons();
}
function costTxt(cash,ess,souls){const p=[];if(cash)p.push(fmt$(cash));if(ess)p.push(ess+" essence");if(souls)p.push(souls+" soul"+(souls>1?"s":""));return p.join(" + ")||"Free";}
function basementBlockCards(){
 let h="";
 for(const id in BASE_DEFS){
  if(id==="decoy"&&!(S.build&&S.build.decoy>0))continue;
  const def=BASE_DEFS[id],o=basementBlock(id),maxed=o.span>=BASE_MAX_SPAN,can=!maxed&&basementCanPlace(id,o.col,o.row,o.span+1),ec=basementExpandCost(o);
  h+='<div class="card"><h3>'+def.icon+" "+def.label+' <span class="lvl">'+o.span+" squares"+(maxed?" · ⭐ MAX":"")+" · basement level "+(o.row+1)+'</span></h3>'+
   '<p>'+(maxed?"⭐ <b>4 squares — the maximum of any room.</b> That is it, it never goes any higher; to have more, <b>make a whole new room</b>.":"Upgrading the room itself <b>expands it one square to the right</b>, connected onto itself — expansion only goes one way, up to <b>4 squares, the maximum of any room</b> (after that, make a whole new room) — needs <b>clearance</b>: "+(can?"✅ the square to its right is clear, ready to expand to <b>"+(o.span+1)+" squares</b>.":"🚫 the square to its right is blocked — move stuff out of the way first (hold and drag it), then upgrade."))+
   ' <b>Hold it in the motel and drag</b> to move it anywhere in the basement ('+basementDepth()+" levels down — same as you can go up), or press Move then tap where it goes. While you are moving it, <b>🟩 green slots show every place it can go</b> and <b>🟨 gold ⇄ rooms can swap with it</b> — same size swaps straight over; a bigger room only swaps with a smaller one when clear squares beside it make the footprint match the bigger room.</p>"+
   '<div class="row">'+(maxed?'<button class="primary" disabled>⭐ Max — 4 squares</button>':'<button class="primary" data-base-upgrade="'+id+'" '+(can&&canAfford(ec.cash,ec.ess,0)?"":"disabled")+'>⬆️ Upgrade · expand +1 square → '+(o.span+1)+' · '+costTxt(ec.cash,ec.ess,0)+'</button>')+
   '<button data-base-move="'+id+'">✋ Move</button></div></div>';}
 return h;}
function basementSpacesCard(){
 const spaces=basementEmptySpaces(),locked=spaces.filter(x=>!x.unlocked),
  open=spaces.filter(x=>x.unlocked),cost=basementSpaceCost(),
  next=locked[0]||null;
 return '<div class="card"><h3>🏚️🔒 Empty basement spaces '+(locked.length?'<span class="lvl">'+locked.length+" boarded · "+open.length+" unlocked empty</span>":'<span class="lvl">all unlocked</span>')+'</h3>'+
  '<p>Every empty 2-square spot in the basement is a <b>boarded-up empty room</b>, like the boarded rooms up top. <b>Pay to unlock it</b> and those squares become usable space — move a room into them, swap into them, or upgrade a room into them. Tap any boarded space in the motel twice to unlock that exact one'+(next?', or unlock the next one (basement level '+(next.row+1)+") here.":".")+'</p>'+
  (next?'<div class="row"><button class="primary" data-unlock-space="'+next.col+","+next.row+'" '+(canAfford(cost,0,0)?"":"disabled")+">🔓 Unlock empty space · level "+(next.row+1)+" · "+fmt$(cost)+"</button></div>"
       :'<p>✅ Every empty space in the basement is unlocked.</p>')+"</div>";}
function basementShopCards(){
 const ml=S.basement.morgueLvl||0,tl=S.basement.tableLvl||0;
 const mc=ml<3?MORGUE_COSTS[ml+1]:null,tc=tl<2?TABLE_COSTS[tl+1]:null;
 return '<div class="card"><h3>❄️ Morgue '+(ml?'<span class="lvl">Lv '+ml+" · "+morgueBodies().length+"/"+morgueCap()+" stored</span>":'<span class="lvl">for sale</span>')+'</h3>'+
  '<p>Store bodies cool and fresh in your basement — cold blue walls, a steel wall of body drawers with toe-tag feet, a sheeted gurney under the hanging lamp. In the morgue drawers their <b>fear bar stops draining</b> (out of the morgue it loses <b>1 point every 5 seconds</b>, faster the longer unfrozen) + <b>+'+FROZEN_BONUS+' purer fear quality</b>. '+(ml?"Capacity <b>"+morgueCap()+" bodies</b>.":"Lv1 stores <b>4 bodies</b> (upgrade to 8, then 14).")+' It does not show everything at once: <b>each morgue upgrade puts more in</b> (Lv1 small 2×2 drawer bank + gurney → Lv2 3×3 bank, instrument tray + clipboard → Lv3 full 4×4 drawer wall + white-sheet table), and <b>widening the room to 4 squares connects the examination table + sink section on</b>. <b>Four squares is the maximum of any room</b> — it never goes higher; after that, make a whole new room.</p>'+
  '<div class="row"><button class="primary" data-buy-basement="morgue" '+(!mc||!canAfford(mc.cash,mc.ess,0)?"disabled":"")+">"+(mc?(ml?"⬆️ Upgrade morgue (stores "+MORGUE_CAPS[ml+1]+")":"🛒 Buy morgue")+" · "+costTxt(mc.cash,mc.ess,0):"⭐ Max level")+"</button></div></div>"+
  '<div class="card"><h3>🔪 Chopping board '+(tl?'<span class="lvl">Lv '+tl+"</span>":'<span class="lvl">for sale</span>')+'</h3>'+
  '<p>The butcher\'s room — wooden chopping table, red apron, cleaver, meats hanging on the rail. <b>💫 Knocked-out people</b> the hunters gather here get <b>chopped up and put into the 🧊 freezer</b> as 🥩 steak / meat + 🩸 blood (more fear = more meat; Lv2 chops finer, more again). <b>Dead bodies</b> chopped here gain fear quality: whole body → <b>🔪 chopped +'+CHOP_BONUS[1]+'</b>'+(tl>=2?" → <b>🔪 chopped fine +"+CHOP_BONUS[2]+"</b>":" (Lv2: <b>🔪 chopped fine +"+CHOP_BONUS[2]+"</b>)")+', then go into the ❄️ morgue freezer drawers so the fearness stops trickling. Stacks with ❄️ freezing, capped at <b>100 maximum fear</b>.</p>'+
  '<div class="row"><button class="primary" data-buy-basement="table" '+(!tc||!canAfford(tc.cash,tc.ess,0)?"disabled":"")+">"+(tc?(tl?"⬆️ Upgrade chopping board — chop finer":"🛒 Buy chopping board")+" · "+costTxt(tc.cash,tc.ess,0):"⭐ Max level")+"</button></div></div>"+basementSpacesCard()+basementBlockCards();}
function bindBasement(d){
 d.querySelectorAll("[data-base-upgrade]").forEach(b=>b.onclick=()=>{upgradeBasementBlock(b.dataset.baseUpgrade);renderDrawer();});
 d.querySelectorAll("[data-base-move]").forEach(b=>b.onclick=()=>{basementMoveId=b.dataset.baseMove;
  const def=BASE_DEFS[basementMoveId];
  logMsg("✋🏚️ Moving "+def.icon+" "+def.label+" ("+basementBlock(basementMoveId).span+" squares) — 🟩 green slots show every place it can go on all "+basementDepth()+" basement levels: tap one and it goes there. 🟨 Gold ⇄ rooms can swap with it: same size swaps straight over, a bigger room only swaps with a smaller one when clear squares beside it make the footprint match the bigger room. Tap the room itself to cancel.","good");
  if(pcOpen)closeComputer();});
 d.querySelectorAll("[data-buy-basement]").forEach(b=>b.onclick=()=>buyBasement(b.dataset.buyBasement));
 d.querySelectorAll("[data-unlock-space]").forEach(b=>b.onclick=()=>{
  const parts=b.dataset.unlockSpace.split(",");unlockBasementSpace(+parts[0],+parts[1]);renderDrawer();});
 d.querySelectorAll("[data-body-store]").forEach(b=>b.onclick=()=>storeBody(S.guests.find(g=>g.id===+b.dataset.bodyStore)));
 d.querySelectorAll("[data-body-chop]").forEach(b=>b.onclick=()=>chopBody(S.guests.find(g=>g.id===+b.dataset.bodyChop)));
 d.querySelectorAll("[data-body-sac]").forEach(b=>b.onclick=()=>sacrificeBody(S.guests.find(g=>g.id===+b.dataset.bodySac)));
 d.querySelectorAll("[data-body-carry]").forEach(b=>b.onclick=()=>startCarryBody(S.guests.find(g=>g.id===+b.dataset.bodyCarry)));
 d.querySelectorAll("[data-body-drop]").forEach(b=>b.onclick=()=>dropBody());
 const sl=d.querySelector("[data-sleep-bed]");if(sl)sl.onclick=()=>goActualBed();
 const ra=d.querySelector("[data-ritual-all]");if(ra)ra.onclick=()=>sacrificeAllBodies();}
function addBoardedFloor(){
 const n=expansionRoomsNext();if(n<=0)return null;
 const oldRoof=roofFloor();
 const ents=[S.spirit,S.altarGuy].concat(S.guests||[],S.monsters||[],cooks||[],servant?[servant]:[]);
 for(const m of (S.monsters||[]))if(m.type==="doll"&&Array.isArray(m.dolls))ents.push(...m.dolls);
 for(const e of ents){if(!e)continue;
   if(e.floor===oldRoof){e.floor=oldRoof+1;if(!e.riding&&e.floatY==null)e.y=FLOOR_Y[oldRoof+1];}
   if(e.tfloor===oldRoof)e.tfloor=oldRoof+1;
   if(e.lookFloor===oldRoof)e.lookFloor=oldRoof+1;
   if(e.elevDest===oldRoof)e.elevDest=oldRoof+1;
   if(e.ty===FLOOR_Y[oldRoof])e.ty=FLOOR_Y[oldRoof+1];}
 for(const mm of (S.mess||[]))if(mm.floor===oldRoof)mm.floor=oldRoof+1;
 [elev,backElev].forEach(cab=>{if(!cab)return;
   if(cab.floor===oldRoof){cab.floor=oldRoof+1;cab.y=FLOOR_Y[oldRoof+1];}
   if(cab.dest===oldRoof)cab.dest=oldRoof+1;});
 const fl=maxFloor()+1,firstId=S.rooms.reduce((a,r)=>Math.max(a,(r.id||0)+1),0),nums=[];
 for(let i=0;i<n;i++){const num=(fl+1)*100+i+1;nums.push(num);
   S.rooms.push({id:firstId+i,floor:fl,idx:i,num:num,repaired:false,haunt:0,kind:"guest",trap:null,trapCd:0,lvl:1,decor:[],locked:false,lockT:0,lockCd:0,coldT:0,flickerT:0,cameraLvl:0,cameraOn:true,cameraDisabledT:0});}
 return{fl:fl,n:n,nums:nums};}
function claimLevelFloors(){
 if(!S||S.over)return 0;
 if(!Array.isArray(S.levelFloorsClaimed))S.levelFloorsClaimed=[];
 let got=0;
 for(let m=10;m<=(S.level||1);m+=10){
   if(S.levelFloorsClaimed.includes(m))continue;
   S.levelFloorsClaimed.push(m);
   const added=addBoardedFloor();
   if(added){got++;
     logMsg("⭐🏙️ Fear level "+m+" — FREE FLOOR! A new row of "+added.n+" boarded motel room(s) ("+added.nums.join(", ")+") on top of the tower, ready to build. The 🕯️ sacrificing altar/shrine and your 🛏️ bedroom with your 🫀 core moved up and are still on top of the building.","good");
     floater(CIRCLE.x,ritualY()-150,"⭐🏙️ FREE FLOOR — basement gains a level down too!","#ffc857");
     fx.push({x:CIRCLE.x,y:ritualY()-60,t:0,kind:"ring",r:150});}
   else logMsg("⭐🏙️ Fear level "+m+" — the tower is already complete at "+MAX_ROOMS+" rooms, so no new floor. The 🕯️ shrine stays on top.","warn");}
 if(got){beep(523,.3,"triangle",.05);setTimeout(()=>beep(784,.35,"triangle",.05),160);
   updateHUD();renderDrawer();renderRoomMenu();
   if(enteredGame){autoSaveNow();save();}}
 return got;}
function buyFloor(){
 const n=expansionRoomsNext();
 if(n<=0){logMsg("🏙️ Your Hell Motel skyscraper is complete — "+MAX_ROOMS+" rooms, the city maximum.","warn");return false;}
 const c=expansionCost();
 if(!canAfford(c.cash,c.ess,0)){logMsg("🏙️ Building the next floor costs "+costTxt(c.cash,c.ess,0)+" — you have "+fmt$(S.cash)+" and "+Math.floor(S.ess)+" essence.","warn");return false;}
 pay(c.cash,c.ess,0);
 const added=addBoardedFloor();if(!added)return false;
 logMsg("🏙️🏗️ New floor built on top of the Hell Motel — "+floorLabel(added.fl)+" with "+added.n+" boarded room(s): "+added.nums.join(", ")+", and the 🕯️ sacrificing altar/shrine moved up — always on top. Now "+S.rooms.length+"/"+MAX_ROOMS+" rooms. Tap a boarded room up there to fix/build it.","good");
 beep(523,.3,"triangle",.05);setTimeout(()=>beep(784,.35,"triangle",.05),160);
 autoSaveNow();
 updateHUD();renderDrawer();renderRoomMenu();save();return true;}
function expansionCardHtml(){
 const n=expansionRoomsNext(),c=expansionCost(),fl=maxFloor()+1;
 return '<div class="card"><h3>🏙️ Skyscraper expansion — build a floor</h3><p>Your motel is a <b>long tall city skyscraper</b>: <b>'+S.rooms.length+"/"+MAX_ROOMS+" rooms</b> on <b>"+maxFloor()+" tower floors</b> over the main floor (⟳ revolving doors · waiting area by the revolving doors (walk-ins wait here — couches removed for now, to be replaced soon) · separate office (desk with its back laid down flat against the purple wall, computer) · 🛗 elevator lobby in its own column with a little corridor each side on every floor (no room behind the shaft) · 🤵 front door man by the revolving doors, always greeting people about the weather · 🍽️ dining / meeting hall as big as the two rooms above it · 🏚️🏚️ two spare boarded rooms (101 + 102) beside it to build like a kitchen · ✨🪜 fancy gold-and-red FRONT and BACK staircases crisscrossing front to back — stairs, gap, stairs, gap — everyone has full access to both) and Room 0 basement. "+
  (n>0?"Build <b>floor "+(fl+1)+"</b> on top: <b>+"+n+" boarded room(s)</b> ("+((fl+1)*100+1)+"–"+((fl+1)*100+n)+"), then fix/build each one like any room — guest rooms, luxury, kitchens, ghost/monster rooms. 🛗 The elevator serves every floor: ☀️ by day all guests ride it like normal, same as you; 🔑🌙 at night only YOU and your monsters can use it, so guests use either staircase — ✨ front or 🪜 back, whichever is nearer — or the outside 🔥 fire escape; 👹 all monsters ride the elevator (🦇 vampire mostly flies) and can take either staircase too. Drag/pinch to pan up the tower, ⛶ fits the whole building. ⭐ <b>Every 10 fear levels (10, 20, 30…) you gain a FREE floor</b> of boarded rooms on top, and the 🕯️ <b>sacrificing altar/shrine is always on the roof</b> — it moves up whenever a new floor is added."
      :"✅ <b>100 rooms — the tower is complete.</b> The tallest haunted motel in the city.")+
  '</p><div class="row"><button class="primary" data-buy-floor '+(n>0&&canAfford(c.cash,c.ess,0)?"":"disabled")+">"+
  (n>0?"🏗️ Build floor "+(fl+1)+" (+"+n+" rooms) · "+costTxt(c.cash,c.ess,0):"🏙️ Tower complete — 100 rooms")+"</button></div></div>"+
  '<div class="card"><h3>🛗 Back elevator '+(backElevUnlocked()?"· 🔓 running":"· 🔒 abandoned")+'</h3><p>Exactly <b>four rooms</b> (..05–..08) sit between the main elevator and the <b>second elevator at the very back</b>. The <b>main elevator</b> has an <b>🕴️ Elevator Slenderman</b> standing in it controlling how it runs up and down — <b>all the numbers are back in the elevator for each floor</b> — a <b>small gold box in the middle over the doors tells you the level — L0, L2, L3 … — and lights up</b> at every landing — no gold plaque, no circle light (L0 on the ground floor, then L2, L3, L4 … rooftop on top), a lit numbered button for every floor on his panel, a big floor number travels on its doors and he <b>tells you which floor it is on when it gets there</b>. 🐺 <b>Every skinwalker has access everywhere</b> — they can take the elevator (or the stairs) to any floor, day or night. '+(backElevUnlocked()?"It runs like the main lift — everyone picks whichever is nearer: ☀️ all guests by day, 🔑👹🌙 you + monsters at night.":"It is boarded up, chained and dead. Pay to unlock it and it runs like the main lift: ☀️ all guests by day, 🔑👹🌙 you + monsters at night — or tap the boarded shaft at the back of the motel.")+"</p>"+
  (backElevUnlocked()?"":'<div class="row"><button class="gold" data-unlock-back-elev '+(canAfford(BACK_ELEV_COST.cash,BACK_ELEV_COST.ess,0)?"":"disabled")+">🔓 Unlock back elevator · "+costTxt(BACK_ELEV_COST.cash,BACK_ELEV_COST.ess,0)+"</button></div>")+"</div>"+
  '<div class="card"><h3>✨🪜 Both staircases — everyone, full access</h3><p><b>Everyone has full access to BOTH staircases</b> — you, your guests, your monsters and your staff can all use the <b>✨ FRONT staircase</b> behind the front glass windows and the <b>🪜 BACK staircase</b> past the back elevator. The flights <b>crisscross front to back like a pattern</b>: main floor ↔ floor 2 at the back, floor 2 ↔ 3 at the front, floor 3 ↔ 4 at the back, floor 4 ↔ 5 at the front, and so on all the way up — <b>stairs, then a gap, then stairs, then a gap</b>, with no blank rooms or signs in the gaps: square marble steps with gold edges, a red carpet runner, gold balustrade and square posts with gold ball finials. Downstairs at the front is the lobby and revolving doors, so the front stairs start at their floor 2 landing. Going floor by floor you crisscross the building: up one side, walk across, up the other. 🚫👻🧛 There is no front flight from the ghost room to the vampires — that leg is the 🛗 elevator. 🪜🪆🕷️ The route from the <b>🪆 doll room to the 🕷️ spider room</b> crisscrosses with the pattern — "+backStairsTxt()+" (or use the 🛗 elevator / your 🔥 fire escape). Tap either staircase and you climb that side yourself. The outside <b>🔥 fire escape</b> is still yours to place or remove. ☀️ By day guests ride the 🛗 elevator like normal (or take the stairs); 🔑👹🌙 at night <b>you and ALL your monsters</b> ride it, so guests take the staircases — back flight, then front flight — or the fire escape.</p></div>';}
function camerasHtml(walletHtml){
   if(liveCamEntry())return liveCamBoxHtml();
   const cams=cameraRooms(),st=S.stream;
   if(camFeedRoomId==null||!S.rooms.some(r=>r.id===camFeedRoomId&&r.cameraLvl))
     camFeedRoomId=cams.length?cams[0].id:null;
   const feed=S.rooms.find(r=>r.id===camFeedRoomId&&r.cameraLvl)||null;
  const camEntries=cameraEntries(),camActive=camEntries.filter(e=>cameraLive(e.r)).length,
   camUnposted=((S.stream&&S.stream.captures)||[]).filter(c=>c&&!c.posted).length;
  const secOpen=camSection==="security",roomsOpen=camSection==="rooms";
  const secBtn='<button type="button" class="camNavBtn security'+(secOpen?" on":"")+'" data-cam-section="security" aria-expanded="'+secOpen+'" aria-controls="camSecurityPanel" aria-label="Security — all your cameras live in one box inside this button, tap a camera to go inside it and see what it is looking at; the shift camera review and chart are inside this button too"><b>🛡️ Security</b><span>'+(camEntries.length?"🔴 <b>"+camActive+" of "+camEntries.length+" camera"+(camEntries.length===1?"":"s")+" LIVE</b> · tap a camera to go inside it":"All your cameras live here · tap a camera to go inside it")+(camUnposted?" · 📹🎬 "+camUnposted+" unposted capture"+(camUnposted===1?"":"s")+" waiting":"")+' · shift review + chart inside</span><span class="camNavState">'+(secOpen?"▼ Open — tap again to close":"▶ Tap to open")+'</span></button>';
  const roomsBtn='<button type="button" class="camNavBtn rooms'+(roomsOpen?" on":"")+'" data-cam-section="rooms" aria-expanded="'+roomsOpen+'" aria-controls="camRoomsPanel" aria-label="Camera rooms — its own button storing all camera-room information inside: where your cameras are, which room, which floor, which ones are active, the room feeds and install or upgrade cameras"><b>📍 Camera rooms</b><span>'+(camEntries.length?camEntries.length+" camera"+(camEntries.length===1?"":"s")+" in "+cams.length+" room"+(cams.length===1?"":"s")+" · <b>"+camActive+" ACTIVE</b> · where they are · room feeds · install/upgrade":"No cameras yet · install one in here")+' — all stored inside this button</span><span class="camNavState">'+(roomsOpen?"▼ Open — tap again to close":"▶ Tap to open")+'</span></button>';
  let h='<h3 class="secTitle">📺 Room feeds</h3><p class="small" style="margin-top:0">📹 <b>Hidden cameras &amp; livestream.</b> Install a camera in a room, then <b>select its feed</b> below. The corner cameras are <b>small round cameras at the top of the room, tilted 45° into the room away from their corner — top-left faces bottom-right, top-right faces bottom-left, opposite corners facing opposite directions</b>; the <b>middle (3rd) camera is flat on the ceiling with a small all-black fisheye dome underneath, looking straight down so it sees the whole bottom</b>. Every camera has a <b>180° view of the whole room</b>. <b>Cams are allowed in any room: a single room can have 1 cam, 2-3 rooms expanded can have up to 2 cams, and a bedroom/room made of 4 rooms expanded can have up to 3 cams in that room</b>. Viewers <b>donate cash + fear essence</b> when your creatures scare or kill someone on camera. ⚠️ <b>Streamers, ghost hunters, security and police may spot the lens</b>: heat rises, fines, feed offline. Higher camera level = more viewers, bigger donations, harder to spot. 👻🌐 <b>Ghost Net:</b> if a live camera catches <b>anomalies or weird stuff</b> — 👻 spirits, 👹 demons, a 🪆 doll moving by itself, 🪑 flying furniture, a big scare or a death — it <b>automatically records a 📸 picture or 🎥 clip</b> into the <b>shift camera review inside the 🛡️ Security button</b>; at the end/beginning of your shift, play that day/night back and make a ghost video for a <b>purse of cash + essence</b> and followers. The game keeps running while you watch here.</p>';
   const streamChart='<div style="margin:10px 0">'+pcMiniChartHtml("📹 Livestream + 🛡️ Security","📅 Day "+S.night+" · "+clockTxt(),"security",
    pcChartRow("🔴 Viewers now",'<span data-stream-viewers>'+Math.round(st.viewers)+"</span>",pcSparkViz(marketSeries(),12,"#ff9ecb"))+
    pcChartRow("👀 Peak viewers",Math.round(st.peak),pcNoViz())+
    pcChartRow("💸 Donations earned",fmt$(st.donations),pcNoViz())+
    pcChartRow("👻 Essence from stream",Math.round(st.essence),pcNoViz())+
    pcChartRow("👥 Ghost Net followers",Math.round(st.ghostFollowers||0),pcNoViz())+
    pcChartRow("📸🎥 Unposted captures",(st.captures||[]).filter(c=>!c.posted).length,pcNoViz())+
    pcChartRow("🚔 Police",radarNow().lab,pcBarViz(S.heat,"#ff3b47"))+
    pcChartRow("📹 Cameras spotted",st.noticed,pcNoViz())+
    pcChartRow("🔥 Heat",Math.round(S.heat)+"/100",pcSparkViz(marketSeries(),10,"#ff8a3d")))+"</div>";
   if(!cams.length)
     h+='<p class="small"><b>No cameras installed yet.</b> Install your first hidden camera below (best in the 🛐 Worship Room or a ghost room — viewers love those), or from a room\'s <b>🏗️ Building › 🛠️ Modify</b> menu, or on <b>🌑 Market</b>. The room must be empty while you install it.</p>';
   else{
     h+='<h3 class="secTitle" style="margin-top:4px">📺 Select a room feed</h3><div class="row" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">'+
      cams.map(r=>{const inside=roomGuestsInside(r);
        return '<button class="camPick'+(feed&&r.id===feed.id?" on":"")+'" data-cam-feed="'+r.id+'" aria-pressed="'+!!(feed&&r.id===feed.id)+'">'+
        cameraState(r).label+" · Room "+r.num+" · "+floorLabelCap(r.floor)+" · "+ROOM_KINDS[r.kind].icon+" "+cameraCountTxt(r)+" Lv "+r.cameraLvl+
        ' · <span>'+Math.round(camViewers[r.id]||0)+'</span> viewers'+
        (inside.length?" · 🧳 "+inside.map(g=>g.name).join(", "):" · empty")+"</button>";}).join("")+"</div>";
     if(feed){
       const inside=roomGuestsInside(feed),live=cameraLive(feed),kd=ROOM_KINDS[feed.kind];
       const monsterHere=S.monsters.find(m=>m.floor===feed.floor&&Math.abs(m.x-(roomRect(feed).x+95))<95);
       h+='<div class="camFeed'+(live?"":" off")+'" role="region" aria-label="Camera feed for Room '+feed.num+'">'+
        '<div class="camTop"><span class="camRec"><i></i>'+(live?"LIVE":"OFFLINE")+'</span>'+
        '<span class="camRoom">📹 Room '+feed.num+" · "+floorLabelCap(feed.floor)+" — "+kd.icon+" "+kd.label+'</span>'+
        '<span class="camMeta" data-feed-meta>'+cameraStatusTxt(feed)+" · "+clockTxt()+"</span></div>"+
        '<p class="camMeta" style="position:relative;z-index:1;margin:6px 0 0">'+cameraMotionLine(feed)+"</p>"+
        '<div class="camScene"><span aria-hidden="true">'+kd.icon+(monsterHere?" "+MONSTER_TYPES[monsterHere.type].icon:"")+'</span>'+
        (inside.length?inside.map(g=>'<span class="camGuest">'+(g.asleep?"💤":g.type==="streamer"?"📱":g.type==="police"?"🚔":g.type==="security"?"🔦":"🧳")+
          " <b>"+g.name+"</b> · "+GUEST_TYPES[g.type].label+"<br>"+
          '<span class="small">Fear</span><span class="bar"><i style="width:'+g.fear+'%"></i></span>'+
          '<b>'+Math.round(g.fear)+"</b> · 😊 Happy <b>"+Math.round(happyOf(g))+"</b> · "+fearTypeTxt(g)+
          (S.phase==="build"&&isGhostRoom(feed)?' <span class="small">👻 ghost-room daytime haunting caps at '+DAY_FEAR_CAP+"</span>":"")+"</span>").join("")
          :'<span class="camGuest">No guest in this room — an empty room still draws a few viewers. Book someone in, or wait for a wanderer.</span>')+
        "</div>"+
        '<p class="camMeta" style="position:relative;z-index:1;margin:4px 0 10px">'+
        (live?"🔴 Streaming now: "+cameraCount(feed)+" cam"+(cameraCount(feed)===1?" sits":"s sit")+" at the top of the room — the small round corner cams face in at 45° (top-left toward the bottom-right, top-right toward the bottom-left)"+(cameraCount(feed)>=3?", and the middle cam sits flat on the ceiling with its small all-black fisheye dome underneath looking straight down over the whole bottom":"")+", each 180° lens sees the whole room. When your creatures scare or kill on camera, viewers donate."
          :feed.cameraDisabledT>0?"⚫ Feed offline — the camera was spotted. It comes back in "+Math.ceil(feed.cameraDisabledT)+"s."
          :"⚫ Camera switched off — no viewers, no donations, no risk.")+"</p>"+
        '<div class="row" style="display:flex;gap:6px;flex-wrap:wrap">'+
        '<button class="good" data-live-open="'+feed.id+':0">👁️ Look through this camera — Room '+feed.num+" on "+floorLabel(feed.floor)+', live feed big</button>'+
        (function(){const mv=live?ghostAnomalyInRoom(feed):null,cd=Math.ceil(camCaptureCd[feed.id]||0);
          return '<button class="primary" data-ghost-snap="'+feed.id+'" '+((mv&&!cd)?"":"disabled")+"><b>📸 Snap Ghost Net picture</b>"+
          '<span class="small">'+(!live?"Camera is not LIVE."
            :cd?"Saving the last capture — "+cd+"s."
            :mv?"👻🌐 Weird stuff in this room now: "+ghostEsc(mv.label)+" — snap it for the shift camera review inside the 🛡️ Security button."
            :"No spirit, demon or weird stuff in this room right now — live cameras also record anomalies by themselves into the shift review inside the 🛡️ Security button.")+"</span></button>";})()+
        cameraButtonsHtml(feed)+"</div></div>";
     }
   }
   h+='<h3 class="secTitle">📹 Install / upgrade cameras</h3><div class="grid">';
   for(const r of S.rooms){const kd=ROOM_KINDS[r.kind];
     if(!r.repaired){h+='<div class="card"><h3>🏚️ Room '+r.num+'</h3><p>Boarded up — fix/build it first, then hide a camera in it.</p></div>';continue;}
     const inside=roomGuestsInside(r);
     h+='<div class="card"><h3>'+kd.icon+" Room "+r.num+" — "+kd.label+" "+"⭐".repeat(r.lvl)+'</h3><p>'+
      cameraStatusTxt(r)+(isGhostRoom(r)?"<br>👻 Ghost room daytime haunting: +"+dayHauntRate(r,roomOccupant(r)).toFixed(2)+" fear/s (cap "+DAY_FEAR_CAP+").":"<br>🛏️ Normal room — no haunting.")+
      (r.cameraLvl?"<br>Risk of being spotted: <b>"+cameraRisk(r).label+"</b>.":"")+"</p>"+
      '<div class="row" style="display:flex;gap:6px;flex-wrap:wrap">'+cameraButtonsHtml(r)+"</div></div>";}
   h+="</div>";
   const secPanel=secOpen?'<div class="camPanel" id="camSecurityPanel">'+liveCamBoxHtml()
     +(walletHtml?'<div style="margin:10px 0">'+walletHtml+'</div>':"")+ghostNetHtml()+streamChart+'</div>':"";
   const roomsPanel=roomsOpen?'<div class="camPanel" id="camRoomsPanel">'+cameraWhereHtml()+h+'</div>':"";
   return '<nav class="camNav" aria-label="Camera sections">'+secBtn+secPanel+roomsBtn+roomsPanel+'</nav>'
    +(secOpen||roomsOpen?"":'<p class="small" style="margin:0">Tap <b>🛡️ Security</b> for your live cameras, or <b>📍 Camera rooms</b> for where your cameras are — everything is stored inside its own button.</p>');}
function bindCameras(d){
   d.querySelectorAll("[data-cam-section]").forEach(b=>b.onclick=()=>{
    camSection=camSection===b.dataset.camSection?null:b.dataset.camSection;
    pcScrollReset=true;renderDrawer();beep(660,.08,"sine",.02);
    const nav=document.querySelector("#pcLiveView .camNav");
    if(nav)nav.scrollIntoView({block:"start"});
    const btn=document.querySelector('#pcLiveView [data-cam-section="'+b.dataset.camSection+'"]');
    if(btn&&pcBooted)btn.focus({preventScroll:true});});
   d.querySelectorAll("[data-live-open]").forEach(b=>b.onclick=()=>{
     const parts=String(b.dataset.liveOpen).split(":");
     liveCamSel={roomId:+parts[0],idx:+parts[1]||0};camFeedRoomId=+parts[0];
     liveCamPan=.5;liveCamWide=false;liveCamDragAt=0;
     pcScrollReset=true;renderDrawer();beep(784,.12,"sine",.04);
     const box=document.querySelector("#pcLiveView .liveBox");
     if(box)box.scrollIntoView({block:"start"});
     const back=document.querySelector("#pcLiveView [data-live-back]");
     if(back&&pcBooted)back.focus({preventScroll:true});});
   d.querySelectorAll("[data-live-back]").forEach(b=>b.onclick=()=>{
     liveCamSel=null;camSection="security";pcScrollReset=true;renderDrawer();beep(587,.1,"sine",.03);
     const box=document.querySelector("#pcLiveView .liveBox");
     if(box)box.scrollIntoView({block:"start"});
     const tile=document.querySelector("#pcLiveView [data-live-open]");
     if(tile&&pcBooted)tile.focus({preventScroll:true});});
   d.querySelectorAll("[data-live-step]").forEach(b=>b.onclick=()=>{
     const entries=cameraEntries();if(entries.length<2)return;
     const cur=entries.findIndex(e=>liveCamSel&&e.r.id===liveCamSel.roomId&&e.idx===liveCamSel.idx);
     const next=entries[(cur+(+b.dataset.liveStep)+entries.length)%entries.length];
     liveCamSel={roomId:next.r.id,idx:next.idx};camFeedRoomId=next.r.id;
     liveCamPan=.5;liveCamWide=false;liveCamDragAt=0;
     pcScrollReset=true;renderDrawer();beep(660,.1,"sine",.03);
     const box=document.querySelector("#pcLiveView .liveBox");
     if(box)box.scrollIntoView({block:"start"});});
   d.querySelectorAll("[data-cam-feed]").forEach(b=>b.onclick=()=>{camFeedRoomId=+b.dataset.camFeed;renderDrawer();beep(660,.08,"sine",.02);});
   const liveFrame=d.querySelector("[data-live-frame]");
   if(liveFrame){
     let dragX=null,dragPan=.5;
     liveFrame.addEventListener("pointerdown",ev=>{dragX=ev.clientX;dragPan=liveCamPan;liveCamDragAt=performance.now();});
     liveFrame.addEventListener("pointermove",ev=>{
       if(dragX===null||!(ev.buttons&1))return;
       const w=liveFrame.getBoundingClientRect().width||1;
       liveCamPan=clamp(dragPan-(ev.clientX-dragX)/w,0,1);liveCamDragAt=performance.now();
       const c=liveFrame.querySelector("[data-live-cam]");if(c)paintLiveCam(c);});
     const endDrag=()=>{dragX=null;liveCamDragAt=performance.now();};
     liveFrame.addEventListener("pointerup",endDrag);
     liveFrame.addEventListener("pointercancel",endDrag);}
   d.querySelectorAll("[data-live-look]").forEach(b=>b.onclick=()=>{
     liveCamPan=clamp(liveCamPan+(+b.dataset.liveLook)*.22,0,1);liveCamDragAt=performance.now();
     const c=d.querySelector("[data-live-inside]");if(c)paintLiveCam(c);beep(660,.07,"sine",.02);});
   d.querySelectorAll("[data-live-wide]").forEach(b=>b.onclick=()=>{
     liveCamWide=!liveCamWide;
     b.textContent=liveCamWide?"🔍 Big close-up":"🖼️ Whole room";
     b.setAttribute("aria-pressed",String(liveCamWide));
     const c=d.querySelector("[data-live-inside]");if(c)paintLiveCam(c);beep(660,.07,"sine",.02);});
   d.querySelectorAll("[data-ghost-snap]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>x.id===+b.dataset.ghostSnap);if(r)snapGhostPhoto(r);});
   d.querySelectorAll("[data-ghost-post]").forEach(b=>b.onclick=()=>postGhostCapture(+b.dataset.ghostPost));
   d.querySelectorAll("[data-ghost-post-all]").forEach(b=>b.onclick=()=>postAllGhostCaptures());
   d.querySelectorAll("[data-ghost-delete]").forEach(b=>b.onclick=()=>deleteGhostCapture(+b.dataset.ghostDelete));
   d.querySelectorAll("[data-ghost-play]").forEach(b=>b.onclick=()=>playGhostVideo(b.dataset.ghostPlay));
   d.querySelectorAll("[data-ghost-make]").forEach(b=>b.onclick=()=>{const[kind,no]=String(b.dataset.ghostMake).split(":");makeGhostVideo(kind,+no);});
   const gpToggle=d.querySelector("[data-ghost-toggle]");
   if(gpToggle)gpToggle.onclick=()=>{ghostVideoPlaying=!ghostVideoPlaying;
     if(ghostVideoPlaying){const g=ghostVideoGroup();
       if(g&&ghostVideoIdx>=g.caps.length-1)ghostVideoIdx=0;  }
     updateGhostVideoDom();startGhostVideoTimer();};
   const gpPrev=d.querySelector("[data-ghost-prev]");
   if(gpPrev)gpPrev.onclick=()=>{ghostVideoIdx=Math.max(0,ghostVideoIdx-1);updateGhostVideoDom();startGhostVideoTimer();};
   const gpNext=d.querySelector("[data-ghost-next]");
   if(gpNext)gpNext.onclick=()=>{const g=ghostVideoGroup();
     ghostVideoIdx=Math.min((g?g.caps.length:1)-1,ghostVideoIdx+1);updateGhostVideoDom();startGhostVideoTimer();};
   const gpClose=d.querySelector("[data-ghost-close-player]");
   if(gpClose)gpClose.onclick=()=>{ghostVideoKey=null;ghostVideoPlaying=false;stopGhostVideoTimer();renderDrawer();};
   if(ghostVideoPlaying&&d.querySelector("[data-ghost-player]")){updateGhostVideoDom();startGhostVideoTimer();}
   bindCameraButtons(d);
   paintLiveCams(performance.now(),true);}
const SECURITY_MONSTERS=[
 {id:"morvain",icon:"🖤",name:"Morvain",kind:"shadow cover-up demon",card:"dark",detect:88,wipe:96,cover:98,pub:92,hire:320,wage:55,
  spec:"🫥 Covering up & hiding the monsters — the best there is",
  ds:"The one who does most of the covering up and hiding for your monsters: scrubs them out of every clip, deletes the footage before anyone sees it, and publishes clean clips better than any of the others (+20% stream donations while he works). That is why his is the 🖤 <b>DARK card</b>.",
  cols:{body:"#241033",dark:"#0d0618",light:"#7b3fa0"}},
 {id:"vex",icon:"🕷️",name:"Vex",kind:"many-eyed watcher spider",card:"light",detect:96,wipe:38,cover:45,pub:30,hire:170,wage:34,
  spec:"👀 Detecting people — spots police, security & hunters first",
  ds:"A wall of eyes on every screen. Vex spots police, security, hunters and streamers on the cameras before anyone else and warns you — but she is slow at deleting footage.",
  cols:{body:"#3a3f47",dark:"#1c1f26",light:"#9aa7bd"}},
 {id:"tentacles",icon:"🐙",name:"Tentacles",kind:"octopus demon",card:"light",detect:42,wipe:92,cover:70,pub:40,hire:150,wage:30,
  spec:"🎥 Deleting footage — fastest tentacles on the wipe keys",
  ds:"Eight tentacles doing nothing but deleting and cleaning out footage, so 🔥 heat falls fast. Not much of a people-spotter.",
  cols:{body:"#b03060",dark:"#6e1b3c",light:"#e07aa5"}},
 {id:"octavia",icon:"🐙",name:"Octavia",kind:"octopus demon",card:"light",detect:76,wipe:52,cover:55,pub:65,hire:140,wage:28,
  spec:"📣 Publishing + 👀 detecting people",
  ds:"Sharp eyes for people on the cameras and a good hand at publishing clips that make the motel look haunted-but-harmless. Middling at deleting footage.",
  cols:{body:"#0e7c86",dark:"#084a52",light:"#4fc3cf"}},
 {id:"inky",icon:"🐙",name:"Inky",kind:"octopus demon",card:"light",detect:56,wipe:70,cover:60,pub:45,hire:120,wage:25,
  spec:"📹 Watching every camera + 🎥 deleting footage",
  ds:"The all-rounder octopus demon: watches every camera screen 24/7 beside the security drone and wipes footage so 🔥 heat slowly falls.",
  cols:{body:"#7b3fa0",dark:"#4b2a63",light:"#b07fd4"}},
 {id:"dana",icon:"👮‍♀️",name:"Dana",kind:"human camera officer",card:"light",human:true,detect:82,wipe:64,cover:58,pub:40,hire:130,wage:26,
  spec:"📹 Camera officer — a person on the screens, radio in hand",
  ds:"A normal person hired to fill the 📹 camera officer job in the Security Room: watches every camera at the computer, deletes phone footage before it uploads, and carries a 📻 radio so you two can talk — she radios you the second she spots trouble. People can fill this job just like monsters can.",
  cols:{body:"#1d3557",dark:"#0f1e33",light:"#e8b08a"}},
 {id:"marcus",icon:"👮",name:"Marcus",kind:"human camera officer",card:"light",human:true,detect:70,wipe:76,cover:66,pub:34,hire:150,wage:28,
  spec:"🎥 Deleting footage fast — a person, radio in hand",
  ds:"Ex-security, hired as a 📹 camera officer: quick hands on the wipe keys at the camera computer and a 📻 radio on his belt so you can talk to each other. A person filling the job, same post as the monsters.",
  cols:{body:"#2b2f3d",dark:"#141824",light:"#a9714b"}},
 {id:"waya",icon:"🐺",name:"Waya",kind:"skinwalker",card:"light",skinwalker:true,detect:90,wipe:58,cover:74,pub:30,hire:200,wage:38,
  spec:"👀📻 Skinwalker on the cameras — hears everything, radios you",
  ds:"A skinwalker hired to fill the 📹 camera officer job like anyone else — person or monster. Wolf ears on every screen and sound in the walls, and he carries a 📻 radio: skinwalkers have radios and so do you, that is how you talk to each other. 🐺 Every skinwalker has access everywhere — Waya can take the 🛗 elevator or the 🪜 stairs to any floor, basement to rooftop, day or night. Sharp at spotting people, slower on the wipe keys.",
  cols:{body:"#4a3a2c",dark:"#241a12",light:"#8a6a4a"}},
 {id:"pip",icon:"👺",name:"Pip",kind:"little gremlin",card:"light",detect:34,wipe:46,cover:38,pub:25,hire:70,wage:14,
  spec:"🧹 Cleaning out evidence — cheap and cheerful",
  ds:"A little gremlin who cleans out evidence and old footage for pocket money. Not great at anything, but cheap to hire and cheap to keep.",
  cols:{body:"#6a994e",dark:"#386641",light:"#a7c957"}}
];
const SECURITY_MAX=3;
function securityMonster(id){return SECURITY_MONSTERS.find(m=>m.id===id)||null;}
function securityStaff(){
 if(!Array.isArray(S.securityStaff))S.securityStaff=[];
 S.securityStaff=[...new Set(S.securityStaff.filter(id=>securityMonster(id)))].slice(0,SECURITY_MAX);
 if(!S.securityStaff.length&&S.jobs&&S.jobs.octopus>0)
  S.securityStaff=["inky","octavia","tentacles"].slice(0,clamp(Math.round(S.jobs.octopus),0,SECURITY_MAX));
 if(S.jobs)S.jobs.octopus=S.securityStaff.length;
 return S.securityStaff.map(securityMonster);}
function securitySkillTotal(k){return securityStaff().reduce((a,m)=>a+(m[k]||0),0);}
function securityWageTotal(){return securityStaff().reduce((a,m)=>a+m.wage,0);}
function securityDarkHired(){return securityStaff().some(m=>m.card==="dark");}
function securitySpecialtiesTxt(){
 const t=securityStaff();if(!t.length)return "nobody hired yet — the security drone works alone";
 return t.map(m=>(m.card==="dark"?"🖤 ":"🤍 ")+m.icon+" "+m.name+" ("+m.spec+")").join(" · ");}
function hireSecurity(id){
 const m=securityMonster(id);if(!m)return false;
 const team=securityStaff();
 if(team.some(x=>x.id===id)){logMsg(m.icon+" "+m.name+" already works in the 🛡️ Security Room.","warn");return false;}
 if(team.length>=SECURITY_MAX){logMsg("🛡️ The Security Room in the basement has "+SECURITY_MAX+" posts beside the security drone and they are all full — fire one monster first, then hire "+m.name+".","warn");beep(196,.25,"square",.04);return false;}
 if(S.cash<m.hire){logMsg(m.icon+" Hiring "+m.name+" ("+(m.card==="dark"?"🖤 DARK card":"🤍 LIGHT card")+") costs "+fmt$(m.hire)+" up front — you have "+fmt$(S.cash)+", so you need "+fmt$(m.hire-S.cash)+" more. Wage "+fmt$(m.wage)+" a day at dawn.","warn");beep(196,.25,"square",.04);return false;}
 S.cash-=m.hire;S.securityStaff.push(id);if(S.jobs)S.jobs.octopus=S.securityStaff.length;
 logMsg(m.icon+" You hired "+m.name+" the "+m.kind+" ("+(m.card==="dark"?"🖤 DARK card":"🤍 LIGHT card")+") for "+fmt$(m.hire)+" — wage "+fmt$(m.wage)+" a day at dawn. Specialty: "+m.spec+". 👀 Detecting people "+m.detect+"/100 · 🎥 deleting footage "+m.wipe+"/100 · 🫥 covering up "+m.cover+"/100 · 📣 publishing "+m.pub+"/100. They are in the 🛡️ Security Room in the basement now as your 📹 camera officer, working 24/7 beside your security drone — 📻 radio in hand, same as yours, so you can talk to each other. Fire them any time in the 🤝 Hire tab in 🛒 Light Shop.","good");
 beep(784,.18,"triangle",.05);setTimeout(()=>beep(1046,.2,"triangle",.045),130);
 updateHUD();renderDrawer();save();return true;}
function fireSecurity(id){
 const m=securityMonster(id);if(!m)return false;
 const team=securityStaff();if(!team.some(x=>x.id===id))return false;
 S.securityStaff=S.securityStaff.filter(x=>x!==id);if(S.jobs)S.jobs.octopus=S.securityStaff.length;
 logMsg(m.icon+" You fired "+m.name+" the "+m.kind+" from the 🛡️ Security Room — no more "+fmt$(m.wage)+" a day wage. "+securityStaff().length+" camera officer(s) still working in the basement: "+securitySpecialtiesTxt()+".","warn");
 beep(330,.2,"triangle",.04);updateHUD();renderDrawer();save();return true;}
function securitySkillRows(m){
 const row=(lab,cls,v)=>'<div class="skillRow"><span class="skLab">'+lab+'</span><span class="skillBar"><i class="'+cls+'" style="width:'+v+'%"></i></span><span class="skNum">'+v+'/100</span></div>';
 return row("👀 Detecting people","skDetect",m.detect)+row("🎥 Deleting footage","skWipe",m.wipe)+
  row("🫥 Covering up / hiding","skCover",m.cover)+row("📣 Publishing","skPub",m.pub);}
function securityCardHtml(m){
 const team=securityStaff(),working=team.some(x=>x.id===m.id),full=team.length>=SECURITY_MAX;
 return '<div class="card '+(m.card==="dark"?"secDark":"secLight")+'"><h3>'+m.icon+" "+m.name+' <span class="secBadge '+m.card+'">'+(m.card==="dark"?"🖤 DARK CARD":"🤍 LIGHT CARD")+'</span>'+
  (working?' <span class="lvl">✅ working</span>':"")+'</h3>'+
  '<p class="secSpec">⭐ Specialty: '+m.spec+'</p>'+securitySkillRows(m)+
  '<p>'+m.ds+'<br><b>Hire '+fmt$(m.hire)+'</b> up front · <b>wage '+fmt$(m.wage)+'/day</b> at dawn · works 24/7 in the 🛡️ Security Room in the basement as a 📹 camera officer beside the security drone, 📻 radio in hand.</p>'+
  '<div class="row">'+(working
   ?'<button data-fire-security="'+m.id+'">👋 Fire '+m.name+' (save '+fmt$(m.wage)+'/day)</button>'
   :'<button class="primary" data-hire-security="'+m.id+'" '+(full||S.cash<m.hire?"disabled":"")+">"+(full?"🛡️ Security Room full ("+SECURITY_MAX+"/"+SECURITY_MAX+")":"🤝 Hire "+m.name+" · "+fmt$(m.hire))+"</button>")+
  '</div></div>';}
const JOB_ROLES={
 cleaner:{icon:"🧹",label:"Cleaner",hire:60,wage:18,max:3,names:["Mavis","Otto","Pearl"],
  ds:"Scrubs up hunt mess (🩸 blood · 💥 broken furniture · 👻 ectoplasm) all on their own — left mess raises 🔥 heat and frightens guests, so a cleaner keeps both down. More cleaners = faster cleaning. 🛋️☕ Cleaners take turns on a daytime break in the 🛋️ lounge in the basement — chill and sleep on the couch, coffee and TV, until back to work. At 10 PM the cleaners go home for the night like the other working people, back in the morning — fewer people about at night, so hunting is easier."},
 tickets:{icon:"🎟️",label:"Ticket helper",hire:50,wage:15,max:3,names:["Ruby","Felix","Nora"],
  ds:"Stands with the front lady at the ticket booth and sells the haunted motel tour dearer: +$3 on every adult ticket and +$2 on every kid ticket, per helper. 🛋️☕ After the last tour they chill in the 🛋️ lounge in the basement (couch, coffee machine, TV) — full sleep on the couch on their break — til 10 PM, then they leave and go home for the night, back at the booth at 9 AM. No workers' bedroom any more, so fewer people are about at night and hunting is easier."},
 octopus:{icon:"📹📻",label:"Camera officer (Security Room)",hire:120,wage:25,max:3,names:["Inky","Octavia","Tentacles"],
  ds:"The 📹 <b>camera officer</b> job in the 🛡️ <b>Security Room</b> in the basement — the one that is already there, no new room — beside your security drone, <b>24/7</b>. <b>Hire people or monsters to fill that job</b>: human camera officers, a skinwalker, octopus demons (the octopus can stay right there) and the rest. Hire and fire them one by one on their cards below, depending on how good each is at 👀 <b>detecting people</b> and 🎥 <b>deleting / cleaning out footage</b>. <b>Whoever fills the job carries a 📻 radio, and so do you</b> — that is how you talk to each other. The best cover-up monster has the 🖤 <b>DARK card</b>; the others have 🤍 <b>LIGHT cards</b>, with each specialty and skills under its card."},
 radio:{icon:"📻",label:"Radio host (normal person)",hire:80,wage:20,max:1,names:["Vera"],
  ds:"A normal person who runs the 📻 <b>radio table opposite the office table, the office table turned 180 degrees in the office room</b> — just a table with a mic and a laptop on it, a little chair, and a soundboard — Hell City News in the morning and evening (including the 📺 12-day global-event warning), music in between during the day, and the late night TV talk show. Listeners hear about the motel, so customers come a little faster, and adverts pay <b>+$25 at dawn</b>. ⚠️ But she is a normal person: if someone is hunted and <b>runs away and escapes</b>, Vera <b>leaks it on the radio and digs for information</b> about what happened to them — heat and evidence rise. Your hunters must kill or catch people before they get out. Click the laptop on the table, like your office computer — or the 📻 Radio app on your office computer if you are in the office — turn on radio, turn it off, broadcast, don't broadcast, all in there. The soundboard has no on/off. One host only — a normal person <b>or</b> a monster."},
 radioMonster:{icon:"👹",label:"Radio host (monster)",hire:100,wage:22,max:1,names:["Mr. Bones"],
  ds:"A monster who runs the 📻 <b>radio table opposite the office table, the office table turned 180 degrees in the office room</b> — just a table with a mic and a laptop on it, a little chair, and a soundboard — growly Hell City News (including the 📺 12-day global-event warning), spooky music in between during the day, and he hosts the late night TV talk show himself. His fear broadcast gathers <b>+10 essence at dawn</b> and customers come a little faster. 👹 A monster host <b>never leaks</b> — if someone escapes he buries the story and evidence cools. Click the laptop on the table, like your office computer — or the 📻 Radio app on your office computer if you are in the office — turn on radio, turn it off, broadcast, don't broadcast, all in there. The soundboard has no on/off. One host only — a monster <b>or</b> a normal person."},
 shop:{icon:"🛍️",label:"Shop assistant",hire:50,wage:15,max:3,names:["Ivy","Hugo","Lena"],
  ds:"Helps Ella the shopkeeper in your 🛍️ shop room: looted clothes and items sell much faster, and each assistant haggles +10% on every sale. 🕖 The stall is open 7:00 AM–7:00 PM — round about 7 PM it closes and Ella and her assistants go home, back in the morning when it opens. (Ella herself comes with the shop — blue hair, yellow shirt, no wage.)"}
};
function hiredCount(role){if(role==="octopus")return securityStaff().length;
 return clamp(Math.round((S.jobs&&S.jobs[role])||0),0,3);}
function jobWagesTotal(){return Object.keys(JOB_ROLES).reduce((a,r)=>a+(r==="octopus"?securityWageTotal():hiredCount(r)*JOB_ROLES[r].wage),0);}
function hiredTotal(){return Object.keys(JOB_ROLES).reduce((a,r)=>a+hiredCount(r),0);}
function hireJob(role){
 const def=JOB_ROLES[role];if(!def)return false;
 if(role==="octopus"){logMsg("📹📻 Hire camera officers — people or monsters — one by one on their 🖤 dark / 🤍 light cards in the 🤝 Hire tab. Pick by 👀 detecting people and 🎥 deleting footage; whoever fills the job gets a 📻 radio, same as yours.","warn");return false;}
 if((role==="radio"&&hiredCount("radioMonster"))||(role==="radioMonster"&&hiredCount("radio"))){
  logMsg("📻 The radio table has ONE host — let your current host go first if you want to swap a normal person for a monster, or the other way round.","warn");beep(196,.25,"square",.04);return false;}
 if(hiredCount(role)>=def.max){logMsg(def.icon+" You already have "+def.max+" "+def.label.toLowerCase()+"s — that's the most the motel can use.","warn");beep(196,.25,"square",.04);return false;}
 if(S.cash<def.hire){logMsg(def.icon+" Hiring a "+def.label.toLowerCase()+" costs "+fmt$(def.hire)+" up front — you have "+fmt$(S.cash)+", so you need "+fmt$(def.hire-S.cash)+" more. Their wage is "+fmt$(def.wage)+" a day, paid at dawn.","warn");beep(196,.25,"square",.04);return false;}
 S.cash-=def.hire;if(!S.jobs)S.jobs={cleaner:0,tickets:0,shop:0,octopus:0,radio:0,radioMonster:0};S.jobs[role]=hiredCount(role)+1;
 const nm=def.names[S.jobs[role]-1];
 logMsg(def.icon+" You hired "+nm+" the "+def.label.toLowerCase()+" for "+fmt$(def.hire)+" — wage "+fmt$(def.wage)+" a day at dawn. "+(role==="cleaner"?"🧹 They scrub hunt mess on their own.":role==="tickets"?"🎟️ Tour tickets are now "+fmt$(tourTicketPrice(false))+" adult · "+fmt$(tourTicketPrice(true))+" kids.":role==="octopus"?"🐙🛡️ They are in the Security Room in the basement now, working 24/7 beside your security drone — tentacles on the cameras, wiping footage so 🔥 heat slowly falls. Tap the Security Room to go down and see them.":role==="radio"?"📻 Vera is at the radio table opposite the office table, the office table turned 180 degrees in the office room — news, music in between, late night talk show, +$25 adverts at dawn. Click the laptop on the table — or the 📻 Radio app on your office computer — to turn the radio on and press Broadcast.":role==="radioMonster"?"👹📻 Mr. Bones is at the radio table opposite the office table, the office table turned 180 degrees in the office room — growly news, spooky music, his own late night talk show, +10 essence at dawn. Click the laptop on the table — or the 📻 Radio app on your office computer — to turn the radio on and press Broadcast.":"🛍️ Your shop sells faster and dearer.")+" See everyone working in the 🤝 Hire tab in 🛒 Light Shop, and the wages in 🌑🏦 Banking of the Dark Arts.","good");
 beep(784,.18,"triangle",.05);setTimeout(()=>beep(1046,.2,"triangle",.045),130);
 updateHUD();renderDrawer();save();return true;}
function fireJob(role){
 const def=JOB_ROLES[role];if(!def||hiredCount(role)<=0)return false;
 if(role==="octopus"){const t=securityStaff();return t.length?fireSecurity(t[t.length-1].id):false;}
 const nm=def.names[hiredCount(role)-1];S.jobs[role]=hiredCount(role)-1;
 logMsg(def.icon+" You let "+nm+" the "+def.label.toLowerCase()+" go — no more "+fmt$(def.wage)+" a day wage for them. "+hiredCount(role)+" "+def.label.toLowerCase()+"(s) still working.","warn");
 beep(330,.2,"triangle",.04);updateHUD();renderDrawer();save();return true;}
function payJobWages(){
 const total=jobWagesTotal();if(total<=0||S.over)return;
 if(S.cash>=total){S.cash-=total;
  logMsg("💼💵 Dawn wages: "+fmt$(total)+" paid to your "+hiredTotal()+" hired "+(hiredTotal()===1?"person":"people")+" ("+Object.keys(JOB_ROLES).filter(r=>hiredCount(r)).map(r=>JOB_ROLES[r].icon+" "+hiredCount(r)+(r==="octopus"?" security monsters = "+fmt$(securityWageTotal()):" × "+fmt$(JOB_ROLES[r].wage))).join(" · ")+"). See it all in 🌑🏦 Banking of the Dark Arts.","good");}
 else{const paid=Math.max(0,Math.floor(S.cash));S.cash-=paid;
  S.jobs={cleaner:0,tickets:0,shop:0,octopus:0,radio:0,radioMonster:0};S.securityStaff=[];
  logMsg("💼💸 You could not pay the dawn wages ("+fmt$(total)+" owed, "+fmt$(paid)+" paid) — your hired people and demons have QUIT and left the motel. Hire again in the 🤝 Hire tab in 🛒 Light Shop when the money is there.","warn");beep(196,.4,"square",.05);}}
let staffCleanT=4,secScanT=3;
function updateHiredStaff(dt){
 if(S.over)return;
 const team=securityStaff();
 if(team.length){const wipe=securitySkillTotal("wipe");
  if(S.heat>0)S.heat=clamp(S.heat-dt*.008*(wipe/70)*(1+staffTalentPts("octopus")/300),0,100);
  gainStaffTalent("octopus",1,"watching the cameras and deleting footage in the Security Room");
  secScanT-=dt;
  if(secScanT<=0){secScanT=5;
   const detect=securitySkillTotal("detect");
   const danger=(S.guests||[]).find(g=>g&&["police","security","hunter","streamer"].includes(g.type)&&g.state!=="dead"&&g.state!=="gone"&&!g._secSpotted);
   if(danger&&chanceD100(clamp(detect/1.3,12,97))){
    danger._secSpotted=true;
    revealUndercover(danger,"your Security Room team spotted them on the cameras");
    const best=team.slice().sort((a,b)=>b.detect-a.detect)[0];
    const rm=(S.rooms||[]).find(r=>r.id===danger.roomId);
    logMsg("👀🛡️ "+best.icon+" "+best.name+" spotted "+danger.name+" ("+shownGuestLabel(danger)+") on the cameras"+(rm?" in Room "+rm.num:"")+" — detecting people "+best.detect+"/100, team total "+detect+". The Security Room is watching them and deleting anything they should not see.","warn");
    floater(SECURITY_ROOM.x+SECURITY_ROOM.w/2,SECURITY_ROOM.y+16,"👀 spotted: "+danger.name,"#a9e6ff");
    beep(880,.14,"sine",.035);}}}
 const n=cleanerHome()?0:hiredCount("cleaner")-(cleanerRestIdx()>=0?1:0);if(n<=0)return;
 staffCleanT-=dt;if(staffCleanT>0)return;
 staffCleanT=9/n;
 const mm=(S.mess||[]).filter(o=>!(o.kind==="blood"&&vampireBloodReserved()))
   .slice().sort((a,b)=>(b.age||0)-(a.age||0))[0];
 if(mm){cleanMessAmt(mm,1.3*(1+staffTalentPts("cleaner")/250),"🧹 Your hired cleaner");gainStaffTalent("cleaner",1,"cleaning hunt mess");}}
function drawHiredStaff(){
 const posts={tickets:{x:TICKET_BOOTH.cx+itemOff("main","ticketBooth").dx,col:"#e75480"},cleaner:{x:448,col:"#0e9f7a"},shop:{x:1660,col:"#e8a91c"},radio:{x:1029,col:"#2a7ab8"},radioMonster:{x:1029,col:"#7a3aa8"}};
 for(const role of Object.keys(JOB_ROLES)){
  if(role==="octopus")continue;
  const def=JOB_ROLES[role],post=posts[role];
  let px=post.x,py=FLOOR_Y[0];
  if(role==="shop"){const spot=shopKeeperSpot();if(spot){px=spot.x;py=spot.y;}}
  for(let i=0;i<hiredCount(role);i++){
   if(workerResting(role,i))continue;
   const _tbo=itemOff("main","ticketBooth");
   let x=role==="tickets"?TICKET_HELPER_X[i]+_tbo.dx:px-i*38,
    y=role==="tickets"?py+_tbo.dy:py,alpha=1;const b=REDUCED?0:Math.sin(timeNow*1.7+i*2.1)*1.1;
   if(role==="shop"){const pos=shopAssistantPos(i);
    if(!pos||!pos.visible)continue;x=pos.x;y=pos.y;alpha=pos.alpha;}
   const _mp=charProxyPos("staff:"+role+":"+i);
   if(_mp){x=_mp.x;y=_mp.y;alpha=1;}
   ctx.save();ctx.globalAlpha=alpha;
   if(x<drawVisLeft-80||x>drawVisRight+80||y<drawVisTop-60||y>drawVisBot+40){ctx.restore();continue;}
   charBegin("staff:"+role+":"+i,x,y-CARETAKER_DIM.heightPx/2,{feetY:y,auto:true,
    ent:_mp?_mp.ent:null});
   if(true){
    ctx.fillStyle="rgba(0,0,0,.4)";ctx.beginPath();ctx.ellipse(x,y+4,24,5.5,0,0,7);ctx.fill();
    jayDraw(jayStaffSprite(role,i),x,y+b,CARETAKER_DIM.heightPx,false,REDUCED?0:Math.sin(timeNow*1.7+i*2.1)*.015);
    if(role==="radio"||role==="radioMonster")drawWalkie(x-24,y-38+b,1,-1); /* 📻 same radio as yours */
    if(S.sel&&S.sel.kind==="staff"&&S.sel.id===role+":"+i)
     drawInfoPill(x,y-128,def.icon+" "+(def.names[i]||def.label)+" · "+def.label);
    charEnd();ctx.restore();continue;}
   ctx.save();ctx.translate(x,y);
   ctx.fillStyle="rgba(0,0,0,.4)";ctx.beginPath();ctx.ellipse(0,4,24,5.5,0,0,7);ctx.fill();
   ctx.lineCap="round";seg(-5,-36,-8,-5,10,"#2b3a55");seg(6,-36,9,-5,10,"#2b3a55");
   ctx.fillStyle=post.col;oniBlob(0,-56+b,16,17,i*3+2);ctx.fill();oniInk(3.2);ctx.stroke();
   seg(-13,-66+b,-21,-42+b,8.5,post.col);seg(13,-66+b,21,-42+b,8.5,post.col);
   ctx.fillStyle="#f2c49b";oniBlob(0,-88+b,15.6,14.8,i*5+1);ctx.fill();oniInk(3.4);ctx.stroke();
   ctx.fillStyle="#2a1a12";ctx.beginPath();ctx.arc(0,-93+b,15.9,Math.PI*1.02,Math.PI*1.98);ctx.fill();oniInk(2.6);ctx.stroke();
   oniBeadEyes(0,-88+b,5.6,2.4,1,0);
   ctx.strokeStyle="#8a4a34";ctx.lineWidth=2.8;ctx.lineCap="round";ctx.beginPath();
   ctx.arc(0,-82.4+b,5.4,.25,Math.PI-.25);ctx.stroke();
   ctx.restore();
   if(role==="radio"||role==="radioMonster")drawWalkie(x-22,y-40+b,1,-1); /* 📻 same radio as yours */
   if(S.sel&&S.sel.kind==="staff"&&S.sel.id===role+":"+i)
    drawInfoPill(x,y-128,def.icon+" "+(def.names[i]||def.label)+" · "+def.label);
   charEnd();ctx.restore();
  }}}
function hellMotelLogo(){
 let win="";
 for(let r=0;r<4;r++)for(let c=0;c<3;c++){
  const lit=(r*3+c)%3!==1;
  win+='<rect x="'+(52+c*30)+'" y="'+(58+r*26)+'" width="17" height="15" rx="2" fill="'+(lit?"#ffd97a":"#241a38")+'"'+(lit?' opacity=".95"':'')+'/>';}
 return '<div class="hellLogo" role="img" aria-label="Hell Motel — haunted motel logo sign">'+
 '<svg viewBox="0 0 640 196" aria-hidden="true"><defs>'+
 '<linearGradient id="hmBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0a1e"/><stop offset=".55" stop-color="#160a24"/><stop offset="1" stop-color="#07060f"/></linearGradient>'+
 '<linearGradient id="hmHell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3c6"/><stop offset=".45" stop-color="#ff3b47"/><stop offset="1" stop-color="#a30f22"/></linearGradient>'+
 '<linearGradient id="hmGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#ffc857"/><stop offset="1" stop-color="#d9a521"/></linearGradient></defs>'+
 '<rect x="3" y="3" width="634" height="190" rx="20" fill="url(#hmBg)" stroke="#d9a521" stroke-width="3"/>'+
 '<rect x="11" y="11" width="618" height="174" rx="15" fill="none" stroke="#ff5470" stroke-width="1.6" opacity=".65"/>'+
 '<circle cx="578" cy="42" r="21" fill="#f7ead0"/><circle cx="569" cy="36" r="18" fill="#1d0b26"/>'+
 '<path d="M512 34 q7-8 14 0 q7-8 14 0 q-7 3-14 1 q-7 2-14-1Z" fill="#0b0714"/>'+
 '<path d="M540 62 q6-7 12 0 q6-7 12 0 q-6 3-12 1 q-6 2-12-1Z" fill="#0b0714"/>'+
 '<path d="M58 46 Q38 22 20 26 Q40 34 44 54Z" fill="url(#hmGold)"/>'+
 '<path d="M128 46 Q148 22 166 26 Q146 34 142 54Z" fill="url(#hmGold)"/>'+
 '<rect x="42" y="44" width="102" height="128" rx="5" fill="#1c1030" stroke="#d9a521" stroke-width="2.5"/>'+
 '<path d="M36 46 L93 24 L150 46Z" fill="#3d0710" stroke="#ff5470" stroke-width="2"/>'+
 win+
 '<rect x="80" y="140" width="26" height="32" rx="9" fill="#8f1220" stroke="#ffc857" stroke-width="2"/>'+
 '<circle cx="93" cy="52" r="6" fill="#ff3b47"/><circle cx="93" cy="52" r="2.4" fill="#1a0510"/>'+
 '<text x="176" y="98" font-family="Creepster, Georgia, serif" font-size="74" letter-spacing="3" fill="url(#hmHell)" stroke="#2a0208" stroke-width="1.4">HELL</text>'+
 '<text x="352" y="98" font-family="Creepster, Georgia, serif" font-size="74" letter-spacing="3" fill="#fff7e6" stroke="#2a0208" stroke-width="1.4">MOTEL</text>'+
 '<path d="M182 116 q14 10 26 0 q-13 16-26 0Z" fill="#ff3b47"/>'+
 '<text x="222" y="130" font-family="system-ui, sans-serif" font-size="19" font-weight="900" letter-spacing="6" fill="url(#hmGold)">HAUNTED MOTEL</text>'+
 '<rect x="182" y="142" width="150" height="30" rx="15" fill="#0b3520" stroke="#3ee6c4" stroke-width="2"/>'+
 '<text x="257" y="163" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="900" letter-spacing="3" fill="#b8fff2">VACANCY</text>'+
 '<text x="352" y="163" font-family="system-ui, sans-serif" font-size="15" font-weight="800" fill="#ffb3c6">👻 sleep if you dare…</text>'+
 '</svg></div>';}
function staffRowHtml(pic,name,sub,btn){
 return '<div class="staffRow"><span class="stPic" aria-hidden="true">'+pic+'</span>'+
  '<span class="stMain"><b>'+name+'</b><span>'+sub+'</span></span>'+(btn||"")+'</div>';}
function hireAllHtml(){
 syncCooks();
 const cookRows=cooks.length?cooks.map(c=>{const r=S.rooms.find(x=>x.id===c.roomId);
   return staffRowHtml("👨‍🍳",c.name+" — Cook","🍳 Kitchen"+(r?" Room "+r.num+" · "+floorLabel(r.floor):"")+" · "+(cookGuardLocked()?"🫀 kitchen closed — protecting the core until it opens at 7:00 AM, cannot leave it":"cooks in today's kitchen 7 AM–9 PM (food of the day on the menu board), patrols between meals; at 9 PM the kitchen closes and he guards the core until 7 AM")+"<br>"+staffTalentTxt("cook"));}).join("")
  :staffRowHtml("👨‍🍳","No cook yet","Build a 🍳 kitchen and a cook comes with it — one cook per kitchen room expanded in.");
 const hiredRows=Object.keys(JOB_ROLES).filter(role=>role!=="octopus").map(role=>{const def=JOB_ROLES[role],n=hiredCount(role);
   if(!n)return "";
   return def.names.slice(0,n).map((nm,ni)=>staffRowHtml(role==="octopus"?"🐙":jaySprHtml(jayStaffSprite(role,ni),40),nm+" — "+def.label,"💵 wage "+fmt$(def.wage)+" a day at dawn"+(role==="octopus"?" · 🛡️🐙 working in the Security Room in the basement 24/7, beside the security drone — tentacles on the cameras, wiping footage so 🔥 heat slowly falls":role==="shop"?(shopOpen()?" · 🛍️ at the stall til round 7 PM, then home":" · 🏠 gone home — back in the morning when the stall opens at 7 AM"):workerChilling(role,ni)?" · 🛋️💤 on break in the lounge in the basement — asleep on the couch until back to work":workerHome(role,ni)?" · 🏠 gone home for the night — back in the morning":"")+"<br>"+staffTalentTxt(role))).join("")+
    '<div class="row" style="margin:-2px 0 9px"><button data-fire-job="'+role+'">👋 Let one '+def.label.toLowerCase()+' go (save '+fmt$(def.wage)+'/day)</button></div>';}).join("");
 const hireCards=Object.keys(JOB_ROLES).filter(role=>role!=="octopus").map(role=>{const def=JOB_ROLES[role],n=hiredCount(role);
   return '<div class="card"><h3>'+def.icon+" "+def.label+' <span class="lvl">'+n+"/"+def.max+" working</span></h3><p>"+def.ds+"<br>"+staffTalentTxt(role)+
    "<br><b>Hire "+fmt$(def.hire)+"</b> up front · <b>wage "+fmt$(def.wage)+"/day</b> at dawn.</p>"+
    '<div class="row"><button class="primary" data-hire-job="'+role+'" '+(n>=def.max||S.cash<def.hire?"disabled":"")+">"+
    (n>=def.max?"✅ Fully staffed":"🤝 Hire "+(def.names[n]||"one")+" · "+fmt$(def.hire))+"</button></div></div>";}).join("");
 return '<h3 class="secTitle">🧑‍🤝‍🧑 Working now — everyone at your motel</h3>'+
  staffRowHtml(jaySprHtml(S.phase==="night"?"caretaker-terrified":S.phase==="build"?"caretaker-neutral":"caretaker",40),"You — Manager","Runs the whole motel, day and night. No powers — your people and monsters do the work.<br>"+staffTalentTxt("manager"))+
  (shopRooms().length
    ?staffRowHtml("🛍️","Ella — Shopkeeper","💙💛 Blue hair, yellow shirt, "+(shopOpen()?"in the middle of your shop (Room "+shopKeeperRoom().num+" · "+floorLabel(shopKeeperRoom().floor)+") selling your looted clothes and items — stall open til round 7 PM, then she goes home":"gone home for the night — the stall (Room "+shopKeeperRoom().num+" · "+floorLabel(shopKeeperRoom().floor)+") is CLOSED, she comes back in the morning when it opens at 7 AM")+" · came with the shop, no wage · one shopkeeper for each square, clothes pushed to the back wall<br>"+staffTalentTxt("shop"))
    :staffRowHtml("🛍️","Ella — Shopkeeper","💙💛 Blue hair, yellow shirt — build a 🛍️ shop and Ella runs it for you, selling looted clothes and items 7 AM–7 PM, home at night. No wage."))+
  staffRowHtml("👩","Front lady — Ticket booth","🎟️ Takes the haunted motel tour money and hands out tickets ("+fmt$(tourTicketPrice(false))+" adult · "+fmt$(tourTicketPrice(true))+" kids) · tour people: haunted rooms + dining only."+(frontLadyHome()?" 🏠 Gone home for the night — her ticket booth is shut, back at it at 9 AM.":"")+"<br>"+staffTalentTxt("frontLady"))+
  staffRowHtml("🕴️","Butler — Front doors / waiting area","🍽️🕴️ Wears the SAME outfit as the Tall Servant who serves the food, so they both look the same · 💬 greets everyone about the weather · ✋ stops one booked guest a day and holds them while their fear climbs · 🌙🚪 if a customer with a room comes in at night he escorts them to their room, diverting them from the dead people (walk up to escort them yourself).<br>"+staffTalentTxt("butler"))+
  cookRows+
  (diningUnlocked()
    ?staffRowHtml("🕴️","The Tall Servant — Dining room",servantStatusTxt()+"<br>🍽️ He gave the butler the same outfit, so they both look the same.<br>"+staffTalentTxt("servant"))
    :staffRowHtml("🕴️","Tall Servant — not hired yet","🔒 Unlock the 🍽️ dining room ("+fmt$(DINING_UNLOCK_COST)+") and he comes with it, serving food from the kitchen by day.",
      '<button class="gold" data-hire-servant '+(S.cash<DINING_UNLOCK_COST?"disabled":"")+">🤝 Hire · "+fmt$(DINING_UNLOCK_COST)+"</button>"))+
  hiredRows+
  '<h3 class="secTitle">🛡️ Security Room monsters — hire &amp; fire</h3>'+
  '<p>These monsters work in the <b>🛡️ Security Room in the basement</b> — the one that is already there, beside your security drone, 24/7. No new room. '+
  'Hire and fire them one by one depending on how good each is at <b>👀 detecting people</b> and <b>🎥 deleting / cleaning out footage</b>. '+
  'The one who does most of the <b>🫥 covering up and hiding for the monsters</b> and publishes better than the others has the <b>🖤 DARK card</b>; '+
  'all the others have a <b>🤍 LIGHT card</b>. Each card shows its <b>⭐ specialty and skills</b> underneath. '+
  'All the security specialties live in that one room: 👀 detecting people · 🎥 deleting footage · 🫥 covering up &amp; hiding monsters · 📣 publishing clean clips · 📹 watching every camera · 🚨 spotting police/security/hunters · 🔥 cooling heat · 🧹 cleaning out evidence. '+
  '<b>'+securityStaff().length+"/"+SECURITY_MAX+" working</b> — "+securitySpecialtiesTxt()+'.</p><div class="grid">'+
  SECURITY_MONSTERS.map(securityCardHtml).join("")+'</div>'+
  '<h3 class="secTitle">🤝 People &amp; demons you can hire</h3><div class="grid">'+hireCards+
  '<div class="card"><h3>👨‍🍳 Cook <span class="lvl">'+totalCooks()+" working</span></h3><p>Every 🍳 kitchen room comes with <b>one cook</b> — expand a kitchen and the cooks add up. Cooks cook in the kitchen and carry monster meals out at night; the Tall Servant serves the guests. Dolls do not help.</p>"+
  '<div class="row"><button class="primary" data-site="market">🍳 Build a kitchen on the Market</button></div></div>'+
  '<div class="card"><h3>🪆 Porcelain Doll <span class="lvl">'+(S.monsters.some(m=>m.type==="doll")?S.monsters.filter(m=>m.type==="doll").length+" working — one per doll room":"not here yet")+'</span></h3><p>One little doll per doll room who does NOT help — by day she sits in the doll room, follows the tour child hiding from the parents, afternoon bed; at night the others wait in the doll room and she eats one soul. They live in the <b>🏨 Hell Motel</b> app with your monsters.</p>'+
  '<div class="row"><button class="primary" data-site="'+(S.monsters.some(m=>m.type==="doll")?"haunted":"hell")+'" data-hell-tab="monsters">'+(S.monsters.some(m=>m.type==="doll")?"🏨 See them in Hell Motel":"🪆 Build a doll room on the Market")+"</button></div></div>"+
  "</div>";}
function hungerStatusTxt(m){
 if(m.type==="doll")return (S.phase==="night"&&m.soulAteNight===S.night)
  ?"✨ Fed — ate her one soul tonight, scares 25% harder"
  :"✨ Eats one soul a night ("+S.souls+" soul(s) in hand)"+((m.hunger||0)>=85?" — STARVING, no soul eaten":"");
 if((m.fedT||0)>0)return "✅ Fed — full belly, scares 25% harder";
 const h=m.hunger||0;
 if(h>=85)return "🚨 STARVING — scares weaker until fed";
 if(h>44)return "🍽️ Hungry — a cook will bring food at night";
 if(h>20)return "😐 Getting hungry";
 return "😌 Full for now";}
function foodStockTxt(m){
 if(m.type==="doll")return "✨ One soul a night — "+S.souls+" soul(s) in hand"+(S.phase==="night"?(m.soulAteNight===S.night?", tonight's soul eaten":", tonight's soul not eaten yet"):"");
 const need=COOK_NEED[m.type];
 if(need){const n=fridgeStock(need);
  return n>0?"🧊 "+n+" "+(need==="blood"?"🩸 blood":"🍖 flesh")+" portion(s) in the deep freeze"
   :"⚠️ Deep freeze is OUT of "+(need==="blood"?"🩸 blood":"🍖 flesh")+" — sacrifice a body to refill it";}
 const alive=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
 const avg=alive.length?Math.round(alive.reduce((a,g)=>a+(g.fear||0),0)/alive.length):0;
 return "😱 Feeds on guest fear — average fear in the motel is "+avg+"/100 right now";}
function hellFoodHtml(){
 syncCooks();
 const mine=[S.altarGuy].concat(S.monsters).slice()
  .sort((a,b)=>(b.hunger||0)-(a.hunger||0));
 const blood=fridgeStock("blood"),flesh=fridgeStock("flesh");
 const kitchens=kitchenRooms(),dolls=allDolls();
 const jobs=cooks.filter(c=>c.feedJob);
 const hungry=mine.filter(m=>(m.hunger||0)>44),starving=mine.filter(m=>(m.hunger||0)>=85);
 const meal=mealNow();
 const nextMeal=S.phase==="night"?"🌙 Kitchen CLOSED (9 PM–7 AM) — chefs guarding the core; breakfast from 7:00 AM"
  :meal?"🍽️ "+meal.icon+" "+meal.nm+" is on now"
  :S.clock<KITCHEN_OPEN?"🍳 Kitchen opens 7:00 AM — breakfast 7:00–9:30 AM":S.clock<11.5?"🥪 Next: lunch 11:30 AM–2 PM"
  :S.clock<18?"🍽️ Next: dinner 6–7:30 PM":S.clock>=KITCHEN_CLOSE?"🍳 Kitchen closed — opens 7:00 AM, breakfast then":"🍳 Next: breakfast tomorrow 7:00 AM";
 const plates=diningPlates.filter(Boolean);
 const eating=S.guests.filter(g=>g.state==="dining");
 const waitingPlate=eating.filter(g=>g.diningSeat==null||!diningPlates[g.diningSeat]);
 const warns=[];
 if(!kitchens.length)warns.push("🍳 <b>No kitchen yet</b> — no cooks, so no guest meals and no monster meals. Build a kitchen on the 🌑 Market.");
 if(dolls.length&&S.souls<dolls.length)warns.push("✨🪆 <b>Not enough souls for the dolls</b> — each doll eats <b>one soul a night</b> ("+dolls.length+" doll(s), "+S.souls+" soul(s) in hand). A creature taking a guest gives +1 soul.");
 if(blood<=0)warns.push("🩸 <b>Deep freeze is out of blood</b> — the vampire gets no blood meal. Sacrifice a body on the basement temple altar (+3 🩸 blood, +5 🍖 flesh a body).");
 if(flesh<=0)warns.push("🍖 <b>Deep freeze is out of flesh</b> — the brute gets no meat meal. Sacrifice a body to refill it.");
 if(starving.length)warns.push("🚨 <b>Starving:</b> "+starving.map(m=>MONSTER_TYPES[m.type].icon+" "+MONSTER_TYPES[m.type].label).join(", ")+" — starving creatures scare weaker.");
 if(ensureGroceries()<=0)warns.push("🛒 <b>Pantry is out of groceries</b> — guest meals pay half price. Buy food and groceries on <b>🛒 Light Shop</b> (good internet, next to StayBooker).");
 if(!diningUnlocked())warns.push("🔒 <b>Dining room is locked</b> — guests have nowhere to eat. Unlock it for "+fmt$(DINING_UNLOCK_COST)+" and the tall servant comes with it.");
 const jobStage=c=>{const j=c.feedJob;
  if(j.stage==="fridge")return "🧊 grabbing a "+(j.need==="blood"?"🩸 blood":"🍖 flesh")+" portion from the deep freeze";
  if(j.stage==="cook")return "🍳 cooking the "+(MONSTER_TYPES[j.targetType]?MONSTER_TYPES[j.targetType].label:"monster")+" meal in the kitchen";
  if(j.stage==="deliver")return "🍽️ carrying the meal to the "+(MONSTER_TYPES[j.targetType]?MONSTER_TYPES[j.targetType].label:"monster");
  return "👨‍🍳 heading back to the kitchen";};
 const creatureCards=mine.map(m=>{const def=MONSTER_TYPES[m.type];
  const h=Math.round(clamp(m.hunger||0,0,100));
  const cls=(m.fedT||0)>0?"":h>=85?" starving":h>44?" hungry":"";
  return '<div class="card"><h3>'+def.icon+" "+def.label+' <span class="lvl">eats '+(COOK_FOOD[m.type]||"fear")+"</span></h3>"+
   '<div class="hungerBar'+cls+'" role="img" aria-label="Hunger '+h+' out of 100"><i style="width:'+h+'%"></i></div>'+
   "<p><b>Hunger "+h+"/100</b> · "+hungerStatusTxt(m)+"<br>🪫 Stamina <b>"+Math.round(m.stamina==null?100:m.stamina)+"/100</b>"+((m.stamina==null?100:m.stamina)<25?" — tired: slower, longer scare breaks":"")+"<br>"+foodStockTxt(m)+"</p>"+
   '<div class="row"><button data-find-creature="'+(m===S.altarGuy?"altar":m.uid)+'">👁️ Find in the motel</button></div></div>';}).join("");
 const roomFor={banshee:"wailing",doll:"dollhouse",brute:"lair",vampire:"coffin",crawler:"crawl"};
 const notYetDiets=Object.keys(roomFor).filter(t=>!S.monsters.some(m=>m.type===t))
  .map(t=>MONSTER_TYPES[t].icon+" "+MONSTER_TYPES[t].label+" eats "+(COOK_FOOD[t]||"fear")).join("<br>");
 return '<div class="row" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0">'+
  '<b style="color:#fff">🍽️ Food — everything to track, in one place</b>'+
  '<button data-hell-refresh>🔄 Refresh</button></div>'+
  (warns.length?'<div class="foodWarn">⚠️ <b>Needs fixing</b><br>'+warns.join("<br>")+"</div>"
   :'<div class="foodOk">✅ <b>Food is sorted</b> — kitchen open 7 AM–9 PM, servant serving guests, chefs guarding the core while it is shut, souls for the dolls.</div>')+
  '<h3 class="secTitle">🧊 Food you have stored</h3><div class="grid">'+
  '<div class="card"><div class="foodBig">🩸 '+blood+'<small>BLOOD PORTIONS · DEEP FREEZE</small></div>'+
   "<p>For the 🧛 vampire's night meal. Each sacrifice puts <b>+3 blood</b> in the deep freeze in Room 0.</p></div>"+
  '<div class="card"><div class="foodBig">🍖 '+flesh+'<small>FLESH PORTIONS · DEEP FREEZE</small></div>'+
   "<p>For the 👹 brute. Each sacrifice puts <b>+5 flesh</b> in the deep freeze.</p></div>"+
  '<div class="card"><div class="foodBig">🩸 '+(S.blood||0)+'<small>STORED BLOOD · SEPARATE</small></div>'+
   "<p>Blood you have stored up (vampire drinking / tribute). Drink 5 of it on the 🌑 Market to heal your core +20.</p></div>"+
  '<div class="card"><div class="foodBig">🧺 '+ensureGroceries()+'<small>GROCERIES · PANTRY</small></div>'+
   "<p>Guest meals use <b>1 grocery</b> each and pay full price. Buy more food and groceries on <b>🛒 Light Shop</b>.</p>"+
   '<div class="row"><button data-site="lightshop">🛒 Buy groceries on Light Shop</button></div></div>'+
  '<div class="card"><div class="foodBig">✨ '+S.souls+'<small>SOULS · 👻 '+Math.floor(S.ess)+' ESSENCE</small></div>'+
   "<p>The other things to track — the full <b>✨ Souls</b> count is further down this page.</p></div></div>"+
  '<h3 class="secTitle">🍳 Kitchen &amp; cooks ('+totalCooks()+' cook'+(totalCooks()===1?"":"s")+')</h3><div class="grid">'+
  (kitchens.length?kitchens.map(r=>'<div class="card"><h3>🍳 Kitchen Room '+r.num+' <span class="lvl">'+roomTierTxt(r)+"</span></h3>"+
    "<p>"+floorLabel(r.floor)+" · "+roomSpan(r)+" kitchen room(s) expanded · 👨‍🍳 "+cookCountFor(r)+" cook(s): "+
    cooks.filter(c=>c.roomId===r.id).map(c=>c.name).join(", ")+
    "<br>🕘 Open 7:00 AM–9:00 PM — cooks cook here (the Tall Servant serves the guests). At 9 PM the kitchen closes and the chefs guard the 🫀 core until it opens again at 7 AM. Dolls do not help.</p></div>").join("")
   :'<div class="card"><h3>🍳 No kitchen yet</h3><p>Build a kitchen and a cook comes with it — one cook per kitchen room expanded in.</p>'+
    '<div class="row"><button class="primary" data-site="market">🍳 Build a kitchen on the Market</button></div></div>')+
  '<div class="card"><h3>🕐 Kitchen &amp; meal times</h3><p>🍳 <b>Kitchen open 7:00 AM–9:00 PM</b> · closed all night, chefs on the core<br>🍳 Breakfast 7:00–9:30 AM<br>🥪 Lunch 11:30 AM–2 PM<br>🍽️ Dinner 6–7:30 PM<br><b>'+nextMeal+"</b></p></div></div>"+
  '<h3 class="secTitle">🍽️ Dining room, cooks &amp; doll souls</h3><div class="grid">'+
  '<div class="card"><h3>🍽️ Dining room <span class="lvl">'+(diningUnlocked()?"🔓 open":"🔒 locked")+"</span></h3><p>"+
   (diningUnlocked()?servantStatusTxt()+"<br>🍽️ Plates on tables: <b>"+plates.length+"/6</b>"+
     (plates.length?" ("+plates.map(p=>p.icon).join(" ")+")":"")+
     "<br>🧳 Guests eating now: <b>"+eating.length+"</b>"+
     (waitingPlate.length?" · ⏳ "+waitingPlate.length+" waiting for a plate":"")
    :"Unlock it for <b>"+fmt$(DINING_UNLOCK_COST)+"</b> and the 🕴️ tall servant comes with it, serving food from the kitchen by day.")+"</p>"+
   (diningUnlocked()?"":'<div class="row"><button class="gold" data-hire-servant '+(S.cash<DINING_UNLOCK_COST?"disabled":"")+">🔓 Unlock dining · "+fmt$(DINING_UNLOCK_COST)+"</button></div>")+"</div>"+
  '<div class="card"><h3>👨‍🍳 Chefs on the hunt <span class="lvl">'+jobs.length+" cook(s) out</span></h3><p>"+
   (jobs.length?jobs.map(c=>"👨‍🍳 "+c.name+": "+jobStage(c)).join("<br>")
    :(kitchenOpen()?"No cook is out right now — the chefs are in the kitchen (open til 9 PM); when it closes they guard the 🫀 core until 7 AM.":"The kitchen is closed (9 PM–7 AM) — the chefs are guarding the 🫀 core until it opens at 7:00 AM."))+"</p></div>"+
  '<div class="card"><h3>🪆✨ Doll souls <span class="lvl">one soul a night each</span></h3><p>'+
   (dolls.length?dolls.map(o=>"🪆 "+dollName(o.d.lookIdx||0)+": "+(S.phase==="night"?(o.m.soulAteNight===S.night?"✨ ate her one soul tonight":"✨ no soul eaten yet tonight — hungry"):"✨ eats one soul tonight")+" · dolls do not help clean or carry food").join("<br>")
    :"No dolls yet — build a doll room and its one doll will eat one soul a night.")+"</p>"+
   (dolls.length?"":'<div class="row"><button class="primary" data-site="market">🪆 Get a doll room on the Market</button></div>')+"</div></div>"+
  '<h3 class="secTitle">👹 Who eats what — hungriest first ('+hungry.length+" hungry)</h3>"+
  '<p class="small">🌙 The kitchen is closed 9 PM–7 AM and the chefs guard the 🫀 core while they\'re not working, so nobody carries trays out — a kill feeds the killer, 👻 ghosts eat 😱 fear, and each 🪆 doll eats ✨ <b>one soul a night</b>. Fed = scares <b>25% harder</b> · starving (85+) = scares weaker.</p>'+
  '<div class="grid">'+creatureCards+"</div>"+
  (notYetDiets?'<h3 class="secTitle">🔒 Not yours yet — what they will eat</h3><div class="card"><p>'+notYetDiets+"</p>"+
   '<div class="row"><button class="primary" data-site="market">🔥 Get them on the Market</button></div></div>':"");}
function hellSoulsHtml(){
 const bodies=bodyList().length;
 const soulCosts=Object.keys(MONSTER_TYPES).filter(t=>MONSTER_TYPES[t].souls>0).map(t=>{
  const def=MONSTER_TYPES[t],owned=t==="altar"||S.monsters.some(m=>m.type===t);
  return def.icon+" "+def.label+" — "+def.souls+" soul"+(def.souls===1?"":"s")+(owned?" · ✅ yours":" · not yours yet");}).join("<br>");
 return '<div class="row" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0">'+
  '<b style="color:#fff">✨ Souls — everything to track, in one place</b>'+
  '<button data-hell-refresh>🔄 Refresh</button></div><div class="grid">'+
  '<div class="card"><div class="foodBig">✨ '+S.souls+'<small>SOULS</small></div>'+
   "<p>+1 soul every time a creature takes a guest. The big monsters cost souls on the 🌑 Market, and each 🪆 doll eats <b>one soul a night</b>.</p></div>"+
  '<div class="card"><div class="foodBig">👻 '+Math.floor(S.ess)+'<small>ESSENCE</small></div>'+
   "<p>Harvested from fear — kills, sacrifices, livestream donations. Spend it on monsters, rooms and healing.</p></div>"+
  '<div class="card"><div class="foodBig">🩸 '+(S.blood||0)+'<small>STORED BLOOD</small></div>'+
   "<p>Deep freeze for cooking: <b>"+fridgeTxt()+"</b> — the full food count is in the 🍽️ Food part above.</p></div>"+
  '<div class="card"><h3>☠️ Bodies &amp; hunt</h3><p><b>'+bodies+" bod"+(bodies===1?"y":"ies")+"</b> waiting · "+
   (S.kills||0)+" taken · "+(S.fled||0)+" ran away · "+(S.nightsDone||0)+" night(s) done<br>"+
   "⭐ Fear Lv "+(S.level||1)+" · "+Math.floor(S.xp||0)+" XP · 🫀 core "+Math.ceil(S.coreHP)+"/"+S.coreMax+
   " · 🔥 heat "+Math.round(S.heat)+"</p></div></div>"+
  '<h3 class="secTitle">✨ What souls buy</h3><div class="card"><p>'+soulCosts+"</p>"+
  '<div class="row"><button class="primary" data-site="market">🌑 Spend souls on the Market</button>'+
  '<button data-site="darktrade">🌑🏦 Money in Banking of the Dark Arts</button></div></div>';}
function hellTotalsHtml(){
 const meat=fridgeStock("flesh");
 const blood=(S.blood||0)+fridgeStock("blood");
 const customers=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").length
  +waitingWalkins().length;
 const monsters=1+S.monsters.length;
 const rows=[
  ["health","🫀 Health",Math.ceil(S.coreHP)],
  ["food","🍽️ Food",meat+blood],
  ["souls","✨ Souls",S.souls],
  ["fear","😱 Fear",Math.round(S.fearGathered||0)],
  ["meat","🍖 Meat",meat],
  ["blood","🩸 Blood",blood],
  ["money","💵 Money",fmt$(S.cash)],
  ["customers","🧳 Customers",customers],
  ["monsters","👹 Monsters",monsters]];
 return '<div class="hellTotals" aria-label="Your totals: health, food, souls, fear gathered, meat, blood, money, customers and monsters">'+
  rows.map(r=>'<div class="hellTotal '+r[0]+'"><span class="htLabel">'+r[1]+
   '</span><span class="htValue">'+r[2]+"</span></div>").join("")+"</div>";}
function hauntedHtml(){
 const mine=[S.altarGuy].concat(S.monsters);
 const cards=mine.map(m=>{const def=MONSTER_TYPES[m.type];
   const home=m===S.altarGuy?altarHomeRoom():(m.homeRoomId!=null?S.rooms.find(r=>r.id===m.homeRoomId):null);
   return '<div class="card"><h3>'+def.icon+" "+def.label+' <span class="lvl">Lv '+m.lvl+"</span></h3><p><b>"+creatureThreshTxt(m)+"</b><br>"+
    creatureStatusTxt(m)+"<br>"+(home?"🏠 Home: Room "+home.num+" · "+floorLabel(home.floor)
     :isSpiderKind(m)&&spiderNestRoom(m)?"🕷️ Their room: Room "+spiderNestRoom(m).num+" · "+floorLabel(spiderNestRoom(m).floor)+" — their own spider room"
     :"🏠 No home room yet")+
    (m.hunger!=null?"<br>🍽️ Hunger "+Math.round(m.hunger)+"/100"+(m.fedT>0?" · fed, scares harder":""):"")+
    "<br>"+monsterPhoneTxt(m)+
    "<br>😱 "+def.scare.nm+" · eats "+(COOK_FOOD[m.type]||"fear")+"</p>"+
    '<div class="row"><button data-find-creature="'+(m===S.altarGuy?"altar":m.uid)+'">👁️ Find in the motel</button></div>'+
    (m.type==="doll"?'<p class="small">📍 <b>Assign each doll her floor</b> — she stays there, cleans only that floor\'s mess, carries food trays there, and by day only follows a hanging-around tour child who saw the dolls — passing-by and overnight children are not followed (one doll goes off to an overnight child\'s room instead):</p><div class="row">'+dollAssignButtonsHtml(m)+"</div>":"")+
    "</div>";}).join("");
 const roomFor={banshee:"wailing",doll:"dollhouse",brute:"lair",vampire:"coffin",crawler:"crawl"};
 const notYet=Object.keys(roomFor).filter(t=>!S.monsters.some(m=>m.type===t)).map(t=>{
   const def=MONSTER_TYPES[t],rk=ROOM_KINDS[roomFor[t]];
   return '<div class="card"><h3>'+def.icon+" "+def.label+' <span class="lvl">not yours yet</span></h3><p>'+creatureRoleTxt({type:t})+
    " · 😱 "+def.scare.nm+"<br>Build a <b>"+rk.icon+" "+rk.label+"</b> and its OWN "+def.label+" comes with it, included — every monster room brings its own monster, and expanding them keeps them all in the one room. It comes with its own 📱 <b>Darknet phone</b> too — 👹 Face Off for talking and hanging out, 🌑 Market for buying, like every ghost, spirit, demon and monster.</p>"+
    '<div class="row"><button class="primary" data-site="market">🌑 Get on the Market</button></div></div>';}).join("");
 const body=hellFoodHtml()+
  '<h3 class="secTitle">👹 Your monsters ('+mine.length+")</h3><div class=\"grid\">"+cards+"</div>"+
  (notYet?'<h3 class="secTitle">🔒 Not yours yet</h3><div class="grid">'+notYet+"</div>":"")+
  hellSoulsHtml();
 return '<div class="site hauntedSite"><div class="siteHero hauntedHero"><div class="siteLogo">🏨 Hell Motel</div>'+
  '<p>Everything you need to <b>track</b> in one app — your <b>totals</b> first, then <b>🍽️ Food</b> (deep freeze, kitchen, cooks, dining, who is hungry), your <b>👹 monsters</b> (every one on their 📱 <b>Darknet phone</b> — 👹 Face Off for chatting, 🌑 Market for buying) and <b>✨ souls</b>. '+
  "🎟️ Day tour: <b>"+(tourOpenNow()?"OPEN — "+hauntedTourRooms().length+" haunted room(s) unlocked, entry fee "+fmt$(tourTicketPrice(false))+" adult · "+fmt$(tourTicketPrice(true))+" kids":"closed right now — entry fee "+fmt$(tourTicketPrice(false))+" adult · "+fmt$(tourTicketPrice(true))+" kids")+"</b> (👹 "+monsterRoomCount()+" monster room(s) — every monster room doubles the entry fee).</p>"+hellTotalsHtml()+
  "</div>"+body+"</div>";}
function marketStamp(){const c=typeof S.clock==="number"?S.clock:6;
 return (Math.max(1,S.night||1)-1)*24+(c<6?c+24:c);}
function marketPoint(){return [marketStamp(),
 Math.round(S.cash||0),Math.floor(S.ess||0),S.souls||0,Math.floor(S.xp||0),
 S.blood||0,fridgeStock("blood"),fridgeStock("flesh"),pocketCount(),
 Math.ceil(S.coreHP||0),Math.round(S.heat||0),
 S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").length,
 Math.round((S.stream&&S.stream.viewers)||0)];}
function recordMarketPoint(){
 if(!S||S.over)return;
 if(!Array.isArray(S.marketHist))S.marketHist=[];
 const last=S.marketHist[S.marketHist.length-1];
 if(last&&marketStamp()-last[0]<0.25)return;
 S.marketHist.push(marketPoint());
 if(S.marketHist.length>192)S.marketHist=S.marketHist.slice(-192);}
function marketSeries(){
 const hist=(Array.isArray(S.marketHist)?S.marketHist:[]).slice();
 const now=marketPoint();
 if(!hist.length||now[0]>hist[hist.length-1][0])hist.push(now);
 else hist[hist.length-1]=now;
 return hist;}
function sparkPoints(vals,w,h,pad){
 let lo=Math.min.apply(null,vals),hi=Math.max.apply(null,vals);
 if(hi-lo<1){hi+=0.5;lo-=0.5;}
 const n=vals.length;
 return vals.map((v,i)=>{
  const x=n<2?w/2:pad+(w-pad*2)*i/(n-1);
  const y=pad+(h-pad*2)*(1-(v-lo)/(hi-lo));
  return x.toFixed(1)+","+y.toFixed(1);}).join(" ");}
function pcChartRow(lab,val,viz){
 return '<div class="pcChartRow"><span class="pcChartLab">'+lab+'</span>'+viz+
  '<span class="pcChartVal">'+val+'</span></div>';}
function pcBarViz(pct,color){
 return '<span class="pcChartViz"><span class="pcBar" style="display:block"><i style="width:'+
  clamp(Math.round(pct||0),0,100)+'%;background:'+color+'"></i></span></span>';}
function pcNoViz(){
 return '<span class="pcChartViz"><span class="pcChartNone" style="display:block"></span></span>';}
function pcSparkViz(hist,col,color){
 const vals=hist.map(h=>+h[col]||0);
 if(vals.length<2)
  return '<span class="pcChartViz"><svg viewBox="0 0 160 18" preserveAspectRatio="none" aria-hidden="true">'+
   '<line x1="2" x2="158" y1="9" y2="9" stroke="'+color+'" stroke-width="2.5" stroke-linecap="round"/></svg></span>';
 const pts=sparkPoints(vals,160,18,2),last=pts.split(" ").pop().split(",");
 return '<span class="pcChartViz"><svg viewBox="0 0 160 18" preserveAspectRatio="none" aria-hidden="true">'+
  '<polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+
  '<circle cx="'+last[0]+'" cy="'+last[1]+'" r="3" fill="'+color+'"/></svg></span>';}
function pcMiniChartHtml(title,sub,cls,rows){
 return '<div class="pcChart" aria-label="'+title+' chart">'+
  '<div class="pcChartHead"><b>'+title+'</b><span>'+sub+'</span></div>'+
  '<div class="pcChartSec '+cls+'">'+rows+'</div></div>';}
function pcChartHtml(){
 const st=ensureGhostNet(),hist=marketSeries(),r=motelRating(),radar=radarNow();
 const caps=st.captures,unposted=caps.filter(c=>!c.posted);
 const guestsIn=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
 const secHere=guestsIn.filter(g=>g.type==="security").length;
 const polHere=guestsIn.filter(g=>g.type==="police").length;
 const xpNext=xpNextForLevel(S.level||1);
 const sec=(cls,title,rows)=>'<div class="pcChartSec '+cls+'"><h4>'+title+'</h4>'+rows+'</div>';
 return '<div class="pcChart" aria-label="Your chart: ratings, output, followers, dark web and security">'+
  '<div class="pcChartHead"><b>📊 YOUR CHART</b><span>📅 Day '+S.night+" · "+clockTxt()+' · 🧑 You: Manager</span></div>'+
  sec("ratings","⭐ Ratings",
   pcChartRow("🏨 Motel rating",starsTxt(r.stars)+" "+r.stars.toFixed(1)+"/5",pcBarViz(r.stars/5*100,"#ffc857"))+
   pcChartRow("⭐ Fear Lv "+(S.level||1),Math.floor(S.xp||0)+"/"+xpNext+" XP",pcBarViz((S.xp||0)/xpNext*100,"#ff7ab6")))+
  sec("output","📤 Output",
   pcChartRow("💵 Cash",fmt$(S.cash),pcSparkViz(hist,1,"#4ade80"))+
   pcChartRow("👻 Essence",Math.floor(S.ess),pcSparkViz(hist,2,"#3ee6c4"))+
   pcChartRow("✨ Souls",S.souls,pcSparkViz(hist,3,"#c48dff"))+
   pcChartRow("🩸 Blood",S.blood||0,pcSparkViz(hist,5,"#ff7080"))+
   pcChartRow("🧊 Deep freeze","🩸 "+fridgeStock("blood")+" · 🍖 "+fridgeStock("flesh"),pcNoViz())+
   pcChartRow("🎒 Looted items",pocketCount(),pcSparkViz(hist,8,"#ffc857"))+
   pcChartRow("🫀 Core",Math.ceil(S.coreHP)+"/"+S.coreMax,pcBarViz(S.coreHP/S.coreMax*100,"#ff8fa3"))+
   pcChartRow("🧳 Guests in",guestsIn.length,pcSparkViz(hist,11,"#8fd8ff")))+
  sec("followers","👥 Followers",
   pcChartRow("👻🌐 Ghost Net followers",st.ghostFollowers,pcNoViz())+
   pcChartRow("📹 Live viewers",'<span data-stream-viewers>'+Math.round(st.viewers)+"</span>",pcSparkViz(hist,12,"#ff9ecb"))+
   pcChartRow("👀 Peak viewers",Math.round(st.peak||0),pcNoViz()))+
  sec("darkweb","🕸️ Darknet — Ghost Net",
   pcChartRow("🎬 Ghost videos made",st.ghostVideos,pcNoViz())+
   pcChartRow("📸🎥 Captures",caps.length+" kept · "+unposted.length+" waiting",pcNoViz())+
   pcChartRow("👛 Purses earned",fmt$(st.ghostCash)+" + "+st.ghostEss+" ess",pcNoViz())+
   pcChartRow("👛 Waiting to post",unposted.length?fmt$(unposted.reduce((a,c)=>a+c.cash,0))+" + "+unposted.reduce((a,c)=>a+c.ess,0)+" ess":"—",pcNoViz())+
    pcChartRow("🌑🏦 Banking of the Dark Arts",((S.blackMarket&&S.blackMarket.trades)||0)+" done",pcNoViz())+
   pcChartRow("📱 Monster phones online",monsterPhoneUsers().length+" on the Darknet",pcNoViz()))+
  sec("balance","⚖️ Monsters ⇄ guests",balanceChartRows())+
  sec("security","🛡️ Security — police",
   pcChartRow("🚔 Police",radar.lab,pcBarViz(radar.heat,"#ff3b47"))+
   pcChartRow("🔥 Heat",radar.heat+"/100",pcSparkViz(hist,10,"#ff8a3d"))+
   pcChartRow("🏨 In the motel","🔦 "+secHere+" · 🚔 "+polHere,pcNoViz())+
   pcChartRow("📹 Cameras spotted",st.noticed||0,pcNoViz()))+
  "</div>";}
function marketSheetHtml(){
 const hist=marketSeries();
 const rows=[
  [1,"CASH","💵 Cash",fmt$(S.cash),false],
  [2,"ESS","👻 Essence",Math.floor(S.ess),false],
  [8,"LOOT","🎒 Looted items",pocketCount(),false],
  [11,"GUEST","🧳 Guests",S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").length,false],
  [12,"LIVE","📹 Live viewers",Math.round(S.stream.viewers),false]];
 const cashVals=hist.map(r=>r[1]);
 const cashLo=Math.min.apply(null,cashVals),cashHi=Math.max.apply(null,cashVals);
 const cashUp=cashVals[cashVals.length-1]>=cashVals[0];
 const cashCol=cashVals[cashVals.length-1]===cashVals[0]?"#9db3a4":cashUp?"#4ade80":"#ff7080";
 const grid=[0.25,0.5,0.75].map(f=>'<line x1="0" x2="640" y1="'+(220*f)+'" y2="'+(220*f)+'" stroke="rgba(123,228,149,.16)" stroke-width="1"/>').join("");
 const bigPts=sparkPoints(cashVals,640,220,14);
 const area=hist.length>1?'<polygon points="14,206 '+bigPts+' 626,206" fill="'+cashCol+'" opacity="0.14"/>':"";
 const rowHtml=rows.map(r=>{
  const vals=hist.map(h=>h[r[0]]);
  const first=vals[0],cur=vals[vals.length-1],diff=cur-first;
  const good=r[4]?diff<0:diff>0,bad=r[4]?diff>0:diff<0;
  const cls=diff===0?"mFlat":good?"mUp":"mDown";
  const col=diff===0?"#9db3a4":good?"#4ade80":"#ff7080";
  const arrow=diff===0?"—":diff>0?"▲":"▼";
  const pct=first!==0?" ("+(diff>0?"+":"")+Math.round(diff/Math.abs(first)*100)+"%)":"";
  const chg=hist.length<2?"— new chart":arrow+" "+(diff>0?"+":"")+diff+pct;
  return '<div class="marketRow"><div class="mTick"><b>'+r[2]+'</b><small>'+r[1]+"</small></div>"+
   '<svg class="mSpark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true">'+
   '<polyline points="'+sparkPoints(vals,160,34,3)+'" fill="none" stroke="'+col+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>'+
   '<div class="mVal"><b>'+r[3]+'</b><span class="'+cls+'">'+chg+"</span></div></div>";}).join("");
 return '<div class="marketSheet" aria-label="Stock market chart sheet of your totals: cash, essence, looted items, guests and live viewers">'+
  '<div class="marketHead"><b>📈 HELL MOTEL MARKET</b><span>📅 Day '+S.night+" · "+clockTxt()+" · 🧑 You: Manager</span></div>"+
  '<div class="marketBig"><div class="marketBigLab"><span>💵 CASH CHART</span><b>High '+fmt$(cashHi)+" · Low "+fmt$(cashLo)+"</b></div>"+
  '<svg viewBox="0 0 640 220" preserveAspectRatio="none" aria-hidden="true">'+grid+area+
  '<polyline points="'+bigPts+'" fill="none" stroke="'+cashCol+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>'+
  '<div class="marketBigLab"><span>'+(hist.length<2?"Chart starts now":"Since the chart started")+'</span><span>Now <b>'+fmt$(S.cash)+"</b></span></div></div>"+
  '<div class="marketCols"><span>TOTAL</span><span>CHART</span><span>AMOUNT · CHANGE</span></div>'+
  rowHtml+
  '<p class="marketFoot">▲ going up · ▼ going down — change is since this chart started. A new point lands every game quarter-hour and the sheet keeps the last 48 game hours, saved with your motel.</p>'+
  "</div>";}
function bankingHtml(wallet){
 const feesDue=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone"&&!g.tourVisitor)
   .reduce((a,g)=>a+Math.max(0,g.feeDue||0),0);
 const lootValue=Object.entries(Object.assign({},S.pocket||{}))
   .concat(Object.entries(S.lootStorage||{}))
   .reduce((a,[it,n])=>a+(SHOP_PRICES[it]||10)*n,0);
 const moneyLog=(S.log||[]).filter(l=>/\$|wage|paid|donation/i.test(l.t)).slice(0,10);
 return '<div class="site bankingSite darkArtsBank"><div class="siteHero bankingHero"><div class="siteLogo">🌑🏦 Banking of the Dark Arts</div>'+
  '<p><b>All dark trading and anything to do with finances and money is in here now</b> — this is <b>how Hell runs</b>: the <b>economy every demon, monster and spirit runs off</b>. '
  +'Cash is human money, <b>👻 essence</b> is bottled fear, <b>✨ souls</b> and <b>🩸 blood</b> are demon currency, and the 🧊 deep freeze feeds the creatures. '
  +'Balances, the market chart, money coming in, <b>wages going out</b> at dawn and recent money — all of it, in this one tab.</p>'+
  '<div class="bankBalance"><small>💵 CASH BALANCE · DAY '+S.night+" · "+clockTxt()+"</small>"+fmt$(S.cash)+"</div>"+marketSheetHtml()+"</div>"+
  '<h3 class="secTitle">💰 What you have</h3><div class="grid">'+
  '<div class="card"><h3>💵 Cash</h3><p><b>'+fmt$(S.cash)+"</b> — room fees, tour tickets, shop sales, livestream donations and looted wallets.</p></div>"+
  '<div class="card"><h3>👻 Essence</h3><p><b>'+Math.floor(S.ess)+" essence</b> — fear harvested from guests. Ghosts and spirits run off it; spend it on monsters, rooms and mending your core.</p></div>"+
  '<div class="card"><h3>✨ Souls</h3><p><b>'+S.souls+" soul(s)</b> — demon currency. Big monsters cost souls, each 🪆 doll eats <b>one soul a night</b>, and Vex buys and sells them right here.</p></div>"+
  '<div class="card"><h3>🩸 Blood &amp; 🧊 deep freeze</h3><p><b>'+(S.blood||0)+" stored blood</b> · deep freeze 🩸 "+fridgeStock("blood")+" blood · 🍖 "+fridgeStock("flesh")+" flesh — 🧛 vampires run off blood, 👹 brutes and spiders off flesh meals the cooks make from it.</p></div>"+
  '<div class="card"><h3>📹 Livestream + 👻🌐 Ghost Net</h3><p><b>'+Math.round(S.stream.viewers)+" watching</b> · donations so far <b>"+fmt$(S.stream.donations||0)+"</b> + "+Math.floor(S.stream.essence||0)+" essence"+
   ((S.stream.cashBank||0)>=1?"<br>💸 "+fmt$(Math.floor(S.stream.cashBank))+" in donations still coming in":"")+
   "<br>👻🌐 <b>"+Math.round(S.stream.ghostFollowers||0)+" Ghost Net followers</b> · "+(S.stream.captures||[]).filter(c=>!c.posted).length+" unposted anomaly capture(s) — sit on the office computer, click 📹 Cameras, review the shift footage and make/post the ghost video for a 👛 purse.</p></div>"+
  '<div class="card"><h3>🎒 Loot to sell</h3><p><b>'+shopStockCount()+" thing(s)</b> looted from bodies, worth about <b>"+fmt$(lootValue)+"</b> in your 🛍️ shop"+(shopRooms().length?"":" — build a shop room to sell them")+".</p></div>"+
  "</div>"+
  '<h3 class="secTitle">🔥 How Hell runs — what they all run off</h3><div class="grid">'+
  '<div class="card"><h3>👻 Ghosts &amp; spirits</h3><p>Run off <b>fear</b> — scaring guests makes 👻 essence, and essence builds their rooms, upgrades them and mends your 🫀 core. No fear, no economy.</p></div>'+
  '<div class="card"><h3>🧛 Vampires &amp; demons</h3><p>Run off <b>🩸 blood and ✨ souls</b> — drained from guests, bought from Madame Sanguine and Vex here, or sold back when you need cash.</p></div>'+
  '<div class="card"><h3>🪆 Dolls</h3><p>Run off <b>souls — one soul each, every night</b>. Keep souls coming in or the dolls go hungry.</p></div>'+
  '<div class="card"><h3>👹 Brutes, spiders &amp; the Tall Servant</h3><p>Run off <b>🍖 flesh and 🩸 blood meals</b> from the Room 0 deep freeze, cooked by your cooks — Ghor drops more in here, no names on it.</p></div>'+
  '<div class="card"><h3>💵 Human money</h3><p><b>Cash</b> comes from room fees, tour tickets, shop sales, livestream donations and looted wallets — and goes out on wages, rooms, monsters and dark trades.</p></div>'+
  '<div class="card"><h3>🌑 Dark trading</h3><p>The demons\' prices <b>move every day</b>, each demon restocks tomorrow, and every shady trade raises <b>🔥 heat</b> — Mr. Nobody\'s bribe makes the police forget.</p></div></div>'+
  '<h3 class="secTitle">⬇️ Money coming in</h3><div class="grid">'+
  '<div class="card"><h3>🛏️ Room fees due</h3><p><b>'+fmt$(feesDue)+"</b> still owed by guests staying — paid at dawn, more if they were only a little scared.</p></div>"+
  '<div class="card"><h3>🎟️ Tour tickets</h3><p><b>'+fmt$(tourTicketPrice(false))+" adult · "+fmt$(tourTicketPrice(true))+" kids</b> — 👹 "+monsterRoomCount()+" monster room(s): <b>every monster room doubles the entry fee</b> (starts $15 adult · $10 kids, 1 monster room $30 · $20, 2 rooms $60 · $40…)"+(hiredCount("tickets")?" · your "+hiredCount("tickets")+" ticket helper(s) raised the price too":"")+" — the front lady takes the money, 9 AM–7 PM.</p></div>"+
  '<div class="card"><h3>📋 Booked for tonight</h3><p><b>'+S.bookings.length+" booking(s)</b> coming in. Book more on 🛎️ StayBooker.</p>"+
  '<div class="row"><button class="primary" data-site="booking">🛎️ StayBooker</button></div></div></div>'+
  '<h3 class="secTitle">⬆️ Money going out</h3><div class="grid">'+
  '<div class="card"><h3>💼 Wages at dawn</h3><p>'+(jobWagesTotal()
    ?"<b>"+fmt$(jobWagesTotal())+" a day</b> to your "+hiredTotal()+" hired "+(hiredTotal()===1?"person":"people")+" ("+Object.keys(JOB_ROLES).filter(r=>hiredCount(r)).map(r=>JOB_ROLES[r].icon+" "+hiredCount(r)+" × "+fmt$(JOB_ROLES[r].wage)).join(" · ")+"). If the cash is not there at dawn, they quit."
    :"Nobody hired yet — <b>$0 wages</b>. Hire cleaners, ticket helpers, shop assistants and 🛡️ Security Room monsters (🖤 dark / 🤍 light cards) in the 🤝 Hire tab in 🛒 Light Shop.")+"</p>"+
  '<div class="row"><button class="primary" data-site="lightshop" data-open-hire="1">🤝 Hire — all the jobs in Light Shop</button></div></div>'+
  '<div class="card"><h3>🔥 Spending</h3><p>Monsters, rooms, floors and upgrades are on <b>🌑 Market</b>.</p>'+
  '<div class="row"><button class="primary" data-site="market">🌑 Market</button></div></div></div>'+
  '<h3 class="secTitle">🧾 Recent money</h3>'+
  (moneyLog.length?moneyLog.map(l=>'<p class="small" style="margin:4px 0"><b>Night '+l.n+"</b> · "+l.t+"</p>").join("")
    :'<p class="small">No money movements logged yet — book guests in and sell some tour tickets.</p>')+
  "</div>";}
function customersHtml(wallet){
 const inside=S.guests.filter(g=>g.state!=="gone");
 const staying=inside.filter(g=>!g.tourVisitor&&g.state!=="dead"&&g.state!=="officeWait"&&g.state!=="officeLeave");
 const tour=inside.filter(g=>g.tourVisitor&&g.state!=="dead");
 const waiting=waitingWalkins(),phone=S.requests.filter(r=>r.via!=="walkin");
 const reqRow=r=>staffRowHtml(r.via==="walkin"?"🛋️":"📞",r.name+" — "+GUEST_TYPES[r.type].label,
   (r.via==="walkin"?"Waiting in the waiting area":"Phoned for a room")+" · "+r.nights+" night(s) · pays "+fmt$(r.fee)+"<br>"+peopleTxt(r),
   '<button class="primary" data-site="booking">🛎️ Book them in</button>');
 const guestRow=g=>'<button class="guestRow" data-info-guest="'+g.id+'"><span style="font-size:20px">'+
   (g.state==="dead"?"☠️":g.tourVisitor?"🎟️":g.vampTurning?"🧛":g.asleep?"💤":"🧳")+'</span><span class="grow"><b>'+g.name+"</b> · "+
   shownGuestLabel(g)+" — "+guestStateTxt(g)+"<br><span class='small'>"+guestHpTxt(g)+" · Fear "+Math.round(g.fear)+" · 😊 Happy "+Math.round(happyOf(g))+" · "+fearTypeTxt(g)+
   (guestRoom(g)?" · Room "+guestRoom(g).num:"")+(g.nightsLeft?" · "+g.nightsLeft+" night(s) left":"")+
   (g.feeDue?" · owes "+fmt$(g.feeDue):"")+((g.visits||0)?" · 🔁 returning guest ×"+(g.visits+1):"")+(g.influencer?" · 📱 influencer":"")+"<br>"+peopleTxt(g)+"</span></span></button>";
 return '<div class="site customersSite"><div class="siteHero customersHero"><div class="siteLogo">🧳 Customers</div>'+
  '<p>Everyone <b>paying</b> — staying guests, tour people, walk-ins waiting on the couch, and phone bookings — all of it in here, behind the <b>🧳 Customers button inside 🛎️ StayBooker</b> (off the computer desktop). '+
  (customersOpen()?"🟢 <b>Open for new customers</b> (9 AM–10 PM).":S.phase==="night"?"🌙 <b>Closed for the night</b> — no new customers until 9 AM.":"🕕 <b>Early morning</b> — leftover people only, no new customers until 9 AM.")+
  " ★ <b>"+starsTxt(motelRating().stars)+" "+motelRating().stars.toFixed(1)+"/5</b> rating (service · fear · happiness). "+(motelFull()?"🚫 <b>NO VACANCY</b> — every bookable room is full.":"✅ <b>"+freeBeds()+" bed(s) free</b>.")
  +"<br>🚔 <b>Wanted "+wantedNow()+"/100</b> · 💛 <b>Loyalty "+Math.round(motelLoyalty())+"/100</b> (power "+Math.round(loyaltyPower())+") · ⚖️ "+teamMixTxt()
  +" · 📢 knowledge of your motel <b>"+knowledgePct()+"%</b>"+(knowledgeComplete()?" — <b>FULLY KNOWN</b>":"")
  +(wantedNow()>=80?"<br>🚫 <b>No civilian people come here at Wanted 80+</b> — only the teams. 💛 Loyalty pulls Wanted back under 80 and civilians return; enough Loyalty brings Wanted down by the full 100 to 0.":"")
  +(wantedNow()>=100&&!knowledgeComplete()?"<br>⚔️ Wanted 100 with low information does <b>not</b> end the game — they attack unprepared and you fight back (tap an attacker).":"")
  +"</p>"+wallet+"</div>"+
  (officeWaiters().length?'<h3 class="secTitle">🏢🚪 At the office — waiting for you to let them in ('+officeWaiters().length+")</h3>"+
   '<p class="small">Government, cops and supernatural people come to the office first and do not get into the building until you let them in. Turn one away (or keep them waiting too long) and the next one sneaks in undercover, pretending to be a normal person.</p>'+
   officeWaiters().map(g=>staffRowHtml(g.type==="police"?"🚔":g.type==="security"?"🔦":"👻",g.name+" — "+GUEST_TYPES[g.type].label,
     "Waiting in the office"+(guestRoom(g)?" · Room "+guestRoom(g).num+" held for them":"")+"<br>"+peopleTxt(g),
     '<span class="row"><button class="primary" data-let-in="'+g.id+'">🚪 Let them in</button><button data-turn-away="'+g.id+'">🚫 Turn away</button></span>')).join(""):"")+
  '<h3 class="secTitle">🛋️ Waiting on the couch to be booked in ('+waiting.length+"/"+WAITING_SEATS+")</h3>"+
  (waiting.length?waiting.map(reqRow).join(""):'<p class="small">Nobody on the couch right now. Walk-ins wait there until you book them in.</p>')+
  (phone.length?'<h3 class="secTitle">📞 Phone bookings ('+phone.length+")</h3>"+phone.map(reqRow).join(""):"")+
  '<h3 class="secTitle">🛏️ Staying guests ('+staying.length+")</h3>"+
  (staying.length?staying.map(guestRow).join(""):'<p class="small">No staying guests. Book people in on 🛎️ StayBooker.</p>')+
  '<h3 class="secTitle">🎟️ Haunted tour people ('+tour.length+")</h3>"+
  (tour.length?tour.map(guestRow).join(""):'<p class="small">No tour people right now — the front lady sells tickets 9 AM–7 PM, haunted rooms + dining only.</p>')+
  (S.bookings.length?'<h3 class="secTitle">📋 Booked for tonight ('+S.bookings.length+")</h3>"+
    S.bookings.map(b=>{const r=S.rooms.find(x=>x.id===b.roomId);
     return staffRowHtml("📋",b.name+" — "+(GUEST_TYPES[b.type]?GUEST_TYPES[b.type].label:"guest"),
      "Room "+(r?r.num:"?")+" · "+b.nights+" night(s)<br>"+peopleTxt(b));}).join(""):"")+
  townTrackerHtml()+
  '<div class="row" style="margin-top:10px"><button class="primary" data-site="booking">🛎️ Back to StayBooker — ratings, earnings &amp; deals</button>'+
  '<button data-site="darktrade">🌑🏦 See their money in Banking of the Dark Arts</button></div>'+
  "</div>";}
const BM_TALK=[
 ["👹","Vex","Souls in jars, still screaming. Fresh ones. No questions, manager."],
 ["🧛","Madame Sanguine","Blood bags, darling. Hospital grade. The hospital does not know."],
 ["👻","The Whisperer","I bottle fear while they sleep. It whispers back. Want some?"],
 ["👹","Ghor the Butcher","Deep-freeze meat, no names on it. Your brute will not ask."],
 ["🔮","Sister Hex","Forbidden ritual kits. The candles are already lit. Do not blow them out."],
 ["🕴️","Mr. Nobody","Police trouble? I know a man who knows a shredder. Cash only."],
 ["👹","Vex","That looted phone in your pocket — I pay better than your little shop."],
 ["🧛","Madame Sanguine","Sell me your spare blood, darling. I am always thirsty."],
 ["👻","The Whisperer","Essence for cash, cash for souls, souls for essence. Round and round we go."],
 ["🔮","Sister Hex","The demons were talking about your motel again. All good things. All dark things."]];
const BM_TRADES=[
 {id:"soulJar",icon:"✨🫙",nm:"Soul in a jar",demon:"👹 Vex",stock:2,heat:3,
  ds:"A stolen soul, jarred and still screaming. Counts as a real soul — spend it on big monsters, or feed a doll.",
  say:"“Fresh. It screamed the whole way here.”",cost:{cash:300},gain:{souls:1},
  reply:"Done. One soul, jarred. Do not shake it. Well — shake it a little."},
 {id:"bloodBags",icon:"🩸🛍️",nm:"Black-market blood bags",demon:"🧛 Madame Sanguine",stock:3,heat:2,
  ds:"Stolen blood bags, delivered cold. Goes straight into your stored blood — drink it to mend your core, or sell it back later.",
  say:"“Hospital grade, darling. They will never miss it.”",cost:{cash:110},gain:{blood:6},
  reply:"Six bags, darling. Cold and red. Pleasure doing dark business."},
 {id:"bottledFear",icon:"👻🍾",nm:"Bottled fear essence",demon:"👻 The Whisperer",stock:3,heat:1,
  ds:"Fear bottled off sleeping strangers. Trade one soul and the bottle pours out pure essence for monsters and rooms.",
  say:"“It whispers when you open it. Listen…”",cost:{souls:1},gain:{ess:140},
  reply:"One soul in, a bottle of fear out. Hear it whisper? That is profit."},
 {id:"freezerDrop",icon:"🧊🍖",nm:"Deep-freeze delivery",demon:"👹 Ghor the Butcher",stock:3,heat:2,
  ds:"No-name meat and blood portions dropped straight into your Room 0 deep freeze, ready for the cooks to make monster meals.",
  say:"“No names on the meat. That is the rule.”",cost:{cash:170},gain:{flesh:3,fridgeBlood:3},
  reply:"In your deep freeze already. Do not ask how I got in. I am a demon."},
 {id:"ritualKit",icon:"🕯️🔮",nm:"Forbidden ritual kit",demon:"🔮 Sister Hex",stock:2,heat:4,
  ds:"Banned candles, a black pentagram cloth and words you must never read out loud. Burns into ⭐ fear XP for your level.",
  say:"“The candles are already lit. Do not blow them out.”",cost:{cash:120,ess:50},gain:{xp:45},
  reply:"Burn it all tonight. The XP is yours. The whispers are free."},
 {id:"policeBribe",icon:"🚔💵",nm:"Make the police forget",demon:"🕴️ Mr. Nobody",stock:2,heat:0,
  ds:"Forged papers, a shredded file and one very quiet envelope. Your 🔥 heat drops — the police look the other way.",
  say:"“I know a man who knows a shredder.”",cost:{cash:280},gain:{heatCut:30},
  reply:"Forgotten. The radar goes quiet… until your next dark deal."},
 {id:"sellSoul",icon:"✨💵",nm:"Sell a soul for cash",demon:"👹 Vex",stock:3,heat:3,
  ds:"Vex buys souls off managers who need cash more than monsters. One of your souls, gone into the dark, cash in hand.",
  say:"“Cash now, soul now. That is the whole deal.”",cost:{souls:1},gain:{cash:210},
  reply:"One soul, bought and paid for. It will scream in my collection now."},
 {id:"sellEssence",icon:"👻💵",nm:"Sell fear essence",demon:"👻 The Whisperer",stock:3,heat:1,
  ds:"The Whisperer pays cash for bottled fear straight from your motel. Sell essence you harvested from guests.",
  say:"“Your guests fear so beautifully. Sell me some.”",cost:{ess:100},gain:{cash:150},
  reply:"Bottled and shelved. Your motel makes the finest fear."},
 {id:"sellBlood",icon:"🩸💵",nm:"Sell stored blood",demon:"🧛 Madame Sanguine",stock:3,heat:2,
  ds:"Madame Sanguine buys your spare stored blood for her own cellar. Cash now, thirst later.",
  say:"“I am always thirsty, darling.”",cost:{blood:6},gain:{cash:80},
  reply:"Six measures of red gold. You spoil me, manager."}];
function bmEsc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function ensureBlackMarket(){
 if(!S.blackMarket||typeof S.blackMarket!=="object")S.blackMarket={day:S.night||1,stock:{},trades:0,talk:0,chat:[]};
 const bm=S.blackMarket;
 if(!bm.stock||typeof bm.stock!=="object")bm.stock={};
 if(!Array.isArray(bm.chat))bm.chat=[];
 if(bm.day!==(S.night||1)){bm.day=S.night||1;bm.stock={};}
 return bm;}
function bmPriceFactor(id){let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%997;
 return .85+((h+(S.night||1)*17)%9)*.05;}
function bmEff(tr){const f=bmPriceFactor(tr.id),adj=o=>{const r=Object.assign({},o);
  if(r.cash)r.cash=Math.max(5,Math.round(r.cash*f/5)*5);return r;};
 return{cost:adj(tr.cost),gain:adj(tr.gain)};}
function bmResTxt(r){const p=[];
 if(r.cash)p.push(fmt$(r.cash)+" cash");
 if(r.ess)p.push(r.ess+" essence");
 if(r.souls)p.push(r.souls+" soul"+(r.souls===1?"":"s"));
 if(r.blood)p.push(r.blood+" stored blood");
 if(r.flesh)p.push(r.flesh+" 🍖 flesh (deep freeze)");
 if(r.fridgeBlood)p.push(r.fridgeBlood+" 🩸 blood (deep freeze)");
 if(r.xp)p.push("⭐ "+r.xp+" fear XP");
 if(r.heatCut)p.push("🔥 heat −"+r.heatCut);
 return p.join(" + ")||"nothing";}
function bmCanPay(c){return S.cash>=(c.cash||0)&&S.ess>=(c.ess||0)&&S.souls>=(c.souls||0)&&(S.blood||0)>=(c.blood||0);}
function bmNeedTxt(c){const p=[];
 if(S.cash<(c.cash||0))p.push("need "+fmt$(c.cash)+", you have "+fmt$(S.cash));
 if(S.ess<(c.ess||0))p.push("need "+c.ess+" essence, you have "+Math.floor(S.ess));
 if(S.souls<(c.souls||0))p.push("need "+c.souls+" soul"+(c.souls===1?"":"s")+", you have "+S.souls);
 if((S.blood||0)<(c.blood||0))p.push("need "+c.blood+" stored blood, you have "+(S.blood||0));
 return p.join(" · ");}
function bmSay(who,txt){const bm=ensureBlackMarket();
 bm.chat.unshift({who:who,txt:txt,when:"Day "+S.night+" · "+clockTxt()});bm.chat=bm.chat.slice(0,8);}
function bmLootList(){const bag={};
 for(const bagSrc of [S.lootStorage||{},S.pocket||{}])
  for(const it of Object.keys(bagSrc))if(bagSrc[it]>0)bag[it]=(bag[it]||0)+bagSrc[it];
 return Object.keys(bag).sort().map(it=>({it:it,n:bag[it],
  price:Math.max(1,Math.round((SHOP_PRICES[it]||10)*1.6))}));}
function blackMarketHtml(){
 const bm=ensureBlackMarket();
 const cards=BM_TRADES.map(tr=>{const e=bmEff(tr);
   const left=bm.stock[tr.id]==null?tr.stock:bm.stock[tr.id];
   const noHeat=!!e.gain.heatCut&&S.heat<=0;
   const why=left<=0?"🌑 Sold out today — demons restock tomorrow"
     :noHeat?"🔥 No heat right now — nothing to make them forget"
     :bmCanPay(e.cost)?"":bmNeedTxt(e.cost);
   return '<div class="card"><h3>'+tr.icon+" "+tr.nm+' <span class="bmStock">'+left+" left today</span></h3>"+
    '<p>'+tr.ds+'<br><span class="bmDemon">'+tr.demon+" "+tr.say+'</span><br>'+
    "<b>You give:</b> "+bmResTxt(e.cost)+"<br><b>You get:</b> "+bmResTxt(e.gain)+
    (tr.heat?"<br>🚔 <b>Illegal:</b> 🔥 heat +"+tr.heat+" — the police notice dark trades.":"")+"</p>"+
    '<div class="row"><button type="button" class="'+(e.gain.cash?"gold":"primary")+'" data-bm-trade="'+tr.id+'" '+(why?"disabled":"")+">"+
    "🌑 Trade: "+bmResTxt(e.cost)+" → "+bmResTxt(e.gain)+(why?" — "+why:"")+"</button></div></div>";}).join("");
 const loot=bmLootList();
 const lootHtml=loot.length?loot.map(L=>
   '<div class="card"><h3>'+bmEsc(L.it)+' <span class="bmStock">×'+L.n+" looted</span></h3>"+
   '<p><span class="bmDemon">👹 Ghor the Butcher “Dead people do not need their stuff. I pay better than your shop.”</span><br>'+
   "Shop pays about "+fmt$(SHOP_PRICES[L.it]||10)+" — the demons fence it for <b>"+fmt$(L.price)+" each</b>. 🚔 🔥 heat rises.</p>"+
   '<div class="row"><button type="button" class="gold" data-bm-fence="'+encodeURIComponent(L.it)+'">🌑 Fence 1 · +'+fmt$(L.price)+"</button>"+
   (L.n>1?'<button type="button" class="gold" data-bm-fence-all="'+encodeURIComponent(L.it)+'">🌑 Fence all '+L.n+" · +"+fmt$(L.price*L.n)+"</button>":"")+
   "</div></div>").join("")
  :'<div class="card"><h3>🎒 Nothing to fence yet</h3><p>Loot a dead guest (tap the body, take ALL their stuff) and the demons will fence their phones, clothes and gear here for <b>more than your shop pays</b> — for a little 🔥 heat.</p></div>';
 return '<section class="blackMarket" id="bankingDarkArts" aria-label="Banking of the Dark Arts — demons selling dark, illegal things, right next to the Market on the Darknet">'+
  '<div class="bmHead"><div class="bmTitle">🌑🏦 BANKING <span>OF THE DARK ARTS</span></div>'+
  '<span class="bmLive"><i></i>NEXT TO THE MARKET · Day '+S.night+" · "+clockTxt()+"</span></div>"+
  '<p>The demons sell <b>really dark, illegal things</b> right here in the <b>🌑🏦 Banking of the Dark Arts</b> — up top on the 🕸️ Darknet, right next to the <b>🌑 Market</b> tab — all day and night: '+
  'souls in jars, stolen blood, bottled fear, no-name freezer meat, forbidden rituals, police bribes and fenced loot. '+
  'Prices move every day, each demon restocks tomorrow, and every shady trade raises <b>🔥 heat</b> — watch the 🛡️ police radar. '+
  'All their <b>talking and hanging out is over on 👹 Face Off</b>. <b>Everything finances and money is in here too</b> — scroll down for your balances, the market chart, how Hell runs, what every demon, monster and spirit runs off, money in, wages out and recent money. '+
  '<b>'+(bm.trades||0)+' dark trade'+((bm.trades||0)===1?"":"s")+' done.</b></p>'+
  '<p class="bmGoods">🎒 Your trade goods — 💵 '+fmt$(S.cash)+" cash · 👻 "+Math.floor(S.ess)+" essence · ✨ "+S.souls+
  " souls · 🩸 "+(S.blood||0)+" stored blood · 🧊 deep freeze 🩸 "+fridgeStock("blood")+" · 🍖 "+fridgeStock("flesh")+
  " · 🎒 "+shopStockCount()+" looted thing(s) · 🔥 heat "+Math.round(S.heat)+"/100</p>"+
  balanceContractHtml()+'<h3 class="secTitle">🌑 Dark trading — buy &amp; sell with the demons</h3><div class="grid">'+cards+"</div>"+
  '<h3 class="secTitle">🎒 Fence looted gear — demons pay more than the shop</h3><div class="grid">'+lootHtml+"</div>"+
  "</section>";}
function doBlackMarketTrade(id){
 const bm=ensureBlackMarket(),tr=BM_TRADES.find(x=>x.id===id);if(!tr)return;
 const e=bmEff(tr),left=bm.stock[tr.id]==null?tr.stock:bm.stock[tr.id];
 if(left<=0||!bmCanPay(e.cost)||(e.gain.heatCut&&S.heat<=0))return;
 S.cash-=(e.cost.cash||0);S.ess-=(e.cost.ess||0);S.souls-=(e.cost.souls||0);S.blood=(S.blood||0)-(e.cost.blood||0);
 S.cash+=(e.gain.cash||0);S.ess+=(e.gain.ess||0);S.souls+=(e.gain.souls||0);S.blood=(S.blood||0)+(e.gain.blood||0);
 if(e.gain.flesh||e.gain.fridgeBlood){S.fridge=S.fridge||{blood:0,flesh:0};
  S.fridge.flesh=(S.fridge.flesh||0)+(e.gain.flesh||0);
  S.fridge.blood=(S.fridge.blood||0)+(e.gain.fridgeBlood||0);}
 if(e.gain.heatCut)S.heat=clamp(S.heat-e.gain.heatCut,0,100);
 bm.stock[tr.id]=left-1;bm.trades=(bm.trades||0)+1;
 if(e.gain.xp)gainXP(e.gain.xp,"forbidden ritual kit from the Banking of the Dark Arts");
 if(tr.heat)addHeat(tr.heat,"🌑🏦 Banking of the Dark Arts: "+tr.nm);
 bmSay(tr.demon,tr.reply);
 logMsg("🌑🏦👹 Banking of the Dark Arts trade with "+tr.demon+": gave "+bmResTxt(e.cost)+", got "+bmResTxt(e.gain)+
  (tr.heat?" · 🔥 heat +"+tr.heat:"")+".","good");
 beep(196,.25,"sawtooth",.035);setTimeout(()=>beep(392,.2,"triangle",.04),140);
 afterBuy();}
function fenceLootOnBlackMarket(item,all){
 const bm=ensureBlackMarket(),L=bmLootList().find(x=>x.it===item);if(!L)return;
 const n=all?L.n:1;let left=n;
 for(const bag of [S.lootStorage||{},S.pocket||{}]){
  const take=Math.min(left,bag[item]||0);if(take>0){bag[item]-=take;if(bag[item]<=0)delete bag[item];left-=take;}
  if(!left)break;}
 const got=n-left;if(got<=0)return;
 const cash=L.price*got,heat=Math.min(8,2+(all?Math.ceil(got/3):0));
 S.cash+=cash;bm.trades=(bm.trades||0)+1;
 addHeat(heat,"🌑🏦 fenced looted "+item+" at the Banking of the Dark Arts");
 bmSay("👹 Ghor the Butcher","Fenced. "+got+"× "+item+" for "+fmt$(cash)+". The dead do not complain. The police might.");
 logMsg("🌑🏦🎒 Banking of the Dark Arts: fenced "+got+"× "+item+" (looted from a dead guest) for +"+fmt$(cash)+" · 🔥 heat +"+heat+".","good");
 beep(196,.25,"sawtooth",.035);setTimeout(()=>beep(523,.2,"triangle",.04),140);
 afterBuy();}
function blackMarketTalk(){const bm=ensureBlackMarket();
 const line=BM_TALK[(bm.talk||0)%BM_TALK.length];bm.talk=(bm.talk||0)+1;
 bmSay(line[0]+" "+line[1],line[2]);beep(147,.3,"sawtooth",.03);afterBuy();}
const DARKNET_APPS=[
 {id:"faceoff",icon:"👹",nm:"Face Off",site:"faceoff",ds:"monster social media · every chat · talking · hanging out"},
 {id:"market",icon:"🌑",nm:"Market",site:"market",ds:"buy all your stuff · monsters · rooms · upgrades"},
 {id:"darktrade",icon:"🌑🏦",nm:"Banking of the Dark Arts",site:"darktrade",ds:"all dark trading · finances · money · Hell\'s economy"}];
const PHONE_LINES={
 altar:[["market","Looking at 🌑 Market. My Worship Room could use darker candles."],
  ["darktrade","🌑🏦 Vex, your soul jars are overpriced. I whisper for a living, I know fear when I see it."],
  ["faceoff","🕸️ Posting my coldest whisper on Face Off. The comments are freezing."],
  ["faceoff","📱 Who left a chair in my circle? I throw furniture, I do not tidy it."]],
 banshee:[["market","🌑 Market soundproofing sale. My wail still gets through. Good."],
  ["market","🌑 Selling bottled screams on the Market. Fresh from last night."],
  ["faceoff","🕸️ My wail is trending on Face Off again. Turn your volume DOWN."],
  ["faceoff","📱 Group chat: I wail at midnight. Earplugs are your problem."]],
 doll:[["market","🔥 Checking 🌑 Market for a new dress. Pink. Always pink."],
  ["market","🌑 One soul a night is my price. The Market knows it."],
  ["faceoff","🕸️ Watching the Darknet. Watching you. Watching everything."],
  ["faceoff","📱 I sat on the bed all night and stared. Five stars. Would stare again."]],
 brute:[["market","🌑 Market has a bigger lair door. I keep breaking the normal ones."],
  ["darktrade","🌑🏦 Ghor. More freezer meat. No names. You know the rule."],
  ["faceoff","🕸️ I typed this on Face Off with one finger. The phone is scared."],
  ["faceoff","📱 MEAT. That is the whole message."]],
 vampire:[["market","🌑 Market coffin polish, darling. A king must shine."],
  ["darktrade","🌑🏦 Madame Sanguine, your blood bags. Hospital grade. I will take six."],
  ["faceoff","🕸️ Darknet wine club is just blood with better branding."],
  ["faceoff","📱 Back in my coffin before sunrise. Do not text the bat."]],
 crawler:[["market","🌑 Market silk is cheaper than spinning my own. Do not tell the female."],
  ["market","🌑 Selling spare webbing on the Market. Strong enough for doors."],
  ["faceoff","🕸️ I live on Face Off. I AM the web."],
  ["faceoff","📱 Quiet in the vents tonight. Just me and the silk."]],
 servant:[["market","🔥 Ordering dining candles on the 🌑 Market. Tall ones."],
  ["market","🌑 The Market owes the dining hall a favour. I collect quietly."],
  ["faceoff","🕸️ I do not post on Face Off. I only watch. From very high up."],
  ["faceoff","📱 Dinner is served. I am always serving."]],
 generic:[["market","Browsing 🌑 Market on my phone."],
  ["darktrade","Trading dark things in 🌑🏦 Banking of the Dark Arts."],
  ["faceoff","Lurking on the 🕸️ Darknet."],
  ["faceoff","Chatting on 👹 Face Off with the other monsters."]]};
function monsterPhoneUsers(){
 const users=[];
 const ah=altarHomeRoom();
 users.push({m:S.altarGuy,icon:"👻",label:"Altar Guy",kind:"👻 ghost spirit",
  home:ah?"Room "+ah.num:"his Worship Room",key:"altar"});
 for(const m of S.monsters){const def=MONSTER_TYPES[m.type];if(!def)continue;
  const home=monsterHomeRoom(m);
  users.push({m:m,icon:def.icon,label:def.label,
   kind:(m.type==="banshee"||m.type==="doll")?"👻 ghost spirit"
    :m.type==="vampire"?"🧛 demon":m.type==="brute"?"👹 demon":"🕷️ demon monster",
   home:home?"Room "+home.num:isSpiderKind(m)&&spiderNestRoom(m)?"their spider room, Room "+spiderNestRoom(m).num:"the motel",
   key:m.type+"|"+(m.uid!=null?m.uid:S.monsters.indexOf(m))});}
 if(diningUnlocked())users.push({m:servant,icon:"🕴️",label:"the Tall Servant",kind:"🕴️ demon",
  home:"the dining hall",key:"servant"});
 return users;}
function phoneActivity(user,back){
 try{const bucket=Math.floor(timeNow/40)-(back||0);
 const lines=PHONE_LINES[user.m&&user.m.type]||PHONE_LINES.generic;
 const pick=lines[hashStr(user.key+"|faceoff|"+bucket)%lines.length];
 return {app:DARKNET_APPS.find(a=>a.id===pick[0])||DARKNET_APPS[0],txt:pick[1]};}
 catch(e){return {app:{id:"faceoff",icon:"👹",nm:"Face Off"},txt:"Hanging out on Face Off with the other monsters."};}  }
const DARK_FEED_PEOPLE=[
 {type:"vampire",icon:"🧛",nm:"Countess Vera",handle:"@vera.drinks.wine",kind:"🧛 Vampire · another vampire person",
  posts:[["faceoff","🕸️ Darknet wine club tonight. It is blood. It was always blood. Bring a glass and no questions."],
         ["market","🌑 Selling two spare coffins on the Market. One owner. Barely slept in. No garlic smell, I checked."],
         ["faceoff","📱 My bat has its own phone now. It only texts me upside-down pictures of ceilings."]]},
 {type:"werewolf",icon:"🐺",nm:"Moss the Werewolf",handle:"@moss.howls",kind:"🐺 Werewolf · a werewolf person",
  posts:[["faceoff","📱 Full moon group chat is going OFF. Forty werewolves howling in voice notes. My ears are finished."],
         ["faceoff","🕸️ Darknet tip: never buy silver jewellery off a stranger. Learned that the itchy way."],
         ["market","🌑 Trading a whole deer on the Market. Fresh. No, I will not say where I got it."]]},
 {type:"vampire",icon:"🧛‍♀️",nm:"Rue, young vampire",handle:"@rue.after.dark",kind:"🧛 Vampire · a different vampire person",
  posts:[["faceoff","📱 Turned 200 last week and I still cannot work the Face Off settings. The bat had to help me."],
         ["market","🌑 Market coffin polish is on special. A young vampire must shine, darling."],
         ["faceoff","🕸️ Scrolling the Darknet in my coffin. Lid cracked open. Living my best undead life."]]},
 {type:"ghost",icon:"👻",nm:"Mister Violet",handle:"@cold.whisper.violet",kind:"👻 Ghost spirit · another purple ghost person",
  posts:[["faceoff","🕸️ Posted my coldest whisper on Face Off. Three humans read it and their phones frosted over."],
         ["faceoff","📱 I threw a chair at a guest today. Size 5, toughness 4 — 5 HP, right in the ribs. The chair is fine. The guest is not."],
         ["market","🌑 Bottled fear for sale on the Market. I scared it out of a whole tour group myself."]]},
 {type:"banshee",icon:"😱",nm:"Wailing Wanda",handle:"@wanda.wails",kind:"😱 Banshee · another banshee person",
  posts:[["faceoff","📱 Voice note warning: my wail just broke two windows and one very smug mirror."],
         ["market","🌑 Bottled screams, fresh from last night. The Market demons pay extra for the high notes."],
         ["faceoff","🕸️ My wail is trending on Face Off again. Turn your volume DOWN, I am begging you."]]},
 {type:"doll",icon:"🪆",nm:"Doll in the blue dress",handle:"@sits.and.stares",kind:"🪆 Porcelain doll · another doll person",
  posts:[["faceoff","📱 Sat on a bed all night and stared. The child pretended to sleep. I pretended to be a doll. We both knew."],
         ["faceoff","🕸️ Watching the Darknet. Watching you. Watching everything. One soul a night is my price."],
         ["market","🔥 Checking Market for a new dress. Blue. Always blue. Pink is for my sister."]]},
 {type:"brute",icon:"👹",nm:"Big Gorath",handle:"@gorath.eats",kind:"👹 Basement brute · another brute person",
  posts:[["faceoff","📱 MEAT. That is the whole post. Again."],
         ["market","🌑 Ghor. More freezer meat. No names. You know the rule. I will pay in fear."],
         ["market","🌑 Market lair doors are too small. I keep walking through them. The wall part."]]},
 {type:"crawler",icon:"🕷️",nm:"Auntie Longlegs",handle:"@eight.eyes.open",kind:"🕷️ Spider crawler · another spider person",
  posts:[["faceoff","🕸️ I live on Face Off. I AM the web. Every thread you scroll, I feel it in my legs."],
         ["faceoff","📱 Quiet in the vents tonight. Auntie is resting all eight legs."],
         ["market","🌑 Selling spare webbing on the Market. Strong enough to web a door shut. Tested. Twice."]]},
 {type:"werewolf",icon:"🐺",nm:"Bramble, pack mother",handle:"@bramble.pack",kind:"🐺 Werewolf · a different werewolf person",
  posts:[["market","🌑 The pack needs a bigger den. Trading moonlit hunting grounds on the Market, no silver, no dogs."],
         ["faceoff","📱 Pups chewed my phone again. Werewolf teething is no joke. Still scrolling with my nose."],
         ["faceoff","🕸️ Darknet flea powder is a scam. I am itchy and I am furious and I am shedding on everything."]]},
 {type:"servant",icon:"🕴️",nm:"The Other Tall Servant",handle:"@dinner.is.served",kind:"🕴️ Tall servant · another tall servant person",
  posts:[["faceoff","📱 Dinner is served. In my dining hall, far from yours, it is always being served."],
         ["faceoff","🕸️ I do not post on Face Off. I only watch. From very high up. This post does not count."],
         ["market","🔥 Ordering dining candles on the Market. Tall ones. Taller than me. Nearly."]]},
 {type:"demon",icon:"👹",nm:"Grimble the Demon",handle:"@grimble.trades",kind:"👹 Demon · another demon person",
  posts:[["market","🌑 Souls, essence, bottled fear — Grimble trades it all on the Market. No refunds. No mercy. Great prices."],
         ["faceoff","🕸️ Scrolling the Darknet for a motel manager who needs a favour. They always need a favour."],
         ["faceoff","📱 Demons talking all day on Face Off. That is the job. Talking, trading, tempting."]]},
 {type:"vampire",icon:"🧛",nm:"Old Tomas",handle:"@tomas.600.years",kind:"🧛 Vampire · an old vampire person",
  posts:[["faceoff","📱 Six hundred years undead and the Face Off password rules still defeat me. One capital letter. WHY."],
         ["market","🌑 Madame Sanguine, your blood bags. Hospital grade. Old Tomas will take twelve, darling."],
         ["market","🔥 Back in my coffin before sunrise. Do not text the bat. The bat is asleep. I am asleep."]]},
 {type:"ghost",icon:"👻",nm:"The Cold One",handle:"@through.the.picture",kind:"👻 Ghost spirit · a different ghost person",
  posts:[["faceoff","📱 Teleported through a picture frame to get my phone charger. Ghost problems need ghost solutions."],
         ["faceoff","🕸️ The fog in my room sits low and thick tonight. Candles barely showing. Perfect scrolling weather."],
         ["market","🌑 Fear essence for trade. I frightened a whole hallway and bottled the best of it."]]},
 {type:"banshee",icon:"😱",nm:"Little Siobhán",handle:"@small.wail.big.fear",kind:"😱 Banshee · a different banshee person",
  posts:[["faceoff","🕸️ Small banshee, big wail. The Face Off comments say I sound like a fire alarm with feelings."],
         ["faceoff","📱 Group chat: I wail at midnight. The other banshees harmonise. Earplugs are your problem."],
         ["market","🌑 Market soundproofing sale. My wail still gets through. Good. That is the point of me."]]},
 {type:"doll",icon:"🪆",nm:"Doll in the green dress",handle:"@freezes.when.watched",kind:"🪆 Porcelain doll · a different doll person",
  posts:[["faceoff","📱 Froze perfectly still for six hours because a human kept looking at me. My neck. My tiny porcelain neck."],
         ["market","🌑 One soul a night. The Market knows my price and my sister in pink knows hers."],
         ["faceoff","🕸️ Hiding under a table, scrolling Face Off. If you can read this, stop looking under tables."]]},
 {type:"brute",icon:"👹",nm:"Mama Brute",handle:"@mama.in.the.basement",kind:"👹 Basement brute · a different brute person",
  posts:[["faceoff","📱 Cooked for the whole basement. Everyone ate. Nobody asked what it was. Good children."],
         ["market","🌑 Deep-freeze delivery wanted. No-name meat, big portions. Mama pays cash and asks nothing."],
         ["faceoff","🕸️ Typed this on Face Off with one finger. The phone is scared. Mama is gentle. Mostly."]]},
 {type:"crawler",icon:"🕷️",nm:"The Big Purple Female",handle:"@ceiling.guard",kind:"🕷️ Spider crawler · the big purple spider person",
  posts:[["faceoff","📱 Ceiling-guarding my hanging bodies and scrolling Face Off with two legs. The other six are busy."],
         ["faceoff","🕸️ Ceiling shift again tonight. The view from up here never gets old."],
         ["market","🌑 Webbing for sale, thick as rope. Doors, hallways, guests — it holds everything."]]},
 {type:"demon",icon:"🔮",nm:"Aunt Hex",handle:"@aunt.hex.candles",kind:"🔮 Witch demon · another hex person",
  posts:[["market","🌑 Forbidden ritual kits on the Market. Candles already lit. Do not blow them out, sweetie."],
         ["faceoff","🕸️ The demons were talking about your motel again on Face Off. All good things. All dark things."],
         ["faceoff","📱 Sister Hex says hi. Aunt Hex says the pentagram cloth is on special. Family business."]]},
 {type:"servant",icon:"🕴️",nm:"Mr. Nobody's Cousin",handle:"@nobody.at.all",kind:"🕴️ Demon servant · a different nobody person",
  posts:[["market","🌑 Police trouble? I know a man who knows a shredder. My cousin knows two shredders. Cash only."],
         ["faceoff","📱 No face, no name, still got more Face Off followers than the vampire king. Unbelievable."],
         ["faceoff","🕸️ Lurking on Face Off in a black suit. Arms to my knees. Scrolling with very long fingers."]]},
 {type:"werewolf",icon:"🐺",nm:"Pup, first moon",handle:"@pup.first.moon",kind:"🐺 Werewolf · a young werewolf person",
  posts:[["faceoff","📱 FIRST FULL MOON TONIGHT. I have howled at the fridge, the moon, and my own tail. 10/10."],
         ["faceoff","🕸️ Darknet says werewolves shed everywhere. Darknet is right. My whole den is fur now."],
         ["market","🌑 Market sells flea collars for werewolves?? Rude. Accurate, but rude."]]}];
const DARK_FEED_FILTERS=[["all","📱 Everyone"],["vampire","🧛 Vampires"],["werewolf","🐺 Werewolves"],
 ["ghost","👻 Ghosts"],["banshee","😱 Banshees"],["doll","🪆 Dolls"],["brute","👹 Brutes"],
 ["crawler","🕷️ Spiders"],["servant","🕴️ Tall servants"],["demon","👹 Demons"]];
let darkFeedFilter="all",darkFeedShown=8;
const darkFeedLikes=new Set();
function darkFeedPosts(){
 const bucket=Math.floor((S.clock||6))+((S.night||1)*24);
 const people=DARK_FEED_PEOPLE.filter(p=>darkFeedFilter==="all"||p.type===darkFeedFilter);
 return people.map((p,i)=>{
   const post=p.posts[(hashStr(p.handle+"|feed|"+bucket)+i)%p.posts.length];
   const app=DARKNET_APPS[0];
   const mins=2+(hashStr(p.handle+"|mins|"+bucket)%180);
   return {p:p,app:app,txt:post[1],mins:mins,
     likes:3+(hashStr(p.handle+"|likes|"+bucket)%900),
     comments:hashStr(p.handle+"|comments|"+bucket)%140,
     sort:hashStr(p.handle+"|scroll|"+bucket)};})
  .sort((a,b)=>a.sort-b.sort);}
function darkFeedHtml(){
 const posts=darkFeedPosts();
 const shown=posts.slice(0,darkFeedShown);
 const chips=DARK_FEED_FILTERS.map(f=>
  '<button type="button" class="dfChip'+(darkFeedFilter===f[0]?" on":"")+'" data-df-filter="'+f[0]+
  '" aria-pressed="'+(darkFeedFilter===f[0])+'">'+f[1]+"</button>").join("");
 const rows=shown.map(x=>{const liked=darkFeedLikes.has(x.p.handle);
  return '<article class="dfPost"><span class="dfFace" aria-hidden="true">'+jaySprHtml(jayMonsterSprite(x.p.type,typeof hashStr==="function"?hashStr(x.p.handle||""):0),48)+"</span>"+
  '<div class="dfBody"><div class="dfWho"><b>'+bmEsc(x.p.nm)+'</b><span class="dfHandle">'+bmEsc(x.p.handle)+
  '</span><span class="dfWhen">'+(x.mins<60?x.mins+" min ago":Math.floor(x.mins/60)+"h "+(x.mins%60)+"m ago")+"</span></div>"+
  '<span class="dfType">'+x.p.kind+"</span>"+
  '<div class="dfTxt">'+bmEsc(x.txt)+"</div>"+
  '<div class="dfMeta"><span class="dfApp">👹 posting on Face Off</span>'+
  "<span>💬 "+x.comments+"</span>"+
  '<button type="button" class="dfLike'+(liked?" on":"")+'" data-df-like="'+bmEsc(x.p.handle)+
  '" aria-pressed="'+liked+'" aria-label="Like '+bmEsc(x.p.nm)+'\'s post">❤️ '+(x.likes+(liked?1:0))+"</button></div></div></article>";}).join("");
 return '<section class="darkFeed" aria-label="Scrolling Face Off — vampires, werewolves and every monster type posting, chatting and hanging out on their phones">'+
  '<div class="dfHead"><h3 class="secTitle">👹📱 Scrolling Face Off…</h3>'+
  '<span class="dfLive">● '+DARK_FEED_PEOPLE.length+" MONSTER PEOPLE ONLINE</span></div>"+
  "<p><b>Vampires and all the monsters created so far are scrolling here</b> — a <b>different version of that type of person</b> every time: "+
  "another 🧛 vampire person, a 🐺 werewolf person, another 👻 ghost, 😱 banshee, 🪆 doll, 👹 brute, 🕷️ spider, 🕴️ tall servant and 👹 demon, "+
  "all posting, chatting and hanging out on <b>👹 Face Off</b> on their phones. Tap a type to scroll just them, keep scrolling for more. "+
  "Buying anything is over on the <b>🌑 Market</b> tab.</p>"+
  '<div class="dfChips" role="group" aria-label="Scroll by monster type">'+chips+"</div>"+rows+
  (posts.length>shown.length
   ?'<button type="button" class="dfMore" data-df-more>📱 Keep scrolling — '+(posts.length-shown.length)+" more monster people</button>"
   :'<p class="small">📱 That is everyone scrolling right now — new posts land as the clock moves. 🔄 Refresh the phones for the latest.</p>')+
  "</section>";}
function monsterPhoneTxt(m){
 const user=monsterPhoneUsers().find(u=>u.m===m);if(!user)return "";
 const a=phoneActivity(user);
 return "📱 <b>Darknet phone</b> — on "+a.app.icon+" <b>"+a.app.nm+"</b> right now: “"+bmEsc(a.txt)+"”";}
function faceOffChartHtml(){
 const st=ensureGhostNet(),hist=marketSeries();
 const humans=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
 const avgFear=humans.length?humans.reduce((a,g)=>a+(g.fear||0),0)/humans.length:0;
 const maxFear=humans.length?Math.max.apply(null,humans.map(g=>g.fear||0)):0;
 const terrified=humans.filter(g=>(g.fear||0)>=TERRIFIED_FEAR).length;
 const fainted=humans.filter(g=>(g.faintT||0)>0).length;
 const wrapped=S.guests.filter(g=>g.state==="wrapped"||(g.state==="dead"&&g.bodyStage==="wrapped")).length;
 const xpNext=xpNextForLevel(S.level||1);
 const sec=(cls,title,rows)=>'<div class="pcChartSec '+cls+'"><h4>'+title+'</h4>'+rows+"</div>";
 return '<div class="pcChart" aria-label="Face Off demon chart: how much fear the monsters put in humans, torture and torment, and the demons and monsters. Demon stuff only — nothing good for the humans">'+
  '<div class="pcChartHead"><b>👹 DEMON CHART</b><span>📅 Day '+S.night+" · "+clockTxt()+"</span></div>"+
  sec("fearin","😱 Fear they put in humans",
   pcChartRow("😱 Fear in humans",humans.length?Math.round(avgFear)+"/100 avg":"no humans in",pcBarViz(avgFear,"#ff7ab6"))+
   pcChartRow("😱 Most terrified",humans.length?Math.round(maxFear)+"/100":"—",pcBarViz(maxFear,"#ff3b47"))+
   pcChartRow("💀 Terrified (65+)",terrified+" of "+humans.length,pcBarViz(humans.length?terrified/humans.length*100:0,"#ff5470"))+
   pcChartRow("🧳 Humans to torment",humans.length,pcSparkViz(hist,11,"#ff9ecb"))+
   pcChartRow("⭐ Fear Lv "+(S.level||1),Math.floor(S.xp||0)+"/"+xpNext+" XP",pcBarViz((S.xp||0)/xpNext*100,"#ff7ab6"))+
   pcChartRow("👻 Fear essence",Math.floor(S.ess),pcSparkViz(hist,2,"#3ee6c4")))+
  sec("torment","🩸 Torture &amp; torment",
   pcChartRow("☠️ Humans taken",S.kills||0,pcNoViz())+
   pcChartRow("🏃 Ran in terror",S.fled||0,pcNoViz())+
   pcChartRow("💫 Fainted now",fainted,pcBarViz(humans.length?fainted/humans.length*100:0,"#c48dff"))+
   pcChartRow("🕸️ Wrapped up",wrapped,pcNoViz())+
   pcChartRow("✨ Souls taken",S.souls,pcSparkViz(hist,3,"#c48dff"))+
   pcChartRow("🩸 Blood drained",S.blood||0,pcSparkViz(hist,5,"#ff7080"))+
   pcChartRow("🧊 Deep freeze","🩸 "+fridgeStock("blood")+" · 🍖 "+fridgeStock("flesh"),pcNoViz()))+
  sec("demons","👹 Demons &amp; monsters",
   pcChartRow("📱 Monsters online",monsterPhoneUsers().length+" online",pcNoViz())+
   pcChartRow("👹 Monster rooms",monsterRoomCount(),pcNoViz())+
   pcChartRow("🌑🏦 Banking of the Dark Arts",((S.blackMarket&&S.blackMarket.trades)||0)+" done",pcNoViz())+
   pcChartRow("👻 Ghost followers",st.ghostFollowers,pcNoViz())+
   pcChartRow("📹 Watching torment",'<span data-stream-viewers>'+Math.round(st.viewers)+"</span>",pcSparkViz(hist,12,"#ff9ecb"))+
   pcChartRow("🫀 Demon core",Math.ceil(S.coreHP)+"/"+S.coreMax,pcBarViz(S.coreHP/S.coreMax*100,"#ff8fa3")))+
  "</div>";}
function faceOffHtml(chartHtml){
 const users=monsterPhoneUsers();
 const acts=users.map(u=>({u:u,a:phoneActivity(u)}));
 const countOn=id=>acts.filter(x=>x.a.app.id===id).length;
 const appBtns=DARKNET_APPS.map(app=>
  '<button type="button" class="hnApp '+app.id+'" data-site="'+app.site+'" aria-label="Open '+app.nm+' — '+app.ds+'"><b>'+app.icon+" "+app.nm+" · "+countOn(app.id)+" on it now</b><span>"+app.ds+"</span></button>").join("");
 const phones=acts.map(x=>
  '<div class="monsterPhone"><div class="mpNotch" aria-hidden="true"></div>'+
  '<div class="mpWho"><span class="mpFace" aria-hidden="true">'+jaySprHtml(jayMonsterSprite(x.u.m&&x.u.m.type,0),40)+'</span><span><b>'+bmEsc(x.u.label)+'</b><span>'+x.u.kind+" · "+bmEsc(x.u.home)+'</span></span><span class="mpOn">● ONLINE</span></div>'+
  '<div class="mpApp">📱 On '+x.a.app.icon+" "+x.a.app.nm+" now</div>"+
  '<div class="mpBubble">“'+bmEsc(x.a.txt)+'”</div>'+
  '<div class="mpFoot">📱 Darknet phone · 👹 Face Off for talking · 🌑 Market for buying · 🌑🏦 Banking of the Dark Arts for dark trading &amp; money — never the good internet</div></div>').join("");
 const bm=ensureBlackMarket();
 const ambient=[0,1,2].map(k=>BM_TALK[((S.night||1)*3+Math.floor((S.clock||6)/6)+(bm.talk||0)+k)%BM_TALK.length]);
 const demonChat=bm.chat.slice(0,4).map((c,ci)=>'<div class="bmMsg"><span class="bmFace" aria-hidden="true">'+jaySprHtml(jayPick(["monster-demon-manager","boss-darknet-auditor","monster-mummy","monster-gargoyle","monster-pumpkin-head","monster-witch-housekeeper"],ci),34)+'</span>'+
   '<span class="bmBubble"><b>'+bmEsc(c.who)+'</b> — '+bmEsc(c.txt)+
   (c.when?'<span class="bmWhen">'+bmEsc(c.when)+'</span>':"")+'</span></div>').join("")+
  ambient.map((a,ai)=>'<div class="bmMsg"><span class="bmFace" aria-hidden="true">'+jaySprHtml(jayPick(["boss-darknet-auditor","monster-demon-manager","monster-gargoyle","monster-mummy"],ai+1),34)+'</span>'+
   '<span class="bmBubble"><b>'+a[0]+" "+a[1]+'</b> — '+bmEsc(a[2])+'</span></div>').join("");
 const monsterFeed=acts.slice(0,6).map(x=>
  '<div class="bmMsg"><span class="bmFace" aria-hidden="true">'+jaySprHtml(jayMonsterSprite(x.u.m&&x.u.m.type,0),34)+'</span>'+
  '<span class="bmBubble"><b>'+x.u.icon+" "+bmEsc(x.u.label)+'</b> — 📱 '+x.a.app.icon+" "+x.a.app.nm+': “'+bmEsc(x.a.txt)+'”</span></div>').join("");
 return '<section class="faceOff" aria-label="Face Off — monster social media, every monster chat, talking and hanging out">'+
  '<div class="hnHead"><div class="hnTitle">👹 FACE <span>OFF</span></div>'+
  '<span class="hnLive"><i></i>'+users.length+" MONSTER PHONE"+(users.length===1?"":"S")+" ONLINE · Day "+S.night+" · "+clockTxt()+"</span></div>"+
  "<p><b>Face Off is the monsters' social media</b> — like Facebook, but for every ghost, spirit, demon and monster. "+
  "<b>Every chat they have is in here</b>: everything talking, posting and hanging out — your "+users.length+" monster"+(users.length===1?" is":"s are")+
  " online right now, the demon traders are chatting here too, and 🧛 vampires, 🐺 werewolves and every other monster type are scrolling below. "+
  "Buying anything is over on the <b>🌑 Market</b> tab, and the dark trades are in the <b>🌑🏦 Banking of the Dark Arts</b> tab right next to it. Never the good internet — no monster is ever on 🛎️ StayBooker. "+
  "Face Off is <b>just social media for demons and monsters</b>, so the graph chart here is <b>demon stuff only</b> — "+
  "<b>😱 how much fear they put in humans</b>, <b>🩸 torture and torment</b>, and the <b>👹 demons and monsters</b> themselves. "+
  "Nothing on it that is all good for the humans.</p>"+(chartHtml||"")+
  '<div class="hnApps">'+appBtns+"</div>"+
  '<div class="hnFeed" aria-label="Every monster chat on Face Off"><h4>💬👹 Every monster chat — talking and hanging out…</h4>'+monsterFeed+demonChat+
  '<div class="row" style="margin-top:9px"><button type="button" data-bm-talk>💬👹 Demons, talk to me</button>'+
  '<button type="button" data-hell-refresh>📱 Refresh the phones</button>'+
  '<button type="button" data-site="market">🌑 Open the Market</button></div></div>'+
  darkFeedHtml()+
  '<h3 class="secTitle">📱 Your monsters\' phones — who is hanging out where, right now</h3>'+
  '<div class="hnPhones">'+phones+"</div>"+
  "</section>";}
function ensureGroceries(){
 if(S.groceries==null||isNaN(S.groceries))S.groceries=12;
 S.groceries=Math.max(0,Math.round(S.groceries));return S.groceries;}
const LIGHT_FACE_PEOPLE=[
 {icon:"🧳",nm:"Wanda the tourist",handle:"@wanda.wanders",kind:"🧳 Tourist · passing through town",
  posts:[["day","☀️ Morning everyone! How is everyone's day going? Mine is GREAT — pancakes, sunshine and a motel with actual character."],
         ["party","🎉 Who is up for a little get-together tonight? I brought board games and way too many snacks. Everyone is invited!"],
         ["hang","💬 Hanging out on the porch chatting with whoever walks past. Best part of travelling, honestly."]]},
 {icon:"🚛",nm:"Big Sal the trucker",handle:"@bigsal.hauls",kind:"🚛 Trucker · on a long haul",
  posts:[["day","☀️ Day check-in: 600 kays done, coffee number four, still smiling. How is everyone else's day?"],
         ["hang","💬 Truck stop chat is the best chat. Told three strangers my whole life story and we all got along great."],
         ["party","🎉 Parked up for the night — if there's a party anywhere near this motel, Big Sal is bringing the sausage rolls."]]},
 {icon:"🎧",nm:"Mia, screamer teen",handle:"@mia.screams.happy",kind:"🎧 Teen · here with her family",
  posts:[["party","🎉 PARTY TONIGHT?? Mum said yes if I am back by ten. Who else is coming, bring your best dance moves!!"],
         ["day","☀️ How is everyone's day?? Mine: 10/10, found the vending machine, made two new friends, screamed only twice (happy screams)."],
         ["hang","💬 Group chat is just us sending each other photos of our breakfasts now. We all get along so well here."]]},
 {icon:"📱",nm:"Jay the streamer",handle:"@jay.goes.live",kind:"📱 Streamer · filming the trip",
  posts:[["hang","💬 Chatting with my viewers and everyone at the motel at the same time. This place has the friendliest people."],
         ["party","🎉 Stream party tonight from the dining hall — everyone say hi to the camera, snacks on me!"],
         ["day","☀️ Day in the life update: woke up happy, everyone here says good morning, chat is loving it. How is YOUR day?"]]},
 {icon:"🔦",nm:"Professor Fern",handle:"@fern.investigates",kind:"🔦 Professor · very polite about it",
  posts:[["day","☀️ Field notes, day three: the people here are lovely, the tea is hot, morale is high. How is everyone's day?"],
         ["hang","💬 Spent the afternoon hanging out swapping stories with the other guests. Wonderful company, all of them."],
         ["party","🎉 Even professors party. Bringing my famous dip to tonight's get-together."]]},
 {icon:"👨‍🍳",nm:"Chef Marco",handle:"@marco.cooks",kind:"👨‍🍳 Cook · feeds everyone",
  posts:[["day","☀️ Kitchen report: soup is on, bread is warm, everyone gets fed. How is your day going, my friends?"],
         ["party","🎉 Party food is my love language. Tonight: sliders, salads and a cake the size of a hubcap."],
         ["hang","💬 Best chats happen in my kitchen doorway. Come hang out, taste everything, tell me about your day."]]},
 {icon:"👩",nm:"Doreen at the desk",handle:"@doreen.frontdesk",kind:"👩 Front desk · knows everyone",
  posts:[["hang","💬 I know everyone's name, everyone's tea order and everyone's day. Come chat at the desk, darling."],
         ["day","☀️ Good morning all! Checking in on everyone — how is your day, have you eaten, do you need anything?"],
         ["party","🎉 I have put up the fairy lights for tonight's little party. Everyone gets along so nicely here."]]},
 {icon:"🧹",nm:"Pearl the cleaner",handle:"@pearl.shines",kind:"🧹 Cleaner · keeps it lovely",
  posts:[["day","☀️ Rooms done, hallway sparkling, sun is out. How is everyone's day going?"],
         ["hang","💬 Chatted with every guest on my floor today. Lovely people, the lot of them."],
         ["party","🎉 After my shift I am partying with everyone else. I earned it and so did you."]]},
 {icon:"👵",nm:"Nanna Rose",handle:"@nanna.rose",kind:"👵 Grandma · visiting family",
  posts:[["party","🎉 Nanna is bringing lamingtons to the party and Nanna expects dancing. No excuses, loves."],
         ["day","☀️ How is everyone's day, sweethearts? Nanna's day is lovely — knitting, sunshine and good company."],
         ["hang","💬 Sat with the young ones all afternoon just chatting. We all get along like family here."]]},
 {icon:"🎸",nm:"Tommy Two-Chords",handle:"@tommy.plays",kind:"🎸 Busker · passing through",
  posts:[["hang","💬 Hanging out in the waiting room playing requests. Everyone sings along, nobody judges. Perfect."],
         ["party","🎉 Party tonight means live music, friends. I know at least two chords and all the words to the good songs."],
         ["day","☀️ Day check: sun's out, guitar's tuned, people are kind. How is everyone else doing?"]]}];
const LIGHT_FACE_FILTERS=[["all","☀️ Everyone"],["party","🎉 Parties"],["day","☀️ How's your day"],["hang","💬 Hanging out"]];
let lightFaceFilter="all",lightFaceShown=8;
const lightFaceLikes=new Set();
let lightFaceMyChat=[];
const PEOPLE_POPULATION=50000;
const fmtPeople=n=>Math.round(n).toLocaleString("en-AU");
function peopleOnlineNow(){
 const h=Math.floor(S.clock||6)%24;
 const frac=h<6?.06:h===6?.16:h===7?.22:h===8?.28:h<12?.34:h<14?.40:h<17?.36:h<20?.48:h<22?.52:h===22?.34:.18;
 const wobble=(hashStr("people-online|"+(S.night||1)+"|"+h)%801)-400;
 return Math.max(0,Math.min(PEOPLE_POPULATION,Math.round(PEOPLE_POPULATION*frac)+wobble));}
const LIGHT_FACE_HI=["👋 Hi everyone! How is everyone's day going?",
 "🎉 Party at the motel tonight — everyone is invited, bring your smiles!",
 "☀️ Just checking in on everyone — hope you are all having a great day!",
 "💬 Love how everyone gets along here. Come hang out and chat!"];
const LIGHT_FACE_REPLIES=[["👩","Doreen at the desk","☀️ Hello darling! Lovely day here, thank you for asking!"],
 ["🧳","Wanda the tourist","🎉 Count me in! I will bring the board games!"],
 ["👵","Nanna Rose","💬 Hello sweetheart, come sit with Nanna and tell me about your day."],
 ["🎸","Tommy Two-Chords","🎶 Writing a song about this place already. Everyone here is gold."]];
function lightFacePosts(){
 const bucket=Math.floor((S.clock||6))+((S.night||1)*24);
 const out=[];
 LIGHT_FACE_PEOPLE.forEach((p,i)=>{
  const post=lightFaceFilter==="all"
   ?p.posts[(hashStr(p.handle+"|lf|"+bucket)+i)%p.posts.length]
   :p.posts.find(q=>q[0]===lightFaceFilter);
  if(!post)return;
  out.push({icon:p.icon,nm:p.nm,handle:p.handle,kind:p.kind,cat:post[0],txt:post[1],
   mins:2+(hashStr(p.handle+"|lfmins|"+bucket)%180),
   likes:5+(hashStr(p.handle+"|lflikes|"+bucket)%600),
   comments:hashStr(p.handle+"|lfcomments|"+bucket)%90,
   sort:hashStr(p.handle+"|lfscroll|"+bucket)});});
 if(lightFaceFilter==="all"||lightFaceFilter==="day"){
  S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").slice(0,6).forEach(g=>{
   const t=GUEST_TYPES[g.type]||GUEST_TYPES.tourist,happy=happyOf(g);
   const room=guestRoom(g);
   const lfLabel=g.type==="hunter"?"Guest":g.type==="screamer"?"Teen guest":t.label;
   out.push({icon:"🧳",nm:g.name,handle:"@staying.at.the.motel",cat:"day",
    kind:lfLabel+" · staying"+(room?" in Room "+room.num:""),
    txt:happy<35?"☀️ How is everyone's day? Mine has been a quiet one — but the people here are lovely, we all look out for each other. Tea helps."
      :happy<60?"☀️ Day check-in from the motel: everyone chats and gets along so well. Having a good day overall!"
      :"☀️ Having the BEST day at this motel — friendly people, good food, great chats. How is everyone else's day?",
    mins:3+(hashStr(g.name+"|lfguest|"+bucket)%60),
    likes:8+(hashStr(g.name+"|lfglikes|"+bucket)%120),
    comments:hashStr(g.name+"|lfgcomments|"+bucket)%30,
    sort:(hashStr(g.name+"|lfgscroll|"+bucket)%1000)-2000});});}
 return out.sort((a,b)=>a.sort-b.sort);}
function lightFaceChartHtml(){
 const hist=marketSeries(),r=motelRating();
 const people=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
 const staying=people.filter(g=>!g.tourVisitor),tour=people.filter(g=>g.tourVisitor);
 const staff=hiredTotal()+totalCooks()+(diningUnlocked()?1:0);
 const inMotel=people.length+staff+1;
 const online=peopleOnlineNow();
 const happyPeople=people.filter(g=>happyOf(g)>=50).length;
 const unhappyPeople=people.filter(g=>happyOf(g)<35).length;
 const sec=(cls,title,rows)=>'<div class="pcChartSec '+cls+'"><h4>'+title+'</h4>'+rows+"</div>";
 return '<div class="pcChart" aria-label="Light Face social chart: population, happiness, and how well everyone likes the motel business">'+
  '<div class="pcChartHead"><b>☀️ SOCIAL CHART</b><span>📅 Day '+S.night+" · "+clockTxt()+"</span></div>"+
  sec("population","👥 Population — 50,000 people",
   pcChartRow("👥 People population",fmtPeople(PEOPLE_POPULATION)+" people",pcSparkViz(hist,11,"#8fd8ff"))+
   pcChartRow("☀️ Online here",fmtPeople(online)+" people",pcNoViz())+
   pcChartRow("🏨 In the motel now",inMotel+" people",pcNoViz())+
   pcChartRow("🧳 Guests staying",staying.length,pcNoViz())+
   pcChartRow("🎟️ Tour people",tour.length,pcNoViz())+
   pcChartRow("💼 Staff working",staff,pcNoViz())+
   pcChartRow("📋 Booked tonight",S.bookings.length,pcNoViz()))+
  sec("happiness","😊 Happiness",
   pcChartRow("😊 Happiness",people.length?Math.round(r.avgHappy)+"/100 avg":"nobody in",pcBarViz(r.avgHappy,"#ffd97a"))+
   pcChartRow("😄 Happy people",happyPeople+" of "+people.length,pcBarViz(people.length?happyPeople/people.length*100:0,"#4ade80"))+
   pcChartRow("😟 Unhappy people",unhappyPeople+" of "+people.length,pcBarViz(people.length?unhappyPeople/people.length*100:0,"#ff8a3d")))+
  sec("liking","❤️ How well they like the motel",
   pcChartRow("❤️ Like the motel",Math.round(r.score)+"/100",pcBarViz(r.score,"#ff7ab6"))+
   pcChartRow("🏨 Motel rating",starsTxt(r.stars)+" "+r.stars.toFixed(1)+"/5",pcBarViz(r.stars/5*100,"#ffc857"))+
   pcChartRow("🛎️ Service",Math.round(r.service)+"/100",pcBarViz(r.service,"#8fd8ff"))+
   pcChartRow("🛏️ Beds free",freeBeds(),pcNoViz())+
   pcChartRow("💵 Booking bonus","+"+Math.round((r.feeMult-1)*100)+"%",pcNoViz()))+
  "</div>";}
function abandonMotelsHtml(){
 const st=ensureGhostNet();
 const liveCams=cameraRooms().filter(cameraLive).reduce((a,r)=>a+cameraCount(r),0);
 const groups=ghostShiftGroups().filter(g=>g.caps.length);
 const unposted=st.captures.filter(c=>!c.posted).length;
 let h='<div class="abandonMotelsPanel" id="abandonMotelsPanel" role="region" aria-label="Abandoned Motels — my video feed linked into Light Face, showing off my ghost videos to the 50,000 people population">'+
  '<h4>🏚️🎥 Abandoned Motels — my video feed</h4>'+
  '<p>This is where I <b>link my motel video feed into Light Face</b> and <b>show off my ghost videos</b> to the <b>👥 '+fmtPeople(PEOPLE_POPULATION)+' people population</b> — <b>'+fmtPeople(peopleOnlineNow())+' people online</b> right now can watch. '+
  (liveCams
   ?'🔴 <b>'+liveCams+' camera'+(liveCams===1?" is":"s are")+' LIVE</b> and linked in right now — when a camera catches a 👻 spirit, 👹 demon, 🪆 doll moving by itself or other weird stuff, it lands here as a ghost video.'
   :'⚫ <b>No cameras are LIVE right now</b>, so the feed is quiet — switch a camera on in <b>🛡️ Security</b> (best in a ghost/monster room) and anything weird it catches lands here.')+
  '</p><div class="amStats">'+
  '<span class="amStat">'+(liveCams?'🔴 '+liveCams+' cam'+(liveCams===1?'':'s')+' LIVE':'⚫ No cams live')+'</span>'+
  '<span class="amStat">👥 '+fmtPeople(PEOPLE_POPULATION)+' people population</span>'+
  '<span class="amStat">☀️ '+fmtPeople(peopleOnlineNow())+' people online</span>'+
  '<span class="amStat">👀 '+Math.round(S.stream.viewers||0)+' watching</span>'+
  '<span class="amStat">👥 '+fmtPeople(st.ghostFollowers)+' followers</span>'+
  '<span class="amStat">🎬 '+st.ghostVideos+' ghost video'+(st.ghostVideos===1?'':'s')+' shown off</span>'+
  '<span class="amStat">📸🎥 '+st.captures.length+' capture'+(st.captures.length===1?'':'s')+(unposted?' · '+unposted+' waiting':'')+'</span></div>'+
  '<div class="row"><button type="button" data-site="cameras">📹 Open my live video feed — 🛡️ Security</button></div>';
 if(!groups.length)
  h+='<p style="margin-top:9px">👻 <b>No ghost videos yet.</b> Put a camera in a ghost or monster room and leave it 🔴 LIVE — the first spirit, demon, doll or flying furniture it catches shows up here, ready to show off to the <b>👥 '+fmtPeople(PEOPLE_POPULATION)+' people</b> on Light Face.</p>';
 for(const g of groups){
  const todo=g.caps.filter(c=>!c.posted);
  const rooms=[...new Set(g.caps.map(c=>c.roomNum))];
  const best=g.caps.reduce((a,c)=>Math.max(a,c.quality),0);
  h+='<article class="amVideo" aria-label="'+ghostEsc(ghostShiftLabel(g.kind,g.no))+' ghost video on Light Face">'+
   '<h5>👻🎬 '+ghostShiftLabel(g.kind,g.no)+' <span class="small">· '+ghostShiftRange(g.kind)+'</span></h5>'+
   '<p><b>'+g.caps.length+' frame'+(g.caps.length===1?'':'s')+'</b> — 📹 Room'+(rooms.length===1?' ':'s ')+rooms.join(", ")+' · best '+'⭐'.repeat(best)+
   (todo.length
    ?'<br>📸 <b>'+todo.length+' not shown off yet</b> — 🎬 make &amp; post it to show this ghost video off on Light Face for a 👛 purse of <b>'+fmt$(todo.reduce((a,c)=>a+c.cash,0))+' + '+todo.reduce((a,c)=>a+c.ess,0)+' essence</b> and new followers.'+(todo.some(c=>c.cat==="death")?' ⚠️ Death footage in it raises 🔥 heat when posted.':'')
    :'<br>✅ <b>Shown off</b> — all 👥 '+fmtPeople(PEOPLE_POPULATION)+' people on Light Face can watch this one.')+'</p>'+
   ghostVideoPlayerHtml(g)+
   '<ul class="amTitles">'+g.caps.slice(0,5).map(c=>'<li>'+ghostEsc(c.icon)+' '+(c.kind==="clip"?'🎥':'📸')+' <b>'+ghostEsc(c.title)+'</b> — Room '+c.roomNum+(c.clock?' · '+ghostEsc(c.clock):'')+'</li>').join("")+
   (g.caps.length>5?'<li>…and '+(g.caps.length-5)+' more frame'+(g.caps.length-5===1?'':'s')+' in the video</li>':'')+'</ul>'+
   '<div class="shiftActions">'+
   '<button type="button" class="good" data-ghost-play="'+g.key+'"><b>▶ Play ghost video</b> ('+g.caps.length+' frame'+(g.caps.length===1?'':'s')+')</button>'+
   (todo.length?'<button type="button" class="primary" data-ghost-make="'+g.key+'"><b>🎬 Show off on Light Face — make &amp; post ghost video</b> ('+todo.length+' waiting)</button>':'')+
   '</div></article>';}
 return h+'</div>';}
function abandonedMotelsPageHtml(){
 const st=ensureGhostNet();
 const liveCams=cameraRooms().filter(cameraLive).reduce((a,r)=>a+cameraCount(r),0);
 return '<section class="abandonedMotels" aria-label="Abandoned Motels — my video feed linked into Light Face, showing off my ghost videos to the 50,000 people population">'+
  '<div class="lightHero abandonedMotelsHero"><div class="siteLogo">🏚️ Abandoned<span style="color:#ffc857"> Motels</span></div>'+
  '<div><span class="lfLive"><i></i>'+fmtPeople(peopleOnlineNow())+" PEOPLE ONLINE · Day "+S.night+" · "+clockTxt()+"</span></div>"+
  '<div class="amPop"><span class="amStat">👥 '+fmtPeople(PEOPLE_POPULATION)+' people population</span>'+
  '<span class="amStat">'+(liveCams?'🔴 '+liveCams+' cam'+(liveCams===1?'':'s')+' LIVE':'⚫ No cams live')+'</span>'+
  '<span class="amStat">🎬 '+st.ghostVideos+' ghost video'+(st.ghostVideos===1?'':'s')+' shown off</span>'+
  '<span class="amStat">👥 '+fmtPeople(st.ghostFollowers)+' followers</span></div>'+
  "<p><b>Abandoned Motels</b> is my button right next to <b>☀️ Light Face</b> — my <b>🎥 motel video feed linked into Light Face</b>, where I <b>show off my 👻 ghost videos</b> to the <b>👥 "+fmtPeople(PEOPLE_POPULATION)+" people population</b>. Everyone talking, chatting and partying is on the <b>☀️ Light Face</b> tab right next to this one.</p></div>"+
  abandonMotelsHtml()+
  '<div class="row" style="margin-top:10px"><button type="button" data-site="lightface">☀️ Back to Light Face — everyone talking</button>'+
  '<button type="button" data-site="cameras">📹 My live video feed — 🛡️ Security</button></div>'+
  "</section>";}
function lightFaceHtml(chartHtml){
 const staying=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
 const online=peopleOnlineNow();
 const bucket=Math.floor((S.clock||6)/3)+((S.night||1)*8);
 const chatSeed=[["👩","Doreen at the desk","☀️ Morning everyone! How is everyone's day going so far?"],
  ["🧳","Wanda the tourist","💬 Great day here! Chatting on the porch, everyone is so friendly."],
  ["🎉","Mia, screamer teen","PARTY tonight in the dining hall — who is coming??"],
  ["👨‍🍳","Chef Marco","🍽️ I will cook for the party. Nobody goes hungry on my watch."],
  ["👵","Nanna Rose","🎉 Lamingtons are ready, loves. See you all tonight!"],
  ["🚛","Big Sal the trucker","☀️ Long haul done, parked up, day is looking good. How is everyone else?"]];
 const chat=[0,1,2,3].map(k=>chatSeed[(bucket+k)%chatSeed.length]);
 const chatRows=lightFaceMyChat.map(m=>'<div class="lfMsg"><span class="lfMsgFace" aria-hidden="true">'+m[0]+'</span>'+
   '<span class="lfBubble'+(m[3]?" me":"")+'"><b>'+bmEsc(m[1])+'</b> — '+bmEsc(m[2])+'</span></div>').join("")+
  chat.map(c=>'<div class="lfMsg"><span class="lfMsgFace" aria-hidden="true">'+c[0]+'</span>'+
   '<span class="lfBubble"><b>'+bmEsc(c[1])+'</b> — '+bmEsc(c[2])+'</span></div>').join("");
 const posts=lightFacePosts(),shown=posts.slice(0,lightFaceShown);
 const chips=LIGHT_FACE_FILTERS.map(f=>
  '<button type="button" class="lfChip'+(lightFaceFilter===f[0]?" on":"")+'" data-lf-filter="'+f[0]+
  '" aria-pressed="'+(lightFaceFilter===f[0])+'">'+f[1]+"</button>").join("");
 const rows=shown.map(x=>{const liked=lightFaceLikes.has(x.handle+"|"+x.nm);
  return '<article class="lfPost"><span class="lfFace" aria-hidden="true">'+jaySprHtml(jayLightFaceSprite(x),48)+"</span>"+
  '<div class="lfBody"><div class="lfWho"><b>'+bmEsc(x.nm)+'</b><span class="lfHandle">'+bmEsc(x.handle)+
  '</span><span class="lfWhen">'+(x.mins<60?x.mins+" min ago":Math.floor(x.mins/60)+"h "+(x.mins%60)+"m ago")+"</span></div>"+
  '<span class="lfType">'+bmEsc(x.kind)+"</span>"+
  '<div class="lfTxt">'+bmEsc(x.txt)+"</div>"+
  '<div class="lfMeta"><span class="lfApp">'+(x.cat==="party"?"🎉 party post":x.cat==="day"?"☀️ how's your day":"💬 hanging out")+" · on Light Face</span>"+
  "<span>💬 "+x.comments+"</span>"+
  '<button type="button" class="lfLike'+(liked?" on":"")+'" data-lf-like="'+bmEsc(x.handle+"|"+x.nm)+
  '" aria-pressed="'+liked+'" aria-label="Like '+bmEsc(x.nm)+'\'s post">❤️ '+(x.likes+(liked?1:0))+"</button></div></div></article>";}).join("");
 return '<section class="lightFace" aria-label="Light Face — everyone talks, chats, gets along, hangs out, parties and says how their day is; the Abandoned Motels button right next to Light Face links my video feed in to show off my ghost videos to the 50,000 people population">'+
  '<div class="lightHero lightFaceHero">'+
  '<div class="siteLogo">☀️ Light<span style="color:#fff3c4">Face</span></div>'+
  '<div><span class="lfLive"><i></i>'+fmtPeople(online)+" PEOPLE ONLINE · 👥 "+fmtPeople(PEOPLE_POPULATION)+" PEOPLE POPULATION · Day "+S.night+" · "+clockTxt()+"</span></div>"+
  "<p><b>Light Face is where everyone talks and chats and gets along</b> — hanging out, partying and saying how everyone's day is. "+
  "Your <b>"+staying.length+" guest"+(staying.length===1?" is":"s are")+" staying</b> post here too, with the staff and everyone passing through town. "+
  "Buying food and groceries and hiring people is over on the <b>🛒 Light Shop</b> tab. <b>All dark web sites are off Light Face too</b> — no dark tabs or monster posts here; the only spooky thing linked in is my own <b>🏚️ Abandoned Motels</b> button right next to Light Face up top, where my video feed shows off my ghost videos to the <b>👥 "+fmtPeople(PEOPLE_POPULATION)+" people</b>. "+
  "Light Face is <b>just social media</b>, so the chart here is just the social side — <b>👥 "+fmtPeople(PEOPLE_POPULATION)+" people population</b>, <b>😊 happiness</b> and <b>❤️ how well everyone likes the business of the motel</b>.</p>"+(chartHtml||"")+"</div>"+
  '<div class="lfChat" aria-label="Everyone hanging out — the Light Face group chat"><h4>💬☀️ Everyone hanging out — group chat</h4>'+chatRows+
  '<div class="row" style="margin-top:9px"><button type="button" class="primary" data-lf-hi>👋 Say hi to everyone</button>'+
  '<button type="button" data-hell-refresh>🔄 Refresh</button>'+
  '<button type="button" data-site="lightshop">🛒 Open Light Shop</button></div></div>'+
  '<h3 class="secTitle">☀️📱 Scrolling Light Face…</h3>'+
  '<p class="small" style="margin-top:0">Everyone posting about their day, the party and hanging out. Tap a kind to scroll just those, keep scrolling for more people.</p>'+
  '<div class="lfChips" role="group" aria-label="Scroll by kind of post">'+chips+"</div>"+rows+
  (posts.length>shown.length
   ?'<button type="button" class="lfMore" data-lf-more>☀️ Keep scrolling — '+(posts.length-shown.length)+" more people</button>"
   :'<p class="small">☀️ That is everyone scrolling right now — new posts land as the clock moves. 🔄 Refresh for the latest.</p>')+
  "</section>";}
const LIGHT_SHOP_ITEMS=[
 {id:"bread",icon:"🍞",nm:"Bread & milk crate",groceries:4,cost:14,ds:"Fresh bread, milk, butter and eggs — the basics every kitchen needs."},
 {id:"fresh",icon:"🥦",nm:"Fresh groceries box",groceries:10,cost:30,ds:"Vegetables, fruit, rice, pasta and pantry staples for proper guest meals."},
 {id:"hamper",icon:"🧺",nm:"Meat & veg hamper",groceries:22,cost:58,ds:"A big hamper of meat, veg and everything the cooks ask for. Best value per meal."},
 {id:"party",icon:"🎉",nm:"Party platter pack",groceries:14,cost:44,ds:"Snacks, dips, cakes and drinks for the dining hall — Light Face party approved."},
 {id:"coffee",icon:"☕",nm:"Coffee & cake box",groceries:6,cost:20,ds:"Coffee, tea and cakes. Guests chatting over cake settle right down."}];
let lightShopTab="shopping";
function buyGroceries(id){
 const it=LIGHT_SHOP_ITEMS.find(x=>x.id===id);if(!it)return false;
 ensureGroceries();
 if(S.cash<it.cost){logMsg("🛒 "+it.nm+" costs "+fmt$(it.cost)+" — you have "+fmt$(S.cash)+", so you need "+fmt$(it.cost-S.cash)+" more.","warn");beep(196,.25,"square",.04);return false;}
 S.cash-=it.cost;S.groceries+=it.groceries;
 logMsg("🛒 Light Shop: "+it.icon+" "+it.nm+" delivered — +"+it.groceries+" groceries in the pantry ("+S.groceries+" total) for "+fmt$(it.cost)+". Every guest meal in the dining room uses 1 grocery and pays full price.","good");
 beep(784,.18,"triangle",.05);setTimeout(()=>beep(1046,.2,"triangle",.045),130);
 updateHUD();renderDrawer();save();return true;}
function lightShopChartHtml(){
 const stock=ensureGroceries(),hist=marketSeries();
 const guestsIn=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").length;
 return '<div class="pcChart" aria-label="Light Shop food chart: pantry groceries, guests to feed, cooks, dining room and cash for food. Food only — no Darknet rows here">'+
  '<div class="pcChartHead"><b>🛒 FOOD CHART</b><span>📅 Day '+S.night+" · "+clockTxt()+'</span></div>'+
  '<div class="pcChartSec food"><h4>🍽️ Food for guests</h4>'+
  pcChartRow("🧺 Pantry groceries",stock+" meal"+(stock===1?"":"s"),pcNoViz())+
  pcChartRow("🧳 Guests to feed",guestsIn,pcSparkViz(hist,11,"#8fd8ff"))+
  pcChartRow("👨‍🍳 Cooks cooking",totalCooks(),pcNoViz())+
  pcChartRow("🍽️ Dining room",diningUnlocked()?"🔓 Open":"🔒 Locked",pcNoViz())+
  pcChartRow("💵 Cash for food",fmt$(S.cash),pcSparkViz(hist,1,"#4ade80"))+
  "</div></div>";}
function lightShopHtml(chartHtml){
 const stock=ensureGroceries();
 const subTabs='<div class="lsSubTabs" role="tablist" aria-label="Light Shop — Shopping and Hire tabs">'+
  '<button type="button" role="tab" aria-selected="'+(lightShopTab==="shopping")+'" data-ls-tab="shopping" class="lsSubTab'+(lightShopTab==="shopping"?" on":"")+'">🛒 Shopping<span>Buy your food · groceries for the pantry</span></button>'+
  '<button type="button" role="tab" aria-selected="'+(lightShopTab==="hire")+'" data-ls-tab="hire" class="lsSubTab'+(lightShopTab==="hire"?" on":"")+'">🤝 Hire<span>All the jobs · everyone working · hire / let go</span></button></div>';
 let body="";
 if(lightShopTab==="hire"){
  body='<h3 class="secTitle">🤝 Hire — all the jobs</h3>'+
   '<p class="small" style="margin-top:0"><b>All the jobs are in here now</b> — everyone <b>working</b> at your motel (you, the front lady, the butler, the cooks, the Tall Servant and everyone you hired), the <b>people you can hire</b>, and <b>letting people go</b>. The old <b>💼 Jobs app is removed from the computer</b> — this 🤝 Hire tab is the only place for jobs. Hired people are paid a <b>wage at dawn</b> — if the money is not there, they quit. Wages show in <b>🌑🏦 Banking of the Dark Arts</b> on the 🕸️ Darknet. You have <b>'+fmt$(S.cash)+'</b>'+(jobWagesTotal()?' · wages <b>'+fmt$(jobWagesTotal())+'/day</b>':' · <b>$0 wages</b>')+'.</p>'+
   hireAllHtml();
 }else{
  const cards=LIGHT_SHOP_ITEMS.map(it=>
   '<div class="card"><h3>'+it.icon+" "+it.nm+' <span class="lvl">+'+it.groceries+" groceries</span></h3><p>"+it.ds+
   "<br><b>"+fmt$(it.cost)+"</b> · "+fmt$(Math.round(it.cost/it.groceries*10)/10)+" a meal</p>"+
   '<div class="row"><button class="primary" data-buy-grocery="'+it.id+'" '+(S.cash<it.cost?"disabled":"")+">🛒 Buy · "+fmt$(it.cost)+
   (S.cash<it.cost?" — need "+fmt$(it.cost-S.cash)+" more":"")+"</button></div></div>").join("");
  body='<div class="lsStock"><span class="lsStockBig">🧺 '+stock+'</span><p><b>Groceries in the pantry.</b> '+
   (stock>0?"Every guest meal in the 🍽️ dining room uses <b>1 grocery</b>, pays <b>full price</b> and settles the guest's fear. That is about <b>"+stock+" meal"+(stock===1?"":"s")+"</b> in stock."
           :"⚠️ <b>Pantry is empty!</b> Guest meals pay <b>half price</b> until you buy groceries here.")+"</p></div>"+
   '<h3 class="secTitle">🛒 Shopping — food &amp; groceries</h3>'+
   '<p class="small" style="margin-top:0">Buy all your food and groceries here on the good internet — delivered straight to the motel pantry. You have <b>'+fmt$(S.cash)+"</b>.</p>"+
   '<div class="grid">'+cards+"</div>"+
   '<p class="small">🧊 Monster food is different — 🩸 blood and 🍖 flesh for the deep freeze come from sacrifices, never from Light Shop.</p>';
 }
 return '<section class="lightShop" aria-label="Light Shop — buy food and groceries, or hire someone">'+
  '<div class="lightHero lightShopHero"><div class="siteLogo">🛒 Light<span style="color:#d8f5e3">Shop</span></div>'+
  "<p><b>Light Shop is where you buy all your food and groceries</b> — and <b>all the jobs are in the 🤝 Hire tab</b> right next to the 🛒 Shopping tab: everyone working, hiring and letting people go. There is <b>no 💼 Jobs app on the computer any more</b>. "+
  "Everyone chatting and partying is over on the <b>☀️ Light Face</b> tab. "+"The chart here is <b>food only</b> — everything that does not help with food for guests is off it, and there is <b>no Darknet stuff</b> on it.</p>"+(chartHtml||"")+"</div>"+
  subTabs+body+"</section>";}
function sbNightly(room,baseFee){
 return Math.round(baseFee*(room.kind==="luxury"?1.45:room.kind==="bunk"?.35:1)*roomTierMult(room)*motelRating().feeMult);}
function sbDeals(){
 const free=freeBookable();
 const cheapRoom=free.slice().sort((a,b)=>sbNightly(a,GUEST_TYPES.screamer.fee)-sbNightly(b,GUEST_TYPES.screamer.fee)||a.num-b.num)[0]||null;
 const greatRoom=free.slice().sort((a,b)=>{
   const party=r=>Math.min(roomPartyRange(r)[1],Math.max(1,roomFreeBeds(r)));
   const earn=r=>sbNightly(r,GUEST_TYPES.streamer.fee)*(1+.7*(party(r)-1));
   return earn(b)-earn(a)||a.num-b.num;})[0]||null;
 const reqs=S.requests.slice().sort((a,b)=>(a.fee/Math.max(1,a.nights))-(b.fee/Math.max(1,b.nights)));
 return {free:free,cheapRoom:cheapRoom,greatRoom:greatRoom,
  cheapReq:reqs[0]||null,greatReq:reqs.length?reqs[reqs.length-1]:null};}
function stayBookerChartHtml(){
 const hist=marketSeries(),r=motelRating(),d=sbDeals();
 const owed=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone"&&!g.tourVisitor)
   .reduce((a,g)=>a+Math.max(0,g.feeDue||0),0)
  +S.bookings.reduce((a,b)=>a+Math.max(0,b.feeDue||0),0);
 const reqWorth=S.requests.reduce((a,x)=>a+(x.fee||0),0);
 const sec=(cls,title,rows)=>'<div class="pcChartSec '+cls+'"><h4>'+title+'</h4>'+rows+"</div>";
 return '<div class="pcChart" aria-label="StayBooker motel chart: the motel ratings, how much it is earning, and the cheapest and greatest deals">'
  +'<div class="pcChartHead"><b>🏨 MOTEL CHART</b><span>📅 Day '+S.night+" · "+clockTxt()+"</span></div>"
  +sec("ratings","⭐ Ratings — the motel",
   pcChartRow("🏨 Motel rating",starsTxt(r.stars)+" "+r.stars.toFixed(1)+"/5",pcBarViz(r.stars/5*100,"#ffc857"))
   +pcChartRow("🛎️ Service",Math.round(r.service)+"/100",pcBarViz(r.service,"#8fd8ff"))
   +pcChartRow("😱 Fear quality",Math.round(r.fear)+"/100",pcBarViz(r.fear,"#ff7ab6"))
   +pcChartRow("😊 Happiness",Math.round(r.happy)+"/100",pcBarViz(r.happy,"#ffd97a"))
   +pcChartRow("💵 Booking bonus","+"+Math.round((r.feeMult-1)*100)+"%",pcNoViz()))
  +sec("earnings","💵 Earnings — how much it is earning",
   pcChartRow("💵 Cash",fmt$(S.cash),pcSparkViz(hist,1,"#4ade80"))
   +pcChartRow("🛏️ Fees still to come in",fmt$(owed),pcNoViz())
   +pcChartRow("📋 Booked tonight",S.bookings.length+" booking(s)",pcNoViz())
   +pcChartRow("📞 Requests waiting",S.requests.length+" · "+fmt$(reqWorth),pcNoViz())
   +pcChartRow("🧳 Guests in",S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").length,pcSparkViz(hist,11,"#8fd8ff")))
  +sec("balance","⚖️ Monsters ⇄ guests — word-of-mouth",balanceChartRows())
  +sec("deals","🏷️ Deals — cheapest &amp; greatest",
   pcChartRow("🏷️ Cheapest room",d.cheapRoom?"Room "+d.cheapRoom.num+" · "+fmt$(sbNightly(d.cheapRoom,GUEST_TYPES.screamer.fee))+"/night":"no room free",pcNoViz())
   +pcChartRow("👑 Greatest room",d.greatRoom?"Room "+d.greatRoom.num+" · "+fmt$(sbNightly(d.greatRoom,GUEST_TYPES.streamer.fee))+"/night":"no room free",pcNoViz())
   +pcChartRow("🎟️ Tour coming in",fmt$(tourTicketPrice(true))+" kids · "+fmt$(tourTicketPrice(false))+" adults",pcNoViz())
   +pcChartRow("🛏️ Rooms free",d.free.length+" room(s) · "+freeBeds()+" bed(s)",pcNoViz()))
  +"</div>";}
function stayBookerDealsHtml(){
 const d=sbDeals(),open=customersOpen();
 const closedWhy=S.phase==="night"?"🔒 closed for the night — opens 9 AM":"🔒 opens 9 AM";
 const bookBtn=(kind,room,cost,label,cls)=>{
   const why=!open?closedWhy:S.cash<cost?"need "+fmt$(cost)+", you have "+fmt$(S.cash):"";
   return '<button type="button" class="'+cls+(why?" bookBlocked":"")+'" data-buy-guest="'+kind+'" data-room="'+room.id+'" aria-disabled="'+(!!why)+'">'+label+" · "+fmt$(cost)+" ad"+(why?" — "+why:"")+"</button>";};
 let cards="";
 if(d.cheapRoom){const rm=d.cheapRoom,kd=ROOM_KINDS[rm.kind];
  cards+='<div class="card dealCheapest"><h3>🏷️ Cheapest deal<span class="dealBadge cheapest">CHEAPEST</span></h3>'
   +'<div class="sbDealPrice">'+fmt$(sbNightly(rm,GUEST_TYPES.screamer.fee))+'<small>A NIGHT · '+kd.icon+" ROOM "+rm.num+" — "+kd.label.toUpperCase()+'</small></div>'
   +"<p>The cheapest way to <b>book into the motel</b> right now — a regular guest in <b>Room "+rm.num+"</b> ("+floorLabel(rm.floor)+", sleeps "+roomSleepsTxt(rm)+") pays about <b>"+fmt$(sbNightly(rm,GUEST_TYPES.screamer.fee))+"–"+fmt$(sbNightly(rm,GUEST_TYPES.streamer.fee))+" a night</b> depending who books. Walk-ins and phone bookings below cost you <b>no ad at all</b> — the cheapest deal of all.</p>"
   +'<div class="row">'+bookBtn("regular",rm,35,"🧳 Book a guest into Room "+rm.num,"primary")+"</div></div>";}
 else cards+='<div class="card dealCheapest"><h3>🏷️ Cheapest deal<span class="dealBadge cheapest">CHEAPEST</span></h3><p>🚫 <b>No room free tonight</b> — every bookable room is taken. Buy a room for guests further down and the cheapest deal comes back.</p></div>';
 if(d.greatRoom){const rm=d.greatRoom,kd=ROOM_KINDS[rm.kind];
  const party=Math.min(roomPartyRange(rm)[1],Math.max(1,roomFreeBeds(rm)));
  const nightly=sbNightly(rm,GUEST_TYPES.streamer.fee);
  const partyNightly=Math.round(nightly*(1+.7*(party-1)));
  cards+='<div class="card dealGreatest"><h3>👑 Greatest deal<span class="dealBadge greatest">GREATEST</span></h3>'
   +'<div class="sbDealPrice">'+fmt$(party>1?partyNightly:nightly)+'<small>A NIGHT · '+kd.icon+" ROOM "+rm.num+" — "+kd.label.toUpperCase()+'</small></div>'
   +"<p>The greatest deal in the motel — a <b>👑 rich party</b> in <b>Room "+rm.num+"</b> ("+floorLabel(rm.floor)+(rm.kind==="luxury"?", luxury suite pays 1.45×":"")+", sleeps "+roomSleepsTxt(rm)+") pays about <b>"+fmt$(nightly)+" a night</b>"
   +(party>1?", and a party of "+party+" together pays about <b>"+fmt$(partyNightly)+" a night</b>":"")
   +". Higher ⭐ ratings lift every deal — bookings already pay <b>+"+Math.round((motelRating().feeMult-1)*100)+"%</b>.</p>"
   +'<div class="row">'+bookBtn("rich",rm,85,"👑 Book a rich party into Room "+rm.num,"gold")+"</div></div>";}
 else cards+='<div class="card dealGreatest"><h3>👑 Greatest deal<span class="dealBadge greatest">GREATEST</span></h3><p>🚫 <b>No room free tonight</b> for a rich party. A 👑 luxury suite is the greatest earner — buy one for guests further down.</p></div>';
 cards+='<div class="card dealComing"><h3>🎟️ Coming-in deal — haunted tour</h3>'
  +'<div class="sbDealPrice">'+fmt$(tourTicketPrice(true))+'<small>KIDS · '+fmt$(tourTicketPrice(false))+' ADULTS · CHEAPEST WAY IN</small></div>'
  +"<p>Not staying the night? The cheapest way <b>coming into the motel</b> is the 🎟️ haunted tour — <b>"+fmt$(tourTicketPrice(true))+" kids · "+fmt$(tourTicketPrice(false))+" adults</b>, paid to the front lady at her ticket booth. "
  +(tourOpenNow()?"🟢 <b>Open now</b> — "+hauntedTourRooms().length+" haunted room(s) on the tour.":"🔒 Tour runs 9 AM–7 PM when haunted rooms are unlocked.")
  +" Every 👹 monster room doubles the ticket price, so the tour earns more as the motel grows.</p></div>";
 const reqLine=(d.cheapReq&&d.greatReq&&d.cheapReq!==d.greatReq)
  ?'<p class="small" style="margin-top:0">Right now in the requests below: 🏷️ cheapest is <b>'+d.cheapReq.name+"</b> at <b>"+fmt$(Math.round(d.cheapReq.fee/Math.max(1,d.cheapReq.nights)))+"/night</b> · 👑 greatest is <b>"+d.greatReq.name+"</b> at <b>"+fmt$(Math.round(d.greatReq.fee/Math.max(1,d.greatReq.nights)))+"/night</b>.</p>"
  :(d.cheapReq?'<p class="small" style="margin-top:0">One request waiting below: <b>'+d.cheapReq.name+"</b> at <b>"+fmt$(Math.round(d.cheapReq.fee/Math.max(1,d.cheapReq.nights)))+"/night</b>.</p>":"");
 return balanceCardHtml()+'<h3 class="secTitle">🏷️👑 Deals — cheapest &amp; greatest</h3>'
  +'<p class="small" style="margin-top:0">The <b>cheapest deals</b> and the <b>greatest deals</b> for people <b>booking</b> a room and <b>coming into</b> the motel — worked out live from your free rooms, your ⭐ rating and tonight\'s prices. Prices are about what a night pays; who books decides the final fee.</p>'
  +reqLine+'<div class="grid">'+cards+"</div>";}
function sbCustomersButtonHtml(){
 const inside=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").length;
 const waiting=waitingWalkins().length;
 return '<button type="button" class="sbCustomersBtn" data-site="customers" aria-label="Customers — everyone staying, tour people, walk-ins waiting and phone bookings, all inside StayBooker">'
  +'<span aria-hidden="true" style="font-size:30px">🧳</span><span><b>Customers</b>'
  +"<span>"+inside+" in the motel"+(waiting?" · "+waiting+" waiting to book in":"")+" · "+S.bookings.length+" booked tonight — everyone paying, all in here</span></span>"
  +'<span class="sbCustArrow" aria-hidden="true">›</span></button>';}
function renderDrawer(){
 if(pcSite==="info"){pcSite="cameras";liveCamSel=null;camSection="security";}
 if(pcSite==="hell"||pcSite==="blackmarket")pcSite="market";
 if(pcSite==="hellnet")pcSite="faceoff";
 if(pcSite==="jobs"){pcSite="lightshop";lightShopTab="hire";}
 if(pcSite==="banking")pcSite="darktrade";
 if(pcOpen){const cur=document.querySelector("#pcLiveView .pcScreen");
   const curBody=cur&&(cur.querySelector(".pcBody")||cur.lastElementChild);
   if(curBody)pcScrollKeep=curBody.scrollTop;}
 const d=$("drawer");
 d.classList.toggle("pcMode",S.tab==="computer");
 if(S.tab!=="computer")return;
 if(S.tab==="computer"){
   const boarded=S.rooms.find(r=>!r.repaired),freeRooms=freeBookable();
   const upRoom=S.rooms.filter(r=>r.repaired&&r.lvl<5).sort((a,b)=>a.lvl-b.lvl||a.id-b.id)[0];
   const wallet=(pcSite==="desktop"||pcSite==="haunted"||pcSite==="radio")?"":(pcSite==="booking"||pcSite==="customers")?stayBookerChartHtml():pcChartHtml();
   const buyRoomBtn=(kind,label)=>{const def=ROOM_KINDS[kind];
     const cash=kind==="guest"?roomRepairCost():roomRepairCost()+def.cash,ess=kind==="guest"?0:def.ess;
     return '<button class="primary" data-buy-room="'+kind+'" '+(canAfford(cash,ess,0)?"":"disabled")+">"+label+" · "+costTxt(cash,ess,0)+"</button>";};
   let site="";
   if(pcSite==="desktop"){
     const weirdPic='<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="wg" cx="42%" cy="34%"><stop offset="0%" stop-color="#c77dff"/><stop offset="60%" stop-color="#5a189a"/><stop offset="100%" stop-color="#240046"/></radialGradient></defs>'+
      '<ellipse cx="60" cy="64" rx="52" ry="17" fill="none" stroke="#ff5470" stroke-width="3" stroke-dasharray="7 6" transform="rotate(-16 60 64)"/>'+
      '<path d="M34 34 Q20 14 8 18 Q24 26 26 42 Z" fill="#ffd166"/><path d="M86 34 Q100 14 112 18 Q96 26 94 42 Z" fill="#ffd166"/>'+
      '<circle cx="60" cy="62" r="35" fill="url(#wg)" stroke="#ff8fa3" stroke-width="2.5"/>'+
      '<ellipse cx="60" cy="62" rx="16" ry="35" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/>'+
      '<path d="M25 62 H95 M32 42 Q60 54 88 42 M32 82 Q60 70 88 82" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2"/>'+
      '<ellipse cx="60" cy="60" rx="17" ry="11" fill="#fff"/><circle cx="60" cy="60" r="6.5" fill="#ff3b47"/><circle cx="60" cy="60" r="2.6" fill="#1a0510"/>'+
      '<path d="M38 104 Q44 88 50 100 Q56 84 62 99 Q68 86 74 100 Q80 90 84 104 Q60 112 38 104 Z" fill="#ff8a3d"/></svg>';
     const normalPic='<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="ng" cx="40%" cy="32%"><stop offset="0%" stop-color="#bfe9ff"/><stop offset="55%" stop-color="#3aa7e8"/><stop offset="100%" stop-color="#0b5cad"/></radialGradient></defs>'+
      '<ellipse cx="60" cy="64" rx="52" ry="16" fill="none" stroke="#ffe9a8" stroke-width="3" transform="rotate(-14 60 64)"/>'+
      '<circle cx="60" cy="60" r="36" fill="url(#ng)" stroke="#eaf7ff" stroke-width="2.5"/>'+
      '<path d="M36 44 Q50 34 58 46 Q48 58 38 54 Z M66 66 Q82 58 88 72 Q76 84 64 76 Z M42 78 Q52 72 56 82 Q46 90 40 84 Z" fill="#57cc7a"/>'+
      '<ellipse cx="60" cy="60" rx="17" ry="36" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="2"/>'+
      '<path d="M24 60 H96 M33 39 Q60 51 87 39 M33 81 Q60 69 87 81" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>'+
      '<path d="M84 84 L102 96 L92 98 L97 108 L91 111 L86 101 L79 107 Z" fill="#fff" stroke="#0b3b6e" stroke-width="2"/></svg>';
     const folderPic='<svg viewBox="0 0 120 120" aria-hidden="true">'+
      '<path d="M14 34 Q14 26 22 26 H46 L56 38 H98 Q106 38 106 46 V52 H14 Z" fill="#e8a91c" stroke="#8a6a24" stroke-width="2.5"/>'+
      '<rect x="30" y="44" width="60" height="34" rx="3" fill="#fff8e1" stroke="#d9c48a" stroke-width="2"/>'+
      '<path d="M38 70 V56 h8 v14 M52 70 V50 h10 v20 M68 70 V58 h9 v12" fill="none" stroke="#8a6a24" stroke-width="3"/>'+
      '<path d="M12 56 H108 L100 98 Q99 104 92 104 H28 Q21 104 20 98 Z" fill="#ffc857" stroke="#8a6a24" stroke-width="2.5"/>'+
      '<path d="M12 56 H108 L105 72 H15 Z" fill="#ffd97a"/>'+
      '<rect x="42" y="80" width="36" height="13" rx="3" fill="#fff8e1" stroke="#d9a521" stroke-width="2"/>'+
      '<path d="M48 86.5 H72" stroke="#8a6a24" stroke-width="3" stroke-linecap="round"/></svg>';
     const storedCount=(S.storage||[]).length;
     const hauntedPic='<svg viewBox="0 0 120 120" aria-hidden="true">'+
      '<circle cx="98" cy="22" r="12" fill="#f7ead0"/><circle cx="92" cy="18" r="10" fill="#2a0a3d"/>'+
      '<path d="M38 30 Q26 12 12 15 Q27 21 30 36Z" fill="#ffd166"/><path d="M82 30 Q94 12 108 15 Q93 21 90 36Z" fill="#ffd166"/>'+
      '<rect x="34" y="28" width="52" height="78" rx="5" fill="#241038" stroke="#c77dff" stroke-width="3"/>'+
      '<path d="M28 30 L60 14 L92 30Z" fill="#3d0710" stroke="#ff5470" stroke-width="2.5"/>'+
      '<rect x="42" y="38" width="11" height="12" fill="#ffd97a"/><rect x="67" y="38" width="11" height="12" fill="#3a2a55"/>'+
      '<rect x="42" y="57" width="11" height="12" fill="#3a2a55"/><rect x="67" y="57" width="11" height="12" fill="#ffd97a"/>'+
      '<path d="M52 106 V86 q8-8 16 0 V106Z" fill="#8f1220" stroke="#ffc857" stroke-width="2.5"/>'+
      '<rect x="18" y="66" width="34" height="17" rx="4" fill="#160a24" stroke="#ff5470" stroke-width="2"/>'+
      '<text x="35" y="79" text-anchor="middle" font-family="system-ui" font-size="11" font-weight="900" fill="#ff8fa3">HELL</text></svg>';
     const startPic='<svg viewBox="0 0 120 120" aria-hidden="true">'+
      '<circle cx="60" cy="72" r="26" fill="#ffd97a" stroke="#c1440e" stroke-width="3"/>'+
      '<path d="M60 18 v14 M28 32 l9 11 M92 32 l-9 11 M16 62 h14 M90 62 h14" stroke="#ffe9a8" stroke-width="6" stroke-linecap="round"/>'+
      '<path d="M52 58 L76 72 L52 86Z" fill="#8f1220"/>'+
      '<path d="M10 104 H110" stroke="#3d0710" stroke-width="7" stroke-linecap="round"/></svg>';
     const securityPic='<svg viewBox="0 0 120 120" aria-hidden="true">'+
      '<path d="M60 14 v16" stroke="#8fd8ff" stroke-width="7" stroke-linecap="round"/>'+
      '<rect x="34" y="8" width="52" height="12" rx="6" fill="#0a1424" stroke="#8fd8ff" stroke-width="3"/>'+
      '<path d="M24 58 a36 30 0 0 1 72 0 Z" fill="#05070c" stroke="#8fd8ff" stroke-width="3.5"/>'+
      '<ellipse cx="60" cy="58" rx="36" ry="9" fill="#0d1626" stroke="#8fd8ff" stroke-width="3"/>'+
      '<path d="M38 62 L22 104 a44 14 0 0 0 76 0 L82 62 a36 9 0 0 1 -44 0Z" fill="rgba(87,182,255,.20)"/>'+
      '<circle cx="60" cy="60" r="15" fill="#000" stroke="#57b6ff" stroke-width="3.5"/>'+
      '<circle cx="60" cy="60" r="6.5" fill="#123a63"/><circle cx="55" cy="55" r="2.6" fill="#cfeeff"/>'+
      '<circle cx="90" cy="42" r="5" fill="#ff3b47"/><circle cx="90" cy="42" r="9" fill="none" stroke="rgba(255,59,71,.55)" stroke-width="2.5"/></svg>';
     const liveCamCount=cameraRooms().filter(cameraLive).reduce((a,r)=>a+cameraCount(r),0);
     const radioPic='<svg viewBox="0 0 120 120" aria-hidden="true">'+
      '<path d="M38 44 L88 12" stroke="#c9a86a" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="11" r="6" fill="#ff5470"/>'+
      '<rect x="16" y="42" width="88" height="58" rx="10" fill="#2a1a3a" stroke="#c9a86a" stroke-width="3.5"/>'+
      '<circle cx="42" cy="74" r="17" fill="#141824" stroke="#57b6ff" stroke-width="3"/><circle cx="42" cy="74" r="7" fill="#2b3550"/>'+
      '<rect x="68" y="54" width="28" height="12" rx="3" fill="#0b2e2a" stroke="#3ee6c4" stroke-width="2"/>'+
      '<path d="M72 63 v-5 M79 63 v-8 M86 63 v-4 M93 63 v-7" stroke="#3ee6c4" stroke-width="3" stroke-linecap="round"/>'+
      '<circle cx="76" cy="84" r="6" fill="#ffc857"/><circle cx="92" cy="84" r="6" fill="#ff5470"/></svg>';
     const startName=S.timeHold==="closeup"?"🌙 Start Night":S.timeHold==="dawn"?"🌅 Start Day":S.phase==="night"?"🌙 Night Running":"☀️ Day Running";
     const startSub=S.timeHold==="closeup"?"10:00 PM close-up — time stopped, tap to hunt":S.timeHold==="dawn"?"6:00 AM — time stopped, tap to start":clockTxt()+" · time is moving";
     site='<div class="pcDesktop">'+hellMotelLogo()+
      '<div class="pcIcons">'+
      '<button type="button" class="pcIcon weird" data-site="faceoff" aria-label="Darknet — the monsters\' internet. Face Off is the monster social media where every monster chats, talks and hangs out; the Market is where you buy all your stuff: monsters, rooms and upgrades; and right next to the Market is the Banking of the Dark Arts, where ALL dark trading, finances, money and Hell\'s whole economy lives — what every demon, monster and spirit runs off"><span class="pcIconPic weird">'+weirdPic+'</span><span class="pcIconName">🕸️ Darknet</span><span class="pcIconDs">👹 <b>Face Off</b> chat · 🌑 <b>Market</b> · 🌑🏦 <b>Banking of the Dark Arts</b> — all dark trading, finances &amp; Hell\'s economy</span></button>'+
      '<button type="button" class="pcIcon normal" data-site="booking" aria-label="StayBooker and the good internet — StayBooker is all about the motel, its ratings, how much it is earning and the cheapest and greatest deals, with the Customers button inside it; everyone talks and parties on Light Face, the Abandoned Motels button right next to Light Face shows off your ghost videos to the 50,000 people population, buy food and groceries on Light Shop Shopping and all the jobs — everyone working, hiring and letting people go — are in the Light Shop Hire tab; there is no Jobs app on the desktop"><span class="pcIconPic normal">'+normalPic+'</span><span class="pcIconName">🛎️ StayBooker</span><span class="pcIconDs">🏨 Motel · ⭐ ratings · 💵 earnings · 🏷️ deals · 🧳 <b>Customers inside</b> · 🛒 Light Shop 🤝 <b>Hire = all the jobs</b></span></button>'+
      '<button type="button" class="pcIcon haunted" data-site="haunted" data-hell-tab="food" aria-label="Hell Motel — track food, monsters and souls"><span class="pcIconPic haunted">'+hauntedPic+'</span><span class="pcIconName">🏨 Hell Motel</span><span class="pcIconDs">🍽️ Food · <b>'+(1+S.monsters.length)+' monsters</b> · ✨ '+S.souls+' souls</span></button>'+
      '<button type="button" class="pcIcon startday" data-start-day aria-label="'+startName+' — '+startSub+'"><span class="pcIconPic startday">'+startPic+'</span><span class="pcIconName">'+startName+'</span><span class="pcIconDs">'+startSub+'</span></button>'+
      '<button type="button" class="pcIcon storage" data-site="storage" aria-label="Storage folder — buildings you are not using"><span class="pcIconPic folder">'+folderPic+'</span><span class="pcIconName">📁 Storage</span><span class="pcIconDs">'+(storedCount?storedCount+" building(s) stored":"Buildings you're not using")+"</span></button>"+
      '<button type="button" class="pcIcon security" data-site="cameras" aria-label="Security — all your cameras live in one box, tap a camera to go inside it and see what it is looking at; where your cameras are, shift camera review and ghost videos"><span class="pcIconPic security">'+securityPic+'</span><span class="pcIconName">🛡️ Security</span><span class="pcIconDs">'+(liveCamCount?"🔴 <b>"+liveCamCount+" camera"+(liveCamCount===1?"":"s")+" LIVE</b> · tap one to go inside":"<b>Live cameras</b> · tap a cam to go inside")+"</span></button>"+
      '<button type="button" class="pcIcon radio" data-site="radio" aria-label="Radio app — turn on radio, turn it off, broadcast or don\'t broadcast, right here on your office computer"><span class="pcIconPic radio">'+radioPic+'</span><span class="pcIconName">📻 Radio</span><span class="pcIconDs">'+(S.radioOn?"🔊 <b>ON</b>":"🔇 <b>OFF</b>")+" · "+(radioBroadcasting()?"🎙️ <b>BROADCASTING</b>":"🤐 not broadcasting")+" — turn on/off · broadcast here</span></button>"+
      "</div></div>";
   }else if(pcSite==="radio"){
     const hostR=radioHost(),progR=radioProgramme(),warnR=globalWarning(),bcR=radioBroadcasting();
     const rBtn=(act,label,ds,cur)=>'<button type="button" data-radio-act="'+act+'" aria-pressed="'+!!cur+'" class="'+(cur?"primary":"")+'" style="min-height:56px;font-weight:900;text-align:left">'+label+'<small style="display:block;font-weight:600;opacity:.85">'+ds+"</small></button>";
     site='<div class="site"><div class="siteHero"><div class="siteLogo">\uD83D\uDCFB Hell Motel Radio</div>'+
      '<p>The laptop on the <b>radio table</b> opposite the office table, the office table turned 180 degrees in the office room \u2014 table, mic, laptop, little chair and soundboard. The soundboard has <b>no on/off</b>: you do it all in here \u2014 and the same \uD83D\uDCFB <b>Radio app</b> is on your office computer, so you can turn it on and off from the office too.</p>'+
      '<p role="status">Now: <b>'+(S.radioOn?"\uD83D\uDD0A Radio ON":"\uD83D\uDD07 Radio OFF")+"</b> \u00B7 <b>"+(bcR?"\uD83C\uDF99\uFE0F BROADCASTING \u2014 on air":"\uD83E\uDD10 Not broadcasting")+"</b> \u00B7 "+progR.icon+" "+progR.label+"<br>Host: "+(hostR?hostR.icon+" <b>"+hostR.name+"</b>"+(hostR.monster?" (monster \u2014 +10 essence at dawn while broadcasting, never leaks, buries escape stories)":" (normal person \u2014 +$25 adverts at dawn while broadcasting, but \u26A0\uFE0F leaks escapes on air)"):"<b>nobody yet</b> \u2014 hire a normal person (\uD83D\uDCFB Vera) or a monster (\uD83D\uDC79 Mr. Bones) in \uD83E\uDD1D Hire inside \uD83D\uDED2 Light Shop; one host only")+".</p>"+
      (warnR?'<p>\uD83D\uDCFA\uD83D\uDDE0 <b>TV NEWS WARNING: '+warnR.ev.icon+" "+warnR.ev.label+" in "+warnR.days+" day"+(warnR.days===1?"":"s")+" \u2014 prepare now, no one comes once it starts.</b></p>":"")+
      '<div class="grid" role="group" aria-label="Radio controls">'+
      rBtn("on","\uD83D\uDCFB Turn on radio","\uD83D\uDDE0 News morning & evening \u00B7 \uD83C\uDFB6 music in between \u00B7 \uD83C\uDF99\uFE0F late night talk show",S.radioOn)+
      rBtn("off","\uD83D\uDD07 Turn it off","Radio goes quiet \u2014 and broadcasting stops too",!S.radioOn)+
      rBtn("broadcast","\uD83C\uDF99\uFE0F Broadcast","Go on air \u2014 customers come a little faster"+(hostR?(hostR.monster?"; +10 essence at dawn":"; +$25 adverts at dawn"):""),bcR)+
      rBtn("nobroadcast","\uD83E\uDD10 Don\'t broadcast","Nothing goes out \u2014 no adverts, no essence, no leaks",!bcR)+
      "</div></div></div>";
   }else if(pcSite==="settings"){
     site='<div class="site pcSettingsSite"><div class="siteHero"><div class="siteLogo">⚙️ Settings</div>'+
      '<p>Sound, music, quality, speed and UI — and <b>💾 save your motel</b> right here. Your motel also autosaves to <b>Slot '+activeSlot+'</b> as you play.</p>'+wallet+
      '<div class="row" style="margin-top:10px"><button type="button" class="good" data-pc-save style="min-height:48px;font-weight:900">💾 Save game — Slot '+activeSlot+'</button>'+
      '<span class="small" data-pc-save-status role="status" style="align-self:center"></span></div></div>'+
      seasonSettingsHtml()+
      '<div class="setSec"><h3>🔊 Sound &amp; music</h3>'+
      segRow("Sound effects","sound",[["true","🔊 On"],["false","🔇 Off"]])+
      '<div class="setRow"><span class="setLab">Sound volume</span><input type="range" id="pcSetSoundVol" min="0" max="100" value="'+Math.round(SETTINGS.soundVol*100)+'" aria-label="Sound volume"></div>'+
      segRow("Music","music",[["true","🎵 On"],["false","🔇 Off"]])+
      '<div class="setRow"><span class="setLab">Music volume</span><input type="range" id="pcSetMusicVol" min="0" max="100" value="'+Math.round(SETTINGS.musicVol*100)+'" aria-label="Music volume"></div></div>'+
      '<div class="setSec"><h3>🎨 Quality &amp; speed</h3>'+
      segRow("Quality","quality",[["fast","⚡ Fast"],["balanced","✨ Balanced HD"],["hd","💎 HD"]])+
   segRow("Graphics","graphics",[["cosy","🏨 Low-Poly Dollhouse v8"]])+
   '<p class="setNote">🏨 <b>Jay\'s Cosy v7.1 is in</b> — his cosy rooms and furniture in the game: purple rooms with checker floors and red rugs, coffin doors, and big-headed smooth characters (you with horns, lantern and the giant gold key). Every room is taller/deeper now so everything fits inside it. The old 2D looks are gone — every mode uses these graphics. Art only — your save and custom creatures are never touched.</p>'+
      '<p class="setNote">Fast is smoothest on older phones (lower resolution, lightest detail). Balanced HD is the smart phone default: sharp near your screen\u2019s real pixels, with light detail and cached rooms keeping it smooth — it sharpens up by itself while frames stay fast, and only softens if the frame rate actually drops. HD is full native sharpness. The camera never shakes.</p>'+
      segRow("Game speed","speed",[["1","1×"],["2","2×"],["3","3×"]])+"</div>"+
      '<div class="setSec"><h3>🖥️ UI</h3>'+
      segRow("UI size","uiSize",[["compact","Compact"],["normal","Normal"],["large","Large"]])+
           "</div>"+
      '<div class="setSec"><h3>❓ How to Play</h3>'+
      '<details class="setHow"><summary>How to play — pictures</summary>'+helpHtml()+"</details></div>"+
      '<div class="setSec"><h3>💾 Save data — Slot '+activeSlot+"</h3>"+
      '<p class="setNote">Save slots, backup export/import and reset live in the main menu Settings (⏸ pause → ⚙️ Settings). Saving here deletes the old File '+activeSlot+" and writes the new file in its place, with the TricksterOS loading screen. Autosave deletes the old file and writes the new one silently every 18 seconds (building/buying queues a save straight away, written in the background a moment later so the game never freezes), only over your slot — and uses backup storage if this device is full, so your motel is never lost.</p>"+
      '<div class="slotBtns"><button type="button" data-pc-save>💾 Save now — Slot '+activeSlot+"</button></div></div></div>";
   }else if(pcSite==="storage"){
     site='<div class="site storageSite"><div class="siteHero storageHero"><div class="siteLogo">📁 Storage</div>'+
      '<p>Buildings you\'re <b>not using</b> live in this folder. <b>Store</b> a room/building from the motel below, and <b>place it back</b> later — into a boarded-up spot for free, or swap it with a room in the motel (that room goes into Storage). Level and trap stay with the building.</p>'+wallet+"</div>";
     site+='<h3 class="secTitle">📁 In Storage ('+(S.storage||[]).length+')</h3>';
     if(!(S.storage||[]).length)
       site+='<p class="small">Nothing stored yet. Pick a building below and press <b>📁 Store it</b> — or double-tap a room in the motel and use <b>🏗️ Building → 📁 Storage → Put in Storage</b>.</p>';
     site+='<div class="grid">';
     for(const it of S.storage){const kd=ROOM_KINDS[it.kind];
       const opts=S.rooms.map(r=>{
         const why=placeBlockReason(it,r);
         const what=r.repaired?ROOM_KINDS[r.kind].icon+" "+ROOM_KINDS[r.kind].label+" ⭐"+r.lvl:"🏚️ boarded up (empty spot)";
         return '<option value="'+r.id+'"'+(why?" disabled":"")+">Room "+r.num+" · "+floorLabel(r.floor)+" · "+what+(why?" — "+why:r.repaired?" — swaps into Storage":"")+"</option>";}).join("");
       const anySpot=S.rooms.some(r=>!placeBlockReason(it,r));
       site+='<div class="card"><h3>'+kd.icon+" "+kd.label+" "+"⭐".repeat(it.lvl)+'</h3><p>'+kd.ds+
        (it.trap?"<br>Trap inside: <b>"+TRAP_TYPES[it.trap].icon+" "+TRAP_TYPES[it.trap].label+"</b>.":"")+
        (kd.monster?"<br>"+MONSTER_TYPES[kd.monster].icon+" Your "+MONSTER_TYPES[kd.monster].label+" moves back in when you place this.":"")+"</p>"+
        '<div class="row"><select id="storageSpot'+it.id+'" aria-label="Choose where to place the '+kd.label+'">'+opts+"</select>"+
        '<button class="primary" data-place-stored="'+it.id+'" '+(anySpot?"":"disabled")+">🏗️ Place it back</button></div></div>";}
     site+="</div>";
     site+='<h3 class="secTitle">🏚️ In the motel now — store a building</h3><div class="grid">';
     for(const r of S.rooms){const kd=ROOM_KINDS[r.kind],why=storageBlockReason(r);
       site+='<div class="card"><h3>'+(r.repaired?kd.icon:"🏚️")+" Room "+r.num+(r.repaired?" — "+kd.label+" "+"⭐".repeat(r.lvl):" — boarded up")+'</h3><p>'+
        roomStatusTxt(r)+"</p>"+
        '<div class="row"><button class="gold" data-store-room="'+r.id+'" '+(why?"disabled":"")+">📁 Store it"+(why?" — "+why:"")+"</button></div></div>";}
     site+="</div></div>";
   }else if(pcSite==="sellrooms"){site=sellRoomsHtml(wallet);
   }else if(pcSite==="cameras"){
     site='<div class="site">'+(liveCamEntry()?"":'<div class="siteHero" style="padding:10px 14px"><div class="siteLogo">📹 Cameras</div><p style="margin:4px 0 2px"><b>🛡️ Security</b> first, <b>📍 Camera rooms</b> under it — each button stores all of its own information inside. Tap one to open it.</p></div>')+camerasHtml(wallet)+"</div>";
   }else if(pcSite==="haunted"){site=hauntedHtml();
   }else if(pcSite==="customers"){site=customersHtml(wallet);
   }else if(pcSite==="booking"){
     site='<div class="site bookingSite"><div class="siteHero bookHero"><div class="siteLogo">🛎️ Stay<span>Booker</span></div>'+
      '<p><b>StayBooker is all about the motel</b> — <b>Hell Motel</b> '+starsTxt(motelRating().stars)+" "+motelRating().stars.toFixed(1)+"/5 ⭐ ratings, <b>how much it is earning</b>, and the <b>🏷️ cheapest deals + 👑 greatest deals</b> for people <b>booking</b> a room and <b>coming into</b> the motel. <b>"+freeRooms.length+' room(s) free</b> · check-in at the office desk — by day all guests ride the 🛗 elevator up like normal (🔑🌙 at night it is you + monsters only). Expanded bedrooms sleep a party together — <b>2 expanded = 1–2 people · 3 expanded = 2–3 · 4 expanded = 3–4</b> — and stay bookable until every bed is taken. You are the 🧑 manager/clerk.</p>'+sbCustomersButtonHtml()+wallet+"</div>"+(pcBookNotice?'<div class="bookNotice '+(pcBookNotice.ok?"ok":"warn")+'" data-book-notice role="status">'+pcBookNotice.text+"</div>":"")+stayBookerDealsHtml();
     site+='<h3 class="secTitle">📋 Booking requests — choose who stays</h3><p class="small" style="margin-top:0">🛋️ Only '+WAITING_SEATS+' walk-ins can come in and wait on the couch in the waiting area at once — they wait there until you book them in. When the couch is full, people phone instead.</p>';
     if(S.phase==="night")site+='<p class="small">🌙 Closed up for the night (10 PM) — everyone in bed, VACANCY board shut even if beds are free, no new customers. Booking requests start again at 9 AM; 6–9 AM is leftover guests only.</p>';
     else if(S.clock<CUSTOMERS_FROM)site+='<p class="small">🌅 Early morning — just the leftover people moving around and checking out. No new customers until 9 AM, then walk-ins and phone bookings start.</p>';
     else if(!S.requests.length)site+='<p class="small">No booking requests right now — people walk in or phone while you are open (9 AM–10 PM, quieter in the evening) and their requests land here. A neon sign and a kitchen bring in better-paying guests.</p>';
     site+='<div class="grid">';
     const sbReqDeals=sbDeals();
     for(const req of S.requests){const t=GUEST_TYPES[req.type];
        const dealBadge=(S.requests.length>1&&req===sbReqDeals.cheapReq)?'<span class="dealBadge cheapest">🏷️ CHEAPEST DEAL</span>':(S.requests.length>1&&req===sbReqDeals.greatReq)?'<span class="dealBadge greatest">👑 GREATEST DEAL</span>':"";
       const opts=freeRooms.map(r=>'<option value="'+r.id+'"'+((req.wantsLuxury&&r.kind==="luxury")?" selected":"")+'>Room '+r.num+" · "+ROOM_KINDS[r.kind].icon+" "+ROOM_KINDS[r.kind].label+(roomSpan(r)>1?" · 🧩 sleeps "+roomSleepsTxt(r)+" · "+roomFreeBeds(r)+" bed(s) free":"")+"</option>").join("");
       site+='<div class="card"><h3>'+(req.via==="walkin"?"🚶 Walk-in":"📞 Phone booking")+" — "+req.name+dealBadge+'</h3>'+
        '<p><b>'+t.label+"</b> · "+req.nights+" night(s) · pays <b>"+fmt$(req.fee)+"</b> ("+fmt$(Math.round(req.fee/2))+" deposit now)<br>"+peopleTxt(req)+"<br>"+t.desc+
        (req.wantsLuxury?"<br>👑 Wants a luxury suite.":"")+
        ((req.fear||0)>0?"<br>🦇😱 <b>Bats in the back room scared them — fear "+Math.round(req.fear)+"/"+DAY_FEAR_CAP+"</b> (stays with them tonight).":"")+(req.via==="walkin"?"<br><span class='small'>🛋️ Waiting in the waiting area — they stay there until you book them in or turn them away.</span>":"<br><span class='small'>Phone request expires in about "+Math.max(0,Math.round(req.ttl))+"s.</span>")+"</p>"+
        '<div class="row">'+(freeRooms.length?'<select id="pcRoomFor'+req.id+'" aria-label="Choose room for '+req.name+'" style="min-height:44px;border-radius:10px;background:#fff;color:#14213d;border:1px solid #9db9dd;padding:6px">'+opts+"</select>":"<span class='small'>No free guest room — buy one below!</span>")+
        '<button class="primary" data-pc-accept="'+req.id+'" '+(freeRooms.length?"":"disabled")+">✅ Book them in</button>"+
        '<button data-pc-decline="'+req.id+'">🚫 Turn away</button></div></div>';}
     site+="</div>";
     site+='<h3 class="secTitle">🛏️ Rooms for guests — book a room</h3>'+
      '<p class="small" style="margin-top:0">Pay for an ad and a guest books that exact room straight away — a expanded bedroom brings a party with them (2 expanded = 1–2 people · 3 expanded = 2–3 · 4 expanded = 3–4, sleeping together in the big bed): 50% deposit now, the rest at dawn — then they walk in and ride the 🛗 elevator up to their room like normal by day (🔑🌙 you + monsters only at night — guests take the ✨ fancy front stairs or the outside fire escape then). A regular guest pays about $30–$70 a night; a rich streamer about $70 (more in a luxury suite) but films everything, so heat rises faster.</p><div class="grid">';
     for(const r of bookableRooms()){const kd=ROOM_KINDS[r.kind];
       const occs=S.guests.filter(g=>g.roomId===r.id&&g.state!=="dead"&&g.state!=="gone");
       const bookedCount=S.bookings.filter(b=>b.roomId===r.id).length+(S.arrivalQueue||[]).filter(b=>b.roomId===r.id).length;
       const taken=occs.length+bookedCount,bedsFree=Math.max(0,roomCapacity(r)-taken);
       const free=bedsFree>0;
       const bookOpen=customersOpen(),partyWord=roomSpan(r)>1?"party":"guest";
       const bookBtn=(kind,cost,label)=>{const afford=S.cash>=cost;
         const why=!bookOpen?(S.phase==="night"?"🔒 closed for the night — opens 9 AM":"🔒 opens 9 AM")
                  :!afford?"need "+fmt$(cost)+", you have "+fmt$(S.cash):"";
         return '<button type="button" class="'+(kind==="rich"?"gold":"primary")+(why?" bookBlocked":"")+'" data-buy-guest="'+kind+'" data-room="'+r.id+'" aria-disabled="'+(!!why)+'">'+label+" · "+fmt$(cost)+" ad"+(why?" — "+why:"")+"</button>";};
       site+='<div class="card"><h3>'+kd.icon+" Room "+r.num+" — "+kd.label+" "+"⭐".repeat(r.lvl)+'</h3><p>'+(r.floor>=1?floorLabelCap(r.floor)+" (☀️🛗 elevator by day · 🔑🌙 you + monsters only at night, guests use the ✨ fancy front stairs / fire escape)":"Ground floor")+" · "+kd.ds+
        (occs.length?"<br>🧳 <b>"+occs.map(o=>o.name).join(" & ")+"</b> staying — "+taken+" of "+roomCapacity(r)+" bed(s) taken"+(bedsFree?", <b>"+bedsFree+" bed(s) still free</b> — book more people in.":".")
         :bookedCount?"<br>📋 "+bookedCount+" booked for tonight — "+taken+" of "+roomCapacity(r)+" bed(s) taken"+(bedsFree?", <b>"+bedsFree+" bed(s) still free</b> — book more people in.":".")
         :"<br>✅ <b>Free tonight</b> — sleeps "+roomSleepsTxt(r)+(roomSpan(r)>1?" people together":"")+", book a guest into Room "+r.num+".")+"</p>"+
        '<div class="row">'+(free
          ?bookBtn("regular",35,"🧳 Book a "+partyWord+" here")+bookBtn("rich",85,"👑 Book a rich "+partyWord)
          :'<button disabled>🛏️ Full — all '+roomCapacity(r)+' bed(s) taken</button>')+"</div></div>";}
     site+="</div>";
     site+='<h3 class="secTitle">🏚️ Buy a room for guests</h3><div class="grid">';
     if(boarded){const rc=roomRepairCost();
       site+='<div class="card"><h3>🛏️ Room '+boarded.num+' — for sale</h3><p>The next boarded-up room ('+floorLabel(boarded.floor)+'). Buy it as a room guests can book — price includes fixing it up ('+fmt$(rc)+' repair'+"). More rooms = more guests you can book in.</p>"+
        '<div class="row">'+buyRoomBtn("guest","🛏️ Buy as guest room")+buyRoomBtn("luxury","👑 Buy as luxury suite")+"</div>"+
        '<p class="small">Guest rooms only here — press ← Back to the desktop for everything else.</p></div>';
     }else site+='<div class="card"><h3>🛏️ Buy a room for guests</h3><p>✅ All "+S.rooms.length+" rooms are bought and repaired — nothing boarded up left to buy. Book guests into the free rooms above.</p></div>';
     site+="</div>";
     if(S.bookings.length)site+='<h3 class="secTitle">📋 Booked for tonight</h3>'+S.bookings.map(b=>{const r=S.rooms.find(x=>x.id===b.roomId);
       return '<p class="small" style="margin:4px 0">✅ <b>'+b.name+"</b> ("+GUEST_TYPES[b.type].label+") → Room "+(r?r.num:"?")+" · "+b.nights+" night(s) · "+fmt$(b.fee)+" total<br>"+peopleTxt(b)+"</p>";}).join("");
     const inside=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
     if(inside.length)site+='<h3 class="secTitle">🛏️ Already staying</h3>'+inside.map(g=>{const r=guestRoom(g);
       return '<p class="small" style="margin:4px 0">🧳 <b>'+g.name+"</b> ("+GUEST_TYPES[g.type].label+") · Room "+(r?r.num:"?")+" · "+g.nightsLeft+" night(s) left · "+guestHpTxt(g)+" · fear "+Math.round(g.fear)+" · pull "+Math.round(g.pull)  +(g.vampTurning?" · 🧛 bitten — no fear, stays booked nights, leaves paying extra":g.hypnotised?" · 🌀 bat-hypnotised":g.blood?" · 🩸 bitten "+g.blood+"/3":"")+"</p>";}).join("");
     site+="</div>";
   }else if(pcSite==="lightface"){
     site='<div class="site lightSite lightFaceSite">'+lightFaceHtml(lightFaceChartHtml())+"</div>";
   }else if(pcSite==="abandonedmotels"){
     site='<div class="site abandonedMotelsSite">'+abandonedMotelsPageHtml()+"</div>";
   }else if(pcSite==="lightshop"){
     site='<div class="site lightSite lightShopSite">'+lightShopHtml(lightShopChartHtml())+"</div>";
   }else if(pcSite==="faceoff"){
     site='<div class="site faceOffSite">'+faceOffHtml(faceOffChartHtml())+"</div>";
   }else if(pcSite==="darktrade"){
     site='<div class="site darkTradeSite">'+wallet+blackMarketHtml()+bankingHtml("")+"</div>";
   }else{
     site='<div class="site marketSite"><div class="siteHero marketHero"><div class="siteLogo">🌑 THE <span>MARKET</span></div>'+
      '<p><b>Buy all your stuff here</b> — creatures, rooms and upgrades delivered straight to your motel. The demons\' dark, illegal trades are <b>up top, right next to this Market tab</b>, in the <b>🌑🏦 Banking of the Dark Arts</b>. 🧑 No powers, and no attack outside Room 0 — in the 🕯️ ritual room only, tap a person who wakes up there to 🔪 stab them. 👻 Ghosts frighten guests until they 💫 faint or 🏃 run (never kill), 🧛🕷️👹 physical creatures attack to kill. All the monsters\' <b>talking and hanging out is on 👹 Face Off</b>, the other 🕸️ Darknet tab up the top. Every price is on its button.</p>'+wallet+
      '</div>';
     site+='<h3 class="secTitle">⭐ Fear XP — level '+(S.level||1)+' ('+Math.floor(S.xp||0)+' / '+xpNextForLevel(S.level||1)+' XP to next level)</h3>'+
      '<p class="small" style="margin-top:0">When guests die you harvest the fear in them as <b>⭐ XP</b> — more fear, more XP. 🕯️ Ritual-circle sacrifices in Room 0 give bonus XP and heal your core. Level up to unlock new stuff:</p><div class="grid">'+
      XP_UNLOCKS.map(u=>{const got=(S.level||1)>=u.lvl;
        return '<div class="card"><h3>'+u.icon+" Lv "+u.lvl+" — "+u.nm+(got?' <span class="lvl">UNLOCKED ✓</span>':' <span class="lvl">'+xpNextForLevel(u.lvl-1)+' XP</span>')+"</h3><p>"+u.ds+"</p></div>";}).join("")+"</div>";
     site+='<h3 class="secTitle">👹 Your creatures — every monster room comes with its own monster</h3>'+
      '<p class="small" style="margin-top:0"><b>No powers, and no attack outside Room 0</b> — in the 🕯️ ritual room only, tap a person who wakes up there and you 🔪 stab them. 👻 <b>Ghost creatures</b> (the 🟣 purple Altar Guy — one comes with EVERY Worship Room, the first active from the start — plus Banshee and Doll to bring in later) <b>only do fear</b> — too much and the guest 💫 faints or 🏃 runs away, they never kill. 🧛👹 <b>Physical creatures</b> (Vampire, Brute, and your kept spiders in their own spider room) frighten, then <b>attack to kill</b> past their threshold, and can finish fainted guests. <b>Every monster room comes with its OWN monster, included</b> — build a second coffin room and a second vampire comes with it. <b>Expand monster rooms together and NO monster disappears: they all stay in the one expanded room</b> (2 expanded = 2 monsters, 3 = 3, 4 = 4), and orders from that room go to all of them. ⚰️ The vampire body stays in its coffin by day while 🦇 its bat is out; at night the body emerges to hunt. Upgrade each creature here too.</p><div class="grid">';
     for(const key in MONSTER_TYPES){const def=MONSTER_TYPES[key];
       const ownedList=key==="altar"?[S.altarGuy].concat(S.monsters.filter(m=>m.type==="altar")):S.monsters.filter(m=>m.type===key);
       const roomKind=key==="altar"?"worship":Object.keys(ROOM_KINDS).find(k=>ROOM_KINDS[k].monster===key);
       const rk=roomKind?ROOM_KINDS[roomKind]:null;
       if(ownedList.length){
        ownedList.forEach((owned,oi)=>{
         const home=owned===S.altarGuy?altarHomeRoom():monsterHomeRoom(owned);
         const upCash=120*owned.lvl,upEss=45*owned.lvl;
         const mates=home?roomResidentMonsters(home).length:1;
         site+='<div class="card"><h3>'+def.icon+" "+hunterName(owned)+(ownedList.length>1?" #"+(oi+1):"")+' <span class="lvl">Lv '+owned.lvl+" · yours ✓</span></h3><p>"+hunterHealthTxt(owned)+" · ⚠️ only its weakness damages it, slowly.<br>"
          +(oi===0?def.desc+"<br>":"")
          +"<b>"+creatureThreshTxt(owned)+".</b> "
          +(ownedList.length>1&&oi===0?(rk?"<b>You have "+ownedList.length+"× "+def.label+"</b> — every "+rk.icon+" "+rk.label+" comes with its own, and expanded rooms keep them all together. "
             :"<b>You have "+ownedList.length+"× "+def.label+"</b> — your kept spiders, one living in each spider room/block. "):"")
          +(home&&rk?"Lives in <b>Room "+home.num+"</b> ("+rk.icon+" "+rk.label+(roomSpan(home)>1?", "+roomSpan(home)+" squares":"")+")"
             +(mates>1?" with "+(mates-1)+" more "+def.label+" — they all stay in the one expanded room":"")+", haunts there by day. "
            :isSpiderKind(owned)&&spiderNestRoom(owned)?"Lives in <b>their own spider room, Room "+spiderNestRoom(owned).num+"</b> — patrolling its walls and ceiling by day. "
            :(key==="altar"?"No Worship Room right now — build one and he moves in. ":"No home room yet — build a "+rk.icon+" "+rk.label+" and it will move in. "))
          +(key==="altar"?"Orders: tap his Worship Room — 😱 Scare / ☠️ Hunt / 🛡️ Guard / 👹 Roam. Every Worship Room you place comes with its own purple ghost like him."
           :key==="doll"?"🚶 One doll per doll room, walking upright like a person — and dolls do <b>not help</b>: no cleaning, no food trays. ☀️ By day she <b>sits in the doll room</b> (bed, couch facing the bed, or castle play area), twitching at tour guests. A child who just goes past the dolls is <b>not followed</b> — a doll only follows a child who is <b>just hanging around on the tour</b> (not staying for the night) once they have seen the dolls in the doll room, drawn most to scared kids, <b>hiding from the parents</b> behind the kid and freezing like a doll if an adult sees her. If the child is <b>in the motel for the night</b>, no doll follows them past: one doll <b>goes off to their room and sits on their bed</b>. 🌇 In the afternoon she sits on a guest bed. Dolls <b>never teleport</b> (ghosts teleport through pictures and cracked mirrors; dolls walk and use the vents). 🌙 At night she sits all night on the bed of a child who <b>saw the dolls on the haunted tour</b> (only that child); the other dolls <b>wait in the doll room all night</b>, and each doll <b>eats one soul a night</b>."
           :"Patrols: "+floorLabel(owned.tfloor)+".")+"</p>"+
         '<div class="row"><button class="primary" data-mup="'+(owned===S.altarGuy?"altar":owned.uid)+'" '+(canAfford(upCash,upEss,0)?"":"disabled")+">⬆️ Upgrade this "+def.label+" · "+costTxt(upCash,upEss,0)+'</button>'+
         ((key==="altar"||key==="doll")?"":'<button data-mfloor="'+owned.uid+'">Move patrol floor</button>')+'</div>'+
         (key==="doll"?'<p class="small">📍 <b>Assign each doll her DAY floor</b> — she stays there, cleans that floor\'s mess, and only follows a hanging-around tour child who saw the dolls — passing-by and overnight children are not followed (one doll goes off to an overnight child\'s room). 🌙 Night is the child\'s bed + doll room wait:</p><div class="row">'+dollAssignButtonsHtml(owned)+'</div>':"")+'</div>';});
       }else if(rk){
         site+='<div class="card"><h3>'+def.icon+" "+def.label+' <span class="lvl">for sale</span></h3><p>'+def.desc+"<br><b>"+rk.icon+" Build a "+rk.label+" and its OWN "+def.label+" comes with that room — included, no separate monster price. Every "+rk.label+" you build brings another one, and expanding them together keeps every monster in the one expanded room.</b> Room cost: "+costTxt(rk.cash,rk.ess,0)+" (plus fixing, if the room is boarded up).</p>"+
         '<div class="row"><button class="primary" data-build-monster-room="'+roomKind+'">🛒 Buy '+def.icon+" "+def.label+" — build its "+rk.icon+" "+rk.label+"</button></div></div>";
       }}
     site+="</div>";
     site+='<h3 class="secTitle">🏙️ Skyscraper expansion — build floors (up to 100 rooms)</h3><div class="grid">'+expansionCardHtml()+"</div>";
     site+='<h3 class="secTitle">🛏️ Buy rooms</h3><div class="grid">';
     if(boarded){
       site+='<div class="card"><h3>🏚️ Room '+boarded.num+' — for sale</h3><p>The next boarded-up room ('+floorLabel(boarded.floor)+'), ready to buy. Price includes fixing it up. Every ghost/monster room includes its OWN creature — expand monster rooms together and every monster stays in the one expanded room — one big room they can all walk through, into each other’s space.</p><div class="row">'+
        buyRoomBtn("guest","🛏️ Buy as guest room")+
        buyRoomBtn("luxury","👑 Buy as luxury suite")+
        buyRoomBtn("kitchen","🍳 Buy as kitchen")+
        buyRoomBtn("coffin","⚰️ Buy as coffin room (🧛 vampire included)")+
        buyRoomBtn("crawl","🕷️ Buy as spider room (🕷️ spiders included)")+
        buyRoomBtn("worship","🛐 Buy as worship room (👻 Altar Guy, fear only)")+
        '</div><p class="small">Other room kinds (wailing, doll, spider, robot, trap, séance) are in 🔨 Upgrade &amp; build rooms below, each with its price.</p></div>';
     }else site+='<div class="card"><h3>🛏️ Buy rooms</h3><p>✅ All "+S.rooms.length+" rooms are bought and repaired — nothing boarded up left to buy. Build a new floor above, or upgrade them below.</p></div>';
     if(upRoom){const c=roomUpgradeCost(upRoom);
       site+='<div class="card"><h3>⬆️ Quick upgrade</h3><p><b>Room '+upRoom.num+" ("+ROOM_KINDS[upRoom.kind].icon+" "+ROOM_KINDS[upRoom.kind].label+") Lv "+upRoom.lvl+" → Lv "+(upRoom.lvl+1)+'</b> — ghost rooms haunt stronger inside and bookable rooms pay more. Every room, creature and motel upgrade is below with its price on the button.</p><div class="row">'+
        '<button class="primary" data-buy-upgrade="'+upRoom.id+'" '+(canAfford(c.cash,c.ess,0)?"":"disabled")+">⬆️ Upgrade Room "+upRoom.num+" · "+costTxt(c.cash,c.ess,0)+"</button></div></div>";
     }else site+='<div class="card"><h3>⬆️ Quick upgrade</h3><p>⭐ Every room is max level. Creature and motel upgrades are below, each with its price.</p></div>';
     site+="</div>";
     site+='<h3 class="secTitle">🔨 Upgrade &amp; build rooms — fix it, build it, upgrade it</h3><div class="grid">';
     for(const r of S.rooms){const kd=ROOM_KINDS[r.kind];
       if(!r.repaired){const rc=roomRepairCost();
         site+='<div class="card"><h3>🏚️ Room '+r.num+'</h3><p>Boarded up ('+floorLabel(r.floor)+'). Fix it as a normal guest room, or build it as a facility / ghost room — its own creature included.</p>'+
          '<div class="row"><button class="primary" data-pc-fix="'+r.id+'" '+(canAfford(rc,0,0)?"":"disabled")+'>🔧 Fix it · '+fmt$(rc)+'</button>'+
          '<button class="good" data-select-room="'+r.id+'">🏗️ Build it as…</button></div></div>';continue;}
       const c=roomUpgradeCost(r),maxed=r.lvl>=5,resident=roomResidentMonster(r),dNext=doorUpgradeNext(roomDoorMat(r)),dBlock=roomDoorUpgradeBlock(r);
       site+='<div class="card"><h3>'+kd.icon+" Room "+r.num+" — "+kd.label+" "+"⭐".repeat(r.lvl)+'</h3><p>'+kd.ds+
        (resident&&resident.homeRoomId===r.id?"<br><b>"+roomMonstersTxt(r)+"</b>.":"")+
        "<br>🚪 "+roomDoorTxt(r)+(dNext?(dBlock?" — 🔒 <b>"+dBlock+"</b>, then: <b>"+doorUpgradeTxt(roomDoorMat(r))+"</b>.":" — stays "+roomDoorMat(r)+" until destroyed or you upgrade it: <b>"+doorUpgradeTxt(roomDoorMat(r))+"</b> (one step at a time, no skipping)."):" — <b>top upgrade ✓</b>")+"</p>"+
        '<div class="row"><button class="'+(maxed?"":"primary")+'" data-pc-upgrade="'+r.id+'" '+(maxed||!canAfford(c.cash,c.ess,0)?"disabled":"")+">"+
        (maxed?"⭐ Max level":"⬆️ Upgrade it to Lv "+(r.lvl+1)+" · "+costTxt(c.cash,c.ess,0))+"</button>"+
        (dNext?'<button class="primary" data-upgrade-room-door="'+r.id+'" '+(!dBlock&&canAfford(DOOR_UPGRADE_COST,0,0)?"":"disabled")+'>'+(dBlock?"🔒 Upgrade room first (Lv "+DOOR_ROOM_LVL_NEEDED+") → "+dNext+" door":doorMaterialStats(dNext).icon+" Door → "+dNext+" · "+fmt$(DOOR_UPGRADE_COST))+"</button>":"")+
        '<button class="good" data-select-room="'+r.id+'">👆 Select room</button></div></div>';}
     site+="</div>";
     site+='<h3 class="secTitle">📹 Hidden cameras &amp; livestream — buy / install</h3>'+
      '<p class="small" style="margin-top:0">Hide <b>cameras</b> in a room and <b>livestream it</b>: the corner cams are <b>small and round at the top of the room, tilted 45° into the room away from their corner — top-left faces bottom-right, top-right faces bottom-left, opposite corners facing opposite directions</b>, and the <b>middle (3rd) cam is flat on the ceiling with a small all-black fisheye dome underneath, looking straight down over the whole bottom</b>, each with a <b>180° view of the whole room</b>. <b>Allowed in any room: single room 1 cam · 2-3 rooms expanded up to 2 cams · 4 rooms expanded up to 3 cams.</b> Viewers donate <b>cash + fear essence</b> when your creatures scare or kill on camera. Normal rooms can be filmed but never haunt anyone themselves. Watch feeds in the <b>📹 Cameras app</b> — the game keeps running there, unlike this computer. 👻🌐 A live camera that catches <b>anomalies or weird stuff</b> (👻 spirits, 👹 demons, a 🪆 doll moving by itself, flying furniture, a big scare, a death) <b>records a 📸 picture or 🎥 clip for the Ghost Net</b> by itself — post captures there for a 👛 purse + followers. ⚠️ Streamers, hunters, security and police may <b>spot the lens</b>: heat, fines, feed offline. Currently <b>'+Math.round(S.stream.viewers)+' viewers</b>, '+fmt$(S.stream.donations)+' donated so far. Install/upgrade only while a room is empty.</p><div class="grid">';
     for(const r of S.rooms){if(!r.repaired)continue;const kd=ROOM_KINDS[r.kind];
       site+='<div class="card"><h3>📹 Room '+r.num+" — "+kd.icon+" "+kd.label+'</h3><p>'+cameraStatusTxt(r)+
        +(isGhostRoom(r)?"<br>👻 Ghost room daytime haunting: +"+dayHauntRate(r,roomOccupant(r)).toFixed(2)+" fear/s (cap "+DAY_FEAR_CAP+").":"<br>🛏️ Normal room — camera only, no haunting.")+"</p>"+
        '<div class="row">'+cameraButtonsHtml(r)+"</div></div>";}
     site+="</div>";
     site+='<h3 class="secTitle">🕯️ Basement — Room 0 rituals</h3>'+
      '<p class="small" style="margin-top:0">🏚️ <b>The basement goes as many levels down as you can go up</b> ("+basementDepth()+" levels now). No workers\' bedroom — the working people <b>leave and go home at night</b>, so fewer people are about and hunting is easier. The 🧊 <b>walk-in freezer</b> (the fridge room) is on level 1, and the 🛋️ <b>lounge</b> underneath it is where workers chill and <b>sleep on the couch on their break</b> until back to work; as the lounge gets bigger a <b>table</b> goes in the second part. The 🕯️ <b>sacrifice temple + your 🛏️ bedroom + 🫀 core</b> are down here as <b>one piece</b>. Every basement room is <b>2 squares</b> (temple+bedroom and security are expanded doubles, 4); every empty 2-square spot is a <b>🏚️ boarded-up empty space — pay to unlock it</b> like the boarded rooms up top (tap it twice in the motel), and those squares become usable space. Every room is like this now: <b>upgrading the room itself expands it by ONE square</b> — that is how rooms get bigger, upstairs and down. <b>Expansion only goes one way</b>: to the right, connected onto the room itself, one square at a time, and it needs <b>clearance</b> on that side. <b>Four squares is the maximum of any room</b>: that is it, it never goes any higher, and after that you <b>make a whole new room</b>. A <b>first room has to connect onto something</b> — beside a room already built, beside the 🛗 elevator, or on the ground floor beside the lobby — and <b>starting rooms can be any size</b>, 1–4 squares, when you build them. No joining rooms together any more. The 🛌 <b>poor bunk bedroom</b> is separate from the normal guest rooms: cheap and really bad, bunk beds with a bunch of people sleeping in the one room (4 in one square, +1 per expansion), paying very little. <b>Hold any basement room and drag it</b> to move it — all the stuff under the basement can be moved. Food is kept <b>separate from the fridge</b> in Room 0; after a sacrifice the remains go into the walk-in freezer ("'+fridgeTxt()+' right now) and the 👨‍🍳 cooks cook monster meals from it. Buy the <b>❄️ morgue</b> and <b>🔪 chopping board</b>: <b>dead bodies go in the morgue freezer drawers</b> because once somebody is dead their <b>fearness slowly trickles down</b> — the morgue stops the trickle — and <b>💫 knocked-out people go on the chopping board</b>, get chopped up by the butcher and put into the <b>🧊 walk-in freezer</b> as 🍖 flesh + 🩸 blood. Tap a body or a knocked-out person in the motel to carry them. The morgue is cold blue with a steel drawer wall (stored bodies show toe-tag feet), a sheeted gurney and a hanging lamp — it does not show everything at once: <b>each morgue upgrade puts more in</b> (2×2 drawers → 3×3 + tray and clipboard → full 4×4 wall), expanding it to 3 squares connects the sink corner on, and to 4 squares — the maximum — the full examination table + sink section.</p><div class="grid">'+basementShopCards()+"</div>";
     site+='<h3 class="secTitle">🏚️ Motel upgrades</h3><div class="grid">';
     site+='<div class="card"><h3>🫀 Mend your core</h3><p>Your core in your basement bedroom is at '+Math.ceil(S.coreHP)+"/"+S.coreMax+'. Spend fear essence to heal it, or grow it stronger forever. <b>At full health, healing converts into ⭐ XP</b> instead — nothing wasted.</p><div class="row"><button id="btnHeal" '+(S.ess>=30?"":"disabled")+'>Heal +25'+(S.coreHP>=S.coreMax?" → ⭐ XP (full health)":"")+' · 30 essence</button><button id="btnCoreUp" '+(canAfford(200,60,2)?"":"disabled")+'>+25 max core · '+costTxt(200,60,2)+'</button><button id="btnBloodHeal" '+(S.blood>=5?"":"disabled")+">🩸 Drink stored blood: heal +20"+(S.coreHP>=S.coreMax?" → ⭐ XP (full health)":"")+" · 5 blood (have "+(S.blood||0)+")</button></div></div>";
     {const w=doorsToUpgrade(),bedNext=doorUpgradeNext(bedDoorMat());
      site+='<div class="card"><h3>🚪⬆️ Door upgrades — one step at a time</h3><p>Doors <b>stay wooden until something destroys the door or you upgrade it yourself</b>. Upgrades go <b>in order, never skipping</b>: <b>1st 🩶 steel</b> (20 HP + 10 toughness), <b>2nd 🔩 metal</b> (30 + 15), then <b>⚪ silver</b> (40 + 20), then <b>🟡 gold</b> (50 + 25). You can only buy the next upgrade after the one before it is already fitted — a wood door can only become steel first. <b>'+fmt$(DOOR_UPGRADE_COST)+' cash a step, no essence</b>, fitted back to full. Boarded-up rooms must be fixed/built first, and <b>rooms must be upgraded first (Lv 2+)</b> before their door can be upgraded — a Lv 1 room door stays as it is until you upgrade the room, then its door steps unlock. Your bedroom door is <b>'+bedDoorTxt()+'</b>'+(bedNext?" — next: <b>"+doorUpgradeTxt(bedDoorMat())+"</b>, chains stay on.":" — <b>top upgrade ✓</b>.")+
       (w.count?"<br><b>"+w.count+" door"+(w.count===1?"":"s")+" can upgrade one step</b> ("+w.rooms.length+" room door"+(w.rooms.length===1?"":"s")+(w.bedroom?" + your bedroom door":"")+"): upgrade them all one step for <b>"+fmt$(w.total)+"</b> ("+fmt$(DOOR_UPGRADE_COST)+" each), or one at a time — hold a room › 🏗️ Building › 🛠️ Modify › 🚪 Door."+(w.blocked?" 🔒 "+w.blocked+" room door"+(w.blocked===1?"":"s")+" waiting — upgrade those rooms first (Lv "+DOOR_ROOM_LVL_NEEDED+"+).":""):
        w.blocked?"<br>🔒 <b>No door can upgrade yet</b> — "+w.blocked+" room"+(w.blocked===1?" needs":"s need")+" upgrading first (Lv "+DOOR_ROOM_LVL_NEEDED+"+), then their doors unlock (1st steel, 2nd metal, then silver, then gold).":"<br>✅ <b>Every door is gold</b> — top upgrade, nothing left to buy.")+
       '</p><div class="row">'+
       (bedNext?'<button class="primary" data-upgrade-bed-door '+(canAfford(DOOR_UPGRADE_COST,0,0)?"":"disabled")+'>'+doorMaterialStats(bedNext).icon+" Bedroom door → "+bedNext+" · "+fmt$(DOOR_UPGRADE_COST)+"</button>":"")+
       (w.count?'<button class="good" data-upgrade-all-doors '+(canAfford(w.total,0,0)?"":"disabled")+'>🚪⬆️ Upgrade all '+w.count+" door"+(w.count===1?"":"s")+" one step · "+fmt$(w.total)+"</button>":"")+
       "</div></div>";}
     for(const it of BUILD_ITEMS){const lvl=(S.build&&S.build[it.id])||0;const maxed=lvl>=it.max;
       const cash=maxed?0:it.cash(lvl),ess=maxed?0:it.ess(lvl);
       site+='<div class="card"><h3>'+it.nm+' <span class="lvl">Lv '+lvl+"/"+it.max+'</span></h3><p>'+it.ds+'</p><div class="row"><button data-build="'+it.id+'" '+(maxed||!canAfford(cash,ess,0)?"disabled":"")+">"+(maxed?"Maxed out":"⬆️ Upgrade · "+costTxt(cash,ess,0))+"</button></div></div>";}
     site+="</div></div>";
   }
   const timerNotif=(S.timeHold&&!pcTimerNotifOff&&!S.over&&bootMode!=="startup")
    ?(()=>{const dawn=S.timeHold==="dawn",fresh=!pcTimerNotifSeen;pcTimerNotifSeen=true;
      return '<div class="pcTimerNotif'+(fresh?" fresh":"")+'" role="alertdialog" aria-label="Job timer notification. '+(dawn?"6:00 AM. Your job starts when the timer starts, and time is stopped. Start the day now, or not yet?":"10:00 PM close-up. Your day job ends and the night begins when the timer starts, and time is stopped. Start the night now, or not yet?")+'">'+
       '<div class="ptnHead"><span class="ptnBell" aria-hidden="true">🔔</span><span>⏰ Job timer</span><span class="ptnWhen">'+(dawn?"🌅 6:00 AM":"🌙 10:00 PM")+'</span></div>'+
       '<p>'+(dawn
         ?'Your <b>job starts when the timer starts</b> — and time is stopped at 6:00 AM. <b>🛡️ First, click Security on the desktop</b> to review everything picked up last night and make your ghost video. <b>Start the day now, or not yet?</b>'
         :'Close-up — your <b>day job ends and the night begins when the timer starts</b>, and time is stopped at 10:00 PM. <b>🛡️ First, click Security on the desktop</b> to review everything picked up today and make your ghost video. <b>Start the night now, or not yet?</b>')+'</p>'+
       '<div class="pcTimerBtns"><button type="button" class="ptnStart" data-pc-timer-start>'+(dawn?"▶ Start it — start the day":"🌙 Start it — start the night")+'</button>'+
       '<button type="button" class="ptnLater" data-pc-timer-later>Not yet</button></div></div>';})()
    :"";
   const onDesktop=pcSite==="desktop";
   d.innerHTML='<div class="pcMonitor"><div class="pcScreen" role="region" aria-label="Office computer screen. '+(onDesktop?"Hell Motel desktop with the Hell Motel logo, the Darknet (Face Off chat and the Market), StayBooker for the motel, its ratings, earnings, deals and the Customers button inside it, Hell Motel for food, monsters and souls, Start Day, Storage and Security — all dark trading, finances and money is in Banking of the Dark Arts on the Darknet — all your live cameras. Customers is not on the desktop, and Jobs is not on the desktop either — all the jobs are in the Hire tab inside Light Shop.":"Back button returns to the Hell Motel desktop with Hell Motel and Start Day. All the jobs are in the Hire tab inside Light Shop.")+'">'+
    '<div class="browserBar">'+(onDesktop?"":'<button type="button" class="pcBack" data-pc-back aria-label="Back to the computer desktop screen">← Back</button>')+
    '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>'+
    '<div class="addr">'+(onDesktop?"🖥️ tricksteros://desktop":pcSite==="booking"?"🔒 staybooker.com/hell-motel/rooms":pcSite==="lightface"?"☀️ lightface.com/everyone":pcSite==="abandonedmotels"?"🏚️ lightface.com/abandoned-motels":pcSite==="lightshop"?"🛒 lightshop.com/food-and-hire":pcSite==="storage"?"📁 tricksteros://desktop/storage":pcSite==="settings"?"⚙️ tricksteros://desktop/settings":pcSite==="sellrooms"?"💵 tricksteros://desktop/sell-rooms":pcSite==="cameras"?"📹 tricksteros://desktop/cameras":pcSite==="haunted"?"🏨 tricksteros://desktop/hell-motel":pcSite==="radio"?"📻 tricksteros://radio-table/laptop":pcSite==="customers"?"🔒 staybooker.com/hell-motel/customers":pcSite==="faceoff"?"🕸️ darknet://face-off/monster-chat":pcSite==="darktrade"?"🕸️ darknet://banking-of-the-dark-arts":"🕸️ darknet://market/buy-everything")+'</div>'+
    '<span class="pcClock">💻 '+clockTxt()+'</span>'+
    '<button type="button" class="pcClose" data-pc-close aria-label="Close the computer and go back to the game">✕ Close</button></div>'+
     (onDesktop||pcSite==="storage"||pcSite==="settings"||pcSite==="sellrooms"||pcSite==="cameras"||pcSite==="haunted"||pcSite==="radio"?"":(pcSite==="booking"||pcSite==="customers"||pcSite==="lightface"||pcSite==="abandonedmotels"||pcSite==="lightshop")
     ?'<div class="siteTabs four" role="tablist" aria-label="Good internet — StayBooker, Light Face, Abandoned Motels next to Light Face, and Light Shop tabs">'+
      '<button type="button" role="tab" aria-selected="'+(pcSite==="booking"||pcSite==="customers")+'" data-site="booking" class="siteTab book'+((pcSite==="booking"||pcSite==="customers")?" on":"")+'">🛎️ StayBooker<span>Motel · ⭐ ratings · 💵 earnings · 🏷️ deals · 🧳 Customers</span></button>'+
      '<button type="button" role="tab" aria-selected="'+(pcSite==="lightface")+'" data-site="lightface" class="siteTab lightface'+(pcSite==="lightface"?" on":"")+'">☀️ Light Face<span>Everyone talks · chats · parties · how is your day</span></button>'+
      '<button type="button" role="tab" aria-selected="'+(pcSite==="abandonedmotels")+'" data-site="abandonedmotels" class="siteTab abandonedmotels'+(pcSite==="abandonedmotels"?" on":"")+'" aria-label="Abandoned Motels — next to Light Face, my video feed linked into Light Face, show off my ghost videos to the 50,000 people population">🏚️ Abandoned Motels<span>🎥 Ghost videos · 👥 50,000 people</span></button>'+
      '<button type="button" role="tab" aria-selected="'+(pcSite==="lightshop")+'" data-site="lightshop" class="siteTab lightshop'+(pcSite==="lightshop"?" on":"")+'">🛒 Light Shop<span>Buy food · groceries · hire someone</span></button>'+
      "</div>"
     :'<div class="darknetTop"><b>🕸️ DARKNET</b><span>the monsters\' internet — 👹 Face Off for talking · 🌑 Market for buying · 🌑🏦 Banking of the Dark Arts for all dark trading, finances, money and Hell\'s economy</span></div>'+
      '<div class="siteTabs three darknetThree" role="tablist" aria-label="Darknet — Face Off monster social media, Market buying, and Banking of the Dark Arts: all dark trading, finances, money and Hell\'s economy tabs">'+
      '<button type="button" role="tab" aria-selected="'+(pcSite==="faceoff")+'" data-site="faceoff" class="siteTab faceoff'+(pcSite==="faceoff"?" on":"")+'">👹 Face Off<span>Monster social media · every chat · hanging out</span></button>'+
      '<button type="button" role="tab" aria-selected="'+(pcSite==="market")+'" data-site="market" class="siteTab market'+(pcSite==="market"?" on":"")+'">🌑 Market<span>Buy all your stuff · monsters · rooms · upgrades</span></button>'+
      '<button type="button" role="tab" aria-selected="'+(pcSite==="darktrade")+'" data-site="darktrade" class="siteTab darktrade'+(pcSite==="darktrade"?" on":"")+'">🌑🏦 Banking of the Dark Arts<span>All dark trading · finances · money · Hell\'s economy</span></button>'+
      "</div>")+timerNotif+'<div class="pcBody">'+site+"</div>"+
    '<div class="pcTaskbar" role="toolbar" aria-label="Computer taskbar">'+
    '<button type="button" class="pcTaskBtn settings'+(pcSite==="settings"?" on":"")+'" data-site="settings" aria-label="Open Settings inside the computer">⚙️ Settings</button>'+
    '<button type="button" class="pcTaskBtn save" data-pc-save aria-label="Save the game to Slot '+activeSlot+'">💾 Save</button>'+
    '<button type="button" class="pcTaskBtn home" data-pc-home aria-label="🏠 Back to the main menu" title="Back to the main menu">🏠</button>'+
    '<button type="button" class="pcTaskBtn sell'+(pcSite==="sellrooms"?" on":"")+'" data-site="sellrooms" aria-label="Sell your rooms if you need to — every room listed with what it sells for" title="Sell your rooms">💵 Sell</button>'+
    '<span class="pcTaskStatus" data-pc-save-status role="status">💾 Slot '+activeSlot+" · Day "+S.night+" · "+clockTxt()+"</span></div>"+
    '</div><div class="pcStand" aria-hidden="true"></div></div>';
   d.querySelectorAll("[data-site]").forEach(b=>b.onclick=()=>{pcSite=b.dataset.site;sellArmKey=null;  if(pcSite==="cameras"){liveCamSel=null;camSection="security";}  if(pcSite!=="booking")pcBookNotice=null;if(b.dataset.hellTab)hellMotelTab=b.dataset.hellTab;if(b.dataset.openHire)lightShopTab="hire";  pcScrollReset=true;renderDrawer();beep(660,.08,"sine",.02);
     const back=document.querySelector("#pcLiveView [data-pc-back]");if(back&&pcBooted)back.focus({preventScroll:true});});
   d.querySelectorAll("[data-pc-back]").forEach(b=>b.onclick=backToDesktop);
   d.querySelectorAll("[data-radio-act]").forEach(b=>b.onclick=()=>setRadio(b.dataset.radioAct));
   d.querySelectorAll("[data-hell-tab]").forEach(b=>{if(b.dataset.site)return;
     b.onclick=()=>{hellMotelTab=b.dataset.hellTab;pcScrollReset=true;renderDrawer();beep(660,.08,"sine",.02);};});
   d.querySelectorAll("[data-hell-refresh]").forEach(b=>b.onclick=()=>{renderDrawer();beep(784,.08,"sine",.02);});
   d.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{const t=document.getElementById(b.dataset.jump);if(t)t.scrollIntoView({block:"start"});beep(587,.08,"sine",.02);});
   d.querySelectorAll("[data-df-filter]").forEach(b=>b.onclick=()=>{darkFeedFilter=b.dataset.dfFilter;darkFeedShown=8;renderDrawer();beep(660,.08,"sine",.02);});
   d.querySelectorAll("[data-df-more]").forEach(b=>b.onclick=()=>{darkFeedShown+=8;renderDrawer();beep(587,.08,"sine",.02);});
   d.querySelectorAll("[data-df-like]").forEach(b=>b.onclick=()=>{const h=b.dataset.dfLike;darkFeedLikes.has(h)?darkFeedLikes.delete(h):darkFeedLikes.add(h);renderDrawer();beep(880,.07,"sine",.02);});
   d.querySelectorAll("[data-lf-filter]").forEach(b=>b.onclick=()=>{lightFaceFilter=b.dataset.lfFilter;lightFaceShown=8;renderDrawer();beep(660,.08,"sine",.02);});
   d.querySelectorAll("[data-lf-more]").forEach(b=>b.onclick=()=>{lightFaceShown+=8;renderDrawer();beep(587,.08,"sine",.02);});
   d.querySelectorAll("[data-lf-like]").forEach(b=>b.onclick=()=>{const h=b.dataset.lfLike;lightFaceLikes.has(h)?lightFaceLikes.delete(h):lightFaceLikes.add(h);renderDrawer();beep(880,.07,"sine",.02);});
   d.querySelectorAll("[data-lf-hi]").forEach(b=>b.onclick=()=>{
     const n=lightFaceMyChat.filter(m=>m[3]).length;
     lightFaceMyChat.unshift(["🧑","You — Manager",LIGHT_FACE_HI[n%LIGHT_FACE_HI.length],true]);
     const r=LIGHT_FACE_REPLIES[n%LIGHT_FACE_REPLIES.length];
     lightFaceMyChat.unshift([r[0],r[1],r[2],false]);
     lightFaceMyChat=lightFaceMyChat.slice(0,6);renderDrawer();beep(880,.09,"sine",.025);});
   d.querySelectorAll("[data-ls-tab]").forEach(b=>b.onclick=()=>{lightShopTab=b.dataset.lsTab;renderDrawer();beep(660,.08,"sine",.02);});
   d.querySelectorAll("[data-buy-grocery]").forEach(b=>b.onclick=()=>buyGroceries(b.dataset.buyGrocery));
   d.querySelectorAll("[data-hire-job]").forEach(b=>b.onclick=()=>hireJob(b.dataset.hireJob));
   d.querySelectorAll("[data-fire-job]").forEach(b=>b.onclick=()=>fireJob(b.dataset.fireJob));
   d.querySelectorAll("[data-hire-security]").forEach(b=>b.onclick=()=>hireSecurity(b.dataset.hireSecurity));
   d.querySelectorAll("[data-fire-security]").forEach(b=>b.onclick=()=>fireSecurity(b.dataset.fireSecurity));
   d.querySelectorAll("[data-hire-servant]").forEach(b=>b.onclick=()=>{if(unlockDining())renderDrawer();});
   d.querySelectorAll("[data-start-day]").forEach(b=>b.onclick=()=>{
      if(S.timeHold){releaseTimeHold();closeComputer();}
      else{logMsg((S.phase==="night"?"🌙 The night is already running — ":"☀️ The day is already running — ")+clockTxt()+". Time only stops at 6:00 AM and the 10:00 PM close-up, then 🌅 Start Day / 🌙 Start Night moves it forward.","good");beep(660,.1,"sine",.03);}});
   d.querySelectorAll("[data-pc-timer-start]").forEach(b=>b.onclick=()=>{
      if(!S.timeHold){pcTimerNotifOff=true;renderDrawer();return;}
      pcTimerNotifOff=true;releaseTimeHold();closeComputer();});
   d.querySelectorAll("[data-pc-timer-later]").forEach(b=>b.onclick=()=>{
      pcTimerNotifOff=true;beep(523,.1,"sine",.03);renderDrawer();
      const first=document.querySelector("#pcLiveView [data-site],#pcLiveView [data-pc-back]");
      if(first&&pcBooted)first.focus({preventScroll:true});});
   d.querySelectorAll("[data-store-room]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>x.id===+b.dataset.storeRoom);if(r)storeRoomInFolder(r);});
   d.querySelectorAll("[data-sell-room]").forEach(b=>b.onclick=()=>{
     const r=S.rooms.find(x=>x.id===+b.dataset.sellRoom);if(!r)return;
     if(sellArmKey==="room:"+r.id)sellRoom(r);
     else{sellArmKey="room:"+r.id;beep(660,.08,"sine",.02);renderDrawer();}});
   d.querySelectorAll("[data-sell-stored]").forEach(b=>b.onclick=()=>{
     const it=(S.storage||[]).find(x=>x.id===+b.dataset.sellStored);if(!it)return;
     if(sellArmKey==="stored:"+it.id)sellStoredBuilding(it);
     else{sellArmKey="stored:"+it.id;beep(660,.08,"sine",.02);renderDrawer();}});
   d.querySelectorAll("[data-place-stored]").forEach(b=>b.onclick=()=>{const sel=$("storageSpot"+b.dataset.placeStored);if(sel)placeStoredBuilding(+b.dataset.placeStored,+sel.value);});
   d.querySelectorAll("[data-pc-close]").forEach(b=>b.onclick=closeComputer);
   d.querySelectorAll("[data-pc-home]").forEach(b=>b.onclick=()=>{
     if(enteredGame)save();closeComputer();menuOrigin="main";showStartDesktop(true);beep(660,.1,"sine",.03);});
   d.querySelectorAll("[data-pc-save]").forEach(b=>b.onclick=()=>{
     const slot=activeSlot;
     manualSave(slot,ok=>{
       document.querySelectorAll("#pcLiveView [data-pc-save-status]").forEach(el=>el.textContent=ok?"✅ Saved — old File "+slot+" deleted, new file written · Day "+S.night+" · "+clockTxt():"⚠️ Save failed — old File "+slot+" put back");
       if(ok){beep(660,.15,"sine",.04);logMsg("💾 Saved from the office computer: old File "+slot+" deleted, new file written in its place — Day "+S.night+" "+clockTxt()+".","good");}});});
   d.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{const k=b.dataset.set;let v=b.dataset.val;
     if(v==="true")v=true;else if(v==="false")v=false;else if(k==="speed")v=+v;
     SETTINGS[k]=v;persistSettings();audioUnlocked=true;
     if(k==="quality"){perfScale=.88;perfCeiling=1;perfEma=16;perfSlowT=perfFastT=0;drawEmaMs=Math.max(drawEmaMs,14);}
  if(k==="graphics")setGraphics(v);
  if(k==="music"){if(v)startMusic();else stopMusic();}
     applySettings();renderDrawer();
     if(k==="sound"&&v)beep(440,.15,"sine",.05);});
   const pcSv=d.querySelector("#pcSetSoundVol");if(pcSv){pcSv.oninput=e=>{SETTINGS.soundVol=e.target.value/100;persistSettings();};
     pcSv.onchange=()=>{if(SETTINGS.sound)beep(440,.15,"sine",.05);};}
   const pcMv=d.querySelector("#pcSetMusicVol");if(pcMv){pcMv.oninput=e=>{SETTINGS.musicVol=e.target.value/100;persistSettings();applySettings();};}
   d.querySelectorAll("[data-pc-accept]").forEach(b=>b.onclick=()=>{const sel=$("pcRoomFor"+b.dataset.pcAccept);acceptRequest(+b.dataset.pcAccept,sel?+sel.value:null);});
   d.querySelectorAll("[data-pc-decline]").forEach(b=>b.onclick=()=>declineRequest(+b.dataset.pcDecline));
   d.querySelectorAll("[data-buy-room]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>!x.repaired);if(r)repairRoomAs(r,b.dataset.buyRoom);});
   d.querySelectorAll("[data-buy-guest]").forEach(b=>b.onclick=()=>buyGuest(b.dataset.buyGuest==="rich",b.dataset.room?+b.dataset.room:null));
   d.querySelectorAll("[data-buy-upgrade]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>x.id===+b.dataset.buyUpgrade);if(r)upgradeRoom(r);});
   const bh=$("btnHeal");if(bh)bh.onclick=()=>{if(S.ess<30)return;S.ess-=30;const hr=healCore(25,"essence healing at full health");logMsg("🫀 Your core in your bedroom mends +"+Math.round(hr.healed)+(hr.xp?" — full health, so ⭐ +"+hr.xp+" XP instead.":"."),"good");afterBuy();};
   const bb=$("btnBloodHeal");if(bb)bb.onclick=()=>{if(S.blood<5)return;S.blood-=5;const hr=healCore(20,"blood healing at full health");logMsg("🩸 You drink the stored blood. Your body mends +"+Math.round(hr.healed)+(hr.xp?" — full health, so ⭐ +"+hr.xp+" XP instead.":"."),"good");afterBuy();};
   const bc=$("btnCoreUp");if(bc)bc.onclick=()=>{if(!canAfford(200,60,2))return;pay(200,60,2);S.coreMax+=25;S.coreHP+=25;logMsg("🫀 Your core body grows stronger (+25 max).","good");afterBuy();};
   d.querySelectorAll("[data-upgrade-room-door]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>x.id===+b.dataset.upgradeRoomDoor);if(r)upgradeRoomDoor(r);});
   d.querySelectorAll("[data-upgrade-bed-door]").forEach(b=>b.onclick=()=>upgradeBedDoor());
   d.querySelectorAll("[data-upgrade-all-doors]").forEach(b=>b.onclick=()=>upgradeAllDoorsOneStep());
   d.querySelectorAll("[data-build]").forEach(b=>b.onclick=()=>{
     const it=BUILD_ITEMS.find(x=>x.id===b.dataset.build);const lvl=(S.build&&S.build[it.id])||0;if(!S.build)S.build={};
     if(lvl>=it.max||!canAfford(it.cash(lvl),it.ess(lvl),0))return;
     pay(it.cash(lvl),it.ess(lvl),0);S.build[it.id]++;if(it.id==="door"){S.bedDoorHp=null;S.bedDoorTough=null;}
     logMsg("🌑 Market: "+it.nm+" upgraded to level "+S.build[it.id]+(it.id==="door"?" — "+bedDoorTxt()+" ("+bedDoorStats().tough+" "+bedDoorStats().label+" + chains), back to full.":"."),"good");beep(523,.2,"triangle",.05);afterBuy(true);autoSaveNow();});
   d.querySelectorAll("[data-bm-trade]").forEach(b=>b.onclick=()=>doBlackMarketTrade(b.dataset.bmTrade));
   d.querySelectorAll("[data-balance-contract]").forEach(b=>b.onclick=()=>{if(acceptBalanceContract())renderDrawer();});
   d.querySelectorAll("[data-bm-fence]").forEach(b=>b.onclick=()=>fenceLootOnBlackMarket(decodeURIComponent(b.dataset.bmFence),false));
   d.querySelectorAll("[data-bm-fence-all]").forEach(b=>b.onclick=()=>fenceLootOnBlackMarket(decodeURIComponent(b.dataset.bmFenceAll),true));
   d.querySelectorAll("[data-bm-talk]").forEach(b=>b.onclick=()=>blackMarketTalk());
   bindBasement(d);
   d.querySelectorAll("[data-mup]").forEach(b=>b.onclick=()=>{const m=b.dataset.mup==="altar"?S.altarGuy:S.monsters.find(x=>x.uid===+b.dataset.mup);
     if(!m||!canAfford(120*m.lvl,45*m.lvl,0))return;pay(120*m.lvl,45*m.lvl,0);m.lvl++;
     logMsg("🌑 Market: "+MONSTER_TYPES[m.type].label+" is now level "+m.lvl+" — "+(isGhostCreature(m)?"it overwhelms guests (💫 faint / 🏃 run) at lower fear.":"it can kill at lower fear."),"good");afterBuy();});
   d.querySelectorAll("[data-mfloor]").forEach(b=>b.onclick=()=>{const m=S.monsters.find(x=>x.uid===+b.dataset.mfloor);
     if(!m||m.type==="doll")return;  m.tfloor=m.tfloor>=maxFloor()?-1:m.tfloor+1;
     logMsg(MONSTER_TYPES[m.type].label+" now patrols the "+floorLabel(m.tfloor)+".");afterBuy();});
   d.querySelectorAll("[data-build-monster-room]").forEach(b=>b.onclick=()=>{
     const kind=b.dataset.buildMonsterRoom,def=ROOM_KINDS[kind];
     const target=S.rooms.find(r=>!r.repaired)||S.rooms.find(r=>ROOM_KINDS[r.kind].bookable&&!roomOccupant(r)&&!roomBooked(r));
     if(!target){logMsg("🏗️ No free room to build a "+def.label+" in — every room is occupied or booked. Wait until daytime, or swap rooms.","warn");return;}
     closeComputer();
     openRoomOptions(target.id,"build",target.repaired?"modify":"fix");
     logMsg("🏗️ Room "+target.num+" — "+(target.repaired?"modify it into":"build it as")+" a "+def.icon+" "+def.label+" and its OWN "+MONSTER_TYPES[def.monster].label+" comes included — every monster room brings its own monster.","good");
     });
   d.querySelectorAll("[data-pc-fix]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>x.id===+b.dataset.pcFix);if(r)repairRoomAs(r,"guest");});
   d.querySelectorAll("[data-pc-upgrade]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>x.id===+b.dataset.pcUpgrade);if(r)upgradeRoom(r);});
   d.querySelectorAll("[data-select-room]").forEach(b=>b.onclick=()=>{const r=S.rooms.find(x=>x.id===+b.dataset.selectRoom);if(!r)return;
     closeComputer();
     selectRoom(r.id);
     });
 }
 d.querySelectorAll("[data-buy-floor]").forEach(b=>b.onclick=()=>buyFloor());
   d.querySelectorAll("[data-unlock-back-elev]").forEach(b=>b.onclick=()=>{if(unlockBackElevator())renderDrawer();});
 if(pcSite==="cameras"||pcSite==="abandonedmotels")bindCameras(d);
 if(["haunted","customers"].includes(pcSite)){bindBasement(d);
   d.querySelectorAll("[data-find-creature]").forEach(b=>b.onclick=()=>{const m=b.dataset.findCreature==="altar"?S.altarGuy:S.monsters.find(x=>x.uid===+b.dataset.findCreature);closeComputer();
     S.sel={kind:"monster",id:m?m.type:b.dataset.findCreature,uid:m?m.uid:null};swapFromId=null;$("roomMenu").hidden=true;renderSel();
     if(m&&m.type==="doll"){const d=dollsOf(m)[0];S.sel.dollIndex=0;
       camTarget=camCenter(d.x);camYTarget=camClampY(dollEntityY(d)-viewWorldH()*.62);}
     else if(m){camTarget=camCenter(m.x);camYTarget=camClampY(entityY(m)-viewWorldH()*.62);}});
   d.querySelectorAll("[data-let-in]").forEach(b=>b.onclick=()=>{const g=S.guests.find(x=>x.id===+b.dataset.letIn);if(g&&letInOfficeGuest(g))renderDrawer();});
   d.querySelectorAll("[data-turn-away]").forEach(b=>b.onclick=()=>{const g=S.guests.find(x=>x.id===+b.dataset.turnAway);if(g&&turnAwayOfficeGuest(g))renderDrawer();});
   d.querySelectorAll("[data-info-guest]").forEach(b=>b.onclick=()=>{const g=S.guests.find(x=>x.id===+b.dataset.infoGuest);if(!g)return;closeComputer();
     if(g.state==="dead"&&bodyEligible(g)){startCarryBody(g);return;}
     S.sel={kind:"guest",id:g.id};swapFromId=null;$("roomMenu").hidden=true;camTarget=camCenter(g.x);camYTarget=camClampY(entityY(g)-viewWorldH()*.62);renderSel();});
   const sl2=d.querySelector("[data-sleep-bed]");if(sl2)sl2.onclick=()=>{closeComputer();goActualBed();};
   const ra2=d.querySelector("[data-ritual-all]");if(ra2)ra2.onclick=()=>{closeComputer();sacrificeAllBodies();};
   d.querySelectorAll("[data-body-carry]").forEach(b=>b.onclick=()=>{const g=S.guests.find(x=>x.id===+b.dataset.bodyCarry);closeComputer();if(g)startCarryBody(g);});}
 d.querySelectorAll("[data-doll-floor]").forEach(b=>b.onclick=()=>{const m=S.monsters.find(x=>x.uid===+b.dataset.dollUid)||S.monsters.find(x=>x.type==="doll");
   if(!m)return;const i=+b.dataset.dollFloor,dl=dollsOf(m)[i];if(!dl)return;
   const next=dl.lookFloor>=maxFloor()?-1:dl.lookFloor+1;
   if(assignDollFloor(m,i,next)){beep(660,.12,"sine",.03);afterBuy();}});
 bindCameraButtons(d);
 mountPcLive();
 if(pcBookNoticeScroll){pcBookNoticeScroll=false;
   const bn=document.querySelector("#pcLiveView [data-book-notice]")||d.querySelector("[data-book-notice]");
   if(bn)bn.scrollIntoView({block:"center"});}
}
function afterBuy(skipSave){updateHUD();renderDrawer();renderRoomMenu();if(!skipSave)save();}
function guestStateTxt(g){
 const hid=hiddenStatusTxt(g);
 if(hid)return hid+" · "+guestStateTxtBase(g);
 return guestStateTxtBase(g);}
function guestStateTxtBase(g){
 if(room0WakeEligible(g))return playerInRitualRoom()
   ?"🔪 woke up in Room 0 — tap them (or the 🔪) to stab them, Room 0 only"
   :"🔪 woke up in Room 0 — knife only works in there: get in and tap them";
 if(g.riding)return "🛗 riding the elevator like normal";
 if(g.elevWait)return "🛗 waiting for the elevator";
 if(g.esc)return "🔥 climbing down the FIRE ESCAPE — escaping!";
 if(g.webStuckId!=null){const w=doorWebById(g.webStuckId);
   return "🕸️🚪 STUCK in the spider webbing across the door"+(w?" (web "+Math.ceil(w.hp)+"/"+w.maxHp+" HP)":"")+(g.bat?" — smashing through with their 🏏 baseball bat, swing by swing":" — no object to break it with, tearing it slowly with bare hands")+", fear climbing";}
 if(g.fire)return (g.fire.which==="bottom"?"✨ on the bottom stairs at the back (main floor ↔ floor 2) ":g.fire.which==="back34"?"🪜 on the back stairs ":"✨ on the fancy front stairs ")+(g.fire.to>g.fire.from?"up":"down")+(S.phase==="night"?" (🌙 guests can't use the elevator at night — you + monsters can)":"");
 if(g.state==="dead"&&g.bodyStage)return bodyStateTxt(g)+" · fear quality "+Math.round(bodyEffectiveFear(g))+"/100 (max "+Math.round(bodyMaxFear(g))+")";
 if(g.state==="wrapped")return (g.spiderRoomHang?"🕸️💤 WRAPPED UP ALIVE & HANGING IN THE MIDDLE OF THE SPIDER ROOM — venom asleep in the cocoon, kept asleep through the night hours, fear climbing in a nightmare ("+Math.round(g.fear)+"/100); when the fear bar is full the spider kills them if still alive (or at dawn), then takes the body down to the 🕯️ basement temple altar":"🕸️💤 WRAPPED UP ALIVE — venom asleep in the cocoon, fear climbing in a nightmare ("+Math.round(g.fear)+"/100); the spider is carrying them back to hang in the middle of the spider room")+(femaleSpiderGuardForGuest(g)?" · 👑🟣♀️ the QUEEN keeps the ceiling position over them, keeping them asleep — her poison gives +5% fear, and if they die within 24 hours of being hung you get +5% bonus XP":"");
 if(g.vampTurning)return "🧛 bitten & converted — does not die, no more fear, stays "+g.nightsLeft+" booked night(s), then leaves paying extra into town and slowly becomes a vampire";
 if(g.hypnotised)return g.asleep?"🌀💤 hypnotised — deep sleep":"🌀 hypnotised — slowed to a standstill";
 if(g.asleep){const r=guestRoom(g);return r&&r.kind==="worship"?"💤 asleep in bed — 🕯️ haunted sleep, fear climbing":"💤 asleep in bed"+(r?" in normal Room "+r.num:"")+" — a creature must frighten them awake"+((g.isKid||g.type==="kid")?(g.sawDollsTour?" · 🪆 saw the dolls on the tour — a doll sits on their bed tonight":" · 🪆 never saw the dolls on tour — no bed doll"):"");}
 if(g.state==="toBed")return "🛏️ heading back to bed";
 if(g.birthdayParty)return g.state==="tourLeave"?"🎂 birthday party finished — heading home happy":g.birthdayKid?"🎂 the birthday "+(g.partyGirl?"girl":"boy")+" — "+birthdayCakeTxt(g.partyGirl)+" on the party table, the robots are looking after "+(g.partyGirl?"her":"him")+" in the robot room, CRISSCROSS performs 12–1":"🎉 birthday party kid in the robot room — party hat on, the robots are looking after them, CRISSCROSS performs 12–1";
 if(g.tourVisitor)return (g.state==="tourLeave"?"🎟️ tour done, heading out":g.state==="tourDining"?"🎟️🍽️ tour stop in the dining area (haunted rooms + dining only)":"🎟️ haunted motel tour — paid the front lady, haunted rooms + dining only")+((g.isKid||g.type==="kid")&&g.sawDollsTour?" · 🪆 saw the dolls!":"");
 if(g.checkoutAt)return g.state==="checkout"?"🧳 leftover guest — checking out, heading for the front doors":"🌅 leftover guest — up and moving around, checks out this morning";
 const base={arrive:"checking in",idle:"in their room",wander:"wandering the halls",flee:"🏃 RUNNING AWAY!",fainted:"💫 KNOCKED OUT — tap them: carry to the 🔪 chopping board, chopped into the 🧊 freezer (fear bar kept)",
  fleeCore:"fleeing your bedroom",seekCore:"🧲 heading for your bedroom!",atdoor:"⚠️ forcing your bedroom door!",
  core:"💀 INSIDE your bedroom, attacking your core!",decoy:"fooled by Room 13",dead:"taken by a creature",gone:"escaped",
  seekKitchen:"heading to the kitchen",eating:"🍳 eating in the kitchen",trapped:"⛓️ TRAPPED!",
  seekDining:"🍽️ heading to the dining hall",dining:"🍽️ eating in the dining hall",
  golemHeld:"🕴️✋ STOPPED by the butler in the waiting-room/office gap — fear climbing",
  officeWait:"🏢🚪 at the OFFICE waiting — government/cops/supernatural people do not get into the building until you let them in (tap them: let in or turn away)",
  officeLeave:"🚫 turned away at the office — leaving through the revolving doors",
  escortWait:"🧳🌙 came in at night with a room booked — waiting by the doors for the butler escort (walk up to escort them yourself)",
  escorted:g.escortBy==="you"?"🧑🚪 you are escorting them to their room — divert them from the dead people":"🕴️🚪 the butler is escorting them to their room, diverting them from the dead people"}[g.state]||g.state;
 return base+(guestRoom(g)&&(S.phase==="night"||S.clock>=EVENING_START)
  ?" · 💤 bedtime tonight "+bedtimeTxt(g)+((g.isKid||g.type==="kid")?" (kids sleep sooner)":" (adults stay awake later)")+" — everyone asleep by 1:50 AM":"");
}
function renderSel(){}
let ovAction=null,ovAltAction=null;
function showSheet(title,body,mainLabel,altLabel,action,altAction,thirdLabel){
 $("ovTitle").innerHTML=title;$("ovBody").innerHTML=body;
 $("ovMain").textContent=mainLabel;
 $("ovAlt").hidden=!altLabel;if(altLabel)$("ovAlt").textContent=altLabel;
 $("ovThird").hidden=!thirdLabel;if(thirdLabel)$("ovThird").textContent=thirdLabel;
 ovAction=action||null;ovAltAction=altAction||null;$("overlay").hidden=false;paused=true;
}
$("ovMain").onclick=()=>{$("overlay").hidden=true;paused=false;const a=ovAction;ovAction=null;ovAltAction=null;if(a)a();};
$("ovAlt").onclick=()=>{$("overlay").hidden=true;paused=false;const a=ovAltAction;ovAction=null;ovAltAction=null;if(a)a();};
$("ovThird").onclick=()=>{$("overlay").hidden=true;paused=false;ovAction=null;ovAltAction=null;};
function helpHtml(){
 const card=(pic,cap,sub)=>'<figure><span class="hpPic" aria-hidden="true">'+pic+'</span><figcaption>'+cap+(sub?'<small>'+sub+'</small>':'')+'</figcaption></figure>';
 return '<div class="helpPics" role="list" aria-label="How to play, in pictures">'+
  card("👆🚶","Tap = walk","tap a room, guest or floor · press a person, monster or you = their info shows, only theirs")+
  card("🤏🔍","Pinch = zoom","drag to look around · ⛶ fit in Settings")+
  card("💻👹","Office computer","in the office, facing you vertical and upright — the office table is rotated back 30° at the exact angle you set it until the green screen is sort of facing you, and the computer sits flush back on the purple wall at the right end of the table\u2019s laid-down back, between the keys board and the filing cabinet — the brown square on the purple wall is deleted, only the table\u2019s back is laid down flat and lower, phone and guest ledger on the laid-down back, bell on the L piece mirrored to the opposite side from the computer board (out arm down the left), all turned with the table, and all the couches are removed for now to be replaced soon — press and hold it to drag it, the ⟳ ring shows it sitting flat · tap it, walk to the desk, screen opens · 🏨 Hell Motel · 🛎️ StayBooker (rooms + Customers) · ☀️ Light Face · 🏚️ Abandoned Motels (your ghost videos) · 🛒 Light Shop (food + 🤝 Hire, all the jobs) · 🕸️ Darknet: 👹 Face Off + 🌑🏦 Banking of the Dark Arts (all money + dark trades) · 📁 Storage · ⚙️ Settings · 💾 Save")+
  card("👩🎟️💵","Front lady","in the ticket booth by the front doors — rotated right once so the screen/glass window is sideways facing inside, pushed right back up onto the wall between the wall and the front glass, back flush on the wall, customer queues inside · takes tour money + tickets · tour = haunted rooms + dining only")+card("🏠🌙","Workers go home at night","no workers' bedroom — the working people leave and go home at night so there are not as many people about and hunting is easier: front lady home 10 PM–9 AM · ticket helpers home 10 PM–9 AM · cleaners home at 10 PM · Ella + shop people home 7 PM · cooks still guard the core")+card("🧊❄️","Walk-in freezer","basement level 1 · big glass-door display freezer cabinets · food kept separate in Room 0 · 🍖 flesh + 🩸 blood stored here for the cooks · chopped-up knocked-out people go in here")+card("🛋️☕","Lounge","underneath the freezer · workers chill here on their break — full sleep on the couch until back to work · coffee · TV · as the lounge gets bigger a table goes in the second part")+card("🏚️⬆️","Basement squares + moving","every basement room starts at 2 squares (temple+bedroom and security at 4) · every empty 2-square spot is a 🏚️ boarded-up empty space — pay to unlock it like the boarded rooms up top (tap it twice), then those squares are usable · upgrading the room itself expands it ONE square to the right, connected onto itself — expansion only goes one way, up to 4 squares maximum for any room, then a whole new room — and needs unlocked clearance on that side: move stuff or unlock a space first · hold any basement room and drag it to move it: 🟩 green slots show every place it can go on every level, 🟨 gold ⇄ rooms can swap with it — same size swaps straight over, a bigger room only swaps with a smaller one when clear squares beside it make the footprint match the bigger room · basement goes as many levels down as you can go up")+card("🛌","Poor bunk bedroom","separate from the normal guest rooms · cheap ($10 a square) and really bad: bare walls, creaky bunk beds, a bunch of people sleeping in the one room — 4 in one square, +1 bunk every expansion (5, 6, 7 at the 4-square maximum) · guests pay very little and nobody is happy, but a bunch of sleepers is a bunch of people to scare")+card("🏠🧱","Back walls","📐 the office room holds the angle design from the picture — white wall down the left, purple wall down the right, meeting in the far corner with the TV up in it, floor spreading out towards the camera like the camera is looking in at an angle · ALL the objects in ALL rooms are pushed onto the two back walls that meet each other, like the 3D room picture — beds, coffins, couches, tables, cages and counters sit along the back two side walls, sized to match, floor in front clear to walk · as a room expands outwards into a bigger square the items flow out with it across the room instead of bunching up in front")+
   card("🧱⬆️","Expanding rooms","no joining rooms together any more — every room is like this: upgrade the room itself and it expands ONE square, and that is how rooms get bigger · expansion only goes ONE WAY, to the right, connected onto the room itself, one square at a time · FOUR squares is the maximum of any room, then make a whole new room · a first room has to connect onto something (beside a built room, beside the elevator, or ground floor by the lobby) · starting rooms can be any size, 1–4 squares, when you build them")+card("🕯️🛏️","Sacrifice temple + your bedroom","down in the basement as ONE piece — altar, bed and core together · the whole piece can be moved · knife only works in the temple room when a person wakes there with you")+card("🛡️🛸","Security Room","in the basement past Room 0 · that is the name of it, not a computer room · your security drone (tentacle monster) is hidden in there working 24/7, tentacles on the controls, watching every camera screen day and night · hire and fire monsters to work in there too on their cards in the 🤝 Hire tab in 🛒 Light Shop (up to 3 at once), picked by how good each is at 👀 detecting people and 🎥 deleting footage — the best cover-up monster, who hides the monsters and publishes better than the others, has the 🖤 DARK card, the others 🤍 LIGHT cards, specialty and skills under each card · all the security specialties are done in this one basement room: detecting people, deleting footage, covering up, publishing, watching cameras, spotting police/security/hunters, cooling heat, cleaning out evidence")+card("🛋️☕📺","Workers' chill room","in the basement right next to the sleeping room · lounge chairs + coffee machine + TV where workers relax and chill when they are not working, instead of cluttering up the front office: ticket helpers after the last tour til 10 PM · cleaners on their daytime break")+card("🛋️🚶","Waiting area","only 3 walk-ins wait, on the couch (the three separate seats are gone) · tap one to book them in · 🎟️ ticket booth up in the corner by the front doors (OPEN sign + red table removed) — back facing outside, ticket window facing inside, front lady + helpers inside, customers queue inside · couches, clock, plant, OPEN sign and red table all removed — clear floor, ticket booth in the corner")+card("🏢🚪","Office gate","government, cops + supernatural people (police, security/inspectors, ghost hunters) all come to the office and wait — tap them to let them into the building or turn them away · ordinary guests are not gated · undercover ones sneak in pretending to be a normal person, only sometimes, never a motel full of them")+card("☀️🎟️👻","Day tour","haunted rooms open")+card("🌇💤🌙","Afternoon → bed → night","sunset · guests go to sleep · then the hunt")+
  card("🌙🔒👹","Night hunt","doors open, creatures out")+
   card("🌫️🌑💨","Completely Hidden","🌑 dark/shady HIDING SPOTS are all through the whole motel — every room, by the stairs and elevator, lobby, basement and roof — for people AND hunters: stand still in one and you are hidden · small/medium hunters + people fully covered by 🌫️ fog, 🌑 darkness, 💨 smoke or a dark hiding spot are hidden from people, monsters and 📹 cameras (camera only senses movement) · found by 👂 sound, 🏃 fast movement or 🔦 light · 🌑 darkness alone does NOT hide anyone from 🧛 vampires or 👻 ghosts — fog/smoke still does · 🤖 robots see through all of it, dark spots too · you still see your own hunters, faded · by day every hunter roams its WHOLE expanded room side to side, pausing in its dark spots — never stuck in one square") +
   card("🔊","Sound through walls","sound travels through walls by LOUDNESS · quiet noises (a doll twitching, a ghost whisper, a vampire hiss) die in their own room and wake nobody · loud ones (banshee wail, door being smashed, cage trap, a kill) punch through wall after wall — each wall, distance and floor muffles it · loud enough WAKES sleepers next door, a bit less just stirs them (3 stirs = awake), awake people hearing it through a wall get scared") +
   card("🌫️🫣📱","Stealth hunts — hidden kills","preparation (when every guest is in bed): one vent already has a room FULL of fog before the hunt starts and the fog stays until all the hunts finish, hunting the people/guests in it · the vent always looks for where the most hunting of the guests is and goes and finds that next room · hunters will not kill in front of a witness — they wait, scare, or strike from fog/dark (hidden kill = far less heat) · anyone who sees a kill or a body 📱 calls the cops — attack them to stop the call · people can hide still in other fog/dark/smoke — the vent fog is the hunters' own fog and never hides a guest from them") +
  card("🌬️🕷️🪆","Small hunters use the vents — FAST","🕷️ spiders + 🪆 dolls are the small hunters: empty-handed they climb into the nearest vent grille, through the ducts and out of the vent nearest where they are going — another floor or far across the same floor — instead of waiting for the 🛗 elevator or crawling/walking the whole way · a spider carrying a 🕸️ cocoon/body is too loaded for the vents and carries it the normal way · big hunters do not fit: 👹 brute, 🧛 vampire body and 👻 ghosts use their own ways") +
  card("👻🌀🪑","Ghost flies in circles","🪟🪵 ghost room windows boarded up with wood over the holes so no rain gets in · 🌙 at night all the ghosts fly ABOVE the fog · ☀️ by day, when a person goes into the room, they randomly start throwing little objects at them to scare them · picks up candles, chairs, spoons and knives in his hand and throws them at people · 💥 the object does physical damage depending on its size and toughness — 🪑 chair (size 5, toughness 4) 5 HP · 🔪 knife 4 HP · 📕 book 3 HP · 🕯️ candle, 🥄 spoon, 🍽️ plate 2 HP · ☕ teacup 1 HP, and fragile things shatter · ghosts themselves never kill (objects hurt down to 1 HP, faint or run) · 👻💜 normally a translucent purple outline ONLY YOU can see — no human can — when it uses its power the purple outline gets a little brighter, and when it reveals itself to an awake human it goes FULL SOLID so they can see it, then fades back to hidden · ✋💜 no candle in their hands — the hand holding an object (or slamming a door shut) glows a little purple, and the object/door gets little purple flakes on it while the power is on it")+card("🪑💥🧑","Throw objects — every room","all rooms line up with the ghost room: 7 objects ready in every room, each with its own ❤️ Health · 💥 Damage · 🛡️ Toughness · 🌙 every hunter throws them at people and every person throws them back (all guests are people) · 💪 Strength is the people's name for 🛡️ Toughness — same thing, soaked first, then ❤️ Health · broken objects restock at dawn + nightfall · full list in ⚙️ Settings › 📋 Game Info")+
  card("💬🤍🖤","Speech bubbles","when a person talks to themselves, gets scared or says anything, a little bubble pops up above their head · 🤍 white at night · 🖤 black by day")+card("🧛🦇🌀","Vampire","bat flies out by day, hypnotises, 👁️🦇 eyes go the same glowing red as its bat\u2019s when using its powers and on the hunt, 🧛🩸 conversion bite (special move, vampires only) · no two vampires link onto the same person · 👻 vampire cannot touch a ghost's target until 💫 unconscious or 🏃 running for the exit, then it intercepts · 🌙 helps carry bodies · 🌅 back in coffin before sunrise")+
  card("🪆🚶🌬️","One doll per doll room","dolls do not help — no cleaning, no food · by day: doll room, follows a hanging-around tour child who saw the dolls, afternoon bed · at night: sits on that child's bed or waits in the doll room · eats one soul a night · 🤍🩷 white + pink striped walls")+
  card("🔪🕯️👀","Room 0 knife — only there","person wakes in Room 0 + you are in there → tap them to stab")+
  card("🧹🩸💥","Clean hunt mess","tap mess = you clean · 🧛 vampire drinks/transports blood after hunt · 🪆 dolls leave doll room for other mess, then return · left = heat + fear")+
  card("🏚️✋🏠","Place your rooms","double-tap a boarded spot · pick yours · press and hold an empty part of a room to move the room around")+
  card("✋🛋️","Move any item","press and hold ANY item in ANY room — bed, coffin, couch, table, computer, keys board, ticket booth, dining table, freezer cabinet, altar, anything that can move — in the office room every piece of furniture and every item (desk, radio table, computer, phone, ledger, bell, keys board, filing cabinet, ticket booth, TV, signs, lamps, mirror, pictures, rugs, luggage, cleaning cart, CCTV camera) runs on the same 3D grid plan as the customize rotation build and the green walking grid, one 0.1 × 0.1 grid for everything in the office — no toolbox pops up over it, so you can see what you are moving: first drag it where you want it and let go to put it down on its new hidden squares, saved where you left it, THEN, when you let go, TOUCH THE ITEM ITSELF AND DRAG your finger on/around it to rotate and spin it any direction depending where you drag it to — drag left/right to spin it right around sideways, up/down to pitch it, round it to roll it like a cartwheel, full 360° every way. Only the little shrink arrows show round it — 🔴 ▲ ▼ RED arrows up/down shrink it and unshrink it top-to-bottom (drag in to shrink, out to unshrink/expand), 🟡 ▶ ◀ both YELLOW arrows along its bottom edge do the width (drag in to shrink the width in, out to expand the width), 🔵 ↗ ↙ BLUE diagonal arrows do the DEPTH front-to-back — 🧊 every piece of furniture and every grabbable physical item you can move, anything in any room, is a physical 3D thing now with WIDTH, DEPTH and HEIGHT in metres on the same 0.1 grid plan, redrawn as a solid 3D object — its 2D imagery copied onto the front face, with a lit top face, shaded side face, back rim, bevelled edges and floor footprint built out behind it in the object's own colours (box furniture, soft beds and couches, round bells and buckets, flat slabs for pictures, signs, TVs and rugs), its footprint on the tiles is width × depth tiles, and all that depth, width and height is in the main game file in one physical registry (HM_PHYSICAL / HM_3D) so everything in the game can access it — and a CIRCLE connects all the main rotating points (🟢 green spin points left/right, 🔴 red points top/bottom) so you can see where you are rotating, with a gold direction arrow following your finger so you know which direction you are going, and 🔴 a little red ball sits on the wheel and moves round it to wherever you point, so the ball on the wheel shows the direction you are pointing and moving it — it stays where you last pointed when you let go; the other rings and axes stay BEHIND THE SCREEN where nobody can see them, nothing small to miss (the checker tiles fill the whole entire room and run past every wall, so objects go right up against — or right through — the wall) (the black buttons underneath are hidden in the background now — touch-drag the item to rotate it, and press the big red ✕ EXIT button above the circle, where the black bar used to be, to get out of this mode; to move it again press EXIT then press and hold it) · office, waiting area, dining hall and every basement room too · a quick tap still uses the item (tap the computer to open it) · walls, windows, doors and vents are part of the building and stay put · 📐 a dashed 0.5 m flow outline sits round it (green good flow · amber a bit tight · red tight), and it snaps to a 0.5 m gap or lined-up edges for a better flow of design")+
  card("🎮👥👹","Main-character stuff for everybody","the whole game is up to the office room standard and the office room itself is not changed — and every monster and every person has the main character stuff: everything you can do with your character you can do to everybody else. TAP any guest, monster, doll, cook, Tall Servant, butler, front lady, hired staff, Ella and the shopkeepers, camera officers or the elevator man to take control of them — green squares under their feet — then TAP a spot and they walk there on the straight green grid with the green path line, right across the whole floor in depth, stairs and elevator too, getting smaller to the back wall and bigger to the front (auto-height). Tap another person or monster to switch, tap yourself to take back control. PRESS AND HOLD any of them to pick them up and drag them on the little 0.1 squares, let go for the rotation wheel: touch-drag to spin, pitch and roll them right round full 360° every way, the little red ball on the wheel shows the direction, 🟡 yellow arrows do the width, 🔴 red arrows the height, 🔵 blue arrows the depth — press ✕ EXIT or outside the circle to close. Their turn and size are saved. Staff you send away from their post walk back after a bit so their jobs keep working")+
  card("🌀👥👹🛋️","Complete 4D dimensions","every person, monster and object is 4D — X across · Y up · Z depth · W ana–kata, the fourth dimension · width × depth × height × ana in metres, hypervolume, 16 corners, 32 edges, all six rotation planes · the floating blue squares and the purple 3D/4D boxes hidden in the background so you do not see them and cannot accidentally use them · full numbers in 📋 Game Info")+
  card("📐🏨","Real sizes + flow","estimated proportional floor plan, not an architectural blueprint: room ≈6.0 m (20 ft) along the back/reception wall × 5.5 m (18 ft) along the glass-door wall · ceiling ≈3.0–3.2 m (10–10.5 ft) for the clocks/signage over the desk · sofas ×2 ≈1.6×0.8 m each · coffee table ≈1.2×0.7 m, about 0.5 m from each sofa · area rug ≈3.5×2.5 m anchored under the seating, extending toward the reception desk · reception desk ≈2.6 m long × 0.7 m deep × 1.1 m high, with a 1.0–1.2 m walkway behind it for staff/chair space · double glass doors ≈1.8–2.0 m wide total · elevator door ≈1.0 m wide, about 1.2 m from the front-right corner · press and hold your stuff to move it — sizes, gaps and the 0.5 m flow snap use these measurements")+
  card("👆▭","Room controls — every room","press once = your character goes there · double-tap = the room inventory pops up (change it, edit it, pay to upgrade one square) · press and hold an item = move that item · press and hold an empty part = move the room")+
  card("🔀▭▭","Move rooms","🏚️ blank blocks have nothing in them — drag any size room into blank blocks (enough in a row) and its old spot is left blank · rooms with something in them swap same size only, lines matching up · single↔single · double↔double · triple↔triple · four↔four")+
  card("🧱⬆️","Expand rooms","no joining rooms together — upgrade the room itself and it expands ONE square to the right, connected onto itself, one way only, up to 4 squares maximum then a whole new room · a first room must connect onto something (built room, elevator, or ground-floor lobby) · starting rooms any size 1–4 squares · double-tap a room › Building › Expand · bedrooms 2–3 = queen bed + lounge, 4 = 👑 King of Rome · expanded bedrooms sleep a party: 2 = 1–2 people, 3 = 2–3, 4 = 3–4 · kitchens 2 = long, 3 = island + fridge, 4 = grand chef · 👨‍🍳 cooks add up")+card("👨‍🍳🍳🌙","Kitchen chefs","1 chef per kitchen square — expanded kitchen = chefs together · 🍳 today's kitchen: induction hob + oven, microwave, kettle, toaster, no big cauldron · 🍽️ black menu board shows the FOOD OF THE DAY everyone eats at each cook-up · left chef cooks at the hob, right chef 🔪 chops the food up · ☀️ chefs cook breakfast/lunch/dinner and the 🕴️ tall servant carries the trays to the dining room tables, guests eat there · 🚶🐺 in between, when not working, chefs walk off and patrol randomly EVERYWHERE — every skinwalker has access everywhere, so they can take the 🛗 elevator or the 🪜 stairs to any floor, basement to rooftop — close enough to hear a hunter in a room, a patrolling chef walks up and locks that door to help · 🐺✋🩸 at night or in certain situations (running away, calling the cops, going for the core) a skinwalker can GRAB and HOLD someone and scratch with blade-like fingertips — far = LIGHT scratch 5, really close = DEEP scratch 10, clothes first (👕 t-shirt: 10 Health + 5 Toughness, toughness chewed first) — every scratch stacks BLEEDING up to ×5: 1 damage every 5 seconds per stack, blood trailing everywhere · 🚫 no guests in the kitchen by day · 🕘 kitchen open 7 AM–9 PM · at 9 PM it closes, so the kitchen Slendermans go straight up and guard the 🫀 core all night, can't leave it until the kitchen opens again at 7 AM")+card("✨🪜","Both staircases — everyone","EVERYONE has full access to BOTH the front and back staircase · both have a flight on every floor all the way up, no gaps · back also main ↔ floor 2, front starts at floor 2 (lobby downstairs) · you, guests, monsters and staff take whichever staircase is nearer · 🪆🕷️ doll room ↔ spider room either side · tap a staircase to climb that side")+card("🛗🕴️🔢","Elevator Slenderman","stands in the main elevator and controls it up and down · the side door faces sit flush with the gold line at each side of the shaft and you only see the door face when people are coming in and out at that floor — the rest of the time it is plain wall and the gold line · big floor number on the doors · he tells you which floor it is on when it gets there · 🔑🚪 only after everyone's gone to bed: just before dark tonight's RANDOM doors are chosen (🎲 50/50 each empty guest room, occupied guest rooms excepted and left unlocked), he steps out and goes TOP floor → BOTTOM → back to TOP, floor by floor locking those doors himself, then back to his elevator — and that is when hunters set up their traps too")+card("📹🚪🔒","Camera seals the door","on the hunt, when an attack happens in a room with a LIVE security camera — hunter attacking a person, or a person attacking a hunter — the camera SLAMS that room's door shut and locks it · no one can get in or out unless they BREAK THE DOOR DOWN (🛡️ toughness first, then ❤️ HP · 👹 hits 3–5 · ✋ hands 🎲 0–5) · police/security/hunters break in to help, fleeing guests break out · 👻 ghosts + 🕷️🪆 vent hunters slip through · a broken door cannot seal until repaired/upgraded")+card("👑👸","Hunt rooms — King & Queen","a SINGLE hunt room rolls 🎲 50/50 👑 King or 👸 Queen · JOIN two hunt rooms = exactly 1 King + 1 Queen in that room · 3rd expanded room = +1 normal hunter · 4th = +1 more (four spider rooms = King + Queen + 2 spiders) · ❤️ normal hunter Health = a THIRD of the King and Queen's health put together · ⚠️ ONLY their weakness can damage a hunter — normal hits bounce off · weakness hits slowly do 1 damage, 🛡️ toughness first then ❤️ health · knowledge must leak out first · 🎲 ALL chance = 100-sided die (d100): 50/50 is roll 1–50, 65% is 1–65, 1-in-100 is roll 1 · 🪵 any wooden object (chair, side table, book, frame, toy block, drumstick, rolling pin — not just a stake) thrown at a vampire: 1-in-100 straight through the heart, down 60s")+card("🔥🏃","Fire escape — optional","tap / drag it where you want · or remove it")+
  card("☠️👹🧛","Killers","kill past their fear number · hits chip HP")+card("🐱🐶🐻🤖🎤","CRISSCROSS — the band","🐱 cat sings · 🐶 dog lead guitar · 🐻 bear drums · stage between the windows, show 12–1 PM · 🎂 birthday party 9 AM–4 PM, robots look after the kids, cake after the show · 🤖 robots see in darkness and through fog/smoke/gas/fire")+card("🌙❤️🪵","Lv1 guests · 15 HP","doors: 🪵 wood 10 HP/5 tough · 🩶 steel 20/10 · 🔩 metal 30/15 · ⚪ silver 40/20 · 🟡 gold 50/25 — toughness chewed first, then HP · upgrade rooms to Lv2+ before their door, $25 a step, in order · ✋ Basic Hand: hand hits roll 🎲 0-5 (animals/beasts do not count)")+
  card("👹🧺⚰️","Hunters gather bodies","every physical hunter (🤖🧛🕷️) gathers dead + knocked-out guests and takes them down · 👻 ghosts fear-only, 🪆 dolls never carry · you can still tap a body and carry it yourself 🕯️❄️🔪⬇️")+
  card("☠️🎒💵","Loot dead bodies","tap a body — take ALL their stuff (money, phone, items), then pick it up")+
  card("❄️🔪🧊","Dead → morgue · knocked out → chopping board → freezer","hunters gather them down · dead out of the morgue: fear bar −1 point every 5 seconds, faster the longer unfrozen — frozen in the morgue it stops, keeping maximum fear · knocked out: chopped on the board, then into the freezer 🥩 steak left half · 🩸 blood right half")+
  card("🕯️🏙️🧊","Basement temple altar → deep freeze","the sacrificing altar/shrine is ALWAYS on top of the building and moves up when new floors are added · carry bodies up there · remains go down to the 🧊 deep freeze / esky in the Room 0 basement storage · cooks take 🩸 blood / 🍖 flesh out and cook monster meals")+
  card("🛍️📦👕","Shop + storage rooms","📦 storage holds looted clothes/items · 🛍️ shop resells them 7 AM–7 PM, Ella + assistants go home at close, back at 7 AM · clothes, 3 conveyor racks (top + bottom rows moving), bookshelf and everything else pushed flat to the BACK WALL · shopkeeper in the MIDDLE with her counter in front of her — ONE shopkeeper for EACH square, so 4 expanded squares = 4 shopkeepers · 🪟 windows centred in the middle of each gap between the shopkeepers, never behind their heads · expanded rooms hold/sell more")+
  card("🧹✨","Deep clean + fabric clean","⚙️ Settings › 🧹 Deep clean clears stuck effects, cached pictures and excess data, then scrubs hunt mess · rooms, guests, creatures, money and saves untouched · the game also tidies itself if frames start failing")+
  card("🪤🌙👻","Preparation — when everyone is in bed","No clock time: when every guest has gone to bed is preparation time: the 👻 ghost and every hunter with traps goes back to its OWN room and sets them all up ready · ⏸️ NO trap timer starts until the hunt doors open, so close-up wastes nothing · 🖼️ portrait +16 fear, ready again 18s · 🌬️ vent +10 fear floor-wide, 24s · ⛓️ cage holds 8s (11s trap room), re-arms 22s after they get free · 🕸️ spider door-web lasts until torn down, next one 25s after it comes down · 👻 ghosts move EVERYWHERE at night, basement to rooftop")+
  card("💵🏚️","Sell your rooms","double-tap a room › 💵 Sell, or 💻 computer › 💵 Sell · price = value + levels + trap/decor/cameras back · tap Sell, tap again to confirm · the spot boards up, your monster stays yours")+
  card("👻😱🧛🩸🍖","Creature diets","ghosts/spirits eat 😱 fear · vampires drink 🩸 blood · the brute eats 🍖 meat · cooks cook and carry monster trays out at night, the Tall Servant serves guests, each doll eats one soul a night")+
  card("🛏️⏩📺","Office couch + TV","the TV sits up in the far corner where the purple wall and the white wall meet, slid along the purple wall towards the white wall · lie down, watch TV = time speeds up · press the TV = 📹 💻 ☀️ come up in it · when you're NOT on the TV, ALL your 📹 camera feeds play through it — and the 👹 black demon we made randomly appears in them for 1 second, with the 🔴 red background filling the whole TV like his painting")+card("🕕🌅🕙","Motel hours","⏸ time stops 6 AM + 10 PM until you press ▶ · leftover guests move · no new customers until 9 AM · hunt starts at 10 PM but not everybody is asleep — bedtimes random, kids sooner, adults later, everyone asleep by 1:50 AM · VACANCY shut even if free · fewer people at night")+card("💡🕕","Lights automatic","6 AM on · 6 PM off · no switch, time never stops")+
  card("🛏️🫀💤","Your actual bed + core","up top by the shrine · 🫀 core over your bed — lay down and it asks Do you want to skip to the next day? ✅ Yes / ❌ No · drawn guests force your door, ALL creatures + Slender defend it")+
  card("✨🔑🛗","Gold + red elevator","fancy like the stairs · day: everyone · night: you + monsters")+
  card("🕴️🍽️🕴️","Butler = Tall Servant outfit","the guy that serves the food gave the butler the same outfit — they both look the same · greets about the weather · stops one guest a day")+
  card("🌙🚪🙈","Night escort","customer with a room comes in at night = butler escorts them to their room, diverting them from the dead people (other lift · wait · shield past) · walk up to escort them yourself — stand between them and a body")+
  card("🌟🧑🎒","Traits + talents","every person: 2 traits + ✋ Basic Hand + talent 1–100 (abilities at 25/45/65/85, learned by doing) · 🧠 intelligence = less ghost fear, more physical fear · 💪 strength = less physical fear, more ghost fear · see them in 🧳 Customers + 🤝 Hire")+
  card("🔒🍽️🕴️","Unlock the dining room","tap the locked hall · "+fmt$(DINING_UNLOCK_COST)+
  card("🕴️🌑📻","Slendermen — shadow teleport + radio","EVERY Slenderman (chefs, Tall Servant, butler, Elevator Slenderman) can teleport through the shadows to the 🌑 dark spot in ANY room — even under beds · camera officer informs the radio host, the host radios everyone with a radio (room, how many people, how vast) · no radio shown on a Slenderman, they hear it through the shadows and go help, then step back to their jobs")+card("🕴️🍽️🫀","Slender guard — hunt only","🌙 guards the dining room, no guest enters on their own · guest drawn to your core = Slender goes up, holds the bedroom door + blocks the core · core safe = back to dining")+
  " · slender tall servant serves by day · 🌙 hunt only: dining guard, no guest enters · drawn to core = he goes protect the core")+
  card("📹👀💰","Cameras","small round corner cameras, 45° tilt, 180° view · single room 1 cam · 2–3 expanded 2 cams · 4 expanded 3 cams · 🛡️ Security = all feeds live in one box, tap a cam to look through it · 📍 Camera rooms = where they are + install/upgrade · 👻🌐 Ghost Net records anomalies by itself — review at shift start/end, post the ghost video · 📹🚪🔒 a LIVE camera slams + locks its room door when an attack happens in there on the hunt")+
  card("🏗️🏙️⭐","Build floors","up to 100 rooms · ⭐ every 10 fear levels = a FREE floor of boarded rooms on top")+
  card("🌸☀️🍂❄️","Four seasons","🌸 Spring → ☀️ Summer → 🍂 Autumn → ❄️ Winter, 7 days each = a 28-day year · petals, big sun, falling leaves, snow · weather, temperature, guests and tour prices change with the season · from Year 2 ONE 🌍 global event a year in a random 1-in-4 season, tied to that season (🏜️ drought in summer, 🥶 long winter in winter) · Year 1 is setup year: pick Year 2\u2019s event in ⚙️ Settings → Seasons, and tap a season there to jump to it · harsher seasons = fewer customers (summer most, winter fewest) · while a global event runs NO ONE comes until it ends · 📺 TV news warns you 12 days before so you can prepare · 📻 radio table opposite the office table, the office table turned 180 degrees in the office room — just a table with a mic and a laptop on it, a little chair, and a soundboard next to them (click the laptop on it, like your office computer — turn on radio, turn it off, broadcast, don't broadcast; the soundboard has no on/off): news, music in between, late night talk show — hire a normal person or a monster to host it in 🤝 Hire — a normal host leaks escapes on air, a monster host buries them · 👀 every person sees in a 65° cone in front of them, nothing behind them · 🤫 hunters hunt as stealthily as their type allows (dolls/spiders/ghosts slip people away unnoticed, brutes/robots are loud) so nobody notices people disappearing · 📱 phones: woken guests grab phone torch+camera (50 degree cone) - loudness decides wake speed/fear (really loud = 60-70% jump straight up at 60-70% fear) - footage uploads on free Wi-Fi after 75s, ONLY the 🛡️ Security Room guard at his camera computer can delete it - buy 📵 signal jammer in Market to jam phones longer (+45s/level) and 👂 listening devices to hear people talk + alert the guard straight away")+
  card("🕐🌦️😱★🚔","Top bar","one red bar end to end · 📅 day + time + weather + season on the left · scrolling ticker in the middle with 💬 what people are saying, 💵 money, 😱 fear, ⭐ rating, ⚖️ balance, 🚔 radar, 🫀 core and everything else · 🌙/▶ start, 🗺️ map, ⏸ pause and speed on the right · tap the ticker for full 📋 Game Info")+
  card("💛⚖️🚔","Loyalty, teams & Wanted 100","people gain 💛 Loyalty by being looked after (happy-scared nights, staying, coming back, let in promptly) · loyal people leak less, devoted tell nobody + won't call cops, Loyalty pulls 🚔 Wanted down by the full 100 to 0 · civilians / 🏢 official / 🕵️ undercover each capped — never full of one side until near the end, full side only at 100 · 🚫 Wanted 80+ no civilian people come, only teams · ⚔️ Wanted 100 with low information = they attack, you fight back (tap attacker), game does NOT end — full knowledge of your motel, completely, before the final attack can end it")+
  card("❤️🛡️","Your Health + Toughness","you always have HALF the health of the base (core) · base gets health = you get health · 🛡️ Toughness = your Health minus 5%, goes up with the base, chewed through before your Health when attackers hit you")+
  card("⚖️👹🧳","Monsters ⇄ guests","⚖️ Underfed / Balanced / Overhunted · about 1 monster per 3–4 occupied rooms · keep fear 25–50 happy-scared · over-hunting = empty rooms, bad reviews, raids · under-hunting = hungry monsters, union go-slow · terrified guests lock doors")+card("🕸️👹💬","Darknet — Face Off","the three old sites are combined into one 🕸️ Darknet on top · 👹 Face Off is the monster social media, like Facebook for monsters — EVERY chat, post and hangout goes there: your monsters' phones, the demons talking, vampires/werewolves/every monster type scrolling (tap a type to scroll just them) · its 👹 DEMON CHART graph is demon stuff only — 😱 how much fear they put in humans, 🩸 torture and torment, 👹 demons and monsters, nothing all-good for the humans · little 📱 phone bubbles pop up over monsters in the motel showing Face Off or Market")+
  card("🌑🛒","Darknet — Market","buy creatures, rooms, upgrades, cameras and core mending · 🌑🏦 Banking of the Dark Arts next to it = all money, wages, charts and dark trades (soul jars, blood, bottled fear, freezer deliveries, bribes, fencing loot) · prices move daily, shady trades raise 🔥 heat")+
  card("📊⭐👥🌑🛡️","Your chart","on the office computer, where the small tags and little bubbles used to be · ⭐ Ratings (motel stars + fear level) · 📤 Output (cash, essence, souls, blood, deep freeze, looted items, core, guests) · 👥 Followers (Ghost Net + live viewers) · 🌑 Dark web (Ghost Net videos, captures and purses) · 🛡️ Security (the police, heat, security/police in the motel, cameras spotted)")+
  card("★🛎️😱😊","Five-star rating","STARTS AT 0 STARS · earned from 🛎️ quality service + 😱 how good the fear is + 😊 how happy the people are, happy counting a little more (x1.2) · ★ in the top bar · breakdown in your chart on the computer · higher stars = guests pay more")+
  card("☠️🤫","King & Queen only — daytime kill + 2 hiding places","ONLY the 👑 King and 👸 Queen from each hunter room can kill during the day — normal hunters cannot kill by day at all (they can hurt someone down to 1 HP, no further). If there is only ONE person alone in the hunter room and nobody can see, the King/Queen tries it quick, striking from the room's 🌑 dark spots (📹 camera chance cut to a quarter from the dark). Every species hides the person in its own style so people can't see, and there are exactly TWO places per hunter room — ⚰️ 2 spare coffins in the vampire room (bite knocks her out, then into the coffin, lid closed) · 🕸️ 2 silk cocoons for spiders · 🤖 2 spare animatronic suit cases for robots · 🖼️ 2 haunted picture frames for the Altar Guy · 😱 2 soundproof wailing closets for the banshee · 🪆 2 giant doll boxes for dolls. Two just in case, because it can't go higher than TWO people knowing you are a monster: both full = the next person is let go. One at a time, never with more people watching; escape = word leaks and public knowledge rises. 👻 Ghosts/dolls still NEVER kill — their King/Queen knocks the person out and hides them, and they burst out terrified when the hunt starts. Hidden bodies come out at hunt start to loot and carry to the altar.")+
  card("🕸️🧪","Spider solo ambush — King/Queen only","Only the 👑 King/👸 Queen spider can do this by day: if there is only ONE person in the spider room and nobody can see, the King/Queen shoots a web down from the dark roof, wraps that person up and injects its venom — asleep in one of the room's TWO silk cocoons hanging in the middle of the spider room, fear climbing in the nightmare; both cocoons full (2/2) and the next person is let go, never more than two knowing. By day ALL the spiders hide up on the roof in the dark — not completely dark, just dim enough — roaming the whole expanded room side to side, every spider except the one in the vent. If someone comes where they can see before the injection, the spider lets go and hides back on the roof · 📹🛡️ cameras: the security guy gets a chance to SEE the grab — 1 live camera = 3 in 4 (75%), 2 cameras = 90%, 3 cameras = 98%, each extra camera adding a bigger number because he looks at ALL the cameras · if he sees it: alarm, spider lets go, heat rises")+
  card("🕷️☀️","Spiders hide on the roof by day","during the day ALL the spiders go up onto the roof (ceiling) of the spider room and hide there, roaming the WHOLE expanded room side to side between its 🌑 dark spots — every spider except the one in the vent, whose red eyes stay in the guest-room vents · the spider room is kept dark by day, not completely dark, just dim enough (darkest up at the ceiling) to hide the spiders, so mostly you see their eyes · 🌑 dark/shady hiding spots are all through the whole motel for people and hunters, and every hunter roams its whole room by day")+
  card("☀️✋","Daytime touch","by day in the motel, when one of your creatures touches/brushed past a person, that person\u2019s fear goes UP by 5% for 10 seconds, then the 5% fades back off · each creature can touch again after a 5 second cooldown · daytime fear still caps at 45")+
  card("😱😊","Fear + terror bar","ONE combined bar — FEAR bottom · TERRIFIED top · 25-50 happy-scared sweet spot: laugh, film, pay more, happy x1.2 · indirect scares plateau at 50, daytime caps 45 · 65-100 TERRIFIED only from close danger (in their face / grab / HP loss / trapped / seeing a body), calms fast when safe · ticks 50/57/65")+
  card("💬👂","Chatter ticker","in the one top bar, scrolling end to end — who's talking, where, plus all the motel stats · tap it for full 📋 Game Info")+
  card(jaySprHtml("caretaker",52)+jaySprHtml("guest-influencer",52)+jaySprHtml("monster-vampire-bellhop",52),
   "🎨 Jay's assets are in the game",
   "✨ Jay v6 compact is in: smooth high-quality 3D characters, animated walking — you, guests, monsters, bosses, emotes + icons, rooms/props from Hybrid v3.0, compact phone-size pack · Graphics toggle Jay v6 compact / Hybrid v3 / Classic in ⚙️ Settings, auto-falls back if it runs slow · guests + hired staff wear Jay's cast · emote bubbles · neon VACANCY · Face Off + Light Face avatars · labelled in ⚙️ Settings › 🎨 Jay's assets · Ella, cooks, Tall Servant, butler and front lady keep their own art")+
  card("💾✅","Autosaves","silent · delete old, write new · only your slot")+
  "</div>";}
let enteredGame=false;
let menuView="main",menuOrigin="main",slotsOrigin="main",gmConfirmCb=null,ngSlotSel=activeSlot,ngDifficultySel="normal";
function qualityDpr(){const d=window.devicePixelRatio||1;
 const base=SETTINGS.quality==="fast"?Math.min(d,1.3):SETTINGS.quality==="hd"?Math.min(d,2.25):Math.min(d,1.85);
 let out=base*perfScale;
 const cssPx=Math.max(1,(window.innerWidth||360)*(window.innerHeight||640));
 const budget=SETTINGS.quality==="hd"?1600000:SETTINGS.quality==="fast"?500000:800000;
 if(cssPx*out*out>budget)out=Math.sqrt(budget/cssPx);
 /* POKEMON RUBY/GOLD pixels: Ruby ran 240px wide, Gold 160px.
    Cap the drawing buffer to a chunky tile-screen width and let
    CSS upscale it nearest-neighbour (image-rendering:pixelated),
    so every sprite, room and monster is made of big square
    pixels like theirs — and the phone draws far fewer pixels.
    HD quality keeps finer pixels if Corey wants them sharper. */
 const cssW=Math.max(1,window.innerWidth||360);
 const targetW=SETTINGS.quality==="hd"?(cssW<=520?460:720)
   :SETTINGS.quality==="fast"?(cssW<=520?260:400)
   :(cssW<=520?380:480);
 out=Math.min(out,targetW/cssW);
 return Math.max(.22,out);}
function fmtClock(c){if(typeof c!=="number")return "";let h=Math.floor(c)%24;const m=Math.floor((c%1)*60);
 const ap=h>=12?"PM":"AM";let hh=h%12;if(hh===0)hh=12;return hh+":"+(m<10?"0":"")+m+" "+ap;}
function slotSummary(n){const best=bestSlotRecord(n),raw=best?best.raw:null;if(!raw)return null;
 try{const d=JSON.parse(raw);if(!d||d.v!==1)return{corrupt:true};
  const savedAt=best.savedAt;
  return{night:d.night||1,phase:d.phase||"build",clock:d.clock,cash:d.cash||0,kills:d.kills||0,
   guests:Array.isArray(d.guests)?d.guests.filter(g=>g.state!=="dead"&&g.state!=="gone").length:0,
   core:Math.ceil(d.coreHP!=null?d.coreHP:100),over:!!d.over,savedAt};}catch(e){return{corrupt:true};}}
function summaryTxt(sum){if(!sum)return "Empty slot — no motel saved here yet.";
 if(sum.corrupt)return "⚠️ This slot's save looks damaged. Delete it to use the slot again.";
 const ph=sum.over?"💀 Your core has fallen":sum.phase==="night"?"🌙 Night hunt":"☀️ Daytime";
 return "Day "+sum.night+" · "+fmtClock(sum.clock)+" · "+ph+"<br>💵 "+fmt$(sum.cash)+
  " · 🧳 "+sum.guests+" guests · ☠️ "+sum.kills+" taken · 🫀 core "+sum.core+
  (sum.savedAt?"<br><span style='color:var(--mut)'>Saved "+new Date(sum.savedAt).toLocaleString()+"</span>":"");}
function gmMsg(t){$("gmMsg").textContent=t||"";}
function gmStatusLine(){$("gmStatus").textContent="💾 Slot "+activeSlot+" · Day "+S.night+" · "+
 clockTxt()+" · "+fmt$(S.cash)+" · "+(S.over?"💀 Your core has fallen":S.phase==="night"?"🌙 Night hunt":"☀️ Daytime")+
 " · "+savedTxt().replace("💾 ","");}
function showView(v){menuView=v;gmConfirmCb=null;$("gmConfirm").hidden=true;gmMsg("");syncPauseSound();
 ["gmMain","gmNew","gmSlots","gmPause","gmSettings","gmGameInfo"].forEach(id=>$(id).hidden=true);
 $({main:"gmMain",new:"gmNew",slots:"gmSlots",pause:"gmPause",settings:"gmSettings",gameinfo:"gmGameInfo"}[v]).hidden=false;
 gmStatusLine();const sh=document.querySelector(".gmSheet");if(sh)sh.scrollTop=0;}
function openMenu(v){$("gameMenu").hidden=false;paused=true;syncPauseBtn();showView(v);}
function closeMenu(resume){$("gameMenu").hidden=true;
 if(resume){exitStartupToGame();paused=false;}syncPauseBtn();}
function syncPauseBtn(){const b=$("btnPause");if(b)b.textContent=paused?"▶":"⏸";}
function syncPauseSound(){const b=$("gmPauseSoundLab");if(b)b.textContent=soundOn?"🔊 Sound on":"🔇 Sound off";}
function refreshMain(){const sum=slotSummary(activeSlot),btn=$("gmContinue"),sub=$("gmContinueSub");
 if(S.over){btn.disabled=true;sub.textContent="💀 Your core has fallen in Slot "+activeSlot+" — start a New Game";}
 else if(sum&&!sum.corrupt){btn.disabled=false;
  sub.textContent="Slot "+activeSlot+" · Day "+sum.night+" · "+fmtClock(sum.clock)+" · "+fmt$(sum.cash);}
 else{btn.disabled=false;sub.textContent="Open the office — Day 1, Slot "+activeSlot;}}
function openPauseMenu(){if(bootMode==="startup")return;if(pcOpen)closeComputer();if(!$("gameMenu").hidden)return;openMenu("pause");}
function gmConfirm(text,yesLabel,cb){$("gmConfirmText").innerHTML=text;
 $("gmConfirmYes").textContent=yesLabel;gmConfirmCb=cb;$("gmConfirm").hidden=false;
 $("gmConfirm").scrollIntoView({behavior:"smooth",block:"nearest"});}
$("gmConfirmYes").onclick=()=>{const cb=gmConfirmCb;gmConfirmCb=null;$("gmConfirm").hidden=true;if(cb)cb();};
$("gmConfirmNo").onclick=()=>{gmConfirmCb=null;$("gmConfirm").hidden=true;gmMsg("Cancelled — nothing changed.");};
function refreshAll(){updateHUD();renderDrawer();renderSel();renderRoomMenu();
gmStatusLine();}
function loadSlotData(n){const raw=slotRaw(n);if(!raw)return false;
 if(!applySaveRaw(raw))return false;
 activeSlot=n;persistActiveSlot();
 pcSite="desktop";swapFromId=null;roomMenuCollapsed=false;
 servant=null;butler=null;diningPlates=[null,null,null,null,null,null];
 resetElevators();
 S.guests.forEach(g=>{if(g.state==="wrapped")return;
 if(g.state==="sleep"||g.asleep){
  if(g.state!=="dead"&&g.state!=="gone"&&(S.phase==="night"||S.clock>=EVENING_START))putGuestToBed(g,true);
  else{g.asleep=false;if(g.state==="sleep")g.state="idle";}}});
 if(S.tab==="computer")S.tab="office";
 if(customersOpen()&&!S.over&&S.clock<20.5){let guard=0;while(S.requests.length<3&&guard++<6)genRequest();}
 claimLevelFloors();refreshAll();framePlayerNow();return true;}
function playSlot(n){if(fileOp)return;
 if(n===activeSlot&&enteredGame&&!S.over){manualContinue();return;}
 const from=activeSlot,saveFirst=enteredGame&&n!==activeSlot;
 runFileLoading({
  label:"Loading File "+n,
  osLabel:"loading your motel",
  msgs:[[0,saveFirst?"💾 Saving File "+from+" first…":"📂 Opening File "+n+"…"],
        [45,"🏚️ Loading File "+n+"…"],
        [82,"🧑 Putting on your friendly clerk face…"],
        [100,"✅ File "+n+" loaded"]],
  chips:[["📂 File "+n,"saved motel"],["🏚️ Hell Motel","loading…"]],
  work:async()=>{await withTimeout(idbReady,2500);
    if(saveFirst&&!(await writeSlotFile(from,S,null,true)))return{ok:false,reason:"save"};
    if(loadSlotData(n)){enteredGame=true;hadSave=true;return{ok:true};}
    return{ok:false,reason:"load"};},
  failResult:{ok:false,reason:"load"},
  finalMsg:r=>r.ok?"✅ File "+n+" loaded — welcome back, manager"
    :r.reason==="save"?"⚠️ Couldn't save File "+from+" — old file put back, staying put"
    :"⚠️ File "+n+" couldn't be loaded",
  done:r=>{if(r.ok){closeMenu(true);
     logMsg("💾 Loaded Slot "+n+" — Day "+S.night+" "+clockTxt()+", "+fmt$(S.cash)+". Welcome back, manager.","good");}
    else gmMsg(r.reason==="save"
     ?"⚠️ Couldn't save Slot "+from+" (storage full?) — its old file was put back, so you're staying on this motel and nothing is lost."
     :"⚠️ Slot "+n+" could not be loaded — its save looks damaged.");}});}
function startNewInSlot(n,difficulty){const diff=difficultyKey(difficulty);const doIt=()=>{
  if(fileOp)return;
  const from=activeSlot,saveFirst=enteredGame&&n!==activeSlot;
  runFileLoading({
   label:"Starting a new motel in File "+n+" — deleting the old file there and writing the fresh motel",
   osLabel:"starting a new motel",
   msgs:[[0,saveFirst?"💾 Saving File "+from+" first…":"🗑️ Deleting old File "+n+"…"],
         [45,"🏚️ Writing your fresh motel into File "+n+"…"],
         [82,"🧑 Putting on your friendly clerk face…"],
         [100,"✅ New motel ready — File "+n]],
   chips:[["🗑️ Old File "+n,"deleted first"],
          ["🏚️ New motel","written in Slot "+n]],
   work:async()=>{await withTimeout(idbReady,2500);
     if(saveFirst&&!(await writeSlotFile(from,S,null,true)))return{ok:false,reason:"save"};
     activeSlot=n;persistActiveSlot();
     const wrote=await resetGame(diff);enteredGame=true;hadSave=true;
     return{ok:true,wrote:wrote};},
   failResult:{ok:false,reason:"save"},
   finalMsg:r=>r.ok?"✅ New motel ready — File "+n
     :"⚠️ Couldn't save File "+from+" — old file put back, new game not started",
   done:r=>{if(r.ok){refreshMain();closeMenu(true);}
     else gmMsg("⚠️ Couldn't save Slot "+from+" (storage full?) — its old file was put back and the new game was not started, so nothing is lost.");}});};
 const sum=slotSummary(n);
 if(sum&&!sum.corrupt)gmConfirm("🏚️ Start a new motel in <b>Slot "+n+"</b> on "+DIFFICULTIES[diff].icon+" <b>"+DIFFICULTIES[diff].label+"</b>?<br>That wipes the motel saved there (Day "+
  sum.night+", "+fmt$(sum.cash)+"). Your other slots are not touched.","Yes, wipe Slot "+n+" and start",doIt);
 else doIt();}
function deleteSlot(n){if(n===activeSlot){gmMsg("Slot "+n+" is the motel you're playing — use Reset in Settings to wipe it.");return;}
 const sum=slotSummary(n);
 gmConfirm("🗑️ Delete <b>Slot "+n+"</b>"+(sum&&!sum.corrupt?" (Day "+sum.night+", "+fmt$(sum.cash)+")":"")+
  "? That motel is gone for good. Your other slots are not touched.","Yes, delete Slot "+n,()=>{
  try{localStorage.removeItem(slotKey(n));localStorage.removeItem(slotMetaKey(n));}catch(e){}
  delete lastWrittenRaw[n];idbDeleteSlot(n);
  renderSlots();refreshMain();gmMsg("🗑️ Slot "+n+" deleted.");});}
function renderSlots(){const box=$("gmSlotList");let h="";
 for(let n=1;n<=3;n++){const sum=slotSummary(n),act=n===activeSlot;
  h+='<div class="slotCard'+(act?" active":"")+'"><h3>💾 Slot '+n+(act?'<span class="slotBadge">ACTIVE</span>':"")+"</h3>"+
   '<div class="slotMeta">'+summaryTxt(sum)+"</div>"+'<div class="slotBtns">';
  if(slotsOrigin==="pause"){
   h+='<button type="button" data-slot-save="'+n+'">'+(act?"💾 Save now":"💾 Save here")+"</button>";
   if(sum&&!sum.corrupt&&!act)h+='<button type="button" data-slot-load="'+n+'">▶ Load</button>';
  }else{
   if(sum&&!sum.corrupt)h+='<button type="button" class="primary" data-slot-load="'+n+'">'+(act?"▶ Continue":"▶ Load &amp; play")+"</button>";
   h+='<button type="button" data-slot-new="'+n+'">🏚️ New game here</button>';
  }
  if(sum)h+='<button type="button" class="danger" data-slot-del="'+n+'"'+(act?" disabled title='Active slot — Reset in Settings wipes it'":"")+">🗑️ Delete</button>";
  h+="</div></div>";}
 box.innerHTML=h;
 box.querySelectorAll("[data-slot-load]").forEach(b=>b.onclick=()=>playSlot(+b.dataset.slotLoad));
 box.querySelectorAll("[data-slot-new]").forEach(b=>b.onclick=()=>{renderNew(+b.dataset.slotNew);showView("new");});
 box.querySelectorAll("[data-slot-del]").forEach(b=>b.onclick=()=>deleteSlot(+b.dataset.slotDel));
 box.querySelectorAll("[data-slot-save]").forEach(b=>b.onclick=()=>{const n=+b.dataset.slotSave;
  if(n===activeSlot){manualSave(n,ok=>{renderSlots();gmStatusLine();
    gmMsg(ok?"💾 Saved to Slot "+n+" — old file deleted, new file written in its place."
            :"⚠️ Save failed — old Slot "+n+" file put back, nothing lost.");});return;}
  const sum=slotSummary(n),write=()=>manualSave(n,ok=>{renderSlots();
    gmMsg(ok?"💾 Copied your motel into Slot "+n+" — old file there deleted, new file written. You're still playing Slot "+activeSlot+"."
            :"⚠️ Save failed — old Slot "+n+" file put back, nothing lost.");});
  if(sum&&!sum.corrupt)gmConfirm("💾 Save over <b>Slot "+n+"</b> (Day "+sum.night+", "+fmt$(sum.cash)+
   ")? Its old file is deleted and replaced by a copy of the motel you're playing.","Yes, save over Slot "+n,write);
  else write();});}
function renderNew(slot){ngSlotSel=(slot>=1&&slot<=3)?slot:activeSlot;ngDifficultySel="normal";const box=$("gmNewBody");
 const draw=()=>{let h='<div class="setRow"><span class="setLab">Difficulty</span><div class="seg" role="group" aria-label="Choose difficulty for the new game">';
  for(const k of["easy","normal","hard"]){const d=DIFFICULTIES[k];
   h+='<button type="button" data-ng-diff="'+k+'" class="'+(k===ngDifficultySel?"on":"")+'" aria-pressed="'+(k===ngDifficultySel)+'">'+d.icon+" "+d.label+"</button>";}
  h+="</div></div>";
  const diff=DIFFICULTIES[ngDifficultySel];
  h+='<p class="gmNote">'+diff.icon+" <b>"+diff.label+"</b> — "+diff.ds+" Starting money is $500 on every difficulty.</p>";
  h+='<div class="setRow"><span class="setLab">Save slot</span><div class="seg" role="group" aria-label="Choose save slot">';
  for(let n=1;n<=3;n++){const sum=slotSummary(n);
   h+='<button type="button" data-ng-slot="'+n+'" class="'+(n===ngSlotSel?"on":"")+'" aria-pressed="'+(n===ngSlotSel)+'">Slot '+n+
    "<small style='display:block;font-size:11px;font-weight:600;opacity:.75'>"+(sum&&!sum.corrupt?"Day "+sum.night+" · "+fmt$(sum.cash):sum?"damaged":"empty")+"</small></button>";}
  h+="</div></div>";
  const sum=slotSummary(ngSlotSel);
  h+='<p class="gmNote">'+(sum&&!sum.corrupt?"⚠️ Slot "+ngSlotSel+" already has a motel (Day "+sum.night+", "+fmt$(sum.cash)+
    ") — starting here wipes it. You'll be asked to confirm first.":
    "Slot "+ngSlotSel+" is empty — your new motel starts there, and your current motel stays saved in Slot "+activeSlot+".")+"</p>";
  h+='<div class="gmBtns"><button type="button" class="primary" id="gmStartNew">🏚️ Start new game<small>'+diff.icon+" "+diff.label+" · fresh abandoned motel in Slot "+ngSlotSel+"</small></button></div>";
  box.innerHTML=h;
  box.querySelectorAll("[data-ng-diff]").forEach(b=>b.onclick=()=>{ngDifficultySel=b.dataset.ngDiff;draw();});
  box.querySelectorAll("[data-ng-slot]").forEach(b=>b.onclick=()=>{ngSlotSel=+b.dataset.ngSlot;draw();});
  $("gmStartNew").onclick=()=>startNewInSlot(ngSlotSel,ngDifficultySel);};
 draw();}
let musicNodes=null,musicTimer=null,audioUnlocked=false;
function ensureAC(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 if(AC.state==="suspended")AC.resume();}catch(e){}return AC;}
function startMusic(){if(musicNodes||!SETTINGS.music)return;if(!ensureAC())return;
 try{const g=AC.createGain();g.gain.value=0;
  const f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=620;f.Q.value=.6;
  g.connect(f);f.connect(AC.destination);
  const chords=[[110,164.81,261.63],[87.31,130.81,220],[98,146.83,246.94],[82.41,123.47,196]];
  let ci=0;const oscs=chords[0].map((fr,i)=>{const o=AC.createOscillator(),og=AC.createGain();
   o.type=i===0?"triangle":"sine";o.frequency.value=fr;og.gain.value=[.5,.3,.2][i];
   o.connect(og);og.connect(g);o.start();return o;});
  g.gain.linearRampToValueAtTime(SETTINGS.musicVol*.14,AC.currentTime+2.5);
  musicTimer=setInterval(()=>{ci=(ci+1)%chords.length;
   oscs.forEach((o,i)=>o.frequency.linearRampToValueAtTime(chords[ci][i],AC.currentTime+3));},7000);
  musicNodes={g,oscs};}catch(e){}}
let radioTimer=null,radioNote=0,lastRadioProg="";
function radioAudioTick(){if(!S.radioOn)return;
 const prog=radioProgramme();
 const notes=prog.key==="talk"?[98,110,98,87.31]:prog.key==="news"?[523.25,523.25,392,523.25]
  :[261.63,329.63,392,523.25,392,329.63,293.66,349.23];
 try{if(ensureAC()){const o=AC.createOscillator(),g=AC.createGain();
  o.type=prog.key==="talk"?"sawtooth":"triangle";
  o.frequency.value=notes[radioNote++%notes.length];
  g.gain.setValueAtTime(.028*(SETTINGS.musicVol||.6),AC.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+.42);
  o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.45);}}catch(e){}}
function syncRadioAudio(){if(S.radioOn&&!radioTimer){radioAudioTick();
   radioTimer=setInterval(radioAudioTick,480);}
  else if(!S.radioOn&&radioTimer){clearInterval(radioTimer);radioTimer=null;}}
function setRadio(act){
 const host=radioHost(),prog=radioProgramme();
 if(act==="on"){S.radioOn=true;}
 else if(act==="off"){S.radioOn=false;S.radioBroadcast=false;}
 else if(act==="broadcast"){S.radioOn=true;S.radioBroadcast=true;}
 else if(act==="nobroadcast"){S.radioBroadcast=false;}
 else return;
 audioUnlocked=true;syncRadioAudio();lastRadioProg=prog.key;
 logMsg(act==="on"?"\uD83D\uDCFB\uD83D\uDD0A Radio ON \u2014 you turned it on in the laptop on the radio table"+(host?" ("+host.icon+" "+host.name+" hosting)":" (no host hired yet \u2014 hire a normal person or a monster in \uD83E\uDD1D Hire)")+". "+prog.icon+" "+prog.label+". "+radioLine()+(S.radioBroadcast?"":" It is only playing in the motel \u2014 press \uD83C\uDF99\uFE0F Broadcast in the laptop to send it out.")
  :act==="off"?"\uD83D\uDCFB\uD83D\uDD07 Radio OFF \u2014 you turned it off in the laptop, so it stops broadcasting too. The radio table goes quiet."
  :act==="broadcast"?"\uD83C\uDF99\uFE0F\uD83D\uDCFB BROADCASTING \u2014 "+(host?host.icon+" "+host.name+" is on air from the radio table":"the radio table is on air (no host hired yet \u2014 hire a normal person or a monster in \uD83E\uDD1D Hire)")+". "+prog.icon+" "+prog.label+". Listeners hear about the motel, so customers come a little faster"+(host?(host.monster?"; +10 essence at dawn, and escapes get buried on air.":"; adverts pay +$25 at dawn \u2014 but \u26A0\uFE0F Vera leaks escapes on air.") :".")
  :"\uD83E\uDD10\uD83D\uDCFB NOT BROADCASTING \u2014 nothing goes out on the radio now"+(S.radioOn?"; it stays on in the motel so you can still hear it":"")+". No adverts, no essence, no leaks \u2014 press \uD83C\uDF99\uFE0F Broadcast in the laptop to go back on air.","good");
 beep(act==="off"||act==="nobroadcast"?440:880,.14,"sine",.04);
 try{sceneCache.sig="";}catch(e){}
 updateHUD();renderDrawer();save();}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
 if(!musicNodes)return;const m=musicNodes;musicNodes=null;
 try{m.g.gain.linearRampToValueAtTime(0,AC.currentTime+.6);
  setTimeout(()=>m.oscs.forEach(o=>{try{o.stop();}catch(e){}}),800);}catch(e){}}
function setClean(on){document.body.classList.toggle("clean",!!on);$("showUiBtn").hidden=!on;
 setTimeout(resize,30);}
function applySettings(){soundOn=SETTINGS.sound;speed=SETTINGS.speed;
 syncPauseSound();syncSpeedBtn();
 document.body.classList.toggle("uiLarge",SETTINGS.uiSize==="large");
 document.body.classList.toggle("uiCompact",SETTINGS.uiSize==="compact");
 resize();
 if(SETTINGS.music&&audioUnlocked)startMusic();
 if(musicNodes)try{musicNodes.g.gain.linearRampToValueAtTime(SETTINGS.musicVol*.14,AC.currentTime+.3);}catch(e){}}
function segRow(lab,key,opts){return '<div class="setRow"><span class="setLab">'+lab+'</span><div class="seg" role="group" aria-label="'+lab+'">'+
 opts.map(o=>'<button type="button" data-set="'+key+'" data-val="'+o[0]+'" class="'+(String(SETTINGS[key])===String(o[0])?"on":"")+
 '" aria-pressed="'+(String(SETTINGS[key])===String(o[0]))+'">'+o[1]+"</button>").join("")+"</div></div>";}
function giEsc(t){return String(t==null?"":t).replace(/<[^>]+>/g,"")
 .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function giRow(lab,val){return '<div class="giRow"><b>'+lab+"</b><span>"+val+"</span></div>";}
function giSec(title,inner,open){return '<details class="setHow giSec"'+(open?" open":"")+
 "><summary>"+title+"</summary>"+inner+"</details>";}
function giList(items){return '<div class="giList">'+items.map(t=>"<p>"+t+"</p>").join("")+"</div>";}
function giSafe(fn){try{return fn();}catch(e){return '<div class="giList"><p>—</p></div>';}}
function gameInfoHtml(){
 const wx=weatherNow(),rate=motelRating(),bal=balanceNow(),b=ensureBalance(),radar=radarNow();
 const people=S.guests.filter(g=>g.state!=="dead"&&g.state!=="gone");
 const bodies=S.guests.filter(g=>g.state==="dead");
 const avgF=people.length?Math.round(people.reduce((a,g)=>a+(g.fear||0),0)/people.length):0;
 const totF=Math.round(people.reduce((a,g)=>a+(g.fear||0),0));
 const avgH=people.length?Math.round(people.reduce((a,g)=>a+happyOf(g),0)/people.length):0;
 const repaired=S.rooms.filter(r=>r.repaired).length;
 const cams=S.rooms.reduce((a,r)=>a+cameraCount(r),0);
 const door=doorMaterialStats(bedDoorMat());
 const phase=S.over?"💀 Your core has fallen":S.phase==="night"?"🌙 Night hunt":"☀️ Daytime";
 const hold=S.timeHold==="dawn"?"⏸ Time stopped at 6:00 AM — press ▶ Day in the game to start":
  S.timeHold==="closeup"?"⏸ Time stopped at 10:00 PM close-up — press 🌙 Night in the game to start the hunt":"▶ Time moving";
 let h='<div class="giTools"><input type="search" id="giSearch" placeholder="🔍 Search all game info…" aria-label="Search all gathered game information">'
  +'<button type="button" id="giExpand">▾ All</button><button type="button" id="giCollapse">▸ None</button>'
  +'<button type="button" class="giRefresh" id="giRefresh">🔄</button>'
  +'<span class="giCount" id="giCount" role="status"></span></div>';
 h+=giSec("🏨 Your motel right now",'<div class="giRows">'+
  giRow("📅 Day & time","Day "+S.night+" · "+clockTxt()+" · "+phase)+
  giRow(difficultyNow().icon+" Difficulty",difficultyNow().label+" — "+difficultyNow().ds+" Chosen in New Game only and saved with this motel; Continue, loading and Settings never change it.")+
  giRow("⏸ Clock",hold)+
  giRow("🌦️ Weather",wx.icon+" "+wx.label+" · "+wx.temp+"°")+
  giRow("🌸☀️🍂❄️ Season",seasonTxt()+" — every season is "+SEASON_DAYS+" days: 🌸 Spring → ☀️ Summer → 🍂 Autumn → ❄️ Winter, then a new year. "+seasonNow().ds)+
  giRow("🌍 Global event",(()=>{const ev=globalEventNow(),yr=seasonNow().year;
    const pick=S.globalPicks&&(S.globalPicks[yr+1]||S.globalPicks[String(yr+1)]);
    let pickTxt="";
    if(pick){for(const s of SEASONS){const f=GLOBAL_EVENTS[s.key].find(e=>e.key===pick);
      if(f)pickTxt=" 🎯 You have selected "+f.icon+" "+f.label+" for Year "+(yr+1)+" — it starts in "+s.icon+" "+s.label+".";}}
    else pickTxt=" 🎯 No event selected for Year "+(yr+1)+" yet — pick one in ⚙️ Settings → Seasons"+(yr===1?" (Year 1 is setup year: choose Year 2's event now)":"")+", or a random one lands.";
    return (ev?globalEventsActive().map(e=>e.icon+" <b>"+e.label+"</b> — started in "+e.seasonIcon+" "+e.seasonLabel+", Year "+e.year+(e.picked?" (the one you selected)":"")+". "+e.ds+(e.yearLong?" Runs a WHOLE YEAR from its start (four seasons).":" Runs this season.")).join(" ")+" 🚫 <b>NO ONE comes to the motel while a global event runs</b> — no new customers, bookings, walk-ins, tour people or birthday parties — until it ends. People already staying stay."
      :(yr<2?"None in Year 1 — Year 1 is setup year. From Year 2 there is ONE global event every year, in a random 1-in-4 season, tied to that season (drought in ☀️ Summer, long winter in ❄️ Winter, flood in 🌸 Spring, endless fog in 🍂 Autumn…)."
            :"This year's one global event has not started yet — it lands in one random season of Year "+yr+", tied to that season."))+pickTxt;})())+
  giRow("📻 Radio table",(()=>{const host=radioHost(),prog=radioProgramme(),warn=globalWarning();
    return "Next to the office bed — just a table with a mic and a laptop on it, a little chair, and a soundboard next to them. Click the laptop on the table in the game, like your office computer — or the 📻 Radio app on your office computer if you are in the office — turn on radio, turn it off, broadcast, don't broadcast in there. Now: "+(S.radioOn?"🔊 ON":"🔇 OFF")+" · "+(radioBroadcasting()?"🎙️ BROADCASTING":"🤐 not broadcasting")+" · "+prog.icon+" "+prog.label+" (📰 Hell City News morning & evening · 🎶 music in between during the day · 🎙️ late night TV talk show 10 PM–2 AM). Host: "+(host?host.icon+" "+host.name+(host.monster?" (monster — +10 essence at dawn, never leaks, buries escape stories)":" (normal person — +$25 adverts at dawn, but ⚠️ leaks escapes on air and digs for information: heat + evidence up)"):"nobody yet — hire a normal person (📻 Vera) or a monster (👹 Mr. Bones) in 🤝 Hire; one host only")+"."+(warn?" 📺📰 <b>TV NEWS WARNING: "+warn.ev.icon+" "+warn.ev.label+" in "+warn.days+" day"+(warn.days===1?"":"s")+" — prepare now, no one comes once it starts.</b>":" 📺 The TV news warns you "+GLOBAL_WARN_DAYS+" days before a global event so you can prepare.");})())+
  giRow("📱 Phones & free Wi-Fi","Modern era - everyone has a phone. Woken by a noise at night, a guest grabs their phone straight away: 🔦 torch + 📹 back camera, "+PHONE_CAM_DEG+" degree cone in front of the phone only (people themselves see in a 65 degree cone, nothing behind them). <b>How loud the sound still is when it reaches a sleeper decides how quickly they wake and how scared they are</b> - really loud: a random <b>60-70% jump straight up</b> completely frightened at <b>60-70% fear</b>; middling: fewer wake, slower, less scared; quiet: only stirring, repeated stirring wakes them. If a phone camera catches a hunter, the office free Wi-Fi uploads the footage after a <b>"+phoneUploadDelay()+" second delay</b> (75s base; 📵 <b>signal jammer Lv"+jammerLvl()+"/3</b> in the Market jams phones +45s a level, up to 210s, so there is longer to delete it). <b>ONLY the 📹📻 camera officer in the Security Room, at the computer with all the cameras, can edit/delete that footage</b> - not you, not other staff, not the drone alone. You can <b>hire people or monsters</b> to fill that camera officer job (the octopus demon is already there if you hired him) and <b>whoever fills it carries a 📻 radio, and so do you</b> - that is how you talk to each other. 👂 <b>Listening devices Lv"+listeningLvl()+"/3</b> (Market) let you hear people talk and alert the camera officer <b>straight away</b> when a frightened guest wakes and grabs their phone - no reaction delay (without them they need about 6s to spot it on the cameras) and +25% delete speed a level. No camera officer hired = it uploads, heat/evidence/leaks rise. Pending uploads: "+((S.phoneUploads||[]).length?(S.phoneUploads.map(u=>u.guestName+" → "+(MONSTER_TYPES[u.monsterType]?MONSTER_TYPES[u.monsterType].label:u.monsterType)+" in "+Math.max(0,Math.ceil(u.t))+"s (deleted "+Math.min(100,Math.round(u.wipe||0))+"%)").join(" · ")):"none")+".")+
  giRow("💵 Money",fmt$(S.cash)+" · 👻 "+Math.floor(S.ess)+" essence · ✨ "+(S.souls||0)+" souls · 🩸 "+(S.blood||0)+" blood")+
  giRow("🆕 New game start","💵 $500 starting money — exactly enough to buy 🛏️ 1 guest room ($120) + 🍳 1 kitchen ($380 = $120 fix + $260 kitchen), leaving $0. 🏚️🏚️ Rooms 101 + 102 on the ground/front floor beside the 🍽️ dining hall start boarded up — the 2 spare front spaces, ready to put 2 more rooms in front (tap a boarded room, Fix / build). Existing saves keep their own money and rooms — this is new games only.")+
  giRow("⭐ Rating",starsTxt(rate.stars)+" "+rate.stars.toFixed(1)+"/5 — 🛎️ service "+Math.round(rate.service)+" · 😱 fear "+Math.round(rate.fear)+" · 😊 happiness "+Math.round(rate.happy)+" (happy counts a little more)")+
  giRow("😱 Fear","😱 "+avgF+" avg · "+totF+" total · 😊 "+avgH+" happy — "+rate.zones.terror+" scared but happy (0–50, sweet spot 25–50) · "+rate.zones.transition+" transition (50–57) · "+rate.zones.begun+" fear begun (57–65) · "+rate.zones.terrified+" terrified (65–100)")+
  giRow("⚖️ Balance",bal.icon+" "+bal.label+" — monster power "+bal.power.toFixed(1)+" vs "+bal.ideal.toFixed(1)+" ideal for "+bal.rooms+" occupied room(s) (about one monster per 3–4 rooms). 🛎️ Word-of-mouth "+Math.round(b.word)+"/100 · 🧾 evidence "+Math.round(b.evidence)+"/100. "+giEsc(bal.advice))+
  giRow("🚔 Police radar","🚔 "+radar.heat+"% · "+radar.lab+" · 🔥 heat "+Math.round(S.heat||0)+"/100")+
  giRow("🫀 Core",Math.ceil(S.coreHP)+"/"+S.coreMax+" · 🚪 bedroom door "+door.icon+" "+door.label+" "+door.hp+" HP + 🛡️ "+door.tough+" toughness")+
  giRow("⭐ Fear level","Lv "+(S.level||1)+" · "+Math.floor(S.xp||0)+"/"+xpNextForLevel(S.level||1)+" XP · 👻 fear gathered "+Math.round(S.fearGathered||0))+
  giRow("🧳 People",people.length+" in the motel · 🛏️ "+freeBeds()+" bed(s) free · ☠️ "+(S.kills||0)+" taken · 🏃 "+(S.fled||0)+" fled · 🌅 "+(S.survived||0)+" survived · 🌙 "+(S.nightsDone||0)+" nights done"+(bodies.length?" · ⚰️ "+bodies.length+" body/bodies waiting":""))+
  giRow("🏨 Rooms",S.rooms.length+" / "+MAX_ROOMS+" rooms · "+repaired+" built · "+(S.rooms.length-repaired)+" boarded up · 📹 "+cams+" camera(s)")+
  giRow("♟️🏠 Hidden checkerboard layer","Under every room sits a square checkerboard 3D layer, Sims / Tiny Tower style — <b>hidden, nobody sees it</b>, no squares or lines drawn in the game. It is the design ruler all the furniture and objects are placed with: the furniture squares are <b>straight squares off your caretaker\u2019s ruler</b> (8 across and 8 deep in one room square, back wall to front floor edge), and the <b>grid squares you place with are 0.1 by 0.1 by 0.1 by 0.1 — 0.1 m × 0.1 m, all four sides, about 26 little squares across one room square</b>, so you can put an item down exactly where you want it. <b>Every person and every monster hunter has that same grid information</b> — the same squares and depth rows you move, rotate and place furniture with — and <b>that same 0.1 grid is the grid everyone walks on</b>: every character — you, guests, hunters, monsters, staff, dolls — can walk on each other's tiles, through and around the <b>whole entire floor of every room</b>, front edge back to the back wall, wall to wall and across every block of a joined room, nobody stuck on their own block or on the front line — <b>there is no 2D movement any more, it is all 3D movement on the green grid</b>: <b>press a square anywhere on a floor and green squares mark that spot, an automated path line runs through the squares to it, and your character walks right there</b>; the <b>people (teal line) and the monster hunters (red line) get the same automated path line</b> to wherever they are heading, drawn under everybody on the floor, and a completely hidden character shows no line so hiding still hides — and in the <b>office</b> the whole entire floor is walkable right up into the <b>far corner where the white wall and the purple wall meet</b>, under the TV, and every piece sits <b>on top of its square(s) covering about 90% of the square it sits on</b> — beds, wardrobes, the little table behind the front door, bunk beds, kitchen benches, fridge and island, shop conveyor racks and bookshelf, doll-room shelves. Pieces claim their squares so nothing lands on top of anything else, front-row pieces (the door table, the kitchen island) sit lower and bigger in 3D. The rooms read like the 3D room picture: <b>two back walls meeting at a corner, side walls angling in, the floor running back into the room</b>, and the furniture — beds, wardrobes, bunks — with 3D top and side faces sitting in the triangle of depth. When a room expands the furniture flows out across the bigger square instead of bunching up in front. <b>✋ Press and hold ANY furniture item in ANY room to pick it up</b> — beds, wardrobes, tables, bunks, kitchen benches, stove, fridge, island, shop racks, bookshelves, doll shelves, doll bed and couch, the robot stage, storage shelves, trap cage, séance table, the ghost room's flipped bed and candle pentagram — <b>no toolbox pops up over it</b>, so you can see what you are moving: first drag it around the room and choose where you are going to place it, let go and it snaps into the hidden squares where you put it and stays there, saved with your motel, THEN <b>touch the item itself and drag your finger on/around it to rotate and spin it any direction</b> — left/right sideways, up/down pitch, round it to roll — and only the little shrink arrows show round it (red up/down shrink/unshrink, yellow width), with a <b>circle connecting all the main rotating points</b> (green spin points left/right, red points top/bottom) and a <b>gold direction arrow following your finger</b> so you know where you are rotating and which direction you are going — the other rings and axes stay hidden behind the screen — and a big invisible touch spot round each little arrow. <b>🧱 Square-tile builder:</b> while a piece is picked up, its room's <b>checker building tiles fill the whole entire room</b>, wall to wall and floor to ceiling (<b>gold 0,0 zero corner</b>, gold wall line), <b>and keep going past every wall</b> — put an object right up against the wall or right through it on the tiles, nothing stops you; an item pushed through the wall stays outlined with its name so you can hold it and put it back, and it lands exactly against the wall, its <b>footprint sits on its tiles — green clear, red overlapping</b>. Drag the item itself and it slides tile by tile. On let-go the tiles go behind the screen too, leaving just the little shrink arrows round the item, so the motel screen stays clean. Hold an empty part of a room to move the room itself. <b>⟳↔↕ Every item, object and piece of furniture in every room turns a full 360 degrees every way — roll, sideways spin (yaw) and pitch</b> — press and hold it, drag it, and when you <b>let go</b>, <b>touch it and drag your finger on/around it to rotate and spin it any direction depending where you drag it to</b> — drag <b>left/right</b> to spin it right around sideways (yaw, 0–359°, 90° edge-on, 180° showing its back), <b>up/down</b> to pitch it forwards/back over the top, and drag your finger <b>round it</b> to roll it like a cartwheel, full 360° every way; diagonal drags mix the turns. A <b>circle connects all the main rotating points</b> — the <b>🟢 green spin points on the left and right</b> and the <b>🔴 red points at the top and bottom</b>, all joined up round the item with little direction chevrons on it — so you can see where you are rotating, and while you drag a <b>gold direction arrow follows your finger</b> (a gold arc round the circle when you drag round it, a gold straight arrow when you drag left/right or up/down) so you know which direction you are going — and a <b>🔴 little red ball sits ON the wheel</b> and moves round it to <b>wherever you point</b> (press, tap or drag, inside the circle or right outside it), so the ball on the wheel is the direction you are pointing and moving it, and it stays where you last pointed when you let go. The other rings and axes stay <b>behind the screen where nobody can see them</b>, and only the little shrink arrows show besides: <b>🔴 ▲ ▼ RED arrows up/down</b> shrink it and unshrink it top-to-bottom: drag a red arrow inwards to shrink it, back outwards to unshrink/expand it (20%–200% height), or tap it for 10% steps — and <b>▶ ◀ two arrows pointing inwards at each other</b> along the item's bottom edge — <b>🟡 BOTH YELLOW</b> — <b>the width</b>: drag a <b>yellow arrow inwards to shrink the width in</b> and <b>back outwards to expand the width</b> (20%–200%), or tap it for 10% steps (at the smallest width taps expand it back up); the width % and height % save with it — and 🧊 <b>every piece of furniture and every grabbable physical item Corey can move, anything in any room, is a physical 3D thing with WIDTH, DEPTH and HEIGHT in metres</b> on that same grid plan: 🟡 yellow arrows scale the width, 🔵 <b>blue diagonal arrows scale the depth</b> front-to-back, 🔴 red arrows scale the height (each 20%–200%, each saved with the item), it draws solid with a lit top face, a shaded side face and its floor footprint, its footprint on the tiles is width × depth tiles, grabbing its depth face grabs the item, and <b>all of that depth, width and height lives in the main game file in one physical registry (HM_PHYSICAL — size / item / all / txt) so everything in the game can access it whenever it is needed</b>. A <b>big invisible touch spot</b> sits round each little shrink arrow, nothing small to miss. Angles <b>snap flat at 0°/90°/180°/270°</b> and all three angles save with the item, so it stays turned exactly how you left it. The <b>black readout bar above the circle is gone</b> — in the same spot sits one big red <b>✕ EXIT</b> button, and the <b>black buttons underneath are hidden in the background</b> where nobody sees them. Touch-drag the item itself — <b>inside OR outside the circle</b> — to rotate it, the 🔴 red ball riding round the wheel to wherever you point; <b>a plain press OUTSIDE the circle closes it so you can exit this mode</b> (or press ✕ EXIT above the circle), and to move it again press and hold it. <b>📐 Real-world sizes + flow are in the moving too</b> (estimated proportional plan, room ≈6.0×5.5 m, ceiling ≈3.0–3.2 m): sofas ≈1.6×0.8 m, coffee table ≈1.2×0.7 m about 0.5 m from each sofa, rug ≈3.5×2.5 m under the seating, reception desk ≈2.6×0.7 m and 1.1 m high with a 1.0–1.2 m walkway behind it, double glass doors ≈1.8–2.0 m, elevator door ≈1.0 m about 1.2 m from the front-right corner — while you drag, a dashed 0.5 m flow outline sits round it, and it snaps to a 0.5 m gap or lined-up edges.")+
  giRow("📐🟩 Straight grid","The whole game is on a <b>straight-line grid</b> now — no diagonal, no diamond grid. The green walking grid, every floor, wall and path line runs straight across and straight up-down, Pokemon Ruby/Gold style, and the <b>office table + radio table join into one U-shaped counter</b> (radio arm left, office arm right, one straight front joining them). The <b>office computer sits completely sideways</b> on its arm, screen facing inwards; the <b>radio laptop + soundboard moved to the other side</b> of the radio table, sideways, radio screen facing towards the office computer; and the <b>floating blue squares and purple 4D boxes are hidden in the background</b>. The whole U counter is <b>slid over to the left next to the TV and up against the purple wall</b> as far as it goes, signs over their tables, keeping the nice U shape.")+
  giRow("🏢📐 Every room = the office room","<b>Every single room is exactly the same style as the office room, with the same movement, the same space and the same dimensions</b>: cream wall left, purple wall right, one straight seam, red skirting and straight red rug, office brown floor with <b>green squares straight</b> across and up-down, room height and wall/floor split the same as the office, and the <b>same walkable movement space — the whole floor in depth, front edge right back to the foot of the back wall</b>, in every room. Guest, luxury, bunk and monster rooms, kitchen, shop, storage, dining hall, spare rooms, boarded rooms and every basement room; joined rooms are one big office-dimension room you walk right across. Each room's own furniture and decor stay in it. The office room itself is not changed.")+
  giRow("🏠🎟️ Every room up to date","<b>Every room in the motel is brought up to date</b> to the same standard as the office and waiting area — guest, luxury and bunk rooms, every monster room (ghost, vampire, doll, spider, robot, wailing, séance, trap), kitchen, shop, storage, the dining hall and every basement room (Room 0, freezer, workers\u2019 rest + chill lounge, Security Room, temple/bedroom, morgue, chopping table, decoy): <b>straight-line grid</b> floors and walls with no diagonal or diamond squares, <b>physical 4D furniture</b> with width, depth and height you can press, hold, drag and turn right round with the <b>red ball on the rotation wheel</b> and the red <b>✕ EXIT</b> button, the <b>floating blue squares and purple 4D boxes hidden in the background</b>, furniture pushed onto the <b>back walls</b> with the floor in front clear to walk, the <b>door ladder</b> (wood 10/5, steel 20/10, metal 30/15, silver 40/20, gold 50/25) and <b>corner cameras</b> by room size. In the <b>waiting area</b> the OPEN sign on its little table and the red table are <b>gone</b> and the <b>ticket booth sits up in the corner by the front doors — back facing outside, glass window and counter facing inside</b>, so you get your tickets inside and queue inside the waiting area.")+
  giRow("🎥👣🪑🎮🚪 Camera, shadows, furniture, names & doors","<b>Camera follows whoever you're controlling</b> — switch to a guest, hunter, monster or staff member and the camera glides to them and follows while they walk; back to yourself and it follows you. <b>Little shadow under everybody's feet</b>, sized by auto-height, so how deep in the room anyone is is easy to see. <b>Everybody walks around furniture, not through it</b> — beds, desks, tables and coffins are steered round, front lane or back lane. <b>🎮 Names</b> (top left) is a tap-a-name list to switch person/monster fast. <b>Doors open for everyone the same way</b>, swinging <b>straight out a full 90 degrees</b>, never inwards: walk forwards through the office⇄elevator wooden door and it swings out into the elevator room, walk back and it swings out into the office, slow swing, closing itself about 2½ seconds after you leave; room doors open the same for anybody walking up (locked/sealed doors stay shut until broken down).")+
  giRow("📏 Auto height","<b>Auto adjustment height on the whole people cast and every hunter and monster</b> — you, guests, kids, staff, cooks, the butler, dolls, ghosts, vampires, spiders, robots and every other creature. As anyone walks <b>up to the back of a room or into the far corner they get smaller</b>, matching the ceiling height back there instead of looking super big against the back wall, and as they come <b>back down to the front, close to the screen, they get bigger again</b> — smooth the whole way, on the same depth rows they walk, in every room and the office — every room now has the office room's full depth to walk, so the shrink-to-the-back-wall and grow-to-the-front happens over the same space everywhere. Flying ghosts and ceiling spiders keep the size of the floor row under them.")+
  giRow("🎮 Main-character stuff for everybody","<b>The whole game is updated up to the office room</b> — straight squares, full 4D objects, rotation wheel with the red ball, auto-height, green path lines — <b>and the office room itself is not changed</b>. <b>Every monster and every person has the main character stuff</b>: tap any guest, monster, doll, cook, Tall Servant, butler, front lady, hired staff, Ella/shopkeepers, camera officers or the elevator man to <b>take control</b>, tap a spot and they <b>walk there on the green grid exactly like your player character — same speed, same whole-floor depth movement back to the back wall, same stairs and elevator access on every floor, same auto-height shrinking to the back and growing to the front</b>; tap yourself to take back control. <b>Press and hold</b> any of them to pick them up, drag on the 0.1 squares, let go for the <b>rotation wheel</b> — spin/pitch/roll full 360°, red ball direction, 🟡 width, 🔴 height, 🔵 depth arrows, ✕ EXIT or press outside to close. Turns and sizes save; post staff walk back to their post after a bit.")+
  giRow("📐🧑 Caretaker dimensions — the whole map","<b>All of your character\u2019s dimensions are in every single room and on every object, person, guest, hunter and monster — the whole entire map updated so everything matches him exactly.</b> Your caretaker is the one ruler: <b>0.46 m wide × 0.28 m deep × 1.72 m high × 0.30 m ana (W)</b>, drawn <b>112px tall</b>, auto-height <b>×1.04 at the front, ×0.62 at the back wall</b>. Off him: the <b>0.1 × 0.1 grid tile</b>, px-per-metre, every <b>room square (2.92 wide × 4.0 deep × 2.27 high m</b>, office wall/floor split, thick 42 slab between rooms, <b>63px walk depth</b> = the office\u2019s 76 scaled to the lowered ceiling so feet land at the back wall and heads match the ceiling), every <b>object\u2019s width/depth/height/ana</b> — drag one up to the back wall and it <b>shrinks like he does</b>, drag it down to the front and it <b>grows like he does</b>, same lane curve, anchored on its base — <b>adult guests, staff, Ella and the front lady stand his exact 112px height</b>, kids/dolls smaller and monsters sized off his height by their metre height (brute taller, vampire a touch taller, doll small), and <b>every person, guest and monster keeps all the office coding everywhere</b>: whole-floor depth movement on the straight green grid, stairs/elevator routing, furniture steering, tap-to-control at his speed, press-and-hold pickup with the rotation wheel and width/height/depth arrows, camera follow, foot shadow, doors swinging out for everyone. <b>Every object in every room auto-minimises like your character — the office too</b>: drag anything away up to the back wall and it shrinks smaller, bring it towards the camera to the front and it goes bigger, live as it moves, on his exact curve. The office setup itself stays exactly where you left it — tables and everything in their places at their setup size — only an office piece's scale by depth changes when you move it.")+
  giRow("🌀 Complete 4D dimensions",HM_4D.completeTxt())+
  giRow("🎟️ Tour & vacancy",(tourOpenNow()?"🎟️ Haunted tour OPEN — "+fmt$(tourTicketPrice(false))+" adult · "+fmt$(tourTicketPrice(true))+" kids":"🎟️ Tour closed")+" · "+(customersOpen()?"🛎️ Customers welcome (9 AM–10 PM)":"🛎️ No new customers right now")+" · "+(freeBeds()?"✅ VACANCY — "+freeBeds()+" bed(s) free":"🚫 NO VACANCY — all rooms full"))+
  giRow("🍳 Kitchen & shop","🍳 Kitchen "+(kitchenOpen()?"OPEN":"CLOSED")+" (7:00 AM–9:00 PM; at night the chefs guard your core) · 🛍️ Shop "+(shopOpen()?"OPEN":"CLOSED")+" (7:00 AM–about 7:00 PM; store people go home at close) · 👕 clothes and everything pushed flat to the back wall, shopkeeper in the middle with her counter in front of her — one shopkeeper for each square ("+shopKeeperCount()+" now)")+
  giRow("🐺✋🧪 Scratches, clothes & damage over time","<b>Damage over time ONLY starts when skin is PIERCED</b> — 🩸 bleeding and 🧪 spider venom alike. A hit that only tears or even <b>destroys the sleeve/armour</b> does NOT apply its damage-over-time effect; the <b>next</b> hit, through the shredded covering, pierces skin and only then does it start. <b>🐺 Skinwalker blade-finger scratch</b> (grabbed and held, at night or fleeing/calling cops/going for the core): far away = <b>LIGHT scratch, 5 damage</b>; really close = <b>DEEP scratch, 10 damage</b>. Clothes first — <b>10 Health + 5 Toughness</b>, toughness chewed before health. <b>👕 Standard clothes</b> (t-shirt/dress, arms exposed — some normal people, screamers, kids): a light scratch cuts skin and bleeds, a <b>deep scratch ALWAYS bleeds</b>. <b>🧥 Long-sleeve shirt</b> (the other normal people, truckers, ghost hunters, streamers): a <b>light scratch only cuts the sleeve — the shirt protects them, NO bleed damage</b>; a deep scratch goes through long sleeves like standard clothes and bleeds. <b>🦺 Body armour</b> (police and security guards, unless they sneaked in undercover dressed normal): <b>even a deep scratch is stopped — no bleed</b> — until the armour is shredded, then the next scratch pierces and bleeds. Bleeding stacks to <b>×5: 1 damage every 5 seconds per stack</b>, blood trailing, patched up at dawn/nightfall. <b>🧪🕷️ Every spider has the venom:</b> each spider can do a <b>venom strike every 30 seconds</b> — fangs pierce standard clothes and long sleeves and put the venom in for <b>15 seconds, -1 HP every 3 seconds</b> (5 HP over the 15s, refreshes, does not stack); intact body armour stops the fangs, so <b>no venom until the armour is shredded</b>. Tap a person to see what they are wearing and any bleeding/venom on them.")+
  giRow("🛡️📹📻 Security Room — camera officers","Basement, the one Security Room (no other one) · drone on duty 24/7 · hire PEOPLE or MONSTERS to fill the camera officer job (human officers, a skinwalker, the octopus demon can stay) · whoever fills it carries a 📻 radio and so do you — every radio is the same walkie-talkie as yours (the skinwalker chefs, Tall Servant and butler carry one too), and yours hangs down on your belt right next to your 🔑 keys (gold + silver on a ring), and your big gold master key stays clear in your hand — the radio never covers it — that is how you talk · "+securityStaff().length+"/"+SECURITY_MAX+" camera officer(s) hired: "+securitySpecialtiesTxt()+" · team 👀 detecting people "+securitySkillTotal("detect")+" · 🎥 deleting footage "+securitySkillTotal("wipe")+" · hire/fire on their 🖤 DARK / 🤍 LIGHT cards in 🤝 Hire (specialty + skills under each card) · 📵 signal jammer Lv"+jammerLvl()+"/3 (phone upload delay "+phoneUploadDelay()+"s) · 👂 listening devices Lv"+listeningLvl()+"/3 (hear people talk, guard alerted straight away) - buy both in the 🌑 Market motel upgrades · 🏃📻 ESCAPE ALERT: any time a person is RUNNING AWAY trying to escape the motel — only then, not just scared or fleeing the core — your security officer radios you straight away (who it is, which floor, front doors or fire escape; the security drone sends it if nobody is hired yet) and that person stays HIGHLIGHTED — red ring, beam and marker, edge arrow if they are off your screen — until they are caught or get out, so you can find them and contain it") +
  giRow("🎤 Robot room","🎤 Crisscross show 12:00–1:00 PM · 🎂 birthday party 9:00 AM–4:00 PM")+
  giRow("🪤 Hunt preparation","The hunt starts at 10 PM but not everybody is asleep — <b>bedtimes are random: kids go to sleep sooner (about 8–10 PM), adults stay awake later (about 9:30 PM–1:50 AM), and by 1:50 AM everyone will be asleep</b>. No clock time for preparation: when <b>every guest has gone to bed</b> is preparation — hunters go back to their own rooms and set up their traps, the vents fill their room with fog, and the Elevator Slenderman locks tonight's random doors. No trap or fog timer starts until the hunt starts; the fog stays until the hunt finishes, then the vent finds the next room where the guests are being hunted most.")+
  giRow("🚪🔒 Hunt doors","🕴️🔑 <b>Only after everyone's gone to bed</b>: just before dark tonight's <b>RANDOM doors</b> are chosen (🎲 50/50 for each empty guest room; <b>occupied guest rooms are excepted and stay unlocked</b>), and the Elevator Slenderman goes <b>TOP floor → BOTTOM → back to TOP</b>, floor by floor, locking those doors himself — that is also when hunters set up their traps. "+doorRoundsTxt()+". 📹🚪 On the hunt, when an <b>attack happens in a room with a LIVE security camera</b> — a hunter attacking a person, or a person attacking a hunter — <b>the camera slams that room's door shut and locks it</b>. No one can get in or out of a sealed door unless they <b>break the door down</b>: 🛡️ Toughness chewed through first, then ❤️ Health, broken at 0 HP (👹 creature hits 3–5, ✋ people's hand hits roll 🎲 0–5; police/security/ghost hunters break in to help, fleeing guests break out). 👻 Ghosts/dolls and 🕷️ vent spiders still slip through walls and vents; you and staff have keys. A door already broken down cannot be closed or sealed until dawn/nightfall repairs it or you upgrade it. Sealed now: "+(S.rooms.filter(r=>r.locked&&r.lockSealed).length)+" room(s).")+
  giRow("👑👸 Hunt rooms — King & Queen","Every hunt room: a <b>single</b> hunt room rolls 🎲 <b>50/50 👑 King or 👸 Queen</b> when its hunter moves in (rolled once, saved). <b>Expand two</b> hunt rooms and that room holds exactly <b>1 King + 1 Queen</b>; expand a <b>3rd</b> room and it adds one normal hunter, a <b>4th</b> adds another — four spider rooms = 👑 King + 👸 Queen + 2 spiders. ❤️ <b>Health:</b> every normal hunter has exactly <b>a third of the King and Queen's health put together</b> — (King + Queen) ÷ 3. ⚠️ <b>Only their weakness can damage a hunter</b> — normal hits bounce off with no damage. A weakness hit slowly does <b>1 damage</b> (2 for a Specialist): 🛡️ Toughness chewed through first, then ❤️ Health; at Health 0 the hunter goes down banished/staggered. The weakness knowledge still has to leak out first (Rumoured lets a weakness object hurt them, Known/prepared lets counter-gear hurt them; ghost hunters carry salt/iron/holy water). 🎲 <b>Chance rolls a 100-sided die (d100)</b> — 50/50 is 1–50, and a normal person with <b>any wooden object</b> (chair, side table, book — not just a stake) has a <b>1-in-100 chance (roll 1)</b> of stabbing a vampire through the heart. ☀️ <b>Only the King and Queen of each hunter room can kill during the day</b> — normal hunters cannot kill by day at all. Each hunter room has exactly <b>TWO species hiding places</b> (⚰️ 2 spare coffins · 🕸️ 2 silk cocoons · 🤖 2 suit cases · 🖼️ 2 haunted frames · 😱 2 wailing closets · 🪆 2 giant doll boxes): a lone person nobody sees watching gets knocked out and hidden in one so people can't see — two just in case, never more than <b>two people knowing you are a monster</b>. 👻 Ghost/doll King/Queens knock out and hide only, never kill. 🌑 <b>Dark/shady hiding spots</b> are all through the whole motel for people and hunters, and by day hunters roam their <b>whole</b> expanded room side to side between them. 🪆 The doll room is packed with fake dolls: a real doll getting up and moving around the whole room is only <b>1-in-5 (20%)</b> to be seen by a camera — sitting twitching never counts.")+
  giRow("🎲 Chance — the 100-sided die","<b>Anything that deals with chance rolls a d100 (1–100)</b> to pick the outcome: <b>50/50 is roll 1–50</b>, a 65% chance is roll 1–65, a <b>1-in-100 chance is roll 1</b>. That covers who sneaks in undercover, who faints or runs, throw accuracy, camera captures, King/Queen, who arrives, wandering choices, ✋ hand damage 0–5 and picking from a list (d100 bands). Clocks are not chance: how long things take, where someone stands and now-and-then noises still run on timers. 🪵 <b>Wood to the heart:</b> a normal person throwing <b>any wooden object</b> at a vampire — chair, side table, book, heavy tome, picture frame, toy block, drumstick or rolling pin, <b>not just a stake</b> — rolls the d100 and on <b>roll 1 (exactly 1 in 100 a throw)</b> it stabs straight through the heart: no weakness knowledge needed, it is luck, and the vampire goes <b>down for 60s</b> out of the hunt (drops out of bat form). Trained people get the same 1-in-100 luck — their edge is knowing the weakness, not a better roll.")+
  giRow("💼 Staff",hiredTotal()+" hired · wages "+fmt$(jobWagesTotal())+" a day at dawn"+
   Object.keys(JOB_ROLES).filter(r=>hiredCount(r)).map(r=>" · "+JOB_ROLES[r].icon+" "+JOB_ROLES[r].label+" ×"+hiredCount(r)).join(""))+
  giRow("📦 Storage & food","📦 Storage "+lootStoredCount()+"/"+lootStorageCap()+" · 🎒 pocket "+pocketCount()+" · 🧊 deep freeze 🩸×"+fridgeStock("blood")+" 🍖×"+fridgeStock("flesh")+" · 🛒 groceries "+(S.groceries||0)+
   " · ❄️ morgue Lv "+(S.basement.morgueLvl||0)+" ("+morgueBodies().length+"/"+morgueCap()+" stored) · 🔪 chopping board Lv "+(S.basement.tableLvl||0))+
  giRow("🧹 Mess",(S.mess||[]).length+" mess pile(s) lying around")+
  "</div>",true);
 h+=giSec("🌸☀️🍂❄️ The four seasons & 🌍 global events",
  giList(SEASONS.map(s=>{const cur=seasonNow().key===s.key;
    return (cur?"▶ ":"")+s.icon+" <b>"+s.label+"</b>"+(cur?" — NOW, day "+seasonNow().dayInSeason+" of "+SEASON_DAYS+", Year "+seasonNow().year:"")+" — "+s.ds;}))+
  giList(["🌍 <b>One global event every year from Year 2</b>, landing in a random 1-in-4 season and tied to that season. <b>While it runs NO ONE comes</b> — no new customers, bookings, walk-ins or tour people — until it ends. Harsher seasons mean fewer customers too: ☀️ Summer most, 🌸 Spring next, 🍂 Autumn fewer, ❄️ Winter fewest. <b>Year 1 is setup year: you select Year 2's event while you are in Year 1</b> (⚙️ Settings → Seasons; every year you can pick the next year's). No pick = random. The big ones run the whole year, festivals run their season."])+
  giList(SEASONS.map(s=>s.icon+" <b>"+s.label+" events:</b> "+GLOBAL_EVENTS[s.key].map(e=>e.icon+" "+e.label+(e.yearLong?" (all year)":"")).join(" · "))));
 h+=giSec("💬 Around the motel — what people are saying & latest happenings",
  giSafe(()=>giList(chatterLines().map(giEsc)))+
  giSafe(()=>giList((S.log||[]).slice(0,12).map(l=>giEsc(l.t)))));
 h+=giSec("🧳 People in the motel",giSafe(()=>people.length?giList(people.map(g=>{
   const inside=roomInsideGuest(g),own=guestRoom(g),t=GUEST_TYPES[g.type]||{};
   const where=inside?"Room "+inside.num:own?"Room "+own.num+" booked · "+floorLabel(g.floor):floorLabel(g.floor);
   return "<b>"+giEsc(g.name)+"</b> · "+giEsc(shownGuestLabel(g))+" · "+where+" · Lv"+guestLevel(g)+
    " ❤️ "+Math.ceil(guestHp(g))+"/"+guestMaxHp(g)+" · 😱 fear "+Math.round(g.fear||0)+
    " · 😊 happy "+Math.round(happyOf(g))+" · "+giEsc(g.asleep?"💤 asleep":g.state==="officeWait"?"🏢 at the office waiting for you to let them in":g.state)+
    (g.tourVisitor?" · 🎟️ tour":"")+(g.birthdayParty?" · 🎂 birthday party":"")+(disguised(g)?"":" · "+loyaltyTxt(g)+"<br>"+giEsc(ftkTxt(g)));}))
  :giList(["Nobody in the motel right now."])));
 h+=giSafe(()=>ftkGameInfoHtml());
 h+=giSec("👹 Your creatures",giSafe(()=>{const mons=balanceMonsters();
   return mons.length?giList(mons.map(m=>{const d=MONSTER_TYPES[m.type]||{};
    const home=m.orderRoomId!=null?S.rooms.find(r=>r.id===m.orderRoomId):null;
    return "<b>"+giEsc(hunterName(m))+"</b> · Lv"+(m.lvl||1)+" · "+hunterHealthTxt(m)+" · "+hunterStealthTxt(m)+" · "+giEsc(m.mode||"roam")+
     " · "+floorLabel(typeof m.floor==="number"?m.floor:0)+(home?" · ordered to Room "+home.num:"")+
     ((m.disabled||0)>0?" · 💫 disabled":"");}))
   :giList(["No creatures yet."]);}));
 h+=giSec("🚪 Rooms",giSafe(()=>giList(S.rooms.map(r=>{const k=ROOM_KINDS[r.kind]||{};
   return "<b>Room "+r.num+"</b> · "+(r.repaired?(k.icon||"")+" "+giEsc(k.label||r.kind)+" Lv"+(r.lvl||1):"🏚️ boarded up")+
    " · "+floorLabel(r.floor)+(roomSpan(r)>1?" · "+roomSpan(r)+" squares":"")+
    (r.trap&&TRAP_TYPES[r.trap]?" · 🪤 "+giEsc(TRAP_TYPES[r.trap].label):"")+
    ((r.decor||[]).length?" · "+r.decor.map(d=>DECOR_TYPES[d]?DECOR_TYPES[d].icon+" "+giEsc(DECOR_TYPES[d].label):"").filter(Boolean).join(", "):"")+
    (cameraCount(r)?" · 📹 "+cameraCount(r)+" cam(s) Lv"+r.cameraLvl+(r.cameraOn?" LIVE":" OFF"):"")+
    (r.locked&&r.lockSealed==="elevator"?" · 🕴️🔒 locked by Elevator Slenderman":r.locked&&r.lockSealed==="camera"?" · 📹🔒 camera-sealed":r.locked&&r.lockSealed==="chef"?" · 👨‍🍳🔒 chef-locked":r.locked?" · 🔒 locked":"")
    +(r.repaired?" · 🚪 "+giEsc(roomDoorTxt(r))+(roomDoorBroken(r)?" 💥 BROKEN DOWN":""):"")
    +(r.repaired?"<br>"+giEsc(throwStockTxt(r)):"");}))));
 const guide=[];
 guide.push("<b>🕘 Hours</b> — 🍳 kitchen 7:00 AM–9:00 PM (chefs guard the core all night after close, back at 7:00 AM) · 🛍️ shop 7:00 AM–about 7:00 PM (Ella + assistants go home) · 🛎️ customers 9:00 AM–10:00 PM · 🎟️ haunted tour by day · 🎤 Crisscross show 12:00–1:00 PM · 🎂 birthday party 9:00 AM–4:00 PM · ⏸ time stops at 6:00 AM and 10:00 PM until you start it · 💤 bedtimes random — kids sooner, adults later, everyone asleep by 1:50 AM, hunt starts at 10 PM awake or not · 🪤 preparation when every guest is in bed (no clock time) — Elevator Slenderman locks tonight's random doors then too.");
 guide.push("<b>😱 Fear</b> — 0–50 scared but happy (25–50 sweet spot: laugh, film, pay more) · 50–57 transition · 57–65 fear has begun · 65–100 terrified (only close danger spikes you there). Repeated scares count for less; terrified guests lock doors, but ghosts and vent spiders still get in.");
 guide.push("<b>⚖️ Monster–guest balance</b> — about one monster per 3–4 occupied rooms keeps it Balanced. Underfed: monsters starve. Overhunted: guests spread the word and police attention grows.");
 guide.push("<b>🚔 Wanted list & ⚔️🪤☠️ Fight/Trap/Kill</b> — the wanted list is the same 0-100 the cops use. Every person has base Fight/Trap/Kill ratings that rise with the wanted level when they arrive. People only specialise against a monster when knowledge LEAKS out of the motel (escapees, cop calls, streams, checkouts, posted footage, raids) — rearranging the motel does not change their tactics, and everything takes time both ways. Monsters have negative abilities from Supernatural movies and TV (salt/iron, gold blade, dead man's blood, fire, power-cut) that prepared people exploit. Full ratings and leaked knowledge are in the 🚔 and 📢 sections above. 🏢🚪 Government, cops and supernatural people (police, security/inspectors, ghost hunters) all come to the OFFICE first and wait there — you have to let them into the building (tap them, or Customers in StayBooker), or turn them away. Ordinary guests are not gated. The undercover ones sneak in pretending to be a normal person instead — mostly official, only sometimes sneaky, never a motel full of them; turn one away and the next comes undercover. ⚖️ The motel is never full of one side (civilians / official / undercover are each capped) unless it is near the end — caps lift from Wanted 80 and only at 100 can one side fill it. 🚫 From Wanted 80 no civilian people come here, only the teams, and knowledge of what is in your motel leaks every night. 💛 People gain Loyalty by being looked after (happy-scared nights, staying, coming back, being let in promptly); loyal people leak less, devoted civilians tell nobody and will not call the cops, and Loyalty pulls Wanted down — by the full 100 to 0 if strong enough. ⚔️ Wanted 100 alone does not end the game: with low information they attack unprepared and you fight back (tap an attacker); they need full knowledge of what is in your motel, completely, before the final attack can end the game. ❤️ You always have half the health of the base — base gets health, you get health — and 🛡️ Toughness is your Health minus 5%, going up with the base too.");
 guide.push("<b>👻 Ghosts</b> — fear only, they never kill: overwhelmed guests 💫 faint or 🏃 run. Ghosts throw the room's objects (🪑 chair 💥 Damage 5 · 🔪 knife 4 · 📕 book 3 · 🕯️ candle / 🥄 spoon / 🍽️ plate 2 · ☕ teacup 1 — every object has its own ❤️ Health · 💥 Damage · 🛡️ Toughness, lined up the same way in every room), teleport through pictures and mirrors, and at night fly above the fog in the ghost room; by day they randomly throw objects at whoever comes in. Ghost room windows are boarded up so the rain stays out.");
 guide.push("<b>🫥 Completely Hidden</b> — 🌑 dark/shady hiding spots all through the whole motel (every room, stairs, elevator, lobby, basement, roof) hide people and hunters who stand still in them; darkness, fog and smoke completely hide small–medium hunters and people too; they are found by sound, fast movement or light. 🧛 Vampires and 👻 ghosts see through darkness only; 🤖 robots see through darkness, fog, smoke, gas, fire and dark spots. By day hunters roam their WHOLE expanded room between dark spots, never stuck in one square.");
 guide.push("<b>🔊 Sound through walls</b> — sound travels through walls by loudness: quiet noises (doll twitch, ghost whisper, vampire hiss) die in their own room and wake nobody; loud ones (banshee wail, door smashed, cage trap, kill) punch through walls, muffled by each wall, distance and floor — loud enough wakes sleepers next door, less just stirs them (3 stirs = awake), and awake people hearing it through a wall get scared.");
 guide.push("<b>❤️ People</b> — night guests are Lv1 with 15 ❤️ Health. 💪 Strength is the people's name for 🛡️ Toughness: they are the same thing — a hit chews through Strength/Toughness first, then Health. ✋ Basic Hand: hand hits roll 🎲 0–5 each hit (animals and beasts do not count).");
 guide.push("<b>🪑 Throw objects — every room</b> — all rooms line up with the ghost room we already had: every room keeps 7 throw objects ready per room block (expanded rooms hold more), each with its own ❤️ Health · 💥 Damage · 🛡️ Toughness, in that order every time. 🌙 On the hunt <b>every hunter</b> can throw them at people (👻 ghosts with their power, fear only down to 1 Health · 🪆 dolls tiny objects, fear only · 🕷️ spiders fling with legs and web · 🧛🤖 the rest throw to hurt, past your 💪 Strength first) and <b>every person</b> can throw them back — all guests are people: scared guests, police, security and ghost hunters grab the room's objects and throw at the hunter, chewing through its 💪 Strength until it 💫 staggers. 💪 Strength also decides what you can lift (🪑 chair needs Strength 45, 🪵 side table 54 — 🤖 the brute throws tables, 🧒 kids and 🪆 dolls only tiny things) and strong throwers (Strength 78+) hit +1 Damage. Objects wear out as they are thrown: 🛡️ Toughness first, then ❤️ Health, broken at 0 Health leaves broken mess — and every room is repaired and restocked at dawn and nightfall, like the doors. You are the manager: you do not throw.");
 guide.push("<b>💬 Speech bubbles</b> — when a person talks to themselves, gets scared or says anything, a little speech bubble pops up above their head: 🤍 <b>white bubble at night</b>, 🖤 <b>black bubble by day</b>. Scared people say scared things, happy-scared people say they love it, fleeing people shout, and people throwing objects back shout too. Only a few bubbles at once, and each person rests between lines.");
 guide.push("<b>🪜 Stairs & lifts</b> — front stairs ground–2 and 2–3, back stairs cover the rest; everyone can use both. The back lift starts locked (tap it to unlock, $550); by day lifts are open to guests, at night they are for you and your monsters. <b>🚪🪵 Office⇄elevator door</b> — a wooden door sits in the space between the office room and the elevator, lined up flush with the gold line where the office turns into the elevator lobby. Walk through it and it swings open towards the way you are going (into the lobby one way, into the office the other), stays open while you are in the doorway, then closes by itself about 2½ seconds after you leave.");
 guide.push("<b>📹 Cameras</b> — small round corner cameras at 45° with a 180° motion-sensing view; 1 / 2 / 3 per room by room size. Watch them in the office computer Security box.");
 guide.push("<b>🗺️ Map overlays</b> — "+ONI_OVERLAYS.filter(o=>o.legend).map(o=>giEsc(o.legend)).join(" · "));
 guide.push("<b>👑👸 Hunt rooms — King & Queen</b> — a single hunt room rolls 🎲 50/50 👑 King or 👸 Queen when its hunter moves in. Expand two hunt rooms = exactly 1 King + 1 Queen in that room; a 3rd expanded room adds one normal hunter, a 4th adds another (four spider rooms = King + Queen + 2 spiders). ❤️ Normal hunter Health = a third of the King and Queen's health put together, (King + Queen) ÷ 3. ⚠️ Hunters can ONLY be damaged with their weakness — normal hits do no damage at all. Weakness hits slowly do 1 damage (2 Specialist), 🛡️ Toughness first then ❤️ Health, down at Health 0. Knowledge must leak out first. ☀️ Only the King/Queen of each hunter room can kill during the day, hiding a lone unseen person in one of the room's TWO species places (2 spare coffins / cocoons / suit cases / haunted frames / wailing closets / doll boxes) — never more than two knowing; ghost/doll royals knock out and hide only.");
 guide.push("<b>🚪🔒 Hunt doors</b> — 🚪 every door sits sideways, flat with the wall, and only swings out showing its face when it is open. No health bar over doors: at half strength a door cracks and dents, at a quarter a hole shows through it, broken is smashed open — and bashing any door (your bedroom door inside too) knocks little flakes off it. 🕴️🔑 <b>only after everyone's gone to bed</b>: just before dark tonight's <b>random doors</b> are chosen (🎲 50/50 each empty guest room, occupied guest rooms excepted and left unlocked) and the Elevator Slenderman goes <b>top floor → bottom → back to top</b>, floor by floor, locking them himself; hunters set up their traps at the same time. 📹🚪 On the hunt, an <b>attack in a room with a LIVE security camera</b> (hunter attacking a person, or a person attacking a hunter) makes <b>the camera slam that door shut and lock it</b>. No one gets in or out of a sealed door unless they <b>break it down</b> — toughness chewed through before HP, broken at 0 HP; 👹 creature hits 3–5, ✋ hand hits 🎲 0–5, brave people break in to help and fleeing guests break out. 👻 Ghosts/dolls and 🕷️ vent spiders slip through; you/staff have keys; a broken door cannot seal again until repaired at dawn/nightfall or upgraded. Doors stay wood until destroyed or you upgrade them yourself (room upgraded first), one step at a time: "+
  DOOR_UPGRADE_ORDER.map(m=>{const d=DOOR_MATERIALS[m];return d.icon+" "+d.label+" "+d.hp+" HP / 🛡️ "+d.tough+" (part value "+d.value+")";}).join(" → ")+".");
 h+=giSec("📖 Game guide — hours, rules & how everything works",giList(guide));
 h+=giSec("🪑 Throw objects — every room, lined up",
  giList(["<b>All rooms line up with the ghost room we already had</b>: 7 throw objects ready in every room block (expanded rooms hold that many times more), every object with its own <b>❤️ Health · 💥 Damage · 🛡️ Toughness</b> — same words, same order, every room, every time.",
   "<b>💪 Strength (people) and 🛡️ Toughness (objects) are the same thing</b> with two names: a hit chews through Strength/Toughness first, then ❤️ Health. A person's Strength soaks about Strength÷12 Damage from thrown objects before their Health (Strength 50 ≈ soak 4), then it comes back. A hunter whose Strength is chewed through 💫 staggers for a few seconds.",
   "<b>Who throws</b> — 🌙 on the hunt, every hunter throws the room's objects at people and every person throws them back (all guests are people). 👻 Ghosts: fear only, never kill, down to 1 Health. 🪆 Dolls: tiny objects only, fear only. 🕷️ Spiders fling with legs and web. 😱 Scare order: physical hunters do not throw. 🧒 Kids and 🪆 dolls only lift tiny things; 🪑 a chair needs 💪 Strength 45 and a 🪵 side table 54, so only strong people and 🤖 the brute throw the big stuff. Strength 78+ hits +1 💥 Damage.",
   "<b>Balance</b> — night guests have 15 ❤️ Health, hand hits roll 🎲 0–5 and creature hits do 3–5, so thrown 💥 Damage sits at 1–6 with a long cooldown between throws (about 9–18s): an opener and a way to fight back, never a delete button. Fragile objects (☕ teacup, 🍽️ plate, 🏺 vase) break in a throw or two; sturdy ones (🪑 chair, 🍳 pan, ⚙️ gear) last 3–5 throws. Broken objects leave broken mess, and every room is repaired and restocked at dawn and nightfall, like the doors."])+
  '<div class="throwGrid"><b>Object</b><b>❤️ Health</b><b>💥 Damage</b><b>🛡️ Toughness</b>'+
  Object.values(THROW_OBJECTS).map(d=>"<span>"+d.icon+" "+giEsc(d.nm)+"</span><span>"+d.hp+"</span><span>"+d.dmg+"</span><span>"+d.tough+"</span>").join("")+"</div>"+
  giList(Object.keys(ROOM_THROW_STOCK).map(k=>"<b>"+ROOM_KINDS[k].icon+" "+giEsc(ROOM_KINDS[k].label)+"</b> — "+ROOM_THROW_STOCK[k].map(id=>THROW_OBJECTS[id].icon+" "+THROW_OBJECTS[id].nm).join(", "))));
 h+=giSec("🏨 Room types",giList(Object.keys(ROOM_KINDS).map(kid=>{const k=ROOM_KINDS[kid];return
  "<b>"+k.icon+" "+giEsc(k.label)+"</b> · "+fmt$(k.cash)+(k.ess?" + "+k.ess+" essence":"")+(k.bookable?" · guests book it":"")+"<br>"+giEsc(k.ds)+"<br>🪑 Throw objects: "+(ROOM_THROW_STOCK[kid]||[]).map(id=>THROW_OBJECTS[id].icon+" "+THROW_OBJECTS[id].nm).join(", ");})));
 h+=giSec("👹 Creature types — 🔒 locked character boxes",giList(Object.keys(MONSTER_TYPES).map(t=>{const d=MONSTER_TYPES[t];
  return "<b>"+d.icon+" "+giEsc(d.label)+"</b> · "+giEsc(d.kind)+(d.cash||d.ess?" · "+fmt$(d.cash)+" + "+d.ess+" essence"+(d.souls?" + "+d.souls+" souls":""):" · comes with its room")+
  " · "+giEsc(d.scare.nm)+" +"+d.scare.fear+" fear, every "+d.scare.cd+"s, range "+d.scare.range+
  " · overwhelms/kills past "+d.thresh+" fear<br>"+giEsc(d.desc)+
  "<br>"+hunterCharacterBoxTxt(t).split("\n").map(giEsc).join("<br>");})));
 h+=giSec("🔒 New monster template — the basics every hunter comes with",giList(
  ["<b>When a new monster is made (like a cat-like monster), it comes with these basics already filled in</b> — only its own special bits get added on top, and its character box is locked in the same way as the hunters above. Default start: physical · "+fmt$(HUNTER_BASICS.cash)+" + "+HUNTER_BASICS.ess+" essence + "+HUNTER_BASICS.souls+" souls · overwhelms/kills past "+HUNTER_BASICS.thresh+" fear · speed "+HUNTER_BASICS.speed+" · heat "+HUNTER_BASICS.heat+" · 👑 King ❤️ "+HUNTER_BASICS.kingHealth+" · 👸 Queen ❤️ "+HUNTER_BASICS.queenHealth+" · 💪 Strength "+HUNTER_BASICS.strength].concat(
  HUNTER_BASICS.basics.map(giEsc))));
 h+=giSec("🧳 Guest types",giList(Object.keys(GUEST_TYPES).map(k=>{const t=GUEST_TYPES[k],b=PEOPLE_FTK[k];
  return "<b>"+giEsc(t.label)+"</b>"+(t.fee?" · pays about "+fmt$(t.fee):"")
   +" · base ⚔️ Fight "+b.fight+" · 🪤 Trap "+b.trap+" · ☠️ Kill "+b.kill+"<br>"+giEsc(t.desc);})));
 h+=giSec("💼 Jobs you can hire",giList(Object.values(JOB_ROLES).map(j=>
  "<b>"+j.icon+" "+giEsc(j.label)+"</b> · hire "+fmt$(j.hire)+" · wage "+fmt$(j.wage)+"/day · up to "+j.max+"<br>"+giEsc(j.ds))));
 h+=giSec("🪤 Traps, 🎨 decor & 👹 creature orders",
  giList(Object.values(TRAP_TYPES).map(t=>"<b>"+t.icon+" "+giEsc(t.label)+"</b> · "+fmt$(t.cash)+(t.ess?" + "+t.ess+" essence":"")+" — "+giEsc(t.ds)))+
  giList(Object.values(DECOR_TYPES).map(d=>"<b>"+d.icon+" "+giEsc(d.label)+"</b> · "+fmt$(d.cash)+(d.ess?" + "+d.ess+" essence":"")+" — "+giEsc(d.ds)))+
  giList(CREATURE_ORDERS.map(o=>"<b>"+o.nm+"</b> — "+giEsc(o.ds))));
 h+=giSec("🏗️ Building upgrades & ⭐ fear levels",
  giList(BUILD_ITEMS.map(it=>"<b>"+giEsc(it.nm)+"</b> · up to Lv"+it.max+" (yours: Lv"+((S.build&&S.build[it.id])||0)+") — "+giEsc(it.ds)))+
  giList(XP_UNLOCKS.map(u=>"<b>"+u.icon+" Lv"+u.lvl+" "+giEsc(u.nm)+"</b> — "+giEsc(u.ds)))+
  giList(["⭐ Every 10 fear levels = a free floor of boarded rooms on top of the tower; the 🕯️ basement temple altar and your bedroom/core move up with it. New motels start with $500 — exactly enough to buy 1 guest room ($120) + 1 kitchen ($380 = $120 fix + $260), leaving $0. Rooms 101 + 102 on the ground/front floor beside the dining hall start boarded up as the 2 spare front spaces, ready to put 2 more rooms in front."]));
 h+=giSec("🧑 Traits & talents",
  giList(Object.values(PEOPLE_TRAITS).map(t=>"<b>"+t.icon+" "+giEsc(t.label)+"</b> — "+giEsc(t.ds)))+
  giList(Object.values(TALENT_DEFS).map(t=>"<b>"+t.icon+" "+giEsc(t.label)+"</b> — "+t.levels.map(l=>l[0]+" "+giEsc(l[1])).join(" · "))));
 return h;}
function renderGameInfo(){const box=$("gmGameInfoBody");if(!box)return;
 box.innerHTML=gameInfoHtml();
 const r=$("giRefresh");if(r)r.onclick=()=>{renderGameInfo();gmMsg("📋 Game Info refreshed.");};
 const secs=[...box.querySelectorAll(".giSec")],cnt=$("giCount");
 const showCount=()=>{if(cnt)cnt.textContent=secs.length+" compact sections — tap one to open it, or search everything at once.";};
 showCount();
 const ex=$("giExpand"),co=$("giCollapse");
 if(ex)ex.onclick=()=>secs.forEach(d=>{d.hidden=false;d.open=true;});
 if(co)co.onclick=()=>secs.forEach(d=>{d.open=false;});
 const q=$("giSearch");
 if(q)q.oninput=()=>{const needle=q.value.trim().toLowerCase();let hits=0;
  for(const d of secs){
   const rows=[...d.querySelectorAll(".giRow,.giList p")];
   if(!needle){d.hidden=false;rows.forEach(el=>el.hidden=false);continue;}
   let any=false;
   for(const el of rows){const hit=el.textContent.toLowerCase().includes(needle);
    el.hidden=!hit;if(hit){any=true;hits++;}}
   const titleHit=(d.querySelector("summary")||{}).textContent.toLowerCase().includes(needle);
   if(titleHit)rows.forEach(el=>el.hidden=false);
   d.hidden=!(any||titleHit);d.open=any||titleHit;}
  if(cnt)cnt.textContent=needle?(hits+" matching line"+(hits===1?"":"s")+" — clear the search to see everything again.")
   :(secs.length+" compact sections — tap one to open it, or search everything at once.");};}
function openGameInfo(){renderGameInfo();showView("gameinfo");}
function seasonSettingsHtml(){
 const s=seasonNow(),ev=globalEventNow(),nextYear=s.year+1;
 const pick=S.globalPicks&&(S.globalPicks[nextYear]||S.globalPicks[String(nextYear)]);
 let h='<div class="setSec"><h3>🌸☀️🍂❄️ Seasons & 🌍 global event</h3>'+
 '<p class="setNote">Now: <b>'+seasonTxt()+'</b>. Every season is '+SEASON_DAYS+' days — 🌸 Spring → ☀️ Summer → 🍂 Autumn → ❄️ Winter — then a new year. '+
 (ev?"🌍 <b>"+ev.icon+" "+ev.label+"</b> is running"+(ev.yearLong?" for the whole year":" this season")+". ":"")+
 'Harsher seasons mean fewer customers (☀️ Summer most → ❄️ Winter fewest), and while a 🌍 global event runs <b>NO ONE comes</b> until it ends. Tap a season to jump straight to it:</p>'+
 '<div class="seg" role="group" aria-label="Jump to season">'+
 SEASONS.map((x,i)=>'<button type="button" data-seasonjump="'+i+'" class="'+(s.key===x.key?"on":"")+'" aria-pressed="'+(s.key===x.key)+'">'+x.icon+" "+x.label+"</button>").join("")+"</div>"+
 '<p class="setNote" style="margin-top:10px">🌍 <b>'+(s.year===1?"Year 1 is setup year — select the global event for Year 2 now.":"Select the global event for Year "+nextYear+".")+
 '</b> One global event a year from Year 2, starting in its own season (drought in ☀️ Summer, long winter in ❄️ Winter…) — only one at a time: if a year-long event is still running when the next would start, the next is skipped. No pick = a random one lands in a random 1-in-4 season.</p>';
 for(const x of SEASONS){
  h+='<p class="setNote" style="margin:8px 0 4px">'+x.icon+" <b>"+x.label+" events</b></p>"+
   '<div class="seg" role="group" aria-label="'+x.label+' global events" style="flex-wrap:wrap">'+
   GLOBAL_EVENTS[x.key].map(e=>'<button type="button" data-globalpick="'+e.key+'" class="'+(pick===e.key?"on":"")+'" aria-pressed="'+(pick===e.key)+'" title="'+e.ds.replace(/"/g,"")+'">'+e.icon+" "+e.label+(e.yearLong?" · all year":"")+"</button>").join("")+"</div>";}
 let pickLab=pick;if(pick)for(const x of SEASONS){const f=GLOBAL_EVENTS[x.key].find(e=>e.key===pick);if(f)pickLab=f.icon+" "+f.label+" ("+x.icon+" "+x.label+")";}
 const warnS=globalWarning(),hostS=radioHost();
 h+='<p class="setNote" style="margin-top:10px">📺 <b>TV news warning:</b> '+(warnS?"<b>"+warnS.ev.icon+" "+warnS.ev.label+" starts in "+warnS.days+" day"+(warnS.days===1?"":"s")+"</b> — prepare now; no one comes once it starts.":"you get <b>"+GLOBAL_WARN_DAYS+" days</b> to prepare before a global event — the office TV and the radio news announce it.")+'</p>'+
 '<div class="setRow"><span class="setLab">📻 Radio table</span><span class="setNote">'+(S.radioOn?"🔊 Radio ON":"🔇 Radio OFF")+" · "+(radioBroadcasting()?"🎙️ Broadcasting":"🤐 Not broadcasting")+" — click the 💻 laptop on the radio table, or the 📻 Radio app on your office computer, to change it</span></div>"+
 '<p class="setNote">The radio table is opposite the office table — the brown square on the purple wall is deleted and the office table is slid back against the purple wall where it was, only its back laid down flat and lower, each table the same size as the length that square was — set up for broadcasting with a chair inside the gap of the U: the computer tower up near the back of the radio table, then the computer screen facing the chair, then the mic nearest the chair, and the soundboard on the front counter within reach. Click the laptop on the table in the game, like your office computer — turn on radio, turn it off, broadcast, don\'t broadcast in there; the soundboard has no on/off. 📰 News morning & evening · 🎶 music in between · 🎙️ late night talk show. Host: '+(hostS?hostS.icon+" "+hostS.name:"nobody yet — hire a normal person or a monster in 🤝 Hire (Light Shop)")+'.</p>';
 h+='<p class="setNote" style="margin-top:8px">'+(pick?"🎯 Selected for Year "+nextYear+": <b>"+pickLab+"</b> — tap another to change it, or tap it again to clear it back to random."
   :"🎯 Nothing selected for Year "+nextYear+" yet — Year "+nextYear+"'s event will be random until you pick one.")+"</p></div>";
 return h;}
document.addEventListener("click",e=>{
 const b=e.target&&e.target.closest?e.target.closest("[data-seasonjump],[data-globalpick]"):null;
 if(!b)return;
 const rerender=()=>{try{renderSettings();}catch(err){}
  try{if(typeof renderStartDesktop==="function")renderStartDesktop();}catch(err){}
  try{renderDrawer();}catch(err){}};
 if(b.hasAttribute("data-seasonjump")){
  const target=+b.dataset.seasonjump;
  S.seasonOffset=((target*SEASON_DAYS-((S.night||1)-1))%28+28)%28;
  weatherCache.key="";try{sceneCache.sig="";}catch(err){}
  const s=seasonNow(),ev=globalEventNow();
  logMsg(s.icon+" Season set to "+s.label.toUpperCase()+" — Year "+s.year+", day 1 of "+SEASON_DAYS+". "+s.ds+(ev?" 🌍"+ev.icon+" GLOBAL EVENT: "+ev.label+" — "+ev.ds:""),"good");
  try{gmMsg(s.icon+" "+s.label+" — Year "+s.year+(ev?" · 🌍 "+ev.icon+" "+ev.label:""));}catch(err){}
  beep(660,.15,"sine",.05);updateHUD();rerender();save();return;}
 const yr=seasonNow().year+1,key=b.dataset.globalpick;
 if(!S.globalPicks)S.globalPicks={};
 if(S.globalPicks[yr]===key){delete S.globalPicks[yr];
  try{gmMsg("🌍 Year "+yr+" global event cleared — a random one will land.");}catch(err){}}
 else{S.globalPicks[yr]=key;
  let lab=key,sea="";for(const x of SEASONS){const f=GLOBAL_EVENTS[x.key].find(ev2=>ev2.key===key);
   if(f){lab=f.icon+" "+f.label;sea=x.icon+" "+x.label;}}
  logMsg("🎯🌍 You selected "+lab+" as Year "+yr+"'s global event — it starts in "+sea+", Year "+yr+".","good");
  try{gmMsg("🎯 "+lab+" selected for Year "+yr+" — starts in "+sea+".");}catch(err){}}
 beep(740,.15,"sine",.05);rerender();save();});
function renderSettings(){const box=$("gmSettingsBody");
 box.innerHTML=
 '<div class="setSec"><button type="button" class="primary giBtn" id="setGameInfo">📋 Game Info<small>Everything gathered, compact: stats, people, creatures, rooms, rules — search it. Tap the red ticker to land here.</small></button></div>'+
 seasonSettingsHtml()+
 '<div class="setSec"><h3>🔊 Sound &amp; music</h3>'+
 segRow("Sound effects","sound",[["true","🔊 On"],["false","🔇 Off"]])+
 '<div class="setRow"><span class="setLab">Sound volume</span><input type="range" id="setSoundVol" min="0" max="100" value="'+Math.round(SETTINGS.soundVol*100)+'" aria-label="Sound volume"></div>'+
 segRow("Music","music",[["true","🎵 On"],["false","🔇 Off"]])+
 '<div class="setRow"><span class="setLab">Music volume</span><input type="range" id="setMusicVol" min="0" max="100" value="'+Math.round(SETTINGS.musicVol*100)+'" aria-label="Music volume"></div>'+
 '<p class="setNote">Spooky ambient pad, generated in the game. Sound and music start after your first tap.</p></div>'+
 '<div class="setSec"><h3>🎨 Quality &amp; speed</h3>'+
 segRow("Quality","quality",[["fast","⚡ Fast"],["balanced","✨ Balanced HD"],["hd","💎 HD"]])+
   segRow("Graphics","graphics",[["cosy","🏨 Low-Poly Dollhouse v8"]])+
   '<p class="setNote">🏨 <b>Jay\'s Cosy v7.1 is in</b> — his cosy rooms and furniture in the game: purple rooms with checker floors and red rugs, coffin doors, and big-headed smooth characters (you with horns, lantern and the giant gold key). Every room is taller/deeper now so everything fits inside it. The old 2D looks are gone — every mode uses these graphics. Art only — your save and custom creatures are never touched.</p>'+
 '<p class="setNote">Fast is smoothest on older phones (lower resolution, lightest detail). Balanced HD is the smart phone default: sharp near your screen\u2019s real pixels, with light detail and cached rooms keeping it smooth — it sharpens up by itself while frames stay fast, and only softens if the frame rate actually drops. HD is full native sharpness. The camera never shakes.</p>'+
 segRow("Game speed","speed",[["1","1×"],["2","2×"],["3","3×"]])+"</div>"+
 '<div class="setSec"><h3>🖥️ UI</h3>'+
 segRow("UI size","uiSize",[["compact","Compact"],["normal","Normal"],["large","Large"]])+
 '<div class="setRow"><span class="setLab">Motel view</span><div class="seg" role="group" aria-label="Motel view zoom">'+
 '<button type="button" id="setZoomOut">－ Zoom out</button>'+
 '<button type="button" id="setZoomFit">⛶ Fit motel</button>'+
 '<button type="button" id="setZoomIn">＋ Zoom in</button></div></div>'+
 '<p class="setNote">On the motel screen, pinch to zoom and drag to look around — it starts close and readable, remembers your zoom, and pinch out still fits the whole motel. No zoom buttons covering the rooms.</p>'+
 '<div class="setRow"><span class="setLab">Clean screen</span><div class="seg"><button type="button" id="setHideUi">👁 Hide UI — just the motel</button></div></div>'+
 '<p class="setNote">Hide UI clears every panel off the screen; a small Show UI button stays at the bottom right. Press H in game to toggle it.</p></div>'+
 '<div class="setSec"><h3>❓ How to Play</h3>'+
 '<details class="setHow" id="setHow"><summary>How to play — pictures</summary>'+helpHtml()+"</details></div>"+
 '<div class="setSec"><h3>🎨 Jay\'s assets</h3>'+
 '<details class="setHow" id="setJay"><summary>Jay\'s assets + Hybrid Low-Poly v3.0 — in the game</summary>'+jayGalleryHtml()+"</details></div>"+
 '<div class="setSec"><h3>💾 Save data — Slot '+activeSlot+"</h3>"+
 '<p class="setNote">💾 Save now deletes the old File '+activeSlot+' and writes the new file in its place (TricksterOS loading screen while it saves; if the write fails, the old file is put back). Autosave does the same delete-old-write-new silently every 18 seconds (building/buying queues a save straight away, written in the background a moment later so the game never freezes), only over the slot you are playing — your other slots are never touched. If storage is full it writes to backup storage instead, dead save files are cleaned up automatically, and the newest copy always loads. Export a backup file to keep it safe, or import one back into this slot.</p>'+
 '<p class="setNote" id="setStorageInfo">🗄️ Checking save storage…</p>'+
 '<div class="slotBtns" style="margin-bottom:9px"><button type="button" id="setSaveNow">💾 Save now</button>'+
 '<button type="button" id="setExport">⬇️ Export backup</button>'+
 '<button type="button" id="setCopy">📋 Copy backup code</button></div>'+
 '<textarea id="gmBackupTxt" aria-label="Backup code — export fills this in, or paste a backup here to import" placeholder="Export fills this with your backup code. To import, paste a backup code here (or pick the backup file) and tap Import."></textarea>'+
 '<div class="slotBtns" style="margin-top:9px"><button type="button" id="setImport">⬆️ Import backup</button>'+
 '<button type="button" id="setImportFile">📁 Import from file…</button>'+
 '<input type="file" id="setFile" accept=".json,.txt,application/json" hidden></div></div>'+
 '<div class="setSec"><h3>🧹 Deep clean + fabric clean</h3>'+
 '<p class="setNote">If the game ever <b>freezes or crashes</b>: deep clean clears stuck effects, flying furniture, cached pictures and lightens the picture a notch; the fabric strand data cleanup removes excess and unwanted data we do not need (old pile-ups, finished records and dead save files — it also tidies itself on load and every 30 seconds while you play); then fabric clean scrubs the hunt mess away. <b>Rooms, guests, creatures, money, day and save slots are never touched</b> — it saves your motel afterwards. The game also lightens itself by itself if frames start failing — smaller picture, cached labels, fewer decorations, paints less often — so a struggling phone keeps running instead of freezing, and it sharpens back up on its own when frames are fast again.</p>'+
 '<div class="slotBtns"><button type="button" id="setDeepClean">🧹 Deep clean, then fabric clean</button></div></div>'+
 '<div class="setSec"><h3>🛡️ Virus &amp; bug scan</h3>'+
 '<p class="setNote">Full sweep: checks for viruses (outside scripts, hidden frames, anything phoning home), bugs (errors the game caught and survived) and corrupt data in your save file and live motel — damaged entries are cleaned out, your rooms, guests, creatures and money are never touched.</p>'+
 '<div class="slotBtns"><button type="button" id="setVirusScan">🛡️ Run full virus, bug &amp; corrupt-data scan</button></div></div>'+
 '<div class="setSec"><h3>🔁 Reset</h3>'+
 '<p class="setNote">Wipe the motel in Slot '+activeSlot+" and start fresh there. Your other save slots are not touched.</p>"+
 '<div class="slotBtns"><button type="button" class="danger" id="setReset">🔁 Reset motel in Slot '+activeSlot+"…</button></div></div>";
 box.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{const k=b.dataset.set;let v=b.dataset.val;
  if(v==="true")v=true;else if(v==="false")v=false;else if(k==="speed")v=+v;
  SETTINGS[k]=v;persistSettings();audioUnlocked=true;
  if(k==="quality"){perfScale=.88;perfCeiling=1;perfEma=16;perfSlowT=perfFastT=0;drawEmaMs=Math.max(drawEmaMs,14);}
  if(k==="graphics")setGraphics(v);
  if(k==="music"){if(v)startMusic();else stopMusic();}
  applySettings();renderSettings();
  if(k==="sound"&&v)beep(440,.15,"sine",.05);});
 $("setSoundVol").oninput=e=>{SETTINGS.soundVol=e.target.value/100;persistSettings();};
 $("setSoundVol").onchange=()=>{if(SETTINGS.sound)beep(440,.15,"sine",.05);};
 $("setMusicVol").oninput=e=>{SETTINGS.musicVol=e.target.value/100;persistSettings();applySettings();};
 $("setGameInfo").onclick=openGameInfo;
 /* season/radio buttons: delegated handler below */
 $("setHideUi").onclick=()=>{closeMenu(true);enteredGame=true;setClean(true);};
 $("setZoomOut").onclick=()=>setCamZoom(camZoomTarget/1.3);
 $("setZoomIn").onclick=()=>setCamZoom(camZoomTarget*1.3);
 $("setZoomFit").onclick=fitCam;
 fillStorageInfo();
 $("setDeepClean").onclick=()=>{const report=deepFabricClean(true);
  gmMsg(report+" 💾 Saved.");beep(880,.15,"sine",.05);};
 $("setVirusScan").onclick=()=>{const report=virusBugScan();
  gmMsg(report);beep(880,.15,"sine",.05);};
 $("setSaveNow").onclick=()=>{const slot=activeSlot;
  manualSave(slot,ok=>{gmStatusLine();
   gmMsg(ok?"💾 Saved to Slot "+slot+" — old file deleted, new file written in its place. Day "+S.night+" "+clockTxt()+"."
           :"⚠️💾 Save failed — old Slot "+slot+" file put back, nothing lost.");});};
 const backupData=()=>JSON.stringify({game:"hell-motel",slot:activeSlot,exportedAt:new Date().toISOString(),save:JSON.parse(compactRaw(S,0))});
 $("setExport").onclick=()=>{const data=backupData();$("gmBackupTxt").value=data;
  try{const a=document.createElement("a");
   a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));
   a.download="hell-motel-slot"+activeSlot+"-day"+S.night+".json";document.body.appendChild(a);a.click();
   setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},400);}catch(e){}
  gmMsg("⬇️ Backup exported for Slot "+activeSlot+" (Day "+S.night+"). The code is in the box too — copy it somewhere safe.");};
 $("setCopy").onclick=()=>{const t=$("gmBackupTxt");if(!t.value)t.value=backupData();t.select();
  const done=()=>gmMsg("📋 Backup code copied — paste it somewhere safe.");
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.value).then(done,()=>{try{document.execCommand("copy");done();}catch(e){gmMsg("Select the code in the box and copy it manually.");}});
  else{try{document.execCommand("copy");done();}catch(e){gmMsg("Select the code in the box and copy it manually.");}}};
 const sanitizeImported=(v,depth)=>{if(depth>12)return null;
  if(typeof v==="string")return v.replace(/[<>"'`]/g,"").slice(0,2000);
  if(Array.isArray(v))return v.slice(0,500).map(x=>sanitizeImported(x,depth+1));
  if(v&&typeof v==="object"){const o={};
   for(const k of Object.keys(v)){if(k==="__proto__"||k==="constructor"||k==="prototype")continue;
    o[k.replace(/[<>"'`]/g,"")]=sanitizeImported(v[k],depth+1);}return o;}
  return v;};
 const doImport=text=>{let d;try{d=JSON.parse(text);}catch(e){gmMsg("⚠️ That backup code doesn't look right — nothing was changed.");return;}
  const sv=sanitizeImported(d&&d.save?d.save:d,0);
  if(!sv||sv.v!==1||!Array.isArray(sv.rooms)){gmMsg("⚠️ That isn't a Hell Motel backup — nothing was changed.");return;}
  gmConfirm("⬆️ Import this backup into <b>Slot "+activeSlot+"</b> (Day "+(sv.night||1)+", "+fmt$(sv.cash||0)+
   ")? Its old file is deleted and the backup is written in its place. Your other slots are not touched.","Yes, import into Slot "+activeSlot,()=>{
   const slot=activeSlot;
   runFileLoading({
    label:"Importing backup into File "+slot+" — deleting the old file and writing the backup in its place",
    osLabel:"importing your backup",
    msgs:[[0,"🗑️ Deleting old File "+slot+"…"],
          [45,"⬆️ Writing the backup into File "+slot+"…"],
          [82,"🏚️ Loading the imported motel…"],
          [100,"✅ Backup imported — File "+slot]],
    chips:[["⬆️ Backup","Day "+(sv.night||1)],
           ["💾 File "+slot,"imported motel"]],
    work:async()=>{await withTimeout(idbReady,2500);
      const oldRaw=slotRaw(slot),oldMeta=lsGet(slotMetaKey(slot));
      if(!(await writeSlotFile(slot,sv,null,true)))return false;
      if(loadSlotData(slot)){enteredGame=true;hadSave=true;return true;}
      await restoreSlotFileEverywhere(slot,oldRaw,oldMeta);
      return false;},
    failResult:false,
    finalMsg:ok=>ok?"✅ Backup imported — File "+slot
                    :"⚠️ Import failed — old File "+slot+" put back",
    done:ok=>{if(ok){renderSettings();refreshMain();
       gmMsg("⬆️ Backup imported into Slot "+slot+" — Day "+S.night+" "+clockTxt()+". Tap Back, then Continue to play it.");
       logMsg("⬆️ Backup imported into Slot "+slot+" — Day "+S.night+" "+clockTxt()+".","good");}
      else gmMsg("⚠️ Import failed — old Slot "+slot+" file put back, nothing was changed.");}});});};
 $("setImport").onclick=()=>{const t=$("gmBackupTxt").value.trim();
  if(!t){gmMsg("Paste a backup code in the box first, or use Import from file.");return;}doImport(t);};
 $("setImportFile").onclick=()=>$("setFile").click();
 $("setFile").onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
  const r=new FileReader();r.onload=()=>doImport(String(r.result||""));r.readAsText(f);e.target.value="";};
 $("setReset").onclick=()=>gmConfirm("🔁 Reset the motel in <b>Slot "+activeSlot+"</b>?<br>That deletes its old file (creatures, money and nights — Day "+
  S.night+", "+fmt$(S.cash)+") and writes a fresh abandoned motel there. Your other save slots are not touched.",
  "Yes, reset Slot "+activeSlot,()=>{const slot=activeSlot;
   runFileLoading({
    label:"Resetting File "+slot+" — deleting the old file and writing a fresh motel",
    osLabel:"resetting your motel",
    msgs:[[0,"🗑️ Deleting old File "+slot+"…"],
          [45,"🏚️ Writing your fresh motel into File "+slot+"…"],
          [82,"🧑 Putting on your friendly clerk face…"],
          [100,"✅ Fresh motel ready — File "+slot]],
    chips:[["🗑️ Old File "+slot,"deleted first"],
           ["🏚️ Fresh motel","written in Slot "+slot]],
    work:async()=>{const wrote=await resetGame();enteredGame=true;hadSave=true;return wrote;},
    failResult:false,
    finalMsg:ok=>ok?"✅ Fresh motel ready — File "+slot
                    :"⚠️ Fresh motel started — its file will autosave in a few seconds",
    done:()=>{refreshMain();closeMenu(true);}});});}
function fillStorageInfo(){const el=$("setStorageInfo");if(!el)return;
 const parts=[1,2,3].map(n=>{const raw=slotRaw(n);
  return "Slot "+n+": "+(raw?Math.max(1,Math.round(raw.length/1024))+" KB":"empty");});
 let txt="🗄️ Save files — "+parts.join(" · ")+"."+
  (deadFilesCleaned?" Cleaned up "+deadFilesCleaned+" dead save file(s).":" No dead save files found.");
 el.textContent=txt;
 if(navigator.storage&&navigator.storage.estimate)
  navigator.storage.estimate().then(est=>{
   if(!est||!est.quota||!document.body.contains(el))return;
   el.textContent=txt+" This game's storage: "+
    (Math.round((est.usage||0)/104857.6)/10)+" MB used of "+
    Math.round(est.quota/1048576)+" MB available.";}).catch(()=>{});}
function openSettings(origin,how){menuOrigin=origin;renderSettings();openMenu("settings");
 if(how){const d=$("setHow");if(d){d.open=true;setTimeout(()=>d.scrollIntoView({behavior:"smooth",block:"start"}),60);}}}
function returnToMain(){if(startupReturn)showStartDesktop(true);
 else{refreshMain();showView("main");}}
function menuBack(){if(menuView==="gameinfo"){showView("settings");return;}
 if(menuView==="settings"||menuView==="slots"){
  if(menuOrigin==="pause"||slotsOrigin==="pause"&&menuView==="slots")showView("pause");
  else if(menuOrigin==="game"&&menuView==="settings")closeMenu(true);
  else returnToMain();}
 else if(menuView==="new")returnToMain();
 else if(menuView==="pause")closeMenu(true);
 else if(menuView==="main"&&enteredGame&&!S.over)closeMenu(true);}
document.querySelectorAll("[data-gm-back]").forEach(b=>b.onclick=menuBack);
$("gmContinue").onclick=()=>manualContinue();
$("gmNewBtn").onclick=()=>{renderNew();showView("new");};
$("gmSlotsBtn").onclick=()=>{slotsOrigin="main";menuOrigin="main";renderSlots();showView("slots");};
$("gmSettingsBtn").onclick=()=>openSettings("main",false);
$("gmHowBtn").onclick=()=>openSettings("main",true);
$("gmResume").onclick=()=>closeMenu(true);
$("gmPauseSettings").onclick=()=>openSettings("pause",false);
$("gmPauseSave").onclick=()=>{slotsOrigin="pause";renderSlots();showView("slots");};
$("gmHome").onclick=()=>{if(enteredGame)save();menuOrigin="main";showStartDesktop(true);};
$("showUiBtn").onclick=()=>setClean(false);
document.addEventListener("pointerdown",()=>{audioUnlocked=true;
 if(SETTINGS.music)startMusic();if(AC&&AC.state==="suspended")AC.resume();},{once:true});
applySettings();
function canvasPos(e){const r=cv.getBoundingClientRect();
 const scale=cv.height*camZoom/560;
 const px=(e.clientX-r.left)*(cv.width/r.width),py=(e.clientY-r.top)*(cv.height/r.height);
 return{x:px/scale+camX,y:py/scale+camY};}
const camPointers=new Map();let pinch=null,pinchUsed=false;
let rotClickSuppressUntil=0;
/* ⭕➡️ PRESS OUTSIDE THE CIRCLE TO EXIT (Corey): while the
   rotating circle/wheel is up, a plain PRESS (tap, no drag)
   OUTSIDE the circle closes it — that is how he gets out of
   this mode, same as the big red ✕ EXIT button above the
   circle. A touch-DRAG still rotates wherever it starts —
   inside the circle, right outside it, below it where the old
   black buttons used to be, or on the top bar / panels — and
   the little red ball rides round the wheel to wherever he
   points, so dragging outside never gets cut off by the exit.
   A plain press inside/on the wheel just points the red ball
   there and stays in the mode. A second finger or palm landing
   outside while he drags is ignored, never a pinch-cancel, and
   a browser pointercancel keeps the angle and the circle. */
function exitRotateMode(sc){
 const c2=sc;clearFurnSel();dragging=null;suppressTap=true;
 rotClickSuppressUntil=Date.now()+900;
 beep(520,.12,"triangle",.04);autoSaveNow();
 logMsg("✕ EXIT — out of rotate mode. "+c2.label+" left at ⟳ "+normRot(c2.rot)+"° ↔ Spin "+normRot(c2.lon)+"° ↕ Pitch "+normRot(c2.lat)+"°"
  +(normSw(c2.sw)!==1?" 🟡 width "+Math.round(normSw(c2.sw)*100)+"%":"")
  +(normSh(c2.sh)!==1?" 🔴 height "+Math.round(normSh(c2.sh)*100)+"%":"")
  +(normSd(c2.sd)!==1?" 🔵 depth "+Math.round(normSd(c2.sd)*100)+"%":"")
  +" · "+physTxt(c2)
  +" in "+c2.zoneLabel+" — saved. Press and hold it any time to move it again.","good");}
function beginRotPress(e){
 const p0=canvasPos(e),sc=selClaim();
 if(!sc)return false;
 const fg=furnGeom(sc);
 const inRect=r=>p0.x>=r.x-8*fg.u&&p0.x<=r.x+r.w+8*fg.u&&p0.y>=r.y-8*fg.u&&p0.y<=r.y+r.h+8*fg.u;
 /* ✕ EXIT fires on the PRESS itself — no clean-tap trick, no
    drag-to-rotate from the button — so Corey can always get out */
 if(inRect(fg.exit)){exitRotateMode(sc);return true;}
 /* the little shrink arrows (yellow width / red height)
    keep their big invisible touch spots */
 const padHit=fg.pads
  .map(pd=>({pd:pd,d:Math.hypot(p0.x-pd.x,p0.y-pd.y)}))
  .filter(o=>o.d<=o.pd.hitR).sort((m,n)=>m.d-n.d)
  .map(o=>o.pd)[0];
 rotDrag={zoneKey:sc.zoneKey,name:sc.name,circleR:fg.R,
  axis:padHit?padHit.axis:"touch",dir:padHit?padHit.dir:0,
  side:padHit?(padHit.side||0):0,grabSw:normSw(sc.sw),grabSh:normSh(sc.sh),
  grabSd:normSd(sc.sd),
  grabWx:p0.x,grabWy:p0.y,lastWx:p0.x,lastWy:p0.y,moved:false,
  /* plain press out here (past the wheel + its red ball) exits
     the mode on let-go; dragging from out here still rotates */
  outsideCircle:Math.hypot(p0.x-fg.cx,p0.y-fg.cy)>fg.R+18*fg.u,
  grabAng:Math.atan2(p0.y-fg.cy,p0.x-fg.cx),rollW:0,rollSign:1,
  grabRot:normRot(sc.rot),grabLon:normRot(sc.lon),grabLat:normRot(sc.lat),
  touchRot:normRot(sc.rot),touchLon:normRot(sc.lon),touchLat:normRot(sc.lat)};
 /* 🔴 wherever he points, the little red ball on the wheel
    goes to that side straight away (shrink-arrow presses and
    EXIT do not move it) */
 if(!padHit)pointWheelBall(sc,p0.x,p0.y);
 dragging=null;beep(660,.09,"triangle",.035);
 return true;}
function rotCircleUp(){return furnSel&&!furnDrag&&furnPhase!=="place"
 &&enteredGame&&!pcOpen&&$("overlay").hidden&&$("gameMenu").hidden
 &&!!selClaim();}
/* touches that land OFF the canvas (top bar ticker/pause/speed,
   room panel, any overlay button) while the circle is up are
   outside the circle: a plain press there exits the mode, a
   drag there rotates — they never open a menu mid-rotate */
document.addEventListener("pointerdown",e=>{
 if(e.target===cv||!rotCircleUp())return;
 if(rotDrag){e.preventDefault();e.stopPropagation();return;}
 e.preventDefault();e.stopPropagation();
 rotClickSuppressUntil=Date.now()+900;
 camPointers.clear();pinch=null;pinchUsed=false;
 camPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 try{cv.setPointerCapture(e.pointerId);}catch(err){}
 beginRotPress(e);},true);
document.addEventListener("click",e=>{
 if(Date.now()<rotClickSuppressUntil&&e.target!==cv){
  e.preventDefault();e.stopPropagation();}},true);
cv.addEventListener("pointerdown",e=>{
 /* a second finger/palm outside the circle while rotating is
    ignored — it never pinch-cancels or closes the circle */
 if(rotDrag&&!e.isPrimary){e.preventDefault();return;}
 if(e.isPrimary){camPointers.clear();pinch=null;pinchUsed=false;}
 camPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 try{cv.setPointerCapture(e.pointerId);}catch(err){}
 if(camPointers.size===2){const pts=[...camPointers.values()];
   pinch={d:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),zoom:camZoomTarget};
   pinchUsed=true;dragging=null;}
 else if(camPointers.size===1){dragging={x:e.clientX,y:e.clientY,cam:camX,camY:camY,moved:false};
  if(furnSel&&!furnDrag&&enteredGame&&!pcOpen&&$("overlay").hidden&&$("gameMenu").hidden){
   const sc=selClaim();
   if(sc){
    if(furnPhase!=="place"){
     /* ROTATING: touch and drag ANYWHERE — on the item, inside
        the circle, or right outside it — to rotate/spin it any
        direction, red ball following his finger round the
        wheel. A plain press OUTSIDE the circle (or the red
        ✕ EXIT button above it) closes it and exits the mode. */
     if(beginRotPress(e))return;
    }
    clearFurnSel();} /* placing phase only: in rotate phase a plain outside press exits via beginRotPress/pointerup, a drag rotates */
   else clearFurnSel();}
  if(enteredGame&&!pcOpen&&!bedConfirmKind&&$("overlay").hidden&&$("gameMenu").hidden&&!roomPanelOpen()){
   const p=canvasPos(e),fg=escGeom();
   const fireHit=fg&&p.x>fg.x0-8&&p.x<fg.x1+8&&p.y>towerTopY()-30&&p.y<518;
   const roomHit=S.rooms.find(rm=>{const q=roomRect(rm);return p.x>q.x&&p.x<q.x+q.w&&p.y>q.y&&p.y<q.y+q.h;});
   const baseHit=p.y>=525?basementBlockAt(p.x,p.y):null;
   const itemHit=fireHit?null:itemHitAt(p.x,p.y);
   const charHit=fireHit?null:charHitAt(p.x,p.y);
   const hold=fireHit?{kind:"fire",x:e.clientX,y:e.clientY,wx:p.x,wy:p.y}
     :charHit?{kind:"char",key:charHit.key,
       x:e.clientX,y:e.clientY,wx:p.x,wy:p.y}
     :itemHit?{kind:"item",zoneKey:itemHit.zoneKey,name:itemHit.name,
       x:e.clientX,y:e.clientY,wx:p.x,wy:p.y}
     :baseHit?{kind:"basement",id:baseHit,x:e.clientX,y:e.clientY,wx:p.x,wy:p.y}
     :roomHit?{kind:"room",id:roomHit.id,x:e.clientX,y:e.clientY,wx:p.x,wy:p.y}:null;
   if(hold){placeHold=hold;
    hold.timer=setTimeout(()=>{if(placeHold!==hold)return;placeHold=null;dragging=null;
     if(hold.kind==="char"){
       const en=charEntryByKey(hold.key,true);
       if(en)pickupChar(en,hold.wx,hold.wy);}
     else if(hold.kind==="item"){
       const c=(itemClaims[hold.zoneKey]||{})[hold.name];
       if(c){furnDrag={claim:c,label:c.label,zoneLabel:c.zoneLabel,
         wx:hold.wx,wy:hold.wy,grabWx:hold.wx,grabWy:hold.wy,
         dx:c.dx,dy:c.dy,grabDx:c.dx,grabDy:c.dy,grabRot:normRot(c.rot),
         grabLon:normRot(c.lon),grabLat:normRot(c.lat)};
        selectFurn(c,"place");
        beep(660,.12,"triangle",.04);
        logMsg("✋ "+c.label+" picked up in "+c.zoneLabel+" — drag it where you want it, then LET GO: it puts down there on its squares, saved — then TOUCH IT AND DRAG your finger on/around it to rotate and spin it any direction: left/right spins it sideways, up/down pitches it, dragging round it rolls it right around, full 360° every way. Only the little shrink arrows show round it — 🔴 ▲ ▼ RED arrows shrink it and unshrink it top-to-bottom (drag in to shrink, out to unshrink/expand) and ▶ ◀ two YELLOW arrows pointing INWARDS along its bottom edge do the width: drag a yellow arrow inwards to shrink the width in, drag it back outwards to expand the width (tap for 10% steps), and 🔵 ↗ ↙ BLUE diagonal arrows do its DEPTH front-to-back — every piece of furniture and grabbable item is a physical thing now with width, depth and height — the grid squares under it are 0.1 by 0.1 by 0.1 by 0.1, so you can place it exactly, and a CIRCLE connects all the main rotating points (🟢 green spin points left/right, 🔴 red points top/bottom) with a gold direction arrow following your finger, so you know where you are rotating and which direction you are going — the other rings and axes stay BEHIND THE SCREEN — with a big red ✕ EXIT button above the circle to press to get out of this mode, and the black buttons underneath hidden in the background. Press and hold any item in any room to move it; hold an empty part of a room to move the room itself. A quick tap still uses the item like normal.","good");}}
     else if(hold.kind==="basement"){basementDrag={id:hold.id,wx:hold.wx,wy:hold.wy};
       const def=BASE_DEFS[hold.id];
       logMsg("✋🏚️ Picked up "+def.icon+" "+def.label+" ("+basementBlock(hold.id).span+" squares) — 🟩 green slots show every place it can go on all "+basementDepth()+" basement levels, and 🟨 gold ⇄ rooms are the ones it can swap with: same size swaps straight over, a bigger room only swaps with a smaller one when clear squares beside it make the footprint match the bigger room. Drag and let go on a green slot or a gold room.");}
     else if(hold.kind==="fire"){fireDrag={col:fireEscapeCol(),wx:hold.wx,wy:hold.wy};firePlaceMode=true;
       logMsg("✋ Dragging the fire escape — slide it along the building and let go where you want it. ✕ Done in its menu clears placement mode.");}
     else{const rm=S.rooms.find(x=>x.id===hold.id);
       roomDrag={id:hold.id,wx:hold.wx,wy:hold.wy,overId:hold.id,sx0:hold.x,sy0:hold.y};swapFromId=hold.id;
       S.sel={kind:"room",id:hold.id};roomSwapListOpen=false;roomMenuTab="root";renderRoomMenu();
       logMsg("✋ Picked up "+(rm?roomSizeTxt(rm)+" Room "+rm.num:"room")+" — press and hold moves buildings: drag it onto blank blocks to move in (any size fits a long enough row of blanks), or onto a same-size room to swap (lines match up). Double-tap a room for its inventory. Press and hold any item instead — bed, coffin, couch, table, anything — to move that item around its room.");}
    },340);}}}});
cv.addEventListener("pointermove",e=>{
 if(placeHold&&Math.hypot(e.clientX-placeHold.x,e.clientY-placeHold.y)>9){
   clearTimeout(placeHold.timer);placeHold=null;}
 if(rotDrag){const p=canvasPos(e),
    c=(itemClaims[rotDrag.zoneKey]||{})[rotDrag.name];
   if(c){const ctr=itemCenter(c),u=wheelU();
    const prevX=rotDrag.lastWx==null?rotDrag.grabWx:rotDrag.lastWx,
     prevY=rotDrag.lastWy==null?rotDrag.grabWy:rotDrag.lastWy;
    if(Math.hypot(p.x-rotDrag.grabWx,p.y-rotDrag.grabWy)
      >(rotDrag.axis==="touch"?4:11)*u)
     rotDrag.moved=true;
    /* 🔴 the little red ball rides round the wheel to wherever
       his finger points as he moves the wheel, inside the
       circle or right outside it */
    if(rotDrag.axis==="touch")pointWheelBall(c,p.x,p.y);
    if(rotDrag.moved){
     if(rotDrag.axis==="sw"){
      /* 🟡 YELLOW arrows: drag inwards to shrink the width
         in, back outwards to expand the width */
      const inward=(rotDrag.side<0?(p.x-rotDrag.grabWx)
        :(rotDrag.grabWx-p.x))/u;
      setItemSw(c,(rotDrag.grabSw||1)-inward*.004);}
     else if(rotDrag.axis==="sh"){
      /* 🔴 RED arrows: drag the top/bottom arrow inwards to
         shrink it, back outwards to unshrink/expand it */
      const inward=(rotDrag.side<0?(p.y-rotDrag.grabWy)
        :(rotDrag.grabWy-p.y))/u;
      setItemSh(c,(rotDrag.grabSh||1)-inward*.004);}
     else if(rotDrag.axis==="sd"){
      /* 🔵 BLUE diagonal arrows: drag outwards along the depth
         direction to make it deeper, inwards to make it
         shallower front-to-back */
      const sgn=rotDrag.side<0?-1:1;
      const outward=sgn*((p.x-rotDrag.grabWx)*.62
        -(p.y-rotDrag.grabWy)*.78)/u;
      setItemSd(c,(rotDrag.grabSd||1)+outward*.004);}
     else if(rotDrag.axis==="touch"){
      /* ✋🔄 TOUCH AND DRAG ON THE ITEM (Corey): where the finger
         drags decides how it turns, any direction, full 360°
         every way — drag LEFT/RIGHT through it and it spins
         right around sideways (yaw), drag UP/DOWN and it
         pitches forwards/back over the top, drag the finger
         ROUND it (round its centre, like turning a wheel) and
         it rolls/spins round with the finger. Diagonal drags
         mix the turns. Raw angles accumulate on rotDrag so the
         0/90/180/270 snap never traps a slow drag. */
      const dx=(p.x-prevX)/u,dy=(p.y-prevY)/u; /* screen px */
      const mx=(p.x+prevX)/2-ctr.x,my=(p.y+prevY)/2-ctr.y;
      const rLen=Math.hypot(mx,my);
      let rollW=0,dAng=0;
      if(rLen/u>14&&(dx||dy)){
       const rx=mx/rLen,ry=my/rLen;
       const radial=dx*rx+dy*ry,tangent=-dx*ry+dy*rx;
       const ratio=Math.abs(tangent)
        /(Math.abs(tangent)+Math.abs(radial)+.0001);
       if(ratio>.62)rollW=Math.min(1,(ratio-.62)/.38);
       dAng=(Math.atan2(p.y-ctr.y,p.x-ctr.x)
        -Math.atan2(prevY-ctr.y,prevX-ctr.x))*180/Math.PI;
       while(dAng>180)dAng-=360;while(dAng<-180)dAng+=360;
       /* ⭕➡️ OUTSIDE THE CIRCLE the same finger travel round it
          is a smaller angle the further out he presses, so scale
          the roll back up: dragging round OUTSIDE turns it just
          as fast as dragging round ON the circle, never sluggish */
       if(rotDrag.circleR>0&&rLen>rotDrag.circleR)
        dAng*=Math.min(4,rLen/rotDrag.circleR);}
      rotDrag.rollW=rollW;
      if(dAng)rotDrag.rollSign=dAng>0?1:-1;
      rotDrag.touchLon=(rotDrag.touchLon||0)+dx*.9*(1-rollW);
      rotDrag.touchLat=(rotDrag.touchLat||0)+dy*.9*(1-rollW);
      rotDrag.touchRot=(rotDrag.touchRot||0)+dAng*rollW;
      c.lon=snapAngle(rotDrag.touchLon);
      c.lat=snapAngle(rotDrag.touchLat);
      c.rot=snapAngle(rotDrag.touchRot);
      writeItemAngles(c);}}
    rotDrag.lastWx=p.x;rotDrag.lastWy=p.y;}
   if(camPointers.has(e.pointerId))camPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   return;}
 if(furnDrag){const p=canvasPos(e);furnDragTo(p.x,p.y);
   if(camPointers.has(e.pointerId))camPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   return;}
 if(basementDrag){const p=canvasPos(e);basementDrag.wx=p.x;basementDrag.wy=p.y;
   if(camPointers.has(e.pointerId))camPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   return;}
 if(roomDrag||fireDrag){const p=canvasPos(e);
   if(roomDrag){if(panelHoldTimer&&Math.hypot(e.clientX-roomDrag.sx0,e.clientY-roomDrag.sy0)>14){
      clearTimeout(panelHoldTimer);panelHoldTimer=null;}
     roomDrag.wx=p.x;roomDrag.wy=p.y;
     const over=S.rooms.find(rm=>{const q=roomRect(rm);return p.x>q.x&&p.x<q.x+q.w&&p.y>q.y&&p.y<q.y+q.h;});
     roomDrag.overId=over?over.id:null;}
   if(fireDrag){fireDrag.wx=p.x;fireDrag.wy=p.y;fireDrag.col=nearestEscCol(p.x);}
   if(camPointers.has(e.pointerId))camPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   return;}
 if(camPointers.has(e.pointerId))camPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(!pinch&&!dragging)return;
 const r0=cv.getBoundingClientRect();
 if(pinch&&camPointers.size>=2){const pts=[...camPointers.values()];
   const d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
   if(d>10&&pinch.d>10){setCamZoom(pinch.zoom*d/pinch.d,
     (pts[0].x+pts[1].x)/2-r0.left,(pts[0].y+pts[1].y)/2-r0.top);
     camX=camTarget;camY=camYTarget;camZoom=camZoomTarget;}
   return;}
 if(!dragging)return;
 const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
 if(Math.hypot(dx,dy)>9)dragging.moved=true;
 if(dragging.moved){const scaleCss=(stageCssH||r0.height)*camZoomTarget/560;
   camX=camTarget=clamp(dragging.cam-dx/scaleCss,0,camMaxX());
   camY=camYTarget=camClampY(dragging.camY-dy/scaleCss);
}});
function camPointerEnd(e){camPointers.delete(e.pointerId);if(camPointers.size<2)pinch=null;}
cv.addEventListener("pointercancel",e=>{camPointerEnd(e);dragging=null;
 if(placeHold){clearTimeout(placeHold.timer);placeHold=null;}
 if(panelHoldTimer){clearTimeout(panelHoldTimer);panelHoldTimer=null;}
 suppressTap=false;
 if(rotDrag){/* browser cancelled the touch (finger slid off /
    palm / gesture): keep the angle he dragged to and keep the
    circle up — it never snaps back or closes */
   const c=(itemClaims[rotDrag.zoneKey]||{})[rotDrag.name];
   if(c)writeItemAngles(c);rotDrag=null;autoSaveNow();}
 if(furnDrag){const c=furnDrag.claim,store=itemStoreFor(c.zoneKey,true);
   c.dx=furnDrag.grabDx;c.dy=furnDrag.grabDy;c.rot=furnDrag.grabRot||0;
   c.lon=furnDrag.grabLon||0;c.lat=furnDrag.grabLat||0;
   if(store)store[c.name]=itemSv(c,furnDrag.grabDx,furnDrag.grabDy);
   c.x=c.defRect.x+c.dx;c.y=c.defRect.y+c.dy;
   syncCharClaim(c); /* 🎮 cancelled drag: character back where they were */
   furnDrag=null;furnPhase="rotate";
   try{sceneCache.sig="";sceneCache.sigAt=0;}catch(e){}
   syncRotBar();}
 roomDrag=null;fireDrag=null;basementDrag=null;if(camPointers.size===0)pinchUsed=false;});
cv.addEventListener("wheel",e=>{e.preventDefault();const r=cv.getBoundingClientRect();
 setCamZoom(camZoomTarget*(e.deltaY<0?1.13:1/1.13),e.clientX-r.left,e.clientY-r.top);
 camX=camTarget;camY=camYTarget;camZoom=camZoomTarget;},{passive:false});
window.addEventListener("pointerup",e=>{camPointers.delete(e.pointerId);
 if(camPointers.size<2)pinch=null;if(camPointers.size===0)pinchUsed=false;});
window.addEventListener("pointercancel",e=>{camPointers.delete(e.pointerId);
 if(camPointers.size<2)pinch=null;if(camPointers.size===0){pinchUsed=false;dragging=null;}});
window.addEventListener("blur",()=>{camPointers.clear();pinch=null;pinchUsed=false;dragging=null;});
cv.addEventListener("pointerup",e=>{
 camPointerEnd(e);
 if(placeHold){clearTimeout(placeHold.timer);placeHold=null;}
 if(panelHoldTimer){clearTimeout(panelHoldTimer);panelHoldTimer=null;}
 if(suppressTap){suppressTap=false;dragging=null;return;}
 if(rotDrag){const rd=rotDrag;rotDrag=null;dragging=null;
   const c=(itemClaims[rd.zoneKey]||{})[rd.name];
   if(rd.axis==="touch"&&!rd.moved){
    /* ⭕ plain PRESS OUTSIDE the circle closes it — Corey exits
       rotate mode that way (item stays saved exactly as turned).
       A plain press inside/on the wheel only pointed the little
       red ball there, so he stays in the mode. */
    if(rd.outsideCircle&&c){exitRotateMode(c);
     suppressTap=false; /* this let-go IS the exit press — do not
      swallow his next tap */}
    return;}
   /* plain tap on a shrink arrow (no drag) = one 10% step */
   if(c&&!rd.moved&&rd.dir){
    if(rd.axis==="sw"){
     /* 🟡 tap either YELLOW arrow: shrink the width a step,
        at the smallest width taps expand it back up step by
        step, at the biggest taps shrink it again */
     const w0=normSw(c.sw);
     if(w0<=.2)yellowSwDir=1;else if(w0>=2)yellowSwDir=-1;
     setItemSw(c,w0+yellowSwDir*.1);
     const w1=normSw(c.sw);
     if(w1<=.2)yellowSwDir=1;else if(w1>=2)yellowSwDir=-1;}
    else if(rd.axis==="sh"){
     /* 🔴 tap either RED arrow: shrink it a step, at the
        smallest taps unshrink it back up, at the biggest
        taps shrink it again */
     const h0=normSh(c.sh);
     if(h0<=.2)redShDir=1;else if(h0>=2)redShDir=-1;
     setItemSh(c,h0+redShDir*.1);
     const h1=normSh(c.sh);
     if(h1<=.2)redShDir=1;else if(h1>=2)redShDir=-1;}
    else if(rd.axis==="sd"){
     /* 🔵 tap either BLUE diagonal arrow: shallower a step,
        at the shallowest taps make it deeper again */
     const d0=normSd(c.sd);
     if(d0<=.2)blueSdDir=1;else if(d0>=2)blueSdDir=-1;
     setItemSd(c,d0+blueSdDir*.1);
     const d1=normSd(c.sd);
     if(d1<=.2)blueSdDir=1;else if(d1>=2)blueSdDir=-1;}
    }
   if(c&&rd.moved&&rd.axis==="sw")
    yellowSwDir=normSw(c.sw)>=(rd.grabSw||1)?1:-1;
   if(c&&rd.moved&&rd.axis==="sh")
    redShDir=normSh(c.sh)>=(rd.grabSh||1)?1:-1;
   if(c&&rd.moved&&rd.axis==="sd")
    blueSdDir=normSd(c.sd)>=(rd.grabSd||1)?1:-1;
   beep(520,.12,"triangle",.04);autoSaveNow();
   if(c){const ax=rd.axis||"rot";
    logMsg(ax==="sw"
     ?"🟡▶◀ "+c.label+" is now "+Math.round(normSw(c.sw)*100)
      +"% width — saved there. BOTH bottom arrows are YELLOW: drag a yellow arrow inwards to shrink the width in, drag it back outwards to expand the width, or tap it for a 10% step. 🔴 Red arrows shrink/unshrink it top-to-bottom, and ✋ touch the item itself and drag your finger on/around it to rotate and spin it any direction. Press the red ✕ EXIT button above the circle when it sits right."
     :ax==="sd"
     ?"🔵↗↙ "+c.label+" is now "+Math.round(normSd(c.sd)*100)
      +"% depth — "+physTxt(c)+" — saved there. The BLUE diagonal arrows do the DEPTH: drag a blue arrow outwards to make it deeper front-to-back, inwards to make it shallower, or tap it for a 10% step. 🟡 Yellow arrows do the width, 🔴 red arrows shrink/unshrink it top-to-bottom, and ✋ touch the item itself and drag your finger on/around it to rotate and spin it any direction. Press the red ✕ EXIT button above the circle when it sits right."
     :ax==="sh"
     ?"🔴▲▼ "+c.label+" is now "+Math.round(normSh(c.sh)*100)
      +"% height — saved there. The RED arrows shrink and unshrink it: drag the top or bottom red arrow inwards to shrink it, drag it back outwards to unshrink/expand it, or tap it for a 10% step. 🟡 Yellow arrows do the width, and ✋ touch the item itself and drag your finger on/around it to rotate and spin it any direction. Press the red ✕ EXIT button above the circle when it sits right."
     :"✋🔄 "+c.label+" rotated by touch-drag — ⟳ Roll "
     +normRot(c.rot)+"° · ↔ Spin "+normRot(c.lon)+"° · ↕ Pitch "
     +normRot(c.lat)+"° — saved there. Touch it and drag your finger LEFT/RIGHT to spin it sideways, UP/DOWN to pitch it, or drag round it to roll and spin it right around — any direction depending where you drag it to, full 360° every way — the circle connects all the main rotating points, the gold arrow shows which direction you are going, and the 🔴 little red ball on the wheel sits at the direction you last pointed. 🟡 Yellow arrows do the width, 🔴 red arrows shrink/unshrink it top-to-bottom. Press OUTSIDE the circle (or the red ✕ EXIT button above it) when it sits right to close it and exit; to move it again, press and hold it.","good");}
   return;}
 if(furnDrag){const d=furnDrag;furnDrag=null;dragging=null;
   finishCharPlace(d.claim); /* 🎮 feet land on the floor depth */
   try{sceneCache.sig="";sceneCache.sigAt=0;}catch(e){}
   selectFurn(d.claim,"rotate");
   beep(520,.12,"triangle",.04);
   logMsg("✋ "+d.label+" put down in "+d.zoneLabel+" at ⟳ "+normRot(d.claim.rot)+"° ↔ Spin "+normRot(d.claim.lon)+"° ↕ Pitch "+normRot(d.claim.lat)+"° — saved there. Now TOUCH IT AND DRAG your finger on/around it to rotate and spin it any direction — left/right spins it sideways, up/down pitches it, dragging round it rolls it right around, full 360° every way. Only the little shrink arrows show round it — 🔴 ▲ ▼ RED arrows shrink it and unshrink it top-to-bottom (drag in to shrink, out to unshrink/expand), 🟡 ▶ ◀ both YELLOW arrows pointing inwards along its bottom edge do the width — drag in to shrink the width in, back out to expand the width — 🔵 ↗ ↙ BLUE diagonal arrows do its DEPTH front-to-back (it is a physical thing now: width, depth and height, "+physTxt(d.claim)+") — and the CIRCLE round it connects all the main rotating points (🟢 green spin points left/right, 🔴 red points top/bottom), with a gold direction arrow following your finger so you know where you are rotating and which direction you are going, and a 🔴 little red ball ON the wheel that moves round it to wherever you point — the ball shows the direction, and stays where you last pointed. Angles snap flat at 0°/90°/180°/270°. The black bar is gone — a big red ✕ EXIT button sits above the circle in its spot, and the black buttons underneath are hidden in the background. Press OUTSIDE the circle (or ✕ EXIT) to close it and get out of this mode; to move it again, press and hold it.","good");
   autoSaveNow();return;}
 if(basementDrag){const d=basementDrag;basementDrag=null;dragging=null;
   const cell=basementCellAt(d.wx,d.wy);
   moveBasementBlock(d.id,cell.col,cell.row,basementBlockAt(d.wx,d.wy));return;}
 if(roomDrag){const d=roomDrag;roomDrag=null;dragging=null;
   if(d.overId!=null&&d.overId!==d.id)swapRooms(d.id,d.overId);
   else renderRoomMenu();
   return;}
 if(fireDrag){const d=fireDrag;fireDrag=null;dragging=null;
   S.sel={kind:"fireEscape"};placeFireEscape(d.col);renderRoomMenu();return;}
 if(pinchUsed){if(camPointers.size===0)pinchUsed=false;dragging=null;return;}
 const wasDrag=dragging&&dragging.moved;dragging=null;if(wasDrag)return;
 /* 👆👆 DOUBLE-TAP a room (hunter rooms AND basement rooms like the
    freezer) = its tab/panel pops up, same as hold — change it, edit
    it, pay to upgrade it one square. Single tap still walks/selects. */
 if(enteredGame&&!pcOpen&&!bedConfirmKind&&$("overlay").hidden&&$("gameMenu").hidden
    &&swapFromId==null&&!basementMoveId&&!carriedBody()
    &&!S.spirit.sleeping&&!S.spirit.officeResting){
  const dp=canvasPos(e);
  const dBase=dp.y>=525?basementBlockAt(dp.x,dp.y):null;
  const dSpecial=!dBase&&dp.x>DINING.x&&dp.x<DINING.x+DINING.w&&dp.y>DINING.y&&dp.y<DINING.y+DINING.h?"dining"
    :!dBase&&dp.x>BACK_ELEV_SHAFT.colL&&dp.x<BACK_ELEV_SHAFT.colR&&dp.y>towerTopY()-220&&dp.y<518?"backElevator":null;
  const dRoom=dBase||dSpecial?null:S.rooms.find(rm=>{const q=roomRect(rm);
    return dp.x>q.x&&dp.x<q.x+q.w&&dp.y>q.y&&dp.y<q.y+q.h;});
  const templeZone=dBase==="temple"&&((dp.x>BED.x-20&&dp.x<BED.x+BED.w+20)
    ||Math.abs(dp.x-CIRCLE.x)<120);
  const bodyNear=S.guests.some(g=>((g.state==="dead"&&bodyEligible(g))||koEligible(g))
    &&Math.hypot(g.x-dp.x,entityY(g)-46-dp.y)<76);
  const key=templeZone||bodyNear?null:dBase?"base:"+dBase:dSpecial?"special:"+dSpecial:dRoom?"room:"+dRoom.id:null;
  if(key){
   const nowMs=performance.now();
   if(lastRoomTap&&lastRoomTap.key===key&&nowMs-lastRoomTap.at<460
      &&Math.hypot(dp.x-lastRoomTap.x,dp.y-lastRoomTap.y)<110){
    lastRoomTap=null;
    if(roomPanelOpen())closeRoomMenu();
    cancelPlayerOrders(true);
    S.spirit.tx=S.spirit.x;S.spirit.tfloor=S.spirit.floor;
    if(dBase)openBasementOptions(dBase);
    else if(dSpecial){S.sel={kind:dSpecial};swapFromId=null;renderRoomMenu();beep(520,.12,"triangle",.04);}
    else openRoomOptions(dRoom.id,"panel");
    return;}
   lastRoomTap={key:key,at:nowMs,x:dp.x,y:dp.y};
  }else lastRoomTap=null;
 }
 /* 🎮 controlling a person/monster: tap a floor spot and THEY
    walk there like the main character; tap another person or
    monster to switch to them; tap yourself to take back
    control. Double-tap room inventory above still works. */
 if(controlChar&&enteredGame&&!pcOpen&&!bedConfirmKind
  &&$("overlay").hidden&&$("gameMenu").hidden
  &&swapFromId==null&&!basementMoveId&&!carriedBody()
  &&!S.spirit.sleeping&&!S.spirit.officeResting){
  const cp=canvasPos(e);
  const controlled=charEntryByKey(controlChar,true);
  if(!controlled)controlChar=null;
  else{
   const hit=charHitAt(cp.x,cp.y);
   if(hit&&hit.key==="player"){clearControlChar();return;}
   if(hit&&hit.key!==controlChar){
    if(hit.sel){S.sel=hit.sel;swapFromId=null;
     $("roomMenu").hidden=true;renderSel();}
    setControlChar(hit.key);return;}
   if(hit)return; /* tapped who he already has */
   if(roomPanelOpen())closeRoomMenu();
   sendCharTo(controlled,cp.x,floorFromTapY(cp.y,cp.x),cp.y);
   return;}}
 if(roomPanelOpen())closeRoomMenu();
 if(bedConfirmKind&&$("bedConfirm").hidden)hideBedConfirm();
 if(bedConfirmKind)return;
 const p=canvasPos(e),sp=S.spirit,cb=carriedBody();
 if(swapFromId==null&&p.x>OFFICE_TV.x-6+itemOff("main","officeTv").dx&&p.x<OFFICE_TV.x+OFFICE_TV.w+6+itemOff("main","officeTv").dx&&p.y>OFFICE_TV.y-8+itemOff("main","officeTv").dy&&p.y<OFFICE_TV.y+OFFICE_TV.h+4+itemOff("main","officeTv").dy){
   const sp2=S.spirit;
   if(sp2.sleeping){getUpTap(p);return;}
   if(sp2.officeResting||sp2.officeRestPending){tvIconsOpen=!tvIconsOpen;renderWorldIcons();
     beep(tvIconsOpen?880:520,.09,"sine",.03);
     if(tvIconsOpen)logMsg("📺 TV menu — 📹 watch cameras · 💻 office computer · ☀️ wake up. Press the TV again to hide them, or tap anywhere else to get up and walk there.","good");}
   else if(goOfficeBed()&&sp2.officeRestPending){tvIconsOpen=true;renderWorldIcons();}
   return;}
 if(swapFromId==null&&p.x>962+itemOff("main","radioLaptop").dx&&p.x<1038+itemOff("main","radioLaptop").dx&&p.y>424+itemOff("main","radioLaptop").dy&&p.y<482+itemOff("main","radioLaptop").dy){openRadioLaptop();return;} /* click the laptop on the radio table, like the office computer */
 const computerHit=(p.x>PC_DESK_X-6+itemOff("main","officeComputer").dx&&p.x<PC_DESK_X+62+itemOff("main","officeComputer").dx&&p.y>374+itemOff("main","officeComputer").dy&&p.y<464+itemOff("main","officeComputer").dy);
 if(computerHit&&swapFromId==null){
   openComputer();
   return;}
 if(!cb&&swapFromId==null&&p.x>BED.x-20&&p.x<BED.x+BED.w+20&&Math.abs(p.y-bedY())<190&&(sp.officeResting||sp.sleeping)){
   goActualBed();
   return;}
 if(swapFromId==null&&p.x>OFFICE_BED.x-10+itemOff("main","officeBed").dx&&p.x<OFFICE_BED.x+OFFICE_BED.w+14+itemOff("main","officeBed").dx&&p.y>376+itemOff("main","officeBed").dy&&p.y<472+itemOff("main","officeBed").dy&&sp.sleeping){
   goOfficeBed();return;}
 if((sp.officeResting||sp.sleeping)&&swapFromId==null&&!firePlaceMode){getUpTap(p);return;}
 if(p.x>OFFICE_BED.x-10+itemOff("main","officeBed").dx&&p.x<OFFICE_BED.x+OFFICE_BED.w+14+itemOff("main","officeBed").dx&&p.y>376+itemOff("main","officeBed").dy&&p.y<472+itemOff("main","officeBed").dy&&swapFromId==null){goOfficeBed();return;}
 if(cb&&swapFromId==null){
   if(Math.abs(p.y-ritualY())<200&&p.x>CIRCLE.x-110&&p.x<CIRCLE.x+110){orderCarryDest("circle");return;}
   if(p.y>525&&basementBlockAt(p.x,p.y)==="table"){orderCarryDest("table");return;}
   if(p.y>525&&basementBlockAt(p.x,p.y)==="morgue"){orderCarryDest("morgue");return;}
 }
 if(cb&&swapFromId==null&&Math.abs(p.x-sp.x)<66&&p.y>sp.y-126&&p.y<sp.y+8){
   bodyIconsOpen=!bodyIconsOpen;renderWorldIcons();
   if(bodyIconsOpen)logMsg(cb.state==="fainted"
     ?"🧑💫 You're carrying knocked-out "+cb.name+" — tap 🔪 to take them to the chopping board (then into the 🧊 freezer), or ⬇️ drop to put them down."
     :"🧑 You're carrying "+cb.name+" — tap a little icon over the body: 🕯️ basement temple altar, ❄️ morgue, 🔪 chopping board or ⬇️ drop. Or tap the spot itself.","good");
   return;}
 if(!cb&&swapFromId==null){
   const kg=S.guests.find(g=>knifePromptGuest(g)&&
     (Math.hypot(g.x-p.x,entityY(g)-46-p.y)<96||Math.hypot(g.x-p.x,entityY(g)-112-p.y)<82));
   if(kg){orderRoom0Knife(kg);return;}}
 if(!cb&&swapFromId==null&&Math.abs(p.x-CORE_HOME.coreX)<62&&Math.abs(p.y-(coreY()-132))<56){
   S.sel={kind:"core"};swapFromId=null;$("roomMenu").hidden=true;
   logMsg("🫀 Your core — in your bedroom, over your bed ("+Math.ceil(S.coreHP)+"/"+S.coreMax+"). Drawn guests climb the stairs and force your bedroom door to attack it; ALL your creatures drop everything and go for them. Mend it on the 🌑 Market.","good");
   renderSel();return;}
 if(!cb&&swapFromId==null&&p.x>BED.x-20&&p.x<BED.x+BED.w+20&&Math.abs(p.y-bedY())<190){goActualBed();return;}
 if(!cb&&swapFromId==null&&Math.abs(p.y-ritualY())<200&&p.x>CIRCLE.x-110&&p.x<CIRCLE.x+110&&
    (circleBodies().length||morgueBodies().length)){sacrificeAllBodies();return;}
 if(basementMoveId&&p.y>=525){
   const cell=basementCellAt(p.x,p.y),mid=basementMoveId,tid=basementBlockAt(p.x,p.y);
   if(tid===mid){
     basementMoveId=null;logMsg("✋ Move cancelled — "+BASE_DEFS[mid].icon+" "+BASE_DEFS[mid].label+" stays where it is.");return;}
   moveBasementBlock(mid,cell.col,cell.row,tid);return;}
 if(!cb&&swapFromId==null&&p.y>525&&!basementBlockAt(p.x,p.y)){
   const sp=basementSpaceAt(p.x,p.y);
   if(sp&&!sp.unlocked){
    const nowMs=performance.now();
    if(basementUnlockArm&&basementUnlockArm.col===sp.col&&basementUnlockArm.row===sp.row
       &&nowMs-basementUnlockArm.at<8000){unlockBasementSpace(sp.col,sp.row);return;}
    basementUnlockArm={col:sp.col,row:sp.row,at:nowMs};
    logMsg("🏚️🔒 Boarded-up EMPTY SPACE on basement level "+(sp.row+1)+" (2 squares) — like the boarded rooms up top, pay "+fmt$(basementSpaceCost())+" to unlock it and those squares become usable space for moving, swapping and upgrading rooms. Tap it again to pay.","good");
    beep(440,.14,"triangle",.04);return;}
   if(sp&&sp.unlocked){
    logMsg("🔓 Empty space on basement level "+(sp.row+1)+" — already unlocked and yours. Hold a basement room and drag it here, or upgrade a room into it.","good");
    cancelPlayerOrders(true);setPlayerTarget(BASE_GX+(sp.col+1)*BASE_SQ,-(sp.row+1));return;}}
 if(!cb&&swapFromId==null&&p.y>525){
   const bid=basementBlockAt(p.x,p.y);
   if(bid==="freezer"||bid==="temple"||bid==="morgue"||bid==="table"||bid==="decoy"||bid==="storage"){
     const q=basementRect(bid),def=BASE_DEFS[bid];
     S.sel={kind:bid==="storage"?"storage":bid};swapFromId=null;$("roomMenu").hidden=true;
     renderSel();
     cancelPlayerOrders(true);setPlayerTarget(q.x+q.w/2,q.floor);
     floater(q.x+q.w/2,q.y+18,def.icon,"#ffe9a8");
     logMsg(def.icon+" "+def.label+" — basement level "+(q.row+1)+", "+q.span+" squares. "+
      (bid==="freezer"?"The fridge is in here now as a walk-in freezer — the food is kept separate in Room 0. Blood and flesh stored: "+fridgeTxt()+". Cooks and the vampire come down here for it."
       :bid==="temple"?"Your sacrifice temple and your bedroom are down in the basement as ONE piece — altar, bed and core together, and the whole piece can be moved. Tap the bed to sleep, tap the altar with bodies to sacrifice, tap the core for its health."
       :bid==="storage"?"Food and storage only now — the fridge moved out to the walk-in freezer."
       :"Press once = go there · double-tap = its inventory (pay to upgrade one square, up to 4 maximum) · press and hold = move it."),"good");
     return;}}
 if(cb==null&&swapFromId==null&&p.x>CHILL_ROOM.x&&p.x<CHILL_ROOM.x+CHILL_ROOM.w
   &&p.y>CHILL_ROOM.y&&p.y<CHILL_ROOM.y+CHILL_ROOM.h
   &&!workerChillers().some(w=>Math.hypot(w.seat-p.x,CHILL_ROOM.y+CHILL_ROOM.h-64-p.y)<46)){
   S.sel={kind:"chillRoom"};swapFromId=null;$("roomMenu").hidden=true;renderSel();
   cancelPlayerOrders(true);setPlayerTarget(CHILL_ROOM.x+CHILL_ROOM.w/2,basementRect("relax").floor);
   floater(CHILL_ROOM.x+CHILL_ROOM.w/2,CHILL_ROOM.y+18,"🛋️☕📺","#b8fff2");
   logMsg("🛋️☕📺 The LOUNGE — underneath the walk-in freezer. This is where the people who work chill on their break: full sleep on the couch until they need to go back to work, coffee machine and TV, instead of cluttering up the front office. Ticket helpers chill here after the last tour til 10 PM, then leave and go home for the night; cleaners take their daytime break here. As the lounge gets bigger, a table goes in the second part. "+workersChillingTxt()+". There is no workers' bedroom any more — the working people go home at night, so fewer people are about and hunting is easier. Ella and her shop assistants go home at 7 PM, and the cook Slendermans still guard the core at night.","good");
   return;}
 if(cb==null&&swapFromId==null&&p.x>SECURITY_ROOM.x&&p.x<SECURITY_ROOM.x+SECURITY_ROOM.w
   &&p.y>SECURITY_ROOM.y&&p.y<SECURITY_ROOM.y+SECURITY_ROOM.h){
   for(let oi=0;oi<hiredCount("octopus");oi++){const st=octopusStation(oi);
    if(Math.hypot(st.x-p.x,st.y-6-p.y)<46){
     S.sel={kind:"staff",id:"octopus:"+oi};swapFromId=null;$("roomMenu").hidden=true;renderSel();
     cancelPlayerOrders(true);setPlayerTarget(SECURITY_ROOM.x+SECURITY_ROOM.w/2,basementRect("security").floor);
     floater(st.x,st.y-44,"🐙","#d8b4fe");
     const mon=securityStaff()[oi];
     logMsg(mon.icon+" "+mon.name+" the "+mon.kind+" — "+(mon.card==="dark"?"🖤 DARK card (the best at covering up and hiding for the monsters, and publishes better than the others)":"🤍 LIGHT card")+", working in the 🛡️ Security Room in the basement 24/7 beside your security drone. ⭐ Specialty: "+mon.spec+". 👀 Detecting people "+mon.detect+"/100 · 🎥 deleting footage "+mon.wipe+"/100 · 🫥 covering up "+mon.cover+"/100 · 📣 publishing "+mon.pub+"/100 (🔥 heat is "+Math.round(S.heat)+"/100 now). Wage "+fmt$(mon.wage)+" a day at dawn — fire them on their card in the 🤝 Hire tab in 🛒 Light Shop. It never sleeps and never goes home.","good");
     return;}}
   S.sel={kind:"securityRoom"};swapFromId=null;$("roomMenu").hidden=true;renderSel();
   cancelPlayerOrders(true);setPlayerTarget(SECURITY_ROOM.x+SECURITY_ROOM.w/2,basementRect("security").floor);
   floater(SECURITY_ROOM.x+SECURITY_ROOM.w/2,SECURITY_ROOM.y+18,"🛡️🛸","#a9e6ff");
   logMsg("🛡️🛸 The SECURITY ROOM — down in the basement, and that is the name of it, not a computer room, and no other one is made: all the security specialties are done in this one room — 👀 detecting people, 🎥 deleting / cleaning out footage, 🫥 covering up and hiding the monsters, 📣 publishing clean clips, 📹 watching every camera, 🚨 spotting police/security/hunters, 🔥 cooling heat and 🧹 cleaning out evidence. Your security drone is hidden in here working 24/7, day and night, never leaving its post. "+(securityStaff().length
     ?"Working in here too ("+securityStaff().length+"/"+SECURITY_MAX+"): "+securitySpecialtiesTxt()+". Team 👀 detecting "+securitySkillTotal("detect")+" · 🎥 deleting footage "+securitySkillTotal("wipe")+" · 🔥 heat "+Math.round(S.heat)+"/100. Press a monster for its card and skills; hire or fire them on their 🖤 dark / 🤍 light cards in the 🤝 Hire tab in 🛒 Light Shop."
     :"You can hire monsters to work in here too — 🤝 Hire tab in 🛒 Light Shop, on their 🖤 DARK / 🤍 LIGHT cards, up to "+SECURITY_MAX+" at once, picked by how good each is at 👀 detecting people and 🎥 deleting footage."),"good");
   return;}
 const roomHit=S.rooms.find(r=>{const q=roomRect(r);return p.x>q.x&&p.x<q.x+q.w&&p.y>q.y&&p.y<q.y+q.h;});
 const escTapG=escGeom();
 if(swapFromId==null&&escTapG&&p.x>escTapG.x0-8&&p.x<escTapG.x1+8&&p.y>towerTopY()-30&&p.y<518){
   openFireEscapePicker();return;}
 if(swapFromId!=null&&roomHit){
   if(roomHit.id===swapFromId){swapFromId=null;roomSwapListOpen=false;roomMenuTab="root";renderRoomMenu();
     logMsg("✋ Move cancelled — Room "+roomHit.num+" stays where it is.");return;}
   swapRooms(swapFromId,roomHit.id);return;
 }
 let best=null,bd=90;
 S.guests.forEach(g=>{
   if(g.bodyStage==="morgue")return;
   const gy=g.bodyStage==="playerCarried"?entityY(g)-96:g.state==="dead"?entityY(g)-14:entityY(g)-46;
   const gx=g.state==="dead"&&g.bodyStage!=="playerCarried"?g.x-30:g.x;
   const d=Math.hypot(gx-p.x,gy-p.y);if(d<bd){bd=d;best={kind:"guest",id:g.id};}});
 S.monsters.forEach(m=>{
   if(m.type==="doll"){
     dollsOf(m).forEach((d,i)=>{if(d.vent&&d.vent.phase==="inVent")return;
       const dd=Math.hypot(d.x-p.x,dollEntityY(d)-30-p.y);
       if(dd<bd){bd=dd;best={kind:"monster",id:"doll",uid:m.uid,dollIndex:i};}});return;}
   const surf=isSpiderKind(m)&&m.climb?m.climb.surf:"floor";
   const mx=m.x+(surf==="wallUp"?-42:surf==="wallDown"?42:0),my=entityY(m)+(surf==="ceil"?42:surf==="floor"?-50:0);
   const d=Math.hypot(mx-p.x,my-p.y);if(d<bd){bd=d;best={kind:"monster",id:m.type,uid:m.uid};}});
 {const a=S.altarGuy,d=Math.hypot(a.x-p.x,entityY(a)-50-p.y);if(d<bd){bd=d;best={kind:"monster",id:"altar"};}}
 {const sv=syncServant();if(sv){const d=Math.hypot(sv.x-p.x,entityY(sv)-72-p.y);
   if(d<bd){bd=d;best={kind:"servant"};}}}
 {const d=Math.hypot(sp.x-p.x,entityY(sp)-52-p.y);
  if(d<bd){bd=d;best={kind:"player"};}}
 syncCooks();cooks.forEach(c=>{const d=Math.hypot(c.x-p.x,entityY(c)-70-p.y);
  if(d<bd){bd=d;best={kind:"cook",id:c.key};}});
 {const posts={tickets:TICKET_BOOTH.cx+itemOff("main","ticketBooth").dx,cleaner:448,shop:1660,radio:1029,radioMonster:1029};
  for(const role of Object.keys(JOB_ROLES)){if(role==="octopus")continue;
   let px=posts[role],py=FLOOR_Y[0];
   if(role==="shop"){const spot=shopKeeperSpot();if(spot){px=spot.x;py=spot.y;}}
   for(let i=0;i<hiredCount(role);i++){
    const _tbo=itemOff("main","ticketBooth");
    let sx=role==="tickets"?TICKET_HELPER_X[i]+_tbo.dx:px-i*38,
     sy=role==="tickets"?py+_tbo.dy:py;
    if(role==="shop"){const pos=shopAssistantPos(i);if(!pos||!pos.visible)continue;sx=pos.x;sy=pos.y;}
    if(workerHome(role,i))continue; /* gone home for the night — not here to tap */
    if(workerChilling(role,i)){sx=chillSeats()[role==="tickets"?i:0];sy=CHILL_ROOM.y+CHILL_ROOM.h-14;}
    const d=Math.hypot(sx-p.x,sy-52-p.y);
    if(d<bd){bd=d;best={kind:"staff",id:role+":"+i};}}}}
 for(const sr of shopRooms())shopKeepersFor(sr).forEach((k,ki)=>{const pos=shopStaffPos(0,0,k);
   if(pos&&pos.visible){const d=Math.hypot(pos.x-p.x,pos.y-52-p.y);
    if(d<bd){bd=d;best={kind:"shopkeeper",name:k.person.name,ella:k.ella,
     charKey:"shopkeeper:"+sr.id+":"+ki};}}});
 if(S.phase==="build")waitingWalkins().slice(0,WAITING_SEATS).forEach((r,i)=>{
   const d=Math.hypot(WAITING_COUCH_X[i]-p.x,462-p.y);
   if(d<42&&d<bd){bd=d;best={kind:"waitingReq",id:r.id};}});
 if(!frontLadyHome()){const d=Math.hypot(FRONT_LADY.x+itemOff("main","ticketBooth").dx-p.x,456+itemOff("main","ticketBooth").dy-p.y);
  if(d<42&&d<bd){bd=d;best={kind:"frontLady"};}}
 /* 🎮 whoever Corey actually tapped — including somebody he
    moved away from their post — is who he takes control of */
 {const _ch=charHitAt(p.x,p.y);
  if(_ch&&_ch.sel){best=_ch.sel;bd=0;}}
 const tapGuest=best&&best.kind==="guest"?S.guests.find(x=>x.id===best.id):null;
 const tapThresh=tapGuest&&((tapGuest.state==="dead"&&bodyEligible(tapGuest))||koEligible(tapGuest))?88:42;
 if(Math.abs(p.x-CORE_HOME.coreX)<62&&Math.abs(p.y-(coreY()-132))<56&&bd>tapThresh)best={kind:"core"};
 else if(bd>tapThresh&&maxFloor()>=2&&p.y>towerTopY()-20&&p.y<FLOOR_Y[1]+14&&p.x>FRONT_STAIRS.x&&p.x<FRONT_STAIRS.right)best={kind:"frontStairs"};
 else if(bd>tapThresh&&p.x>BACK_STAIRS.x&&p.x<BACK_STAIRS.right&&p.y>FLOOR_Y[backStairsSpan().hi]-178&&p.y<FLOOR_Y[backStairsSpan().lo]+14)best={kind:"backStairs"};
 else if(bd>tapThresh&&p.x>BOTTOM_STAIRS.x&&p.x<BOTTOM_STAIRS.right&&p.y>FLOOR_Y[1]-178&&p.y<FLOOR_Y[0]+14)best={kind:"bottomStairs"};
 else if(bd>tapThresh&&Math.abs(p.y-ritualY())<200&&p.x>CIRCLE.x-120&&p.x<CIRCLE.x+120)best={kind:"altar"};
 else if(bd>tapThresh&&elev.door>.3&&Math.abs(p.x-(ELEV_SHAFT.x+29))<34&&p.y>elev.y-150&&p.y<elev.y)best={kind:"elevOperator"};
 else if(p.x>ELEV.colL&&p.x<ELEV.colR&&p.y>towerTopY()-220&&p.y<518&&bd>tapThresh)best={kind:"elevator"};
 else if(p.x>BACK_ELEV_SHAFT.colL&&p.x<BACK_ELEV_SHAFT.colR&&p.y>towerTopY()-220&&p.y<518&&bd>tapThresh)best={kind:"backElevator"};
 else if(Math.abs(p.x-GOLEM.x)<52&&p.y>356&&p.y<518&&bd>tapThresh)best={kind:"golem"};
 else if(p.x>DINING.x&&p.x<DINING.x+DINING.w&&p.y>340&&p.y<518&&bd>tapThresh)best={kind:"dining"};
 else if(p.x>TOWER.officeWaiting.x&&p.x<TOWER.officeWaiting.x+TOWER.officeWaiting.w&&p.y>340&&p.y<518&&bd>tapThresh)best={kind:"officeWaiting"};
 else if(p.x>TOWER.door.x&&p.x<TOWER.door.x+TOWER.door.w&&p.y>330&&p.y<518&&bd>tapThresh)best={kind:"revolving"};
 else if(roomHit&&bd>tapThresh)best={kind:"room",id:roomHit.id};
 if(best&&best.kind==="guest"){
   const g=S.guests.find(x=>x.id===best.id);
   if(g&&g.state==="dead"&&g.bodyStage!=="playerCarried"&&bodyEligible(g)){startCarryBody(g);return;}
   if(g&&koEligible(g)){startCarryKnocked(g);return;}
   if(g&&g.bodyStage==="playerCarried"){bodyIconsOpen=!bodyIconsOpen;renderWorldIcons();
     if(bodyIconsOpen)logMsg(g.state==="fainted"
       ?"🧑💫 You're carrying knocked-out "+g.name+" — tap 🔪 to take them to the chopping board (then into the 🧊 freezer), or ⬇️ drop to put them down."
       :"🧑 You're carrying "+g.name+" — tap a little icon over the body: 🕯️ basement temple altar, ❄️ morgue, 🔪 chopping board or ⬇️ drop. Or tap the spot itself.","good");
     return;}
 }
 if(swapFromId==null&&Array.isArray(S.mess)){
   const mm=S.mess.find(o=>Math.abs(o.x-p.x)<56&&Math.abs(FLOOR_Y[o.floor]-p.y)<52);
   if(mm&&bd>30){orderCleanMess(mm);return;}}
 if(best&&best.kind==="guest"){const g=S.guests.find(x=>x.id===best.id);
   if(g&&room0WakeEligible(g)&&!playerInRitualRoom())
     logMsg("🔪 "+g.name+" woke up in Room 0 — your knife only works in the ritual room. Get in there, then tap them to stab.","warn");}
 if(best&&best.kind==="guest"){const g=S.guests.find(x=>x.id===best.id);
   if(g&&(g.finalAttacker||g.raidAttacker)&&orderFightBack(g))return;
   if(g&&g.state==="officeWait"){
    S.sel=best;swapFromId=null;$("roomMenu").hidden=true;renderSel();
    showSheet("🏢🚪 "+g.name+" — "+GUEST_TYPES[g.type].label,
     "<p>They have come to the <b>office</b> and are waiting there. Government, cops and supernatural people do not get into the building until <b>you let them in</b>.</p>"
     +"<p>"+peopleTxt(g)+"</p>"
     +"<p>🚪 <b>Let them in</b> and they go to work inside — patrolling, investigating, banishing creatures they see. "
     +"🚫 <b>Turn them away</b> and they never get in, but heat rises and the next one comes <b>undercover</b>, sneaking in pretending to be a normal person. "
     +"⏳ <b>Not yet</b> keeps them waiting in the office while you hide bodies, wipe footage and move monsters — but heat creeps up while they wait, and too long and they leave.</p>",
     "🚪 Let them into the building","🚫 Turn them away",
     ()=>letInOfficeGuest(g),()=>turnAwayOfficeGuest(g),"⏳ Not yet — keep them waiting");
    return;}}
 if(best&&best.kind==="waitingReq"){const r=S.requests.find(x=>x.id===best.id);
   if(r){logMsg("🛋️ "+r.name+" ("+GUEST_TYPES[r.type].label+") is waiting in the waiting area for a room — "+r.nights+" night(s), "+fmt$(r.fee)+". Book them in on 🛎️ StayBooker — opening it right here.","good");
     openComputer({site:"booking"});return;}}
 if(best&&best.kind==="room"){selectRoom(best.id);
   const rm=S.rooms.find(x=>x.id===best.id);
   if(rm){cancelPlayerOrders(true);
     setPlayerTarget(p.x,rm.floor,p.y);
     floater(p.x,FLOOR_Y[rm.floor]-96,"👆","#ffc857");}
   return;}
 if(best){S.sel=best;swapFromId=null;$("roomMenu").hidden=true;renderSel();
   /* single press = character goes there; double-tap = inventory */
   if(best.kind==="frontLady")logMsg(frontLadyHome()
     ?"👩🏠 The front lady has gone home for the night — her ticket booth is shut, she is back at it at 9 AM."
     :"👩🎟️ The front lady takes the money and hands out the haunted motel tour tickets at her booth by the front doors — rotated right once, screen/glass window sideways facing inside, pushed right back up onto the wall between the wall and the front glass where the customer queues ("+fmt$(tourTicketPrice(false))+" adult · "+fmt$(tourTicketPrice(true))+" kids, 9 AM–7 PM — 👹 "+monsterRoomCount()+" monster room(s), every monster room doubles the entry fee). Tour people are only allowed in the haunted rooms and the dining area.","good");
   if(best.kind==="servant")logMsg("🕴️🍽️ "+servantStatusTxt()+". He came with the dining room when you unlocked it — no orders to give, he just serves.","good");
   if(best.kind==="player")logMsg("🧑 You — the manager. Human, no powers: your people and monsters do the work, and you fight back when they attack you (tap an attacker). "+playerStatsTxt()+". 💛 Loyalty "+Math.round(motelLoyalty())+"/100 · 🚔 Wanted "+wantedNow()+"/100.","good");
   if(best.kind==="cook"){const c=cooks.find(x=>x.key===best.id);
     if(c)logMsg("👨‍🍳 "+c.name+" — cook Slenderman. "+(cookGuardLocked()?"🫀 Kitchen closed (9 PM–7 AM): guarding the core, cannot leave it until the kitchen opens at 7:00 AM, then he goes straight back into the kitchen.":c.state==="patrolLock"?"👂🚶 Patrolling between meals — he heard a hunter in a room close by, so he is walking up to lock that door to help.":(c.state==="patrol"||c.state==="patrolPause")?"🚶 Patrolling between meals — chefs walk off and patrol randomly through the area when they are not working, and lock a hunter's door if they are close enough to hear it. Back for the next cook-up ("+foodBoardInfo().dish.icon+" "+foodBoardInfo().dish.nm+").":c.state==="toKitchen"?"🍳 Heading back into the kitchen for the next cook-up — "+foodBoardInfo().dish.icon+" "+foodBoardInfo().dish.nm+".":(c.idx%2===1?"🔪 In today's kitchen chopping the food up on his board — the chef on the left cooks at the induction hob. Food of the day: "+foodBoardInfo().dish.icon+" "+foodBoardInfo().dish.nm+".":"🍳 In today's kitchen cooking at the induction hob — the chef on the right chops the food up. Food of the day: "+foodBoardInfo().dish.icon+" "+foodBoardInfo().dish.nm+".")+" Kitchen open 7 AM–9 PM; at 9 PM it closes and he goes up to guard the core until 7 AM."),"good");}
   if(best.kind==="staff"){const[role,idx]=best.id.split(":"),def=JOB_ROLES[role];
     if(def)logMsg(def.icon+" "+(role==="octopus"&&securityStaff()[+idx]?securityStaff()[+idx].name:(def.names[+idx]||def.label))+" — "+def.label+". 💵 Wage "+fmt$(role==="octopus"&&securityStaff()[+idx]?securityStaff()[+idx].wage:def.wage)+" a day at dawn."+(role==="octopus"?" 🛡️ Working in the Security Room in the basement 24/7 beside the security drone — 👀 detecting people and 🎥 deleting footage by its card skills. Never sleeps, never goes home.":role==="shop"?" 🛍️ Helps Ella at the stall 7 AM–7 PM; round about 7 PM the stall closes and the store people go home, back in the morning when it opens.":workerChilling(role,+idx)?" 🛋️💤 On break in the lounge in the basement — full sleep on the couch until back to work, coffee and TV there, not cluttering up the front office.":workerHome(role,+idx)?" 🏠 Gone home for the night — back at their post in the morning.":""),"good");}
   if(best.kind==="shopkeeper")logMsg(best.ella?"🛍️💙💛 Ella the shopkeeper — in the MIDDLE of the shop with her counter in front of her, everything else pushed to the back wall. One shopkeeper for each square expanded in. Runs the stall 7 AM–7 PM selling looted items; round 7 PM the store people go home, back at 7 AM. Hire assistants in 🤝 Hire.":"🛍️ "+(best.name||"Shopkeeper")+" — one of your shopkeepers, in the middle of her square of the shop (one for each square), counter in front of her, clothes and everything else pushed to the back wall. 7 AM–7 PM, home at night.","good");
   if(best.kind==="elevOperator")logMsg("🕴️🛗 The Elevator Slenderman runs the main elevator. The little box in the middle over the doors tells you the floor number and lights up (L0 ground floor, then L2, L3 …) — "+elevFloorTxt(clamp(nearestFloor(elev.y),0,roofFloor()))+" right now.","good");
   if(best.kind==="backStairs")logMsg("🪜 Back staircase: "+backStairsTxt()+". Tap a landing to climb it yourself.","good");
   if(best.kind==="bottomStairs")logMsg("🪜 Bottom staircase at the back: main floor ↔ floor 2. From there the staircase crisscrosses — floor 2 ↔ 3 at the front, 3 ↔ 4 at the back, stairs then a gap then stairs then a gap — and everyone has full access to both staircases. Tap a landing to climb. Basement = office hatch stairs.","good");
   if(best.kind==="frontStairs")logMsg("✨ Front staircase: "+stairsPatternTxt()+". Tap a landing to climb it yourself.","good");
   if(best.kind==="golem")logMsg("🕴️🚪 The butler — front door man in the Tall Servant outfit: greets everyone about the weather and escorts night guests to their rooms.","good");
   if(best.kind==="core"){logMsg("🫀 Your core — the base, in your bedroom over your bed ("+Math.ceil(S.coreHP)+"/"+S.coreMax+"). "+playerStatsTxt()+". Every time the base gets health, you get health and your Toughness goes up. Mend it on the 🌑 Market.","good");}
   if(best.kind==="altar")logMsg("🕯️🏙️ The basement temple — your sacrificing altar, always on top of the building (it moves up when new floors are added). Carry dead bodies up here and tap the altar to sacrifice them all; remains go down to the 🧊 deep freeze in Room 0.","good");
   if(best.kind==="monster"&&best.id==="doll"&&best.dollIndex!=null)
     logMsg("🪆 "+dollName((dollsOf(S.monsters.find(x=>x.uid===best.uid)||S.monsters.find(x=>x.type==="doll"))[best.dollIndex]||{}).lookIdx||0)+" — doll for "+dollFloorLabel(dollsOf(S.monsters.find(x=>x.uid===best.uid)||S.monsters.find(x=>x.type==="doll"))[best.dollIndex].lookFloor)+". By day: doll room, follows a hanging-around tour child, afternoon bed. At night: sits on that child's bed or waits in the doll room, eats one soul. Dolls do not help clean or carry food.","good");
   if(!["elevator","frontStairs","bottomStairs","backStairs","backElevator"].includes(best.kind)){
     /* 🎮 tapped a person/monster: take control of THEM instead
        of walking yourself over — then tap a spot and they go */
     const _ck=charKeyForSel(best);
     if(_ck==="player")clearControlChar();
     else if(_ck)setControlChar(_ck);
     else if(swapFromId==null&&!firePlaceMode){cancelPlayerOrders(true);
       setPlayerTarget(p.x,floorFromTapY(p.y,p.x),p.y);
       floater(p.x,FLOOR_Y[floorFromTapY(p.y,p.x)]-96,"👆","#ffc857");}
     return;}
   if(best.kind==="backElevator"&&!backElevUnlocked())return;  }
 cancelPlayerOrders(true);
 let tx=p.x,tfloor=floorFromTapY(p.y,p.x),ty=p.y;
 if(best&&best.kind==="elevator"){tx=ELEV.x;tfloor=clamp(Math.round((508-p.y)/190),0,roofFloor());ty=FLOOR_Y[tfloor];}
 else if(best&&best.kind==="backElevator"){tx=BACK_ELEV_SHAFT.x;tfloor=clamp(Math.round((508-p.y)/190),0,roofFloor());ty=FLOOR_Y[tfloor];}
 else if(best&&best.kind==="frontStairs"){tfloor=clamp(Math.round((508-p.y)/190),1,maxFloor());tx=FRONT_STAIRS.cx;ty=FLOOR_Y[tfloor];}
 else if(best&&best.kind==="bottomStairs"){tfloor=clamp(Math.round((508-p.y)/190),0,1);tx=BOTTOM_STAIRS.cx;ty=FLOOR_Y[tfloor];}
 else if(best&&best.kind==="backStairs"){const bspan=backStairsSpan();tfloor=clamp(Math.round((508-p.y)/190),bspan.lo,bspan.hi);tx=BACK_STAIRS.cx;ty=FLOOR_Y[tfloor];}
 setPlayerTarget(tx,tfloor,ty);
 if(best&&best.kind==="frontStairs")sp.useStairs="front";
 if(best&&best.kind==="bottomStairs")sp.useStairs="bottom";
 if(best&&best.kind==="backStairs")sp.useStairs="back34";
 floater(tx,FLOOR_Y[tfloor]-96,"👆","#ffc857");
});
const keys={};
window.addEventListener("keydown",e=>{
 if(fileOp){if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();skipFileOp();}return;}
 if(!$("gameMenu").hidden){if(e.key==="Escape"){e.preventDefault();
   if(!$("gmConfirm").hidden){$("gmConfirm").hidden=true;gmConfirmCb=null;}
   else menuBack();}return;}
 if(bedConfirmKind){
   if(e.key==="Escape"){e.preventDefault();declineBedSkip();}
   else if(!["Enter"," ","Tab"].includes(e.key))e.preventDefault();
   return;}
 if(e.key==="Escape"&&(swapFromId!=null||firePlaceMode||roomPanelOpen())){e.preventDefault();closeRoomMenu();return;}
 if((e.key==="h"||e.key==="H")&&!pcOpen&&$("overlay").hidden){setClean(!document.body.classList.contains("clean"));return;}
 if(e.key==="Escape"&&(S.spirit.carryPendingId!=null||S.spirit.carryDest||S.spirit.officeRestPending||S.spirit.sleepPending||S.spirit.knifeTargetId!=null||pendingComputerSite)){e.preventDefault();cancelPlayerOrders(false);setPlayerTarget(S.spirit.x,S.spirit.floor);renderWorldIcons();return;}
 if(pcOpen){
   if(!pcBooted){if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();
     if(introStage==="christmas")finishChristmasLoad();else finishPcBoot(true);}}
   else if(e.key==="Escape"){e.preventDefault();
    if(bootMode==="startup"){
     if(introStage==="picture"){clearIntroTimers();showIntroHell();}
     else if(introStage==="hell"){introStage=null;showStartDesktop(false);}
     else if(startPanel){startPanel=null;startMenuOpen=true;renderStartDesktop("#startBtn");}
     else if(startModesOpen){startModesOpen=false;renderStartDesktop("#startBtn");}
     else if(startMenuOpen){startMenuOpen=false;renderStartDesktop("#startBtn");}}
    else if(pcSite!=="desktop")backToDesktop();else closeComputer();}
   return;}
 keys[e.key.toLowerCase()]=true;
 if(e.key===" "){e.preventDefault();togglePause();}
 if(e.key.startsWith("Arrow"))e.preventDefault();
 if(!e.repeat&&(e.key.toLowerCase()==="w"||e.key==="ArrowUp"))setPlayerFloor(S.spirit.tfloor+1);
 if(!e.repeat&&(e.key.toLowerCase()==="s"||e.key==="ArrowDown"))setPlayerFloor(S.spirit.tfloor-1);});
window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
function keyMove(dt){let dx=0;
 if(bedConfirmKind)return;
 if(keys["a"]||keys["arrowleft"])dx-=1;if(keys["d"]||keys["arrowright"])dx+=1;
 if(dx&&!S.spirit.riding&&S.spirit.stairT==null){
   cancelPlayerOrders(true);
   setPlayerTarget(S.spirit.x+dx*90,S.spirit.floor,entityY(S.spirit));
   if(S.spirit.x<camTarget+50||S.spirit.x>camTarget+viewWorldW()-50)
     camTarget=camCenter(S.spirit.x);}}
function togglePause(){paused=!paused;syncPauseBtn();}
$("btnPause").onclick=openPauseMenu;
$("charListBtn").onclick=()=>toggleCharList();
$("charList").addEventListener("click",e=>{
 const b=e.target.closest("button[data-char-key]");
 if(b)switchControlTo(b.dataset.charKey);});
