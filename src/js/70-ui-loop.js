/* 🏨 picture dock: Check In / Rooms / Decor / Build / Stats / Tasks,
   all wired to the game's real systems — no fake buttons */
(function(){
 const firstRoom=tab=>{const r=selectedRoom()
   ||S.rooms.find(x=>x.repaired&&ROOM_KINDS[x.kind]&&ROOM_KINDS[x.kind].bookable)
   ||S.rooms.find(x=>x.repaired)||S.rooms[0];
  if(r)openRoomOptions(r.id,tab,tab==="buildMenu"?"modify":"fix");};
 const guard=fn=>()=>{if(bootMode==="startup"||!$("gameMenu").hidden)return;fn();};
 const on=(id,fn)=>{const b=$(id);if(b)b.onclick=guard(fn);};
 on("picCheckIn",()=>openComputer({site:"booking"}));
 on("picRooms",()=>firstRoom("panel"));
 on("picDecor",()=>firstRoom("decor"));
 on("picBuild",()=>firstRoom("buildMenu"));
 on("picStats",()=>{if(pcOpen)closeComputer();menuOrigin="game";
   renderSettings();renderGameInfo();openMenu("gameinfo");});
 on("picTasks",()=>openComputer({site:"customers"}));
})();
$("btnTicker").onclick=()=>{if(bootMode==="startup"||!$("gameMenu").hidden)return;
 if(pcOpen)closeComputer();menuOrigin="game";renderSettings();renderGameInfo();openMenu("gameinfo");};
$("btnOverlay").onclick=cycleOniOverlay;
$("timeHoldBtn").onclick=releaseTimeHold;
$("btnSpeed").onclick=()=>{SETTINGS.speed=SETTINGS.speed===1?2:SETTINGS.speed===2?3:1;persistSettings();applySettings();};
$("gmPauseSound").onclick=()=>{SETTINGS.sound=!SETTINGS.sound;persistSettings();audioUnlocked=true;applySettings();if(soundOn)beep(440,.15,"sine",.05);};
$("gmPauseHow").onclick=()=>openSettings("pause",true);
let last=performance.now(),uiT=0,lastDrawAt=0,hiddenScanAcc=0,streamAcc=0,lastWorkAt=0,nextDrawAt=0;
let loopToken=0,lastFrameAt=performance.now(),frameCount=0,freezeRecoveries=0;
const elOverlay=$("overlay"),elGameMenu=$("gameMenu"),elPcBoot=$("pcBoot");
let loopErrN=0,loopErrAt=0,loopRecoveredAt=0;
function loopGuard(where,e){
 const nowMs=performance.now();
 if(nowMs-loopErrAt>10000){loopErrAt=nowMs;loopErrN=0;}
 loopErrN++;
 try{console.warn("Hell Motel frame skipped ("+where+"):",e&&e.message||e);}catch(_){}
 if(loopErrN>=6&&nowMs-loopRecoveredAt>15000){loopRecoveredAt=nowMs;loopErrN=0;
  try{deepFabricClean(false);}catch(_){}}}
