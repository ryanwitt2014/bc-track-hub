/* BC Track Hub · 0.1% Goals ("Trees don't grow all the way to heaven" · Coach Witt, Dec 6 2026)
   The disciplined pursuit of less: get 0.1% better every practice, stay healthy, never let today ruin tomorrow.
   Formula: goal = baseline × 1.001^sessions (speed, distance, mph). For timed races, speed goes up 0.1%, so time = baseline ÷ 1.001^sessions.
   Sessions = days from the send date × sessions per week ÷ 7 (default 4 a week → 208 a year → 1.001^208 = 1.231).
   Coaches → Today → 0.1% Goals: preview every kid's ladder, change the rate / baseline / events, tick some or all, press Send.
   Sending snapshots each kid's ladder so it doesn't drift; the kid gets a pop-up the next time they open the Hub (if they've picked
   their name), plus a "My 0.1% goals" card on the Hub home and their athlete page. "Seen" comes from hub_visits (page "goal:<id>").
   Dec 6 (evening): goals are data-based by default. Each kid's season gain = how much ranked athletes of that age/sex improve in a year
   (Tønnessen et al. 2015, PLoS ONE, Table 1) × how far the kid is from the Indiana state-meet standard (2024 IHSAA, 9th place at State)
   × the stretch level (1×, 1.5×, 2×). That gain is spread over the practices to the ★ meet as a per-practice rate (1.00x^n), capped at the
   0.1% formula, so newer kids far from state level can still get the full 0.1% path while a Lillian or Drake gets a smaller, real stretch.
   Hub key "goalplan": {rate, perWeek, style:"data"|"formula", stretch:1|1.5|2, as:{id:"1"|"1.5"|"2"|"f"}, base:{id:{ev:mark}}, off:{id:[ev]}, msg, sends:{id:{id, at, from, rate, perWeek, msg, ev:{ev:{base, lad:[{d, l, v}]}}}}} */
