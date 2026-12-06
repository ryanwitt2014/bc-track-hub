/* BC Track Hub · Coach Witt's pages (coach section) + the printable season one-pager.
   #coachrec  Coach record: season-by-season W-L, head-to-head, teams beaten, honors produced.
   #develop   Development: pick a season, see relays and kids improve through the year, past best marks, and a summary for the AD.
   #sheet26   Printable 2026 JH one-pager (logo, top marks, honors, scores). Everything links to athlete pages / athletic.net.
   Add a season: push a new entry to SEASONS (team results in finish order, BC included). Development seasons come from
   result modules (R26 = 2026 JH track). W-L counts head-to-head in regular-season scored meets; championship meets
   (conference, regional, state) are tracked as places, not wins and losses. */
(function(){
"use strict";
const css = `
.cw-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:10px}
.cw-tile{border:1px solid var(--line);border-radius:10px;padding:12px;color:inherit;text-decoration:none;display:block}
a.cw-tile:hover{border-color:var(--accent)}
.cw-tile .n{font:800 30px/1 var(--display);color:var(--accent)}.cw-tile .l{font-size:13px;margin-top:4px}
.cw-chart{display:grid;gap:6px;margin-top:8px}
.cw-row{display:grid;grid-template-columns:96px 1fr 118px;gap:10px;align-items:center;font-size:13px}
.cw-row .lab{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cw-row .val{font-family:var(--mono);text-align:right;white-space:nowrap}
.cw-track{height:16px;border-radius:0 4px 4px 0;background:var(--chip);position:relative}
.cw-track i{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0;background:var(--accent);min-width:2px}
.cw-row:hover .cw-track i{filter:brightness(1.15)}
.cw-grid2{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:14px}@media (max-width:480px){.cw-grid2{grid-template-columns:1fr}}
.cw-ad{border:2px solid var(--gold)}
.cw-ad li{margin:5px 0}
.cw-w{color:#1f7a3d;font-weight:700}.cw-l{color:var(--track);font-weight:700}
.cw-sel{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.cw-sel select{font:inherit;padding:6px 8px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--fg)}
/* one-pager */
.sh26{background:#fff;color:#15201a;max-width:816px;margin:0 auto;padding:28px 36px;border:1px solid var(--line);border-radius:8px;font-size:13px;line-height:1.35}
.sh26 a{color:#004631;text-decoration:none}.sh26 a:hover{text-decoration:underline}
.sh26-head{display:flex;align-items:center;gap:16px;border-bottom:4px solid #fcb827;padding-bottom:10px}
.sh26-head img{width:72px;height:auto}
.sh26-head .k{font:700 12px var(--body);letter-spacing:.14em;color:#004631;text-transform:uppercase}
.sh26-head h1{margin:2px 0 0;font:800 34px/1 var(--display);color:#004631;text-transform:uppercase}
.sh26 h2{font:700 15px var(--body);letter-spacing:.08em;text-transform:uppercase;color:#004631;border-bottom:2px solid #004631;padding-bottom:2px;margin:14px 0 6px}
.sh26 table{width:100%;border-collapse:collapse;font-size:12.5px}.sh26 th{text-align:left;background:#004631;color:#fff;padding:4px 6px}
.sh26 td{padding:3px 6px;border-bottom:1px solid #d6ddd8}.sh26 tr:nth-child(even) td{background:#f3f6f4}
.sh26-top{display:grid;grid-template-columns:230px 1fr;gap:14px;margin-top:12px}
.sh26-hero{background:#fcb827;border-radius:6px;padding:12px}
.sh26-hero .t{font:800 24px/1 var(--display);color:#004631}.sh26-hero .n{font:700 18px var(--body);margin:2px 0}
.sh26-cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.sh26-cols ul{margin:0;padding-left:16px}.sh26-cols li{margin:1px 0}
.sh26 .sr{font-weight:800;color:#004631}
.sh26 .mut{color:#56635b}
@page sh26{size:letter portrait;margin:.35in}
@media print{
  body:has(.sh26) header.top, body:has(.sh26) #subnav, body:has(.sh26) #botnav, body:has(.sh26) .botnav, body:has(.sh26) .backlink, body:has(.sh26) .no-print, body:has(.sh26) .pg-tabs{display:none!important}
  body:has(.sh26) #view{padding:0!important;max-width:none!important}
  body:has(.sh26)::before{display:none!important}
  html:has(.sh26),body:has(.sh26){background:#fff!important}
  .sh26{page:sh26;border:0;padding:0;max-width:none;font-size:11.5px}
  .sh26 table{font-size:11px}.sh26 td{padding:2px 5px}
  body:has(.cw-print) header.top, body:has(.cw-print) #subnav, body:has(.cw-print) .botnav, body:has(.cw-print) .no-print, body:has(.cw-print) .backlink{display:none!important}
  .cw-print{page:sh26}
  .cw-print .panel{break-inside:avoid;box-shadow:none}
}
@media (max-width:640px){.sh26{padding:16px}.sh26-top,.sh26-cols{grid-template-columns:1fr}.cw-row{grid-template-columns:84px 1fr 96px}}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const BC = "Benton Central";
const CW = window.CW = {yr: "2026-JH", g: "All", grp: "All", sort: "imp"};

/* ---------- coaching record data ---------- */
// Team results in finish order with points (null = not known). type: "reg" counts toward W-L; "champ" = place only.
const SEASONS = [
  {yr: 2026, sport: "Track & Field", lv: "JH", label: "2026 Junior High Track", results: "results26", meets: [
    {k: "tec", type: "reg", G: [["Tecumseh", 70], [BC, 43]], B: [["Tecumseh", null], [BC, 11]]},
    {k: "quad", type: "reg", G: [["West Lafayette", 101], [BC, 52], ["Wea Ridge", 31]], B: [["West Lafayette", 100], ["Wea Ridge", 63], [BC, 21]]},
    {k: "inv", type: "reg", inv: true, G: [[BC, 113], ["Roosevelt", 96], ["Tri-County", 75], ["Lafayette Central Catholic", 42], ["Frontier", 27], ["South Newton", 19]],
      B: [["Lafayette Central Catholic", 94], ["Roosevelt", 85.33], ["Frontier", 60.33], ["Tri-County", 56.33], ["South Newton", 41], [BC, 35]]},
    {k: "seeg", type: "reg", G: [[BC, 75], ["Seeger", 25]], B: [["Seeger", 57], [BC, 43]]},
    {k: "del", type: "reg", G: [[BC, 71], ["Delphi", 28]], B: [[BC, 78], ["Delphi", 21]]},
    {k: "wcjc", type: "champ", conf: true, G: [["West Lafayette", 116.5], ["Rensselaer", 78], ["Tecumseh", 74], [BC, 72], ["Roosevelt", 16.5], ["Lafayette Central Catholic", 16]],
      B: [["Tecumseh", 108.5], ["West Lafayette", 70], ["Roosevelt", 69], ["Rensselaer", 64], ["Lafayette Central Catholic", 55], [BC, 4.5]]},
    {k: "reg", type: "champ", post: true, G: {pl: 11, of: 29, pts: 20, ahead: 18}, B: {note: "Qualifiers competed · no team points"}},
    {k: "state", type: "champ", post: true, G: {pl: 29, of: 62, pts: 8, ahead: 31, tie: 2}, B: {note: "No qualifiers"}},
  ]},
];
const SEASON_TBD = ["Fall 2026 JH cross country: send team results to add it", "Spring 2027 HS + JH track: added meet by meet"];

const R = () => (window.R26 && R26.data) || null;
const meetOf = k => { const d = R(); return d ? d.meets.find(m => m.k === k) : null; };
const A = id => (typeof ATHLETES !== "undefined" ? ATHLETES : []).find(a => a.id === id);
const nm = (id, name) => { const a = A(id); return a ? `<a href="#a-${id}">${esc(a.name)}</a>` : esc(name); };
const idOf = name => { const d = R(); if (!d) return ""; const h = Object.entries(d.athletes).find(([, a]) => a.name === name); return h ? h[0] : ""; };
const nmN = name => nm(idOf(name), name);
const meetLink = (k, label) => { const m = meetOf(k); return m ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(label || m.n)}</a>` : esc(label || k); };
const ord = n => n + (["th","st","nd","rd"][(n%100>10&&n%100<14)?0:Math.min(n%10,4)%4] || "th");
const pct3 = (w, l) => (w + l) ? (w / (w + l)).toFixed(3).replace(/^0/, "") : "—";
const GN = {G: "Girls", B: "Boys"};
const fmtPts = p => p == null ? "—" : String(p);

function seasonRecord(S, g){
  let w = 0, l = 0, t = 0; const opp = {}; let conf = null, invW = 0;
  S.meets.forEach(m => { const L = m[g]; if (!Array.isArray(L)) return;
    const me = L.findIndex(x => x[0] === BC);
    if (m.conf) conf = {pl: me + 1, of: L.length, pts: L[me][1]};
    if (m.type !== "reg") { L.forEach((x, i) => { if (i === me) return; const o = opp[x[0]] ||= {w:0,l:0,t:0,cw:0,cl:0,meets:[]}; if (i > me) o.cw++; else o.cl++; o.meets.push({k: m.k, win: i > me, champ: true}); }); return; }
    if (me === 0 && m.inv) invW++;
    L.forEach((x, i) => { if (i === me) return; const o = opp[x[0]] ||= {w:0,l:0,t:0,cw:0,cl:0,meets:[]};
      const tie = x[1] != null && L[me][1] != null && x[1] === L[me][1];
      if (tie) { t++; o.t++; } else if (i > me) { w++; o.w++; } else { l++; o.l++; }
      o.meets.push({k: m.k, win: i > me, tie}); }); });
  const post = S.meets.filter(m => m.post).map(m => ({k: m.k, ...m[g]}));
  return {w, l, t, opp, conf, invW, post};
}

/* ---------- Coach record page ---------- */
function coachrec(){
  const rows = []; const tot = {G:{w:0,l:0,t:0}, B:{w:0,l:0,t:0}}; const opp = {};
  SEASONS.forEach(S => ["G","B"].forEach(g => { const r = seasonRecord(S, g); rows.push({S, g, r});
    tot[g].w += r.w; tot[g].l += r.l; tot[g].t += r.t;
    Object.entries(r.opp).forEach(([n, o]) => { const T = opp[n] ||= {G:{w:0,l:0,cw:0,cl:0,meets:[]}, B:{w:0,l:0,cw:0,cl:0,meets:[]}}; ["w","l","cw","cl"].forEach(k => T[g][k] += o[k]); T[g].meets.push(...o.meets); }); }));
  const W = tot.G.w + tot.B.w, L = tot.G.l + tot.B.l;
  const d = R(), hon = {}; if (d) Object.values(d.athletes).forEach(a => (a.hon||[]).forEach(h => (hon[h.k] ||= new Set()).add(a.name + "|" + h.t)));
  const hn = k => hon[k] ? hon[k].size : 0;
  const regQ = d ? new Set(Object.values(d.athletes).filter(a => (a.hon||[]).some(h => h.k === "regq" || h.k === "regc")).map(a => a.name)).size : 0;
  const beat = Object.entries(opp).filter(([, T]) => T.G.w + T.B.w + T.G.cw + T.B.cw > 0).sort((x, y) => (y[1].G.w + y[1].B.w + y[1].G.cw + y[1].B.cw) - (x[1].G.w + x[1].B.w + x[1].G.cw + x[1].B.cw) || x[0].localeCompare(y[0]));
  const recCell = (o, champ) => { const w = champ ? o.cw : o.w, l = champ ? o.cl : o.l; return (w + l) ? `<span class="${w > l ? "cw-w" : w < l ? "cw-l" : ""}">${w}–${l}</span>` : `<span class="muted">—</span>`; };
  return `${back}<div class="stack"><div class="bar"><div><div class="eyebrow">Coach Ryan Witt · Benton Central</div><h1>Coaching Record</h1></div><a class="btn sm" href="#develop">Development →</a></div>
    <div class="panel"><div class="eyebrow">Career</div><h2>${SEASONS.length} season${SEASONS.length > 1 ? "s" : ""} as head coach</h2>
      <div class="cw-tiles">
        <div class="cw-tile"><div class="n">${W}–${L}</div><div class="l">Head-to-head, regular season (${pct3(W, L)})</div></div>
        <a class="cw-tile" href="#cw-season"><div class="n">${tot.G.w}–${tot.G.l}</div><div class="l">Girls (${pct3(tot.G.w, tot.G.l)})</div></a>
        <a class="cw-tile" href="#cw-season"><div class="n">${tot.B.w}–${tot.B.l}</div><div class="l">Boys (${pct3(tot.B.w, tot.B.l)})</div></a>
        <a class="cw-tile" href="#results26"><div class="n">${rows.reduce((t, x) => t + x.r.invW, 0)}</div><div class="l">Invitational team title${rows.reduce((t, x) => t + x.r.invW, 0) === 1 ? "" : "s"}</div></a>
        <a class="cw-tile" href="#results26"><div class="n">${hn("allst")}</div><div class="l">JH All-State finishes</div></a>
        <a class="cw-tile" href="#records"><div class="n">${hn("sr")}</div><div class="l">School records broken</div></a>
        <a class="cw-tile" href="#results26"><div class="n">${hn("regc")}</div><div class="l">Regional championships</div></a>
        <a class="cw-tile" href="#results26"><div class="n">${regQ}</div><div class="l">Athletes to regional</div></a>
      </div></div>
    <div class="panel" id="cw-season"><h2>Season by season</h2><div class="tbl"><table><thead><tr><th>Season</th><th>Team</th><th>W–L</th><th>Pct</th><th>Conference</th><th>Regional</th><th>State</th></tr></thead><tbody>
      ${rows.map(({S, g, r}) => { const rg = r.post.find(p => p.k === "reg") || {}, sp = r.post.find(p => p.k === "state") || {};
        const pp = p => p.pl ? `${meetLink(p.k, ord(p.pl) + " of " + p.of)} · ${p.pts} pts` : `<span class="muted">${esc(p.note || "—")}</span>`;
        return `<tr><td><a href="#${S.results}">${esc(S.label)}</a></td><td>${GN[g]}</td><td class="mono">${r.w}–${r.l}${r.t ? "–" + r.t : ""}</td><td class="mono">${pct3(r.w, r.l)}</td><td>${r.conf ? `${meetLink("wcjc", "WCJC " + ord(r.conf.pl) + " of " + r.conf.of)} · ${fmtPts(r.conf.pts)}` : "—"}</td><td>${pp(rg)}</td><td>${pp(sp)}</td></tr>`; }).join("")}
      </tbody></table></div>
      <p class="note" style="margin:6px 0 0">W–L counts every team we beat or lost to in scored regular-season meets (duals, tris, invitationals). Conference, regional and state are places, not wins and losses.</p>
      <p class="note" style="margin:4px 0 0">Coming next: ${SEASON_TBD.map(esc).join(" · ")}.</p></div>
    <div class="panel"><h2>Teams we've beaten</h2><div class="tbl"><table><thead><tr><th>Opponent</th><th>Girls</th><th>Boys</th><th>Champ. meets (G / B)</th><th>Meets</th></tr></thead><tbody>
      ${beat.map(([n, T]) => `<tr><td><b>${esc(n)}</b></td><td class="mono">${recCell(T.G)}</td><td class="mono">${recCell(T.B)}</td><td class="mono">${recCell(T.G, true)} / ${recCell(T.B, true)}</td><td>${[...new Set([...T.G.meets, ...T.B.meets].map(x => x.k))].map(k => meetLink(k, (meetOf(k)||{}).s)).join(", ")}</td></tr>`).join("")}
      </tbody></table></div>
      <p class="note" style="margin:6px 0 0">Head-to-head by team score. At the regional the girls also finished ahead of ${(SEASONS[0].meets.find(m => m.k === "reg").G.ahead)} teams, and ahead of ${(SEASONS[0].meets.find(m => m.k === "state").G.ahead)} at the state finals.</p></div>
    <div class="panel"><h2>Meet log</h2><div class="tbl"><table><thead><tr><th>Date</th><th>Meet</th><th>Girls</th><th>Boys</th></tr></thead><tbody>
      ${SEASONS.map(S => S.meets.map(m => { const M = meetOf(m.k) || {d: "", n: m.k}; const c = g => { const L = m[g];
          if (!Array.isArray(L)) return L.pl ? `${ord(L.pl)} of ${L.of} · ${L.pts}` : `<span class="muted">${esc(L.note || "—")}</span>`;
          const i = L.findIndex(x => x[0] === BC); const won = i === 0;
          const sc = L.length === 2 && L[1-i][1] != null ? `${L[i][1]}–${L[1-i][1]}` : fmtPts(L[i][1]);
          return `${won ? "<b>" : ""}${L.length === 2 ? (won ? "W" : "L") : ord(i + 1) + " of " + L.length} · ${sc}${won ? "</b>" : ""}`; };
        return `<tr><td class="mono">${esc(M.d.slice(5).replace("-", "/"))}/${String(S.yr).slice(2)}</td><td>${meetLink(m.k)}</td><td>${c("G")}</td><td>${c("B")}</td></tr>`; }).join("")).join("")}
      </tbody></table></div></div></div>`;
}

/* ---------- Development page ---------- */
const DEV = () => { const L = []; if (R()) L.push({key: "2026-JH", label: "2026 · Junior High Track", data: R()}); return L; };
const FIELD = e => ["HJ","LJ","SP","DT"].includes(e);
const GROUP = {"100":"Sprints","200":"Sprints","400":"Sprints","800":"Distance","1600":"Distance","100H":"Hurdles","110H":"Hurdles","HJ":"Jumps","LJ":"Jumps","SP":"Throws","DT":"Throws"};
const median = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m-1] + s[m]) / 2; };
const better = (e, v, w) => FIELD(e) ? (v - w) / w * 100 : (w - v) / w * 100;   // % better than w
const sgn = p => `${p > 0 ? "+" : ""}${p.toFixed(1)}%`;

