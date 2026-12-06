"""Parse 2026 JH athletic.net pastes into one data object for the Track Hub.
Usage: python3 -I build.py RAW_DIR HUB_INDEX OUT_JSON"""
import re, json, sys, statistics as st

RAW, HUB, OUT = sys.argv[1], sys.argv[2], sys.argv[3]

MEETS = [  # date, key, short label, full name
    ("2026-04-16", "tec", "Tecumseh", "vs Tecumseh (dual)"),
    ("2026-04-20", "quad", "WL / Wea", "vs West Lafayette & Wea Ridge"),
    ("2026-05-01", "inv", "Bison Invite", "Bison Invitational"),
    ("2026-05-04", "seeg", "Seeger", "vs Seeger (dual)"),
    ("2026-05-07", "del", "Delphi", "vs Delphi (dual)"),
    ("2026-05-11", "wcjc", "WCJC", "WCJC Championships"),
    ("2026-05-16", "reg", "Regional", "IJH Avon Regional"),
    ("2026-05-23", "state", "State", "IJH State Finals"),
]
BY_DATE = {m[0]: m for m in MEETS}

EVMAP = {"100 Meters": "100", "200 Meters": "200", "400 Meters": "400", "800 Meters": "800", "1600 Meters": "1600",
         "400 Meters - Relay Split": "400 split", "High Jump": "HJ", "Long Jump": "LJ", "Discus - 1kg": "DT"}
FIELD = {"HJ", "LJ", "SP", "DT"}
GROUP = {"100": "Sprints", "200": "Sprints", "400": "Sprints", "800": "Distance", "1600": "Distance",
         "100H": "Hurdles", "110H": "Hurdles", "HJ": "Jumps", "LJ": "Jumps", "SP": "Throws", "DT": "Throws"}

def ev_key(h, g):
    h = h.strip()
    if h in EVMAP: return EVMAP[h]
    if h.startswith("100m Hurdles"): return "100H"
    if h.startswith("110m Hurdles"): return "110H"
    if h.startswith("Shot Put"):
        # girls throw the 6 lb; a girls' 4 kg mark is a different implement, kept out of comparisons
        return "SP" if (g == "B" or "6lb" in h) else "SP-4kg"
    return None

def val(ev, mk):
    t = mk.strip().rstrip("ch")
    if not t or t in ("0.00", "DNS", "DNF", "DQ", "FOUL", "NH", "ND", "--"): return None
    if ev in FIELD or ev == "SP-4kg":
        m = re.match(r"(\d+)'\s*([\d.]+)?", t)
        return int(m.group(1)) * 12 + float(m.group(2) or 0) if m else None
    try:
        p = t.split(":"); return float(p[0]) * 60 + float(p[1]) if len(p) == 2 else float(p[0])
    except ValueError:
        return None

def mdy(s):
    m, d, y = s.split("/"); return f"20{y}-{int(m):02d}-{int(d):02d}"

# coach-confirmed bad marks, left out everywhere
MISTIMES = {("Luke Rayman", "200", "2026-04-16")}
# coach-confirmed bad marks from earlier seasons (mismeasured / mistimed)
PRIOR_BAD = {("Gideon Fisher", "LJ", 2025), ("Jude Burke", "200", 2025)}

# ---- hub ids ----
hub = open(HUB, encoding="utf-8").read()
IDS = {m.group(2): m.group(1) for m in re.finditer(r'\{"id": "([^"]+)"[^\n]*?"name": "([^"]+)"', hub)}
def aid(n): return IDS.get(n) or ("x-" + n.lower().replace(" ", "-"))

