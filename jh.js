/* BC Track Hub · Junior high program + 6–12 alignment (Nov 29, 2026).
   "Same philosophy. Same language. Different dosage."
   Pages: #jhprogram (everyone: the JH plan) and #jhcross (coaches: combined HS/JH day view, crossover matrix, JH status + levels).
   Coach data: hub_data key "jhstatus" = {athleteId: {st, spr, str, plyo, dist, ea:[iso dates], note}}.
   Crossover matrix: plans/jh_align/crossover.json (built by plans/jh_align/gen_cross.py from the posted plan). Uses index.html globals. */
(function(){
"use strict";
/* ---------- calendar (tentative items are labelled as such everywhere) ---------- */
const JH = window.JH_CFG = {
  hsOnly:["2026-11-30","2026-12-06"], ea:["2026-12-07","2026-12-18"], eaDays:["2026-12-08","2026-12-10","2026-12-15","2026-12-17"],
  brk:["2026-12-21","2027-01-03"], dev1:"2027-01-05", winterEnd:"2027-02-14",
  official:null,          // JH official practice start: NOT confirmed. The plan currently mirrors the HS date (Feb 15); set this once the AD confirms.
  hsOfficial:"2027-02-15"
};
const ST = [["none","Not yet started"],["ea","Conditional early access"],["tent","Tentative conditioning"],["vol","Active voluntary conditioning"],["off","Official practice"],["comp","Competition"],["done","Season complete"]];
const LV3 = [["1","Level 1 · Foundation"],["2","Level 2 · Development"],["3","Level 3 · Advanced"]];
const DIST = [["C","Developing"],["B","Intermediate"],["A","Advanced"]];
const DESIG = {hs:"HS only", jh:"JH only", warm:"Shared warm-up", tech:"Shared technical station", str:"Shared strength station", ev:"Shared event development", mentor:"Mentorship opportunity", cond:"Conditional crossover"};
const DEV = [
  [1,"Jan 4","Movement foundations, onboarding + introductory acceleration","Tue: warm-up games, A-march/ankling, 3–4 × 10m relaxed starts, Strength A, event exploration · Thu: landing (Phase 1), short starts, Strength A","No testing, no max sprints"],
  [2,"Jan 11","Acceleration mechanics, landing competency + strength foundations","Wall marches → drives, falling + standing starts, reaction starts · landing Phase 1 · Strength A","Level 1 acceleration"],
  [3,"Jan 18","Acceleration progression, coordination + upright running","Three-point starts (Level 2+), build-ups, wicket marches, dribbles · Phase 2 pogos + line hops","Upright running starts"],
  [4,"Jan 25","Introductory speed development + optional baseline assessments","Optional timed 10m (ready Level 2+), optional standing broad jump, movement check · Strength B","First optional tests"],
  [5,"Feb 1","Reactive athleticism, event exploration + speed progression","Low wickets + intro flying 10m (Level 2+, outdoors) · Phase 3 for ready athletes · event exploration","Speed progression"],
  [6,"Feb 8","Consolidation, technical competency + preparation","Three-point starts, block setup (Level 3), relaxed fast runs · relay basics · first controlled 3-min intervals for ready distance runners","No speed endurance"]];
const BREAK_MENU = [["Play outside: sledding, tag, shooting hoops, frisbee","as long as it's fun"],["Walk, hike or bike with family or friends","15–45 min"],["Another sport, rec league or open gym","any"],
  ["Mini circuit ×1–2: 8 squats, 6 lunges each leg, 6 push-ups, 10 glute bridges, 20 s plank","10 min"],["Easy run, for kids who like to run","10–30 min, conversational"]];

const tbl = (head, rows) => `<div class="tbl"><table>${head?`<thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead>`:""}<tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?`<b>${c}</b>`:c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = a => `<ul class="exp">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const P = (h, body, cls) => `<div class="panel${cls?" "+cls:""}"><h2>${h}</h2>${body}</div>`;
const md = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y,m-1,d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}); };

/* ---------- where is the JH program today? ---------- */
function phaseOf(ds){
  if (ds < JH.hsOnly[0]) return ["pre","Before winter conditioning"];
  if (ds <= JH.hsOnly[1]) return ["none","No JH sessions (HS only)"];
  if (ds <= JH.ea[1]) return ["ea","Conditional early access (7th–8th, coach approval, Tue/Thu)"];
  if (ds < JH.brk[0]) return ["none","No JH sessions"];
  if (ds <= JH.brk[1]) return ["brk","Winter break (optional activity menu only)"];
  if (ds <= JH.winterEnd) { const n = Math.min(6, Math.floor((new Date(ds) - new Date("2027-01-04")) / 6048e5) + 1); return ["dev", `JH Development Week ${n}`]; }
  return ["season", JH.official ? "Official season" : "Season (JH official start date not confirmed yet)"];
}

