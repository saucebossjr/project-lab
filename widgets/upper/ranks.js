// Overwatch-style ranks: eight tiers with five divisions each (5 is the bottom of a tier, 1 the top).
// A rank value v is points + 1, so 0 means unranked. Champion has no divisions.
const RT=["Bronze","Silver","Gold","Platinum","Diamond","Master","Grandmaster","Champion"];
const RCOL=["#b8733a","#b9c4cf","#f0be3a","#5fd6d1","#5aa8ff","#6ddb97","#c47cff","#ff5c5c"];
const rkTier=v=>Math.min(7,Math.floor((v-1)/5));
const rkDiv=v=>rkTier(v)==7?0:5-((v-1)%5);
const rkName=v=>!v?"Unranked":RT[rkTier(v)]+(rkTier(v)==7?"":" "+rkDiv(v));

// Where each tier starts, set for natural lifters. c is Strength Level's Beginner, Novice, Intermediate, Advanced, Elite.
// Those come from people who log their lifts, who are stronger than most gym-goers, so Diamond starts at their Intermediate
// and Master at their Advanced. Champion starts just under Elite, which is close to the top 10% of drug-tested
// powerlifters aged 18-35 (van den Hoek 2024: men bench 1.95, squat 2.83, deadlift 3.25 times body weight).
// Rep-ranked exercises list their eight tier starts directly.
const rkBounds=c=>{if(c.length==8)return c;const at=(i,f)=>c[i]+f*(c[i+1]-c[i]);return [c[0]*.6,at(0,.3),at(0,.7),at(1,.2),c[2],c[3],at(3,.4),at(3,.9)]};
// Strength grows slower than body weight (about weight to the 2/3 power), so standards are read at a 180 lb man or a 140 lb woman
// and scaled from there. This is the weight to multiply a standard by.
const rkBody=(bw,sex)=>{const ref=sex=="f"?140:180;return ref*Math.pow(bw/ref,2/3)};
function rkFromRatio(r,c){
 if(!(r>0))return 0;
 const b=rkBounds(c);r+=1e-9; // landing exactly on a line counts, despite rounding
 if(r>=b[7])return 36;
 if(r<b[0])return 1;
 let t=0;for(let i=0;i<7;i++)if(r>=b[i])t=i;
 return t*5+Math.min(4,Math.floor((r-b[t])/(b[t+1]-b[t])*5+1e-9))+1}
// the multiple of rkBody needed for the next division
function rkNextRatio(v,c){
 if(v>=36)return null;
 const b=rkBounds(c),p=v-1,t=Math.floor(p/5),d=p%5;
 return b[t]+(d+1)/5*(b[t+1]-b[t])}

