// Leaderboard, 1v1 and ranks. Body weight stays in localStorage and is never shared.
const LIFTS={sm:"Smith bench",cp:"Chest press",idb:"Incline DB press",pd:"Lat pulldown",row:"Chest-supported row",bc:"Curl machine"};
// One-rep max as a multiple of body weight: Novice..Elite cutoffs start at index 1.
// Source: strengthlevel.com standards pages, read 2026-12-11. Dumbbell lifts are per dumbbell.
const GROUPS=[
["chest","Chest","idb","Incline DB press",{m:[.25,.35,.5,.65,.85],f:[.1,.2,.3,.45,.55]}],
["back","Back","pd","Lat pulldown",{m:[.5,.75,1,1.5,1.75],f:[.35,.5,.75,.95,1.25]},true],
["biceps","Biceps","ham","Hammer curl",{m:[.1,.2,.3,.4,.55],f:[.1,.15,.2,.25,.35]}],
["triceps","Triceps","lte","Lying DB triceps extension",{m:[.05,.15,.25,.4,.55],f:[.05,.1,.2,.3,.4]}],
["shoulders","Shoulders","lat","DB lateral raise",{m:[.05,.1,.2,.3,.45],f:[.05,.1,.15,.2,.3]}]];
const TIERS=["No data","Beginner","Novice","Intermediate","Advanced","Elite"];
const SHARED=[...new Set([...Object.keys(LIFTS),...GROUPS.map(g=>g[2])])];

// Epley estimate, reps capped at 12
const e1=s=>{const w=+(s&&s.w),r=Math.min(Math.floor(+(s&&s.r)),12);return w>0&&w<2000&&r>0?(r==1?w:w*(1+r/30)):0};
const topSet=sets=>(sets||[]).reduce((a,s)=>e1(s)>e1(a)?s:a,null);
function mine(){
 const out={};
 for(const id of SHARED){
  const sessions=S.log.map(w=>topSet(w.sets[id])).filter(Boolean); // newest first
  if(sessions.length)out[id]={best:topSet(sessions),start:sessions[sessions.length-1]}}
 return out}
function rankOf(g,lifts){
 const me=S.me||{},bw=+me.bw,max=e1(lifts[g[2]]&&lifts[g[2]].best);
 if(!(bw>0)||!me.sex||!max)return 0;
 return Math.max(1,g[4][me.sex].filter(x=>max>=x*bw-1e-9).length)}
