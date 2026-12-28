/* ===== 🌸☀️🍂❄️ THE FOUR SEASONS + 🌍 GLOBAL EVENTS =====
   Every single season, in order: 🌸 Spring → ☀️ Summer → 🍂 Autumn → ❄️ Winter,
   7 game days each = a 28-day year, then back to Spring (Year 2, Year 3…).
   Derived from the day count (+ a picker offset in Settings), so old saves
   keep working untouched — no save reset, ever.
   🌍 From YEAR 2 on there is ONE GLOBAL EVENT a year, landing in a
   random 1-in-4 season — only ONE at a time, ever: if a year-long
   event is still running when the next would start, the next is skipped (one in however many seasons there are), tied to
   that season: a massive drought starts in Summer, a long winter
   starts in Winter, a great flood in Spring, endless fog in Autumn, and more.
   The big ones (drought / long winter / flood / endless fog) run a WHOLE
   YEAR (four seasons) from the season they start in; festivals run for
   their season. WHILE A GLOBAL EVENT RUNS, NO ONE COMES to the motel —
   no new customers, bookings, walk-ins or tour people — until it ends.
   Harsher seasons also mean fewer customers: Summer most, then Spring,
   then Autumn, Winter fewest.
   YEAR 1 IS SETUP YEAR: while you are in Year 1 you SELECT what the global
   event will be for Year 2 (Settings → Seasons — and every year after, you
   can pick the next year's). No pick = a random one lands in Year 2. */
const SEASON_DAYS=7;
const SEASONS=[
 {key:"spring",label:"Spring",icon:"🌸",tempAdd:1,sunMul:1,bookMult:.9,tourMult:1.05,tourWait:.95,
  skyTop:"#6fb7d9",skyBot:"#ffe3ee",ground:"#46684a",particle:"petal",
  wx:[30,55,65,72,92], /* clear/cloudy/windy/fog/rain cut-offs on a d100 */
  ds:"Pink petals drift past the motel, the grass goes green, showers roll through and plenty of guests come out to stay. Tours pay a little extra."},
 {key:"summer",label:"Summer",icon:"☀️",tempAdd:9,sunMul:1.35,bookMult:.78,tourMult:1.15,tourWait:.82,
  skyTop:"#4fa8e8",skyBot:"#ffe9b8",ground:"#6a6a42",particle:"pollen",
  wx:[58,72,80,83,93],
  ds:"Big hot sun, mostly clear skies with the odd storm, dry yellow grass and pollen in the air. Peak season — the most customers and tour people of any season, and tours pay the most."},
 {key:"autumn",label:"Autumn",icon:"🍂",tempAdd:-1,sunMul:.9,bookMult:1.3,tourMult:1,tourWait:1.35,
  skyTop:"#8a7a9e",skyBot:"#ffb877",ground:"#5d4a33",particle:"leaf",
  wx:[22,45,62,78,93],
  ds:"Orange and red leaves fall, the light turns amber, wind and fog creep in — the harsher season means noticeably fewer customers and tour people come."},
 {key:"winter",label:"Winter",icon:"❄️",tempAdd:-9,sunMul:.65,bookMult:1.65,tourMult:.9,tourWait:1.75,
  skyTop:"#9db8d6",skyBot:"#e8eef7",ground:"#cfd8e2",particle:"snow",
  wx:[20,42,54,70,95],
  ds:"Snow falls, snow sits on the ground and the city rooftops, the sun is small and pale — the harshest season, far fewer customers and tour people come. Rain turns to snow."}];
const GLOBAL_EVENTS={
 spring:[
  {key:"flood",icon:"🌊",label:"The Great Flood",yearLong:true,tempAdd:-2,bookMult:1.25,tourMult:.85,wxForce:["rain",75],particle:"rain",
   ds:"Endless spring rain floods the streets for the whole year — it rains most of the time, NO ONE comes to the motel until it ends."},
  {key:"bloom",icon:"🌸",label:"Bloom Festival",tempAdd:1,bookMult:.75,tourMult:1.3,particle:"petal",
   ds:"The whole city blooms at once — petals everywhere — but NO ONE comes to the motel until it ends."},
  {key:"pollen",icon:"🐝",label:"Pollen Storm",tempAdd:2,bookMult:1.1,tourMult:.9,particle:"pollen",
   ds:"Thick yellow pollen blows through town all spring — NO ONE comes to the motel until it ends."}],
 summer:[
  {key:"drought",icon:"🏜️",label:"Massive Drought",yearLong:true,tempAdd:7,bookMult:.9,tourMult:1.05,wxForce:["clear",80],particle:"none",ground:"#8a6f3f",
   ds:"A massive drought cracks the ground dry for the whole year — blazing clear skies, hardly any rain, NO ONE comes to the motel until it ends."},
  {key:"heatwave",icon:"🔥",label:"Heatwave",tempAdd:6,bookMult:.8,tourMult:1.2,wxForce:["clear",70],particle:"pollen",
   ds:"A brutal heatwave all summer — scorching days — NO ONE comes to the motel until it ends."},
  {key:"stormseason",icon:"⛈️",label:"Storm Season",tempAdd:-2,bookMult:1.15,tourMult:.9,wxForce:["storm",55],particle:"rain",
   ds:"Storm after storm rolls over the city all summer — thunder, lightning and rain — NO ONE comes to the motel until it ends."}],
 autumn:[
  {key:"endlessfog",icon:"🌫️",label:"Endless Fog",yearLong:true,tempAdd:-2,bookMult:1.05,tourMult:1.1,wxForce:["fog",75],particle:"leaf",
   ds:"Fog swallows the city for the whole year — thick fog most of the time, perfect cover for your hunters — NO ONE comes to the motel until it ends."},
  {key:"harvest",icon:"🎃",label:"Harvest Festival",tempAdd:0,bookMult:.78,tourMult:1.3,particle:"leaf",
   ds:"Harvest festival all autumn — pumpkins and falling leaves — NO ONE comes to the motel until it ends."},
  {key:"windstorm",icon:"💨",label:"Great Windstorm",tempAdd:-3,bookMult:1.15,tourMult:.9,wxForce:["windy",65],particle:"leaf",
   ds:"A great windstorm howls around the tower all autumn — leaves fly sideways — NO ONE comes to the motel until it ends."}],
 winter:[
  {key:"longwinter",icon:"🥶",label:"The Long Winter",yearLong:true,tempAdd:-6,bookMult:1.3,tourMult:.8,wxForce:["snow",70],particle:"snow",
   ds:"A huge long winter locks the city in ice for the whole year — deep snow and bitter cold — NO ONE comes to the motel until it ends."},
  {key:"blizzard",icon:"🌨️",label:"Blizzard Season",tempAdd:-4,bookMult:1.2,tourMult:.85,wxForce:["snow",80],particle:"snow",
   ds:"Blizzard after blizzard all winter — heavy snow and howling wind — NO ONE comes to the motel until it ends."},
  {key:"snowfest",icon:"☃️",label:"Snow Festival",tempAdd:1,bookMult:.8,tourMult:1.25,wxForce:["snow",45],particle:"snow",
   ds:"A snow festival all winter — pretty snow and snowmen — NO ONE comes to the motel until it ends."}]};
function seasonDayIndex(day){const d=(typeof day==="number"?day:(S.night||1))-1+((S&&S.seasonOffset)||0);
 return ((d%28)+28)%28;}
function seasonTotalIndex(day){const d=(typeof day==="number"?day:(S.night||1))-1+((S&&S.seasonOffset)||0);
 return Math.floor(d/SEASON_DAYS);}
function seasonNow(day){const idx=seasonDayIndex(day),si=Math.floor(idx/SEASON_DAYS);
 const s=SEASONS[si],total=seasonTotalIndex(day);
 return Object.assign({},s,{idx:si,dayInSeason:idx%SEASON_DAYS+1,
  daysLeft:SEASON_DAYS-(idx%SEASON_DAYS),year:Math.floor(total/4)+1,
  next:SEASONS[(si+1)%4]});}
