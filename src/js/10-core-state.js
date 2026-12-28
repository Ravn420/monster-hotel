const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>{const n=typeof v==="number"?v:+v;return Math.max(a,Math.min(b,isNaN(n)?Math.max(a,Math.min(b,0)):n));};
const rnd=(a,b)=>a+Math.random()*(b-a);
const irnd=(a,b)=>a+Math.floor((rollD100()-1)/100*(b-a+1));
const pick=a=>a[Math.floor((rollD100()-1)/100*a.length)];
const _fmtCache=new Map();
const fmt$=n=>{const v=Math.round(typeof n==="number"&&isFinite(n)?n:0);
 let out=_fmtCache.get(v);if(out)return out;
 out="$"+v.toLocaleString();
 if(_fmtCache.size>300)_fmtCache.clear();
 _fmtCache.set(v,out);return out;};
const SAVE_KEY="hell-motel-save-v1";
function slotKey(n){return n===1?SAVE_KEY:"hell-motel-save-v1-slot"+n;}
function slotMetaKey(n){return "hell-motel-slot"+n+"-meta";}
let activeSlot=1;try{const a=parseInt(localStorage.getItem("hell-motel-active-slot"),10);if(a>=1&&a<=3)activeSlot=a;}catch(e){}
function persistActiveSlot(){try{localStorage.setItem("hell-motel-active-slot",String(activeSlot));}catch(e){}}
const FLOOR_Y=new Proxy({1:318,0:508,"-1":668},{get:(t,k)=>k in t?t[k]:508-190*(+k)});
const MAX_ROOMS=100,ROOMS_PER_FLOOR=8;
const TOWER={door:{x:232,w:120,cx:292},officeWaiting:{x:352,w:878},
 dining:{x:1420,w:380},spareRooms:{x:1800,w:380},worldRight:2560,get worldBot(){return 508+190*basementDepth()+42;}};
const WAITING_AREA={x:352,w:238,dividerX:590};
const WAITING_COUCH_X=[490,526,562]; /* three places on the one couch — the three separate seats are gone */
/* 📐 Corey: every room big/deep enough to fit everything in it —
   rooms are 178 tall like the office (was 148), grown UPWARD from
   the same floor line, so furniture, monsters, guests and saves
   never move; only the ceiling rises and the slab thins to 12. */
const ROOM_H=178;
const DINING={x:1420,w:380,y:518-ROOM_H,h:ROOM_H};
const DINING_UNLOCK_COST=200;
const ELEV_SHAFT={x:1325,left:1268,right:1382,colL:1230,colR:1420,id:"main"};
const BACK_ELEV_SHAFT={x:2275,left:2218,right:2332,colL:2180,colR:2370,id:"back"};
const BACK_ELEV_COST={cash:550,ess:50};
const FRONT_STAIRS={x:280,w:190,right:470,cx:375,doorX:452,frontX:340,topX:438};
function stairTopRoomFloor(){let st;try{st=S;}catch(e){st=null;}
 if(!st||!Array.isArray(st.rooms)||!st.rooms.length)return 2;
 let v=1;for(const r of st.rooms)if(r&&typeof r.floor==="number"&&r.floor>v)v=r.floor;return v;}
function stairSideForLeg(lo){return lo%2===0?"back":"front";}
function frontFlightLeg(a,b){const lo=Math.min(a,b),hi=Math.max(a,b);
 return hi-lo===1&&lo>=1&&hi<=stairTopRoomFloor()&&stairSideForLeg(lo)==="front"
  &&!frontGhostVampRemovedLeg(a,b);}
function frontFlightGone(a,b){const lo=Math.min(a,b),hi=Math.max(a,b);
 return hi-lo===1&&lo>=1&&!frontFlightLeg(a,b);}
const BOTTOM_STAIRS={x:2370,w:190,right:2560,cx:2465,doorX:2394,topX:2424,botX:2506};
const BACK_STAIRS={x:2370,w:190,right:2560,cx:2465,doorX:2394,topX:2424,botX:2506,lo:3,hi:4};
let _stairSpanCache={};
function stairRoomSpan(key,kindsA,kindsB,fb){
 let st;try{st=S;}catch(e){st=null;}
 if(!st||!Array.isArray(st.rooms))return{lo:fb.lo,hi:fb.hi,linked:false,a:null,b:null,aLo:null,aHi:null,bLo:null,bHi:null};
 const now=performance.now(),c=_stairSpanCache[key];
 if(c&&c.state===S&&c.rooms===S.rooms&&c.len===S.rooms.length&&now-c.at<200&&c.val)return c.val;
 let a=null,b=null,aLo=1e9,aHi=-1e9,bLo=1e9,bHi=-1e9;
 for(const r of S.rooms){if(!r||!r.repaired||typeof r.floor!=="number"||r.floor<0)continue;
  if(kindsA.includes(r.kind)){if(!a)a=r;aLo=Math.min(aLo,r.floor);aHi=Math.max(aHi,r.floor);}
  else if(kindsB.includes(r.kind)){if(!b)b=r;bLo=Math.min(bLo,r.floor);bHi=Math.max(bHi,r.floor);}}
 const linked=!!(a&&b);
 const val={lo:linked?Math.min(aLo,bLo):fb.lo,hi:linked?Math.max(aHi,bHi):fb.hi,
  linked:linked,a:a,b:b,aLo:a?aLo:null,aHi:a?aHi:null,bLo:b?bLo:null,bHi:b?bHi:null};
 _stairSpanCache[key]={state:S,rooms:S.rooms,len:S.rooms.length,at:now,val:val};return val;}
function kingRooms(){
 let st;try{st=S;}catch(e){st=null;}
 if(!st||!Array.isArray(st.rooms))return[];
 const now=performance.now(),c=_stairSpanCache.king;
 if(c&&c.state===S&&c.rooms===S.rooms&&c.len===S.rooms.length&&now-c.at<200&&c.val)return c.val;
 const val=S.rooms.filter(r=>r&&r.repaired&&(r.kind==="guest"||r.kind==="luxury")
  &&typeof r.floor==="number"&&r.floor>=1&&roomSpan(r)>=4);
 _stairSpanCache.king={state:S,rooms:S.rooms,len:S.rooms.length,at:now,val:val};return val;}
function guestAboveKingRoom(){
 let st;try{st=S;}catch(e){st=null;}
 if(!st||!Array.isArray(st.rooms))return null;
 const now=performance.now(),c=_stairSpanCache.guestKing;
 if(c&&c.state===S&&c.rooms===S.rooms&&c.len===S.rooms.length&&now-c.at<200)return c.val;
 let val=null;
 for(const k of kingRooms().slice().sort((a,b)=>a.floor-b.floor)){
  const g=S.rooms.find(r=>r&&r.repaired&&(r.kind==="guest"||r.kind==="luxury")
   &&r.floor===k.floor+1&&roomSpan(r)<4);
  if(g){val={king:k,guest:g};break;}}
 _stairSpanCache.guestKing={state:S,rooms:S.rooms,len:S.rooms.length,at:now,val:val};return val;}
function backStairsSpan(){
 const sp=stairRoomSpan("back",["dollhouse"],["crawl"],{lo:1,hi:2});
 const dsLo=sp.linked?sp.lo:(sp.a?sp.aLo:(sp.b?sp.bLo:null));
 const dsHi=sp.linked?sp.hi:(sp.a?sp.aHi:(sp.b?sp.bHi:null));
 const lo=1,hi=Math.max(2,stairTopRoomFloor(),dsHi==null?0:dsHi);
 const kings=kingRooms(),guestKing=guestAboveKingRoom();
 const kingRemoved=[];
 return{lo:lo,hi:hi,rawHi:hi,linked:sp.linked,doll:sp.a,spider:sp.b,
  dLo:sp.aLo,dHi:sp.aHi,sLo:sp.bLo,sHi:sp.bHi,dsLo:dsLo,dsHi:dsHi,
  dollDownRemoved:false,kings:kings,kingRemoved:kingRemoved,guestKing:guestKing};}
function backFlightLeg(a,b){const lo=Math.min(a,b),hi=Math.max(a,b);
 return hi-lo===1&&lo>=1&&hi<=stairTopRoomFloor()&&stairSideForLeg(lo)==="back";}
function backStairsTopFloor(){return Math.max(2,backStairsSpan().hi);}
function stairsPatternTxt(){
 return "the staircase is back how it was — it crisscrosses front to back like a pattern: main floor ↔ floor 2 at the 🪜 BACK, floor 2 ↔ 3 at the ✨ FRONT, floor 3 ↔ 4 at the back, floor 4 ↔ 5 at the front, and so on all the way up, stairs then a gap then stairs then a gap, no blank rooms or signs. EVERYONE has full access to BOTH staircases — you, your guests, your monsters and your staff can all use the front and the back flights; going floor by floor you crisscross, up one side, walk across, up the other";}
function kingStairsTxt(sp){return "";}
function backStairsTxt(){const sp=backStairsSpan();
 const run=sp.linked?("the route from the 🪆 doll room (Room "+sp.doll.num+", "+floorLabel(sp.doll.floor)+") to the 🕷️ spider room (Room "+sp.spider.num+", "+floorLabel(sp.spider.floor)+") crisscrosses with the staircase pattern, back flight then front flight, and follows both rooms if you move them")
  :sp.doll?("the 🪆 doll room is Room "+sp.doll.num+" ("+floorLabel(sp.doll.floor)+") — build a 🕷️ spider room and the crisscross staircases serve the whole route between them")
  :sp.spider?("the 🕷️ spider room is Room "+sp.spider.num+" ("+floorLabel(sp.spider.floor)+") — build a 🪆 doll room and the crisscross staircases serve the whole route between them")
  :"build a 🪆 doll room and a 🕷️ spider room and the crisscross staircases serve the whole route between them";
 return stairsPatternTxt()+"; "+run
  +"; no back flight to the Room 0 basement (basement is the office hatch stairs)"
  +kingStairsTxt(sp);}
function frontGhostVampSpan(){
 const sp=stairRoomSpan("front",["worship"],["coffin"],{lo:2,hi:3});
 return{lo:sp.lo,hi:sp.hi,linked:sp.linked,ghost:sp.a,vampire:sp.b};}
function frontGhostVampRemovedLeg(a,b){const sp=frontGhostVampSpan(),lo=Math.min(a,b),hi=Math.max(a,b);
 return sp.linked&&hi-lo===1&&lo>=sp.lo&&hi<=sp.hi;}
function frontGhostVampTxt(){const sp=frontGhostVampSpan();
 return sp.linked?(" (👻 ghost Room "+sp.ghost.num+", "+floorLabel(sp.ghost.floor)+" ↔ 🧛 coffin Room "+sp.vampire.num+", "+floorLabel(sp.vampire.floor)+")"):"";}
const GOLEM={x:334,y:508}; /* butler post at the revolving doors, clear of the ticket booth corner */
const FRONT_LADY={x:390,y:508};
/* 🎟️ Corey: the ticket booth is UP IN THE CORNER of the waiting
   area, by the front doors where the OPEN sign and the red table
   were (both REMOVED) — its solid BACK faces OUTSIDE towards the
   doors, and the glass window + counter where you get your
   tickets faces INSIDE, into the waiting area. Customers queue
   inside, to the right of the booth. */
const TICKET_BOOTH={x:356,w:68,cx:390};
const TICKET_HELPER_X=[372,408,390];
const OFFICE_BED={x:748,w:110,cx:803,headX:774};
/* 📺 Corey: the TV moved UP into the FAR CORNER where the purple
   wall and the white wall meet (the seam is x795 in the office
   picture) — slid along the purple wall towards the white wall
   until it sits centred right in that corner, up high with its
   frame top flush with the top of the room. */
const OFFICE_TV={x:740,y:344,w:110,h:60,cx:795};
/* 🚶🏢 WHOLE FLOORS WALKABLE — SAME GRID INFO FOR EVERYBODY
   (Corey): the office / waiting floor is a real floor now, not
   just the front line everybody used to walk on, and EVERY
   person and monster hunter has the same grid information
   Corey uses to move, rotate and place items and furniture —
   the 0.1 × 0.1 building squares (TILE_01: 0.1 m at the caretaker\u2019s px-per-metre)
   and the depth rows of each room — so they can move around
   the rooms the same way: Corey, guests, hunters, cooks, the
   Tall Servant, the butler and dolls all walk the WHOLE
   entire floor of the office (front edge y508 right back to
   the foot of the two walls, all the way up into the far
   corner where the white wall and the purple wall meet, x795,
   feet y428 under the TV) and the whole floor of every other
   room too, front edge back to the back wall, on each other's
   0.1 tiles, nobody stuck on their own block or front line.
   officeY on a character is where their feet are in that
   depth; officeTX/officeTY is the spot they are walking to.
   Stairs, the elevator shaft and corridors are front-line
   only: depth eases back to the front there, so nobody pops. */
/* 📐🧑 CARETAKER DIMENSIONS — THE ONE RULER FOR THE WHOLE MAP
   (Corey): every room, every object, every person, guest,
   hunter and monster now takes its dimensions from HIS
   character, the one who runs the motel. Width × depth ×
   height × ana (W) in metres, his drawn height/width in px,
   and his auto-height front-to-back scales live here and
   nowhere else: the 0.1 grid tile, px-per-metre, room size,
   walk depth, object depth-scaling and adult body height
   all derive from these numbers, so nothing can drift out
   of proportion with him again. */
const CARETAKER_DIM={width:.46,depth:.28,height:1.72,ana:.30,
 heightPx:128,widthPx:64,frontScale:1.04,backScale:.62};
CARETAKER_DIM.pxPerM=CARETAKER_DIM.heightPx/CARETAKER_DIM.height;
const ROOM_DEPTH_M=4.0,OFFICE_DEPTH_M=5.5;
function caretakerLane(t){return CARETAKER_DIM.frontScale
 +(CARETAKER_DIM.backScale-CARETAKER_DIM.frontScale)*clamp(t,0,1);}
/* office walk depth scaled by the lowered room ceiling:
   76 in the 178 office = 63 in a 148 room, so feet land at
   the foot of the back wall and heads match the ceiling */
function roomWalkDepthPx(){
 return Math.round(OFFICE_ROOM.walkDepth*ROOM_H/OFFICE_ROOM.h);}
function walkDepthPxFor(x,floor){
 return inOfficeFloor(x,floor)?OFFICE_ROOM.walkDepth
  :roomWalkDepthPx();}
/* a room's full dimensions, measured off the caretaker:
   width/height in px off his px-per-metre, depth front-to-
   back, ana (W) scaled off his own ana by room height */
function roomDimensions(span){
 const sp=Math.max(1,Math.round(span||1)),wPx=190*sp;
 const height=ROOM_H/CARETAKER_DIM.pxPerM;
 const ana=CARETAKER_DIM.ana*height/CARETAKER_DIM.height;
 return{span:sp,widthPx:wPx,heightPx:ROOM_H,
  wallPx:Math.round(OFFICE_ROOM.wallH*ROOM_H/OFFICE_ROOM.h),
  floorPx:ROOM_H-Math.round(OFFICE_ROOM.wallH*ROOM_H/OFFICE_ROOM.h),
  walkDepthPx:roomWalkDepthPx(),slabPx:190-ROOM_H,
  width:wPx/CARETAKER_DIM.pxPerM,depth:ROOM_DEPTH_M,
  height:height,ana:ana,fourth:ana,
  hypervolume:(wPx/CARETAKER_DIM.pxPerM)*ROOM_DEPTH_M*height*ana,
  caretakerHeights:{width:wPx/CARETAKER_DIM.heightPx,
   height:ROOM_H/CARETAKER_DIM.heightPx}};}
function officeDimensions(){
 const height=OFFICE_ROOM.h/CARETAKER_DIM.pxPerM;
 const ana=CARETAKER_DIM.ana*height/CARETAKER_DIM.height;
 return{widthPx:878,heightPx:OFFICE_ROOM.h,wallPx:OFFICE_ROOM.wallH,
  floorPx:OFFICE_ROOM.floorH,walkDepthPx:OFFICE_ROOM.walkDepth,
  width:878/CARETAKER_DIM.pxPerM,depth:OFFICE_DEPTH_M,
  height:height,ana:ana,fourth:ana,
  hypervolume:(878/CARETAKER_DIM.pxPerM)*OFFICE_DEPTH_M*height*ana};}
/* 📐🔍 AUTO-MINIMISING OBJECTS (Corey): EVERY object/item in
   EVERY room — guest, luxury, bunk and monster rooms, kitchen,
   shop, storage, dining hall, basement AND the office/waiting
   area — auto-minimises exactly like his character: drag/move
   it AWAY, up towards the back wall, and it SHRINKS smaller;
   bring it TOWARDS THE CAMERA, down to the front, and it goes
   BIGGER — the caretaker's own auto-height lane curve
   (caretakerLane: x1.04 at the front line, x0.62 at the back
   wall, smooth in between), live while it moves/drags, width,
   depth, height and ana all scaling together anchored on its
   base. An object is sized 1.0 where it lives (its home spot),
   so every room keeps the layout Corey set up; the scaling is
   how far front-to-back it has moved from home on that curve.
   The office setup is NOT moved: office pieces anchor at the
   exact put-back spots he had them in (OFFICE_HOME_DY, the
   officePutBackV1 offsets), so the U tables, computers, radio
   and everything else sit at exactly their setup size/place —
   only their scale by depth changes as he moves them, on the
   office's own 76px walk depth. Save untouched: this is draw
   scale only, no dx/dy/angle/size in the save ever changes. */
const OFFICE_PX_PER_M=72; /* the office's original px-per-metre */
const OFFICE_HOME_DY={radioTable:-36,officeDesk:-36,radioTower:-64.8,
 radioLaptop:-51.8,radioMic:-60.8,radioSoundboard:18,radioChair:-36,
 officeComputer:-36,officePhone:-16,guestLedger:-12,receptionBell:-34,
 radioSign:-2.8,officeSign:-2.8,ticketBooth:-43.2};
function itemDimScale(c){
 if(!c||!c.zoneRect||!c.defRect)return 1;
 const front=c.zoneRect.y+c.zoneRect.h-10;
 const depth=c.zoneKey==="main"?76 /* OFFICE_ROOM.walkDepth */
  :roomWalkDepthPx();
 const homeDy=c.zoneKey==="main"?(OFFICE_HOME_DY[c.name]||0):0;
 const homeT=clamp((front-(c.defRect.y+c.defRect.h+homeDy))/depth,0,1);
 const curT=clamp((front-(c.y+c.h))/depth,0,1);
 return clamp(caretakerLane(curT)/caretakerLane(homeT),.5,1.75);}
const TILE_01=CARETAKER_DIM.pxPerM/10; /* 0.1 m grid square, off the caretaker */
/* 📐🟩 STRAIGHT GRID (Corey): no more diagonal / diamond grid —
   the whole game is on a straight-line grid now, Pokemon
   Ruby/Gold style. The office floor's back edge is ONE
   straight horizontal line right across (y428, under the
   TV where the white and purple walls meet), never sloping
   down to the sides, and the green walking grid, the build
   tiles and every path line run straight across / straight
   up-down on it. */
const OFFICE_FLOOR={x0:352,x1:1230,cx:795,frontY:508,sideY:428,cornerY:428};
/* 🏢📐 EVERY ROOM = THE OFFICE ROOM (Corey): every single room
   in the motel is now exactly the same style, movement and
   space as the office room, with the same dimensions — room
   height 178, back wall 88 high (cream left / purple right,
   one straight seam), floor band 90 deep, and the SAME
   walkable movement space: feet from the front edge right
   back 76 to the foot of the back wall, on the straight
   0.1 x 0.1 green grid, with auto-height shrinking towards
   the back wall and growing towards the front. Guest,
   luxury, bunk and monster rooms, kitchen, shop, storage,
   dining hall, spare rooms and every basement room. Joined
   rooms keep their joined width (one big room, walk across
   it) with the office shell stretched across the whole
   joined room in the same dimensions. The office room
   itself is not changed. */
const OFFICE_ROOM={h:178,wallH:88,floorH:90,walkDepth:76};
/* 🧱 Corey: ceilings back DOWN — rooms are not stretched tall
   any more. Every room (tower, dining, spare rooms) is 148
   tall like the basement rooms, bottom anchored on the same
   floor line, so there is a thick 42 slab of space between
   each room top-to-bottom instead of rooms squashed close
   together. The office room itself stays as it was. */
/* 🎮 PLAYER DYNAMICS FOR EVERYBODY (Corey): every person,
   every guest, every hunter and every monster has the same
   dynamics as Corey's player character — same speed, same
   whole-floor depth movement, same stairs/elevator routing,
   same auto-height — so Corey can tap any of them, take
   control, and move them around exactly like he moves
   himself. */
const PLAYER_SPEED=300;
function officeBackY(x){return OFFICE_FLOOR.cornerY;}
function inOfficeFloor(x,floor){return floor===0&&x>=OFFICE_FLOOR.x0&&x<=OFFICE_FLOOR.x1;}
/* how deep the walkable floor is at a spot: {back,front} feet
   lines, or null where there is no floor depth (stairs,
   elevator shaft, outside) and everybody walks the front line */
function walkDepthRange(x,floor){
 if(typeof x!=="number"||typeof floor!=="number")return null;
 if(inOfficeFloor(x,floor))return{back:officeBackY(x)+4,front:OFFICE_FLOOR.frontY};
 const front=FLOOR_Y[floor],back=front-roomWalkDepthPx();
 /* 🏢📐 every room, same movement space as the office at
    the room's own ceiling height: the whole floor in depth,
    front edge back to the foot of the back wall (63 in a
    148 room = the office's 76 in its 178, caretaker-scaled
    so heads match the ceiling at the back) — no room is a
    shallow front-line strip any more. Only the elevator
    shaft and staircases stay front-line, so nobody pops
    crossing between floors. */
 if(floor===0){
  if(x>=232&&x<352)return{back:back,front:front}; /* revolving doors */
  if(x>=1420&&x<2370)return{back:back,front:front}; /* dining + spare rooms */
  return null;}
 if(floor<0)return x>=470&&x<=2558?{back:back,front:front}:null;
 /* tower rooms + roof: whole room floors, either side of the
    elevator shaft, clear of both staircases */
 return x>=470&&x<2370&&!(x>=1230&&x<1420)
  ?{back:back,front:front}:null;}
function walkDepthY(e){
 if(!e||e.riding||e.fire||e.esc||e.floatY!=null)return null;
 const range=walkDepthRange(e.x,e.floor);if(!range)return null;
 return clamp(typeof e.officeY==="number"&&isFinite(e.officeY)
  ?e.officeY:range.front,range.back,range.front);}
function setWalkTarget(e,x,floor,y){if(!e)return;
 const range=walkDepthRange(x,floor);
 e.officeTX=x;
 e.officeTY=range?clamp(y,range.back,range.front):FLOOR_Y[floor];}
/* a random depth row on the 0.1 grid at a spot, back to front */
function roamDepthY(x,floor){const range=walkDepthRange(x,floor);
 if(!range)return FLOOR_Y[floor];
 const rows=Math.max(0,Math.floor((range.front-range.back)/TILE_01));
 return range.front-Math.floor(Math.random()*(rows+1))*TILE_01;}
/* a roaming person or hunter picking a spot in a room picks a
   spot anywhere on the whole floor, back wall to front edge,
   on the same 0.1 × 0.1 squares Corey places furniture with */
function roamWalkTarget(e,x,floor){if(!e)return;
 if(walkDepthRange(x,floor))setWalkTarget(e,x,floor,roamDepthY(x,floor));
 else{e.officeTX=null;e.officeTY=null;}}
/* ease a character's feet back to the front line (leaving a
   room, heading for the stairs / elevator) */
function easeWalkDepth(e,dt,speed){
 if(!e)return;const range=walkDepthRange(e.x,e.floor);if(!range)return;
 const cur=typeof e.officeY==="number"&&isFinite(e.officeY)
  ?e.officeY:range.front;
 e.officeY=cur+clamp(range.front-cur,-speed*dt,speed*dt);}
function easeOfficeDepth(e,dt,speed){easeWalkDepth(e,dt,speed);}
let migratedTower=false,migratedLeftRooms=null,migratedFireRoom=null,migratedNoBackExit=false,migratedFrontStairs=null,migratedNoBackStairs=false,migratedBottomStairs=false,migratedBigRooms=false,migratedDiningHall=null,migratedBackElev=null,migratedBackStairs34=false,migratedExtraRoom=null,migratedFront23=false,migratedBottomFrontDown=false,migratedBackDollSpider=false,migratedStairsGhostVamp=false,migratedBackStairsFull=false,migratedKingStairs=false,migratedElevOperator=false,migratedBottomBackDown=false,migratedNoGhostVampStairs=false,migratedGuestDownKingStairs=false,migratedBackStairsUpOne=false,migratedBackDollSpiderRun=false,migratedStairsCrisscross=false,migratedStairsGap=false,migratedStairsFullAccess=false,migratedStairsBack=false,migratedSecurityRoom=false;
let _maxFloorCache={state:null,rooms:null,len:-1,val:1};
function maxFloor(){if(!S||!S.rooms||!S.rooms.length)return 1;
 const c=_maxFloorCache;
 if(c.state===S&&c.rooms===S.rooms&&c.len===S.rooms.length)return c.val;
 let v=1;for(const r of S.rooms)if((r.floor||0)>v)v=r.floor||0;
 _maxFloorCache={state:S,rooms:S.rooms,len:S.rooms.length,val:v};return v;}
