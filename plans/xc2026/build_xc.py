"""Fall 2026 JH cross country → one data object for the Track Hub (xc2026.js).
Usage: python3 -I build_xc.py RAW_TXT HUB_INDEX OUT_JSON
Grid columns were matched to meets by BC's top-5 average (WCJC 11:47.2 / 14:25.2, Fountain Central 11:27.1,
State team time 1:00:20, LCC 12:41 / 15:56; Carroll = the girls' meet without Celie)."""
import re, json, sys, statistics as st

RAW, HUB, OUT = sys.argv[1:4]
MEETS = [  # grid column order
    ("2026-08-18", "tri", "WL / Klondike", "vs West Lafayette & Klondike", "https://www.athletic.net/CrossCountry/meet/280010/info"),
    ("2026-08-29", "mav", "Mav Stampede", "Mav Stampede (Wea Ridge)", "https://my.raceresult.com/415092/"),
    ("2026-09-12", "ren", "Rensselaer", "Rensselaer Invitational", "https://www.athletic.net/CrossCountry/meet/282005/info"),
    ("2026-09-14", "car", "Carroll", "Carroll Invitational", "https://www.athletic.net/CrossCountry/meet/284877/info"),
    ("2026-09-17", "lcc", "LCC Invite", "Lafayette Central Catholic Invitational", "https://in.milesplit.com/meets/775578-lcc-ms-invite-2026/results?type=formatted&event=3000m&division=Complete&view=team"),
    ("2026-09-22", "cc", "City/County", "Greater Lafayette City/County", "https://www.athletic.net/CrossCountry/meet/285456/info"),
    ("2026-09-26", "wcjc", "WCJC", "WCJC Championships", "https://www.athletic.net/CrossCountry/meet/286322/info"),
    ("2026-09-29", "fc", "Fountain Central", "Fountain Central JH Invitational", "https://www.athletic.net/CrossCountry/meet/286788/info"),
    ("2026-10-03", "state", "State", "IMSCCC State Meet", "https://www.athletic.net/CrossCountry/meet/286643/info"),
]
BC = "Benton Central"
TEAMS = {  # finish order, points; type reg = counts for W-L
    "tri": {"type": "reg", "B": [["West Lafayette", 21], ["Klondike", 59], [BC, 90]], "G": [["West Lafayette", 19], [BC, 78], ["Klondike", 106]]},
    "mav": {"type": "reg", "B": [["West Lafayette", 29], ["East Tipp", 85], ["Battle Ground", 89], ["Danville", 122], ["Klondike", 150], ["Lafayette Central Catholic", 195], [BC, 205], ["Clinton Central", 258], ["Greencastle", 268], ["Southwestern", 290], ["Wea Ridge", 310], ["Faith Christian", 320], ["Clinton Prairie", 340], ["Tecumseh", 353], ["Wainwright", 389], ["Lebanon", 412]],
            "G": [["West Lafayette", 41], ["Battle Ground", 111], ["Clinton Central", 112], ["East Tipp", 119], ["Greencastle", 119], ["Danville", 156], ["Faith Christian", 219], [BC, 229], ["Lebanon", 243], ["Clinton Prairie", 254], ["Lafayette Central Catholic", 258], ["Tecumseh", 271], ["Wea Ridge", 285], ["Southwestern", 308]]},
    "ren": {"type": "none", "B": {"note": "Scored by grade, no team results"}, "G": {"note": "Scored by grade, no team results"}},
    "car": {"type": "reg", "inv": True, "B": [[BC, 35], ["Clinton Central", 45], ["Clinton Prairie", 64], ["Lewis Cass", 82], ["Acacia Academy", 114], ["Eastern", 162]],
            "G": [["Clinton Central", 32], ["Clinton Prairie", 75], ["Eastern", 80], [BC, 85], ["Acacia Academy", 98]], "gNote": "without Celie Bush"},
    "lcc": {"type": "reg", "B": [["West Lafayette", 25], ["East Tipp", 73], ["Battle Ground", 82], ["Klondike", 122], ["Western", 181], ["Lafayette Central Catholic", 203], [BC, 206], ["Rossville", 260], ["Wea Ridge", 270], ["Clinton Central", 275], ["Southwestern", 293], ["Tecumseh", 318], ["Seeger", 359], ["Faith Christian", 398], ["Wainwright", 421], ["Lafayette Christian", 427], ["Roosevelt", 457]],
            "G": [["West Lafayette", 58], ["Battle Ground", 75], ["East Tipp", 80], ["Clinton Central", 107], ["Tecumseh", 211], ["Lafayette Central Catholic", 231], ["Lafayette Christian", 235], ["Western", 237], ["Klondike", 246], [BC, 250], ["Roosevelt", 260], ["Faith Christian", 276], ["Southwestern", 296], ["Wea Ridge", 317]]},
    "cc": {"type": "reg", "B": [["West Lafayette", 29], ["East Tipp", 56], ["Battle Ground", 75], ["Klondike", 127], ["Lafayette Central Catholic", 169], [BC, 170], ["Southwestern", 181], ["Wea Ridge", 207], ["Tecumseh", 233], ["Faith Christian", 271], ["Wainwright", 318], ["Lafayette Christian", 367]],
           "G": [["West Lafayette", 52], ["East Tipp", 58], ["Battle Ground", 71], ["Faith Christian", 160], ["Tecumseh", 163], [BC, 188], ["Klondike", 203], ["Lafayette Central Catholic", 208], ["Fountain Central", 209], ["Wea Ridge", 223], ["Southwestern", 237]]},
    "wcjc": {"type": "champ", "conf": True, "B": [["West Lafayette", 16], [BC, 57], ["Lafayette Central Catholic", 83], ["Rensselaer", 108], ["Tecumseh", 128], ["Roosevelt", 132]],
             "G": [["West Lafayette", 22], ["Rensselaer", 67], [BC, 95], ["Roosevelt", 98], ["Lafayette Central Catholic", 113], ["Tecumseh", 114]]},
    "fc": {"type": "reg", "inv": True, "B": [[BC, 32], ["Bethesda Christian", 41], ["Tecumseh", 98], ["Seeger", 108], ["Parke Heritage", 128], ["South Vermillion", 148], ["Bismarck-Henning", 158], ["Riverton Parke", 189], ["North Vermillion", 254]],
           "G": [["Bethesda Christian", 47], ["Attica", 67], ["South Vermillion", 84], [BC, 92], ["Tecumseh", 99], ["Fountain Central", 112], ["North Vermillion", 197], ["Riverton Parke", 211], ["Parke Heritage", 222]]},
    "state": {"type": "champ", "post": True, "B": {"pl": 36, "of": 54, "pts": 969, "ahead": 18, "team": True, "teamTime": "1:00:20", "avg": "12:04.0"}, "G": {"note": "Josie Adams qualified as an individual"}},
}