function relayChart(D, key){
  const [g, ev] = key.split("-");
  const rs = D.relays.filter(r => r.g === g && r.ev === ev && r.ab === "A" && r.v != null).sort((a, b) => a.d.localeCompare(b.d));
  if (rs.length < 2) return "";
  const first = rs[0].v, best = Math.min(...rs.map(r => r.v)), span = (first - best) || 1;
  const M = Object.fromEntries(D.meets.map(m => [m.k, m]));
  return `<div class="panel"><div class="eyebrow">${GN[g]} ${esc(D.evn[ev])} · main relay</div><h3 style="margin:2px 0 0">${esc(rs[0].mk)} → ${esc(D.relays.find(r => r.v === best && r.g === g && r.ev === ev).mk)} <span class="cw-w">−${(first - best).toFixed(2)}s</span></h3>
    <p class="note" style="margin:2px 0 0">Bar = seconds faster than the opening race.</p>
    <div class="cw-chart" role="list">${rs.map(r => { const drop = first - r.v; const w = Math.max(0, drop / span * 100);
      return `<div class="cw-row" role="listitem" title="${esc(M[r.m].n)}: ${esc(r.mk)} (${r.legs.map(esc).join(", ")})"><span class="lab"><a href="${esc(M[r.m].url)}" target="_blank" rel="noopener">${esc(M[r.m].s)}</a></span><span class="cw-track" aria-hidden="true"><i style="width:${w.toFixed(1)}%"></i></span><span class="val">${esc(r.mk)}${drop > 0 ? ` <span class="muted">−${drop.toFixed(2)}</span>` : drop < 0 ? ` <span class="muted">+${(-drop).toFixed(2)}</span>` : ""}</span></div>`; }).join("")}</div>
    <p class="note" style="margin:6px 0 0">B relays (a second team in the same race) aren't counted.</p></div>`;
}

