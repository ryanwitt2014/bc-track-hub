"""Build hs2026.js (2026 HS season results, BC athletes only) from the raw athletic.net "team results" pastes in raw/.
Run: python3 plans/hs2026/build.py   (from the repo root). Add a meet: drop its paste in raw/ and add it to MEETS."""
import json, re, os
ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ROOT))

MEETS = [
  {"d": "2026-04-07", "k": "seeg3", "s": "Seeger 3-way", "n": "Benton Central, Covington, Seeger 3-way", "host": "Seeger",
   "url": "https://in.milesplit.com/meets/730450-benton-central-covington-seeger-3-way-2026", "raw": "2026-04-07-seeger-3way.txt"},
  {"d": "2026-04-09", "k": "quad1", "s": "Home Quad", "n": "Benton Central Quad (Fountain Central, North Newton, South Newton)", "host": "Benton Central",
   "teams": {"G": [["Benton Central", 117], ["South Newton", 59], ["North Newton", 30], ["Fountain Central", 30]],
             "B": [["Benton Central", 76], ["North Newton", 61], ["South Newton", 52], ["Fountain Central", 49]]},
   "url": "https://websites.eventlink.com/s/benton-central-jr-sr-high-school/Article/125264", "raw": "2026-04-09-bc-quad.txt", "fmt": "full"},
]
# name fixes for typos in the pasted results
FIX = {"Madeline Maddie) Peter": "Maddie Peterson", "Keegan Strickland": "Keagan Strickland"}
EV = {"100 Meter Dash":"100","200 Meter Dash":"200","400 Meter Dash":"400","800 Meter Run":"800","1600 Meter Run":"1600","3200 Meter Run":"3200",
      "100 Meter Hurdles":"100H","110 Meter Hurdles":"110H","300 Meter Hurdles":"300H","High Jump":"HJ","Long Jump":"LJ","Pole Vault":"PV",
      "Shot Put":"SP","Discus":"DT","4x100 Meter Relay":"4x100","4x200 Meter Relay":"4x200","4x400 Meter Relay":"4x400","4x800 Meter Relay":"4x800"}
CLS = {"FR":9,"SO":10,"JR":11,"SR":12}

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
    L = [l.strip() for l in open(os.path.join(ROOT, "raw", M["raw"])).read().splitlines()]
    i, rows, field = 0, [], []
    if M.get("fmt") == "full":
        g = e = None
        for l in L:
            h = re.match(r"(Boys|Girls) (.+)$", l)
            if h and h.group(2) in EV: g, e = h.group(1)[0], EV[h.group(2)]; continue
            if not l or l.startswith("PLACE"): continue
            t = l.split(); fieldev = e in ("HJ","LJ","PV","SP","DT")
            mark = t[-1]; v = feet(mark) if fieldev else secs(mark); pl = int(t[0])
            if e.startswith("4x"): who, cls, team = None, None, " ".join(t[1:-1])
            else:
                ci = next(k for k in range(1, len(t)) if t[k] in CLS)
                who, cls, team = FIX.get(" ".join(t[1:ci]), " ".join(t[1:ci])), t[ci], " ".join(t[ci+1:-1])
            r = {"g": g, "e": e, "pl": pl, "m": mark, "v": v}
            if team == "Benton Central":
                if who is None: r["relay"] = True; r["legs"] = None
                else: r.update({"name": who, "cls": cls, "gr": CLS.get(cls), "id": ath.get(who.lower())})
                rows.append(r)
            else: field.append(r | ({"team": team} if who is None else {"name": who, "cls": cls, "team": team}))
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
    out.append({k: v for k, v in M.items() if k not in ("raw", "fmt")} | {"rows": rows} | ({"field": field} if field else {}))
    print(M["s"], len(rows), "rows;", "no roster match:", sorted({r["name"] for r in rows if "name" in r and not r["id"]}))

js = f"""/* BC Track Hub · 2026 High School season results (spring 2026), Benton Central athletes only.
   Stored now, shown later: Coach Witt is sending each 2026 HS meet; the HS season page and athlete-page panels get built from this.
   rows = BC results; field = the other teams' results (when sent), for meet context and opponent comparisons. teams = team scores.
   Relay legs aren't known for 2026 (legs: null). When we ran two relays in one event, the faster is team A.
   id = athlete page (null = graduated / not on the current roster). v = seconds (running) or inches (field).
   Generated by plans/hs2026/build.py from the pastes in plans/hs2026/raw/. Rebuild instead of hand-editing.
   2026 HS team record: Coach Witt was NOT the HS head coach in 2026, so this never counts toward his coaching record (coach.js).
   HS26.record() = head-to-head W-L by gender from each meet's team scores (meets without scores yet are skipped). */
window.HS26 = {{coach: "not Coach Witt (2026 HS)", countsForCoachRecord: false, meets: {json.dumps(out, separators=(',', ':'))}}};
window.HS26.record = function(){{
  const R = {{G: {{w: 0, l: 0, t: 0, beat: {{}}, lostTo: {{}}}}, B: {{w: 0, l: 0, t: 0, beat: {{}}, lostTo: {{}}}}}};
  window.HS26.meets.forEach(m => ["G", "B"].forEach(g => {{
    const T = (m.teams || {{}})[g]; if (!T) return; const bc = (T.find(x => x[0] === "Benton Central") || [])[1]; if (bc == null) return;
    T.forEach(([team, pts]) => {{ if (team === "Benton Central") return; const r = R[g];
      if (bc > pts) {{ r.w++; r.beat[team] = (r.beat[team] || 0) + 1; }} else if (bc < pts) {{ r.l++; r.lostTo[team] = (r.lostTo[team] || 0) + 1; }} else r.t++; }}); }}));
  return R;
}};
"""
open(os.path.join(REPO, "hs2026.js"), "w").write(js)
