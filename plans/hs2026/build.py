"""Build hs2026.js (2026 HS season results, BC athletes only) from the raw athletic.net "team results" pastes in raw/.
Run: python3 plans/hs2026/build.py   (from the repo root). Add a meet: drop its paste in raw/ and add it to MEETS."""
import json, re, os
ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ROOT))

MEETS = [
  {"d": "2026-03-06", "k": "wlind", "s": "WL Individuals (indoor)", "n": "2026 WL Individuals (indoor, Purdue)", "host": "West Lafayette", "type": "indoor", "indoor": True,
   "scoreNote": "Indoor individual meet, no team scores. Indoor marks are kept apart from outdoor PRs", "raw": "2026-03-06-wl-individuals-indoor.txt", "fmt": "full"},
  {"d": "2026-03-12", "k": "wlhsr", "s": "WL HSR Qualifier (indoor)", "n": "2026 West Lafayette Hoosier State Relays Qualifier (indoor)", "host": "West Lafayette", "type": "indoor", "indoor": True,
   "scoreNote": "Indoor HSR qualifier, no team result used", "raw": "2026-03-12-wl-hsr-qualifier.txt", "fmt": "full"},
  {"d": "2026-03-28", "k": "hsrf", "s": "HSR Finals (indoor)", "n": "2026 Hoosier State Relays Small School Finals (indoor)", "host": "", "type": "indoor", "indoor": True,
   "url": "https://hsr.iatccc.org/wp-content/uploads/2026/03/2026-HSR-Small-School-Results.pdf",
   "scoreNote": "Only BC entry in the official results PDF: Maddie Peterson, girls 60m prelims. BC not in the team rankings",
   "manual": [{"g": "G", "e": "60", "pl": 20, "m": "8.31", "div": "prelim", "name": "Maddie Peterson", "cls": "SR"}]},
  {"d": "2026-04-07", "k": "seeg3", "s": "Seeger 3-way", "n": "Benton Central, Covington, Seeger 3-way", "host": "Seeger",
   "teams": {"B": [["Seeger", 281.5, 1], ["Benton Central", 130.5, 2], ["Covington", 48, 3]], "G": [["Benton Central", 278, 1], ["Seeger", 119, 2], ["Covington", 57, 3]]},
   "scoreNote": "Unofficial team scores computed from results (as sent by Coach Witt). Full all-teams results replace the earlier BC-only paste (2026-04-07-seeger-3way.txt)",
   "url": "https://in.milesplit.com/meets/730450-benton-central-covington-seeger-3-way-2026", "raw": "2026-04-07-seeger-3way-full.txt", "fmt": "full"},
  {"d": "2026-04-09", "k": "quad1", "s": "Home Quad", "n": "Benton Central Quad (Fountain Central, North Newton, South Newton)", "host": "Benton Central",
   "teams": {"G": [["Benton Central", 117], ["South Newton", 59], ["North Newton", 30], ["Fountain Central", 30]],
             "B": [["Benton Central", 76], ["North Newton", 61], ["South Newton", 52], ["Fountain Central", 49]]},
   "url": "https://websites.eventlink.com/s/benton-central-jr-sr-high-school/Article/125264", "raw": "2026-04-09-bc-quad.txt", "fmt": "full"},
  {"d": "2026-04-14", "k": "jeff", "s": "Jeff / Twin Lakes", "n": "Lafayette Jefferson, Twin Lakes, Benton Central (at Jeff)", "host": "Lafayette Jefferson",
   "teams": {"G": [["Lafayette Jefferson", 69], ["Benton Central", 66], ["Twin Lakes", 32]],
             "B": [["Lafayette Jefferson", 90.5], ["Twin Lakes", 56.5], ["Benton Central", 20]]},
   "scoreNote": "Team scores from the BC athletic site recap (Apr 15, 2026); boys BC 20 looks low against the results, verify if a better source turns up",
   "url": "https://websites.eventlink.com/s/benton-central-jr-sr-high-school/Article/127467", "raw": "2026-04-14-jeff-twinlakes.txt", "fmt": "full"},
  {"d": "2026-04-17", "k": "charger", "s": "Charger Relays",
   "n": "Charger Relays (at North Montgomery)", "host": "North Montgomery", "type": "relays",
   "scoreNote": "Relay-format invitational; no team scores yet", "raw": "2026-04-charger-relays.txt", "fmt": "full"},
  {"d": "2026-04-21", "k": "quad2", "s": "Home Quad 2", "n": "Benton Central Quad (Lafayette Central Catholic, Faith Christian, Attica)", "host": "Benton Central",
   "url": "https://websites.eventlink.com/s/benton-central-jr-sr-high-school/Article/129247", "raw": "2026-04-21-lcc-faith-attica.txt", "fmt": "full",
   "teams": {"G": [["Benton Central", 101, 1], ["Faith Christian School", 58, 2], ["Lafayette Central Catholic", 30, 3], ["Attica", 17, 4]],
             "B": [["Lafayette Central Catholic", 62, 1], ["Faith Christian School", 61, 2], ["Benton Central", 55, 3], ["Attica", 32, 4]]},
   "estimated": "Other teams' points re-scored from the results with 6-4-3-2-1 (reproduces BC girls' official 101 exactly; BC boys come out 57 vs official 55)",
   "scoreNote": "Official scores from the BC recap: girls won with 101; boys 3rd with 55 behind LCC (1st). Other teams' points and the boys' 2nd/4th not listed yet. The PTS column in the results is 10-8-6-5-4-3-2-1 invitational-style scoring, so summing it does NOT give the meet's team scores"},
  {"d": "2026-04-24", "k": "tlr", "s": "Twin Lakes Relays", "n": "Twin Lakes Relays (at Monticello)", "host": "Twin Lakes", "type": "relays",
   "teams": {"B": [["Twin Lakes", 105, 1], ["Rensselaer Central", 84, 2], ["Kankakee Valley", 68.5, 3], ["North Judson-San Pierre", 62.5, 4], ["Benton Central", 41.5, 5], ["Hebron", 27, 6], ["South Newton", 23, 7], ["Delphi Community", 11.5, 8]],
             "G": [["Kankakee Valley", 122.5, 1], ["Benton Central", 74, 2], ["Twin Lakes", 54, 3], ["Hebron", 53, 4], ["Rensselaer Central", 51.5, 5], ["South Newton", 39, 6], ["North Judson-San Pierre", 23, 7], ["Delphi Community", 7, 8]]},
   "scoreNote": "Unofficial team scores computed from results (as sent by Coach Witt). A few relay rows in the paste look like B/other-section entries mixed in (girls 4x400, boys 4x800); kept in field as-is",
   "raw": "2026-04-24-twin-lakes-relays.txt", "fmt": "full"},
  {"d": "2026-04-28", "dateNote": "date not confirmed (after the Apr 24 Twin Lakes Relays; the 2025 version was Apr 28-30)", "k": "quad3",
   "s": "Sheridan / CP / Delphi", "n": "Sheridan, Clinton Prairie, Delphi, Benton Central", "host": "",
   "teams": {"B": [["Benton Central", 82, 1], ["Clinton Prairie", 72, 2], ["Sheridan", 58, 3], ["Delphi Community", 18, 4]],
             "G": [["Benton Central", 115, 1], ["Sheridan", 55, 2], ["Delphi Community", 27, 3], ["Clinton Prairie", 13, 4]]},
   "estimated": "Team scores re-scored from the results with 6-4-3-2-1 quad scoring (no official scores found); results list places 1-4 only, so 5th-place points are missing",
   "scoreNote": "No team scores yet. Results list places 1-4 only (others '-'); most times are to the second",
   "raw": "2026-04-sheridan-cp-delphi.txt", "fmt": "list"},
  {"d": "2026-05-01", "k": "gene", "s": "Gene Edmonds Relays", "n": "Gene Edmonds Relays", "host": "", "type": "relays",
   "teams": {"B": [["Hanover Central", 87.66, 1], ["Rensselaer Central", 77.83, 2], ["Kankakee Valley", 77.5, 3], ["Twin Lakes", 76.5, 4], ["Benton Central", 34, 5], ["South Newton", 17.5, 6], ["North Newton", 12, 7]],
             "G": [["Hanover Central", 97, 1], ["Kankakee Valley", 94, 2], ["Benton Central", 66, 3], ["Rensselaer Central", 50.5, 4], ["Twin Lakes", 32.5, 5], ["South Newton", 21, 6], ["North Newton", 20, 7]]},
   "scoreNote": "Unofficial team scores computed from results (as sent by Coach Witt). Field marks of 1-0 = no height / no mark",
   "raw": "2026-05-01-gene-edmonds-relays.txt", "fmt": "full"},
  {"d": "2026-05-08", "k": "hcc", "s": "Hoosier Conference", "n": "2026 Hoosier Conference Championships (77th)", "host": "", "type": "conf",
   "teams": {"G": [["Hamilton Heights", 159, 1], ["West Lafayette", 134, 2], ["Western", 94.5, 3], ["Benton Central", 76, 4], ["Logansport", 70.5, 5], ["Rensselaer Central", 50, 6], ["Twin Lakes", 18, 7], ["Lafayette Central Catholic", 15, 8], ["Tipton", 5, 9]],
             "B": [["West Lafayette", 146, 1], ["Hamilton Heights", 102, 2], ["Western", 84, 3], ["Twin Lakes", 82, 4], ["Rensselaer Central", 66, 5], ["Logansport", 65, 6], ["Benton Central", 31, 7], ["Lafayette Central Catholic", 24, 8], ["Tipton", 21, 9]]},
   "scoreNote": "Team scores from the Hub's conference history. The paste's 'Results ...' sections repeat or fill in rows of the 'Complete ...' ones; duplicates dropped",
   "raw": "2026-05-08-hoosier-conference.txt", "fmt": "full"},
  {"d": "2026-05-12", "k": "logan", "s": "vs Logansport", "n": "Logansport vs Benton Central (Senior Night)", "host": "Benton Central",
   "teams": {"B": [["Benton Central", 250, 1], ["Logansport", 242, 2]], "G": [["Benton Central", 306, 1], ["Logansport", 193, 2]]},
   "scoreNote": "Unofficial team scores computed from results with 10-8-6-5-4-3-2-1 scoring (as sent by Coach Witt); BC won both",
   "raw": "2026-05-12-logansport.txt", "fmt": "full"},
  {"d": "2026-05-19", "k": "secg", "s": "Sectional (girls)", "n": "IHSAA Sectional 14 (Girls) at Harrison", "host": "Harrison", "type": "post", "gOnly": "G",
   "url": "https://in.milesplit.com/meets/735092-ihsaa-sectional-14-girls-2026", "sql": "IHSAA Sectional 14 (Girls)",
   "scoreNote": "From the scouting load (MileSplit). Team scores = official (points sum matches all 11 team totals)"},
  {"d": "2026-05-21", "k": "secb", "s": "Sectional (boys)", "n": "IHSAA Sectional 14 (Boys) at West Lafayette", "host": "West Lafayette", "type": "post", "gOnly": "B",
   "url": "https://in.milesplit.com/meets/735006-ihsaa-sectional-14-boys-2026", "sql": "IHSAA Sectional 14 (Boys)",
   "scoreNote": "From the scouting load (MileSplit). Team scores computed from the places; match the team scores Coach Witt sent (BC 8th, tied with Rossville, 15)"},
  {"d": "2026-05-26", "k": "regg", "s": "Regional (girls)", "n": "IHSAA Girls Regional 4 at Lafayette Jefferson", "host": "Lafayette Jefferson", "type": "post",
   "teams": {"G": [["Carmel", 116, 1], ["Hamilton Southeastern", 78, 2], ["Westfield", 56, 3], ["Harrison (West Lafayette)", 54, 4], ["Noblesville", 54, 4], ["Fishers", 49, 6], ["Hamilton Heights", 35, 7], ["Western", 30, 8], ["Northwestern", 28, 9], ["Guerin Catholic", 24, 10], ["Kokomo", 16, 11], ["West Lafayette", 15, 12], ["Faith Christian", 14, 13], ["Cass", 11, 14], ["North White", 11, 14], ["Lafayette Jefferson", 6, 16], ["Crawfordsville", 6, 16], ["Benton Central", 5, 18], ["Clinton Central", 3, 19], ["Lapel", 3, 19], ["McCutcheon", 3, 19], ["Frontier", 2, 22], ["Lafayette Central Catholic", 2, 22], ["Logansport", 2, 22], ["Tri-County", 1, 25]]},
   "scoreNote": "Team scores from the meet's team rankings (as sent by Coach Witt). Results are FAT (the 'a' suffix dropped)",
   "raw": "2026-05-26-girls-regional.txt", "fmt": "hytek"},
]
TEAMS = ["West Lafayette", "Western", "Hamilton Heights", "Logansport", "Tipton", "Hanover Central", "Sheridan", "Clinton Prairie", "Delphi", "Rensselaer Central", "Kankakee Valley", "North Judson-San Pierre", "Hebron", "Delphi Community", "Lafayette Central Catholic", "Faith Christian School", "Attica", "Lafayette Jefferson", "Twin Lakes", "Benton Central", "Fountain Central", "North Newton", "South Newton", "Seeger", "Covington"]
# name fixes for typos in the pasted results
FIX = {"Madeline (Maddie) Peterso": "Maddie Peterson", "Madeline Maddie) Peter": "Maddie Peterson", "Keegan Strickland": "Keagan Strickland", "Cece Fisher": "Cecelia Fisher"}
EV = {"100 Meter Dash":"100","200 Meter Dash":"200","400 Meter Dash":"400","800 Meter Run":"800","1600 Meter Run":"1600","3200 Meter Run":"3200",
      "100 Meter Hurdles":"100H","110 Meter Hurdles":"110H","300 Meter Hurdles":"300H","High Jump":"HJ","Long Jump":"LJ","Pole Vault":"PV",
      "Shot Put":"SP","Discus":"DT","4x100 Meter Relay":"4x100","4x200 Meter Relay":"4x200","4x400 Meter Relay":"4x400","4x800 Meter Relay":"4x800",
      "55 Meter Dash":"55","55 Meter Hurdles":"55H","4x100 Shuttle Hurdle Relay":"SHR","800 Meter Sprint Medley Relay":"SMR800","1600 Meter Sprint Medley Relay":"SMR1600","Distance Medley Relay":"DMR"}