# ---- individual results ----
ATH = {}
def parse_people(path, g):
    cur = ev = None; mode = None
    for raw in open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        m = re.match(r"^(.+?) - (\d)th Grade$", line.strip())
        if m:
            name = m.group(1).strip()
            cur = ATH.setdefault(aid(name), {"name": name, "g": g, "gr": int(m.group(2)), "res": {}, "prior": {}, "linked": name in IDS})
            mode = "res"; ev = None; continue
        if cur is None: continue
        s = line.strip()
        if s == "Competition Results": mode = "res"; continue
        if s == "Season Records": mode = "rec"; continue
        if not s or s.startswith("Place\t") or s.startswith("Season\t") or s.startswith("Our sites") or s == "I Agree": continue
        if "\t" not in line:
            ev = ev_key(s, g); continue
        if ev is None: continue
        c = line.split("\t")
        if mode == "res":
            # place, result, wind, round, date, meet  (relay splits / DNS rows have no place)
            if re.match(r"^\d+/\d+/\d+$", c[-2].strip()):
                date, meet = mdy(c[-2].strip()), c[-1].strip()
            else:
                continue
            first = c[0].strip()
            if re.match(r"^(\d+|--)$", first):
                pl, mk = (int(first) if first.isdigit() else None), c[1].strip()
            else:
                pl, mk = None, first
            v = val(ev, mk)
            if date not in BY_DATE: continue
            if (cur["name"], ev, date) in MISTIMES: continue
            cur["res"].setdefault(ev, []).append({"d": date, "m": BY_DATE[date][1], "pl": pl, "mk": mk if v is not None else (mk if mk not in ("0.00",) else "—"), "v": v})
        else:
            if "Indoor" in c[0]: continue
            yr = int(c[0].split()[0]); v = val(ev, c[2].strip())
            if v is None or yr >= 2026: continue
            if (cur["name"], ev, yr) in PRIOR_BAD: continue
            pr = cur["prior"].setdefault(ev, {})
            prev = pr.get(yr)
            better = prev is None or ((v > prev["v"]) if ev in FIELD else (v < prev["v"]))
            if better: pr[yr] = {"yr": yr, "gr": int(c[1]), "mk": c[2].strip(), "v": v}

parse_people(f"{RAW}/boys.txt", "B")
parse_people(f"{RAW}/girls.txt", "G")
# athletic.net grade errors (coach-confirmed): Case Bramer was an 8th grader in spring 2026 (9th now)
GRADE_FIX = {"Case Bramer": 8}
for a in ATH.values():
    if a["name"] in GRADE_FIX: a["gr"] = GRADE_FIX[a["name"]]

# ---- relays ----
RELAYS = []
lines = [l.rstrip("\n") for l in open(f"{RAW}/relays.txt", encoding="utf-8")]
g = None; ev = None; i = 0
while i < len(lines):
    s = lines[i].strip()
    if s == "Men's Relays": g = "B"; i += 1; continue
    if s == "Women's Relays": g = "G"; i += 1; continue
    if s in ("4x100 Relay", "4x400 Relay"): ev = s.split()[0]; i += 1; continue
    if "\t" in lines[i]:
        c = [x.strip() for x in lines[i].split("\t")]
        # forms: [pl, time, round, name1] | [round, name1] (no mark) | ["--", "", round, "Relay Team", meet]
        if c[0] == "--": i += 2; continue
        if re.match(r"^\d+$", c[0]): pl, mk, legs = int(c[0]), c[1], [c[3]]
        else: pl, mk, legs = None, "", [c[1]]
        j = i + 1
        while len(legs) < 4:
            cc = lines[j].split("\t"); legs.append(cc[0].strip())
            if len(cc) > 1: meet = cc[1].strip()
            j += 1
        date_line = lines[j].strip()  # "Thu, Apr 16"
        mo = {"Apr": 4, "May": 5}[date_line.split()[1]]; d = int(date_line.split()[2])
        date = f"2026-{mo:02d}-{d:02d}"
        RELAYS.append({"g": g, "ev": ev, "d": date, "m": BY_DATE[date][1], "pl": pl, "mk": mk or "—", "v": val("4x", mk) if mk else None, "legs": legs})
        i = j + 1; continue
    i += 1

# A / B: in one meet, our fastest entry in an event is the main (A) relay; any slower one is a B relay
for r in RELAYS:
    same = [x for x in RELAYS if x["g"] == r["g"] and x["ev"] == r["ev"] and x["m"] == r["m"] and x["v"] is not None]
    r["ab"] = "A" if (r["v"] is None or r["v"] == min(x["v"] for x in same)) else "B"

