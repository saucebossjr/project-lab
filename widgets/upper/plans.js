// Workout plans. Pick one in the app. Each day lists exercises as [id, name, sets, reps, rest seconds].
// Exercise ids are shared across plans, so your last weights, PRs and the leaderboard carry over.
const CAT={
bp:"Barbell bench press",
dbp:"Dumbbell bench press",
idb:"Incline dumbbell press",
sm:"Smith machine bench press",
cp:"Chest press machine",
ohp:"Overhead press",
dsp:"Seated dumbbell shoulder press",
msp:"Shoulder press machine",
pec:"Pec deck fly",
cfl:"Cable fly",
lat:"Lateral raise",
tpd:"Triceps pushdown",
ote:"Overhead triceps extension",
brow:"Barbell row",
dbr:"One-arm dumbbell row",
row:"Chest-supported row machine",
pd:"Lat pulldown",
cg:"Close-grip pulldown",
scr:"Seated cable row",
fp:"Face pull",
rev:"Reverse pec deck",
pu:"Pull-up or assisted pull-up",
dcu:"Dumbbell curl",
bcb:"Barbell or EZ-bar curl",
bc:"Biceps curl machine",
ham:"Hammer curl",
dl:"Deadlift",
sq:"Barbell squat",
ssq:"Smith machine squat",
gsq:"Goblet squat",
lp:"Leg press",
rdl:"Romanian deadlift",
lc:"Seated leg curl",
llc:"Lying leg curl",
le:"Leg extension",
cr:"Calf raise",
ht:"Hip thrust",
pl:"Plank (log seconds in reps)"
};
const X=(id,n,reps,rest)=>[id,CAT[id],n,reps,rest];
// reps for a lighter, higher-rep version of the same day
const hyp=d=>({name:d.name+" (high reps)",ex:d.ex.map(e=>[e[0],e[1],e[2],String(e[3]).replace(/\d+/g,m=>+m+4),Math.max(45,e[4]-30)])});

const PUSH={name:"Push",ex:[["dbp","Dumbbell bench press (warm-up)",2,"10-12",60],X("bp",4,"4-6",180),X("dsp",3,"8-10",90),X("pec",2,"12-15",60),X("lat",3,"12-15",60),X("tpd",3,"10-12",60)]};
const PULL={name:"Pull",ex:[X("brow",4,"5-8",150),X("dbr",3,"8-12",90),X("pd",3,"8-12",90),X("scr",2,"10-12",75),X("fp",3,"12-15",60),X("dcu",3,"8-12",60)]};
const LEGS={name:"Legs",ex:[X("sq",3,"5-8",150),X("lp",3,"10-15",120),X("rdl",3,"8-10",120),X("lc",3,"10-15",75),X("cr",3,"12-15",60),X("le",2,"12-15",60)]};

