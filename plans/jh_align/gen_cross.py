# Date-by-date HS/JH crossover matrix (winter Tue/Thu written by hand; outdoor season computed from the posted plan's day labels).
# Output: crossover.json (read by jh.js on Coaches → HS + JH Practice). Usage: python3 gen_cross.py <workouts.json>
import json, sys, re, datetime as dt
W = json.load(open(sys.argv[1]))
DN = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
DAYS = {}
for w in W:
    for d in w["days"]: DAYS[(dt.date.fromisoformat(w["start"]) + dt.timedelta(DN.index(d["day"]))).isoformat()] = d
def gf(d, k): return (d.get("gfocus") or {}).get(k, "") or ""
R = []
def row(date, hs, jh, warm, tech, strn, equip, fac, coach, x, mentor="", note="", hsS="", jhS=""):
    R.append({"date": date, "hs": hs, "jh": jh, "hsS": hsS, "jhS": jhS, "warm": warm, "tech": tech, "str": strn, "equip": equip, "fac": fac, "coach": coach, "x": x, "mentor": mentor, "note": note})
WR = "Weight room: HS and JH can't both run a full lift at once if HS numbers are high. JH uses a set of stations/corner or goes second."
# ---------- winter (coach-led Tue/Thu) ----------
row("2026-12-01","Distance: aerobic + Strength A1 · Sprints: general strength A1","No JH (HS only)","—","—","—","—","—","HS staff only","None",note="JH conditioning removed this week.")
row("2026-12-03","Distance: athletic development · Sprints: general strength A2","No JH (HS only)","—","—","—","—","—","HS staff only","None")
for ds, hs, hsS, jh, tech, strn, mentor in [
 ("2026-12-08","Aerobic run + Strength A1","Acceleration foundations: wall switches, falling + standing starts","Early access: movement stations, optional easy run, JH General Strength A1","Wall drives / A-march demo (only if JH sport-specific work is permitted)","Shared weight-room station: HS Strength A1 · JH General Strength A1 (bodyweight)","HS sprinters demonstrate wall drives and A-march (2–3 min)"),
 ("2026-12-10","Athletic development (jump-and-stick, pogos)","Starts + intro pogos + broad jumps + weight room","Early access: landing basics, coordination games, JH General Strength A2","Landing station: HS distance jump-and-stick / JH snap-downs + stick","Shared weight-room station: HS sprint lift · JH General Strength A2",""),
 ("2026-12-15","Aerobic run + Strength A2","First-step projection: falling, three-point starts","Early access: movement stations, falling starts if permitted, JH General Strength A1","Falling-start demo (if permitted)","Shared station: HS Strength A2 · JH General Strength A1","HS distance runners explain easy vs hard effort on the warm-up jog"),
 ("2026-12-17","Athletic development (line hops, pogos)","Starts + broad jumps + weight room","Early access: landing basics, coordination, JH General Strength A2","Landing station (HS line hops / JH forward hop + stick)","Shared station: HS sprint lift · JH General Strength A2","")]:
    row(ds, "Distance: "+hs, jh, "Yes: HS warm-up, JH early-access athletes join", tech, strn, "Mats, mini-bands, dowels, cones", WR + " Only invite JH if there's room.", "1 coach dedicated to the JH early-access group, or the session stays HS-only", "Partial (conditional)", mentor, "Early access only: 7th–8th graders with coach approval. No 6th graders.", hsS=hsS, jhS="Early access session")