function loop(now){
 const tok=loopToken;
 requestAnimationFrame(t=>{if(tok===loopToken)loop(t);});
 const gapMs=now-lastFrameAt;lastFrameAt=now;frameCount++;
 if(gapMs>350&&enteredGame&&document.visibilityState==="visible"){
  fx=[];floaters=[];shake=0;freezeSticky=true;perfStep(2);perfEma=Math.max(perfEma,34);perfLiteUntil=now+30000;
  try{sceneCache.at=0;}catch(e){}}
 if(!isFinite(camX)||!isFinite(camY)||!isFinite(camZoom)||camZoom<=0){
  camX=camTarget=20;camY=camYTarget=108;camZoom=camZoomTarget=1;   }
 if((perfLite>=2||perfEma>20)&&now-lastWorkAt<14.5)return;
 lastWorkAt=now;
 const frameMs=now-last;
 if(frameMs>3&&frameMs<120)fpsEma=fpsEma*.94+(1000/frameMs)*.06;
 let dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 const covered=!elPcBoot.hidden;
 const liveCamsOpen=covered&&pcOpen&&pcBooted&&pcSite==="cameras"&&bootMode==="office";
 const playing=(!paused||(liveCamsOpen&&!pcBootWasPaused))&&elOverlay.hidden&&elGameMenu.hidden&&(!covered||liveCamsOpen);
 hybridPerfCheck(now,playing&&document.visibilityState==="visible");
 let workMs=0;const workT0=performance.now();
 if(playing){try{if(!covered)keyMove(dt);
  let remain=dt*effectiveSpeed(),steps=0;
  while(remain>0&&steps<4){const step=Math.min(remain,.05);tick(step);remain-=step;steps++;
   if(steps>=1&&performance.now()-workT0>8)break;
   if(!restingFF()&&remain>dt*speed)remain=dt*speed;}
  }catch(e){loopGuard("tick",e);}
  workMs=performance.now()-workT0;}
 else perfWarmUntil=now+1500;
 if(!playing){const k=Math.min(1,dt*4);
  camX+=(camTarget-camX)*k;camY+=(camYTarget-camY)*k;
  camZoom+=(camZoomTarget-camZoom)*Math.min(1,dt*7);
  if(Math.abs(camTarget-camX)<.05)camX=camTarget;
  if(Math.abs(camYTarget-camY)<.05)camY=camYTarget;
  if(Math.abs(camZoomTarget-camZoom)<.0005)camZoom=camZoomTarget;}
 const camMoving=Math.abs(camTarget-camX)>.5||Math.abs(camYTarget-camY)>.5||
   Math.abs(camZoomTarget-camZoom)>.002||!!dragging;
 const wantDraw=(playing||camMoving||now-lastDrawAt>300)&&now>=nextDrawAt;
 const tickOverran=playing&&workMs>26&&now-lastDrawAt<=120;
 if(tickOverran)perfSample(workMs,frameMs,now);
 if(!covered&&wantDraw&&!tickOverran){
  const drawT0=performance.now();
  try{draw();}catch(e){loopGuard("draw",e);}
  lastDrawAt=now;lastDrawDurMs=performance.now()-drawT0;
  drawEmaMs=drawEmaMs?drawEmaMs*.8+lastDrawDurMs*.2:lastDrawDurMs;
  nextDrawAt=drawEmaMs>22?now+33:0;
  if(playing)perfSample(workMs+lastDrawDurMs,frameMs,now);}
 if(liveCamsOpen){try{paintLiveCams(now);}catch(e){loopGuard("cams",e);}}
 if(!covered){try{if(camMoving||frameCount%20===0)positionRoomBubbles();   if(camMoving||perfLite<2||frameCount%2===0)positionWorldIcons();}catch(e){loopGuard("icons",e);}}
 uiT+=dt;
 if(!covered&&uiT>(perfEma>26?1:.5)){uiT=0;
  try{updateHUD();if(S.sel)renderSel();
   refreshRoomMenuDynamic();}catch(e){loopGuard("hud",e);}
   roomMenuT+=.5;
   if(roomMenuT>1){roomMenuT=0;const sr=selectedRoom();
     if(sr&&!roomMenuDown&&swapFromId==null&&!roomMenuCollapsed&&currentRoomMenuSig(sr)!==roomMenuSig)
      try{renderRoomMenu();}catch(e){loopGuard("roomMenu",e);}}}
}
let lastFreezeRecoveryAt=-30000;
setInterval(()=>{
 if(document.visibilityState!=="visible")return;
 const nowMs=performance.now();
 if(nowMs-lastFrameAt<1500||nowMs-lastFreezeRecoveryAt<20000)return;
 if(!enteredGame){
  lastFrameAt=nowMs;last=nowMs;loopToken++;requestAnimationFrame(loop);return;}
 lastFreezeRecoveryAt=nowMs;
 lastFrameAt=nowMs;last=nowMs;loopToken++;freezeRecoveries++;
 fx=[];floaters=[];ghostThrows=[];shake=0;
 freezeSticky=true;perfStep(2);perfEma=34;perfLiteUntil=nowMs+30000;perfWarmUntil=nowMs+800;try{sceneCache.at=0;}catch(e){}
 try{resize(true);}catch(e){}
 requestAnimationFrame(loop);
 if(freezeRecoveries===1)try{logMsg("🛟 The game froze for a moment — it unfroze itself and lightened the picture so it keeps running. Your motel and save are untouched.","warn");}catch(e){}
},1000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){lastFrameAt=performance.now();last=performance.now();}});
resize();setTimeout(resize,60);
S.guests.forEach(g=>{if(g.state==="wrapped")return;
 if(g.state==="sleep"||g.asleep){
  if(S.phase==="night"&&g.state!=="dead"&&g.state!=="gone")putGuestToBed(g,true);
  else{g.asleep=false;if(g.state==="sleep")g.state="idle";}}});