/* ---------- JH Program page ---------- */
let jtab = "overview";
const TABS = [["overview","Overview"],["weeks","Development weeks"],["speed","Speed, hurdles, jumps"],["dist","Distance & mid"],["strength","Strength & plyos"],["test","Testing"],["break","Winter break menu"]];
function overview(){
  const t = iso(today), ph = phaseOf(t);
  return P("One program. One philosophy. Six grades.", `<p style="margin:0 0 6px"><b>Same philosophy. Same language. Different dosage.</b> Junior high uses the high school's warm-up, drill names, workout names, lifts and exercise library, with its own progression, training dose and competition calendar. JH never just does the HS workout with fewer reps.</p>
      <p style="margin:0">By the time a Benton Central 8th grader gets to high school, they already know how we warm up, sprint, recover, train at different intensities, lift, learn technique, compete, and support teammates.</p>
      <p class="sp-banner" style="margin:8px 0 0"><b>Today:</b> ${esc(ph[1])}</p>`)
   + P("2026–27 junior high calendar", tbl(["Dates","What happens","Expectations"], [
      ["Nov 30 – Dec 6","High school conditioning only","No JH sessions, nothing assigned. Play and stay active if you want."],
      ["Dec 8 – Dec 17","<b>Conditional early access</b> (Tue/Thu only)","7th and 8th graders with coach approval, if space, staffing and supervision allow. Voluntary. Not the start of JH conditioning. No 6th graders. No home workouts or reporting."],
      ["Dec 21 – Jan 3","Winter break","No workouts, no reporting. Optional activity menu (tab above)."],
      ["Tue Jan 5 → Feb 11","<b>JH Development Weeks 1–6</b> (Tue/Thu, 45–65 min)","Tentative: pending school approval and facility availability. Voluntary. Everyone starts at Week 1, including early-access athletes."],
      ["Feb 15 (HS date)","Official practice","The JH official start date is being confirmed separately from the HS date."],
      ["Mid-April → May 22","Competition + championships","Meets are the hard days. Athletes not continuing to championships get a positive season wrap-up."]]))
   + P("Seasons, not peaks", tbl(["Phase","When","Focus"], [["Foundation","Jan – Feb","Movement competency, aerobic development, acceleration, strength, event exploration"],["Development","Feb – Mar","Progressive speed, controlled aerobic quality, technique, event discovery"],
      ["Precompetition","Late Mar – early Apr","Race rhythm, relay exchanges, event skills, getting ready to compete"],["Competition","Apr – early May","Meets are major training. Keep speed, strength and technique without extra fatigue"],["Championship + transition","May","Individual prep for championship meets, then recovery and season reflection"]])
      + `<p class="note" style="margin:6px 0 0">JH has its own periodization. JH athletes never taper for HS indoor meets or HSR Finals.</p>`)
   + `<div class="cols">${P("How we develop athletes", ul(["Physical literacy, coordination, balance","Landing and deceleration before big jumps","Multidirectional movement and fundamental strength","Elastic, reactive qualities in small doses","Try lots of events; specialize later","Confidence, enjoyment, and wanting to run in high school"]))}
      ${P("What we borrow from HS (JH version)", tbl(["Idea","Junior high version"], [["Jack Daniels","Easy is truly easy. Learn why intensities differ. Effort and talk test instead of rigid VDOT paces."],["Tony Holler","Short, fast, fun sprints with full recovery. Timing only when ready. Stop when form drops. No conditioning finishers."],
        ["Charlie Francis (high/low)","Fast days and easy days stay separate; meets count as fast days."],["Boo Schexnayder","Landing first, then elastic, then reactive. Count every jump."],["Ralph Mann / Ken Clark","Simple posture and arm cues, one at a time."],["JB Morin","Push the ground back. Resisted work only for coach-approved athletes."],["Lloyd & Oliver","Long-term development over short-term results."],["Clyde Hart","400/800 runners build speed reserve and rhythm, not lactate."]]))}</div>`
   + P("Voluntary means voluntary", ul(["No required attendance and no penalties for missing","No required workout reporting","No selection advantage for attending, and no automatic advancement from attendance","Early-access spots are decided by safe space and supervision, never by who's fastest"]));
}
function weeks(){
  return P("JH Development Weeks", `<p style="margin:0 0 6px">Themes, not rigid requirements. Late joiners start at Week 1 work, not the current week's hardest exercise. Missed December training is never squeezed into January.</p>`
    + tbl(["Week","Starts","Theme","Key work","Notes"], DEV.map(r=>[`Week ${r[0]}`,r[1],r[2],r[3],r[4]])))
   + P("A typical integrated winter session (example, not mandatory)", tbl(["Time","Block","HS","JH"], [["3:30–3:45","Shared warm-up","Together","Together"],["3:45–4:05","Technical development","Prescribed progression","Foundational variation of the same skill"],
      ["4:05–4:30","Primary block","Programmed workout","Age-appropriate workout; groups split by event and readiness"],["4:30–4:45","Strength / athletic development","Same stations","Separate loads, reps and complexity"],["4:45–4:50","JH cool-down + dismissal","Continues training","Done (about 45–65 min active)"]]))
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
      ${P("Controlled aerobic intervals (when ready)", tbl(["Group","Example"], [["Developing","2 × 3 min Steady"],["Intermediate","3 × 3 min controlled aerobic"],["Advanced","3–4 × 3 min controlled aerobic"]]) + `<p class="note" style="margin:6px 0 0">90 sec easy jog between. Controlled, never racing teammates. When HS does threshold, JH can run shorter controlled efforts in the same window: shared warm-up, drills, explanation, start spot, cool-down and strength. Never HS pace or volume.</p>`)}</div>`
   + P("Mid-distance (400/800)", ul(["Both systems: aerobic foundation + speed reserve, relaxed mechanics, rhythm, economy","Non-meet week: one controlled aerobic/rhythm session, one speed or event session, easy days between, 1–2 strength exposures","<b>One primary workout a day.</b> 400/800 athletes never do the full sprint session plus the full mid-distance session","Sprint work (short accelerations, wickets, build-ups, low-volume flies, basic plyos) replaces part of the workout, never adds to it","Early: relaxed 100–150s · Mid: controlled 150–200s, intro 800 rhythm · Late: limited 200–300s, occasional broken-race work for prepared athletes only"]))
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
    + tbl(null, BREAK_MENU) + `<p class="note" style="margin:6px 0 0">Rest is fine too. JH Development Week 1 starts Tue Jan 5 (tentative), and everyone starts at the beginning.</p>`);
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
let CROSS = null, cx = {d:"", tab:"day", msg:"", draft:null, q:""}, JST = {}, jstLoaded = false;
async function loadCross(){ if (CROSS) return; CROSS = []; try { const r = await fetch("plans/jh_align/crossover.json?v=11-29j"); CROSS = await r.json(); } catch(e){ CROSS = []; } render(); }
async function loadJst(){ if (jstLoaded || typeof SB==="undefined" || !SB) return; jstLoaded = true;
  try { const {data} = await SB.from("hub_data").select("value,updated_at").eq("key","jhstatus"); if (data && data[0]) { JST = data[0].value || {}; STAMP["jhstatus"] = data[0].updated_at; } } catch(e){} render(); }
function dayOf(ds){ for (const w of (typeof WORKOUTS!=="undefined" ? WORKOUTS : [])) for (const d of (w.days||[])) { if (iso(dayDate(w, d.day))===ds) return d; } return null; }
const gfx = (d, k) => (d && d.gfocus && d.gfocus[k]) || "";
function linesFor(d, lv, g){ return d ? ((d.groups||{})[g]||[]).filter(i => i.lv===lv).map(i=>i.t) : []; }
function comboLines(d, lv){ const c = d && (d.combos||[]).find(c => (c.groups||[]).includes("Sprints")); return c ? c.items.filter(i => i.lv===lv).map(i=>i.t) : []; }
function desigOf(r){ const out = [];
  if (!r) return out;
  if (/^Yes/.test(r.warm)) out.push("warm"); if (r.tech && !/^Separate|^—|^JH does NOT/.test(r.tech)) out.push(/event/i.test(r.tech) ? "ev" : "tech");
  if (/^Shared/.test(r.str)) out.push("str"); if (r.mentor) out.push("mentor"); if (/conditional/i.test(r.x)) out.push("cond"); if (r.x==="None") out.push(/No JH/.test(r.jh) ? "hs" : "jh");
  return out; }
function dayView(){
  const ds = cx.d || iso(today), d = dayOf(ds), r = (CROSS||[]).find(x => x.date===ds), ph = phaseOf(ds);
  const sH = d && d.sess && d.sess.HS, sJ = d && d.sess && d.sess.JH;
  const col = (title, lv, sess) => `<div class="panel"><h3 style="margin:0 0 4px">${title}</h3>${sess ? `<p class="note" style="margin:0 0 6px">${esc((SESS_K[sess.kind]||[sess.kind])[0])}${sess.cls ? " · "+esc(sess.cls) : ""}${sess.wk ? " · "+esc(sess.wk) : ""}</p>` : `<p class="note" style="margin:0 0 6px">No session posted.</p>`}
      <dl class="ab-dl"><dt>Distance</dt><dd>${esc(gfx(d, (lv==="JH"?"JH ":"")+"Distance") || "—")}</dd><dt>Mid</dt><dd>${esc(gfx(d, (lv==="JH"?"JH ":"")+"Mid Distance") || "—")}</dd><dt>Sprints/jumps</dt><dd>${esc(gfx(d, (lv==="JH"?"JH ":"")+"Sprints") || (lv==="JH" && ds < "2027-03-01" ? "See the Sprints page (JH winter plan)" : lv==="HS" && ds < "2027-03-01" ? "See the Sprints page (HS winter plan)" : "—"))}</dd></dl>
      <details><summary>Distance lines (${linesFor(d, lv, "Distance").length})</summary>${ul(linesFor(d, lv, "Distance").map(esc))}</details>
      ${comboLines(d, lv).length ? `<details><summary>Sprint/jump lines (${comboLines(d, lv).length})</summary>${ul(comboLines(d, lv).map(esc))}</details>` : ""}</div>`;
  return `<div class="panel ed"><div class="ed-row" style="gap:8px;flex-wrap:wrap"><label>Date <input type="date" value="${ds}" onchange="JHP.day(this.value)"></label>
      <button type="button" class="btn sm" onclick="JHP.step(-1)">← Day</button><button type="button" class="btn sm" onclick="JHP.step(1)">Day →</button><span class="tchip">JH: ${esc(ph[1])}</span></div></div>
    ${r ? P(`Crossover · ${esc(r.x)}`, `<p style="margin:0 0 6px">${desigOf(r).map(k=>`<span class="tchip">${esc(DESIG[k])}</span>`).join("")}</p>` + tbl(null, [["HS emphasis", esc(r.hs) + (r.hsS ? `<br><span class="muted">Sprints: ${esc(r.hsS)}</span>` : "")],["JH emphasis", esc(r.jh)],["Shared warm-up", esc(r.warm)],["Shared technical station", esc(r.tech)],["Shared strength station", esc(r.str)],["Equipment", esc(r.equip)],["Facility", esc(r.fac)],["Coaching / supervision", esc(r.coach)],["Mentorship", esc(r.mentor||"—")],["Note", esc(r.note||"—")]])) : P("Crossover", `<p style="margin:0">No HS/JH overlap planned for this date${ds < JH.dev1 && !JH.eaDays.includes(ds) ? " (JH isn't practicing)" : ""}.</p>`)}
    <div class="cols">${col("High school", "HS", sH)}${col("Junior high", "JH", sJ)}</div>
    <p class="note">JH modifications and indoor versions are in each JH line and on the Sprints page (Junior High, Indoor). The JH objective wins over scheduling convenience: never move a JH recovery day or add intensity to create crossover.</p>`;
}
function matrixView(){
  const rows = (CROSS||[]).filter(r => !cx.q || (r.x + r.hs + r.jh + r.tech).toLowerCase().includes(cx.q.toLowerCase()));
  return `<div class="panel ed"><div class="ed-row"><input type="search" placeholder="Filter (e.g. Partial, timing, relay)" value="${esc(cx.q)}" oninput="cx_q(this.value)"></div></div>
    <div class="tbl"><table><thead><tr><th>Date</th><th>Crossover</th><th>HS</th><th>JH</th><th>Shared</th><th>Mentorship</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="mono"><a href="#jhcross" onclick="JHP.day('${r.date}');JHP.tab2('day');return false">${md(r.date)}</a></td><td><b>${esc(r.x)}</b></td><td>${esc(r.hs)}${r.hsS?`<br><span class="muted">${esc(r.hsS)}</span>`:""}</td><td>${esc(r.jh)}</td><td>${esc(r.tech)}</td><td>${esc(r.mentor||"")}</td></tr>`).join("")}</tbody></table></div>`;
}
function statusView(){
  const D = cx.draft || (cx.draft = JSON.parse(JSON.stringify(JST)));
  const A = ATHLETES.filter(a => a.level==="JH").sort((a,b) => (b.grade||0)-(a.grade||0) || a.name.localeCompare(b.name));
  const sel = (id, k, opts, blank) => `<select aria-label="${k}" onchange="JHP.set('${id}','${k}',this.value)">${blank?`<option value="">—</option>`:""}${opts.map(([v,l])=>`<option value="${v}" ${((D[id]||{})[k]||"")===v?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
  const eaBox = (a, ds) => a.grade>=7 ? `<label class="tchip" style="cursor:pointer"><input type="checkbox" ${((D[a.id]||{}).ea||[]).includes(ds)?"checked":""} onchange="JHP.ea('${a.id}','${ds}',this.checked)"> ${ds.slice(5)}</label>` : "";
  return P("JH participation status + readiness levels", `<p style="margin:0 0 6px">Levels are independent of grade and of each other: an athlete can be an Advanced runner and still need Level 1 strength or plyos. Early access is per session and only for 7th–8th graders, based on safe capacity and supervision.</p>
      <div class="ed-row" style="gap:8px"><button type="button" class="btn sm primary" onclick="JHP.save()" ${canPost?"":"disabled"}>Save</button><span class="ed-msg" role="status">${esc(cx.msg)}</span></div>`)
   + `<div class="tbl"><table><thead><tr><th>Athlete</th><th>Gr</th><th>Status</th><th>Sprint/hurdle/jump</th><th>Strength</th><th>Plyos</th><th>Distance group</th><th>Early access (approved)</th></tr></thead><tbody>${A.map(a=>`<tr><td><b>${esc(a.name)}</b></td><td>${a.grade||""}</td>
      <td>${sel(a.id,"st",ST,false)}</td><td>${sel(a.id,"spr",LV3,true)}</td><td>${sel(a.id,"str",LV3,true)}</td><td>${sel(a.id,"plyo",LV3,true)}</td><td>${sel(a.id,"dist",DIST,true)}</td><td>${JH.eaDays.map(ds=>eaBox(a,ds)).join(" ")||'<span class="muted">6th grade: not this window</span>'}</td></tr>`).join("")}</tbody></table></div>`;
}
views.jhcross = function(){
  if (!canPost) return views.coaches();
  loadCross(); loadJst();
  const tabs = [["day","Combined day"],["matrix","Crossover matrix"],["status","JH status + levels"]];
  return `${back}<div class="stack"><div class="bar"><div><div class="eyebrow">Coaches · HS + JH</div><h1>HS + JH Practice</h1>
      <p class="lede" style="margin:6px 0 0">One view of both programs: what each group is doing, where they share warm-ups, stations and coaches, and where they stay apart.</p></div></div>
    <div class="seg" role="group" aria-label="Section">${tabs.map(([k,l])=>`<button type="button" aria-pressed="${cx.tab===k}" onclick="JHP.tab2('${k}')">${l}</button>`).join("")}</div>
    ${cx.tab==="matrix" ? matrixView() : cx.tab==="status" ? statusView() : dayView()}</div>`;
};
window.cx_q = v => { cx.q = v; clearTimeout(window._cxq); window._cxq = setTimeout(render, 250); };
window.JHP = {
  tab(k){ jtab = k; render(); }, tab2(k){ cx.tab = k; render(); }, day(ds){ cx.d = ds; render(); },
  step(n){ const d = parseD(cx.d || iso(today)); d.setDate(d.getDate()+n); cx.d = iso(d); render(); },
  set(id, k, v){ const D = cx.draft; D[id] = Object.assign({st:"none"}, D[id], {[k]: v}); if (!v && k!=="st") delete D[id][k]; },
  ea(id, ds, on){ const D = cx.draft; const r = D[id] = Object.assign({st:"none", ea:[]}, D[id]); r.ea = (r.ea||[]).filter(x => x!==ds).concat(on ? [ds] : []); if (on && r.st==="none") r.st = "ea"; render(); },
  async save(){ try { await saveKey("jhstatus", cx.draft); JST = JSON.parse(JSON.stringify(cx.draft)); cx.msg = "Saved."; } catch(e){ cx.msg = saveErr(e); cx.draft = null; } render(); }
};
})();
