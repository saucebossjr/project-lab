// Workout plans. Pick one in the app. Each day lists exercises as [id, name, sets, reps, rest seconds, cue].
// Exercise ids are shared across plans, so your last weights, PRs and the leaderboard carry over.
const CAT={
bp:["Barbell bench press","Shoulder blades back and down, feet planted, bar to mid chest. Safety arms or a spotter. Leave 1 to 2 reps in the tank."],
dbp:["Dumbbell bench press","Elbows about 45 degrees out, lower until the bells are level with your chest. Log each dumbbell, not the pair."],
idb:["Incline dumbbell press","Low incline, palms facing each other or slightly turned in, elbows about 45 degrees out."],
sm:["Smith machine bench press","Set the safety stops just below chest height. Log the plates plus the bar if you know its weight."],
cp:["Chest press machine","Back and head on the pad. Stop when elbows are level with your body."],
ohp:["Overhead press","Squeeze your glutes, ribs down, press straight up and move your head through at the top."],
dsp:["Seated dumbbell shoulder press","Back on the pad, press up and slightly in. Stop short of a hard bounce at the bottom."],
msp:["Shoulder press machine","Seat so the handles start at shoulder height. Press up without shrugging."],
pec:["Pec deck fly","Set the handles so your hands never go behind your shoulders."],
cfl:["Cable fly","Slight bend in the elbows, hug a barrel, squeeze at the middle."],
lat:["Lateral raise","Light. Lead with the elbows and stop at shoulder height."],
tpd:["Triceps pushdown","Elbows pinned at your sides, full lockout, slow return."],
ote:["Overhead triceps extension","Elbows point forward, lower behind your head under control."],
brow:["Barbell row","Hinge to about 45 degrees, flat back, pull the bar to your lower ribs. Don't heave with your hips."],
dbr:["One-arm dumbbell row","Hand and knee on a bench, pull the bell toward your hip, no twisting."],
row:["Chest-supported row machine","Chest on the pad, squeeze shoulder blades. Don't push off your feet."],
pd:["Lat pulldown","Pull to upper chest, never behind the neck. Keep your torso still."],
cg:["Close-grip pulldown","Palms facing each other. Don't let your shoulders get yanked up at the top."],
scr:["Seated cable row","Sit tall, pull to your belly button, pause, control the return."],
fp:["Face pull","Rope to your forehead, elbows high, squeeze the rear delts."],
rev:["Reverse pec deck","Light. Stop when your arms are in line with your shoulders."],
pu:["Pull-up or assisted pull-up","Full hang, chin over the bar. Use assistance so you can hit the rep range."],
dcu:["Dumbbell curl","Elbows stay at your sides, no swinging."],
bcb:["Barbell or EZ-bar curl","Upper arms still, lower slowly."],
bc:["Biceps curl machine","Upper arms stay on the pad."],
ham:["Hammer curl","Palms facing each other, no swinging."],
dl:["Deadlift","Bar over mid foot, flat back, push the floor away. Brace hard and keep the bar against your legs."],
sq:["Barbell squat","Safety pins just below your lowest rep. Brace, knees track over toes, spotter if you can. Build the weight up slowly."],
ssq:["Smith machine squat","Feet slightly forward of the bar, sit back and down, stop at a depth that feels fine."],
gsq:["Goblet squat","Hold one dumbbell at your chest, elbows inside the knees at the bottom."],
lp:["Leg press","Feet shoulder width. Lower through a range that feels fine, don't let your lower back peel off the pad."],
rdl:["Romanian deadlift","Bar against your legs, hips back, back flat. Stop where your hamstrings stretch, not at the floor."],
lc:["Seated leg curl","Pad snug above the heels, hips down, slow on the way back."],
llc:["Lying leg curl","Hips pressed down, curl without lifting your hips."],
le:["Leg extension","Light and controlled with a pause at the top. Skip it if the front of your knee aches."],
cr:["Calf raise","Full stretch at the bottom, pause at the top. Seated or standing, keep it the same each time."],
ht:["Hip thrust","Upper back on a bench, drive through your heels, squeeze at the top."],
pl:["Plank (log seconds in reps)","Straight line from head to heels. Log the seconds in the reps box."]
};
const X=(id,n,reps,rest)=>[id,CAT[id][0],n,reps,rest,CAT[id][1]];
// reps for a lighter, higher-rep version of the same day
const hyp=d=>({name:d.name+" (high reps)",ex:d.ex.map(e=>[e[0],e[1],e[2],String(e[3]).replace(/\d+/g,m=>+m+4),Math.max(45,e[4]-30),e[5]])});