# ---- honors ----
REGIONAL_Q = {  # from the coach's regional list (some qualified but didn't run)
    "Claire Bauer": ["100H"], "Destiny Barrera": ["100H"], "Adella Walker": ["100", "200"], "Celie Bush": ["200", "HJ"],
    "Maya Morales": ["400"], "Delilah Fuller": ["400"], "Lillian Weigle": ["800", "1600"], "River Gobel": ["800", "1600"],
    "Kaci Howard": ["SP", "DT"], "Ella Stacy": ["SP"], "Landon Dennis": ["800"], "Luke Rayman": ["110H"], "Gavin Gobel": ["110H"],
}
NOTE_FIX = {("Kaci Howard", "SP"): "competed · no mark"}
RELAY_Q = [("G", "4x100", ["Adella Walker", "Ella Stacy", "Delilah Fuller", "Celie Bush"]),
           ("G", "4x400", ["River Gobel", "Maya Morales", "Celie Bush", "Lillian Weigle"]),
           ("B", "4x400", ["Landon Dennis", "Gideon Fisher", "Elijah Justice", "Chris Ingram"]),
           ("B", "4x100", ["Elijah Justice", "Jude Burke", "Jorge Marcial", "Gabe Holt"])]
EVN = {"100": "100m", "200": "200m", "400": "400m", "800": "800m", "1600": "1600m", "100H": "100m Hurdles", "110H": "110m Hurdles",
       "HJ": "High Jump", "LJ": "Long Jump", "SP": "Shot Put", "DT": "Discus", "4x100": "4×100 Relay", "4x400": "4×400 Relay"}
def ordn(n): return f"{n}{'th' if 10 < n % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"

HON = {}  # id -> list of {k, t, ev, note}
def hon(name, k, t, note=""): HON.setdefault(aid(name), []).append({"k": k, "t": t, "note": note})
def place_at(name, ev, mkey):
    for r in ATH.get(aid(name), {}).get("res", {}).get(ev, []):
        if r["m"] == mkey: return r
    return None

for name, evs in REGIONAL_Q.items():
    for e in evs:
        r = place_at(name, e, "reg")
        if r and r["pl"] == 1: continue  # champions get their own badge below
        note = f"{ordn(r['pl'])} · {r['mk']}" if r and r["pl"] else ("qualified, didn't compete" if not r or r["v"] is None else r["mk"])
        if (name, e) in NOTE_FIX: note = NOTE_FIX[(name, e)]
        hon(name, "regq", f"Regional qualifier · {EVN[e]}", note)
for g_, e, legs in RELAY_Q:
    rr = next((x for x in RELAYS if x["g"] == g_ and x["ev"] == e and x["m"] == "reg"), None)
    note = f"{ordn(rr['pl'])} · {rr['mk']}" if rr and rr["pl"] else "qualified, didn't compete"
    for n in legs: hon(n, "regq", f"Regional qualifier · {EVN[e]}", note)

hon("Lillian Weigle", "regc", "Regional Champion · 800m", "1st · 2:26.26")
hon("Lillian Weigle", "regc", "Regional Champion · 1600m", "1st · 5:14.20")
hon("Lillian Weigle", "stq", "State qualifier · 800m & 1600m", "IJH State Finals")
hon("Lillian Weigle", "allst", "JH All-State · 800m", "4th · 2:22.96")
hon("Lillian Weigle", "allst", "JH All-State · 1600m", "6th · 5:09.00")
hon("Lillian Weigle", "sr", "JH School Record · 800m", "2:22.96")
hon("Lillian Weigle", "sr", "JH School Record · 1600m", "5:09.00")

# WCJC medals (top 3)
for i_, a in ATH.items():
    for e, rs in a["res"].items():
        if e == "400 split": continue
        for r in rs:
            if r["m"] == "wcjc" and r["pl"] and r["pl"] <= 3:
                HON.setdefault(i_, []).append({"k": "conf" if r["pl"] > 1 else "confc", "t": f"WCJC {'Champion' if r['pl'] == 1 else ordn(r['pl'])} · {EVN.get(e, e)}", "note": r["mk"]})