const PLANS={
upper:{name:"Seated upper + legs",desc:"Seated and lying machines for chest and triceps, back and biceps, then a legs day.",days:{
A:{name:"Chest + Tris",ex:[
["cp","Chest press machine",4,"8-10",120],
["sm","Smith machine bench press",3,"8-10",120],
["idb","Incline dumbbell press",3,"8-12",90],
["pec","Pec deck fly",3,"10-12",75],
["lat","Seated lateral raise",3,"12-15",60],
["tm","Triceps extension machine",3,"10-12",75],
["lte","Lying dumbbell triceps extension",3,"10-12",60]]},
B:{name:"Back + Bis",ex:[
["pd","Lat pulldown",4,"8-12",120],
["row","Chest-supported row machine",4,"8-12",90],
["rev","Reverse pec deck",3,"12-15",60],
["cg","Close-grip pulldown",3,"10-12",90],
["bc","Biceps curl machine",3,"10-12",75],
["ham","Seated hammer curl",3,"10-12",60]]},
C:{name:"Legs",ex:[
["sq","Barbell squat",4,"5-8",150],
["rdl","Romanian deadlift",3,"6-10",120],
["lp","Leg press",3,"10-15",120],
["lc","Seated leg curl",3,"10-15",75],
["le","Leg extension",3,"10-15",75],
["cr","Calf raise",4,"12-20",60]]}}},

ppl:{name:"Calvin's PPL",desc:"Push, pull, legs, 3 days a week. Strength first on bench, squat and barbell row, then size work.",days:{A:PUSH,B:PULL,C:LEGS}},

ppl6:{name:"PPL, 6 days",desc:"Push, pull, legs twice a week. The second round uses higher reps and lighter weights.",days:{A:PUSH,B:PULL,C:LEGS,D:hyp(PUSH),E:hyp(PULL),F:hyp(LEGS)}},

ul4:{name:"Upper / Lower, 4 days",desc:"Two upper days and two lower days. Every muscle twice a week with rest days between.",days:{
A:{name:"Upper 1",ex:[X("bp",4,"5-8",150),X("brow",4,"6-8",120),X("dsp",3,"8-10",90),X("pd",3,"8-12",90),X("tpd",3,"10-12",60),X("dcu",3,"10-12",60)]},
B:{name:"Lower 1",ex:[X("sq",4,"5-8",150),X("rdl",3,"8-10",120),X("lp",3,"10-15",120),X("lc",3,"10-15",75),X("cr",4,"12-15",60)]},
C:{name:"Upper 2",ex:[X("dbp",4,"8-12",90),X("idb",3,"8-12",90),X("row",3,"8-12",90),X("scr",3,"10-12",75),X("lat",3,"12-15",60),X("fp",3,"12-15",60),X("ote",3,"10-12",60),X("ham",3,"10-12",60)]},
D:{name:"Lower 2",ex:[X("ht",3,"8-12",120),X("gsq",3,"8-12",90),X("llc",3,"10-15",75),X("le",3,"12-15",60),X("cr",4,"12-20",60)]}}},

full3:{name:"Full body, 3 days",desc:"Every session hits the whole body. Good if you can only train three days and want each lift often.",days:{
A:{name:"Full body A",ex:[X("sq",3,"5-8",150),X("bp",3,"5-8",150),X("brow",3,"6-10",120),X("lat",2,"12-15",60),X("pl",3,"30-60",60)]},
B:{name:"Full body B",ex:[X("lp",3,"8-12",120),X("ohp",3,"6-10",120),X("pd",3,"8-12",90),X("rdl",3,"8-10",120),X("dcu",2,"10-12",60),X("tpd",2,"10-12",60)]},
C:{name:"Full body C",ex:[X("gsq",3,"8-12",90),X("dbp",3,"8-10",90),X("dbr",3,"8-12",90),X("lc",3,"10-15",75),X("fp",2,"12-15",60),X("cr",3,"12-15",60)]}}},

split5:{name:"Classic 5-day split",desc:"One muscle group a day: chest, back, shoulders, arms, legs. High volume per muscle.",days:{
A:{name:"Chest",ex:[X("bp",4,"5-8",150),X("idb",3,"8-12",90),X("dbp",3,"8-10",90),X("pec",3,"12-15",60),X("cfl",2,"12-15",60)]},
B:{name:"Back",ex:[X("brow",4,"5-8",150),X("pd",3,"8-12",90),X("dbr",3,"8-12",90),X("scr",3,"10-12",75),X("fp",2,"12-15",60)]},
C:{name:"Shoulders",ex:[X("ohp",4,"5-8",120),X("dsp",3,"8-12",90),X("lat",4,"12-15",60),X("rev",3,"12-15",60)]},
D:{name:"Arms",ex:[X("bcb",3,"8-10",75),X("tpd",3,"10-12",60),X("ham",3,"10-12",60),X("ote",3,"10-12",60),X("dcu",2,"10-12",60)]},
E:{name:"Legs",ex:[X("sq",4,"5-8",150),X("rdl",3,"8-10",120),X("lp",3,"10-15",120),X("lc",3,"10-15",75),X("cr",4,"12-15",60)]}}},

strength:{name:"Strength A / B",desc:"Heavy sets of 5 on the big lifts, alternating two workouts. Add weight every session you hit all reps.",days:{
A:{name:"Strength A",ex:[X("sq",5,"5",180),X("bp",5,"5",180),X("brow",5,"5",150)]},
B:{name:"Strength B",ex:[X("sq",5,"5",180),X("ohp",5,"5",150),X("dl",1,"5",240)]}}},

machines:{name:"Machines and Smith only",desc:"Push, pull, legs using only machines, cables and the Smith machine. Works at any big-box gym.",days:{
A:{name:"Push (machines)",ex:[X("cp",4,"8-10",120),X("sm",3,"8-12",120),X("msp",3,"8-12",90),X("pec",3,"12-15",60),X("lat",3,"12-15",60),X("tpd",3,"10-12",60)]},
B:{name:"Pull (machines)",ex:[X("row",4,"8-12",90),X("pd",4,"8-12",90),X("cg",3,"10-12",90),X("scr",3,"10-12",75),X("rev",3,"12-15",60),X("bc",3,"10-12",60)]},
C:{name:"Legs (machines)",ex:[X("ssq",4,"8-12",120),X("lp",3,"10-15",120),X("lc",3,"10-15",75),X("le",3,"12-15",60),X("ht",3,"8-12",90),X("cr",4,"12-15",60)]}}}
};

// every exercise across all plans, for names and leaderboard ids
const ALLX=[];for(const p of Object.values(PLANS))for(const d of Object.values(p.days))for(const e of d.ex)if(!ALLX.some(x=>x[0]==e[0]))ALLX.push(e);
// weight added when you hit the top of the rep range (default 5)
const STEP={sq:10,rdl:10,lp:10,dl:10,ssq:10,ht:10,idb:2.5,lte:2.5,lat:2.5,ham:2.5,dbp:5,dsp:2.5,dcu:2.5,gsq:5,ote:2.5,pl:0};

// muscles each exercise works: main muscles first, then helpers after the dot
const MUS={
bp:"Chest · triceps, front delts",dbp:"Chest · triceps, front delts",idb:"Upper chest · triceps, front delts",sm:"Chest · triceps, front delts",cp:"Chest · triceps, front delts",
ohp:"Shoulders · triceps, upper chest",dsp:"Shoulders · triceps",msp:"Shoulders · triceps",pec:"Chest",cfl:"Chest",lat:"Side delts",
tpd:"Triceps",ote:"Triceps",tm:"Triceps",lte:"Triceps",
brow:"Back · biceps, rear delts",dbr:"Lats · biceps, rear delts",row:"Mid back · biceps, rear delts",pd:"Lats · biceps",cg:"Lats · biceps",scr:"Mid back · biceps",
fp:"Rear delts, upper back",rev:"Rear delts · upper back",pu:"Lats · biceps",
dcu:"Biceps",bcb:"Biceps",bc:"Biceps",ham:"Biceps, forearms",
dl:"Hamstrings, glutes, back",sq:"Quads · glutes, core",ssq:"Quads · glutes",gsq:"Quads · glutes, core",lp:"Quads · glutes",
rdl:"Hamstrings, glutes · lower back",lc:"Hamstrings",llc:"Hamstrings",le:"Quads",cr:"Calves",ht:"Glutes · hamstrings",pl:"Core"
};