function roofFloor(){return maxFloor()+1;}
/* Basement goes as many levels DOWN as you can go UP (tower floors + roof). */
function basementDepth(){try{return Math.max(3,roofFloor());}catch(e){return 3;}}
function ritualFloor(){try{return basementRect('temple').floor;}catch(e){return -3;}}
function ritualY(){return FLOOR_Y[ritualFloor()];}
function maxRepairedFloor(){let v=1;for(const r of S.rooms)if(r.repaired&&(r.floor||0)>v)v=r.floor||0;return v;}
function towerTopY(){return 340-190*maxFloor();}
function floorLabel(f){return f<0?"basement level "+(-f)+(f===ritualFloor()?" · sacrifice temple + your bedroom":""):f===0?"main floor":f===roofFloor()?"roof":"floor "+(f+1);}
function floorLabelCap(f){const l=floorLabel(f);return l.charAt(0).toUpperCase()+l.slice(1);}
function expansionCost(){const added=Math.max(0,maxFloor()-2);return{cash:750+added*350,ess:40+added*25};}
function expansionRoomsNext(){return Math.min(ROOMS_PER_FLOOR,MAX_ROOMS-S.rooms.filter(r=>r.floor>=1).length);}
const GUEST_LVL1_HP=15;
function guestLevel(g){return clamp(Math.round((g&&g.lvl)||1),1,99);}
function guestMaxHp(g){return guestLevel(g)*GUEST_LVL1_HP;}
function guestHp(g){return clamp(typeof (g&&g.hp)==="number"?g.hp:guestMaxHp(g),0,guestMaxHp(g));}
/* 👕🧥🦺 What a person is wearing decides if a skinwalker scratch
   makes them BLEED:
   · 👕 standard clothes (t-shirt, dress — arms exposed): a LIGHT
     scratch cuts skin and bleeds, a DEEP scratch always bleeds.
   · 🧥 long-sleeve shirt (sleeves cover the arms): a LIGHT scratch
     only cuts the sleeve — NO bleed. A DEEP scratch goes through
     standard clothes and long sleeves alike — always bleeds.
   · 🦺 body armour (police / security): even a DEEP scratch is
     stopped — NO bleed — until the armour is shredded through.
   Normal people are a mix of standard clothes and long sleeves;
   truckers, ghost hunters and streamers wear jackets/coats/hoodies
   (long sleeves); police and security wear body armour — unless
   they sneaked in undercover dressed as a normal person. */
function clothesKindOf(g){
 if(!g)return "standard";
 if(g.clothesKind==="standard"||g.clothesKind==="longSleeve"||g.clothesKind==="bodyArmour")return g.clothesKind;
 let kind;
 if(g.undercover&&!g.undercoverRevealed)kind=null; /* disguised as a normal person — no armour showing */
 else if(g.type==="police"||g.type==="security")kind="bodyArmour";
 else if(g.type==="trucker"||g.type==="hunter"||g.type==="streamer")kind="longSleeve";
 else if(g.type==="screamer"||g.type==="kid")kind="standard";
 if(!kind){let h=(g.id||0)*31;const s=String(g.name||"")+"|"+String(g.type||"");
  for(let i=0;i<s.length;i++)h=(Math.imul(h,33)+s.charCodeAt(i))>>>0;
  kind=h%2?"longSleeve":"standard";}
 g.clothesKind=kind;return kind;}
function clothesKindTxt(g){const k=clothesKindOf(g);
 return k==="bodyArmour"?"🦺 body armour":k==="longSleeve"?"🧥 long-sleeve shirt":"👕 standard clothes";}
function clothesIntact(g){return !(typeof g.clothesHp==="number"&&g.clothesHp<=0);}
/* 🩸🧪 DAMAGE OVER TIME ONLY WHEN SKIN IS PIERCED — bleeding and
   venom alike. Checked BEFORE the hit chews the covering: a hit
   that only tears/destroys the sleeve or armour does not apply
   its DoT; the next hit through the shredded covering pierces.
   deepLike = a deep scratch / spider fangs (pierces standard
   clothes and long sleeves, stopped by intact body armour);
   a light scratch only pierces exposed skin (standard clothes). */
function skinPiercedBy(g,deepLike){
 if(!clothesIntact(g))return true; /* covering already shredded — skin exposed */
 const k=clothesKindOf(g);
 if(k==="bodyArmour")return false;
 if(k==="longSleeve")return !!deepLike;
 return true;}
function guestHpTxt(g){return "Lv "+guestLevel(g)+" · ❤️ "+Math.ceil(guestHp(g))+"/"+guestMaxHp(g)+" HP"
 +" · "+clothesKindTxt(g)+" "+Math.ceil(clamp(typeof g.clothesHp==="number"?g.clothesHp:10,0,10))+"/10 HP · 🛡️ "+Math.ceil(clamp(typeof g.clothesTough==="number"?g.clothesTough:5,0,5))+"/5 toughness"
 +((typeof g.clothesHp==="number"&&g.clothesHp<=0)?" · SHREDDED — next scratch bleeds":"")
 +((g.bleedStacks||0)>0?" · 🩸 BLEEDING ×"+Math.min(5,g.bleedStacks)+"/5 (-"+Math.min(5,g.bleedStacks)+" HP every 5s)":"")
 +((g.venomDotT||0)>0?" · 🧪 VENOM "+Math.ceil(g.venomDotT)+"s left (-1 HP every 3s)":"")
 +(armsWorking(g)<2?" · 💪 1 arm working (✋ 0-5 every 2s)":"");}
const CREATURE_HIT_DMG={brute:5,vampire:4,crawler:3};
function creatureHitDmg(m){return CREATURE_HIT_DMG[m&&m.type]||3;}
const MATERIAL_VALUES={wood:5,steel:4,metal:3,silver:2,gold:1};
function materialValue(mat){return MATERIAL_VALUES[mat]!=null?MATERIAL_VALUES[mat]:MATERIAL_VALUES.wood;}
function materialValueTxt(mat){return "🧩 part value "+materialValue(mat);}
const WOOD_DOOR_HP=10,WOOD_DOOR_TOUGH=5;
const STEEL_DOOR_HP=20,STEEL_DOOR_TOUGH=10;
const METAL_DOOR_HP=30,METAL_DOOR_TOUGH=15;
const SILVER_DOOR_HP=40,SILVER_DOOR_TOUGH=20;
const GOLD_DOOR_HP=50,GOLD_DOOR_TOUGH=25;
const DOOR_MATERIALS={wood:{icon:"🪵",label:"wood",hp:WOOD_DOOR_HP,tough:WOOD_DOOR_TOUGH,value:MATERIAL_VALUES.wood},
 steel:{icon:"🩶",label:"steel",hp:STEEL_DOOR_HP,tough:STEEL_DOOR_TOUGH,value:MATERIAL_VALUES.steel},
 metal:{icon:"🔩",label:"metal",hp:METAL_DOOR_HP,tough:METAL_DOOR_TOUGH,value:MATERIAL_VALUES.metal},
 silver:{icon:"⚪",label:"silver",hp:SILVER_DOOR_HP,tough:SILVER_DOOR_TOUGH,value:MATERIAL_VALUES.silver},
 gold:{icon:"🟡",label:"gold",hp:GOLD_DOOR_HP,tough:GOLD_DOOR_TOUGH,value:MATERIAL_VALUES.gold}};
function doorMaterialStats(mat){return DOOR_MATERIALS[mat]||DOOR_MATERIALS.wood;}
const DOOR_UPGRADE_ORDER=["wood","steel","metal","silver","gold"];
const DOOR_UPGRADE_COST=25;
function doorUpgradeNext(mat){const i=DOOR_UPGRADE_ORDER.indexOf(DOOR_MATERIALS[mat]?mat:"wood");return i>=0&&i<DOOR_UPGRADE_ORDER.length-1?DOOR_UPGRADE_ORDER[i+1]:null;}
function doorUpgradeStep(mat){const i=DOOR_UPGRADE_ORDER.indexOf(mat);return i>=0&&i<4?["1st","2nd","3rd","4th"][i]:null;}
function doorUpgradeTxt(mat){const n=doorUpgradeNext(mat);if(!n)return "🟡 gold door ✓ — top upgrade, nothing after gold";const c=doorMaterialStats(mat),m=doorMaterialStats(n);return doorUpgradeStep(mat)+" upgrade: "+c.icon+" "+c.label+" → "+m.icon+" "+m.label+" ("+m.hp+" HP + "+m.tough+" toughness) · "+fmt$(DOOR_UPGRADE_COST);}
const DOOR_ROOM_LVL_NEEDED=2;
function roomUpgradedForDoor(r){return !!r&&(r.lvl||1)>=DOOR_ROOM_LVL_NEEDED;}
function roomDoorUpgradeBlock(r){if(!r||!r.repaired)return "fix/build the room first";if(!doorUpgradeNext(roomDoorMat(r)))return null;if(!roomUpgradedForDoor(r))return "⬆️ upgrade Room "+r.num+" first (Lv "+(r.lvl||1)+" → Lv "+DOOR_ROOM_LVL_NEEDED+") — rooms must be upgraded before their door";return null;}
function roomDoorUpgradeReady(r){return !!r&&r.repaired&&!!doorUpgradeNext(roomDoorMat(r))&&!roomDoorUpgradeBlock(r);}
const GOLD_DOORS={elevator:"🛗 elevator gold doors",backElevator:"🛗 back elevator gold doors"};
const METAL_DOORS={revolving:"⟳ front revolving metal doors",freezer:"🧊 deep-freeze metal door"};
function specialDoorDef(id){
 if(GOLD_DOORS[id])return{mat:"gold",label:GOLD_DOORS[id],store:"goldDoors"};
 if(METAL_DOORS[id])return{mat:"metal",label:METAL_DOORS[id],store:"metalDoors"};
 return null;}
function specialDoorState(id){const def=specialDoorDef(id);
 if(!def)return{hp:0,tough:0};
 const m=doorMaterialStats(def.mat),d=S[def.store]&&S[def.store][id];
 return{hp:clamp(d&&typeof d.hp==="number"&&isFinite(d.hp)?d.hp:m.hp,0,m.hp),
        tough:clamp(d&&typeof d.tough==="number"&&isFinite(d.tough)?d.tough:m.tough,0,m.tough)};}
function specialDoorTxt(id){const def=specialDoorDef(id);
 if(!def)return"";
 const m=doorMaterialStats(def.mat),d=specialDoorState(id);
 return m.icon+" "+def.label+" "+Math.ceil(d.hp)+"/"+m.hp+" HP · 🛡️ "+Math.ceil(d.tough)+"/"+m.tough+" toughness · "+materialValueTxt(def.mat);}
function repairSpecialDoors(){S.metalDoors=null;S.goldDoors=null;}
function goldDoorTxt(id){return specialDoorTxt(id);}
const BASE_HAND_DMG_MIN=0,BASE_HAND_DMG_MAX=5;
const HAND_DMG_MIN=BASE_HAND_DMG_MIN,HAND_DMG_MAX=BASE_HAND_DMG_MAX,ARM_OUT_S=1,ARM_BACK_S=1;
const BASIC_HAND_TRAIT={id:"basicHand",icon:"✋",label:"Basic Hand",
 ds:"has a basic hand — BASE hand damage: anyone hitting with their hands, on an object, a door or anything, rolls 🎲 0-5 fresh every hit (both arms: a punch every 1s, each arm 1s out + 1s back; one hand: every 2s). Animals and beasts do not count."};
const BASIC_HAND_MONSTER_TYPES={altar:1,banshee:1,doll:1,vampire:1};
const BEAST_TYPES={crawler:1,brute:1};
const BASIC_HAND_PEOPLE_TYPES={tourist:1,trucker:1,screamer:1,streamer:1,hunter:1,security:1,kid:1,police:1,
 cook:1,cleaner:1,tickets:1,shop:1,frontLady:1,butler:1,servant:1,slender:1};
function hasBasicHand(e){
 if(!e||typeof e!=="object")return false;
 if(e.batForm)return false;
 if(e.form==="clerk")return false;
 if(BEAST_TYPES[e.type])return false;
 if(BASIC_HAND_MONSTER_TYPES[e.type])return true;
 if(BASIC_HAND_PEOPLE_TYPES[e.type]||BASIC_HAND_PEOPLE_TYPES[e.talentKind])return true;
 return !!(e.name&&(Array.isArray(e.traits)||e.talentKind));
}
function isBeastOrAnimal(e){return !!e&&(!!BEAST_TYPES[e.type]||!!e.batForm);}
function basicHandShortTxt(e){return hasBasicHand(e)
 ?BASIC_HAND_TRAIT.icon+" "+BASIC_HAND_TRAIT.label+" (base hand damage 🎲 "+HAND_DMG_MIN+"-"+HAND_DMG_MAX+" rolled every hit)"
 :"🐾 no Basic Hand trait (animal/beast)";}
function basicHandTxt(e){
 if(isBeastOrAnimal(e))return "🐾 Animal/beast — NO Basic Hand trait: its bite/scratch/beast hit is not hand damage and keeps its own number.";
 if(!hasBasicHand(e))return "";
 let t=BASIC_HAND_TRAIT.icon+" "+BASIC_HAND_TRAIT.label+" trait — "+BASIC_HAND_TRAIT.ds;
 if(e.type==="altar"||e.type==="banshee")
  t+=" 👻 Those hands throw the room's objects — every object has its own ❤️ Health · 💥 Damage · 🛡️ Toughness (🪑 chair: Health 10 · Damage 5 · Toughness 4), and a person's 💪 Strength soaks the hit before their ❤️ Health. The ghost itself never kills.";
 if(e.type==="doll")
  t+=" 👻 Fear only still: the doll throws only tiny objects (🧱 toy block, ☕ teacup, 🥄 spoon) and only for fear — never ❤️ Health damage.";
 if(e.type==="vampire")t+=" 🧛 His bite (-4 HP) is a separate special move, not hand damage; 🦇 in bat form he is an animal and does not count.";
 return t;}
function handDamageRoll(e){return hasBasicHand(e)?irnd(BASE_HAND_DMG_MIN,BASE_HAND_DMG_MAX):null;}
function strikeObjectDurability(dmg,tough,hp){
 let left=Math.max(0,dmg||0);
 const toughDmg=Math.min(Math.max(0,tough||0),left);left-=toughDmg;
 const hpDmg=Math.min(Math.max(0,hp||0),left);
 return{toughDmg,hpDmg,toughLeft:Math.max(0,(tough||0)-toughDmg),hpLeft:Math.max(0,(hp||0)-hpDmg)};}
function armsWorking(g){if(!g)return 2;return (g.armL===false?0:1)+(g.armR===false?0:1);}
function handHitInterval(g){return armsWorking(g)>=2?ARM_OUT_S:ARM_OUT_S+ARM_BACK_S;}
function personAttackDmg(g){const r=handDamageRoll(g||{type:"tourist"});return r==null?0:r;}
function handAttackReset(g){g.handT=0;g.handNextHit=ARM_OUT_S;
 g.handFirstArm=(g.armR===false&&g.armL!==false)?"L":"R";g.punchArm=g.handFirstArm;}
function handAttackTick(g,dt){
 if(!hasBasicHand(g))return [];
 if(armsWorking(g)<=0)return [];
 if(typeof g.handT!=="number"||typeof g.handNextHit!=="number")handAttackReset(g);
 if(!isFinite(g.handT)||!isFinite(g.handNextHit)||g.handNextHit<=0)handAttackReset(g);
 g.handT+=Math.min(Math.max(dt||0,0),1);const hits=[];
 if(g.handT-g.handNextHit>4)handAttackReset(g);
 while(g.handT>=g.handNextHit&&hits.length<4){hits.push(personAttackDmg(g));
  g.handNextHit+=handHitInterval(g);
  if(armsWorking(g)>=2)g.punchArm=g.punchArm==="R"?"L":"R";
  else g.punchArm=g.armL===false?"R":"L";}
 return hits;}
function handArmExtension(g,arm){
 if(!g||typeof g.handT!=="number")return 0;
 if(arm==="L"&&g.armL===false)return 0;if(arm==="R"&&g.armR===false)return 0;
 const first=g.handFirstArm||"R";
 const local=g.handT-((armsWorking(g)>=2&&arm!==first)?ARM_OUT_S:0);
 if(local<0)return 0;
 const ph=local%(ARM_OUT_S+ARM_BACK_S);
 return ph<ARM_OUT_S?ph/ARM_OUT_S:1-(ph-ARM_OUT_S)/ARM_BACK_S;}
const GUEST_TYPES={
 tourist:{label:"Tourist",color:"#ffd166",skin:"#f2c49b",resist:0,pull:1,fee:45,loot:[15,45],heat:4,desc:"Ordinary traveller. Easy to frighten."},
 trucker:{label:"Trucker",color:"#8ecae6",skin:"#c98d5e",resist:.18,pull:.8,fee:40,loot:[10,35],heat:4,desc:"Tough, tired, hard to scare — dangerous up close."},
 screamer:{label:"Screamer teen",color:"#ff8fab",skin:"#f6cfae",resist:-.15,pull:1.15,fee:30,loot:[5,25],heat:6,desc:"Screams spread fear to everyone nearby… and raise heat."},
 streamer:{label:"Streamer",color:"#c77dff",skin:"#e8b08a",resist:.05,pull:1.25,fee:70,loot:[30,80],heat:9,desc:"Films everything. Scares on camera raise heat and spread fear — and they may spot a hidden camera (though their audience boosts your livestream)."},
 hunter:{label:"Ghost hunter",color:"#80ed99",skin:"#d9a066",resist:.42,pull:1.7,fee:65,loot:[25,60],heat:8,desc:"Came looking for you. Resists fear, drawn fast to the core."},
 security:{label:"Security guard",color:"#adb5bd",skin:"#a9714b",resist:.3,pull:1.1,fee:0,loot:[10,30],heat:10,desc:"Patrols the halls. Can banish your creatures and spot hidden cameras."},
 kid:{label:"Kid",color:"#4cc9f0",skin:"#f2c49b",resist:-.25,pull:.7,fee:0,loot:[0,5],heat:3,desc:"A kid with their family — $10 haunted tour ticket by day, sleeps in the family room at night. 🎂 A kid in the robot room by day is at the birthday party — the robots look after them there, happy and never scared; a tour kid is taken to the party too. 🪆 Just hanging around on the tour after seeing the dolls, a doll follows them; staying for the night, no doll follows them past — one doll goes off to their room and sits on their bed."},
 police:{label:"Police officer",color:"#4361ee",skin:"#f2c49b",resist:.45,pull:1.3,fee:0,loot:[15,40],heat:14,desc:"Armed and investigating. Very dangerous to your core body — and very likely to spot a hidden camera."}
};
const CLOTHING_ITEMS=["👕 t-shirt","👖 jeans","🧥 jacket","👢 boots","👗 dress","👟 sneakers","🧥 hoodie","🧥 coat","🥾 boots","🧥 uniform jacket","👕 little shirt","🧥 uniform","🧢 lucky cap","🧢 cap"];
const BODY_LOOT_ITEMS={
 tourist:[["📱 phone",8,18,0,0],["👛 wallet",0,0,0,0],["🕶️ sunglasses",3,9,0,0],["🔑 car keys",2,6,0,0],["🍀 lucky charm",0,0,4,9],["👕 t-shirt",0,0,0,0],["👖 jeans",0,0,0,0]],
 trucker:[["📱 phone",6,14,0,0],["👛 wallet",0,0,0,0],["🔑 truck keys",3,8,0,0],["🍫 snack bar",1,3,0,0],["🧢 lucky cap",2,6,2,5],["🧥 jacket",0,0,0,0],["👢 boots",0,0,0,0]],
 screamer:[["📱 phone",7,16,0,0],["🎧 earbuds",4,10,0,0],["👛 little purse",0,0,0,0],["💄 lip gloss",1,4,0,0],["👗 dress",0,0,0,0],["👟 sneakers",0,0,0,0]],
 streamer:[["📱 phone",12,26,0,0],["📷 camera",14,30,0,0],["💡 ring light",6,14,0,0],["🎧 earbuds",4,10,0,0],["🧥 hoodie",0,0,0,0],["👟 sneakers",0,0,0,0]],
 hunter:[["📟 EMF meter",6,14,5,10],["🔦 flashlight",4,9,0,0],["💧 holy water",0,0,6,12],["📓 notebook",2,6,2,5],["📱 phone",6,14,0,0],["🧥 coat",0,0,0,0],["🥾 boots",0,0,0,0]],
 security:[["📻 radio",8,16,0,0],["🔦 torch",4,9,0,0],["🔑 keys",3,7,0,0],["👛 wallet",0,0,0,0],["🧥 uniform jacket",0,0,0,0]],
 kid:[["🧸 teddy",0,0,3,6],["🍬 candy",0,2,0,0],["🧢 cap",1,4,0,0],["👕 little shirt",0,0,0,0]],
 police:[["📻 radio",8,16,0,0],["🔦 torch",4,9,0,0],["📓 notebook",2,6,0,0],["👛 wallet",0,0,0,0],["📱 phone",8,18,0,0],["🧥 uniform",0,0,0,0]]
};
function makeBodyLoot(g,bonusCash){
 const t=GUEST_TYPES[g.type]||GUEST_TYPES.tourist;
 const pool=(BODY_LOOT_ITEMS[g.type]||BODY_LOOT_ITEMS.tourist).slice();
 const items=[];let cash=Math.round(irnd(t.loot[0],t.loot[1])*(traitHas(g,"lucky")?1.25:1))+(bonusCash||0),ess=0;
 const takeN=Math.min(pool.length,g.type==="kid"?2:3);
 const phoneAt=pool.findIndex(it=>it[0]==="📱 phone");
 if(phoneAt>=0)pool.unshift(pool.splice(phoneAt,1)[0]);
 const clothAt=pool.findIndex(it=>CLOTHING_ITEMS.includes(it[0]));
 if(clothAt>0)pool.splice(1,0,pool.splice(clothAt,1)[0]);
 for(let i=0;i<takeN;i++){const it=(i===0&&phoneAt>=0)||(i===1&&clothAt>=0)?pool.shift():pool.splice(Math.floor((rollD100()-1)/100*pool.length),1)[0]  ;
  items.push(it[0]);cash+=irnd(it[1],it[2]);ess+=irnd(it[3],it[4]);}
 if(g.bat&&!items.includes("🏏 baseball bat"))items.push("🏏 baseball bat");
 return{cash:Math.max(0,cash),ess:Math.max(0,ess),items};}
function hasBodyLoot(g){return !!(g&&g.state==="dead"&&!g.looted&&g.loot&&Array.isArray(g.loot.items));}
function ensureBodyLoot(g){
 if(g&&g.state==="dead"&&g.bodyStage&&!g.looted){
  if(!g.loot||!Array.isArray(g.loot.items))g.loot=makeBodyLoot(g,0);
  g.loot.cash=Math.max(0,Math.round(g.loot.cash||0));g.loot.ess=Math.max(0,Math.round(g.loot.ess||0));}
 return g;}
function bodyLootTxt(g){if(!hasBodyLoot(g))return "";
 return g.loot.items.join(" · ")+" · 💵 "+fmt$(g.loot.cash)+(g.loot.ess?" · 👻 +"+g.loot.ess+" essence":"");}
function pocketCount(){return Object.values(S.pocket||{}).reduce((a,n)=>a+(+n||0),0);}
function lootBody(g){
 if(!hasBodyLoot(g))return null;
 const loot=g.loot;g.loot=null;g.looted=true;
 S.cash=(S.cash||0)+loot.cash;S.ess=(S.ess||0)+loot.ess;
 if(!S.pocket||typeof S.pocket!=="object")S.pocket={};
 let toStore=0;
 loot.items.forEach(it=>{if(lootStoredCount()<lootStorageCap()){S.lootStorage[it]=(S.lootStorage[it]||0)+1;toStore++;}
   else S.pocket[it]=(S.pocket[it]||0)+1;});
 floater(g.x,(typeof g.y==="number"?g.y:FLOOR_Y[g.floor]||508)-86,
  "🎒 Looted "+g.name+": "+loot.items.join(" · ")+" · +"+fmt$(loot.cash)+(loot.ess?" · +"+loot.ess+" essence":""),"#ffc857");
 fx.push({x:g.x,y:(typeof g.y==="number"?g.y:FLOOR_Y[g.floor]||508)-44,t:0,kind:"ring",r:52});
 logMsg("🎒 You loot ALL of "+g.name+"'s stuff off the body: "+loot.items.join(", ")+" — +"+fmt$(loot.cash)+(loot.ess?", +"+loot.ess+" essence":"")+(toStore?". 📦 "+toStore+" into storage ("+lootStoredCount()+"/"+lootStorageCap()+") for the 🛍️ shop.":". Items in your 🎒 pocket ("+pocketCount()+") — build a 📦 storage room + 🛍️ shop to resell them."),"good");
 beep(880,.14,"sine",.045);setTimeout(()=>beep(1318,.18,"sine",.04),110);
 updateHUD();return loot;}