function trendChart(D, g){
  const M = D.meets.filter(m => !["reg","state"].includes(m.k));
  const by = {}; Object.values(D.athletes).filter(a => a.g === g).forEach(a => Object.entries(a.res).forEach(([e, rs]) => {
    if (!GROUP[e]) return; const ok = rs.filter(r => r.v != null); if (ok.length < 2) return;
    ok.slice(1).forEach(r => (by[r.m] ||= []).push(better(e, r.v, ok[0].v))); }));
  const pts = M.filter(m => (by[m.k] || []).length >= 3).map(m => ({m, v: median(by[m.k]), n: by[m.k].length}));
  if (!pts.length) return "";
  const mx = Math.max(...pts.map(p => p.v), 1);
  return `<div class="panel"><div class="eyebrow">${GN[g]} · all events</div><h3 style="margin:2px 0 0">How much better than their first race, meet by meet</h3>
    <p class="note" style="margin:2px 0 0">Median % better than each athlete's own first mark in that event (times and marks of every kid who raced).</p>
    <div class="cw-chart" role="list">${pts.map(p => `<div class="cw-row" role="listitem" title="${esc(p.m.n)}: median ${sgn(p.v)} across ${p.n} marks"><span class="lab"><a href="${esc(p.m.url)}" target="_blank" rel="noopener">${esc(p.m.s)}</a></span><span class="cw-track" aria-hidden="true"><i style="width:${Math.max(0, p.v / mx * 100).toFixed(1)}%"></i></span><span class="val">${sgn(p.v)} <span class="muted">n=${p.n}</span></span></div>`).join("")}</div>
    <p class="note" style="margin:6px 0 0">Regional and State left out: only qualifiers raced there.</p></div>`;
}

