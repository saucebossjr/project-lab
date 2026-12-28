// Leaderboard, 1v1 and ranks. Body weight stays in localStorage and is never shared.
const LIFTS={sm:"Smith bench",cp:"Chest press",idb:"Incline DB press",pd:"Lat pulldown",row:"Chest-supported row",bc:"Curl machine",sq:"Barbell squat",rdl:"Romanian deadlift",lp:"Leg press",bp:"Barbell bench",dbp:"Dumbbell bench",ohp:"Overhead press",brow:"Barbell row",dl:"Deadlift"};
// One-rep max as a multiple of body weight: the five numbers are Beginner to Elite. rkBounds in ranks.js turns them into tiers.
// Source: strengthlevel.com standards pages ("Bodyweight Ratio" tables, whole community), read 2026-12-11 and 2026-12-12.
// Dumbbell lifts are per dumbbell. The lifts listed here hold their standards. Every other ranked exercise (STD in ranks.js) counts toward its main muscle too.
// The pushdown number is for any pushdown stack, so it is marked rough.
// each group: [key, label, [[lift id, name, {m:[...],f:[...]}, rough?], ...], note]
const GROUPS=[
["chest","Chest",[["bp","Barbell bench press",{m:[.5,1,1.25,1.5,2],f:[.3,.5,.75,1.1,1.45]}],["dbp","Dumbbell bench press",{m:[.2,.35,.5,.7,.9],f:[.1,.2,.3,.45,.6]}],["idb","Incline DB press",{m:[.25,.35,.5,.65,.85],f:[.1,.2,.3,.45,.55]}]]],
["back","Back",[["brow","Barbell row",{m:[.5,.75,1,1.5,1.75],f:[.3,.45,.7,.95,1.25]}],["dbr","One-arm dumbbell row",{m:[.2,.35,.55,.75,1],f:[.15,.25,.35,.45,.6]}],["pd","Lat pulldown",{m:[.5,.75,1,1.5,1.75],f:[.35,.5,.75,.95,1.25]},true]]],
["shoulders","Shoulders",[["ohp","Overhead press",{m:[.35,.55,.8,1.05,1.35],f:[.2,.35,.5,.7,.95]}],["dsp","Dumbbell shoulder press",{m:[.15,.25,.4,.55,.7],f:[.1,.15,.25,.35,.45]}],["lat","DB lateral raise",{m:[.05,.1,.2,.3,.45],f:[.05,.1,.15,.2,.3]}]]],
["biceps","Biceps",[["bcb","Barbell curl",{m:[.25,.4,.6,.8,1.05],f:[.1,.25,.4,.55,.75]}],["ham","Hammer curl",{m:[.1,.2,.3,.4,.55],f:[.1,.15,.2,.25,.35]}]]],
["triceps","Triceps",[["tpd","Triceps pushdown",{m:[.25,.45,.7,1.05,1.4],f:[.15,.25,.45,.7,.95]},true],["lte","Lying DB triceps extension",{m:[.05,.15,.25,.4,.55],f:[.05,.1,.2,.3,.4]}]]],
["quads","Quads",[["sq","Barbell squat",{m:[.75,1.25,1.75,2.25,2.75],f:[.5,.75,1.25,1.75,2.25]}],["lp","Leg press",{m:[1.25,2,2.75,4,5.25],f:[.75,1.5,2.25,3.25,4.5]},true]]],
["hams","Hamstrings + glutes",[["dl","Deadlift",{m:[1,1.5,2,2.5,3.25],f:[.75,1,1.5,2,2.5]}],["rdl","Romanian deadlift",{m:[.75,1,1.5,2,2.75],f:[.5,.75,1,1.5,2]}],["ht","Hip thrust",{m:[.5,1.25,1.75,2.75,3.75],f:[.5,1,1.75,2.5,3.25]}],["llc","Lying leg curl",{m:[.25,.5,.75,1.25,1.5],f:[.25,.4,.6,.85,1.1]}]]],
["calves","Calves",[]]];
const stdOf=id=>{for(const g of GROUPS)for(const l of g[2])if(l[0]==id)return l[2];return STD[id]||null};
// the one muscle group an exercise counts toward: the first main muscle in MUS
function groupOf(id){
 const m=(MUS[id]||"").split(" · ")[0].split(",")[0].toLowerCase();
 return /chest/.test(m)?"chest":/delt|shoulder/.test(m)?"shoulders":/back|lat/.test(m)?"back":/bicep/.test(m)?"biceps":/tricep/.test(m)?"triceps":/quad/.test(m)?"quads":/hamstring|glute/.test(m)?"hams":/calves/.test(m)?"calves":""}
const COUNTS={};for(const id in CAT)if(stdOf(id)&&groupOf(id))(COUNTS[groupOf(id)]=COUNTS[groupOf(id)]||[]).push(id);
const SHARED=[...new Set([...Object.keys(LIFTS),...Object.values(COUNTS).flat().filter(id=>!REPS.has(id))])];

// Epley estimate, reps capped at 12
const e1=s=>{const w=+(s&&s.w),r=Math.min(Math.floor(+(s&&s.r)),12);return w>0&&w<2000&&r>0?(r==1?w:w*(1+r/30)):0};
const topSet=sets=>(sets||[]).reduce((a,s)=>e1(s)>e1(a)?s:a,null);
function mine(){
 const out={};
 for(const id of SHARED){
  const sessions=S.log.map(w=>topSet(w.sets[id])).filter(Boolean); // newest first
  if(sessions.length)out[id]={best:topSet(sessions),start:sessions[sessions.length-1]}}
 const pub=(players||[]).find(p=>p.id==slug((S.me||{}).name||""));
 for(const id of SHARED){
  const p=pub&&pub.lifts[id];
  if(p&&e1(p.best))out[id]={best:topSet([p.best,out[id]&&out[id].best].filter(Boolean)),start:p.start||(out[id]&&out[id].start)||p.best}}
 return out}