(function(){
"use strict";
const css = `
.gp-math{font:700 20px var(--mono);margin:4px 0}
.gp-ctl{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:8px 0}
.gp-ctl label{display:grid;gap:2px;font-size:12px;color:var(--muted)}
.gp-ctl input,.gp-ctl select{font:15px var(--body);padding:7px 10px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--fg)}
.gp-row{border:1px solid var(--line);border-radius:8px;padding:8px 10px;display:grid;gap:6px}
.gp-row.on{border-color:var(--accent);box-shadow:inset 3px 0 0 var(--accent)}
.gp-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.gp-top input[type=checkbox]{width:20px;height:20px;accent-color:var(--accent)}
.gp-ev{display:flex;flex-wrap:wrap;gap:6px}
.gp-ev span{background:var(--chip);border-radius:4px;padding:3px 8px;font-size:13px}.gp-ev b{font-family:var(--mono)}
.gp-tag{display:inline-block;font:700 11px var(--body);letter-spacing:.04em;border-radius:3px;padding:1px 6px;background:var(--chip);white-space:nowrap}
.gp-tag.sent{background:var(--accent);color:var(--accent-ink)}.gp-tag.seen{background:var(--gold);color:var(--gold-ink)}.gp-tag.old{border:1px solid var(--line);background:transparent;color:var(--muted)}
.gp-list{display:grid;gap:8px}
.gp-send{position:sticky;bottom:0;background:var(--bg);border-top:1px solid var(--line);padding:10px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;z-index:2}
.gp-lad td,.gp-lad th{white-space:nowrap}.gp-lad td.v{font:700 15px var(--mono)}
.gp-lad tr.nx td{background:var(--gold-soft)}.gp-lad tr.hit td{color:var(--muted)}
.gp-hit{color:var(--accent);font-weight:700}
.gp-q{border-left:3px solid var(--gold);padding:2px 0 2px 10px;margin:0 0 8px}
.gp-in{font:14px var(--mono);width:96px;padding:5px 6px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--fg)}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* ---------- data ---------- */
const DEF = {tgt:{}, rate:0.1, perWeek:4, style:"data", stretch:1.5, as:{}, base:{}, off:{}, msg:"", sends:{}};
let GP_SAVED = JSON.parse(JSON.stringify(DEF));
const GP = window.GP = {lv:"HS", grp:"All", q:"", sel:{}, draft:null, msg:{kind:"",text:""}, seen:null, seenErr:"", open:{}};
const clone = o => JSON.parse(JSON.stringify(o));
const P = () => GP.draft || GP_SAVED;
const D = () => GP.draft || (GP.draft = clone(GP_SAVED));
const A = id => ATHLETES.find(a => a.id===id);
const first = n => String(n||"").split(" ")[0];
const isoD = d => d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
const pd = s => { const [y,m,d] = String(s).slice(0,10).split("-").map(Number); return new Date(y, m-1, d); };
const todayIso = () => isoD(new Date());
const fmtDay = s => pd(s).toLocaleDateString("en-US", {month:"short", day:"numeric"});
const evName = e => e==="MPH" ? "Top speed" : (typeof evn==="function" ? evn(e) : e);

/* ---------- marks ---------- */
// kind: "t" = time (lower is better), "f" = field mark in inches (higher), "s" = mph (higher)
const kindOf = e => e==="MPH" ? "s" : (typeof FIELD!=="undefined" && FIELD.has(e)) ? "f" : "t";
function parse(e, mk){
  const s = String(mk==null?"":mk).trim().replace(/[hc]$/i, "").trim(); if (!s) return NaN;
  const k = kindOf(e);
  if (k==="f") { const m = /^(\d+)\s*'\s*([\d.]+)?\s*"?$/.exec(s) || /^(\d+)-([\d.]+)$/.exec(s); if (m) return (+m[1])*12 + (m[2] ? +m[2] : 0); const n = parseFloat(s); return isFinite(n) ? n : NaN; }
  if (k==="s") { const n = parseFloat(s); return isFinite(n) && n>0 ? n : NaN; }
  const t = s.split(":").reduce((a,x)=>a*60+parseFloat(x), 0); return isFinite(t) && t>0 ? t : NaN;
}
function fmt(e, v){
  if (!isFinite(v)) return "—";
  const k = kindOf(e);
  if (k==="s") return v.toFixed(1) + " mph";
  if (k==="f") { const step = /SP|DT/.test(e) ? 1 : 0.25; let inch = Math.floor(v/step)*step; const ft = Math.floor(inch/12), i = inch - ft*12; return `${ft}' ${i % 1 ? i.toFixed(2).replace(/0$/,"") : i}"`; }
  // times: round DOWN to the hundredth so the goal is never softer than the formula
  const t = Math.floor(v*100 + 1e-6)/100;
  return t >= 60 ? `${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,"0")}` : t.toFixed(2);
}
const better = (e, x, y) => kindOf(e)==="t" ? x <= y + 1e-9 : x >= y - 1e-9;   // is x at least as good as y?
const apply = (e, base, n, rate) => { const g = Math.pow(1 + rate/100, n); return kindOf(e)==="t" ? base / g : base * g; };
const sessions = (from, to, perWeek) => Math.max(0, Math.round((pd(to) - pd(from)) / 864e5 * perWeek / 7));

/* Top speed from published Timed Thursday 10m flies (mph = 22.3694 ÷ time) */
function topMph(id){
  const S = ((window.HUB_BYKEY||{}).timedthu||{}).sessions || {}; let best = NaN;
  Object.values(S).forEach(x => { if (!x.pub || x.test!=="fly10") return;
    ((x.reps||{})[id]||[]).forEach(r => { const t = parseFloat(r); if (isFinite(t) && t>0.5) { const m = 22.3694/t; if (m < 30 && !(m <= best)) best = m; } }); });
  return best;
}
/* Current best mark for an event (PR, or top speed) */
const curMark = (a, e) => e==="MPH" ? topMph(a.id) : parse(e, (a.prs||{})[e]);

/* Events an athlete can get a goal in: their track PRs + assigned events (+ top speed if they've done Timed Thursday) */
function eventsOf(a){
  const ok = e => typeof EV_NAME!=="undefined" && EV_NAME[e] && !/^XC|split/.test(e);
  const asg = typeof assignedEvents==="function" ? assignedEvents(a) : [];
  const tg = Object.keys(Object.assign({}, COACH_TGT[a.id]||{}, (P().tgt||{})[a.id]||{}));
  const L = [...new Set([...Object.keys(a.prs||{}), ...asg, ...(a.events||[]), ...tg])].filter(ok);
  const order = Object.keys(EV_NAME||{}); L.sort((x,y)=>order.indexOf(x)-order.indexOf(y));
  if (isFinite(topMph(a.id))) L.push("MPH");
  return L;
}
/* ---------- coach-set season goals (override the formula; the path is solved to land on them at the ★ meet) ---------- */
// Dec 6 (Coach Witt): Lillian chases the 800 and 3200 school records and sub-5:00 in the 1600; Matthew McKinnis sub-2:00 in the 800.
// Coaches can change or clear these in the tab (saved in goalplan.tgt, which wins over this list).
const COACH_TGT = {
  "hs-lillian-weigle": {"800":{v:"2:13.70", l:"Break the school record (2:13.71)"}, "1600":{v:"4:59.99", l:"Sub 5:00 (school record is 5:05.18)"}, "3200":{v:"11:16.59", l:"Break the school record (11:16.60)"}},
  "hs-matthew-mckinnis": {"800":{v:"1:59.99", l:"Sub 2:00"}}
};
function tgtOf(a, e, p){
  p = p || P(); const o = ((p.tgt||{})[a.id]||{})[e];
  const t = o !== undefined ? o : (COACH_TGT[a.id]||{})[e];
  return t && t.v && isFinite(parse(e, t.v)) ? t : null;
}
function recordFor(a, e){
  const R = ((typeof RECORDS!=="undefined" ? RECORDS : {})[a.level + "-" + (a.g==="G" ? "G" : "B")] || []).find(r => r.key===e);
  if (!R) return null; const v = parse(e, R.mk); if (!isFinite(v)) return null;
  return {v: fmt(e, kindOf(e)==="t" ? v - 0.01 : v + 0.25), l: `Break the school record (${R.mk})`};
}

/* ---------- data-based stretch ---------- */
// Relative annual improvement of ranked athletes, % (Tønnessen et al. 2015, Table 1), by age 14, 15, 16, 17, 18.
// Sprints/800 = time drop; jumps = distance gain. No throws in that study, so throws/vault use the long jump curve.
const NORM = {spr:{B:[3.7,1.3,2.3,1.4,0.7], G:[2.0,0.2,1.0,0.8,0.2]}, run:{B:[4.5,4.1,2.7,1.9,1.4], G:[2.6,1.6,1.2,1.2,0.4]},
  lj:{B:[9.0,5.6,4.4,2.9,2.5], G:[4.1,2.4,1.8,1.1,0.4]}, hj:{B:[8.1,4.3,3.6,2.5,1.9], G:[3.6,2.4,1.8,0.6,0.5]}};
// Indiana state standard (2024 IHSAA, avg of 9th place at State over 3 years). 3200 converted from the 3000. Seconds / inches.
const STD = {B:{"100":10.99,"200":22.19,"400":49.16,"800":114.87,"1600":257.64,"3200":592.3,"110H":14.84,"300H":39.46,HJ:76,PV:174,LJ:264.5,SP:674.75,DT:1956},
  G:{"100":12.24,"200":25.40,"400":58.17,"800":135.53,"1600":300.45,"3200":698.5,"100H":14.91,"300H":45.78,HJ:64,PV:138,LJ:216.75,SP:496.25,DT:1494}};
const STRETCH = {"1":"Realistic","1.5":"Stretch","2":"Big stretch","f":"Pure 0.1% formula"};
function normPct(a, e){
  const g = a.g==="G" ? "G" : "B", gr = +a.grade || 9;
  const i = Math.max(0, Math.min(4, gr - 8)), young = gr <= 6 ? 1.5 : gr === 7 ? 1.25 : 1;   // 8th → age 14 row … 12th → age 18
  const N = k => NORM[k][g][i];
  const v = /^(100|200)$/.test(e) || e==="MPH" ? N("spr") : e==="400" ? (N("spr")+N("run"))/2 : /^(800|1600|3200)$/.test(e) ? N("run")
    : /H$/.test(e) ? (N("spr")+N("lj"))/2 : e==="HJ" ? N("hj") : N("lj");
  return Math.max(0.5, v) * young;
}
// How close the kid is to state level (1 = the state standard). Top speed uses their 100 if they have one.
function perfRatio(a, e, b){
  const g = a.g==="G" ? "G" : "B";
  if (e==="MPH") { const t = parse("100", (a.prs||{})["100"]); return isFinite(t) ? Math.min(1.1, STD[g]["100"]/t) : 0.85; }
  const s = STD[g][e]; if (!s || !isFinite(b)) return 0.85;
  return kindOf(e)==="t" ? s / b : b / s;
}
// Season gain (fraction) for one kid in one event
function seasonGain(a, e, b, st){
  const r = perfRatio(a, e, b), L = Math.max(0.8, Math.min(a.level==="JH" ? 3 : 5, Math.pow(1 / Math.max(r, 0.5), kindOf(e)==="f" ? 3 : 6)));   // field marks spread wider than times
  return Math.max(0.5 * st, normPct(a, e) * L * st) / 100;
}
const styleOf = (a, p) => { p = p || P(); const o = (p.as||{})[a.id]; return o || (p.style==="formula" ? "f" : String(p.stretch || 1.5)); };
// Per-practice rate (%) for one kid/event so the ★ checkpoint lands on the season gain; never above the 0.1% formula
function rateFor(a, e, b, from, p){
  p = p || P(); const cap = +p.rate || 0.1, st = styleOf(a, p);
  if (st === "f") return cap;
  const cps = checkpoints(a, from), fin = cps.find(x=>x.fin) || cps[cps.length-1]; if (!fin) return cap;
  const n = sessions(from, fin.d, +p.perWeek || 4); if (!n) return cap;
  const g = seasonGain(a, e, b, +st), mult = kindOf(e)==="f" ? 1 + g : 1 / (1 - Math.min(g, 0.5));
  return Math.min(cap, (Math.pow(mult, 1/n) - 1) * 100);
}
const why = (a, e, b, p) => { const st = styleOf(a, p); if (st==="f") return "0.1% formula";
  const r = perfRatio(a, e, b); return `${Math.round(r*100)}% of state level · ranked ${a.grade??""}${a.grade?"th":""}-graders gain ~${normPct(a,e).toFixed(1)}%/yr · ${STRETCH[st]}`; };
const baseOf = (a, e, p) => { const o = ((p||P()).base[a.id]||{})[e]; const v = o ? parse(e, o) : curMark(a, e); return v; };
const evOn = (a, e, p) => !(((p||P()).off[a.id])||[]).includes(e);

/* ---------- checkpoints through the season ---------- */
function checkpoints(a, from){
  const lv = a.level, g = a.g, sched = (typeof SCHEDULE!=="undefined" ? SCHEDULE : []).filter(m => m.level===lv);
  const mine = n => !/Boys|Girls/.test(n) || /Boys\/Girls/.test(n) || (g==="G" ? /Girls/ : /Boys/).test(n);
  const find = re => sched.filter(m => re.test(m.meet) && mine(m.meet)).sort((x,y)=>x.date.localeCompare(y.date))[0];
  const yr = pd(from).getMonth() >= 6 ? pd(from).getFullYear() + 1 : pd(from).getFullYear();
  const pts = [];
  const mid = (m, l) => pts.push({d: `${yr}-${String(m).padStart(2,"0")}-15`, l});
  if (pd(from).getMonth() >= 6) pts.push({d: `${yr}-01-01`, l: "New Year"});
  mid(1, "Mid-January");
  pts.push({d: `${yr}-02-15`, l: "Official start"});
  mid(3, lv==="HS" ? "Indoor season" : "Mid-March");
  mid(4, "Outdoor season");
  if (lv==="HS") {
    const conf = find(/Hoosier Conference/i), sec = find(/Sectional/i), reg = find(/Regional/i);
    if (conf) pts.push({d: conf.date, l: "Hoosier Conference"});
    if (sec) pts.push({d: sec.date, l: "Sectional", fin: true});
    if (reg) pts.push({d: reg.date, l: "Regional"});
  } else {
    const conf = find(/WCJC/i), st8 = find(/State/i);
    if (conf) pts.push({d: conf.date, l: "WCJC Conference", fin: !st8});
    if (st8) pts.push({d: st8.date, l: "MS State", fin: true});
  }
  const out = pts.filter(x => x.d > from).sort((x,y)=>x.d.localeCompare(y.d));
  if (!out.some(x=>x.fin) && out.length) out[out.length-1].fin = true;
  return out;
}
/* One kid's ladder for one event (preview, from today) */
function ladder(a, e, from, p){
  p = p || P(); const b = baseOf(a, e, p), T = tgtOf(a, e, p);
  if (T) {
    const cps = checkpoints(a, from), fin = cps.find(x=>x.fin) || cps[cps.length-1], pw = +p.perWeek || 4, tv = parse(e, T.v);
    if (!fin) return null;
    const nf = sessions(from, fin.d, pw);
    if (!isFinite(b)) return {base:"No mark yet", r:0, tgt:T.l, why:`${T.l} · coach goal · first race sets the starting point`,
      lad: cps.map(c => ({d:c.d, l:c.l, fin:c===fin, n:sessions(from, c.d, pw), v: c.d >= fin.d ? T.v : "—"}))};
    const mult = kindOf(e)==="t" ? b / tv : tv / b, r = mult > 1 && nf ? (Math.pow(mult, 1/nf) - 1) * 100 : 0;
    return {base: fmt(e, b), r: Math.round(r*1000)/1000, tgt:T.l, why:`${T.l} · coach goal`,
      lad: cps.map(c => { const n = sessions(from, c.d, pw); return {d:c.d, l:c.l, fin:c===fin, n, v: c.d >= fin.d || !r ? T.v : fmt(e, apply(e, b, n, r))}; })};
  }
  if (!isFinite(b)) return null;
  const r = rateFor(a, e, b, from, p), pw = +p.perWeek || 4;
  return {base: fmt(e, b), r: Math.round(r*1000)/1000, why: why(a, e, b, p), lad: checkpoints(a, from).map(c => ({d:c.d, l:c.l, fin:!!c.fin, n:sessions(from, c.d, pw), v:fmt(e, apply(e, b, sessions(from, c.d, pw), r))}))};
}
const seasonGoal = L => L && L.lad.length ? (L.lad.find(x=>x.fin) || L.lad[L.lad.length-1]) : null;

/* ---------- athlete side ---------- */
const sentTo = id => (GP_SAVED.sends||{})[id];
GP.goalFor = (a, e) => { const s = sentTo(a.id); const L = s && s.ev && s.ev[e]; const g = seasonGoal(L); return g ? g.v : ""; };
function ladTable(a, e, L, live){
  const now = todayIso(), cur = live ? curMark(a, e) : NaN;
  const nx = L.lad.find(x => x.d >= now);
  return `<div class="tbl"><table class="gp-lad"><thead><tr><th>By</th><th>Goal</th>${live?"<th></th>":`<th class="muted">Sessions</th>`}</tr></thead><tbody>
    <tr><td>Start <span class="muted">(now)</span></td><td class="v">${esc(L.base)}</td><td></td></tr>
    ${L.lad.map(x => { const hit = live && isFinite(cur) && better(e, cur, parse(e, x.v));
      return `<tr class="${x===nx?"nx":""} ${hit && x!==nx?"hit":""}"><td>${esc(fmtDay(x.d))} · ${esc(x.l)}${x.fin?" ★":""}</td><td class="v">${esc(x.v)}</td><td>${live ? (hit?`<span class="gp-hit">✓ Got it</span>`:"") : `<span class="muted mono">${x.n}</span>`}</td></tr>`; }).join("")}
  </tbody></table></div>`;
}
GP.panel = function(a, compact){
  const s = a && sentTo(a.id); if (!s || !s.ev || !Object.keys(s.ev).length) return "";
  const evs = Object.keys(s.ev);
  const body = evs.map(e => { const L = s.ev[e], g = seasonGoal(L), cur = curMark(a, e), nx = L.lad.find(x => x.d >= todayIso());
    const head = `<p style="margin:8px 0 4px"><b>${esc(evName(e))}</b> <span class="muted">· now ${esc(isFinite(cur)?fmt(e,cur):L.base)}${g?` → ${esc(g.l)} ${esc(g.v)}`:""}${L.r?` · ${L.r}% better each practice`:""}</span></p>${L.tgt?`<p class="gp-q" style="margin:0 0 4px">🎯 ${esc(L.tgt)}</p>`:""}`;
    if (compact) return `<div class="gp-ev"><span>${esc(evName(e))} <b>${esc(isFinite(cur)?fmt(e,cur):L.base)}</b></span>${nx?`<span>${esc(fmtDay(nx.d))} goal <b>${esc(nx.v)}</b></span>`:""}${g?`<span>${esc(g.l)} <b>${esc(g.v)}</b></span>`:""}</div>`;
    return head + ladTable(a, e, L, true); }).join(compact ? "" : "");
  return `<section class="panel"><div class="bar"><div><div class="eyebrow">From Coach Witt · ${esc(fmtDay(s.at))}</div><h2>My 0.1% goals</h2></div>${canPost?`<a class="btn sm" href="#coaches" onclick="ctab='today';GP.lv='${a.level}'">Edit</a>`:""}</div>
    ${s.msg ? `<p class="gp-q">${esc(s.msg)}</p>` : ""}
    <p class="note" style="margin:0 0 4px">A tiny bit better every practice, ${s.perWeek} practices a week. Stay healthy and it compounds.</p>
    <div style="display:grid;gap:6px">${body}</div></section>`;
};
GP.hubCard = a => GP.panel(a, true);

/* Pop-up the next time the kid opens the Hub after a send */
const SEEN_LS = "hub-goal-seen";
function maybePop(){
  try {
    if (typeof popPaused==="function" && popPaused()) return;   // Dec 17: paused while the no-practice pop-up is live
    if (typeof me==="undefined" || !me || canPost || (typeof coachOK==="function" && coachOK()) || /^(coach:|c:)/.test(me)) return;
    const a = A(me), s = a && sentTo(a.id); if (!s || !s.id || document.getElementById("nudge")) return;
    if (localStorage.getItem(SEEN_LS) === s.id) return;
    const evs = Object.keys(s.ev||{}); if (!evs.length) return;
    const el = document.createElement("div"); el.id = "nudge";
    el.innerHTML = `<div class="ndg-card" role="dialog" aria-modal="true" aria-labelledby="gp-t"><div class="eyebrow">Coach Witt</div><h2 id="gp-t">Your 0.1% goals, ${esc(first(a.name))} 🦬</h2>
      ${s.msg ? `<p>${esc(s.msg)}</p>` : `<p>Get a tiny bit better every practice. Stay healthy. Don't let today ruin tomorrow.</p>`}
      <div class="gp-ev" style="margin:6px 0 10px">${evs.map(e => { const g = seasonGoal(s.ev[e]); return `<span>${esc(evName(e))} <b>${esc(s.ev[e].base)}</b> → <b>${esc(g?g.v:"")}</b>${g?` <span class="muted">${esc(g.l)}</span>`:""}</span>`; }).join("")}</div>
      <div class="ndg-btns"><a class="btn" id="gp-see" href="#a-${a.id}">See my path</a><button type="button" class="btn primary" id="gp-ok">Got it</button></div></div>`;
    document.body.appendChild(el);
    const done = () => { try { localStorage.setItem(SEEN_LS, s.id); } catch(e) {}
      try { if (typeof SB!=="undefined" && SB) SB.from("hub_visits").insert({ath: a.id, page: ("goal:" + s.id).slice(0, 40)}).then(()=>{}, ()=>{}); } catch(e) {}
      el.remove(); };
    el.addEventListener("click", ev => { if (ev.target === el) done(); });
    el.querySelector("#gp-ok").onclick = done; el.querySelector("#gp-see").onclick = done;
    el.querySelector("#gp-ok").focus();
  } catch(e) {}
}
setTimeout(maybePop, 3500);
window.addEventListener("hashchange", () => setTimeout(maybePop, 300));

/* ---------- coach tab ---------- */
const GRP = {All:null, Sprints:/Sprint|Hurdle|Jump|Vault/, Distance:/Distance/, Throws:/Shot|Discus/};
function shown(){
  const q = GP.q.trim().toLowerCase(), re = GRP[GP.grp];
  return ATHLETES.filter(a => (GP.lv==="All" || a.level===GP.lv) && (!re || (a.cats||[]).some(c=>re.test(c))) && (!q || a.name.toLowerCase().includes(q)))
    .sort((x,y) => (x.level===y.level ? 0 : x.level==="HS" ? -1 : 1) || x.name.localeCompare(y.name));
}
async function loadSeen(){
  if (typeof SB==="undefined" || !SB || !canPost) return;
  GP.seen = GP.seen || {}; GP.seenErr = "";
  try { const r = await SB.from("hub_visits").select("ath,page,at").like("page", "goal:%").order("at", {ascending:false}).limit(1000);
    if (r.error) { GP.seenErr = "Couldn't check who's seen them."; } else { const m = {}; (r.data||[]).forEach(v => { const k = v.ath + "|" + v.page.slice(5); if (!m[k]) m[k] = v.at; }); GP.seen = m; }
  } catch(e) { GP.seenErr = "Couldn't check who's seen them."; }
  render();
}
GP.coachTab = function(){
  if (GP.seen === null) { GP.seen = {}; loadSeen(); }
  const p = P(), list = shown(), from = todayIso(), pw = +p.perWeek || 4, r = +p.rate || 0.1;
  const yr = Math.round(52 * pw), mult = Math.pow(1 + r/100, yr);
  const selN = list.filter(a => GP.sel[a.id]).length, allSel = list.length && selN === list.length;
  const ctl = (k, l, w, step) => `<label>${l}<input type="number" step="${step}" min="0" style="width:${w}px" value="${esc(String(p[k]))}" onchange="GP.set('${k}',this.value)"></label>`;
  const rows = list.map(a => {
    const evs = eventsOf(a), s = sentTo(a.id), on = !!GP.sel[a.id], open = !!GP.open[a.id];
    const pre = evs.filter(e => evOn(a, e)).map(e => ({e, L: ladder(a, e, from)})).filter(x => x.L);
    const seen = s && GP.seen && GP.seen[a.id + "|" + s.id];
    const tag = !s ? "" : `<span class="gp-tag sent">Sent ${esc(fmtDay(s.at))}</span>${seen ? `<span class="gp-tag seen">Seen ✓</span>` : `<span class="gp-tag old">Not opened yet</span>`}`;
    const ar = (p.as||{})[a.id];
    return `<div class="gp-row ${on?"on":""}"><div class="gp-top"><input type="checkbox" aria-label="Select ${esc(a.name)}" ${on?"checked":""} ${pre.length?"":"disabled"} onchange="GP.pick('${a.id}',this.checked)">
        <a href="#a-${a.id}"><b>${esc(a.name)}</b></a><span class="muted" style="font-size:13px">${a.level} · ${a.grade??""}${a.grade?"th":""}${ar?` · ${esc(STRETCH[ar])}`:""}</span>${tag}
        <button type="button" class="btn sm" style="margin-left:auto" onclick="GP.tog('${a.id}')">${open?"Hide":"Path & edit"}</button></div>
      <div class="gp-ev">${pre.length ? pre.map(x => { const g = seasonGoal(x.L); return `<span>${esc(evName(x.e))} <b>${esc(x.L.base)}</b> → <b>${esc(g?g.v:"—")}</b> ${x.L.r?`<span class="muted">${x.L.r}%/practice</span>`:""}${x.L.tgt?" 🎯":""}</span>`; }).join("") : `<span class="note">No marks yet. Open "Path &amp; edit" and type a starting mark.</span>`}</div>
      ${open ? `<div class="stack" style="gap:8px">
        <div class="gp-ctl"><label>Goal level for ${esc(first(a.name))}<select onchange="GP.arSet('${a.id}',this.value)"><option value="">Team setting (${esc(STRETCH[styleOf({id:"_"}, p)])})</option>${["1","1.5","2","f"].map(v=>[v,STRETCH[v]]).map(([v,l])=>`<option value="${v}" ${ar===v?"selected":""}>${l}</option>`).join("")}</select></label></div>
        ${evs.map(e => { const L = ladder(a, e, from), o = ((p.base[a.id]||{})[e])||"", cur = curMark(a, e), onE = evOn(a, e);
          return `<div><div class="gp-top"><label class="gp-top" style="gap:6px"><input type="checkbox" ${onE?"checked":""} onchange="GP.evTog('${a.id}','${e}',this.checked)"><b>${esc(evName(e))}</b></label>
            <span class="muted" style="font-size:13px">Best ${esc(isFinite(cur)?fmt(e,cur):"—")}</span>
            ${(() => { const T = tgtOf(a, e), rec = recordFor(a, e);
              return `<label class="muted" style="font-size:13px;display:flex;gap:6px;align-items:center">Season goal <input class="gp-in" placeholder="formula" value="${esc(T?T.v:"")}" onchange="GP.tgtSet('${a.id}','${e}',this.value)"></label>
              ${rec ? `<button type="button" class="btn sm" onclick="GP.recSet('${a.id}','${e}')">School record</button>` : ""}`; })()}
            <label class="muted" style="font-size:13px;display:flex;gap:6px;align-items:center">Start from <input class="gp-in" placeholder="${esc(isFinite(cur)?fmt(e,cur):(kindOf(e)==="f"?`15' 0"`:"2:30.00"))}" value="${esc(o)}" onchange="GP.baseSet('${a.id}','${e}',this.value)"></label></div>
            ${onE && L ? `<p class="note" style="margin:2px 0 4px">${esc(L.why)} → ${L.r}% better each practice</p>` + ladTable(a, e, L, false) : ""}</div>`; }).join("")}</div>` : ""}</div>`; }).join("");
  const seg = (k, opts) => `<div class="seg" role="group">${opts.map(v=>`<button type="button" aria-pressed="${GP[k]===v}" onclick="GP.${k}='${v}';render()">${v}</button>`).join("")}</div>`;
  return `<div class="stack" style="gap:10px">
    <p class="gp-q">Trees don't grow all the way to heaven. But what if you got just 0.1% better every practice, never got hurt, and never let today ruin tomorrow?<br><b>Practice the disciplined pursuit of less, not the undisciplined pursuit of more.</b></p>
    <div class="panel" style="margin:0"><div class="gp-math">${(1+r/100).toFixed(4).replace(/0+$/,"")}<sup>${yr}</sup> = ${mult.toFixed(3)}</div>
      <p class="note" style="margin:0">That's the ceiling: ${r}% better × ${pw} practices a week. With <b>data-based</b> goals, each kid's rate is set by their grade and how close they are to the Indiana state standard: newer kids far from state level get close to the full ${r}%, while a kid already near state level gets a smaller, real stretch. Ranked high schoolers improve about 0.5–4% a year in sprints and distance and more in jumps and throws (Tønnessen et al. 2015). Every path counts from the day you send it.</p>
      <div class="gp-ctl"><label>Goals<select onchange="GP.set('style',this.value)"><option value="data" ${p.style!=="formula"?"selected":""}>Data-based (grade + level)</option><option value="formula" ${p.style==="formula"?"selected":""}>Pure 0.1% formula for everyone</option></select></label>
        ${p.style!=="formula" ? `<label>Stretch<select onchange="GP.set('stretch',this.value)">${["1","1.5","2"].map(v=>`<option value="${v}" ${String(p.stretch||1.5)===v?"selected":""}>${STRETCH[v]} (${v}× typical)</option>`).join("")}</select></label>` : ""}
        ${ctl("rate","Most per practice (%)",90,0.025)}${ctl("perWeek","Practices a week",80,1)}</div></div>
    <div class="gp-ctl">${seg("lv",["HS","JH","All"])}${seg("grp",Object.keys(GRP))}<label>Find<input type="search" value="${esc(GP.q)}" oninput="GP.q=this.value" onchange="render()" placeholder="Name"></label></div>
    <label class="gp-top" style="gap:8px"><input type="checkbox" ${allSel?"checked":""} onchange="GP.all(this.checked)"> <b>Select all shown</b> <span class="muted">(${list.length})</span></label>
    <div class="gp-list">${rows || `<p class="note">Nobody matches.</p>`}</div>
    <label class="ed-row"><span>Note with the goals (optional)</span><textarea rows="2" placeholder="Trees don't grow all the way to heaven, but 0.1% better every practice adds up. Here's your path." onchange="GP.set('msg',this.value)">${esc(p.msg||"")}</textarea></label>
    <div class="gp-send"><button type="button" class="btn primary" ${saving||!selN?"disabled":""} onclick="GP.send()">${saving?"Sending…":`Send goals to ${selN} athlete${selN===1?"":"s"}`}</button>
      ${GP.draft ? `<button type="button" class="btn" ${saving?"disabled":""} onclick="GP.save()">Save settings</button>` : ""}
      ${list.some(a=>GP.sel[a.id] && sentTo(a.id)) ? `<button type="button" class="btn" ${saving?"disabled":""} onclick="GP.unsend()">Take back from selected</button>` : ""}
      <span class="ed-msg ${GP.msg.kind}" role="status">${esc(GP.msg.text || GP.seenErr)}</span></div>
    <p class="note" style="margin:0">Kids who picked their name get a pop-up the next time they open the Hub, plus a "My 0.1% goals" card on the Hub home and their page. Re-sending starts a fresh path from their current best.</p></div>`;
};