function adCase(D){
  const X = D.metrics, ath = Object.values(D.athletes);
  const boys = ath.filter(a => a.g === "B"), girls = ath.filter(a => a.g === "G");
  const newB = boys.filter(a => !Object.keys(a.prior || {}).length).length, newG = girls.filter(a => !Object.keys(a.prior || {}).length).length;
  const ents = g => ath.filter(a => a.g === g).flatMap(a => Object.values(a.stats).filter(s => s.imp != null));
  const eB = ents("B"), eG = ents("G");
  const up = L => L.filter(s => s.imp > 0).length;
  const rel = k => (X.relays.find(r => r.k === k) || null);
  const b1 = rel("B-4x100"), b4 = rel("B-4x400"), g1 = rel("G-4x100"), g4 = rel("G-4x400");
  const recB = seasonRecord(SEASONS[0], "B"), recG = seasonRecord(SEASONS[0], "G");
  const regB = new Set(boys.filter(a => (a.hon||[]).some(h => h.k === "regq")).map(a => a.name)).size;
  const yoyB = boys.flatMap(a => Object.values(a.stats).filter(s => s.yoy)), yoyG = girls.flatMap(a => Object.values(a.stats).filter(s => s.yoy));
  return `<div class="panel cw-ad" id="cw-ad"><div class="bar"><div><div class="eyebrow">For the AD · the short version</div><h2>Development, even before it shows up in points</h2></div><button type="button" class="btn sm no-print" onclick="window.print()">Print</button></div>
    <h3 style="margin:10px 0 2px">Boys: rebuilding from a near-empty roster</h3>
    <ul>
      <li><b>${newB} of ${boys.length}</b> boys had no track marks from any earlier season: first-year athletes.</li>
      <li><b>${up(eB)} of ${eB.length}</b> boys' events got better from the first meet to season best (median <b>${sgn(median(eB.map(s => s.imp)))}</b>).</li>
      ${b1 ? `<li>4×100: <b>${esc(b1.first)} → ${esc(b1.best)}</b> (−${b1.d.toFixed(2)}s). 4×400: <b>${esc(b4.first)} → ${esc(b4.best)}</b> (−${b4.d.toFixed(2)}s, about ${(b4.d / 4).toFixed(1)}s faster per leg).</li>` : ""}
      <li>Both relays plus 3 individual events reached the regional (<b>${regB}</b> boys). Boys returners beat last year's best in <b>${yoyB.filter(s => s.yoy.pct > 0).length} of ${yoyB.length}</b> events.</li>
      <li>Team score record was ${recB.w}–${recB.l}: the times moved a lot faster than the standings. Most of these boys are back next year with these marks as their starting point.</li>
    </ul>
    <h3 style="margin:12px 0 2px">Girls: development that already turned into wins</h3>
    <ul>
      <li>${recG.w}–${recG.l} head-to-head, <a href="${esc((meetOf("inv")||{}).url)}" target="_blank" rel="noopener">Bison Invitational champions</a>, 11th of 29 teams at the regional.</li>
      <li>${nmN("Lillian Weigle")}: 2× JH All-State and 2 school records (800 2:22.96, 1600 5:09.00).</li>
      <li><b>${up(eG)} of ${eG.length}</b> girls' events improved in-season (median <b>${sgn(median(eG.map(s => s.imp)))}</b>). Returners beat last year's best in <b>${yoyG.filter(s => s.yoy.pct > 0).length} of ${yoyG.length}</b> events.</li>
      ${g1 ? `<li>4×100: ${esc(g1.first)} → ${esc(g1.best)} (−${g1.d.toFixed(2)}s). 4×400: ${esc(g4.first)} → ${esc(g4.best)} (−${g4.d.toFixed(2)}s).</li>` : ""}
    </ul>
    <h3 style="margin:12px 0 2px">Whole program</h3>
    <ul>
      <li><b>${Math.round(X.all.improved / X.all.n * 100)}%</b> of all athlete-events improved first meet → season best (${X.all.improved} of ${X.all.n}); <b>${X.sbs}</b> new season bests during the year.</li>
      <li><b>${X.yoy.improved} of ${X.yoy.n}</b> returning athlete-events beat the athlete's best from an earlier year (median ${sgn(X.yoy.median)}).</li>
      <li><b>${Math.round(X.late.late / X.late.n * 100)}%</b> of season bests came in the final 3 weeks: kids were peaking for the meets that matter.</li>
      <li>${newB + newG} of ${ath.length} athletes were first-year JH track athletes.</li>
    </ul></div>`;
}

