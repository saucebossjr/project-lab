// Leaderboard, 1v1 and ranks. Body weight stays in localStorage and is never shared.
const LIFTS={sm:"Smith bench",cp:"Chest press",idb:"Incline DB press",pd:"Lat pulldown",row:"Chest-supported row",bc:"Curl machine",sq:"Barbell squat",rdl:"Romanian deadlift",lp:"Leg press",bp:"Barbell bench",dbp:"Dumbbell bench",ohp:"Overhead press",brow:"Barbell row",dl:"Deadlift"};
// One-rep max as a multiple of body weight: the five numbers are the Beginner to Elite cutoffs.
// Source: strengthlevel.com standards pages ("Bodyweight Ratio" tables, whole community), read 2026-12-11 and 2026-12-12.
// Dumbbell lifts are per dumbbell. A group's rank is the best tier across the lifts listed for it.
// Calf raises and the machine presses have no weight standard yet, so they are tracked but not ranked. The pushdown number is for any pushdown stack, so it is marked rough.
// each group: [key, label, [[lift id, name, {m:[...],f:[...]}, rough?], ...], note]
const GROUPS=[
["chest","Chest",[["bp","Barbell bench press",{m:[.5,1,1.25,1.5,2],f:[.3,.5,.75,1.1,1.45]}],["dbp","Dumbbell bench press",{m:[.2,.35,.5,.7,.9],f:[.1,.2,.3,.45,.6]}],["idb","Incline DB press",{m:[.25,.35,.5,.65,.85],f:[.1,.2,.3,.45,.55]}]]],
["back","Back",[["brow","Barbell row",{m:[.5,.75,1,1.5,1.75],f:[.3,.45,.7,.95,1.25]}],["dbr","One-arm dumbbell row",{m:[.2,.35,.55,.75,1],f:[.15,.25,.35,.45,.6]}],["pd","Lat pulldown",{m:[.5,.75,1,1.5,1.75],f:[.35,.5,.75,.95,1.25]},true]]],
["shoulders","Shoulders",[["ohp","Overhead press",{m:[.35,.55,.8,1.05,1.35],f:[.2,.35,.5,.7,.95]}],["dsp","Dumbbell shoulder press",{m:[.15,.25,.4,.55,.7],f:[.1,.15,.25,.35,.45]}],["lat","DB lateral raise",{m:[.05,.1,.2,.3,.45],f:[.05,.1,.15,.2,.3]}]]],
["biceps","Biceps",[["bcb","Barbell curl",{m:[.25,.4,.6,.8,1.05],f:[.1,.25,.4,.55,.75]}],["ham","Hammer curl",{m:[.1,.2,.3,.4,.55],f:[.1,.15,.2,.25,.35]}]]],
["triceps","Triceps",[["tpd","Triceps pushdown",{m:[.25,.45,.7,1.05,1.4],f:[.15,.25,.45,.7,.95]},true],["lte","Lying DB triceps extension",{m:[.05,.15,.25,.4,.55],f:[.05,.1,.2,.3,.4]}]]],
["quads","Quads",[["sq","Barbell squat",{m:[.75,1.25,1.75,2.25,2.75],f:[.5,.75,1.25,1.75,2.25]}],["lp","Leg press",{m:[1.25,2,2.75,4,5.25],f:[.75,1.5,2.25,3.25,4.5]},true]]],
["hams","Hamstrings + glutes",[["dl","Deadlift",{m:[1,1.5,2,2.5,3.25],f:[.75,1,1.5,2,2.5]}],["rdl","Romanian deadlift",{m:[.75,1,1.5,2,2.75],f:[.5,.75,1,1.5,2]}],["ht","Hip thrust",{m:[.5,1.25,1.75,2.75,3.75],f:[.5,1,1.75,2.5,3.25]}],["llc","Lying leg curl",{m:[.25,.5,.75,1.25,1.5],f:[.25,.4,.6,.85,1.1]}]]],
["calves","Calves",[],"Calf raises are tracked but not ranked yet. The source only has bodyweight rep standards."]];
const TIERS=["No data","Beginner","Novice","Intermediate","Advanced","Elite"];
const SHARED=[...new Set([...Object.keys(LIFTS),...GROUPS.flatMap(g=>g[2].map(l=>l[0]))])];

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
// the lift in this group that gives the best tier (ties go to the heavier lift)
function bestOf(g,lifts){
 const me=S.me||{},bw=+me.bw,ok=bw>0&&me.sex;let best={n:0,l:null,max:0};
 for(const l of g[2]){const max=e1(lifts[l[0]]&&lifts[l[0]].best);if(!max)continue;
  const n=ok?Math.max(1,l[2][me.sex].filter(x=>max>=x*bw-1e-9).length):0;
  if(!best.l||n>best.n||(n==best.n&&max>best.max))best={n,l,max}}
 return best}