// One score that is fair across body weights: the average rank value over the muscle groups someone is ranked in.
// It only uses rank values (already shared), never body weight or raw ratios, so nobody can work out anyone's weight from it.
// It takes at least 5 of the 8 muscle groups, so nobody tops the board on one lift.
const NEED=5;
const ranked=rk=>GROUPS.map(g=>Math.min(36,Math.max(0,Math.floor(+(rk||{})[g[0]])||0))).filter(x=>x>0);
function overallScore(rk){
 const v=ranked(rk);
 return v.length>=NEED?v.reduce((a,b)=>a+b,0)/v.length:null}
// A group's rank averages its two best-ranked exercises, rounded down, or is just the one if only one is ranked.
function topTwo(g){
 return (COUNTS[g[0]]||[]).map(id=>{const b=exBest(id);return {id,...b,n:exRankOf(id,b.ratio)}}).filter(x=>x.n).sort((a,b)=>b.n-a.n||b.max-a.max).slice(0,2)}
const avgRank=t=>t.length?Math.floor(t.reduce((a,x)=>a+x.n,0)/t.length):0;
function rankMap(){const out={};for(const g of GROUPS){const n=avgRank(topTwo(g));if(n)out[g[0]]=n}return out}
// what raises a group's rank: the lower of the two exercises has to reach this rank
function groupNext(t){
 const n=avgRank(t);if(!n||n>=36)return null;
 const low=t[t.length-1],to=t.length==1?n+1:Math.min(36,2*(n+1)-t[0].n);
 return {id:low.id,to,need:rkNextRatio(to-1,stdOf(low.id)[S.me.sex])*(REPS.has(low.id)?1:rkBody(+S.me.bw,S.me.sex))}}
// groups whose rank went up between two rank maps (a first rank counts as a placement)
function rankUps(before,after){const out=[];for(const g of GROUPS){const a=before[g[0]]||0,b=after[g[0]]||0;if(b>a)out.push({k:g[0],label:g[1],from:a,to:b,tierUp:a>0&&rkTier(b)>rkTier(a)})}return out}
function showRankUp(ups,pr){
 ups.sort((a,b)=>(b.tierUp-a.tierUp)||(b.to-a.to));const top=ups[0];
 $("#rankup").style.setProperty("--glow",RCOL[rkTier(top.to)]);
 $("#ru-icon").innerHTML=rkIcon(top.to,132);
 $("#ru-title").textContent=top.from==0?"Placed in "+rkName(top.to):top.tierUp?"Promoted to "+rkName(top.to):"Rank up";
 $("#ru-sub").textContent=top.label+(top.from==0?"":", "+rkName(top.from)+" to "+rkName(top.to));
 const list=$("#ru-list");list.textContent="";
 for(const u of ups){const r=el("div","ru-row"),l=el("span",null,u.label),m=el("span");
  m.innerHTML=(u.from?rkIcon(u.from,26)+'<span style="color:var(--dim);font-size:13px">to</span>':"")+rkIcon(u.to,30);
  const nm=el("span",null,rkName(u.to));nm.style.cssText="font-weight:600;margin-left:6px";m.append(nm);r.append(l,m);list.append(r)}
 if(pr)list.append(el("p","last",pr));
 $("#ru-ok").onclick=()=>{$("#rankup").hidden=true};
 $("#rankup").hidden=false}
// ---- the rank of a single exercise, and what it takes to move up at my body weight ----
const canRank=()=>+(S.me||{}).bw>0&&!!S.me.sex;
// What a set scores: reps for push-ups and pull-ups, otherwise the estimated max. A pull-up set with a weight entered may be
// an old assisted one, so it isn't ranked.
const setMax=(id,s)=>REPS.has(id)?(id=="pu"&&+(s&&s.w)>0?0:Math.min(200,Math.max(0,Math.floor(+(s&&s.r))||0))):e1(s);
const setRatio=(id,s,bw)=>setMax(id,s)/(REPS.has(id)?1:rkBody(bw,S.me.sex));
// my best set ever for an exercise, each one judged by what I weighed that day (today's weight if that wasn't saved)
function exBest(id){
 let best={max:0,ratio:0},top=0;if(!canRank())return best;
 const add=(s,bw)=>{const max=setMax(id,s),ratio=setRatio(id,s,bw);top=Math.max(top,max);if(ratio>best.ratio)best={max,ratio}};
 for(const w of S.log)for(const s of w.sets[id]||[])add(s,+w.bw>0?+w.bw:+S.me.bw);
 // a best saved on GitHub only matters if this phone doesn't have it
 const pub=(players||[]).find(p=>p.id==slug((S.me||{}).name||"")),p=pub&&pub.lifts[id]&&pub.lifts[id].best;
 if(p&&!REPS.has(id)&&e1(p)>top+1e-9)add(p,+S.me.bw);
 return best}
const exRankOf=(id,ratio)=>{const c=stdOf(id);return c&&canRank()?rkFromRatio(ratio,c[S.me.sex]):0};
const rankAt=(id,max)=>canRank()?exRankOf(id,REPS.has(id)?max:max/rkBody(+S.me.bw,S.me.sex)):0; // at today's weight
const exRanks=ids=>Object.fromEntries(ids.map(id=>[id,exRankOf(id,exBest(id).ratio)]));
const exRankUps=(a,b)=>Object.keys(b).filter(id=>b[id]>(a[id]||0)).map(id=>({k:id,label:CAT[id]||exName(id),from:a[id]||0,to:b[id],tierUp:a[id]>0&&rkTier(b[id])>rkTier(a[id])}));
// the lightest weight that ranks up at the plan's rep count, and the reps that would do it at the last weight used
function rankTarget(id,range){
 const c=stdOf(id);if(!c||!canRank())return null;
 const now=exRankOf(id,exBest(id).ratio),goal=now||5; // not ranked yet: aim for the first tier up
 if(now>=36)return {now};
 if(REPS.has(id)){let r=1;while(rankAt(id,r)<=goal)r++;return {now,to:rankAt(id,r),w:0,reps:r,last:0,lastReps:0}}
 const reps=parseInt(range)||8,inc=STEP[id]==2.5?2.5:5,need=rkNextRatio(goal,c[S.me.sex])*rkBody(+S.me.bw,S.me.sex);
 let w=Math.max(inc,Math.floor(need/(e1({w:100,r:reps})/100)/inc)*inc);
 while(rankAt(id,e1({w,r:reps}))<=goal&&w<2000)w+=inc;
 const last=Math.max(0,...(S.last[id]||[]).map(s=>+s.w||0));let r=0;
 if(last>0&&last<w)for(let i=1;i<=12&&!r;i++)if(rankAt(id,e1({w:last,r:i}))>goal)r=i;
 return {now,to:rankAt(id,e1({w,r:reps})),w,reps,last,lastReps:r}}
