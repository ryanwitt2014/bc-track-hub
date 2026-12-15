/* BC Track Hub · Sprint program 2.0 (Nov 27, 2026): philosophy foundations, high/low model, intensity definitions,
   speed + long-sprint libraries, hurdle and relay pathways, development levels, multi-event rules, 400 race model,
   sprint testing log (coach only, hub key "sprinttest"), athlete education, research. Uses index.html globals. */
(function(){
"use strict";
const T = k => ({phil:["Coaching philosophy","ty-c"], res:["Peer-reviewed research","ty-r"], cons:["Consensus statement","ty-s"], prac:["Practitioner resource","ty-p"]})[k];
const chip = k => `<span class="h2chip ${T(k)[1]}">${T(k)[0]}</span>`;
const tbl = (head, rows) => `<div class="tbl"><table>${head?`<thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead>`:""}<tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?`<b>${c}</b>`:c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = a => `<ul class="exp">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const P = (h, body) => `<div class="panel"><h2>${h}</h2>${body}</div>`;

/* ---------------- Philosophy 2.0 ---------------- */
const FOUND = [["Tony Holler · Feed the Cats","Max velocity, timed sprints, low volume, freshness, competition","phil",1],["Charlie Francis","High/low organization and neuromuscular recovery","phil"],["Clyde Hart","400m race modeling, distribution and specific endurance","phil"],
  ["Boo Schexnayder","Elastic and reactive strength, plyometrics, athletic development","phil"],["Ralph Mann","Sprint and hurdle biomechanics, technical efficiency","phil"],["Ken Clark","Max-velocity mechanics and force application","res"],
  ["JB Morin","Acceleration mechanics, resisted sprinting, force-velocity profiling","res"],["Lloyd & Oliver","Long-term youth physical development","res"],["Thomas Haugen","Evidence-informed sprint development and periodization","res"]];
window.sp2PhilHTML = function(){
  return P("Sprint program 2.0", `<p style="margin:0 0 6px"><b>Develop speed. Express power. Extend speed. Protect freshness. Compete fast.</b></p>
      <p style="margin:0 0 8px">Feed the Cats is the foundation of everything we do. Eight other coaches and researchers each add one piece; none of them replace it.</p>
      ${tbl(["Coach / researcher","What they add","Type"], FOUND.map(f=>[esc(f[0])+(f[3]?` <span class="tchip">Foundation</span>`:""), esc(f[1]), chip(f[2])]))}
      <p class="note" style="margin:6px 0 0">Coaching philosophies are proven practice; research is labeled separately. Research on elite adult sprinters informs us; it doesn't set high school prescriptions. See Research below.</p>`)
  + P("Non-negotiables", ul(["Max velocity stays a top priority all season.","Sprint fresh: speed comes before anything tiring.","Quality over quantity. Time reps whenever practical.","Full recovery between max sprints.","No conditioning to fill time, and never running as punishment.","Meets count as hard training.","Strength and jumps support sprinting, never compromise it.","Individualized by event, training age, readiness and schedule.","Multi-event athletes don't get duplicate loads.","New workouts replace old ones; they don't add volume."]))
  + P("High / low week (Charlie Francis)", `<p style="margin:0 0 6px">Every day on the calendar is labeled <b>HIGH</b>, <b>LOW</b>, <b>COMPETITION</b> or <b>OFF</b>. Aim for about 48 hours between demanding sprint days.</p>
      ${tbl(["Label","What counts"],[["HIGH","Max-velocity sprinting, max acceleration, max-effort block starts, sprint and special endurance, high-speed hurdle clearance, full-speed relay exchanges, full-speed jump approaches, demanding plyometrics, heavy lower-body lifting"],["LOW","Mobility, low-intensity technical drills, walking/jogging exchanges, hurdle walkovers, coordination, light core, recovery movement"],["COMPETITION","A meet: every race, round and relay leg is the workload"],["OFF","Rest or optional easy movement"]])}
      <p class="note" style="margin:6px 0 0">A "technical" label doesn't make a day LOW: timed starts, hurdle sequences and full approaches are HIGH. Typical in-season week: Mon HIGH (acceleration + max velocity + strength) · Tue LOW · Wed HIGH (sprint endurance / event work) · Thu LOW · Fri HIGH (blocks, curve, relays) · Sat LOW/OFF · Sun OFF. In two-meet weeks the meets replace the hard practices.</p>`)
  + P("Groups", tbl(["Group","Priorities"],[["S1 · 100/200","Acceleration, max velocity, reactive strength, blocks, mechanics, short sprint endurance, curve sprinting, 4×100 exchanges. No unnecessary aerobic work or excess special endurance."],["S2 · 200/400","Acceleration and max velocity every week, speed reserve, sprint and special endurance, race rhythm and distribution, curve mechanics, 4×400. 400 work never replaces speed work."],["S3 · 400/800","One integrated plan with Mid-Distance: max velocity, speed reserve, sprint/special endurance, aerobic and race-specific endurance. <b>The Mid-Distance workout takes precedence</b> unless the coach assigns the sprint session; never both."]]))
  + P("Intensity: what the percentages mean", `${tbl(["Term","Meaning"],[["Max / maximal intent","All-out with full recovery. No percentage."],["% speed (e.g. 95% speed)","% of your best comparable <i>average velocity</i>. Target time = best comparable time ÷ the percentage. 12.00 s best at 90% speed → 12.00 ÷ 0.90 = 13.33 s."],["% effort","How hard it feels (e.g. 85–90% effort on exchanges). Not a time target."],["Race rhythm","A prescribed split or rhythm from your race model (400 opening, 200 rhythm)."],["% of max velocity","% of your flying-segment speed. Used only for flying/float work."]])}
      <div class="sp2calc"><label>Best comparable time (s) <input id="sp2b" type="number" step="0.01" placeholder="12.00"></label> <label>% speed <input id="sp2p" type="number" step="1" placeholder="90"></label>
      <button type="button" class="btn sm" onclick="(()=>{const b=+document.getElementById('sp2b').value,p=+document.getElementById('sp2p').value;document.getElementById('sp2o').textContent=b>0&&p>0&&p<=100?('Target ≈ '+(b/(p/100)).toFixed(2)+' s'):'Enter both';})()">Target time</button> <b id="sp2o"></b></div>
      <p class="note" style="margin:6px 0 0">Benchmarks must match: same distance, start type, surface and timing method.</p>`)
  + P("When to stop a rep", `${ul(["Same-distance max reps: consider stopping when a rep is about <b>3% slower</b> than your best comparable rep that day (a guideline, not a law).","Mechanics clearly fall apart.","You can't recover between reps.","Pain or concerning discomfort.","Unsafe surface or weather."])}<p class="note" style="margin:0">The 3% rule doesn't apply to different distances, submaximal reps or split runs: those are judged on target splits and form.</p>
      <h3 style="margin:10px 0 4px">Coach guide: adjusting a session (coach judgment, nothing is collected)</h3>${tbl(null,[["Green","Ready: do the workout as written."],["Yellow","Real fatigue or soreness: fewer reps, shorter distances, longer rest, drop optional reps and demanding jumps, less lifting, or swap in technique."],["Red","Pain, illness or worrying symptoms: no max sprinting. Athletic trainer / medical procedures apply."]])}<p class="note" style="margin:6px 0 0">A coaching tool, not medical clearance.</p>`)
  + P("Development levels (separate from event group)", `${tbl(["Dose","Developing","Intermediate","Advanced"],[["Acceleration","3×20m","3×30m","3–4×30m"],["Max velocity","2×flying 10m","3×flying 20m","3×flying 20–30m"],["Sprint endurance","1–2×60–80m","2×100–120m","Event-specific"],["Plyometrics","Bilateral foundations","Single-leg progression","Reactive + event-specific"],["Strength","Movement skill","Progressive resistance","Individualized loading"]])}
      <p class="note" style="margin:6px 0 0">Alternative doses, not extras. Level comes from training age, sprint exposure, lifting experience, movement skill, injury history, recent other sports, recovery, attendance and readiness: never times, grade or natural speed alone. Coaches set it on the Groups tab. Nobody moves up just because the calendar did.</p>`)
  + P("Late starters &amp; returning athletes", `${tbl(["Week back","Do this instead of the full session"],[["Week 1","3×20m standing starts + 2×20m build-ups · no flies, no sprint endurance · technique and general strength"],["Week 2","4×20m starts + 2×flying 10m · sprint endurance capped at 2×60–80m relaxed fast"],["Week 3","Developing-level doses of the normal plan"],["Week 4+","Normal level if every rep looked good"]])}<p class="note" style="margin:6px 0 0">For anyone joining late, coming off basketball or wrestling, or back from a long absence or injury (with athletic trainer clearance). Missed max-velocity sessions are tracked, never made up by stacking hard days.</p>`)
  + P("Multi-event &amp; multisport rules (coach-facing)", tbl(["Situation","Substitution"],[["Long/triple jumper did full-speed approaches","Cut the day's acceleration work in half (or skip it); approaches count as acceleration."],["300H runner did hurdle endurance","Skip the S2 special endurance session; the hurdle work is the endurance."],["100/110H did race-speed hurdle sequences","Count them as the max-velocity block; do starts only."],["400/800 (S3)","One integrated prescription: Mid-Distance workout wins unless the coach assigns the sprint session."],["Sprinter + jumper or hurdler","One HIGH session per day; event technique replaces, not adds to, sprint volume."],["Still in basketball / wrestling / soccer","Track sessions are capped at LOW + one short speed exposure a week until the other season ends; then follow the late-starter progression."],["Two meets in a week","Meets replace the HIGH days; LOW days stay LOW."]]))
  + P("Winter &amp; indoor rules", ul(["Snow, ice, cold, wet surfaces, limited space or short stopping distance: no max sprints. Use wall drills, short accelerations only if safe (10–20m with traction, a clear lane and stopping room), technique, med-ball throws, general strength, coordination, low-level jumps, mobility.","Never max flying sprints in a hallway or tight gym.","Missed speed sessions are noted, not made up."]))
  + P("Championship season", `${tbl(["Meet","Approach"],[["Indoor meets / HSR","Development, assessment, relay practice and race experience. HSR week: normal low-volume speed, sensible pre-meet freshness, no week-long taper."],["Conference","Normal low-volume speed and rhythm; cut avoidable fatigue."],["Sectionals → Regionals → State","Less total volume; keep max velocity, acceleration and race rhythm; relay consistency; recovery. Separate girls' and boys' schedules."]])}<p class="note" style="margin:6px 0 0">Avoid near championships: new exercises, heavy eccentric lifting, unnecessary special endurance, conditioning, too many max reps, last-minute technique overhauls. Don't drop intensity to zero.</p>`)
  + P("Athlete corner", ul(["<b>Sleep</b> 8–10 hours: speed is built while you sleep.","<b>Fuel</b>: eat enough carbs and protein around practice; hydrate all day. We never promote weight loss, restrictive eating or body targets.","<b>Recover</b>: easy days are part of training.","<b>Mechanics</b>: tall, relaxed face and hands, push the ground back.","<b>Strength</b> makes you faster and more durable: technique first.","<b>Race execution</b>: know your plan, run your lane.","<b>Report pain early</b> to a coach or the athletic trainer.","<b>Consistency</b> beats any single workout."]))
  + sp2ResearchHTML();
};
function sp2ResearchHTML(){
  const R = [["Sprint development",[["Haugen, Seiler, Sandbakk & Tønnessen (2019)","The Training and Development of Elite Sprint Performance: an Integration of Scientific and Best Practice Literature. Sports Medicine – Open 5:44","res","https://doi.org/10.1186/s40798-019-0221-0"]]],
    ["Sprint mechanics",[["Morin, Bourdin, Edouard, Peyrot, Samozino & Lacour (2012)","Mechanical determinants of 100-m sprint running performance. European Journal of Applied Physiology 112:3921–3930","res","https://doi.org/10.1007/s00421-012-2379-8"],["Clark & Weyand (2014)","Are running speeds maximized with simple-spring stance mechanics? Journal of Applied Physiology 117:604–615","res","https://doi.org/10.1152/japplphysiol.00174.2014"]]],
    ["Hamstring injury prevention",[["van Dyk, Behan & Whiteley (2019)","Including the Nordic hamstring exercise in injury prevention programmes halves the rate of hamstring injuries. BJSM 53:1362–1370","res","https://doi.org/10.1136/bjsports-2018-100045"]]],
    ["Youth athletic development",[["Lloyd & Oliver (2012)","The Youth Physical Development Model. Strength & Conditioning Journal 34(3):61–72","res","https://doi.org/10.1519/SSC.0b013e31825760ea"],["Lloyd et al. (2014)","Position statement on youth resistance training: the 2014 International Consensus. BJSM 48:498–505","cons","https://doi.org/10.1136/bjsports-2013-092952"],["Bergeron et al. (2015)","IOC consensus statement on youth athletic development. BJSM 49:843–851","cons","https://bjsm.bmj.com/content/49/13/843"]]],
    ["Coaching resources",[["Tony Holler","Feed the Cats","prac","https://feedthecats.com/"],["Charlie Francis","High/low training organization","phil",""],["Clyde Hart","400m development and race modeling","phil",""],["Boo Schexnayder","Athletic development and elastic strength","phil",""],["Ralph Mann","Sprint and hurdle biomechanics","phil",""]]]];
  return P("Research &amp; coaching resources", R.map(([t,l])=>`<h3 style="margin:8px 0 4px">${t}</h3>${l.map(([w,ti,k,u])=>`<div style="margin:0 0 8px"><b>${esc(w)}</b> ${chip(k)}<div>${u?`<a href="${u}" target="_blank" rel="noopener">${esc(ti)} ↗</a>`:esc(ti)}</div></div>`).join("")}`).join("") + `<p class="note" style="margin:0">Elite adult findings inform us; they don't automatically set high school prescriptions.</p>`);
}

/* ---------------- Speed + long-sprint libraries ---------------- */
const SPEED_LIB = [["Flying 10m","Max-velocity measurement","Build-up 20–30m, timed 10m zone, 4–6 min rest, 2–3 reps"],["Flying 20m","Max-velocity development","Build-up 20–30m, 3 reps, 4–6 min"],["Flying 30m","Sustaining high velocity","Prepared athletes, 2 reps, 6 min"],["Timed 10m acceleration","Initial acceleration","Blocks or 3-point, 3 reps, 2–3 min"],["Timed 20m acceleration","Early acceleration","3 reps, 3 min"],["Timed 30m acceleration","Acceleration development","3 reps, 3–4 min"],["Timed 40–60m","Acceleration-to-upright transition","2 reps, 5–6 min"],["BC Wicket Development","Upright mechanics and rhythm","3–4 passes, individual spacing, progress approach speed and spacing; never reach; film when practical"],["BC Sprint-Float-Sprint","Relaxation at speed","20m accel + 20m fast + 20m float (don't brake) + 20m fast · 2–3 reps · 6–8 min · prepared athletes"],["Curve Flying 20m","Max velocity on the bend","Build up on the curve, 2–3 reps, 5 min"],["BC Resisted Acceleration","Horizontal force","3×15m light sled + 3×20m unresisted (+ optional 2×flying 10m if fresh) · full recovery · replaces an acceleration day · only with sleds, supervision and prepared athletes; light enough that mechanics don't change. No sled: normal acceleration work."]];
const LONG_LIB = [["BC Speed Endurance","2×120m","10–12 min","S1, S2","Intermediate+","95% speed","240m"],["BC Extended Speed","2×150m","12–15 min","S1, S2","Intermediate+","92–95% speed","300m"],["BC Special Endurance I","2×200m","12–15 min","S2","Intermediate+","90–92% speed","400m"],["BC Special Endurance II","1×250–300m","Full recovery after","S2 (prepared 400s)","Advanced","90–92% speed or race-model split","250–300m"],["BC Broken 350","200m + 150m","90 s between","S2","Advanced","Race-model splits","350m"],["BC Broken 400","200m + 200m","60–90 s between","S2","Advanced","Race-model splits","400m"],["BC 400 Rhythm","2×120m","5–8 min","S2, S3","Intermediate+","Prescribed 400 rhythm","240m"],["BC Finish Strong","250m + 100m","12–15 min","S2","Advanced","92% then fast and relaxed","350m"],["Holler 450m 4×4 Predictor · lactate","3×150m fly, spikes, groups of 3","Walk back, 3–4 min","S2 (+ S1 4×4 kids)","All 400/4×4 candidates","Fast and loose, even pace","450m"],["Holler 23-Second Drill · lactate","2 × 23 sec (girls: 27 sec)","10 min (8–12)","S2 (+ S1 4×4 kids)","All 400/4×4 candidates","Max distance; 2nd run goal = 5m less","≈400m"],["Holler 600m 4×4 Predictor · lactate","3×200m fly, groups of 3","3 min","S2","Intermediate+","Like the first 200 of the 4×4","600m"]];
window.sp2LibHTML = function(){
  return P("Speed library", `${tbl(["Workout","Purpose","Prescription"], SPEED_LIB.map(r=>r.map(esc)))}<p class="note" style="margin:6px 0 0">Rotated on purpose, never for novelty. Do these fresh, right after the warm-up.</p>`)
  + P("200m development", `${tbl(["Workout","Objective"],[["3×30m curve starts","Curve acceleration"],["2×50–60m curve sprints","High-speed curve mechanics"],["2×80m curve-to-straight","Transition mechanics"],["1–2×120m","Relaxation at high velocity"],["1×150m from the 200 start","Event execution"],["Curve Flying 20m","Max velocity on the bend"]])}
      <p class="note" style="margin:6px 0 0">Outdoors when conditions allow. Cues: good block angle for the curve, natural inward lean, tall posture, smooth acceleration, clean curve-to-straight, loose shoulders/jaw/hands, hold mechanics late. Never force exaggerated lean or stride changes.</p>`)
  + P("Long-sprint library (S2)", `${tbl(["Workout","Reps","Recovery","Groups","Readiness","Intensity","Volume"], LONG_LIB.map(r=>r.map(esc)))}
      ${ul(["<b>Stimulus:</b> 120–150 = speed endurance; 200–300 and broken runs = special endurance / 400-specific.","<b>Cues:</b> fast and relaxed, posture up, arms drive late. Never a race in practice.","<b>Modify:</b> one rep only if legs are flat or a meet is within 48 hours; Developing athletes cap at 2×100–120m.","<b>Stop:</b> mechanics break, target split missed by a lot, pain.","<b>Indoor/weather:</b> no 150m+ reps in a hallway; swap for starts + technique."])}
      <h3 style="margin:8px 0 4px">Season progression</h3>${tbl(null,[["Dec–Jan","Acceleration, max velocity, athletic development, short controlled reps, strength foundations"],["February","80–150m controlled sprint endurance, toward 150–180m; max velocity continues"],["March","150–200m, controlled 250m for prepared athletes, first split runs, race rhythm"],["April","Selective 250–300m, Broken 350/400 when appropriate, more event-specific, meet-driven load"],["May","Less volume; keep max velocity and race rhythm; no extra fatigue"]])}
      <p class="note" style="margin:6px 0 0">Alternatives inside the schedule, never extra weekly assignments. No repeated all-out 300s or 400s for the whole group.</p>`)
  + lactateHTML();
};

/* ---------------- Hurdle + relay pathways ---------------- */
window.sp2HurdleRelayHTML = function(){
  return P("Short hurdles · 100/110H pathway", `${tbl(["Stage","Focus"],[["1","Walkovers and intro drills"],["2","Reduced height and spacing"],["3","Short rhythm sequences"],["4","Block to first hurdle"],["5","Multiple hurdles at appropriate spacing"],["6","Race-specific sequences"],["7","Championship maintenance"]])}<p class="note" style="margin:6px 0 0">Priorities: block start, approach and first-hurdle consistency, 3-step rhythm when ready, efficient clearance, keep horizontal speed, trail-leg recovery, sprint between hurdles. Not just isolated lead/trail drills.</p>`)
  + P("300H pathway", `${ul(["2×3 hurdles at appropriate spacing","2×3 hurdles off the curve","Block-to-first-hurdle reps","Controlled 3–5 hurdle rhythm sequences","Alternate lead-leg practice","Broken race rhythm","Selected late-race rhythm exposures"])}<p class="note" style="margin:0">Priorities: curve clearance, both lead legs, stride pattern and counting, rhythm adjustments, approach to H1, form under fatigue. High-speed hurdle work is HIGH. A 300H runner who did hurdle endurance skips the full S2 endurance session. Always supervised.</p>`)
  + P("4×100 progression", `${tbl(["Step","Exchange"],[["1","Walking"],["2","Jogging"],["3","Controlled speed"],["4","Individual check marks"],["5","High speed"],["6","Race speed"],["7","Alternates integrated"],["8","Championship lineup consistency"]])}<p class="note" style="margin:6px 0 0">Log each pairing: incoming, outgoing, check-mark distance, where the exchange happened, success/miss, video notes. Time a standard zone segment when practical. No repeated max exchanges on LOW days.</p>`)
  + P("4×400 progression", ul(["Incoming runner calls; outgoing positions and takes a visual exchange","Controlled acceleration out of the zone","Awareness of other teams; race positioning","Leg-specific race plans","Know the rules: zones, lane breaks, positioning by the incoming runner"]));
};

/* ---------------- In-season lactate workouts (Tony Holler / Feed the Cats) ----------------
   Only in season, few of them, far from meets. Meets count as lactate work. Shown on Workouts for S2 (and anyone a coach tags S2). */
const LAC = [
  // Dec 10 (Coach Witt): Holler starts lactate ~3 weeks (at most a month) before the first meet. First HS meet Mar 6, but official
  // practice starts Feb 15, so the first one goes in week 1 (Fri, so Saturday is the sprint holiday). JH: ~3 weeks before Apr 15.
  {d:"2027-02-19", lv:"HS", k:"450", t:"450m 4×4 Predictor #1", why:"First lactate day of the season (Holler: start about 3 weeks before the first meet). Week 1 of official practice, 2 weeks before WL Individuals (Sat, Mar 6). Saturday is the sprint holiday."},
  {d:"2027-03-17", lv:"HS", k:"450", t:"450m 4×4 Predictor #2", why:"After the early indoor meets and before HSR Finals."},
  {d:"2027-03-24", lv:"HS", k:"23", t:"23-Second Drill (once this season)", why:"Holler runs it once, near the competitive season. 3 days before HSR Finals (qualifiers only)."},
  {d:"2027-03-31", lv:"HS", k:"600", t:"600m 4×4 Predictor", why:"The hardest one. Moved Dec 10 from Apr 15 (now the day before Charger Relays): the only open week before the Apr 6 outdoor opener, 6 days out. April is two meets a week, so the meets are the lactate work."},
  // Dec 10: optional 450 #3 (Apr 22) dropped: it was the day before the Twin Lakes Relays; April meets cover lactate work.
  {d:"2027-03-26", lv:"JH", k:"450", t:"JH 450m 4×4 Predictor #1", why:"First JH lactate day (Holler: about 3 weeks before the first meet, Apr 15). Friday, so Saturday is the sprint holiday."},
  {d:"2027-04-08", lv:"JH", k:"450", t:"JH 450m 4×4 Predictor #2", why:"Progress check a week before the first meet (Apr 15)."},
  {d:"2027-04-21", lv:"JH", k:"23", t:"JH 27-Second Drill (once this season)", why:"48 hours after the Apr 19 meet, 9 days before the Bison Invitational."},
  {d:"2027-04-26", lv:"JH", k:"600", t:"JH 600m 4×4 Predictor", why:"The hardest one, 5 days after the drill and 4 days before the Bison Invitational. Prepared 4×4 kids only."}];
window.SP_LAC = LAC;   // Dec 10: the sprint season calendar (seasoncal.js) colors these days red
const LACX = {
  "450": {how:"3 × 150m from a flying start, in spikes, with the wind. Groups of 3, walk back (3–4 min). Even pace: fast and loose, but definitely fast.", pred:"Add the three 150 times = predicted 4×4 split (16.0 + 16.0 + 16.0 → 48.0)."},
  "600": {how:"3 × 200m from a flying start, with the wind, 3 min rest. Run each like the first 200 of the 4×4: don't blast the first, don't fade the last.", pred:"Add the three 200 times × 0.67, + 2 sec = predicted 4×4 split."},
  "23":  {how:"Run as far as you can in 23 seconds (girls: 27 seconds, or 20 sec from the 300H start mark). Cones every 5m; a coach marks where you are at 23. Rest 10 min (8–12), then run again: goal = 5m less than run 1.", pred:"No formula: record, rank and publish the distances. Boys over 200m = elite."}};
const lacLine = (x, P) => { const X = LACX[x.k];
  if (x.k==="23" && x.lv==="JH") return [`[S2] Lactate · 27-Second Drill (JH): 2 × 27 sec, 10 min rest. Run 2 goal = 5m less than run 1${P?". "+X.pred:""}`];
  return x.k==="23"
    ? [`[S2,Boys] Lactate · 23-Second Drill: 2 × 23 sec, 10 min rest. Run 2 goal = 5m less than run 1${P?". "+X.pred:""}`, `[S2,Girls] Lactate · 27-Second Drill: 2 × 27 sec, 10 min rest. Run 2 goal = 5m less than run 1${P?". "+X.pred:""}`]
    : [`[S2] Lactate · ${x.t}: ${x.k==="450" ? "3 × 150m fly, spikes, walk back 3–4 min" : "3 × 200m fly, 3 min rest"}. ${X.pred}`]; };
function lactateHTML(){
  const fd = d => parseD(d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
  const nextMeet = (d, lv) => (typeof SCHEDULE!=="undefined" ? SCHEDULE : []).filter(m => m.level===lv && m.date > d).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const prevMeet = (d, lv) => (typeof SCHEDULE!=="undefined" ? SCHEDULE : []).filter(m => m.level===lv && m.date < d).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const gap = (a, b) => Math.round((parseD(b) - parseD(a))/864e5);
  return P("In-season lactate workouts (Holler)", `<p style="margin:0 0 6px">Few, fast and far from meets. Lactate work happens in season only, never in winter. Meets with a 400 or 4×4 count as lactate days too, so these are all we add. The first one comes about 3 weeks before the first meet (Holler: "around 3 weeks before first meet," never more than a month).</p>
      ${tbl(["Date","Level","Workout","Why this day","Nearest meets"], LAC.map(x => { const n = nextMeet(x.d, x.lv), p = prevMeet(x.d, x.lv);
        return [fd(x.d), x.lv, esc(x.t), esc(x.why), `${p ? esc(fd(p.date)) + " (" + gap(p.date, x.d) + " days before)" : "—"}<br>${n ? esc(fd(n.date)) + " (" + gap(x.d, n.date) + " days after)" : "—"}`]; }))}
      ${tbl(["Workout","How","Prediction"], Object.entries({"450m 4×4 Predictor":"450","600m 4×4 Predictor":"600","23-Second Drill":"23"}).map(([n,k]) => [n, esc(LACX[k].how), esc(LACX[k].pred)]))}
      ${ul(["<b>Who:</b> the 400/4×4 group (S2), plus short sprinters who are 4×4 candidates. Junior high: same three workouts for prepared JH 400/4×4 kids (S2), with a 27-second drill for everyone (JH 200 times are about 27 seconds or slower, and Holler matches the drill to the 200).",
        "<b>3-week rule:</b> no lactate workouts earlier than 3 weeks before the first meet." + (() => { const bad = LAC.filter(x => { const f = (typeof SCHEDULE!=="undefined" ? SCHEDULE : []).filter(m => m.level===x.lv).map(m=>m.date).sort()[0]; return f && gap(x.d, f) > 21; }); return bad.length ? ` <b style="color:#b4472b">Check: ${bad.map(x=>esc(fd(x.d))).join(", ")} ${bad.length>1?"are":"is"} too early for the current meet schedule.</b>` : " Every date above passes for the current schedule."; })(),
        "<b>48-hour rule:</b> no lactate workout within 48 hours before a meet. The day after is easy: warm-up, drills, mobility. No speed or lactate work.",
        "<b>Err on less:</b> legs flat, bad weather, or a big meet coming? Skip it. Meets already do the job.",
        "<b>Record, rank, publish:</b> post predictor times and 23-second distances. That's what makes them mean something to the kids."])}
      <h3 style="margin:10px 0 4px">Predictor calculator</h3>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><select id="lac-k" style="width:auto" onchange="lacCalc()"><option value="450">450 (3 × 150)</option><option value="600">600 (3 × 200)</option></select>
        <input id="lac-1" placeholder="Rep 1" style="width:80px" oninput="lacCalc()"><input id="lac-2" placeholder="Rep 2" style="width:80px" oninput="lacCalc()"><input id="lac-3" placeholder="Rep 3" style="width:80px" oninput="lacCalc()"><b id="lac-out" class="mono" style="white-space:nowrap"></b></div>
      <p class="note" style="margin:6px 0 0">Source: Tony Holler, Track Football Consortium ("Logistics of the 23-Second Drill", "The 4×4 Predictor"). He's open that the predictor formulas aren't perfect.</p>`);
}
window.lacCalc = function(){
  const k = (document.getElementById("lac-k")||{}).value, v = [1,2,3].map(i => parseFloat((document.getElementById("lac-"+i)||{}).value)), o = document.getElementById("lac-out");
  if (!o) return; if (v.some(x => !isFinite(x))) { o.textContent = ""; return; }
  const sum = v[0]+v[1]+v[2], pr = k==="600" ? sum*0.67 + 2 : sum;
  o.textContent = "→ 4×4 split ≈ " + pr.toFixed(1) + " sec";
};
// put the lactate days on Workouts (display only), plus the easy day after
if (window.SP) { const prevI = SP.inject, prevW = SP.weeksWith;
  const DN = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], mon = d => { const x = parseD(d); x.setDate(x.getDate() - ((x.getDay()+6)%7)); return iso(x); };
  SP.inject = function(w, opt){
    const c = prevI ? prevI(w, opt) : w; if (!c || !c.start) return c;
    const P = !!(opt && opt.print);
    LAC.forEach(x => { [[x.d, lacLine(x, P)], [iso((()=>{ const t = parseD(x.d); t.setDate(t.getDate()+1); return t; })()), ["[S2] Day after lactate: easy. Warm-up, drills, mobility. No speed or lactate work."]]].forEach(([ds, lines]) => {
      const k = Math.round((parseD(ds) - parseD(c.start))/864e5); if (k < 0 || k > 6) return;
      let d = c.days.find(y => y.day===DN[k]); if (!d) { d = {day:DN[k], focus:"", all:[], groups:{}, combos:[], gfocus:{}}; c.days.push(d); }
      d.combos = (d.combos||[]).concat([{groups:["Sprints"], items: lines.map(t => ({t, lv:x.lv})), lac:true}]); }); });
    c.days.sort((a,b)=>DN.indexOf(a.day)-DN.indexOf(b.day));
    return c;
  };
  SP.weeksWith = function(list){ const base = prevW ? prevW(list) : list, have = new Set((base||[]).map(w=>w.start));
    const extra = [...new Set(LAC.map(x => mon(x.d)))].filter(s => !have.has(s)).map(s => ({start:s, days:[], spOnly:true}));
    return extra.length ? (base||[]).concat(extra).sort((a,b)=>a.start.localeCompare(b.start)) : base; };
}

/* ---------------- 400 race model (Hart-inspired) ---------------- */
let RM = {id:"", p200:"", p400:"", tgt:"", diff:"", hist:""};
const sec = v => { const s = String(v||"").trim(); if (!s) return NaN; const m = s.split(":"); return m.length===2 ? (+m[0])*60 + +m[1] : +s; };
const f2 = x => isFinite(x) ? (x>=60 ? Math.floor(x/60)+":"+(x%60).toFixed(2).padStart(5,"0") : x.toFixed(2)) : "—";
window.sp2SetRM = function(k, v){ RM[k] = v; if (k==="id") { const a = ATHLETES.find(x=>x.id===v); if (a) { RM.p200 = String(a.prs["200"]||"").replace(/[hc]$/,""); RM.p400 = String(a.prs["400"]||"").replace(/[hc]$/,""); RM.tgt = ""; } } render(); };
window.sp2ModelHTML = function(){
  const ath = ATHLETES.filter(a => a.level==="HS" && (a.prs["400"] || a.prs["200"])).sort((x,y)=>x.name.localeCompare(y.name));
  const p2 = sec(RM.p200), p4 = sec(RM.p400); let t = sec(RM.tgt); const warn = [];
  if (!isFinite(t) && isFinite(p4)) t = p4;
  if (isFinite(t) && isFinite(p4) && t < p4*0.97) warn.push(`That target is more than 3% under the current 400 PR. The model uses ${f2(p4*0.97)} instead: start from what the athlete can do now.`), t = p4*0.97;
  const sr = isFinite(p2) && isFinite(t) ? t - 2*p2 : NaN;   // speed reserve gap
  let d = +RM.diff; if (!(d>0)) d = isFinite(sr) ? Math.min(3, Math.max(1.2, 0.45*sr)) : 2;
  const h1 = (t - d)/2, h2 = (t + d)/2;
  if (isFinite(p2) && h1 < p2 + 0.8) warn.push(`Opening 200 of ${f2(h1)} is too close to the 200 PR (${f2(p2)}). Add differential or lower the target.`);
  const cps = isFinite(t) ? [h1*0.485, h1*0.515, h2*0.49, h2*0.51] : [];
  const hs = String(RM.hist||"").split(/[\/,\s]+/).map(sec).filter(isFinite);
  return P("400m race model", `<p style="margin:0 0 8px">Builds a race plan from current ability (Clyde Hart-inspired distribution). A starting point, not a universal optimum.</p>
    <div class="ed"><label class="ed-row"><span>Athlete (optional)</span><select onchange="sp2SetRM('id',this.value)"><option value="">Manual entry</option>${ath.map(a=>`<option value="${a.id}" ${RM.id===a.id?"selected":""}>${esc(a.name)}</option>`).join("")}</select></label>
      <label class="ed-row"><span>Current 200 PR</span><input type="text" value="${esc(RM.p200)}" placeholder="24.80" onchange="sp2SetRM('p200',this.value)"></label>
      <label class="ed-row"><span>Current 400 PR</span><input type="text" value="${esc(RM.p400)}" placeholder="54.20" onchange="sp2SetRM('p400',this.value)"></label>
      <label class="ed-row"><span>Target 400 (blank = PR)</span><input type="text" value="${esc(RM.tgt)}" placeholder="53.50" onchange="sp2SetRM('tgt',this.value)"></label>
      <label class="ed-row"><span>2nd-half minus 1st-half (s)</span><input type="number" step="0.1" value="${esc(RM.diff)}" placeholder="auto" onchange="sp2SetRM('diff',this.value)"></label>
      <label class="ed-row"><span>Past race splits (optional)</span><input type="text" value="${esc(RM.hist)}" placeholder="26.1/28.9" onchange="sp2SetRM('hist',this.value)"></label></div>
    ${warn.map(w=>`<p class="ed-msg err" style="margin:4px 0">${esc(w)}</p>`).join("")}
    ${isFinite(t) ? `${tbl(["","Target"],[["400 target",f2(t)],["Differential",`+${d.toFixed(1)} s${RM.diff?"":" (auto from speed reserve)"}`],["Opening 200",f2(h1)],["Closing 200",f2(h2)],["Checkpoints (approx.)",`100: ${f2(cps[0])} · 200: ${f2(h1)} · 300: ${f2(h1+cps[2])} · finish ${f2(t)}`],["Each 100 (approx.)",cps.map(f2).join(" · ")],["400 rhythm reps","2×120m at "+f2(h1*0.6)+" (opening rhythm)"]].concat(hs.length===2?[["Last race",`${f2(hs[0])} / ${f2(hs[1])} (diff +${(hs[1]-hs[0]).toFixed(1)}): ${hs[0]<h1?"opened faster than this plan":"opened slower than this plan"}`]]:[]))}` : `<p class="note">Enter at least a 400 PR or a target.</p>`}
    ${P("How to run the 400", ul(["Opening: aggressive acceleration out of the blocks","Controlled aggression to 200; relax down the backstretch","Hold rhythm through the second curve","Manage the slowdown: arms drive, posture tall","Mechanics to the line"]))}
    <p class="note" style="margin:6px 0 0">Example: 52.0 target with a 2.0 s differential → 25.0 / 27.0. The auto differential grows with the gap between the 400 and twice the 200 PR.</p>`);
};

/* ---------------- Sprint testing log (coach only) ---------------- */
let TST = null, TSTD = null, tMsg = "", tLoad = false, tNew = {id:"", test:"f10", v:"", d:"", m:"Hand", gate:"", app:"20m", st:"Standing", surf:"Track", shoe:"Spikes", env:"Outdoor", wind:"", note:""};
const TESTS = {a10:["10m acceleration","s"], a20:["20m acceleration","s"], a30:["30m acceleration","s"], f10:["Flying 10m","s"], f20:["Flying 20m","s"], f30:["Flying 30m","s"], sbj:["Standing broad jump","m"], cmj:["Countermovement jump","cm"]};
const FLY = {f10:10, f20:20, f30:30};
async function tFetch(){ tLoad = true; render();
  try { const {data, error} = await SB.from("hub_data").select("value,updated_at").eq("key","sprinttest"); if (error) throw error; TST = (data[0]||{}).value || {log:[]}; if (data[0]) STAMP["sprinttest"] = data[0].updated_at; tMsg = ""; }
  catch(e){ TST = {log:[]}; tMsg = "Couldn't load test results."; } tLoad = false; render(); }
window.sp2T = (k, v) => { tNew[k] = v; };
window.sp2Add = async function(){
  const v = parseFloat(tNew.v); if (!tNew.id || !(v>0) || !tNew.d) { tMsg = "Pick an athlete, a date and a result."; render(); return; }
  const next = JSON.parse(JSON.stringify(TST||{log:[]})); next.log.push(Object.assign({}, tNew, {v}));
  try { await saveKey("sprinttest", next); TST = next; tMsg = "Saved."; tNew.v = ""; tNew.note = ""; } catch(e){ tMsg = e && e.code==="conflict" ? "Another coach saved first: refresh and re-enter." : "Couldn't save."; }
  render(); };
const vel = e => FLY[e.test] ? FLY[e.test]/e.v : null;
window.sp2TestHTML = function(){
  if (!canPost) return P("Sprint testing", `<p style="margin:0">Coaches only.</p>`);
  if (TST === null && !tLoad) setTimeout(tFetch, 0);
  const log = (TST||{log:[]}).log, ath = ATHLETES.filter(a=>a.level==="HS" && a.cats.some(c=>["Sprints","Hurdles","Long Jump","High Jump","Pole Vault"].includes(c))).sort((x,y)=>x.name.localeCompare(y.name));
  const key = e => [e.test, e.m, e.env, e.st, e.app].join("|"), better = (t,a,b) => (t==="sbj"||t==="cmj") ? b>a : b<a;
  const rows = []; ath.forEach(a => { const L = log.filter(e=>e.id===a.id); if (!L.length) return; const by = {};
    L.sort((x,y)=>x.d.localeCompare(y.d)).forEach(e => { const k = key(e); (by[k] = by[k]||[]).push(e); });
    Object.entries(by).forEach(([k, arr]) => { const first = arr[0], best = arr.reduce((b,e)=>better(e.test,b.v,e.v)?e:b, arr[0]); const pct = (e1,e2) => ((e1.test==="sbj"||e1.test==="cmj") ? (e2.v-e1.v)/e1.v : (e1.v-e2.v)/e1.v)*100;
      rows.push({a, t:first.test, proto:k.split("|").slice(1).join(" · "), first, best, n:arr.length, imp: arr.length>1 ? pct(first,best) : null}); }); });
  const mi = rows.filter(r=>r.imp!=null && r.imp>0).sort((x,y)=>y.imp-x.imp).slice(0,5);
  const opt = (k, o) => `<select aria-label="${k}" onchange="sp2T('${k}',this.value)">${o.map(x=>`<option ${tNew[k]===x?"selected":""}>${x}</option>`).join("")}</select>`;
  return P("Sprint testing &amp; profiles", `<p style="margin:0 0 6px">Coach-only. Flying times convert to <b>average</b> velocity through the timed zone (m/s = distance ÷ time; mph = m/s × 2.23694). That's an average, not instantaneous peak speed. Results are only compared within the same protocol (test, timing method, indoor/outdoor, start, approach).</p>
    <div class="ed"><div class="ed-row" style="flex-wrap:wrap;gap:6px"><select aria-label="Athlete" onchange="sp2T('id',this.value)"><option value="">Athlete</option>${ath.map(a=>`<option value="${a.id}" ${tNew.id===a.id?"selected":""}>${esc(a.name)}</option>`).join("")}</select>
      <select aria-label="Test" onchange="sp2T('test',this.value)">${Object.entries(TESTS).map(([k,[n]])=>`<option value="${k}" ${tNew.test===k?"selected":""}>${n}</option>`).join("")}</select>
      <input type="number" step="0.01" placeholder="result" aria-label="Result" style="width:80px" value="${esc(tNew.v)}" oninput="sp2T('v',this.value)"><input type="date" aria-label="Date" value="${esc(tNew.d)}" oninput="sp2T('d',this.value)">
      ${opt("m",["Hand","Laser","Gates","Video"])}<input type="text" placeholder="gate setup" aria-label="Gate setup" style="width:90px" value="${esc(tNew.gate)}" oninput="sp2T('gate',this.value)">${opt("app",["—","10m","20m","30m"])}${opt("st",["Standing","3-point","Blocks","Flying"])}${opt("surf",["Track","Gym floor","Hallway","Turf"])}${opt("shoe",["Spikes","Trainers"])}${opt("env",["Outdoor","Indoor"])}
      <input type="text" placeholder="wind / weather" aria-label="Wind" style="width:100px" value="${esc(tNew.wind)}" oninput="sp2T('wind',this.value)"><input type="text" placeholder="notes, readiness" aria-label="Notes" style="width:140px" value="${esc(tNew.note)}" oninput="sp2T('note',this.value)">
      <button type="button" class="btn primary sm" onclick="sp2Add()">Add result</button></div><p class="ed-msg" role="status">${esc(tMsg)}</p></div>
    ${mi.length ? `<h3 style="margin:8px 0 4px">Most improved (same protocol)</h3>${tbl(["Athlete","Test","Improvement"], mi.map(r=>[esc(r.a.name), esc(TESTS[r.t][0]), r.imp.toFixed(1)+"%"]))}` : ""}
    ${rows.length ? tbl(["Athlete","Test","Protocol","First","Best","m/s · mph (best)","Tests","Change"], rows.map(r=>{ const v = vel(r.best); return [esc(r.a.name), esc(TESTS[r.t][0]), esc(r.proto), `${r.first.v} (${esc(r.first.d.slice(5))})`, `${r.best.v} (${esc(r.best.d.slice(5))})`, v?`${v.toFixed(2)} · ${(v*2.23694).toFixed(1)}`:"—", r.n, r.imp==null?"—":(r.imp>=0?"+":"")+r.imp.toFixed(1)+"%"]; })) : `<p class="note">${tLoad?"Loading…":"No results yet. Baselines: Jan 5 (flying 10m), reassessment Jan 26."}</p>`}
    <p class="note" style="margin:6px 0 0">Recognition counts improvement, PRs, consistency and milestones, not just the fastest times. Race PRs (100/200/400/hurdles) come from each athlete's page.</p>`);
};
})();