const MONSTER_TYPES={
 altar:{label:"Altar Guy",icon:"👻",kind:"ghost",cash:0,ess:0,souls:0,thresh:80,speed:95,heat:0,scare:{nm:"🥶 Cold whisper",fear:13,cd:7,range:120},desc:"👻 GHOST — fear only, he can NEVER kill. 👻🌑 He sees straight through darkness because he is a ghost — darkness alone never hides a person (or hunter) from him, though 🌫️ fog and 💨 smoke/steam still completely cover them from him. The purple ghost of the 🛐 Worship Room — EVERY Worship Room comes with its OWN purple ghost included (the first one is active from the start; build/place another ghost room and a second ghost moves in with it, expand ghost rooms together and every ghost stays in the one expanded room). In his ghost room he turns SIDEWAYS, head leading, flying around in circles (the figure eight when ghost rooms are expanded) — no fog halo round him: thin low fog sits in the bottom of the room under the steady fan light, running the whole length of the room from the bed wall to the other wall, and by day he circles low UNDER it with a faint wake moving through the fog, while at night he flies ABOVE the fog, sideways over the top of it — thin enough that you can still see him and the candles clearly, and the fan light stays on steady and warm over the dark purple pentagram in the middle of the candles — purple flames on plain wax, steady light with NO flashing, so you can always see the candles clearly; he picks up little bits of furniture he can hold in his hand — 🕯️ candles, 🪑 chairs, 🥄 spoons, 🔪 knives, plates and books — and THROWS them at people — the OBJECT does physical damage depending on its size and toughness (🪑 chair size 5 · toughness 4 = 5 HP, 🔪 knife 4 HP, 📕 book 3 HP, 🕯️ candle / 🥄 spoon / 🍽️ plate 2 HP, ☕ teacup 1 HP; fragile low-toughness things shatter) — by day, when a person comes into his room, he randomly starts throwing those objects at them to scare and hurt them — haunting whoever is in his room, and at night he floats out through the motel whispering freezing words (🥶 Cold whisper, +fear, slows their pull to Room 0); at 80+ fear the guest is overwhelmed and either 💫 faints (vulnerable — a physical creature can kill them) or 🏃 runs away. 🖼️🪞 He TELEPORTS through the pictures on the walls and cracked-mirror decorations to get around the motel (ghosts only — the dolls do NOT teleport, they use the vents and hide under tables). He never picks up, drags or kills a PERSON — only the little furniture he throws. No candle in his hand — the hand holding an object (or slamming a door shut) glows a little purple, with little purple flakes on the object/door while his power is on it. ✋ He has the Basic Hand trait (hand damage 🎲 0-5 if he used his hands) but 👻 the ghost himself still never kills — his thrown objects can hurt someone down to 1 HP, a physical creature has to finish them. Tap his Worship Room for his orders: 😱 Scare / ☠️ Hunt / 🛡️ Guard / 👹 Roam."},
 banshee:{label:"Banshee",icon:"😱",kind:"ghost",cash:140,ess:35,souls:1,thresh:74,speed:105,heat:2,scare:{nm:"😱 Wail",fear:15,cd:9,range:190,aoe:320},desc:"👻 GHOST — fear only, she can NEVER kill. 👻🌑 She sees straight through darkness because she is a ghost — darkness alone never hides a person (or hunter) from her, though 🌫️ fog and 💨 smoke/steam still completely cover them from her. Her wail frightens everyone nearby; at 74+ fear guests are overwhelmed and either 💫 faint or 🏃 run away. 🖼️🪞 She TELEPORTS through the pictures on the walls and cracked-mirror decorations to get around the motel (ghosts only — the dolls do NOT teleport). 👻↔️ In her ghost room she turns SIDEWAYS, head leading, flying around in circles — no fog halo round her; she picks up little bits of furniture — 🕯️ candles, 🪑 chairs, 🥄 spoons, 🔪 knives — and throws them at people — by day, when a person comes into her room, she randomly starts throwing those objects at them to scare them — the object does physical damage depending on its size and toughness (🪑 chair 5 HP · 🔪 knife 4 · 📕 book 3 · 🕯️🥄🍽️ 2 · ☕ teacup 1), but she herself never kills: it can hurt them down to 1 HP, a physical creature has to finish them. ✋ She has the Basic Hand trait (hand damage 🎲 0-5 if she used her hands) but 👻 she herself still never kills."},
 doll:{label:"Porcelain Doll",icon:"🪆",kind:"ghost",cash:180,ess:70,souls:2,thresh:72,speed:84,heat:0,scare:{nm:"🪆 Watching stare",fear:10,cd:6,range:170},desc:"👻 GHOST — fear only, she can NEVER kill. 👻🌑 She sees straight through darkness because she is a ghost — darkness alone never hides a person (or hunter) from her, though 🌫️ fog and 💨 smoke/steam still completely cover them from her. ONE small porcelain doll per doll room (expanded doll rooms keep one each), walking upright on two feet like a person — and dolls do NOT help: no cleaning mess, no carrying food trays. ☀️🪆 BY DAY SHE SITS IN THE DOLL ROOM — on the bed, on the single couch rotated to face the bed, or in the little castle play area between them — creeping slightly and doing little TWITCHES to scare tour guests who face her (a tiny pink ✦ marks the real one for you). ☀️🧒 She only follows a child who is just hanging around on the haunted tour — not in the motel for the night — once they have seen the dolls in the doll room, especially a scared one, attacking with her Watching stare (fear only, capped by day, never kills) and HIDING FROM THE PARENTS: she keeps behind the kid, away from the nearest adult, and if a parent actually sees her she STOPs and FREEZES like an ordinary doll until no adult is looking. A child who just goes past the dolls is NOT followed. 🛏️ If the child is staying for the night, no doll follows them past: one doll goes off to the child's room and sits on their bed instead. 🌇 In the afternoon she leaves the doll room and sits on a guest bed, ready for the night. 🌬️ She climbs through the vents to get about FAST — the small hunters are the 🪆 dolls and the 🕷️ spiders, and anything that small uses the vents to move around the map fast: into the nearest grille, through the ducts, out of the vent nearest where she is going, far across a floor as well as between floors (dolls never teleport — that is the ghosts, through pictures and mirrors). 🌙 At night ONE doll sits on the bed of a child who SAW THE DOLLS on the 🎟️ haunted tour (only that child — a child who never saw them gets no bed doll), staring all night, while the OTHER dolls wait in the doll room all night. ✨🌙 Each doll EATS ONE SOUL a night from your souls — no soul in hand and she goes hungry and stares weaker. Mess is yours (or your hired cleaners') to clean: tap a mess pile and you walk over and scrub it. Mess left lying raises heat and frightens guests who see it. ✋ She has the Basic Hand trait (tiny porcelain hands, hand damage 🎲 0-5 if she used them) but 👻 fear only still wins — never HP damage."},
 brute:{label:"Animatronic Brute",icon:"🤖",kind:"physical",cash:520,ess:140,souls:5,thresh:35,speed:72,heat:6,scare:{nm:"🤖 Animatronic screech",fear:18,cd:10,range:150,aoe:240},desc:"🤖🎤 PHYSICAL — the top brutes are ANIMATRONIC ROBOTS now, Five Nights style: a big segmented suit shell (stitched seams, belly plate, buttons and a little bowtie) over a metal endoskeleton you can see at the neck, shoulders, elbows and knees, a hinged jaw full of square teeth that chomps in servo steps, glowing eyes deep in black sockets under heavy eyelids, his old horns bolted on in segments, loose coloured wires, and a torn patch in the suit showing the endo ribs inside. It attacks to kill. 🤖👀 ROBOT EYES: every robot — the 🐱 cat, 🐶 dog and 🐻 bear robots included — can see in 🌑 darkness and straight through 🌫️ fog, 💨 smoke/steam, gas and 🔥 fire, so none of that cover ever hides a person (or hunter) from a robot: it can still pick, scare and hunt them (🧛👻 vampires and ghosts only see through darkness). Slow, huge, unmistakable — stiff servo steps, the odd head-tilt twitch, and eyes that flicker. Its animatronic screech terrifies a crowd; its chunky suit hand hits for -5 HP at 35+ fear (🌙 Lv1 guests have 15 HP — three hits; or a 💫 fainted guest any time) but raises lots of heat. 🤖 It is a MACHINE, so it does NOT count for the ✋ Basic Hand trait — that -5 is an animatronic hand hit, not hand damage. It still runs on the 🍖 meat meals your cooks carry out at night. 🎤 By day it is a performer: there is a stage in the middle of its robot room, between the two windows, and the robots get up on it just before 12 PM for their singing show, 12:00 PM to 1:00 PM, then step down when it finishes. 🐱🤖 ONE of the robots is the CAT ROBOT — grey suit shell, bolted-on cat ears with pink insides, whiskers, a pink cat nose, green glowing eyes, a pink bowtie and a long segmented tail that curls and sways — and she SINGS. 🐶🤖🎸 ANOTHER robot is the DOG ROBOT — golden-brown suit, long floppy bolted-on ears, a spot patch over one blue eye, a big black dog nose, a blue collar with a tag and a wagging segmented tail — and he plays LEAD GUITAR on his red electric guitar. 🐻🤖🥁 And the BEAR ROBOT — chocolate-brown suit, round bear ears, tan muzzle and belly, red bowtie, drumsticks in his hands — plays the DRUM SET on the stage: bass drum, snare, toms and cymbals. Any extra robots past the trio keep their horns. 🎤 The robots are a BAND called CRISSCROSS, and they have their own songs: “Crisscross Circuit”, “Meow in the Machine”, “Jump the Wires” and “Servo Serenade” — one song every 15 minutes of the 12 PM – 1 PM show, the 🐱 cat robot singing, the 🐶 dog robot on lead guitar and the 🐻 bear robot on the drum set. 🎂🤖 BY DAY THE ROBOTS LOOK AFTER THE BIRTHDAY KIDS: every day there is a birthday party in the robot room, 9:00 AM – 4:00 PM — the birthday kid and four friends in party hats gather in front of the stage, the robots stand round looking after them (happy, never scared, never hunted), perform on the stage for them 12:00 PM – 1:00 PM, then cake until they head home at 4:00 PM. One birthday kid a day, a girl one day and a boy the next: if it's a girl she gets a 🩷 PINK cake, if it's a boy he gets a 🩵 BLUE cake, on the party table in front of the stage with the candles lit. The walls have 🎂 HAPPY BIRTHDAY painted on them in rainbow letters, bunting and balloons, and 🌈 4 rainbow stripes painted on the wall at a 45° angle. 🤍🌈 The robot room walls are painted WHITE — exactly the same walls, just white paint, with the HAPPY BIRTHDAY, rainbow stripes, bunting and balloons still on them — and the floor is rainbow coloured levels, a different colour on every level. 🪑🍽️🛝 On the side of the stage towards the door there is a bunch of party chairs and tables; on the other side, between the stage and the other wall, is the kids' playground corner — toy shelf full of toys, a slide and a ball pit, with swings, a seesaw and a rocking horse in bigger expanded rooms."},
 vampire:{label:"Vampire",icon:"🧛",kind:"physical",cash:380,ess:80,souls:3,thresh:35,speed:135,heat:3,scare:{nm:"🧛 Hypnotic hiss",fear:14,cd:7,range:120},desc:"🧛 PHYSICAL — it attacks to kill. 🧛🌑 NIGHT VISION: it sees in the darkness — darkness alone never hides a person (or hunter) from the vampire or its 🦇 bat, though 🌫️ fog and 💨 smoke/steam still completely cover them from it. Every ⚰️ Coffin Room comes with its own vampire, included — expand coffin rooms together and every vampire stays in the one expanded room. ⚰️ By day its REAL BODY stays inside the coffin — it never leaves; 🦇 its bat flies out by day, flies back to the coffin room and stays there until the AFTERNOON (4 PM), then flies back out. 🌙 When the hunt starts the vampire can TELEPORT straight to its bat — only ONCE every 12 hours. At night the body climbs out and 🦇 TURNS INTO A BAT to fly around the motel — between floors, across the tower, after fleeing prey — then transforms back beside its prey to hiss, drink and bite, and flies back to its coffin to rest. 👹🛗 Like all monsters it can use the elevator (it rides up in body form to sleeping prey; awake prey it flies after as a bat). 🦇 The stalking bat HYPNOTISES the sleeping guest first (🌀 spirals), then the vampire drinks their blood and CONVERTS them — only ONCE per day/night cycle per vampire. 🧛🩸 That conversion bite is a SPECIAL MOVE only vampires have. No second vampire ever links onto the same person — extra vampires pick a different guest or help with bodies/blood. 👻 And a vampire cannot touch a ghost's target until that guest is 💫 unconscious or 🏃 running for the exit, when it can claim them and intercept. 👁️🌀 Its GAZE slows whoever it looks at (the bat by day, the flying bat or the body by night) and slowly hypnotises them until they stop in a trance. They do NOT turn straight away and the bitten, converted guest does NOT die: they get no more fear, stay the nights they booked, then leave paying extra (+50% on their last night) into town and slowly become a vampire over the next few days (see the 🧛 Town tracker in 🧳 Guests). Awake/terrified prey that is not hypnotised it still bites for -4 HP at 35+ fear (🌙 Lv1 guests have 15 HP; or a 💫 fainted guest). ✋ In body form he has the Basic Hand trait — if he uses his hands, hand damage is 🎲 0-5 a strike; the bite is a separate special move, and 🦇 in bat form he is an animal and does not count. 🌙🧛 At night he HELPS: in his downtime he picks up bodies lying waiting and carries them up to the 🕯️ rooftop sacrificing altar, and in the cleanup after the hunt he goes around ALL the 🩸 blood mess — he drinks up what he needs (hunger falls) and transports the blood he does not need down to the 🧊 deep freeze. 🌅 Whatever he is doing, he flies back and is inside his ⚰️ coffin BEFORE SUNRISE."},
 crawler:{label:"Hallway Crawler",icon:"🕷️",kind:"physical",cash:0,ess:0,souls:0,thresh:40,speed:112,heat:3,scare:{nm:"🕷️ Ceiling scratch",fear:13,cd:7,range:135},desc:"🕷️ PHYSICAL — it attacks to kill. Your KEPT spiders: the MALE spiders have GREEN bodies with PURPLE eyes, and the WOMAN spiders have PURPLE bodies with GREEN eyes — one woman spider with her pink bow, a bit smaller than the queen, the bigger dark purple QUEEN female with her bow, and the extra green male spiders — ONE spider for every spider room, and every expanded block of a spider room gets its own spider. The spider from the old spider web room (the Venom Spider) is DELETED. They live in THEIR OWN 🕷️ Spider rooms — black walls, windows with bright light shafts, MORE webs everywhere — some of them with old bones from people caught in them, scattered at random — the first two room partitions turned into STONE PILLARS and the next partition, the one by the nest, REMOVED (the nest itself stays), and three big nest eggs in a silk nest on the right — each spider hiding up on the roof (ceiling) of the whole expanded room by day, in a room kept dark but not completely dark so the spiders stay hidden up there, never living in a guest bedroom. Expand spider rooms together and every spider stays in the one bigger room — one spider for each expanded part, and they all patrol the WHOLE big room, into each other's space. 🔴👀 In the guest-room vents you can see the vent spiders’ six RED eyes — 3 on top, 3 on the bottom — blinking at random, and rarely an arm dangles out of a vent, waving “please help…”, then slips back inside. By day, VERY rarely, a vent makes quiet scratching, kicking and bumping noises, like people/things crawling around inside the vents. 👑🟣♀️ The bigger dark purple female is the QUEEN: she stays in the spider room looking after her three nest eggs and tells every other spider what to do, how to hunt and where to hunt — each spider is sent after ONE guest in ONE room (or, if she is the only spider, she hunts herself). The hunters stay in their room or go looking for their guest: ceiling-stalk, scratch from above, web the door shut, and past 40 fear the spider drops down and its VENOM BITE puts the guest ASLEEP — no HP hit — then wraps them up alive in web, carries them back to the spider room and hangs them upside down in the MIDDLE of the room from the ceiling. One spider keeps them asleep through the night hours — the queen herself, ceiling-guarding the hanging cocoons (+5% fear, +5% bonus XP if they die within 24 hours); with no queen, one of the hunters stays as keeper. Their fear climbs in the cocoon nightmare, and when the fear bar is FULL the spider kills them if they are still alive (any still alive at dawn are killed then too), then takes the wrapped body where they all go — up to the 🕯️ rooftop sacrificing altar. In the dark its body disappears and only its eyes show — purple eyes for the green males, green eyes for the purple women. 🌬️🕷️ VENTS — spiders are small hunters (🕷️ spiders + 🪆 dolls): empty-handed, a spider uses the vents to move around the map FAST — into the nearest grille, through the ducts and out of the vent nearest where it is going, to another floor or far across the same floor, instead of waiting for the elevator or crawling the whole way (locked doors do not stop it either). Carrying a 🕸️ cocoon or body it is too loaded for the vents and carries it the normal way. 🐾 Spiders are animals, so they do NOT count for the ✋ Basic Hand trait — the venom bite is not hand damage and takes no HP (only defending your core do they scratch for -3 HP)."},
};
function rollD100(){return 1+Math.floor(Math.random()*100);}
function chanceD100(pct){return rollD100()<=clamp(pct,0,100);}
const WOOD_THROW={chair:1,table:1,book:1,tome:1,frame:1,toyblock:1,drumstick:1,rollingpin:1};
const HUNTER_HEALTH={altar:{king:15,queen:12},banshee:{king:12,queen:15},
 doll:{king:9,queen:12},brute:{king:21,queen:18},
 vampire:{king:18,queen:15},crawler:{king:15,queen:18}};
const HUNTER_SHORT={altar:"Altar Guy",banshee:"Banshee",doll:"Porcelain Doll",
 brute:"Animatronic Brute",vampire:"Vampire",crawler:"Spider"};
function hunterRank(m){return m&&(m.rank==="king"||m.rank==="queen")?m.rank:"hunter";}
function hunterHealthBase(type,rank){const h=HUNTER_HEALTH[type]||{king:15,queen:12};
 return rank==="king"?h.king:rank==="queen"?h.queen:(h.king+h.queen)/3;}
function hunterHealthMax(m){return m&&MONSTER_TYPES[m.type]?hunterHealthBase(m.type,hunterRank(m)):0;}
function hunterHealthOf(m){if(typeof m.healthPool!=="number"||!isFinite(m.healthPool))
  m.healthPool=hunterHealthMax(m);
 return clamp(m.healthPool,0,hunterHealthMax(m));}
function hunterToughMax(m){return clamp(Math.round((MONSTER_STRENGTH[m.type]||50)/12),2,8);}
function hunterHealthTxt(m){return "❤️ Health "+Math.ceil(hunterHealthOf(m))+"/"+hunterHealthMax(m)
 +" · 🛡️ Toughness "+Math.ceil(typeof m.strengthPool==="number"?m.strengthPool:hunterToughMax(m))+"/"+hunterToughMax(m);}
function hunterName(m){if(!m)return "Hunter";const nm=HUNTER_SHORT[m.type]||(MONSTER_TYPES[m.type]?MONSTER_TYPES[m.type].label:m.type);
 return hunterRank(m)==="king"?"👑 King "+nm:hunterRank(m)==="queen"?"👸 Queen "+nm:nm+" hunter";}
function roomRanksTxt(r){const list=roomResidentMonsters(r);
 return list.map(m=>hunterName(m)+" ("+hunterHealthTxt(m)+")").join(" + ");}
function syncRoomRanks(r){
 const list=roomResidentMonsters(r);if(!list.length)return list;
 if(roomSpan(r)===1){const m=list[0];
  if(hunterRank(m)==="hunter"&&m.rank!=="hunter")
   m.rank=(isSpiderKind(m)&&m.spiderSecond===true)?"queen"
    :(rollD100()<=50?"king":"queen");
  else if(hunterRank(m)==="hunter")m.rank=rollD100()<=50?"king":"queen";
  list.slice(1).forEach(x=>{x.rank="hunter";});}
 else list.forEach((m,i)=>{m.rank=i===0?"king":i===1?"queen":"hunter";});
 for(const m of list){
  if(isSpiderKind(m)){m.spiderSecond=m.rank==="queen";
   if(m.rank!=="hunter")m.spiderWoman=false;}
  if(typeof m.healthPool==="number")m.healthPool=Math.min(m.healthPool,hunterHealthMax(m));}
 return list;}

const DAY_HIDE={
 vampire:{icon:"⚰️",one:"spare coffin",many:"spare coffins",knock:"bites them and knocks them out",put:"puts them in the spare coffin and closes the lid"},
 brute:{icon:"🤖",one:"spare animatronic suit case",many:"spare animatronic suit cases",knock:"grabs them and knocks them out",put:"folds them into the spare animatronic suit case and shuts it"},
 crawler:{icon:"🕸️",one:"silk cocoon",many:"silk cocoons",knock:"webs them up and injects its venom",put:"hangs them asleep in a silk cocoon"},
 altar:{icon:"🖼️",one:"haunted picture frame",many:"haunted picture frames",knock:"freezes them with a cold whisper until they faint",put:"pulls them into the haunted picture frame"},
 banshee:{icon:"😱",one:"soundproof wailing closet",many:"soundproof wailing closets",knock:"wails them into a faint",put:"shuts them in the soundproof wailing closet"},
 doll:{icon:"🪆",one:"giant doll box",many:"giant doll boxes",knock:"stares them into a faint",put:"tucks them into the giant doll box among the fake dolls"}};
function dayHideStyle(type){return DAY_HIDE[type]||DAY_HIDE.brute;}
function dayHideOccupants(roomId){return (S.guests||[]).filter(g=>g.dayHideRoomId===roomId
 &&(g.bodyStage==="dayHidden"||g.state==="fainted"||g.state==="wrapped"
  ||(g.state==="dead"&&g.bodyStage==="wrapped")));}
function dayHideFreeSlot(room){const occ=dayHideOccupants(room.id);
 if(occ.length>=2)return -1;return occ.some(g=>g.dayHideSlot===0)?1:0;}
function dayHideSlotX(room,slot){const q=roomRect(room);return slot===0?q.x+28:q.x+q.w-66;}
function dayHideTxt(r){const mk=ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].monster;
 if(!mk)return "";const st=dayHideStyle(mk),occ=dayHideOccupants(r.id);
 return " · "+st.icon+" 2 "+st.many+" ("+occ.length+"/2 full"
  +(occ.length?": "+occ.map(g=>g.name+" hidden").join(", "):"")
  +") — only 👑 King/👸 Queen kill by day, never more than 2 knowing"
  +" · 🌑 dark/shady hiding spots in here, hunters roam the WHOLE room";}
function hideSpotXs(room){const xs=[];
 for(const w of roomWings(room)){const segs=Math.max(1,Math.round(w.w/190));
  for(let i=0;i<segs;i++){xs.push(w.x+i*190+30);if(w.w>=150)xs.push(w.x+i*190+124);}}
 return xs;}
function fixedHideSpotXs(floor){
 if(floor<0)return[330,860,1420,2050,2465];
 if(floor===0)return[330,700,1120,1560,2465];
 const xs=[375,1218,1432,2465];
 if(floor>=roofFloor())xs.push(700,1325,1950);
 return xs;}
function hideSpotsOnFloor(floor){const xs=fixedHideSpotXs(floor).slice();
 for(const r of S.rooms||[])if(r.repaired&&r.floor===floor)xs.push.apply(xs,hideSpotXs(r));
 return xs;}
function atHideSpot(e){
 if(!e||typeof e.x!=="number"||typeof e.floor!=="number"||e.asleep)return null;
 if((e._hidSpeed||0)>60)return null;
 for(const x of fixedHideSpotXs(e.floor))if(Math.abs(e.x-x)<=36)return x;
 for(const r of S.rooms||[]){
  if(!r.repaired||r.floor!==e.floor)continue;
  for(const w of roomWings(r)){
   if(e.x<w.x-40||e.x>w.x+w.w+40)continue;
   const segs=Math.max(1,Math.round(w.w/190));
   for(let i=0;i<segs;i++){
    if(Math.abs(e.x-(w.x+i*190+36))<=36)return w.x+i*190+36;
    if(w.w>=150&&Math.abs(e.x-(w.x+i*190+154))<=36)return w.x+i*190+154;}}}
 return null;}
function releaseDayHidden(){
 const occ=(S.guests||[]).filter(g=>g.dayHideRoomId!=null);
 if(!occ.length)return 0;
 const dead=[],woke=[];
 for(const g of occ){
  const room=roomById(g.dayHideRoomId),st=dayHideStyle(g.dayHideType);
  if(g.state==="dead"&&g.bodyStage==="dayHidden"){
   g.bodyStage="await";g.grabbed=false;g.floatY=null;
   if(room){g.floor=room.floor;g.x=dayHideSlotX(room,g.dayHideSlot||0);}
   g.y=FLOOR_Y[g.floor];g.tx=g.x;g.tfloor=g.floor;
   dead.push(g.name+" ("+st.one+")");}
  else if(g.state==="fainted"){
   g.state="flee";g.asleep=false;g.faintT=0;g.fear=Math.max(g.fear||0,85);
   if(room){g.floor=room.floor;g.x=dayHideSlotX(room,g.dayHideSlot||0);}
   g.y=FLOOR_Y[g.floor];g.tx=g.x;g.tfloor=g.floor;
   if(g.dayHideType)recordSeen(g,g.dayHideType,16);
   woke.push(g.name+" ("+st.one+")");}
  g.dayHideRoomId=null;g.dayHideSlot=null;g.dayHideType=null;}
 if(dead.length)logMsg("🌙🔓 Hunt starts — the hidden daytime bodies come out: "
  +dead.join(", ")+". Tap a body to loot it, then carry it to the 🕯️ basement temple altar.","warn");
 if(woke.length)logMsg("🌙😱 Hunt starts — "+woke.join(", ")
  +" burst out of their hiding place awake and terrified: they saw the King/Queen up close. 👻 Ghosts/dolls never killed them — fear only.","warn");
 return occ.length;}
function hideGuestDay(g,room,slot,m){
 const st=dayHideStyle(m.type);
 g.state="fainted";g.asleep=false;g.faintT=9999;g.fear=Math.max(g.fear||0,85);
 g.dayHideRoomId=room.id;g.dayHideSlot=slot;g.dayHideType=m.type;
 g.x=dayHideSlotX(room,slot);g.tx=g.x;g.floor=room.floor;g.tfloor=room.floor;
 g.y=FLOOR_Y[room.floor];g.floatY=null;g.grabbed=false;
 releaseAllTargets(g);clearSpiderPick(g);
 return st;}
const WEAK_THROW={altar:["spoon","candlestick","knife"],
 banshee:["knife"],
 doll:["candle","candlestick","lamp"],
 brute:["bottle","cup","lamp"],
 vampire:["knife"],
 crawler:["candle","candlestick","lamp","knife"]};
function weaknessKnowledge(person,type){if(!person)return 0;
 return specBonus(person,type)+(person.type==="hunter"?12:0);}
function weaknessThrowDmg(person,m,def){const know=weaknessKnowledge(person,m.type);
 const objWeak=def&&(WEAK_THROW[m.type]||[]).includes(def.id);
 if(!objWeak)return 0;
 if(know>=28)return 2;
 if(know>=6)return 1;
 return 0;}