if(selectedRoom())roomMenuTab="root";
if(S.tab==="computer")S.tab="office";
if(S.phase==="build"&&!S.over){let guard=0;while(S.requests.length<3&&guard++<6)genRequest();}
updateHUD();renderDrawer();renderSel();renderRoomMenu();
showStartupBoot();
if(migratedTower)logMsg("🏙️ Your motel is now a long tall SKYSCRAPER — every saved room, guest, creature and coin kept, rooms moved up the tower (101→201, 201→301…). Main floor: ⟳ revolving doors, waiting area with a couch by the doors, a separate office, 🛗 elevator lobby customers use by day, 🤵 front door man by the revolving doors greeting everyone about the weather and stopping one guest at the doors each cycle, 🍽️ dining hall lined up with the rooms above, and the 🪜 stairs in their own little room at the far end (🚫 no back exit, 🔑 elevator you + monsters only at night).","good");
if(migratedFireRoom)logMsg("🪜 Fixed: the second elevator is GONE. The 🍽️ dining hall wall now lines up flush with the rooms above, and the stairs are in their own little enclosed room at the far end of every floor."+(migratedFireRoom.refunded?" You had paid to repair that old elevator, so you have been refunded in full: +$550 and +50 essence.":"")+" Every room, guest, creature and coin in your save is kept.","good");
if(migratedNoBackExit)logMsg("🚫🔑 The back fire-escape door is GONE — sealed up. The far end is just the 🪜 STAIRS between floors now, with no street door: guests who run must flee all the way to the FRONT revolving doors. And you have the 🔑 elevator key: ☀️ by day all guests use the 🛗 elevator like normal, 🌙 at night you and ALL your monsters ride the elevator, guests take the stairs or the new outside fire escape. Every room, guest, creature and coin in your save is kept.","good");
if(migratedLeftRooms&&migratedLeftRooms.length)logMsg("🏠 Fixed: the empty boxes at the left of each floor are now proper rooms — new boarded Room"+(migratedLeftRooms.length>1?"s":"")+" "+migratedLeftRooms.join(", ")+" lined up with the rooms beside them, ready to tap and fix/build. Every room you already had kept its exact spot, kind and guests (just renumbered +1, e.g. 201→202) and your save is untouched otherwise.","good");
if(migratedFrontStairs)logMsg("🪜🔥 Done: the two rooms behind the front windows are GONE — that whole column"+(migratedFrontStairs.removed.length>2?" (Rooms "+migratedFrontStairs.removed.join(", ")+")":" (Rooms "+migratedFrontStairs.removed.join(" + ")+")")+" is now a really fancy gold-and-red SQUARE STAIRCASE on the upper floors — square marble steps, red carpet runner, gold rails and square posts with gold balls — running from the back of the column down to the front windows and stopping at floor 2; the bottom stairs are back at the back where they were before, clear of the office and revolving doors. The front windows stay. Your other rooms kept their exact spots and just renumbered down one (202→201, 302→301 — the 🛐 Worship Room is Room 201 now)."+(migratedFrontStairs.stored.length?" The built room(s) that were there — "+migratedFrontStairs.stored.join(", ")+" — are safe in your 📁 Storage folder on the office computer to place back later.":"")+(migratedFrontStairs.moved?" "+migratedFrontStairs.moved+" guest/booking(s) moved to another free room.":"")+(migratedFrontStairs.refunded?" A booking with no room left was refunded "+fmt$(migratedFrontStairs.refunded)+".":"")+" Guests who need the stairs use the nearest upper flight, and the back stairs for the bottom flight; tap the fire stairs and you climb them yourself. Every creature, coin and the rest of your save are kept.","good");
if(migratedNoBackStairs)logMsg("🚫✨ Done: the staircase at the back is GONE, and the ladder signs with it — that far end is just a plain wall with a window now, no stairs and no signs. Everyone who needs stairs uses the fancy gold-and-red FRONT staircase, ground flight included, or the 🛗 elevator. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBottomStairs)logMsg("✨ Done: the bottom staircase is at the OTHER side now, where the tall window is — same fancy gold-and-red square staircase, past spare Room 102, so the revolving doors and office at the front are clear. The upper flights stay behind the front windows and stop at floor 2; everyone using the stairs walks across floor 2 between them, and fleeing guests run across the main floor to the front doors. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBigRooms&&!migratedDiningHall)logMsg("🛏️🛏️ Done: the dining / meeting hall is 2 BIG rooms now — Room 101 and Room 102, each half the hall, built guest rooms ready to book. Hold either one to change it into anything (luxury, kitchen, ghost room…). The dining tables are gone; guests eat in a 🍳 kitchen room if you build one. The front door man stands by the revolving doors now, greeting everyone about the weather.","good");
if(migratedDiningHall)logMsg("🍽️ Fixed: the dining room is back, as big as the two rooms above its head (204 + 205) — guests sit, eat, pay and fear spreads at the tables. Beside it are two spare rooms, 101 and 102"+(migratedDiningHall.boarded.length?" — "+migratedDiningHall.boarded.map(n=>"Room "+n).join(" and ")+" boarded up ready for you to build like a 🍳 kitchen (hold the room, Fix / build)":"")+(migratedDiningHall.kept.length?". "+migratedDiningHall.kept.map(n=>"Room "+n).join(" and ")+" stayed built exactly as you had it, just in its new spot beside the hall":"")+". The bottom fancy staircase stepped to the new end wall past Room 102. Every guest, creature, coin and booking in your save is kept.","good");
if(migratedRemovedRooms)logMsg("🚫🕸️🪞 Spider WEB rooms and mirror rooms are DELETED — gone completely, none can be built again, and the Mirror Wraith is gone with them. "
 +(migratedRemovedRooms.rooms?migratedRemovedRooms.rooms+" of your room(s) became normal 🛏️ guest rooms (same spot, level, decor and camera)":"No rooms needed changing")
 +(migratedRemovedRooms.refCash||migratedRemovedRooms.refEss?", and you were refunded "+fmt$(migratedRemovedRooms.refCash)+(migratedRemovedRooms.refEss?" + "+migratedRemovedRooms.refEss+" essence":""):"")
 +". 🕷️ BUT NOT THESE SPIDERS — "+(migratedRemovedRooms.restored?"your spiders are BACK: the dark green male and the bigger dark purple female, one spider for each spider room/block"
   :migratedRemovedRooms.spiders+" spider"+(migratedRemovedRooms.spiders===1?" is":"s are")+" still yours, kept exactly as they were")
 +", living in THEIR OWN spider room"+(spiderNestRoom(S.monsters.find(isSpiderKind))?" (Room "+spiderNestRoom(S.monsters.find(isSpiderKind)).num+")":"")
 +" — patrolling its walls and ceiling by day, hunting at night and hanging cocoons from its ceiling. Anyone wrapped up stays hanging for your kept spiders, and the rest of your motel and save are untouched.","good");
