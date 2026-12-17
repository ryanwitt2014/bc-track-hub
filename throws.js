/* BC Track Hub · Throws Development Program (2026–27 winter foundation)
   Loaded after sprints.js / exlib.js. Uses index.html globals: views, SECTIONS, PAGE_GROUPS, ATHLETES, LIFTS, EX, THROW, WINTER, PROG,
   CAL_GROUPS, esc, render, canPost, publishFiles, saving, parseD, iso, today, back, V, meA.
   One foundational program for shot put AND discus; event differences come from technical work with a throwing coach (Mode B).
   Hub data keys: "throws_modes" {date:{HS:{m:"B",tech},JH:{...}}} · "thtests" {athleteId:[{d,...}]} · "throw_events" {id:"SP"|"DT"|"B"}
   · "throw_mods" {id:{note, out}} · "throwers" (existing group list {id:true}).
   Competitive season (Feb 15 →) is intentionally NOT written: build it with the throwing coaches. */
(function(){
"use strict";

/* ---------- styles (re-uses the sprint program's sp-* classes for the same look) ---------- */
const css = `
.th-blk{border:1px solid var(--line);border-radius:6px;padding:8px 10px;display:grid;gap:4px}
.th-blk h4{margin:0;font-size:13px;letter-spacing:.05em;text-transform:uppercase;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.th-blk h4 small{font:12px var(--mono);letter-spacing:0;text-transform:none;color:var(--muted)}
.th-blk.tech{border-color:var(--gold);background:var(--gold-soft)}.th-blk.test{border-color:var(--accent)}
.th-rows{width:100%;border-collapse:collapse;font-size:14px}.th-rows td{padding:5px 6px;border-top:1px solid var(--line);vertical-align:top}.th-rows tr:first-child td{border-top:0}
.th-rows td.rx{font-family:var(--mono);white-space:nowrap}.th-rows .sub{display:block;font-size:12.5px;color:var(--muted)}
.th-rows tr.out td{opacity:.45;text-decoration:line-through}
.th-mode{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.th-mode .chip-a{background:var(--accent);color:var(--accent-ink);font:700 12px var(--body);border-radius:3px;padding:2px 8px}
.th-mode .chip-b{background:var(--gold);color:var(--gold-ink);font:700 12px var(--body);border-radius:3px;padding:2px 8px}
.th-pill{display:inline-block;font:700 11px var(--body);border-radius:3px;padding:1px 6px;background:var(--chip);margin-left:4px;white-space:nowrap}
.th-pill.gate{background:#b4472b;color:#fff}
.th-lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.th-lib .panel{display:grid;gap:4px;align-content:start}.th-lib dl{margin:0;display:grid;grid-template-columns:110px 1fr;gap:3px 8px;font-size:13.5px}.th-lib dt{font-weight:600;color:var(--muted)}.th-lib dd{margin:0}
.th-spark{vertical-align:middle}
.th-tbl input{width:74px;font:13px var(--mono)}.th-tbl input.w{width:56px}.th-tbl td{white-space:nowrap}
.th-best{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.th-best div{background:var(--chip);border-radius:5px;padding:8px 10px;display:grid;gap:2px}.th-best span{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.th-best b{font:600 16px var(--mono)}.th-best i{font-style:normal;font-size:12px}
.th-up{color:#1f7a3a}.th-dn{color:#b4472b}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* ---------- helpers ---------- */
const addDays = (s,n) => { const d = parseD(s); d.setDate(d.getDate()+n); return d; };
const fmt = d => d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
const DAYN = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const store = {get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { if (v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); } catch(e){} }};
const START = "2026-12-01", END = "2027-02-14", JH78 = "2026-12-08", JH6 = "2027-01-05";
// IHSAA Limited Contact Program, fall/spring sports, 2026–27: Mon Dec 7 – Sat Feb 6 (IHSAA calendar, future-dates table). 2 days/week, 2 hours/day.
// Outside it (Dec 1–6 and Feb 8–14) only general conditioning: no event-specific instruction. Confirm with the AD every year.
const LC0 = "2026-12-07", LC1 = "2027-02-06";
const inLC = ds => ds >= LC0 && ds <= LC1;
const ytFind = n => V(n + " exercise demo");
const SRC = {
  ltad:["Lloyd RS, Cronin JB, Faigenbaum AD, et al. NSCA position statement on long-term athletic development. J Strength Cond Res 30(6):1491–1509, 2016.","https://www.nsca.com/education/articles/nsca-position-statement-on-long-term-athletic-development"],
  yrt:["Faigenbaum AD, Kraemer WJ, Blimkie CJR, et al. Youth resistance training: updated position statement paper from the NSCA. J Strength Cond Res 23(5 Suppl):S60–S79, 2009.","https://pubmed.ncbi.nlm.nih.gov/19620931/"],
  bond:["Bondarchuk AP. Transfer of Training in Sports. Ultimate Athlete Concepts, 2007.",""],
  tri:["Dietz C, Peterson B. Triphasic Training: A Systematic Approach to Elite Speed and Explosive Strength Performance. 2012.","https://triphasictraining.com/"],
  holler:["Tony Holler, Feed the Cats (sprint training philosophy: fast, fresh, full recovery, recorded).",""],
  usatf:["USA Track & Field: coaching education and youth resources.","https://www.usatf.org/"],
  ihsaa:["IHSAA calendar: Limited Contact Program dates (fall/spring sports 2026–27: Dec 7 – Feb 6).","https://www.ihsaa.org/sites/default/files/documents/2022-23%20Calendar_0_0.pdf"]};

/* =====================================================================================================
   EXERCISE LIBRARY. One entry per exercise. "help" = How does this help me? (throws-specific);
   "gen" = the general version shown to non-throwers when the same name shows up in a sprint workout.
   share = an existing exercise-library entry (we add throws info to it instead of making a duplicate).
   gate = needs demonstrated competency + a coach's OK. alt = non-throwing / no-equipment swap.
   ===================================================================================================== */
const GRP = {wu:"Warm-up & activation", lower:"Lower-body strength", upper:"Upper-body strength", power:"Explosive power", rot:"Rotational strength & stability", mob:"Mobility"};
const X = (slug, name, al, grp, o) => Object.assign({slug, name, al: al ? al.split("|") : [], grp}, o);
const LIBX = [
 /* ---- warm-up ---- */
 X("walk-lunge-rot","Walking lunges with rotation","walking lunge with rotation|lunges with rotation","wu",{how:"Step into a lunge, then rotate your chest over the front leg. Stand and step through.",eq:"None",dose:"10 yd",rest:"None (warm-up)",cues:"Tall chest|Rotate from the upper back|Front knee over the foot",err:"Twisting at the knee instead of the trunk|Short, wobbly steps",beg:"Stationary split squat with rotation",adv:"Hold a light med ball at your chest",safe:"Controlled speed.",help:"Warms up the hips and upper back in the same split-and-turn pattern you use in the ring.",jh:"Same, 10 yd."}),
 X("inchworm","Inchworms","inchworm","wu",{how:"Hinge down, walk your hands out to a push-up position, then walk your feet up to your hands.",eq:"None",dose:"5",rest:"None",cues:"Long legs|Strong plank at the bottom",err:"Sagging hips in the plank",beg:"Bend your knees more",adv:"Add a push-up at the bottom",safe:"",help:"Loosens your hamstrings and switches on your shoulders and trunk before you lift and throw.",jh:"3–5."}),
 X("def-shuffle-mb","Defensive shuffles with med ball","defensive shuffles with med ball|defensive shuffle|med ball shuffles","wu",{how:"Athletic stance, hold a light med ball at the chest, shuffle sideways without crossing the feet, then shuffle back.",eq:"Light medicine ball",dose:"10 yd each way",rest:"None (warm-up)",cues:"Stay low|Chest up, ball tight|Push off the trail leg",err:"Standing up tall|Feet clicking together",beg:"No ball",adv:"Slightly heavier ball",safe:"Clear lane."}),
 X("lat-band-walk","Lateral band walks","band walks|lateral band walk","wu",{how:"Mini band above the knees or ankles, quarter squat, step sideways keeping tension.",eq:"Mini band",dose:"10 steps/side",rest:"None",cues:"Toes forward|Stay low|Don't let the knees cave",err:"Standing up tall|Feet snapping together",beg:"No band",adv:"Band at the ankles or forefoot",safe:"",help:"Turns on the side hip muscles that keep your knee and pelvis stable when you plant and drive.",jh:"8/side, light band or none."}),
 X("scap-pushup","Scapular push-ups","scap push-ups|scapular push-up","wu",{how:"In a push-up position with straight arms, let your shoulder blades pinch together, then push the floor away.",eq:"None",dose:"10",rest:"None",cues:"Arms stay straight|Push the floor away",err:"Bending the elbows|Hips sagging",beg:"From the knees or on a bench",adv:"Pause 2 sec at the top",safe:"",help:"Wakes up the muscles that keep your shoulder blade stable before pressing and putting.",jh:"8–10, incline OK."}),
 X("bw-squat","Bodyweight squats","bodyweight squat","wu",{how:"Feet about shoulder width, sit down between your heels, stand tall.",eq:"None",dose:"10",rest:"None",cues:"Chest tall|Knees track over toes|Full foot on the floor",err:"Heels lifting|Knees caving in",beg:"Squat to a box",adv:"3-sec lowering",safe:"",help:"Grooves the squat pattern you'll load later and warms up your hips and knees.",jh:"Same."}),
 X("lat-shuffle","Lateral shuffles","lateral shuffle","wu",{how:"Athletic stance, shuffle sideways without crossing your feet.",eq:"None",dose:"2 × 10 yd each way",rest:"None",cues:"Low hips|Push off the trail leg",err:"Bouncing up and down|Crossing the feet",beg:"Slower",adv:"Quick change of direction on a call",safe:"Clear lane.",help:"Warms up the side-to-side push you use to move across the ring.",jh:"Same."}),
 X("trunk-rot","Controlled trunk rotations","trunk rotations|trunk rotation","wu",{how:"Stand tall, arms crossed or out, rotate side to side under control, hips facing forward.",eq:"None",dose:"10 per side",rest:"None",cues:"Hips quiet|Turn from the ribs",err:"Swinging fast and flinging",beg:"Smaller range",adv:"Light med ball held at the chest",safe:"No fast ballistic twisting.",help:"Opens up your upper back so you can separate hips and shoulders when you throw.",jh:"Same."}),
 X("lat-lunge","Lateral lunges","lateral lunge|side lunges","wu",{how:"Big step to the side, sit into that hip, keep the other leg straight, push back to the middle.",eq:"None",dose:"5 per side",rest:"None",cues:"Sit back into the hip|Heel stays down|Chest up",err:"Knee caving|Bending at the waist",beg:"Smaller step, hold a rail",adv:"Hold a light weight at the chest",safe:"",help:"Loosens your groin and trains the side-to-side strength you need in the back of the ring.",jh:"Same."}),
 /* ---- lower body ---- */
 X("goblet-squat","Goblet squat","goblet squats|goblet squat","lower",{how:"Hold a dumbbell or kettlebell against your chest, sit down between your heels, stand tall.",eq:"Dumbbell or kettlebell",dose:"2–3 × 8–10",rest:"90 sec",cues:"Bell glued to your chest|Elbows inside the knees|Drive the floor away",err:"Heels lifting|Chest dropping|Knees caving",beg:"Bodyweight box squat",adv:"Back squat or front squat once your coach clears it",safe:"Weight you control for every rep.",help:"Builds the leg drive that starts every put and discus throw, and teaches you to squat well before you load a bar.",gen:"Builds leg strength and teaches a good squat before you load a bar.",jh:"Light dumbbell or bodyweight, 1–2 × 10."}),
 X("back-squat","Back squat","back squats|barbell squat","lower",{how:"Bar across the upper back, brace, sit down between your heels to a depth you control, stand tall.",eq:"Barbell, rack with safeties",dose:"3 × 5–8",rest:"2 min",cues:"Big breath and brace|Knees out over toes|Chest and hips rise together",err:"Losing the brace at the bottom|Heels lifting|Grinding reps",beg:"Goblet squat",adv:"Pause squat (2 sec) for position",safe:"Coach-approved only. Safeties set, spotter for heavy sets, never to failure.",help:"Main lower-body strength builder: stronger legs mean more force into the ground when you drive out of the power position.",gate:true,jh:"Not in junior high: goblet squat."}),
 X("front-squat","Front squat","front squats","lower",{how:"Bar on the front of the shoulders, elbows high, sit straight down, stand tall.",eq:"Barbell or 2 dumbbells",dose:"3 × 5–6",rest:"2 min",cues:"Elbows high|Sit straight down|Brace",err:"Elbows dropping|Rounding forward",beg:"Goblet squat",adv:"Pause front squat",safe:"Coach-approved only. Safeties set.",help:"Builds leg strength with an upright trunk, the same posture you hold in the power position.",gate:true,jh:"Not in junior high."}),
 X("trap-bar-dl","Trap bar deadlift","trap bar deadlifts|trap bar or dumbbell deadlift|dumbbell deadlift|DB deadlift","lower",{how:"Stand inside the trap bar (or hold dumbbells at your sides), hips back, flat back, push the floor away to stand.",eq:"Trap bar, or dumbbells",dose:"3 × 5",rest:"2 min",cues:"Flat back|Push the floor away|Stand tall, squeeze the glutes",err:"Rounding the back|Jerking the weight|Leaning back at the top",beg:"Dumbbell deadlift from blocks",adv:"Heavier trap bar sets with perfect speed",safe:"Never to failure. Stop the set if your back rounds.",help:"Builds total-body force through the legs and hips. That push against the ground is what launches the implement.",gen:"Builds total-body strength through the legs and hips.",jh:"Light dumbbell deadlift, 1–2 × 10."}),
 X("rdl","Romanian deadlift","romanian deadlifts|dumbbell romanian deadlift|DB RDL|RDLs|RDL","lower",{how:"Soft knees, push your hips back, weights slide down your thighs with a flat back, stand by squeezing your glutes.",eq:"Dumbbells or barbell",dose:"3 × 8",rest:"90 sec",cues:"Hips back, not down|Flat back|Weights stay close",err:"Squatting it|Rounding the back|Going too low",beg:"Hip hinge with a dowel on your back",adv:"Barbell RDL, slower lowering (3 sec)",safe:"Range you can keep a flat back in.",help:"Strengthens your hamstrings and glutes, the hip extensors that snap you tall at release.",gen:"Strengthens your hamstrings and glutes.",jh:"Light dumbbells, 1–2 × 10."}),
 X("b-stance-rdl","B-stance Romanian deadlift","B-stance RDL","lower",{share:"b-stance-rdl",how:"RDL with most weight on the front leg; the back toes just help balance.",eq:"Dumbbells",dose:"2 × 8/leg",rest:"60–90 sec",cues:"Hips square|Weight in the front heel",err:"Rotating the hips open",beg:"Two-leg RDL",adv:"Single-leg RDL",safe:"",help:"Builds each hip on its own, so your left and right sides stay balanced from all that one-way throwing.",jh:"Bodyweight or light."}),
 X("sl-rdl","Single-leg Romanian deadlift","single-leg RDL|single leg RDL|single-leg Romanian deadlifts","lower",{how:"Stand on one leg, hinge forward as the other leg reaches back, keep hips square, return tall.",eq:"Bodyweight or dumbbell",dose:"2 × 8/leg",rest:"60 sec",cues:"Hips square to the floor|Long line head to heel|Soft standing knee",err:"Hip opening up|Rounding the back",beg:"Hold a wall or use B-stance",adv:"Hold a dumbbell in the opposite hand",safe:"",help:"Builds hip strength and balance one leg at a time, the base you need to stay stable on your plant leg.",jh:"Bodyweight, hold a wall."}),
 X("rev-lunge","Reverse lunge","reverse lunges|reverse lunge","lower",{share:"reverse-lunge",how:"Step back into a lunge, lower the back knee toward the floor, drive up through the front foot.",eq:"Bodyweight or dumbbells",dose:"2 × 8/leg",rest:"60 sec",cues:"Tall chest|Drive through the front heel",err:"Knee caving|Short step",beg:"Split squat holding a rail",adv:"Dumbbells, or Bulgarian split squat",safe:"",help:"Single-leg strength for the drive across the ring and a solid block at the front.",jh:"Bodyweight, 1–2 × 6/leg."}),
 X("bulgarian","Bulgarian split squat","bulgarian split squats|rear-foot elevated split squat","lower",{how:"Back foot up on a bench, lower straight down on the front leg, drive up.",eq:"Bench, dumbbells optional",dose:"2 × 6/leg",rest:"60–90 sec",cues:"Front shin about vertical|Drop the back knee straight down",err:"Pushing off the back foot|Knee caving",beg:"Reverse lunge",adv:"Hold dumbbells",safe:"",help:"Heavy single-leg strength that carries straight into your leg drive and plant.",jh:"Not until high school; reverse lunge."}),
 X("step-up","Weighted step-ups","weighted step-up|step-ups|step-up","lower",{share:"weighted-step-up",how:"Whole foot on a stable box, drive up with that leg, don't push off the back foot.",eq:"Box or bench, dumbbells",dose:"3 × 6/leg",rest:"60–90 sec",cues:"Whole foot on the box|Drive through the top leg|Stand tall at the top",err:"Pushing off the bottom foot|Box too high",beg:"Bodyweight, lower box",adv:"Heavier dumbbells",safe:"Box at knee height or lower, on a non-slip surface.",help:"Builds the one-leg push you use to drive out of the back of the ring.",jh:"Bodyweight, low box."}),
 X("cossack-squat","Cossack squat","cossack squats","lower",{how:"Wide stance, sit into one hip with the other leg straight, toes up; switch sides.",eq:"Bodyweight or light weight",dose:"2 × 5/side",rest:"60 sec",cues:"Heel down on the bent leg|Chest up|Go only as low as you control",err:"Heel lifting|Collapsing at the bottom",beg:"Lateral lunge, small range",adv:"Hold a light weight at the chest",safe:"",help:"Strength and range on the inside of the thigh and hip: the wide, loaded positions you hit in a throw.",jh:"Lateral lunge instead."}),
 X("glute-bridge","Glute bridges","glute bridge","lower",{how:"On your back, knees bent, push through your heels and lift your hips until you're straight shoulder to knee.",eq:"None",dose:"3 × 12",rest:"45 sec",cues:"Squeeze the glutes|Ribs down, don't arch",err:"Arching the low back",beg:"Smaller range",adv:"Single-leg bridge or hip thrust",safe:"",help:"Trains the hip extension that finishes every throw, with no equipment needed.",jh:"Same."}),
 X("hip-thrust","Hip thrust","hip thrusts","lower",{how:"Upper back on a bench, weight across the hips, drive the hips up and squeeze.",eq:"Bench, barbell or dumbbell with pad",dose:"3 × 8",rest:"90 sec",cues:"Chin tucked|Shins vertical at the top|Squeeze for 1 sec",err:"Arching the low back|Pushing through the toes",beg:"Glute bridge",adv:"Heavier load",safe:"Pad the bar.",help:"Strong hip extension = more snap at the finish of the throw.",jh:"Glute bridge."}),
 /* ---- upper body ---- */
 X("db-bench","Dumbbell bench press","dumbbell bench|DB bench press|DB bench|dumbbell or barbell bench press","upper",{how:"On a bench, dumbbells over your chest, lower with control to chest level, press up.",eq:"Dumbbells, bench",dose:"3 × 8",rest:"90 sec",cues:"Shoulder blades back and down|Feet planted|Press up and slightly in",err:"Bouncing|Elbows flared straight out",beg:"Push-ups",adv:"Barbell bench press",safe:"Spotter for heavier sets.",help:"Builds pressing strength through the chest, shoulders and triceps, the same muscles that deliver the shot.",gen:"Builds upper-body pressing strength.",jh:"Push-ups or light dumbbells."}),
 X("bb-bench","Barbell bench press","bench press|barbell bench","upper",{how:"Shoulder blades pinched, lower the bar to your mid-chest, press up.",eq:"Barbell, bench, spotter",dose:"3 × 5–8",rest:"2 min",cues:"Feet planted|Bar to mid-chest|Wrists stacked",err:"Bouncing off the chest|Butt lifting",beg:"Dumbbell bench press",adv:"Heavier sets with perfect speed",safe:"Coach-approved, spotter every set, never to failure.",help:"Main upper-body strength builder for the putting arm and finish.",gate:true,jh:"Not in junior high."}),
 X("incline-db","Incline dumbbell press","incline press|incline dumbbell bench","upper",{how:"Bench at 30–45°, press dumbbells up from the upper chest.",eq:"Dumbbells, adjustable bench",dose:"3 × 8",rest:"90 sec",cues:"Shoulder blades back|Press up over the eyes",err:"Arching off the bench",beg:"Incline push-up",adv:"Single-arm incline press",safe:"",help:"Strengthens the upward-angled press that matches the release angle of the shot.",jh:"Incline push-up."}),
 X("db-ohp","Dumbbell overhead press","DB overhead press|overhead press|DB OHP","upper",{how:"Standing tall, press dumbbells from the shoulders to overhead.",eq:"Dumbbells",dose:"3 × 8",rest:"90 sec",cues:"Ribs down|Squeeze the glutes|Biceps by the ears",err:"Leaning back|Arching the low back",beg:"Half-kneeling single-arm press",adv:"Landmine press or push press (coach-approved)",safe:"",help:"Builds stable shoulders and pressing strength overhead, protecting the throwing shoulder.",jh:"Light dumbbells, half-kneeling OK."}),
 X("landmine-press","Landmine press","landmine presses","upper",{how:"Hold the end of a barbell anchored in a corner or landmine, press up and forward at an angle.",eq:"Barbell + landmine or secure corner",dose:"3 × 6/arm",rest:"60–90 sec",cues:"Split or tall stance|Press up and through|Ribs down",err:"Leaning back|Shrugging",beg:"Half-kneeling landmine press",adv:"Split-stance with a small hip drive",safe:"Anchor must be secure.",help:"An angled, one-arm press that's shoulder-friendly and close to the putting motion.",jh:"Not until high school."}),
 X("push-press","Push press","push presses","upper",{how:"Small dip at the knees, drive with the legs, finish the press overhead.",eq:"Barbell or dumbbells",dose:"3 × 3–5",rest:"2 min",cues:"Short, straight dip|Legs drive, arms finish|Lock out with ribs down",err:"Dipping forward|Pressing before the legs finish",beg:"Dumbbell overhead press",adv:"Heavier with the same speed",safe:"Coach-approved only after a solid overhead press. Needs qualified instruction.",help:"Teaches you to pass force from the legs up through the arms, the same chain as a throw.",gate:true,jh:"Not in junior high."}),
 X("push-up","Push-ups","push-up|push ups","upper",{how:"Straight line head to heels, chest to fist height, elbows about 45°.",eq:"None",dose:"3 × 8–15",rest:"60 sec",cues:"Plank body|Elbows 45°|Push the floor away",err:"Sagging hips|Half reps",beg:"Incline push-up on a bench",adv:"Feet elevated or weighted vest",safe:"",help:"Pressing strength and a stable trunk anywhere, no equipment.",gen:"Upper-body and trunk strength with no equipment.",jh:"Incline as needed, 1–2 × 6–10."}),
 X("db-row","Dumbbell row","dumbbell rows|DB row","upper",{how:"Hand on a bench, flat back, pull the elbow to your hip.",eq:"Dumbbell, bench",dose:"3 × 8/arm",rest:"60–90 sec",cues:"Flat back|Elbow to hip|No twisting",err:"Yanking with the trunk|Shrugging",beg:"Band row",adv:"Heavier, 2-sec squeeze",safe:"",help:"Balances all the pressing with pulling strength and keeps the throwing shoulder healthy.",gen:"Upper-back strength that balances pressing.",jh:"Light, 1–2 × 10."}),
 X("pull-up","Pull-ups","pull-up|chin-ups|pull-ups or lat pulldowns","upper",{how:"Hang from a bar, pull your chest toward the bar, lower under control.",eq:"Pull-up bar, band for assistance",dose:"3 × 5–8",rest:"90 sec",cues:"Shoulders down first|Chest to the bar|Full hang between reps",err:"Kipping|Half reps",beg:"Band-assisted or lat pulldown",adv:"Add weight",safe:"",help:"Builds the big back muscles that help you stay long and stop the arm safely after release.",jh:"Inverted rows or lat pulldowns."}),
 X("lat-pulldown","Lat pulldown","lat pulldowns|inverted rows|inverted row","upper",{how:"Pull the bar to your upper chest with your chest up; or row your chest to a bar (inverted row).",eq:"Pulldown machine, or a bar/rings for inverted rows",dose:"3 × 8–10",rest:"60–90 sec",cues:"Chest up|Elbows down to the ribs",err:"Leaning way back|Pulling behind the neck",beg:"Band pulldown",adv:"Pull-ups",safe:"",help:"Back strength that protects the shoulder and helps you stay connected through the throw.",jh:"Same, light."}),
 X("face-pull","Band face pulls","face pulls|face pull|band face pull","upper",{how:"Band at face height, pull toward your forehead with elbows high, rotate the hands back.",eq:"Band and anchor (or cable)",dose:"2 × 12",rest:"45 sec",cues:"Elbows high|Squeeze between the shoulder blades|Slow back",err:"Shrugging|Leaning back",beg:"Lighter band",adv:"Pause 2 sec at the end",safe:"Secure anchor.",help:"Shoulder-care for throwers: strengthens the upper back and the rotators that slow your arm down after release.",jh:"Light band, 2 × 10."}),
 X("band-er","Band external rotations","band external rotation|external rotations","upper",{how:"Elbow at your side (a towel under it helps), rotate the forearm out against the band, slowly back.",eq:"Light band",dose:"2 × 12/arm",rest:"30–45 sec",cues:"Elbow stays pinned|Slow on the way back",err:"Using a band that's too heavy|Elbow drifting",beg:"No band",adv:"90/90 position (elbow at shoulder height)",safe:"Light. This is shoulder health, not max strength.",help:"Strengthens the small rotator cuff muscles that protect the throwing shoulder.",jh:"Light band, 2 × 10."}),
 /* ---- explosive power ---- */
 X("broad-jump","Standing broad jump","standing broad jumps|broad jumps|broad jump","power",{how:"Feet hip width, swing the arms, jump as far forward as you can and stick the landing.",eq:"None (grass, turf, or a gym floor)",dose:"3 × 3",rest:"60–90 sec",cues:"Big arm swing|Explode out, not up|Land soft and stick it",err:"Landing stiff-legged|Knees caving on landing",beg:"Jump and stick, shorter distance",adv:"Consecutive broad jumps (2–3) with a stick",safe:"Non-slip surface. Every rep is max intent but stops when it slows down.",help:"Trains horizontal power through the hips, the same triple extension that drives you across the ring.",gen:"Builds horizontal power and teaches safe landings.",jh:"2 × 3, stick every landing."}),
 X("vert-jump","Vertical jump","vertical jumps|countermovement jump","power",{how:"Quick dip and arm swing, jump straight up as high as you can, land soft.",eq:"None (Vertec, jump mat or wall mark for testing)",dose:"3 × 3",rest:"60–90 sec",cues:"Fast dip|Reach high|Land quiet",err:"Slow, deep dip|Stiff landing",beg:"Jump and stick, low effort",adv:"Weighted? No: keep it bodyweight and fast",safe:"",help:"Measures and trains vertical power: how fast you can extend your hips, knees and ankles.",gen:"Trains vertical power.",jh:"2 × 3."}),
 X("box-jump","Box jumps","box jump","power",{how:"Jump onto a stable box, land soft in a quarter squat, step down.",eq:"Stable plyo box",dose:"3 × 3",rest:"60–90 sec",cues:"Arms drive|Land quiet in a quarter squat|Step down, don't jump down",err:"Box too high (landing in a deep squat)|Jumping back down",beg:"Low box, or jump and stick on the floor",adv:"Seated box jump",safe:"Box low enough to land in a quarter squat. Step down every rep.",help:"Explosive leg drive with a low-impact landing.",gen:"Explosive leg power with a soft landing.",jh:"Low box or jump-and-stick, 2 × 3."}),
 X("lat-bound","Lateral bounds","lateral bound|lateral hops","power",{how:"Push off one leg sideways, land on the other and stick for 1–2 sec.",eq:"None",dose:"2 × 4/side",rest:"60 sec",cues:"Push the ground away sideways|Stick the landing|Knee over the foot",err:"Knee caving on landing|Rushing the next rep",beg:"Small lateral hops, two-foot landing",adv:"Continuous bounds",safe:"Non-slip surface.",help:"Trains side-to-side power and landing control: moving across the ring and blocking on one leg.",gen:"Side-to-side power and landing control.",jh:"Small hops, stick, 2 × 3/side."}),
 X("mb-chest","Medicine ball chest pass","medicine ball chest passes|med ball chest pass|med ball chest passes|chest passes","power",{how:"Athletic stance, ball at the chest, step and explode it forward into a wall or to a partner.",eq:"Medicine ball (HS 3–5 kg; JH 2–3 kg), solid wall",dose:"3 × 5",rest:"60 sec",cues:"Step and push from the legs|Full arm extension|Throw through the target",err:"All arms, no legs|Ball too heavy to throw fast",beg:"Lighter ball",adv:"Split-stance or single-arm push",safe:"Clear area. Ball weight you can throw fast.",help:"Fast pushing power from the legs through the arms, like the finish of a put.",gen:"Fast pushing power, legs through arms.",alt:"Explosive push-ups (hands leave the floor) or band punches",jh:"Light ball, 2 × 5."}),
 X("mb-slam","Medicine ball slam","medicine ball slams|med ball slams|med ball slam|ball slams","power",{how:"Reach the ball overhead on your toes, then slam it down in front of you.",eq:"Slam ball (no-bounce), HS 4–8 kg; JH 2–4 kg",dose:"3 × 5",rest:"60 sec",cues:"Get tall|Slam with your whole body|Hinge, don't round",err:"Rounding the back to pick it up|Using a bouncy ball",beg:"Lighter ball",adv:"Heavier slam ball, same speed",safe:"Use a non-bounce slam ball; keep feet clear.",help:"Total-body power and trunk snap, with a fast, safe release.",gen:"Total-body power and trunk snap.",alt:"Band chops (fast, high to low)",jh:"Light ball, 2 × 5."}),
 X("mb-scoop","Rotational medicine ball scoop toss","rotational med ball scoop toss|rotational scoop toss|scoop toss|scoop tosses","power",{how:"Stand side-on to a wall, load the back hip, then rotate hips then shoulders and scoop the ball into the wall.",eq:"Medicine ball (HS 3–4 kg; JH 2–3 kg), solid wall",dose:"3 × 4/side",rest:"60–90 sec",cues:"Load the back hip|Hips first, then shoulders|Arms follow, don't lead",err:"Throwing with the arms|Spinning on a planted knee",beg:"Lighter ball, half turn",adv:"Step-behind scoop toss",safe:"Designated wall or field area with clearance; supervised; one thrower per lane.",help:"Trains hip-shoulder separation and rotational power, the engine of the discus and rotational shot.",alt:"Band or cable woodchops done fast, or landmine rotations",jh:"Light ball, 2 × 3/side."}),
 X("mb-bot","Backward overhead medicine ball toss","backward overhead med ball toss|backward overhead toss|backward overhead throw|overhead backward toss","power",{how:"Hold the ball low, quick dip, then explode up and throw it backward over your head.",eq:"Medicine ball (HS 3–4 kg; JH 2–3 kg), open field or gym with nobody behind",dose:"3 × 4",rest:"60–90 sec",cues:"Hinge and load|Explode tall to your toes|Arms finish overhead",err:"Throwing with the arms|Arching too early|Not checking behind",beg:"Lighter ball, less height",adv:"Heavier ball, same speed",safe:"Only in a designated, supervised area with clear space behind you. Coach calls each throw.",help:"Measures and trains total-body power: the same leg-hip-trunk extension that lifts the shot.",alt:"Broad jumps or kettlebell swings (if approved)",jh:"Light ball, 2 × 3, only with space and supervision."}),
 X("mb-shotpress","Medicine ball shot put-style press","med ball shot put press|shot put-style press|med ball shot press","power",{how:"Ball at the neck like a shot, power-position stance, drive the legs and hips and push the ball up and out.",eq:"Medicine ball (HS 3–4 kg; JH 2 kg)",dose:"3 × 4/side",rest:"60–90 sec",cues:"Legs and hips first|Elbow up behind the ball|Punch up and out",err:"Arm-only push|Dropping the elbow",beg:"Two-hand chest pass",adv:"Step-in version",safe:"Designated area, supervised. General athletic drill, not shot put technique.",help:"Teaches you to push from the ground up through the arm. General power that transfers to the put.",alt:"Explosive push-ups",jh:"Light ball, 2 × 3/side."}),
 X("mb-seated","Seated medicine ball chest throw","seated chest throw|seated med ball chest throw","power",{how:"Sit with your back against a wall, legs out, push the ball forward from the chest as far as you can.",eq:"Medicine ball (record its weight), tape measure",dose:"Best of 3 (test)",rest:"60 sec",cues:"Back on the wall|Push up and out",err:"Leaning forward off the wall",beg:"Lighter ball",adv:"",safe:"Clear landing zone.",help:"Our upper-body power test. It isolates the arms and chest so you can see that strength improve.",jh:"Light ball."}),
 X("mb-underhand","Forward underhand medicine ball toss","forward underhand med ball toss|underhand med ball toss|underhand toss|granny toss","power",{how:"Feet shoulder width, hold the ball low between your legs, quick dip, then swing up and toss it forward as far as you can. Same as the backward toss, just forward.",eq:"Medicine ball (record its weight), tape measure, open area",dose:"Best of 3 (test)",rest:"60 sec",cues:"Dip and drive the hips|Arms stay long|Let it go at chest height",err:"Throwing with just the arms|Rounding the back to pick it up",beg:"Lighter ball",adv:"",safe:"Open area; nobody in the landing zone; coach calls each throw."}),
 X("mb-rotthrow","Rotational medicine ball throw","rotational throw|rotational med ball throw","power",{how:"Side-on, load the back hip, rotate and throw the ball for distance.",eq:"Medicine ball (record weight), open field",dose:"Best of 2 per side (test)",rest:"90 sec",cues:"Hips first|Big finish",err:"Arm throw",beg:"Lighter ball",adv:"",safe:"Open, supervised area; nobody in the landing zone.",help:"Our rotational power test: how much force you make by turning.",jh:"Light ball."}),
 X("kb-swing","Kettlebell swing","kettlebell swings|KB swing","power",{how:"Hinge, hike the bell back, snap the hips to float it to chest height.",eq:"Kettlebell",dose:"3 × 6–8",rest:"60–90 sec",cues:"Hinge, don't squat|Snap the hips|Arms are ropes",err:"Lifting with the arms|Rounding the back",beg:"Romanian deadlift with a kettlebell",adv:"Heavier bell",safe:"Coach-approved after a solid hinge only. Clear space in front and behind.",help:"Fast hip extension, the snap at the end of a throw.",gate:true,jh:"Not in junior high."}),
 X("short-accel","Short accelerations","short acceleration|10m accelerations","power",{how:"From a two-point stance, sprint 10 meters at max effort, walk back.",eq:"Track, turf, or a safe gym lane",dose:"3–4 × 10m",rest:"1–2 min walk back",cues:"Push the ground back|Lean from the ankles|Fast arms",err:"Popping up right away|Short choppy steps",beg:"Falling starts",adv:"Timed 10m",safe:"Clear lane with stopping room.",help:"Explosive first steps and fast force. Throwers stay athletes, not just lifters.",gen:"Acceleration and first-step power.",jh:"3 × 10m."}),
 /* ---- rotational strength & stability ---- */
 X("landmine-rot","Landmine rotations","landmine rotation","rot",{how:"Hold the bar end at arm's length, rotate it rainbow-style side to side with your hips helping.",eq:"Barbell + landmine or secure corner",dose:"2 × 6/side",rest:"60 sec",cues:"Arms long|Pivot the back foot|Control both ways",err:"Bending the arms|Twisting the low back only",beg:"Band woodchop",adv:"Heavier, faster on the way up",safe:"Secure anchor.",help:"Builds rotational strength through the hips and trunk with control in both directions.",jh:"Not until high school."}),
 X("cable-chop","Cable woodchops","cable woodchop","rot",{how:"Cable high or low, rotate and pull across your body with straight arms.",eq:"Cable machine",dose:"2 × 10/side",rest:"45–60 sec",cues:"Hips and shoulders turn together then separate|Arms long",err:"Pulling with the arms",beg:"Band woodchop",adv:"Faster concentric, slow return",safe:"",help:"Rotational strength through the trunk, trained on both sides.",jh:"Band version."}),
 X("band-chop","Band woodchops","band woodchop|band or cable woodchops|woodchops|woodchop","rot",{how:"Band anchored high or low, rotate and pull across your body with straight arms.",eq:"Band + secure anchor",dose:"2 × 10/side",rest:"45 sec",cues:"Rotate from the hips and trunk|Arms long|Control the return",err:"Arms doing the work|Band anchor unsafe",beg:"Lighter band",adv:"Cable woodchop",safe:"Secure anchor only.",help:"Rotational strength you can train anywhere, both directions, so one side doesn't take over.",jh:"Light band, 2 × 8/side."}),
 X("pallof","Pallof press","pallof presses","rot",{how:"Stand side-on to a band, hold it at your chest, press straight out and resist the twist.",eq:"Band or cable",dose:"2 × 10/side",rest:"45 sec",cues:"Don't let it turn you|Ribs down|Slow press out and in",err:"Leaning away|Rotating",beg:"Shorter press, lighter band",adv:"Half-kneeling or with a step",safe:"",help:"Anti-rotation strength: a stiff trunk transfers your leg power into the implement instead of leaking it.",jh:"Light band."}),
 X("side-plank","Side plank","side planks","rot",{how:"On a forearm, body in a straight line, hips high.",eq:"Mat",dose:"2 × 30 sec/side",rest:"30 sec",cues:"Hips high|Straight line",err:"Hips sagging",beg:"From the knees",adv:"Top leg raised",safe:"",help:"Side trunk strength that keeps you stable while you rotate and block.",jh:"2 × 15–20 sec/side."}),
 X("dead-bug","Dead bugs","dead bug","rot",{how:"On your back, arms up, knees over hips; lower opposite arm and leg slowly while your low back stays down.",eq:"Mat",dose:"2 × 10",rest:"30 sec",cues:"Low back pressed down|Slow|Breathe out as you reach",err:"Low back arching|Rushing",beg:"Move only the legs",adv:"Hold a light weight",safe:"",help:"Teaches bracing: keeping your trunk solid while your arms and legs move, like in every throw.",jh:"2 × 8."}),
 X("bird-dog","Bird dogs","bird dog","rot",{how:"On hands and knees, reach opposite arm and leg long, hold 2 sec, switch.",eq:"Mat",dose:"2 × 10/side",rest:"30 sec",cues:"Flat back|Reach long, not high",err:"Hips rotating|Arching",beg:"Arm or leg only",adv:"3-sec hold",safe:"",help:"Trunk and hip control with zero equipment.",jh:"2 × 6/side."}),
 X("farmer-carry","Farmer's carry","farmer's carries|farmers carry|farmer carries","rot",{how:"Heavy dumbbells at your sides, walk tall.",eq:"Dumbbells or kettlebells",dose:"3 × 20 yd",rest:"60 sec",cues:"Tall|Shoulders down|Short quick steps",err:"Leaning|Shrugging",beg:"Lighter",adv:"Heavier",safe:"Set weights down with a flat back.",help:"Grip, trunk and posture strength. A strong grip and a stiff trunk carry over to holding and launching the implement.",jh:"Light, 2 × 20 yd."}),
 X("suitcase-carry","Suitcase carry","suitcase carries","rot",{how:"One weight in one hand, walk tall without leaning.",eq:"Dumbbell or kettlebell",dose:"3 × 20 yd/side",rest:"45 sec",cues:"Don't lean|Tall",err:"Leaning toward the weight",beg:"Lighter",adv:"Heavier",safe:"",help:"Side trunk strength: resisting the tilt you fight while rotating with an implement.",jh:"Light."}),
 /* ---- mobility ---- */
 X("hip-9090","90/90 hip switches","90/90 hip switch","mob",{share:"hip-9090",how:"Sit with both knees bent 90°, rotate both knees to the other side with control.",eq:"Mat",dose:"10",rest:"",cues:"Tall chest|Slow",err:"Leaning back on the hands",beg:"Hands behind you",adv:"Hands-free, rise up tall",safe:"",help:"Hip rotation in both directions: you need it to turn and to block.",jh:"Same."}),
 X("open-books","Thoracic open books","open books|thoracic rotations|thoracic mobility|thoracic open book","mob",{how:"On your side, knees bent, open the top arm across to the other side, following it with your eyes.",eq:"Mat",dose:"5–8/side",rest:"",cues:"Knees stay together|Breathe out as you open",err:"Knees coming apart",beg:"Smaller range",adv:"Hold 3 sec",safe:"",help:"Upper-back rotation for hip-shoulder separation and a long pull in the discus.",jh:"Same."}),
 X("wgs","World's greatest stretch","worlds greatest stretch","mob",{share:"worlds-greatest",how:"Deep lunge, elbow to instep, rotate the arm up.",eq:"None",dose:"5/side",rest:"",cues:"Slow|Follow your hand with your eyes",err:"Rushing",beg:"Knee down",adv:"Add a hamstring rock-back",safe:"",help:"Opens your hips and upper back at the same time.",jh:"3–5/side."}),
 X("hipflex-mob","Hip flexor mobility","hip flexor mobility|hip-flexor mobility","mob",{share:"hip-flexor-stretch",how:"Half-kneeling, squeeze the back glute and shift forward gently.",eq:"Mat",dose:"30 sec/side",rest:"",cues:"Squeeze the back glute|Tall",err:"Arching the low back",beg:"",adv:"Reach the arm up and over",safe:"",help:"Keeps the front of your hip open so you can get into and out of the power position.",jh:"Same."}),
 X("shoulder-cars","Shoulder controlled articular rotations","shoulder CARs|shoulder mobility|shoulder circles","mob",{how:"Standing tall with a tight fist, make the biggest slow circle you can with one arm without your body moving.",eq:"None",dose:"5 each direction/arm",rest:"",cues:"Body stays still|Biggest pain-free circle",err:"Twisting the trunk|Going fast",beg:"Smaller circles",adv:"Slower (10 sec per circle)",safe:"Pain-free range only.",help:"Keeps the throwing shoulder moving through its full range.",jh:"Same."}),
 X("ankle-df","Ankle dorsiflexion mobility","ankle dorsiflexion|ankle mobility|knee-to-wall","mob",{how:"Foot a few inches from the wall, drive the knee forward to touch the wall, heel down.",eq:"Wall",dose:"8/side",rest:"",cues:"Heel down|Knee over the middle toes",err:"Heel lifting",beg:"Closer to the wall",adv:"Farther from the wall",safe:"",help:"Ankle range for deeper, safer squats and a solid plant.",jh:"Same."}),
 X("add-rock","Adductor rockbacks","adductor rockback","mob",{how:"On hands and knees with one leg out to the side, rock hips back toward the heel.",eq:"Mat",dose:"8/side",rest:"",cues:"Flat back|Rock back slowly",err:"Rounding the back",beg:"Smaller range",adv:"Pause 3 sec",safe:"",help:"Opens the inner thigh for the wide stance in the back of the ring.",jh:"Same."}),
 X("wall-slides","Wall slides","wall slide","mob",{how:"Back and forearms on a wall, slide the arms up while keeping contact.",eq:"Wall",dose:"2 × 8",rest:"",cues:"Ribs down|Forearms stay on the wall",err:"Arching the low back",beg:"Smaller range",adv:"Lift off at the top",safe:"",help:"Overhead shoulder mobility and control for a healthy throwing shoulder.",jh:"Same."}),
 X("lat-mob","Lat mobility","lat stretch|lat mobility","mob",{how:"Hands on a bench or the floor (child's pose), sink the hips back and reach long; shift side to side.",eq:"Bench or mat",dose:"30 sec/side",rest:"",cues:"Long reach|Breathe into the side ribs",err:"Shrugging",beg:"",adv:"",safe:"",help:"Frees up overhead reach after pressing and pulling.",jh:"Same."}),
 X("hip-ir","Hip internal rotation","hip internal rotation lift-offs|hip IR","mob",{how:"From 90/90, lift the back knee a little off the floor and lower slowly.",eq:"Mat",dose:"5/side",rest:"",cues:"Tall|Small and slow",err:"Leaning away",beg:"Just hold the 90/90 position",adv:"3-sec hold at the top",safe:"",help:"Internal rotation on the plant leg lets you turn over a firm block.",jh:"Hold the 90/90 position."}),
 X("breathing","Controlled breathing","90/90 breathing|recovery breathing","mob",{how:"On your back, feet on a wall or bench, breathe in through the nose 4 sec, out slowly 6–8 sec.",eq:"Mat",dose:"1–2 min",rest:"",cues:"Long exhale|Ribs down",err:"Chest breathing fast",beg:"",adv:"",safe:"",help:"Brings your body down from hard work so you recover faster.",jh:"Same."}),
];
const LIBK = Object.fromEntries(LIBX.map(x => [x.slug, x]));
// lookup a workout line's exercise in the library (longest name/alias found in the text)
const LIBNAMES = LIBX.flatMap(x => [x.name, ...x.al].map(n => [n.toLowerCase(), x])).sort((a,b)=>b[0].length-a[0].length);
const libFind = s => { const t = String(s).toLowerCase(); const m = LIBNAMES.find(([n]) => new RegExp("\\b" + n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&") + "\\b").test(t)); return m ? m[1] : null; };

/* =====================================================================================================
   THE WINTER PLAN: Dec 1, 2026 – Feb 14, 2027. Weeks start Monday. HS + JH, Tue/Thu coach-led.
   ===================================================================================================== */
const PHASES = [
  {n:1, d:"Dec 1–20", from:"2026-12-01", to:"2026-12-20", name:"Movement competency & foundational strength", obj:"Learn to squat, hinge, press, pull, brace, land and rotate well. Find honest working weights. Nobody chases numbers yet."},
  {n:2, d:"Dec 21 – Jan 3", from:"2026-12-21", to:"2027-01-03", name:"Independent maintenance & mobility", obj:"Winter break: no practice. Short bodyweight sessions and mobility at home keep what you built. Rest is part of the plan."},
  {n:3, d:"Jan 4–24", from:"2027-01-04", to:"2027-01-24", name:"Progressive strength & force production", obj:"Load goes up while reps come down (3 × 8 → 3 × 6 → up to 4 × 5), for athletes whose technique holds. More single-leg and rotational strength."},
  {n:4, d:"Jan 25 – Feb 14", from:"2027-01-25", to:"2027-02-14", name:"Explosive power & preseason preparation", obj:"Turn strength into speed: max-intent jumps, throws and accelerations, lower strength volume (3 × 5 → 3 × 4). Arrive at Feb 15 fresh and fast."}];
// rx = experienced HS primary-lift target (beginners stay at lower loads / higher reps), jrx = JH, rpe = experienced HS
const WEEKS = [
  {n:1, start:"2026-11-30", ph:1, rx:"2 × 8–10", jrx:"—", rpe:"5–6", focus:"Learn the weight room", obj:"Movement competency, safe setup and finding starting weights. General athletic development."},
  {n:2, start:"2026-12-07", ph:1, rx:"3 × 8", jrx:"1–2 × 10", rpe:"6–7", focus:"Build the base", obj:"Tue: normal lift (no testing). Thu: first full rotational session. Mode B is available when a throwing coach is there. 7th–8th graders start Tue."},
  {n:3, start:"2026-12-14", ph:1, rx:"3 × 8", jrx:"2 × 10", rpe:"6–7", focus:"Own the patterns", obj:"Same lifts, a little more confidence. Smooth reps, honest RPE, quiet landings."},
  {n:4, start:"2026-12-21", ph:2, rx:"Bodyweight maintenance", jrx:"Optional, short", rpe:"4–6", focus:"Winter break: on your own", brk:true, obj:"No practice. Two short bodyweight sessions and some mobility if you want them. Enjoy the holidays."},
  {n:5, start:"2026-12-28", ph:2, rx:"Bodyweight maintenance", jrx:"Optional, short", rpe:"4–6", focus:"Winter break: on your own", brk:true, obj:"No practice. Same as last week: short, easy, optional. Show up Jan 5 healthy."},
  {n:6, start:"2027-01-04", ph:3, rx:"3 × 8", jrx:"2 × 10", rpe:"6–7", focus:"Midwinter test + reload", test:"2027-01-05", obj:"Tue: midwinter tests (baseline). Ease back into loading after break. 6th graders start Tue."},
  {n:7, start:"2027-01-11", ph:3, rx:"3 × 6", jrx:"2 × 8", rpe:"7", focus:"Force production", obj:"Heavier sets of 6 for athletes who've earned it. New: med ball shot put-style press, Bulgarian split squats, Cossack squats."},
  {n:8, start:"2027-01-18", ph:3, rx:"Up to 4 × 5", jrx:"2 × 8", rpe:"7–8", focus:"Strength peak of the winter", obj:"The heaviest week of the winter for experienced HS athletes. Still no misses, no grinders, no maxes."},
  {n:9, start:"2027-01-25", ph:4, rx:"3 × 5", jrx:"2 × 8", rpe:"7–8", focus:"Turn strength into power", obj:"Explosive work leads: max-intent med ball throws. Strength drops to 3 × 5 so you stay fast."},
  {n:10, start:"2027-02-01", ph:4, rx:"3 × 4–5", jrx:"2 × 8", rpe:"7–8", focus:"Fast and strong", obj:"Low reps, crisp speed. Record shot and discus marks on a Mode B day if a throwing coach is available."},
  {n:11, start:"2027-02-08", ph:4, rx:"3 × 4", jrx:"2 × 8", rpe:"7", focus:"Final testing + preseason ready", test:"2027-02-09", obj:"Tue: final preseason tests. The official season starts Mon Feb 15."}];
const wkOf = ds => WEEKS.find(w => ds >= w.start && ds <= iso(addDays(w.start, 6)));
const phOf = ds => PHASES.find(p => ds >= p.from && ds <= p.to);

/* ---- warm-ups and cooldowns ---- */
const WU = {
  tue:[["Easy jog or stationary bike","3 min"],["World's greatest stretch","5/side"],["90/90 hip switches","10"],["Walking lunges with rotation","10 yd"],["Inchworms","5"],["Defensive shuffles with med ball","10 yd each way"],["Scapular push-ups","10"],["Bodyweight squats","10"]],
  thuAdd:[["Lateral shuffles","2 × 10 yd each way"],["Controlled trunk rotations","10/side"],["Lateral lunges","5/side"]],
  jtue:[["Easy jog","2 min"],["World's greatest stretch","3/side"],["90/90 hip switches","6"],["Walking lunges with rotation","10 yd"],["Inchworms","3"],["Defensive shuffles with med ball","10 yd each way (light ball)"],["Bodyweight squats","8"]],
  jthuAdd:[["Lateral shuffles","2 × 10 yd each way"],["Lateral lunges","4/side"]],
  day1:[["Easy jog","3 min"],["Dynamic hip and shoulder mobility: World's greatest stretch, 90/90 hip switches, arm circles","4 min"],["Walking lunges","10 yd"],["Defensive shuffles with med ball","10 yd each way"],["Bodyweight squats","10"]]};
const CD = {   // Coach Witt (Dec 3): cool-down is general stretching / mobility, nothing more
  tue:[["General stretching / mobility","5–8 min"]], thu:[["General stretching / mobility","5–8 min"]], day1:[["General stretching / mobility","5–8 min"]]};

/* ---- coach-led sessions. e = explosive, s = primary strength, a = accessory. HS ---- */
const S = (x,p,n) => [x,p,n||""];
const TESTS_HS = [S("Standing broad jump","Best of 3","Measure toe line to the back of the closest heel."),S("Vertical jump","Best of 3","Same method every test (Vertec, jump mat or wall mark). Write the method down."),
  S("Seated medicine ball chest throw","Best of 3","Back on the wall. Record ball weight."),S("Forward underhand medicine ball toss","Best of 3","Easy granny-style toss for distance. Record ball weight."),
  S("Backward overhead medicine ball toss","Best of 3","Open area, coach calls each throw. Record ball weight.")];
const TESTS_JH = [S("Standing broad jump","Best of 3"),S("Seated medicine ball chest throw","Best of 3","Light ball; record its weight."),S("Forward underhand medicine ball toss","Best of 3","Light ball."),
  S("Movement check","5 min","Coach watches: squat, hinge, push-up, plank brace, jump landing, rotation. Notes only; no scores posted.")];
const HS = {
  tue:{
   1:{e:[S("Standing broad jumps","3 × 3"),S("Medicine ball chest passes","3 × 5"),S("Medicine ball slams","3 × 5")], s:[S("Goblet squats","2 × 10"),S("Dumbbell bench press","2 × 10"),S("Dumbbell Romanian deadlift","2 × 10"),S("Dumbbell rows","2 × 10")], a:[S("Reverse lunges","2 × 8/side"),S("Farmer's carries","3 × 20 yd"),S("Dead bugs","2 × 10"),S("Band external rotations","2 × 12")], wu:"day1", cd:"day1"},
   // Dec 7 (Coach Witt): no testing / data collection Dec 8, just a normal lift
   2:{e:[S("Standing broad jumps","3 × 3"),S("Medicine ball chest passes","3 × 5"),S("Medicine ball slams","3 × 5")], s:[S("Goblet squat or back squat","3 × 8"),S("Dumbbell or barbell bench press","3 × 8"),S("Romanian deadlift","3 × 8"),S("Dumbbell row","3 × 8/arm")], a:[S("Reverse lunges","2 × 8/leg"),S("Band external rotations","2 × 12"),S("Farmer's carries","3 × 20 yd")]},
   3:{e:[S("Standing broad jumps","3 × 3"),S("Medicine ball chest passes","3 × 5"),S("Medicine ball slams","3 × 5")], s:[S("Goblet squat or back squat","3 × 8"),S("Dumbbell or barbell bench press","3 × 8"),S("Romanian deadlift","3 × 8"),S("Dumbbell row","3 × 8/arm")], a:[S("Reverse lunges","2 × 8/leg"),S("Band external rotations","2 × 12"),S("Farmer's carries","3 × 20 yd"),S("Pallof press","2 × 10/side")]},
   6:{t:TESTS_HS, s:[S("Goblet squat or back squat","3 × 8","Record working weight, reps and RPE. Same variation every test."),S("Dumbbell or barbell bench press","3 × 8","Record working weight, reps and RPE.")], a:[S("Band external rotations","2 × 12")]},
   7:{e:[S("Standing broad jumps","3 × 3"),S("Medicine ball chest passes","3 × 5"),S("Medicine ball shot put-style press","3 × 4/side","New this week."),S("Medicine ball slams","2 × 5")], s:[S("Goblet squat or back squat","3 × 6"),S("Dumbbell or barbell bench press","3 × 6"),S("Romanian deadlift","3 × 6–8"),S("Dumbbell row","3 × 8/arm")], a:[S("Bulgarian split squats","2 × 6/leg","New this week."),S("Band external rotations","2 × 12"),S("Suitcase carries","3 × 20 yd/side"),S("Pallof press","2 × 10/side")]},
   8:{e:[S("Standing broad jumps","3 × 3"),S("Vertical jumps","3 × 3"),S("Medicine ball shot put-style press","3 × 4/side")], s:[S("Goblet squat or back squat","Up to 4 × 5","4th set only if the 3rd was fast and clean."),S("Dumbbell or barbell bench press","Up to 4 × 5"),S("Romanian deadlift","3 × 6"),S("Dumbbell row","3 × 8/arm")], a:[S("Bulgarian split squats","2 × 6/leg"),S("Band external rotations","2 × 12"),S("Farmer's carries","3 × 20 yd"),S("Pallof press","2 × 10/side")]},
   9:{e:[S("Standing broad jumps","3 × 3"),S("Medicine ball chest passes","3 × 4","Max intent: every rep fast."),S("Medicine ball shot put-style press","3 × 4/side")], s:[S("Goblet squat or back squat","3 × 5"),S("Dumbbell or barbell bench press","3 × 5"),S("Romanian deadlift","3 × 5"),S("Dumbbell row","3 × 6/arm")], a:[S("Band external rotations","2 × 12"),S("Farmer's carries","2 × 20 yd"),S("Pallof press","2 × 8/side")]},
   10:{e:[S("Standing broad jumps","3 × 2"),S("Vertical jumps","2 × 3"),S("Medicine ball shot put-style press","3 × 3/side")], s:[S("Goblet squat or back squat","3 × 4–5"),S("Dumbbell or barbell bench press","3 × 4–5"),S("Romanian deadlift","3 × 5"),S("Dumbbell row","3 × 6/arm")], a:[S("Band external rotations","2 × 12"),S("Pallof press","2 × 8/side"),S("Suitcase carries","2 × 20 yd/side")]},
   11:{t:TESTS_HS, s:[S("Goblet squat or back squat","3 × 4","Record working weight, reps and RPE (RPE 7). Not a max."),S("Dumbbell or barbell bench press","3 × 4","Record working weight, reps and RPE.")], a:[S("Band external rotations","2 × 12")]}},
  thu:{
   1:{e:[S("Rotational medicine ball scoop toss","2 × 4/side","Light ball. Learn hips-then-shoulders."),S("Box jumps","2 × 3","Low box, step down."),S("Lateral bounds","2 × 3/side","Stick each landing.")], s:[S("Trap bar or dumbbell deadlift","2 × 8"),S("Dumbbell overhead press","2 × 8"),S("Weighted step-ups","2 × 6/leg","Bodyweight to start."),S("Pull-ups or lat pulldowns","2 × 8")], a:[S("Band woodchops","2 × 10/side"),S("Single-leg Romanian deadlift","2 × 6/leg","Bodyweight."),S("Band face pulls","2 × 12"),S("Side plank","2 × 20 sec/side")], note:"Backward overhead tosses start next week, once the throwing area is set up."},
   2:{e:[S("Rotational medicine ball scoop toss","3 × 4/side"),S("Backward overhead medicine ball toss","3 × 3"),S("Box jumps","3 × 3"),S("Lateral bounds","2 × 4/side")], s:[S("Trap bar or dumbbell deadlift","3 × 8"),S("Dumbbell overhead press","3 × 8"),S("Weighted step-ups","3 × 6/leg"),S("Pull-ups or lat pulldowns","3 × 8")], a:[S("Band woodchops","2 × 10/side"),S("Single-leg Romanian deadlift","2 × 8/leg"),S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")]},
   3:{e:[S("Rotational medicine ball scoop toss","3 × 4/side"),S("Backward overhead medicine ball toss","3 × 4"),S("Box jumps","3 × 3"),S("Lateral bounds","2 × 4/side")], s:[S("Trap bar or dumbbell deadlift","3 × 8"),S("Dumbbell overhead press","3 × 8"),S("Weighted step-ups","3 × 6/leg"),S("Pull-ups or lat pulldowns","3 × 8")], a:[S("Band or cable woodchops","2 × 10/side"),S("Single-leg Romanian deadlift","2 × 8/leg"),S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")]},
   6:{e:[S("Rotational medicine ball scoop toss","3 × 4/side"),S("Backward overhead medicine ball toss","3 × 4"),S("Box jumps","3 × 3"),S("Lateral bounds","2 × 4/side")], s:[S("Trap bar or dumbbell deadlift","3 × 8"),S("Dumbbell overhead press","3 × 8"),S("Weighted step-ups","3 × 6/leg"),S("Pull-ups or lat pulldowns","3 × 8")], a:[S("Landmine rotations","2 × 6/side","New this week."),S("Single-leg Romanian deadlift","2 × 8/leg"),S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")]},
   7:{e:[S("Rotational medicine ball scoop toss","3 × 4/side"),S("Backward overhead medicine ball toss","3 × 4"),S("Box jumps","3 × 3"),S("Lateral bounds","3 × 4/side")], s:[S("Trap bar deadlift","3 × 5"),S("Dumbbell overhead press or landmine press","3 × 6"),S("Weighted step-ups","3 × 6/leg"),S("Pull-ups or lat pulldowns","3 × 6–8")], a:[S("Cossack squats","2 × 5/side","New this week."),S("Landmine rotations","2 × 6/side"),S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")]},
   8:{e:[S("Rotational medicine ball scoop toss","3 × 4/side"),S("Backward overhead medicine ball toss","3 × 4"),S("Box jumps","3 × 3"),S("Lateral bounds","3 × 4/side")], s:[S("Trap bar deadlift","Up to 4 × 5","4th set only if the 3rd was fast and clean."),S("Dumbbell overhead press","3 × 6"),S("Weighted step-ups","3 × 5/leg"),S("Pull-ups or lat pulldowns","3 × 6")], a:[S("Cable woodchops","2 × 8/side"),S("Single-leg Romanian deadlift","2 × 6/leg"),S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")]},
   9:{e:[S("Rotational medicine ball scoop toss","4 × 3/side","Max intent."),S("Backward overhead medicine ball toss","3 × 3"),S("Lateral bounds","3 × 3/side"),S("Kettlebell swings","3 × 6","Coach-approved athletes only; everyone else: box jumps 3 × 3.")], s:[S("Trap bar deadlift","3 × 5"),S("Dumbbell overhead press","3 × 5"),S("Weighted step-ups","3 × 5/leg"),S("Pull-ups or lat pulldowns","3 × 5–6")], a:[S("Landmine rotations","2 × 5/side"),S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")]},
   10:{e:[S("Rotational medicine ball scoop toss","3 × 3/side"),S("Backward overhead medicine ball toss","3 × 3"),S("Box jumps","2 × 3")], s:[S("Trap bar deadlift","3 × 4–5"),S("Dumbbell overhead press","3 × 5"),S("Weighted step-ups","3 × 5/leg"),S("Pull-ups or lat pulldowns","3 × 5")], a:[S("Band woodchops","2 × 8/side"),S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")]},
   11:{e:[S("Rotational medicine ball scoop toss","3 × 3/side"),S("Box jumps","2 × 3"),S("Lateral bounds","2 × 3/side")], s:[S("Trap bar deadlift","3 × 4"),S("Dumbbell overhead press","3 × 5"),S("Weighted step-ups","2 × 5/leg"),S("Pull-ups or lat pulldowns","3 × 5")], a:[S("Band face pulls","2 × 12"),S("Side plank","2 × 30 sec/side")], note:"Lighter on purpose: arrive at Feb 15 fresh."}}};
/* ---- JH: same patterns, fewer sets, lighter, low-intensity plyos. 7th–8th from Dec 8, 6th from Jan 5 ---- */
const JH = {
  tue:{
   2:{e:[S("Medicine ball chest passes","3 × 5"),S("Medicine ball slams","3 × 5"),S("Band external rotations","3 × 12"),S("Farmer's carries","3 × 20 yd")], s:[S("Goblet squats","3 × 8")], first:true, full:true},   // Dec 7 (Coach Witt): JH does the same full session as HS
   3:{e:[S("Standing broad jumps","2 × 3","Stick every landing."),S("Medicine ball chest passes","2 × 5","Light ball."),S("Medicine ball slams","2 × 5","Light ball.")], s:[S("Goblet squats","2 × 10"),S("Push-ups","2 × 6–10"),S("Dumbbell Romanian deadlift","1–2 × 10","Light."),S("Dumbbell rows","2 × 10")], a:[S("Dead bugs","2 × 8"),S("Farmer's carries","2 × 20 yd","Light.")]},
   6:{t:TESTS_JH, s:[S("Goblet squats","2 × 10"),S("Push-ups","2 × 6–10")], note:"6th graders: first day. Orientation and the movement check instead of tests."},
   7:{e:[S("Standing broad jumps","2 × 3"),S("Medicine ball chest passes","2 × 5"),S("Medicine ball slams","2 × 5")], s:[S("Goblet squats","2 × 8"),S("Push-ups","2 × 8"),S("Dumbbell Romanian deadlift","2 × 8"),S("Dumbbell rows","2 × 8")], a:[S("Reverse lunges","2 × 6/leg","Bodyweight."),S("Dead bugs","2 × 8")]},
   8:{e:[S("Standing broad jumps","2 × 3"),S("Medicine ball chest passes","2 × 5"),S("Medicine ball shot put-style press","2 × 3/side","Light ball. New.")], s:[S("Goblet squats","2 × 8"),S("Push-ups","2 × 8"),S("Dumbbell Romanian deadlift","2 × 8"),S("Dumbbell rows","2 × 8")], a:[S("Reverse lunges","2 × 6/leg"),S("Farmer's carries","2 × 20 yd")]},
   9:{e:[S("Standing broad jumps","2 × 3"),S("Medicine ball shot put-style press","2 × 3/side")], s:[S("Goblet squats","2 × 8"),S("Push-ups","2 × 8"),S("Dumbbell Romanian deadlift","2 × 8"),S("Dumbbell rows","2 × 8")], a:[S("Dead bugs","2 × 8"),S("Farmer's carries","2 × 20 yd")]},
   10:{e:[S("Standing broad jumps","2 × 3"),S("Medicine ball chest passes","2 × 4")], s:[S("Goblet squats","2 × 8"),S("Push-ups","2 × 8"),S("Dumbbell Romanian deadlift","2 × 8"),S("Dumbbell rows","2 × 8")], a:[S("Reverse lunges","2 × 6/leg"),S("Dead bugs","2 × 8")]},
   11:{t:TESTS_JH, s:[S("Goblet squats","2 × 8"),S("Push-ups","2 × 8")]}},
  thu:{
   2:{e:[S("Rotational medicine ball scoop toss","2 × 3/side","Light ball."),S("Box jumps","2 × 3","Low box, or jump and stick on the floor."),S("Lateral bounds","2 × 3/side","Small hops, stick.")], s:[S("Dumbbell deadlift","1–2 × 10","Light."),S("Dumbbell overhead press","1–2 × 10","Light."),S("Weighted step-ups","1–2 × 6/leg","Bodyweight, low box."),S("Lat pulldowns or inverted rows","1–2 × 10")], a:[S("Bird dogs","2 × 6/side"),S("Side plank","2 × 15 sec/side")]},
   3:{e:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Box jumps","2 × 3"),S("Lateral bounds","2 × 3/side")], s:[S("Dumbbell deadlift","2 × 10"),S("Dumbbell overhead press","2 × 10"),S("Weighted step-ups","2 × 6/leg"),S("Lat pulldowns or inverted rows","2 × 10")], a:[S("Bird dogs","2 × 6/side"),S("Side plank","2 × 20 sec/side")]},
   6:{e:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Box jumps","2 × 3"),S("Lateral bounds","2 × 3/side")], s:[S("Dumbbell deadlift","2 × 10"),S("Dumbbell overhead press","2 × 10"),S("Weighted step-ups","2 × 6/leg"),S("Lat pulldowns or inverted rows","2 × 10")], a:[S("Band woodchops","2 × 8/side"),S("Side plank","2 × 20 sec/side")], note:"6th graders: 1 × 10 on every lift for the first two sessions."},
   7:{e:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Backward overhead medicine ball toss","2 × 3","Light ball; only with space and a coach calling throws."),S("Box jumps","2 × 3")], s:[S("Dumbbell deadlift","2 × 8"),S("Dumbbell overhead press","2 × 8"),S("Weighted step-ups","2 × 6/leg"),S("Lat pulldowns or inverted rows","2 × 8")], a:[S("Band woodchops","2 × 8/side"),S("Bird dogs","2 × 6/side")]},
   8:{e:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Backward overhead medicine ball toss","2 × 3"),S("Lateral bounds","2 × 3/side")], s:[S("Dumbbell deadlift","2 × 8"),S("Dumbbell overhead press","2 × 8"),S("Weighted step-ups","2 × 6/leg"),S("Lat pulldowns or inverted rows","2 × 8")], a:[S("Band woodchops","2 × 8/side"),S("Side plank","2 × 20 sec/side")]},
   9:{e:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Backward overhead medicine ball toss","2 × 3"),S("Box jumps","2 × 3")], s:[S("Dumbbell deadlift","2 × 8"),S("Dumbbell overhead press","2 × 8"),S("Weighted step-ups","2 × 6/leg"),S("Lat pulldowns or inverted rows","2 × 8")], a:[S("Band woodchops","2 × 8/side"),S("Side plank","2 × 20 sec/side")]},
   10:{e:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Lateral bounds","2 × 3/side")], s:[S("Dumbbell deadlift","2 × 8"),S("Dumbbell overhead press","2 × 8"),S("Weighted step-ups","2 × 6/leg"),S("Lat pulldowns or inverted rows","2 × 8")], a:[S("Bird dogs","2 × 6/side"),S("Side plank","2 × 20 sec/side")]},
   11:{e:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Box jumps","2 × 3")], s:[S("Dumbbell deadlift","2 × 8"),S("Dumbbell overhead press","2 × 8"),S("Lat pulldowns or inverted rows","2 × 8")], a:[S("Side plank","2 × 20 sec/side")]}}};

/* =====================================================================================================
   SHARED WEIGHT ROOM (Dec 3, 2026 · Coach Witt): throwers lift the SAME weight-room session as the sprinters,
   so one coach can run both groups off one menu. The team lift is pulled live from the sprint program
   (sprints.js: HS Thursday lift for that week, JH Tue/Thu lift), so if the sprint lift changes, the throws page follows.
   HS throwers do that week's sprint lift on BOTH Tue and Thu. Throws-only extras live in one short, separate
   "Throws block" (med ball power, upper push/pull, rotation, shoulder care) done before the team lift.
   The old e/s/a tables above stay as a fallback only if the sprint program can't be read.
   ===================================================================================================== */
const THX = {
 HS:{
  tue:{
   1:[S("Medicine ball chest passes","3 × 5"),S("Medicine ball slams","3 × 5"),S("Band external rotations","2 × 12"),S("Farmer's carries","3 × 20 yd")],
   2:[S("Medicine ball chest passes","3 × 5"),S("Medicine ball slams","3 × 5"),S("Band external rotations","3 × 12"),S("Farmer's carries","3 × 20 yd")],   // Dec 7: 3 sets on everything
   3:[S("Standing broad jumps","3 × 3","Stick every landing. Walk back, then go again."),S("Medicine ball chest passes","3 × 5","To a partner. Step and throw every rep as hard as you can."),S("Medicine ball slams","3 × 5","Every rep fast."),S("Band face pulls","2 × 12","Pull to your forehead, elbows high."),S("Band external rotations","2 × 12","Elbow at your side, slow back in.")],   // Dec 14 (Coach Witt): Tue Dec 15 = after the team lift, nothing repeated from it (farmer's carries moved out)
   6:[S("Dumbbell or barbell bench press","3 × 8","Record working weight, reps and RPE. Same variation every test."),S("Dumbbell row","3 × 8/arm"),S("Band external rotations","2 × 12")],
   7:[S("Medicine ball shot put-style press","3 × 4/side","New this week."),S("Medicine ball chest passes","3 × 5"),S("Dumbbell or barbell bench press","3 × 6"),S("Dumbbell row","3 × 8/arm"),S("Band external rotations","2 × 12")],
   8:[S("Medicine ball shot put-style press","3 × 4/side"),S("Dumbbell or barbell bench press","2 × 6","Deload week with the sprinters: same weight, one fewer set."),S("Dumbbell row","2 × 8/arm"),S("Band external rotations","2 × 12")],
   9:[S("Medicine ball chest passes","3 × 4","Max intent: every rep fast."),S("Medicine ball shot put-style press","3 × 4/side"),S("Dumbbell or barbell bench press","3 × 5"),S("Dumbbell row","3 × 6/arm"),S("Band external rotations","2 × 12")],
   10:[S("Medicine ball shot put-style press","3 × 3/side"),S("Medicine ball chest passes","3 × 4"),S("Dumbbell or barbell bench press","3 × 4–5"),S("Dumbbell row","3 × 6/arm"),S("Band external rotations","2 × 12")],
   11:[S("Dumbbell or barbell bench press","3 × 4","Record working weight, reps and RPE. Not a max."),S("Band external rotations","2 × 12")]},
  thu:{
   1:[S("Medicine ball chest passes","3 × 10","Explosive: every rep fast."),S("Farmer's carries","3 × 20 yd"),S("Dumbbell overhead press","3 × 8"),S("Band face pulls","3 × 12")],
   2:[S("Medicine ball chest passes","3 × 5","To a partner. Explosive: step and throw every rep as hard as you can."),S("Vertical jumps","3 × 5","Jump as high as you can."),S("Medicine ball slams","3 × 5","Every rep fast."),S("Band face pulls","2 × 12")],   // Dec 9 (Coach Witt): tight space, keep it simple
   3:[S("Medicine ball chest passes","3 × 5","To a partner. Explosive: step and throw every rep as hard as you can."),S("Vertical jumps","3 × 5","Jump as high as you can."),S("Dumbbell overhead press","3 × 8"),S("Band face pulls","2 × 12")],   // Dec 14 (Coach Witt): tight space (no scoop / backward tosses), nothing repeated from the team lift
   6:[S("Rotational medicine ball scoop toss","3 × 4/side"),S("Backward overhead medicine ball toss","3 × 4"),S("Landmine rotations","2 × 6/side","New this week."),S("Dumbbell overhead press","3 × 8"),S("Band face pulls","2 × 12")],
   7:[S("Rotational medicine ball scoop toss","3 × 4/side"),S("Backward overhead medicine ball toss","3 × 4"),S("Landmine rotations","2 × 6/side"),S("Dumbbell overhead press or landmine press","3 × 6"),S("Band face pulls","2 × 12")],
   8:[S("Rotational medicine ball scoop toss","2 × 4/side"),S("Backward overhead medicine ball toss","2 × 4"),S("Landmine rotations","2 × 6/side"),S("Dumbbell overhead press","2 × 6","Deload: same weight, one fewer set."),S("Band face pulls","2 × 12")],
   9:[S("Rotational medicine ball scoop toss","4 × 3/side","Max intent."),S("Backward overhead medicine ball toss","3 × 3"),S("Landmine rotations","2 × 5/side"),S("Dumbbell overhead press","3 × 5"),S("Band face pulls","2 × 12")],
   10:[S("Rotational medicine ball scoop toss","3 × 3/side"),S("Backward overhead medicine ball toss","3 × 3"),S("Band woodchops","2 × 8/side"),S("Dumbbell overhead press","3 × 5"),S("Band face pulls","2 × 12")],
   11:[S("Rotational medicine ball scoop toss","3 × 3/side","Lighter on purpose: arrive at Feb 15 fresh."),S("Dumbbell overhead press","3 × 5"),S("Band face pulls","2 × 12")]}},
 JH:{
  tue:{
   2:[S("Medicine ball chest passes","3 × 5"),S("Medicine ball slams","3 × 5"),S("Band external rotations","3 × 12"),S("Farmer's carries","3 × 20 yd")],   // Dec 7: same as HS
   3:[S("Standing broad jumps","2 × 3","Stick every landing."),S("Medicine ball chest passes","2 × 5","To a partner. Light ball."),S("Medicine ball slams","2 × 5","Light ball."),S("Band face pulls","2 × 12")],   // Dec 14: same as HS, lighter; no farmer's carries (it's in the team lift)
   6:[],
   7:[S("Medicine ball chest passes","2 × 5","Light ball."),S("Medicine ball slams","2 × 5","Light ball.")],
   8:[S("Medicine ball chest passes","2 × 5"),S("Medicine ball shot put-style press","2 × 3/side","Light ball. New.")],
   9:[S("Medicine ball shot put-style press","2 × 3/side"),S("Medicine ball chest passes","2 × 4")],
   10:[S("Medicine ball shot put-style press","2 × 3/side"),S("Medicine ball chest passes","2 × 4")],
   11:[]},
  thu:{
   2:[S("Medicine ball chest passes","2 × 5","To a partner. Light ball."),S("Vertical jumps","2 × 5"),S("Medicine ball slams","2 × 5","Light ball.")],   // Dec 9: same as HS, lighter
   3:[S("Medicine ball chest passes","2 × 5","To a partner. Light ball."),S("Vertical jumps","2 × 5"),S("Band face pulls","2 × 12")],   // Dec 14: same as HS, lighter
   6:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Band woodchops","2 × 8/side")],
   7:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Backward overhead medicine ball toss","2 × 3","Light ball; only with space and a coach calling throws."),S("Band woodchops","2 × 8/side")],
   8:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Backward overhead medicine ball toss","2 × 3"),S("Band woodchops","2 × 8/side")],
   9:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Backward overhead medicine ball toss","2 × 3"),S("Band woodchops","2 × 8/side")],
   10:[S("Rotational medicine ball scoop toss","2 × 3/side"),S("Band woodchops","2 × 8/side")],
   11:[S("Rotational medicine ball scoop toss","2 × 3/side")]}}};
// The sprint lift for a week: HS = Thursday's weight-room session (both days in week 1); JH = that day's lift.
const spWeeks = lv => { try { return (window.SP && SP.weeksOf) ? SP.weeksOf(lv) : []; } catch(e){ return []; } };
function teamLift(lv, n, D){
  const w = spWeeks(lv).find(x => x.n===n); if (!w || typeof LIFTS==="undefined") return null;
  let code = null, mod = null, note = "";
  // Dec 3 (Coach Witt): the team lifts together on TUESDAY. A day whose sprint session has no lift = no lift for throwers either.
  const own = d => d && ((d.out || d.in) || []);
  if (w.days && w.days[D] && w.days[D].lift) code = w.days[D].lift;
  else { const rows = own(w[D.toLowerCase()]) || [], r = rows.find(x => x && (x.str || x.lift) && !x.flex);   // flex = the sprinters' Thursday make-up lift: throwers lift Tuesday
    if (r && r.str) { code = "SW" + r.str; mod = r.mod || null; note = r.n || ""; } else if (r) code = r.lift;
    else if (w.tue && w.thu) return {none:true}; }
  const L = code && LIFTS[code]; if (!L) return null;
  return {code, name: /^SW/.test(code) ? (L.when || L.name) : L.name, mod, note, rows: ((code==="SWdecB" && window.DECB_MAIN) || L.ex || []).map(e => [e[0], e[1], ""])};   // Dec 15: throwers = main lifts only, their extra is the throws block
}
const TL_MOD = {red:"Reduced volume: one fewer set on each lift.", light:"Light: 2 sets, no new loads.", mod:"Moderate: normal sets, no new maxes, stop fresh.", intro:"Introductory: technique first, light loads."};
const lessSet = s => String(s).replace(/(^|up to\s)(\d)(?:–(\d))?(\s*[×x])/i, (m0,a,n,m,b) => a + Math.max(1, +n-1) + (m && Math.max(1, +m-1) !== Math.max(1, +n-1) ? "–" + Math.max(1, +m-1) : "") + b);
const twoSets = s => String(s).replace(/^(\d)(?:–\d)?(\s*[×x])/, (m0, a, b) => Math.min(2, +a) + b);
(function shareWeightRoom(){
  ["HS","JH"].forEach(lv => ["tue","thu"].forEach(dn => Object.entries((lv==="JH"?JH:HS)[dn]).forEach(([n, src]) => {
    let T = teamLift(lv, +n, dn==="tue" ? "Tue" : "Thu");
    if (T && T.none && dn==="thu") { const TT = teamLift(lv, +n, "Tue"); if (TT && !TT.none) T = TT; }   // Dec 9 (Coach Witt): throwers lift Tue AND Thu; a no-lift Thursday repeats Tuesday's team lift
    if (!T) return;
    if (T.none) { src.s = []; src.lift = {name:"No lift today (the team lifts Tuesday)", none:true}; src.e = (THX[lv][dn][n] || []).length ? THX[lv][dn][n] : src.e; src.a = null; if (lv==="HS") src.rounds = 2; return; }   // no-lift Thursday: throws block 2 times through (as on Dec 3)
    let rows = T.rows, mod = T.mod;
    if (src.t && lv==="HS" && T.code!=="SWdec3") mod = "light";              // testing day: tests replace most of the lifting (not the 3-set week of Dec 7)
    if (mod==="red") rows = rows.map(r => [r[0], lessSet(r[1]), r[2]]);
    if (mod==="light") rows = rows.map(r => [r[0], twoSets(r[1]), r[2]]);
    src.s = rows; src.lift = {name:T.name, mod, note: T.note || (mod ? TL_MOD[mod] : "")};
    src.e = (THX[lv][dn][n] || []).length ? THX[lv][dn][n] : null; src.a = null;
    if (lv==="HS" && dn==="thu" && +n===1) src.rounds = 2;   // Coach Witt, Dec 3: throws block 2 times through
  })));
  const nm = (lv, n) => { const T = teamLift(lv, n, "Tue"); return T && !T.none ? T.name.split(" · ")[0] : null; };
  WEEKS.forEach(w => { if (w.brk) return; const h = nm("HS", w.n), j = nm("JH", w.n); if (h) w.rx = h; if (j) w.jrx = j; });
  const W = n => WEEKS.find(w => w.n===n);
  Object.assign(W(7), {obj:"Heavier sets for athletes who've earned it. New in the throws block: med ball shot put-style press."});
  Object.assign(W(8), {focus:"Deload with the sprinters", obj:"Same weights, one fewer set on every lift (the sprinters deload this week too). Med ball work stays fast."});
})();
const sharedLift = src => !!(src && src.lift);

/* ---- independent (home) templates: no weight room, no special equipment ---- */
const IND = {
  HA:{n:"Home Strength A", dur:"20–30 min", rpe:"5–6", obj:"Keep your strength with no equipment.", steps:[S("Bodyweight squats","3 × 15"),S("Push-ups","3 × 8–15"),S("Reverse lunges","3 × 8/side"),S("Glute bridges","3 × 12"),S("Bird dogs","2 × 10/side"),S("Side plank","2 × 30 sec/side"),S("90/90 hip switches","2 × 10"),S("Thoracic open books","2 × 8/side")]},
  HB:{n:"Home Strength B", dur:"20–30 min", rpe:"5–6", obj:"A second no-equipment session with single-leg and side-to-side work.", steps:[S("Lateral lunges","3 × 6/side"),S("Push-ups","3 × 8–15"),S("Single-leg Romanian deadlift","2 × 8/leg"),S("Glute bridges","3 × 12"),S("Dead bugs","2 × 10"),S("Side plank","2 × 30 sec/side"),S("Inchworms","2 × 5"),S("Thoracic open books","2 × 8/side")]},
  MOB:{n:"Mobility & recovery", dur:"10–12 min", rpe:"1–2", obj:"Loosen up and recover. This should feel good.", steps:[S("Kneeling hip flexor stretch","30 sec/side"),S("Seated hamstring stretch","30 sec/side"),S("Lying figure-4 glute stretch","30 sec/side"),S("Wall calf stretch","30 sec/side"),S("Cross-body shoulder stretch","30 sec/side"),S("Arm circles, small to big","10 each way"),S("Cat-cow","8 slow reps"),S("Child's pose","30 sec")]},
  GD:{n:"General development", dur:"15–20 min", rpe:"3–4", obj:"Easy athletic movement plus mobility. Nothing heavy, nothing hard.", steps:[S("Skips and lateral shuffles","2 × 20 yd each"),S("Bodyweight squats","2 × 10"),S("Glute bridges","2 × 10"),S("Bird dogs","2 × 6/side"),S("Thoracic open books","6/side"),S("90/90 hip switches","8")]},
  CORE:{n:"Trunk & hips", dur:"12–15 min", rpe:"3–4", obj:"Short trunk circuit if you went to both coach days.", steps:[S("Dead bugs","2 × 10"),S("Bird dogs","2 × 8/side"),S("Side plank","2 × 30 sec/side"),S("Glute bridges","2 × 12")]},
  JHA:{n:"JH Home Strength", dur:"15–20 min", rpe:"4–5", obj:"Short and easy. Good reps only.", steps:[S("Bodyweight squats","2 × 10"),S("Push-ups","2 × 6–10"),S("Reverse lunges","2 × 6/side"),S("Glute bridges","2 × 10"),S("Bird dogs","2 × 6/side"),S("Side plank","2 × 15 sec/side")]},
  JMOB:{n:"Mobility", dur:"6–8 min", rpe:"1–2", obj:"Loosen up. Should feel good.", steps:[S("Kneeling hip flexor stretch","20 sec/side"),S("Seated hamstring stretch","20 sec/side"),S("Cross-body shoulder stretch","20 sec/side"),S("Arm circles, small to big","10 each way"),S("Child's pose","30 sec")]}};

/* ---- day schedule ---- */
const LABEL = {coach:["Coach-led","lb-power"], test:["Coach-led · Testing","lb-speed"], opt:["Optional","lb-opt"], rec:["Recovery","lb-rec"], home:["On your own","lb-gf"], rest:["Rest","lb-rest"]};
function dayPlan(ds, lv){
  if (ds < START || ds > END) return null;
  const w = wkOf(ds); if (!w) return null;
  const dn = DAYN[(parseD(ds).getDay()+6)%7], J = lv==="JH";
  if (J && ds < JH78) return {ds, w, dn, k:"none", title:"Junior high starts Tue Dec 8", note:"7th–8th graders start Tue Dec 8; 6th graders after winter break (Tue Jan 5)."};
  const base = {ds, w, dn, ph:phOf(ds)};
  if (typeof DAY_OFF!=="undefined" && DAY_OFF[ds]) return Object.assign(base, {k:"home", tpl: J ? "JHA" : "HB", title:"No practice (finals)", alt:"MOB", dayOff: DAY_OFF[ds]});   // Dec 17: not coach-led
  if (dn==="Sun") return Object.assign(base, {k:"rest", title:"Rest"});
  if (w.brk) {
    if (dn==="Tue") return Object.assign(base, {k:"home", tpl: J ? "JHA" : "HA", title:(J?"JH ":"") + "Home Strength A", alt:"MOB"});
    if (dn==="Thu") { const xmas = ds==="2026-12-24" || ds==="2026-12-31"; return Object.assign(base, {k:"home", tpl: J ? "JHA" : "HB", title: J ? "JH Home Strength" : "Home Strength B", alt:"MOB", note: xmas ? (ds==="2026-12-24" ? "Christmas Eve: skip it, or do it Wed or Sat instead." : "New Year's Eve: skip it, or do it Wed or Sat instead.") : ""}); }
    if (ds==="2026-12-25" || ds==="2027-01-01") return Object.assign(base, {k:"rest", title:"Holiday: rest"});
    return Object.assign(base, {k:"opt", tpl: J ? "JMOB" : "MOB", title:"Optional mobility"});
  }
  if (dn==="Tue" || dn==="Thu") {
    const src = (J ? JH : HS)[dn.toLowerCase()][w.n]; if (!src) return Object.assign(base, {k:"rest", title:"No session"});
    const test = !!src.t;
    const title = test ? (w.n===6 ? "Baseline testing" : "Final preseason testing")
      : dn==="Tue" ? "Strength & linear power" : "Rotational power & athletic development";
    return Object.assign(base, {k: test ? "test" : "coach", src, title: (J && src.first ? "First day · " : "") + title,
      obj: test ? "Testing replaces the explosive block and most of the lifting today. Record everything; nothing is a max."
        : dn==="Tue" ? "Lower-body force, upper-body pressing strength, posterior-chain strength and explosive hip extension."
        : "Rotational force, single-leg strength, coordination, balance and fast force transfer.",
      dur: J ? "45–60 min" : (test ? "75–85 min" : dn==="Tue" ? "80 min" : "85 min"), rpe: J ? "4–6" : (w.n===1 ? "5–6" : "5–7 new · " + w.rpe + " experienced")});
  }
  if (dn==="Mon") return Object.assign(base, {k:"opt", tpl: J ? "JMOB" : "MOB", alt: J ? null : "GD", title:"Optional: mobility + general development"});
  if (dn==="Wed") return Object.assign(base, {k:"rec", tpl: J ? "JMOB" : "MOB", title:"Recovery or rest"});
  if (dn==="Fri") return Object.assign(base, {k:"opt", tpl: J ? "JHA" : "HA", alt: J ? "JMOB" : "CORE", title:"Optional supplemental", note: J ? "Only if you missed a coach day this week. Otherwise rest or mobility." : "Missed Tue or Thu? Do Home Strength A. Went to both? Trunk & hips or mobility only, or rest."});
  if (dn==="Sat") return Object.assign(base, {k:"opt", tpl: J ? "JMOB" : "MOB", title:"Optional: play, move, or mobility", note:"Play a sport, shoot hoops, walk, bike: anything active you enjoy. Or rest."});
  return null;
}

/* ---- session assembly (Mode A default; Mode B inserts coach-led technique and trims the rest) ---- */
let MODES = {}, MDRAFT = null, TT = {}, TEV = {}, TMODS = {};
const LIFT_FIRST = {"2026-12-15":true};   // Dec 14 (Coach Witt): Distance + Throws start the day lifting together
const modeOf = (ds, lv) => ((MODES[ds]||{})[lv]) || {};
const modeBOK = (p) => p && (p.k==="coach") && inLC(p.ds);
const less = s => String(s).replace(/(^|up to\s)(\d)(\s*×)/i, (m0,a,n,b) => a + Math.max(1, +n-1) + b);
function session(p, lv){
  const J = lv==="JH", src = p.src, dn = p.dn.toLowerCase(), M = modeOf(p.ds, lv), B = M.m==="B" && modeBOK(p);
  const wu = src.wu ? WU[src.wu] : J ? WU.jtue.concat(dn==="thu" ? WU.jthuAdd : []) : WU.tue.concat(dn==="thu" ? WU.thuAdd : []);
  const cd = src.cd ? CD[src.cd] : CD[dn];
  // Dec 14 (Coach Witt): LIFT_FIRST days start in the weight room with Distance (team lift first), then the throws-only block on their own
  if (LIFT_FIRST[p.ds] && sharedLift(src) && !src.lift.none && !B && !src.t) {
    const out = [{k:"team", tk:"teamfirst", n:"A · Team lift (with Distance)", t: J && !src.full ? "15–20 min" : "25–30 min", rows: src.s, rest: J ? "45–60 sec" : "2–3 min on the heavier sets, 60–90 sec on the rest", lift: src.lift}];
    if (src.e) out.push({k:"thx", tk:"thxafter", n:"B · Throws block (throwers only)", t: J && !src.full ? "10 min" : "15 min", rows: src.e, rest: J ? "60 sec" : "60–90 sec on jumps and med ball throws, 45–60 sec on the bands"});
    out.push({k:"cool", n:"C · Cool-down", t: J ? "5 min" : "8 min", rows:cd});
    return {blocks: out, B:false};
  }
  const blocks = [{k:"warm", n:"A · Dynamic warm-up", t: J ? "8–10 min" : "12 min", rows:wu}];
  if (B) blocks.push({k:"tech", n:"Technical throws development (throwing coach)", t: J ? "15–20 min" : "25–30 min", rows:[], tech:M.tech||""});
  if (src.t) blocks.push({k:"test", n:"B · Testing", t: J ? "20–25 min" : "35–40 min", rows:src.t});
  if (sharedLift(src)) {
    const R2 = src.rounds > 1 ? src.rounds : 0;   // e.g. Dec 3: the whole throws block twice
    if (src.e) blocks.push({k:"thx", n:"B · Throws block (throwers only)" + (R2 ? ` · do it ${R2} times through` : ""), t: R2 ? "25–30 min" : B ? (J && !src.full ? "5–8 min" : "10 min") : (J && !src.full ? "8–10 min" : "15 min"),
      rows: B ? src.e.filter((r,i) => i<2 || /external rotation|face pull/i.test(r[0])) : src.e, rest: J ? "60 sec" : "60–90 sec on med ball throws, 45–60 sec on the rest"});
    if (!src.lift.none) blocks.push({k:"team", n:"C · Team lift (whole team)", t: J && !src.full ? "15 min" : src.t ? "15–20 min" : "25–30 min",
      rows: B && !J ? src.s.slice(0, 4) : src.s, rest: J ? "45–60 sec" : "2–3 min on the heavier sets, 60–90 sec on the rest", lift: src.lift});
  } else {
  if (src.e) blocks.push({k:"exp", n:"B · Explosive development", t: B ? (J ? "8 min" : "10 min") : (J ? "10–12 min" : dn==="tue" ? "15 min" : "20 min"),
      rows: B ? src.e.slice(0, 2).map(r => [r[0], J ? r[1] : less(r[1]), r[2]]) : src.e, rest: J ? "60 sec, or longer to keep it fast" : "60–90 sec, or longer to keep every rep fast"});
    blocks.push({k:"str", n:"C · Primary strength", t: J ? "15–20 min" : src.t ? "15–20 min" : "30 min", rows: B && !J ? src.s.map((r,i) => i<2 ? r : [r[0], less(r[1]), r[2]]) : src.s,
      rest: J ? "60–90 sec" : "90 sec–2 min on the first two lifts, 60–90 sec on the rest"});
    if (src.a && src.a.length) { const a = B ? src.a.filter(r => /external rotation|face pull/i.test(r[0])) : src.a;
      if (a.length) blocks.push({k:"acc", n: dn==="thu" ? "D · Rotational & accessory strength" : "D · Accessory strength", t: B ? "5 min" : J ? "8–10 min" : "15 min", rows:a, rest:"45–60 sec"}); }
  }
  blocks.push({k:"cool", n:(sharedLift(src) ? "D" : "E") + " · Cool-down", t: J ? "5 min" : "8 min", rows:cd});
  return {blocks, B};
}
const BLK_TIP = {warm:"", tech:"", test:"Testing replaces equivalent training volume. Same protocol every test date: write down method, surface and med ball weight.",
  exp:"Explosive work comes before heavy lifting, while you're fresh. Every rep fast; stop the set if it slows down.",
  str:"Beginners: lower loads, higher reps (RPE 5–7) until your coach says your technique is ready. Experienced: RPE 7–8 when appropriate. Leave 2–3 reps in reserve. Never to failure, no forced reps, no maxes.",
  acc:"Controlled reps. Train both sides.", cool:"",
  teamfirst:"Start here: weight room with the Distance group, same lift and same order. Do one easy warm-up set before each lift. Never to failure; leave 2–3 reps in reserve.",
  thxafter:"Throwers on your own once Distance heads out: work down the list with a partner. Every jump and throw fast; stop the set if it gets sloppy. None of this repeats the team lift.",
  thx:"Throwers only, kept short. Med ball throws first while you're fresh, every rep fast. Then the upper-body and shoulder work.",
  team:"Same lift as the sprinters this week, same order, same sets: one menu for the whole weight room. Never to failure; leave 2–3 reps in reserve."};

/* ---- register strength blocks as lift cards ("Throws Strength · W3 Tue" → View lifts) ---- */
const liftKey = (lv, n, dn) => "T" + (lv==="JH" ? "J" : "") + "W" + n + dn;
const homeKey = (tpl) => "TH" + tpl;
function regLifts(){
  if (typeof LIFTS==="undefined") return;
  const addEx = name => { if (typeof EX==="undefined" || EX[name]) return; const x = libFind(name); if (x) EX[name] = {cue: x.cues.split("|").join(". ") + ".", eq: x.eq, alt: x.beg || "", th:1}; };
  ["HS","JH"].forEach(lv => ["tue","thu"].forEach(dn => Object.entries((lv==="JH"?JH:HS)[dn]).forEach(([n, src]) => {
    const w = WEEKS.find(x=>x.n===+n), D = dn==="tue" ? "Tue" : "Thu";
    const rows = sharedLift(src) ? [...src.s.map(r=>[r[0], r[1], true]), ...(src.e||[]).map(r=>[r[0], r[1] + " (throws block)"])] : [...src.s.map(r=>[r[0], r[1], true]), ...(src.a||[]).map(r=>[r[0], r[1]])]; rows.forEach(r=>addEx(r[0]));
    LIFTS[liftKey(lv, n, D)] = {name:(lv==="JH"?"JH ":"") + "Throws Strength · W" + n + " " + D, when: sharedLift(src) ? (src.lift.none ? `Throws · Week ${n} ${D} · Throws block only (the team lifts Tuesday).` : `Throws · Week ${n} ${D} · Team lift (whole team): ${src.lift.name}, then the throws block.`) : `Throws · Week ${n} ${D} · ${PHASES[w.ph-1].name}. Primary lifts: ${lv==="JH" ? w.jrx : w.rx} (experienced HS target).`, jh: lv==="JH" ? 1 : 0, gen:1, th:1, rest: lv==="JH" ? "60–90 sec" : "Main lifts 90 s–2 min · others 45–60 s",
      note: lv==="JH" ? "Light and competency-based. Never to failure." : "Beginners RPE 5–7, experienced RPE 7–8. Leave 2–3 reps in reserve. No maxes, no forced reps.", ex: rows}; })));
  Object.entries(IND).forEach(([k, T]) => { T.steps.forEach(r=>addEx(r[0])); LIFTS[homeKey(k)] = {gen:1, th:1, name: T.n + " · throws", when: "Throws · " + T.dur + " · no equipment", home:1, rest:"30–45 sec", note:T.obj, ex:T.steps.map(r=>[r[0], r[1]])}; });
}
window.TH_LIFT = t => { const m = String(t).match(/\b(JH )?Throws Strength · (?:W(\d+) (Tue|Thu)|Home (\w+))\b/); if (!m) return null;
  const k = m[4] ? homeKey(m[4]) : liftKey(m[1] ? "JH" : "HS", m[2], m[3]); return typeof LIFTS!=="undefined" && LIFTS[k] ? k : null; };

/* ---- state ---- */
const TH = window.TH = {lv:"HS", tab:"cal", sel:null, me:"", lib:{q:"", g:""}, tst:{d:"", lv:"HS", draft:null, msg:{kind:"",text:""}}, ed:{msg:{kind:"",text:""}, draft:null}, mmsg:{kind:"",text:""}};
try { TH.lv = localStorage.getItem("th-lv") || "HS"; TH.me = localStorage.getItem("th-me") || ""; } catch(e){}
const isThrower = a => !!a && (!!(typeof THROW!=="undefined" && THROW[a.id]) || (a.cats||[]).some(c => c==="Shot Put" || c==="Discus"));
const throwers = lv => ATHLETES.filter(a => (!lv || a.level===lv) && isThrower(a)).sort((x,y)=>x.name.localeCompare(y.name));
const evOf = a => TEV[a.id] || ((a.cats||[]).includes("Shot Put") && (a.cats||[]).includes("Discus") ? "B" : (a.cats||[]).includes("Discus") ? "DT" : (a.cats||[]).includes("Shot Put") ? "SP" : "");
const EVN = {SP:"Shot put", DT:"Discus", B:"Shot put + discus"};
const meTh = () => { const a = TH.me && ATHLETES.find(x=>x.id===TH.me); return a || null; };
const outOf = a => a && TMODS[a.id] && TMODS[a.id].out ? String(TMODS[a.id].out).toLowerCase().split(/[,;]+/).map(s=>s.trim()).filter(Boolean) : [];

/* =====================================================================================================
   VIEWS
   ===================================================================================================== */
const rowsTbl = (rows, out) => `<table class="th-rows">${rows.map(([x,p,n]) => { const o = out && out.some(t => x.toLowerCase().includes(t)); const L = libFind(x);
  const vu = window.vidFor ? vidFor(x) : "";
  return `<tr class="${o?"out":""}"><td><b>${esc(x)}</b>${vu ? ` <a class="vid" href="${esc(vu)}" target="_blank" rel="noopener"><i>▶</i>Video</a>` : ""}${L && L.gate ? `<span class="th-pill gate" title="Needs demonstrated competency and a coach's OK">coach-approved</span>` : ""}${n?`<span class="sub">${esc(n)}</span>`:""}${o?`<span class="sub">Coach removed this for you.</span>`:""}</td><td class="rx">${esc(p)}</td></tr>`; }).join("")}</table>`;
function noThrowHTML(rows){
  const alts = rows.map(r => libFind(r[0])).filter(x => x && x.alt);
  return alts.length ? `<details><summary class="note">No throwing space or supervision? Swap these</summary><ul style="margin:4px 0 0">${alts.map(x=>`<li><b>${esc(x.name)}</b> → ${esc(x.alt)}</li>`).join("")}</ul></details>` : "";
}
function techHTML(b, p, lv){
  const custom = (b.tech||"").trim();
  return `<div class="th-blk tech"><h4>${esc(b.n)} <small>${esc(b.t)}</small></h4>
    ${custom ? `<p style="margin:0;white-space:pre-wrap">${esc(custom)}</p>` : `<ul style="margin:0">
      <li>Event-specific instruction from the throwing coach: positions, footwork and the coach's chosen progressions.</li>
      <li>${lv==="JH" ? "Foundational patterns only: grip, stance, standing throws with a light implement or med ball." : "Shot put and discus groups split here. Technique choices (like glide vs rotational) are the throwing coach's call."}</li>
      <li>Supervised throwing: one sector, throw and retrieve on the coach's call only. No unsupervised releases.</li></ul>`}
    <p class="note" style="margin:0">Technique replaces part of the workout (fewer explosive sets, no accessory block); it isn't added on top. Done before fatigue.</p></div>`;
}
function blockHTML(b, p, lv, out){
  if (b.k==="tech") return techHTML(b, p, lv);
  return `<div class="th-blk ${b.k==="test"?"test":""}"><h4>${esc(b.n)} <small>${esc(b.t)}${b.rest?` · rest ${esc(b.rest)}`:""}</small></h4>${rowsTbl(b.rows, out)}
    ${b.k==="team" && b.lift ? `<p class="note" style="margin:0">This week: <b>${esc(b.lift.name)}</b>${b.lift.note ? ` · ${esc(b.lift.note)}` : ""}</p>` : ""}${BLK_TIP[b.tk || b.k] ? `<p class="note" style="margin:0">${esc(lv==="JH" && (b.k==="str" || b.k==="team") ? "Light weights or bodyweight. Learn the movement first; your coach decides when you add weight. Never to failure." : BLK_TIP[b.tk || b.k])}</p>` : ""}${b.k==="exp" || b.k==="thx" ? noThrowHTML(b.rows) : ""}</div>`;
}
function modeBar(p, lv, B){
  const ok = modeBOK(p), why = p.k==="test" ? "Testing day: Mode A." : !inLC(p.ds) ? "Mode B runs Dec 7 – Feb 6." : "";
  const M = modeOf(p.ds, lv);
  return `<div class="th-mode"><span class="${B?"chip-b":"chip-a"}">${B ? "Mode B · Technical throws development" : "Mode A · General athletic development"}</span>
    <span class="note" style="margin:0">${B ? "A qualified throwing coach is leading technique today." : "Default. Any coach who can supervise these exercises can run it. No shot put or discus releases."}</span>
    ${canPost ? `<details style="width:100%"><summary class="note">Coach: set today's mode${why?` (${esc(why)})`:""}</summary>
      <div class="ed-row" style="flex-wrap:wrap;gap:6px;margin-top:6px"><div class="seg" role="group" aria-label="Practice mode">
        <button type="button" aria-pressed="${!B}" onclick="TH.setMode('${p.ds}','${lv}','A')">Mode A</button>
        <button type="button" aria-pressed="${B}" ${ok?"":"disabled"} onclick="TH.setMode('${p.ds}','${lv}','B')">Mode B · throwing coach here</button></div></div>
      ${ok ? `<label class="ed-row" style="margin-top:6px"><span>Technical plan (optional)</span><textarea id="th-tech" rows="3" placeholder="e.g. Shot: power position stand throws 3 × 5, then half-turn drills. Discus: standing throws, 1 sector, 8 throws each.">${esc(M.tech||"")}</textarea></label>
        <button type="button" class="btn sm" onclick="TH.saveTech('${p.ds}','${lv}')">Save technical plan</button>` : ""}
      <p class="ed-msg ${TH.mmsg.kind}" role="status" style="margin:4px 0 0">${esc(TH.mmsg.text)}</p></details>` : ""}</div>`;
}
function stepsHTML(T, ds){
  const key = n => `th-ck-${ds}-${n}`;
  return `<ul class="sp-checks">${T.steps.map(([n,p],k) => `<li class="sp-step"><input type="checkbox" aria-label="${esc(n)} done" ${store.get(key(k))?"checked":""} onchange="TH.tick('${key(k)}',this.checked)"><span><b>${esc(n)}</b> · <span class="dose">${esc(p)}</span></span></li>`).join("")}</ul>`;
}
function doneHTML(ds, lv){
  if (lv==="JH") return "";   // JH: no completion reporting
  const v = store.get("th-done-"+ds) || "";
  return `<div class="sp-done"><span class="muted" style="font-size:13px">How did it go?</span>${[["done","Completed as written"],["mod","Did a modified version"],["rest","Rested"],["skip","Skipped"]].map(([k,l])=>`<button type="button" class="btn sm" aria-pressed="${v===k}" onclick="TH.done('${ds}','${v===k?"":k}')">${l}</button>`).join("")}
    <span class="note" style="width:100%;margin:0">Saved on this phone.</span></div>`;
}
function dayCard(p, lv){
  const L = LABEL[p.k] || LABEL.rest, a = meTh(), out = outOf(a), mod = a && TMODS[a.id];
  let body = "", facts = "";
  if (p.k==="coach" || p.k==="test") {
    const s = session(p, lv);
    facts = `<div class="sp-facts"><div><span>How long</span><b>${esc(p.dur)}</b></div><div><span>How hard</span><b>RPE ${esc(p.rpe)}</b></div><div><span>Team lift</span><b>${esc((p.src && p.src.lift && p.src.lift.name) || (lv==="JH" ? p.w.jrx : p.w.rx))}</b></div><div><span>Goal</span><b>${esc(p.obj)}</b></div></div>`;
    body = `${modeBar(p, lv, s.B)}
      ${p.src.note ? `<div class="sp-banner">${esc(p.src.note)}</div>` : ""}
      ${mod && mod.note ? `<div class="sp-banner"><b>Coach note for ${esc(a.name.split(" ")[0])}:</b> ${esc(mod.note)}</div>` : ""}
      ${s.blocks.map(b => blockHTML(b, p, lv, out)).join("")}
      <details class="sp-tech"><summary><b>Equipment swaps</b></summary><ul style="margin:4px 0 0">
        <li>No barbell or rack: dumbbell or goblet versions of every lift.</li><li>No trap bar: dumbbell deadlift.</li><li>No cable: band, on a secure anchor only.</li>
        <li>No box: jump and stick on the floor.</li><li>No pull-up bar or pulldown: inverted rows under a sturdy bar, or band pulldowns.</li>
        <li>Other winter sport or another lifting program? Talk to your coach: we'll cut the lifting and keep the explosive and mobility work.</li></ul></details>
      ${canPost ? `<div><button type="button" class="btn sm" onclick="TH.print('${p.ds}','${lv}')">Print session plan</button></div>` : ""}
      ${doneHTML(p.ds, lv)}`;
  } else if (p.tpl) {
    const T = IND[p.tpl], A = p.alt && IND[p.alt];
    facts = `<div class="sp-facts"><div><span>How long</span><b>${esc(T.dur)}</b></div><div><span>How hard</span><b>RPE ${esc(T.rpe)}</b></div><div><span>Equipment</span><b>None</b></div><div><span>Goal</span><b>${esc(T.obj)}</b></div></div>`;
    body = `${p.note ? `<div class="sp-banner">${esc(p.note)}</div>` : ""}<p class="sp-pre"><b>${esc(T.n)}</b>${p.k!=="home" ? " · optional" : ""}</p>${stepsHTML(T, p.ds)}
      ${A ? `<details class="sp-tech"><summary><b>Or: ${esc(A.n)}</b> · ${esc(A.dur)}</summary>${stepsHTML(A, p.ds+"-alt")}</details>` : ""}
      <p class="note" style="margin:4px 0 0">Optional and voluntary. Don't stack extra sessions to "make up" work: more isn't better. Stop if anything hurts and tell your coach or athletic trainer.</p>${doneHTML(p.ds, lv)}`;
  } else body = `<p style="margin:0">${p.k==="none" ? esc(p.note||"") : "No assigned workout. Rest, or a comfortable walk."}${p.note && p.k!=="none" ? ` <b>${esc(p.note)}</b>` : ""}</p>`;
  if (p.dayOff && typeof offBanner==="function") body = offBanner(p.dayOff) + body;
  return `<div class="panel sp-daycard"><div class="sp-dhead"><div><div class="sp-ddate">${parseD(p.ds).toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"})} · Week ${p.w.n} · Phase ${p.ph?p.ph.n:"–"}</div>
      <span class="sp-lb ${L[1]}">${esc(L[0])}</span></div></div>
    <h2 class="sp-dtitle">${esc(p.title)}</h2>${facts}${body}</div>`;
}
const defaultSel = () => { const t = iso((typeof planDay !== "undefined" ? planDay : today)); return t < START ? START : t > END ? END : t; };
function calView(){
  const lv = TH.lv;
  if (!TH.sel || TH.sel < START || TH.sel > END) TH.sel = defaultSel();
  const w = wkOf(TH.sel), wi = WEEKS.indexOf(w), tIso = iso(today), pool = throwers(lv), a = meTh();
  const strip = DAYN.map(dn => { const ds = iso(addDays(w.start, DAYN.indexOf(dn))), p = dayPlan(ds, lv), L = p ? (LABEL[p.k]||null) : null;
    return `<button type="button" class="sp-dbtn ${L?L[1]:"lb-none"} ${ds===tIso?"today":""}" aria-pressed="${ds===TH.sel}" ${p?"":"disabled"} onclick="TH.sel='${ds}';render()"><b>${dn}</b><span>${parseD(ds).getDate()}</span><small>${L?esc(L[0].replace("Coach-led · ","")):"—"}</small></button>`; }).join("");
  const p = dayPlan(TH.sel, lv);
  return `<div class="sp-me"><label for="th-me" class="muted" style="font-size:14px">Find my workout:</label>
      <select id="th-me" onchange="TH.setMe(this.value)"><option value="">Pick your name</option>${pool.map(x=>`<option value="${x.id}" ${TH.me===x.id?"selected":""}>${esc(x.name)}</option>`).join("")}</select>
      ${a ? `<span class="tchip">${esc(EVN[evOf(a)]||"Throws")}</span>` : ""}</div>
    <div class="weekpick" style="justify-content:flex-start"><button type="button" aria-label="Previous week" ${wi<=0?"disabled":""} onclick="TH.week(-1)">‹</button>
      <b>Wk ${w.n} · ${fmt(parseD(w.start < START ? START : w.start))}–${fmt(addDays(w.start,6))}</b>
      <button type="button" aria-label="Next week" ${wi>=WEEKS.length-1?"disabled":""} onclick="TH.week(1)">›</button>
      ${TH.sel!==defaultSel() ? `<button type="button" class="btn sm" onclick="TH.sel=null;render()">Today</button>` : ""}</div>
    <div class="sp-banner ${w.brk?"off":""}"><b>Phase ${w.ph} · ${esc(PHASES[w.ph-1].name)}.</b> Week ${w.n}: <b>${esc(w.focus)}.</b> ${esc(w.obj)} <span class="mono">Team lift (with sprinters): ${esc(lv==="JH"?w.jrx:w.rx)}</span></div>
    <div class="sp-strip">${strip}</div>
    ${p ? dayCard(p, lv) : `<div class="panel"><p style="margin:0">Nothing scheduled.</p></div>`}
    <details class="panel"><summary><b>All 11 weeks</b></summary><div class="sp-wkgrid" style="margin-top:8px">${WEEKS.map((x,k)=>`<button type="button" class="sp-wk ${x.brk?"brk":""}" aria-pressed="${k===wi}" onclick="TH.sel='${x.start < START ? START : iso(addDays(x.start,1))}';render()"><b>Wk ${x.n} · ${fmt(parseD(x.start < START ? START : x.start))}</b>${esc(x.focus)}</button>`).join("")}</div></details>
    <div class="panel"><p class="note" style="margin:0"><b>Season (Feb 15 →):</b> the competitive-season throws program isn't written yet. We'll build it with our throwing coaches.</p></div>`;
}
const cite = k => `<li>${esc(SRC[k][0])}${SRC[k][1] ? ` <a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">Link ↗</a>` : ""}</li>`;
function philView(){
  const lv = TH.lv;
  return `<div class="panel"><h2>We are developing explosive athletes who throw, not simply weightlifters who participate in track and field.</h2>
      <p style="margin:0">This is the foundation our throwing coaches build on. It runs every Tuesday and Thursday whether or not a throwing coach is there, so shot and discus athletes never lose a day. It does not replace technical coaching.</p></div>
    <div class="panel"><h2>Six pillars</h2><ol style="margin:0">
      <li><b>Absolute strength.</b> Squat, hinge, press and pull, loaded only as technique allows.</li>
      <li><b>Explosive power.</b> Jumps, med ball throws and short sprints, done fresh and fast.</li>
      <li><b>Rotational power.</b> Hips first, then shoulders. Trained both directions.</li>
      <li><b>Athleticism & coordination.</b> Bounds, shuffles, landings and accelerations. Throwers stay athletes.</li>
      <li><b>Mobility & stability.</b> Hips, upper back, shoulders and ankles that move well and stay controlled.</li>
      <li><b>Event-specific technique</b> when a qualified throwing coach is available (Mode B).</li></ol></div>
    <div class="cols"><div class="panel"><h2>Where our ideas come from</h2><ul style="margin:0">
      <li><b>Bondarchuk · Transfer of training.</b> We pick exercises by how well they carry over to throwing: rotational med ball throws, the shot put-style press, single-leg and hip-extension strength. Adapted for teenagers: general exercises first, no advanced special-strength complexes.</li>
      <li><b>Holler · Feed the Cats.</b> Explosive reps are few, fast and fully recovered. If the speed drops, the set ends. No junk conditioning or long runs for throwers.</li>
      <li><b>Dietz · Triphasic.</b> We borrow the idea of training the lowering (eccentric), the pause (isometric) and the lift (concentric): controlled lowering, stuck landings, paused positions. Simple, age-appropriate versions only; no advanced triphasic blocks.</li>
      <li><b>NSCA Youth Resistance Training.</b> Supervised, progressive, technique before load, individual loading, never to failure.</li>
      <li><b>NSCA Long-Term Athletic Development.</b> 6th grade to senior year is one path: learn the movement, then load it, then make it explosive.</li></ul></div>
    <div class="panel"><h2>Rules we don't break</h2><ul style="margin:0">
      <li>Explosive work before heavy strength work. Technique before fatigue.</li>
      <li>Quality over quantity. Nobody lifts to failure; no forced reps; no maximal lifting or 1-rep max tests. We use RPE and reps in reserve.</li>
      <li>Strength progresses with competency, not the calendar. Beginners stay lighter with more reps.</li>
      <li>No unsupervised shot put or discus throwing, ever. Med ball releases only in a designated, supervised area.</li>
      <li>No unnecessary endurance running. Short accelerations stay in.</li>
      <li>Both sides trained in rotational work. High-intensity days are separated by recovery days.</li>
      <li>No Olympic lifts without qualified instruction. Push press, kettlebell swings and barbell lifts need a coach's OK.</li>
      <li>Other winter sport or another strength program? That counts. We adjust so you're not doubling up.</li>
      <li>No bodyweight rankings or body-composition tracking. We measure athletic performance and individual improvement.</li></ul></div></div>
    <div class="panel"><h2>Research & resources</h2><ul style="margin:0">${["ltad","yrt","bond","tri","holler","usatf"].map(cite).join("")}</ul></div>`;
}
function planView(){
  const lv = TH.lv;
  return `<div class="panel"><h2>Winter periodization</h2><div class="tbl"><table><thead><tr><th>Phase</th><th>Dates</th><th>Focus</th></tr></thead><tbody>${PHASES.map(p=>`<tr><td>${p.n}</td><td style="white-space:nowrap">${esc(p.d)}</td><td><b>${esc(p.name)}.</b> ${esc(p.obj)}</td></tr>`).join("")}</tbody></table></div></div>
    <div class="panel"><h2>Week by week</h2><div class="tbl"><table><thead><tr><th>Wk</th><th>Starts</th><th>Focus</th><th>HS team lift*</th><th>JH team lift</th><th>RPE (exp. HS)</th></tr></thead><tbody>
      ${WEEKS.map(w=>`<tr><td>${w.n}</td><td style="white-space:nowrap">${fmt(parseD(w.start < START ? START : w.start))}</td><td>${esc(w.focus)}${w.test?` <span class="th-pill">Test ${fmt(parseD(w.test))}</span>`:""}</td><td class="mono">${esc(w.rx)}</td><td class="mono">${esc(w.jrx)}</td><td class="mono">${esc(w.rpe)}</td></tr>`).join("")}</tbody></table></div>
      <p class="note" style="margin:6px 0 0">* Throwers lift the same weight-room session as the sprinters (HS: Tue and Thu), plus a short throws block. Loads: targets for experienced high school athletes, not requirements for everyone. Beginners stay at lower loads and higher reps (RPE 5–7) until their coach sees solid technique. Junior high never follows the high school loading.</p></div>
    <div class="cols"><div class="panel"><h2>The week</h2><div class="tbl"><table><tbody>
      <tr><td><b>Mon</b></td><td>Optional: mobility + general development (at home)</td></tr>
      <tr><td><b>Tue</b></td><td>Coach-led 3:30–5:15 · Strength &amp; linear power</td></tr>
      <tr><td><b>Wed</b></td><td>Recovery or rest</td></tr>
      <tr><td><b>Thu</b></td><td>Coach-led 3:30–5:15 · Rotational power &amp; athletic development</td></tr>
      <tr><td><b>Fri</b></td><td>Optional supplemental (only a full home session if you missed a coach day)</td></tr>
      <tr><td><b>Sat</b></td><td>Optional: play, move, or mobility</td></tr><tr><td><b>Sun</b></td><td>Rest</td></tr></tbody></table></div></div>
    <div class="panel"><h2>Testing dates</h2><ul style="margin:0"><li><b>Tue Jan 5</b> · baseline</li><li><b>Tue Feb 9</b> · final preseason</li></ul>
      <p class="note" style="margin:6px 0 0">Testing replaces the explosive block and most of the lifting that day. Shot and discus marks are recorded on Mode B days, always with the implement weight.</p>
      <h2 style="margin-top:12px">Who starts when</h2><ul style="margin:0"><li>High school: Tue Dec 1</li><li>7th–8th grade: Tue Dec 8</li><li>6th grade: Tue Jan 5 (after winter break)</li></ul></div></div>`;
}
function libView(){
  const q = TH.lib.q.toLowerCase(), g = TH.lib.g, get = s => (window.exGet && exGet(s)) || {};
  const list = LIBX.filter(x => (!g || x.grp===g) && (!q || (x.name+" "+x.help+" "+x.al.join(" ")).toLowerCase().includes(q)));
  const ul = s => `<ul style="margin:0;padding-left:16px">${String(s).split("|").map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`;
  return `<div class="panel"><h2>Throws exercise library</h2><p style="margin:0 0 6px">${LIBX.length} exercises. In any workout, tap an underlined exercise for <b>How does this help me?</b>, cues and today's prescription.</p>
      <p class="note" style="margin:0">Being in the library doesn't mean you're ready for it. Exercises marked <span class="th-pill gate">coach-approved</span> need demonstrated technique and a coach's OK. Exercises shared with the sprint program are the same entries, with a throws explanation added.</p></div>
    <div class="panel ed"><div class="ed-row" style="flex-wrap:wrap;gap:6px"><input type="search" placeholder="Search" value="${esc(TH.lib.q)}" oninput="TH.lib.q=this.value" onchange="render()">
      <select onchange="TH.lib.g=this.value;render()"><option value="">All categories</option>${Object.entries(GRP).map(([k,l])=>`<option value="${k}" ${g===k?"selected":""}>${esc(l)}</option>`).join("")}</select></div></div>
    <div class="th-lib">${list.map(x => { const e = get(x.share || x.slug), vid = e.video || (window.vidFor ? vidFor(x.name, x.share || x.slug) : "") || "";
      return `<div class="panel"><h3 style="margin:0">${esc(x.name)}${x.gate?` <span class="th-pill gate">coach-approved</span>`:""}</h3><p class="muted" style="margin:0">${esc(GRP[x.grp])}</p>
        <p style="margin:2px 0"><b>How does this help me?</b> ${esc(x.help)}</p>
        <dl><dt>How</dt><dd>${esc(x.how)}</dd><dt>Equipment</dt><dd>${esc(x.eq)}</dd><dt>Sets × reps</dt><dd class="mono">${esc(x.dose)}</dd>${x.rest?`<dt>Rest</dt><dd>${esc(x.rest)}</dd>`:""}
          <dt>Cues</dt><dd>${ul(x.cues)}</dd><dt>Mistakes</dt><dd>${ul(x.err)}</dd>${x.beg?`<dt>Beginner</dt><dd>${esc(x.beg)}</dd>`:""}${x.adv?`<dt>Next step</dt><dd>${esc(x.adv)}</dd>`:""}
          ${x.safe?`<dt>Safety</dt><dd>${esc(x.safe)}</dd>`:""}${x.alt?`<dt>No-throw swap</dt><dd>${esc(x.alt)}</dd>`:""}<dt>Junior high</dt><dd>${esc(x.jh||"Same")}</dd>
          <dt>Video</dt><dd>${vid ? `<a href="${esc(vid)}" target="_blank" rel="noopener">▶ Watch</a>` : `<a href="${esc(ytFind(x.name))}" target="_blank" rel="noopener">Search for a demo ↗</a> <span class="note">not verified yet</span>`}</dd></dl>
        ${canPost ? `<details><summary class="note">Coach: add a verified video</summary><div class="ed-row"><input id="thv-${x.slug}" value="${esc(vid)}" placeholder="Paste a video link you've watched"><button type="button" class="btn sm" onclick="TH.saveVid('${x.share||x.slug}','thv-${x.slug}')">Save</button></div></details>` : ""}</div>`; }).join("")}</div>`;
}
function jhView(){
  const rows = [["Session length","80–90 minutes","45–60 minutes"],["Primary strength sets","3–4","1–2 to start"],["Resistance","Progressive","Light, competency-based"],["Plyometrics","Progressive intensity","Low intensity"],["Medicine balls","Individualized (3–5 kg)","Light and manageable (2–3 kg)"],["Technical work","Event-specific (Mode B)","Foundational movement patterns"],["Main goal","Strength and power","Coordination and movement competency"]];
  return `<div class="panel"><h2>Junior high → high school pathway</h2><p style="margin:0 0 6px">Same movement patterns as high school, sized for junior high. Junior high athletes never automatically move up the high school loading.</p>
      <div class="tbl"><table><thead><tr><th></th><th>High school</th><th>Junior high</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table></div></div>
    <div class="cols"><div class="panel"><h2>By the time you get to high school, you can…</h2><ul style="margin:0">
      <li>Squat (goblet squat, full depth you control)</li><li>Hinge (RDL with a flat back)</li><li>Brace (dead bug, plank, carries)</li><li>Press (push-ups, dumbbell press)</li><li>Pull (rows, pulldowns)</li><li>Land safely (stick a jump, knees over toes)</li><li>Rotate through the hips and trunk (scoop toss, hips first)</li><li>Generate force explosively (jumps and throws that are fast)</li></ul></div>
    <div class="panel"><h2>The path</h2><ol style="margin:0">
      <li><b>6th grade · Learn.</b> Bodyweight and light med balls. Learn the names, the setup and safe landings. Starts after winter break.</li>
      <li><b>7th–8th grade · Build.</b> Light dumbbells, 2 sets, jump-and-stick, light rotational throws. Coach checks each pattern.</li>
      <li><b>9th grade · Load.</b> Goblet and dumbbell versions first, then barbell lifts once technique is solid.</li>
      <li><b>10th–12th · Power.</b> Heavier strength when earned, max-intent throws, coach-approved advanced lifts.</li></ol>
      <p class="note" style="margin:6px 0 0">Moving up a step is a coach decision based on technique, not age or how strong someone looks.</p></div></div>`;
}
function homeView(){
  const card = k => { const T = IND[k]; return `<div class="panel"><h3 style="margin:0">${esc(T.n)} <span class="muted" style="font-weight:400">· ${esc(T.dur)} · RPE ${esc(T.rpe)}</span></h3><p class="note" style="margin:2px 0 6px">${esc(T.obj)}</p><ul style="margin:0">${T.steps.map(([n,p])=>`<li><b>${esc(n)}</b> · ${esc(p)}</li>`).join("")}</ul></div>`; };
  return `<div class="panel"><h2>On your own</h2><ul style="margin:0"><li>No weight room or special equipment needed.</li><li>Optional. Never required, never "make-up" punishment.</li>
      <li>Keep it reasonable: if you made both coach days, one short home session (or just mobility) is plenty. Missed one? Home Strength A replaces it.</li>
      <li>Playing basketball, wrestling, swimming or lifting with another program? Skip the home strength days; mobility only.</li></ul></div>
    <div class="cols">${["HA","HB","MOB","GD","CORE"].map(card).join("")}</div><h2>Junior high</h2><div class="cols">${["JHA","JMOB"].map(card).join("")}</div>`;
}
/* ---- testing ---- */
const TF = [["bj","Standing broad jump","dist",""],["vj","Vertical jump","in",""],["mbc","Seated MB chest throw","dist","mbcw"],["mbr","Underhand MB toss","dist","mbrw"],["mbo","Backward OH MB throw","dist","mbow"],["sq","Squat working weight","lb","sqx"],["bp","Bench working weight","lb","bpx"],["sp","Shot put","dist","spw"],["dt","Discus","dist","dtw"]];
const TQ = {bj:"Horizontal power", vj:"Vertical power", mbc:"Upper-body power", mbr:"Total-body power", mbo:"Total-body power", a10:"Explosive acceleration", sq:"Lower-body strength", bp:"Upper-body strength", sp:"Competition", dt:"Competition"};
const toIn = v => { v = String(v||"").trim(); if (!v) return NaN; let m = /^(\d+)\s*['’-]\s*(\d+(?:\.\d+)?)?/.exec(v); if (m) return +m[1]*12 + (+m[2]||0); m = /^(\d+(?:\.\d+)?)\s*m$/i.exec(v); if (m) return +m[1]*39.3701; return parseFloat(v); };
const tNum = (k, v) => k==="a10" ? parseFloat(v) : (k==="sq"||k==="bp") ? parseFloat(v) : toIn(v);
const tBetter = (k, a, b) => k==="a10" ? a < b : a > b;
const keyOf = (k, r) => { const f = TF.find(x=>x[0]===k); const w = f && f[3] ? String(r[f[3]]||"").trim().toLowerCase() : ""; return (k==="sq"||k==="bp") ? w + "|" + String(r[k+"r"]||"") : w; };   // only compare like with like
function series(L, k){ const recs = (L||[]).filter(r => !isNaN(tNum(k, r[k]))); if (!recs.length) return null; const last = recs[recs.length-1], kk = keyOf(k, last); const same = recs.filter(r => keyOf(k, r)===kk); return {all:recs, same, last, kk}; }
function spark(vals, better){
  if (vals.length < 2) return ""; const W = 70, H = 20, mn = Math.min(...vals), mx = Math.max(...vals), sp = mx-mn || 1;
  const pts = vals.map((v,i) => `${(i*(W-4)/(vals.length-1)+2).toFixed(1)},${(better==="low" ? 2+(v-mn)/sp*(H-4) : H-2-(v-mn)/sp*(H-4)).toFixed(1)}`).join(" ");
  return `<svg class="th-spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.6" points="${pts}"/></svg>`;
}
function chg(k, s){
  if (!s || s.same.length < 2) return ""; const a = tNum(k, s.same[0][k]), b = tNum(k, s.last[k]); if (!a) return "";
  const pct = (b-a)/a*100 * (k==="a10" ? -1 : 1); return `<i class="${pct>=0?"th-up":"th-dn"}">${pct>=0?"▲":"▼"} ${Math.abs(pct).toFixed(1)}%</i>`;
}
const wTxt = (k, r) => { const f = TF.find(x=>x[0]===k); if (!f || !f[3] || !r[f[3]]) return ""; return (k==="sq"||k==="bp") ? ` · ${r[f[3]]} ×${r[k+"r"]||"?"}${r[k+"e"]?" @RPE "+r[k+"e"]:""}` : ` · ${r[f[3]]}`; };
TH.panel = function(a){
  if (!isThrower(a)) return "";
  const L = TT[a.id], mod = TMODS[a.id];
  if ((!L || !L.length) && !(mod && mod.note) && !canPost) return "";
  const cards = TF.map(([k,l]) => { const s = series(L, k); if (!s) return ""; const best = s.same.reduce((m,r)=> !m || tBetter(k, tNum(k,r[k]), tNum(k,m[k])) ? r : m, null);
    return `<div><span>${esc(l)}</span><b>${esc(best[k])}${k==="a10"?" s":(k==="sq"||k==="bp")?" lb":""}</b><i class="muted">${esc(wTxt(k, best).replace(/^ · /,""))}</i>${chg(k, s)} ${spark(s.same.map(r=>tNum(k,r[k])), k==="a10"?"low":"high")}</div>`; }).join("");
  return `<section class="panel"><div class="bar"><div><div class="eyebrow">Throws development${evOf(a)?" · "+esc(EVN[evOf(a)]):""}</div><h2>Getting more explosive</h2></div>${canPost?`<a class="btn sm" href="#throws" onclick="TH.tab='test';TH.tst.lv='${a.level}'">Enter tests</a>`:""}</div>
    ${mod && mod.note ? `<p class="sp-banner" style="margin:0 0 8px"><b>Coach note:</b> ${esc(mod.note)}${mod.out?` · Skip: ${esc(mod.out)}`:""}</p>` : ""}
    ${cards ? `<div class="th-best">${cards}</div>` : `<p class="note" style="margin:0">No tests yet. Baseline is Tue Dec 8.</p>`}
    ${L && L.length ? `<details style="margin-top:8px"><summary class="note">Every test</summary><div class="tbl"><table><thead><tr><th>Date</th>${TF.map(([,l])=>`<th>${esc(l)}</th>`).join("")}<th>Note</th></tr></thead><tbody>
      ${[...L].reverse().map(r=>`<tr><td>${fmt(parseD(r.d))}</td>${TF.map(([k])=>`<td class="mono">${r[k]?esc(r[k])+esc(wTxt(k,r)):"—"}</td>`).join("")}<td class="muted">${esc(r.note||"")}</td></tr>`).join("")}</tbody></table></div></details>` : ""}
    <p class="note" style="margin:8px 0 0">Best marks on top; % = change since your first test with the same med ball / implement weight (and same reps for lifts). Different weights are never compared.</p></section>`;
};
function testView(){
  const T = TH.tst;
  if (!canPost) return `<div class="panel"><h2>Testing</h2><p style="margin:0">Two test days: <b>Tue Jan 5</b> and <b>Tue Feb 9</b>. Your results show on your own athlete page. We compare you to you, never in public rankings.</p>
    <div class="tbl" style="margin-top:8px"><table><thead><tr><th>Test</th><th>What it measures</th></tr></thead><tbody>${TF.map(([k,l])=>`<tr><td>${esc(l)}</td><td>${esc(TQ[k])}</td></tr>`).join("")}</tbody></table></div></div>`;
  if (!T.d) { const t = iso(today), dates = ["2027-01-05","2027-02-09"]; T.d = dates.find(d => d >= t) || t; }
  if (!T.draft) { T.draft = {}; throwers(T.lv).forEach(a => { const r = (TT[a.id]||[]).find(x=>x.d===T.d); T.draft[a.id] = Object.assign({}, r||{}); }); }
  const pool = throwers(T.lv);
  const inp = (id, k, ph, cls) => `<input class="${cls||""}" aria-label="${esc(k)}" value="${esc((T.draft[id]||{})[k]||"")}" placeholder="${esc(ph)}" onchange="TH.tset('${id}','${k}',this.value)">`;
  const summary = pool.map(a => { const L = TT[a.id]; if (!L || !L.length) return ""; return `<tr><td><a href="#a-${a.id}">${esc(a.name)}</a></td>${TF.map(([k]) => { const s = series(L, k); return `<td class="mono">${s ? esc(s.last[k]) + " " + chg(k, s) : "—"}</td>`; }).join("")}</tr>`; }).join("");
  return `<div class="panel"><h2>Coach summary · ${T.lv==="JH"?"Junior high":"High school"}</h2><p class="note" style="margin:0 0 6px">Latest mark and % change since the first comparable test (same ball/implement weight, same reps). Coaches only.</p>
      ${summary ? `<div class="tbl"><table><thead><tr><th>Athlete</th>${TF.map(([,l])=>`<th>${esc(l)}</th>`).join("")}</tr></thead><tbody>${summary}</tbody></table></div>` : `<p class="note" style="margin:0">No tests saved yet.</p>`}</div>
    <div class="panel ed"><h2>Enter tests</h2>
      <div class="ed-row" style="flex-wrap:wrap;gap:6px"><label>Date <input type="date" value="${esc(T.d)}" onchange="TH.tst.d=this.value;TH.tst.draft=null;render()"></label>
        <div class="seg" role="group" aria-label="Level">${["HS","JH"].map(l=>`<button type="button" aria-pressed="${T.lv===l}" onclick="TH.tst.lv='${l}';TH.tst.draft=null;render()">${l}</button>`).join("")}</div></div>
      <p class="note" style="margin:4px 0">Distances as 7-2 or 7' 2" (feet-inches) or 2.18m. Weights: write the ball/implement weight (4 kg, 10 lb). Lifts: working weight (lb), reps, RPE, and the variation (goblet / back / DB / BB). Leave blanks.</p>
      ${pool.length ? `<div class="tbl th-tbl"><table><thead><tr><th>Athlete</th><th>Broad jump</th><th>Vertical</th><th>Seated MB chest</th><th>Underhand MB toss</th><th>Backward OH MB</th><th>Squat lb · reps · RPE · type</th><th>Bench lb · reps · RPE · type</th><th>Shot · implement</th><th>Discus · implement</th><th>Note</th></tr></thead><tbody>
        ${pool.map(a=>`<tr><td><b>${esc(shortName(a.name))}</b></td><td>${inp(a.id,"bj","7-2")}</td><td>${inp(a.id,"vj","in")}</td>
          <td>${inp(a.id,"mbc","dist")}${inp(a.id,"mbcw","kg","w")}</td><td>${inp(a.id,"mbr","dist")}${inp(a.id,"mbrw","kg","w")}</td><td>${inp(a.id,"mbo","dist")}${inp(a.id,"mbow","kg","w")}</td>
          <td>${inp(a.id,"sq","lb","w")}${inp(a.id,"sqr","reps","w")}${inp(a.id,"sqe","RPE","w")}${inp(a.id,"sqx","goblet","w")}</td><td>${inp(a.id,"bp","lb","w")}${inp(a.id,"bpr","reps","w")}${inp(a.id,"bpe","RPE","w")}${inp(a.id,"bpx","DB","w")}</td>
          <td>${inp(a.id,"sp","dist")}${inp(a.id,"spw","12 lb","w")}</td><td>${inp(a.id,"dt","dist")}${inp(a.id,"dtw","1.6 kg","w")}</td><td>${inp(a.id,"note","")}</td></tr>`).join("")}</tbody></table></div>` : `<p class="note">No throwers at this level yet. Add them on the Throwers tab.</p>`}
      <div class="ed-save"><button type="button" class="btn primary" onclick="TH.tsave()" ${saving?"disabled":""}>${saving?"Saving…":"Save tests"}</button><span class="ed-msg ${T.msg.kind}" role="status">${esc(T.msg.text)}</span></div></div>`;
}
/* ---- throwers (coach): group, events, individual changes ---- */
function grpView(){
  if (!canPost) return `<div class="panel"><p style="margin:0">Coaches set training groups. Tell your coach if you want to throw (shot put, discus, or both).</p></div>`;
  const lv = TH.lv, D = TH.ed.draft || (TH.ed.draft = {thr:Object.assign({}, THROW), ev:Object.assign({}, TEV), mod:JSON.parse(JSON.stringify(TMODS))});
  const pool = ATHLETES.filter(a => a.level===lv && ((a.cats||[]).some(c=>c==="Shot Put"||c==="Discus") || D.thr[a.id])).sort((x,y)=>x.name.localeCompare(y.name));
  const others = ATHLETES.filter(a => a.level===lv && !pool.includes(a)).sort((x,y)=>x.name.localeCompare(y.name));
  return `<div class="panel ed"><h2>Throwers · ${lv==="JH"?"Junior high":"High school"}</h2>
      <p class="note" style="margin:0 0 6px">Throws group = their main training group (they see the throws workouts on Workouts, Calendar and their page). Anyone who lists shot or discus also sees throws until you assign a main group. Changes for one athlete (skip an exercise, a note) show on their workout and page.</p>
      <div class="tbl"><table><thead><tr><th>Athlete</th><th>Gr</th><th>Throws group</th><th>Events</th><th>Winter</th><th>Coach note</th><th>Skip (comma list)</th></tr></thead><tbody>
      ${pool.map(a => { const m = D.mod[a.id] || {}; return `<tr><td><a href="#a-${a.id}">${esc(a.name)}</a></td><td>${a.grade}</td>
        <td><input type="checkbox" aria-label="${esc(a.name)} in throws group" ${D.thr[a.id]?"checked":""} onchange="TH.edSet('thr','${a.id}',this.checked)"></td>
        <td><select aria-label="${esc(a.name)} events" onchange="TH.edSet('ev','${a.id}',this.value)">${[["","—"],["SP","Shot put"],["DT","Discus"],["B","Both"]].map(([k,l])=>`<option value="${k}" ${(D.ev[a.id]|| (TEV[a.id]?"":evOf(a)))===k?"selected":""}>${l}</option>`).join("")}</select></td>
        <td>${typeof WINTER==="undefined" ? "" : WINTER.ids.includes(a.id) ? "★" : WINTER.maybe && WINTER.maybe[a.id] ? "◐" : ""}</td>
        <td><input aria-label="Coach note" value="${esc(m.note||"")}" placeholder="e.g. wrestling: no lower-body lifting" onchange="TH.edMod('${a.id}','note',this.value)"></td>
        <td><input aria-label="Exercises to skip" value="${esc(m.out||"")}" placeholder="back squat, box jumps" onchange="TH.edMod('${a.id}','out',this.value)"></td></tr>`; }).join("")}</tbody></table></div>
      <div class="ed-row" style="margin-top:6px"><select id="th-add"><option value="">Add someone to throws…</option>${others.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join("")}</select><button type="button" class="btn sm" onclick="const v=document.getElementById('th-add').value;if(v)TH.edSet('thr',v,true)">Add</button></div>
      <div class="ed-save"><button type="button" class="btn primary" onclick="TH.edSave()" ${saving?"disabled":""}>${saving?"Saving…":"Save throwers"}</button><span class="ed-msg ${TH.ed.msg.kind}" role="status">${esc(TH.ed.msg.text)}</span></div></div>`;
}
const TABS = [["cal","Today & Week"],["phil","Philosophy"],["plan","Winter Plan"],["lib","Exercise Library"],["test","Testing"],["jh","JH Pathway"],["home","At Home"],["grp","Throwers"]];
views.throws = function(){
  const body = TH.tab==="phil" ? philView() : TH.tab==="plan" ? planView() : TH.tab==="lib" ? libView() : TH.tab==="test" ? testView() : TH.tab==="jh" ? jhView() : TH.tab==="home" ? homeView() : TH.tab==="grp" ? grpView() : calView();
  return `${back}<div class="stack"><div class="bar"><div><div class="eyebrow">${TH.lv==="JH" ? "Dec 8, 2026 – Feb 14, 2027 (6th grade from Jan 5) · Junior high" : "Dec 1, 2026 – Feb 14, 2027 · High school"} · shot put &amp; discus</div><h1>Throws</h1>
      <p class="lede" style="margin:6px 0 0">Explosive athletes who throw. Same foundation for shot and discus; event technique comes from our throwing coaches.</p></div>
      <div class="seg" role="group" aria-label="Level">${[["JH","Junior High"],["HS","High School"]].map(([k,l])=>`<button type="button" aria-pressed="${TH.lv===k}" onclick="TH.setLv('${k}')">${l}</button>`).join("")}</div></div>
    <div class="seg mdtabs" role="group" aria-label="Section">${TABS.map(([k,l])=>`<button type="button" aria-pressed="${TH.tab===k}" onclick="TH.tab='${k}';render()">${l}</button>`).join("")}</div>
    ${body}</div>`;
};

/* ---- actions ---- */
TH.setLv = lv => { TH.lv = lv; store.set("th-lv", lv); const a = meTh(); if (a && a.level!==lv) { TH.me = ""; store.set("th-me", null); } TH.ed.draft = null; render(); };
TH.setMe = id => { TH.me = id; store.set("th-me", id || null); const a = meTh(); if (a && a.level!==TH.lv) { TH.lv = a.level; store.set("th-lv", a.level); } render(); };
TH.week = d => { const w = wkOf(TH.sel||defaultSel()), i = Math.max(0, Math.min(WEEKS.length-1, WEEKS.indexOf(w)+d)), dn = (parseD(TH.sel||defaultSel()).getDay()+6)%7; let s = iso(addDays(WEEKS[i].start, dn)); if (s < START) s = START; if (s > END) s = END; TH.sel = s; render(); };
TH.tick = (k,v) => store.set(k, v ? "1" : null);
TH.done = (ds,v) => { store.set("th-done-"+ds, v || null); render(); };
async function saveModes(next, ok){ const err = await publishFiles({"throws_modes.json": JSON.stringify(next)}); if (err) TH.mmsg = {kind:"err", text:err}; else { MODES = next; TH.mmsg = {kind:"ok", text:ok}; } render(); }
TH.setMode = (ds, lv, m) => { const next = JSON.parse(JSON.stringify(MODES)); next[ds] = Object.assign({}, next[ds], {[lv]: Object.assign({}, (next[ds]||{})[lv], {m})}); if (m==="A") delete next[ds][lv].m; saveModes(next, m==="B" ? "Mode B saved: athletes see the technical block today." : "Back to Mode A."); };
TH.saveTech = (ds, lv) => { const t = (document.getElementById("th-tech")||{}).value || ""; const next = JSON.parse(JSON.stringify(MODES)); next[ds] = Object.assign({}, next[ds], {[lv]: Object.assign({}, (next[ds]||{})[lv], {tech:t.trim()})}); saveModes(next, "Technical plan saved."); };
TH.tset = (id, k, v) => { (TH.tst.draft[id] = TH.tst.draft[id] || {})[k] = v; };
TH.tsave = async function(){
  const T = TH.tst, next = JSON.parse(JSON.stringify(TT));
  Object.entries(T.draft||{}).forEach(([id, r]) => { const clean = {}; Object.entries(r).forEach(([k,v]) => { v = String(v||"").trim(); if (v && k!=="d") clean[k] = v; });
    const list = (next[id]||[]).filter(x => x.d !== T.d); if (Object.keys(clean).length) list.push(Object.assign({d:T.d}, clean)); list.sort((a,b)=>a.d.localeCompare(b.d)); if (list.length) next[id] = list; else delete next[id]; });
  const err = await publishFiles({"thtests.json": JSON.stringify(next)});
  if (err) T.msg = {kind:"err", text:err}; else { TT = next; T.draft = null; T.msg = {kind:"ok", text:`Saved ${T.d} tests. They show on each athlete's page.`}; }
  render();
};
TH.edSet = (k, id, v) => { const D = TH.ed.draft; if (k==="thr") { if (v) D.thr[id] = true; else delete D.thr[id]; } else { if (v) D.ev[id] = v; else delete D.ev[id]; } TH.ed.msg = {kind:"", text:"Changed. Hit Save throwers."}; render(); };
TH.edMod = (id, k, v) => { const D = TH.ed.draft; D.mod[id] = Object.assign({}, D.mod[id], {[k]: v.trim()}); if (!D.mod[id].note && !D.mod[id].out) delete D.mod[id]; TH.ed.msg = {kind:"", text:"Changed. Hit Save throwers."}; };
TH.edSave = async function(){
  const D = TH.ed.draft; if (!D) return;
  const err = await publishFiles({"throwers.json": JSON.stringify(D.thr), "throw_events.json": JSON.stringify(D.ev), "throw_mods.json": JSON.stringify(D.mod)});
  if (err) TH.ed.msg = {kind:"err", text:err}; else { THROW = Object.assign({}, D.thr); TEV = Object.assign({}, D.ev); TMODS = JSON.parse(JSON.stringify(D.mod)); TH.ed.draft = null; TH.ed.msg = {kind:"ok", text:"Saved. Throwers now see the throws workouts."}; }
  render();
};
TH.saveVid = async function(slug, inputId){ const u = (document.getElementById(inputId)||{}).value || ""; if (window.exEditVideo) { await exEditVideo(slug, u.trim()); } render(); };

/* ---- run sheet: this date's coach-led session as timed blocks (Practice Sheets → Run sheets) ---- */
TH.runBlocks = function(ds, lv){
  const p = dayPlan(ds, lv);
  if (!p || !(p.k==="coach" || p.k==="test")) return {none: p ? (p.title || "No coach-led throws session") : "No throws session this date", title: p && p.title};
  const s = session(p, lv);
  return {title: p.title, sub: (s.B ? "Mode B · technical throws with the throwing coach" : "Mode A · general athletic development") + " · RPE " + p.rpe, obj: p.obj, dur: p.dur,
    blocks: s.blocks.map(b => ({name: b.n.replace(/^[A-E] · /,""), t: b.t, rest: b.rest || "", rx: b.k==="tech" ? [b.tech || "Positions, footwork, supervised throws (one sector, throw and retrieve on command)."] : b.rows.map(r => r[0] + (r[1] ? " " + r[1] : "") + (r[2] ? " (" + r[2] + ")" : "")), tip: BLK_TIP[b.tk || b.k] || ""})),
    safety: LIFT_FIRST[ds] ? "Never to failure, no maxes. Med balls: partner chest passes and slams only, in the designated spot. No shot or discus throws today." : "Explosive before heavy, technique before fatigue. Never to failure, no maxes. Med ball releases only in the designated area with a coach watching. No unsupervised shot or discus throws."};
};
/* ---- print: coach-facing session plan ---- */
TH.print = function(ds, lv){
  const p = dayPlan(ds, lv); if (!p || !p.src) return; const s = session(p, lv);
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Throws · ${esc(lv)} · ${esc(fmt(parseD(ds)))}</title>
    <style>body{font:13px/1.4 system-ui,sans-serif;margin:24px;color:#111}h1{font-size:20px;margin:0}h2{font-size:14px;margin:14px 0 4px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #bbb;padding:4px 6px;text-align:left;vertical-align:top}.n{margin-top:10px;font-size:12px}</style></head><body>
    <h1>BC ${lv==="JH"?"Junior High ":""}Throws · Week ${p.w.n} · ${esc(p.dn)} ${esc(fmt(parseD(ds)))} · ${esc(p.title)}</h1>
    <div>${s.B ? "Mode B · Technical throws development" : "Mode A · General athletic development"} · ${esc(p.dur)} · RPE ${esc(p.rpe)} · ${esc(p.obj)}</div>
    ${s.blocks.map(b => `<h2>${esc(b.n)} · ${esc(b.t)}${b.rest?" · rest "+esc(b.rest):""}</h2>${b.k==="tech" ? `<p>${esc(b.tech || "Throwing coach's plan: positions, footwork, supervised throws (one sector, throw/retrieve on command).")}</p>` : `<table>${b.rows.map(r=>`<tr><td style="width:55%"><b>${esc(r[0])}</b>${r[2]?" · "+esc(r[2]):""}</td><td>${esc(r[1])}</td><td style="width:25%"></td></tr>`).join("")}</table>`}`).join("")}
    <div class="n"><b>Every session:</b> explosive before heavy, technique before fatigue. Beginners RPE 5–7, experienced RPE 7–8. Never to failure, no forced reps, no maxes. Med ball releases only in the designated area with a coach watching. No unsupervised shot or discus throws.</div>
    <div class="n">Attendance / notes: ______________________________________________</div><script>window.onload=()=>window.print()<\/script></body></html>`;
  const win = window.open("", "_blank"); if (!win) return; win.document.write(html); win.document.close();
};

/* =====================================================================================================
   HUB INTEGRATION
   ===================================================================================================== */
// Workouts / Calendar / athlete week: each throws day is shown under Shot Put + Discus (display only, never saved into posted weeks)
const TG = ["Shot Put","Discus"];
function simpleLines(p, lv, P){
  const it = t => ({t, lv}), out = [];
  if (p.k==="coach" || p.k==="test") {
    const s = session(p, lv), D = p.dn;
    if (P) out.push(it(`Throws · ${s.B ? "Mode B (throwing coach)" : "Mode A (general athletic development)"} · ${p.title} · ${p.dur}`));
    s.blocks.forEach(b => {
      if (b.k==="warm") out.push(it(P ? `Warm-up (${b.t}): throws warm-up · ${b.rows.map(r=>r[0]).join(", ")}` : "Warm-up: throws warm-up"));
      else if (b.k==="tech") out.push(it(`Technique with the throwing coach (${b.t}): ${b.tech ? b.tech.split(/\n/)[0] : "positions, footwork, supervised throws"}`));
      else if (b.k==="test" || b.k==="exp") b.rows.forEach(r => out.push(it(`${b.k==="test" ? "Test: " : ""}${r[0]} ${r[1]}${b.k==="exp" ? " · rest 60–90 s" : ""}${P && r[2] ? " · " + r[2] : ""}`)));
      else if (b.k==="str") out.push(it(`${lv==="JH"?"JH ":""}Throws Strength · W${p.w.n} ${D}`));
      else if (b.k==="team" && b.tk) out.push(Object.assign(it(`Start in the weight room with Distance: ${b.lift.name} · ${lv==="JH"?"JH ":""}Throws Strength · W${p.w.n} ${D}`), {lf:true}));
      else if (b.k==="team") out.push(it(`Team lift with the whole team: ${b.lift.name}${b.lift.mod ? " (" + (TL_MOD[b.lift.mod]||"").replace(/:.*/,"") + ")" : ""} · ${lv==="JH"?"JH ":""}Throws Strength · W${p.w.n} ${D}`));
      else if (b.k==="thx") out.push(it(`Throws block (throwers only): ${b.rows.map(r => r[0] + " " + r[1]).join(", ")}`));
      else if (b.k==="cool") out.push(it(P ? `Cool-down (${b.t}): ${b.rows.map(r=>r[0]).join(", ")}` : "Cool-down: general stretching / mobility"));
    });
    if (P && LIFT_FIRST[p.ds]) out.push(it("Coaching: team lift first with Distance, then the throws block on their own (jumps and med balls fast); beginners RPE 5–7, experienced 7–8; never to failure; med ball releases only in the designated, supervised area."));
    else if (P) out.push(it("Coaching: throws block first (med balls fast), then the team lift with the sprinters; beginners RPE 5–7, experienced 7–8; never to failure; med ball releases only in the designated, supervised area."));
  } else if (p.tpl) {
    const T = IND[p.tpl];
    if (p.k==="home") out.push(it(`${p.note ? p.note + " " : ""}Throws Strength · Home ${p.tpl}`));
    else out.push(it(`Optional: ${T.n} (${T.dur}): ${T.steps.slice(0,4).map(r=>r[0].toLowerCase()).join(", ")}${T.steps.length>4?", + more":""}`));
  } else if (p.k==="none") return out;
  else out.push(it("Rest."));
  return out;
}
const prevInject = window.SP && SP.inject, prevWith = window.SP && SP.weeksWith, prevData = window.SP && SP.onData;
if (window.SP) {
  SP.inject = function(w, opt){
    const copy = prevInject ? prevInject(w, opt) : w; if (!copy || !copy.start) return copy;
    const P = !!(opt && opt.print);
    ["HS","JH"].forEach(lv => DAYN.forEach((dn, k) => {
      const ds = iso(addDays(copy.start, k)), p = dayPlan(ds, lv); if (!p) return;
      const items = simpleLines(p, lv, P); if (!items.length) return;
      let d = copy.days.find(x=>x.day===dn);
      if (!d) { d = {day:dn, focus:"", all:[], groups:{}, combos:[], gfocus:{}}; copy.days.push(d); }
      d.combos = d.combos || []; d.gfocus = d.gfocus || {};
      const ex = d.combos.find(c => c.th);
      if (ex) ex.items = ex.items.concat(items); else d.combos.push({groups:[...TG], name:"Throws", items, th:true});
      const ttl = p.k==="coach" || p.k==="test" ? "Throws · " + p.title + (modeOf(ds, lv).m==="B" && modeBOK(p) ? " (Mode B)" : "") : p.k==="rest" ? "Rest" : "Optional · " + (IND[p.tpl]||{n:p.title}).n;
      TG.forEach(g => { const gk = (lv==="JH" ? "JH " : "") + g; if (!d.gfocus[gk]) d.gfocus[gk] = ttl; });
    }));
    copy.days.sort((a,b)=>DAYN.indexOf(a.day)-DAYN.indexOf(b.day));
    return copy;
  };
  SP.weeksWith = function(list){
    const base = prevWith ? prevWith(list) : list, have = new Set((base||[]).map(w=>w.start));
    const extra = WEEKS.filter(w => !have.has(w.start)).map(w => ({start:w.start, days:[], spOnly:true}));
    return extra.length ? (base||[]).concat(extra).sort((a,b)=>a.start.localeCompare(b.start)) : base;
  };
  SP.onData = function(byKey){
    if (prevData) prevData(byKey);
    TH.onData(byKey);
  };
}
TH.onData = function(byKey){
  if (!byKey) return;
  if (byKey.throws_modes && typeof byKey.throws_modes==="object") MODES = byKey.throws_modes;
  if (byKey.thtests && typeof byKey.thtests==="object") TT = byKey.thtests;
  if (byKey.throw_events && typeof byKey.throw_events==="object") TEV = byKey.throw_events;
  if (byKey.throw_mods && typeof byKey.throw_mods==="object") TMODS = byKey.throw_mods;
};
if (window.HUB_BYKEY) TH.onData(window.HUB_BYKEY);
// warm-up / cooldown pop-ups ("Warm-up" and "Cool-down" pills on throws days)
TH.wu = function(kind){
  const lvJ = ((typeof athMode==="function" && athMode()) || {}).level==="JH";
  const L = kind==="wu" ? (lvJ ? WU.jtue.concat(WU.jthuAdd) : WU.tue.concat(WU.thuAdd)) : CD.tue.concat(CD.thu.filter(r => !CD.tue.some(x=>x[0]===r[0])));
  return {eye: kind==="wu" ? "Throws · shot put & discus" : "Throws · end of practice", title: kind==="wu" ? "Throws warm-up" : "Throws cool-down",
    html:`<ol class="steps">${L.map(([n,d])=>`<li><span>${esc(n)}</span><em>${esc(d)}</em></li>`).join("")}</ol>
      <p class="note" style="margin:10px 0 0">${kind==="wu" ? `${lvJ?"8–10":"12"} minutes. Thursdays add lateral shuffles, trunk rotations and lateral lunges (marked last).` : "5–8 minutes, easy and slow."} <a href="#throws" onclick="document.getElementById('abbrDlg').close()">Throws program →</a></p>`};
};
TH.phil = lv => philView().split('<div class="panel"><h2>Contact rules')[0].replace(/class="panel"/g,'class="ab-sec"');
TH.isThrowerViewer = () => { const a = typeof meA==="function" && meA(); if (/^#throws/.test(location.hash)) return true; if (!a) return typeof LI_CTX!=="undefined" && TG.includes(LI_CTX);
  return !!(typeof THROW!=="undefined" && THROW[a.id]) || ((a.cats||[]).some(c=>TG.includes(c)) && !(a.cats||[]).some(c=>["Sprints","Hurdles","Long Jump","High Jump","Pole Vault","Distance","Mid Distance"].includes(c))); };
// exercise library: register throws entries (shared ones get a throws section instead of a duplicate)
if (window.exAdd) exAdd(LIBX.map(x => ({slug: x.share || x.slug, name:x.name, aliases:x.al, own: !x.share, th:{grp:GRP[x.grp], help:x.help, gen:x.gen||"", how:x.how, eq:x.eq, dose:x.dose, rest:x.rest, cues:x.cues.split("|"), err:x.err.split("|"), beg:x.beg, adv:x.adv, safe:x.safe, alt:x.alt||"", jh:x.jh||"", gate:!!x.gate, find:ytFind(x.name)}})));
regLifts();
// menus, program blurbs, calendar group
if (!SECTIONS.some(s=>s.id==="throws")) { const i = SECTIONS.findIndex(s=>s.id==="sprints"); SECTIONS.splice(i<0 ? SECTIONS.length : i+1, 0, {id:"throws", g:"train", cnav:true, name:"Throws", blurb:"Shot put & discus: winter plan, dual practice modes, exercise library, testing, JH pathway"}); }
if (typeof PAGE_GROUPS!=="undefined") { const pg = PAGE_GROUPS.find(g=>g.name==="Programs"); if (pg && !pg.kids.some(k=>k[0]==="throws")) pg.kids.push(["throws","Throws"]); }
if (typeof PROG!=="undefined" && !PROG.th) PROG.th = ["Throws","Explosive athletes who throw: jumps, med ball throws and sprints done fresh, strength loaded only as technique allows, rotational power both ways. Technique comes from our throwing coaches.","throws"];
if (typeof CAL_GROUPS!=="undefined") ["HS","JH"].forEach(lv => { if (!CAL_GROUPS[lv].some(g=>g[0]==="Shot Put")) CAL_GROUPS[lv].push(["Shot Put","Throws (shot & discus)"]); });
TH.LIB = LIBX; TH.WEEKS = WEEKS; TH.dayPlan = dayPlan; TH.session = session; TH.libFind = libFind;
render();
})();