function damageHunterWeakness(m,amount,by){
 amount=Math.max(0,amount||0);
 const tough=typeof m.strengthPool==="number"?clamp(m.strengthPool,0,hunterToughMax(m)):hunterToughMax(m);
 const absorbed=Math.min(tough,amount);
 m.strengthPool=tough-absorbed;m.strengthPoolT=timeNow;
 const through=amount-absorbed;
 m.healthPool=Math.max(0,hunterHealthOf(m)-through);m.healthPoolT=timeNow;
 return{absorbed:absorbed,through:through,toughLeft:m.strengthPool,
  healthLeft:m.healthPool,down:m.healthPool<=0};}
const DOLL_HOME_FLOORS=[-1,0,1,2];
const DOLL_DRESS=["pink","blue","purple","green"];
function dollName(i){return "Doll "+(i+1)+" ("+DOLL_DRESS[i]+" dress)";}
function dollFloorLabel(f){return f===-1?"Room 0":floorLabel(f);}
const ROOM_KINDS={
 guest:{label:"Guest room",icon:"🛏️",cash:40,ess:0,bookable:true,ds:"A normal bedroom guests book and sleep in. No haunting in here — your creatures come to them at night. 🗄️ A wardrobe at the back of the room next to the bed so guests can put their clothes away, and a little table behind the front door with all the little complimentary things on it for the guest — kettle, cups, biscuits and little bottles. ⬆️ Expand 2–3 bedrooms side by side and they become one room with a shorter queen bed and a little lounge area beside it — lounge chair, fireplace and a TV on the wall; expand 4 and it is a 👑🏛️ KING OF ROME bed, only one room wide and pushed left hard against the wall — Roman style: pearl stone white walls, a white floor with a long purple rug running the length of the room, marble columns holding the canopy, red SPQR banners, a gold laurel wreath and eagle over the bed, and an imperial purple blanket with gold trim — and at the end of the bed, pushed back against the back wall, a marble alcove with marble walls holding a tall marble statue with the head of the cat robot, and next towards the right, in line with it against the back wall under the window near the vent, a statue of the queen spider — worth more, guests pay more. 🛏️👥 Expanded bedrooms sleep a party together: 2 expanded = 1–2 people, 3 expanded = 2–3 people, 4 expanded = 3–4 people."},
 luxury:{label:"Luxury suite",icon:"👑",cash:180,ess:0,bookable:true,ds:"A normal, fancy bedroom guests sleep in and pay far more for. No haunting in here. 🗄️ A wardrobe at the back of the room next to the bed so guests can put their clothes away, and a little table behind the front door with all the little complimentary things on it for the guest — kettle, cups, biscuits and little bottles. ⬆️ Expand 2–3 suites for a shorter queen bed with a little lounge area (chair, fireplace, TV on the wall), 4 for a 👑🏛️ KING OF ROME bed with a canopy, only one room wide and pushed left hard against the wall — Roman style: pearl stone white walls, a white floor with a long purple rug running the length of the room, marble columns, red SPQR banners, a gold laurel wreath and eagle over the bed, and an imperial purple blanket with gold trim — and at the end of the bed, pushed back against the back wall, a marble alcove with marble walls holding a tall marble statue with the head of the cat robot, and next towards the right, in line with it against the back wall under the window near the vent, a statue of the queen spider — worth more, guests pay more. 🛏️👥 Expanded suites sleep a party together: 2 expanded = 1–2 people, 3 expanded = 2–3 people, 4 expanded = 3–4 people."},
 bunk:{label:"Poor bunk bedroom",icon:"🛌",cash:10,ess:0,bookable:true,ds:"🛌 A poor-quality bedroom, separate from the normal guest rooms — really bad and cheap: bare walls, a row of creaky bunk beds and a bunch of people sleeping in the one room. One square sleeps 4 in the bunks, and every time you upgrade the room itself it expands one square to the right and another bunk goes in (5, then 6, then 7 people at the 4-square maximum). Guests pay very little for a bunk and nobody is happy about it — but a whole bunch of sleepers in one room is a whole bunch of people for your creatures to scare at night. No wardrobe, no complimentary table, no haunting in here — your creatures come to them."},
 coffin:{label:"Coffin room",icon:"⚰️",cash:220,ess:40,bookable:false,monster:"vampire",ds:"A haunted motel room: a crypt with a coffin. 🦇🏰 The wall is a rich goth Victorian area — deep oxblood damask wallpaper with gold motifs, pointed-arch gold-trimmed wall panels and pilasters, a dentil cornice over a diamond frieze, and dark mahogany wainscot under a gold chair rail, all behind the coffins. 🧛 This room comes with its OWN Vampire — included, every coffin room brings another one. ⚰️ By day its real body stays inside the coffin while 🦇 its bat flies out by day, then flies back to this room and hangs upside down up tight on the ceiling over its coffin, wings folded in, fast asleep until the afternoon (4 PM), before flying back out to the person it is hunting; when the hunt starts the vampire can teleport straight to its bat, only once every 12 hours. ⚰️⚰️ Two SPARE coffins stand in here as well: only the 👑 King/👸 Queen vampire can kill during the day — if one person is alone in here and nobody sees, the bite knocks her out and they put her in a spare coffin and close the lid so people can't see. Two just in case, because it can't go higher than two people knowing you are a monster. 🎟️ Unlocked by day for the haunted motel tour. At night the body emerges and 🦇 turns into a bat to fly around the motel, transforming back to drink/bite and flying back to the coffin to rest; its 🦇 bat hypnotises a sleeping guest so it can drink and convert them (once per night), its gaze slows people and slowly hypnotises them, and a converted guest stays their booked nights, then leaves paying extra into town and slowly turns. 🌙 At night he helps carry bodies to the basement temple altar and cleans up the blood after the hunt (drinks what he needs, transports the rest to the deep freeze), and he is back in this coffin before sunrise. 🧩👑⚰️⚰️⚰️ Expand vampire rooms together and ALL the vampires stay in the one expanded room — the one laying down is their KING 👑, laying in his coffin in the square next to the standing ones, and the other vampires sleep STANDING, ALL FITTING INSIDE THE 1 SQUARE beside him: three standing coffins spaced out across that square, in family order — the QUEEN 👸 (second vampire, long hair, deep-red dress, red bow, gold tiara) asleep upright CLOSEST to the king, then the OLDER child in the middle, then the YOUNGEST daughter 🧛‍♀️ (smallest, pink bow) furthest from him, when expanded to 4; they all hunt at night. 🚩🚩 In the blank square on the right of the standing coffins there are two banners hanging straight up and down on the wall with nothing in front of them — no small bats and no chandelier, so the banners can be seen easily. 🦇💤 Each vampire's own bat, back in the room waiting until the afternoon, hangs upside down up tight on the ceiling over its own coffin with its wings folded in, fast asleep: the king's bat wears a little gold crown and the woman vampire's bat wears her big bright red bow. 🗄️🖼️ In the blank square on the left of the king there is a cupboard on a stand with a gold cup/bowl on top, and a picture on the wall of the vampire knight with his wife."},
 wailing:{label:"Wailing room",icon:"😱",cash:260,ess:50,bookable:false,monster:"banshee",ds:"Soundproofed walls that still scream. 😱 This room comes with its OWN Banshee — included, no extra monster cost. Every wailing room brings another one. 👻 Ghost: fear only, never kills — overwhelmed guests 💫 faint or 🏃 run."},
 dollhouse:{label:"Doll room",icon:"🪆",cash:300,ess:80,bookable:false,monster:"doll",ds:"A white-and-pink nursery. 🛏️🪆 One doll room by itself is just a bed; expand two together and the bed is shortened to one square off to one side, the single couch is rotated to face the bed on the opposite side, and a little castle play area sits in between them (three or four expanded keep that layout, with a bigger castle mat). 🤍🩷 The walls are WHITE AND PINK STRIPES, the light in here is steady and warm with NO flashing lights, the picture on the wall is a 👑 princess during the day and then a 🌑 dark shadow during the night with a 💜 purple sky behind it in the picture, two bookshelves side by side next to the window run the length of the wall, PACKED with FAKE dolls sitting on the shelves among the books, rows more fake dolls sitting along the bed and all over the floor in front of it, and one fallen over on its side — so many that 📹 the camera only has a 1-in-5 chance (20%) of seeing a real doll if she actually gets up and moves (sitting there twitching never counts). By day each real doll SITS IN THIS ROOM among the fakes (on the bed, on the couch facing the bed, or in the castle play area), twitching to scare people, and sometimes GETS UP and moves around the WHOLE doll room to a 🌑 dark spot among the fake dolls — freezing like a doll if a person comes in; a tiny pink ✦ shows you which ones are real. 🪆🪆 Two giant doll boxes stand in here: only the 👑 King/👸 Queen doll can knock a lone person out by day (stare, fear only — dolls never kill) and tuck them into a doll box so people can't see, never more than two knowing. 🪆 This room comes with its OWN Porcelain Doll — ONE doll per doll room — included, no extra monster cost. Every doll room brings another one, and expanded doll rooms keep one each. 🚶 She walks upright like a person and dolls do NOT help — no cleaning mess, no carrying food. ☀️🧒 By day a child just passing by is not followed; a doll only follows a hanging-around tour child who has seen them in this room (scared kids most, fear only), HIDING FROM THE PARENTS behind the kid and freezing like a doll if an adult sees her, and an overnight child is not followed — one doll goes off to their room and sits on their bed. 🌬️ She climbs through the vents to get about FAST (small hunters: 🪆 dolls + 🕷️ spiders use the vents to move around the map fast); 🌇 in the afternoon she sits on a guest bed; 🌙 at night one doll sits all night on the bed of a child who saw the dolls on the 🎟️ haunted tour (only that child), the other dolls wait in this doll room all night, and each doll EATS ONE SOUL a night. Tap any mess to clean it yourself — mess left lying raises heat and fear. 👻 Ghosts: fear only, never kill — overwhelmed guests 💫 faint or 🏃 run."},
 crawl:{label:"Spider room",icon:"🕷️",cash:340,ess:70,bookable:false,monster:"crawler",ds:"🕷️ THEIR OWN ROOM — ONE spider lives in each spider room, and every expanded block gets its own spider (the MALE spiders are green with purple eyes, and the WOMAN spiders are purple with green eyes — one woman spider with her pink bow, a bit smaller than the queen, and the one bigger dark purple queen female with her bow), never in a guest bedroom. Black walls kept dark by day — not completely dark, just dim enough to hide the spiders up on the roof (ceiling), darkest up top — NO flashing lights in here — windows back in (not boarded up) with light shafts in every expanded part, MORE webs everywhere — some of them with old bones from people caught in them, scattered at random — the first two room partitions turned into STONE PILLARS and the next partition, the one by the nest, REMOVED (the nest itself stays), and three big nest eggs on the right side in a silk nest. By day ALL the spiders go up onto the roof (ceiling) of the spider room and hide there in the dim dark, roaming the WHOLE expanded room side to side between its 🌑 dark spots — every spider except the one in the vent, whose red eyes stay in the guest-room vents. 🕸️🕸️ Two silk cocoons hang in here for daytime victims: only the 👑 King/👸 Queen spider can kill during the day, never more than two knowing. The 👑🟣 purple QUEEN hides up there too, still telling every other spider what to do, how to hunt and where to hunt — one guest in one room each. At night the hunters go looking for their guest, web doors shut, and past 40 fear their venom bite puts the guest asleep; they wrap them up alive, carry them back here and hang them in the middle of the room from the ceiling. The queen keeps them asleep through the night hours from the ceiling over them (with no queen, one hunter stays as keeper); when their fear bar is full the spider kills them if still alive, then takes the body down to the 🕯️ basement temple altar. Expand spider rooms together and every spider stays in the one bigger room — one spider for each expanded part, all patrolling the WHOLE big room into each other's space, no Venom Spider. 🔴👀 The vent spiders’ six red eyes — 3 on top, 3 on the bottom — blink at random in the guest-room vents, and rarely an arm dangles out waving “please help…” before going back in. By day, VERY rarely, a vent quietly scratches, kicks and bumps like something crawling inside it. 🌬️🕷️ Empty-handed spiders use the vents to move around the map FAST (another floor or far across one) instead of the elevator — small hunters are the 🕷️ spiders + 🪆 dolls; carrying a cocoon/body a spider goes the normal way. 🎟️ Unlocked by day for the haunted motel tour."},
 lair:{label:"Robot room",icon:"🤖",cash:650,ess:160,bookable:false,monster:"brute",ds:"🤖🎤 The robot room — build it from the build list like the other monster rooms. A reinforced den that smells of old machine oil and earth. This room comes with its OWN Animatronic Brute robot — the big Five Nights robot with the segmented suit, hinged jaw and glowing eyes — included, no extra monster cost. Every robot room you build brings another robot, and expanded robot rooms keep them all in the one bigger room. 🎤 In the middle of the room, between the two windows, is their STAGE — red curtains, footlights and a CRISSCROSS sign — that is the name of the band. 🐱🤖 One of the robots is the CAT ROBOT (grey suit, cat ears, whiskers, pink nose and bowtie, green eyes, long segmented tail) and she sings; 🐶🤖🎸 another is the DOG ROBOT (golden-brown suit, floppy ears, spot patch, blue collar) playing LEAD GUITAR; 🐻🤖🥁 and the BEAR ROBOT (chocolate-brown suit, round bear ears, red bowtie, drumsticks) plays the DRUM SET — big round bass drum with the 😈 black devil on it, snare, toms and cymbals set up on the stage. Extra robots past the trio keep their horns. The robots get up on the stage just before 12 PM and their show starts at 12:00 PM and finishes at 1:00 PM: curtains open, spotlights on, the cat singing, the dog shredding lead guitar and the bear drumming through their songs — “Crisscross Circuit”, “Meow in the Machine”, “Jump the Wires” and “Servo Serenade”, a new song every 15 minutes with music notes floating up, and anyone watching on the tour gets happier. At 1 PM the curtains close and the robots step down. Physical creature: it attacks to kill. 🎂🤖 BY DAY THE ROBOTS LOOK AFTER THE BIRTHDAY KIDS: every day there is a birthday party in the robot room, 9:00 AM – 4:00 PM — the birthday kid and four friends in party hats gather in front of the stage, the robots stand round looking after them (happy, never scared, never hunted), perform on the stage for them 12:00 PM – 1:00 PM, then cake until they head home at 4:00 PM. One birthday kid a day, a girl one day and a boy the next: if it's a girl she gets a 🩷 PINK cake, if it's a boy he gets a 🩵 BLUE cake, on the party table in front of the stage with the candles lit. The walls have 🎂 HAPPY BIRTHDAY painted on them in rainbow letters, bunting and balloons, and 🌈 4 rainbow stripes painted on the wall at a 45° angle. 🤍🌈 The robot room walls are painted WHITE — exactly the same walls, just white paint, with the HAPPY BIRTHDAY, rainbow stripes, bunting and balloons still on them — and the floor is rainbow coloured levels, a different colour on every level. 🪑🍽️🛝 On the side of the stage towards the door there is a bunch of party chairs and tables; on the other side, between the stage and the other wall, is the kids' playground corner — toy shelf full of toys, a slide and a ball pit, with swings, a seesaw and a rocking horse in bigger expanded rooms."},
 kitchen:{label:"Kitchen",icon:"🍳",cash:260,ess:0,bookable:false,ds:"👨‍🍳 Every kitchen room comes with ONE cook — expand a kitchen and the cooks add up in the one bigger room (2 expanded = 2 cooks, 3 = 3, 4 = 4). 🍳 It is TODAY'S kitchen — induction hob and built-in oven, microwave, kettle and toaster, no big cauldron. The black menu board on the wall shows the 🍽️ FOOD OF THE DAY: what everyone is going to eat at each cook-up. The chef on the left cooks at the hob, the chef on the right 🔪 chops the food up on his board. ☀️ By day your chef(s) make 🍳 breakfast, 🥪 lunch and 🍽️ dinner, and the 🕴️ Tall Servant carries the trays to the guests at the dining room tables — guests eat there, pay and calm down (dolls do not help). 🚶 In between, when they are not working, the chefs walk off and patrol randomly through the area — and if a patrolling chef is close enough to hear a hunter in a room, he walks up and locks that door to help. 🚫 Guests are NOT allowed in the kitchen during the day (staff only). 🕘 Kitchen hours: OPENS 7:00 AM, CLOSES 9:00 PM. At 9:00 PM the kitchen shuts for the night — so the kitchen Slendermans go straight down to your basement bedroom, stop either side of the 🫀 core and look after it while they're not working in the kitchen, protecting it from any attacks all night. They can't leave the core until the kitchen opens again at 7:00 AM, then they come back down and start breakfast. (Each 🪆 doll still eats ✨ one soul a night, ghosts eat 🔮 fear, and a kill feeds the killer — a fed creature scares 25% harder, a starving one weaker.) 🧩 Kitchen tiers: 1 = normal kitchen · 2 expanded = LONG kitchen with hanging utensils · 3 expanded = island bench + big fridge · 4 expanded = GRAND CHEF kitchen in red and gold. Bigger kitchen = more cooks, pricier meals, calmer guests, better-paying bookings."},
 trap:{label:"Trap room",icon:"🪤",cash:200,ess:30,bookable:false,ds:"A fake room full of traps that spring on their own when a wandering guest steps in — big fear shock, held for your creatures. You cannot spring them yourself. 🪤 When every guest has gone to bed is preparation time: your hunters go back to their own rooms and get ready, setting every trap up — no trap timer starts until the hunt doors open."},
 worship:{label:"Worship room",icon:"🛐",cash:260,ess:60,bookable:true,monster:"altar",ds:"A ghost room (bookable) that comes with its OWN 🕯️ Altar Guy — its own purple ghost, included, every Worship Room brings another one (expand ghost rooms together and every ghost stays in the one expanded room), turned SIDEWAYS in here, head leading, flying around in circles (a horizontal figure eight when ghost rooms are expanded) over the flipped bed and flipped couch, picking up little bits of furniture he can hold in his hand (🕯️ candles, 🪑 chairs, 🥄 spoons, 🔪 knives, plates, books) and throwing them at people — the object does physical damage depending on its size and toughness (🪑 chair 5 HP · 🔪 knife 4 · 📕 book 3 · 🕯️🥄🍽️ 2 · ☕ teacup 1), but the ghost himself never kills. He is the only ghost active from the start: everything the old dark ghost had (🥶 Cold whisper, level, orders) is his now, and at night he floats out to haunt the motel. Tap this room for his orders. NO ritual table in here and he NEVER picks up, drags or kills a PERSON — only little furniture to throw: fear only. Guests book and sleep here; at night he haunts their sleep until fear overwhelms them (💫 faint / 🏃 run). Rituals happen ONLY on your 🕯️ rooftop sacrificing altar — you carry dead bodies down there yourself. 🌫️ No fog halo round the ghost: thin low fog sits in the bottom of the room under the steady fan light, running the whole length of the room from the bed wall to the other wall, and by day the ghost circles low UNDER it with a faint wake, while at night all the ghosts in here fly ABOVE the fog — thin enough that you can still see him and the candles clearly, and two paintings overlap on the wall: by day the 😈 demon painting (the black devil in his red light) hangs in front with the 👻 ghost painting's frame peeking out behind it — at night they switch and the ghost comes to the front. 🌀💡 No fluorescent lights — one ceiling light fan hangs directly over the candles, moved with them towards the boarded-up window, blades spinning slowly, and its light stays on steady and warm — NO flashing lights in the ghost room — so you can always see the candles with purple flames on plain wax, the dark purple pentagram in the middle of them and the fan's spinning blades. In a expanded ghost room a copy of the two pictures hangs on the corner of the boarded-up window near the door, its torn curtain hanging still over the boards. 🪟🪵 All the windows in the ghost room are closed up with rough wooden boards nailed right over the holes, so the rain cannot get in any more — you only see the steady grey storm sky and the rain falling outside through the thin gaps between the boards, no lightning flashing. ☀️ By day, when a person comes into the room, the ghost randomly starts throwing little objects at them to scare and hurt them; 🌙 at night all the ghosts in here fly above the fog. The room looks ransacked: the bed flipped upside down with its legs in the air, and the couch flipped over with its cushions thrown on the floor."},
 seance:{label:"Séance room",icon:"🔮",cash:240,ess:50,bookable:false,ds:"A ghost room of candles and whispers. Haunting happens in here: it generates fear essence all night and frightens anyone inside."},
 shop:{label:"Shop",icon:"🛍️",cash:300,ess:0,bookable:false,ds:"🛍️👕 Resell the clothes and items looted from dead people for profit! Stock comes from your 📦 storage rooms first (then your 🎒 pocket). 🕖 Shop hours: OPENS 7:00 AM, and round about 7:00 PM the stall CLOSES — ELLA the shopkeeper (blue hair, yellow shirt, no wage) and any shop assistants you hired pack up, walk out and GO HOME for the night, then come back in the morning when it opens at 7:00 AM. While it is open customers buy one thing at a time — expand shops together and they sell faster at higher prices (2 = clothing shop, 3 = department store, 4 = grand emporium). No sales while the store people are home. 👕📚 Inside, EVERYTHING is pushed flat against the BACK WALL — the 3 LONG clothes conveyor belts (each TWO rows high, a TOP row as well as the bottom row, clothes SLOWLY MOVING AROUND the loop, fuller the more stock you have), the BOOKSHELF, the folded clothes and shoe boxes and the sign all sit on the back wall, so the shop floor in front is clear. In the MIDDLE of the room stands the shopkeeper, with the shop counter in front of her below her — ONE shopkeeper for EACH square expanded in, so a shop expanded 4 squares wide has 4 shopkeepers, each in the middle of her own square (Ella is the middle one). 🪟 The shop windows sit in the MIDDLE between the shopkeepers — one window centred in each gap between two shopkeepers, never behind a shopkeeper's head."},
 storage:{label:"Storage room",icon:"📦",cash:120,ess:0,bookable:false,ds:"📦👕 Store all the clothes and items looted from dead people here — each storage room holds 30 things, expanded rooms hold more. Loot goes into storage first (overflow stays in your 🎒 pocket), and your 🛍️ shop sells from storage. Build one and your pocket empties into it."}
};
const TRAP_TYPES={
 portrait:{label:"Falling portrait",icon:"🖼️",cash:70,ess:0,hold:0,cd:18,ds:"+16 fear when it crashes down · ready again 18s after it springs"},
 cage:{label:"Cage trap",icon:"⛓️",cash:140,ess:20,hold:8,cd:22,ds:"Holds a guest 8s (11s in a trap room, +2s per room level) at +20 fear — easy prey · re-arms 22s after they get free"},
 vent:{label:"Whisper vent",icon:"🌬️",cash:90,ess:25,hold:0,cd:24,ds:"+10 fear to everyone on the floor · ready again 24s after it springs"}
};
const CREATURE_ORDERS=[
 {id:"scare",icon:"😱",lab:"Scare",nm:"😱 Scare",short:"Fear only — no killing.",ds:"Fear only, no killing: the creature frightens guests with its own fear ability. 👻 Ghosts always work this way — too much fear and the guest 💫 faints or 🏃 runs away. 🫀 If someone attacks your core it still goes for them — fear only, to scare them off the core."},
 {id:"hunt",icon:"☠️",lab:"Hunt",nm:"☠️ Hunt",short:"Frighten, then kill past threshold. Ghosts: faint/run.",ds:"The creature hunts its prey. 🧛🕷️👹 Physical creatures frighten, then attack to kill past their threshold. 👻 Ghosts can NEVER kill: they frighten until the guest 💫 faints or 🏃 runs away."},
 {id:"guard",icon:"🛡️",lab:"Guard",nm:"🛡️ Guard",short:"Stay in this room, scare anyone near.",ds:"The creature stays in this ghost room and frightens anyone who comes near it — physical creatures also kill past their threshold; ghosts only overwhelm (💫 faint / 🏃 run). 🫀 Exception: if someone attacks your core, it leaves its post and goes for them, like ALL your creatures."},
 {id:"roam",icon:"👹",lab:"Roam",nm:"👹 Roam",short:"Roam the motel on its own.",ds:"The creature roams on its own: ghosts scare guests until they 💫 faint or 🏃 run; physical creatures scare and kill whoever they choose."}
];
const DECOR_TYPES={
 candles:{label:"Cursed candles",icon:"🕯️",cash:60,ess:0,ds:"In a ghost room: anyone inside gains +0.80 fear/s at night (slight fear by day, capped). In a normal guest room they are just candles."},
 portrait:{label:"Watching portrait",icon:"🖼️",cash:90,ess:10,ds:"In a ghost room: anyone inside gains +0.45 fear/s at night. Guests staying in this room also feel the pull to your core in your bedroom 25% slower."},
 teddy:{label:"Creepy teddy",icon:"🧸",cash:70,ess:15,ds:"Your creatures' fear abilities hit 25% harder in this room."},
 mirror:{label:"Cracked mirror",icon:"🪞",cash:120,ess:25,ds:"Fear essence from creature scares in this room: +50%."},
 bedding:{label:"Silk bedding",icon:"🛏️",cash:110,ess:0,ds:"Guests staying here pay 20% more at dawn and calm down faster in this room."},
 roses:{label:"Dead roses",icon:"🌹",cash:80,ess:20,ds:"In a ghost room, generates fear essence all night (+0.10/s)."},
 tv:{label:"Static TV",icon:"📺",cash:100,ess:10,ds:"In a ghost room: anyone inside gains +0.60 fear/s at night. Streamers staying here raise half the heat when they film."},
 plant:{label:"Carnivorous plant",icon:"🪴",cash:140,ess:30,ds:"A guest killed in this room gives +15 essence and +$25 extra loot on the body (🎒 tap the body to take it all). It eats the leftovers."}
};
const DECOR_MAX=3;
const DAY_FEAR_CAP=45;
const MONSTER_DOOR_CLOSED_T=8;
let batFlock=[],batFlockT=7;
const CAMERA_MAX=3;
const CAMERA_COSTS=[null,{cash:150,ess:0},{cash:190,ess:15},{cash:270,ess:30}];
const CAMERA_REFUND=[0,60,130,230];
const CAMERA_ADD_COST={cash:150,ess:0};
const CAMERA_ADD_REFUND=60;
const XP_THRESHOLDS=[0,60,140,240,360,500,670,870];
const XP_UNLOCKS=[
 {lvl:2,icon:"😱",nm:"Creature dread",ds:"Your creatures' fear abilities scare 25% harder, and the Altar Guy haunts sleeping worship-room guests 30% faster."},
 {lvl:3,icon:"🦇",nm:"Bat scouting",ds:"🦇 Vampire bat does its daytime work faster — then back to the coffin room until the afternoon, back out, and at hunt start the vampire teleports straight to its bat once every 12 hours — and it bites at lower fear at night."},
 {lvl:4,icon:"👹",nm:"Relentless creatures",ds:"Your creatures use their fear abilities 35% more often."},
 {lvl:5,icon:"🕯️",nm:"Ritual hunger",ds:"Temple sacrifices heal your core twice as much and give +15 essence. ⭐ Every 10 fear levels (10, 20, 30…) you gain a FREE row/floor of boarded motel rooms on top of the tower to build — and the 🕯️ sacrificing altar/shrine on the roof moves up with it."},
 {lvl:6,icon:"🐾",nm:"Fast hunters",ds:"Your creatures move 20% faster when scaring and hunting."},
 {lvl:7,icon:"👹",nm:"Creature dread",ds:"Physical creatures kill at 10 less fear, and ghosts overwhelm guests (💫 faint / 🏃 run) at 10 less fear."},
 {lvl:8,icon:"🫀",nm:"Heart of the motel",ds:"+50 max core body, healed straight away."},
 {lvl:10,icon:"🏙️",nm:"Free floor",ds:"Another FREE floor of boarded motel rooms on top to build. The basement gains another level down — same as you can go up."},
 {lvl:20,icon:"🏙️",nm:"Free floor",ds:"Another FREE floor of boarded motel rooms on top to build. The basement gains another level down — same as you can go up."},
 {lvl:30,icon:"🏙️",nm:"Free floor",ds:"Another FREE floor of boarded motel rooms on top to build. The basement gains another level down — same as you can go up."}];