function globalEventForSeason(totalIdx){
 if(totalIdx<4)return null; /* Year 1 is safe — global events start in Year 2 */
 /* ONE global event a year, in a random 1-in-4 season of that year */
 const year=Math.floor(totalIdx/4)+1;
 const pickKey=S&&S.globalPicks?(S.globalPicks[year]||S.globalPicks[String(year)]):null;
 if(pickKey){ /* the event YOU selected the year before */
  for(let si=0;si<4;si++){const list2=GLOBAL_EVENTS[SEASONS[si].key];
   const found=list2.find(e=>e.key===pickKey);
   if(found){if(totalIdx%4!==si)return null;
    return Object.assign({},found,{seasonKey:SEASONS[si].key,seasonLabel:SEASONS[si].label,
     seasonIcon:SEASONS[si].icon,startedTotal:totalIdx,year:year,picked:true});}}
  return null;}
 if(totalIdx%4!==hashStr("global-year|"+year)%4)return null;
 const s=SEASONS[((totalIdx%4)+4)%4],list=GLOBAL_EVENTS[s.key];
 const ev=list[hashStr("global-pick|"+totalIdx)%list.length];
 return Object.assign({},ev,{seasonKey:s.key,seasonLabel:s.label,seasonIcon:s.icon,
  startedTotal:totalIdx,year:Math.floor(totalIdx/4)+1});}
function actualGlobalEventForSeason(totalIdx){
 /* ONE global event at a time, ever. A year-long event runs its full
    four seasons from its start, across New Year; if next year's event
    would start while it is still running, next year's is skipped. */
 if(totalIdx<4)return null;
 const year=Math.floor(totalIdx/4)+1;let busyUntil=-1;
 for(let y=2;y<=year;y++){
  for(let si=0;si<4;si++){const idx=(y-1)*4+si,ev=globalEventForSeason(idx);
   if(!ev)continue;
   if(idx<busyUntil){if(idx===totalIdx)return null;continue;} /* skipped */
   busyUntil=idx+(ev.yearLong?4:1);
   if(idx===totalIdx)return ev;}}
 return null;}
function globalEventsActive(day){const total=seasonTotalIndex(day),out=[];
 for(let i=total;i>=total-3;i--){const ev=actualGlobalEventForSeason(i);
  if(ev&&(i===total||ev.yearLong))out.push(ev);}
 return out.slice(0,1);} /* one global at a time */
function arrivalsBlocked(){return globalEventsActive().length>0;}
function globalEventNow(day){const act=globalEventsActive(day);
 if(act.length)return act[0];const total=seasonTotalIndex(day);
 return null;}
const GLOBAL_WARN_DAYS=12; /* 📺 12 days to prepare before a global event */
function nextGlobalEvent(day){const total=seasonTotalIndex(day);
 const curAbs=((typeof day==="number"?day:(S.night||1))-1)+((S&&S.seasonOffset)||0);
 for(let i=total;i<=total+8;i++){const ev=actualGlobalEventForSeason(i);
  if(ev){const days=i*SEASON_DAYS-curAbs;
   if(days>0)return{ev:ev,days:days,startTotal:i};}}
 return null;}
function globalWarning(day){const n=nextGlobalEvent(day);
 return n&&n.days<=GLOBAL_WARN_DAYS?n:null;}
function radioProgramme(){const c=((S.clock==null?6:S.clock)%24+24)%24;
 if(c>=22||c<2)return{key:"talk",icon:"🎙️",label:"Late Night TV Talk Show — Midnight Talk with Mr. Bones"};
 if((c>=6&&c<9)||(c>=17&&c<19))return{key:"news",icon:"📰",label:"Hell City News"};
 return{key:"music",icon:"🎶",label:"Hell Motel Radio — music"};}
function radioLine(){const prog=radioProgramme(),warn=globalWarning(),ev=globalEventNow();
 const seas=seasonNow(),wx=typeof weatherNow==="function"?weatherNow():null;
 if(prog.key==="news"){
  if(ev)return "📰📻 Hell City News: "+ev.icon+" "+ev.label+" is HERE — no one is travelling to the motel until it ends. Stay inside, folks.";
  if(warn)return "📰📺📻 Hell City News BREAKING: "+warn.ev.icon+" "+warn.ev.label+" hits in "+warn.days+" day"+(warn.days===1?"":"s")+" ("+warn.ev.seasonIcon+" "+warn.ev.seasonLabel+") — you have "+warn.days+" days to prepare. Stock up: when it starts, NO ONE comes until it ends.";
  return "📰📻 Hell City News: "+seas.icon+" "+seas.label+", Year "+seas.year+(wx?" · "+wx.icon+" "+wx.label+" "+wx.temp+"°":"")+". No global event on the horizon — the news will warn you "+GLOBAL_WARN_DAYS+" days before one hits.";}
 if(prog.key==="talk"){
  const lines=["🎙️📺 Midnight Talk: Mr. Bones asks the vampire how he keeps his cape so clean. The audience of ghosts applauds.",
   "🎙️📺 Midnight Talk: tonight's guest is a spider who only speaks in webs. Mr. Bones nods like he understands.",
   "🎙️📺 Midnight Talk: a doll sits perfectly still for the whole interview. Best guest ever, says Mr. Bones.",
   "🎙️📺 Midnight Talk: the house band is three skeletons and a haunted piano. They play until dawn."];
  return lines[hashStr("talk|"+S.night+"|"+Math.floor((S.clock||0)))%lines.length];}
 const songs=["🎶📻 Now playing: \u201CGraveyard Groove\u201D","🎶📻 Now playing: \u201CMoonlight Motel\u201D",
  "🎶📻 Now playing: \u201CCoffin Built for Two\u201D","🎶📻 Now playing: \u201CThirteen Floors of Love\u201D",
  "🎶📻 Now playing: \u201CStatic on Channel 13\u201D"];
 return songs[hashStr("song|"+S.night+"|"+Math.floor((S.clock||0)*2))%songs.length]+" — music in between the news and the late night talk show.";}
function seasonTxt(day){const s=seasonNow(day),ev=globalEventNow(day);
 return s.icon+" "+s.label+" · Year "+s.year+" · day "+s.dayInSeason+" of "+SEASON_DAYS+
  " · "+s.next.icon+" "+s.next.label+" in "+s.daysLeft+" day"+(s.daysLeft===1?"":"s")+
  (ev?" · 🌍 "+ev.icon+" "+ev.label+(ev.yearLong?" (all year)":" (this season)"):"");}

const HAPPY_RISE=1.2;
const FEAR_ZONES=[
 {to:50,key:"terror",icon:"😱😊",label:"scared but happy",color:"#ffd76a",happy:HAPPY_RISE},
 {to:57,key:"transition",icon:"🌗",label:"transition — terror to fear",color:"#ff9f43",happy:.3},
 {to:65,key:"begun",icon:"🫀",label:"fear has begun",color:"#c77dff",happy:-.3},
 {to:100,key:"terrified",icon:"😱",label:"fear and terrified",color:"#ff3b47",happy:-.6}];
function fearZoneOf(value){
 const v=clamp(typeof value==="number"&&isFinite(value)?value:0,0,100);
 for(const z of FEAR_ZONES)if(v<z.to||z.to===100)return z;
 return FEAR_ZONES[FEAR_ZONES.length-1];}
function fearZoneCounts(people){
 const c={terror:0,transition:0,begun:0,terrified:0};
 (people||[]).forEach(g=>{c[fearZoneOf(g.fear).key]++;});return c;}
function fearTypeOf(person){
 if(person&&typeof person==="object"&&person.fearType!=="terror"&&person.fearType!=="inner")
  person.fearType="terror";
 return "combined";}
function happyOf(person){
 if(!person||typeof person!=="object")return 0;
 if(typeof person.happy!=="number"||!isFinite(person.happy))person.happy=35;
 person.happy=clamp(person.happy,0,100);return person.happy;}
const HAPPY_FEAR_MIN=25,HAPPY_FEAR_MAX=50,TERRIFIED_FEAR=65;
function fearSweetSpot(person){const f=person?person.fear||0:0;
 return f>=HAPPY_FEAR_MIN&&f<=HAPPY_FEAR_MAX;}
function markCloseDanger(person,seconds){if(person&&typeof person==="object")
 person.closeDangerT=Math.max(person.closeDangerT||0,seconds||6);}
function shapedFearGain(person,amount,mode){
 if(!person||!(amount>0))return 0;
 const f=typeof person.fear==="number"&&isFinite(person.fear)?person.fear:0;
 if(mode==="close")return Math.max(amount,TERRIFIED_FEAR-f);
 if(mode==="dread")return amount*(f>=TERRIFIED_FEAR?.45:f>HAPPY_FEAR_MAX?.6:1);
 if(f>=HAPPY_FEAR_MAX)return 0;
 const ease=f<HAPPY_FEAR_MIN?1:clamp((HAPPY_FEAR_MAX-f)/(HAPPY_FEAR_MAX-HAPPY_FEAR_MIN),.16,1);
 return Math.min(amount*ease,HAPPY_FEAR_MAX-f);}