RELAY = lambda e: e.startswith("4x") or e in ("SHR","SMR800","SMR1600","DMR")
CLS = {"FR":9,"SO":10,"JR":11,"SR":12,"8":8,"7":7}   # a JH kid in an HS race shows as "8"

html = open(os.path.join(REPO, "index.html")).read()
ath = {}
for m in re.finditer(r'\{"id": "(hs-[^"]+)"(?:, "aka": \[([^\]]*)\])?, "name": "([^"]+)"', html):
    for n in [m.group(3)] + re.findall(r'"([^"]+)"', m.group(2) or ""):
        ath[n.lower()] = m.group(1)

def secs(mark):
    p = mark.split(":"); return round(sum(float(x) * 60 ** i for i, x in enumerate(reversed(p))), 2)
def feet(mark):
    f, i = mark.split("-"); return round(int(f) * 12 + float(i), 2)   # inches

out = []
for M in MEETS:
    L = [l.strip() for l in open(os.path.join(ROOT, "raw", M["raw"])).read().splitlines()] if M.get("raw") else []
    i, rows, field = 0, [], []
    if L and L[0].startswith("ys "): L[0] = "Bo" + L[0]   # first header lost its "Bo" in the copy
    if M.get("manual"):
        for r in M["manual"]: rows.append(dict(r, v=secs(r["m"]) if ":" in r["m"] or "." in r["m"] else feet(r["m"]), gr=CLS.get(r.get("cls")), id=ath.get(r["name"].lower())))
        L = []
    elif M.get("fmt") == "hytek":   # Hy-Tek printout: "Girls Results 100 Meters Finals", rows " 1 Name 12 Team 12.18a", relays " 1 Team 47.78a" + leg lines
        HN = {"100 Meters":"100","200 Meters":"200","400 Meters":"400","800 Meters":"800","1600 Meters":"1600","3200 Meters":"3200","100m Hurdles":"100H","110m Hurdles":"110H",
              "300m Hurdles":"300H","4x100 Relay":"4x100","4x200 Relay":"4x200","4x400 Relay":"4x400","4x800 Relay":"4x800","Shot Put":"SP","Discus":"DT","High Jump":"HJ","Long Jump":"LJ","Pole Vault":"PV"}
        e = None
        for l in L:
            h = re.match(r"(Boys|Girls) Results (.+?)(?: (Finals|Preliminaries))?$", l)
            if h: g, e, div = h.group(1)[0], HN.get(h.group(2)), ("prelim" if h.group(3) == "Preliminaries" else None); continue
            if not e: continue
            m = re.match(r"(\d+) (.+) (\d+:\d+\.\d+|\d+\.\d+|\d+-[\d.]+)a?$", l)
            if not m: continue
            pl, body, mark = int(m.group(1)), m.group(2), m.group(3)
            if RELAY(e): who, gr, team = None, None, body
            else:
                b = body.split(); gi = next(k for k in range(1, len(b)) if re.fullmatch(r"\d{1,2}", b[k]))
                who, gr, team = FIX.get(" ".join(b[:gi]), " ".join(b[:gi])), int(b[gi]), " ".join(b[gi+1:])
            fieldev = e in ("HJ","LJ","PV","SP","DT")
            if fieldev and re.fullmatch(r"\d+-\d+\.\d0", mark): mark = mark[:-1].rstrip("0").rstrip(".")   # 48-8.50 -> 48-8.5
            r = {"g": g, "e": e, "pl": pl, "m": mark, "v": feet(mark) if fieldev else secs(mark)}
            if div: r["div"] = div
            if team == "Benton Central":
                if who is None: r["relay"] = True; r["legs"] = None
                else: r.update({"name": who, "cls": {9:"FR",10:"SO",11:"JR",12:"SR"}.get(gr), "gr": gr, "id": ath.get(who.lower())})
                rows.append(r)
            else: field.append(r | ({"team": team} if who is None else {"name": who, "team": team}))
        L = []
    elif M.get("sql"):   # results already loaded into scouting: read them back out of supabase/migrations/002_load_2026_hs_results.sql
        SQL = open(os.path.join(REPO, "supabase", "migrations", "002_load_2026_hs_results.sql")).read()
        a = SQL.index("-- " + M["sql"] + " ·"); b = SQL.find("\n-- ", a + 5); part = SQL[a: b if b > 0 else None]
        RE = {"F": None, "P": "prelim"}; tot = {}
        for mm in re.finditer(r",'(\{\"event\".*?\})','", part):
            j = json.loads(mm.group(1).replace("''", "'")); e = EV.get(j["event"])
            if not e: continue
            fieldev = e in ("HJ","LJ","PV","SP","DT"); mark = j["mark"]
            try: v = feet(mark) if fieldev else secs(mark)
            except Exception: continue
            r = {"g": j["gender"], "e": e, "pl": int(j["place"]) if str(j.get("place","")).isdigit() else None, "m": mark, "v": v}
            if RE.get(j.get("round")): r["div"] = RE[j["round"]]
            if j.get("points"): r["pts"] = float(j["points"]); tot[j["school"]] = tot.get(j["school"], 0) + float(j["points"])
            team = j["school"]
            if team == "Benton Central":
                if RELAY(e): r["relay"] = True; r["legs"] = None
                else:
                    who = FIX.get(j["athlete"], j["athlete"]); gr = int(j["grade"]) if str(j.get("grade","")).isdigit() else None
                    r.update({"name": who, "cls": {9:"FR",10:"SO",11:"JR",12:"SR"}.get(gr), "gr": gr, "id": ath.get(who.lower())})
                rows.append(r)
            else: field.append(r | ({"team": team} if RELAY(e) else {"name": j["athlete"], "team": team}))
        T = sorted(tot.items(), key=lambda x: -x[1]); pl = 0; last = None
        for k, (team, pts) in enumerate(T):
            if pts != last: pl, last = k + 1, pts
            T[k] = [team, int(pts) if pts == int(pts) else pts, pl]
        M["teams"] = {M["gOnly"]: T}
        L = []
    elif M.get("fmt") == "list":   # "Boys 100m Athlete: Team: Result: Place:" sections, rows "Name Team Result Place" (relays: "- Team Result Place")
        TABBR = {"CP": "Clinton Prairie", "Delphi": "Delphi Community"}
        def ev(n):
            n = re.sub(r"\b(relay|run|dash)\b", "", n.lower()).replace("meter", "").strip()
            n = re.sub(r"^(\d+)m\b", r"\1", n).strip()
            return {"100":"100","200":"200","400":"400","800":"800","1600":"1600","3200":"3200","110 hurdles":"110H","100 hurdles":"100H","300 hurdles":"300H",
                    "4x100":"4x100","4x200":"4x200","4x400":"4x400","4x800":"4x800","4x800m":"4x800","4x100m":"4x100","4x400m":"4x400",
                    "high jump":"HJ","long jump":"LJ","pole vault":"PV","shot":"SP","shot put":"SP","discus":"DT"}.get(n)
        txt = open(os.path.join(ROOT, "raw", M["raw"])).read()
        parts = re.split(r"(?i)\b(boys|girls)\s+(.+?)\s+Athlete:\s*Team:\s*Result:\s*Place:", txt)
        mk = r"(\d+'[\d.]+\"|\d+:\d+(?:\.\d+)?|\d+\.\d+)"
        tre = "|".join(sorted(["Benton Central", "Sheridan", "CP", "Delphi"], key=len, reverse=True))
        for k in range(1, len(parts), 3):
            g, e = parts[k][0].upper(), ev(parts[k+1])
            if not e: print("skip section:", parts[k+1]); continue
            for m in re.finditer(r"(-|[A-Z][\w.'\- ]*?)\s+(" + tre + r")\s+" + mk + r"\s*(\d+|-)?(?=\s|$|[A-Z])", parts[k+2]):
                who, team, mark, pl = m.group(1).strip(), TABBR.get(m.group(2), m.group(2)), m.group(3), m.group(4)
                if "'" in mark: f, inch = mark.rstrip('"').split("'"); mark = f"{f}-{inch}"
                fieldev = e in ("HJ","LJ","PV","SP","DT")
                r = {"g": g, "e": e, "pl": int(pl) if pl and pl != "-" else None, "m": mark, "v": feet(mark) if fieldev else secs(mark)}
                if team == "Benton Central":
                    if who == "-": r["relay"] = True; r["legs"] = None
                    else: r.update({"name": who, "cls": None, "gr": None, "id": ath.get(who.lower())})
                    rows.append(r)
                else: field.append(r | ({"team": team} if who == "-" else {"name": who, "team": team}))
        L = []
    elif M.get("fmt") == "full":
        g = e = None
        div = "V"; cols = []; tally = {}
        for l in L:
            if not l: continue
            if not re.match(r"\d", l) and not l.startswith("PLACE"):   # a section header; anything we can't read is skipped whole
                h = re.match(r"(?:Complete |Results )?(?:(V|JV|Varsity|Freshman) )?(Boys|Girls) (.+?)(?: (Finals|Prelims))?$", l)
                if h and h.group(3) in EV:
                    g, e = h.group(2)[0], EV[h.group(3)]
                    div = {"JV": "JV", "V": "V-sec", "Varsity": "V", "Freshman": "FR"}.get(h.group(1), "V")   # "V" with heats = a sections race, not the final
                    if h.group(4) == "Prelims": div = "prelim"
                else: e = None; print("skip section:", l)
                continue
            if e is None: continue
            if l.startswith("PLACE"): cols = l.split()[l.split().index("MARK") + 1:]; continue   # e.g. [], ["HEAT"], ["PTS"], ["PTS","HEAT"]
            t = l.split(); fieldev = e in ("HJ","LJ","PV","SP","DT")
            ht = pts = None; extra = []
            MK = re.compile(r"\d+:\d+(\.\d+)?|\d+\.\d+|\d+-[\d.]+")
            for k in range(min(len(cols), len(t) - 2), 0, -1):   # the mark is the last mark-shaped token with only numbers after it
                if MK.fullmatch(t[-k - 1]) and all(re.fullmatch(r"\d+(\.\d+)?", x) for x in t[-k:]): extra = t[-k:]; t = t[:-k]; break
            if extra:   # fewer numbers than columns = no points scored; the heat is always last
                if "HEAT" in cols: ht = int(extra.pop())
                if extra and "PTS" in cols: pts = float(extra.pop())
            mark = t[-1]
            try: v = feet(mark) if fieldev else secs(mark)
            except Exception: print("BAD", M["s"], l, cols); raise
            pl = int(t[0]); body = " ".join(t[1:-1])
            if fieldev and mark == "1-0": mark, v, pl = "NH", None, None   # results list no-height / no-mark as 1-0
            if RELAY(e): who, cls, team = None, None, body
            else:
                b = body.split(); ci = next((k for k in range(1, len(b)) if b[k] in CLS), None)
                if ci is not None: who, cls, team = " ".join(b[:ci]), b[ci], " ".join(b[ci+1:])
                else:   # no class listed: find the team from the known list
                    team = next(T for T in TEAMS if body.endswith(" " + T)); who, cls = body[:len(body) - len(team)].strip(), None
                who = FIX.get(who, who)
            r = {"g": g, "e": e, "pl": pl, "m": mark, "v": v}
            if div != "V": r["div"] = div
            if ht: r["heat"] = ht
            if pts: r["pts"] = pts; tally.setdefault(g, {}); tally[g][team] = tally[g].get(team, 0) + pts
            if team == "Benton Central":
                if who is None: r["relay"] = True; r["legs"] = None
                else: r.update({"name": who, "cls": cls, "gr": CLS.get(cls), "id": ath.get(who.lower())})
                rows.append(r)
            else: field.append(r | ({"team": team} if who is None else {"name": who, "cls": cls, "team": team}))
        seen = set(); dd = lambda R: [r for r in R if not ((k := (r["g"], r["e"], r.get("div"), r.get("name") or r.get("team"), r["m"])) in seen or seen.add(k))]
        rows, field = dd(rows), dd(field)
        L = []
    while i < len(L):
        if L[i] in ("Girls", "Boys"):
            g = "G" if L[i] == "Girls" else "B"; who = L[i+1]
            if who == "Relay Team": cls, i = None, i + 3
            else: cls, i = L[i+2], i + 4
            while i < len(L) and L[i] not in ("Girls", "Boys"):
                p = L[i].split("\t")
                if len(p) >= 3 and p[1] in EV:
                    e = EV[p[1]]; field = e in ("HJ","LJ","PV","SP","DT")
                    r = {"g": g, "e": e, "pl": int(re.sub(r"\D", "", p[0]) or 0), "m": p[2], "v": feet(p[2]) if field else secs(p[2]), "sec": p[3] if len(p) > 3 else ""}
                    if who == "Relay Team": r["relay"] = True; r["legs"] = None   # legs not known
                    else: r.update({"name": who, "cls": cls, "gr": CLS.get(cls), "id": ath.get(who.lower())})
                    rows.append(r)
                else: print("skip:", L[i])
                i += 1
        else: print("skip:", L[i]); i += 1
    # two relay teams in one event: faster = A, the rest B
    for g in "GB":
        for e in {r["e"] for r in rows if r.get("relay") and r["g"] == g}:
            T = sorted([r for r in rows if r.get("relay") and r["g"] == g and r["e"] == e], key=lambda r: r["v"])
            if len(T) > 1:
                for j, r in enumerate(T): r["team"] = "AB"[min(j, 1)]
    out.append({k: v for k, v in M.items() if k not in ("raw", "fmt", "sql", "gOnly", "manual")} | {"rows": rows} | ({"field": field} if field else {}))
    print(M["s"], len(rows), "rows;", "no roster match:", sorted({r["name"] for r in rows if "name" in r and not r["id"]}))