function levelForXp(xp){let l=1;for(let i=0;i<XP_THRESHOLDS.length;i++)if(xp>=XP_THRESHOLDS[i])l=i+1;
 if(!isFinite(xp))xp=0;let xpGuard=0;while(l>=XP_THRESHOLDS.length&&xp>=XP_THRESHOLDS[XP_THRESHOLDS.length-1]+(l-XP_THRESHOLDS.length+1)*220&&xpGuard++<400)l++;return l;}
function xpNextForLevel(l){return l<XP_THRESHOLDS.length?XP_THRESHOLDS[l]:XP_THRESHOLDS[XP_THRESHOLDS.length-1]+(l-XP_THRESHOLDS.length+1)*220;}
const NAMES=["Mia","Jack","Sofia","Liam","Ava","Noah","Ruby","Ethan","Isla","Lucas","Zoe","Henry","Ella","Owen","Grace","Leo","Chloe","Max","Lily","Sam","Nora","Ben","Ivy","Tom","Rosa","Kai","Maya","Finn","Tara","Hugo"];
const BUILD_ITEMS=[
 {id:"wallpaper",nm:"🩸 Cursed wallpaper",max:5,cash:l=>90+l*70,ess:l=>20+l*15,ds:"Ghost rooms raise fear faster inside (+0.35/s per level at night; slight fear by day, capped). Normal guest rooms stay normal."},
 {id:"pipes",nm:"🧊 Cold pipes & whispers in the walls",max:5,cash:l=>80+l*60,ess:l=>15+l*12,ds:"Guests who have been frightened by your creatures calm down slower, and their pull to the core grows slower."},
 {id:"door",nm:"🚪🔐 Bedroom door & chains",max:5,cash:l=>110+l*90,ess:l=>25+l*20,ds:"Door materials: ALL wood doors 10 HP + 5 toughness, ALL steel doors 20 HP + 10 toughness, ALL metal doors 30 HP + 15 toughness (the front revolving doors and deep-freeze door are metal), ALL silver doors 40 HP + 20 toughness, and ALL gold doors 50 HP + 25 toughness (both elevators' doors are gold) (toughness is the durability of the object: a strike chews through toughness first, then HP; the door breaks at 0 HP). 🧩 Material values — what the parts are made of: 🪵 wood 5 · 🩶 steel 4 · 🔩 metal 3 · ⚪ silver 2 · 🟡 gold 1 a part. Your bedroom door starts wood and STAYS WOODEN until something destroys it or you upgrade it yourself — upgrades go one step at a time, in order, never skipping: 1st upgrade 🩶 steel, 2nd 🔩 metal, then ⚪ silver, then 🟡 gold, and you can only buy the next one after the upgrade before it is already fitted (wood can only become steel first). $25 cash a step, no essence (the 🚪 Door upgrades card above does your bedroom door or every door one step at once; a room door can also be done by holding the room › 🏗️ Building › 🛠️ Modify › 🚪 Door; boarded-up rooms must be fixed first, and a room must be upgraded first (Lv 2+) before its door can be upgraded) — drawn guests have the ✋ Basic Hand trait and punch it with their hands, 🎲 0-5 hand damage a strike, a punch every 1 second with both arms working (each arm 1s out, 1s back) or every 2 seconds fighting with one hand. Each chains level adds +35 toughness on top of the door material (wood 5 → 40/75/110/145/180 toughness, HP 10; steel 10, metal 15 → 50/85/120/155/190, silver 20, gold 25 — the chains stay on through every upgrade). Fixed back to full by dawn. Doors sit sideways flat with the wall and only swing out when open; no health bar over them — half strength cracks/dents, a quarter shows a hole, and bashing one knocks little flakes off it."},
 {id:"decoy",nm:"🪤 Decoy Room 13",max:3,cash:l=>160+l*130,ess:l=>40+l*30,ds:"A fake heart-room in the basement that can lure drawn guests away from your real core in your bedroom."},
 {id:"sound",nm:"🔇 Soundproofing",max:5,cash:l=>90+l*70,ess:()=>0,ds:"Screams and deaths raise less heat."},
 {id:"jammer",nm:"📵 Signal jammer",max:3,cash:l=>150+l*120,ess:l=>30+l*25,ds:"Jams guests phones so footage takes far longer to upload on the office free Wi-Fi: the upload delay goes 75s to 120s to 165s to 210s (+45s a level), giving your Security Room guard much longer to edit/delete it at his camera computer before it goes out. Streamers also raise far less heat when they film a scare or a kill."},
 {id:"listening",nm:"👂 Listening devices in the walls",max:3,cash:l=>130+l*110,ess:l=>25+l*20,ds:"Bugs in the walls so you can HEAR PEOPLE TALK - frightened guests, plans to run, calls to the cops. The 📹📻 camera officer in the Security Room (whoever you hired to fill that job — a person or a monster, radio in hand) is ALERTED STRAIGHT AWAY when a frightened guest wakes up and grabs their phone, so he starts deleting footage at his camera computer with NO reaction delay (without listening devices they need about 6s to spot it on the cameras) and deletes 25% faster per level. Higher levels overhear talk more often and more clearly."},
 {id:"neon",nm:"💡 Neon sign & fresh paint",max:5,cash:l=>100+l*80,ess:()=>0,ds:"Guests pay more and richer guests come — but the motel gets noticed (+heat each night)."}
];
const BAL_WEIGHT={altar:.8,banshee:1,doll:.7,brute:2.2,vampire:1.6,crawler:1.3};
const BAL_ROOMS_PER_MONSTER=3.5;
function defaultBalance(){return{word:50,evidence:0,underNights:0,overNights:0,
 lastState:"balanced",contract:null,raidPending:false,unionNight:0,repeat:[],
 reviews:0,raidCount:0,unionCount:0,killsTonight:0,fearTonight:0,
 loyalTown:[],civiliansStopped:false,attack:null,lastRaidNight:0,lastFinalNight:0,
 attacksRepelled:0,loyaltyHeatCut:0};}
function ensureBalance(){
 if(!S.balance||typeof S.balance!=="object")S.balance=defaultBalance();
 const b=S.balance,d=defaultBalance();
 for(const k in d)if(b[k]==null)b[k]=d[k];
 b.word=clamp(typeof b.word==="number"&&isFinite(b.word)?b.word:50,0,100);
 b.evidence=clamp(typeof b.evidence==="number"&&isFinite(b.evidence)?b.evidence:0,0,100);
 b.underNights=Math.max(0,Math.round(b.underNights||0));
 b.overNights=Math.max(0,Math.round(b.overNights||0));
 if(!Array.isArray(b.repeat))b.repeat=[];
 b.repeat=b.repeat.filter(r=>r&&r.name&&GUEST_TYPES[r.type]).slice(0,12);
 if(b.contract&&typeof b.contract!=="object")b.contract=null;
 if(!Array.isArray(b.loyalTown))b.loyalTown=[];
 b.loyalTown=b.loyalTown.filter(r=>r&&r.name&&typeof r.loyalty==="number").slice(0,20);
 b.civiliansStopped=!!b.civiliansStopped;
 if(b.attack&&typeof b.attack!=="object")b.attack=null;
 b.lastRaidNight=Math.max(0,Math.round(b.lastRaidNight||0));
 b.lastFinalNight=Math.max(0,Math.round(b.lastFinalNight||0));
 b.attacksRepelled=Math.max(0,Math.round(b.attacksRepelled||0));
 b.loyaltyHeatCut=Math.max(0,+b.loyaltyHeatCut||0);
 return b;}
function balanceMonsters(){return (S.monsters||[]).concat(S.altarGuy?[S.altarGuy]:[]);}
function monsterPower(m){return (BAL_WEIGHT[m.type]||1)*(1+((m.lvl||1)-1)*.15)*((m.disabled||0)>0?.4:1);}
let balanceCache={at:-9,val:null};
function balanceNow(force){
 const nowMs=typeof performance!=="undefined"?performance.now():0;
 if(!force&&balanceCache.val&&nowMs-balanceCache.at<1200)return balanceCache.val;
 const b=ensureBalance(),mons=balanceMonsters();
 const power=mons.reduce((a,m)=>a+monsterPower(m),0);
 const alive=(S.guests||[]).filter(g=>g.state!=="dead"&&g.state!=="gone"&&!g.tourVisitor);
 const roomIds=new Set();
 alive.forEach(g=>{if(g.roomId!=null)roomIds.add(g.roomId);});
 (S.bookings||[]).concat(S.arrivalQueue||[]).forEach(x=>{if(x&&x.roomId!=null)roomIds.add(x.roomId);});
 const bookable=(S.rooms||[]).filter(r=>r.repaired&&ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].bookable).length;
 const occupied=roomIds.size;
 const rooms=Math.max(occupied,Math.min(bookable,2),1);
 const tough=alive.length?clamp(1+alive.reduce((a,g)=>a+(((GUEST_TYPES[g.type]||{}).resist)||0)+(g.toughBonus||0),0)/alive.length,.7,1.6):1;
 const ideal=rooms/BAL_ROOMS_PER_MONSTER*tough;
 const ratio=ideal>0?power/ideal:0;
 const state=ratio<.55?"underfed":ratio>1.45?"overhunted":"balanced";
 const label=state==="underfed"?"Underfed":state==="overhunted"?"Overhunted":"Balanced";
 const icon=state==="underfed"?"🍽️":state==="overhunted"?"🚔":"⚖️";
 const advice=state==="underfed"
  ?"Too few monsters for these guests — hunger rises, essence and soul jars stall. Book the fear band 25–50, take a Darknet contract, or build a monster room."
  :state==="overhunted"
  ?"Too much monster for these guests — word-of-mouth, rating and bookings fall, evidence and police rise. Let guests survive happy-scared (fear 25–50) and rest some hunters."
  :"About one monster per 3–4 occupied rooms. Keep guests happy-scared at fear 25–50: enough fear to feed everyone, not so much they never come back.";
 const val={state:state,label:label,icon:icon,ratio:ratio,power:power,ideal:ideal,
  rooms:occupied,capacityRooms:rooms,tough:tough,guests:alive.length,monsters:mons.length,
  word:b.word,evidence:b.evidence,advice:advice,
  severity:ratio<.3?"starving":ratio>2.2?"critical":state};
 balanceCache={at:nowMs,val:val};return val;}
/* Difficulty is chosen ONLY in the New Game screen and then saved with
   that motel. Continue / load / Settings never ask for it; an old save
   with no difficulty simply plays as Normal. */
const DIFFICULTIES={
 easy:{key:"easy",icon:"🌱",label:"Easy",fee:1.15,booking:.85,ad:.85,heat:.75,evidence:.75,
  ds:"Guests pay 15% more and come sooner; ads cost 15% less; heat and evidence rise 25% slower."},
 normal:{key:"normal",icon:"🏚️",label:"Normal",fee:1,booking:1,ad:1,heat:1,evidence:1,
  ds:"The motel as balanced — standard guest fees, bookings, ad costs, heat and evidence."},
 hard:{key:"hard",icon:"💀",label:"Hard",fee:.9,booking:1.15,ad:1.15,heat:1.25,evidence:1.25,
  ds:"Guests pay 10% less and come slower; ads cost 15% more; heat and evidence rise 25% faster."}};
function difficultyKey(k){return DIFFICULTIES[k]?k:"normal";}
function difficultyNow(){return DIFFICULTIES[difficultyKey(typeof S!=="undefined"&&S?S.difficulty:null)];}
function wordFeeMult(){return clamp(.85+ensureBalance().word/333,.85,1.15)*difficultyNow().fee;}
function radioHost(){try{if(hiredCount("radio"))return{role:"radio",name:"Vera",icon:"📻",monster:false};
 if(hiredCount("radioMonster"))return{role:"radioMonster",name:"Mr. Bones",icon:"👹",monster:true};}catch(e){}
 return null;}
function radioBroadcasting(){return !!(S.radioOn&&S.radioBroadcast);}
function bookingIntervalMult(){return clamp(1.5-ensureBalance().word/100,.6,1.5)*seasonNow().bookMult*((radioHost()&&radioBroadcasting())?.92:1)*difficultyNow().booking;}
function adCostMult(){return clamp(1+(50-ensureBalance().word)/100,.6,1.6)*difficultyNow().ad;}
function balanceDesperateTarget(){const w=ensureBalance().word;
 return w<12?0:w<28?1:w<40?2:3;}
function unionActive(){return ensureBalance().unionNight===S.night;}
function balanceCdMult(m){let x=1;
 if((m.stamina==null?100:m.stamina)<25)x*=1.5;
 if(unionActive())x*=1.6;
 return x;}
function repeatScareMult(g){return clamp(1-(g.scareHits||0)*.06,.55,1);}
function balanceGuestResistMult(g){
 let x=1-clamp(g.toughBonus||0,0,.3);
 const mates=(S.guests||[]).filter(o=>o!==g&&o.state!=="dead"&&o.state!=="gone"
  &&g.roomId!=null&&o.roomId===g.roomId&&!o.asleep&&o.floor===g.floor&&Math.abs(o.x-g.x)<230).length;
 if(mates>=2)x*=.8;else if(mates===1)x*=.88;
 return x;}
const PEOPLE_FTK={
 tourist:{fight:18,trap:8,kill:5,wanted:.08,gear:"📱 phone torch · 🔪 kitchen knife"},
 trucker:{fight:42,trap:14,kill:18,wanted:.10,gear:"🏏 tyre iron / bat · 💪 big arms"},
 screamer:{fight:10,trap:5,kill:3,wanted:.05,gear:"📣 a scream that brings everyone running"},
 streamer:{fight:22,trap:20,kill:8,wanted:.12,gear:"📱 camera light · live audience watching"},
 hunter:{fight:55,trap:72,kill:48,wanted:.30,gear:"📟 EMF meter · 🧂 rock salt · 🔩 iron · 💧 holy water · devil's trap"},
 security:{fight:48,trap:42,kill:30,wanted:.28,gear:"🔦 torch · 📻 radio · handcuffs · salt & iron if word leaked"},
 kid:{fight:6,trap:14,kill:2,wanted:.04,gear:"🧸 small, quick and good at hiding"},
 police:{fight:68,trap:46,kill:62,wanted:.35,gear:"🔫 firearm · 🔦 torch · 📻 radio · backup on the wanted list"}};
const MONSTER_COUNTERS={
 altar:{gear:"🧂 salt line · 🔩 iron · 📟 EMF meter · 🔥 burn the remains",
  weak:"🧂 cannot cross salt · 🔩 iron disperses him · 👻 fear only, never kills · tied to his room and remains",
  lore:"Supernatural TV: salt stops a ghost, iron disperses it, and burning its remains ends it for good."},
 banshee:{gear:"🪙 gold blade · 🎧 ear protection",
  weak:"🪙 a gold blade kills her · 🎧 blocked ears blunt the wail · 👻 fear only, never kills",
  lore:"Supernatural TV: a banshee is killed with a gold blade — and her wail is her weapon, so block the sound."},
 doll:{gear:"🔥 burn the haunted doll · 🧂 salt · 👀 keep eyes on her",
  weak:"👀 freezes while watched · 🔥 burning the doll destroys her · 🪆 tiny objects only, fear only · hides and freezes by day",
  lore:"Haunted-object rules: destroy the object the spirit is tied to and the haunting ends."},
 brute:{gear:"⚡ EMP / cut the power · 🔧 wrench · 💧 water in the works",
  weak:"⚡ no power, no show — EMP or a power cut stops it · 💧 water wrecks the works · slow, loud, stamina drains",
  lore:"Animatronic rules: kill the power and the robot stops, however scary the show was."},
 vampire:{gear:"🩸 dead man's blood · 🔪 machete — take the head",
  weak:"🩸 dead man's blood weakens it · 🔪 decapitation kills · 🪵🎲 any wooden object: 1-in-100 (d100 roll 1) straight through the heart · ☀️ daylight and coffin by day · always hungry for blood",
  lore:"Supernatural TV: garlic does nothing — dead man's blood weakens a vampire and taking its head kills it. But ANY wooden object (not just a stake) thrown by a normal person has a 1-in-100 chance, d100 roll 1, of stabbing it through the heart."},
 crawler:{gear:"🔥 fire & smoke · 🚪 sealed vents · ✂️ web cutter — take the head",
  weak:"🔥 fire and smoke drive it back · 🚪 sealed vents block its travel · ✂️ its webs can be cut · 👑 the queen directs the hunt",
  lore:"Supernatural TV: the Arachne is killed by decapitation; fire and sealed vents stop a spider hunting."}};
function ensureLeaked(){if(!S.leaked||typeof S.leaked!=="object")S.leaked={};
 for(const k in MONSTER_TYPES){const v=S.leaked[k];
  S.leaked[k]=clamp(typeof v==="number"&&isFinite(v)?v:0,0,100);}return S.leaked;}
function wantedNow(){return clamp(Math.round(S.heat||0),0,100);}
function wantedTier(w){w=w==null?wantedNow():w;
 return w>=88?{icon:"🚔🔥",label:"Most wanted"}:w>=68?{icon:"🚔",label:"Hunted"}
  :w>=40?{icon:"👀",label:"Watched"}:w>=20?{icon:"📢",label:"Noticed"}:{icon:"🌑",label:"Quiet"};}
function leakTier(v){return v>=80?{label:"Specialist",bonus:28}:v>=60?{label:"Studied",bonus:20}
 :v>=40?{label:"Known",bonus:12}:v>=20?{label:"Rumoured",bonus:6}:{label:"Unknown",bonus:0};}
function topLeaked(){const L=ensureLeaked();let best=null,bv=0;
 for(const k in L)if(L[k]>bv){bv=L[k];best=k;}return{type:best,val:bv};}
function computeFtk(person){ensureTraits(person);
 const base=PEOPLE_FTK[person.type]||PEOPLE_FTK.tourist,w=wantedNow(),wb=w*base.wanted;
 let fight=base.fight+wb+(person.strength-50)*.18,
     trap=base.trap+wb*.8+(person.intelligence-50)*.18,
     kill=base.kill+wb+((person.talentPts||40)-40)*.15;
 if(traitHas(person,"brave")){fight+=4;kill+=3;}
 if(traitHas(person,"tough"))fight+=4;
 if(traitHas(person,"nervous")){fight-=4;kill-=3;}
 if(traitHas(person,"frail"))fight-=4;
 if(traitHas(person,"sharpEyes"))trap+=4;
 if(traitHas(person,"oblivious"))trap-=4;
 if(traitHas(person,"skeptic"))trap+=3;
 if(traitHas(person,"believer"))trap-=2;
 const visits=Math.min(9,(person.visits||0)*3);
 fight+=visits*.6;trap+=visits;kill+=visits*.6;
 if(person.type==="kid"||person.isKid){fight=Math.min(fight,20);kill=Math.min(kill,10);}
 const L=ensureLeaked(),spec={};let preparedFor=null,pb=0;
 for(const k in MONSTER_TYPES){const b=leakTier(L[k]).bonus;
  if(b>0){spec[k]=b;if(b>pb){pb=b;preparedFor=k;}}}
 if(pb<12)preparedFor=null;
 return{fight:clamp(Math.round(fight),0,100),trap:clamp(Math.round(trap),0,100),
  kill:clamp(Math.round(kill),0,100),wanted:w,spec:spec,preparedFor:preparedFor};}
function ensureFtk(person){if(!person||typeof person!=="object")return null;
 if(person.ftk&&typeof person.ftk.fight==="number")return person.ftk;
 person.ftk=computeFtk(person);return person.ftk;}
function specBonus(person,monsterType){const f=ensureFtk(person);
 if(!f||!monsterType)return 0;
 const seen=person.seenMonsters&&typeof person.seenMonsters[monsterType]==="number"
  ?Math.min(10,person.seenMonsters[monsterType]*.18):0;
 return (f.spec&&f.spec[monsterType]||0)+seen;}
function effFtk(person,monsterType){const f=ensureFtk(person);
 if(!f)return{fight:0,trap:0,kill:0,spec:0};
 const b=specBonus(person,monsterType);
 return{fight:clamp(Math.round(f.fight+b),0,100),trap:clamp(Math.round(f.trap+b),0,100),
  kill:clamp(Math.round(f.kill+b),0,100),spec:Math.round(b),
  preparedFor:f.preparedFor,wanted:f.wanted};}
function ftkTxt(person){const base=PEOPLE_FTK[person.type]||PEOPLE_FTK.tourist;
 const f=person.ftk&&typeof person.ftk.fight==="number"?person.ftk:computeFtk(person);
 let t="🚔 Wanted "+f.wanted+"/100 · ⚔️ Fight "+f.fight+" · 🪤 Trap "+f.trap+" · ☠️ Kill "+f.kill
  +" (base "+base.fight+"/"+base.trap+"/"+base.kill+")";
 if(f.preparedFor&&MONSTER_TYPES[f.preparedFor])
  t+=" · 🎒 prepared for "+MONSTER_TYPES[f.preparedFor].icon+" "+MONSTER_TYPES[f.preparedFor].label
   +" ("+MONSTER_COUNTERS[f.preparedFor].gear+") — word leaked out before they came";
 return t;}
function recordSeen(person,monsterType,amount){if(!person||!MONSTER_TYPES[monsterType])return;
 if(person.state==="dead"||person.state==="gone")return;
 if(!person.seenMonsters||typeof person.seenMonsters!=="object")person.seenMonsters={};
 person.seenMonsters[monsterType]=clamp((person.seenMonsters[monsterType]||0)+(amount||3),0,60);}
function leakAdd(monsterType,amount,why){if(!MONSTER_TYPES[monsterType]||!(amount>0))return 0;
 if(S.leakCapNight!==S.night){S.leakCapNight=S.night;S.leakCapGains={};}
 if(!S.leakCapGains||typeof S.leakCapGains!=="object")S.leakCapGains={};
 const room=Math.max(0,12-(S.leakCapGains[monsterType]||0));
 amount=Math.min(amount,room);if(amount<=0)return 0;
 S.leakCapGains[monsterType]=(S.leakCapGains[monsterType]||0)+amount;
 const L=ensureLeaked(),before=L[monsterType],bt=leakTier(before);
 L[monsterType]=clamp(before+amount,0,100);const at=leakTier(L[monsterType]);
 if(at.bonus>bt.bonus){const d=MONSTER_TYPES[monsterType],c=MONSTER_COUNTERS[monsterType];
  logMsg("📢 Word leaked out of the motel — people now "+at.label.toUpperCase()+" your "+d.icon+" "+d.label
   +" (leaked knowledge "+Math.round(L[monsterType])+"/100"+(why?" — "+why:"")
   +"). New hunters, security and cops will arrive prepared: "+c.gear
   +". Rearranging the motel does NOT undo this — they prepare for what leaked, not for what you have now. Only quiet nights with no leaks let it fade, slowly.","warn");}
 return L[monsterType]-before;}
function leakOut(person,mult,why,keepSeen){if(!person||!person.seenMonsters)return;
 const loy=loyaltyOf(person);
 if(loy>=80&&!officeGateType(person.type)){
  if(!keepSeen)person.seenMonsters={};return;}
 const cred=(person.type==="streamer"?1.4:["hunter","police","security"].includes(person.type)?1.2:1)
  *(1-loy/125);
 for(const k in person.seenMonsters){const seen=person.seenMonsters[k];
  if(seen>0)leakAdd(k,seen*mult*cred,why);}
 if(!keepSeen)person.seenMonsters={};}
function banishRate(by,monsterType){return .10+effFtk(by,monsterType).kill/100*.35;}
function canBanishType(t){return t==="security"||t==="police"||t==="hunter";}
function officeGateType(t){return t==="police"||t==="security"||t==="hunter";}
function disguised(g){return !!(g&&g.undercover&&!g.undercoverRevealed&&g.state!=="dead");}
function shownGuestLabel(g){return disguised(g)?"Guest":(GUEST_TYPES[g.type]?GUEST_TYPES[g.type].label:g.type);}
function officeWaiters(){return (S.guests||[]).filter(g=>g.state==="officeWait");}
function officeWaitSpot(g){const i=Math.max(0,officeWaiters().indexOf(g));
 return [958,1022,880,1248,398][i%5];}