function exRank(id,range){
 const c=el("div","exrank");
 if(!stdOf(id)){c.append(el("span","cue","No strength standard for this one, so it has no rank. It still earns XP."));return c}
 if(!canRank()){const b=el("button",null,"Add your weight to see your rank");b.onclick=openSettings;c.append(b);return c}
 const t=rankTarget(id,range),lb=w=>w+" lb"+(DUMB.has(id)?" dumbbell":"");
 c.append(rankChip(t.now),el("span",null,t.to?(REPS.has(id)?t.reps+" rep"+(t.reps==1?"":"s")+" in one set"+(id=="pu"?", lb left blank,":""):lb(t.w)+" x "+t.reps)+(t.lastReps?" or "+lb(t.last)+" x "+t.lastReps:"")+" for "+rkName(t.to)+(ROUGH.has(id)?" (rough, machines differ)":""):"Top rank reached."));
 return c}
// my level and the bar to the next one
function levelBox(log){
 const l=levelOf(xpTotal(log)),d=el("div"),h=el("div","lvl"),bar=el("div","xpbar"),i=el("i");
 h.append(el("strong",null,"Level "+l.lvl),el("span","sub",l.into+" / "+l.need+" XP"));
 i.style.width=l.into/l.need*100+"%";bar.append(i);d.append(h,bar);return d}
