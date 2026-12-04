/* BC Track Hub · Junior high program + 6–12 alignment (Nov 29, 2026).
   "Same philosophy. Same language. Different dosage."
   Pages: #jhprogram (everyone: the JH plan) and #jhcross (coaches: how winter works, incl. the 800 plan; combined HS/JH day view; JH status + levels).
   Dec 4, 2026 (Coach Witt): winter conditioning is the SAME program for 6th–12th. JH does the HS Tue/Thu sessions with fewer reps / less time.
   The crossover matrix is retired (nothing left to cross over). 800 runners (HS + JH): Tuesday = Distance workout, Thursday = Timed Thursday.
   Coach data: hub_data key "jhstatus" = {athleteId: {st, spr, str, plyo, dist, ea:[iso dates], note}}.
   Uses index.html globals. */
(function(){
"use strict";
/* ---------- calendar (tentative items are labelled as such everywhere) ---------- */
const JH = window.JH_CFG = {
  hsOnly:["2026-11-30","2026-12-06"], ea:["2026-12-07","2026-12-18"], eaDays:["2026-12-08","2026-12-10","2026-12-15","2026-12-17"],
  brk:["2026-12-21","2027-01-03"], dev1:"2027-01-05", winterEnd:"2027-02-14",
  official:null,          // JH official practice start: NOT confirmed. The plan currently mirrors the HS date (Feb 15); set this once the AD confirms.
  hsOfficial:"2027-02-15"
};
const ST = [["none","Not yet started"],["ea","7th–8th winter start (Dec 8)"],["tent","Tentative conditioning"],["vol","Active voluntary conditioning"],["off","Official practice"],["comp","Competition"],["done","Season complete"]];
const LV3 = [["1","Level 1 · Foundation"],["2","Level 2 · Development"],["3","Level 3 · Advanced"]];
const DIST = [["C","Developing"],["B","Intermediate"],["A","Advanced"]];
const BREAK_MENU = [["Play outside: sledding, shooting hoops, frisbee","as long as it's fun"],["Walk, hike or bike with family or friends","15–45 min"],["Another sport, rec league or open gym","any"],
  ["Mini circuit ×1–2: 8 squats, 6 lunges each leg, 6 push-ups, 10 glute bridges, 20 s plank","10 min"],["Easy run, for kids who like to run","10–30 min, conversational"]];

const tbl = (head, rows) => `<div class="tbl"><table>${head?`<thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead>`:""}<tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?`<b>${c}</b>`:c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = a => `<ul class="exp">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const P = (h, body, cls) => `<div class="panel${cls?" "+cls:""}"><h2>${h}</h2>${body}</div>`;
const md = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y,m-1,d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}); };

/* ---------- where is the JH program today? ---------- */
function phaseOf(ds){
  if (ds < JH.hsOnly[0]) return ["pre","Before winter conditioning"];
  if (ds <= JH.hsOnly[1]) return ["none","No JH sessions (HS only)"];
  if (ds <= JH.ea[1]) return ["ea","7th–8th graders started (Tue/Thu). 6th graders start Jan 5"];
  if (ds < JH.brk[0]) return ["none","No JH sessions"];
  if (ds <= JH.brk[1]) return ["brk","Winter break (optional activity menu only)"];
  if (ds <= JH.winterEnd) return ["dev", "Winter conditioning: every JH athlete does the HS Tue/Thu session at the JH dose"];
  return ["season", JH.official ? "Official season" : "Season (JH official start date not confirmed yet)"];
}