js = f"""/* BC Track Hub · 2026 High School season results (spring 2026), Benton Central athletes only.
   Stored now, shown later: Coach Witt is sending each 2026 HS meet; the HS season page and athlete-page panels get built from this.
   rows = BC results; field = the other teams' results (when sent), for meet context and opponent comparisons. teams = team scores.
   Relay legs aren't known for 2026 (legs: null). When we ran two relays in one event, the faster is team A.
   Relay events: 4x100/4x200/4x400/4x800, SHR = 4x100 shuttle hurdles, SMR800 = 800m sprint medley, DMR. div "FR" = freshman race.
   div: "prelim" = prelim round (the final is the no-div row). "JV" = JV race, "V-sec" = varsity sections race (not the final); no div = varsity final. heat = heat number when listed.
   id = athlete page (null = graduated / not on the current roster). v = seconds (running) or inches (field).
   Generated by plans/hs2026/build.py from the pastes in plans/hs2026/raw/. Rebuild instead of hand-editing.
   2026 HS team record: Coach Witt was NOT the HS head coach in 2026, so this never counts toward his coaching record (coach.js).
   type "relays" = relay-format invitational; HS26.record() keeps those in their own category (record().relays), apart from duals/tris/quads (record().dual); type "conf" (Hoosier Conference) goes in record().conf.
   type "indoor" (indoor individual meets, indoor: true) has no team result.
   type "post" (sectional/regional/state) counts only as places (record().post), never wins/losses.
   teams[g] = [[team, points or null, place or null], ...]. HS26.record() = head-to-head W-L by gender: by place when known
   (BC 1st beats everyone), else by points; opponents we can't settle yet are listed in pending, not counted. */
window.HS26 = {{coach: "not Coach Witt (2026 HS)", countsForCoachRecord: false, meets: {json.dumps(out, separators=(',', ':'))}}};
window.HS26.record = function(){{
  // duals / tris / quads and relay invitationals (type "relays") are kept as separate records
  const blank = () => ({{w: 0, l: 0, t: 0, beat: {{}}, lostTo: {{}}, pending: []}});
  const R = {{dual: {{G: blank(), B: blank()}}, relays: {{G: blank(), B: blank()}}, conf: {{G: blank(), B: blank()}}, post: {{G: [], B: []}}}};
  window.HS26.meets.forEach(m => ["G", "B"].forEach(g => {{
    const T = (m.teams || {{}})[g]; if (!T) return; const bc = T.find(x => x[0] === "Benton Central"); if (!bc) return;
    if (m.type === "indoor") return;
    if (m.type === "post") {{ R.post[g].push({{meet: m.s, place: bc[2], of: T.length, pts: bc[1]}}); return; }}
    const r = R[m.type === "relays" ? "relays" : m.type === "conf" ? "conf" : "dual"][g];
    T.forEach(([team, pts, pl]) => {{ if (team === "Benton Central") return;
      let res = null;   // 1 win, -1 loss, 0 tie
      if (bc[2] === 1 && pl !== 1) res = 1;
      else if (bc[2] != null && pl != null) res = Math.sign(pl - bc[2]);
      else if (bc[1] != null && pts != null) res = Math.sign(bc[1] - pts);
      if (res === 1) {{ r.w++; r.beat[team] = (r.beat[team] || 0) + 1; }} else if (res === -1) {{ r.l++; r.lostTo[team] = (r.lostTo[team] || 0) + 1; }}
      else if (res === 0) r.t++; else r.pending.push(m.s + " vs " + team); }}); }}));
  return R;
}};

"""
open(os.path.join(REPO, "hs2026.js"), "w").write(js)
