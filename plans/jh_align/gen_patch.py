# JH 6–12 alignment (Nov 29, 2026): JH Distance / Mid-Distance data patch builder.
# Output: patch.json, applied in the browser by apply.js to hub_data "workouts" (JH lines only; HS is never touched).
#   set:   full replacement of every JH line in Distance + Mid Distance on that date, plus the JH focus / group focus / session info.
#          An empty list with sess=None clears JH from the date entirely (Dec 1–6 and the non-session days of early access + break).
#   swap:  swap the JH lines, labels and session titles of two dates (to line JH up with the matching HS workout).
#   ops:   targeted edits to one JH line (prefix match): replace / remove / after (insert after).
#   combo: exact-text replacements on JH items inside the Sprints/Hurdles/Jumps combined workout.
import json, datetime as dt
D0 = dt.date(2026, 11, 30)
def day(s): return dt.date.fromisoformat(s)
def iso(d): return d.isoformat()
DN = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]

SET, OPS, COMBO = [], [], []
def S(date, lines, focus=None, sess=None, M=None, gfD=None, gfM=None):
    SET.append({"date": date, "D": lines, "M": M if M is not None else lines, "focus": focus,
                "gfD": gfD if gfD is not None else focus, "gfM": gfM if gfM is not None else (gfD if gfD is not None else focus), "sess": sess})
def op(date, g, kind, match, new=None):
    OPS.append({"date": date, "g": g, "op": kind, "match": match, **({"new": new} if new is not None else {})})

COOL = "Cool-down (end of session): 3–5 min easy walk + calf and hip stretch"
WU = "Shared warm-up with HS: 8–10 min (general movement, dynamic mobility, coordination)"
APPROVAL = "Voluntary general conditioning · tentative: pending school approval and facility availability"

# ---------------- Nov 30 – Dec 6: HS only ----------------
S("2026-12-01", ["No junior high conditioning this week: HS only. Nothing is assigned and nothing gets reported. Play, move and enjoy other sports if you want. 7th and 8th graders start Tue Dec 8. 6th graders start Tue Jan 5, after winter break."],
  focus="No JH session (HS only)", sess={"kind":"off","title":"No JH session (HS only)","wk":"JH not started","obj":"High school conditioning only this week"})
for ds in ["2026-12-02","2026-12-03","2026-12-04","2026-12-05","2026-12-06"]: S(ds, [], sess=None)

# ---------------- Dec 7 – Dec 18: 7th–8th graders start (Tue/Thu). 6th graders start Jan 5 ----------------
# Distance and mid-distance are split from day one: distance kids run while the sprinters do drills.
WHO78 = "7th and 8th graders start today (Tue/Thu with the HS group). 6th graders start Tue Jan 5, after winter break."
WHO78b = "7th and 8th graders only. 6th graders start Tue Jan 5."
JH78_SESS = lambda title: {"kind":"early","title":title,"wk":"7th–8th start (Dec 7–18)","obj":"7th–8th graders: shared warm-up, distance kids run, everyone lifts",
   "cls":"Voluntary winter conditioning (confirm JH rules with the AD)",
   "equip":"Mats, mini-bands, light dumbbells, cones"}
DR = lambda d: f"Drills (5 min): {d}"
RUN = lambda a, b, c: [f"[A] Easy run: {a} min, conversational", f"[B] Easy run: {b} min, conversational", f"[C] Easy run: {c} min, or run/walk",
                      "New to running? Take the C run. Runners who trained this fall can take the A run."]