function undercoverInside(){return (S.guests||[]).filter(g=>g.undercover&&!g.undercoverRevealed
 &&g.state!=="dead"&&g.state!=="gone").length;}
function rollUndercover(type,opts){
 if(opts&&opts.undercover!=null)return !!opts.undercover;
 const cap=teamCap("undercover");
 if(undercoverInside()>=cap)return false;
 if(S.undercoverNext){S.undercoverNext=false;S.lastGateUndercover=true;return true;}
 if(S.lastGateUndercover){S.lastGateUndercover=false;return false;}
 const sneaky=chanceD100(12+wantedNow()/6);
 S.lastGateUndercover=sneaky;return sneaky;}
function revealUndercover(g,why){
 if(!g||!g.undercover||g.undercoverRevealed)return false;
 g.undercoverRevealed=true;
 if(g.inspector&&!/^Inspector /.test(g.name))g.name="Inspector "+g.name;
 floater(g.x,(typeof g.y==="number"?g.y:FLOOR_Y[0])-132,"🕵️ UNDERCOVER!","#ff8fa3");
 logMsg("🕵️💥 UNDERCOVER! "+g.name+" is really a "+GUEST_TYPES[g.type].label
  +" — they snuck into the building disguised as a normal guest, without coming to the office"
  +(why?" ("+why+")":"")+". That's how the sneaky ones work: no office, no letting-in, no warning.","warn");
 beep(196,.35,"sawtooth",.05);return true;}
function letInOfficeGuest(g){
 if(!g||g.state!=="officeWait")return false;
 g.letIn=true;loyaltyAdd(g,(g.officeWaitT||0)<45?7:(g.officeWaitT||0)<120?3:0,"let into the building");g.officeWaitT=0;
 const room=guestRoom(g);
 if(room){const rr=roomRect(room);g.tx=rr.x+rr.w/2;g.tfloor=room.floor;}
 if(S.phase==="night"&&room&&!g.noSleep){
  g.state="escortWait";g.escortBy=null;g.escortSeenBodies=[];}
 else g.state="arrive";
 floater(g.x,FLOOR_Y[0]-132,"🚪 let in","#95d5b2");
 logMsg("🚪🏢 You let "+g.name+" ("+GUEST_TYPES[g.type].label+") into the building"
  +(room?" — Room "+room.num+" is theirs":"")+". "
  +(g.noSleep?"They are awake and on the job now: patrolling, investigating, banishing creatures they see working."
    :"They head to their room like any guest — and fight back with everything they brought."),"warn");
 beep(784,.2,"triangle",.05);updateHUD();if(S.tab==="office")renderDrawer();save();return true;}
function turnAwayOfficeGuest(g,why){
 if(!g||g.state!=="officeWait")return false;
 g.state="officeLeave";loyaltyAdd(g,-8,"turned away at the office");g.officeWaitT=0;S.undercoverNext=true;
 addHeat(g.type==="hunter"?2:4,g.name+" was turned away at the office");
 floater(g.x,FLOOR_Y[0]-132,"🚫 turned away","#ffc857");
 logMsg("🚫🏢 "+g.name+" ("+GUEST_TYPES[g.type].label+") "
  +(why||"was turned away at the office and never got into the building")
  +". They leave through the revolving doors — but word goes back: the NEXT government or supernatural person will come UNDERCOVER, sneaking in disguised as a normal guest instead of waiting at your office.","warn");
 beep(330,.25,"square",.04);updateHUD();if(S.tab==="office")renderDrawer();save();return true;}
function ftkGameInfoHtml(){const w=wantedNow(),wt=wantedTier(w),L=ensureLeaked();
 const rows=Object.keys(GUEST_TYPES).map(k=>{const t=GUEST_TYPES[k],b=PEOPLE_FTK[k];
  return "<b>"+giEsc(t.label)+"</b> · base ⚔️ Fight "+b.fight+" · 🪤 Trap "+b.trap+" · ☠️ Kill "+b.kill
   +" → at Wanted "+w+": ⚔️ "+clamp(Math.round(b.fight+w*b.wanted),0,100)
   +" · 🪤 "+clamp(Math.round(b.trap+w*b.wanted*.8),0,100)
   +" · ☠️ "+clamp(Math.round(b.kill+w*b.wanted),0,100)+"<br>🎒 "+giEsc(b.gear);});
 const leakRows=Object.keys(MONSTER_TYPES).map(k=>{const d=MONSTER_TYPES[k],tier=leakTier(L[k]),c=MONSTER_COUNTERS[k];
  return "<b>"+d.icon+" "+giEsc(d.label)+"</b> · leaked knowledge "+Math.round(L[k])+"/100 · "+tier.label
   +(tier.bonus?" (+"+tier.bonus+" Fight/Trap/Kill against it for people who arrive now)"
     :" (nobody outside knows — no bonus, no counter-gear)")
   +"<br>🎒 Counter: "+giEsc(c.gear)+"<br>⚠️ Negative abilities: "+giEsc(c.weak)
   +"<br>📺 "+giEsc(c.lore);});
 return giSec("🚔 Wanted list & ⚔️🪤☠️ Fight / Trap / Kill ratings",giList([
   "<b>🚔 Wanted "+w+"/100 — "+wt.icon+" "+wt.label+"</b> · the same 0-100 list the cops use (police heat). "
   +"Quiet 0-19 · Noticed 20-39 · Watched 40-67 (security arrives at 40) · Hunted 68-87 (police investigate at 68) · Most wanted 88-100 (a famous ghost hunter checks in at 88).",
   "<b>⚔️🪤☠️ Base ratings</b> — every person starts from their type's base Fight/Trap/Kill below, then their own 💪 Strength lifts Fight, 🧠 Intelligence lifts Trap, talent lifts Kill, brave/tough/sharp-eyed traits help, nervous/frail/oblivious hurt, and returning guests know more. The wanted level lifts everyone who arrives — cops, security and hunters most, because they come prepared. A person's ratings are set when they arrive: nobody already inside suddenly upgrades mid-night.",
   "<b>What the ratings do</b> — ⚔️ Fight: throwing objects back harder and straighter, cutting webs faster, hiding less. 🪤 Trap: dodging your motel traps, locking their door sooner, and holding a banished monster longer in a salt circle / devil's trap / EMP. ☠️ Kill: how fast security, police and ghost hunters banish a creature they see working — and at Kill 75+ a chance to drive it off for a long stretch. Prepared people also take less fear from the monster they know about."]
   .concat(rows)),true)
  +giSec("📢 Leaked knowledge & ⚠️ monster negative abilities",giList(leakRows.concat([
   "<b>📢 Knowledge has to leak out first</b> — people only specialise against a monster after word escapes the motel: someone escapes and tells everyone, a call to the cops gets through, a streamer films it live, a survivor checks out and tells the story, tour visitors gossip, Ghost Net footage gets posted, or a police raid searches the place. Hidden kills, hidden bodies, wiped footage and guests who never saw anything leak nothing.",
   "<b>⏳ Everything takes time</b> — leaked knowledge climbs at most +12 per monster type per night (Unknown 0-19 → Rumoured 20-39, +6 → Known 40-59, +12 and counter-gear → Studied 60-79, +20 → Specialist 80-100, +28), and new tactics only walk in with new people. Hiding your monsters works the other way just as slowly: knowledge fades -1 a day, or -2 a day for a monster no longer in the motel. No instant massive change either way.",
   "<b>🏨 Changing the motel does not change their tactics</b> — they prepare for what leaked, not for what you have now. Swap vampire rooms for spider rooms and they still arrive with dead man's blood and a machete, useless against spiders, until spider knowledge leaks out too.",
   "<b>⚠️ Negative abilities</b> — every monster above has weaknesses from Supernatural movies and TV, so once people have learned them they get a fair advantage: counter-gear can trap a monster mid-scare, a prepared hunter/security/cop nearby drains its stamina, and thrown objects stagger it longer. Unlearned weaknesses do nothing — the knowledge still has to leak out first."])),true)
  +giSec("🏢🚪 The office gate — government, cops & supernatural people",giList([
   "<b>🏢 They all come to the office first</b> — every government person, cop and supernatural person coming to the motel (🚔 police, 🔦 security and inspectors, 👻 ghost hunters) comes to the office and waits there. They do NOT get into the building until <b>you let them in</b>: tap the person waiting in the office, or use 🧳 Customers inside 🛎️ StayBooker — 🚪 Let them in, or 🚫 Turn them away. Ordinary guests are not gated: tourists, truckers, streamers, screamers and kids book in like always, and anyone you already booked in yourself (you accepted their booking, or paid for their ad) counts as already let in by you.",
   "<b>⏳ While they wait</b> — they stand in the office watching, and the longer they wait the more suspicious it looks: heat creeps up while they are kept waiting, and if you leave them there too long they give up and leave. That waiting time is yours: hide the bodies, wipe the footage, move the monsters — then let them in.",
   "<b>🚫 Turning them away</b> — a turned-away cop, inspector or hunter never gets in, but word goes back, heat rises, and the <b>next</b> government or supernatural person comes <b>undercover</b> instead of waiting at your office.",
   "<b>🕵️ The undercover ones are trying to be sneaky</b> — some of them never come to the office at all. They slip into the building disguised as a normal guest, looking like any tourist, and you only find out who they really are when they act — banishing one of your creatures, calling for backup — or when your 🛡️ Security Room team spots them on the cameras. A ghost hunter who sneaks in on the haunted tour is undercover too. The hotter your wanted list, the more of them come sneaky — but never a motel full of them: most government and supernatural people still come official, to the office, and only one or two sneaky ones are inside at once — until near the end, when the side caps lift from Wanted 80 and one side can fill the motel at 100."]),true)
  +loyaltyGameInfoHtml();}
function loyaltyOf(person){if(!person||typeof person!=="object")return 0;
 if(typeof person.loyalty!=="number"||!isFinite(person.loyalty)){
  const base={kid:15,tourist:12,screamer:10,trucker:10,streamer:8,hunter:4,security:2,police:2}[person.type];
  person.loyalty=clamp((base==null?10:base)+Math.min(45,(person.visits||0)*9),0,100);}
 person.loyalty=clamp(person.loyalty,0,100);return person.loyalty;}
function loyaltyAdd(person,amount,why){if(!person||!amount)return 0;
 if(person.state==="dead"||person.state==="gone")return 0;
 const before=loyaltyOf(person);
 person.loyalty=clamp(before+amount,0,100);
 if(person.loyalty>=60&&before<60&&person.name)
  logMsg("💛 "+person.name+" is LOYAL now (Loyalty "+Math.round(person.loyalty)+"/100"+(why?" — "+why:"")
   +"). Loyal people leak far less, vouch for the motel in town and pull 🚔 Wanted down.","good");
 return person.loyalty-before;}
function loyaltyTier(v){return v>=80?"Devoted":v>=60?"Loyal":v>=40?"Warm":v>=20?"Warming":"Wary";}
function loyaltyTxt(person){const v=loyaltyOf(person);
 return "💛 Loyalty "+Math.round(v)+"/100 · "+loyaltyTier(v);}
function stayingPeople(){return (S.guests||[]).filter(g=>g.state!=="dead"&&g.state!=="gone"
 &&!g.tourVisitor&&!g.birthdayParty&&g.state!=="officeLeave"&&!g.finalAttacker&&!g.raidAttacker);}
function motelLoyalty(){const b=ensureBalance(),stay=stayingPeople();
 const parts=[];
 if(stay.length)parts.push(stay.reduce((a,g)=>a+loyaltyOf(g),0)/stay.length);
 if(b.loyalTown.length)parts.push(b.loyalTown.reduce((a,r)=>a+r.loyalty,0)/b.loyalTown.length);
 return parts.length?clamp(parts.reduce((a,x)=>a+x,0)/parts.length,0,100):0;}
function loyaltyPower(){const b=ensureBalance();
 const staySum=stayingPeople().reduce((a,g)=>a+loyaltyOf(g),0);
 const townSum=b.loyalTown.reduce((a,r)=>a+r.loyalty,0);
 return clamp(staySum/6+townSum/10,0,100);}
function teamOf(person){if(!person||!officeGateType(person.type))return "civilian";
 return person.undercover?"undercover":"official";}
function bedsTotal(){let n=0;
 (S.rooms||[]).forEach(r=>{if(r.repaired&&ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].bookable)n+=roomCapacity(r);});
 return Math.max(1,n);}
function teamCounts(){const c={civilian:0,official:0,undercover:0};
 stayingPeople().forEach(g=>{c[teamOf(g)]++;});
 (S.bookings||[]).concat(S.arrivalQueue||[]).forEach(b=>{if(b&&b.type)c[teamOf(b)]++;});
 return c;}
function teamCap(side){const w=wantedNow(),beds=bedsTotal();
 if(side==="civilian")return w>=80?0:Math.max(1,beds-1);
 if(w>=100)return beds;
 if(w>=90)return Math.max(2,Math.ceil(beds*.75));
 if(w>=80)return Math.max(2,Math.ceil(beds*.6));
 if(side==="undercover")return w>=68?2:1;
 return Math.max(2,Math.ceil(beds/3));}
function teamFull(side){return teamCounts()[side]>=teamCap(side);}
function canArriveType(type){if(!officeGateType(type))return wantedNow()<80&&!teamFull("civilian");
 return !teamFull("official")||!teamFull("undercover");}
function teamMixTxt(){const c=teamCounts(),w=wantedNow();
 return "🧳 Civilians "+c.civilian+"/"+teamCap("civilian")+" · 🏢 Official "+c.official+"/"+teamCap("official")
  +" · 🕵️ Undercover "+c.undercover+"/"+teamCap("undercover")
  +(w>=80?" · 🚫 no civilian people come here at Wanted 80+":"");}
function presentMonsterTypes(){return [...new Set(balanceMonsters().map(m=>m.type))]
 .filter(k=>MONSTER_TYPES[k]);}
function knowledgePct(){const L=ensureLeaked(),present=presentMonsterTypes();
 if(!present.length)return 100;
 return Math.round(present.reduce((a,k)=>a+L[k],0)/present.length);}
function knowledgeComplete(){const L=ensureLeaked(),present=presentMonsterTypes();
 return present.length>0&&present.every(k=>L[k]>=100);}
function knowledgeTxt(){const L=ensureLeaked(),present=presentMonsterTypes();
 return present.map(k=>MONSTER_TYPES[k].icon+" "+MONSTER_TYPES[k].label+" "+Math.round(L[k])+"/100").join(" · ")
  +" — "+knowledgePct()+"% known"+(knowledgeComplete()?" · ⚠️ FULLY KNOWN":"");}
function playerHealthMax(){return (S.coreMax||100)/2;}
function playerHealth(){return Math.max(0,(S.coreHP||0)/2);}
function toughnessMax(){return Math.round(playerHealthMax()*.95);}
function ensurePlayerTough(){const max=toughnessMax();
 if(typeof S.playerTough!=="number"||!isFinite(S.playerTough))S.playerTough=max;
 if(typeof S._coreMaxSeen!=="number")S._coreMaxSeen=S.coreMax||100;
 if((S.coreMax||100)>S._coreMaxSeen){
  S.playerTough+=(S.coreMax-S._coreMaxSeen)/2*.95;S._coreMaxSeen=S.coreMax;}
 S.playerTough=clamp(S.playerTough,0,max);return S.playerTough;}
function playerStatsTxt(){ensurePlayerTough();
 return "❤️ Your Health "+Math.ceil(playerHealth())+"/"+Math.ceil(playerHealthMax())
  +" (always half the base 🫀 "+Math.ceil(S.coreHP)+"/"+S.coreMax+")"
  +" · 🛡️ Toughness "+Math.ceil(S.playerTough)+"/"+toughnessMax()
  +" (your Health minus 5%)";}
function damagePlayer(amount,by){if(!(amount>0)||S.over)return 0;
 ensurePlayerTough();S._toughHitAt=timeNow;
 const soak=Math.min(S.playerTough,amount);S.playerTough-=soak;
 const over=amount-soak;
 if(over>0){S.coreHP=clamp(S.coreHP-over*2,0,S.coreMax);
  if(wantedNow()>=100&&!knowledgeComplete()&&S.coreHP<2)S.coreHP=2;}
 logMsg("⚔️ "+(by?by.name:"An attacker")+" hit YOU for "+Math.round(amount)
  +" — 🛡️ Toughness soaked "+Math.round(soak)+" ("+Math.ceil(S.playerTough)+"/"+toughnessMax()+" left)"
  +(over>0?", ❤️ your Health took "+Math.round(over)+" ("+Math.ceil(playerHealth())+"/"+Math.ceil(playerHealthMax())
   +", base 🫀 "+Math.ceil(S.coreHP)+"/"+S.coreMax+")":" — your Health is untouched")
  +". Tap an attacker to fight back.","warn");
 beep(140,.18,"square",.04);shake=Math.max(shake,3);
 if(S.coreHP<=0){S.coreHP=0;gameOver();}
 updateHUD();return over;}
function attackersAlive(){return (S.guests||[]).filter(g=>(g.finalAttacker||g.raidAttacker)
 &&!["dead","gone","flee","fleeCore"].includes(g.state));}
function spawnAttackTeam(final){const b=ensureBalance(),beds=bedsTotal();
 const count=final?clamp(Math.ceil(beds*.75),4,10):3;
 const types=["police","security","hunter"],ids=[];
 for(let i=0;i<count;i++){const g=spawnGuest(types[i%3],null,{undercover:false});
  if(!g)continue;
  g.finalAttacker=!!final;g.raidAttacker=!final;g.loyalty=0;g.noSleep=true;g.feeDue=0;
  g.nightsLeft=1;g.letIn=true;g.undercover=false;g.undercoverRevealed=true;g.inspector=false;
  g.state="seekCore";g.asleep=false;g.x=TOWER.door.cx+i*36;g.floor=0;g.y=FLOOR_Y[0];g.dir=1;
  g._hitPlayerCd=0;g._defendCd=0;ids.push(g.id);}
 b.attack={final:!!final,night:S.night,ids:ids};
 if(final)logMsg("🚔🔥 THE FINAL ATTACK — Wanted 100 AND they have FULL knowledge of what is in your motel, completely ("
  +knowledgeTxt()+"). "+count+" of them are coming to attack you and your core, one side filling the motel. "
  +"FIGHT BACK: tap an attacker and you go for them with the 🔪 knife, your monsters defend the core, "
  +"and your 💛 loyal people fight beside you. "+playerStatsTxt()+". If the core falls, the game ends.","warn");
 else logMsg("🚔⚔️ Wanted has hit 100 — but their information is LOW ("+knowledgeTxt()
  +"), so this does NOT end the game. "+count+" of them have come to attack anyway, unprepared for what is really in here. "
  +"FIGHT BACK: tap an attacker to go for them with the 🔪 knife — your monsters and 💛 loyal people fight too. "
  +"They cannot finish your core without full knowledge of what is in the motel. Drive them off and Wanted falls.","warn");
 beep(98,.7,"sawtooth",.07);shake=Math.max(shake,7);updateHUD();save();}
function repelAttack(dawnRetreat){const b=ensureBalance(),atk=b.attack;if(!atk)return;
 const final=atk.final;b.attack=null;b.attacksRepelled++;
 attackersAlive().forEach(g=>{g.finalAttacker=false;g.raidAttacker=false;if(g.state!=="dead")g.state="flee";});
 if(final)b.lastFinalNight=S.night;else b.lastRaidNight=S.night;
 const drop=final?40:18;
 S.heat=clamp(S.heat-drop,0,100);b.evidence=Math.round(b.evidence/2);
 stayingPeople().forEach(g=>loyaltyAdd(g,4,"the motel was defended"));
 logMsg((dawnRetreat?"🌅 Dawn — the attackers retreat into the light. ":"⚔️💛 ATTACK DRIVEN OFF! ")
  +(final?"You fought back and the final attack failed. ":"You fought back and drove them off — low information, no game over. ")
  +"🚔 Wanted falls "+drop+" to "+Math.round(S.heat)+"/100"
  +(S.heat<80?", and civilian people will come here again":"")
  +". 💛 Loyalty can pull it down the rest of the way — by the full 100, right to 0.","good");
 beep(784,.4,"triangle",.06);updateHUD();save();}
function orderFightBack(g){if(!g||!(g.finalAttacker||g.raidAttacker))return false;
 if(["dead","gone","flee","fleeCore"].includes(g.state))return false;
 cancelPlayerOrders(true);const sp=S.spirit;sp.sleeping=false;
 sp.fightTargetId=g.id;sp.fightT=0;setPlayerTarget(g.x,g.floor,entityY(g));
 S.sel={kind:"guest",id:g.id};
 logMsg("🔪⚔️ You fight back — going for "+g.name+" ("+GUEST_TYPES[g.type].label+") with the knife. "
  +playerStatsTxt()+".","warn");
 beep(988,.16,"sawtooth",.04);renderWorldIcons();save();return true;}
function updateFightBack(dt){const sp=S.spirit;
 sp.fightT=Math.max(0,(sp.fightT||0)-dt);
 if(sp.fightTargetId==null)return;
 const g=(S.guests||[]).find(o=>o.id===sp.fightTargetId);
 if(!g||["dead","gone","flee","fleeCore"].includes(g.state)||S.over){
  sp.fightTargetId=null;save();return;}
 setPlayerTarget(g.x,g.floor,entityY(g));sp.dir=g.x>=sp.x?1:-1;
 if(sp.floor===g.floor&&Math.abs(g.x-sp.x)<=54&&!sp.sleeping&&sp.fightT<=0){
  sp.fightT=.8;sp.moving=false;
  fx.push({x:g.x,y:entityY(g)-54,t:0,kind:"flash"});
  beep(1319,.16,"sawtooth",.05);shake=Math.max(shake,3);
  logMsg("🔪 You stabbed "+g.name+" fighting back — ❤️ "+Math.max(0,Math.ceil(guestHp(g)-6))
   +"/"+guestMaxHp(g)+" HP left on them.","warn");
  damageGuest(g,6,null,{killerLabel:"🔪 You — fighting back",heat:0,playerKnife:true});
  updateHUD();save();}}
let endgameAcc=0;
function endgameTick(dt){if(S.over)return;
 ensurePlayerTough();
 if(timeNow-(S._toughHitAt||-99)>12&&S.playerTough<toughnessMax())
  S.playerTough=clamp(S.playerTough+dt*.6,0,toughnessMax());
 updateFightBack(dt);
 endgameAcc+=dt;if(endgameAcc<1)return;
 const step=endgameAcc;endgameAcc=0;
 const b=ensureBalance(),w=wantedNow();
 if(w>=80&&!b.civiliansStopped){b.civiliansStopped=true;
  const withdrawn=(S.requests||[]).filter(r=>!officeGateType(r.type));
  if(withdrawn.length)S.requests=S.requests.filter(r=>officeGateType(r.type));
  logMsg("🚔📢 Wanted "+w+"/100 — the whole world is finding out what is in your motel ("+knowledgeTxt()
   +"). NO civilian people come here any more: no walk-ins, phone bookings, ads, tours or birthday parties — only the government, cops and supernatural teams, and the side caps lift step by step toward 100. "
   +(withdrawn.length?withdrawn.length+" civilian booking(s) were withdrawn. ":"")
   +"💛 Loyalty is the way back: enough of it pulls Wanted under 80 and civilians return.","warn");
  if(S.tab==="office")renderDrawer();}
 else if(w<80&&b.civiliansStopped){b.civiliansStopped=false;
  logMsg("💛🚔 Wanted is back under 80 ("+w+"/100) — civilian people will come here again. Loyalty pulled it down.","good");}
 if(!S.timeHold){
  for(const g of stayingPeople()){
   if(g.asleep)continue;
   if(happyOf(g)>=65&&(g.fear||0)<50)loyaltyAdd(g,step*.02);
   else if((g.fear||0)>=80)loyaltyAdd(g,-step*.03);}}
 const power=loyaltyPower();
 if(power>0&&S.heat>0&&!S.timeHold){
  const cut=Math.min(S.heat,step*power/100*.045);
  S.heat=clamp(S.heat-cut,0,100);b.loyaltyHeatCut+=cut;}
 if(S.phase==="night")checkHeatEvents();
 if(S.phase==="night"&&!b.attack&&(S.nightT||0)>20&&w>=100){
  if(knowledgeComplete()){
   if(S.night-(b.lastFinalNight||0)>=3)spawnAttackTeam(true);}
  else if(b.lastRaidNight!==S.night)spawnAttackTeam(false);}
 if(b.attack){
  const alive=attackersAlive();
  if(!alive.length){repelAttack(false);return;}
  if(!b.attack.final&&w<90){alive.forEach(g=>{g.state="flee";});
   logMsg("💛🚔 Wanted fell under 90 — the attackers break off and run. Loyalty did that.","good");
   repelAttack(false);return;}
  for(const g of alive){
   g._hitPlayerCd=Math.max(0,(g._hitPlayerCd||0)-step);
   if(g._hitPlayerCd<=0&&g.floor===S.spirit.floor&&Math.abs(g.x-S.spirit.x)<72
     &&!["atdoor","core"].includes(g.state)){
    g._hitPlayerCd=1.4;
    damagePlayer((handDamageRoll(g)||0)+(g.type==="police"?2:0),g);}}
  for(const d of stayingPeople()){
   if(loyaltyOf(d)<50||d.asleep||["dead","gone","flee","fainted","wrapped"].includes(d.state))continue;
   d._defendCd=Math.max(0,(d._defendCd||0)-step);
   if(d._defendCd>0)continue;
   const target=alive.find(g=>g.floor===d.floor&&Math.abs(g.x-d.x)<420);
   if(target){d._defendCd=4;
    logMsg("💛⚔️ "+d.name+" (Loyalty "+Math.round(loyaltyOf(d))+") fights beside you — throws everything at "
     +target.name+"!","good");
    damageGuest(target,3,null,{killerLabel:"💛 "+d.name+" — loyal, fighting for the motel",heat:0});}}}}