function rankOf(g,lifts){return bestOf(g,lifts).n}
const chip=(n,label)=>el("span","chip r"+n,label+": "+TIERS[n]);
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function field(label,input){const l=el("label","field",label);l.style.display="block";l.append(input);return l}
function pick(options,value,on){const s=el("select");for(const [v,t] of options){const o=el("option",null,t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>on(s.value);return s}
function card(title){const c=el("div","card");if(title)c.append(el("h2",null,title));return c}

const COLORS=["#2a2f38","#8b95a3","#37c887","#5b9dff","#b184ff","#f5b84a"]; // no data, then gray, green, blue, purple, amber
function profileFields(done){
 const num=(key,label)=>{const i=el("input");i.inputMode="decimal";i.value=S.me[key]||"";i.onchange=()=>{S.me[key]=i.value;save();done()};return field(label,i)};
 const h=el("div","row");h.append(num("ft","Height (ft)"),num("in","Height (in)"));
 return [h,num("bw","Body weight (lb)"),field("Strength standards",pick([["","Choose"],["m","Men's"],["f","Women's"]],S.me.sex||"",v=>{S.me.sex=v;save();done()}))]}

// each person on this phone keeps their own history and profile
function choose(name){
 const old=(S.me||{}).name;
 if(old&&old!=name){
  S.people=S.people||{};S.people[old]={draft:S.draft,last:S.last,log:S.log,warm:S.warm,me:S.me};
  Object.assign(S,S.people[name]||{draft:{},last:{},log:[],warm:[],me:{}})}
 S.me=Object.assign({sex:"",bw:""},S.me,{name});save();
 document.querySelectorAll("#warm input").forEach((c,i)=>c.checked=!!S.warm[i]);render()}
function refresh(){
 const h=$("#synchint");
 if(h){const has=!!token();h.hidden=has&&!syncErr;h.textContent=has?"Your last sync failed: "+syncErr+" Tap to open Sync and try again.":"Sync isn't set up on this phone yet. Tap here to set it up so your stats and history save to GitHub."}
 $("#me").textContent=(S.me&&S.me.name)||"Who are you?";
 if(!$("#v-board").hidden)renderBoard();
 if(!$("#welcome").hidden)renderWelcome();
 if(!$("#v-settings").hidden)renderSettings();
 if(!$("#v-ranks").hidden)renderRanks()}
function showWho(){
 if($("#who"))$("#who").remove();
 const o=el("div"),box=el("div");o.id="who";o.append(box);document.body.append(o);
 const profile=()=>{box.textContent="";box.append(el("h1",null,"Hey "+S.me.name),el("p","sub","Used for your ranks. Stays on this phone."));
  const b=el("button","done-btn","Let's lift");b.onclick=()=>{o.remove();refresh()};box.append(...profileFields(()=>{}),b)};
 const go=name=>{choose(name);refresh();profile()};
 box.append(el("h1",null,"Who are you?"),el("p","sub","This phone will remember."));
 for(const n of [...new Set(["Karter","Calvin",...(players||[]).map(p=>p.name),...Object.keys(S.people||{})])]){const b=el("button",null,n);b.onclick=()=>go(n);box.append(b)}
 const name=el("input");name.maxLength=20;const add=el("button",null,"I'm someone new");
 add.onclick=()=>{if(slug(name.value))go(name.value.trim())};
 box.append(field("New name",name),add);
 if(S.me&&S.me.name){const c=el("button",null,"Cancel");c.onclick=()=>o.remove();box.append(c)}}

// front and back figure, colored by rank
function bodyMap(lifts){
 const n={};for(const g of GROUPS)n[g[0]]=rankOf(g,lifts);
 // shapes are drawn for one half of the body and mirrored
 const half=(x,d,fill)=>[1,-1].map(m=>`<path transform="translate(${x} 0) scale(${m} 1)" d="${d}" ${fill}/>`).join("");
 const base=x=>`<g fill="#232830"><circle cx="${x}" cy="23" r="15"/><rect x="${x-7}" y="34" width="14" height="18"/>`+
  half(x,"M0 48H10C18 54 30 54 40 60C50 64 54 74 53 86L34 90C33 110 27 122 27 136C28 148 31 158 32 170L0 176Z","")+
  half(x,"M40 62C54 66 58 84 60 104C62 118 66 126 68 140C72 154 74 170 76 184C78 195 71 199 67 193C62 178 56 160 52 146C47 134 43 122 41 110C37 96 33 86 34 74Z","")+
  half(x,"M2 170L32 166C36 190 34 214 28 232C31 250 27 266 23 288H12C12 266 7 250 9 232C5 214 2 192 2 170Z","")+"</g>";
 const part=(k,x,d)=>half(x,d,`fill="${COLORS[n[k]]}" stroke="#0e1013" stroke-width="2"`);
 const num=(k,x,y)=>`<text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="700" fill="${n[k]?"#0e1013":"#c5ccd6"}">${n[k]||"–"}</text>`;
 const front=80,back=240,delt="M32 59C47 57 57 68 56 87C49 87 40 80 34 72Z";
 const svg=base(front)+base(back)+
  part("chest",front,"M1 61C13 58 28 59 35 70C39 82 35 93 24 96C13 98 4 95 1 91Z")+part("shoulders",front,delt)+
  part("biceps",front,"M40 82C51 83 57 94 59 108C60 119 56 125 51 124C44 116 38 99 40 82Z")+
  part("back",back,"M0 46L10 51C18 57 27 57 33 63C37 76 34 89 30 101C24 115 13 128 0 135Z")+part("shoulders",back,delt)+
  part("triceps",back,"M39 80C52 83 58 96 60 112C61 123 57 129 52 127C45 117 37 99 39 80Z")+
  [-1,1].map(m=>num("chest",front+m*18,77)+num("shoulders",front+m*45,71)+num("biceps",front+m*50,104)+num("shoulders",back+m*45,71)+num("triceps",back+m*50,105)).join("")+
  part("quads",front,"M4 174L31 170C34 190 33 212 27 229C20 231 13 231 9 229C5 212 4 192 4 174Z")+part("calves",front,"M10 236C16 238 23 238 28 236C29 250 27 266 23 283H13C12 266 10 252 10 236Z")+
  part("hams",back,"M4 174L31 170C34 190 33 212 27 229C20 231 13 231 9 229C5 212 4 192 4 174Z")+part("calves",back,"M10 236C16 238 23 238 28 236C29 250 27 266 23 283H13C12 266 10 252 10 236Z")+
  [-1,1].map(m=>num("quads",front+m*17,205)+num("calves",front+m*17,262)+num("hams",back+m*17,205)+num("calves",back+m*17,262)).join("")+
  num("back",back,88)+
  [["Front",front],["Back",back]].map(([t,x])=>`<text x="${x}" y="306" text-anchor="middle" font-size="12" fill="#98989f">${t}</text>`).join("");
 const c=card("Your strength ranks"),pic=el("div");
 pic.innerHTML=`<svg class="body" viewBox="0 0 320 312" role="img" aria-label="Body diagram of your ranks, listed below">${svg}</svg>`;
 c.append(pic);
 for(const g of GROUPS){const l=el("div","line");l.append(el("span",null,g[1]),el("span","chip r"+n[g[0]],n[g[0]]?n[g[0]]+" of 5: "+TIERS[n[g[0]]]:"No rank yet"));c.append(l)}
 const key=el("div");key.style.marginTop="8px";for(let i=1;i<6;i++)key.append(el("span","chip r"+i,i+" "+TIERS[i]));c.append(key);
 if(!(+S.me.bw>0&&S.me.sex)){const b=el("button","done-btn","Add my weight to get ranked");b.style.marginTop="10px";b.onclick=openSettings;c.append(b)}
 return c}

// get the newest version: drop the saved copies, re-fetch the files fresh, then reload
async function updateApp(){
 try{
  if("serviceWorker" in navigator)for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();
  if(window.caches)for(const k of await caches.keys())await caches.delete(k);
  await Promise.all(["./","index.html","board.js","plans.js","sw.js"].map(u=>fetch(u,{cache:"reload"}).catch(()=>null)));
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
 const lifts=mine();
 for(const g of GROUPS){
  const b=bestOf(g,lifts),n=b.n,c=card(g[1]);
  c.append(chip(n,n?"Rank "+n:"Rank"));
  if(b.l)c.append(el("p","cue",b.l[1]+(b.l[3]?" (rough: machines differ)":"")+", est. max "+Math.round(b.max)+" lb"));
  else c.append(el("p","cue",g[2].length?"Counts: "+g[2].map(l=>l[1]).join(", ")+". Finish a workout with one of these.":(g[3]||"")));
  if(b.l&&n&&n<5)c.append(el("p","last",TIERS[n+1]+" at about "+Math.ceil(b.l[2][S.me.sex][n]*S.me.bw)+" lb"));
  if(b.l&&g[2].length>1)c.append(el("p","cue","Also counts: "+g[2].filter(l=>l!=b.l).map(l=>l[1]).join(", ")));
  box.append(c)}
 box.append(el("p","sub","Compared with people who log lifts on Strength Level, not everyone. Elite there is roughly the top 5%."))}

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

let players=null,view={lift:"bp",auto:true,a:"",b:""};
async function load(){
 const get=async f=>{const r=await fetch("players/"+f,{cache:"no-cache"});if(!r.ok)throw 0;return r.json()};
 // GitHub's API read is fresh, while the published site can lag a minute or two behind a sync
 const fresh=async f=>{const r=await fetch("https://api.github.com/repos/saucebossjr/project-lab/contents/widgets/upper/players/"+f,{headers:{Accept:"application/vnd.github.raw+json"},cache:"no-cache"});if(!r.ok)throw 0;return r.json()};
 const ids=await get("index.json");
 const all=await Promise.all(ids.filter(i=>/^[a-z0-9-]+$/.test(i)).map(i=>fresh(i+".json").catch(()=>get(i+".json")).then(async p=>{if(p&&p.c)p=await unseal(i,p).catch(()=>({locked:1}));return {id:i,name:String(p.name||i).slice(0,20),lifts:p.lifts||{},ranks:p.ranks||{},log:Array.isArray(p.log)?p.log:[],locked:!!p.locked}}).catch(()=>null)));
 return all.filter(Boolean)}

// ---- sync: write my own stats file straight to GitHub with a token kept on this phone ----
let syncMsg="";
const token=()=>{try{return localStorage.upperToken||""}catch(e){return ""}};
const target=id=>({repo:"saucebossjr/project-lab",path:"widgets/upper/players/"+id+".json"});
const b64=s=>b64u(enc8(s));
function myStats(){
 const id=slug((S.me||{}).name||""),lifts=mine(),ranks={};
 if(!id)throw "Pick who you are first.";
 if(!Object.keys(lifts).length)throw "Finish a workout first.";
 for(const g of GROUPS){const n=rankOf(g,lifts);if(n)ranks[g[0]]=n}
 return {id,name:S.me.name.trim().slice(0,20),updated:new Date().toLocaleDateString("en-CA"),lifts,ranks,log:(S.log||[]).slice(0,200)}}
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
function autoSync(){if(token())publish().then(()=>{syncErr="";refresh();if(!$("#v-board").hidden)renderBoard()}).catch(e=>{const m=String(e&&e.message||e);if(!/^Finish a workout/.test(m)){syncErr=m;refresh()}})}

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
 box.append(bodyMap(mine()));
 if(players&&players.some(p=>p.locked)){const c=card("Locked");c.append(el("p","cue","Some files could not be decrypted."));box.append(c)}
 if(!players){box.append(el("p","sub","Loading..."));return}
 if(!players.length){const c=card("No one yet");c.append(el("p","cue","Open Settings, the gear at the top right, to sync your stats."));box.append(c);return}
 const lift=view.lift,pounds=(p,k="best")=>e1(p.lifts[lift]&&p.lifts[lift][k]);
 box.append(field("Lift",pick(Object.entries(LIFTS),lift,v=>{view.lift=v;view.auto=false;renderBoard()})));
 const table=(title,score,fmt)=>{const c=card(title),rows=players.map(p=>[p,score(p)]).filter(r=>r[1]!=null).sort((x,y)=>y[1]-x[1]);
  if(!rows.length)c.append(el("p","cue","No numbers for this lift yet."));
  rows.forEach(([p,v],i)=>{const l=el("div","line");l.append(el("span",null,(i+1)+". "+p.name),el("strong",null,fmt(v)));c.append(l)});box.append(c)};
 table("Heaviest (est. max)",p=>pounds(p)||null,v=>Math.round(v)+" lb");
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
   for(const g of GROUPS){const n=Math.min(5,Math.max(0,Math.floor(+p.ranks[g[0]])||0));d.append(chip(n,g[1]))}duel.append(d)}}
 box.append(duel,progressCard())}