MRUN = lambda a, b: [f"Easy run: {a} min, conversational ({b} min if you're new to running)"]
EA = {
 "2026-12-08": ("7th–8th start · easy run + strength",
    [WHO78, WU, DR("A-march 2 × 15m, skips 2 × 15m"), *RUN("20–25","15–20","10–15"),
     "Weight room (shared station with HS, JH reps): JH General Strength A1 · Movement Circuit (15 min)", COOL],
    [WHO78, WU, "Movement stations: A-march 2 × 15m, skips 2 × 15m, wall drives 2 × 4/leg, single-leg balance 2 × 15 sec/leg (8–10 min)", *MRUN("12–15","10"),
     "Weight room (shared station with HS, JH reps): JH General Strength A1 · Movement Circuit (15 min)", COOL]),
 "2026-12-10": ("7th–8th · easy run + landing + strength",
    [WHO78b, WU, "Landing basics (short): snap-downs 2 × 4, squat jump and stick 2 × 3 (about 14 low contacts)", *RUN("20–25","15–20","10–15"),
     "Weight room (shared station, JH reps): JH General Strength A2 · Movement Circuit (15 min)", COOL],
    [WHO78b, WU, "Landing basics: snap-downs 2 × 4, squat jump and stick 2 × 3, single-leg balance 2 × 15 sec/leg (about 14 low contacts)",
     "Coordination games: reaction starts to a clap, partner mirror, line hops (5 min)", *MRUN("10–15","10"),
     "Weight room (shared station, JH reps): JH General Strength A2 · Movement Circuit (15 min)", COOL]),
 "2026-12-15": ("7th–8th · easy run + strength",
    [WHO78b, WU, DR("A-march 2 × 15m, ankling 2 × 15m"), *RUN("20–30","15–20","10–15"),
     "Weight room (shared station, JH reps): JH General Strength A1 · Movement Circuit (15 min)", COOL],
    [WHO78b, WU, "Movement stations: A-march 2 × 15m, ankling 2 × 15m, wall drives 2 × 4/leg, single-leg balance reach 2 × 4/leg (8–10 min)", *MRUN("12–15","10"),
     "Weight room (shared station, JH reps): JH General Strength A1 · Movement Circuit (15 min)", COOL]),
 "2026-12-17": ("7th–8th · easy run + landing + strength",
    [WHO78b, WU, "Landing basics (short): snap-downs 2 × 4, low forward hop and stick 2 × 4 (about 16 low contacts)", *RUN("20–25","15–20","10–15"),
     "Weight room (shared station, JH reps): JH General Strength A2 · Movement Circuit (15 min)", COOL],
    [WHO78b, WU, "Landing basics: snap-downs 2 × 4, low forward hop and stick 2 × 4, single-leg balance 2 × 15 sec/leg (about 16 low contacts)",
     "Coordination games: reaction starts, partner mirror, small-box tag (5 min)", *MRUN("10–15","10"),
     "Weight room (shared station, JH reps): JH General Strength A2 · Movement Circuit (15 min)", COOL]),
}
for i in range(7, 21):
    ds = iso(dt.date(2026, 12, i))
    if ds in EA: t, L, M = EA[ds]; S(ds, L, M=M, focus=t, gfD="Easy run + strength", gfM="Movement + easy run + strength", sess=JH78_SESS(t))
    else: S(ds, [], sess=None)

# ---------------- Dec 21 – Jan 3: winter break, optional activity menu only ----------------
BRK = "Winter break: no JH workouts, no reporting and no schedule to keep. Want ideas? The optional activity menu is on the JH Program page (Train → JH Program). Rest is fine too."
for i in range(0, 14):
    ds = iso(dt.date(2026, 12, 21) + dt.timedelta(i))
    if ds in ("2026-12-21", "2026-12-28"):
        S(ds, [BRK], focus="Winter break · optional", sess={"kind":"break","title":"Winter break · optional","wk":"Winter break","obj":"Nothing assigned. Optional activity menu only."})
    else: S(ds, [], sess=None)

# ---------------- Jan 4 – Feb 14: JH Development Weeks 1–6 ----------------
THEME = {1:"Movement foundations, onboarding + introductory acceleration", 2:"Acceleration mechanics, landing competency + strength foundations",
         3:"Acceleration progression, coordination + upright running", 4:"Introductory speed development + optional baseline assessments",
         5:"Reactive athleticism, event exploration + speed progression", 6:"Consolidation, technical competency + preparation for the season"}
EASY = {1:("20–25","15–20","10–15 min Easy, or run/walk"), 2:("20–30","15–25","10–15 min Easy, or run/walk"), 3:("25–30","20–25","10–15 min Easy"),
        4:("25–30","20–25","12–15 min Easy"), 5:("25–30","20–25","15 min Easy"), 6:("20–30","15–25","10–15 min Easy")}
LONG = {1:("25–30","20–25","15–20"), 2:("30–35","20–30","15–20"), 3:("30–40","25–30","15–20"), 4:("30–40","25–30","15–20"), 5:("35–40","25–30","15–20"), 6:("30–35","20–30","15–20")}
THU_RUN = {2:("15–25","15–20","10–15"), 3:("15–25","15–20","10–15"), 4:("20–25","15–20","10–15"), 5:("20–25","15–20","10–15"), 6:("15–20","15","10")}
DRILL = {2:"A-march 2 × 15m, A-skip 2 × 15m", 3:"A-march 2 × 15m, low dribbles 2 × 15m", 4:"A-skip 2 × 15m, low dribbles 2 × 15m",
         5:"Wicket marches 2 × 10m (low wickets), A-skip 2 × 15m", 6:"A-march 2 × 15m, A-skip 2 × 15m"}