for r in RELAYS:
    if r["m"] == "wcjc" and r["pl"] and r["pl"] <= 3:
        for n in r["legs"]: HON.setdefault(aid(n), []).append({"k": "conf" if r["pl"] > 1 else "confc", "t": f"WCJC {'Champion' if r['pl'] == 1 else ordn(r['pl'])} · {EVN[r['ev']]}", "note": r["mk"]})

# ---- per-athlete stats ----
def better(e, a, b): return a > b if e in FIELD else a < b
def pct(e, first, best): return round(((best - first) / first if e in FIELD else (first - best) / first) * 100, 1)

for i_, a in ATH.items():
    a["stats"] = {}
    for e, rs in a["res"].items():
        if e in ("400 split", "SP-4kg"): continue
        ok = [r for r in rs if r["v"] is not None]
        if not ok: continue
        best = ok[0]
        for r in ok:
            if better(e, r["v"], best["v"]): best = r
        s = {"n": len(ok), "first": ok[0]["mk"], "best": best["mk"], "bestM": best["m"], "bestD": best["d"]}
        # in-season PRs: times a mark beat everything before it that season
        run = ok[0]["v"]; sbs = 0
        for r in ok[1:]:
            if better(e, r["v"], run): sbs += 1; run = r["v"]
        s["sbs"] = sbs
        if len(ok) >= 2:
            s["imp"] = pct(e, ok[0]["v"], best["v"])
            d = abs(ok[0]["v"] - best["v"])
            s["impTxt"] = (f"+{int(d // 12)}' {d % 12:g}\"" if d >= 12 else f"+{d:g}\"") if e in FIELD else f"−{d:.2f}s"
        pr = a["prior"].get(e)
        if pr:
            last = pr[max(pr)]
            s["yoy"] = {"yr": last["yr"], "mk": last["mk"], "pct": pct(e, last["v"], best["v"])}
            s["lifetimePR"] = all(better(e, best["v"], p["v"]) for p in pr.values())
        a["stats"][e] = s
    a["prior"] = {e: sorted(v.values(), key=lambda x: x["yr"]) for e, v in a["prior"].items()}
    a["hon"] = HON.get(i_, [])

# ---- relay progressions (A relays only) ----
RELPROG = {}
for r in RELAYS:
    if r["ab"] == "A" and r["v"] is not None:
        RELPROG.setdefault(f"{r['g']}-{r['ev']}", []).append(r)
for k, rs in RELPROG.items():
    rs.sort(key=lambda x: x["d"])

# ---- team development metrics ----
ent = [(i_, a, e, s) for i_, a in ATH.items() for e, s in a["stats"].items() if "imp" in s]
def summ(rows):
    if not rows: return None
    imps = [s["imp"] for *_, s in rows]
    return {"n": len(rows), "improved": sum(1 for x in imps if x > 0), "median": round(st.median(imps), 1)}
by_group = {}
for row in ent: by_group.setdefault(GROUP[row[2]], []).append(row)
yoy = [(i_, a, e, s) for i_, a, e, s in ((i_, a, e, s) for i_, a in ATH.items() for e, s in a["stats"].items()) if "yoy" in s]
late = [s for _, a in ATH.items() for s in a["stats"].values() if s["n"] >= 3]
late_n = sum(1 for s in late if s["bestD"] >= "2026-05-07")
top_imp = {}
for gname, rows in by_group.items():
    rows2 = sorted([r for r in rows if r[3]["n"] >= 3], key=lambda r: -r[3]["imp"])[:3]
    top_imp[gname] = [{"id": r[0], "name": r[1]["name"], "linked": r[1]["linked"], "ev": r[2], "first": r[3]["first"], "best": r[3]["best"], "imp": r[3]["imp"], "impTxt": r[3]["impTxt"]} for r in rows2]