// a rank badge: the emblem and the rank name
const rankChip=(v,label)=>{const s=el("span","rchip");s.innerHTML=rkIcon(v,28);const t=el("span");t.textContent=(label?label+": ":"")+rkName(v);s.append(t);return s};
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function field(label,input){const l=el("label","field",label);l.style.display="block";l.append(input);return l}
function pick(options,value,on){const s=el("select");for(const [v,t] of options){const o=el("option",null,t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>on(s.value);return s}
function card(title){const c=el("div","card");if(title)c.append(el("h2",null,title));return c}

function profileFields(done){
 const num=(key,label)=>{const i=el("input");i.inputMode="decimal";i.value=S.me[key]||"";i.onchange=()=>{S.me[key]=i.value;save();done()};return field(label,i)};
 const h=el("div","row");h.append(num("ft","Height (ft)"),num("in","Height (in)"));
 return [h,num("bw","Body weight (lb)"),field("Strength standards",pick([["","Choose"],["m","Men's"],["f","Women's"]],S.me.sex||"",v=>{S.me.sex=v;save();done()}))]}

// each person on this phone keeps their own history and profile
function choose(name){
 const old=(S.me||{}).name;
 if(old&&old!=name){
  S.people=S.people||{};S.people[old]={draft:S.draft,last:S.last,log:S.log,warm:S.warm,me:S.me,swap:S.swap||{}};
  Object.assign(S,{swap:{}},S.people[name]||{draft:{},last:{},log:[],warm:[],me:{}})}
 S.me=Object.assign({sex:"",bw:""},S.me,{name});save();
 document.querySelectorAll("#warm input").forEach((c,i)=>c.checked=!!S.warm[i]);render()}
function refresh(){
 const h=$("#synchint");
 if(h){const has=!!token();h.hidden=has&&!syncErr&&!S.dirty;h.textContent=has?(syncErr?"Not synced yet: "+syncErr+" Tap to open Sync and try again.":"Syncing your latest workout. It is saved on this phone either way."):"Sync isn't set up on this phone yet. Tap here to set it up so your stats and history save to GitHub."}
 $("#me").textContent=(S.me&&S.me.name)||"Who are you?";
 if(!$("#v-board").hidden)renderBoard();
 if(!$("#welcome").hidden)renderWelcome();
 if(!$("#v-settings").hidden)renderSettings();
 if(!$("#v-ranks").hidden)renderRanks()}
function showWho(){
 if($("#who"))$("#who").remove();
 const o=el("div"),box=el("div");o.id="who";o.append(box);document.body.append(o);
 const profile=()=>{box.textContent="";box.append(el("h1",null,"Hey "+S.me.name),el("p","sub","Used for your ranks. Stays on this phone."));
  const b=el("button","done-btn","Let's lift");b.onclick=()=>{o.remove();render();refresh()};box.append(...profileFields(()=>{}),b)};
 const go=name=>{choose(name);refresh();profile()};
 box.append(el("h1",null,"Who are you?"),el("p","sub","This phone will remember."));
 for(const n of [...new Set(["Karter","Calvin",...(players||[]).map(p=>p.name),...Object.keys(S.people||{})])]){const b=el("button",null,n);b.onclick=()=>go(n);box.append(b)}
 const name=el("input");name.maxLength=20;const add=el("button",null,"I'm someone new");
 add.onclick=()=>{if(slug(name.value))go(name.value.trim())};
 box.append(field("New name",name),add);
 if(S.me&&S.me.name){const c=el("button",null,"Cancel");c.onclick=()=>o.remove();box.append(c)}}

// the strength ranks card: the flexing figure colored by rank, whose it is, and the rank of each muscle group
function rankCard(rk,opts,who,mine0){
 const c=el("div","card"),h=el("div","rankhead");h.append(el("h2",null,"Strength ranks"));
 if(opts.length>1){const sel=pick(opts,who,v=>{view.rank=v;renderBoard()});sel.setAttribute("aria-label","Whose ranks");h.append(sel)}
 c.append(h);
 const pic=el("div");pic.innerHTML=bodyFigure(rk);c.append(pic);
 const any=Object.keys(rk).length;
 if(!any)c.append(el("p","cue",mine0?"No ranks yet. Add your weight in Settings, then finish a workout.":"No ranks synced for this person yet."));
 for(const g of GROUPS){const l=el("div","line");l.append(el("span",null,g[1]));
  if(rk[g[0]])l.append(rankChip(rk[g[0]]));else l.append(el("span","chip r0","No rank yet"));c.append(l)}
 const key=el("div");key.style.cssText="display:flex;gap:2px;justify-content:space-between;margin-top:10px";
 for(let t=0;t<8;t++){const d=el("div");d.style.textAlign="center";d.innerHTML=rkIcon(t*5+3,36);d.title=RT[t];key.append(d)}
 c.append(key,el("p","cue","Bronze up to Champion. Each tier has divisions 5 up to 1."));
 if(mine0&&!(+S.me.bw>0&&S.me.sex)){const b=el("button","done-btn","Add my weight to get ranked");b.style.marginTop="10px";b.onclick=openSettings;c.append(b)}
 return c}

// get the newest version: drop the saved copies, re-fetch the files fresh, then reload
async function updateApp(){
 try{
  if("serviceWorker" in navigator)for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();
  if(window.caches)for(const k of await caches.keys())await caches.delete(k);
  await Promise.all(["./","index.html","board.js","plans.js","ranks.js","sw.js"].map(u=>fetch(u,{cache:"reload"}).catch(()=>null)));
 }catch(e){}
 location.reload()}
// the copy this phone loaded is older than the one on the server
async function checkForUpdate(){
 try{const a=await fetch("board.js"),b=await fetch("board.js",{cache:"no-cache"});
  const va=a.headers.get("etag")||a.headers.get("last-modified"),vb=b.headers.get("etag")||b.headers.get("last-modified");
  if(va&&vb&&va!==vb)$("#updatehint").hidden=false}catch(e){}}

// settings: who you are, height and weight, and sync
function openSettings(){
 for(const x of document.querySelectorAll("#nav button")){x.classList.remove("on");$("#v-"+x.dataset.v).hidden=true}
 $("#v-settings").hidden=false;$("#title").textContent="Settings";scrollTo(0,0);renderSettings()}
function renderSettings(){
 const box=$("#v-settings");box.textContent="";S.me=S.me||{name:"",sex:"",bw:""};
 const who=card("You");who.append(el("p","cue","Playing as "+(S.me.name||"nobody yet")+"."));
 const sw=el("button",null,"Switch person");sw.style.marginTop="8px";sw.onclick=showWho;who.append(sw);
 who.append(el("p","cue","Height and weight stay on this phone."),...profileFields(renderSettings));
 const wk=card("Workout screen"),lb=el("label"),cb=el("input");cb.type="checkbox";cb.checked=S.one!==false;
 cb.onchange=()=>{S.one=cb.checked;S.step=0;save();render()};lb.append(cb,"Show one exercise at a time");wk.append(lb);
 const app=card("App");app.append(el("p","cue","A Home Screen app can't be pulled down to refresh. Tap this to load the newest version right away."));
 const ub=el("button","done-btn","Update app");ub.onclick=()=>{ub.textContent="Updating...";updateApp()};app.append(ub);
 box.append(who,wk,app,shareCard())}

function renderRanks(){
 const box=$("#v-ranks");box.textContent="";S.me=S.me||{name:"",sex:"",bw:""};
 if(!(+S.me.bw>0&&S.me.sex)){const set=card("Add your weight");set.append(el("p","cue","Ranks compare your lifts to your bodyweight."));const g=el("button","done-btn","Open Settings");g.onclick=openSettings;set.append(g);box.append(set)}
 const lv=card();lv.append(levelBox(S.log),el("p","cue","Every workout earns 100 XP plus 5 for each set, however heavy you lift."));box.append(lv);
 const show=(id,v)=>REPS.has(id)?Math.ceil(v-1e-9)+" reps in one set":"est. max "+Math.ceil(v-1e-9)+" lb"+(DUMB.has(id)?" per dumbbell":"");
 for(const g of GROUPS){
  const t=topTwo(g),n=avgRank(t),x=groupNext(t),c=card(g[1]),ids=COUNTS[g[0]]||[];
  c.append(rankChip(n));
  for(const b of t)c.append(el("p","cue",CAT[b.id]+": "+rkName(b.n)+", "+(REPS.has(b.id)?b.max+" reps":"est. max "+Math.round(b.max)+" lb")+(ROUGH.has(b.id)?" (rough: machines differ)":"")));
  if(!t.length)c.append(el("p","cue","Finish a workout with any of these to get ranked."));
  if(x)c.append(el("p","last",rkName(n+1)+" when "+CAT[x.id]+" reaches "+show(x.id,x.need)));
  const more=el("details");more.append(el("summary",null,"All "+ids.length+" exercises that count"),el("p","cue",ids.map(i=>CAT[i]).join(", ")));c.append(more);
  box.append(c)}
 box.append(el("p","sub","Each muscle's rank is the average of your two best-ranked exercises for it. Ranks are set for natural lifters and adjusted for what you weighed that day. Diamond is already strong for a regular gym-goer. Champion is close to the top 10% of drug-tested powerlifters."))}

// ---- encryption: AES-256-GCM. The key is built into the app, so there is nothing to type. ----
// The source is public, so this keeps the data files unreadable on GitHub but is not secret from anyone who reads this file.
const pass=()=>"bc94b06417407b06f37a3a020841bfb80cffd4388d8f75d9";
const enc8=s=>new TextEncoder().encode(s);
const u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const b64u=a=>{let t="";for(const b of a)t+=String.fromCharCode(b);return btoa(t)};
let keyCache=null;
async function key(){
 const p=pass();if(!p)throw "No key.";
 if(keyCache&&keyCache[0]==p)return keyCache[1];
 const base=await crypto.subtle.importKey("raw",enc8(p),"PBKDF2",false,["deriveKey"]);
 const k=await crypto.subtle.deriveKey({name:"PBKDF2",salt:enc8("saucebossjr/project-lab upper v1"),iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
 keyCache=[p,k];return k}
// the player id is bound in as associated data, so one player's file can't be swapped for another's
async function seal(id,obj){
 const iv=crypto.getRandomValues(new Uint8Array(12)),k=await key();
 const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc8(id)},k,enc8(JSON.stringify(obj)));
 return {v:1,i:b64u(iv),c:b64u(new Uint8Array(ct))}}
async function unseal(id,f){
 const k=await key();
 const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:u8(f.i),additionalData:enc8(id)},k,u8(f.c));
 return JSON.parse(new TextDecoder().decode(pt))}