STRIDE = {2:"3 × 50–60m relaxed, walk back", 3:"4 × 60m relaxed, walk back", 4:"4 × 60m relaxed, walk back", 5:"4 × 60–80m progressive (relaxed → fast, never strained), walk back", 6:"3–4 × 60m relaxed, walk back"}
PLYO = {2:"Landing competency (Phase 1): snap-downs 2 × 4, squat jump and stick 2 × 3, low forward hop and stick 2 × 4, single-leg balance 2 × 20 sec/leg (about 22 low contacts)",
        3:"Elastic foundations (Phase 2): bilateral pogos 2 × 8, forward line hops 2 × 6, single-leg balance 2 × 20 sec/leg (about 28 contacts)",
        4:"Elastic foundations (Phase 2): bilateral pogos 2 × 8, lateral line hops 2 × 6, skipping for rhythm 2 × 20m (about 28 contacts)",
        5:"Phase 2 (everyone): bilateral pogos 2 × 8 + line hops 2 × 6 (28 contacts). Coach-approved, ready athletes may swap the line hops for low hurdle hops 2 × 4 (Phase 3).",
        6:"Elastic review (Phase 2, lighter): bilateral pogos 2 × 8, line hops 2 × 6 (about 28 contacts)"}
STR_TUE = {1:"JH Strength A · Foundation", 2:"JH Strength A · Foundation", 3:"JH Strength A · Foundation", 4:"JH Strength B · Progression", 5:"JH Strength B · Progression", 6:"JH Strength B · Progression"}
LEG = "Lower leg: wall-supported tibialis raises 2 × 12 + calf raises 2 × 10 (bodyweight)"
ONE = "400/800 runners who also train with the sprinters: ONE session today (your coach assigns it). Never the full sprint session plus this one."
EXP = "[A] Experienced runners who already train more than this can keep their established volume. Check with Coach Witt first."
def sess(n, kind, title, tent=False):
    s = {"kind": kind, "title": title, "wk": f"JH Development Week {n}", "obj": THEME[n]}
    if kind in ("coach","tent"):
        s.update({"cls": APPROVAL if tent else "Voluntary general conditioning (confirm JH rules with the AD)",
                  "flag": "JH winter conditioning: voluntary, open to all JH students, no attendance requirement, no selection advantage. Confirm JH rules and district supervision requirements with the AD.",
                  "equip": "Mats, light dumbbells, mini-bands, cones, low wickets"})
    return s