hub = open(HUB, encoding="utf-8").read()
IDS = {m.group(2): m.group(1) for m in re.finditer(r'\{"id": "([^"]+)"[^\n]*?"name": "([^"]+)"', hub)}
for m in re.finditer(r'\{"id": "([^"]+)", "aka": \[([^\]]*)\], "name": "([^"]+)"', hub):
    for alias in re.findall(r'"([^"]+)"', m.group(2)): IDS.setdefault(alias, m.group(1))
def aid(n): return IDS.get(n) or ("x-" + n.lower().replace(" ", "-"))
def sec(t): m, s = t.split(":"); return int(m) * 60 + float(s)
def fmt(v): return f"{int(v // 60)}:{v % 60:04.1f}"

lines = open(RAW, encoding="utf-8").read().splitlines()
start = next(i for i, l in enumerate(lines) if l.startswith("Results grid"))
RUN = {}; g = None; grade = None
for l in lines[start:]:
    s = l.strip().strip('"')
    if s.startswith("Boys"): g = "B"
    if s.startswith("Girls"): g = "G"
    m = re.match(r'^"?(?:Boys\s*|Girls:?)?(\d|-)(?:\s+\d+)?\s*$', l.strip())
    if m: grade = None if m.group(1) == "-" else int(m.group(1)); continue
    if "\t" in l and re.search(r"\d+:\d\d\.\d", l):
        c = l.split("\t"); name = c[0].strip()
        res = []
        for i, x in enumerate(c[1:10]):
            x = x.strip()
            if x and x[0].isdigit():
                t = x.split()[0]; res.append({"m": MEETS[i][1], "mk": t, "v": sec(t)})
        a = RUN.setdefault(aid(name), {"name": name, "g": g, "gr": grade, "res": res, "linked": name in IDS})