function addShapedFear(person,amount,mode,cap){
 if(!person)return 0;
 const room=Math.max(0,(cap==null?100:cap)-(person.fear||0));
 const gain=Math.min(shapedFearGain(person,amount,mode),room);
 if(gain>0)person.fear=clamp((person.fear||0)+gain,0,100);
 if(mode==="close")markCloseDanger(person,6);
 return gain;}
function fearTypeTxt(person){
 const z=fearZoneOf(person?person.fear:0);
 return z.icon+" "+Math.round(clamp(person?person.fear||0:0,0,100))+"/100 — "+z.label;}
const PEOPLE_TRAITS={
 brave:{icon:"🦁",label:"Brave",ds:"fear climbs slower, harder to overwhelm"},
 nervous:{icon:"😬",label:"Nervous",ds:"fear climbs faster, easier to overwhelm"},
 curious:{icon:"👀",label:"Curious",ds:"drawn to your core faster"},
 heavySleeper:{icon:"😴",label:"Heavy sleeper",ds:"sleeps through scares longer"},
 lightSleeper:{icon:"👂",label:"Light sleeper",ds:"wakes up easily"},
 fastRunner:{icon:"🏃",label:"Fast runner",ds:"runs away faster"},
 bigTipper:{icon:"💸",label:"Big tipper",ds:"pays more at dawn"},
 tightWallet:{icon:"👛",label:"Tight wallet",ds:"pays less at dawn"},
 loud:{icon:"📣",label:"Loud",ds:"screams spread fear further"},
 quiet:{icon:"🤫",label:"Quiet",ds:"screams spread less fear"},
 nightOwl:{icon:"🦉",label:"Night owl",ds:"goes to bed later, sleeps less"},
 foodie:{icon:"🍽️",label:"Foodie",ds:"meals calm them much more"},
 skeptic:{icon:"🤨",label:"Skeptic",ds:"harder to scare, less drawn to the core"},
 believer:{icon:"🔮",label:"Believer",ds:"easier to scare — the haunting feels real"},
 tough:{icon:"💪",label:"Tough",ds:"harder to overwhelm (faint/run)"},
 frail:{icon:"🫥",label:"Frail",ds:"easier to overwhelm (faint/run)"},
 sharpEyes:{icon:"👁️",label:"Sharp eyes",ds:"more likely to spot hidden cameras"},
 oblivious:{icon:"🙈",label:"Oblivious",ds:"less likely to spot hidden cameras"},
 clumsy:{icon:"🤕",label:"Clumsy",ds:"sets traps off more often"},
 lucky:{icon:"🍀",label:"Lucky",ds:"avoids traps, carries more loot money"}};
const TRAIT_OPPOSITES={brave:"nervous",nervous:"brave",heavySleeper:"lightSleeper",lightSleeper:"heavySleeper",
 bigTipper:"tightWallet",tightWallet:"bigTipper",loud:"quiet",quiet:"loud",skeptic:"believer",believer:"skeptic",
 tough:"frail",frail:"tough",sharpEyes:"oblivious",oblivious:"sharpEyes"};
const TALENT_DEFS={
 tourist:{icon:"🧳",label:"Travel skill",levels:[[25,"Seasoned traveller"],[45,"Bargain hunter"],[65,"World wanderer"],[85,"Travel legend"]]},
 trucker:{icon:"🚛",label:"Driving skill",levels:[[25,"Steady wheel"],[45,"Night driver"],[65,"Road warrior"],[85,"Highway legend"]]},
 screamer:{icon:"😱",label:"Loud voice skill",levels:[[25,"Big scream"],[45,"Glass shaker"],[65,"Siren lungs"],[85,"Banshee rival"]]},
 streamer:{icon:"📱",label:"Streaming skill",levels:[[25,"Steady cam"],[45,"Viral clip"],[65,"Fearless live"],[85,"Horror star"]]},
 hunter:{icon:"🔦",label:"Ghost hunting skill",levels:[[25,"EMF reader"],[45,"Cold-spot tracker"],[65,"Spirit box pro"],[85,"Master hunter"]]},
 security:{icon:"🛡️",label:"Security skill",levels:[[25,"Sharp patrol"],[45,"Camera spotter"],[65,"Creature banisher"],[85,"Head of security"]]},
 kid:{icon:"🎒",label:"School skill",levels:[[25,"Reading"],[45,"Quick learner"],[65,"Star pupil"],[85,"Future scientist"]]},
 police:{icon:"🚔",label:"Police skill",levels:[[25,"Takedown"],[45,"Marksmanship"],[65,"Crowd control"],[85,"Haunted specialist"]]},
 cook:{icon:"👨‍🍳",label:"Cooking skill",levels:[[25,"Steady hands"],[45,"Tasty trays"],[65,"Head chef"],[85,"Kitchen legend"]]},
 cleaner:{icon:"🧹",label:"Cleaning skill",levels:[[25,"Fast scrub"],[45,"Stain master"],[65,"Deep cleaner"],[85,"Motel spotless"]]},
 tickets:{icon:"🎟️",label:"Ticket selling skill",levels:[[25,"Friendly pitch"],[45,"Queue master"],[65,"Tour seller"],[85,"Ticket legend"]]},
 shop:{icon:"🛍️",label:"Haggling skill",levels:[[25,"Good eye"],[45,"Smooth talker"],[65,"Deal maker"],[85,"Shop legend"]]},
 octopus:{icon:"🐙",label:"Security camera skill",levels:[[25,"Eight tentacles typing"],[45,"Footage wiper"],[65,"Every screen watched"],[85,"Security Room legend"]]},
 frontLady:{icon:"👩",label:"Ticket desk skill",levels:[[25,"Warm welcome"],[45,"Queue master"],[65,"Tour seller"],[85,"Front desk legend"]]},
 butler:{icon:"🕴️",label:"Butler skill",levels:[[25,"Polite greeting"],[45,"Body diverter"],[65,"Smooth escort"],[85,"Perfect butler"]]},
 servant:{icon:"🍽️",label:"Serving skill",levels:[[25,"Steady tray"],[45,"Silent service"],[65,"Table master"],[85,"Perfect servant"]]},
 manager:{icon:"🧑",label:"Managing skill",levels:[[25,"People person"],[45,"Body diverter"],[65,"Smooth escort"],[85,"Hell Motel legend"]]},
 radio:{icon:"📻",label:"Radio host skill",levels:[[25,"Smooth voice"],[45,"News reader"],[65,"Talk show star"],[85,"Voice of Hell City"]]},
 radioMonster:{icon:"👹",label:"Monster radio skill",levels:[[25,"Growly voice"],[45,"Midnight host"],[65,"Fear broadcaster"],[85,"Voice from the grave"]]}};
function talentDefFor(person){
 if(!person)return TALENT_DEFS.tourist;
 return TALENT_DEFS[person.talentKind]||TALENT_DEFS[person.type]||TALENT_DEFS.tourist;}
function ensureTraits(person){
 if(!person||typeof person!=="object")return person;
 if(Array.isArray(person.traits)&&person.traits.length===2&&PEOPLE_TRAITS[person.traits[0]]&&PEOPLE_TRAITS[person.traits[1]]
  &&typeof person.talentPts==="number"&&person.talentPts%1===0&&person.talentPts>=1&&person.talentPts<=100
  &&typeof person.talentCd==="number"
  &&typeof person.intelligence==="number"&&person.intelligence%1===0&&person.intelligence>=1&&person.intelligence<=100
  &&typeof person.strength==="number"&&person.strength%1===0&&person.strength>=1&&person.strength<=100)return person;
 const seed=String(person.id!=null?person.id:"")+"|"+(person.name||"")+"|"+(person.type||person.talentKind||"");
 if(!Array.isArray(person.traits)||person.traits.filter(id=>PEOPLE_TRAITS[id]).length<2){
  const ids=Object.keys(PEOPLE_TRAITS),picked=[];
  let h=hashStr(seed+"|traits");
  let traitTries=0;while(picked.length<2&&traitTries++<60){const id=ids[h%ids.length];h=((h>>>3)^hashStr(seed+"|"+picked.length+"|"+h))>>>0;
   if(!picked.includes(id)&&TRAIT_OPPOSITES[id]!==picked[0])picked.push(id);}
  for(const id of ids){if(picked.length>=2)break;if(!picked.includes(id)&&TRAIT_OPPOSITES[id]!==picked[0])picked.push(id);}
  person.traits=picked;}
 else person.traits=[...new Set(person.traits.filter(id=>PEOPLE_TRAITS[id]))].slice(0,2);
 if(typeof person.talentPts!=="number"||!isFinite(person.talentPts))
  person.talentPts=18+(hashStr(seed+"|talent")%41);
 person.talentPts=clamp(Math.round(person.talentPts),1,100);
 if(typeof person.talentCd!=="number")person.talentCd=0;
 if(typeof person.intelligence!=="number"||!isFinite(person.intelligence))
  person.intelligence=15+(hashStr(seed+"|intelligence")%71);
 if(typeof person.strength!=="number"||!isFinite(person.strength))
  person.strength=15+(hashStr(seed+"|strength")%71);
 person.intelligence=clamp(Math.round(person.intelligence),1,100);
 person.strength=clamp(Math.round(person.strength),1,100);
 return person;}