/* ---------- JH Program page ---------- */
let jtab = "overview";
const TABS = [["overview","Overview"],["weeks","How JH doses down"],["speed","Speed, hurdles, jumps"],["dist","Distance & mid"],["strength","Strength & plyos"],["test","Testing"],["break","Winter break menu"]];
function overview(){
  const t = iso(today), ph = phaseOf(t);
  return P("One program. One philosophy. Every grade.", `<p style="margin:0 0 6px"><b>Same philosophy. Same language. Different dosage.</b> In winter conditioning, junior high does <b>the same Tue/Thu sessions as the high school</b>: same warm-up, same drills, same workouts, same lift. JH just takes fewer reps or less time. It's only two days a week, so nobody gets overdone, and every kid learns the program one way.</p>
      <p style="margin:0">By the time a Benton Central 8th grader gets to high school, they already know how we warm up, sprint, recover, train at different intensities, lift, learn technique, compete, and support teammates.</p>
      <p class="sp-banner" style="margin:8px 0 0"><b>Today:</b> ${esc(ph[1])}</p>`)
   + P("2026–27 junior high calendar", tbl(["Dates","What happens","Expectations"], [
      ["Nov 30 – Dec 6","High school conditioning only","No JH sessions, nothing assigned. Play and stay active if you want."],
      ["Tue Dec 8 – Dec 17","<b>7th and 8th graders start</b> (Tue/Thu with the HS group)","Same sessions as HS at the JH dose: distance kids run the HS distance workout, sprinters do the HS sprint session (Timed Thursday too), everyone lifts together. 6th graders start after winter break."],
      ["Dec 21 – Jan 3","Winter break","No workouts, no reporting. Optional activity menu (tab above)."],
      ["Tue Jan 5 → Feb 11","<b>Winter conditioning, everyone</b> (Tue/Thu)","<b>6th graders start Tue Jan 5.</b> Same HS sessions at the JH dose; 6th graders and newer kids take the lowest end. 800 runners: distance Tuesday, Timed Thursday Thursday. Tentative: pending school approval and facility availability."],
      ["Feb 15 (HS date)","Official practice","The JH official start date is being confirmed separately from the HS date."],
      ["Mid-April → May 22","Competition + championships","Meets are the hard days. Athletes not continuing to championships get a positive season wrap-up."]]))
   + P("Seasons, not peaks", tbl(["Phase","When","Focus"], [["Foundation","Jan – Feb","Movement competency, aerobic development, acceleration, strength, event exploration"],["Development","Feb – Mar","Progressive speed, controlled aerobic quality, technique, event discovery"],
      ["Precompetition","Late Mar – early Apr","Race rhythm, relay exchanges, event skills, getting ready to compete"],["Competition","Apr – early May","Meets are major training. Keep speed, strength and technique without extra fatigue"],["Championship + transition","May","Individual prep for championship meets, then recovery and season reflection"]])
      + `<p class="note" style="margin:6px 0 0">JH has its own periodization. JH athletes never taper for HS indoor meets or HSR Finals.</p>`)
   + `<div class="cols">${P("How we develop athletes", ul(["Physical literacy, coordination, balance","Landing and deceleration before big jumps","Multidirectional movement and fundamental strength","Elastic, reactive qualities in small doses","Try lots of events; specialize later","Confidence, enjoyment, and wanting to run in high school"]))}
      ${P("What we borrow from HS (JH version)", tbl(["Idea","Junior high version"], [["Jack Daniels","Easy is truly easy. Learn why intensities differ. Effort and talk test instead of rigid VDOT paces."],["Tony Holler","Short, fast, fun sprints with full recovery. Timing only when ready. Stop when form drops. No conditioning finishers."],
        ["Charlie Francis (high/low)","Fast days and easy days stay separate; meets count as fast days."],["Boo Schexnayder","Landing first, then elastic, then reactive. Count every jump."],["Ralph Mann / Ken Clark","Simple posture and arm cues, one at a time."],["JB Morin","Push the ground back. Resisted work only for coach-approved athletes."],["Lloyd & Oliver","Long-term development over short-term results."],["Clyde Hart","400/800 runners build speed reserve and rhythm, not lactate."]]))}</div>`
   + P("Voluntary means voluntary", ul(["No required attendance and no penalties for missing","No required workout reporting","No selection advantage for attending, and no automatic advancement from attendance"]));
}
function weeks(){
  return P("Same session, JH dose", `<p style="margin:0 0 6px">JH runs the high school's Tue/Thu session as written. The only thing that changes is how much. Coaches cut reps or time on the spot; nobody needs a separate JH plan to follow.</p>`
    + tbl(["If the HS session says…","JH does…"], [["A rep range (3–4 × 30m)","The low end (3 × 30m). 6th graders and newer kids: one fewer rep."],["A set number of reps (4 × 20m)","One fewer rep (3 × 20m)."],["Minutes (25–35 min Easy)","About two-thirds of the time (15–25 min). 6th graders and newer runners: about half."],
      ["Distance intervals (5 × 1000m)","Fewer reps or shorter reps (3 × 1000m or 4 × 600m), same effort, same recovery."],["Timed Thursday (3 × 10m flies)","The same 3 flies. Speed work is short with full rest: no cut needed."],["X-Factor / plyos","Low end of the reps, low box, stop at the first sloppy rep."],["The team lift","The same exercises: lighter, technique first, never to failure."]]))
   + P("Rules that don't change", ul(["Full rest between speed reps: the rest is the workout","Stop a rep early before form breaks or anything hurts","Easy means conversational, for every grade","Late joiners take the low end until they've had a few sessions"]))
   + P("Indoors", ul(["JH accelerations indoors: about 5–15m","Needs traction, a clear lane, stopping room, direct supervision and no hallway traffic","No maximal flying sprints in hallways","No safe sprint space? Coordination, posture drills, low-level plyos or strength instead"]));
}
function speed(){
  return `<div class="cols">${P("Acceleration levels", tbl(["Level","Work"], [["Level 1","Wall marches, wall drives, standing + falling starts, fun reaction starts, 5–15m accelerations"],["Level 2","Wall switches, three-point starts, 10–25m accelerations, introductory timed 10m when ready"],["Level 3","Block setup + introductory block starts, 15–30m accelerations, more timed efforts when appropriate"]]) + `<p class="note" style="margin:6px 0 0">Athletes move up on demonstrated competency, not grade.</p>`)}
      ${P("Max-velocity levels", tbl(["Level","Work"], [["Level 1","Progressive build-ups, relaxed strides, low dribbles, wicket marches"],["Level 2","Low wicket runs (individual spacing), 30–40m build-ups, introductory flying 10m with run-in and slowing room"],["Level 3","Higher-quality flying 10m, more advanced wicket rhythm, speed assessment"]]) + `<p class="note" style="margin:6px 0 0">Full recovery between quality efforts; take longer than 1–2 min whenever quality needs it.</p>`)}</div>`
   + `<div class="cols">${P("Hurdles", `<ol class="exp"><li>Hurdle mobility</li><li>Walking lead- and trail-leg drills</li><li>Low single-hurdle clearance</li><li>Controlled approach rhythm</li><li>Two-hurdle rhythm</li><li>Multiple-hurdle rhythm</li><li>Race spacing and height when appropriate</li></ol><p class="note" style="margin:6px 0 0">Reduced heights and individual spacing. No forced three-step. Never HS heights/spacing by default. HS hurdlers can demo and mentor.</p>`)}
      ${P("Long jump + high jump", tbl(["Long jump","High jump"], [["Landing competency","Curve-running mechanics"],["Standing long jump","Takeoff-leg identification"],["Skipping for distance","Scissor jumps"],["Takeoff-leg identification","Controlled short-approach takeoffs"],["Short-approach pop-ups","Low-bungee progression"],["Penultimate rhythm → approach consistency → longer approaches","Back-over instruction only with a proper pit and qualified supervision"]]) + `<p class="note" style="margin:6px 0 0">No high jump drills without a landing pit. Few full-approach jumps early on.</p>`)}</div>`
   + `<div class="cols">${P("Relays (one BC system)", ul(["Baton security, receiver positioning, hand assignments by relay","Push-pass fundamentals and the same calls as HS","Acceleration into the exchange, exchange-zone and lane awareness","Stationary → walking → jogging → controlled moving exchanges"]))}
      ${P("Throws and pole vault", `<p style="margin:0 0 6px"><b>Throws:</b> our throwing coaches lead event programming. Shared framework: general strength, rotational coordination, balance, footwork, power position, standing throws, then progressive technique. Age-appropriate implements; confirm JH competition specs.</p><p style="margin:0"><b>Pole vault:</b> not a JH program event (a few 8th-grade interest days only, with qualified supervision and proper equipment). Pole vault is left out of JH workout groups. Confirm JH competition rules.</p>`)}</div>`;
}
function dist(){
  return P("Three distance groups", tbl(["Group","Who","Easy session","Optional longer run"], [["Developing [C]","New runners, limited history, other-sport athletes, run/walk welcome","10–15 min or run/walk","15–20 min"],["Intermediate [B]","Basic running foundation; handles consistent easy running","15–25 min","20–30 min"],["Advanced [A]","Experienced, consistently trained, recovers well. Never by race time or age.","20–30 min","30–40 min"]])
      + `<p class="note" style="margin:6px 0 0">Starting guidelines, not mileage targets. Experienced runners can keep their established volume with a coach's OK. Longer runs (45–60 min) are earned through history, consistency and recovery, never by the calendar.</p>`)
   + `<div class="cols">${P("Winter emphasis", ul(["Aerobic foundation and running economy","Coordination and short relaxed strides","Basic strength and general athleticism","No unnecessary intensity"]))}
      ${P("Controlled aerobic intervals (when ready)", tbl(["Group","Example"], [["Developing","2 × 3 min Steady"],["Intermediate","3 × 3 min controlled aerobic"],["Advanced","3–4 × 3 min controlled aerobic"]]) + `<p class="note" style="margin:6px 0 0">90 sec easy jog between. Controlled, never racing teammates. In winter, JH runs the HS workout at the JH dose: fewer or shorter reps, same effort, with the same warm-up, drills, start spot, cool-down and lift.</p>`)}</div>`
   + P("Mid-distance (400/800)", ul(["<b>Winter: 800 runners do the Distance workout on Tuesday and Timed Thursday with the sprinters on Thursday</b> (HS and JH)","Both systems: aerobic foundation + speed reserve, relaxed mechanics, rhythm, economy","Non-meet week: one controlled aerobic/rhythm session, one speed or event session, easy days between, 1–2 strength exposures","<b>One primary workout a day.</b> 400/800 athletes never do the full sprint session plus the full mid-distance session","Sprint work (short accelerations, wickets, build-ups, low-volume flies, basic plyos) replaces part of the workout, never adds to it","Early: relaxed 100–150s · Mid: controlled 150–200s, intro 800 rhythm · Late: limited 200–300s, occasional broken-race work for prepared athletes only"]))
   + P("Signature BC workouts: HS name, JH version", tbl(["Workout","High school","Junior high"], [["BC Flyers","Flying 20s off a build-up","Accelerations + 2–3 flying 20s (Level 2+), full walk-back recovery"],["BC Track Accelerations","Near-max by 30m, 40m reps","4–6 × 30–40m progressive by group"],
      ["BC Ladder","7-Minute Ladder: 4:00 of surges + six 30-sec floats = 7:00 elapsed","[A] same 7-Minute Ladder · [B]/[C] 5-Minute Ladder: 2:15 of surges + four 40-sec floats ≈ 5:00. Name = total elapsed time."],["BC 1000s","Threshold 1000s","1000s, 800s, 600s or time-based reps; Steady effort for less experienced runners; individualized recovery"],
      ["BC Michigan","1600-1200-800-400 descending","Steady → controlled race rhythm → relaxed fast; Developing runners always do the simplified version"],["BC Broken 800","Race-specific","Experienced, ready runners only (coach OK); everyone else a shorter rhythm session"],["BC Mystery Workout","Draw a card","Same idea, JH volume"]])
      + `<p class="note" style="margin:6px 0 0">2026–27: JH Ladder moved to Mar 2 and JH Michigan to Mar 16 so they line up with the HS Ladder and Michigan days; JH 1000s moved to Mar 30, the HS 1000s day.</p>`);
}
function strength(){
  const lift = c => typeof liftHTML==="function" ? liftHTML(c).replace('<details class="lift">','<details class="lift" open>') : "";
  return P("Strength rules", ul(["Technique before load; no max tests; never to failure; several reps in reserve","Load goes up only after consistent movement competency","Less strength in busy meet weeks; avoid big soreness","Other sports and strength programs count toward the total","Shared weight room = same movement stations, separate prescriptions"]))
   + `<div class="cols">${["JA","JB","JL"].map(c=>`<div class="panel">${lift(c)}</div>`).join("")}</div>`
   + P("Plyometric pathway", tbl(["Phase","Work","Typical dose"], [["1 · Landing competency","Snap-downs, squat jump + stick, low forward hop + stick, single-leg balance","2 × 3–4 each; balance 2 × 15–20 sec"],["2 · Elastic foundations","Bilateral pogos, forward + lateral line hops, skipping for rhythm","2 × 6–10"],
      ["3 · Reactive development","Low hurdle hops, low-volume single-leg pogos, skipping for distance, broad jumps","2 × 3–5"],["4 · Event-specific","Low-volume bounding (prepared athletes), LJ/HJ takeoff drills, sprint elastic drills","by event"]])
      + `<p class="note" style="margin:6px 0 0">About 15–30 low-level contacts to start, adjusted for readiness. High-intensity contacts are tracked separately. Jumps in event practice count: no full plyo circuit on top of a big jump session. Quality over quantity.</p>`);
}
function test(){
  return P("Testing: personal improvement, not comparison", ul(["No formal testing in the first two weeks","Optional baselines the week of Jan 25: timed 10m (ready Level 2+), standing broad jump, single-leg balance, movement competency","Later: flying 10m for prepared athletes, approach consistency, relay exchange competency; reassessment later in the season","Compare sprint times only with the same timing method and conditions; indoor and outdoor kept separate","The Hub shows personal bests, improvement from baseline, skill milestones and coach feedback, never rankings against older athletes"]));
}
function brk(){
  return P("Winter break · optional activity menu", `<p style="margin:0 0 6px">Dec 21 – Jan 3. Nothing assigned, nothing reported, no schedule to keep. If you want to move, pick anything:</p>`
    + tbl(null, BREAK_MENU) + `<p class="note" style="margin:6px 0 0">Rest is fine too. Practice starts back Tue Jan 5 (6th graders start then too, tentative).</p>`);
}
views.jhprogram = function(){
  const body = {overview, weeks, speed, dist, strength, test, break:brk}[jtab]();
  return `${back}<div class="stack"><div class="bar"><div><div class="eyebrow">Junior high · grades 6–8 · 2026–27</div><h1>JH Program</h1>
      <p class="lede" style="margin:6px 0 0">Athletic, confident, technically sound junior high athletes who can't wait to run in high school.</p></div></div>
    <div class="seg" role="group" aria-label="Section">${TABS.map(([k,l])=>`<button type="button" aria-pressed="${jtab===k}" onclick="JHP.tab('${k}')">${l}</button>`).join("")}</div>
    ${body}
    <p class="note">Daily JH workouts: <a href="#workouts">Workouts</a> (distance &amp; mid) and <a href="#sprints" onclick="try{SP.setLv('JH')}catch(e){}">Sprints, Hurdles &amp; Jumps → Junior High</a>.</p></div>`;
};