W1 = [
 ("2027-01-05","Aerobic run + Strength A2","Baseline speed testing (timed flying 10m)","Dev Week 1 day 1: onboarding, intro acceleration 3–4 × 10m, JH Strength A, event exploration","JH does NOT join testing. JH intro accelerations in a separate lane; HS sprinters can demo A-march + posture","Shared station: HS distance Strength A2 · JH Strength A","Cones, mats, dowels, light DBs; timing system for HS only","HS timing lane needs exclusive space; JH lane separate with stopping room","1 coach on HS timing, 1 coach with JH (2 adults minimum when JH joins)","Partial","HS athletes demonstrate the BC warm-up drills (first day)"),
 ("2027-01-07","Athletic development: single-leg elasticity","Short starts, single-leg pogos + lateral bounds, block setup, weight room","Dev Week 1 day 2: landing mechanics (Phase 1), short accelerations, JH Strength A, safe event exploration","Landing/elastic station: HS single-leg pogos · JH snap-downs + low pogos (same coach, different prescription)","Shared station: HS sprint Strength A · JH Strength A","Mats, mini hurdles (walkovers), dowels, light DBs","Gym/hallway for landings; pit or mats needed for any jumping","1 coach per station; HS hurdlers can run the walkover station with a coach watching","Partial","HS hurdlers demonstrate walkovers at event exploration"),
 ("2027-01-12","Aerobic run + Strength B1","Starts 3 × 30m + flying 10m, band march, broad jumps","Dev 2: wall drills, falling + standing starts, reaction starts","Acceleration demo station: same cue (push the ground back), HS starts / JH falling + standing starts","Distance: HS B1 · JH Strength A (shared room)","Cones, wall space, mini-bands","Track or hallway: JH starts 10–15m (5–15m indoors)","1 sprint coach can run both start groups in alternating heats","Partial","HS sprinters demonstrate acceleration positions"),
 ("2027-01-14","Athletic development: single-leg landing, low box jumps","Short accelerations, single-leg landings + hops, weight room","Dev 2: landing competency (Phase 1), short accelerations, JH Strength A","Landing station: HS single-leg landings · JH two-foot landing progression (no box jumps for JH)","Shared station: HS sprint Strength B · JH Strength A","Mats, low boxes (HS only)","Gym floor/mats; boxes stay with HS","1 coach at the landing station","Partial",""),
 ("2027-01-19","Deload: aerobic run + Strength Deload","Accelerations + flying 20m, block drives","Dev 3: starts, three-point (Level 2+), build-ups, wicket marches","Build-up / wicket station: HS flying-20 build-up zone doubles as JH relaxed build-ups; low wickets for JH","Distance: HS Deload · JH Strength A","Low wickets, cones","Track preferred; indoors no flying sprints","1 coach on the flying zone, 1 with JH wickets","Partial","HS sprinters demonstrate wicket rhythm"),
 ("2027-01-21","Athletic development (light)","Deload Thursday: short starts, controlled jumps, weight room","Dev 3: Phase 2 pogos + line hops, dribbles, short accelerations, JH Strength A","Pogo station (light day for both: HS 2 × 10 / JH 2 × 8)","Shared station: HS deload lift · JH Strength A","Mats, tape lines","Gym floor (not concrete)","1 coach","Partial",""),
 ("2027-01-26","Aerobic run + Strength B2","Reassessment testing: flying 10m, timed 10m starts","Dev 4: accelerations, optional timed 10m baseline (Level 2+, ready athletes)","Shared timing station: same method, surface and shoes; separate JH heats; JH times never compared with HS","Distance: HS B2 · JH Strength B","Timing system (status: ordering), cones, tape measure","Exclusive timing lane","1 timer + 1 starter for both; a second coach with JH warm-up","Full (warm-up + timing station)","HS athletes give the start commands and explain how testing works"),
 ("2027-01-28","Athletic development: lateral bounds, single-leg pogos","Testing week Thursday: reduced starts, wickets into free sprint","Dev 4: Phase 2 (pogos + lateral line hops), optional broad jump baseline, movement check, JH Strength B","Broad jump measuring station (HS test battery uses it too)","Shared station: HS sprint lift · JH Strength B","Tape measure, mats","Gym or turf","1 coach measuring","Partial",""),
 ("2027-02-02","Aerobic run + Strength B2","Max velocity: starts 3 × 30m, flying 20m, wickets into free sprint","Dev 5: accelerations, build-ups or low wickets + intro flying 10m (Level 2+)","Wicket station with individual spacing; shared flying zone in separate heats","Distance: HS B2 · JH Strength B","Low wickets, cones, tape","Track only for flying work; indoors no flies","1 coach on the flying zone, 1 on wickets","Partial","HS sprinters demonstrate wicket rhythm"),
 ("2027-02-04","Athletic development: low hurdle hops, pogos (reactive)","Controlled fast efforts 60m / 100m, weight room","Dev 5: Phase 2 (Level 1) / Phase 3 low hurdle hops + broad jumps (ready), event technique, JH Strength B","Reactive station shared with HS distance (same low hurdle hops, JH lower volume). JH does NOT join the HS controlled-fast reps.","Shared station: HS sprint lift · JH Strength B","Mini hurdles, mats","Gym or turf","1 coach at the reactive station","Partial","HS jumpers demonstrate takeoff positions"),
 ("2027-02-09","Aerobic run + Strength M","Starts 2 × 30m + flying 20m, drive-downs","Dev 6: accelerations, three-point (Level 2+), block setup (Level 3), relaxed fast runs; ready distance runners try controlled 3-min intervals","Block setup station: HS sprinters help Level 3 JH set blocks (coach checks every setup)","Distance: HS M · JH Strength B","Starting blocks, cones","Track or gym with block-safe surface","1 coach at blocks","Partial","HS sprinters show block setup"),
 ("2027-02-11","Athletic development (light)","Speed endurance 80m / 120m (HS only), weight room","Dev 6: elastic review, relay basics (stationary → walking), technical review, JH Strength B","Relay basics station run by a JH coach; HS relay athletes demonstrate exchanges before their speed-endurance block","Shared station: HS sprint lift · JH Strength B","Batons, cones","Hallway/gym lane for walking exchanges","1 coach with JH relays","Partial (warm-up + strength only)","HS relay athletes demonstrate the push-pass and the 'Stick!' call","No crossover on speed endurance: it's HS-only.")]