function intelligenceOf(person){ensureTraits(person);return person?person.intelligence:50;}
function strengthOf(person){ensureTraits(person);return person?person.strength:50;}
function fearKindMult(person,kind){
 if(kind!=="ghost"&&kind!=="physical")return 1;
 const intel=intelligenceOf(person)-50,str=strengthOf(person)-50;
 return clamp(kind==="ghost"?1-intel*.006+str*.006
                            :1+intel*.006-str*.006,.4,1.6);}
function statsTxt(person){ensureTraits(person);
 const gm=fearKindMult(person,"ghost"),pm=fearKindMult(person,"physical");
 return "🧠 Intelligence "+person.intelligence+" · 💪 Strength "+person.strength+" (= people's 🛡️ Toughness: soaks about "+strengthPoolMax(person)+" 💥 Damage from thrown objects before ❤️ Health, then comes back)"+
  " — 👻 ghost fear x"+gm.toFixed(2)+" · 🕷️ physical fear x"+pm.toFixed(2);}
function traitHas(person,id){return !!(person&&Array.isArray(person.traits)&&person.traits.includes(id));}
function traitsTxt(person){ensureTraits(person);
 return person.traits.map(id=>PEOPLE_TRAITS[id].icon+" "+PEOPLE_TRAITS[id].label).join(" · ")+
  " · "+basicHandShortTxt(person);}
function talentAbilities(person){const def=talentDefFor(person);ensureTraits(person);
 return def.levels.filter(l=>person.talentPts>=l[0]).map(l=>l[1]);}
function talentTxt(person){const def=talentDefFor(person);ensureTraits(person);
 const learned=talentAbilities(person),next=def.levels.find(l=>person.talentPts<l[0]);
 return def.icon+" "+def.label+" "+person.talentPts+" pts"+
  (learned.length?" · learned: "+learned.join(", "):" · no abilities learned yet")+
  (next?" · next: "+next[1]+" at "+next[0]:" · top talent");}
function peopleTxt(person){return "🌟 "+traitsTxt(person)+"<br>"+talentTxt(person)+"<br>"+statsTxt(person)
 +(disguised(person)?"":"<br>"+loyaltyTxt(person)+"<br>"+ftkTxt(person));}
function gainTalent(person,amount,why){
 if(!person||person.state==="dead"||person.state==="gone")return 0;
 ensureTraits(person);
 if(timeNow<(person.talentCd||0))return 0;
 person.talentCd=timeNow+(traitHas(person,"lucky")?14:20);
 const def=talentDefFor(person),before=person.talentPts;
 person.talentPts=clamp(before+(amount||1),1,100);
 const gained=person.talentPts-before;if(!gained)return 0;
 const unlocked=def.levels.filter(l=>before<l[0]&&person.talentPts>=l[0]);
 if(unlocked.length){const nm=person.name||"Someone";
  floater(person.x||400,(typeof person.y==="number"?person.y:FLOOR_Y[person.floor||0]||508)-142,
   "🌟 "+unlocked[unlocked.length-1][1]+"!","#ffd97a");
  logMsg("🌟 "+nm+" learned "+unlocked.map(l=>l[1]).join(", ")+" — "+def.label+" "+before+" → "+person.talentPts+
   (why?" ("+why+")":"")+". Traits: "+traitsTxt(person)+".","good");}
 return gained;}
const STAFF_TALENT_START={cook:45,cleaner:35,tickets:35,shop:35,octopus:40,frontLady:50,butler:55,servant:60,manager:40,radio:40,radioMonster:45};
let staffTalentCd={};
function staffTalentPts(role){
 if(!S.staffTalents||typeof S.staffTalents!=="object")S.staffTalents={};
 if(typeof S.staffTalents[role]!=="number")
  S.staffTalents[role]=STAFF_TALENT_START[role]||35;
 S.staffTalents[role]=clamp(Math.round(S.staffTalents[role]),1,100);
 return S.staffTalents[role];}
function staffTalentTxt(role){const def=TALENT_DEFS[role]||TALENT_DEFS.manager,pts=staffTalentPts(role);
 const learned=def.levels.filter(l=>pts>=l[0]).map(l=>l[1]),next=def.levels.find(l=>pts<l[0]);
 return def.icon+" "+def.label+" "+pts+" pts"+(learned.length?" · learned: "+learned.join(", "):"")+
  (next?" · next: "+next[1]+" at "+next[0]:" · top talent");}
function gainStaffTalent(role,amount,why){
 if(timeNow<(staffTalentCd[role]||0))return 0;
 staffTalentCd[role]=timeNow+20;
 const def=TALENT_DEFS[role]||TALENT_DEFS.manager,before=staffTalentPts(role);
 S.staffTalents[role]=clamp(before+(amount||1),1,100);
 const gained=S.staffTalents[role]-before;if(!gained)return 0;
 const unlocked=def.levels.filter(l=>before<l[0]&&S.staffTalents[role]>=l[0]);
 if(unlocked.length)logMsg("🌟 Your "+role+" learned "+unlocked.map(l=>l[1]).join(", ")+" — "+def.label+" "+
  before+" → "+S.staffTalents[role]+(why?" ("+why+")":"")+".","good");
 return gained;}
function traitFearMult(g){let m=1;
 if(traitHas(g,"brave"))m*=.85;if(traitHas(g,"nervous"))m*=1.2;
 if(traitHas(g,"skeptic"))m*=.85;if(traitHas(g,"believer"))m*=1.15;
 if(g&&["hunter","police","security"].includes(g.type))m*=1-clamp((g.talentPts||0)/500,0,.18);
 return m;}
function traitPullMult(g){let m=1;
 if(traitHas(g,"curious"))m*=1.35;if(traitHas(g,"skeptic"))m*=.8;
 if(g&&g.type==="hunter")m*=1+clamp((g.talentPts||0)/300,0,.3);
 return m;}
function traitSpeedMult(g){let m=1;
 if(traitHas(g,"fastRunner"))m*=g&&(g.state==="flee"||g.state==="fleeCore")?1.18:1.08;
 if(traitHas(g,"clumsy"))m*=.94;
 return m;}
function traitFeeMult(g){let m=1;
 if(traitHas(g,"bigTipper"))m*=1.2;if(traitHas(g,"tightWallet"))m*=.85;
 if(traitHas(g,"foodie"))m*=1.05;
 if(g&&["tourist","streamer"].includes(g.type))m*=1+clamp((g.talentPts||0)/600,0,.15);
 return m;}
function traitOverwhelmBonus(g){let b=0;
 if(traitHas(g,"tough"))b+=8;if(traitHas(g,"frail"))b-=8;
 if(traitHas(g,"brave"))b+=5;if(traitHas(g,"nervous"))b-=5;
 if(g&&["hunter","police","security","trucker"].includes(g.type))b+=clamp((g.talentPts||0)/12,0,8);
 return b;}
function traitWakeFear(g){return traitHas(g,"heavySleeper")?78:traitHas(g,"lightSleeper")?45:60;}
const fearTracked=new WeakSet();
function trackFear(person){
 if(!person||typeof person!=="object"||fearTracked.has(person))return person;
 fearTracked.add(person);
 let current=(typeof person.fear==="number"&&isFinite(person.fear))?person.fear:0;
 try{Object.defineProperty(person,"fear",{enumerable:true,configurable:true,
  get(){return current;},
  set(next){const value=(typeof next==="number"&&isFinite(next))?next:current;
   if(value>current){const gained=value-current;
    S.fearGathered=((typeof S.fearGathered==="number"&&isFinite(S.fearGathered))?S.fearGathered:0)+gained;
    if(person.state!=="dead"&&person.state!=="gone"){
     let from=current,happy=happyOf(person);
     for(const z of FEAR_ZONES){
      const seg=Math.min(value,z.to)-from;
      if(seg>0)happy+=seg*z.happy;
      from=Math.max(from,z.to);
      if(from>=value)break;}
     person.happy=clamp(happy,0,100);}}
   current=value;}});}catch(e){person.fear=current;}
 return person;}