let players=null,view={lift:"bp",auto:true,rank:"",a:"",b:""};
async function load(){
 const get=async f=>{const r=await fetch("players/"+f,{cache:"no-cache"});if(!r.ok)throw 0;return r.json()};
 // GitHub's API read is fresh, while the published site can lag a minute or two behind a sync
 const fresh=async f=>{const r=await fetch("https://api.github.com/repos/saucebossjr/project-lab/contents/widgets/upper/players/"+f,{headers:{Accept:"application/vnd.github.raw+json"},cache:"no-cache"});if(!r.ok)throw 0;return r.json()};
 const ids=await get("index.json");
 const all=await Promise.all(ids.filter(i=>/^[a-z0-9-]+$/.test(i)).map(i=>fresh(i+".json").catch(()=>get(i+".json")).then(async p=>{if(p&&p.c)p=await unseal(i,p).catch(()=>({locked:1}));return {id:i,name:String(p.name||i).slice(0,20),lifts:p.lifts||{},rk:p.rk&&typeof p.rk=="object"?p.rk:{},xp:Math.max(0,+p.xp||0),log:Array.isArray(p.log)?p.log:[],locked:!!p.locked}}).catch(()=>null)));
 return all.filter(Boolean)}

// ---- sync: write my own stats file straight to GitHub with a token kept on this phone ----
let syncMsg="";
const token=()=>{try{return localStorage.upperToken||""}catch(e){return ""}};
const target=id=>({repo:"saucebossjr/project-lab",path:"widgets/upper/players/"+id+".json"});
const b64=s=>b64u(enc8(s));
function myStats(){
 const id=slug((S.me||{}).name||""),lifts=mine();
 if(!id)throw "Pick who you are first.";
 if(!Object.keys(lifts).length&&!S.log.length)throw "Finish a workout first.";
 return {id,name:S.me.name.trim().slice(0,20),updated:new Date().toLocaleDateString("en-CA"),lifts,rk:rankMap(),xp:xpTotal(S.log),log:(S.log||[]).slice(0,200).map(({at,bw,...w})=>w)}} // body weight (bw) never leaves this phone. The exact workout time (at) stays on this phone, only the date is shared
async function publish(again){
 await key();
 players=await load();
 const sid=slug((S.me||{}).name||""),saved=players.find(p=>p.id==sid);
 if(saved&&!saved.locked)mergeLog(saved.log); // never overwrite a longer saved history with a shorter one
 const st=myStats(),t=target(st.id),url="https://api.github.com/repos/"+t.repo+"/contents/"+t.path;
 const h={Authorization:"Bearer "+token(),Accept:"application/vnd.github+json"};
 const cur=await fetch(url,{headers:h,cache:"no-cache"});
 if(cur.status==401)throw "GitHub rejected the token. Make a new one.";
 if(!cur.ok&&cur.status!=404)throw "GitHub said "+cur.status+".";
 const old=cur.ok?await cur.json():null,sha=old&&old.sha,{id,...data}=st;
 // never overwrite a file this passphrase can't open
 if(old){try{const f=JSON.parse(new TextDecoder().decode(u8(old.content.replace(/\s/g,""))));if(f&&f.c)await unseal(id,f)}catch(e){throw "Your existing file can't be decrypted, so I won't overwrite it."}}
 const file=await seal(id,data);
 const r=await fetch(url,{method:"PUT",headers:{...h,"Content-Type":"application/json"},body:JSON.stringify({message:"Update "+id+" stats",content:b64(JSON.stringify(file)+"\n"),sha})});
 if(r.status==409&&!again)return publish(1); // another sync landed first: reread and try once more
 if(r.status==403||r.status==404)throw "No permission. The token needs to write to "+t.repo+".";
 if(!r.ok)throw "GitHub said "+r.status+".";
 try{localStorage.upperSynced=Date.now()}catch(e){}
 players=await load()}
function rebuildLast(){S.last={};for(const w of S.log)for(const id in w.sets)if(!S.last[id])S.last[id]=w.sets[id]}
// merge a saved history into this phone's, skipping workouts I deleted on purpose
const logKey=w=>w.date+"|"+(w.plan&&w.plan!="upper"?w.plan+":":"")+w.day+"|"+JSON.stringify(w.sets);
function mergeLog(list){
 const ids=new Set(ALLX.map(x=>x[0])),num=v=>String(v==null?"":v).slice(0,8);
 const have=new Set(S.log.map(logKey)),gone=new Set(S.gone||[]);let n=0;
 for(const w of list||[]){
  const plan=w&&PLANS[w.plan]?w.plan:"upper";
  if(!w||!PLANS[plan].days[w.day]||!w.sets||typeof w.sets!="object")continue;
  const sets={};for(const x in w.sets)if(ids.has(x)&&Array.isArray(w.sets[x]))sets[x]=w.sets[x].slice(0,12).map(s=>({w:num(s&&s.w),r:num(s&&s.r)}));
  const c={date:String(w.date).slice(0,20),day:w.day,sets};if(plan!="upper")c.plan=plan;const k=logKey(c);if(+w.at>0)c.at=+w.at;
  if(!have.has(k)&&!gone.has(k)){S.log.push(c);have.add(k);n++}}
 if(n){rebuildLast();save()}
 return n}
// pull my saved history back from GitHub and merge it with what is on this phone
async function restore(){
 const id=slug((S.me||{}).name||"");if(!id)throw "Pick who you are first.";
 await key();players=await load();
 const me=players.find(p=>p.id==id);
 if(!me||me.locked||!me.log.length)throw "Nothing saved on GitHub for you yet.";
 const n=mergeLog(me.log);render();return n}