for ds, hs, hsS, jh, tech, strn, equip, fac, coach, x, mentor, *note in W1:
    row(ds, "Distance: "+hs, jh, "Yes: one shared warm-up (HS and JH together, JH stops at its dose)", tech, strn, equip, fac, coach, x, mentor, note[0] if note else "", hsS=hsS, jhS="Same JH session (see JH plan)")
# ---------- outdoor season: computed ----------
def cat(s):
    s = s.lower()
    if not s: return ""
    if re.search(r"^meet|competition|sectional|regional|state finals|invitational", s): return "meet"
    if re.search(r"spring break", s): return "break"
    if re.search(r"^rest|season complete", s): return "rest"
    if re.search(r"threshold|tempo|ladder|interval|1000|michigan|broken|300s|200s|400s|150s|race|rhythm|mystery|efforts|controlled aerobic|aerobic power|event-specific|sharpen", s): return "quality"
    if re.search(r"session a|session b|session c|accel|fly|starts|speed|flyers|controlled fast|tune-up|high ·", s): return "speed"
    if re.search(r"technique|strength|relay|rehearsal|recovery|easy|premeet|pre-meet|shakeout|mobility|low ·", s): return "easy"
    return "other"
MENTOR = {"2027-02-16":"HS distance runners explain easy vs hard effort (Tuesday warm-up)", "2027-02-18":"HS sprinters demonstrate acceleration positions",
  "2027-03-05":"HS relay athletes help demonstrate exchanges (JH Session C · starts + relays)", "2027-03-08":"HS hurdlers demonstrate lead/trail-leg drills",
  "2027-03-10":"HS jumpers demonstrate approach mechanics and takeoff positions", "2027-03-12":"HS throwers demonstrate safe standing-throw progressions (throws coaches lead)",
  "2027-04-13":"Experienced HS athletes explain how they get ready for a meet (before the first JH meet)", "2027-04-28":"HS relay athletes help with exchanges before the Bison Invitational"}
d0, d1 = dt.date(2027, 2, 15), dt.date(2027, 5, 22)
while d0 <= d1:
    ds = d0.isoformat(); d = DAYS.get(ds); d0 += dt.timedelta(1)
    if not d or d["day"] in ("Sat","Sun"): continue
    hD, jD, hS, jS = gf(d,"Distance") or gf(d,"Mid Distance"), gf(d,"JH Distance"), gf(d,"Sprints"), gf(d,"JH Sprints")
    cD, cJ, sH, sJ = cat(hD), cat(jD), cat(hS), cat(jS)
    if not jD and not jS: continue
    if "meet" in (cD, cJ, sH, sJ):
        x, tech, warm = "None", "Separate competition or travel", "No"
    else:
        parts = []
        if cD and cJ:
            if cD == cJ == "easy": parts.append("Distance: run together by group (JH shorter)")
            elif cD == cJ == "quality": parts.append("Distance: shared warm-up, drills, start location and workout explanation; separate reps and paces")
            elif "break" in (cD, cJ): parts.append("Spring break: on your own")
            else: parts.append("Distance: shared warm-up/cool-down only (different purposes today)")
        if sH or sJ:
            if sH == sJ == "easy": parts.append("Sprints: shared technique/recovery stations, separate loads")
            elif sH == sJ == "speed": parts.append("Sprints: shared warm-up + acceleration demo; separate heats and reps")
            elif "break" in (sH, sJ): parts.append("Sprints: spring break")
            else: parts.append("Sprints: shared warm-up; JH session runs separately")
        tech = " · ".join(parts)
        full = all(p.startswith(("Distance: run together", "Sprints: shared technique")) for p in parts) and parts
        x = "Full" if full else ("None" if all("break" in p for p in parts) else "Partial")
        warm = "Yes, if HS and JH practice times overlap" if x != "None" else "No"
    row(ds, f"Distance: {hD or '—'}", f"Distance: {jD or '—'} · Sprints/jumps: {jS or '—'}", warm, tech, "Shared movement stations, separate prescriptions" if x != "None" else "—",
        "Per the day's workouts", "Track lanes and pits split by group; confirm JH practice times", "One coach per group; HS athletes help only under a coach", x, MENTOR.get(ds, ""), "", hsS=hS, jhS=jS)
json.dump(R, open(sys.argv[0].replace("gen_cross.py", "crossover.json"), "w"), ensure_ascii=False, indent=0)
import collections; print(len(R), "rows", collections.Counter(r["x"] for r in R))