let trackFearAt=-9,trackFearCount=-1;
function trackAllFear(force){const g=S.guests||[],r=S.requests||[],n=g.length+r.length;
 if(!force&&n===trackFearCount&&timeNow-trackFearAt<1)return;
 trackFearAt=timeNow;trackFearCount=n;
 for(let i=0;i<g.length;i++)trackFear(g[i]);
 for(let i=0;i<r.length;i++)trackFear(r[i]);}
const SETTINGS_KEY="hell-motel-settings-v1";
const SETTINGS=(()=>{const d={sound:false,soundVol:.8,music:false,musicVol:.6,quality:"balanced",graphics:"cosy",jayV6:false,pictureStyle:false,cosyForceV:0,speed:1,uiSize:"normal",showHint:true,showEvent:true,camZoom:0,gameMode:"Hell Motel"};
 try{const raw=localStorage.getItem(SETTINGS_KEY);if(raw){const v=JSON.parse(raw);if(v&&typeof v==="object"&&!Array.isArray(v))for(const k of Object.keys(d))if(k in v)d[k]=v[k];}}catch(e){}
 d.sound=d.sound===true;d.music=d.music===true;d.showHint=d.showHint!==false;d.showEvent=d.showEvent!==false;
 if(!["fast","balanced","hd"].includes(d.quality))d.quality="balanced";
 /* Jay/Grok: old 2D graphics completely replaced - v7.1 Cosy Hell rooms/furniture + v6 smooth characters are the only in-game art, clamped on every load so a saved classic/hybrid/v6 pick can never resurface. Settings only; saves untouched. */
 if(d.graphics!=="cosy"||!(d.cosyForceV>=4)||d.pictureStyle!==true)d._cosyMigrated=true;
 d.graphics="cosy";d.pictureStyle=true;d.cosyForceV=4;
 
 d.jayV6=true;
 if(![1,2,3].includes(d.speed))d.speed=1;
 if(!["compact","normal","large"].includes(d.uiSize))d.uiSize="normal";
 if(!["Hell Motel","Cosy Hell","Classic Motel"].includes(d.gameMode))d.gameMode="Hell Motel";
 d.soundVol=clamp(+d.soundVol||0,0,1);d.musicVol=clamp(+d.musicVol||0,0,1);
 d.camZoom=(isFinite(+d.camZoom)&&+d.camZoom>=.15&&+d.camZoom<=2.8)?+d.camZoom:0;
 return d;})();
function persistSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(SETTINGS));}catch(e){}}
let cosySessionFallback=false,classicSessionFallback=false; /* session-only smoothness fallback; reopening restores Cosy */
if(SETTINGS._cosyMigrated){delete SETTINGS._cosyMigrated;persistSettings();}
let paused=false,speed=SETTINGS.speed,soundOn=SETTINGS.sound,camX=20,camTarget=20,dragging=null,shake=0,fx=[],floaters=[],ghostThrows=[],timeNow=0;
const REST_FF_MULT=3;
function restingFF(){return !!(S&&S.spirit&&S.spirit.officeResting);}
function effectiveSpeed(){return speed*(restingFF()?REST_FF_MULT:1);}
let speedBtnEl=null,speedBtnLabel="";
function syncSpeedBtn(){const b=speedBtnEl||(speedBtnEl=$("btnSpeed"));if(!b)return;
 const ff=restingFF(),label=(ff?"⏩":"")+effectiveSpeed()+"×";
 if(speedBtnLabel===label)return;
 speedBtnLabel=label;
 b.textContent=label;
 b.title=ff?"Fast-forwarding "+effectiveSpeed()+"× while you rest in the office bed — wake up to stop":"Game speed";
 b.setAttribute("aria-label",b.title);}
let camY=108,camYTarget=108;let drawVisTop=-1e9,drawVisBot=1e9,drawVisLeft=-1e9,drawVisRight=1e9;
function onScreenX(x,w){return x+(w||0)>=drawVisLeft&&x<=drawVisRight;}
let perfScale=(navigator.deviceMemory&&navigator.deviceMemory<=4)?.76:.88,perfEma=16,perfSlowT=0,perfFastT=0,perfCooldownUntil=0,perfWarmUntil=0;
let perfLite=2,perfLiteUntil=0,perfLiteFastSince=0,freezeSticky=false,DRAW_SCALE=1;
const PERF_STEPS=[1,.94,.88,.82,.76,.70,.66,.60,.54];
let perfCeiling=1,fpsEma=60,lite2ClassOn=null;
const LOW_MEM_PHONE=!!(navigator.deviceMemory&&navigator.deviceMemory<=4);
function perfStep(dir){const i=PERF_STEPS.indexOf(perfScale);
 const n=PERF_STEPS[clamp(i+dir,0,PERF_STEPS.length-1)];if(n===perfScale)return false;
 if(dir<0&&n>perfCeiling)return false;
 if(dir>0)perfCeiling=Math.min(perfCeiling,n);
 if(dir<0&&SETTINGS.quality!=="hd"&&((LOW_MEM_PHONE&&n>.88)||(freezeSticky&&n>.88)))return false;
 perfScale=n;perfSlowT=perfFastT=0;perfCooldownUntil=performance.now()+(dir<0?4000:450);  resize(true);return true;}
function perfSample(workMs,frameMs,now){
 if(frameMs>350){
  perfEma=Math.max(perfEma,34);perfLiteUntil=now+9000;perfStep(2);return;}
 if(now<perfWarmUntil)return;
 const load=Math.max(workMs,frameMs>22?Math.min(frameMs,50)*.8:0);
 perfEma=perfEma*.85+load*.15;
 if(perfEma>17.5){perfSlowT+=frameMs;perfFastT=0;
  if(perfSlowT>(perfEma>30?150:perfEma>23?260:450))perfStep(perfEma>38?3:perfEma>26?2:1);}
 else if(perfEma<11.5&&now>=perfCooldownUntil){perfSlowT=0;if(perfScale<PERF_STEPS[0]){perfFastT+=frameMs;if(perfFastT>4000)perfStep(-1);}else perfFastT=0;}
 else{perfSlowT=Math.max(0,perfSlowT-frameMs);perfFastT=0;}}
let roomByIdCache=null,roomByIdRooms=null;
function roomById(id){if(id==null||!S||!S.rooms)return undefined;
 if(roomByIdRooms!==S.rooms||!roomByIdCache||roomByIdCache.size!==S.rooms.length){
  roomByIdRooms=S.rooms;roomByIdCache=new Map();
  for(const r of S.rooms)if(r)roomByIdCache.set(r.id,r);}
 let r=roomByIdCache.get(id);
 if(r===undefined&&S.rooms.some(x=>x&&x.id===id)){
  roomByIdCache=new Map();for(const x of S.rooms)if(x)roomByIdCache.set(x.id,x);r=roomByIdCache.get(id);}
 return r;}
let cleanLastReport="";
let bugErrCaught=0,bugErrCleanAt=0;
window.addEventListener("error",e=>{bugErrCaught++;
 try{console.warn("Hell Motel error caught:",e&&e.message||e);}catch(_){}
 const nowMs=performance.now();
 if(bugErrCaught>=6&&nowMs-bugErrCleanAt>15000){bugErrCleanAt=nowMs;
  try{deepFabricClean(false);}catch(_){}}});
window.addEventListener("unhandledrejection",e=>{bugErrCaught++;
 try{console.warn("Hell Motel promise error caught:",e&&e.reason&&e.reason.message||e&&e.reason||e);}catch(_){}});