// the emblem: a shield that gets more ornate with each tier (chevrons, wings, a gem, a crown, a halo)
function rkIcon(v,size){
 size=size||40;
 if(!v)return `<svg width="${size}" height="${size}" viewBox="-12 -4 88 72" aria-hidden="true"><path d="M32 6 L54 13 V34 C54 47 44 56 32 60 C20 56 10 47 10 34 V13 Z" fill="#2a2f38" stroke="#3b4350" stroke-width="2.5"/></svg>`;
 const t=rkTier(v),d=rkDiv(v),c=RCOL[t],id="rg"+(rkIcon.n=(rkIcon.n||0)+1); // a fresh id each time: sharing one with a badge on a hidden screen turns this one black
 const wing=(m,n)=>{const f=`transform="translate(32 0) scale(${m} 1) translate(-32 0)"`;let s="";
  for(let i=0;i<n;i++){const y=14+i*8,l=22+(n-i)*3;s+=`<path ${f} d="M12 ${y} L${12-l/2} ${y-6} L${12-l/2+3} ${y+3} L${12-l/2+1} ${y+3} L${12-l/2+5} ${y+11} L12 ${y+9} Z" fill="url(#${id})" stroke="#0e1013" stroke-opacity=".55" stroke-width="1.2"/>`}return s};
 let o="";
 if(t>=3)o+=wing(1,t>=5?4:3)+wing(-1,t>=5?4:3);
 if(t>=5)o+=`<path d="M18 9 L22 -1 L27 7 L32 -3 L37 7 L42 -1 L46 9 Z" fill="url(#${id})" stroke="#0e1013" stroke-opacity=".6" stroke-width="1.2"/>`;
 o+=`<path d="M32 6 L54 13 V34 C54 47 44 56 32 60 C20 56 10 47 10 34 V13 Z" fill="url(#${id})" stroke="#0e1013" stroke-opacity=".7" stroke-width="2.5"/>`;
 o+=`<path d="M32 12 L49 17.5 V34 C49 44 41 51 32 54.5 C23 51 15 44 15 34 V17.5 Z" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.6"/>`;
 const chev=y=>`<path d="M21 ${y} L32 ${y+8} L43 ${y} L43 ${y+5} L32 ${y+13} L21 ${y+5} Z" fill="#fff" fill-opacity=".92" stroke="#0e1013" stroke-opacity=".35" stroke-width="1"/>`;
 if(t<=3){const n=Math.min(3,t+1);for(let i=0;i<n;i++)o+=chev(22+i*(n==3?7:9)-(n==1?3:n==2?5:6))}
 else{o+=`<path d="M32 21 L42 32 L32 46 L22 32 Z" fill="#fff" fill-opacity=".94" stroke="#0e1013" stroke-opacity=".4" stroke-width="1.2"/><path d="M22 32 H42 M32 21 L28 32 L32 46 M32 21 L36 32 L32 46" fill="none" stroke="${c}" stroke-opacity=".75" stroke-width="1.1"/>`}
 if(t==7)o+=`<circle cx="32" cy="32" r="31" fill="none" stroke="${c}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 4"/><path d="M32 -2 l2 5 5 .5 -4 3.5 1.3 5 -4.3 -2.8 -4.3 2.8 1.3 -5 -4 -3.5 5 -.5 Z" transform="translate(0 -2) scale(.9) translate(3 2)" fill="#fff" fill-opacity=".95"/>`;
 if(d)o+=`<circle cx="32" cy="55" r="7.5" fill="#0e1013" stroke="${c}" stroke-width="2"/><text x="32" y="58.6" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Avenir Next,system-ui,sans-serif">${d}</text>`;
 const g=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".62"/></linearGradient></defs>`;
 return `<svg width="${size}" height="${size*(72/88)*1.22}" viewBox="-12 -4 88 72" role="img" aria-label="${rkName(v)}">${g}${o}</svg>`}

// The figure: a front double biceps and a back pose. Each muscle group is colored by its rank tier.
// Shapes are drawn for one half and mirrored. rk is {group: rank value}.
function bodyFigure(rk){
 rk=rk||{};
 const half=(x,d,a)=>[1,-1].map(m=>`<path transform="translate(${x} 0) scale(${m} 1)" d="${d}" ${a}/>`).join("");
 const skin="#2b313a",edge="#0e1013",line="#0e1013";
 const zone=(k,x,d)=>{const v=rk[k]||0;return half(x,d,`fill="${v?RCOL[rkTier(v)]:"#39414d"}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"`)};
 const tone=(x,d)=>half(x,d,`fill="${skin}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"`);
 const cut=(x,d)=>half(x,d,`fill="none" stroke="${line}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"`);
 const num=(k,x,y)=>{const v=rk[k]||0,d=v?rkDiv(v):0;return `<text x="${x}" y="${y+4}" text-anchor="middle" font-size="14" font-weight="800" font-family="Avenir Next,system-ui,sans-serif" fill="${v?"#0e1013":"#8b95a3"}" paint-order="stroke" stroke="${v?RCOL[rkTier(v)]:"#39414d"}" stroke-width="3.5">${v?(d||"C"):"-"}</text>`};
 const F=118,B=362;
 // shared bits: head, neck, feet, forearms and fists
 const common=x=>`<circle cx="${x}" cy="26" r="15" fill="${skin}" stroke="${edge}" stroke-width="2"/>`+
  tone(x,"M0 38 H7 L9 54 H0Z")+
  tone(x,"M12 300 H32 L36 312 H8Z")+
  tone(x,"M92 70 C104 64 110 52 108 38 L95 36 C95 48 90 58 82 64Z")+
  half(x,"M101 38 C95 36 94 26 99 22 C105 20 111 25 110 33 C109 38 105 40 101 38Z",`fill="${skin}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"`);
 const front=common(F)+
  tone(F,"M2 42 L22 52 L40 58 L34 68 L2 62Z")+
  zone("chest",F,"M2 64 L34 64 C44 70 44 84 38 94 C28 102 12 102 2 96Z")+
  tone(F,"M3 98 L32 96 C34 112 32 128 27 144 L3 148Z")+cut(F,"M3 111 H30 M3 124 H29 M3 137 H27 M3 100 V146")+
  tone(F,"M3 148 L27 144 C33 152 35 160 35 168 L3 172Z")+
  zone("shoulders",F,"M33 57 C43 47 60 49 65 62 C68 74 61 84 51 86 C42 83 36 73 33 64Z")+
  zone("biceps",F,"M60 64 C70 46 94 46 102 62 L101 80 C90 88 70 88 58 82Z")+
  zone("quads",F,"M5 174 L34 170 C39 196 37 220 30 240 C22 243 12 241 7 238 C3 214 3 192 5 174Z")+cut(F,"M20 176 C22 200 22 222 18 238")+
  zone("calves",F,"M9 248 C17 250 27 250 31 248 C34 266 31 284 27 298 H13 C11 284 8 266 9 248Z")+
  num("chest",F-18,80)+num("chest",F+18,80)+num("shoulders",F-50,72)+num("shoulders",F+50,72)+num("biceps",F-80,76)+num("biceps",F+80,76)+num("quads",F-18,206)+num("quads",F+18,206)+num("calves",F-19,272)+num("calves",F+19,272);
 const back=common(B)+
  zone("back",B,"M2 50 L30 56 C46 62 50 84 44 102 C36 122 20 132 2 136Z")+cut(B,"M2 60 V134 M2 78 C14 82 28 80 40 76")+
  zone("shoulders",B,"M33 57 C43 47 60 49 65 62 C68 74 61 84 51 86 C42 83 36 73 33 64Z")+
  zone("triceps",B,"M60 64 C70 46 94 46 102 62 L101 80 C90 88 70 88 58 82Z")+
  tone(B,"M3 134 L26 138 L3 142Z")+
  zone("hams",B,"M3 140 C16 134 34 140 36 154 C37 170 22 178 3 176Z")+
  zone("hams",B,"M5 180 L35 174 C40 198 38 222 31 240 C22 243 12 241 7 238 C3 214 3 196 5 180Z")+cut(B,"M20 182 C22 206 22 224 18 238")+
  zone("calves",B,"M9 248 C17 250 27 250 31 248 C34 266 31 284 27 298 H13 C11 284 8 266 9 248Z")+
  num("back",B,92)+num("shoulders",B-50,72)+num("shoulders",B+50,72)+num("triceps",B-80,76)+num("triceps",B+80,76)+num("hams",B-18,158)+num("hams",B+18,158)+num("hams",B-18,210)+num("hams",B+18,210)+num("calves",B-19,272)+num("calves",B+19,272);
 const lab=(t,x)=>`<text x="${x}" y="330" text-anchor="middle" font-size="12" fill="#98a2b0" font-family="Avenir Next,system-ui,sans-serif">${t}</text>`;
 return `<svg class="body" viewBox="2 0 476 338" role="img" aria-label="Flexing body figure colored by muscle rank, listed below">${front}${back}${lab("Front",F)}${lab("Back",B)}</svg>`}