const PUSH={name:"Push",ex:[["dbp","Dumbbell bench press (warm-up)",2,"10-12",60,CAT.dbp[1]],X("bp",4,"4-6",180),X("dsp",3,"8-10",90),X("pec",2,"12-15",60),X("lat",3,"12-15",60),X("tpd",3,"10-12",60)]};
const PULL={name:"Pull",ex:[X("brow",4,"5-8",150),X("dbr",3,"8-12",90),X("pd",3,"8-12",90),X("scr",2,"10-12",75),X("fp",3,"12-15",60),X("dcu",3,"8-12",60)]};
const LEGS={name:"Legs",ex:[X("sq",3,"5-8",150),X("lp",3,"10-15",120),X("rdl",3,"8-10",120),X("lc",3,"10-15",75),X("cr",3,"12-15",60),X("le",2,"12-15",60)]};

const PLANS={
upper:{name:"Seated upper + legs",desc:"Seated and lying machines for chest and triceps, back and biceps, then a legs day.",days:{
A:{name:"Chest + Tris",ex:[
["cp","Chest press machine",4,"8-10",120,"Back and head on the pad. Stop when elbows are level with your body. Partner works any foot pedal."],
["sm","Smith machine bench press",3,"8-10",120,"Set the safety stops just below chest height. Partner loads the plates. Log the plates plus the bar if you know its weight."],
["idb","Incline dumbbell press",3,"8-12",90,"Low incline, palms facing each other, elbows about 45 degrees out. Partner hands you the bells."],
["pec","Pec deck fly",3,"10-12",75,"Set the handles so your hands never go behind your shoulders."],
["lat","Seated lateral raise",3,"12-15",60,"Light. Stop at shoulder height."],
["tm","Triceps extension machine",3,"10-12",75,"Elbows stay on the pad or by your sides. Full lockout, slow return."],
["lte","Lying dumbbell triceps extension",3,"10-12",60,"Light, palms facing in. Only the elbows move."]]},
B:{name:"Back + Bis",ex:[
["pd","Lat pulldown",4,"8-12",120,"Pull to upper chest, never behind the neck. Stay light enough to keep your torso still."],
["row","Chest-supported row machine",4,"8-12",90,"Chest on the pad, squeeze shoulder blades. Don't push off your feet."],
["rev","Reverse pec deck",3,"12-15",60,"Light. Stop when arms are in line with your shoulders."],
["cg","Close-grip pulldown",3,"10-12",90,"Palms facing each other. Don't let your shoulders get yanked up at the top."],
["bc","Biceps curl machine",3,"10-12",75,"Upper arms stay on the pad. Don't slam into the bottom."],
["ham","Seated hammer curl",3,"10-12",60,"Sit upright, no swinging. Partner hands you the bells."]]},
C:{name:"Legs",ex:[
["sq","Barbell squat",4,"5-8",150,"Safety pins just below your lowest rep. Brace, sit between your hips, knees track over toes. Partner spots. Log the plates plus the bar."],
["rdl","Romanian deadlift",3,"6-10",120,"Bar stays against your legs, hips go back, back stays flat. Stop where your hamstrings stretch, not at the floor."],
["lp","Leg press",3,"10-15",120,"Feet shoulder width. Lower until your hips are about to tuck, don't let your lower back peel off the pad. Don't slam the lockout."],
["lc","Seated leg curl",3,"10-15",75,"Pad snug above the heels, hips down. Slow on the way back up."],
["le","Leg extension",3,"10-15",75,"Pause for a second at the top. Control the way down."],
["cr","Calf raise",4,"12-20",60,"Full stretch at the bottom, pause at the top. Standing or seated, keep it the same each time."]]}}},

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