let syncErr="";
// S.dirty remembers that this phone has changes GitHub hasn't seen. It survives closing the app, and a sync is retried
// when the phone is back online, when the app comes to the front, and at launch.
let syncing=false,syncAgain=false;
function autoSync(){
 if(!token())return;
 if(!S.dirty){S.dirty=Date.now();save()}
 runSync()}
function runSync(){
 if(syncing){syncAgain=true;return}
 syncing=true;
 publish().then(()=>{syncErr="";S.dirty=0;save()}).catch(e=>{
  let m=String(e&&e.message||e);
  if(/^Finish a workout/.test(m)){S.dirty=0;save();return}
  if((e&&e.name=="TypeError")||navigator.onLine===false)m="No signal. Your workout is saved here and will upload when you're back online.";
  syncErr=m
 }).finally(()=>{syncing=false;refresh();if(!$("#v-board").hidden)renderBoard();if(syncAgain){syncAgain=false;runSync()}})}
window.addEventListener("online",()=>{if(S.dirty)autoSync()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.dirty)autoSync()});

// step-by-step token setup, with GitHub pages that fill in what they can
function syncGuide(){
 const g=el("details");g.append(el("summary",null,"How to set up sync (2 minutes)"));
 const link=(href,text)=>{const a=el("a","done-btn",text);a.href=href;a.target="_blank";a.rel="noopener";a.style.cssText="display:flex;align-items:center;justify-content:center;text-decoration:none;color:#fff";return a};
 const list=items=>{const o=el("ol");o.style.cssText="margin:8px 0 12px;padding-left:20px;line-height:1.5";for(const x of items)o.append(el("li",null,x));return o};
 g.append(el("p","cue","A token lets this phone save your stats to GitHub for you. It stays on this phone only. Do this once per phone, in Safari, signed in to your own GitHub."));
 g.append(el("h2",null,"Karter (owns this site)"),link("https://github.com/settings/personal-access-tokens/new?name=Gym+app+sync&description=Saves+my+encrypted+gym+stats&target_name=saucebossjr&expires_in=365&contents=write","Make my token (Karter)"),
  list(["Under Repository access, choose Only select repositories, then project-lab.","Under Permissions, Repository permissions, set Contents to Read and write.","Tap Generate token and copy it. It starts with github_pat_ and shows only once.","Come back here, paste it in the token box below, and tap Sync now."]));
 g.append(el("h2",null,"Calvin and everyone else"),link("https://github.com/settings/tokens/new?scopes=public_repo&description=Gym+app+sync","Make my token (everyone else)"),
  list(["Sign in as yourself. Leave only public_repo ticked and nothing else.","Pick an expiry, then tap Generate token and copy it. It starts with ghp_ and shows only once.","Come back here, paste it in the token box below, and tap Sync now.","You are not the owner of the site, so GitHub needs this older kind of token. It can write to your public repos, so keep it only on your phone."]));
 g.append(el("p","cue","Worked? You will see Synced and your name on the board. Lost the phone? Delete the token at github.com/settings/tokens."));
 return g}