const chip=(n,label)=>el("span","chip r"+n,label+": "+TIERS[n]);
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function field(label,input){const l=el("label","field",label);l.style.display="block";l.append(input);return l}
function pick(options,value,on){const s=el("select");for(const [v,t] of options){const o=el("option",null,t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>on(s.value);return s}
function card(title){const c=el("div","card");if(title)c.append(el("h2",null,title));return c}

function renderRanks(){
 const box=$("#v-ranks");box.textContent="";S.me=S.me||{name:"",sex:"",bw:""};
 const set=card("About you");set.append(el("p","cue","Body weight and table choice stay on this phone."));
 const bw=el("input");bw.inputMode="decimal";bw.value=S.me.bw;bw.onchange=()=>{S.me.bw=bw.value;save();renderRanks()};
 set.append(field("Body weight (lb)",bw),field("Standards table",pick([["","Choose"],["m","Men's"],["f","Women's"]],S.me.sex,v=>{S.me.sex=v;save();renderRanks()})));
 box.append(set);
 const lifts=mine();
 for(const g of GROUPS){
  const n=rankOf(g,lifts),c=card(g[1]),best=lifts[g[2]]&&e1(lifts[g[2]].best);
  c.style.borderLeft="6px solid";c.style.borderColor=["#30303b","#9a9aa6","#73d39b","#6fb4ff","#b69af7","#ff6b6b"][n];
  c.append(chip(n,n?"Rank "+n:"Rank"),el("p","cue",g[3]+(g[5]?" (rough: machines differ)":"")+(best?" · est. max "+Math.round(best)+" lb":" · finish a workout with this lift")));
  if(n&&n<5)c.append(el("p","last",TIERS[n+1]+" at about "+Math.ceil(g[4][S.me.sex][n]*S.me.bw)+" lb"));
  box.append(c)}
 box.append(el("p","sub","Compared with people who log lifts on Strength Level, not everyone. Elite there is roughly the top 5%."))}

let players=null,view={lift:"sm",a:"",b:""};
async function load(){
 const get=async f=>{const r=await fetch("players/"+f,{cache:"no-cache"});if(!r.ok)throw 0;return r.json()};
 const ids=await get("index.json");
 const all=await Promise.all(ids.filter(i=>/^[a-z0-9-]+$/.test(i)).map(i=>get(i+".json").then(p=>({id:i,name:String(p.name||i).slice(0,20),lifts:p.lifts||{},ranks:p.ranks||{}})).catch(()=>null)));
 return all.filter(Boolean)}

function shareCard(){
 S.me=S.me||{name:"",sex:"",bw:""};
 const c=card("Share my stats");c.append(el("p","cue","Copy, then paste to your Claude. Only your nickname, lifts and ranks are included. The site is public."));
 const name=el("input");name.maxLength=20;name.value=S.me.name;name.oninput=()=>{S.me.name=name.value;save()};
 const names=[...new Set(["Karter","Calvin",...(players||[]).map(p=>p.name)])],other=field("Nickname",name);
 const known=names.includes(S.me.name);other.hidden=!S.me.name||known;
 const who=pick([["","Choose"],...names.map(n=>[n,n]),["+","Someone new"]],known?S.me.name:S.me.name?"+":"",v=>{
  other.hidden=v!="+";S.me.name=v=="+"?"":v;name.value=S.me.name;save()});
 const b=el("button","done-btn","Copy my stats"),note=el("p","cue"),out=el("textarea");out.hidden=true;out.rows=6;out.style.width="100%";
 b.style.marginTop="12px";
 b.onclick=async()=>{
  const id=slug(S.me.name),lifts=mine(),ranks={};
  if(!id){note.textContent="Pick who you are first.";return}
  if(!Object.keys(lifts).length){note.textContent="Finish a workout first.";return}
  for(const g of GROUPS){const n=rankOf(g,lifts);if(n)ranks[g[0]]=n}
  const text="Update my stats on the gym leaderboard. Repo saucebossjr/project-lab, follow widgets/upper/players/README.md.\n"+JSON.stringify({id,name:S.me.name.trim(),updated:new Date().toLocaleDateString('en-CA'),lifts,ranks});
  try{await navigator.clipboard.writeText(text);note.textContent="Copied. Paste it to your Claude."}
  catch(e){out.hidden=false;out.value=text;out.select();note.textContent="Select and copy the text below."}};
 c.append(field("Who are you?",who),other,b,note,out);return c}

function renderBoard(){
 const box=$("#v-board");box.textContent="";
 if(!players){box.append(el("p","sub","Loading..."),shareCard());return}
 if(!players.length){const c=card("No one yet");c.append(el("p","cue","Share your stats below to get on the board."));box.append(c,shareCard());return}
 const lift=view.lift,pounds=(p,k="best")=>e1(p.lifts[lift]&&p.lifts[lift][k]);
 box.append(field("Lift",pick(Object.entries(LIFTS),lift,v=>{view.lift=v;renderBoard()})));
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
 box.append(duel,shareCard())}

for(const b of document.querySelectorAll("#nav button"))b.onclick=()=>{
 for(const x of document.querySelectorAll("#nav button")){x.classList.toggle("on",x==b);$("#v-"+x.dataset.v).hidden=x!=b}
 if(b.dataset.v=="ranks")renderRanks();
 if(b.dataset.v=="board"){renderBoard();load().then(p=>{players=p;renderBoard()}).catch(()=>{players=players||[];renderBoard()})}};