# per-runner stats
for a in RUN.values():
    r = a["res"]; best = min(r, key=lambda x: x["v"])
    run = r[0]["v"]; sbs = 0
    for x in r[1:]:
        if x["v"] < run: sbs += 1; run = x["v"]
    a["stats"] = {"n": len(r), "first": r[0]["mk"], "best": best["mk"], "bestM": best["m"], "sbs": sbs,
                  "drop": round(r[0]["v"] - best["v"], 1), "pct": round((r[0]["v"] - best["v"]) / r[0]["v"] * 100, 1) if len(r) > 1 else None}

# team top-5 average + 1-5 spread per meet (from the grid)
PACK = {}
for g in "BG":
    for d, k, *_ in MEETS:
        t = sorted(x["v"] for a in RUN.values() if a["g"] == g for x in a["res"] if x["m"] == k)
        if len(t) >= 5: PACK.setdefault(g, []).append({"m": k, "avg": round(sum(t[:5]) / 5, 1), "avgTxt": fmt(sum(t[:5]) / 5), "spread": round(t[4] - t[0], 1), "spreadTxt": fmt(t[4] - t[0]), "n": len(t)})

# honors
HON = {}
def hon(name, k, t, note=""): HON.setdefault(aid(name), []).append({"k": k, "t": t, "note": note})
for a in RUN.values():
    if a["g"] == "B" and any(x["m"] == "state" for x in a["res"]):
        hon(a["name"], "stq", "State qualifier · Boys team", "36th of 54 teams")
hon("Josie Adams", "stq", "State qualifier · Individual", "IMSCCC State Meet")
# All-Conference = top 15 scoring position at WCJC (no JV race, so non-scoring runners are left out)
for n, pl in [("Wyatt Weigle", 7), ("Wesley Weigle", 10), ("Graysson Freeman-Rider", 11), ("Jorge Marcial", 14), ("Luke Rayman", 15), ("Josie Adams", 10), ("Celie Bush", 15)]:
    hon(n, "allc", "All-Conference · WCJC", f"{pl}{'th' if pl > 3 else {1: 'st', 2: 'nd', 3: 'rd'}[pl]} scoring place")
hon("Wyatt Weigle", "sr", "JH XC School Record · 3K", "10:41.4 (Fountain Central)")
for m in [("Rensselaer Invitational", "6th grade race"), ("Carroll Invitational", ""), ("Fountain Central JH Invitational", "")]:
    hon("Wyatt Weigle", "ichamp", f"Individual champion · {m[0]}", m[1])
for a in RUN.values(): a["hon"] = HON.get(aid(a["name"]), [])

# metrics
ents = [a for a in RUN.values() if a["stats"]["pct"] is not None]
late = [a for a in RUN.values() if a["stats"]["n"] >= 3]
METRICS = {"runners": len(RUN), "improved": sum(1 for a in ents if a["stats"]["drop"] > 0), "n": len(ents),
           "medianDrop": round(st.median([a["stats"]["drop"] for a in ents]), 1),
           "sbs": sum(a["stats"]["sbs"] for a in RUN.values()),
           "late": sum(1 for a in late if a["stats"]["bestM"] in ("wcjc", "fc", "state")), "lateN": len(late)}

# small-school state standard: team top-5 average under 12:15 (boys) / 13:30 (girls)
STD = {"B": 735.0, "G": 810.0}
PRAVG = {}
for g in "BG":
    prs = sorted(sec(a["stats"]["best"]) for a in RUN.values() if a["g"] == g)[:5]
    v = sum(prs) / 5; PRAVG[g] = {"avg": round(v, 1), "avgTxt": fmt(v), "std": STD[g], "stdTxt": fmt(STD[g]), "under": sum(1 for p in PACK[g] if p["avg"] < STD[g]), "meets": len(PACK[g])}
METRICS["prAvg"] = PRAVG
out = {"meets": [{"d": d, "k": k, "s": s, "n": n, "url": u} for d, k, s, n, u in MEETS], "teams": TEAMS, "runners": RUN, "pack": PACK, "metrics": METRICS}
json.dump(out, open(OUT, "w"), separators=(",", ":"))
print(len(RUN), "runners; unlinked:", [a["name"] for a in RUN.values() if not a["linked"]])
print({g: [(p["m"], p["avgTxt"], p["spreadTxt"]) for p in v] for g, v in PACK.items()})
print(METRICS)
print({a["name"]: (a["g"], a["gr"], a["stats"]["first"], a["stats"]["best"]) for a in RUN.values()})
