/* BC Track Hub · Points finder (Coaches → Scouting). Coach Witt, Dec 8 2026:
   "If a kid has a mark that historically could score, we need to know going into the meet so we register them."
   For each 2027 meet, takes last year's results from the same meet (window.HS26: every team's marks), and asks of every
   current BC athlete's best mark in every event: where would it have placed against the other teams, and for how many points?
   Untapped = it would score, but the event isn't one of the kid's listed events. Thin = an event the other teams barely filled.
   Scoring used: dual 5-3-1 · tri/quad 6-4-3-2-1 · invitational, conference and sectional 10-8-6-5-4-3-2-1.
   Last year's opponents include seniors who graduated, so these are estimates: a floor for "can we score", not a promise. */
(function(){
"use strict";
if (!window.HS26) return;
const H = window.HS26;
const IND = ["100","200","400","800","1600","3200","100H","110H","300H","HJ","LJ","PV","SP","DT"];
const FIELD = new Set(["HJ","LJ","PV","SP","DT"]);
const NAME = {"100":"100m","200":"200m","400":"400m","800":"800m","1600":"1600m","3200":"3200m","100H":"100H","110H":"110H","300H":"300H","HJ":"High Jump","LJ":"Long Jump","PV":"Pole Vault","SP":"Shot Put","DT":"Discus"};
const better = (e, x, y) => FIELD.has(e) ? x - y > 0.004 : y - x > 0.004;
const ATH = () => (typeof ATHLETES !== "undefined" ? ATHLETES : []).filter(a => a.level === "HS");
const ord = n => n + (["th","st","nd","rd"][(n%100>10&&n%100<14)?0:Math.min(n%10,4)%4] || "th");
function val(e, m){
  if (!m) return null; m = String(m).replace(/[a-z*]+$/i, "").trim();
  if (FIELD.has(e)) { const x = m.match(/(\d+)'\s*([\d.]+)?/) || m.match(/^(\d+)-([\d.]+)$/); return x ? (+x[1]) * 12 + (+(x[2] || 0)) : null; }
  const p = m.split(":"); if (p.some(x => x === "" || isNaN(+x))) return null; return p.reduce((t, x) => t * 60 + (+x), 0);
}
const fmtIn = v => `${Math.floor(v / 12)}' ${+(v % 12).toFixed(2)}"`;

/* 2027 schedule → the same meet last year */
const MATCH = [[/seeger/i, "seeg3"], [/newton|fountain/i, "quad1"], [/jeff|twin lakes \//i, "jeff"], [/charger/i, "charger"], [/faith|attica|central catholic/i, "quad2"],
  [/twin lakes relays/i, "tlr"], [/sheridan|clinton prairie|delphi/i, "quad3"], [/gene edmonds/i, "gene"], [/hoosier conference/i, "hcc"], [/logansport/i, "logan"],
  [/girls sectional/i, "secg"], [/boys sectional/i, "secb"], [/girls regional/i, "regg"]];
const meetOf = k => H.meets.find(m => m.k === k);
function upcoming(){
  const S = (typeof SCHEDULE !== "undefined" ? SCHEDULE : []).filter(s => s.level === "HS");
  const used = new Set(), out = [];
  S.slice().sort((p, q) => p.date.localeCompare(q.date)).forEach(s => { const hit = MATCH.find(([rx]) => rx.test(s.meet)); const m = hit && meetOf(hit[1]);
    if (m && !m.indoor) { used.add(m.k); out.push({k: m.k, label: `${s.date.slice(5).replace("-", "/")} · ${s.meet.replace(/\s*\*.*\*/, "")}`, m, s}); } });
  H.meets.filter(m => !m.indoor && !used.has(m.k)).forEach(m => out.push({k: m.k, label: `${m.s} (2026 only)`, m}));
  return out;
}
function scoring(m, g){
  const teams = new Set([...(m.rows || []).length ? ["Benton Central"] : [], ...(m.field || []).filter(r => r.g === g).map(r => r.team)]);
  if (m.type === "relays" || m.type === "conf" || m.type === "post" || teams.size > 4) return {pts: [10,8,6,5,4,3,2,1], kind: "invitational"};
  if (teams.size <= 2) return {pts: [5,3,1], kind: "dual"};
  return {pts: [6,4,3,2,1], kind: teams.size === 3 ? "tri" : "quad"};
}
/* last year's other-team marks for one event (the final, not prelims; best mark per athlete) */
function opp(m, g, e){
  const L = (m.field || []).filter(r => r.g === g && r.e === e && r.v != null && r.div !== "prelim" && r.div !== "JV" && r.div !== "FR" && r.div !== "V-sec");
  const by = {}; L.forEach(r => { const k = r.name + "|" + r.team; if (!by[k] || better(e, r.v, by[k].v)) by[k] = r; });
  return Object.values(by).sort((p, q) => FIELD.has(e) ? q.v - p.v : p.v - q.v);
}
/* how often a kid actually entered an event last year (outdoor meets they competed in) */
function usage(a, e){
  let went = 0, did = 0;
  H.meets.filter(m => !m.indoor).forEach(m => { const R = (m.rows || []).filter(r => r.id === a.id); if (!R.length) return; went++; if (R.some(r => r.e === e)) did++; });
  return {went, did};
}
const contested = (m, g, e) => (m.field || []).some(r => r.g === g && r.e === e) || (m.rows || []).some(r => r.g === g && r.e === e);
/* one meet: every scoring chance for every current athlete. Place counts the other teams AND current teammates
   who list that event with a better mark (they'd be entered too). */
function chances(m){
  const out = [];
  ["G","B"].forEach(g => { if (!(m.field || []).some(r => r.g === g)) return;   // e.g. a girls-only sectional
    const S = scoring(m, g), team = ATH().filter(a => a.g === g);
    IND.forEach(e => { if (!contested(m, g, e)) return;
      const O = opp(m, g, e);
      team.forEach(a => {
        const v = val(e, (a.prs || {})[e]); if (v == null) return;
        const mates = team.filter(b => b !== a && (b.events || []).includes(e) && (x => x != null && better(e, x, v))(val(e, (b.prs || {})[e]))).length;
        const place = 1 + O.filter(r => better(e, r.v, v)).length + mates, pts = S.pts[place - 1] || 0, U = usage(a, e);
        const listed = (a.events || []).includes(e), under = U.went >= 3 && U.did / U.went < 0.5;
        out.push({a, g, e, v, mark: a.prs[e], place, of: O.length + 1 + mates, mates, pts, listed, use: U, untapped: !listed || under, thin: O.length <= 2, kind: S.kind});
      }); }); });
  return out;
}
function thinEvents(m){
  const L = [];
  ["G","B"].forEach(g => IND.forEach(e => { if (!(m.field || []).some(r => r.g === g) || !contested(m, g, e)) return; const O = opp(m, g, e), bc = (m.rows || []).filter(r => r.g === g && r.e === e && !r.div);
    if (O.length <= 2) L.push({g, e, n: O.length, bc: bc.length, marks: O.map(r => r.m).join(", ")}); }));
  return L;
}
/* whole season: athlete-event pairs that score in several meets but aren't listed events */
function seasonUntapped(){
  const tally = {};
  upcoming().forEach(({m}) => chances(m).filter(c => c.pts > 0 && c.untapped).forEach(c => { const k = c.a.id + "|" + c.e;
    (tally[k] ||= {a: c.a, e: c.e, mark: c.mark, meets: 0, pts: 0, use: c.use, list: []}); tally[k].meets++; tally[k].pts += c.pts; tally[k].list.push(`${m.s} ${ord(c.place)}`); }));
  return Object.values(tally).sort((p, q) => q.pts - p.pts);
}

let sel = null, showAll = false;
function view(){
  const U = upcoming(); if (!U.length) return `<p class="note">No 2026 results loaded yet.</p>`;
  if (!sel || !U.some(u => u.k === sel)) sel = U[0].k;
  const u = U.find(x => x.k === sel), m = u.m, C = chances(m);
  const score = C.filter(c => c.pts > 0).sort((p, q) => q.pts - p.pts || p.place - q.place);
  const untapped = score.filter(c => c.untapped), listed = score.filter(c => !c.untapped);
  const row = c => `<tr><td><a href="#a-${c.a.id}">${esc(c.a.name)}</a> <span class="muted">${c.a.grade}</span></td><td>${NAME[c.e]}</td><td class="mono">${esc(c.mark)}</td>
    <td>${ord(c.place)} of ${c.of}${c.thin ? ` <span class="tchip">thin</span>` : ""}</td><td>${c.listed ? "" : "not listed · "}${c.use.went ? `ran it ${c.use.did} of ${c.use.went} meets` : "new"}</td><td class="mono" style="text-align:right"><b>${c.pts}</b></td></tr>`;
  const T = (L, cap) => !L.length ? `<p class="note" style="margin:0">None.</p>` : `<div class="tbl"><table><thead><tr><th>Athlete</th><th>Event</th><th>Best mark</th><th>Would have placed</th><th>Last year</th><th style="text-align:right">Pts</th></tr></thead>
    <tbody>${(cap ? L.slice(0, cap) : L).map(row).join("")}</tbody></table></div>${cap && L.length > cap ? `<p class="note" style="margin:4px 0 0"><a href="#coaches" onclick="PF.more();return false">Show all ${L.length}</a></p>` : ""}`;
  const thin = thinEvents(m);
  const SU = seasonUntapped().slice(0, 12);
  const sc = g => { const s = scoring(m, g); return `${g === "G" ? "Girls" : "Boys"} ${s.kind} ${s.pts.join("-")}`; };
  return `<p class="lede" style="margin:0 0 8px">Last year's results from the same meet, with every current Bison's best mark dropped in. <b>Untapped</b> = would score, but it isn't one of their listed events or they skipped it most meets last year: check it before entries close.</p>
    <label class="ed-row" for="pf-m" style="max-width:520px"><span>Meet</span><select id="pf-m" onchange="PF.pick(this.value)">${U.map(x => `<option value="${x.k}" ${x.k === sel ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></label>
    <p class="note" style="margin:6px 0 0">Compared against: ${esc(m.n || m.s)} (${m.d}). Scoring: ${sc("G")} · ${sc("B")}. Their 2026 seniors are gone, so treat this as a floor.</p>
    <h3 style="margin:12px 0 4px">Untapped points (${untapped.reduce((t, c) => t + c.pts, 0)} pts)</h3>${T(untapped, showAll ? 0 : 15)}
    <h3 style="margin:14px 0 4px">Thin events last year</h3>
    ${thin.length ? `<ul class="exp" style="margin:0">${thin.map(t => `<li><b>${t.g === "G" ? "Girls" : "Boys"} ${NAME[t.e]}</b>: ${t.n ? `only ${t.n} from other teams (${esc(t.marks)})` : "no one from other teams"}${t.bc ? "" : " · <b>we had nobody</b>"}</li>`).join("")}</ul>` : `<p class="note" style="margin:0">None.</p>`}
    <details style="margin-top:12px"><summary><b>Listed events that score (${listed.reduce((t, c) => t + c.pts, 0)} pts)</b></summary>${T(listed)}</details>
    <h3 style="margin:16px 0 4px">Season-wide: marks that keep scoring outside a kid's events</h3>
    ${SU.length ? `<div class="tbl"><table><thead><tr><th>Athlete</th><th>Event</th><th>Mark</th><th>Scores at</th><th>Ran it last year</th><th style="text-align:right">Pts</th></tr></thead><tbody>
      ${SU.map(x => `<tr><td><a href="#a-${x.a.id}">${esc(x.a.name)}</a></td><td>${NAME[x.e]}</td><td class="mono">${esc(x.mark)}</td><td>${x.meets} meet${x.meets === 1 ? "" : "s"}</td><td>${x.use.went ? `${x.use.did} of ${x.use.went}` : "—"}</td><td class="mono" style="text-align:right"><b>${x.pts}</b></td></tr>`).join("")}</tbody></table></div>` : `<p class="note" style="margin:0">None.</p>`}
    <p class="note" style="margin:6px 0 0">Kids are capped at 4 events, so an untapped event means trading one out. Marks come from each kid's page PRs (including the 2026 HS results).</p>`;
}
window.PF = {view, chances, usage, upcoming, seasonUntapped, thinEvents,
  pick(k){ sel = k; showAll = false; if (typeof render === "function") render(); },
  more(){ showAll = true; if (typeof render === "function") render(); }};
})();