// Standards for exercises that show their own rank but don't count toward a muscle group's rank (those are in GROUPS, board.js).
// Same source and format: strengthlevel.com "Bodyweight Ratio" tables, whole community, read 2026-12-26. Dumbbell lifts are per dumbbell.
const STD={
sm:{m:[.5,.75,1.25,1.5,2],f:[.25,.45,.7,1,1.4]},
cp:{m:[.5,.75,1,1.5,2],f:[.15,.35,.55,.85,1.2]},
pec:{m:[.5,.75,1,1.5,2],f:[.2,.35,.6,.9,1.2]},
cfl:{m:[.1,.25,.45,.75,1.1],f:[.05,.15,.3,.45,.7]},
msp:{m:[.25,.5,1,1.5,2],f:[.1,.25,.5,.75,1.05]},
tm:{m:[.25,.5,1,1.25,1.75],f:[.2,.4,.6,.9,1.2]},
ote:{m:[.05,.15,.25,.45,.6],f:[.05,.1,.2,.3,.4]},
row:{m:[.5,.75,1.25,1.75,2.5],f:[.25,.5,.75,1.25,1.5]},
cg:{m:[.75,1,1.25,1.5,1.75],f:[.4,.6,.8,1.05,1.3]},
scr:{m:[.5,.75,1,1.5,1.75],f:[.35,.5,.75,1,1.3]},
fp:{m:[.2,.35,.6,.9,1.25],f:[.15,.3,.5,.75,1.05]},
rev:{m:[.25,.5,.75,1.25,1.5],f:[.15,.3,.45,.65,.9]},
dcu:{m:[.1,.15,.3,.4,.55],f:[.05,.1,.2,.3,.4]},
bc:{m:[.3,.5,.7,1,1.35],f:[.15,.25,.4,.6,.8]},
ssq:{m:[.75,1,1.5,2,2.75],f:[.25,.5,1,1.5,2]},
gsq:{m:[.2,.35,.55,.75,1.05],f:[.15,.25,.4,.6,.8]},
lc:{m:[.5,.75,1,1.5,2],f:[.3,.5,.75,1.05,1.4]},
le:{m:[.5,1,1.25,1.75,2.5],f:[.25,.5,1,1.25,1.75]},
cr:{m:[.5,1,1.75,2.75,3.75],f:[.25,.75,1.25,2.25,3]},
ibb:{m:[.5,.75,1,1.5,1.75],f:[.25,.4,.65,.95,1.25]},
dcb:{m:[.75,1,1.25,1.75,2.25],f:[.25,.5,.75,1.25,1.5]},
cgb:{m:[.5,.75,1.25,1.5,2],f:[.3,.5,.75,1.05,1.35]},
dfp:{m:[.15,.3,.45,.6,.85],f:[.1,.2,.3,.4,.5]},
ddb:{m:[.2,.3,.45,.65,.9],f:[.1,.2,.35,.5,.7]},
dfl:{m:[.1,.2,.3,.45,.6],f:[.05,.1,.2,.25,.35]},
idf:{m:[.1,.2,.3,.45,.65],f:[.05,.1,.2,.3,.4]},
arn:{m:[.1,.2,.3,.45,.55],f:[.1,.15,.2,.25,.35]},
psp:{m:[.5,.75,1,1.25,1.75],f:[.35,.5,.7,.9,1.15]},
lmp:{m:[.25,.45,.7,1.05,1.45],f:[.15,.25,.45,.65,.9]},
clr:{m:[.05,.1,.2,.35,.5],f:[.05,.1,.15,.25,.4]},
mlr:{m:[.3,.5,.75,1.1,1.45],f:[.15,.25,.4,.6,.85]},
upr:{m:[.1,.2,.3,.45,.65],f:[.1,.15,.2,.3,.4]},
rpd:{m:[.2,.35,.6,.85,1.15],f:[.15,.25,.4,.6,.8]},
cot:{m:[.15,.3,.55,.8,1.15],f:[.1,.2,.35,.5,.7]},
skc:{m:[.2,.35,.55,.75,1],f:[.1,.2,.3,.5,.65]},
sdm:{m:[.75,1,1.5,2,2.5],f:[.5,.5,1,1.25,1.5]},
kbk:{m:[.05,.1,.25,.35,.5],f:[.05,.1,.15,.25,.3]},
tbr:{m:[.5,.75,1,1.5,2],f:[.25,.4,.7,1,1.35]},
csd:{m:[.15,.3,.45,.7,.95],f:[.1,.2,.35,.5,.65]},
bdr:{m:[.15,.25,.45,.65,.95],f:[.1,.2,.3,.45,.6]},
rgp:{m:[.5,.75,1.25,1.5,2],f:[.4,.6,.8,1.1,1.35]},
sap:{m:[.25,.4,.65,1,1.35],f:[.15,.3,.45,.7,.95]},
drf:{m:[.05,.1,.2,.35,.55],f:[.05,.1,.15,.25,.35]},
crf:{m:[.05,.1,.3,.5,.8],f:[.05,.1,.2,.35,.5]},
ccb:{m:[.25,.4,.65,.95,1.3],f:[.1,.25,.4,.6,.85]},
prc:{m:[.25,.4,.55,.8,1.05],f:[.15,.25,.4,.55,.75]},
idc:{m:[.1,.15,.25,.35,.45],f:[.1,.1,.2,.25,.3]},
con:{m:[.1,.2,.25,.4,.5],f:[.1,.15,.2,.25,.35]},
chc:{m:[.2,.35,.55,.8,1.15],f:[.15,.25,.4,.6,.8]},
rbc:{m:[.15,.3,.5,.75,1],f:[.1,.2,.35,.5,.65]},
hsq:{m:[.75,1.25,2,2.75,3.75],f:[.5,.75,1.5,2.25,3]},
fsq:{m:[.75,1,1.25,1.75,2.25],f:[.5,.75,1,1.25,1.5]},
bsq:{m:[1,1.5,2.25,3.25,4.5],f:[.5,1,1.75,2.5,3.5]},
bss:{m:[.15,.25,.4,.6,.85],f:[.1,.2,.35,.5,.65]},
lun:{m:[.1,.2,.4,.6,.8],f:[.1,.2,.3,.45,.65]},
hlp:{m:[.75,1.5,2.25,3.25,4.25],f:[.5,1,1.75,2.5,3.25]},
tbd:{m:[1.25,1.5,2,2.75,3.25],f:[.75,1,1.5,2,2.5]},
sdl:{m:[1.25,1.75,2.25,2.75,3.5],f:[.75,1,1.5,2,2.5]},
rpl:{m:[1.25,1.75,2.25,3,3.75],f:[.75,1.25,1.75,2.25,3]},
sld:{m:[.75,1.25,1.5,2.25,2.75],f:[.5,.75,1,1.5,2]},
ddl:{m:[.2,.35,.55,.8,1.05],f:[.15,.3,.45,.65,.85]},
gmn:{m:[.25,.75,1,1.5,2.25],f:[.25,.45,.7,1.05,1.4]},
cpt:{m:[.25,.5,.75,1.25,1.75],f:[.15,.35,.65,1,1.45]},
slc:{m:[.1,.3,.55,.95,1.35],f:[.05,.2,.45,.85,1.25]},
bgb:{m:[.5,1,1.75,2.5,3.75],f:[.5,.75,1.5,2.25,3.25]},
sca:{m:[.25,.75,1.25,1.75,2.5],f:[.25,.5,1,1.75,2.25]},
lpc:{m:[1,1.5,2.5,3.75,5],f:[.5,1.25,2,3,4.25]},
dca:{m:[.1,.25,.45,.75,1.1],f:[.1,.2,.35,.55,.8]},
// ranked by reps in one set: Bronze to Champion starts, from Strength Level's rep tables with the same spacing as the weights
psh:{m:[1,9,15,23,39,62,72,85],f:[1,2,5,9,18,31,37,45]},
pu:{m:[1,2,5,8,13,21,25,29],f:[0,1,2,3,6,12,15,18]}
};
const REPS=new Set(["psh","pu"]);
// machines, cables and the Smith machine vary from gym to gym, so their ranks are marked rough
const ROUGH=new Set("sm cp pec cfl msp tm row cg scr fp rev bc ssq lc le cr pd tpd lp llc clr mlr rpd cot sdm rgp sap crf ccb chc hsq bsq hlp cpt slc sca lpc".split(" "));
const DUMB=new Set("dbp idb dsp lat dbr ham lte dcu ote gsq dfp ddb dfl idf arn upr kbk csd bdr drf idc con bss lun ddl dca".split(" "));

// ---- XP and levels: earned by showing up, never by how much you lift ----
// 100 for a workout plus 5 for each set done (up to 30 sets). It is worked out from the history, so past workouts count too.
const xpOf=w=>{const n=Object.values((w&&w.sets)||{}).reduce((a,s)=>a+(Array.isArray(s)?s.length:0),0);return n?100+5*Math.min(30,n):0};
const xpTotal=log=>(log||[]).reduce((a,w)=>a+xpOf(w),0);
// level 2 takes 150 XP, and each level after that takes 50 more than the one before
function levelOf(xp){let lvl=1,need=150,into=Math.max(0,Math.floor(+xp)||0);while(into>=need){into-=need;lvl++;need+=50}return {lvl,into,need}}
