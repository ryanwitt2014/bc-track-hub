/* BC Track Hub · Relay Lab (coach only)
   Predicts each kid's relay split, adjusts it for how tired they'll be at that point of the meet, learns each kid's
   own fatigue from doubles at meets and from practice fatigue tests, then picks the fastest 4 and leg order.
   Data: athletes' PRs + meet results (logs.json) and practice fatigue tests (hub_data key "fatigue").
   Needs meetflow.js. Loaded after index.html's main script and uses its globals (ATHLETES, esc, render, canPost, saveKey, saveErr). */
(function(){
"use strict";
const MF = () => window.MeetFlow;

const css = `
.rl-relay{display:grid;gap:8px;padding:12px 0;border-top:1px solid var(--line)}
.rl-relay:first-of-type{border-top:0}
.rl-time{font:600 26px var(--mono)}
.rl-legs{display:grid;gap:4px}
.rl-leg{display:grid;grid-template-columns:70px 1fr auto;gap:8px;align-items:baseline;font-size:14px}
.rl-leg .lg{font:600 12px var(--mono);color:var(--muted)}
.rl-leg .t{font-family:var(--mono);text-align:right;white-space:nowrap}
.rl-x{font:700 11px var(--body);border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:3px;padding:0 4px;margin-left:6px;cursor:pointer}
.rl-x:hover{color:#b4472b;border-color:#b4472b}
.rl-sub{font-size:12px;color:var(--muted)}
.rl-pill{display:inline-block;font-size:11px;font-weight:700;border-radius:3px;padding:0 6px;margin-left:4px;background:var(--chip);white-space:nowrap}
.rl-pill.fat{background:var(--gold-soft);border:1px solid var(--gold)}.rl-pill.est{border:1px dashed var(--muted)}
.rl-alt{font-size:13px;margin:0;padding-left:18px}
.rl-ftbl td{vertical-align:top}
.rl-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;align-items:end}
.rl-form label{display:grid;gap:2px;font-size:12px;color:var(--muted)}
.rl-form input,.rl-form select{font:14px var(--body);padding:6px 8px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--fg);min-width:0}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* ---------- relays ---------- */
const RELAYS = {"4x100":{n:"4×100", legs:[100,100,100,100]}, "4x200":{n:"4×200", legs:[200,200,200,200]}, "4x400":{n:"4×400", legs:[400,400,400,400]},
  "4x800":{n:"4×800", legs:[800,800,800,800]}, "DMR":{n:"Distance Medley (1200-400-800-1600)", legs:[1200,400,800,1600]}, "SMR":{n:"Sprint Medley (200-200-400-800)", legs:[200,200,400,800]}};

/* ---------- marks ---------- */
const sec = mk => { const s = String(mk||"").trim(); if (!s) return NaN; const hand = /h$/i.test(s);
  const t = s.replace(/[hc]$/i,"").split(":").reduce((a,x)=>a*60+parseFloat(x), 0); return isFinite(t) ? t + (hand ? (t < 90 ? 0.24 : 0.14) : 0) : NaN; };
const fmt = t => { if (!isFinite(t)) return "—"; const m = Math.floor(t/60), r = t - m*60; return m ? `${m}:${r.toFixed(2).padStart(5,"0")}` : r.toFixed(2); };
const evDist = c => ({"100":100,"200":200,"400":400,"800":800,"1600":1600,"3200":3200,"55":55,"HURD":110,"300H":300})[c];
// best open mark (seconds) at a distance, from PRs and logged meet results
function bestOpen(a, d){
  const key = String(d), cands = [];
  if (a.prs && a.prs[key]) cands.push(sec(a.prs[key]));
  if (d===1600 && a.prs && a.prs["Mile"]) cands.push(sec(a.prs["Mile"]) * 0.9942);
  (a.meets||[]).forEach(x => { if (/split/i.test(x.ev)) return; const c = MF().code(x.ev); if (c===key) cands.push(sec(x.mk)); });
  const v = cands.filter(isFinite); return v.length ? Math.min(...v) : NaN;
}
// best relay split at a distance (already a running start)
function bestSplit(a, d){
  const cands = [];
  Object.keys(a.prs||{}).forEach(k => { const m = k.match(/^(\d+) split$/i); if (m && +m[1]===d) cands.push(sec(a.prs[k])); });
  (a.meets||[]).forEach(x => { const m = String(x.ev).match(/(\d{3,4})\s*m?\s*(?:relay\s*)?split|split.*?(\d{3,4})|4\s*[x×]\s*(\d+).*split/i);
    if (m && +(m[1]||m[2]||m[3])===d) cands.push(sec(x.mk)); });
  const v = cands.filter(isFinite); return v.length ? Math.min(...v) : NaN;
}
// running-start bonus vs an open race
const FLY = {100:0.8, 200:0.6, 400:0.7, 800:0.5, 1200:0.4, 1600:0.4};
// event-to-event conversions for kids without a mark at that distance: [short, long, going up, going down].
// Moving up costs more than moving down (a sprinter's 800 is slower than their 200 "suggests").
const STEPS = [[100,200,2.08,2.02],[200,400,2.28,2.15],[400,800,2.38,2.2],[800,1600,2.25,2.15],[1600,3200,2.15,2.1],[1200,1600,1.36,1.33],[800,1200,1.66,1.55]];
function openOrEst(a, d){
  const direct = bestOpen(a, d); if (isFinite(direct)) return {t:direct, src:"open"};
  // nearest distance they do have; legs of 800+ only borrow from one step away
  const maxSteps = d >= 800 ? 1 : 2, seen = {[d]:1}; let frontier = [{d, f:1, n:0}];
  for (let depth=0; depth<maxSteps; depth++) {
    const next = [];
    for (const x of frontier) for (const [p,q,up,down] of STEPS) {
      // x.d is the target side; we look for a known mark at the other end
      const hop = q===x.d ? [p, x.f*up] : p===x.d ? [q, x.f/down] : null; if (!hop || seen[hop[0]]) continue; seen[hop[0]] = 1;
      const t = bestOpen(a, hop[0]); if (isFinite(t)) return {t: t*hop[1], src:"est", from:hop[0], steps:x.n+1};
      next.push({d:hop[0], f:hop[1], n:x.n+1}); }
    frontier = next;
  }
  // no race marks nearby: use Timed Thursday top speed (100/200/400 only)
  const TP = window.TimedThu && window.TimedThu.predFor && window.TimedThu.predFor(a);
  if (TP && TP.p[d]) return {t: TP.p[d].t, src:"fly", steps:3};
  return null;
}
// fresh leg time: split > open (minus running start) > estimate
function freshLeg(a, d, standing){
  const s = bestSplit(a, d);
  if (isFinite(s)) return {t: s + (standing ? FLY[d]||0 : 0), src:"split", err:0.006};
  const o = openOrEst(a, d); if (!o) return null;
  return {t: o.t - (standing ? 0 : FLY[d]||0), src:o.src, from:o.from, err: o.src==="open" ? 0.008 : 0.02 + 0.01*(o.steps-1)};
}

/* ---------- fatigue ---------- */
// How tired a kid is: each earlier race adds (distance/400)^0.6, fading as they rest (half gone in ~24 min)
const TAU = 35, K0 = 0.012, LAMBDA = 4, PCACHE = new Map();
const effort = m => Math.pow(Math.max(m,55)/400, 0.6);
const loadOf = prior => prior.reduce((s,p)=>s + effort(p.m) * Math.exp(-Math.max(0,p.gap)/TAU), 0);
let FAT = null, FAT_SRC = null; // {id: [{d, dist, fresh, tired, pre:[{m,gap}]}]}
const fatData = () => { const bk = window.HUB_BYKEY || null; if (!FAT || bk !== FAT_SRC) { FAT_SRC = bk; const v = bk && bk.fatigue; FAT = (v && typeof v==="object") ? JSON.parse(JSON.stringify(v)) : {}; PCACHE.clear(); } return FAT; };

// Fatigue observations for one kid: doubles at meets (from the timeline) + practice tests
function observations(a){
  const out = [];
  // meets: group logged results by meet, put them in meet order, compare later races to that kid's fresh marks
  const byMeet = {};
  (a.meets||[]).forEach(x => { if (/split|relay|4\s*[x×]/i.test(x.ev)) return; const c = MF().code(x.ev); const d = evDist(c); if (!d) return; (byMeet[x.m] ||= []).push({c, d, t:sec(x.mk)}); });
  const ind = typeof IND_MEETS!=="undefined" ? IND_MEETS : {};
  const freshBest = {}; // best mark in races with nothing before them
  const runs = Object.entries(byMeet).map(([m, L]) => {
    const indoor = Object.keys(ind).find(k=>ind[k].rx.test(m)) || null, M = MF().build({level:a.level, indoor}), g = a.g==="B"?"B":"G";
    const timed = L.map(x => { const b = M.blocks.find(bl=>bl.c===x.c); return b && isFinite(x.t) ? Object.assign({}, x, {start:b[g][0], end:b[g][1]}) : null; }).filter(Boolean).sort((p,q)=>p.start-q.start);
    timed.forEach((x,i) => { x.prior = timed.slice(0,i).map(p=>({m:p.d, gap:x.start-p.end})); if (!i) freshBest[x.c] = Math.min(freshBest[x.c]||Infinity, x.t); });
    return {m, timed};
  });
  runs.forEach(r => r.timed.forEach(x => { if (!x.prior.length) return; const L = loadOf(x.prior); if (L < 0.15) return;
    const base = isFinite(freshBest[x.c]) && freshBest[x.c]!==Infinity ? freshBest[x.c] : bestOpen(a, x.d) * 1.01; if (!isFinite(base)) return;
    const y = x.t/base - 1; if (y < -0.05 || y > 0.15) return; out.push({src:"meet", what:`${r.m}: ${MF().longName(x.c)} after ${x.prior.map(p=>p.m+"m").join(" + ")}`, L, y}); }));
  // practice fatigue tests
  (fatData()[a.id]||[]).forEach(f => { const L = loadOf(f.pre||[]), fr = sec(f.fresh), ti = sec(f.tired); if (!(L>0) || !isFinite(fr) || !isFinite(ti)) return;
    const y = ti/fr - 1; if (y < -0.05 || y > 0.2) return; out.push({src:"test", what:`${f.d||""} test: ${f.dist}m after ${(f.pre||[]).map(p=>`${p.m}m (${p.gap} min rest)`).join(" + ")}`, L, y}); });
  return out;
}
// Each kid's fatigue rate: starts at the team default, moves toward their own data as it comes in
function profile(a){
  const obs = observations(a), sxy = obs.reduce((s,o)=>s+o.L*o.y,0), sxx = obs.reduce((s,o)=>s+o.L*o.L,0);
  const k = Math.min(0.06, Math.max(0, (K0*LAMBDA + sxy)/(LAMBDA + sxx)));
  const conf = sxx >= 6 ? "solid" : sxx >= 2 ? "some data" : obs.length ? "early read" : "team default";
  const lbl = !obs.length ? "Not tested yet" : k < 0.008 ? "Bounces back fast" : k > 0.018 ? "Needs more rest" : "Typical";
  return {k, obs, conf, lbl, sxx};
}
const prof = a => { const key = a.id+"|"+(a.meets||[]).length+"|"+JSON.stringify(fatData()[a.id]||[]); let p = PCACHE.get(key); if (!p) { p = profile(a); PCACHE.set(key, p); } return p; };

/* ---------- predicting a leg at a given point of the meet ---------- */
// opts: {level, indoor, g}; events: that kid's other events at the meet (names or codes)
function legPrediction(a, d, standing, relayCode, opts, events){
  const f = freshLeg(a, d, standing); if (!f) return null;
  const M = MF().build(opts), g = opts.g==="B"?"B":"G", rb = M.blocks.find(b=>b.c===relayCode), P = prof(a);
  let prior = [], later = [];
  if (rb) {
    const mine = new Set((events||[]).map(MF().code));
    M.blocks.filter(b=>mine.has(b.c) && b.c!==relayCode).forEach(b => {
      if (b[g][1] <= rb[g][0]) prior.push({m:b.m, gap: rb[g][0]-b[g][1], c:b.c}); else if (b[g][0] >= rb[g][1]) later.push({c:b.c, m:b.m, gap:b[g][0]-rb[g][1]}); });
  }
  const L = loadOf(prior), pen = P.k * L, t = f.t * (1 + pen);
  // what this leg costs their later individual events
  const cost = later.map(x => { const base = bestOpen(a, x.m); if (!isFinite(base)) return null; return {c:x.c, s: base * P.k * effort(d) * Math.exp(-x.gap/TAU)}; }).filter(x=>x && x.s>=0.05);
  const err = Math.sqrt((f.err*f.t)**2 + (L * (P.conf==="solid"?0.003:P.conf==="some data"?0.005:0.008) * f.t)**2);
  return {t, fresh:f.t, fat: t - f.t, src:f.src, from:f.from, err, L, cost, prof:P, onSched: !!rb};
}

/* ---------- picking the relay ---------- */
// pool: athletes; evMap: {id: [their other events at this meet]}; ex: Set of ids left out
function solve(relay, pool, opts, evMap, ex, useFat){
  const R = RELAYS[relay]; if (!R) return null;
  const legTypes = [...new Set(R.legs.map((d,i)=>d+"|"+(i===0?"s":"f")))];
  const pred = {};
  pool.filter(a=>!ex.has(a.id)).forEach(a => { legTypes.forEach(lt => { const [d, s] = lt.split("|"); const p = legPrediction(a, +d, s==="s", relay, opts, evMap[a.id]);
    if (p) { if (!useFat) { p.t = p.fresh; p.fat = 0; } (pred[lt] ||= []).push({a, p}); } }); });
  legTypes.forEach(lt => (pred[lt]||[]).sort((x,y)=>x.p.t-y.p.t));
  const uniform = R.legs.every(d=>d===R.legs[0]);
  let best = null;
  if (uniform) {
    // fastest 4 on a running start; one of them leads off
    const fly = (pred[R.legs[0]+"|f"]||[]).slice(0, 4); if (fly.length < 4) return {relay, R, short: true, pred};
    const stand = id => (pred[R.legs[0]+"|s"]||[]).find(x=>x.a.id===id);
    // suggested order: 2nd fastest leads off, fastest anchors (order doesn't change the predicted total)
    const order = [fly[1], fly[2], fly[3], fly[0]];
    const legs = order.map((x,i) => i===0 ? stand(x.a.id) || x : x);
    best = {legs, total: legs.reduce((s,x)=>s+x.p.t,0)};
  } else {
    const top = R.legs.map((d,i) => (pred[d+"|"+(i===0?"s":"f")]||[]).slice(0, 7));
    if (top.some(t=>!t.length)) return {relay, R, short:true, pred};
    const pick = [], used = new Set();
    const go = i => { if (i===R.legs.length) { const total = pick.reduce((s,x)=>s+x.p.t,0); if (!best || total < best.total) best = {legs:[...pick], total}; return; }
      for (const c of top[i]) { if (used.has(c.a.id)) continue; used.add(c.a.id); pick.push(c); go(i+1); pick.pop(); used.delete(c.a.id); } };
    go(0); if (!best) return {relay, R, short:true, pred};
  }
  best.err = Math.sqrt(best.legs.reduce((s,x)=>s+x.p.err**2,0));
  // next-best swap for each leg
  const inIds = new Set(best.legs.map(x=>x.a.id));
  best.alts = best.legs.map((x,i) => { const lt = R.legs[i]+"|"+(i===0?"s":"f"); const alt = (pred[lt]||[]).find(y=>!inIds.has(y.a.id)); return alt ? {leg:i, out:x, in:alt, d: alt.p.t - x.p.t} : null; }).filter(Boolean).sort((p,q)=>p.d-q.d);
  return Object.assign({relay, R, pred}, best);
}

/* ---------- UI state ---------- */
const RL = window.RL = {ex:{}, extra:[], fa:null, msg:{kind:"",text:""}, open:false};
const exSet = key => new Set(RL.ex[key]||[]);
RL.toggle = (key, id) => { const s = exSet(key); s.has(id) ? s.delete(id) : s.add(id); RL.ex[key] = [...s]; render(); };
RL.reset = key => { RL.ex[key] = []; render(); };
RL.addExtra = v => { if (v && !RL.extra.includes(v)) RL.extra.push(v); render(); };
RL.dropExtra = v => { RL.extra = RL.extra.filter(x=>x!==v); render(); };

const legName = (R, i) => R.legs.every(d=>d===R.legs[0]) ? ["Leg 1","Leg 2","Leg 3","Anchor"][i] : R.legs[i]+"m";
const srcPill = p => p.src==="split" ? `<span class="rl-pill" title="From a relay split">split</span>` : p.src==="est" ? `<span class="rl-pill est" title="No ${""}mark at this distance: estimated from their ${p.from}m">est. from ${p.from}</span>` : p.src==="fly" ? `<span class="rl-pill est" title="No race marks yet: estimated from their Timed Thursday 10m fly">est. from fly</span>` : "";
const s1 = x => (x>=0?"+":"") + x.toFixed(x>=10?0:1) + "s";

// One relay card. ctx: {key, level, indoor, g, pool, evMap, onUse:(relay, ids)=>js string or null}
function relayCard(relay, ctx){
  const opts = {level:ctx.level, indoor:ctx.indoor, g:ctx.g}, key = ctx.key+"|"+relay, ex = exSet(key);
  const S = solve(relay, ctx.pool, opts, ctx.evMap, ex, true), F = solve(relay, ctx.pool, opts, ctx.evMap, ex, false);
  const exNames = [...ex].map(id=>ATHLETES.find(a=>a.id===id)).filter(Boolean);
  const exRow = exNames.length ? `<p class="rl-sub" style="margin:0">Left out: ${exNames.map(a=>`${esc(a.name)} <button type="button" class="rl-x" onclick="RL.toggle('${esc(key)}','${a.id}')">↩</button>`).join(" ")} <button type="button" class="rl-x" onclick="RL.reset('${esc(key)}')">Reset</button></p>` : "";
  if (!S || S.short) return `<div class="rl-relay"><h3 style="margin:0">${esc(RELAYS[relay].n)}</h3><p class="note" style="margin:0">Not enough kids with marks for every leg yet.</p>${exRow}</div>`;
  const sameAsFresh = F && !F.short && F.legs.map(x=>x.a.id).join()===S.legs.map(x=>x.a.id).join();
  const onSched = S.legs.every(x=>x.p.onSched);
  const legs = S.legs.map((x,i) => `<div class="rl-leg"><span class="lg">${legName(S.R,i)}</span>
      <span><a href="#a-${x.a.id}"><b>${esc(x.a.name)}</b></a>${srcPill(x.p)}${x.p.fat>=0.05?`<span class="rl-pill fat" title="Slower than fresh because of their earlier events (fatigue: ${esc(x.p.prof.lbl)}, ${esc(x.p.prof.conf)})">${s1(x.p.fat)} tired</span>`:""}
        ${x.p.cost.length?`<span class="rl-sub"> · costs ${x.p.cost.map(c=>`${s1(c.s)} in ${esc(MF().longName(c.c))}`).join(", ")}</span>`:""}
        <button type="button" class="rl-x" title="Leave ${esc(x.a.name)} out and re-pick" onclick="RL.toggle('${esc(key)}','${x.a.id}')">✕</button></span>
      <span class="t">${fmt(x.p.t)}</span></div>`).join("");
  const alts = S.alts.slice(0,3).map(s => `<li>${esc(s.in.a.name)} for ${esc(s.out.a.name)} (${legName(S.R, s.leg)}): <b>${s1(s.d)}</b>${s.in.p.fat>=0.05?` <span class="rl-sub">(incl. ${s1(s.in.p.fat)} tired)</span>`:""}</li>`).join("");
  const use = ctx.onUse ? ctx.onUse(relay, S.legs.map(x=>x.a.id)) : "";
  const bench = ctx.bench ? ctx.bench(relay, S.total, S.err) : "";
  return `<div class="rl-relay"><div class="bar"><h3 style="margin:0">${esc(S.R.n)}</h3><span><span class="rl-time">${fmt(S.total)}</span> <span class="rl-sub">±${S.err.toFixed(1)}s</span></span></div>
    ${bench}
    <div class="rl-legs">${legs}</div>
    ${!onSched ? `<p class="rl-sub" style="margin:0">This relay isn't on this meet's usual schedule, so fatigue from other events isn't counted.</p>` : ""}
    ${F && !F.short ? (sameAsFresh ? `<p class="rl-sub" style="margin:0">Same 4 as an all-fresh pick. Fatigue adds ${s1(S.total - F.total)} overall.</p>`
      : `<p class="rl-sub" style="margin:0"><b>Fatigue changed the pick.</b> All-fresh, the best 4 would be ${F.legs.map(x=>esc(x.a.name)).join(", ")} (${fmt(F.total)} fresh), but with their other events they'd run about ${fmt(solveFixed(F, opts, ctx.evMap))}.</p>`) : ""}
    ${alts ? `<div class="rl-sub">Next-best swaps:</div><ol class="rl-alt">${alts}</ol>` : ""}${exRow}${use}</div>`;
}
// time for a given 4 with fatigue on
function solveFixed(F, opts, evMap){ return F.legs.reduce((s,x,i)=>{ const p = legPrediction(x.a, F.R.legs[i], i===0, F.relay, opts, evMap[x.a.id]); return s + (p ? p.t : x.p.t); }, 0); }

// The whole lab. ctx: {key, level, indoor, g, pool, evMap, relays:[...], onUse, bench(relay, total, err) → html}
function labHTML(ctx){
  if (!MF()) return "";
  const list = [...new Set([...(ctx.relays||[]), ...RL.extra])];
  const more = Object.keys(RELAYS).filter(r=>!list.includes(r));
  return `<div class="panel"><div class="bar"><h2 style="margin:0">Relay Lab</h2><span class="muted">${ctx.g==="G"?"Girls":"Boys"}</span></div>
    <p class="note" style="margin:4px 0 0">Predicted splits from relay splits, open marks (adjusted for a running start), or estimates from other events. Each kid's time includes how tired they'll be from their other events at this meet, using <b>their own fatigue rate</b> once they have data. ✕ a kid to see the next-best lineup. ± is how sure the model is.</p>
    ${list.map(r=>relayCard(r, ctx) + (RL.extra.includes(r) && !(ctx.relays||[]).includes(r) ? `<p style="margin:-4px 0 0"><button type="button" class="rl-x" onclick="RL.dropExtra('${r}')">Remove ${esc(r)}</button></p>` : "")).join("")}
    ${more.length ? `<div class="bar" style="margin-top:8px"><select onchange="RL.addExtra(this.value)"><option value="">＋ Try another relay…</option>${more.map(r=>`<option value="${r}">${esc(RELAYS[r].n)}</option>`).join("")}</select></div>` : ""}
    ${fatigueHTML(ctx)}</div>`;
}

/* ---------- fatigue profiles + practice tests ---------- */
function fatigueHTML(ctx){
  const pool = ctx.pool.filter(a=>[100,200,400,800,1600].some(d=>isFinite(bestOpen(a,d)) || isFinite(bestSplit(a,d))));
  const rows = pool.map(a=>({a, P:prof(a)})).sort((x,y)=>y.P.obs.length-x.P.obs.length || x.a.name.localeCompare(y.a.name));
  const tested = rows.filter(r=>r.P.obs.length).length;
  const ex = k => (k*effort(800)*Math.exp(-30/TAU)*100);  // % slower after an 800 with 30 min rest
  const f = RL.fa;
  return `<details style="margin-top:12px" ${RL.open?"open":""} ontoggle="RL.open=this.open"><summary><b>Fatigue profiles</b> <span class="muted">· ${tested} of ${rows.length} kids have data</span></summary>
    <p class="note" style="margin:8px 0">The model learns from <b>doubles at meets</b> (log each race on Data Log; it knows the event order) and <b>fatigue tests at practice</b>. With no data, everyone gets the team default: about ${ex(K0).toFixed(1)}% slower after an 800 with 30 min rest.
      <br><b>Running a test:</b> time a rep fresh (e.g. 300 all-out), have them do a hard effort (e.g. 800 at race pace), rest a set time (e.g. 20 min), then run the same rep all-out again. 2–3 tests per kid in the first weeks gives a solid read.</p>
    ${canPost ? (f ? `<div class="rl-form">
        <label>Athlete<select onchange="RL.fa.id=this.value">${pool.map(a=>`<option value="${a.id}" ${f.id===a.id?"selected":""}>${esc(a.name)}</option>`).join("")}</select></label>
        <label>Date<input type="date" value="${esc(f.d)}" onchange="RL.fa.d=this.value"></label>
        <label>Test rep (m)<input inputmode="numeric" value="${esc(f.dist)}" oninput="RL.fa.dist=this.value"></label>
        <label>Fresh time<input placeholder="42.5" value="${esc(f.fresh)}" oninput="RL.fa.fresh=this.value"></label>
        <label>Hard effort before (m)<input inputmode="numeric" value="${esc(f.m1)}" oninput="RL.fa.m1=this.value"></label>
        <label>Rest after it (min)<input inputmode="numeric" value="${esc(f.g1)}" oninput="RL.fa.g1=this.value"></label>
        <label>2nd effort (m, optional)<input inputmode="numeric" value="${esc(f.m2)}" oninput="RL.fa.m2=this.value"></label>
        <label>Rest after it (min)<input inputmode="numeric" value="${esc(f.g2)}" oninput="RL.fa.g2=this.value"></label>
        <label>Tired time<input placeholder="44.1" value="${esc(f.tired)}" oninput="RL.fa.tired=this.value"></label></div>
        <div class="ed-save" style="border:0;padding-top:8px"><button type="button" class="btn primary" onclick="RL.saveTest()">Save test</button><button type="button" class="btn" onclick="RL.fa=null;RL.msg={kind:'',text:''};render()">Cancel</button><span class="ed-msg ${RL.msg.kind}">${esc(RL.msg.text)}</span></div>`
      : `<p style="margin:0 0 8px"><button type="button" class="btn sm" onclick="RL.fa={id:'${pool[0]?pool[0].id:""}', d:new Date().toISOString().slice(0,10), dist:'300', fresh:'', m1:'800', g1:'20', m2:'', g2:'', tired:''};RL.open=true;render()">＋ Log a fatigue test</button> <span class="ed-msg ${RL.msg.kind}">${esc(RL.msg.text)}</span></p>`) : ""}
    <div class="tbl"><table class="rl-ftbl"><thead><tr><th>Athlete</th><th>Fatigue</th><th>After an 800 + 30 min</th><th>Based on</th></tr></thead><tbody>
      ${rows.map(({a,P})=>`<tr><td><a href="#a-${a.id}">${esc(a.name)}</a></td><td>${esc(P.lbl)}</td><td class="mono">~${ex(P.k).toFixed(1)}% slower</td>
        <td class="wrap">${P.obs.length ? `${P.obs.length} race${P.obs.length===1?"":"s"}/test${P.obs.length===1?"":"s"} (${esc(P.conf)})<div class="rl-sub">${P.obs.slice(0,3).map(o=>`${esc(o.what)}: ${o.y>=0?"+":""}${(o.y*100).toFixed(1)}%`).join("<br>")}</div>` : `<span class="muted">Team default</span>`}
        ${canPost && (fatData()[a.id]||[]).length ? `<div>${(fatData()[a.id]).map((t,i)=>`<button type="button" class="rl-x" title="Delete this test" onclick="RL.delTest('${a.id}',${i})">✕ ${esc(t.d||"test")}</button>`).join(" ")}</div>` : ""}</td></tr>`).join("")}</tbody></table></div></details>`;
}
RL.saveTest = async () => {
  const f = RL.fa; if (!f) return;
  const pre = [[f.m1,f.g1],[f.m2,f.g2]].filter(([m])=>+m>0).map(([m,g])=>({m:+m, gap:+g||0}));
  if (!f.id || !(+f.dist>0) || !isFinite(sec(f.fresh)) || !isFinite(sec(f.tired)) || !pre.length) { RL.msg = {kind:"err", text:"Fill in the athlete, rep distance, fresh and tired times, and at least one hard effort."}; return render(); }
  const next = JSON.parse(JSON.stringify(fatData())); (next[f.id] ||= []).push({d:f.d, dist:+f.dist, fresh:String(f.fresh).trim(), tired:String(f.tired).trim(), pre});
  RL.msg = {kind:"", text:"Saving…"}; render();
  try { await saveKey("fatigue", next); FAT = next; if (window.HUB_BYKEY) window.HUB_BYKEY.fatigue = next; PCACHE.clear(); RL.fa = null; RL.msg = {kind:"ok", text:"Test saved. Relay picks are updated."}; }
  catch(e){ RL.msg = {kind:"err", text: typeof saveErr==="function" ? saveErr(e) : "Couldn't save."}; }
  render();
};
RL.delTest = async (id, i) => {
  const next = JSON.parse(JSON.stringify(fatData())); if (!next[id]) return; next[id].splice(i,1); if (!next[id].length) delete next[id];
  try { await saveKey("fatigue", next); FAT = next; if (window.HUB_BYKEY) window.HUB_BYKEY.fatigue = next; PCACHE.clear(); RL.msg = {kind:"ok", text:"Test deleted."}; }
  catch(e){ RL.msg = {kind:"err", text: typeof saveErr==="function" ? saveErr(e) : "Couldn't delete."}; }
  render();
};

window.RelayLab = {RELAYS, labHTML, solve, legPrediction, freshLeg, profile, prof, bestOpen, observations, fmt, sec, _reset(){ FAT = null; PCACHE.clear(); }};
if (typeof render === "function") render();
})();