if(migratedVenomSpider)logMsg("🚫🕸️ Fixed: the spider from the spider web room is GONE. That was the Venom Spider — red eye cluster, fangs, green venom sac — still living in your motel after the spider web rooms were deleted, and it has now been removed completely, so it will not be in any room again. 🕷️ Your kept spiders stay exactly as they were: the dark green male, the bigger dark purple female and the extra spiders, one in each spider room/block. Anyone the Venom Spider had poisoned or grabbed has been let go with the venom cleared, its door webs are down, and any cocoon it left hanging stays up for your kept spiders to take to the basement temple altar. The rest of your motel and save are untouched.","good");
if(migratedPurple)logMsg("👻 The dark red ghost is DELETED — everything it had (Lv "+(S.altarGuy.lvl||1)+", 🥶 Cold whisper, its orders) is now on the 🟣 purple Altar Guy. "+(migratedPurple.shadowRooms?"Its old room became a 🛐 Worship Room (purple ghost room), same level and decor. ":"")+"Tap his Worship Room for his orders. The rest of your motel and save are untouched.","good");
if(migratedExtraRoom)logMsg("🪜➕🏙️ The stairs don't count as a block any more: every floor has a NEW boarded room right next to the elevator ("+(migratedExtraRoom.added.length?migratedExtraRoom.added.join(", ")+" — ":"")+"four rooms ..01–..04 on the stairs side, matching the four ..05–..08 between the elevators, EIGHT rooms a floor). Everything past the elevator pushed down by one block — elevator, dining hall, spare rooms, back elevator and back stairs all stepped along. Every room, guest, creature and coin in your save is kept; tap a new boarded ..04 room to fix/build it.","good");
if(migratedBackElev)logMsg("🛗🔒 The back of the motel is rebuilt: exactly FOUR rooms ("+(migratedBackElev.added.length?migratedBackElev.added.join(", ")+" are new boarded rooms to fix/build — ":"")+"..04, ..05, ..06 and ..07 on every floor) sit between the main elevator and the SECOND ELEVATOR at the very back. That back elevator is ABANDONED and LOCKED — boarded doors, chain and padlock. Tap it (or find it on the 🌑 Market) and pay $550 + 50 essence to unlock it, then it runs like the main lift. The bottom fancy staircase stepped one column right past it, still no back exit. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBackStairs34&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜 Done: there is a BACK STAIRCASE at the very back now, past the back elevator — it goes from floor 3 up to floor 4, and it does NOT go from floor 3 down to floor 2 (the bottom flight is still main floor to floor 2). Tap the back stairs to climb them yourself; guests who need stairs between 3 and 4 use whichever staircase is nearer. Every room, guest, creature and coin in your save is kept.","good");
if(migratedFront23&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🚫🪜 Done: the front staircase flight from number two to three — the second one from the bottom — is GONE. The bottom flight (main floor to floor 2, at the window end), the front stairs from floor 3 up, and the back stairs (floor 3 to 4) all stay. To get between floors 2 and 3 everyone now uses the 🛗 elevator for that leg (guests at night and fleeing guests too, unless they climb down your 🔥 fire escape). Every room, guest, creature and coin in your save is kept.","good");
if(migratedBottomFrontDown&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜⬇️ Done: the bottom front stairs moved DOWN one floor — that flight is between floors 2 and 3 now, filling the empty stairwell in your picture, and there is no front flight between floors 3 and 4 any more (the 🪜 back stairs at the window end cover floor 3 ↔ 4, and the ground flight main floor ↔ floor 2 stays where it was). Guests, monsters and you all use the moved flight; anyone caught on the old flight steps back to its landing, nobody stranded. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBackDollSpider&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜🪆🕷️ Done: the BACK STAIRCASE on the back of the building now goes from the doll room to the spider room — "+backStairsTxt()+" — one staircase, flight by flight past the back elevator, and it follows those rooms if you move them. Tap any landing on it and you climb it yourself; guests who need stairs use whichever staircase is nearer. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBackStairsFull&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜 Done: those two empty boxes are GONE — the back staircase is one staircase now, flight by flight from the top landing all the way down to the bottom STAIRS flight and the main floor: "+backStairsTxt()+". Tap any flight and you climb it yourself; guests who need stairs use whichever staircase is nearer. Every room, guest, creature and coin in your save is kept.","good");
if(migratedStairsGhostVamp&&!migratedBackDollSpiderRun&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜🚫🪆 Done: the BACK staircase flight from the 🪆 doll room down to the guest room below it is REMOVED — "+backStairsTxt()+". Tap the staircase and you climb it yourself; guests who need stairs use whichever is nearer. Every room, guest, creature and coin in your save is kept.","good");
if(migratedElevOperator)logMsg("🛗🕴️🔢 Done: there is an ELEVATOR SLENDERMAN standing in the main elevator now — he controls how it runs up and down, one very long hand on the lever, with a lit button for every floor number on his panel. The little box in the middle over the elevator doors tells you the number of the floor and lights up (L0 ground floor, then L2, L3… rooftop on top), and when it gets there he tells you which floor you are on. Press him in the cabin for his info. Every room, guest, creature and coin in your save is kept.","good");
if(migratedKingStairs&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🚫👑🪜 Done: the staircase at the BACK of the building that goes UP from the 👑 king room is REMOVED — just that staircase flight, the king room itself stays exactly as it is, and every other back flight stays: "+backStairsTxt()+". Anyone caught on that flight steps back onto its landing, nobody stranded, and everyone routes round it on the front stairs or the elevator. It follows the king room if you move it. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBottomBackDown&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜⬇️ Done: the bottom staircase in your picture, at the back of the back staircase, moved DOWN one floor — it runs main floor ↔ Room 0 basement now, past spare Room 102, with its basement landing at the back of Room 0. It no longer runs floor 2 ↔ main floor: that leg is the 🛗 elevator (or your 🔥 fire escape) now, and the 🚫👑 king-room flight above it stays removed. Tap the bottom flight and you climb it yourself; anyone caught on the old flight steps back to its landing, nobody stranded. Every room, guest, creature and coin in your save is kept.","good");
if(migratedNoGhostVampStairs&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🚫👻🧛🪜 Done: the staircase at the FRONT that went from the 👻 ghost room to the 🧛 vampires"+frontGhostVampTxt()+" is REMOVED — just that staircase, the ghost room and the vampire rooms stay exactly as they are, and every other staircase stays, the 🪜 back staircase included. Between the ghost and vampire floors everyone uses the back stairs or the 🛗 elevator now, and the removal follows those rooms if you move them. Anyone caught on that flight steps back onto its landing, nobody stranded. Every room, guest, creature and coin in your save is kept.","good");
if(migratedGuestDownKingStairs&&!migratedBackDollSpiderRun&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🛏️⬇️👑🪜 Done: the staircase on the BACK now goes from the guest room DOWN to the king room"+(backStairsSpan().guestKing?" (guest Room "+backStairsSpan().guestKing.guest.num+", "+floorLabel(backStairsSpan().guestKing.guest.floor)+" ↓ king Room "+backStairsSpan().guestKing.king.num+", "+floorLabel(backStairsSpan().guestKing.king.floor)+")":"")+" — that guest room is the top landing and 🚫 no back flight goes up from it, it just turns down to the king room. It follows those rooms if you move them; anyone caught on a flight above it steps back onto its landing, nobody stranded. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBackStairsUpOne&&!migratedBackDollSpiderRun&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜⬆️ Done: the WHOLE ENTIRE back staircase moved UP one level — every flight, bottom flight included, is one floor higher: "+backStairsTxt()+". Tap any landing and you climb it yourself; anyone caught on a flight that moved steps back onto its landing, nobody stranded, and the basement is the office hatch stairs now. Every room, guest, creature and coin in your save is kept.","good");
if(migratedBackDollSpiderRun&&!migratedStairsCrisscross&&!migratedStairsFullAccess)logMsg("🪜🪆🕷️ Done: the BACK STAIRCASE now goes from the doll room to the spider room — "+backStairsTxt()+". Tap any landing on it and you climb it yourself; anyone caught on a flight that moved steps back onto its landing, nobody stranded, and guests who need stairs use whichever staircase is nearer. Every room, guest, creature and coin in your save is kept.","good");
if(migratedStairsGap&&!migratedStairsFullAccess&&!migratedStairsBack)logMsg("🪜⬜ Done: those BLANK ROOM boxes at the back staircase are GONE — all of them. The back staircase is stairs, then a gap, then stairs, then a gap, then stairs, all the way up, like you said: main floor ↔ floor 2 at the back, floor 2 ↔ 3 at the front, floor 3 ↔ 4 at the back, floor 4 ↔ 5 at the front, floor 5 ↔ 6 at the back, and so on. No blank rooms, no signs, no boxes stacked up. Tap any staircase or gap landing and you climb it yourself; nobody is stranded, and every room, guest, creature and coin in your save is kept.","good");
if(migratedStairsCrisscross&&!migratedStairsGap&&!migratedStairsFullAccess)logMsg("🪜🔀 Done: the staircases crisscross now, like a pattern — one staircase at the BACK, then one at the FRONT, back, front, back, front, all the way up: main floor ↔ floor 2 at the back, floor 2 ↔ 3 at the front, floor 3 ↔ 4 at the back, floor 4 ↔ 5 at the front, floor 5 ↔ 6 at the back, and so on. Every second segment of the back staircase is a ▭ BLANK ROOM (just the landing) because that floor's staircase is at the front, and every second front segment is blank the other way round. To go up floor by floor you crisscross the building: up one side, walk across, up the other side — you, your guests and your monsters all route that way, and the 🪆 doll room ↔ 🕷️ spider room route crisscrosses with the pattern. 🚫👻🧛 Still no front flight from the ghost room to the vampires, and 🚫👑 still no back flight up from the king room — on a leg where one of those removals takes the pattern's flight away, that leg is the 🛗 elevator. Tap any staircase or blank room and you climb it yourself; anyone caught on a flight the pattern took away steps back onto its landing, nobody stranded. Every room, guest, creature and coin in your save is kept.","good");
if(migratedStairsFullAccess&&!migratedStairsBack)logMsg("🪜🪜 Done: EVERYONE has full access to BOTH staircases now — the ✨ FRONT staircase and the 🪜 BACK staircase both have a flight on every floor, all the way up. No more crisscross pattern, no gaps, no blank segments, and the front flight past the 👻 ghost room to the 🧛 vampires is back. The back staircase still has the bottom flight main floor ↔ floor 2 (downstairs at the front is the lobby, so the front stairs start at floor 2). You, your guests, your monsters and your staff can all use either staircase, and anyone who needs the stairs takes whichever one is nearer — tap either staircase and you climb that side yourself. Every room, guest, creature and coin in your save is kept.","good");
if(grantedWorship)logMsg("🛐 Your motel now has its starting ghost room: the Worship Room, haunted by the 👻 Altar Guy who drifts around the bed. Book a guest in — at night he haunts their sleep (fear only, he never picks anyone up; no ritual table in the ghost room). Normal guest rooms stay normal.","good");
if(grantedIncluded.length)logMsg("👹 Every monster room comes with its OWN monster — your "+grantedIncluded.map(t=>MONSTER_TYPES[t].icon+" "+MONSTER_TYPES[t].label).join(", ")+" moved into their rooms, included — every monster room comes with its own monster, ghost rooms too. Expand monster rooms together and every monster stays in the one expanded room (2 expanded = 2 monsters) — none disappear, and it is one big room they can all walk through, into each other's space. Ghosts only do fear (💫 faint / 🏃 run); physical creatures kill.","good");
if(migratedStairsBack)logMsg("🪜🔀 Done: the staircase is BACK HOW IT WAS — sorry about that, nobody told me to change it. It crisscrosses front to back again: main floor ↔ floor 2 at the back, floor 2 ↔ 3 at the front, floor 3 ↔ 4 at the back, stairs then a gap then stairs then a gap, no blank rooms or signs. Everyone still has full access to BOTH staircases — you, guests, monsters and staff — you just crisscross floor by floor. Anyone caught on a flight that is a gap now steps back onto its landing, nobody stranded. Every room, guest, creature and coin in your save is kept.","good");
if(migratedSecurityRoom)logMsg("🛡️🛸 Done: your SECURITY ROOM is in the basement — that is the name of it, not a computer room. Your security drone is in there working 24/7, tentacles on the controls, watching every camera screen day and night. Tap the Security Room to go down and see it. Every room, guest, creature and coin in your save is kept.","good");
if(hadSave&&!S.over)logMsg("💾 Welcome back, manager. Day "+S.night+" "+clockTxt()+", "+fmt$(S.cash)+", "+Math.floor(S.ess)+" essence. Check the 📞 Office for bookings.","good");
claimLevelFloors();
if(!S.over)logMsg("🛍️📦 Build storage rooms to store looted clothes/items and a shop to resell them. 👻 Ghosts eat fear, 🧛 blood, 🕷️ your spiders eat meat. 🏠 on the computer = main menu.","good");
if(!S.diningUnlocked&&!S.over)logMsg("🔒🍽️ The DINING ROOM is locked and boarded up on the main floor. Tap it to unlock it for "+fmt$(DINING_UNLOCK_COST)+" — a tall, slender servant comes with the room, and by day he takes trays from your 🍳 kitchen and places the meals on the dining tables. Your motel, guests, creatures and coins are all kept exactly as they were.","good");
requestAnimationFrame(loop);</script>