/* ---------- actions ---------- */
const dirty = () => { GP.msg = {kind:"", text:"Changed. Send, or Save settings."}; };
GP.set = (k, v) => { const d = D(); if (k==="msg") d.msg = String(v).trim(); else if (k==="style") d.style = v==="formula" ? "formula" : "data"; else if (k==="stretch") d.stretch = +v || 1.5; else { const n = parseFloat(v); if (isFinite(n) && n > 0) d[k] = k==="perWeek" ? Math.min(7, Math.round(n)) : Math.min(2, n); } dirty(); render(); };
GP.arSet = (id, v) => { const d = D(); d.as = d.as || {}; if (STRETCH[v]) d.as[id] = v; else delete d.as[id]; dirty(); render(); };
GP.baseSet = (id, e, v) => { const d = D(); v = String(v).trim(); const b = d.base[id] = d.base[id] || {}; if (v && isFinite(parse(e, v))) b[e] = v; else delete b[e]; if (!Object.keys(b).length) delete d.base[id]; dirty(); render(); };
GP.tgtSet = (id, e, v, l) => { const d = D(); d.tgt = d.tgt || {}; const m = d.tgt[id] = d.tgt[id] || {}; v = String(v||"").trim();
  if (v && !isFinite(parse(e, v))) { GP.msg = {kind:"err", text:"That goal mark doesn't look right."}; render(); return; }
  m[e] = v ? {v, l: l || (((COACH_TGT[id]||{})[e]||{}).v===v ? COACH_TGT[id][e].l : `Goal: ${v}`)} : {v:"", l:""}; dirty(); render(); };
