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
.cw-score{display:grid;gap:8px;margin-top:10px}
.cw-check{display:grid;grid-template-columns:30px 1fr auto;gap:10px;align-items:center;border:1px solid var(--line);border-left-width:5px;border-radius:8px;padding:8px 12px}
.cw-ic{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;font-weight:800;color:#fff}
.cw-q{font-weight:600}.cw-v{font-size:14px}.cw-st{font-weight:700;font-size:13px;white-space:nowrap}
.cw-ok{border-left-color:#1f7a3d}.cw-ok .cw-ic{background:#1f7a3d}.cw-ok .cw-st{color:#1f7a3d}
.cw-warn{border-left-color:#c8730a}.cw-warn .cw-ic{background:#c8730a}.cw-warn .cw-st{color:#a55d05}
.cw-bad{border-left-color:var(--track)}.cw-bad .cw-ic{background:var(--track)}.cw-bad .cw-st{color:var(--track)}
.cw-check-d>summary{list-style:none;cursor:pointer}.cw-check-d>summary::-webkit-details-marker{display:none}
.cw-check-d[open]>summary .cw-st svg{transform:rotate(180deg)}
.cw-how{margin:6px 0 4px 46px;font-size:14px;line-height:1.45;color:var(--fg)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.cw-more{margin-top:4px}.cw-more>summary{cursor:pointer;font-weight:700;padding:10px 14px;border:1px solid var(--line);border-radius:8px;background:var(--surface)}
.cw-more[open]>summary{margin-bottom:12px}.cw-more>*+*{margin-top:14px}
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
const CW = window.CW = {yr: "2026-JH", g: "All", grp: "All", sort: "imp", rec: "", sub: ""};

/* ---------- coaching record data ---------- */
// Team results in finish order with points (null = not known). type: "reg" counts toward W-L; "champ" = place only.
const SEASONS = [
  {yr: 2026, sport: "Track & Field", lv: "JH", label: "2026 Junior High Track", results: "results26", dev: "2026-JH", src: () => R(), meets: [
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
// Fall 2026 JH cross country (team results live in xc2026.js)
if (window.XC26) SEASONS.push({yr: 2026, sport: "Cross Country", lv: "JH", label: "2026 Junior High XC", xc: true, dev: "2026-XC", src: () => XC26.data,
  meets: XC26.data.meets.map(m => Object.assign({k: m.k}, XC26.data.teams[m.k]))});
const SEASON_TBD = ["Spring 2027 HS + JH track: added meet by meet", "Fall 2027 cross country"];

const R = () => (window.R26 && R26.data) || null;
const meetOf = (k, S) => { S = S || SEASONS[0]; const d = S.src && S.src(); return d ? d.meets.find(m => m.k === k) : null; };
const A = id => (typeof ATHLETES !== "undefined" ? ATHLETES : []).find(a => a.id === id);
const nm = (id, name) => { const a = A(id); return a ? `<a href="#a-${id}">${esc(a.name)}</a>` : esc(name); };
const idOf = name => { const d = R(); if (!d) return ""; const h = Object.entries(d.athletes).find(([, a]) => a.name === name); return h ? h[0] : ""; };
const nmN = name => nm(idOf(name), name);
const meetLink = (k, label, S) => { const m = meetOf(k, S); return m && m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(label || m.n)}</a>` : esc(label || (m && m.n) || k); };
const jump = id => `href="#${location.hash.slice(1) || "coachrec"}" onclick="event.preventDefault();var e=document.getElementById('${id}');if(e)e.scrollIntoView({behavior:'smooth'})"`;
const seasonLink = S => S.results ? `<a href="#${S.results}">${esc(S.label)}</a>` : `<a href="#develop" onclick="CW.yr='${S.dev}'">${esc(S.label)}</a>`;
const ord = n => n + (["th","st","nd","rd"][(n%100>10&&n%100<14)?0:Math.min(n%10,4)%4] || "th");
const pct3 = (w, l) => (w + l) ? (w / (w + l)).toFixed(3).replace(/^0/, "") : "—";
const GN = {G: "Girls", B: "Boys"};
const fmtPts = p => p == null ? "—" : String(p);

function seasonRecord(S, g){
  let w = 0, l = 0, t = 0; const opp = {}; let conf = null, invW = 0;
  S.meets.forEach(m => { const L = m[g]; if (!Array.isArray(L)) return;
    const me = L.findIndex(x => x[0] === BC);
    if (m.conf) conf = {pl: me + 1, of: L.length, pts: L[me][1]};
    if (m.type !== "reg" && !m.conf) { L.forEach((x, i) => { if (i === me) return; const o = opp[x[0]] ||= {w:0,l:0,t:0,cw:0,cl:0,meets:[]}; if (i > me) o.cw++; else o.cl++; o.meets.push({k: m.k, S, win: i > me, champ: true}); }); return; }
    if (me === 0 && m.inv) invW++;
    L.forEach((x, i) => { if (i === me) return; const o = opp[x[0]] ||= {w:0,l:0,t:0,cw:0,cl:0,meets:[]};
      const tie = x[1] != null && L[me][1] != null && x[1] === L[me][1];
      if (tie) { t++; o.t++; } else if (i > me) { w++; o.w++; } else { l++; o.l++; }
      o.meets.push({k: m.k, S, win: i > me, tie, conf: !!m.conf}); if (m.conf) { o.cfw = (o.cfw || 0) + (i > me ? 1 : 0); o.cfl = (o.cfl || 0) + (i > me ? 0 : 1); } }); });
  const post = S.meets.filter(m => m.post).map(m => ({k: m.k, ...m[g]}));
  return {w, l, t, opp, conf, invW, post};
}


/* career / track / XC records; tap one to split it into girls and boys */
const caret = on => `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="vertical-align:middle;margin-left:4px;transition:transform .15s;transform:rotate(${on ? 180 : 0}deg)"><circle cx="11" cy="11" r="10" fill="none" stroke="var(--accent)" stroke-width="1.5"></circle><path d="M7 9.5l4 4 4-4" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
function recTiles(rows){
  const sum = f => { const t = {w:0,l:0,G:{w:0,l:0},B:{w:0,l:0}}; rows.filter(f).forEach(({g, r}) => { t.w += r.w; t.l += r.l; t[g].w += r.w; t[g].l += r.l; }); return t; };
  const btn = (on, js, inner, extra) => `<button type="button" class="cw-tile" style="text-align:left;cursor:pointer;font:inherit;color:inherit;background:${on ? "var(--chip)" : "transparent"};${on ? "border-color:var(--accent);" : ""}${extra || ""}" aria-expanded="${on}" onclick="${js};render()">${inner}</button>`;
  const c = sum(() => true), open = CW.rec === "career";
  const career = btn(open, "CW.rec=CW.rec==='career'?'':'career';CW.sub=''", `<div class="n">${c.w}–${c.l}</div><div class="l"><b>Career record</b> · ${pct3(c.w, c.l)} ${caret(open)}</div>`);
  if (!open) return `<div class="cw-tiles">${career}</div>`;
  const parts = [["track", "Track & Field", x => !x.S.xc], ["xc", "Cross Country", x => !!x.S.xc]];
  const tiles = parts.map(([k, name, f]) => { const t = sum(f), on = CW.sub === k;
    return btn(on, `CW.sub=CW.sub==='${k}'?'':'${k}'`, `<div class="n">${t.w}–${t.l}</div><div class="l"><b>${name}</b> · ${pct3(t.w, t.l)} ${caret(on)}</div>`); }).join("");
  const sub = parts.find(x => x[0] === CW.sub);
  const split = sub ? (() => { const t = sum(sub[2]); return `<div class="cw-tiles" style="margin-top:8px">${["G","B"].map(g => `<div class="cw-tile" style="border-style:dashed"><div class="n">${t[g].w}–${t[g].l}</div><div class="l">${sub[1]} · <b>${GN[g]}</b> (${pct3(t[g].w, t[g].l)})</div></div>`).join("")}</div>`; })() : "";
  return `<div class="cw-tiles">${career}${tiles}</div>${split}
    <p class="note" style="margin:6px 0 0">Head-to-head by team score: regular season + conference meet. Tap a record to open it.</p>`;
}
/* ---------- Coach record page ---------- */
function coachrec(){
  const rows = []; const tot = {G:{w:0,l:0,t:0}, B:{w:0,l:0,t:0}}; const opp = {};
  SEASONS.forEach(S => ["G","B"].forEach(g => { const r = seasonRecord(S, g); rows.push({S, g, r});
    tot[g].w += r.w; tot[g].l += r.l; tot[g].t += r.t;
    Object.entries(r.opp).forEach(([n, o]) => { const T = opp[n] ||= {G:{w:0,l:0,cw:0,cl:0,meets:[]}, B:{w:0,l:0,cw:0,cl:0,meets:[]}}; ["w","l","cw","cl","cfw","cfl"].forEach(k => T[g][k] = (T[g][k] || 0) + (o[k] || 0)); T[g].meets.push(...o.meets);
      const sp = (T.sp ||= {}), key = (S.xc ? "xc" : "track") + g, Q = (sp[key] ||= {w:0,l:0}); Q.w += o.w; Q.l += o.l; }); }));
  const W = tot.G.w + tot.B.w, L = tot.G.l + tot.B.l;
  const d = R(), hon = {}; if (d) Object.values(d.athletes).forEach(a => (a.hon||[]).forEach(h => (hon[h.k] ||= new Set()).add(a.name + "|" + h.t)));
  const hn = k => hon[k] ? hon[k].size : 0;
  const regQ = d ? new Set(Object.values(d.athletes).filter(a => (a.hon||[]).some(h => h.k === "regq" || h.k === "regc")).map(a => a.name)).size : 0;
  const WL = T => ({w: T.G.w + T.B.w, l: T.G.l + T.B.l}), PCT = T => { const r = WL(T); return r.w / (r.w + r.l); };
  const srt = CW.oppSort || (CW.oppSort = {k: "pct", d: -1});
  const cmp = {name: (x, y) => x[0].localeCompare(y[0]), rec: (x, y) => (WL(x[1]).w - WL(y[1]).w) || (WL(y[1]).l - WL(x[1]).l), pct: (x, y) => (PCT(x[1]) - PCT(y[1])) || (WL(x[1]).w - WL(y[1]).w)};
  const beat = Object.entries(opp).filter(([, T]) => T.G.w + T.B.w + T.G.l + T.B.l > 0).sort((x, y) => srt.d * cmp[srt.k](x, y) || x[0].localeCompare(y[0]));
  const sortTh = (k, lab, al) => { const on = srt.k === k; return `<th style="${al ? "text-align:" + al : ""}" aria-sort="${on ? (srt.d > 0 ? "ascending" : "descending") : "none"}"><button type="button" style="font:inherit;font-weight:700;background:none;border:0;padding:0;cursor:pointer;color:inherit" onclick="CW.oppSort={k:'${k}',d:CW.oppSort.k==='${k}'?-CW.oppSort.d:${k === "name" ? 1 : -1}};render()">${lab} <span class="muted">${on ? (srt.d > 0 ? "▲" : "▼") : "↕"}</span></button></th>`; };
  const oppOpen = CW.opp || (CW.opp = {});
  const recCell = o => { const w = o.w, l = o.l, cw = o.cfw || 0, cl = o.cfl || 0; return (w + l) ? `<span class="${w > l ? "cw-w" : w < l ? "cw-l" : ""}">${w}–${l}</span>` : `<span class="muted">—</span>`; };
  return `${back}<div class="stack"><div class="bar"><div><div class="eyebrow">Coach Ryan Witt · Benton Central</div><h1>Coaching Record</h1></div><div class="cw-sel"><a class="btn sm" href="#sheet26">Track one-pager</a><a class="btn sm" href="#sheetxc26">XC one-pager</a>${typeof isWitt === "function" && isWitt() ? `<a class="btn sm" href="#develop">Development →</a>` : ""}</div></div>
    <div class="panel"><div class="eyebrow">Career</div><h2>${SEASONS.length} season${SEASONS.length > 1 ? "s" : ""} as head coach</h2>
      ${recTiles(rows)}
      <div class="cw-tiles">
        <a class="cw-tile" ${jump("cw-season")}><div class="n">${rows.reduce((t, x) => t + x.r.invW, 0)}</div><div class="l">Invitational team titles (${rows.filter(x => x.r.invW).map(x => GN[x.g] + " " + (x.S.xc ? "XC" : "track") + (x.r.invW > 1 ? " ×" + x.r.invW : "")).join(", ")})</div></a>
        <a class="cw-tile" ${jump("cw-season")}><div class="n">${rows.filter(x => x.r.post.some(p => p.k === "state" && p.team)).length}</div><div class="l">Team state qualifier${rows.filter(x => x.r.post.some(p => p.k === "state" && p.team)).length === 1 ? "" : "s"} (${rows.filter(x => x.r.post.some(p => p.k === "state" && p.team)).map(x => GN[x.g] + " " + x.S.sport.replace("Track & Field", "track").replace("Cross Country", "XC")).join(", ")})</div></a>
        <a class="cw-tile" href="#develop" onclick="CW.yr='2026-XC'"><div class="n">${window.XC26 ? Object.values(XC26.data.runners).filter(a => (a.hon || []).some(h => h.k === "allc")).length : 0}</div><div class="l">All-Conference (XC)</div></a>
        <a class="cw-tile" href="#develop" onclick="CW.yr='2026-XC'"><div class="n">${window.XC26 ? Object.values(XC26.data.runners).reduce((t, a) => t + (a.hon || []).filter(h => h.k === "ichamp").length, 0) : 0}</div><div class="l">Individual XC titles</div></a>
        <a class="cw-tile" href="#results26"><div class="n">${hn("allst")}</div><div class="l">All-State event performances (2026 JH track · Lillian Weigle: 800 4th, 1600 6th)</div></a>
        <a class="cw-tile" href="#records"><div class="n">${hn("sr")}</div><div class="l">School records broken</div></a>
        <a class="cw-tile" href="#results26"><div class="n">${hn("regc")}</div><div class="l">Regional championships</div></a>
        <a class="cw-tile" href="#results26"><div class="n">${regQ}</div><div class="l">Athletes to regional</div></a>
      </div></div>
    <div class="panel" id="cw-season"><h2>Season by season</h2><div class="tbl"><table><thead><tr><th>Season</th><th>Team</th><th>W–L</th><th>Pct</th><th>Conference</th><th>Regional</th><th>State</th></tr></thead><tbody>
      ${rows.map(({S, g, r}) => { const rg = r.post.find(p => p.k === "reg") || {}, sp = r.post.find(p => p.k === "state") || {};
        const pp = p => p.pl ? `${meetLink(p.k, ord(p.pl) + " of " + p.of, S)} · ${p.pts} pts` : `<span class="muted">${esc(p.note || "—")}</span>`;
        return `<tr><td>${seasonLink(S)}</td><td>${GN[g]}</td><td class="mono">${r.w}–${r.l}${r.t ? "–" + r.t : ""}</td><td class="mono">${pct3(r.w, r.l)}</td><td>${r.conf ? `${meetLink("wcjc", "WCJC " + ord(r.conf.pl) + " of " + r.conf.of, S)} · ${fmtPts(r.conf.pts)}` : "—"}</td><td>${pp(rg)}</td><td>${pp(sp)}</td></tr>`; }).join("")}
      </tbody></table></div>
      <p class="note" style="margin:6px 0 0">W–L counts every team we beat or lost to by team score in the regular season and at the conference meet (duals, tris, invitationals, WCJC). The postseason (regional, state) is places, not wins and losses.</p>
      ${window.XC26 && XC26.data.metrics.prAvg ? `<p class="note" style="margin:4px 0 0">XC team standard (small-school state): top-5 average under 12:15 boys / 13:30 girls. 2026 top-5 PR averages: boys <b>${XC26.data.metrics.prAvg.B.avgTxt}</b>, girls <b>${XC26.data.metrics.prAvg.G.avgTxt}</b>.</p>` : ""}
      <p class="note" style="margin:4px 0 0">Coming next: ${SEASON_TBD.map(esc).join(" · ")}.</p></div>
    <div class="panel"><h2>Record vs. other schools</h2><p class="note" style="margin:2px 0 8px">Tap a column to sort. Tap a school to split it into track / XC and girls / boys.</p><div class="tbl"><table><thead><tr>${sortTh("name", "School")}${sortTh("rec", "Record")}${sortTh("pct", "Pct")}<th style="width:40px"><span class="sr-only">Details</span></th></tr></thead><tbody>
      ${beat.map(([n, T]) => { const w = T.G.w + T.B.w, l = T.G.l + T.B.l, on = !!oppOpen[n], js = `CW.opp[${esc(JSON.stringify(n))}]=!CW.opp[${esc(JSON.stringify(n))}];render()`;
        const row = `<tr style="cursor:pointer" onclick="${js}"><td><b>${esc(n)}</b></td><td class="mono">${recCell({w, l})}</td><td class="mono">${pct3(w, l)}</td><td><button type="button" class="btn sm" style="padding:0;border:0;background:none" aria-expanded="${on}" aria-label="Show ${esc(n)} by sport and team" onclick="event.stopPropagation();${js}">${caret(on)}</button></td></tr>`;
        if (!on) return row;
        const c = (k, lab) => { const Q = (T.sp || {})[k]; return Q && Q.w + Q.l ? `<div class="cw-tile" style="padding:8px 10px"><div class="l">${lab}</div><div class="mono" style="font-size:18px">${recCell(Q)}</div></div>` : ""; };
        const meets = [...new Map([...T.G.meets, ...T.B.meets].map(x => [x.S.label + x.k, x])).values()].map(x => meetLink(x.k, ((meetOf(x.k, x.S)||{}).s || x.k) + (x.S.xc ? " (XC)" : ""), x.S)).join(", ");
        return row + `<tr><td colspan="4" style="background:var(--chip)"><div class="cw-tiles" style="margin:4px 0 6px;grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${c("trackG","Track · Girls")}${c("trackB","Track · Boys")}${c("xcG","XC · Girls")}${c("xcB","XC · Boys")}</div><div class="note" style="margin:0">Meets: ${meets}</div></td></tr>`; }).join("")}
      </tbody></table></div>
      <p class="note" style="margin:6px 0 0">Every meet we both scored in, track and cross country together; conference meet included. Postseason meets aren't counted as wins or losses. ${rows.flatMap(x => x.r.post.filter(p => p.ahead).map(p => `${x.S.label} ${GN[x.g].toLowerCase()} finished ahead of ${p.ahead} teams at ${esc((meetOf(p.k, x.S)||{}).n || p.k)}`)).join(". ")}.</p></div>
    <div class="panel"><h2>Meet log</h2><div class="tbl"><table><thead><tr><th>Date</th><th>Meet</th><th>Girls</th><th>Boys</th></tr></thead><tbody>
      ${SEASONS.map(S => `<tr><td colspan="4" style="background:var(--chip);font-weight:700">${seasonLink(S)}</td></tr>` + S.meets.map(m => { const M = meetOf(m.k, S) || {d: "", n: m.k}; const c = g => { const L = m[g];
          if (!Array.isArray(L)) return L.pl ? `${ord(L.pl)} of ${L.of} · ${L.pts}` : `<span class="muted">${esc(L.note || "—")}</span>`;
          const i = L.findIndex(x => x[0] === BC); const won = i === 0;
          const sc = L.length === 2 && L[1-i][1] != null ? `${L[i][1]}–${L[1-i][1]}` : fmtPts(L[i][1]);
          return `${won ? "<b>" : ""}${L.length === 2 ? (won ? "W" : "L") : ord(i + 1) + " of " + L.length} · ${sc}${won ? "</b>" : ""}`; };
        return `<tr><td class="mono">${esc(M.d.slice(5).replace("-", "/"))}/${String(S.yr).slice(2)}</td><td>${meetLink(m.k, undefined, S)}</td><td>${c("G")}</td><td>${c("B")}</td></tr>`; }).join("")).join("")}
      </tbody></table></div></div></div>`;
}

/* ---------- Development page ---------- */
const DEV = () => { const L = []; if (R()) L.push({key: "2026-JH", label: "2026 · Junior High Track", data: R()});
  try { const H = hsDev(); if (H) L.push({key: "2026-HS", label: "2026 · High School Track (before Coach Witt)", data: H, hs: true}); } catch(e) { console.warn("HS development", e); } if (window.XC26) L.push({key: "2026-XC", label: "2026 · JH Cross Country", xc: true, data: XC26.data}); return L; };
const FIELD = e => ["HJ","LJ","PV","SP","DT"].includes(e);
const GROUP = {"100":"Sprints","200":"Sprints","400":"Sprints","800":"Distance","1600":"Distance","3200":"Distance","100H":"Hurdles","110H":"Hurdles","300H":"Hurdles","HJ":"Jumps","LJ":"Jumps","PV":"Jumps","SP":"Throws","DT":"Throws"};

/* ---------- 2026 HS season in the same shape as the JH data (Dec 9 · Coach Witt: see where the returning staff's groups were already strong) ---------- */
let HSDEV = null;
function hsDev(){
  if (HSDEV) return HSDEV; if (!window.HS26 || !Array.isArray(HS26.meets)) return null;
  const EVN = {"100":"100m","200":"200m","400":"400m","800":"800m","1600":"1600m","3200":"3200m","100H":"100m Hurdles","110H":"110m Hurdles","300H":"300m Hurdles","HJ":"High Jump","LJ":"Long Jump","PV":"Pole Vault","SP":"Shot Put","DT":"Discus",
    "4x100":"4×100 Relay","4x200":"4×200 Relay","4x400":"4×400 Relay","4x800":"4×800 Relay","SMR800":"Sprint Medley","DMR":"Distance Medley","SHR":"Shuttle Hurdles"};
  const meets = HS26.meets.filter(m => !m.indoor).map(m => ({d: m.d, k: m.k, s: m.s, n: m.n, url: m.url, type: m.type}));
  const MK = Object.fromEntries(meets.map(m => [m.k, m]));
  const slug = n => "x-" + String(n).toLowerCase().replace(/[^a-z]+/g, "-");
  const athletes = {}, relays = [];
  HS26.meets.filter(m => !m.indoor).forEach(m => (m.rows || []).forEach(r => {
    if (r.relay || /^4x|SMR|DMR|SHR/.test(r.e)) { if (r.v != null) relays.push({g: r.g, ev: r.e, d: m.d, m: m.k, pl: r.pl, mk: r.m, v: r.v, div: r.div || ""}); return; }
    if (!GROUP[r.e]) return;
    const key = r.id || slug(r.name), a = athletes[key] = athletes[key] || {name: r.name, g: r.g, gr: r.gr, id: r.id || null, res: {}, stats: {}, prior: {}, hon: []};
    const L = a.res[r.e] = a.res[r.e] || [], prev = L.find(x => x.m === m.k);
    const row = {d: m.d, m: m.k, pl: r.pl, mk: r.m, v: r.v, div: r.div || ""};
    if (!prev) L.push(row); else if (r.v != null && (prev.v == null || (FIELD(r.e) ? r.v > prev.v : r.v < prev.v))) Object.assign(prev, row);   // best mark of the day (prelim vs final)
  }));
  // A relay = our fastest team in each event at each meet
  const seen = {}; relays.sort((x, y) => x.v - y.v).forEach(r => { const k = r.g + r.ev + r.m; r.ab = seen[k] ? "B" : "A"; seen[k] = 1; });
  const fmt = (e, v) => FIELD(e) ? `${Math.floor(v / 12)}' ${+(v % 12).toFixed(2)}"` : v >= 60 ? `${Math.floor(v / 60)}:${(v % 60).toFixed(2).padStart(5, "0")}` : v.toFixed(2);
  const all = [], grp = {}, LATE = "2026-05-08"; let sbs = 0, late = 0, lateN = 0;
  Object.values(athletes).forEach(a => Object.entries(a.res).forEach(([e, L]) => {
    L.sort((x, y) => x.d.localeCompare(y.d)); const ok = L.filter(r => r.v != null); if (!ok.length) return;
    let best = ok[0], n = 0; ok.slice(1).forEach(r => { if (FIELD(e) ? r.v > best.v : r.v < best.v) { best = r; n++; } }); sbs += n;
    const st = {n: ok.length, first: ok[0].mk, best: best.mk, bestM: best.m, bestD: best.d, sbs: n};
    if (ok.length >= 2) { st.imp = Math.round(better(e, best.v, ok[0].v) * 10) / 10; const dv = best.v - ok[0].v;
      st.impTxt = FIELD(e) ? `${dv >= 0 ? "+" : "−"}${+Math.abs(dv).toFixed(2)}"` : `${dv <= 0 ? "−" : "+"}${Math.abs(dv).toFixed(2)}s`;
      all.push(st.imp); (grp[GROUP[e]] = grp[GROUP[e]] || []).push(st.imp); }
    if (ok.length >= 3) { lateN++; if (best.d >= LATE) late++; }
    a.stats[e] = st;
    const conf = L.find(r => MK[r.m] && MK[r.m].type === "conf" && !r.div), sec = L.find(r => MK[r.m] && MK[r.m].type === "post" && /^sec/.test(r.m));
    if (conf && conf.pl && conf.pl <= 3) a.hon.push({k: "conf", t: `HCC ${ord(conf.pl)} · ${EVN[e]}`, note: conf.mk});
    if (sec && sec.pl && sec.pl <= 3) a.hon.push({k: "sec", t: `Sectional ${ord(sec.pl)} · ${EVN[e]}`, note: sec.mk});
  }));
  const relM = ["G-4x100","G-4x400","G-4x800","B-4x100","B-4x400","B-4x800"].map(k => { const [g, ev] = k.split("-");
    const rs = relays.filter(r => r.g === g && r.ev === ev && r.ab === "A" && !r.div).sort((x, y) => x.d.localeCompare(y.d)); if (rs.length < 2) return null;
    const b = rs.reduce((m, r) => r.v < m.v ? r : m, rs[0]); return {k, first: rs[0].mk, best: b.mk, d: Math.round((rs[0].v - b.v) * 100) / 100}; }).filter(Boolean);
  const imp = L => ({n: L.length, improved: L.filter(x => x > 0).length, median: Math.round(median(L) * 10) / 10});
  HSDEV = {hs: true, meets, athletes, relays, evn: EVN, fmt,
    metrics: {all: imp(all), groups: Object.fromEntries(Object.entries(grp).map(([k, L]) => [k, imp(L)])), yoy: {n: 0, improved: 0, median: 0, top: []}, late: {late, n: lateN}, relays: relM, sbs},
    lateTxt: "on or after May 8 (Hoosier Conference, Logansport, Sectional, Regional)"};
  return HSDEV;
}

/* HS: where are we already strong? Returning athletes only (still on the roster), by event group */
function hsStrengths(D){
  const G = ["Sprints","Hurdles","Distance","Jumps","Throws"], ath = Object.entries(D.athletes);
  const back = ([id, a]) => a.id && A(a.id) && a.gr < 12;
  const card = g => {
    const ev = ath.filter(back).flatMap(([id, a]) => Object.entries(a.stats).filter(([e]) => GROUP[e] === g).map(([e, s]) => ({id, a, e, s, conf: a.res[e].find(r => (D.meets.find(m => m.k === r.m) || {}).type === "conf" && !r.div)})));
    const m = D.metrics.groups[g] || {n: 0, improved: 0, median: 0};
    const top = ev.slice().sort((x, y) => (x.conf ? x.conf.pl : 99) - (y.conf ? y.conf.pl : 99) || (y.s.n - x.s.n)).slice(0, 6);
    const kids = new Set(ev.map(x => x.id)).size;
    return `<div class="panel"><div class="bar"><h3 style="margin:0">${g}</h3><span class="muted">${kids} returning · ${m.n ? Math.round(m.improved / m.n * 100) + "% improved in-season" : "—"}</span></div>
      ${top.length ? `<ul style="margin:8px 0 0;padding-left:18px">${top.map(x => `<li>${nm(x.a.id, x.a.name)} <span class="muted">(now ${x.a.gr + 1}th)</span> · ${esc(D.evn[x.e])}: <b class="mono">${esc(x.s.best)}</b>${x.conf && x.conf.pl ? ` · HCC ${ord(x.conf.pl)}` : ""}${x.s.imp > 0 ? ` <span class="muted">(${esc(x.s.impTxt)} in-season)</span>` : ""}</li>`).join("")}</ul>` : `<p class="note" style="margin:8px 0 0">No returning athletes with marks.</p>`}
      <p class="note" style="margin:6px 0 0">Median in-season gain for the whole group (incl. seniors who graduated): ${m.n ? sgn(m.median) : "—"}.</p></div>`;
  };
  const rel = D.metrics.relays.map(r => `<li>${GN[r.k[0]]} ${esc(D.evn[r.k.slice(2)])}: ${esc(r.first)} → <b>${esc(r.best)}</b>${r.d > 0 ? ` (−${r.d.toFixed(2)}s)` : ""}</li>`).join("");
  return `<div class="panel" style="border-left:4px solid var(--gold)"><div class="eyebrow">2026 HS · before you were head coach · same staff back</div><h2 style="margin:2px 0 4px">Where we're already strong</h2>
      <p class="note" style="margin:0">Returning athletes only (on this year's roster), best 2026 mark and Hoosier Conference place. Group % = share of athlete-events that got better from first meet to season best.</p></div>
    <div class="cw-grid2">${G.map(card).join("")}</div>
    ${rel ? `<div class="panel"><h3 style="margin:0 0 6px">Relays (A team), first race → best</h3><ul style="margin:0;padding-left:18px">${rel}</ul></div>` : ""}`;
}
const median = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m-1] + s[m]) / 2; };
const better = (e, v, w) => FIELD(e) ? (v - w) / w * 100 : (w - v) / w * 100;   // % better than w
const sgn = p => `${p > 0 ? "+" : ""}${p.toFixed(1)}%`;
const AB = {tec:"Tec", quad:"WL/Wea", inv:"Invite", seeg:"Seeger", del:"Delphi", wcjc:"WCJC", reg:"Reg", state:"State", tri:"WL/Klon", mav:"Mav", ren:"Ren", car:"Carroll", lcc:"LCC", cc:"City/Co", fc:"FC"};
const ab = m => AB[m.k] || m.s;

function relayChart(D, key){
  const [g, ev] = key.split("-");
  const rs = D.relays.filter(r => r.g === g && r.ev === ev && r.ab === "A" && r.v != null && !r.div).sort((a, b) => a.d.localeCompare(b.d));
  if (rs.length < 2) return "";
  const first = rs[0].v, best = Math.min(...rs.map(r => r.v)), span = (first - best) || 1;
  const M = Object.fromEntries(D.meets.map(m => [m.k, m]));
  return `<div class="panel"><div class="eyebrow">${GN[g]} ${esc(D.evn[ev])} · main relay</div><h3 style="margin:2px 0 0">${esc(rs[0].mk)} → ${esc(D.relays.find(r => r.v === best && r.g === g && r.ev === ev).mk)} <span class="cw-w">−${(first - best).toFixed(2)}s</span></h3>
    <p class="note" style="margin:2px 0 0">Bar = seconds faster than the opening race.</p>
    <div class="cw-chart" role="list">${rs.map(r => { const drop = first - r.v; const w = Math.max(0, drop / span * 100);
      return `<div class="cw-row" role="listitem" title="${esc(M[r.m].n)}: ${esc(r.mk)} ${r.legs ? "(" + r.legs.map(esc).join(", ") + ")" : ""}"><span class="lab"><a href="${esc(M[r.m].url)}" target="_blank" rel="noopener">${esc(M[r.m].s)}</a></span><span class="cw-track" aria-hidden="true"><i style="width:${w.toFixed(1)}%"></i></span><span class="val">${esc(r.mk)}${drop > 0 ? ` <span class="muted">−${drop.toFixed(2)}</span>` : drop < 0 ? ` <span class="muted">+${(-drop).toFixed(2)}</span>` : ""}</span></div>`; }).join("")}</div>
    <p class="note" style="margin:6px 0 0">B relays (a second team in the same race) aren't counted.</p></div>`;
}

/* dot-and-line chart. pts: [{x (label), v (number), txt, tip, url}] · up: "high" = bigger is better, "low" = smaller is better
   (smaller-is-better charts draw faster/better higher up). One series: the title names it, no legend. */
function lineChart(pts, up, opts){
  opts = opts || {}; if (pts.length < 2) return pts.length ? `<p class="note">One mark: <b>${esc(pts[0].txt)}</b></p>` : "";
  const W = 440, H = opts.h || 190, L = 50, Rt = 18, T = 20, B = 30;
  const vs = pts.map(p => p.v); let lo = Math.min(...vs, opts.base ?? Infinity), hi = Math.max(...vs, opts.base ?? -Infinity);
  const pad = (hi - lo) * 0.12 || 1; lo -= pad; hi += pad;
  const X = i => L + i * ((W - L - Rt) / (pts.length - 1));
  const Y = v => { const t = (v - lo) / (hi - lo); return T + (up === "high" ? 1 - t : t) * (H - T - B); };
  const bestV = up === "high" ? Math.max(...vs) : Math.min(...vs);
  const yl = [up === "high" ? hi - pad : lo + pad, up === "high" ? lo + pad : hi - pad];   // better (top), worse (bottom)
  const yt = v => opts.fmt ? opts.fmt(v) : String(Math.round(v * 10) / 10);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(" ");
  const lab = new Set([0, pts.length - 1, vs.lastIndexOf(bestV)]);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:640px;height:auto;display:block;overflow:visible" role="img" aria-label="${esc(opts.label || "Line chart")}">
    ${opts.base != null ? `<line x1="${L}" x2="${W - Rt}" y1="${Y(opts.base).toFixed(1)}" y2="${Y(opts.base).toFixed(1)}" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"></line><text x="${L + 6}" y="${(Y(opts.base) + 14).toFixed(1)}" text-anchor="start" font-size="12" fill="var(--muted)">${esc(opts.baseLabel || "")}</text>` : ""}
    <line x1="${L}" x2="${L}" y1="${T}" y2="${H - B}" stroke="var(--line)"></line>
    <text x="${L - 6}" y="${T + 4}" text-anchor="end" font-size="12" fill="var(--muted)">${esc(yt(yl[0]))}</text>
    <text x="${L - 6}" y="${H - B}" text-anchor="end" font-size="12" fill="var(--muted)">${esc(yt(yl[1]))}</text>
    <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"></path>
    ${pts.map((p, i) => `<g><circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="12" fill="transparent"><title>${esc(p.tip || p.x + ": " + p.txt)}</title></circle>
      <circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${p.v === bestV ? 6 : 4.5}" fill="${p.v === bestV ? "var(--gold)" : "var(--accent)"}" stroke="var(--surface)" stroke-width="2" pointer-events="none"></circle>
      ${lab.has(i) ? `<text x="${X(i).toFixed(1)}" y="${(Y(p.v) - 10).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--fg)">${esc(p.txt)}</text>` : ""}
      <text x="${X(i).toFixed(1)}" y="${H - B + 16}" text-anchor="middle" font-size="12" fill="var(--muted)">${esc(p.x)}</text></g>`).join("")}
  </svg>`;
}

function trendChart(D, g){
  const M = D.meets.filter(m => !["reg","state"].includes(m.k));
  const by = {}; Object.values(D.athletes).filter(a => a.g === g).forEach(a => Object.entries(a.res).forEach(([e, rs]) => {
    if (!GROUP[e]) return; const ok = rs.filter(r => r.v != null); if (ok.length < 2) return;
    ok.slice(1).forEach(r => (by[r.m] ||= []).push(better(e, r.v, ok[0].v))); }));
  const pts = M.filter(m => (by[m.k] || []).length >= 3).map(m => { const v = median(by[m.k]); return {x: ab(m), v, txt: sgn(v), tip: `${m.n}: median ${sgn(v)} vs first race (${by[m.k].length} marks)`}; });
  if (!pts.length) return "";
  pts.unshift({x: "First", v: 0, txt: "0%", tip: "Each athlete's first mark = 0%"});
  return `<div class="panel"><div class="eyebrow">${GN[g]} · all events</div><h3 style="margin:2px 0 0">How much better than their first race, meet by meet</h3>
    <p class="note" style="margin:2px 0 8px">Median % better than each athlete's own first mark in that event. Up = better.</p>
    ${lineChart(pts, "high", {label: GN[g] + " median improvement by meet", fmt: v => sgn(v), base: 0, baseLabel: "first race"})}
    <p class="note" style="margin:6px 0 0">Regional and State left out: only qualifiers raced there.</p></div>`;
}

/* pick a kid: line chart per event */
function kidCharts(D){
  const L = Object.entries(D.athletes).filter(([, a]) => Object.keys(a.stats).length).sort((x, y) => x[1].name.localeCompare(y[1].name));
  if (!CW.kid || !D.athletes[CW.kid]) CW.kid = (L.find(([, a]) => a.name === "Landon Dennis") || L[0])[0];
  const a = D.athletes[CW.kid], M = Object.fromEntries(D.meets.map(m => [m.k, m]));
  const toTxt = (e, v) => FIELD(e) ? `${Math.floor(v / 12)}' ${+(v % 12).toFixed(2)}"` : v >= 60 ? `${Math.floor(v / 60)}:${(v % 60).toFixed(2).padStart(5, "0")}` : v.toFixed(2);
  const evs = ["100","200","400","800","1600","3200","100H","110H","300H","HJ","LJ","PV","SP","DT"].filter(e => a.res[e] && a.res[e].filter(r => r.v != null).length);
  return `<div class="panel"><div class="bar"><h2>One kid's season</h2><label class="cw-sel no-print">Athlete <select onchange="CW.kid=this.value;render()">${L.map(([id, x]) => `<option value="${id}" ${id === CW.kid ? "selected" : ""}>${esc(x.name)} (${x.g === "G" ? "G" : "B"}, ${x.gr}th)</option>`).join("")}</select></label></div>
    <p class="note" style="margin:2px 0 8px">${nm(CW.kid, a.name)} · every meet, every event. Up = better, gold dot = season best.</p>
    <div class="cw-grid2">${evs.map(e => { const rs = a.res[e].filter(r => r.v != null), s = a.stats[e] || {};
      const prior = ((a.prior || {})[e] || []).map(p => `${p.yr}: ${p.mk}`).join(" · ");
      return `<div><h3 style="margin:0">${esc(D.evn[e] || e)} <span class="muted" style="font-weight:400;font-size:14px">${esc(s.first || "")} → <b>${esc(s.best || "")}</b>${s.imp ? ` (${sgn(s.imp)})` : ""}</span></h3>
        ${lineChart(rs.map(r => ({x: ab(M[r.m]), v: r.v, txt: r.mk, tip: `${M[r.m].n}: ${r.mk}${r.pl ? " (" + ord(r.pl) + ")" : ""}`})), FIELD(e) ? "high" : "low", {h: 170, label: `${a.name} ${D.evn[e] || e} by meet`, fmt: v => toTxt(e, v)})}
        ${prior ? `<p class="note" style="margin:2px 0 0">Earlier seasons: ${esc(prior)}</p>` : ""}</div>`; }).join("")}</div></div>`;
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

/* ---------- JH → HS pipeline: does coaching kids in JH carry into HS buy-in? (winter conditioning 2026–27) ----------
   Live: winter yes list (WINTER.ids), attendance (AT.data), and who ran 2026 JH track for Coach Witt (R26 athletes). 6th graders aren't invited until Jan 5, so they're left out. */
function pipeline(){
  const W = (typeof WINTER !== "undefined" && WINTER) || {ids: []}, att = (window.AT && AT.data) ? AT.data() : {}, D = R();
  if (!D || !W.ids.length) return "";
  const days = Object.keys(att).sort(), hsDays = days.filter(d => att[d].some(id => (A(id) || {}).level === "HS"));
  if (!hsDays.length) return "";
  const came = id => days.filter(d => att[d].includes(id)).length;
  const mine = id => !!D.athletes[id];   // ran JH track for Coach Witt in spring 2026
  const yes = W.ids.map(A).filter(a => a && a.level === "HS");
  const grp = (lab, L) => ({lab, n: L.length, c: L.filter(a => came(a.id)).length});
  const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
  const rows = [grp("Freshmen who ran JH for us in 2026", yes.filter(a => mine(a.id))), grp("Everyone else (mostly 10th–12th)", yes.filter(a => !mine(a.id)))];
  const all = [...new Set(days.flatMap(d => att[d]))].map(A).filter(a => a && a.level === "HS");
  const visits = all.reduce((s, a) => s + came(a.id), 0), mineV = all.filter(a => mine(a.id)).reduce((s, a) => s + came(a.id), 0);
  const mineAll = all.filter(a => mine(a.id)).length;
  return `<div class="panel"><div class="eyebrow">JH → HS pipeline · winter conditioning ${esc(fmtD(hsDays[0]))} – ${esc(fmtD(hsDays[hsDays.length - 1]))} (${hsDays.length} HS sessions)</div>
    <h2 style="margin:2px 0 6px">The kids we coached in JH are the ones showing up in HS</h2>
    <div class="su-stats" style="margin:8px 0">
      <div class="panel su-stat"><b>${pc(rows[0].c, rows[0].n)}%</b><span>of our 2026 JH kids who said yes have come (${rows[0].c} of ${rows[0].n})</span></div>
      <div class="panel su-stat"><b>${pc(rows[1].c, rows[1].n)}%</b><span>of all other HS kids who said yes have come (${rows[1].c} of ${rows[1].n})</span></div>
      <div class="panel su-stat"><b>${pc(mineV, visits)}%</b><span>of all HS check-ins come from our 2026 JH kids (${mineV} of ${visits})</span></div>
      <div class="panel su-stat"><b>${mineAll} of ${all.length}</b><span>different HS kids who've come ran JH for us</span></div>
    </div>
    <div class="tbl"><table><thead><tr><th>Said yes to winter (HS)</th><th>Said yes</th><th>Came at least once</th><th>Show-up rate</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${esc(r.lab)}</td><td class="mono">${r.n}</td><td class="mono">${r.c}</td><td class="mono"><b>${pc(r.c, r.n)}%</b></td></tr>`).join("")}</tbody></table></div>
    <p style="margin:10px 0 0"><b>Takeaway:</b> buy-in follows relationships. HS coaches must be involved in JH development, even if it's just building rapport, because the kids who already know us are the ones who show up.</p>
    <p class="note" style="margin:6px 0 0">Live from the winter sign-up list and attendance. "Said yes" leaves out kids in a winter sport, waiting on a physical, or starting after break. 6th graders aren't counted (not invited until Jan 5).</p></div>`;
}
const fmtD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-US", {month: "short", day: "numeric"}); };

function develop(){
  const L = DEV(); if (!L.length) return `${back}<h1>Development</h1><p class="note">No season data loaded.</p>`;
  const cur = L.find(x => x.key === CW.yr) || L[0], D = cur.data;
  if (cur.xc) return xcDevelop(L, cur);
  return `${back}<div class="stack cw-print"><div class="bar"><div><div class="eyebrow">Coach Ryan Witt · athlete development</div><h1>Development</h1></div>
      <div class="cw-sel no-print"><label>Season <select onchange="CW.yr=this.value;render()">${L.map(x => `<option value="${x.key}" ${x.key === cur.key ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></label><a class="btn sm" href="#coachrec">Coaching record →</a></div></div>
    ${pipeline()}
    ${cur.hs ? hsStrengths(D) : ""}
    ${trackScore(D)}
    <details class="cw-more"><summary>More detail: ${cur.hs ? "" : "AD summary, "}relays, each kid, every event</summary>
    ${cur.hs ? "" : adCase(D)}
    <div><h2 style="margin-bottom:10px">Relays through the season</h2><div class="cw-grid2">${(cur.hs ? ["G-4x100","G-4x400","G-4x800","B-4x100","B-4x400","B-4x800"] : ["G-4x100","G-4x400","B-4x100","B-4x400"]).map(k => relayChart(D, k)).join("")}</div></div>
    <div><h2 style="margin-bottom:10px">Kids through the season</h2><div class="cw-grid2">${trendChart(D, "G")}${trendChart(D, "B")}</div></div>
    ${kidCharts(D)}
    ${athTable(D)}
    </details>
    <p class="note no-print">Each new season shows up in the Season menu once its results are added.</p></div>`;
}


/* ---------- simple scorecard: is it working? ---------- */
const ST = {good: ["Working", "cw-ok", "✓"], ok: ["Watch", "cw-warn", "!"], bad: ["Needs work", "cw-bad", "✗"]};
const lvl = (v, good, ok, lowBetter) => lowBetter ? (v <= good ? "good" : v <= ok ? "ok" : "bad") : (v >= good ? "good" : v >= ok ? "ok" : "bad");
function scoreList(items){
  return `<div class="cw-score">${items.map(it => { const [lab, cls, ic] = ST[it.st]; return `<details class="cw-check-d"><summary class="cw-check ${cls}"><span class="cw-ic" aria-hidden="true">${ic}</span>
    <div><div class="cw-q">${it.q}</div><div class="cw-v"><b>${it.v}</b> <span class="muted">· goal ${it.goal}</span></div></div><span class="cw-st">${lab} ${caret(false)}</span></summary>
    <div class="cw-how"><b>How it's figured:</b> ${it.how}${it.lv ? `<br><b>Rating:</b> ${it.lv}` : ""}</div></details>`; }).join("")}</div>`;
}
function attention(rows, empty){
  return `<div class="panel"><h2 style="margin:0">Didn't improve this season</h2><p class="note" style="margin:2px 0 8px">Only events with 3+ marks: the season best came at the first meet and was never beaten. Events with one mark aren't counted here or in the improving numbers. Worth a look at training, event fit, or health.</p>
    ${rows.length ? `<ul style="margin:0;padding-left:18px">${rows.join("")}</ul>` : `<p style="margin:0">${empty}</p>`}</div>`;
}
function trackScore(D){
  const X = D.metrics, ath = Object.entries(D.athletes), pc = (a, b) => b ? Math.round(a / b * 100) : 0;
  const by = g => ath.filter(([, a]) => a.g === g).flatMap(([, a]) => Object.values(a.stats).filter(s => s.imp != null));
  const gB = by("B"), gG = by("G"), relUp = X.relays.filter(r => r.d > 0).length;
  const items = [
    {how: "Every athlete-event with 2+ marks. Compare the first mark of the season to the season best; it counts as better if the best beat the first mark. Bad or missing marks (DNS, fouls, no time) are left out.", lv: "Working 75%+ \u00b7 Watch 60\u201374% \u00b7 Needs work under 60%", q: "Do kids get better during the season?", v: `${pc(X.all.improved, X.all.n)}% of events`, goal: "75%+", st: lvl(pc(X.all.improved, X.all.n), 75, 60)},
    {how: "Same as above, girls only.", lv: "Working 75%+ \u00b7 Watch 60\u201374% \u00b7 Needs work under 60%", q: "Girls improving?", v: `${pc(gG.filter(s => s.imp > 0).length, gG.length)}%`, goal: "75%+", st: lvl(pc(gG.filter(s => s.imp > 0).length, gG.length), 75, 60)},
    {how: "Same as above, boys only.", lv: "Working 75%+ \u00b7 Watch 60\u201374% \u00b7 Needs work under 60%", q: "Boys improving?", v: `${pc(gB.filter(s => s.imp > 0).length, gB.length)}%`, goal: "75%+", st: lvl(pc(gB.filter(s => s.imp > 0).length, gB.length), 75, 60)},
    {how: "Athletes who did the same event in an earlier season (athletic.net season records). This season's best vs. their most recent earlier-season best. Confirmed bad old marks are left out.", lv: "Working 80%+ \u00b7 Watch 60\u201379% \u00b7 Needs work under 60%", q: "Do returners beat last year?", v: `${X.yoy.improved} of ${X.yoy.n}`, goal: "80%+", st: lvl(pc(X.yoy.improved, X.yoy.n), 80, 60)},
    {how: "Athletes with 3+ marks in an event. The share whose season best came " + (D.lateTxt || "on or after May 7 (Delphi, WCJC, Regional, State)") + ".", lv: "Working 50%+ \u00b7 Watch 35\u201349% \u00b7 Needs work under 35%", q: "Are we peaking at the end?", v: `${pc(X.late.late, X.late.n)}% of bests in the last 3 weeks`, goal: "50%+", st: lvl(pc(X.late.late, X.late.n), 50, 35)},
    {how: "A relays only (our fastest team in each meet; B relays never count). First race of the season vs. the best.", lv: "Working = every relay faster \u00b7 Watch = at least half \u00b7 Needs work = fewer than half", q: "Are the main relays faster?", v: `${relUp} of ${X.relays.length}`, goal: "all", st: relUp === X.relays.length ? "good" : relUp * 2 >= X.relays.length ? "ok" : "bad"},
  ];
  if (!X.yoy.n) { const i = items.findIndex(it => /returners beat last year/i.test(it.q)); if (i >= 0) items.splice(i, 1); }
  const flat = ath.flatMap(([id, a]) => Object.entries(a.stats).filter(([, s]) => s.imp != null && s.imp <= 0 && s.n >= 3).map(([e, s]) => { const ok = a.res[e].filter(r => r.v != null); return `<li>${nm(id, a.name)} · ${esc(D.evn[e] || e)}: best was the first meet, <b class="mono">${esc(ok[0].mk)}</b>; after that <span class="mono">${ok.slice(1).map(r => esc(r.mk)).join(", ")}</span></li>`; }));
  return `<div class="panel"><h2 style="margin:0">Is it working?</h2>${scoreList(items)}</div>
    <div class="cw-grid2">${trendChart(D, "G")}${trendChart(D, "B")}</div>
`;
}
function xcScore(D, pk, PA, runners, f, M){
  const X = D.metrics, pc = (a, b) => b ? Math.round(a / b * 100) : 0;
  const gap = g => { const p = pk(g); return p.length > 1 ? p[0].spread - Math.min(...p.slice(1).map(x => x.spread)) : 0; };
  const std = g => PA[g] ? PA[g].avg - PA[g].std : 0;
  const items = [
    {how: "Runners with 2+ races. First 3K of the season vs. season best. Courses differ, so this uses the best, not the last race.", lv: "Working 80%+ \u00b7 Watch 65\u201379% \u00b7 Needs work under 65%", q: "Do runners get faster during the season?", v: `${X.improved} of ${X.n}`, goal: "80%+", st: lvl(pc(X.improved, X.n), 80, 65)},
    {how: "Average of our 5 fastest boys' season-best 3K times vs. the small-school state team standard (12:15).", lv: "Working = under \u00b7 Watch = up to 20s over \u00b7 Needs work = more than 20s over", q: "Boys top-5 PR average vs 12:15 standard", v: PA.B ? `${PA.B.avgTxt} (${std("B") <= 0 ? f(-std("B")) + " under" : f(std("B")) + " over"})` : "—", goal: "under", st: lvl(std("B"), 0, 20, true)},
    {how: "Average of our 5 fastest girls' season-best 3K times vs. the small-school state team standard (13:30).", lv: "Working = under \u00b7 Watch = up to 20s over \u00b7 Needs work = more than 20s over", q: "Girls top-5 PR average vs 13:30 standard", v: PA.G ? `${PA.G.avgTxt} (${std("G") <= 0 ? f(-std("G")) + " under" : f(std("G")) + " over"})` : "—", goal: "under", st: lvl(std("G"), 0, 20, true)},
    {how: "Gap between our 1st and 5th boy at each meet: the first meet's gap vs. the tightest gap later in the season.", lv: "Working 30s+ tighter \u00b7 Watch 10\u201329s \u00b7 Needs work under 10s", q: "Is the boys pack tightening? (1–5 gap)", v: `${f(gap("B"))} tighter`, goal: "30s+", st: lvl(gap("B"), 30, 10)},
    {how: "Gap between our 1st and 5th girl at each meet: first meet vs. tightest later gap.", lv: "Working 30s+ tighter \u00b7 Watch 10\u201329s \u00b7 Needs work under 10s", q: "Is the girls pack tightening?", v: `${f(gap("G"))} tighter`, goal: "30s+", st: lvl(gap("G"), 30, 10)},
    {how: "Runners with 3+ races. The share whose season best came in the last 3 meets (WCJC, Fountain Central, State).", lv: "Working 60%+ \u00b7 Watch 40\u201359% \u00b7 Needs work under 40%", q: "Are we peaking at the end?", v: `${X.late} of ${X.lateN} ran their best in the last 3 meets`, goal: "60%+", st: lvl(pc(X.late, X.lateN), 60, 40)},
  ];
  const flat = runners.filter(([, a]) => a.stats.n >= 3 && a.stats.drop <= 0).map(([id, a]) => `<li>${nm(id, a.name)}: best was the first race, <b class="mono">${esc(a.res[0].mk)}</b>; after that <span class="mono">${a.res.slice(1).map(r => esc(r.mk)).join(", ")}</span></li>`);
  const line = g => { const P = PA[g]; const pts = pk(g).map(p => ({x: ab(M[p.m]), v: p.avg, txt: p.avgTxt, tip: `${M[p.m].n}: top-5 avg ${p.avgTxt}`})); if (P) pts.push({x: "PR avg", v: P.avg, txt: P.avgTxt, tip: "Top-5 season PR average"});
    return `<div class="panel"><div class="eyebrow">${GN[g]}</div><h3 style="margin:2px 0 8px">Top-5 average vs. the state standard</h3>${lineChart(pts, "low", {label: GN[g] + " top-5 average", fmt: f, base: P ? P.std : null, baseLabel: P ? "state standard " + P.stdTxt.replace(".0", "") : ""})}</div>`; };
  return `<div class="panel"><h2 style="margin:0">Is it working?</h2>${scoreList(items)}</div>
    <div class="cw-grid2">${line("B")}${line("G")}</div>
`;
}

/* ---------- Development: cross country ---------- */
function xcDevelop(L, cur){
  const D = cur.data, X = D.metrics, M = Object.fromEntries(D.meets.map(m => [m.k, m])), f = XC26.fmt;
  const S = SEASONS.find(x => x.xc), rB = seasonRecord(S, "B"), rG = seasonRecord(S, "G");
  const PA = X.prAvg || {};
  const pk = g => D.pack[g] || [], fst = g => pk(g)[0], bst = g => pk(g).reduce((a, b) => b.avg < a.avg ? b : a, pk(g)[0]);
  const tight = g => pk(g).reduce((a, b) => b.spread < a.spread ? b : a, pk(g)[0]);
  const runners = Object.entries(D.runners);
  const allc = g => runners.filter(([, a]) => a.g === g && (a.hon || []).some(h => h.k === "allc"));
  const grp = g => runners.filter(([, a]) => a.g === g && a.stats.n > 1);
  const up = g => grp(g).filter(([, a]) => a.stats.drop > 0).length;
  const sixth = runners.filter(([, a]) => a.gr === 6 && a.stats.n > 1);
  const ad = `<div class="panel cw-ad"><div class="bar"><div><div class="eyebrow">For the AD · the short version</div><h2>Cross country: the whole team got faster</h2></div><button type="button" class="btn sm no-print" onclick="window.print()">Print</button></div>
    <h3 style="margin:10px 0 2px">Boys</h3><ul>
      <li><b>Qualified for the IMSCCC State Meet as a team</b> (36th of 54). Top-5 PR average <b>${PA.B ? PA.B.avgTxt : ""}</b>, ${PA.B ? f(PA.B.std - PA.B.avg) : ""} under the 12:15 small-school standard; under it at ${PA.B ? PA.B.under + " of " + PA.B.meets : ""} meets.</li>
      <li><b>${allc("B").length} All-Conference</b> runners (top 15 scoring at WCJC): ${allc("B").map(([id, a]) => nm(id, a.name)).join(", ")}.</li>
      <li>${nmN2(D, "Wyatt Weigle")} won 3 individual titles as a 6th grader: Rensselaer (6th grade race), Carroll and Fountain Central.</li>
      <li>Top-5 average: <b>${fst("B").avgTxt} → ${bst("B").avgTxt}</b> (${f(fst("B").avg - bst("B").avg)} faster per runner, at ${esc(M[bst("B").m].s)}).</li>
      <li>Pack tightened: 1–5 gap <b>${fst("B").spreadTxt} → ${tight("B").spreadTxt}</b>.</li>
      <li>${rB.invW} invitational titles (${S.meets.filter(m => m.inv && Array.isArray(m.B) && m.B[0][0] === BC).map(m => meetLink(m.k, M[m.k].s, S)).join(", ")}), WCJC runner-up, ${rB.w}–${rB.l} head-to-head.</li>
      <li><b>${up("B")} of ${grp("B").length}</b> boys ran faster than their first race.</li></ul>
    <h3 style="margin:12px 0 2px">Girls</h3><ul>
      <li>${nmN2(D, "Josie Adams")} qualified for State as an individual. <b>${allc("G").length} All-Conference</b>: ${allc("G").map(([id, a]) => nm(id, a.name)).join(", ")}.</li>
      <li>Top-5 PR average <b>${PA.G ? PA.G.avgTxt : ""}</b>, ${PA.G ? f(PA.G.avg - PA.G.std) : ""} from the 13:30 team standard. That's the gap to close to race State as a team.</li>
      <li>Top-5 average: <b>${fst("G").avgTxt} → ${bst("G").avgTxt}</b> (${f(fst("G").avg - bst("G").avg)} faster per runner). 1–5 gap <b>${fst("G").spreadTxt} → ${tight("G").spreadTxt}</b>.</li>
      <li>WCJC 3rd, ${rG.w}–${rG.l} head-to-head. <b>${up("G")} of ${grp("G").length}</b> girls ran faster than their first race.</li></ul>
    <h3 style="margin:12px 0 2px">Whole team</h3><ul>
      <li><b>${X.improved} of ${X.n}</b> runners with 2+ races got faster; typical drop <b>${f(X.medianDrop)}</b> over 3K. ${X.sbs} new season bests.</li>
      <li><b>${X.late} of ${X.lateN}</b> runners ran their season best in the last three meets (WCJC, Fountain Central, State).</li>
      <li>${sixth.length} sixth graders raced; median drop ${f(median(sixth.map(([, a]) => a.stats.drop)))}. That's next year's pack.</li></ul>
    <p class="note" style="margin:6px 0 0">Courses differ (LCC and Carroll ran slow for everyone), so the trend matters more than any one meet.</p></div>`;
  const pack = g => { const P = PA[g]; const pts = pk(g).map(p => ({x: ab(M[p.m]), v: p.avg, txt: p.avgTxt, tip: `${M[p.m].n}: top-5 avg ${p.avgTxt}, 1–5 gap ${p.spreadTxt}`}));
    if (P) pts.push({x: "PR avg", v: P.avg, txt: P.avgTxt, tip: `Average of our top-5 season PRs: ${P.avgTxt}`});
    return `<div class="panel"><div class="eyebrow">${GN[g]} · top 5</div><h3 style="margin:2px 0 0">Top-5 average vs. the state standard</h3><p class="note" style="margin:2px 0 8px">Average 3K time of our first five at each meet; the last dot averages our top 5 season PRs. Dashed line = small-school state standard${P ? ` (${P.stdTxt.replace(".0", "")})` : ""}. Up = faster.</p>
      ${lineChart(pts, "low", {label: GN[g] + " top-5 average by meet", fmt: f, base: P ? P.std : null, baseLabel: P ? `state standard ${P.stdTxt.replace(".0", "")}` : ""})}
      ${P ? `<p class="note" style="margin:4px 0 0">Under the standard at <b>${P.under} of ${P.meets}</b> meets · top-5 PR average <b>${P.avgTxt}</b> (${P.avg < P.std ? `${f(P.std - P.avg)} under` : `${f(P.avg - P.std)} over`}).</p>` : ""}
      <h3 style="margin:12px 0 0">1–5 gap (pack)</h3><p class="note" style="margin:2px 0 8px">Time from our 1st to 5th runner. Up = tighter pack.</p>
      ${lineChart(pk(g).map(p => ({x: ab(M[p.m]), v: p.spread, txt: p.spreadTxt, tip: `${M[p.m].n}: 1–5 gap ${p.spreadTxt}`})), "low", {h: 160, label: GN[g] + " pack gap by meet", fmt: f})}</div>`; };
  const L2 = runners.slice().sort((x, y) => x[1].name.localeCompare(y[1].name));
  if (!CW.xkid || !D.runners[CW.xkid]) CW.xkid = (L2.find(([, a]) => a.name === "Josie Adams") || L2[0])[0];
  const k = D.runners[CW.xkid];
  const kid = `<div class="panel"><div class="bar"><h2>One runner's season</h2><label class="cw-sel no-print">Runner <select onchange="CW.xkid=this.value;render()">${L2.map(([id, x]) => `<option value="${id}" ${id === CW.xkid ? "selected" : ""}>${esc(x.name)} (${x.g}${x.gr ? ", " + x.gr + "th" : ""})</option>`).join("")}</select></label></div>
    <p class="note" style="margin:2px 0 8px">${nm(CW.xkid, k.name)} · ${esc(k.stats.first)} → <b>${esc(k.stats.best)}</b>${k.stats.drop > 0 ? ` (−${f(k.stats.drop)})` : ""}. Up = faster, gold dot = season best.</p>
    ${lineChart(k.res.map(r => ({x: ab(M[r.m]), v: r.v, txt: r.mk, tip: `${M[r.m].n}: ${r.mk}`})), "low", {label: k.name + " 3K by meet", fmt: f})}</div>`;
  const rows = runners.filter(([, a]) => CW.g === "All" || a.g === CW.g).sort((x, y) => CW.sort === "name" ? x[1].name.localeCompare(y[1].name) : (y[1].stats.pct ?? -1) - (x[1].stats.pct ?? -1));
  const opt = (v, l, c) => `<option value="${v}" ${v === c ? "selected" : ""}>${l}</option>`;
  const table = `<div class="panel"><div class="bar"><h2>Every runner</h2><div class="cw-sel no-print"><label>Team <select onchange="CW.g=this.value;render()">${opt("All","All",CW.g)}${opt("G","Girls",CW.g)}${opt("B","Boys",CW.g)}</select></label><label>Sort <select onchange="CW.sort=this.value;render()">${opt("imp","Biggest drop",CW.sort)}${opt("name","Name",CW.sort)}</select></label></div></div>
    <div class="tbl" style="overflow-x:auto"><table><thead><tr><th>Runner</th><th>First race</th><th>Season best</th><th>Drop</th><th>Races</th><th>Season bests</th><th>Best at</th></tr></thead><tbody>
    ${rows.map(([id, a]) => `<tr><td>${nm(id, a.name)} <span class="muted">${a.gr ? a.gr + "th" : ""}</span></td><td class="mono">${esc(a.stats.first)}</td><td class="mono"><b>${esc(a.stats.best)}</b></td><td class="mono">${a.stats.drop > 0 ? `<span class="cw-w">−${f(a.stats.drop)} (${a.stats.pct}%)</span>` : "—"}</td><td>${a.stats.n}</td><td>${a.stats.sbs}</td><td>${esc(M[a.stats.bestM].s)}</td></tr>`).join("")}</tbody></table></div>
    <p class="note" style="margin:6px 0 0">Grade = fall 2026. 3K for every race.</p></div>`;
  return `${back}<div class="stack cw-print"><div class="bar"><div><div class="eyebrow">Coach Ryan Witt · athlete development</div><h1>Development</h1></div>
      <div class="cw-sel no-print"><label>Season <select onchange="CW.yr=this.value;render()">${L.map(x => `<option value="${x.key}" ${x.key === cur.key ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></label><a class="btn sm" href="#sheetxc26">Printable one-pager</a><a class="btn sm" href="#coachrec">Coaching record →</a></div></div>
    ${xcScore(D, pk, PA, runners, f, M)}
    <details class="cw-more"><summary>More detail: AD summary, pack charts, each runner</summary>
    ${ad}
    <div><h2 style="margin-bottom:10px">Team through the season</h2><div class="cw-grid2">${pack("B")}${pack("G")}</div><p class="note" style="margin:6px 0 0">Meets: WL/Klon = vs West Lafayette &amp; Klondike · Mav = Mav Stampede · Ren = Rensselaer · LCC = Central Catholic Invite · City/Co = City/County · FC = Fountain Central.</p></div>
    ${kid}${table}</details></div>`;
}
const nmN2 = (D, name) => { const h = Object.entries(D.runners).find(([, a]) => a.name === name); return h ? nm(h[0], name) : esc(name); };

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

/* ---------- printable XC one-pager ---------- */
function sheetxc26(){
  if (!window.XC26) return `${back}<p>XC results not loaded.</p>`;
  const D = XC26.data, f = XC26.fmt, M = Object.fromEntries(D.meets.map(m => [m.k, m])), S = SEASONS.find(x => x.xc), PA = D.metrics.prAvg;
  const mn = k => M[k].url ? `<a href="${esc(M[k].url)}" target="_blank" rel="noopener">${esc(M[k].n)}</a>` : esc(M[k].n);
  const cell = (m, g) => { const L = m[g];
    if (!Array.isArray(L)) return L.pl ? `<b>${ord(L.pl)} of ${L.of}</b> · ${L.pts}` : `<span class="mut">${esc(L.note)}</span>`;
    const i = L.findIndex(x => x[0] === BC), s = `${ord(i + 1)} of ${L.length} · ${L[i][1]}`; return i === 0 ? `<b>${s}</b>` : s; };
  const R = Object.entries(D.runners), pick = (g, k) => R.filter(([, a]) => a.g === g && (a.hon || []).some(h => h.k === k));
  const allc = g => pick(g, "allc").sort((x, y) => parseInt(x[1].hon.find(h => h.k === "allc").note) - parseInt(y[1].hon.find(h => h.k === "allc").note))
    .map(([id, a]) => `${nm(id, a.name)} <span class="mut">(${parseInt(a.hon.find(h => h.k === "allc").note)})</span>`).join(", ");
  const top = g => R.filter(([, a]) => a.g === g).sort((x, y) => toS(x[1].stats.best) - toS(y[1].stats.best)).slice(0, 7);
  const toS = t => { const [m, sec] = t.split(":"); return +m * 60 + +sec; };
  const pack = g => (D.pack[g] || []).map(p => `<td style="text-align:center${p.avg < PA[g].std ? ";font-weight:700;color:#004631" : ""}">${p.avgTxt}</td>`).join("");
  const mk = D.meets.filter(m => (D.pack.B || []).some(p => p.m === m.k));
  return `${back}<div class="stack"><div class="bar no-print"><div><div class="eyebrow">Printable · Letter</div><h1>2026 JH XC One-Pager</h1></div><div class="cw-sel"><button type="button" class="btn primary" onclick="window.print()">Print / Save PDF</button><a class="btn sm" href="#develop" onclick="CW.yr='2026-XC'">XC development</a></div></div>
  <div class="sh26">
    <div class="sh26-head"><img src="icons/logo-full.png" alt="Benton Central Bison"><div><div class="k">Benton Central Junior High Cross Country</div><h1>2026 Season in Review</h1></div></div>
    <div class="sh26-top">
      <div><div class="sh26-hero"><div class="t">STATE QUALIFIERS</div><div class="n">Boys team · 36th of 54</div>
        <div>Top-5 PR avg <b>${PA.B.avgTxt}</b><br><span style="font-size:12px">${f(PA.B.std - PA.B.avg)} under the 12:15 standard</span></div>
        <div style="border-top:1px solid #004631;margin-top:6px;padding-top:4px;font-size:12px">${nmN2(D, "Josie Adams")} qualified as an individual</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
          <div style="border:2px solid #004631;border-radius:6px;padding:6px 8px"><b style="font:800 24px var(--display);color:#004631">2nd</b><br><span style="font-size:12px">Boys · WCJC</span></div>
          <div style="border:2px solid #004631;border-radius:6px;padding:6px 8px"><b style="font:800 24px var(--display);color:#004631">7</b><br><span style="font-size:12px">All-Conference</span></div></div></div>
      <div><h2 style="margin-top:0">Meet results &amp; team scores</h2><table><thead><tr><th>Date</th><th>Meet</th><th>Girls</th><th>Boys</th></tr></thead><tbody>
        ${S.meets.map(m => `<tr><td>${M[m.k].d.slice(5).replace("-", "/").replace(/^0/, "")}</td><td>${mn(m.k)}</td><td>${cell(m, "G")}</td><td>${cell(m, "B")}</td></tr>`).join("")}
      </tbody></table></div></div>
    <h2>Honors</h2>
    <div class="sh26-cols"><div><ul>
      <li><b>All-Conference boys</b> (top 15 scoring at WCJC): ${allc("B")}</li>
      <li><b>All-Conference girls</b>: ${allc("G")}</li></ul></div>
      <div><ul>
      <li><b>Individual champion:</b> ${nmN2(D, "Wyatt Weigle")} (6th grade) · Rensselaer 6th grade race, Carroll, Fountain Central</li>
      <li><b>Team titles:</b> Boys · ${meetLink("car", "Carroll Invitational", S)}, Fountain Central Invitational</li>
      <li><b>WCJC:</b> boys 2nd, girls 3rd</li>
      <li><b>School record:</b> ${nmN2(D, "Wyatt Weigle")}, 3K 10:41.4</li></ul></div></div>
    <h2>Top-5 average by meet <span style="font-weight:400;text-transform:none;letter-spacing:0;font-size:12px;color:#56635b">· state team standard: boys 12:15 / girls 13:30 · bold = under the standard</span></h2>
    <table><thead><tr><th></th>${mk.map(m => `<th style="text-align:center">${esc(ab(m))}</th>`).join("")}<th style="text-align:center">PR avg</th></tr></thead><tbody>
      <tr><td><b>Boys</b></td>${pack("B")}<td style="text-align:center;font-weight:800;color:#004631">${PA.B.avgTxt}</td></tr>
      <tr><td><b>Girls</b></td>${pack("G")}${mk.length > (D.pack.G || []).length ? `<td class="mut" style="text-align:center">—</td>`.repeat(mk.length - D.pack.G.length) : ""}<td style="text-align:center;font-weight:800">${PA.G.avgTxt}</td></tr>
    </tbody></table>
    <h2>2026 season bests · 3K</h2>
    <div class="sh26-cols">${["B","G"].map(g => `<table><thead><tr><th>${GN[g]}</th><th>Gr</th><th style="text-align:right">Best</th><th style="text-align:right">Drop</th></tr></thead><tbody>${top(g).map(([id, a], i) => `<tr><td>${i + 1}. ${nm(id, a.name)}</td><td>${a.gr || ""}</td><td style="text-align:right"><b>${esc(a.stats.best)}</b></td><td style="text-align:right" class="mut">${a.stats.drop > 0 ? "−" + f(a.stats.drop) : "—"}</td></tr>`).join("")}</tbody></table>`).join("")}</div>
    <p class="mut" style="margin:8px 0 0;font-size:11.5px">Drop = first race of the season → season best. Full results: <a href="https://www.athletic.net/team/28727/cross-country/2026" target="_blank" rel="noopener">athletic.net</a></p>
  </div></div>`;
}

views.coachrec = coachrec;
views.sheetxc26 = sheetxc26;
// Coach Witt only (Dec 16): not other coaches, not kids
views.develop = () => (typeof isWitt === "function" && isWitt()) ? develop() : `${back}<h1>Development</h1><p class="note">This page is only for Coach Witt.</p>`;
views.sheet26 = sheet26;
CW.seasons = SEASONS;
})();
