/* BC Track Hub · Workout report card (athlete page)
   For each logged run: what was prescribed that day (for this kid's group/tags, with their paces) next to what they logged,
   plus a buy-in grade (A+ … C-, then Needs Improvement) and a kind, kid-friendly note.
   The grade is about following the plan (easy days easy, paces on pace, even reps, all the reps), not about being fast.
   Uses index.html globals: WORKOUTS, DAYS, myItems, splitTags, paceKinds, linePaces, athleteVdot, paceFor, PACE_FRAC, RACE_M, raceSec,
   tSec, tFmt, mmss, splitsText, dayDate, parseD, iso, esc. */
(function(){
"use strict";
const css = `
.rc-tbl td{vertical-align:top}
.rc-tbl td.rx{min-width:190px}
.rc-tbl td.lg{min-width:170px}
.rc-line{margin:0 0 3px}
.rc-line.main{font-weight:700}
.rc-pace{font:12px var(--mono);color:var(--muted)}
.rc-grade{display:inline-grid;place-items:center;min-width:44px;height:36px;padding:0 6px;border-radius:6px;font:800 18px var(--mono);border:2px solid var(--line)}
.rc-grade.a{border-color:var(--accent);color:var(--accent)}
.rc-grade.b{border-color:var(--gold);color:var(--fg)}
.rc-grade.c{border-color:var(--muted);color:var(--fg)}
.rc-grade.ni{font-size:12px;line-height:1.1;text-align:center;border-color:#b4472b;color:#b4472b;min-width:80px}
.rc-why{font-size:13px;margin-top:6px;max-width:320px}
.rc-key{font-size:12px;color:var(--muted)}
.rc-day{margin-top:8px;padding:8px 10px;border-radius:6px;background:var(--chip);display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:start}
.rc-day .rc-grade{height:30px;min-width:38px;font-size:15px}
.rc-day .rc-grade.ni{font-size:10px;min-width:70px}
.rc-day .rc-why{margin-top:2px;max-width:none}
.rc-day .hd{font-size:13px}
.rc-wait{margin-top:8px;padding:8px 10px;border-radius:6px;border:1px dashed var(--line);display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-size:13px}
.rc-wait .ok{color:var(--accent);font-weight:700}
.rc-mail{display:inline-flex;align-items:center;gap:6px;font:700 13px var(--body);padding:6px 12px;border-radius:999px;background:var(--accent);color:var(--accent-ink);text-decoration:none}
.rc-mail.sm{background:transparent;color:var(--fg);border:1px solid var(--line);font-weight:600}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const SCALE = [[97,"A+"],[93,"A"],[90,"A-"],[87,"B+"],[83,"B"],[80,"B-"],[77,"C+"],[73,"C"],[70,"C-"]];
const letter = s => (SCALE.find(([m]) => s >= m) || [0,"Needs Improvement"])[1];
const cls = g => g.startsWith("A") ? "a" : g.startsWith("B") ? "b" : g.startsWith("C") ? "c" : "ni";
const repM = r => r.unit==="mi" ? r.dist*1609.34 : +r.dist;
const per = (r, m) => { const t = tSec(r.time), d = repM(r); return isFinite(t) && d>0 ? t*m/d : NaN; };   // pace per m meters
const avg = a => a.reduce((x,y)=>x+y,0)/a.length;
const MAIN_SKIP = /^(Warm-?up|Cool-?down|Drills?|Strides?|Core|Mobility|Stretch|Lift|Weight)/i;

// The prescribed day for this athlete on a date (same items as "My workouts")
function dayFor(a, ds){
  const W = typeof WORKOUTS!=="undefined" ? WORKOUTS : [];
  for (const w of W) for (const d of (w.days||[])) { try { if (iso(dayDate(w, d.day))===ds) return {w, d}; } catch(e) {} }
  return null;
}
function prescribed(a, ds){
  const f = dayFor(a, ds); if (!f) return [];
  let items = []; try { items = myItems(a, f.d) || []; } catch(e) {}
  return items.map(it => splitTags(it.t).text).filter(Boolean);
}

// Which line we grade, and its pace kind
function pickTarget(a, l, lines){
  const reps = (l.reps||[]).filter(r=>isFinite(tSec(r.time)) && repM(r)>0);
  if (!reps.length) return null;
  const maxM = Math.max(...reps.map(repM)), ds = [...new Set(reps.map(r=>Math.round(repM(r))))];
  const cands = [{t:l.w||"", logged:true}, ...lines.map(t=>({t}))].map(c => Object.assign(c, {k: paceKinds(c.t)})).filter(c=>c.k.length);
  const quality = c => c.k.find(k=>k!=="Easy");
  const distHit = c => ds.some(d => new RegExp("\\b"+d+"\\s*m\\b").test(c.t));
  let pick, kind;
  if (maxM >= 1600 && (pick = cands.find(c=>c.k.includes("Easy")))) kind = "Easy";
  else if ((pick = cands.find(c=>quality(c) && distHit(c)) || cands.find(c=>quality(c)))) kind = quality(pick);
  else if ((pick = cands.find(c=>c.k.includes("Easy")))) kind = "Easy";
  if (!pick) return null;
  return {line: pick.t, kind, reps};
}

// Grade one logged run. Returns {grade, score, notes:[], good:[]} or {none:reason}
function grade(a, l, lines){
  const T = pickTarget(a, l, lines); if (!T) return {none:"No pace target for this one (drills, sprints or a workout without a pace word)."};
  const b = athleteVdot(a);
  let score = 100; const fix = [], good = [];
  const reps = T.reps, n = reps.length;
  if (T.kind==="Easy") {
    if (!b) return {none:"No grade yet: we need a race time on file to set your easy pace."};
    const fast = paceFor(b.V, 0.70, 1609), slow = paceFor(b.V, 0.62, 1609);
    const act = avg(reps.map(r=>per(r,1609)).filter(isFinite));
    if (act < fast) {
      const pct = (fast-act)/fast*100, sec = Math.round(fast-act);
      score -= Math.min(45, 0.8*sec + 2);
      fix.push(`Your easy run was ${mmss(act)}/mi, about ${sec} sec/mi faster than your easy pace (${mmss(fast)}–${mmss(slow)}). Easy days should feel easy so your legs recover for the hard days. Slow it down: if you can talk in full sentences, you're right on.`);
    } else if (act > slow*1.10) {
      score -= 4;
      fix.push(`A bit slower than your easy range (${mmss(act)}/mi). Fine on a tired day. If you've felt worn down, tell your coach.`);
    } else good.push(`You kept your easy run easy (${mmss(act)}/mi, right in your ${mmss(fast)}–${mmss(slow)} range). That's how you recover and get stronger.`);
    score = Math.max(0, Math.round(score));
    return {score, grade: letter(score), fix, good, kind:"Easy", line:T.line, target:`${mmss(fast)}–${mmss(slow)} /mi`, actual:`${mmss(act)} /mi`};
  }
  // quality: target pace per 400 (and per rep)
  let tgt = null;
  if (PACE_FRAC[T.kind]) { if (!b) return {none:"No grade yet: we need a race time on file to set your paces."}; tgt = paceFor(b.V, PACE_FRAC[T.kind], 400); }
  else if (RACE_M[T.kind]) { const r = raceSec(a, b, T.kind); if (!r) return {none:`No grade yet: we need a ${T.kind} time on file.`}; tgt = r.s*400/RACE_M[T.kind]; }
  if (!tgt) return {none:"No pace target for this one."};
  const p4 = reps.map(r=>per(r,400)).filter(isFinite), act = avg(p4), pct = (tgt-act)/tgt*100;   // + = faster than target
  const d0 = Math.round(repM(reps[0])), tRep = tgt*d0/400, aRep = act*d0/400;
  const paceWord = PACE_FRAC[T.kind] ? T.kind.toLowerCase()+" pace" : `${T.kind} pace`;
  if (pct > 2) { score -= Math.min(40, 5*(pct-2) + 4);
    fix.push(`Your ${d0}s averaged ${tFmt(aRep)}, faster than your ${paceWord} (${tFmt(tRep)}). Love the energy, but today's job is your pace, not a race. Save the extra for meet day!`); }
  else if (pct < -3) { score -= Math.min(20, 3*(-pct-3) + 3);
    fix.push(`Your ${d0}s averaged ${tFmt(aRep)} (target ${tFmt(tRep)}). A little slow is okay. If you were tired, sore or sick, tell your coach so we can adjust.`); }
  else good.push(`Right on your ${paceWord} (${tFmt(aRep)} avg, target ${tFmt(tRep)}).`);
  // even reps
  if (p4.length >= 3) {
    const spread = (Math.max(...p4) - Math.min(...p4)) / act * 100, firstHot = (avg(p4.slice(1)) - p4[0]) / act * 100;
    if (spread > 4) { score -= Math.min(15, 2.5*(spread-4) + 2);
      fix.push(firstHot > 4 ? `Your first rep was much faster than the rest. Try to run every rep about the same.` : `Your reps were uneven. Try to run them all at the same pace.`); }
    else good.push(`Your reps were nice and even.`);
  }
  // all the reps
  const m = T.line.match(/(\d+)\s*[x×]\s*(\d{3,4})\s*m?/i);
  if (m && +m[2]===d0 && n < +m[1]) { const miss = +m[1]-n; score -= Math.min(12, 4*miss);
    fix.push(`${n} of ${m[1]} reps logged. If your coach cut it short, no problem!`); }
  else if (m && +m[2]===d0) good.push(`You finished all ${m[1]} reps.`);
  score = Math.max(0, Math.round(score));
  return {score, grade: letter(score), fix, good, kind:T.kind, line:T.line, target:`${tFmt(tRep)} /${d0}`, actual:`${tFmt(aRep)} avg /${d0}`};
}