yoy_top = sorted(yoy, key=lambda r: -r[3]["yoy"]["pct"])[:6]
relay_imp = []
for k, rs in RELPROG.items():
    if len(rs) >= 2:
        b = min(rs, key=lambda x: x["v"])
        relay_imp.append({"k": k, "first": rs[0]["mk"], "best": b["mk"], "imp": pct("4x", rs[0]["v"], b["v"]), "d": round(rs[0]["v"] - b["v"], 2)})

METRICS = {
    "all": summ(ent), "groups": {k: summ(v) for k, v in by_group.items()},
    "yoy": {"n": len(yoy), "improved": sum(1 for r in yoy if r[3]["yoy"]["pct"] > 0), "median": round(st.median([r[3]["yoy"]["pct"] for r in yoy]), 1) if yoy else 0,
            "top": [{"id": r[0], "name": r[1]["name"], "linked": r[1]["linked"], "ev": r[2], "was": r[3]["yoy"]["mk"], "yr": r[3]["yoy"]["yr"], "now": r[3]["best"], "pct": r[3]["yoy"]["pct"]} for r in yoy_top]},
    "late": {"n": len(late), "late": late_n},
    "sbs": sum(s["sbs"] for _, a in ATH.items() for s in a["stats"].values()),
    "athletes": len(ATH), "topImp": top_imp, "relays": relay_imp,
}

# ---- top marks (season) ----
TOP = {}
for g_ in "GB":
    for e in ["100", "200", "400", "800", "1600", "100H", "110H", "HJ", "LJ", "SP", "DT"]:
        c = [(a, a["stats"][e]) for a in ATH.values() if a["g"] == g_ and e in a["stats"]]
        if not c: continue
        bv = None
        for a, s in c:
            v = val(e, s["best"])
            if bv is None or better(e, v, bv): bv = v
        TOP[f"{g_}-{e}"] = [{"id": aid(a["name"]), "name": a["name"], "linked": a["linked"], "mk": s["best"], "m": s["bestM"]} for a, s in c if val(e, s["best"]) == bv]
    for e in ["4x100", "4x400"]:
        rs = RELPROG.get(f"{g_}-{e}", [])
        if rs:
            b = min(rs, key=lambda x: x["v"]); TOP[f"{g_}-{e}"] = [{"mk": b["mk"], "legs": b["legs"], "m": b["m"]}]

TEAM = [  # team scores (coach's notes; regional/state are girls' points)
    {"m": "tec", "G": "2nd · 43–70", "B": "2nd · 11 pts"},
    {"m": "quad", "G": "2nd of 3 · 52", "B": "3rd of 3 · 21"},
    {"m": "inv", "G": "1st of 6 · 113", "B": "6th of 6 · 35", "gWin": True},
    {"m": "seeg", "G": "1st · 75–25", "B": "2nd · 43–57", "gWin": True},
    {"m": "del", "G": "1st · 71–28", "B": "1st · 78–21", "gWin": True, "bWin": True},
    {"m": "wcjc", "G": "4th of 6 · 72", "B": "6th of 6 · 4.5"},
    {"m": "reg", "G": "11th of 27 · 20", "B": "Qualifiers ran"},
    {"m": "state", "G": "29th of 62 · 8", "B": "—"},
]

URL = {"tec": "658950/results", "quad": "659976/results", "inv": "663658/results", "seeg": "665339/teamscores", "del": "666182/results",
       "wcjc": "667350/results", "reg": "666640/results", "state": "667634/results"}
out = {"meets": [{"d": d, "k": k, "s": s, "n": n, "url": "https://www.athletic.net/TrackAndField/meet/" + URL[k]} for d, k, s, n in MEETS], "team": TEAM, "athletes": ATH, "relays": RELAYS,
       "top": TOP, "metrics": METRICS, "evn": EVN, "sr": {"G-800": True, "G-1600": True}}
json.dump(out, open(OUT, "w"), separators=(",", ":"))
print("athletes", len(ATH), "unlinked", [a["name"] for a in ATH.values() if not a["linked"]], "relays", len(RELAYS))
print(json.dumps(METRICS, indent=1)[:3500])