function shareCard(){
 S.me=S.me||{name:"",sex:"",bw:""};
 const c=card("Sync");c.append(el("p","cue","The site is public, but stats are encrypted before they leave this phone. Never body weight."));
 c.append(el("p","last","Sharing as "+(S.me.name||"(pick who you are up top)")));
 const b=el("button",null,"Copy my stats"),note=el("p","cue",syncMsg),out=el("textarea");out.hidden=true;out.rows=6;out.style.width="100%";
 b.style.cssText="display:block;width:100%;margin-top:12px";
 b.onclick=async()=>{
  let text;
  try{const st=myStats(),{id,...data}=st;text="Update my stats on the gym leaderboard. Repo saucebossjr/project-lab, follow widgets/upper/players/README.md.\n"+JSON.stringify({id,enc:await seal(id,data)})}catch(e){note.textContent=String(e);return}
  try{await navigator.clipboard.writeText(text);note.textContent="Copied. Paste it to your Claude."}
  catch(e){out.hidden=false;out.value=text;out.select();note.textContent="Select and copy the text below."}};
 const t=el("input");t.type="password";t.placeholder="GitHub token (stays on this phone)";t.value=token();t.autocomplete="off";
 const tokNote=el("p","cue");
 const tokState=()=>{tokNote.textContent=!t.value.trim()?"No token on this phone yet.":/^(github_pat_|ghp_)/.test(t.value.trim())?"Token saved on this phone.":"That doesn't look like a GitHub token. It should start with github_pat_ or ghp_."};
 t.onchange=()=>{try{localStorage.upperToken=t.value.trim()}catch(e){}tokState();refresh()};tokState();
 const sy=el("button","done-btn","Sync now");
 sy.onclick=async()=>{t.onchange();sy.disabled=true;syncMsg=note.textContent="Syncing...";
  try{if(!token())throw "Paste a GitHub token first, or use Copy my stats below.";await publish();syncErr="";syncMsg="Synced. You're on the board.";refresh()}
  catch(e){syncMsg=note.textContent=String(e&&e.message||e);sy.disabled=false}};
 const rs=el("button",null,"Restore my history from GitHub");rs.style.cssText="display:block;width:100%;margin:8px 0";
 rs.onclick=async()=>{rs.disabled=true;syncMsg=note.textContent="Restoring...";
  try{const n=await restore();syncMsg=note.textContent=n?"Restored "+n+" workout"+(n==1?"":"s")+".":"Already up to date."}
  catch(e){syncMsg=note.textContent=String(e&&e.message||e)}rs.disabled=false};
 let at=0;try{at=+localStorage.upperSynced||0}catch(e){}
 const l=el("p","last",(at?"Last synced "+new Date(at).toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit"})+". ":"Not synced yet. ")+"Sync after each workout happens on its own once a token is saved. It backs up your full history too.");
 c.append(syncGuide(),field("Sync with a token",t),tokNote,sy,rs,l,el("p","cue","No token? Copy your stats and paste them to your Claude instead."),b,note,out);return c}

// ---- PR alert and progress chart ----
const exName=id=>LIFTS[id]||((ALLX.find(x=>x[0]==id)||[])[1])||id;
function prCheck(sets){
 const best=mine(),out=[];
 for(const id in sets){const old=best[id]&&e1(best[id].best),now=e1(topSet(sets[id]));
  if(old&&now>old+1e-9)out.push(exName(id)+" "+Math.round(now)+" lb est. max, up from "+Math.round(old))}
 return out.length?"New PR"+(out.length>1?"s":"")+": "+out.join("; ")+".":""}
const entryTime=w=>+w.at||Date.parse(w.date)||0;
function seriesFor(lift){
 const my=slug((S.me||{}).name||""),COL=["#5b9dff","#ff7a6b","#37c887","#f5b84a"];
 const list=(players||[]).map(p=>({id:p.id,name:p.name,log:p.id==my?S.log:p.log}));
 if(my&&!list.some(x=>x.id==my))list.push({id:my,name:S.me.name,log:S.log});
 list.sort((a,b)=>(b.id==my)-(a.id==my)); // me first, so my line keeps the same color
 return list.map((x,i)=>({name:x.name,color:COL[i%4],pts:(x.log||[]).map(w=>[entryTime(w),e1(topSet(w.sets&&w.sets[lift]))]).filter(p=>p[0]>0&&p[1]>0).sort((a,b)=>a[0]-b[0])}))}
function progressCard(){
 const lift=view.lift,c=card("Progress: "+LIFTS[lift]),ser=seriesFor(lift),all=ser.flatMap(s=>s.pts);
 if(!all.length){c.append(el("p","cue","No logged sets for this lift yet."));return c}
 const W=320,H=190,L=34,R=10,T=10,B=22,ts=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 let t0=Math.min(...ts),t1=Math.max(...ts);if(t1-t0<864e5*2){t0-=864e5;t1+=864e5}
 const lo=Math.floor(Math.min(...ys)*.95/5)*5,hi=Math.ceil(Math.max(...ys)*1.05/5)*5;
 const X=t=>L+(t-t0)/(t1-t0)*(W-L-R),Y=y=>T+(1-(y-lo)/((hi-lo)||1))*(H-T-B),f=n=>n.toFixed(1);
 let g="";
 for(let i=0;i<=3;i++){const v=lo+(hi-lo)*i/3,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${f(y)}" y2="${f(y)}" stroke="#3a3a3c" stroke-width="1"/><text x="${L-4}" y="${f(y+4)}" text-anchor="end" font-size="10" fill="#98989f">${Math.round(v)}</text>`}
 const day=t=>new Date(t).toLocaleDateString(undefined,{month:"short",day:"numeric"});
 g+=`<text x="${L}" y="${H-6}" font-size="10" fill="#98989f">${day(t0)}</text><text x="${W-R}" y="${H-6}" text-anchor="end" font-size="10" fill="#98989f">${day(t1)}</text>`;
 for(const s of ser){if(!s.pts.length)continue;
  g+=`<polyline fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" points="${s.pts.map(p=>f(X(p[0]))+","+f(Y(p[1]))).join(" ")}"/>`+s.pts.map(p=>`<circle cx="${f(X(p[0]))}" cy="${f(Y(p[1]))}" r="3" fill="${s.color}"/>`).join("")}
 const pic=el("div");pic.innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Estimated max over time, one line per person">${g}</svg>`;
 c.append(pic);
 const key=el("div"),top=ser.map(s=>s.pts.length?Math.max(...s.pts.map(p=>p[1])):0);
 ser.forEach((s,i)=>{const ch=el("span","chip",s.name+": "+(top[i]?Math.round(top[i])+" lb":"no data"));ch.style.borderLeft="6px solid "+s.color;ch.style.marginRight="6px";key.append(ch)});
 c.append(key);
 if(ser.length>=2&&top[0]&&top[1]){const d=Math.round(Math.abs(top[0]-top[1]));c.append(el("p","last",d?(top[0]>top[1]?ser[0].name:ser[1].name)+" leads by "+d+" lb est. max":"Dead even"))}
 return c}

function renderBoard(){
 const box=$("#v-board");box.textContent="";S.me=S.me||{name:"",sex:"",bw:""};
 // open on the lift the most people have logged, until someone picks one
 if(view.auto){const n=id=>seriesFor(id).filter(s=>s.pts.length).length;let best="bp";for(const id of Object.keys(LIFTS))if(n(id)>n(best))best=id;view.lift=best}
 {const my=slug((S.me||{}).name||""),opts=(players||[]).map(p=>[p.id,p.name]);
  if(my&&!opts.some(o=>o[0]==my))opts.unshift([my,S.me.name]);
  const who=view.rank&&opts.some(o=>o[0]==view.rank)?view.rank:my;
  const rk=who==my?rankMap():(((players||[]).find(p=>p.id==who)||{}).rk||{});
  box.append(rankCard(rk,opts,who,who==my))}
 if(players&&players.some(p=>p.locked)){const c=card("Locked");c.append(el("p","cue","Some files could not be decrypted."));box.append(c)}
 if(!players){box.append(el("p","sub","Loading..."));return}
 if(!players.length){const c=card("No one yet");c.append(el("p","cue","Open Settings, the gear at the top right, to sync your stats."));box.append(c);return}
 const lift=view.lift,pounds=(p,k="best")=>e1(p.lifts[lift]&&p.lifts[lift][k]);
 box.append(field("Lift",pick(Object.entries(LIFTS),lift,v=>{view.lift=v;view.auto=false;renderBoard()})));
 const table=(title,score,fmt,wait)=>{const c=card(title),rows=players.map(p=>[p,score(p)]).filter(r=>r[1]!=null).sort((x,y)=>y[1]-x[1]);
  if(!rows.length&&!wait)c.append(el("p","cue","No numbers for this lift yet."));
  rows.forEach(([p,v],i)=>{const l=el("div","line");l.append(el("span",null,(i+1)+". "+p.name),el("strong",null,fmt(v)));c.append(l)});
  if(wait)for(const p of players)if(!rows.some(r=>r[0]==p)){const l=el("div","line");l.append(el("span",null,p.name),el("span","sub",wait(p)));c.append(l)}
  box.append(c)};
 {const me0=slug((S.me||{}).name||"");
  table("Overall rank (fair across body weights)",p=>overallScore(p.id==me0?rankMap():p.rk),v=>rkName(Math.round(v))+" ("+v.toFixed(1)+")",p=>ranked(p.id==me0?rankMap():p.rk).length+" of "+NEED+" muscles ranked");
  box.append(el("p","sub","Average rank across every muscle group you are ranked in, once you have at least 5 of the 8. Heavier lifters get no head start, because ranks compare each lift to your own body weight."))}
 {const me0=slug((S.me||{}).name||"");
  table("Level (most workouts)",p=>(p.id==me0?xpTotal(S.log):Math.max(p.xp||0,xpTotal(p.log)))||null,v=>"Level "+levelOf(v).lvl+" ("+v+" XP)")}
 table("Heaviest (raw pounds, not adjusted for body weight)",p=>pounds(p)||null,v=>Math.round(v)+" lb");
 table("Most improved",p=>pounds(p)&&pounds(p,"start")?(pounds(p)/pounds(p,"start")-1)*100:null,v=>(v>=0?"+":"")+v.toFixed(1)+"%");

 const duel=card("1v1");
 if(players.length<2)duel.append(el("p","cue","Needs two people on the board."));
 else{
  const has=id=>players.some(p=>p.id==id);
  if(!has(view.a))view.a=players[0].id;if(!has(view.b))view.b=players[1].id;
  const opts=players.map(p=>[p.id,p.name]);
  duel.append(pick(opts,view.a,v=>{view.a=v;renderBoard()}),pick(opts,view.b,v=>{view.b=v;renderBoard()}));
  const A=players.find(p=>p.id==view.a),B=players.find(p=>p.id==view.b),score=[0,0],rows=[];
  for(const [id,label] of Object.entries(LIFTS)){
   const x=e1(A.lifts[id]&&A.lifts[id].best),y=e1(B.lifts[id]&&B.lifts[id].best),r=el("div","vs");
   if(x&&y&&x!=y)score[x>y?0:1]++;
   r.append(el("span",x>y&&y?"win":null,x?Math.round(x):"-"),el("span","sub",label),el("span",y>x&&x?"win":null,y?Math.round(y):"-"));rows.push(r)}
  const h=el("div","vs");h.append(el("strong",null,score[0]),el("span","sub","lifts won"),el("strong",null,score[1]));duel.append(h,...rows);
  for(const p of [A,B]){const d=el("div");d.style.marginTop="10px";d.append(el("div",null,p.name));
   for(const g of GROUPS){const v=Math.min(36,Math.max(0,Math.floor(+(p.rk||{})[g[0]])||0));if(v)d.append(rankChip(v,g[1]))}duel.append(d)}}
 box.append(duel,progressCard())}

for(const b of document.querySelectorAll("#nav button"))b.onclick=()=>{
 for(const x of document.querySelectorAll("#nav button")){x.classList.toggle("on",x==b);$("#v-"+x.dataset.v).hidden=x!=b}
 $("#v-settings").hidden=true;$("#title").textContent=b.textContent;scrollTo(0,0);
 if(b.dataset.v=="work")render();
 if(b.dataset.v=="ranks")renderRanks();
 if(b.dataset.v=="board"){renderBoard();load().then(p=>{players=p;renderBoard()}).catch(()=>{players=players||[];renderBoard()})}};

$("#me").onclick=showWho;
$("#synchint").onclick=()=>openSettings();
$("#gear").onclick=()=>{if(!$("#v-settings").hidden)$("#nav button[data-v=work]").click();else openSettings()};
// ---- welcome screen on every launch ----
let syncNote="";
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" hr ago":new Date(t).toLocaleDateString(undefined,{month:"short",day:"numeric"})};
function renderWelcome(){
 const name=(S.me||{}).name,t=token();let at=0;try{at=+localStorage.upperSynced||0}catch(e){}
 $("#wtitle").textContent=name?"Welcome back, "+name:"Welcome";
 $("#wlevel").replaceChildren(...(name?[levelBox(S.log)]:[]));
 $("#wsync").textContent=!t?"Sync is off. Open Settings, the gear at the top right, to turn it on.":syncErr?"Your last sync failed. Open Settings to try again.":S.dirty?"Not synced yet. Your workouts are safe on this phone and will upload when you have signal.":syncNote||("Synced"+(at?", last "+ago(at):"")+".");
 const drafting=S.editing!=null||Object.values(S.draft||{}).some(a=>(a||[]).some(x=>x.ok));
 $("#wresume").hidden=!drafting;$("#wresume").textContent=S.editing!=null?"Keep editing your workout":"Continue your workout";
 $("#wask").textContent=drafting?"Or start something else":"What are you training today?"}
function closeWelcome(){$("#welcome").hidden=true}
function openWelcome(){renderWelcome();$("#welcome").hidden=false;scrollTo(0,0)}
// pull my saved history on launch (reads only, writes nothing)
function startupSync(){if(!token())return;if(S.dirty)setTimeout(autoSync,0);restore().then(()=>{syncNote="Synced with GitHub.";renderWelcome()}).catch(e=>{const m=String(e&&e.message||e);syncNote=/Nothing saved/.test(m)?"Sync is on. Nothing saved yet.":"Couldn't reach GitHub. Your workouts are safe on this phone.";renderWelcome()})}
$("#updatehint").onclick=updateApp;$("#wresume").onclick=closeWelcome;$("#wskip").onclick=closeWelcome;$("#change").onclick=openWelcome;
render();refresh();
openWelcome();startupSync();checkForUpdate();
if(!(S.me&&S.me.name))showWho();
load().then(p=>{players=p;refresh()}).catch(()=>{});