def week(n):
    mon = day("2027-01-04") + dt.timedelta(7*(n-1)); ds = lambda k: iso(mon + dt.timedelta(k))
    a, b, c = EASY[n]; la, lb, lc = LONG[n]
    # Mon: optional
    if n == 1: S(ds(0), [], sess=None)
    else: S(ds(0), [f"[A] Optional: {a} min Easy (conversational), or rest", f"[B] Optional: {b} min Easy, or rest", "[C] Rest, or easy play or a walk", EXP],
            focus="Optional · easy run or rest", sess=sess(n, "indep", "Optional · easy run or rest"))
    # Tue
    if n == 1:
        W1 = "JH Development Week 1, day 1. 6th graders start today (welcome!). 7th and 8th graders who started in December keep going and take the longer end."
        L = [W1, WU, "Drills (5 min): A-march 2 × 15m, ankling 2 × 15m",
             "[A] Easy run: 20–25 min, conversational (7th–8th who trained in December)", "[B] Easy run: 15–20 min, conversational",
             "[C] Easy run: 10–15 min, or run/walk (all 6th graders start here)",
             "Weight room (shared station with HS, JH reps): JH Strength A · Foundation (15 min)", COOL]
        M = [W1, "General warm-up + movement games: 8–10 min", "Dynamic mobility + coordination: 5 min", "A-march, ankling and posture drills: 5–8 min",
             "Introductory acceleration: 3–4 × 10m relaxed and controlled, walk back", "Easy run: 10–15 min, conversational (10 min or run/walk for 6th graders)",
             "Foundational strength circuit: JH Strength A · Foundation (15 min)", "No maximal sprinting, time trials, advanced plyometrics or testing today.", COOL]
        S(ds(1), L, M=M, focus="Dev Week 1 · 6th graders start", gfD="Easy run + strength", gfM="Movement + easy run + strength", sess=sess(1, "tent", "6th graders start · easy run + strength", tent=True))
    else:
        L = [WU, f"[A] Aerobic run: {a} min Easy (conversational)", f"[B] Aerobic run: {b} min Easy (conversational)", f"[C] Aerobic run: {c}"]
        if n == 6: L += ["Ready runners (coach call) can turn the middle of the run into controlled aerobic intervals, 90 sec easy jog between: [C] 2 × 3 min Steady · [B] 3 × 3 min · [A] 3–4 × 3 min. Not a race; finish able to do one more."]
        L += [f"Weight room (shared station with HS, JH reps): {STR_TUE[n]} (15 min)" + (" · Strength A if you're still learning the lifts" if n >= 4 else ""), COOL]
        S(ds(1), L, focus="Aerobic run + strength", sess=sess(n, "coach", "Aerobic run + strength"))
    # Wed: optional
    S(ds(2), [f"[A] Optional: {a} min Easy", f"[B] Optional: {b} min Easy, or rest", f"[C] Optional: {c}, or rest"], focus="Optional · easy run", sess=sess(n, "indep", "Optional · easy run"))
    # Thu
    if n == 1:
        L = ["JH Development Week 1, day 2.", WU,
             "Landing mechanics (Phase 1, short): snap-downs 2 × 4, squat jump and stick 2 × 3, low pogos 1 × 8 (about 22 contacts)",
             "[A] Easy run: 20–25 min, conversational", "[B] Easy run: 15–20 min, conversational", "[C] Easy run: 10–15 min, or run/walk (6th graders)",
             "Weight room (shared station with HS, JH reps): JH Strength A · Foundation (15 min)", COOL]
        M = ["JH Development Week 1, day 2.", "Shared dynamic warm-up: 8–10 min", "Basic skipping + coordination: 5 min",
             "Landing mechanics + low-level ankle stiffness (Phase 1): snap-downs 2 × 4, squat jump and stick 2 × 3, low pogos 1 × 8, single-leg balance 2 × 15 sec/leg (about 22 contacts)",
             "Short accelerations: 2–3 × 10m relaxed, walk back", "Easy run: 10–15 min, conversational",
             "Foundational strength stations: JH Strength A · Foundation (15 min)", COOL]
        S(ds(3), L, M=M, focus="Dev Week 1 · easy run + landing", gfD="Easy run + landing + strength", gfM="Landing + easy run + strength", sess=sess(1, "tent", "Easy run + landing + strength", tent=True))
    else:
        ta, tb, tc = THU_RUN[n]
        L = [WU, f"Drills (if approved; otherwise general mobility): {DRILL[n]}", f"Strides (if approved; otherwise skip): {STRIDE[n]}",
             f"[A] Easy run: {ta} min Easy", f"[B] Easy run: {tb} min Easy", f"[C] Easy run: {tc} min Easy, or run/walk", PLYO[n], LEG, COOL]
        if n == 4: L.insert(-1, "Optional baseline (if you want one): standing broad jump, 2 tries. A personal starting point, never compared with anyone.")
        S(ds(3), L, M=L[:-1] + [ONE, COOL], focus="Athletic development + easy run", sess=sess(n, "coach", "Athletic development + easy run"))
    S(ds(4), ["Rest, or an active game, walk or bike ride. Nothing assigned."], focus="Rest or play", sess=sess(n, "indep", "Rest or play"))
    S(ds(5), [f"[A] Optional longer easy run: {la} min Easy", f"[B] Optional longer easy run: {lb} min Easy", f"[C] Optional easy run: {lc} min Easy, or run/walk",
              "Only if you feel good. Longer runs are earned through consistency and recovery, not the calendar."],
      focus="Optional · longer easy run", sess=sess(n, "indep", "Optional · longer easy run"))
    S(ds(6), ["Rest"], focus="Rest", sess=sess(n, "rest", "Rest"))
for n in range(1, 7): week(n)

# ---------------- Feb 15 on: targeted fixes ----------------
# Optional long runs: earned, not automatic (Advanced capped at 30–40 min unless coach-approved)
for ds in ["2027-02-20","2027-02-27","2027-03-06","2027-03-13","2027-03-20","2027-04-03"]:
    op(ds, "D", "replace", "[A] Optional long easy run:", "[A] Optional longer easy run: 30–40 min Easy. Up to 45–55 min only with Coach Witt's OK (training history + recovering well).")
    op(ds, "M", "replace", "[A] Optional easy run:", "[A] Optional easy run: 30–35 min Easy (up to 40 min with coach OK).")