function note(G){
  if (G.none) return `<div class="rc-why muted">${esc(G.none)}</div>`;
  if (G.score >= 90) return `<div class="rc-why"><b>Great job!</b> ${esc(G.good.join(" "))}</div>`;
  return `<div class="rc-why">${G.good.length ? `<b>Nice:</b> ${esc(G.good[0])} ` : ""}${G.fix.map(esc).join(" ")}</div>`;
}

// Dec 4 (Coach Witt): grades are COACHES ONLY. Kids see what was prescribed and what they logged, never a grade or grade note.
// Dec 6: a coach "previewing as" an athlete (picked their name) sees exactly the kid view for that athlete: no grades.
const isCoach = a => { try { if (!canPost) return false; const m = typeof meA === "function" ? meA() : null; return !(m && (!a || m.id === a.id)); } catch(e) { return false; } };
// One day in "My workouts": what they logged that day, the grade and the note
const COACH_EMAIL = "rwitt@benton.k12.in.us";
const attended = (a, ds) => (((window.HUB_BYKEY||{}).attendance||{})[ds]||[]).includes(a.id);
function mailHref(a, ds, lines){
  const [y,m,d] = ds.split("-").map(Number), day = new Date(y,m-1,d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
  const main = lines.filter(t=>!/^(Warm-?up|Cool-?down)/i.test(t));
  const body = `Coach Witt,\n\nHere's my workout from ${day}.\n\nWorkout: ${(main.length?main:lines).join("; ") || "(what I did)"}\n\nMy splits / times (every rep, or distance + time for a run):\n\n\nHow it felt (1-10):\nNotes:\n\n- ${a.name}`;
  return `mailto:${COACH_EMAIL}?subject=${encodeURIComponent(`Workout data: ${a.name} · ${day}`)}&body=${encodeURIComponent(body)}`;
}
// A day that's happened with nothing logged yet: attended → waiting on practice stats; otherwise → email the coach
function waitHTML(a, ds){
  if (ds > iso(today)) return "";
  const lines = prescribed(a, ds); if (!lines.length) return "";
  const btn = (sm) => `<a class="rc-mail ${sm?"sm":""}" href="${esc(mailHref(a, ds, lines))}">✉ Send coach workout data</a>`;
  return attended(a, ds)
    ? `<div class="rc-wait"><span class="ok">✓ You attended</span><span class="muted">Awaiting stats from practice. Have your own splits?</span>${btn(true)}</div>`
    : `<div class="rc-wait"><span class="muted">No stats yet. Did this workout on your own?</span>${btn(false)}</div>`;
}
function dayHTML(a, ds){
  const L = (a.log||[]).filter(l => l.iso===ds); if (!L.length) return waitHTML(a, ds);
  if (!isCoach(a)) return L.map(l => `<div class="rc-day"><span class="rc-grade c">✓</span><div><div class="hd"><b>You ran:</b> ${esc(l.w||"")} <span class="mono">${esc(splitsText(l))}</span></div></div></div>`).join("");
  const lines = prescribed(a, ds);
  return L.map(l => { const G = l.kind==="run" ? grade(a, l, lines) : {none:""};
    return `<div class="rc-day">${G.grade ? `<span class="rc-grade ${cls(G.grade)}">${G.grade==="Needs Improvement" ? "Needs<br>Improvement" : esc(G.grade)}</span>` : `<span class="rc-grade c">✓</span>`}
      <div><div class="hd"><b>You ran:</b> ${esc(l.w||"")} <span class="mono">${esc(splitsText(l))}</span>${G.actual?` <span class="rc-pace">(${esc(G.actual)} · target ${esc(G.target)})</span>`:""}</div>${G.none===""?"":note(G)}</div></div>`; }).join("");
}
window.RC = {grade, prescribed, dayHTML, hasLog:(a, ds) => (a.log||[]).some(l=>l.iso===ds),
  html(a){
    // logged workouts + practices attended with no stats yet (still counts: they did the workout)
    const logged = new Set((a.log||[]).map(l=>l.iso));
    const att = Object.entries(((window.HUB_BYKEY||{}).attendance)||{}).filter(([ds,ids]) => ids.includes(a.id) && !logged.has(ds) && ds <= iso(today)).map(([ds]) => ({iso:ds, att:true,
      d: (([y,m,dd]) => new Date(y,m-1,dd).toLocaleDateString("en-US",{month:"short",day:"numeric"}))(ds.split("-").map(Number))}));
    const L = (a.log||[]).concat(att).sort((x,y)=>(y.iso||"").localeCompare(x.iso||""));
    if (!L.length) return `<div><h2 style="margin-bottom:10px">Workout log</h2><p class="note">No workouts logged yet.</p></div>`;
    const coach = isCoach(a);
    if (!coach) {   // athlete view: prescribed vs logged, no grades
      const kidRows = L.map(l => { const lines = l.iso ? prescribed(a, l.iso) : [];
        const rx = lines.length ? lines.filter(t=>!/^(Warm-?up|Cool-?down)/i.test(t)).map(t => { const ps = l.att ? [] : linePaces(a, t);
            return `<div class="rc-line">${esc(t)}${ps.length?`<div class="rc-pace">${ps.map(([k,v])=>`${esc(k)} ${v}`).join(" · ")}</div>`:""}</div>`; }).join("") : `<span class="muted">${l.att ? "Practice" : esc(l.w||"—")}</span>`;
        const lg = l.att ? `<b>✓ Attended practice</b><div class="rc-pace">Stats from practice coming soon.</div><a class="rc-mail sm" style="margin-top:4px" href="${esc(mailHref(a, l.iso, lines))}">✉ Send coach workout data</a>`
          : `<div><b>${esc(l.w||"")}</b></div><div class="split">${esc(splitsText(l))||"—"}</div>${l.n?`<div class="rc-pace">“${esc(l.n)}”</div>`:""}`;
        return `<tr><td class="mono">${esc(l.d)}</td><td class="rx">${rx}</td><td class="lg">${lg}</td></tr>`; }).join("");
      return `<div class="panel"><div class="bar"><h2 style="margin:0">Workout log</h2><span class="muted">${L.length - att.length} logged${att.length?` · ${att.length} attended, stats coming`:""}</span></div>
        <p class="rc-key" style="margin:4px 0 10px">What the plan called for, with your paces, next to what you ran.</p>
        <div class="tbl"><table class="rc-tbl"><thead><tr><th>Date</th><th>Prescribed</th><th>Logged</th></tr></thead><tbody>${kidRows}</tbody></table></div></div>`;
    }
    const rows = L.map(l => {
      const lines = l.iso ? prescribed(a, l.iso) : [];
      if (l.att) return `<tr><td class="mono">${esc(l.d)}</td><td class="rx">${lines.length ? lines.filter(t=>!/^(Warm-?up|Cool-?down)/i.test(t)).map(t=>`<div class="rc-line">${esc(t)}</div>`).join("") : `<span class="muted">Practice</span>`}</td>
        <td class="lg"><b>✓ Attended practice</b><div class="rc-pace">Stats from practice coming soon.</div></td>
        <td><span class="rc-grade a" title="Credit for attending">✓</span><div class="rc-why">You did the workout. Have your own splits? <a class="rc-mail sm" style="margin-top:4px" href="${esc(mailHref(a, l.iso, lines))}">✉ Send coach workout data</a></div></td></tr>`;
      const G = l.kind==="run" ? grade(a, l, lines) : {none: l.kind==="lift" ? "Weight room: no grade." : "Field event: no grade."};
      const rx = lines.length ? lines.filter(t=>!/^Warm-?up/i.test(t) || lines.length===1).map(t => { const ps = linePaces(a, t);
          return `<div class="rc-line ${G.line && t===G.line ? "main" : ""}">${esc(t)}${ps.length?`<div class="rc-pace">${ps.map(([k,v])=>`${esc(k)} ${v}`).join(" · ")}</div>`:""}</div>`; }).join("")
        : `<span class="muted">${esc(l.w||"—")}</span>`;
      return `<tr><td class="mono">${esc(l.d)}</td><td class="rx">${rx}</td>
        <td class="lg"><div><b>${esc(l.w||"")}</b></div><div class="split">${esc(splitsText(l))||"—"}</div>${G.actual?`<div class="rc-pace">${esc(G.actual)} · target ${esc(G.target)}</div>`:""}${l.n?`<div class="rc-pace">“${esc(l.n)}”</div>`:""}</td>
        <td>${G.grade ? `<span class="rc-grade ${cls(G.grade)}">${G.grade==="Needs Improvement" ? "Needs<br>Improvement" : esc(G.grade)}</span>` : ""}${note(G)}</td></tr>`;
    }).join("");
    return `<div class="panel"><div class="bar"><h2 style="margin:0">Workout report card <span class="tchip">Coaches only</span></h2><span class="muted">${L.length - att.length} logged${att.length?` · ${att.length} attended, stats coming`:""}</span></div>
      <p class="rc-key" style="margin:4px 0 10px">What the plan called for, what you ran, and a grade for <b>following the plan</b>: easy days easy, workouts on your pace, even reps, all the reps. It's not about being the fastest. A+ to C-, then Needs Improvement.</p>
      <div class="tbl"><table class="rc-tbl"><thead><tr><th>Date</th><th>Prescribed</th><th>Logged</th><th>Grade</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }};
/* Coaches → Today → Buy-in grades: every athlete's grades in one place (coaches only). */
const RCF = window.RCF = {lv:"HS", per:"season", sort:"low"};
const short = d => { const [y,m,dd] = d.split("-").map(Number); return new Date(y,m-1,dd).toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
RC.coachTab = function(){
  if ((() => { try { return !canPost; } catch(e) { return true; } })()) return "";
  const from = RCF.per==="14" ? (() => { const d = new Date(today); d.setDate(d.getDate()-14); return iso(d); })() : "0000";
  const rows = ATHLETES.filter(a => RCF.lv==="All" || a.level===RCF.lv).map(a => {
    const G = (a.log||[]).filter(l => l.kind==="run" && l.iso && l.iso >= from && l.iso <= iso(today)).map(l => ({l, g: grade(a, l, prescribed(a, l.iso))})).filter(x => x.g && x.g.grade)
      .sort((x,y) => y.l.iso.localeCompare(x.l.iso));
    if (!G.length) return null;
    const avgS = Math.round(G.reduce((t,x)=>t+x.g.score,0)/G.length), last = G[0];
    return {a, n:G.length, avgS, avgG: letter(avgS), last, low: G.filter(x => x.g.score < 70).length};
  }).filter(Boolean);
  rows.sort(RCF.sort==="name" ? (x,y) => x.a.name.localeCompare(y.a.name) : RCF.sort==="recent" ? (x,y) => y.last.l.iso.localeCompare(x.last.l.iso) : (x,y) => x.avgS - y.avgS || x.a.name.localeCompare(y.a.name));
  const seg = (k, opts) => `<div class="seg" role="group">${opts.map(([v,l]) => `<button type="button" aria-pressed="${RCF[k]===v}" onclick="RCF.${k}='${v}';render()">${l}</button>`).join("")}</div>`;
  const badge = g => `<span class="rc-grade ${cls(g)}" style="height:30px;font-size:15px">${g==="Needs Improvement" ? "NI" : esc(g)}</span>`;
  const body = rows.length ? `<div class="tbl"><table class="rc-tbl"><thead><tr><th>Athlete</th><th>Avg</th><th>Graded runs</th><th>Latest</th><th>Latest note</th></tr></thead><tbody>${rows.map(r => {
      const why = r.last.g.fix[0] || r.last.g.good[0] || "";
      return `<tr><td><a href="#a-${r.a.id}"><b>${esc(r.a.name)}</b></a><div class="muted" style="font-size:12px">${r.a.level}${r.a.grade?" · "+r.a.grade+"th":""}</div></td>
        <td>${badge(r.avgG)}</td><td class="mono">${r.n}${r.low?` <span class="muted">(${r.low} below C)</span>`:""}</td>
        <td>${badge(r.last.g.grade)}<div class="muted" style="font-size:12px">${short(r.last.l.iso)}</div></td><td style="min-width:200px;font-size:13px">${esc(why)}</td></tr>`; }).join("")}</tbody></table></div>`
    : `<p class="note" style="margin:0">No graded runs yet${RCF.per==="14" ? " in the last 14 days" : ""}. Grades show up once runs with paces are logged.</p>`;
  return `<p class="note" style="margin:0 0 8px">Coaches only: athletes never see grades. The grade is buy-in (easy days easy, on pace, even reps, all the reps), not speed. Tap a name to see the full report card.</p>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">${seg("lv", [["HS","High school"],["JH","Junior high"],["All","Everyone"]])}${seg("per", [["season","Season"],["14","Last 14 days"]])}${seg("sort", [["low","Needs attention"],["recent","Recent"],["name","Name"]])}</div>${body}`;
};
if (typeof render === "function") render();
})();
