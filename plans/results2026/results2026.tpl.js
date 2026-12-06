/* BC Track Hub · 2026 Junior High season results (spring 2026 track).
   Results → "2026 JH Season": team scores, honors board (linked to athlete pages), top marks, development metrics.
   Athlete pages: R26.panel(a) shows each kid's 2026 JH honors, meet-by-meet progression per event, and relays.
   Relays: when we ran two teams in one meet, our faster one is the A relay; B relays never count as a step back.
   Data is generated from the athletic.net pages (scripts in plans/results2026/). Rebuild instead of hand-editing. */
(function(){
"use strict";
const D = __DATA__;
const css = `
.r26-badges{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.r26-b{display:inline-flex;flex-direction:column;border-radius:8px;padding:5px 10px;font-size:13px;line-height:1.25;background:var(--chip);border:1px solid var(--line)}
.r26-b b{font-weight:700}.r26-b small{color:var(--muted);font-size:12px}
.r26-b.allst,.r26-b.sr{background:var(--gold);color:var(--gold-ink);border-color:var(--gold)}.r26-b.allst small,.r26-b.sr small{color:var(--gold-ink);opacity:.85}
.r26-b.ichamp{background:var(--gold);color:var(--gold-ink);border-color:var(--gold)}.r26-b.ichamp small{color:var(--gold-ink);opacity:.85}
.r26-b.regc,.r26-b.stq,.r26-b.confc,.r26-b.allc{background:var(--green);color:#fff;border-color:var(--green)}.r26-b.regc small,.r26-b.stq small,.r26-b.confc small,.r26-b.allc small{color:#fff;opacity:.85}
.r26-evs{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin-top:12px}
.r26-ev{border:1px solid var(--line);border-radius:10px;padding:12px;display:grid;gap:6px}
.r26-ev h3{margin:0;font-size:17px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.r26-ev h3 span{font:700 18px var(--mono)}
.r26-sum{font-size:13px;color:var(--muted)}.r26-sum b{color:var(--fg)}
.r26-up{color:#1f7a3d;font-weight:700}.r26-dn{color:var(--track);font-weight:700}
.r26-ev table{width:100%;border-collapse:collapse;font-size:13px}.r26-ev td{padding:3px 4px;border-top:1px solid var(--line)}
.r26-ev td.mk{font-family:var(--mono);text-align:right}.r26-pr{color:var(--gold);font-weight:800}
.r26-spark{width:100%;height:46px;display:block}
.r26-tag{display:inline-block;font:700 11px var(--body);letter-spacing:.04em;border-radius:3px;padding:1px 6px;background:var(--chip);white-space:nowrap}
.r26-tag.a{background:var(--green);color:#fff}
.r26-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-top:10px}
.r26-tile{border:1px solid var(--line);border-radius:10px;padding:12px}
.r26-tile .n{font:800 32px/1 var(--display);color:var(--accent)}.r26-tile .l{font-size:13px;margin-top:4px}
.r26-bar{height:10px;border-radius:5px;background:var(--chip);overflow:hidden}.r26-bar i{display:block;height:100%;background:var(--gold)}
.r26-hon{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:10px}
.r26-hon ul{margin:6px 0 0;padding-left:18px}.r26-hon li{margin:2px 0;font-size:14px}
.r26-sr{font-weight:800}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const M = Object.fromEntries(D.meets.map(m => [m.k, m]));
const A = id => (typeof ATHLETES !== "undefined" ? ATHLETES : []).find(a => a.id === id);
const short = n => (typeof PUBLIC_INITIALS !== "undefined" && PUBLIC_INITIALS && !(typeof canPost !== "undefined" && canPost)) ? shortName(n) : n;
const nm = (id, name) => { const a = A(id); return a ? `<a href="#a-${id}">${esc(a.name)}</a>` : esc(short(name)); };
const idOf = name => { const hit = Object.entries(D.athletes).find(([, a]) => a.name === name); return hit ? hit[0] : ""; };
const nmN = name => nm(idOf(name), name);
const evName = e => D.evn[e] || (typeof evn === "function" ? evn(e) : e);
const ord = n => n + (["th","st","nd","rd"][(n%100>10&&n%100<14)?0:Math.min(n%10,4)%4] || "th");
const isField = e => ["HJ","LJ","SP","DT"].includes(e);
const pctTxt = p => `${p > 0 ? "+" : ""}${p}%`;
const EV_ORDER = ["100","200","400","800","1600","100H","110H","HJ","LJ","SP","DT"];

/* who in the data is this Hub athlete? (Hub ids first, then the name or an "aka") */
function rec(a){
  if (D.athletes[a.id]) return D.athletes[a.id];
  const names = [a.fullName || a.name, ...(a.aka || [])];
  return Object.values(D.athletes).find(x => names.includes(x.name)) || null;
}

function spark(e, rs){
  const pts = rs.filter(r => r.v != null); if (pts.length < 2) return "";
  const xs = D.meets.map(m => m.k), vs = pts.map(r => r.v);
  const lo = Math.min(...vs), hi = Math.max(...vs), span = (hi - lo) || 1;
  const X = r => 6 + xs.indexOf(r.m) * (228 / (xs.length - 1));
  const Y = r => { const t = (r.v - lo) / span; return 6 + (isField(e) ? (1 - t) : t) * 32; };   // up = better
  const path = pts.map((r, i) => `${i ? "L" : "M"}${X(r).toFixed(1)} ${Y(r).toFixed(1)}`).join(" ");
  const best = isField(e) ? hi : lo;
  return `<svg class="r26-spark" viewBox="0 0 240 44" preserveAspectRatio="none" role="img" aria-label="${esc(evName(e))} marks across the season, higher is better">
    <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke"></path>
    ${pts.map(r => `<circle cx="${X(r).toFixed(1)}" cy="${Y(r).toFixed(1)}" r="${r.v === best ? 4 : 2.6}" fill="${r.v === best ? "var(--gold)" : "var(--accent)"}"></circle>`).join("")}</svg>`;
}

function evCard(x, e){
  const rs = x.res[e] || [], s = x.stats[e]; if (!s) return "";
  let run = null;
  const rows = rs.map(r => {
    let pr = false;
    if (r.v != null){ if (run == null) run = r.v; else if (isField(e) ? r.v > run : r.v < run){ pr = true; run = r.v; } }
    return `<tr><td><a href="${esc(M[r.m].url)}" target="_blank" rel="noopener">${esc(M[r.m].s)}</a></td><td>${r.pl ? ord(r.pl) : "—"}</td><td class="mk">${esc(r.mk)}${pr ? ` <span class="r26-pr" title="New season best">★</span>` : ""}</td></tr>`;
  }).join("");
  const yoy = s.yoy ? ` · vs ${s.yoy.yr}: <span class="${s.yoy.pct >= 0 ? "r26-up" : "r26-dn"}">${pctTxt(s.yoy.pct)}</span> <span class="muted">(${esc(s.yoy.mk)})</span>` : "";
  return `<div class="r26-ev"><h3>${esc(evName(e))}<span>${esc(s.best)}</span></h3>
    ${spark(e, rs)}
    <div class="r26-sum">${s.imp == null ? `One mark: <b>${esc(s.best)}</b>` : s.imp === 0 ? `Season best came at the first meet: <b>${esc(s.best)}</b>` : `First meet <b>${esc(s.first)}</b> → best <b>${esc(s.best)}</b> · <span class="${s.imp > 0 ? "r26-up" : "r26-dn"}">${esc(s.impTxt)} (${pctTxt(s.imp)})</span>`}${yoy}</div>
    <table><tbody>${rows}</tbody></table></div>`;
}

function relaysOf(x){
  const L = D.relays.filter(r => r.legs.includes(x.name)).sort((p, q) => p.d.localeCompare(q.d) || p.ev.localeCompare(q.ev));
  if (!L.length) return "";
  return `<h3 style="margin:14px 0 4px">Relays</h3><div class="tbl"><table><thead><tr><th>Meet</th><th>Relay</th><th>Team</th><th>Leg</th><th>Place</th><th style="text-align:right">Time</th></tr></thead><tbody>
    ${L.map(r => `<tr><td>${esc(M[r.m].s)}</td><td>${esc(evName(r.ev))}</td><td><span class="r26-tag ${r.ab === "A" ? "a" : ""}">${r.ab}</span></td><td>${r.legs.indexOf(x.name) + 1}</td><td>${r.pl ? ord(r.pl) : "—"}</td><td class="mono" style="text-align:right">${esc(r.mk)}</td></tr>`).join("")}</tbody></table></div>
    <p class="note" style="margin:6px 0 0">A = our main relay that meet. B relays are a second team in the same race, so they never count as a step back.</p>`;
}

function badges(x){
  const H = x.hon || []; if (!H.length) return "";
  const rank = {allst:0, sr:1, regc:2, stq:3, confc:4, conf:5, regq:6};
  return `<div class="r26-badges">${H.slice().sort((p, q) => rank[p.k] - rank[q.k]).map(h => `<span class="r26-b ${h.k}"><b>${esc(h.t)}</b>${h.note ? `<small>${esc(h.note)}</small>` : ""}</span>`).join("")}</div>`;
}

/* ---- athlete page panel ---- */
function panel(a){
  const x = rec(a); if (!x) return "";
  const evs = EV_ORDER.filter(e => x.stats[e]);
  const n = evs.map(e => x.stats[e]).filter(s => s.imp != null), up = n.filter(s => s.imp > 0).length;
  const sbs = evs.reduce((t, e) => t + (x.stats[e].sbs || 0), 0);
  return `<div class="panel"><div class="bar"><div><div class="eyebrow">Junior high · Spring 2026 · ${ord(x.gr)} grade</div><h2>2026 JH season</h2></div><a class="btn sm" href="#results26">Team results →</a></div>
    ${badges(x)}
    ${n.length ? `<p class="note" style="margin:10px 0 0">Got better from first meet to season best in <b>${up} of ${n.length}</b> event${n.length > 1 ? "s" : ""} · <b>${sbs}</b> new season best${sbs === 1 ? "" : "s"} during the year. Graph: higher = better, gold dot = season best.</p>` : ""}
    <div class="r26-evs">${evs.map(e => evCard(x, e)).join("")}</div>
    ${relaysOf(x)}</div>`;
}

/* ---- Results page ---- */
function honorsBoard(){
  const by = {}; Object.entries(D.athletes).forEach(([id, x]) => (x.hon || []).forEach(h => (by[h.k] ||= []).push({id, x, h})));
  const list = (k, title, sub) => { const L = by[k] || []; if (!L.length) return "";
    return `<div class="panel"><div class="eyebrow">${esc(sub)}</div><h3 style="margin:2px 0 0">${esc(title)}</h3><ul>${L.map(({id, x, h}) => `<li>${nm(id, x.name)} · ${esc(h.t.split(" · ").slice(1).join(" · "))}${h.note ? ` <span class="muted">(${esc(h.note)})</span>` : ""}</li>`).join("")}</ul></div>`; };
  // regional qualifiers grouped by event so relays read as one line
  const rq = by.regq || [], evOf = r => r.h.t.split(" · ")[1];
  const ORD = ["100m","200m","400m","800m","1600m","100m Hurdles","110m Hurdles","High Jump","Long Jump","Shot Put","Discus","4×100 Relay","4×400 Relay"];
  const evs = [...new Set(rq.map(evOf))].sort((p, q) => ORD.indexOf(p) - ORD.indexOf(q));
  const rqHTML = !rq.length ? "" : `<div class="panel"><div class="eyebrow">Avon · May 16</div><h3 style="margin:2px 0 0">Regional qualifiers</h3><ul>${["G","B"].map(g => evs.map(ev => {
      const L = rq.filter(r => r.x.g === g && evOf(r) === ev); if (!L.length) return "";
      const lead = `<b>${g === "G" ? "Girls" : "Boys"} ${esc(ev)}</b>: `;
      if (ev.includes("Relay")) return `<li>${lead}${L.map(r => nm(r.id, r.x.name)).join(", ")} <span class="muted">(${esc(L[0].h.note)})</span></li>`;
      return `<li>${lead}${L.map(r => `${nm(r.id, r.x.name)} <span class="muted">(${esc(r.h.note)})</span>`).join(", ")}</li>`; }).join("")).join("")}</ul>
      <p class="note" style="margin:6px 0 0">Lillian Weigle also qualified in the 800 and 1600 and won both (see Regional champions).</p></div>`;
  return `<div class="r26-hon">${list("allst", "JH All-State", "IJH State Finals · May 23")}${list("sr", "New school records", "Junior high")}${list("regc", "Regional champions", "Avon · May 16")}${list("stq", "State qualifiers", "Indiana State University")}${list("confc", "WCJC champions", "Conference · May 11")}${list("conf", "WCJC medalists", "Top 3 at conference")}</div>${rqHTML}`;
}

function topMarks(){
  const cell = (g, e) => { const L = D.top[`${g}-${e}`]; if (!L) return `<td class="muted">—</td>`;
    const sr = D.sr[`${g}-${e}`], w = sr ? "r26-sr" : "";
    if (L[0].legs) return `<td class="${w}"><span class="mono">${esc(L[0].mk)}</span> · ${L[0].legs.map(n => nmN(n)).join(", ")}</td>`;
    return `<td class="${w}">${L.map(t => nm(t.id, t.name)).join(" &amp; ")} · <span class="mono">${esc(L[0].mk)}</span>${sr ? ` <span class="r26-tag a">School record</span>` : ""}</td>`; };
  const rows = [["100","100"],["200","200"],["400","400"],["800","800"],["1600","1600"],["Hurdles","H"],["4×100","4x100"],["4×400","4x400"],["High Jump","HJ"],["Long Jump","LJ"],["Shot Put","SP"],["Discus","DT"]];
  return `<div class="tbl"><table><thead><tr><th>Event</th><th>Girls</th><th>Boys</th></tr></thead><tbody>${rows.map(([l, e]) =>
    `<tr><td><b>${l}</b></td>${e === "H" ? cell("G","100H").replace("</td>", " <span class=\"muted\">100H</span></td>") + cell("B","110H").replace("</td>", " <span class=\"muted\">110H</span></td>") : cell("G", e) + cell("B", e)}</tr>`).join("")}</tbody></table></div>
    <p class="note" style="margin:6px 0 0"><b>Bold</b> = new Benton Central JH school record.</p>`;
}

function metrics(){
  const X = D.metrics, all = X.all, pct = (a, b) => Math.round(a / b * 100);
  const grp = ["Sprints","Hurdles","Distance","Jumps","Throws"].filter(g => X.groups[g]);
  const tile = (n, l) => `<div class="r26-tile"><div class="n">${n}</div><div class="l">${l}</div></div>`;
  const imp = L => L.map(t => `<li>${nm(t.id, t.name)} · ${esc(evName(t.ev))} <span class="mono">${esc(t.first)} → ${esc(t.best)}</span> <span class="r26-up">${pctTxt(t.imp)}</span></li>`).join("");
  return `<div class="panel"><div class="eyebrow">Are we developing kids?</div><h2>Development metrics</h2>
    <div class="r26-tiles">
      ${tile(pct(all.improved, all.n) + "%", `of events got better from first meet to season best (${all.improved} of ${all.n} athlete-events)`)}
      ${tile(pctTxt(all.median), "typical improvement (median), first meet → season best")}
      ${tile(`${X.yoy.improved}/${X.yoy.n}`, `returners beat last year's best in the same event (median ${pctTxt(X.yoy.median)})`)}
      ${tile(X.sbs, "new season bests set during the year")}
      ${tile(pct(X.late.late, X.late.n) + "%", "of season bests came in the last 3 weeks (Delphi, WCJC, Regional, State)")}
    </div>
    <h3 style="margin:16px 0 6px">By event group</h3>
    <div class="tbl"><table><thead><tr><th>Group</th><th>Got better</th><th style="width:34%"></th><th style="text-align:right">Median</th></tr></thead><tbody>
      ${grp.map(g => { const s = X.groups[g]; return `<tr><td>${g}</td><td>${s.improved} of ${s.n}</td><td><div class="r26-bar"><i style="width:${pct(s.improved, s.n)}%"></i></div></td><td class="mono" style="text-align:right">${pctTxt(s.median)}</td></tr>`; }).join("")}</tbody></table></div>
    <div class="cols" style="margin-top:14px">
      <div><h3 style="margin:0 0 4px">Biggest in-season jumps</h3><p class="note" style="margin:0 0 4px">Top 3 per group, athletes with 3+ marks.</p>
        ${grp.map(g => X.topImp[g] && X.topImp[g].length ? `<div class="eyebrow" style="margin-top:8px">${g}</div><ul style="margin:2px 0 0;padding-left:18px">${imp(X.topImp[g])}</ul>` : "").join("")}</div>
      <div><h3 style="margin:0 0 4px">Biggest jumps from last year</h3><p class="note" style="margin:0 0 4px">2026 best vs. the athlete's best in an earlier season.</p>
        <ul style="margin:2px 0 0;padding-left:18px">${X.yoy.top.map(t => `<li>${nm(t.id, t.name)} · ${esc(evName(t.ev))} <span class="mono">${esc(t.was)} (${t.yr}) → ${esc(t.now)}</span> <span class="r26-up">${pctTxt(t.pct)}</span></li>`).join("")}</ul>
        <h3 style="margin:14px 0 4px">Main relays, first race → best</h3>
        <ul style="margin:2px 0 0;padding-left:18px">${X.relays.map(r => { const [g, ev] = r.k.split("-"); return `<li>${g === "G" ? "Girls" : "Boys"} ${esc(evName(ev))} <span class="mono">${esc(r.first)} → ${esc(r.best)}</span> <span class="r26-up">−${r.d.toFixed(2)}s</span></li>`; }).join("")}</ul>
        <p class="note" style="margin:6px 0 0">A relays only. B relays in the same meet aren't counted.</p></div>
    </div>
    <p class="note" style="margin:12px 0 0">Times: lower is better. Field events: farther/higher is better. % is the change from the first mark of the season to the best. Bad or missing marks (DNS, foul, no time) are left out.</p></div>`;
}

function page(){
  return `${back}<div class="stack"><div class="bar"><div><div class="eyebrow">Junior high · Spring 2026</div><h1>2026 JH Season</h1></div><a class="btn sm" href="#sheet26">Printable one-pager →</a></div>
    <div class="panel" style="border:2px solid var(--gold)"><div class="eyebrow">Headline</div><h2 style="margin:2px 0 4px">${nmN("Lillian Weigle")}: 2× JH All-State</h2>
      <p style="margin:0">4th in the 800 (2:22.96) and 6th in the 1600 (5:09.00) at the IJH State Finals, both new BC junior high school records. Regional champion in both.</p></div>
    <div><h2 style="margin-bottom:10px">Honors</h2>${honorsBoard()}</div>
    <div><h2 style="margin-bottom:10px">Meet results &amp; team scores</h2><div class="tbl"><table><thead><tr><th>Date</th><th>Meet</th><th>Girls</th><th>Boys</th></tr></thead><tbody>
      ${D.team.map(t => { const m = M[t.m]; return `<tr><td class="mono">${m.d.slice(5).replace("-", "/")}</td><td><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.n)}</a></td><td>${t.gWin ? `<b>${esc(t.G)}</b>` : esc(t.G)}</td><td>${t.bWin ? `<b>${esc(t.B)}</b>` : esc(t.B)}</td></tr>`; }).join("")}</tbody></table></div>
      <p class="note" style="margin:6px 0 0">Regional and State scores are the girls' points (Lillian Weigle).</p></div>
    <div><h2 style="margin-bottom:10px">2026 top marks</h2>${topMarks()}</div>
    ${metrics()}
    <p class="note">Tap any name to see that athlete's meet-by-meet progression. Full results on <a href="https://www.athletic.net/team/28727/track-and-field-outdoor/2026" target="_blank" rel="noopener">Athletic.net ↗</a></p></div>`;
}

window.R26 = {panel, data: D};
views.results26 = page;
})();