# BC Ladder naming: the name is total elapsed time (surges + floats), same as HS
for ds in ["2027-03-09"]:
    for g in ["D","M"]:
        op(ds, g, "replace", "[A] BC 7-Minute Ladder", "[A] BC 7-Minute Ladder: surges of 15 – 30 – 45 – 60 – 45 – 30 – 15 sec (4:00) with six 30-sec float jogs between (3:00) = 7:00 total, same as HS.")
        op(ds, g, "replace", "[B] 5-minute ladder", "[B] BC 5-Minute Ladder: surges of 15 – 30 – 45 – 30 – 15 sec (2:15) with four 40-sec float jogs between (2:40) = about 5:00 total.")
        op(ds, g, "replace", "[C] 5-minute ladder", "[C] BC 5-Minute Ladder at Steady effort: 15 – 30 – 45 – 30 – 15 sec surges, 40–60 sec floats (5–6 min total).")
        op(ds, g, "after", "Surges are comfortably hard", "Ladder names = total elapsed time, surges plus floats. Purpose: changing rhythm and effort, not racing.")
# BC 1000s: keep the identity, allow time-based, shorter reps, individualized recovery, Steady for less experienced
for g in ["D","M"]:
    op("2027-03-16", g, "replace", "[A] BC 1000s:", "[A] BC 1000s: 3 × 1000m at controlled Tempo (or 3 × 4 min), 90 sec–2 min easy jog")
    op("2027-03-16", g, "replace", "[B] 3 × 800m", "[B] BC 1000s (JH): 3 × 800m or 3 × 3 min at Steady to Tempo effort, 90 sec–2 min jog (take what you need)")
    op("2027-03-16", g, "replace", "[C] 2–3 × 600m", "[C] BC 1000s (JH): 2–3 × 600m or 2–3 × 2–3 min at Steady effort, 2 min jog")
# JH Michigan: purpose is rhythm change; developing runners do a simplified version
for g in ["D","M"]:
    op("2027-03-30", g, "after", "JH Michigan", "BC Michigan (JH): the point is feeling the change from steady to race rhythm to relaxed fast. It isn't the HS Michigan, and Developing runners never do the long version.")
op("2027-03-30", "D", "replace", "[C] 400 Steady", "[C] Simplified Michigan: 400 Steady · 2 min jog · 300 at a controlled 1600 rhythm · 3 min walk/jog · 150 relaxed fast")
op("2027-03-30", "M", "replace", "[C] 400 Steady", "[C] Simplified Michigan: 400 Steady · 3 min jog · 200 at a controlled 800 rhythm · 3 min walk · 150 relaxed fast")
# Apr 8 BC Broken 800: experienced, ready runners only
op("2027-04-08", "M", "replace", "BC Broken 800 for prepared runners", "BC Broken 800 is for experienced runners who've shown they're ready (coach OK). Everyone else gets the shorter rhythm session. No all-out efforts, no forced goal paces.")
op("2027-04-08", "M", "replace", "[A] 200–400–200", "[A] Experienced + ready (coach OK): BC Broken 800 · 200–400–200 at current 800 rhythm, 2 min between segments")
op("2027-04-08", "M", "replace", "[B] 200–400–200", "[B] 3 × 200m at 800 rhythm, 3 min recovery")
op("2027-04-08", "M", "replace", "[C] 3 × 200m", "[C] 3 × 150m at 800 rhythm, full recovery (walk back)")
# Multi-event wording, same as HS
COMBO.append({"from": "[S3] Do today's Mid-Distance workout instead.", "to": "[S3] One workout today: the Mid-Distance session takes precedence. Don't add this sprint session on top."})
COMBO.append({"from": "[Regional qualifiers] [S3] Do today's Mid-Distance workout instead.", "to": "[Regional qualifiers] [S3] One workout today: the Mid-Distance session takes precedence. Don't add this sprint session on top."})
COMBO.append({"from": "[State qualifiers] [S3] Do today's Mid-Distance workout instead.", "to": "[State qualifiers] [S3] One workout today: the Mid-Distance session takes precedence. Don't add this sprint session on top."})

SWAP = [["2027-03-02", "2027-03-09"], ["2027-03-16", "2027-03-30"]]   # JH Ladder lines up with HS Ladder (Mar 2); JH Michigan with HS Michigan (Mar 16) and JH 1000s with HS 1000s (Mar 30)
# Order: ops address the ORIGINAL dates (they run before the swaps), so the 1000s / Michigan / Ladder edits travel with their workout.
json.dump({"set": SET, "ops": OPS, "combo": COMBO, "swap": SWAP, "gfdel": ["JH Pole Vault"]}, open(__file__.replace("gen_patch.py", "patch.json"), "w"), ensure_ascii=False, indent=0)
print(len(SET), "set days,", len(OPS), "ops,", len(COMBO), "combo,", len(SWAP), "swaps")