/* ---------- Coaches: HS + JH practice ---------- */
let cx = {d:"", tab:"plan", msg:"", draft:null}, JST = {}, jstLoaded = false;
async function loadJst(){ if (jstLoaded || typeof SB==="undefined" || !SB) return; jstLoaded = true;
  try { const {data} = await SB.from("hub_data").select("value,updated_at").eq("key","jhstatus"); if (data && data[0]) { JST = data[0].value || {}; STAMP["jhstatus"] = data[0].updated_at; } } catch(e){} render(); }
function dayOf(ds){ for (const w of (typeof WORKOUTS!=="undefined" ? WORKOUTS : [])) for (const d of (w.days||[])) { if (iso(dayDate(w, d.day))===ds) return d; } return null; }
const gfx = (d, k) => (d && d.gfocus && d.gfocus[k]) || "";
function linesFor(d, lv, g){ return d ? forLv(((d.groups||{})[g]||[]), lv).map(i=>i.t) : []; }
function comboLines(d, lv){ const c = d && (d.combos||[]).find(c => (c.groups||[]).includes("Sprints")); return c ? c.items.filter(i => !i.lv || i.lv===lv).map(i=>i.t) : []; }
function planView(){
  // Dec 4 (Coach Witt): call the HS 800 group "Hybrid (HS 800 runners)" on this page; throwers = weight room conditioning both days.
  const HY = "Hybrid (HS 800 runners)";
  const wk = [["Tue","Run","<b>Run</b> (distance)","Starts + X-Factor","Weight room"],
    ["Thu","Run","<b>Timed Thursday</b>","Timed Thursday + lift","Weight room"],
    ["Home","Optional","Optional","Optional","Optional"]];
  return P(`${HY}: distance Tuesday, sprint Thursday`, `<p style="margin:0 0 6px"><b>Every Hybrid runner (our HS 800 runners, plus the JH 800 kids) runs the Distance workout on Tuesday and our Timed Thursday sprint workout on Thursday.</b></p>
      ${ul(["The 800 is a speed event too. One max-velocity day a week builds the speed reserve that makes 800 pace feel easier.","Timed Thursday is short and fully recovered (3 flies), so it costs almost nothing aerobically. The distance work stays on Tuesday and the home days.",
        "Hybrid runners are on the Timed Thursday board with the sprinters: same gates, same rankings, PRs and MPH posted.","On Thursday practice sheets they're listed with the sprinters (flies first, then the team lift)."])}`)
   + P("Throwers: weight room conditioning, both days", `<p style="margin:0">Throwers do <b>weight room conditioning on Tuesday and Thursday</b>. Same team lift as the sprinters, plus their throws-only extras (see the Throws page).</p>`)
   + P("One winter program, 6th–12th grade", `<p style="margin:0 0 6px">JH does the <b>same Tue/Thu sessions as the high school</b>: same warm-up, same drills, same workouts, same lift. The only difference is the dose: fewer reps or less time (details: <a href="#jhprogram" onclick="JHP.tab('weeks')">JH Program → How JH doses down</a>). It's two days a week, so the JH kids aren't overdone, and it keeps everything easy to follow.</p>`
      + tbl(["Day","Distance","Hybrid","Sprints","Throws"], wk) + `<p class="note" style="margin:6px 0 0">Hybrid = HS 800 runners (JH 800 kids do the same). Junior high: every column is the same, at the JH dose. JH home days stay lighter and optional.</p>`)
   + P("What still stays separate", ul(["6th graders start Tue Jan 5 (7th–8th started Dec 8)","JH hurdles: lower heights and shorter spacing","No pole vault or triple jump in JH","JH home days (Mon/Wed/Fri/Sat) are lighter and always optional"]));
}
function dayView(){
  const ds = cx.d || iso(today), d = dayOf(ds), ph = phaseOf(ds);
  const sH = d && d.sess && d.sess.HS, sJ = d && d.sess && d.sess.JH;
  const col = (title, lv, sess) => `<div class="panel"><h3 style="margin:0 0 4px">${title}</h3>${sess ? `<p class="note" style="margin:0 0 6px">${esc((SESS_K[sess.kind]||[sess.kind])[0])}${sess.cls ? " · "+esc(sess.cls) : ""}${sess.wk ? " · "+esc(sess.wk) : ""}</p>` : `<p class="note" style="margin:0 0 6px">No session posted.</p>`}
      <dl class="ab-dl"><dt>Distance</dt><dd>${esc(gfx(d, (lv==="JH"?"JH ":"")+"Distance") || "—")}</dd><dt>Hybrid (HS 800 runners)</dt><dd>${esc(gfx(d, (lv==="JH"?"JH ":"")+"Mid Distance") || "—")}</dd><dt>Sprints/jumps</dt><dd>${esc(gfx(d, (lv==="JH"?"JH ":"")+"Sprints") || (ds < "2027-03-01" ? `See the Sprints page (${lv} winter plan)` : "—"))}</dd></dl>
      <details><summary>Distance lines (${linesFor(d, lv, "Distance").length})</summary>${ul(linesFor(d, lv, "Distance").map(esc))}</details>
      <details><summary>Hybrid (HS 800 runner) lines (${linesFor(d, lv, "Mid Distance").length})</summary>${ul(linesFor(d, lv, "Mid Distance").map(esc))}</details>
      ${comboLines(d, lv).length ? `<details><summary>Sprint/jump lines (${comboLines(d, lv).length})</summary>${ul(comboLines(d, lv).map(esc))}</details>` : ""}</div>`;
  return `<div class="panel ed"><div class="ed-row" style="gap:8px;flex-wrap:wrap"><label>Date <input type="date" value="${ds}" onchange="JHP.day(this.value)"></label>
      <button type="button" class="btn sm" onclick="JHP.step(-1)">← Day</button><button type="button" class="btn sm" onclick="JHP.step(1)">Day →</button><span class="tchip">JH: ${esc(ph[1])}</span></div></div>
    <div class="cols">${col("High school", "HS", sH)}${col("Junior high", "JH", sJ)}</div>
    <p class="note">Winter Tue/Thu: JH lines are the HS lines at the JH dose. JH indoor versions of sprint work are on the Sprints page (Junior High, Indoor).</p>`;
}
function statusView(){
  const D = cx.draft || (cx.draft = JSON.parse(JSON.stringify(JST)));
  const A = ATHLETES.filter(a => a.level==="JH").sort((a,b) => (b.grade||0)-(a.grade||0) || a.name.localeCompare(b.name));
  const sel = (id, k, opts, blank) => `<select aria-label="${k}" onchange="JHP.set('${id}','${k}',this.value)">${blank?`<option value="">—</option>`:""}${opts.map(([v,l])=>`<option value="${v}" ${((D[id]||{})[k]||"")===v?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
  const eaBox = (a, ds) => a.grade>=7 ? `<label class="tchip" style="cursor:pointer"><input type="checkbox" ${((D[a.id]||{}).ea||[]).includes(ds)?"checked":""} onchange="JHP.ea('${a.id}','${ds}',this.checked)"> ${ds.slice(5)}</label>` : "";
  return P("JH participation status + readiness levels", `<p style="margin:0 0 6px">Levels are independent of grade and of each other: an athlete can be an Advanced runner and still need Level 1 strength or plyos. 7th–8th graders start Dec 8; 6th graders start Jan 5.</p>
      <div class="ed-row" style="gap:8px"><button type="button" class="btn sm primary" onclick="JHP.save()" ${canPost?"":"disabled"}>Save</button><span class="ed-msg" role="status">${esc(cx.msg)}</span></div>`)
   + `<div class="tbl"><table><thead><tr><th>Athlete</th><th>Gr</th><th>Status</th><th>Sprint/hurdle/jump</th><th>Strength</th><th>Plyos</th><th>Distance group</th><th>December sessions</th></tr></thead><tbody>${A.map(a=>`<tr><td><b>${esc(a.name)}</b></td><td>${a.grade||""}</td>
      <td>${sel(a.id,"st",ST,false)}</td><td>${sel(a.id,"spr",LV3,true)}</td><td>${sel(a.id,"str",LV3,true)}</td><td>${sel(a.id,"plyo",LV3,true)}</td><td>${sel(a.id,"dist",DIST,true)}</td><td>${JH.eaDays.map(ds=>eaBox(a,ds)).join(" ")||'<span class="muted">6th grade: not this window</span>'}</td></tr>`).join("")}</tbody></table></div>`;
}
views.jhcross = function(){
  if (!canPost) return views.coaches();
  loadJst();
  if (!["plan","day","status"].includes(cx.tab)) cx.tab = "plan";
  const tabs = [["plan","How winter works"],["day","Combined day"],["status","JH status + levels"]];
  return `${back}<div class="stack"><div class="bar"><div><div class="eyebrow">Coaches · HS + JH</div><h1>HS + JH Practice</h1>
      <p class="lede" style="margin:6px 0 0">One program for 6th–12th grade. JH does the HS sessions with fewer reps; Hybrid (HS 800 runners) do distance Tuesday and Timed Thursday on Thursday; throwers are in the weight room both days.</p></div></div>
    <div class="seg" role="group" aria-label="Section">${tabs.map(([k,l])=>`<button type="button" aria-pressed="${cx.tab===k}" onclick="JHP.tab2('${k}')">${l}</button>`).join("")}</div>
    ${cx.tab==="status" ? statusView() : cx.tab==="day" ? dayView() : planView()}</div>`;
};
window.JHP = {
  tab(k){ jtab = k; render(); }, tab2(k){ cx.tab = k; render(); }, day(ds){ cx.d = ds; render(); },
  step(n){ const d = parseD(cx.d || iso(today)); d.setDate(d.getDate()+n); cx.d = iso(d); render(); },
  set(id, k, v){ const D = cx.draft; D[id] = Object.assign({st:"none"}, D[id], {[k]: v}); if (!v && k!=="st") delete D[id][k]; },
  ea(id, ds, on){ const D = cx.draft; const r = D[id] = Object.assign({st:"none", ea:[]}, D[id]); r.ea = (r.ea||[]).filter(x => x!==ds).concat(on ? [ds] : []); if (on && r.st==="none") r.st = "ea"; render(); },
  async save(){ try { await saveKey("jhstatus", cx.draft); JST = JSON.parse(JSON.stringify(cx.draft)); cx.msg = "Saved."; } catch(e){ cx.msg = saveErr(e); cx.draft = null; } render(); }
};
})();