function loyaltyGameInfoHtml(){const w=wantedNow(),b=ensureBalance();
 return giSec("💛 Loyalty, ⚖️ teams & 🚔 the end of the Wanted bar",giList([
  "<b>💛 Loyalty "+Math.round(motelLoyalty())+"/100</b> across your people (power "+Math.round(loyaltyPower())
   +"/100) · "+b.loyalTown.length+" loyal person/people vouching in town. Loyalty is the one name everyone sees for it. "
   +"People gain Loyalty by being looked after: happy-scared nights survived (fear 25–50), staying another night, coming back, being let in at the office without a long wait, and happy days in the motel. Terrified, hurt or turned-away people lose it. Wary 0–19 · Warming 20–39 · Warm 40–59 · Loyal 60–79 · Devoted 80–100.",
  "<b>💛 What Loyalty does</b> — loyal people leak far less knowledge (at Loyalty 100 only a fifth gets out), devoted civilians (80+) tell nobody your monsters' secrets and will not call the cops, loyal people fight beside you when the motel is attacked, and Loyalty pulls 🚔 Wanted down every day and at dawn. <b>Enough Loyalty brings Wanted down by the full 100, right back to 0</b> — it is a real way out, even from 100.",
  "<b>⚖️ Teams staying at once</b> — "+giEsc(teamMixTxt())+". Civilians, the 🏢 official side (government, cops and supernatural people who came to the office) and the 🕵️ undercover side (sneaking in pretending to be normal) are each capped, so the motel is never full of one side — unless it is near the end: from Wanted 80 the caps lift step by step (60% of beds at 80, 75% at 90) and only at <b>100</b> can one side fill the whole motel.",
  "<b>🚫 Wanted 80: no civilians</b> — from Wanted 80 no civilian people come here any more: no walk-ins, phone bookings, ads, haunted tours or birthday parties. Only the teams come, and every night they investigate, more knowledge of what is in your motel leaks out (Loyalty slows it). Pull Wanted back under 80 with Loyalty and civilians return. Civilians already staying finish their stay.",
  "<b>📢 Knowledge of your motel: "+knowledgePct()+"%</b> — "+giEsc(knowledgeTxt())+". The whole world has to know what is in your motel by the end, completely: every monster type in the motel at 100/100 leaked is FULL knowledge. A monster type that is not in the motel does not count; a new monster you add is unknown until word of it leaks too.",
  "<b>⚔️ Wanted 100 does not end the game by itself</b> — if their information is low when the bar hits 100, they come and attack and <b>you fight back, and the game does not end</b>: they cannot finish your core without knowing what is in the motel. They need <b>full knowledge, completely</b>, before the final attack can end the game. Then they come to attack you — tap an attacker and you go for them with the 🔪 knife yourself, your monsters defend the core, and your 💛 loyal people fight beside you. Drive them off and Wanted falls; if the core falls in the final attack, the game ends.",
  "<b>❤️🛡️ You</b> — "+giEsc(playerStatsTxt())+". The base (your core) has the health and <b>you always have half the health of the base</b>: every time the base gets health, you get health, and your Toughness goes up too. <b>Toughness is your Health minus 5%</b>, chewed through first before your Health when an attacker hits you, and it comes back when nobody is hitting you. Outside an attack your knife still only works in Room 0."]),true);}
function evidenceAdd(n,why){if(n>0)n*=difficultyNow().evidence;const b=ensureBalance();b.evidence=clamp(b.evidence+n,0,100);
 if(n>=3)logMsg("🧾 Evidence +"+Math.round(n)+" ("+Math.round(b.evidence)+"/100)"+(why?" — "+why:"")+". Inspectors love evidence.","warn");}
function balanceNoteScare(m,g,gained){
 g.scareHits=(g.scareHits||0)+1;
 const room=typeof roomInsideGuest==="function"?roomInsideGuest(g):null;
 if(room)room.scareHits=(room.scareHits||0)+1;
 m.stamina=clamp((m.stamina==null?100:m.stamina)-7,0,100);
 if(isGhostCreature(m)&&m.hunger!=null)m.hunger=clamp(m.hunger-Math.max(0,gained)*.18,0,100);
 if(g.scareHits>=4)evidenceAdd(.7,"the same guest scared again and again");
 if(room&&(room.scareHits||0)>=6&&(room.scareHits%4===0))evidenceAdd(1.2,"Room "+room.num+" is getting a reputation");}
function guestLockDoor(g){
 if(S.phase!=="night"||g.asleep||g.state==="dead"||g.state==="gone")return;
 const room=typeof roomInsideGuest==="function"?roomInsideGuest(g):null;
 if(!room||!room.repaired||!ROOM_KINDS[room.kind].bookable||room.locked||(room.lockCd||0)>0)return;
 if(g.roomId!==room.id)return;
 const b=ensureBalance();
 if(!chanceD100(50+(50-b.word)/2.5+effFtk(g).trap/2.5))return;
 room.locked=true;room.lockSealed=null;room.lockT=rnd(16,26);room.lockCd=75;
 logMsg("🔒 "+g.name+" locked the door of Room "+room.num+"! A physical creature must break the door down to get in (🛡️ toughness first, then ❤️ HP) or wait for the lock to give out — ghosts and vent spiders still get in.","warn");}
function lockedOut(m,g){
 if(!m||!g||isGhostCreature(m)||m.type==="crawler")return false;
 if(!(S.rooms||[]).some(r=>r.locked))return false;
 const room=typeof roomInsideGuest==="function"?roomInsideGuest(g):null;
 if(!room||!room.locked)return false;
 const q=roomRect(room);
 const monsterInside=m.floor===room.floor&&m.x>q.x&&m.x<q.x+q.w
  &&!(m._doorBreakRoomId===room.id&&Math.abs(m.x-(q.x+q.w-22))<72);
 return !monsterInside;}
let elevRounds=null;
function allGuestsInBed(){
 const staying=(S.guests||[]).filter(g=>!g.tourVisitor&&!g.birthdayParty&&!g.checkoutAt
  &&!["dead","gone","wrapped","fainted"].includes(g.state)&&g.dayHideRoomId==null
  &&(guestRoom(g)||g.asleep));
 return staying.every(g=>g.asleep||g.state==="sleep");}
function bedtimeSetupReady(){
 return !S.over&&((S.phase==="build"&&S.clock>=EVENING_START)||S.phase==="night")
  &&allGuestsInBed();}
function roomHasGuestTonight(r){
 return !!roomOccupant(r)
  ||(S.bookings||[]).some(b=>b.roomId===r.id)
  ||(S.arrivalQueue||[]).some(b=>b.roomId===r.id)
  ||(S.guests||[]).some(g=>g.state!=="dead"&&g.state!=="gone"&&!g.tourVisitor
    &&entityInRoom(g,r));}
function doorRoundsTxt(){
 if(S.doorRoundsNight!==S.night)
  return "tonight's random doors are chosen when every guest is in bed";
 const chosen=(S.doorRoundsChosen||[]).map(id=>roomById(id)).filter(Boolean);
 return chosen.length?("tonight's random doors: "
   +chosen.map(r=>"Room "+r.num+(r.locked?" 🔒":"")).join(", "))
  :"tonight's random doors: none rolled to close";}
function guestDoorRooms(){return S.rooms.filter(r=>r.repaired&&ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].bookable);}
function roomDoorX(r){const q=roomRect(r);return q.x+q.w-22;}
function entityInRoom(e,r){
 if(!e||!r||e.riding||e.elevWait||e.fire)return false;
 const q=roomRect(r);return e.floor===r.floor&&e.x>q.x&&e.x<q.x+q.w;}
function roomInsideEntity(e){
 if(!e||e.riding||e.elevWait||e.fire)return null;
 return S.rooms.find(r=>r.repaired&&entityInRoom(e,r))||null;}
function doorBypass(e){return !!e&&(isGhostCreature(e)||e.type==="crawler");}
function sealedRoomOf(e){const r=roomInsideEntity(e);return r&&r.locked&&r.lockSealed?r:null;}
function sealedBetween(a,b){
 if(!a||!b||a.floor!==b.floor)return null;
 const ra=sealedRoomOf(a),rb=sealedRoomOf(b);
 if(ra&&ra!==rb)return ra;
 if(rb&&rb!==ra)return rb;
 const aOut=ra&&a._doorBreakRoomId===ra.id&&Math.abs(a.x-roomDoorX(ra))<72;
 const bOut=rb&&b._doorBreakRoomId===rb.id&&Math.abs(b.x-roomDoorX(rb))<72;
 if(ra&&aOut&&!bOut)return ra;
 if(rb&&bOut&&!aOut)return rb;
 return null;}
function entityLabel(e){
 if(!e)return "someone";
 if(e.name)return e.name;
 const d=MONSTER_TYPES[e.type];
 return d?d.icon+" "+d.label:(e.type||"someone");}
function sealRoomDoor(r,kind){
 if(!r||!r.repaired||roomDoorBroken(r))return false;
 const already=r.locked&&r.lockSealed===kind;
 r.locked=true;r.lockSealed=kind;r.lockT=0;r.lockCd=0;
 if(kind==="camera")r._camSealAt=timeNow;
 if(already)return false;
 const dx=roomDoorX(r);
 fx.push({x:dx,y:FLOOR_Y[r.floor]-58,t:0,kind:"ring",r:kind==="camera"?58:38});
 floater(dx,FLOOR_Y[r.floor]-126,kind==="camera"?"📹🚪 SLAM — locked!":"🔒 locked",
  kind==="camera"?"#ff8fa3":"#ffe9a8");
 beep(kind==="camera"?98:262,kind==="camera"?.35:.14,"square",kind==="camera"?.05:.025);
 if(kind==="camera")shake=Math.max(shake,2.5);
 return true;}
function breakRoomDoor(r,by){
 const wasSealed=r.lockSealed;
 r.locked=false;r.lockSealed=null;r.lockT=0;r.lockCd=8;r.doorHp=0;
 const dx=roomDoorX(r);
 fx.push({x:dx,y:FLOOR_Y[r.floor]-58,t:0,kind:"ring",r:84});
 doorFlakes(dx,FLOOR_Y[r.floor]-58,roomDoorMat(r),16);
 floater(dx,FLOOR_Y[r.floor]-140,"💥🚪 BROKEN DOWN!","#ff8fa3");
 shake=Math.max(shake,5);beep(82,.5,"sawtooth",.06);
 logMsg("💥🚪 "+(by||"Someone")+" BROKE DOWN the "+roomDoorMat(r)+" door of Room "+r.num
  +" — 🛡️ toughness chewed through first, then ❤️ HP to 0. The doorway is open now"
  +(wasSealed==="camera"?" (the 📹 camera seal is beaten)"
   :wasSealed==="elevator"?" (the 🕴️ Elevator Slenderman's lock is beaten)":"")
  +" and the door stays broken until dawn/nightfall repairs it or you upgrade it.","warn");
 save();}
function damageRoomDoor(r,dmg,by){
 if(!r||roomDoorBroken(r))return null;
 if(dmg>0)emitSound(roomDoorX(r),r.floor,72,"🚪 door being smashed",null);
 const hit=strikeObjectDurability(Math.max(0,dmg||0),roomDoorTough(r),roomDoorHp(r));
 r.doorTough=hit.toughLeft;r.doorHp=hit.hpLeft;
 const dx=roomDoorX(r);
 doorFlakes(dx,FLOOR_Y[r.floor]-58,roomDoorMat(r),dmg>0?8:3);
 if(dmg>0)floater(dx,FLOOR_Y[r.floor]-140,"🚪💥 BASH!","#ffb703");
 fx.push({x:dx,y:FLOOR_Y[r.floor]-58,t:0,kind:"ring",r:30+Math.min(30,(dmg||0)*5)});
 beep(dmg>0?110:90,.13,"square",.032);
 if(r.doorHp<=0)breakRoomDoor(r,by);
 return hit;}
function cameraSealAttack(victim,attacker){
 if(!huntStarted()||S.over||!victim)return false;
 const r=roomInsideEntity(victim)||roomInsideEntity(attacker);
 if(!r||!cameraLive(r))return false;
 if(roomDoorBroken(r)){
  if(timeNow>(r._camBrokenLogAt||0)){r._camBrokenLogAt=timeNow+30;
   floater(roomDoorX(r),FLOOR_Y[r.floor]-126,"📹🚪 door broken — can't seal!","#ff8fa3");
   logMsg("📹🚪💥 The security camera in Room "+r.num+" saw the attack and tried to slam the door — but that door is already BROKEN DOWN, so it cannot close or lock. Repair it at dawn/nightfall or upgrade it.","warn");}
  return false;}
 if(r.locked&&r.lockSealed){r._camSealAt=timeNow;return false;}
 sealRoomDoor(r,"camera");
 logMsg("📹🚪🔒 ATTACK on camera in Room "+r.num+" — "+entityLabel(attacker)+" attacked "
  +entityLabel(victim)+", so the security camera SLAMS the door shut and locks it. "
  +"No one can get in (or out) now unless they break the "+roomDoorMat(r)+" door down — "
  +roomDoorTxt(r)+". 👻 Ghosts and 🕷️🪆 vent hunters still slip through; you and staff have keys.","warn");
 save();return true;}
function doorBreakTick(e,r,dt,speed,isPerson){
 if(!e||!r||!r.locked||roomDoorBroken(r))return false;
 e._doorBreakRoomId=r.id;
 if(e.batForm){
  e.batForm=false;e.floatY=null;e.floor=r.floor;e.y=FLOOR_Y[r.floor];
  floater(e.x,e.y-132,"🧛 transforms back at the locked door!","#ff8fa3");}
 const dx=roomDoorX(r),inside=entityInRoom(e,r);
 const stand=clampToFloor(dx+(e.x>=dx?34:-34),r.floor);
 if(e.floor!==r.floor||Math.abs(e.x-stand)>16){
  moveToward(e,stand,r.floor,dt,speed||110);return true;}
 e.dir=stand<dx?1:-1;e.y=FLOOR_Y[r.floor];e.floatY=null;
 const logFirst=()=>{
  if(timeNow<=(r._doorLogAt||0))return;r._doorLogAt=timeNow+20;
  logMsg("🚪💥 "+entityLabel(e)+" is breaking "+(inside?"OUT of":"INTO")+" Room "+r.num
   +" — hitting the locked "+roomDoorMat(r)+" door ("+roomDoorTxt(r)
   +"), 🛡️ toughness first, then ❤️ HP. No one gets through a sealed door any other way.","warn");};
 if(isPerson){
  if(e._doorRoomId!==r.id){e._doorRoomId=r.id;handAttackReset(e);}
  for(const roll of handAttackTick(e,dt)){
   logFirst();damageRoomDoor(r,roll,entityLabel(e));
   if(!r.locked)break;}}
 else{
  e._doorHitT=(e._doorHitT==null?rnd(.25,.7):e._doorHitT)-dt;
  if(e._doorHitT<=0){e._doorHitT=rnd(.85,1.1);logFirst();
   damageRoomDoor(r,creatureHitDmg(e),entityLabel(e));}}
 return true;}
function roomAliveGuestInside(r){
 return S.guests.some(g=>g.state!=="dead"&&g.state!=="gone"&&entityInRoom(g,r));}
function personDoorTick(g,dt){
 if(!huntStarted()||g.asleep||g.hypnotised||g.vampTurning||g.tourVisitor)return false;
 if(["dead","gone","fainted","wrapped","trapped","core","atdoor","officeWait",
     "officeLeave","escortWait","escorted","checkout","arrive"].includes(g.state))return false;
 const working=g._doorBreakRoomId!=null?roomById(g._doorBreakRoomId):null;
 if(working&&working.locked&&(canBanishType(g.type)
   ||(["flee","fleeCore","seekCore","toBed"].includes(g.state)
    &&(entityInRoom(g,working)||Math.abs(g.x-roomDoorX(working))<180))))
  return doorBreakTick(g,working,dt,140,true);
 const inside=sealedRoomOf(g);
 if(inside&&["flee","fleeCore","seekCore"].includes(g.state))
  return doorBreakTick(g,inside,dt,150,true);
 if(inside&&g.state==="wander"){
  const q=roomRect(inside),tx=clamp(g.tx,q.x+36,q.x+q.w-52);
  if(moveToward(g,tx,inside.floor,dt,62)){g.state="idle";g.wait=rnd(2,5);}
  return true;}
 if(g.state==="wander"){
  const tr=S.rooms.find(r=>r.locked&&r.lockSealed&&r.floor===g.tfloor
   &&g.tx>roomRect(r).x&&g.tx<roomRect(r).x+roomRect(r).w);
  if(tr&&!entityInRoom(g,tr)){g.state="idle";g.wait=rnd(1.5,3.5);
   floater(roomDoorX(tr),FLOOR_Y[tr.floor]-126,"🔒 locked","#ffe9a8");return true;}}
 if(["flee","fleeCore","seekCore"].includes(g.state))return false;
 const own=guestRoom(g);
 if(g.state==="toBed"&&own&&own.locked&&own.lockSealed&&!entityInRoom(g,own))
  return doorBreakTick(g,own,dt,110,true);
 if(!canBanishType(g.type))return false;
 let best=null,bestD=1e9;
 for(const r of S.rooms){
  if(!r.locked||!r.lockSealed||r.floor!==g.floor||entityInRoom(g,r))continue;
  const d=Math.abs(roomDoorX(r)-g.x);
  if(d>640||d>=bestD)continue;
  const monsterInside=[S.altarGuy].concat(S.monsters||[])
   .some(m=>m&&!doorBypass(m)&&(m.disabled||0)<=0&&entityInRoom(m,r));
  const recent=timeNow-(r._camSealAt||-999)<25;
  if((monsterInside&&roomAliveGuestInside(r))||recent){best=r;bestD=d;}}
 if(best)return doorBreakTick(g,best,dt,132,true);
 return false;}
function beginElevatorRounds(){
 if(elevRounds||S.over||S.doorRoundsNight===S.night)return false;
 if(!bedtimeSetupReady())return false;
 const all=guestDoorRooms();
 const occupied=all.filter(roomHasGuestTonight);
 const empty=all.filter(r=>!roomHasGuestTonight(r));
 const chosen=empty.filter(r=>rollD100()<=50);
 chosen.sort((a,b)=>(b.floor-a.floor)||(a.idx-b.idx));
 S.doorRoundsNight=S.night;
 S.doorRoundsChosen=chosen.map(r=>r.id);
 const occTxt=occupied.length
  ?" Occupied guest rooms are excepted and stay unlocked: "
   +occupied.map(r=>"Room "+r.num).join(", ")+".":"";
 if(!chosen.length){
  logMsg("🕴️🔑 Everyone is in bed — just before dark, tonight's RANDOM doors are chosen (🎲 50/50 for each empty guest room) and none of them rolled to close."+occTxt,"warn");
  save();return true;}
 const topFloor=Math.max(maxFloor(),...chosen.map(r=>r.floor));
 elevRounds={night:S.night,x:ELEV_SHAFT.x+29,
  floor:clamp(nearestFloor(elev.y),0,roofFloor()),y:elev.y,dir:1,walkPh:0,
  _mv:timeNow,queue:chosen.map(r=>r.id),targetId:null,state:"walk",lockT:0,
  speed:620,locked:0,broken:0,skipped:0,total:chosen.length,
  topFloor:topFloor,returnStage:null};
 let cx=ELEV_SHAFT.x+29,cf=topFloor,dist=Math.abs(topFloor-elevRounds.floor)*420;
 for(const r of chosen){
  dist+=Math.abs(roomDoorX(r)-cx)+Math.abs(r.floor-cf)*420;
  cx=roomDoorX(r);cf=r.floor;}
 dist+=Math.abs(cx-(ELEV_SHAFT.x+29))+Math.abs(topFloor-cf)*420;
 elevRounds.speed=clamp(dist/16,460,1500);
 logMsg("🕴️🔑🚪 Everyone is in bed — just before dark, tonight's RANDOM doors are chosen (🎲 50/50 for each empty guest room): "
  +chosen.map(r=>"Room "+r.num).join(", ")+" will close."+occTxt
  +" The Elevator Slenderman steps out with the master key and goes from the TOP floor to the BOTTOM, then back to the TOP, floor by floor, locking those doors himself. No one gets in or out of a locked room tonight unless they break the door down — 👻 ghosts and 🕷️🪆 vent hunters still slip through, and you/staff have keys.","warn");
 beep(196,.4,"triangle",.04);save();return true;}
function roundsWalk(R,tx,dt){
 const dx=tx-R.x;R.dir=dx>=0?1:-1;
 R.x+=R.dir*Math.min(Math.abs(dx),R.speed*dt);
 R.y=FLOOR_Y[R.floor];R.walkPh+=dt*R.speed/26;R._mv=timeNow;}
function roundsShaft(R,tfloor,dt){
 if(Math.abs(R.x-(ELEV_SHAFT.x+29))>12&&Math.abs(R.y-FLOOR_Y[R.floor])<4){
  roundsWalk(R,ELEV_SHAFT.x+29,dt);return false;}
 R.x=ELEV_SHAFT.x+29;
 const ty=FLOOR_Y[tfloor],dy=ty-R.y;
 if(Math.abs(dy)>6){
  R.y+=Math.sign(dy)*Math.min(Math.abs(dy),R.speed*.85*dt);
  R.walkPh+=dt*9;R._mv=timeNow;R.dir=1;return false;}
 R.floor=tfloor;R.y=ty;return true;}
function updateElevatorRounds(dt){
 if(!elevRounds){beginElevatorRounds();return;}
 const R=elevRounds;
 if(S.over){elevRounds=null;return;}
 if(R.state==="walk"&&R.targetId==null){
  R.queue=R.queue.filter(id=>{const r=roomById(id);
   return r&&r.repaired&&ROOM_KINDS[r.kind]&&ROOM_KINDS[r.kind].bookable;});
  if(!R.queue.length){R.state="return";R.returnStage="top";}
  else R.targetId=R.queue.shift();}
 if(R.state==="return"){
  if(R.returnStage==="top"){
   if(R.floor!==R.topFloor){roundsShaft(R,R.topFloor,dt);return;}
   R.returnStage="cab";}
  const cabFloor=clamp(nearestFloor(elev.y),0,roofFloor());
  if(R.floor!==cabFloor){roundsShaft(R,cabFloor,dt);return;}
  if(Math.abs(R.x-(ELEV_SHAFT.x+29))>10){roundsWalk(R,ELEV_SHAFT.x+29,dt);return;}
  elevRounds=null;
  logMsg("🕴️🔑 The Elevator Slenderman went top → bottom → back to the top and is back in his elevator — "+R.locked
   +" random door(s) closed and locked for the hunt"
   +(R.skipped?" · "+R.skipped+" skipped because a guest was in there":"")
   +(R.broken?" · "+R.broken+" door(s) were already broken down and could not lock":"")+".","good");
  beep(330,.3,"triangle",.035);save();return;}
 const r=roomById(R.targetId);
 if(!r){R.targetId=null;R.state="walk";return;}
 if(R.state==="lock"){
  R.lockT-=dt;R.dir=-1;
  if(R.lockT<=0){
   if(roomHasGuestTonight(r)){R.skipped++;
    floater(roomDoorX(r),FLOOR_Y[r.floor]-128,"🕴️ guest in there — door left unlocked","#ffe9a8");}
   else if(roomDoorBroken(r))R.broken++;
   else{sealRoomDoor(r,"elevator");R.locked++;}
   R.targetId=null;R.state="walk";}
  return;}
 if(R.floor!==r.floor){roundsShaft(R,r.floor,dt);return;}
 const stand=roomDoorX(r)+34;
 if(Math.abs(R.x-stand)>12){roundsWalk(R,stand,dt);return;}
 R.x=stand;R.dir=-1;R.state="lock";R.lockT=.42;}
function drawElevatorRounds(){
 const R=elevRounds;if(!R)return;
 if(R.x<drawVisLeft-100||R.x>drawVisRight+100)return;
 drawTallFigure(R,{y:R.y,scale:.94,elevator:true,hold:R.state==="lock"});
 if(R.state==="lock"){
  ctx.font="17px system-ui";ctx.textAlign="center";
  ctx.fillText("🔑",R.x-38,R.y-72);ctx.textAlign="left";
  glow(R.x-22,R.y-76,30,"rgba(255,200,87,.9)",.55);}}
function balanceOnScare(g,gain){
 if(!(gain>0))return;
 const b=ensureBalance();
 if(S.phase==="night"){b.fearTonight=(b.fearTonight||0)+gain;
  if(b.contract)balanceContractProgress(gain,0);}
 if(gain>=6&&(g.fear||0)>=65)guestLockDoor(g);}
function balanceOnKill(g,monster){
 const b=ensureBalance();b.killsTonight=(b.killsTonight||0)+1;
 const bal=balanceNow(true);
 let ev=6+(bal.state==="overhunted"?4:0)+((g.type==="streamer"||g.type==="police"||g.type==="security")?6:0)
  +((g.scareHits||0)>=4?3:0);
 evidenceAdd(ev,g.name+" will be missed");
 b.word=clamp(b.word-1.5,0,100);
 if(monster){monster.stamina=clamp((monster.stamina==null?100:monster.stamina)-18,0,100);
  if(monster.hunger!=null)monster.hunger=clamp(monster.hunger-35,0,100);
  if(bal.state==="overhunted"&&monster.cd!=null)monster.cd+=7;}
 if(b.contract)balanceContractProgress(0,1);}
