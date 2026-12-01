/* BC Track Hub · Exercise education library (Nov 27, 2026).
   One entry per exercise with a stable slug. Any workout line that names an exercise (or an alias) becomes a button:
   hover shows a one-line "how does this help me?", click/tap/Enter opens the full card. Prescriptions stay in the workout
   text, so editing an exercise here never rewrites a dated workout. Coach edits are saved in hub key "exlib_edits". */
(function(){
"use strict";
const SRC = {ig1:"https://www.instagram.com/share/BCQB-MyJWD", ig2:"https://www.instagram.com/share/BAgimC0hWz", ig3:"https://www.instagram.com/share/_-JnP3J8K",
  fbPogo:"https://www.facebook.com/share/r/1DwRFs1fX8/?mibextid=wwXIfr", fbRebound:"https://www.facebook.com/share/r/1A7WA9EjWC/?mibextid=wwXIfr", fbAnkle:"https://www.facebook.com/share/r/1AEQNv7uMt/?mibextid=wwXIfr",
  fbToe:"https://www.facebook.com/share/r/19UXxk7Qnd/?mibextid=wwXIfr", fbMarch:"https://www.facebook.com/share/v/1A6Gfv8WYg/?mibextid=wwXIfr", fbBroad:"https://www.facebook.com/share/r/18hANvMsKG/?mibextid=wwXIfr",
  fbBlock:"https://www.facebook.com/share/r/19rww8qLXE/?mibextid=wwXIfr", fbBack:"https://www.facebook.com/share/r/1GUE1ua1SZ/?mibextid=wwXIfr", fbHam:"https://www.facebook.com/share/r/1FzuqPzXes/?mibextid=wwXIfr",
  fbFlutter:"https://www.facebook.com/share/r/1GJPWaqAMt/?mibextid=wwXIfr", fbKnee:"https://www.facebook.com/share/r/17yh6kwrJA/?mibextid=wwXIfr", fbDL:"https://www.facebook.com/share/r/1MmVcDA17L/?mibextid=wwXIfr"};
const CAT = {
  act:  ["Banded hip & glute activation","Hip stability for sprinting","Warm-up (1–2) or supplemental strength (2–3)","All year; rotate weekly","Can hold a bridge and side-lying position with control"],
  mob:  ["Active hip mobility","Usable range of motion at the hip","Warm-up: 1 set of 6–10, 2–3 exercises","All year","None"],
  reac: ["Reactive strength & ankle stiffness","Spring-like ankles, short ground contacts","After the warm-up, before or alongside max-velocity work (1–2 per session)","Dec foundations → Feb–Mar reactive → Apr–May low-volume maintenance","Clean bilateral pogos and quiet landings"],
  acc:  ["Acceleration & horizontal power","Push the ground back; explosive forward movement","Early in an acceleration session, fresh","Winter emphasis; maintained in season","Good acceleration posture on standing starts"],
  cyc:  ["Rapid leg cycling & explosive hip","Fast, stable leg action","After the main sprint work (1 per session)","Winter and early season","Solid plank and bridge positions"],
  start:["Starting positions","Acceleration skill from different positions","Acceleration session: 1–2 variations replace part of the reps","More variety early winter → more blocks late winter → blocks in season","None"],
  wick: ["Wicket development","Rhythm, upright posture, foot placement","Fresh, before or as the max-velocity work","Winter onward; individualized spacing","Relaxed upright sprinting"],
  str:  ["Strength & power","Force production, durability","Weight room after sprinting","Foundation Dec → progressive Jan–Feb → maintenance in season","Technique on bodyweight version"],
  leg:  ["Tibialis & lower leg","Shin, calf, Achilles capacity","End of practice or in the weight room","All year; build gradually","None"],
  thr:  ["Throws development","Explosive, strong, rotational athletes","Throws program (Tue/Thu)","Winter foundation","See the throws library"],
  cool: ["Cool-down mobility","Recovery and range of motion","End of practice: quick 4–5, standard 6–8","All year","None; never force a painful range"]};
// [slug, name, aliases, cat, tier, benefit, how, cues, equipment, dose, JH, safety, src, extra coach note, progression, regression]
const RAW = [
 ["glute-bridge-switches","Single-leg glute bridge switches","banded bridge switches|bridge switches","act",3,"Strengthens your glutes and keeps your hips level as your legs switch when you sprint.","Hold a high glute bridge with a band around your knees. Lift one foot, then switch, keeping your hips up.","Hips high|Pelvis level|Controlled switches","Mini band, mat","2 × 8 switches per side","Lighter band; quality first","","ig1"],
 ["prone-leg-lift","Prone banded leg lift","prone leg lift","act",3,"Strengthens your glutes so you can push your hip back powerfully.","Lie face down with a band around your legs. Lift one leg against the band without arching your back.","Pelvis stays down|Don't arch your back","Mini band, mat","2 × 10 per leg","Bodyweight","","ig1"],
 ["banded-kickback","Banded straight-leg kickback","banded kickback|straight-leg kickback","act",3,"Builds the muscles that push you forward when you accelerate.","Stand tall with a band around your ankles. Push one straight leg back, then return slowly.","Move from the hip|Keep your back still","Mini band","2 × 10 per leg","Lighter band","","ig1"],
 ["seated-leg-raise","Banded seated leg raise","seated leg raise","act",3,"Strengthens your hip flexors, which bring your leg forward when you sprint.","Sit tall with a band around your feet. Lift one leg against the band and lower it slowly.","Stay tall|Lift with control","Mini band","2 × 8–12 per leg","Bodyweight","","ig1"],
 ["down-dog-walks","Downward-facing dog walks","down dog walks","mob",2,"Loosens your ankles and the back of your legs.","From a down-dog position, lower one heel toward the floor, then the other.","Long spine|Press heels down","Mat","Warm-up 1 × 10 · mobility day 3 × 10","Same","","ig2","Dose from the original video."],
 ["adductor-openers","Adductor openers","adductor opener","mob",1,"Loosens the inside of your hips.","From hands and knees or a wide stance, slowly open and close the inner thigh.","Slow|Breathe","Mat","Warm-up 1 × 6–8 · mobility day 3 × 8","Same","","ig2","Priority mobility exercise."],
 ["all-four-hip-openers","All-four hip openers","hip openers","mob",2,"Moves your hip while teaching your trunk to stay steady.","On hands and knees, lift and rotate one knee out and around without shifting your back.","Back stays flat|Move only the hip","Mat","Warm-up 1 × 6 · mobility day 3 × 6","Same","","ig2"],
 ["hip-flexor-raises","Hip flexor raises","hip flexor raise","mob",1,"Helps you lift and control your leg when you sprint.","Sit or stand tall and actively lift your knee as high as you can control, then lower it slowly.","Tall posture|Lift, don't swing","None","Warm-up 1 × 8–10 · mobility day 3 × 10","Same","","ig2","Priority mobility exercise."],
 ["ninety-feet-raises","90/90 feet raises","90/90 feet raise","mob",1,"Improves how well you control rotation at your hips.","Sit in a 90/90 position (both knees bent 90°). Lift your back foot off the floor using your hip.","Tall chest|Small, controlled lift","Mat","Warm-up 1 × 6–8 · mobility day 3 × 8","Same","","ig2","Priority mobility exercise."],
 ["ninety-leg-raises","90/90 leg raises","90/90 leg raise","mob",1,"Builds strength at the end of your hip range so it's usable when you sprint.","From 90/90, lift the whole working leg up a little and hold briefly.","Stay tall|Control the lift","Mat","Warm-up 1 × 6–8 · mobility day 3 × 8","Same","","ig2","Priority mobility exercise."],
 ["resisted-pogos","Resisted bilateral pogos","resisted pogos","reac",2,"Gives you spring-like ankles so you push off the track fast.","Bands anchored to a secure anchor pull down while you bounce quickly on the balls of your feet with your arms.","Stay tall|Bounce quickly|Keep rhythm","Large bands + secure anchors","2–3 × 8–12 contacts · 60–90 s rest","Unresisted bilateral pogos","Only with secure anchors, never loose weights or hurdles.","fbPogo"],
 ["bilateral-pogos","Bilateral pogos","pogo hops|pogos|bilateral pogo","reac",1,"Teaches your ankles to act like springs so your feet spend less time on the ground.","Bounce on the balls of both feet with stiff ankles and a tall body. Quiet, quick contacts.","Stay tall|Quick and quiet","None","2 × 10 contacts","Same, fewer contacts","","",""],
 ["ankle-rebounds","Elevated supported single-leg ankle rebounds","ankle rebounds","reac",2,"Helps each ankle push fast while you stay balanced.","PVC pipe on your shoulders, one foot up on a box. The other ankle does fast pushes off the floor.","Stay tall|Level hips|Push through the forefoot","PVC pipe, low box","2 × 8–10 per leg","Bodyweight, hold a wall","If the foot doesn't leave the floor, it's rapid plantarflexion, not a true plyometric.","fbRebound"],
 ["drop-jumps","Reactive drop jumps","drop jumps|drop jump","reac",1,"Teaches you to absorb force and bounce straight back up with a short contact, like a sprint step.","Step (don't jump) off a low box, land on both feet and immediately jump up.","Step off|Rebound fast|Knees stay lined up","Low box 6–12 in","2–3 × 3–5 · 90–120 s rest","Not for JH: use pogos","Qualified athletes only. Don't chase short contacts at the cost of jump height.","",""],
 ["single-leg-wicket-hops","Single-leg wicket hops","single-leg hops","reac",2,"Builds reactive strength, ankle control and rhythm on each leg.","Hop continuously on one leg over low wickets.","Quick contacts|Stay tall|Land balanced","Low collapsible wickets","1–2 passes per leg: beginner 5–10m, intermediate 10–20m, advanced up to 30m · 90–120 s","5m, very low wickets","30m version only for experienced athletes.","",""],
 ["tennis-ball-pogos","Tennis ball single-leg pogos","tennis ball pogos","reac",2,"Keeps your thigh high while the other ankle gets springy.","Pinch a tennis ball between your raised thigh and your body while you pogo on the other leg.","Keep the ball|Stay tall|Bounce fast","Tennis ball","2 × 8–10 per leg","Bilateral pogos","","fbAnkle"],
 ["plantarflexion-pulses","Banded explosive plantarflexion pulses","plantarflexion pulses","reac",3,"Strengthens your ability to push fast through your ankle and toes.","Band across your upper back. Push up fast through the balls of your feet without leaving the ground.","Fast pushes|Tall body","Band + secure anchor","2–3 × 5 sec","Bodyweight calf pulses","Rapid resisted plantarflexion, not a jump.","fbAnkle"],
 ["banded-toe-hops","Banded upright toe hops","toe hops","reac",3,"Builds reactive ankles and short ground contacts.","Band across your upper back, hands on hips, fast small hops on the balls of your feet.","Small and fast|Hands on hips","Band + secure anchor","2 × 10–12 contacts","Unbanded","","fbToe"],
 ["bridge-pogos","Bilateral glute bridge pogos","bridge pogos","reac",3,"Makes your glutes, core and ankles work together.","Hold a high glute bridge and make quick bounces through the balls of your feet.","Hips high|Quick feet","Mat","2 × 6–8 sec","Bridge hold","","fbToe"],
 ["sl-bridge-pogos","Single-leg glute bridge pogos","single-leg bridge pogos","reac",3,"Builds stability through one hip and ankle at a time.","Single-leg bridge with the other leg up at 90°; quick bounces on the support foot.","Hips level|Quick feet","Mat","2 × 5–6 sec per leg","Bilateral bridge pogos","","fbToe"],
 ["band-accel-march","Band-resisted acceleration march","band-resisted march|banded march|acceleration march","acc",2,"Teaches you to push the ground backward to go forward, not just move your legs fast.","A coach holds a long band around your waist. March forward aggressively with a forward lean and strong arms.","Drive forward|Use your arms|Push the ground","Large band + coach","2–3 × 10–15m","Lighter resistance","","fbMarch","Coach priority: high."],
 ["broad-jumps-accel","Three broad jumps into acceleration","broad jumps into acceleration|3 broad jumps into","acc",2,"Builds explosive forward power and teaches you to flow straight into a sprint.","Three broad jumps over low wickets, then sprint 10–20m right away.","Project forward|Land in control|Then accelerate","Low wickets, cones","2–3 × (3 jumps + 10–20m) · 2–3 min","Standing broad jumps, then a 10m sprint","Counts toward the day's acceleration volume.","fbBroad","Coach priority: very high."],
 ["wall-leg-switches","Wall leg switches","wall switches|wall switch","acc",1,"Rehearses acceleration posture and fast leg switches.","Lean into a wall at a sprint-start angle and switch legs quickly.","Straight line head to heel|Switch fast","Wall","2 × 5–8 switches","Same","","fbBroad"],
 ["high-skips","Explosive high skips","high skips|power skips","acc",2,"Builds explosive leg action, rhythm and coordination.","Skip for height with strong arm swing and knee drive.","Drive the arm|Push off hard","None","2 × 15 yd","Regular skips","","fbBroad"],
 ["block-drives","Supported band-resisted block drives","block drives","acc",2,"Builds explosive leg drive and body position for faster starts.","Get in a block-start position, hands on stable supports, band around the working ankle. Drive the knee forward explosively.","Hold your body angle|Drive explosively|Stay controlled","Band, stable supports","2–3 × 4–6 sec per leg · 60–90 s","Unbanded","Use stable supports, never hurdles that tip. Resistance direction: coach to confirm from the video.","fbBlock","Coach priority: very high (head coach selection)."],
 ["back-forward-broad","Backward-to-forward resisted broad jump","backward-to-forward broad jump|back-to-forward broad jump","acc",2,"Teaches you to absorb force and turn it into explosive forward movement.","Band around your hips. Jump back behind a tape line, reverse fast and explode forward over a low wicket.","Load fast|Reverse|Explode forward","Large band, tape, low wicket","2–3 × 3 · 90–120 s","Unresisted first","Introduce unresisted before banded.","fbBack","Coach priority: very high (head coach selection)."],
 ["drive-down","Standing banded single-leg drive-down","drive-downs|drive-down","acc",2,"Builds fast downward leg force like a sprint step.","Stand tall with one foot on a horizontal band and drive that foot down fast.","Stay tall|Drive down fast|Balance","Band + anchor","2–3 × 6 per leg","Unbanded","","fbAnkle"],
 ["reaction-knee-drive","Banded auditory reaction knee drive","reaction knee drives|auditory reaction knee drive","acc",2,"Practices reacting to a sound while your arms and legs work together.","Small band around your feet. On a random sound, drive one knee and the opposite arm up fast.","React, don't guess|Move fast","Mini band, clap or whistle","2–3 × 4 per leg","Same, no band","Block starts stay the main reaction practice.","fbAnkle","Coach priority: high."],
 ["kneeling-jumps","Kneeling-to-standing jumps","kneeling jumps","acc",3,"Challenges explosive hips and whole-body coordination.","From kneeling, swing and pop both feet underneath you into a squat landing.","Snap the hips|Land soft","Padded surface","2 × 3","Not for JH","Optional advanced; padded surface; competent athletes only.","fbAnkle"],
 ["supine-ham-switches","Supine banded hamstring switches","hamstring switches","cyc",3,"Works the back of your legs while your hips stay steady and legs move fast.","Shoulders and hands on the ground, hips up, legs on a horizontal band; kick quickly back and forth.","Hips high|Tight trunk|Kick fast","Band + anchor, mat","2–3 × 6–8 sec","Bridge marches","No weight on the neck.","fbHam"],
 ["prone-flutter","Prone elevated banded flutter kicks","prone flutter kicks|flutter kicks","cyc",3,"Builds trunk control while your legs move fast.","Forearm plank on a box with a band around your feet; fast alternating kicks.","Body in a line|Don't arch","Box, band","2–3 × 6–8 sec","Plank hold","","fbFlutter"],
 ["hanging-flutter","Hanging banded flutter kicks","hanging flutter kicks","cyc",3,"Challenges hip flexor strength and trunk control.","Hang from a bar; fast alternating kicks against a band.","Quiet upper body|Fast legs","Pull-up bar, band","2 × 6–8 sec","Knee raises","Grip may limit quality.","fbFlutter"],
 ["sl-rdl-knee-drive","Explosive single-leg RDL to knee drive","single-leg RDL to knee drive|RDL to knee drive","cyc",2,"Builds single-leg strength, balance and a fast hip snap.","Hinge on one leg with a light dumbbell, then drive up fast into a tall knee-up position.","Control the hinge|Drive up fast|Balance","Light dumbbell","2–3 × 5 per leg","Bodyweight","Finish position: coach to confirm from the video.","fbFlutter"],
 ["resisted-knee-drive","Standing resisted knee-drive runs","resisted knee drives|knee-drive runs","cyc",3,"Strengthens your hip flexors and fast leg switching.","Run in place against a horizontal band that resists your knee drive.","Stay tall|Arms with legs|Fast","Band + anchor","2–3 × 5–8 sec","No band","Not a substitute for sprinting.","fbKnee"],
 ["two-point-start","Two-point starts","two-point start|standing starts|standing start","start",1,"Builds basic acceleration mechanics.","Start from a staggered stance and accelerate.","Lean|Push|Stay low","None","10–30m","Same","","",""],
 ["falling-start","Falling starts","falling start","start",1,"Teaches you to throw your body forward.","Lean forward from your ankles until you have to step, then accelerate.","Straight body|Let yourself fall|Go","None","10–20m","Same","","",""],
 ["three-point-start","Three-point starts","three-point start|3-point starts","start",1,"Bridges standing starts and block starts.","Two feet and one hand on the ground, then accelerate.","Hips up|Push both feet","None","10–30m","Same","","",""],
 ["prone-start","Prone starts","prone start","start",3,"Challenges reaction and coordination from the ground.","Lie face down; on a sound, get up and accelerate.","React|Get up fast","None","10–15m","Same","Don't compare times with standing or block tests.","",""],
 ["push-up-start","Push-up starts","push-up start","start",3,"Practices getting into acceleration smoothly.","Start in a push-up position and accelerate on command.","Push|Step through|Go","None","10–15m","Same","Not a timed test.","",""],
 ["half-kneel-start","Half-kneeling starts","half-kneeling start","start",2,"Builds single-leg push and coordination.","One knee down, other foot forward; accelerate on command.","Push the front leg|Stay low","Padded surface","10–15m","Same","","",""],
 ["seated-start","Seated starts","seated start","start",3,"Builds general reaction and coordination.","Start seated and get into a sprint fast.","React|Get up fast","None","10–15m","Same","Not a timed test.","",""],
 ["lateral-start","Lateral starts","lateral start","start",3,"Practices turning and accelerating.","Face sideways, then turn and accelerate forward.","Turn the hips|Push","None","10–15m","Same","","",""],
 ["turn-and-go","Backward-facing turn-and-go starts","turn-and-go starts|turn-and-go","start",3,"Challenges reaction and general athleticism.","Face away, turn on command and accelerate.","React|Turn|Accelerate","None","10–15m","Same","","",""],
 ["block-starts","Block starts","block starts|starts from blocks","start",1,"Builds the actual start you'll use in races.","Accelerate from starting blocks on real commands with a random signal.","Set position|React|Push both blocks","Starting blocks","10–30m","Introductory blocks","","",""],
 ["wicket-marches","Wicket marches","wicket march","wick",2,"Teaches coordinated legs and tall posture.","March through low wickets with good posture and arms.","Tall|Step over, don't reach","Low wickets","2 × 10m","Same","","",""],
 ["wicket-dribbles","Wicket dribbles","wicket dribble","wick",2,"Builds rhythm and controlled foot placement.","Small, quick running steps through closely spaced wickets.","Quick|Under the hips","Low wickets","2 × 10–15m","Same","","",""],
 ["accel-wickets","Progressive-spacing acceleration wickets","acceleration wickets","wick",2,"Builds rhythm as your speed and step length grow.","Wickets get farther apart (e.g. 0.90 → 1.65m) as you accelerate.","Natural steps|Don't reach","Low wickets, tape","2–3 passes","Shorter set","Illustrative spacing only: adjust to the athlete.","",""],
 ["flying-wickets","Flying wickets","wicket runs|wickets","wick",1,"Rehearses tall posture, rhythm and foot placement at speed.","Build up 20–30m, then sprint through 6–12 evenly spaced wickets.","Tall|Relaxed shoulders|Natural rhythm","Low wickets","2–4 passes · full recovery","Basic wickets, slower build-up","Never force reaching. Fast wicket running counts as sprint volume.","",""],
 ["wickets-free","Wickets into free sprint","wickets into sprint","wick",2,"Carries the wicket rhythm into normal sprinting.","Build-up + wickets, then keep sprinting 10–15m after the last one.","Keep the rhythm|Run through","Low wickets","2–3 passes","Same","Leave room to slow down.","",""],
 ["wicket-pogos","Bilateral wicket pogos","wicket pogos","wick",2,"Builds reactive ankles and jumping rhythm.","Two-foot pogo hops over low wickets.","Quick|Tall","Low wickets","2 × 6–8 contacts","Line pogos","Counts as plyometric contacts.","",""],
 ["reverse-lunge","Weighted reverse lunge","reverse lunges|reverse lunge","str",1,"Builds single-leg strength so you push harder with every step.","Hold dumbbells, step back into a lunge, then drive through your front leg to stand.","Control the lowering|Balance|Drive through the front leg","Dumbbells","2–3 × 5–8 per leg","Bodyweight or light","","",""],
 ["b-stance-rdl","B-stance RDL","B-stance RDLs|B-stance","str",1,"Strengthens your hamstrings and glutes one leg at a time.","RDL with most weight on the front leg; back toes just help balance.","Hips back|Flat back|Front leg does the work","Dumbbells","2–3 × 6–8 per leg","Light dumbbells","","",""],
 ["weighted-step-up","Weighted step-ups","step-ups|step-up","str",1,"Builds single-leg strength and control.","Step onto a stable box holding weights, pushing through the top leg.","Push through the top foot|Stand tall","Box, dumbbells","2–3 × 5–6 per leg","Bodyweight","","",""],
 ["nordic","Nordic hamstring curls","Nordic curls|Nordics|Nordic curl|assisted Nordic","str",1,"Builds hamstring strength while the muscle lengthens, preparing it for fast sprinting.","Kneel with ankles held. Lower forward slowly, hips straight; catch yourself with your hands and push back up.","Hips straight|Lower slowly|Hands catch you","Partner or Nordic station, pad","Intro 1–2 × 2–3 assisted · later 2–3 × 3–6","Band-assisted, fewer reps","Avoid big soreness; none in the days before big races.","",""],
 ["sled-push","Sled pushes","sled push","str",2,"Builds your ability to push horizontally.","Push a loaded sled with strong leg drive and a forward lean.","Drive the legs|Long body line","Push sled, good surface","3–4 × 10–20m · full recovery","Light sled","Different from harness resisted sprinting. Only with a sled and safe surface.","",""],
 ["dl-box-contrast","Heavy deadlift to box jump","deadlift to box jump|deadlift and box jump","str",2,"Trains both big force and fast force.","A few heavy deadlifts, rest, then explosive box jumps.","Fast up|Soft landing","Barbell/trap bar, box","2–3 pairs: 2–3 deadlifts + 3 box jumps · 2–4 min","Light weight, low box","Experienced HS may use ~80–85% 1RM. Jumps must stay quality.","fbDL",""],
 ["tib-raise-plate","Weighted plate tibialis raises","tibialis raises|tib raises|tibialis raise","leg",1,"Strengthens the front of your shin, which controls your foot and ankle when you run.","Heels supported, lift your toes against a secure plate, band or tib bar.","Toes up|Heels down|Lower slowly","Tib bar, band or secured plate","2–3 × 12–20","Wall tibialis raises","Secure setup so plates can't slip onto feet.","",""],
 ["tib-raise-wall","Wall-supported tibialis raises","wall tibialis raises","leg",1,"Strengthens your shins with no equipment.","Lean back on a wall, heels on the floor, lift your toes over and over.","Toes high|Heels down","Wall","2–3 × 15–25","Same","","",""],
 ["soleus-raise","Weighted soleus raises","soleus raises|bent-knee calf raises|bent-knee calf raise","leg",1,"Strengthens a key calf muscle that supports and pushes you when you run.","Calf raises with knees bent, holding weight.","Knees bent|Full rise|Slow down","Dumbbells, step","2–3 × 10–15","Bodyweight","","",""],
 ["sl-calf-raise","Standing single-leg calf raises","single-leg calf raises|straight-knee calf raises|calf raises","leg",1,"Strengthens your calf and gets your Achilles ready for sprinting.","Slow calf raises on one leg, adding weight when ready.","Full height|Slow down","Step, dumbbell","2–3 × 8–12 per leg","Two legs","","",""],
 ["heel-walks","Heel walks","heel walk","leg",2,"Builds endurance in the front of your shins.","Walk on your heels with toes up.","Toes up|Small steps","None","2 × 15–20m","Same","","",""],
 ["toe-sit","Toe sit","toe sits","cool",2,"Keeps your toes and the bottom of your feet mobile.","Kneel with toes tucked under and gently sit back.","Gentle|Breathe","Mat","20–30 sec","Same","","ig3"],
 ["ankle-sit","Ankle sit","ankle sits","cool",2,"Keeps the front of your ankles mobile.","Kneel with the tops of your feet down and sit back gently.","Gentle|Breathe","Mat","20–30 sec","Same","","ig3"],
 ["hip-flexor-stretch","Hip flexor stretch","hip-flexor stretch","cool",1,"Keeps your hips comfortable opening behind you.","Half-kneeling, gently push your hips forward.","Squeeze the back glute|Tall","Mat","30 sec per side","Same","","ig3"],
 ["worlds-greatest","World's greatest stretch","worlds greatest stretch","cool",1,"Loosens your hips and upper back.","Deep lunge, elbow to the instep, then rotate your arm up.","Slow|Follow your hand","None","5 per side","Same","","ig3"],
 ["hip-9090","Hip 90/90","90/90 hip","cool",1,"Keeps your hips moving well in rotation.","Sit with both knees bent 90° and rotate side to side with control.","Tall chest|Slow","Mat","6–8 per side","Same","","ig3"],
 ["crab-extensions","Crab extensions","crab extension","cool",2,"Opens up your hips and wakes up your glutes.","From a crab position, push your hips up.","Hips high|Squeeze glutes","None","8–10","Same","","ig3"],
 ["squat-ham-stretch","Squat to hamstring stretch","squat to hamstring","cool",2,"Loosens hamstrings, hips and ankles.","Go from a deep squat to a straighter-leg hinge and back.","Slow|Heels down","None","8","Same","","ig3"],
 ["cossack","Cossack stretch","cossack","cool",2,"Loosens the inside of your thigh and side of your hip.","Shift side to side into a lateral squat.","Heel down|Chest up","None","6 per side","Same","","ig3"],
 ["pigeon","Pigeon pose","pigeon","cool",2,"Loosens the back of your hip.","Front leg bent across, back leg long; relax into the stretch.","Comfortable|Breathe","Mat","20–30 sec per side","Same","","ig3"],
 ["calf-stretch","Alternating calf stretch","calf stretch","cool",1,"Keeps your calves and ankles loose.","From a down-dog or wall position, lower one heel, then the other.","Slow|Press the heel","None","10 per side","Same","","ig3"]
];
const PENDING = ["https://www.instagram.com/share/BAXKWfSJcf","https://www.instagram.com/share/BAEphQhKV5","https://www.instagram.com/share/BAXEcUdpeB","https://www.facebook.com/share/r/1DvDiipVhX/?mibextid=wwXIfr"];
const EQUIP = [["Large resistance bands","Ordering"],["Mini resistance bands","Confirm"],["Secure horizontal band anchors","Confirm"],["Starting blocks","Have"],["PVC pipes","Confirm"],["Tennis balls","Confirm"],["Painter's tape","Confirm"],["Low collapsible wickets","Ordering"],["Low stable plyo boxes","Confirm"],["Dumbbells","Have"],["Barbells / plates","Have"],["Timing system","Ordering"],["Starting signal","Confirm"],["Pull-up bar","Confirm"],["Knee pads / mats","Confirm"],["Sleds","Ordering"],["Nordic station","Future"],["Tibialis bar","Future"]];
const EQ_NEED = {"Large band":"Large resistance bands","band":"Mini resistance bands","anchor":"Secure horizontal band anchors","wicket":"Low collapsible wickets","sled":"Sleds","Tib bar":"Tibialis bar","box":"Low stable plyo boxes","PVC":"PVC pipes"};

/* ---- Junior high layer (Nov 29, 2026 6–12 alignment). One shared record per exercise: these fields add the JH side.
   [eligibility, JH foundational variation, JH progression, prerequisite competencies, JH dose]
   f = foundational JH work · a = advanced, coach-approved JH athletes only · h = HS only by default (JH uses the variation). */
const JHX = {
 "glute-bridge-switches":["f","Glute bridge holds, then switches with no band","Light mini band","Holds a bridge 20 sec with level hips","1–2 × 6 switches/side"],
 "prone-leg-lift":["f","Prone leg lift, no band","Light mini band","Lies flat without arching","1–2 × 8/leg"],
 "banded-kickback":["f","Standing kickback, no band","Light mini band","Stands tall on one leg 15 sec","1–2 × 8/leg"],
 "seated-leg-raise":["f","Seated leg raise, no band","Light mini band","Sits tall","1–2 × 6–8/leg"],
 "down-dog-walks":["f","Same","Same","None","1 × 8"], "adductor-openers":["f","Same","Same","None","1 × 6"], "all-four-hip-openers":["f","Same","Same","Holds a flat back on hands and knees","1 × 6"],
 "hip-flexor-raises":["f","Same","Same","None","1 × 8"], "ninety-feet-raises":["f","Same, small range","Same","Sits in 90/90","1 × 6"], "ninety-leg-raises":["f","Same, small range","Same","Sits in 90/90","1 × 6"],
 "resisted-pogos":["a","Unresisted bilateral pogos","Lightly resisted pogos (coach-approved, secure anchors only)","Clean, quiet bilateral pogos","1–2 × 8 contacts"],
 "bilateral-pogos":["f","Bilateral pogos","Forward and lateral line hops","Quiet two-foot landings (snap-downs, jump-and-stick)","2 × 8–10 contacts"],
 "ankle-rebounds":["f","Basic ankle stiffness: rhythmic two-foot hops in place","Supported single-leg rebounds (hold a wall)","Clean bilateral pogos","2 × 8"],
 "drop-jumps":["h","Snap-downs and controlled landing mechanics","Low box step-off and stick (no rebound) for prepared athletes","Sticks landings from a squat jump every time","2 × 4 snap-downs"],
 "single-leg-wicket-hops":["a","Bilateral low-line hops, then supported single-leg hops","Low-volume single-leg hops over a line, 5m","Bilateral hops with quiet landings; balances 20 sec per leg","1 pass × 5m per leg"],
 "tennis-ball-pogos":["a","Bilateral pogos","Low-volume single-leg pogos (2 × 5 per leg)","Clean bilateral pogos","2 × 5 per leg"],
 "plantarflexion-pulses":["a","Calf raises, bodyweight","Light band, no anchor needed","Full calf raise with control","2 × 10"],
 "banded-toe-hops":["a","Bilateral pogos","Light band only with a secure anchor","Clean bilateral pogos","2 × 8"],
 "bridge-pogos":["f","Standard glute bridge + calf raise progression","Bridge pogos once the bridge is solid","Holds a bridge 20 sec","2 × 8 bridges + 2 × 10 calf raises"],
 "sl-bridge-pogos":["a","Standard glute bridge + calf raise progression","Single-leg bridge holds","Single-leg bridge with level hips","2 × 5 sec/leg"],
 "band-accel-march":["a","Unresisted A-march","Light resisted marching (coach holds the band)","Good A-march posture","2 × 15m"],
 "broad-jumps-accel":["a","Standing broad jump and stick, then a separate 10m start","Two broad jumps into a 10m acceleration","Sticks broad jumps","2 × (2 jumps + 10m)"],
 "wall-leg-switches":["f","Wall marches → wall drives","Wall switches (Level 2+)","Holds a straight line at the wall","2 × 4–5 each leg"],
 "high-skips":["f","Regular skips for rhythm","Skips for height","Rhythmic skipping","2 × 15m"],
 "block-drives":["h","Wall drives","Unresisted three-point starts","Solid wall drives and three-point starts","2 × 4 each leg"],
 "back-forward-broad":["h","Standing broad jump and stick","Unresisted backward-to-forward broad jump (prepared athletes)","Sticks broad jumps","2 × 3"],
 "drive-down":["h","A-march with a tall posture","Wall switches","Good A-march","2 × 15m"],
 "reaction-knee-drive":["a","Fun reaction starts (clap or ball drop)","Unbanded reaction knee drives","Balances on one leg","2 × 4 each leg"],
 "kneeling-jumps":["a","Squat jump and stick","Kneeling jumps on a padded surface (competent athletes)","Sticks squat jumps","2 × 3"],
 "supine-ham-switches":["f","Unresisted hamstring activation: bridge walk-outs","Light band","Holds a bridge","2 × 6"],
 "prone-flutter":["f","Unresisted controlled hip extension (prone leg lifts)","Forearm-plank flutter kicks, no band","Holds a forearm plank 20 sec","2 × 6 sec"],
 "hanging-flutter":["h","Dead bug","Hanging knee raises (if grip allows)","Strong dead bug","2 × 5/side"],
 "sl-rdl-knee-drive":["a","Dowel single-leg hinge (supported)","Bodyweight single-leg RDL to knee drive","Balanced single-leg hinge","2 × 5/leg"],
 "resisted-knee-drive":["h","A-march","Wall drives","Good A-march","2 × 15m"],
 "two-point-start":["f","Standing starts","Three-point starts","None","3 × 10–15m"], "falling-start":["f","Same","Standing starts","None","3 × 10m"],
 "three-point-start":["f","Standing starts","Three-point starts (Level 2+)","Consistent standing starts","2–3 × 10–15m"],
 "prone-start":["f","Fun reaction start (not timed)","Same","None","2 × 10m"], "push-up-start":["f","Fun reaction start (not timed)","Same","None","2 × 10m"], "half-kneel-start":["f","Same, on a padded surface","Same","None","2 × 10m"],
 "seated-start":["f","Fun reaction start (not timed)","Same","None","2 × 10m"], "lateral-start":["f","Fun reaction start (not timed)","Same","None","2 × 10m"], "turn-and-go":["f","Fun reaction start (not timed)","Same","None","2 × 10m"],
 "block-starts":["a","Three-point starts","Block setup and introductory block starts (Level 3)","Solid three-point starts","2–3 technical starts"],
 "wicket-marches":["f","Wicket marches, low wickets","Wicket dribbles","Good A-march","2 × 10m"], "wicket-dribbles":["f","Low dribbles without wickets","Wicket dribbles","Wicket marches","2 × 10m"],
 "accel-wickets":["a","Standing starts","Progressive-spacing wickets, short spacing (Level 2+)","Consistent accelerations","2 passes"],
 "flying-wickets":["a","Low wicket runs with individual spacing (Level 2+)","More advanced wicket rhythm (Level 3)","Relaxed upright build-ups","2 passes"],
 "wickets-free":["a","Low wicket runs","Wickets into a free sprint (Level 3)","Low wicket runs","1–2 passes"],
 "wicket-pogos":["a","Bilateral line pogos","Low wicket pogos","Clean bilateral pogos","2 × 6"],
 "reverse-lunge":["f","Bodyweight reverse lunges","Goblet reverse lunge, light","Balanced split stance","2 × 5/leg"],
 "b-stance-rdl":["f","Dowel hip hinge or supported single-leg hinge","Light dumbbell B-stance RDL","Flat-back dowel hinge","2 × 6"],
 "weighted-step-up":["f","Low-box bodyweight step-ups","Light dumbbell step-up","Controlled lunge","2 × 6/leg"],
 "nordic":["a","Hamstring bridges and slow assisted lowering","Assisted Nordic curl variations (band or partner), low volume","Strong hamstring bridges; several weeks of strength work first","1–2 × 3 assisted"],
 "sled-push":["a","Wall drives","Light sled marches or pushes, if available","Good acceleration posture","2–3 × 10m light"],
 "dl-box-contrast":["h","Separate stations: hip hinge (dowel/light DB) and low jump-and-stick","Light hinge + low box jump on separate days","Flat-back hinge; sticks landings","2 × 6 hinge · 2 × 3 jumps"],
 "tib-raise-plate":["f","Wall-supported bodyweight tibialis raises","Same, more reps","None","2 × 12–15"], "tib-raise-wall":["f","Same","Same","None","2 × 12–15"],
 "soleus-raise":["f","Bent-knee calf raise, bodyweight","Hold a light dumbbell","Full calf raise","2 × 10"], "sl-calf-raise":["f","Two-leg calf raise","Single-leg calf raise, bodyweight","Full two-leg calf raise","2 × 10"],
 "heel-walks":["f","Same","Same","None","2 × 10m"],
 "toe-sit":["f","Same","Same","None","20 sec"], "ankle-sit":["f","Same","Same","None","20 sec"], "hip-flexor-stretch":["f","Same","Same","None","20–30 sec/side"], "worlds-greatest":["f","Same","Same","None","3/side"],
 "hip-9090":["f","Same","Same","None","5/side"], "crab-extensions":["f","Same","Same","None","6–8"], "squat-ham-stretch":["f","Same","Same","None","6"], "cossack":["f","Same, small range","Same","None","5/side"], "pigeon":["f","Same","Same","None","20 sec/side"], "calf-stretch":["f","Same","Same","None","8/side"]
};
const JH_TIER = {f:"JH foundational", a:"JH advanced · coach-approved", h:"HS only by default"};
const INDOOR = {act:"Yes", mob:"Yes", reac:"Yes, on a gym floor or mat (not concrete)", acc:"Yes: 5–15m only, with traction, a clear lane and stopping room", cyc:"Yes", start:"Yes: 5–15m only, with traction, a clear lane and stopping room", wick:"Marches and dribbles only, in a safe lane. No flying wickets indoors.", str:"Yes (weight room)", leg:"Yes", cool:"Yes"};
window.JHX = JHX; window.JH_TIER = JH_TIER;
const isJHViewer = () => { try { const h = localStorage.getItem("hub-me"); const a = h && typeof ATHLETES!=="undefined" && ATHLETES.find(x=>x.id===h); if (a) return a.level==="JH"; } catch(e){} return !!(window.SP && SP.lv==="JH" && /sprints/.test(location.hash)); };

let EDITS = {}, edLoaded = false;
const LIB = {}; const ALIAS = {};
RAW.forEach(r => { const [slug,name,al,cat,tier,ben,how,cues,eq,dose,jh,safe,src,note] = r;
  LIB[slug] = {slug, name, cat, tier, benefit:ben, how, cues:cues.split("|"), equip:eq, dose, jh, safety:safe, src: SRC[src] || "", note: note||"", verified: !src};
  [name, ...(al?al.split("|"):[])].forEach(a => { ALIAS[a.toLowerCase()] = slug; }); });
const get = slug => { const b = LIB[slug]; if (!b) return null; const e = EDITS[slug] || {}; return Object.assign({}, b, e, e.cues ? {cues: String(e.cues).split("|")} : {}); };
const names = Object.keys(ALIAS).sort((a,b)=>b.length-a.length).map(a => a.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"));
window.EX_RE = new RegExp("\\b(?:" + names.join("|") + ")\\b", "gi");
// Throws program (throws.js) adds its entries here. Shared exercises keep one entry and get a throws section (x.th).
const isThrowsViewer = () => !!(window.TH && TH.isThrowerViewer && TH.isThrowerViewer());
window.exAdd = function(rows){
  rows.forEach(r => { if (LIB[r.slug]) LIB[r.slug].th = r.th;
    else LIB[r.slug] = {slug:r.slug, name:r.name, cat:"thr", tier:1, benefit:r.th.gen || r.th.help, how:r.th.how, cues:r.th.cues, equip:r.th.eq, dose:r.th.dose, jh:r.th.jh, safety:r.th.safe, src:"", note:"", verified:true, own:"th", th:r.th};
    [r.name, ...(r.aliases||[])].forEach(a => { const k = a.toLowerCase(); if (!ALIAS[k]) ALIAS[k] = r.slug; }); });
  const nm = Object.keys(ALIAS).sort((a,b)=>b.length-a.length).map(a => a.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"));
  window.EX_RE = new RegExp("\\b(?:" + nm.join("|") + ")\\b", "gi");
};
window.exGet = slug => get(slug);
window.exSlug = name => ALIAS[String(name||"").toLowerCase()] || "";
window.exEditVideo = async function(slug, url){ const next = JSON.parse(JSON.stringify(EDITS)); next[slug] = Object.assign({}, next[slug], {video:url, verified: !!url});
  try { await saveKey("exlib_edits", next); EDITS = next; } catch(e){} };
function thBody(x, line){
  const T = x.th, thv = x.own==="th" ? (isThrowsViewer() || !T.gen) : true, vid = x.video || (window.vidFor ? vidFor(x.name, x.slug) : "") || "";
  const li = a => a && a.length ? a.map(esc).join(" · ") : "";
  return {eye: "Throws · " + T.grp, title: x.name, html: `<p class="lede" style="margin:0 0 8px"><b>How does this help me?</b> ${esc(thv ? T.help : T.gen)}</p>
    ${T.gate ? `<p class="note" style="margin:0 0 6px"><b>Coach-approved only:</b> needs solid technique and your coach's OK first.</p>` : ""}
    <dl class="ab-dl"><dt>How to do it</dt><dd>${esc(T.how)}</dd><dt>Cues</dt><dd>${li(T.cues)}</dd><dt>Equipment</dt><dd>${esc(T.eq)}</dd>
    <dt>Today's workout</dt><dd>${esc(line || T.dose)}</dd>${T.rest?`<dt>Rest</dt><dd>${esc(T.rest)}</dd>`:""}<dt>Common mistakes</dt><dd>${li(T.err)}</dd>
    ${T.beg?`<dt>Easier version</dt><dd>${esc(T.beg)}</dd>`:""}${T.adv?`<dt>Next step</dt><dd>${esc(T.adv)}</dd>`:""}${T.alt?`<dt>No throwing space?</dt><dd>${esc(T.alt)}</dd>`:""}
    ${T.safe?`<dt>Safety</dt><dd>${esc(T.safe)}</dd>`:""}${T.jh?`<dt>Junior high</dt><dd>${esc(T.jh)}</dd>`:""}</dl>
    <p style="margin:8px 0 0">${vid ? `<a class="btn sm" href="${esc(vid)}" target="_blank" rel="noopener">Watch the video ↗</a>` : `<a class="btn sm" href="${esc(T.find)}" target="_blank" rel="noopener">Search for a demo ↗</a> <span class="note">not coach-verified yet</span>`}</p>
    <p class="note" style="margin:8px 0 0">Anything hurts? Stop and tell a coach or the athletic trainer.</p>`};
}
window.exKey = s => { const k = ALIAS[String(s).toLowerCase()]; return k ? "ex:" + k : ""; };
window.exTip = k => { const x = get(k.slice(3)); if (!x) return ""; if (x.th && (x.own==="th" || isThrowsViewer())) return (x.own==="th" && x.th.gen && !isThrowsViewer()) ? x.th.gen : x.th.help; return x.benefit; };
window.exBody = function(slug, line){
  const x = get(slug); if (!x) return null;
  if (x.th && (x.own==="th" || isThrowsViewer())) return thBody(x, line);
  const c = CAT[x.cat], vid = x.video || "", J = JHX[slug], jhv = isJHViewer() && J;
  if (jhv) return {eye: c[0] + " · junior high", title: x.name, html: `<p class="lede" style="margin:0 0 8px"><b>How does this help me?</b> ${esc(x.benefit)}</p>
    <dl class="ab-dl">${J[0]!=="f" ? `<dt>Your version</dt><dd><b>${esc(J[1])}</b>${J[0]==="a" ? " (the full version is only for athletes your coach approves)" : ""}</dd>` : J[1]!=="Same" ? `<dt>Your version</dt><dd>${esc(J[1])}</dd>` : ""}
    <dt>Cues</dt><dd>${x.cues.map(esc).join(" · ")}</dd><dt>Today's workout</dt><dd>${esc(line || J[4])}</dd>${J[3] && J[3]!=="None" ? `<dt>Ready when</dt><dd>${esc(J[3])}</dd>` : ""}${x.safety?`<dt>Safety</dt><dd>${esc(x.safety)}</dd>`:""}</dl>
    ${vid ? `<p style="margin:8px 0 0"><a class="btn sm" href="${esc(vid)}" target="_blank" rel="noopener">Watch the video ↗</a></p>` : ""}
    <p class="note" style="margin:8px 0 0">Anything hurts? Stop and tell a coach or the athletic trainer.</p>`};
  return {eye: c[0], title: x.name, html: `<p class="lede" style="margin:0 0 8px"><b>How does this help me?</b> ${esc(x.benefit)}</p>
    <dl class="ab-dl"><dt>How to do it</dt><dd>${esc(x.how)}</dd><dt>Cues</dt><dd>${x.cues.map(esc).join(" · ")}</dd><dt>Equipment</dt><dd>${esc(x.equip)}</dd>
    <dt>Today's workout</dt><dd>${esc(line || x.dose)}</dd>${x.safety?`<dt>Safety</dt><dd>${esc(x.safety)}</dd>`:""}${x.jh?`<dt>Junior high</dt><dd>${esc(x.jh)}</dd>`:""}</dl>
    ${vid ? `<p style="margin:8px 0 0"><a class="btn sm" href="${esc(vid)}" target="_blank" rel="noopener">Watch the video ↗</a></p>` : x.src ? `<p style="margin:8px 0 0"><a class="btn sm" href="${esc(x.src)}" target="_blank" rel="noopener">Original video ↗</a> <span class="note">may need a Facebook/Instagram login</span></p>` : ""}
    <p class="note" style="margin:8px 0 0">Anything hurts? Stop and tell a coach or the athletic trainer.</p>`};
};
async function loadEdits(){ if (edLoaded || typeof SB==="undefined") return; edLoaded = true;
  try { const {data} = await SB.from("hub_data").select("value,updated_at").eq("key","exlib_edits"); if (data && data[0]) { EDITS = data[0].value || {}; STAMP["exlib_edits"] = data[0].updated_at; if (typeof render==="function") render(); } } catch(e){} }
setTimeout(loadEdits, 1500);

/* ---- Coach library page ---- */
let EXF = {q:"", cat:"", tier:"", jh:"", open:"", wk:{n:8, sp:1.65, bu:20, ex:12}, msg:""};
window.exSet = (k,v) => { EXF[k] = v; render(); };
window.exSave = async function(slug){
  const g = id => (document.getElementById(id)||{}).value;
  const next = JSON.parse(JSON.stringify(EDITS));
  next[slug] = Object.assign({}, next[slug], {benefit:g("exb-"+slug), how:g("exh-"+slug), cues:g("exc-"+slug), video:g("exv-"+slug), verified: !!(document.getElementById("exk-"+slug)||{}).checked});
  try { await saveKey("exlib_edits", next); EDITS = next; EXF.msg = "Saved: every workout that names this exercise now shows the update."; } catch(e){ EXF.msg = "Couldn't save (another coach may have saved first; refresh)."; }
  render(); };
window.exEquip = async function(name, v){ const next = JSON.parse(JSON.stringify(EDITS)); next._equip = Object.assign({}, next._equip, {[name]: v});
  try { await saveKey("exlib_edits", next); EDITS = next; } catch(e){} render(); };
window.exWickSave = async function(){ const nm = (document.getElementById("wk-nm")||{}).value || ""; if (!nm.trim()) return;
  const next = JSON.parse(JSON.stringify(EDITS)); next._wickets = Object.assign({}, next._wickets, {[nm.trim()]: Object.assign({}, EXF.wk)});
  try { await saveKey("exlib_edits", next); EDITS = next; EXF.msg = "Wicket setup saved."; } catch(e){ EXF.msg = "Couldn't save."; } render(); };
function wicketCalc(){
  const w = EXF.wk, n = Math.max(2, Math.round(+w.n||0)), sp = +w.sp||0, bu = +w.bu||0, ex = +w.ex||0, zone = (n-1)*sp;
  const marks = Array.from({length:n}, (_,i) => (bu + i*sp).toFixed(2));
  const inp = (k, lab, st) => `<label class="ed-row"><span>${lab}</span><input type="number" step="${st}" value="${esc(w[k])}" onchange="EXF.wk.${k}=+this.value;render()"></label>`;
  const saved = Object.entries((EDITS._wickets)||{});
  return `<div class="panel ed"><h2>Wicket setup calculator</h2>${inp("n","Number of wickets","1")}${inp("sp","Spacing (m)","0.05")}${inp("bu","Build-up before wicket 1 (m)","1")}${inp("ex","Sprint after the last wicket (m)","1")}
    <p style="margin:6px 0"><b>Wicket zone:</b> ${zone.toFixed(2)} m &nbsp;·&nbsp; <b>Total run before slowing down:</b> ${(bu+zone+ex).toFixed(2)} m</p>
    <p class="note" style="margin:0 0 6px">Place wickets at (m from the start line): ${marks.join(" · ")}</p>
    <p class="note" style="margin:0">Zone = (wickets − 1) × spacing. Trial spacings 1.25 / 1.45 / 1.65 / 1.85 / 2.00m are starting points, not ability levels: adjust to what you see. Never make kids reach. Acceleration example: 0.90, 1.05, 1.20, 1.35, 1.50, 1.65m.</p>
    ${canPost ? `<div class="ed-row" style="margin-top:6px"><input id="wk-nm" type="text" placeholder="Save as (athlete or group)"><button type="button" class="btn sm" onclick="exWickSave()">Save setup</button></div>` : ""}
    ${saved.length ? `<p class="note" style="margin:6px 0 0">Saved: ${saved.map(([k,s])=>`<button type="button" class="pick" onclick='EXF.wk=${JSON.stringify(s)};render()'>${esc(k)} (${s.n} @ ${s.sp}m)</button>`).join(" ")}</p>` : ""}</div>`;
}
window.exLibHTML = function(){
  const all = Object.keys(LIB).filter(k => LIB[k].own!=="th").map(get), q = EXF.q.toLowerCase();
  const list = all.filter(x => (!EXF.cat || x.cat===EXF.cat) && (!EXF.tier || String(x.tier)===EXF.tier) && (!EXF.jh || (JHX[x.slug]||[])[0]===EXF.jh) && (!q || (x.name+" "+x.benefit).toLowerCase().includes(q)));
  const eq = Object.assign(Object.fromEntries(EQUIP), EDITS._equip||{});
  const need = x => Object.entries(EQ_NEED).filter(([k]) => x.equip.includes(k)).map(([,v]) => v);
  const tierN = {1:"Tier 1 · staple", 2:"Tier 2 · rotating priority", 3:"Tier 3 · supplemental"};
  return `<div class="panel"><h2>Exercise library</h2><p style="margin:0 0 6px">${all.length} exercises. In any workout, tap an underlined exercise name (or hover on a computer) to see how it helps, how to do it, cues, equipment and today's prescription.</p>
      <p class="note" style="margin:0">Supplemental exercises support sprinting; they never replace it. Social-media sources are coach observations, not research, and their descriptions are marked unverified until a coach watches the video.</p></div>
    ${wicketCalc()}
    <div class="panel"><h2>Equipment</h2>${tbl2(["Item","Status"], EQUIP.map(([n])=>[esc(n), canPost ? `<select aria-label="${esc(n)} status" onchange="exEquip('${esc(n)}',this.value)">${["Have","Ordering","Confirm","Future","Don't have"].map(s=>`<option ${eq[n]===s?"selected":""}>${s}</option>`).join("")}</select>` : esc(eq[n])]))}
      <p class="note" style="margin:6px 0 0">Exercises that need missing equipment show their regression instead. Never use unsecured hurdles, loose weights or improvised anchors under band tension.</p></div>
    <div class="panel ed"><div class="ed-row" style="flex-wrap:wrap;gap:6px"><input type="search" placeholder="Search" value="${esc(EXF.q)}" oninput="EXF.q=this.value" onchange="render()">
      <select onchange="exSet('cat',this.value)"><option value="">All categories</option>${Object.entries(CAT).map(([k,c])=>`<option value="${k}" ${EXF.cat===k?"selected":""}>${c[0]}</option>`).join("")}</select>
      <select onchange="exSet('jh',this.value)" aria-label="Junior high"><option value="">JH: all</option>${Object.entries(JH_TIER).map(([k,l])=>`<option value="${k}" ${EXF.jh===k?"selected":""}>${l}</option>`).join("")}</select>
      <select onchange="exSet('tier',this.value)"><option value="">All tiers</option>${[1,2,3].map(t=>`<option value="${t}" ${EXF.tier===String(t)?"selected":""}>${tierN[t]}</option>`).join("")}</select></div>
      <p class="ed-msg" role="status">${esc(EXF.msg)}</p></div>
    <div class="libgrid">${list.map(x => { const c = CAT[x.cat], miss = need(x).filter(n => !["Have"].includes(eq[n]));
      return `<div class="panel libcard"><h3 style="margin:0 0 2px">${esc(x.name)}</h3><p class="muted" style="margin:0 0 6px">${esc(c[0])} · ${tierN[x.tier]}${x.src?` · ${x.verified?"video verified":"<b>unverified</b>"}`:""}</p>
        <p style="margin:0 0 6px"><b>How does this help me?</b> ${esc(x.benefit)}</p><dl><dt>How</dt><dd>${esc(x.how)}</dd><dt>Cues</dt><dd>${x.cues.map(esc).join(" · ")}</dd><dt>Dose</dt><dd>${esc(x.dose)}</dd>${JHX[x.slug] ? `<dt>JH</dt><dd><span class="tchip">${esc(JH_TIER[JHX[x.slug][0]])}</span> ${esc(JHX[x.slug][1])}${JHX[x.slug][2] && JHX[x.slug][2]!=="Same" ? ` → <i>${esc(JHX[x.slug][2])}</i>` : ""} · <span class="mono">${esc(JHX[x.slug][4])}</span>${JHX[x.slug][3] && JHX[x.slug][3]!=="None" ? `<br><span class="muted">Ready when: ${esc(JHX[x.slug][3])}</span>` : ""}</dd>` : `<dt>JH</dt><dd>${esc(x.jh||"Same, lighter")}</dd>`}<dt>Indoors</dt><dd>${esc(INDOOR[x.cat]||"Check space")}</dd><dt>Equipment</dt><dd>${esc(x.equip)}${miss.length?` <span class="tchip">${esc(miss.join(", "))}: ${esc(miss.map(n=>eq[n]).join("/"))}</span>`:""}</dd>${x.safety?`<dt>Safety</dt><dd>${esc(x.safety)}</dd>`:""}</dl>
        ${canPost ? `<details><summary>Coach view &amp; edit</summary><dl><dt>Objective</dt><dd>${esc(c[1])}</dd><dt>Placement</dt><dd>${esc(c[2])}</dd><dt>Season</dt><dd>${esc(c[3])}</dd><dt>Prerequisite</dt><dd>${esc(c[4])}</dd>${x.note?`<dt>Note</dt><dd>${esc(x.note)}</dd>`:""}${x.src?`<dt>Source</dt><dd><a href="${esc(x.src)}" target="_blank" rel="noopener">${esc(x.src.replace(/^https:\/\/(www\.)?/,"").slice(0,40))}…</a></dd>`:""}</dl>
          <label class="ed-row"><span>How it helps</span><textarea id="exb-${x.slug}" rows="2">${esc(x.benefit)}</textarea></label><label class="ed-row"><span>How to</span><textarea id="exh-${x.slug}" rows="2">${esc(x.how)}</textarea></label>
          <label class="ed-row"><span>Cues (split with |)</span><input id="exc-${x.slug}" value="${esc(x.cues.join("|"))}"></label><label class="ed-row"><span>Video link</span><input id="exv-${x.slug}" value="${esc(x.video||"")}" placeholder="YouTube or school video"></label>
          <label class="ed-row"><span>Video verified</span><input id="exk-${x.slug}" type="checkbox" ${x.verified?"checked":""}></label><button type="button" class="btn sm primary" onclick="exSave('${x.slug}')">Save</button></details>` : ""}</div>`; }).join("")}</div>
    ${canPost ? `<div class="panel"><h3 style="margin:0 0 4px">Pending coach review (not added)</h3><p class="note" style="margin:0">${PENDING.map(u=>`<a href="${u}" target="_blank" rel="noopener">${esc(u.replace(/^https:\/\/(www\.)?/,"").slice(0,42))}</a>`).join(" · ")}</p></div>` : ""}`;
};
const tbl2 = (h, rows) => `<div class="tbl"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
window.EXLIB_COUNT = Object.keys(LIB).length;
})();