for(const b of document.querySelectorAll("#nav button"))b.onclick=()=>{
 for(const x of document.querySelectorAll("#nav button")){x.classList.toggle("on",x==b);$("#v-"+x.dataset.v).hidden=x!=b}
 $("#v-settings").hidden=true;$("#title").textContent=b.textContent;scrollTo(0,0);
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
 $("#wsync").textContent=!t?"Sync is off. Open Settings, the gear at the top right, to turn it on.":syncErr?"Your last sync failed. Open Settings to try again.":syncNote||("Synced"+(at?", last "+ago(at):"")+".");
 const drafting=S.editing!=null||Object.values(S.draft||{}).some(a=>(a||[]).some(x=>x.ok));
 $("#wresume").hidden=!drafting;$("#wresume").textContent=S.editing!=null?"Keep editing your workout":"Continue your workout";
 $("#wask").textContent=drafting?"Or start something else":"What are you training today?"}
function closeWelcome(){$("#welcome").hidden=true}
function openWelcome(){renderWelcome();$("#welcome").hidden=false;scrollTo(0,0)}
// pull my saved history on launch (reads only, writes nothing)
function startupSync(){if(!token())return;restore().then(()=>{syncNote="Synced with GitHub.";renderWelcome()}).catch(e=>{const m=String(e&&e.message||e);syncNote=/Nothing saved/.test(m)?"Sync is on. Nothing saved yet.":"Couldn't reach GitHub. Your workouts are safe on this phone.";renderWelcome()})}
$("#updatehint").onclick=updateApp;$("#wresume").onclick=closeWelcome;$("#wskip").onclick=closeWelcome;$("#change").onclick=openWelcome;
refresh();
openWelcome();startupSync();checkForUpdate();
if(!(S.me&&S.me.name))showWho();
load().then(p=>{players=p;refresh()}).catch(()=>{});