function balanceContractProgress(fear,kills){
 const b=ensureBalance(),c=b.contract;if(!c)return;
 c.gotFear=(c.gotFear||0)+fear;c.gotKills=(c.gotKills||0)+kills;
 if(c.gotFear>=c.needFear||c.gotKills>=c.needKills){
  b.contract=null;S.souls+=1;S.ess+=60;
  logMsg("🌑📜 Darknet contract done — hungry monsters fed. Vex pays one soul in a jar + 60 essence.","good");
  if(typeof bmSay==="function")bmSay("👹 Vex","Contract done, manager. One soul, jarred. The monsters stop unionising for now.");
  beep(784,.3,"triangle",.05);}}
function balanceContractOffer(){
 const b=ensureBalance(),bal=balanceNow();
 const mons=balanceMonsters();
 const avgHunger=mons.length?mons.reduce((a,m)=>a+(m.hunger||0),0)/mons.length:0;
 return{bal:bal,avgHunger:avgHunger,open:!b.contract&&(bal.state==="underfed"||avgHunger>=55)};}
function acceptBalanceContract(){
 const b=ensureBalance(),offer=balanceContractOffer();
 if(b.contract||!offer.open)return false;
 b.contract={night:S.night,needFear:120,needKills:1,gotFear:0,gotKills:0};
 logMsg("🌑📜 Darknet contract signed: tonight make 120 fear or take 1 guest — Vex pays a soul jar + 60 essence.","good");
 if(typeof bmSay==="function")bmSay("👹 Vex","Feed them, manager. Fear or a body. I pay in souls.");
 beep(587,.25,"triangle",.05);save();return true;}
function balanceContractHtml(){
 const b=ensureBalance(),offer=balanceContractOffer(),c=b.contract;
 const body=c
  ?"<p>📜 <b>Contract running tonight:</b> fear <b>"+Math.round(c.gotFear||0)+"/"+c.needFear+"</b> or guests taken <b>"+(c.gotKills||0)+"/"+c.needKills+"</b>. Finish it before dawn for <b>✨ 1 soul in a jar + 60 essence</b>.</p>"
  :offer.open
  ?"<p>🍽️ Your monsters are <b>"+offer.bal.label.toLowerCase()+"</b> (average hunger "+Math.round(offer.avgHunger)+"/100) and the soul-jar economy is stalling. Vex offers a hungry-monster contract: tonight make <b>120 fear</b> or take <b>1 guest</b> for <b>✨ 1 soul in a jar + 60 essence</b>.</p>"
  :"<p>⚖️ Balance is <b>"+offer.bal.label+"</b> — no hungry-monster contract tonight. Contracts appear when monsters are underfed or starving, so the Darknet economy never fully stalls.</p>";
 return '<h3 class="secTitle">📜 Hungry-monster contracts</h3><div class="grid"><div class="card"><h3>🌑📜 Vex\'s contract</h3>'+body+
  (c?"":'<div class="row"><button type="button" class="gold" data-balance-contract="1" '+(offer.open?"":"disabled")+'>📜 Sign tonight\'s contract'+(offer.open?"":" — monsters are not hungry enough")+"</button></div>")+
  "</div></div>";}
function balanceSeasonRequest(req){
 const b=ensureBalance(),bal=balanceNow();
 if(b.repeat.length&&b.word>=35&&chanceD100(22)){
  const r=b.repeat.splice(Math.floor((rollD100()-1)/100*b.repeat.length),1)[0];
  req.name=r.name;req.type=r.type;req.visits=r.visits||1;
  req.toughBonus=Math.min(.3,.08*req.visits);
  if(typeof r.loyalty==="number")req.loyalty=clamp(r.loyalty+6,0,100);
  req.talentPts=clamp((req.talentPts||35)+req.visits*7,1,100);
  req.traits=[pick(["brave","skeptic","tough"]),pick(["curious","believer","fastRunner"])];
  req.fee=Math.round(req.fee*1.1);
  return req;}
 if(bal.state==="overhunted"&&chanceD100(45)){
  req.traits=[pick(["skeptic","brave","tough"]),req.traits&&req.traits[1]?req.traits[1]:"curious"];
  req.toughBonus=Math.max(req.toughBonus||0,.06);}
 return req;}
function balanceRememberGuest(g){
 const b=ensureBalance(),loy=loyaltyOf(g);
 if(loy>=40){
  b.loyalTown=b.loyalTown.filter(r=>r.name!==g.name);
  b.loyalTown.unshift({name:g.name,type:g.type,loyalty:Math.round(loy),night:S.night});
  b.loyalTown=b.loyalTown.slice(0,20);}
 if(g.type==="police"||g.type==="security"||g.type==="kid")return;
 if((g.fear||0)>=65||happyOf(g)<30)return;
 b.repeat=b.repeat.filter(r=>r.name!==g.name);
 b.repeat.unshift({name:g.name,type:g.type,visits:(g.visits||0)+1,loyalty:Math.round(loy)});
 b.repeat=b.repeat.slice(0,12);}
function balanceNightStart(){
 const b=ensureBalance();b.killsTonight=0;b.fearTonight=0;
 (S.guests||[]).forEach(g=>{g.scareHits=0;});
 (S.rooms||[]).forEach(r=>{r.scareHits=0;});
 const bal=balanceNow(true);
 logMsg(bal.icon+" Balance tonight: "+bal.label+" — monster power "+bal.power.toFixed(1)+" vs "+bal.rooms+" occupied room(s). "+(bal.state==="balanced"?"Neither side wins. Perfect.":bal.state==="underfed"?"Guests outnumber the hunger.":"Monsters outnumber the guests."),bal.state==="balanced"?"good":"warn");
 if(b.raidPending){b.raidPending=false;b.raidCount=(b.raidCount||0)+1;
  const fine=Math.min(S.cash,140);S.cash-=fine;
  S.heat=clamp(S.heat-22,0,100);b.evidence=Math.round(b.evidence/2);b.word=clamp(b.word-6,0,100);
  [...new Set(balanceMonsters().map(m=>m.type))].forEach(k=>leakAdd(k,6,"the police raid searched the motel"));
  for(let i=0;i<2;i++){const cop=spawnGuest("police",null,{undercover:teamFull("official")&&!teamFull("undercover")});cop.noSleep=true;cop.feeDue=0;}
  logMsg("🚔 RAID! Police searched the motel, took "+fmt$(fine)+" in fines and two officers are waiting at the OFFICE to patrol — tap them to let them into the building (or turn them away and the next one sneaks in undercover). Evidence halved, word-of-mouth bruised.","warn");
  beep(196,.5,"sawtooth",.06);return;}
 if(unionActive()){
  logMsg("✊👹 The monsters unionised — tonight is a go-slow: longer breaks, slower scares. Feed them or sign a Darknet contract.","warn");
  const m0=balanceMonsters()[0];
  if(m0)floater(m0.x,(typeof m0.y==="number"?m0.y:508)-130,"💬 union break!","#ffd97a");}
 const hasType=t=>(S.guests||[]).some(g=>g.type===t&&g.state!=="dead"&&g.state!=="gone");
 if(wantedNow()>=80){
  const amt=(wantedNow()>=95?8:4)*(1-motelLoyalty()/200);
  presentMonsterTypes().forEach(k=>leakAdd(k,amt,"the teams investigating the motel at Wanted "+wantedNow()));}
 if(!hasType("security")&&(b.evidence>=55||(bal.state==="overhunted"&&S.heat>=45))&&chanceD100(65)
   &&!(teamFull("official")&&teamFull("undercover"))){
  const insp=spawnGuest("security");insp.noSleep=true;insp.feeDue=0;insp.inspector=true;
  if(!insp.undercover){insp.name="Inspector "+insp.name;
   logMsg("🕵️ An inspector has come to the OFFICE — too much evidence ("+Math.round(b.evidence)+"/100). They wait there until you let them into the building; once in, security patrols and banishes creatures it sees working.","warn");}}
 else if(!hasType("streamer")&&bal.state==="overhunted"&&b.word>35&&chanceD100(50)&&canArriveType("streamer")){
  const inf=spawnGuest("streamer");inf.influencer=true;inf.talentPts=88;inf.feeDue=90;inf.nightsLeft=1;
  if(!inf.traits||!inf.traits.includes("brave"))inf.traits=["brave","curious"];
  logMsg("📱 An influencer checked in to film the infamous motel. Happy-scared = great word-of-mouth. Dead = evidence everywhere.","warn");}}
function balanceDawnStats(){
 const alive=(S.guests||[]).filter(g=>g.state!=="dead"&&g.state!=="gone"&&!g.tourVisitor);
 return{alive:alive.length,
  sweet:alive.filter(g=>fearSweetSpot(g)).length,
  terrified:alive.filter(g=>(g.fear||0)>=65).length,
  avgHappy:alive.length?alive.reduce((a,g)=>a+happyOf(g),0)/alive.length:35};}
function balanceDawn(st){
 const b=ensureBalance(),bal=balanceNow(true);
 const kills=b.killsTonight||0;
 let delta=st.sweet*1.4+(st.avgHappy-45)*.06-st.terrified*2-kills*4-b.evidence*.07
  +(bal.state==="overhunted"?-6:bal.state==="underfed"?2:1.5);
 delta=clamp(delta,-14,10);b.word=clamp(b.word+delta,0,100);b.reviews=(b.reviews||0)+1;
 const quote=delta>=4?"“Scared silly, slept like a baby. Five stars!”"
  :delta>=0?"“Spooky, weird, would come back.”"
  :delta>=-6?"“Something followed me to the bathroom. One star.”"
  :"“People go missing here. DO NOT BOOK.”";
 logMsg("🛎️ StayBooker review: "+quote+" Word-of-mouth "+Math.round(b.word)+"/100 ("+(delta>=0?"+":"")+delta.toFixed(1)+").",delta>=0?"good":"warn");
 const upkeep=Math.round(bal.power*4);
 if(upkeep>0){
  if(S.cash>=upkeep){S.cash-=upkeep;
   logMsg("👹💵 Monster upkeep "+fmt$(upkeep)+" paid at dawn (power "+bal.power.toFixed(1)+"). Guests fund the monsters.","warn");}
  else{balanceMonsters().forEach(m=>{if(m.hunger!=null)m.hunger=clamp(m.hunger+15,0,100);});
   logMsg("👹💵 Upkeep unpaid ("+fmt$(upkeep)+" needed) — every monster goes hungrier. Book more guests.","warn");}}
 {const vouch=clamp(loyaltyPower()/4,0,25);
  if(vouch>=1&&S.heat>0){const cut=Math.min(S.heat,vouch);S.heat=clamp(S.heat-cut,0,100);
   logMsg("💛 Loyalty: your loyal people vouched for the motel in town — 🚔 Wanted down "+cut.toFixed(1)+" to "+Math.round(S.heat)+"/100. Enough Loyalty can bring Wanted down by the full 100, right back to 0.","good");}}
 b.loyalTown.forEach(r=>{r.loyalty-=2;});
 b.loyalTown=b.loyalTown.filter(r=>r.loyalty>=20);
 if(b.evidence>0){addHeat(b.evidence*.1,"yesterday's evidence reached the police");
  b.evidence=Math.round(b.evidence*.55);}
 if(b.contract){logMsg("🌑📜 The Darknet contract expired at dawn — Vex keeps the soul jar. The monsters keep the hunger.","warn");b.contract=null;}
 if(bal.state==="underfed"){b.underNights++;b.overNights=0;}
 else if(bal.state==="overhunted"){b.overNights++;b.underNights=0;}
 else{b.underNights=0;b.overNights=0;}
 if(b.underNights>=2&&b.unionNight!==S.night+1){
  b.unionNight=S.night+1;b.unionCount=(b.unionCount||0)+1;
  logMsg("✊👹 Starved monsters unionise tomorrow night — go-slow unless they get fed. Face Off is full of demands.","warn");}
 if(b.underNights>=3){
  const mons=balanceMonsters().slice().sort((a,c)=>(c.hunger||0)-(a.hunger||0));
  if(mons.length>=2){const a=mons[0],c=mons[1];
   a.hunger=clamp((a.hunger||0)-25,0,100);c.hunger=clamp((c.hunger||0)+15,0,100);
   a.stamina=clamp((a.stamina==null?100:a.stamina)-30,0,100);
   c.stamina=clamp((c.stamina==null?100:c.stamina)-30,0,100);
   if(typeof spawnMess==="function")spawnMess(a.x,a.floor,"broken",1);
   logMsg("👹🍽️ Starving monsters tried to eat each other at dawn. Nobody died, furniture did. Feed them tonight.","warn");}}
 if((b.word<18&&S.heat>=50)||(b.overNights>=3&&b.evidence>=60)){
  if(!b.raidPending)logMsg("🚔 Word is terrible and evidence is piling up — a police raid is coming tonight.","warn");
  b.raidPending=true;}
 balanceCache={at:-9,val:null};}
let balTickAcc=0,balStateSeen=null,balInfightCd=0;
function balanceTick(dt){
 if(S.over)return;
 const night=S.phase==="night";
 for(let mi=-1;mi<S.monsters.length;mi++){const m=mi<0?S.altarGuy:S.monsters[mi];
  if(!m)continue;
  if(m.stamina==null)m.stamina=100;
  const resting=(m.cd||0)>0||(m.disabled||0)>0||!night;
  m.stamina=clamp(m.stamina+dt*(resting?4.5:.7),0,100);}
 const mons=balTickAcc+dt>=1?balanceMonsters():null;
 balTickAcc+=dt;balInfightCd=Math.max(0,balInfightCd-dt);
 if(balTickAcc<1||!mons)return;
 const step=balTickAcc;balTickAcc=0;
 const bal=balanceNow();
 if(balStateSeen&&balStateSeen!==bal.state&&!S.timeHold){
  logMsg(bal.icon+" Balance shifted: "+bal.label+" — monster power "+bal.power.toFixed(1)+" vs "+bal.rooms+" occupied room(s). "+bal.advice,bal.state==="balanced"?"good":"warn");}
 balStateSeen=bal.state;
 if(night&&!S.timeHold)for(const m of mons){
  if((m.disabled||0)>0)continue;
  const near=(S.guests||[]).some(g=>canBanishType(g.type)&&g.state!=="dead"&&g.state!=="gone"
   &&!g.asleep&&g.floor===m.floor&&Math.abs(g.x-m.x)<200&&specBonus(g,m.type)>=12);
  if(near){m.stamina=clamp((m.stamina==null?100:m.stamina)-step*2.5,0,100);
   m.scareCd=Math.max(m.scareCd||0,(m.scareCd||0)+step*.15);}}
 if(night&&bal.state==="overhunted"&&!S.timeHold){
  for(const m of mons){
   const owned=typeof creatureOwnedTarget==="function"?creatureOwnedTarget(m):null;
   if(!owned&&(m.cd||0)<=0&&(m.disabled||0)<=0)m.boredom=(m.boredom||0)+step;
   else m.boredom=Math.max(0,(m.boredom||0)-step*2);
   if((m.boredom||0)>=26&&balInfightCd<=0){
    const other=mons.find(o=>o!==m&&o.floor===m.floor&&Math.abs(o.x-m.x)<420);
    m.boredom=0;
    if(other){balInfightCd=45;other.boredom=0;
     [m,other].forEach(x=>{x.stamina=clamp((x.stamina==null?100:x.stamina)-35,0,100);
      x.scareCd=Math.max(x.scareCd||0,6);});
     if(typeof spawnMess==="function")spawnMess(m.x,m.floor,"broken",1);
     floater(m.x,(typeof m.y==="number"?m.y:508)-130,"💬 that's MY guest!","#ff8fa3");
     logMsg("👹💢 Bored monsters started a slap-fight over too few guests — both tired, furniture broken. Territory matters: about one hunter per wing.","warn");
     beep(150,.3,"sawtooth",.04);}
    break;}}}
 else for(const m of mons)m.boredom=Math.max(0,(m.boredom||0)-step);}
function balanceWing(e){return e.floor+":"+(e.x<1230?"L":e.x>1420?"R":"M");}
function balanceTerritoryAdj(m,g){
 let adj=0;const wing=balanceWing(g);
 if(!m._balWings||timeNow-m._balWings.at>.5){
  const wings=[];
  for(const o of balanceMonsters()){
   if(o===m||o.targetGuestId==null)continue;
   const owned=(S.guests||[]).find(x=>x.id===o.targetGuestId);
   if(owned)wings.push(balanceWing(owned));}
  m._balWings={at:timeNow,wings:wings};}
 if(m._balWings.wings.includes(wing))adj-=150;
 const home=typeof monsterHomeRoom==="function"?monsterHomeRoom(m):null;
 if(home&&g.floor===home.floor)adj+=35;
 return adj;}
function balanceChartRows(){
 const bal=balanceNow(),b=ensureBalance();
 return pcChartRow("⚖️ Monsters ⇄ guests",bal.icon+" "+bal.label,pcBarViz(clamp(bal.ratio/2.2*100,0,100),bal.state==="balanced"?"#3ee6c4":bal.state==="underfed"?"#ffc857":"#ff5470"))
  +pcChartRow("👹 Monster power",bal.power.toFixed(1)+" vs "+bal.ideal.toFixed(1)+" ideal",pcNoViz())
  +pcChartRow("🛏️ Occupied rooms",bal.rooms+" room(s) · "+bal.guests+" guest(s)",pcNoViz())
  +pcChartRow("🛎️ Word-of-mouth",Math.round(b.word)+"/100",pcBarViz(b.word,"#8fd8ff"))
  +pcChartRow("🧾 Evidence",Math.round(b.evidence)+"/100",pcBarViz(b.evidence,"#ff8a3d"))
  +pcChartRow("🚔 Wanted",wantedNow()+"/100 · "+wantedTier().label,pcBarViz(wantedNow(),"#ff3b47"))
  +pcChartRow("💛 Loyalty",Math.round(motelLoyalty())+"/100 · power "+Math.round(loyaltyPower()),pcBarViz(motelLoyalty(),"#ffd166"))
  +pcChartRow("⚖️ Teams staying",teamMixTxt(),pcNoViz())
  +pcChartRow("📢 Knowledge of motel",knowledgePct()+"%"+(knowledgeComplete()?" · FULLY KNOWN":""),pcBarViz(knowledgePct(),"#ff8fab"))
  +pcChartRow("❤️ Your Health",Math.ceil(playerHealth())+"/"+Math.ceil(playerHealthMax())+" (half the base)",pcBarViz(playerHealthMax()?playerHealth()/playerHealthMax()*100:0,"#ff7080"))
  +pcChartRow("🛡️ Your Toughness",Math.ceil(ensurePlayerTough())+"/"+toughnessMax()+" (your Health −5%)",pcBarViz(toughnessMax()?ensurePlayerTough()/toughnessMax()*100:0,"#8fd8ff"));}
function balanceCardHtml(){
 const bal=balanceNow(),b=ensureBalance();
 return '<div class="card"><h3>'+bal.icon+" Monsters ⇄ guests — "+bal.label+'</h3><p>'+bal.advice+
  "<br>👹 Monster power <b>"+bal.power.toFixed(1)+"</b> (ideal about <b>"+bal.ideal.toFixed(1)+"</b> for <b>"+bal.rooms+" occupied room(s)</b> — roughly one monster per 3–4 rooms, weighted by power and guest toughness)."+
  "<br>🛎️ Word-of-mouth <b>"+Math.round(b.word)+"/100</b> — bookings, fees, ad prices and your ★ rating follow it. 🧾 Evidence <b>"+Math.round(b.evidence)+"/100</b> — repeat scares and kills pile it up; inspectors and raids follow."+
  (b.repeat.length?"<br>🔁 <b>"+b.repeat.length+" happy survivor(s)</b> may return tougher (braver, more sceptical — still Lv1, 15 HP).":"")+
  "</p></div>";}
function defaultState(){return{
 v:1,difficulty:"normal",night:1,seasonOffset:0,globalPicks:{},radioOn:false,radioBroadcast:false,phoneUploads:[],phase:"build",cash:500,ess:70 /* Corey: new-game start cash EXACTLY buys 1 guest room ($120 fix) + 1 kitchen ($120 fix + $260 kitchen = $380) = $500, $0 left. Existing saves keep their own cash (load overrides this). */,souls:0,fearGathered:0,heat:0,coreHP:100,coreMax:100,bedDoorMat:"wood",bedDoorHp:null,bedDoorTough:null,metalDoors:null,goldDoors:null,woodDoor10:true,doorLadder:true,  guestHp15:true,
 kills:0,fled:0,survived:0,leaked:{altar:0,banshee:0,doll:0,brute:0,vampire:0,crawler:0},nightsDone:0,score:0,xp:0,level:1,unlocksApplied:[],worshipGranted:true,diningUnlocked:false,levelFloorsClaimed:[],lootStorage:{},blackMarket:{day:1,stock:{},trades:0,talk:0,chat:[]},
 altarGuy:{type:"altar",lvl:1,mode:"roam",orderRoomId:null,scareCd:0,cd:0,disabled:0,homeRoomId:8,x:588,y:318,floor:1,tx:588,tfloor:1,dir:-1,walkPh:0,phase:0,state:"haunt",hauntWp:0,hauntWait:0},
 rooms:Array.from({length:16},(_,i)=>({id:i,floor:i<8?2:1,idx:i%8,num:(i<8?301:201)+(i%8),repaired:i<=3||i===8||i===9,haunt:0,kind:i===8?"worship":"guest",trap:null,trapCd:0,trapReady:false,lvl:1,decor:[],locked:false,lockSealed:null,lockT:0,lockCd:0,coldT:0,flickerT:0,cameraLvl:0,cameraOn:true,cameraDisabledT:0}))
  .concat([0,1].map(i=>({id:16+i,floor:0,idx:i,num:101+i,repaired:false /* Corey: the 2 spare FRONT room spaces (101+102, ground/front floor beside the dining hall, in front below the kitchen floors) — boarded and ready to put 2 more rooms in */,haunt:0,kind:"guest",trap:null,trapCd:0,lvl:1,decor:[],locked:false,lockT:0,lockCd:0,coldT:0,flickerT:0,cameraLvl:0,cameraOn:true,cameraDisabledT:0}))),
 tower:{layout:31,golemCycle:-1,golemHeldId:null,backElevUnlocked:false},fireEscapeCol:-2,
 build:{wallpaper:0,pipes:0,door:0,decoy:0,sound:0,jammer:0,listening:0,neon:0},
 monsters:[],
 guests:[],log:[],spirit:{x:920,y:508,tx:920,ty:508,floor:0,tfloor:0,form:"clerk",dir:1,walkPh:0,castT:0,shiftT:0,riding:false,elevWait:false,elevDest:0,stairT:null,moving:false,sleeping:false,sleepPending:false,carryBodyId:null,carryPendingId:null,carryPendingDest:null,carryDest:null,autoBodyRoute:null,ritualBodyId:null,ritualT:0,ritualQueue:[],ritualAllPending:false,ritualAtCircle:true,officeResting:false,officeRestPending:false,knifeTargetId:null,knifeT:0},unlockedForms:["clerk"],creatureRules:1,layoutV2:3,officeSquareV1:1,officeComputer45V1:1,officeComputerLeftV1:1,officeComputerBackV1:1,officeTable180V1:1,officeTableWallV1:1,officeTableFaceV1:1,officeTableMirrorV1:1,officeComputerFlushV1:1,officeGridPlanV1:1,officeTableAcuteV1:1,officeTableLShapeV1:1,straightGridV1:1,officeRoomsV1:1,playerDynamicsV1:1,officePutBackV1:1,basement:{morgueLvl:0,tableLvl:0},basementBlocks:null,basementUnlocked:null,basementSpacesBought:0,fridge:{blood:0,flesh:0},
 balance:defaultBalance(),itemPos:{main:{radioTable:{dx:-86.4,dy:-36},officeDesk:{dx:-86.4,dy:-36},radioTower:{dx:-86.4,dy:-64.8},radioLaptop:{dx:-104.4,dy:-51.8,lon:90},radioMic:{dx:-116.4,dy:-60.8},radioSoundboard:{dx:-23.4,dy:18},radioChair:{dx:-86.4,dy:-36},officeComputer:{dx:-72,dy:-36,lon:270},officePhone:{dx:-98.4,dy:-16},guestLedger:{dx:-78.4,dy:-12},receptionBell:{dx:-148.4,dy:-34},radioSign:{dx:-84,dy:-2.8},officeSign:{dx:-84.4,dy:-2.8},keysBoard:{dx:0,dy:0},filingCabinet:{dx:0,dy:0},officeTv:{dx:0,dy:0},ticketBooth:{dx:0,dy:-43.2,lon:90},waitingSign:{dx:0,dy:0},officePicture0:{dx:0,dy:0},officePicture1:{dx:0,dy:0},mainLamp0:{dx:0,dy:0},mainLamp1:{dx:0,dy:0},mainLamp2:{dx:0,dy:0},officeRug:{dx:0,dy:0},jayLuggage:{dx:0,dy:0},jayCleaningCart:{dx:0,dy:0},jayCctv:{dx:0,dy:0}}},healXpBank:0,pocket:{},marketHist:[],  nightT:0,nightLen:320,trapSetupNight:null,doorRoundsNight:null,doorRoundsChosen:null,spawnQueue:0,spawnT:0,heatFlags:{},sel:null,tab:"office",over:false,
 clock:6,dayLen:640,timeHold:"dawn",  lightsOn:true,  tourT:14,tourFamilyNight:null,blood:0,townVampires:[],townSeq:1,stream:{viewers:0,peak:0,donations:0,essence:0,cashBank:0,essBank:0,noticed:0,captures:[],captureSeq:1,ghostPosted:0,ghostCash:0,ghostEss:0,ghostFollowers:0,ghostVideos:0,ghostVideoCash:0,ghostVideoEss:0},requests:[],bookings:[],arrivalQueue:[],bookingT:14,reqSeq:1,storage:[],storageSeq:1,mess:[],messSeq:1,doorWebs:[],doorWebSeq:1,jobs:{cleaner:0,tickets:0,shop:0,octopus:0,radio:0,radioMonster:0},securityStaff:[],groceries:12,  staffTalents:{cook:45,cleaner:35,tickets:35,shop:35,octopus:40,frontLady:50,butler:55,servant:60,manager:40}
};}
let S=defaultState();