GP.recSet = (id, e) => { const a = A(id), r = a && recordFor(a, e); if (r) GP.tgtSet(id, e, r.v, r.l); };
GP.evTog = (id, e, on) => { const d = D(); const L = new Set(d.off[id]||[]); if (on) L.delete(e); else L.add(e); if (L.size) d.off[id] = [...L]; else delete d.off[id]; dirty(); render(); };
GP.pick = (id, on) => { if (on) GP.sel[id] = true; else delete GP.sel[id]; render(); };
GP.all = on => { shown().forEach(a => { if (on && eventsOf(a).some(e => evOn(a, e) && ladder(a, e, todayIso()))) GP.sel[a.id] = true; else if (!on) delete GP.sel[a.id]; }); render(); };
GP.tog = id => { GP.open[id] = !GP.open[id]; render(); };
async function write(next, okText){
  const err = await publishFiles({"goalplan.json": JSON.stringify(next)});
  if (err) { GP.msg = {kind:"err", text: err}; render(); return false; }
  GP_SAVED = clone(next); GP.draft = null; GP.msg = {kind:"ok", text: okText}; render(); return true;
}
GP.save = () => write(D(), "Saved.");
GP.send = async function(){
  const d = clone(D()), from = todayIso(), at = new Date().toISOString(); let n = 0;
  d.sends = d.sends || {};
  ATHLETES.filter(a => GP.sel[a.id]).forEach(a => {
    const ev = {}; eventsOf(a).filter(e => evOn(a, e, d)).forEach(e => { const L = ladder(a, e, from, d); if (L) ev[e] = {base:L.base, r:L.r, tgt:L.tgt||undefined, lad:L.lad.map(x=>({d:x.d, l:x.l, v:x.v, fin:x.fin||undefined}))}; });
    if (!Object.keys(ev).length) return;
    d.sends[a.id] = {id: from.replace(/-/g,"") + "-" + Math.random().toString(36).slice(2,6), at, from, style: styleOf(a, d), perWeek: +d.perWeek||4, msg: d.msg||"", ev}; n++;
  });
  if (!n) { GP.msg = {kind:"err", text:"Nobody selected has a mark to build from."}; render(); return; }
  if (await write(d, `Sent to ${n} athlete${n===1?"":"s"}. They'll see it the next time they open the Hub.`)) GP.sel = {};
};
GP.unsend = async function(){
  const d = clone(D()); let n = 0;
  Object.keys(GP.sel).forEach(id => { if (d.sends && d.sends[id]) { delete d.sends[id]; n++; } });
  if (n && await write(d, `Took back goals from ${n} athlete${n===1?"":"s"}.`)) GP.sel = {};
};

/* ---------- data hookup ---------- */
GP.onData = function(byKey){
  if (byKey && byKey.goalplan && typeof byKey.goalplan==="object") { GP_SAVED = Object.assign(clone(DEF), byKey.goalplan); GP.draft = null; setTimeout(maybePop, 1500); }
};
if (window.SP) { const prev = SP.onData; SP.onData = function(b){ if (prev) prev(b); GP.onData(b); }; }
if (window.HUB_BYKEY) GP.onData(window.HUB_BYKEY);
render();
})();