function athTable(D){
  const rows = [];
  Object.entries(D.athletes).forEach(([id, a]) => { if (CW.g !== "All" && a.g !== CW.g) return;
    Object.entries(a.stats).forEach(([e, s]) => { if (CW.grp !== "All" && GROUP[e] !== CW.grp) return;
      const pr = (a.prior || {})[e] || []; const y = yr => (pr.find(p => p.yr === yr) || {}).mk || "";
      rows.push({id, a, e, s, y24: y(2024), y25: y(2025)}); }); });
  const key = {imp: r => -(r.s.imp ?? -999), yoy: r => -((r.s.yoy || {}).pct ?? -999), name: r => r.a.name + r.e};
  rows.sort((p, q) => { const f = key[CW.sort]; const x = f(p), y = f(q); return x < y ? -1 : x > y ? 1 : 0; });
  const opt = (v, l, cur) => `<option value="${v}" ${v === cur ? "selected" : ""}>${l}</option>`;
  return `<div class="panel" id="cw-kids"><div class="bar"><h2>Every kid, every event</h2>
    <div class="cw-sel no-print">
      <label>Team <select onchange="CW.g=this.value;render()">${opt("All","All",CW.g)}${opt("G","Girls",CW.g)}${opt("B","Boys",CW.g)}</select></label>
      <label>Group <select onchange="CW.grp=this.value;render()">${["All","Sprints","Hurdles","Distance","Jumps","Throws"].map(x => opt(x, x, CW.grp)).join("")}</select></label>
      <label>Sort <select onchange="CW.sort=this.value;render()">${opt("imp","Biggest in-season gain",CW.sort)}${opt("yoy","Biggest gain vs last year",CW.sort)}${opt("name","Name",CW.sort)}</select></label></div></div>
    <div class="tbl" style="overflow-x:auto"><table><thead><tr><th>Athlete</th><th>Event</th><th>2024</th><th>2025</th><th>2026 first</th><th>2026 best</th><th>In-season</th><th>vs last year</th></tr></thead><tbody>
      ${rows.map(({id, a, e, s, y24, y25}) => `<tr><td>${nm(id, a.name)} <span class="muted">${a.gr}th</span></td><td>${esc(D.evn[e] || e)}</td><td class="mono">${esc(y24) || "—"}</td><td class="mono">${esc(y25) || "—"}</td><td class="mono">${esc(s.first)}</td><td class="mono"><b>${esc(s.best)}</b></td><td class="mono">${s.imp == null ? "—" : `<span class="${s.imp > 0 ? "cw-w" : s.imp < 0 ? "cw-l" : ""}">${sgn(s.imp)}</span>`}</td><td class="mono">${s.yoy ? `<span class="${s.yoy.pct > 0 ? "cw-w" : "cw-l"}">${sgn(s.yoy.pct)}</span>` : "—"}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="note" style="margin:6px 0 0">2024 / 2025 = the athlete's best in earlier seasons (grade shown is spring 2026). In-season = first meet → season best. ${rows.length} rows.</p></div>`;
}

