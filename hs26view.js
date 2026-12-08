/* BC Track Hub · 2026 HS season on athlete pages (reads window.HS26 from hs2026.js).
   HS26.panel(a): each event's 2026 HS meets as a line chart (higher = better, gold dot = season best) plus the meet list.
   PRs found in the 2026 HS results: when a 2026 mark beats the PR on the athlete's page, the page PR is updated
   (marks timed only to the second must win by a full second). HS26.found lists them for coaches.
   Relay legs weren't kept in 2026, so relays aren't on athlete pages. */
(function(){
"use strict";
if (!window.HS26) return;
const H = window.HS26;
const css = `
.h26-evs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:12px}
.h26-ev{border:1px solid var(--line);border-radius:10px;padding:12px;display:grid;gap:6px}
.h26-ev h3{margin:0;font-size:17px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.h26-ev h3 span{font:700 18px var(--mono)}
.h26-chart{width:100%;height:auto;display:block}
.h26-sum{font-size:13px;color:var(--muted)}.h26-sum b{color:var(--fg)}
.h26-up{color:#1f7a3d;font-weight:700}
.h26-ev table{width:100%;border-collapse:collapse;font-size:13px}.h26-ev td{padding:3px 4px;border-top:1px solid var(--line)}
.h26-ev td.mk{font-family:var(--mono);text-align:right;white-space:nowrap}
.h26-sb{color:var(--gold);font-weight:800}
.h26-tag{display:inline-block;font:700 10px var(--body);letter-spacing:.04em;border-radius:3px;padding:0 5px;background:var(--chip);margin-left:4px;vertical-align:1px}
.h26-pr{display:inline-block;font:700 12px var(--body);border-radius:999px;padding:2px 9px;background:var(--gold);color:var(--gold-ink);margin:8px 6px 0 0}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const FIELD0 = new Set(["HJ","LJ","PV","SP","DT"]);
const FIELD = {has: e => FIELD0.has(String(e).replace(/i$/, ""))};
const OUT = ["100","200","400","800","1600","3200","100H","110H","300H","HJ","LJ","PV","SP","DT"];
const NAME = {"100":"100m","200":"200m","400":"400m","800":"800m","1600":"1600m","3200":"3200m","100H":"100m Hurdles","110H":"110m Hurdles","300H":"300m Hurdles","HJ":"High Jump","LJ":"Long Jump","PV":"Pole Vault","SP":"Shot Put","DT":"Discus","55":"55m","60":"60m","55H":"55m Hurdles"};
// indoor marks get their own cards (key "200i" etc.) and never replace outdoor PRs
const IN = ["55","60","55H","200","400","800","1600","3200","HJ","LJ","PV","SP"].map(e => e + "i");
const ORDER = OUT.concat(IN);
const base = k => k.replace(/i$/, "");
OUT.concat(["55","60","55H"]).forEach(e => NAME[e + "i"] = (NAME[e] || e) + " (indoor)");
const DIV = {JV:"JV", "V-sec":"Heats", FR:"Frosh", prelim:"Prelim"};
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const md = d => `${+d.slice(5,7)}/${+d.slice(8,10)}`;
const longD = d => `${MON[+d.slice(5,7)-1]} ${+d.slice(8,10)}, ${d.slice(0,4)}`;
const ord = n => n + (["th","st","nd","rd"][(n%100>10&&n%100<14)?0:Math.min(n%10,4)%4] || "th");
const better = (e, x, y) => FIELD.has(e) ? x - y > 0.004 : y - x > 0.004;   // tolerance: 1:12.46 parsed two ways can differ by 1e-14
const rough = r => !FIELD.has(r.e) && !/\./.test(r.m);     // timed to the second (e.g. 2:09)
const fmtField = m => { const [f, i] = m.split("-"); return `${f}' ${i}"`; };
const ATH = () => (typeof ATHLETES !== "undefined" ? ATHLETES : []);
function prVal(e, m){
  if (!m) return null; m = String(m).replace(/[a-z*]+$/i, "").trim();
  if (FIELD.has(e)) { const x = m.match(/(\d+)'\s*([\d.]+)?/); return x ? (+x[1]) * 12 + (+(x[2] || 0)) : null; }
  const p = m.split(":"); if (p.some(x => isNaN(+x))) return null; return p.reduce((t, x) => t * 60 + (+x), 0);
}

/* every individual 2026 HS mark for one athlete, by event, in date order */
function marksFor(a){
  const names = [a.fullName || a.name, a.name, ...(a.aka || [])].map(x => (x || "").toLowerCase());
  const out = {};
  H.meets.forEach(M => (M.rows || []).forEach(r => {
    const k = M.indoor ? r.e + "i" : r.e;
    if (r.relay || r.v == null || !ORDER.includes(k)) return;
    if (!(r.id === a.id || (!r.id && names.includes((r.name || "").toLowerCase())))) return;
    (out[k] ||= []).push(Object.assign({meet: M}, r));
  }));
  Object.values(out).forEach(L => L.sort((p, q) => p.meet.d.localeCompare(q.meet.d)));
  return out;
}
const bestOf = (e, L) => L.reduce((b, r) => !b || better(e, r.v, b.v) ? r : b, null);

/* PRs hiding in the 2026 HS results: update the page PR and remember what changed */
H.found = [];
function applyPRs(){
  H.found = [];
  ATH().filter(a => a.level === "HS").forEach(a => {
    const M = marksFor(a);
    Object.entries(M).forEach(([e, L]) => {
      if (!OUT.includes(e)) return;   // indoor marks never replace outdoor PRs
      const b = bestOf(e, L); if (!b) return;
      a.prs = a.prs || {}; a.pri = a.pri || {};
      const old = a.prs[e], ov = prVal(e, old);
      const wins = ov == null || (rough(b) ? (FIELD.has(e) ? b.v - ov >= 1 : ov - b.v >= 1) : better(e, b.v, ov));
      if (!wins) return;
      a.prs[e] = FIELD.has(e) ? fmtField(b.m) : b.m;
      a.pri[e] = `${longD(b.meet.d)} · ${b.meet.n || b.meet.s}`;
      a._h26pr = Object.assign({}, a._h26pr, {[e]: old || ""});
      H.found.push({id: a.id, name: a.name, e, old: old || "", mark: b.m, meet: b.meet.s, d: b.meet.d});
    });
  });
}

/* line chart: one point per meet, higher = better, gold = season best */
function chart(e, all){
  const per = {}; all.forEach(r => { const k = r.meet.k; if (!per[k] || better(e, r.v, per[k].v)) per[k] = r; });   // one point per meet: that day's best
  const L = all.filter(r => per[r.meet.k] === r);
  const W = 300, Ht = 120, pl = 44, pr = 10, pt = 10, pb = 22;
  const vs = L.map(r => r.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * 0.12 || (FIELD.has(e) ? 6 : 0.5);
  const y0 = lo - pad, y1 = hi + pad;
  const X = i => L.length === 1 ? pl + (W - pl - pr) / 2 : pl + i * (W - pl - pr) / (L.length - 1);
  const Y = v => { const t = (v - y0) / (y1 - y0); return pt + (FIELD.has(e) ? 1 - t : t) * (Ht - pt - pb); };
  const best = bestOf(e, L);
  const lab = v => FIELD.has(e) ? `${Math.floor(v / 12)}'${(v % 12).toFixed(v % 1 ? 1 : 0)}` : (v >= 60 ? `${Math.floor(v / 60)}:${(v % 60).toFixed(0).padStart(2, "0")}` : v.toFixed(1));
  const top = FIELD.has(e) ? hi : lo, bot = FIELD.has(e) ? lo : hi;
  const path = L.map((r, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(r.v).toFixed(1)}`).join(" ");
  return `<svg class="h26-chart" viewBox="0 0 ${W} ${Ht}" role="img" aria-label="${NAME[e]} marks across the 2026 season; higher on the chart is better">
    <line x1="${pl}" x2="${W - pr}" y1="${Y(top).toFixed(1)}" y2="${Y(top).toFixed(1)}" stroke="var(--line)" stroke-dasharray="3 3"></line>
    <line x1="${pl}" x2="${W - pr}" y1="${Y(bot).toFixed(1)}" y2="${Y(bot).toFixed(1)}" stroke="var(--line)" stroke-dasharray="3 3"></line>
    <text x="${pl - 6}" y="${(Y(top) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--muted)">${lab(top)}</text>
    ${top !== bot ? `<text x="${pl - 6}" y="${(Y(bot) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--muted)">${lab(bot)}</text>` : ""}
    ${L.length > 1 ? `<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"></path>` : ""}
    ${L.map((r, i) => { const b = r === best, open = r.div === "JV" || r.div === "FR";
      return `<circle cx="${X(i).toFixed(1)}" cy="${Y(r.v).toFixed(1)}" r="${b ? 5.5 : 4}" fill="${open ? "var(--surface,#fff)" : b ? "var(--gold)" : "var(--accent)"}" stroke="${b ? "var(--gold)" : "var(--accent)"}" stroke-width="2"><title>${esc(r.meet.s)} · ${esc(r.m)}</title></circle>
        <text x="${X(i).toFixed(1)}" y="${Ht - 6}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${md(r.meet.d)}</text>`; }).join("")}
  </svg>`;
}

function evCard(a, e, L){
  const best = bestOf(e, L), first = L[0];
  const gain = L.length > 1 && best !== first ? Math.abs(best.v - first.v) : 0;
  const gainTxt = !gain ? "" : FIELD.has(e) ? `+${gain >= 12 ? `${Math.floor(gain / 12)}' ` : ""}${(gain % 12).toFixed(gain % 1 ? 2 : 0).replace(/\.?0+$/, "")}"` : `−${gain.toFixed(2)}s`;
  const was = (a._h26pr || {})[e];
  let run = null;
  const rows = L.map(r => {
    let sb = false; if (run == null) run = r.v; else if (better(e, r.v, run)) { sb = true; run = r.v; }
    return `<tr><td>${md(r.meet.d)} · ${esc(r.meet.s)}${r.div ? `<span class="h26-tag">${DIV[r.div] || esc(r.div)}</span>` : ""}</td><td>${r.pl ? ord(r.pl) : "—"}</td><td class="mk">${esc(r.m)}${sb ? ` <span class="h26-sb" title="New season best">★</span>` : ""}</td></tr>`;
  }).join("");
  return `<div class="h26-ev"><h3>${NAME[e]}<span>${esc(best.m)}</span></h3>
    ${chart(e, L)}
    <div class="h26-sum">${L.length === 1 ? `One mark: <b>${esc(best.m)}</b>` : !gain ? `Season best came at the first meet: <b>${esc(best.m)}</b>` : `First meet <b>${esc(first.m)}</b> → best <b>${esc(best.m)}</b> · <span class="h26-up">${gainTxt}</span>`}${was !== undefined ? ` · <b>PR found</b>${was ? ` (page had ${esc(was)})` : ""}` : ""}</div>
    <table><tbody>${rows}</tbody></table></div>`;
}

function panel(a){
  if (!a || a.level !== "HS") return "";
  const M = marksFor(a), evs = ORDER.filter(e => M[e]);
  if (!evs.length) return "";
  const nMeets = new Set(evs.flatMap(e => M[e].map(r => r.meet.k))).size;
  const prs = Object.keys(a._h26pr || {});
  return `<div class="panel"><div class="bar"><div><div class="eyebrow">High school · Spring 2026</div><h2>2026 HS season</h2></div><span class="muted">${nMeets} meet${nMeets === 1 ? "" : "s"} so far</span></div>
    ${prs.length ? `<div>${prs.map(e => `<span class="h26-pr">PR found · ${NAME[e]} ${esc(bestOf(e, M[e]).m)}</span>`).join("")}</div>` : ""}
    <p class="note" style="margin:8px 0 0">Indoor events have their own graphs. Graph: higher = better, gold dot = season best, hollow dot = JV or frosh race. ★ = new season best that meet.</p>
    <div class="h26-evs">${evs.map(e => evCard(a, e, M[e])).join("")}</div></div>`;
}

H.panel = panel; H.marksFor = marksFor; H.applyPRs = applyPRs;
try { applyPRs(); if (typeof render === "function") render(); } catch(e) { console.warn("hs26", e); }
})();