function virusBugScan(){
 const extScripts=[...document.querySelectorAll("script[src]")].map(x=>x.getAttribute("src")||"");
 const frames=document.querySelectorAll("iframe,object,embed").length;
 const extRes=[...document.querySelectorAll("img[src],link[href],video[src],audio[src],source[src],form[action]")]
  .map(x=>x.getAttribute("src")||x.getAttribute("href")||x.getAttribute("action")||"")
  .filter(u=>/^https?:\/\//i.test(u)&&!/fonts\.(googleapis|gstatic)\.com/i.test(u));
 const badLinks=[...document.querySelectorAll("a[href]")]
  .filter(x=>/^\s*(javascript|data|vbscript):/i.test(x.getAttribute("href")||"")).length;
 let inlineHandlers=0;
 document.querySelectorAll("*").forEach(el=>{for(const a of el.attributes||[])
  if(/^on/i.test(a.name))inlineHandlers++;});
 let extHosts=[];
 try{extHosts=[...new Set(performance.getEntriesByType("resource").map(r=>r.name)
  .filter(u=>/^https?:\/\//i.test(u)&&!/fonts\.(googleapis|gstatic)\.com/i.test(u)&&!/\/assets\//.test(u))
  .map(u=>{try{return new URL(u).host;}catch(e){return u;}}))];}catch(e){}
 let corrupt=0;const seen=new Set();
 const walk=(v,depth)=>{if(!v||typeof v!=="object"||depth>14||seen.has(v))return;seen.add(v);
  if(Array.isArray(v)){for(const x of v){if(x===null&&depth<=2)corrupt++;walk(x,depth+1);}return;}
  for(const k of Object.keys(v)){const x=v[k];
   if(typeof x==="number"&&!isFinite(x))corrupt++;
   else walk(x,depth+1);}};
 try{walk(S,0);}catch(e){}
 let deadFiles=0;try{deadFiles=pruneDeadSaveFiles(typeof idbLoaded!=="undefined"&&idbLoaded);}catch(e){}
 let excess=0;try{excess=pruneExcessData(false);}catch(e){}
 const slots=[1,2,3].map(n=>{const raw=typeof slotRaw==="function"?slotRaw(n):null;
  return "Slot "+n+" "+(raw?Math.max(1,Math.round(raw.length/1024))+" KB":"empty");}).join(" · ");
 const clean=!extScripts.length&&!frames&&!extRes.length&&!badLinks&&!inlineHandlers&&!extHosts.length;
 const report="🛡️ Virus & bug scan done: "+(clean?"no signs of viruses or outside connections found in these checks — no outside scripts, hidden frames, outside pictures/links/handlers, or calls out to other hosts (only Google Fonts for letters and the game\u2019s own picture).":"⚠️ found "+extScripts.length+" outside script(s), "+frames+" frame(s), "+extRes.length+" outside resource(s), "+badLinks+" bad link(s), "+inlineHandlers+" inline handler(s), outside hosts: "+(extHosts.join(", ")||"none")+".")+
  " 🧹 Corrupt data: "+corrupt+" damaged value(s) in the live motel, "+lastCorruptCleaned+" scrubbed from the save file when it loaded, "+excess+" excess record(s) and "+deadFiles+" dead save file(s) cleaned. "+
  "🐛 Errors caught and survived this session: "+bugErrCaught+". 💾 "+slots+". ⚡ Running at ~"+Math.round(fpsEma)+" fps · picture "+Math.round(perfScale*100)+"% · detail "+(perfLite>=2?"lightest":perfLite===1?"light":"full")+". Rooms, guests, creatures and money untouched.";
 try{logMsg(report,"good");}catch(e){}
 try{if(typeof enteredGame!=="undefined"&&enteredGame)save();}catch(e){}
 return report;}
function pruneInPlace(arr,keep){let w=0;for(let i=0;i<arr.length;i++)if(keep(arr[i]))arr[w++]=arr[i];arr.length=w;return arr;}
let nextPruneAt=30;
function pruneExcessData(manual){
 let removed=0;
 const cap=(arr,n,keepEnd)=>{if(!Array.isArray(arr)||arr.length<=n)return arr;
  removed+=arr.length-n;return keepEnd?arr.slice(-n):arr.slice(0,n);};
 if(Array.isArray(S.guests)){const before=S.guests.length;
  S.guests=S.guests.filter(g=>g&&g.state!=="gone"&&!(g.state==="dead"&&!g.bodyStage&&(g.deadT||0)>7));
  removed+=before-S.guests.length;}
 S.log=cap(S.log,manual?6:12);
 S.marketHist=cap(S.marketHist,192,true);
 if(S.stream)S.stream.captures=cap(S.stream.captures,90);
 S.townVampires=cap(S.townVampires,40,true);
 S.requests=cap(S.requests,30);S.bookings=cap(S.bookings,30);S.arrivalQueue=cap(S.arrivalQueue,30);
 if(S.blackMarket)S.blackMarket.chat=cap(S.blackMarket.chat,8);
 S.mess=cap(S.mess,24);
 if(Array.isArray(S.doorWebs)&&S.doorWebs.length){const before=S.doorWebs.length;
  const roomIds=new Set((S.rooms||[]).map(r=>r.id));
  S.doorWebs=S.doorWebs.filter(w=>w&&w.hp>0&&roomIds.has(w.roomId));
  removed+=before-S.doorWebs.length;}
 if(S.spirit&&Array.isArray(S.spirit.ritualQueue)&&S.spirit.ritualQueue.length){
  const bodyIds=new Set((S.guests||[]).filter(g=>g.state==="dead").map(g=>g.id));
  const seen=new Set(),before=S.spirit.ritualQueue.length;
  S.spirit.ritualQueue=S.spirit.ritualQueue.filter(id=>bodyIds.has(id)&&!seen.has(id)&&(seen.add(id),true));
  removed+=before-S.spirit.ritualQueue.length;}
 for(const k of["lootStorage","pocket","heatFlags"]){const o=S[k];
  if(o&&typeof o==="object")for(const key in o)if(!o[key]){delete o[key];removed++;}}
 if(S.blackMarket&&S.blackMarket.stock)for(const key in S.blackMarket.stock)
  if(!(S.blackMarket.stock[key]>0)){delete S.blackMarket.stock[key];removed++;}
 for(const g of S.guests||[])if(Array.isArray(g.escortSeenBodies)&&g.escortSeenBodies.length>40){
  removed+=g.escortSeenBodies.length-40;g.escortSeenBodies=g.escortSeenBodies.slice(-40);}
 const plainRec=v=>!!(v&&typeof v==="object"&&!Array.isArray(v));
 const dropBad=(arr,keepFn)=>{if(!Array.isArray(arr))return arr;
  const out=arr.filter(x=>plainRec(x)&&(!keepFn||keepFn(x)));
  removed+=arr.length-out.length;return out;};
 S.guests=dropBad(S.guests);S.monsters=dropBad(S.monsters);S.rooms=dropBad(S.rooms);
 S.storage=dropBad(S.storage);S.mess=dropBad(S.mess);S.townVampires=dropBad(S.townVampires);
 S.log=dropBad(S.log,e=>!!String(e.t||e.msg||"").trim());
 S.requests=dropBad(S.requests,r=>!(r.via==="phone"&&typeof r.ttl==="number"&&r.ttl<=0));
 S.bookings=dropBad(S.bookings);S.arrivalQueue=dropBad(S.arrivalQueue);
 const dedupeLive=(arr,key)=>{if(!Array.isArray(arr))return arr;const seen=new Set();
  const out=arr.filter(x=>{const id=x[key];if(typeof id!=="number")return true;
   if(seen.has(id))return false;seen.add(id);return true;});
  removed+=arr.length-out.length;return out;};
 S.guests=dedupeLive(S.guests,"id");S.monsters=dedupeLive(S.monsters,"uid");S.rooms=dedupeLive(S.rooms,"id");
 if(S.stream)S.stream.captures=dropBad(S.stream.captures);
 if(Array.isArray(S.marketHist))S.marketHist=S.marketHist.filter(v=>typeof v==="number"&&isFinite(v));
 for(const k of["cars"])if(Array.isArray(S[k])&&S[k].length){removed+=S[k].length;S[k]=[];}
 if(fx.length>140){removed+=fx.length-140;fx.splice(0,fx.length-140);}
 if(floaters.length>28){removed+=floaters.length-28;floaters.splice(0,floaters.length-28);}
 return removed;}
function deepFabricClean(manual){
 const before={fx:fx.length,floaters:floaters.length,throws:ghostThrows.length,
  mess:Array.isArray(S.mess)?S.mess.length:0};
 fx=[];floaters=[];ghostThrows=[];shake=0;
 const excess=pruneExcessData(manual);
 let deadFiles=0;
 try{deadFiles=pruneDeadSaveFiles(typeof idbLoaded!=="undefined"&&idbLoaded);}catch(e){}
 if(manual&&Array.isArray(S.mess))S.mess=[];
 try{for(const k in glowCache)delete glowCache[k];}catch(e){}
 try{overlayCache.key="";skyGradCache.key="";}catch(e){}
 let labelsTrimmed=0;
 try{if(typeof textSpriteCache!=="undefined"){const over=textSpriteCache.size-140;
  if(over>0){let drop=over;for(const k of textSpriteCache.keys()){textSpriteCache.delete(k);if(--drop<=0)break;}
   labelsTrimmed=over;}}}catch(e){}
 try{weatherCache={key:"",val:null};}catch(e){}
 try{sellArmKey=null;swapFromId=null;}catch(e){}
 if(manual)try{sceneCache.at=0;sceneCache.sig="";}catch(e){}
 if(!manual)perfStep(1);
 try{resize();}catch(e){}
 cleanLastReport="🧹 Deep clean + fabric clean done: "+before.fx+" stuck effects, "+
  before.floaters+" floating words and "+before.throws+" flying things cleared, "+
  excess+" excess record"+(excess===1?"":"s")+" and "+deadFiles+" dead save file"+(deadFiles===1?"":"s")+" removed"+
  (manual?", "+before.mess+" mess scrubbed":"")+
  (labelsTrimmed?", "+labelsTrimmed+" old label picture"+(labelsTrimmed===1?"":"s")+" trimmed":"")+
  ". ⚡ Running at ~"+Math.round(fpsEma)+" fps · picture "+Math.round(perfScale*100)+"% · detail "+(perfLite>=2?"lightest":perfLite===1?"light":"full")+". Rooms, guests, creatures and money untouched.";
 try{logMsg(cleanLastReport,"good");}catch(e){}
 if(manual)try{if(typeof enteredGame!=="undefined"&&enteredGame)save();}catch(e){}
 return cleanLastReport;}
let barBottomCache={t:0,val:84};
function barBottom(){const now=performance.now();
 if(now-barBottomCache.t<400)return barBottomCache.val;
 const bar=$("topBar");
 barBottomCache={t:now,val:bar?Math.round(bar.getBoundingClientRect().bottom):79};
 return barBottomCache.val;}
/* 🔍 Corey "I can't see": start CLOSE and readable (office/ground
   floor big on the phone), remember the zoom he pinches to, and
   never start zoomed right out on the whole tiny motel — pinch
   out in game still fits the whole building whenever he wants. */
/* 🎬 diorama view: entry frames ~2.3 rooms wide (viewW≈440 world
   units) centred on the caretaker, like Corey's concept — rooms,
   furniture and characters readable on a phone. Pinch-out in game
   still fits the whole building (camMinZoom unchanged). Stage
   size, not window size: the canvas is shorter than the window,
   which is why the old formula landed ~5 rooms wide. */
/* stageCssW/H declared here, before first use: camZoom init below calls
   dioramaZoom() at load, and a later `let` (30 chunk) is in TDZ then —
   typeof does not guard TDZ, it threw and killed the start screen. */
let stageCssW=0,stageCssH=0;
function dioramaZoom(viewWTarget){const W=(typeof stageCssW!=="undefined"&&stageCssW)||window.innerWidth||360,
  H=(typeof stageCssH!=="undefined"&&stageCssH)||window.innerHeight||640;
 return H>W?clamp(560*W/(H*(viewWTarget||440)),.52,1.7):1.05;}
function readableZoomFloor(){return dioramaZoom(370);}
function defaultCamZoom(){return dioramaZoom(345);}
let camZoom=(SETTINGS.camZoom>0?Math.max(SETTINGS.camZoom,readableZoomFloor()):defaultCamZoom()),camZoomTarget=camZoom;
let camZoomSaveT=null;
function rememberCamZoom(){if(camZoomSaveT)clearTimeout(camZoomSaveT);
 camZoomSaveT=setTimeout(()=>{camZoomSaveT=null;
  SETTINGS.camZoom=Math.round(camZoomTarget*1000)/1000;persistSettings();},250);}
function viewWorldH(){return 560/camZoomTarget;}
function viewWorldW(){const W=stageCssW||360,H=stageCssH||560;return viewWorldH()*W/H;}
function camMaxX(){return Math.max(0,TOWER.worldRight-viewWorldW());}
function camCenter(x){return clamp(x-viewWorldW()/2,0,camMaxX());}
function camMinY(){return towerTopY()-410;}
function camClampY(y){const lo=camMinY();return clamp(y,lo,Math.max(lo,TOWER.worldBot-viewWorldH()));}
function camMinZoom(){return Math.min(1,560/Math.max(560,TOWER.worldBot-camMinY()));}
function setCamZoom(z,anchorCssX,anchorCssY){
 const W=stageCssW||360,H=stageCssH||560;
 const ax=anchorCssX==null?W/2:anchorCssX,ay=anchorCssY==null?H/2:anchorCssY;
 const oldScale=H*camZoomTarget/560;
 const wx=camTarget+ax/oldScale,wy=camYTarget+ay/oldScale;
 camZoomTarget=clamp(z,camMinZoom(),2.8);rememberCamZoom();
 const newScale=H*camZoomTarget/560;
 camTarget=clamp(wx-ax/newScale,0,camMaxX());
 camYTarget=camClampY(wy-ay/newScale);}
function fitCam(){camZoomTarget=camMinZoom();rememberCamZoom();camYTarget=camMinY();
 camTarget=clamp(camTarget,0,camMaxX());}
function framePlayerNow(){const sp=S&&S.spirit;if(!sp)return;
 if(camZoomTarget<dioramaZoom(345))camZoom=camZoomTarget=dioramaZoom(345);
 camX=camTarget=camCenter(sp.x-128); /* a8: frame sofa..desk lobby hero, caretaker right-of-centre */
 const y=(typeof sp.y==="number")?sp.y:(FLOOR_Y[sp.floor]!=null?FLOOR_Y[sp.floor]:508);
 camY=camYTarget=camClampY(y-viewWorldH()*.58);}
let pcSite="desktop";let liveCamSel=null,liveCamPaintAt=0,liveCamRound=0;let camSection="security";
let liveCamPan=.5,liveCamWide=false,liveCamDragAt=0;    let hellMotelTab="food";  let ritualBatch=null;
let pcOpen=false,pcBooted=false,pcScrollKeep=0,pcScrollReset=false;
let pendingComputerSite=null;let pendingRadioLaptop=false;const RADIO_TABLE_X=930;
function radioTableX(){return RADIO_TABLE_X+itemOff("main","radioTable").dx;} /* walk target slides with the radio table */
let bedConfirmKind=null;
let pcTimerNotifOff=false,pcTimerNotifSeen=false;
let pcBookNotice=null,pcBookNoticeScroll=false;
const PC_DESK_X=1092; /* home spot on the office L table's corner — the office table is rotated back 30° (rot330, the exact angle Corey set) until the computer on it is facing Corey, vertical and upright (rot0); the brown square is deleted, the table's back is laid down flat and lower (officeTableWallV1), the computer sits flush back on the purple wall at the right end of that laid-down back, between the keys board and the filing cabinet (itemPos dx14 dy-6 rot0, officeComputerFlushV1), and the L piece is mirrored to the opposite side from the computer board (out arm down the LEFT, x1058-1090, officeTableMirrorV1) */
let pcBootTimer=null,pcBootDoneTimer=null,pcBootWasPaused=false,pcBootFinishing=false;
let fileOp=null;
let bootMode="office",startupReturn=false,startMenuOpen=false,startPanel=null;
let startModesOpen=false,selectedGameMode=SETTINGS.gameMode||"Hell Motel";
let introStage=null,introTimers=[];
function clearIntroTimers(){introTimers.forEach(t=>clearTimeout(t));introTimers=[];}
function introLater(fn,ms){introTimers.push(setTimeout(fn,ms));}
function introPictureSvg(){
 /* Corey: put the house back how it was before windows were
    taken out — ALL the windows restored: five across the top
    floor and four across the bottom around the door, in the
    splash scene from his screenshot (dark sky, stars, crescent
    moon, bare trees and the VACANCY sign around the motel
    building big in the middle, black devil in the middle red
    window, broken OPEN sign hanging sideways over the door so
    it covers no window). Letterboxed (meet) so the whole
    scene sits inside the monitor screen with black above and
    below, title and prompt underneath. */
 const W=640,H=360;
 const bx=150,bw=340,wallTop=145,groundY=300;
 const winW=46,winH=46,colX=i=>173+i*62;
 const floor1Y=160,floor2Y=230;
 const doorW=56,doorX=colX(2)+winW/2-doorW/2,doorY=242,doorH=groundY-doorY;
 const devilCx=colX(2)+winW/2,devilCy=floor1Y+winH/2;
 const devilK=Math.min(winW/82,winH/104);
 const win=(x,y,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+winW+'" height="'+winH+'" fill="'+fill+'"/>';
 const light=(x,y)=>'<rect class="introRoomLight" x="'+(x+3)+'" y="'+(y+3)+'" width="'+(winW-6)+'" height="'+(winH-6)+'" rx="2" fill="#b8860b"/>';
 let wins="",lights="";
 const topFill=["#342b45","#182238","#2b3854","#182238","#46351f"];
 const botFill=["#182238","#342b45",null,"#182238","#2b3854"];
 for(let i=0;i<5;i++){wins+=win(colX(i),floor1Y,topFill[i]);if(i!==2)lights+=light(colX(i),floor1Y);}
 for(let i=0;i<5;i++){if(botFill[i]){wins+=win(colX(i),floor2Y,botFill[i]);lights+=light(colX(i),floor2Y);}}
 const stars=[[70,52],[128,86],[196,40],[262,66],[352,34],[428,58],[492,42],[540,96],[96,128],[586,150],[44,168],[610,64]]
  .map(pt=>'<circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="1.8" fill="#d8dcea" opacity=".8"/>').join("");
 const tree=x=>'<path d="M'+x+' '+groundY+' L'+x+' 232 M'+x+' 252 L'+(x-24)+' 222 M'+x+' 244 L'+(x+22)+' 214 M'+x+' 232 L'+(x-12)+' 206 M'+x+' 232 L'+(x+14)+' 208" stroke="#0d0d16" stroke-width="6" stroke-linecap="round" fill="none"/>';
 const openW=70,openH=30,openX=doorX-8,openY=doorY-4;
 return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The Abandoned Motel building at night under a crescent moon with bare trees and a VACANCY sign — all nine windows restored, five across the top and four below around the door, a black devil stands in the middle window with a red light on constantly, and a broken OPEN sign hangs sideways flashing">'
 +'<defs><linearGradient id="inSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10182e"/><stop offset="1" stop-color="#232a47"/></linearGradient>'
 +'<linearGradient id="inWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a52"/><stop offset="1" stop-color="#2c2136"/></linearGradient></defs>'
 +'<rect width="'+W+'" height="'+H+'" fill="url(#inSky)"/>'+stars
 +'<circle cx="540" cy="54" r="24" fill="#f4ead2"/><circle cx="526" cy="46" r="21" fill="#131b31"/>'
 +'<rect x="0" y="'+groundY+'" width="'+W+'" height="'+(H-groundY)+'" fill="#10131f"/>'
 +'<path d="M'+(doorX-14)+' '+H+' L'+(doorX+16)+' '+groundY+' L'+(doorX+44)+' '+groundY+' L'+(doorX+74)+' '+H+' Z" fill="#1d2133"/>'
 +tree(96)+tree(552)
 +'<rect x="58" y="192" width="86" height="27" rx="5" fill="#0d1a24" stroke="#3ee6c4" stroke-width="2.5"/>'
 +'<text x="101" y="210" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="15" letter-spacing="2" fill="#3ee6c4">VACANCY</text>'
 +'<rect x="'+bx+'" y="'+wallTop+'" width="'+bw+'" height="'+(groundY-wallTop)+'" fill="url(#inWall)"/>'
 +'<path d="M'+(bx-16)+' '+wallTop+' L'+(W/2)+' 112 L'+(bx+bw+16)+' '+wallTop+' Z" fill="#1c1426"/>'
 +'<rect x="'+(W/2-5)+'" y="108" width="10" height="22" fill="#120d1c"/>'
 +'<rect x="218" y="66" width="204" height="46" rx="9" fill="#20060d" stroke="#9a4a5e" stroke-width="3"/>'
 +'<text x="'+(W/2)+'" y="87" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="20" fill="#c97a8a">ABANDONED</text>'
 +'<text x="'+(W/2)+'" y="106" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="16" letter-spacing="7" fill="#f4ead2">MOTEL</text>'
 +'<g stroke="#120d1c" stroke-width="4">'+wins+'</g>'
 +'<g>'+lights
 +'<rect x="'+(colX(2)+3)+'" y="'+(floor1Y+3)+'" width="'+(winW-6)+'" height="'+(winH-6)+'" fill="#a3131b"/>'
 +'<ellipse cx="'+devilCx+'" cy="'+devilCy+'" rx="'+(winW*.42)+'" ry="'+(winH*.46)+'" fill="rgba(255,42,42,.38)"/></g>'
 +'<g stroke="#6b4a2a" stroke-width="7"><path d="M'+(colX(4)-4)+' '+(floor1Y+6)+' L'+(colX(4)+winW+4)+' '+(floor1Y+winH-6)+' M'+(colX(4)+winW+4)+' '+(floor1Y+6)+' L'+(colX(4)-4)+' '+(floor1Y+winH-6)+'"/></g>'
 +'<g class="introDevil" id="introDevil" role="button" tabindex="0" aria-label="Press the black devil to continue to Hell Motel"><rect x="'+(colX(2)-24)+'" y="'+(floor1Y-24)+'" width="'+(winW+48)+'" height="'+(winH+48)+'" rx="10" fill="rgba(255,255,255,0)"/><g transform="translate('+devilCx+' '+devilCy+') scale('+devilK+') translate(-411 -267)"><g class="devilBody">'
 +'<path d="M384 300 C389 285 399 280 411 280 C423 280 433 285 438 300 Z" fill="#050505"/>'
 +'<path d="M393 252 C379 244 375 228 381 215 C389 229 395 238 401 244 Z" fill="#050505" stroke="rgba(255,70,70,.4)" stroke-width="1.4"/>'
 +'<path d="M429 252 C443 244 447 228 441 215 C433 229 427 238 421 244 Z" fill="#050505" stroke="rgba(255,70,70,.4)" stroke-width="1.4"/>'
 +'<path d="M390 262 L378 254 L386 274 Z" fill="#050505"/><path d="M432 262 L444 254 L436 274 Z" fill="#050505"/>'
 +'<ellipse cx="411" cy="267" rx="23" ry="26" fill="#050505"/>'
 +'<path d="M400 288 L411 300 L422 288 L418 284 L404 284 Z" fill="#050505"/>'
 +'<circle cx="402" cy="266" r="7" fill="rgba(255,42,42,.35)"/><circle cx="420" cy="266" r="7" fill="rgba(255,42,42,.35)"/>'
 +'<ellipse cx="402" cy="266" rx="3.6" ry="2.4" fill="#ff2a2a"/><ellipse cx="420" cy="266" rx="3.6" ry="2.4" fill="#ff2a2a"/>'
 +'<path d="M398 281 Q411 290 424 281" stroke="#ff2a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
 +'<path d="M402 284 L405 284 L403.5 289 Z" fill="#f4ead2"/><path d="M417 284 L420 284 L418.5 289 Z" fill="#f4ead2"/>'
 +'</g></g></g>'
 +'<text x="'+(colX(0)+winW/2)+'" y="'+(floor1Y+winH*.64)+'" text-anchor="middle" font-size="20">🦇</text>'
 +'<rect x="'+bx+'" y="218" width="'+bw+'" height="6" fill="#120d1c"/>'
 +'<rect x="'+doorX+'" y="'+doorY+'" width="'+doorW+'" height="'+doorH+'" fill="#3d0a12" stroke="#120d1c" stroke-width="4"/><circle cx="'+(doorX+doorW-11)+'" cy="'+(doorY+doorH*.52)+'" r="4" fill="#ffc857"/>'
 +'<g class="introOpenSign" transform="rotate(20 '+(openX+openW*.2)+' '+openY+')">'
 +'<path d="M'+(openX+openW*.2)+' '+(openY-14)+' L'+(openX+openW*.2)+' '+openY+'" stroke="#0d0d12" stroke-width="3.5" stroke-dasharray="4 3"/>'
 +'<rect x="'+openX+'" y="'+openY+'" width="'+openW+'" height="'+openH+'" rx="6" fill="#14060a" stroke="#ff5470" stroke-width="3"/>'
 +'<text x="'+(openX+openW/2)+'" y="'+(openY+openH*.7)+'" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="19" letter-spacing="3" fill="#ff7a90">OPE<tspan fill="#5a2430">N</tspan></text>'
 +'<path d="M'+(openX+5)+' '+(openY+6)+' L'+(openX+openW*.45)+' '+(openY+openH*.55)+' L'+(openX+openW*.32)+' '+(openY+openH*.78)+' L'+(openX+openW*.85)+' '+(openY+openH*.9)+'" stroke="rgba(244,234,210,.55)" stroke-width="1.4" fill="none"/>'
 +'<path d="M'+(openX+openW-3)+' '+openY+' q7 '+(openH*.35)+' -2 '+(openH*.65)+'" stroke="#0d0d12" stroke-width="3.5" stroke-dasharray="4 3" fill="none"/>'
 +'</g>'
 +'</svg>';}

const STICKY_WRITE_MS=29*150+220;
function stickyNoteHtml(){
 const line=(txt,off)=>txt.split("").map((c,i)=>c===" "?" "
  :'<span style="--i:'+(off+i)+'">'+c+"</span>").join("");
 return '<span class="stickyWrite" aria-label="made by Lost Boy, edit by Raven">'
  +line("made by Lost Boy",0)+"<br>"+line("edit by Raven",17)+"</span>";}