function develop(){
  const L = DEV(); if (!L.length) return `${back}<h1>Development</h1><p class="note">No season data loaded.</p>`;
  const cur = L.find(x => x.key === CW.yr) || L[0], D = cur.data;
  return `${back}<div class="stack cw-print"><div class="bar"><div><div class="eyebrow">Coach Ryan Witt · athlete development</div><h1>Development</h1></div>
      <div class="cw-sel no-print"><label>Season <select onchange="CW.yr=this.value;render()">${L.map(x => `<option value="${x.key}" ${x.key === cur.key ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></label><a class="btn sm" href="#coachrec">Coaching record →</a></div></div>
    ${adCase(D)}
    <div><h2 style="margin-bottom:10px">Relays through the season</h2><div class="cw-grid2">${["G-4x100","G-4x400","B-4x100","B-4x400"].map(k => relayChart(D, k)).join("")}</div></div>
    <div><h2 style="margin-bottom:10px">Kids through the season</h2><div class="cw-grid2">${trendChart(D, "G")}${trendChart(D, "B")}</div></div>
    ${athTable(D)}
    <p class="note no-print">Each new season shows up in the Season menu once its results are added.</p></div>`;
}

/* ---------- printable one-pager ---------- */
function sheet26(){
  const D = R(); if (!D) return `${back}<p>Results not loaded.</p>`;
  const M = Object.fromEntries(D.meets.map(m => [m.k, m]));
  const S = SEASONS[0];
  const cellT = (g, k) => { const m = S.meets.find(x => x.k === k), L = m[g];
    if (!Array.isArray(L)) return L.pl ? `${ord(L.pl)} of ${L.of} · ${L.pts}` : `<span class="mut">${esc(L.note.split(" · ")[0])}</span>`;
    const i = L.findIndex(x => x[0] === BC), s = `${ord(i + 1)}${L.length > 2 ? " of " + L.length : ""} · ${L.length === 2 && L[1-i] && L[1-i][1] != null ? `${L[i][1]}–${L[1-i][1]}` : fmtPts(L[i][1])}`;
    return i === 0 ? `<b>${s}</b>` : s; };
  const by = {}; Object.entries(D.athletes).forEach(([id, a]) => (a.hon || []).forEach(h => (by[h.k] ||= []).push({id, a, h})));
  const evOf = r => r.h.t.split(" · ")[1];
  const ORD = ["100m","200m","400m","800m","1600m","100m Hurdles","110m Hurdles","High Jump","Long Jump","Shot Put","Discus","4×100 Relay","4×400 Relay"];
  const qual = g => { const L = (by.regq || []).concat((by.regc || []).map(x => ({...x, h: {...x.h, note: x.h.note + " · Regional Champion"}}))).filter(r => r.a.g === g);
    const evs = [...new Set(L.map(evOf))].sort((p, q) => ORD.indexOf(p) - ORD.indexOf(q));
    const short = n => String(n).replace(/^(\d+\w\w) · /, "$1 ").replace("qualified, didn't compete", "qualified").replace("competed · no mark", "no mark").replace(" · Regional Champion", "");
    const people = [...new Set(L.filter(r => !evOf(r).includes("Relay")).sort((p, q) => ORD.indexOf(evOf(p)) - ORD.indexOf(evOf(q))).map(r => r.id))];
    const ind = people.map(id => { const R2 = L.filter(r => r.id === id && !evOf(r).includes("Relay")).sort((p, q) => ORD.indexOf(evOf(p)) - ORD.indexOf(evOf(q)));
      const champ = R2.some(r => r.h.k === "regc");
      return `<li${champ ? ' style="background:#fff4d9"' : ""}><b>${nm(id, R2[0].a.name)}</b> · ${R2.map(r => `${esc(evOf(r).replace("m Hurdles", "H"))} <span class="mut">${esc(short(r.h.note))}</span>`).join(" · ")}${champ ? " · <b>Regional Champion</b>" : ""}</li>`; }).join("");
    const rel = evs.filter(ev => ev.includes("Relay")).map(ev => { const R2 = L.filter(r => evOf(r) === ev);
      return `<li><b>${esc(ev.replace(" Relay", ""))}</b> <span class="mut">${esc(short(R2[0].h.note))}</span>: ${R2.map(r => nm(r.id, r.a.name)).join(", ")}</li>`; }).join("");
    return ind + rel; };
  const top = (g, e) => { const L = D.top[`${g}-${e}`]; if (!L) return "—"; const sr = D.sr[`${g}-${e}`];
    const s = L[0].legs ? `${esc(L[0].mk)} · ${L[0].legs.map(nmN).join(", ")}` : `${L.map(t => nm(t.id, t.name)).join(" &amp; ")} · ${esc(L[0].mk)}`;
    return sr ? `<span class="sr">${s} · School record</span>` : s; };
  const rows = [["100m","100"],["200m","200"],["400m","400"],["800m","800"],["1600m","1600"],["Hurdles","H"],["4×100","4x100"],["4×400","4x400"],["High Jump","HJ"],["Long Jump","LJ"],["Shot Put","SP"],["Discus","DT"]];
  const regAth = new Set([...(by.regq||[]), ...(by.regc||[])].map(r => r.a.name)).size;
  return `${back}<div class="stack"><div class="bar no-print"><div><div class="eyebrow">Printable · Letter</div><h1>2026 JH One-Pager</h1></div><div class="cw-sel"><button type="button" class="btn primary" onclick="window.print()">Print / Save PDF</button><a class="btn sm" href="#results26">Full results page</a></div></div>
  <div class="sh26">
    <div class="sh26-head"><img src="icons/logo-full.png" alt="Benton Central Bison"><div><div class="k">Benton Central Junior High Track &amp; Field</div><h1>2026 Season in Review</h1></div></div>
    <div class="sh26-top">
      <div><div class="sh26-hero"><div class="t">2× ALL-STATE</div><div class="n">${nmN("Lillian Weigle")}</div>
        <div><b>800m</b> 4th · 2:22.96<br><b>1600m</b> 6th · 5:09.00</div><div style="border-top:1px solid #004631;margin-top:6px;padding-top:4px;font-size:12px">Regional Champion &amp; JH school record in both</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><a href="#results26" style="border:2px solid #004631;border-radius:6px;padding:6px 8px;display:block"><b style="font:800 24px var(--display);color:#004631">${regAth}</b><br><span style="font-size:12px;color:#15201a">Regional qualifiers</span></a>
          <a href="${esc(M.inv.url)}" target="_blank" rel="noopener" style="border:2px solid #004631;border-radius:6px;padding:6px 8px;display:block"><b style="font:800 24px var(--display);color:#004631">1st</b><br><span style="font-size:12px;color:#15201a">Girls · Bison Invite</span></a></div></div>
      <div><h2 style="margin-top:0">Meet results &amp; team scores</h2><table><thead><tr><th>Date</th><th>Meet</th><th>Girls</th><th>Boys</th></tr></thead><tbody>
        ${D.meets.map(m => `<tr><td>${m.d.slice(5).replace("-", "/").replace(/^0/, "")}</td><td><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.n)}</a></td><td>${cellT("G", m.k)}</td><td>${cellT("B", m.k)}</td></tr>`).join("")}
      </tbody></table></div></div>
    <h2>Regional qualifiers · Avon · May 16</h2>
    <div class="sh26-cols"><div><b>Girls</b><ul>${qual("G")}</ul></div><div><b>Boys</b><ul>${qual("B")}</ul>
      <div style="border:2px solid #004631;border-radius:6px;padding:6px 8px;margin-top:8px"><b>State Finals · May 23</b><br>${nmN("Lillian Weigle")}: All-State in the 800 (4th, 2:22.96) and 1600 (6th, 5:09.00), both new school records. <a href="${esc(M.state.url)}" target="_blank" rel="noopener">Results</a></div></div></div>
    <h2>2026 top marks</h2>
    <table><thead><tr><th style="width:80px">Event</th><th>Girls</th><th>Boys</th></tr></thead><tbody>
      ${rows.map(([l, e]) => `<tr><td><b>${l}</b></td><td>${e === "H" ? top("G","100H") + " <span class=\"mut\">(100H)</span>" : top("G", e)}</td><td>${e === "H" ? top("B","110H") + " <span class=\"mut\">(110H)</span>" : top("B", e)}</td></tr>`).join("")}
    </tbody></table>
    <p class="mut" style="margin:8px 0 0;font-size:11.5px"><b class="sr">Bold</b> = Benton Central JH school record · Full results: <a href="https://www.athletic.net/team/28727/track-and-field-outdoor/2026" target="_blank" rel="noopener">athletic.net</a></p>
  </div></div>`;
}

views.coachrec = coachrec;
views.develop = develop;
views.sheet26 = sheet26;
CW.seasons = SEASONS;
})();
