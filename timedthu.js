/* BC Track Hub · Timed Thursday (Feed the Cats: Record, Rank, Publish)
   Every in-person Thursday each athlete gets three timed 10m flies (SKLZ Speed Gates Pro). Best valid rep is ranked; results and PRs are posted.
   Occasionally a 40m gate-to-gate test instead (own results and PRs).
   Hub key "timedthu": {sessions:{"<date>|<test>": {d, test:"fly10"|"g40", runin, surface, pub, order:[ids], reps:{id:["1.21","x","1.19","1.18"]}, note}}}
     reps: times in seconds as typed; "x" = gate misread (not valid; the athlete gets a rerun).
   Marks are only compared within the same setup (test + run-in + surface).
   Loaded after index.html's main script; uses its globals (ATHLETES, esc, render, canPost, saveKey, saveErr, iso, today, views, SECTIONS, segBtns). */
(function(){
"use strict";
const css = `
.tt-pred td{vertical-align:top}.tt-read{font-size:.88em}.tt-read.work{color:var(--ink,#222)}.tt-read.ahead,.tt-read.on{color:var(--muted,#555)}
.tt-lead{font-size:17px;margin:0}
.tt-tbl td,.tt-tbl th{white-space:nowrap;vertical-align:middle}
.tt-tbl td.nm{white-space:normal}
.tt-rank{font:700 18px var(--mono);width:34px}
.tt-best{font:700 17px var(--mono)}
.tt-mph{font:13px var(--mono);color:var(--muted)}
.tt-reps{font:13px var(--mono);color:var(--muted)}
.tt-reps .b{color:var(--fg);font-weight:700}
.tt-pr{display:inline-block;font:800 11px var(--body);letter-spacing:.04em;background:var(--gold);color:var(--gold-ink);border-radius:3px;padding:1px 6px;margin-left:6px}
.tt-base{display:inline-block;font:700 11px var(--body);border:1px solid var(--line);border-radius:3px;padding:0 6px;margin-left:6px;color:var(--muted)}
.tt-drop{font:700 12px var(--mono);color:var(--accent);margin-left:4px}
tr.tt-prrow td{background:var(--gold-soft)}
.tt-in{font:15px var(--mono);width:64px;padding:6px 6px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--fg);text-align:center}
.tt-in.bad{border-color:#b4472b;color:#b4472b}
.tt-ctl{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
.tt-ctl label{display:grid;gap:2px;font-size:12px;color:var(--muted)}
.tt-ctl input,.tt-ctl select{font:15px var(--body);padding:7px 10px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--fg)}
.tt-ord{font:700 11px var(--body);border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:3px;padding:0 5px;cursor:pointer}
.tt-flag{font-size:12px;color:#b4472b;font-weight:700}
.tt-clock{background:var(--chip);border-radius:6px;padding:8px 12px;font-size:14px}
.tt-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.tt-card{background:var(--chip);border-radius:6px;padding:8px 10px}
.tt-card b{display:block;font:700 20px var(--mono)}
.tt-chart{width:100%;height:auto;display:block;margin-top:8px;overflow:visible}
.tt-chart .grid{stroke:var(--line);stroke-width:1}
.tt-chart .ax{fill:var(--muted);font:11px var(--mono)}
.tt-chart .ln{fill:none;stroke:var(--accent);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.tt-chart .dot{fill:var(--accent);stroke:var(--surface);stroke-width:2;pointer-events:none}
.tt-chart .hit{fill:transparent;cursor:pointer}
.tt-chart .hit:hover + .dot,.tt-chart .dot.on{r:6}
.tt-chart .lbl{fill:var(--fg);font:700 12px var(--mono)}
.tt-cap{font-size:13px;color:var(--muted);min-height:18px;margin:4px 0 0}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const TESTS = {fly10:{n:"10m fly", long:"Flying 10m", dist:10, k:22.3694}, g40:{n:"40m gate-to-gate", long:"40m gate-to-gate", dist:40, k:89.4776},
  plank:{n:"Plank drive", long:"Plank drive challenge", dist:null, k:null}};   // Dec 16: plank drive is times only (distance not recorded), so no MPH
const SURF = ["Outdoor track","Indoor hallway","Indoor gym","Other"];
const COPY = "Every Thursday, you get three shots at your fastest 10 m fly. Your best rep goes on the board, and we'll post the results and PRs in the Track Hub.";
const SPR = ["Sprints","Hurdles","Long Jump","High Jump","Pole Vault","Triple Jump"];

/* ---------- data ---------- */
let SRC = null, DATA = {sessions:{}};
// Sessions Coach Witt sends in chat. Added only if that date+test isn't in the database yet (never overwrites a coach's edits),
// shown to everyone right away, and saved to the database the first time a coach opens the Hub.
// "x" = rep thrown out (big outlier or timing error), so it doesn't count.
const TT_ADD = {
  "2026-12-15|plank": {d:"2026-12-15", test:"plank", pub:true, surface:"Other", note:"Distance not recorded; times only.", reps:{
    "hs-elijah-justice":["1.98","1.96","1.83"], "hs-gideon-fisher":["2.13","1.78","1.70"], "hs-lillian-weigle":["2.52","2.16","2.08"],
    "hs-ella-stacy":["2.52","2.16"], "jh-tynlee-becker":["3.92","2.67"], "jh-claire-bauer":["2.72"], "coach-witt":["1.74"]}},
  "2026-12-10|fly10": {d:"2026-12-10", test:"fly10", pub:true, note:"Big outliers and timing errors thrown out (shown as x).", reps:{
    "hs-matthew-mckinnis":["1.18","1.14","1.17"], "hs-gabe-ingram":["1.21","x","1.23"], "hs-gabe-holt":["1.25","1.24","1.27"],
    "jh-jorge-marcial":["1.25","1.28","1.27"], "hs-elijah-justice":["1.27","1.28","x"], "hs-landon-dennis":["1.34","x","1.36"],
    "hs-dietrich-payne":["1.46","x","1.39"], "jh-wyatt-kelp":["1.62","1.60","1.72"],
    "hs-maya-morales":["1.43","1.39","1.29"], "jh-celie-bush":["1.33","1.35","1.37"], "hs-ella-stacy":["1.36","1.47","1.37"],
    "jh-mia-zimmerman":["1.37","1.36","1.38"], "jh-jordan-hands":["1.47","1.37","1.50"], "hs-lillian-weigle":["1.43","1.41","1.38"],
    "jh-claire-bauer":["1.44","1.47","1.49"], "hs-harlo-holder":["1.48","x","1.50"], "jh-eva-morales":["1.49","1.53","1.57"],
    "hs-laila-stewart":["1.50","1.51","1.52"], "hs-morgan-chapman":["1.61","x","1.52"], "jh-destiny-barrera":["x","1.52","1.57"]}}
};
function mergeAdd(v){
  const out = (v && v.sessions) ? JSON.parse(JSON.stringify(v)) : {sessions:{}}; let changed = false;
  // Dec 10 "Matt" was Matthew McKinnis, not Drake: fix it if the first version already got saved
  const s10 = out.sessions["2026-12-10|fly10"];
  if (s10 && s10.reps && s10.reps["hs-matthew-drake"] && !s10.reps["hs-matthew-mckinnis"]) {
    s10.reps["hs-matthew-mckinnis"] = s10.reps["hs-matthew-drake"]; delete s10.reps["hs-matthew-drake"];
    s10.order = (s10.order||[]).map(id => id==="hs-matthew-drake" ? "hs-matthew-mckinnis" : id); changed = true; }
  Object.entries(TT_ADD).forEach(([k, S]) => { const ex = out.sessions[k];
    if (ex) { Object.entries(S.reps||{}).forEach(([id, reps]) => { if (!(ex.reps||{})[id]) { (ex.reps ||= {})[id] = reps.slice(); ex.order = [...(ex.order||[]), id]; changed = true; } });
      if (S.note && ex.note !== S.note && /Coach Witt ran it too/.test(ex.note||"")) { ex.note = S.note; changed = true; } return; }
    // same run-in/surface as the latest earlier session of this test, so PRs compare
    const prev = Object.values(out.sessions).filter(x => x.test===S.test && x.d < S.d).sort((a,b)=>a.d<b.d?1:-1)[0];
    out.sessions[k] = Object.assign({runin: prev ? (+prev.runin||20) : 20, surface: prev ? (prev.surface||SURF[0]) : SURF[0], order: Object.keys(S.reps)}, JSON.parse(JSON.stringify(S))); changed = true; });
  return {out, changed};
}
let ADD_SAVED = false;
const data = () => { const bk = window.HUB_BYKEY || null, v = bk && bk.timedthu;
  if (v !== SRC) { SRC = v; const m = mergeAdd(v); DATA = m.out;
    if (m.changed && bk && !ADD_SAVED && typeof canPost !== "undefined" && canPost) { ADD_SAVED = true;   // write it once so it's in the database for good
      const snap = JSON.parse(JSON.stringify(DATA));
      saveKey("timedthu", snap).then(() => { bk.timedthu = snap; SRC = snap; }, e => { ADD_SAVED = false; console.warn("timedthu add", e); }); } }
  return DATA; };
// Save the added sessions once a coach is signed in, even if the Timed Thursday page isn't opened
let ADD_TRIES = 0; const addTimer = setInterval(() => { const bk = window.HUB_BYKEY; if (++ADD_TRIES > 600) clearInterval(addTimer); if (!bk) return;
  if (typeof canPost !== "undefined" && canPost) { clearInterval(addTimer); SRC = {}; data(); } else if (ADD_TRIES > 30) clearInterval(addTimer); }, 1000);
const A = id => ATHLETES.find(a=>a.id===id);
// Coaches who run a test with the kids show on that day's board (not on the roster, no athlete page)
const GUEST = {"coach-witt": {id:"coach-witt", name:"Coach Witt", level:"Coach", g:"", guest:true}};
const AG = id => A(id) || GUEST[id];
// Who runs Timed Thursday: HS + JH sprinters/hurdlers/jumpers, plus every 800 runner, HS and JH (Mid Distance group).
// Coach Witt, Dec 4: HS 800 runners do distance Tuesday + Timed Thursday Thursday; JH distance (800/1600) join on a few Thursdays.
const ttOK = a => !!a && ((a.cats||[]).some(c=>SPR.includes(c)) || (typeof planGroup==="function" && (planGroup(a)==="Mid Distance" || (a.level==="JH" && planGroup(a)==="Distance"))));
const num = v => { const s = String(v==null?"":v).trim(); if (!/^\d{0,2}(?::\d{1,2})?(?:\.\d+)?$/.test(s) || !s) return NaN; const t = s.split(":").reduce((a,x)=>a*60+parseFloat(x),0); return t>0 && isFinite(t) ? t : NaN; };
const isMis = v => /^(x|mis|misread)$/i.test(String(v||"").trim());
const fmtT = t => !isFinite(t) ? "—" : t >= 60 ? `${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,"0")}` : t.toFixed(2);
const mph = (test, t) => isFinite(t) && t>0 && TESTS[test] && TESTS[test].k ? (TESTS[test].k / t) : NaN;
const mphTxt = v => isFinite(v) ? v.toFixed(1) : "—";
const setupKey = s => [s.test, s.test==="fly10" ? (+s.runin||20) : "", s.surface||SURF[0]].join("|");
const setupTxt = s => s.test==="fly10" ? `${+s.runin||20}m run-in · ${s.surface||SURF[0]}` : `${s.surface||SURF[0]}`;
const fmtDay = d => { const [y,m,dd] = d.split("-").map(Number); return new Date(y,m-1,dd).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}); };
const valid = reps => (reps||[]).map(num).filter(isFinite);

// Results for one session: rank, best, PR vs earlier sessions on the same setup
function results(S, onlyPub){
  const D = data(), key = setupKey(S);
  const earlier = Object.values(D.sessions).filter(x => setupKey(x)===key && x.d < S.d && (!onlyPub || x.pub));
  const prBefore = id => { const v = earlier.flatMap(x => valid((x.reps||{})[id])); return v.length ? Math.min(...v) : NaN; };
  const ids = (S.order && S.order.length ? S.order : Object.keys(S.reps||{})).filter(id => AG(id));
  const rows = ids.map(id => { const reps = (S.reps||{})[id] || [], v = valid(reps), best = v.length ? Math.min(...v) : NaN, pb = prBefore(id);
    const isPR = isFinite(best) && isFinite(pb) && best < pb - 1e-9, first = isFinite(best) && !isFinite(pb);
    return {id, a:AG(id), reps, v, best, pb, pr: isFinite(best) ? (isFinite(pb) ? Math.min(best, pb) : best) : pb, isPR, first, drop: isPR ? pb - best : 0, mph: mph(S.test, best), nMis: reps.filter(isMis).length}; });
  const ranked = rows.filter(r=>isFinite(r.best)).sort((x,y)=>x.best-y.best);
  ranked.forEach((r,i) => { r.rank = i && Math.abs(r.best - ranked[i-1].best) < 1e-9 ? ranked[i-1].rank : i+1; });
  return {ranked, none: rows.filter(r=>!isFinite(r.best)), rows};
}

/* ---------- coach entry ---------- */
const TT = window.TT = {d:null, test:"fly10", runin:"20", surface:SURF[0], draft:null, q:"", msg:{kind:"",text:""}};
const sKey = () => (TT.d||iso(today)) + "|" + TT.test;
function nextThu(){ const d = new Date(today); const add = (4 - d.getDay() + 7) % 7; d.setDate(d.getDate()+add); return iso(d); }
function load(){
  const S = data().sessions[sKey()];
  if (S) { TT.runin = String(S.runin||20); TT.surface = S.surface||SURF[0]; TT.draft = JSON.parse(JSON.stringify(S)); return; }
  // new session: start from attendance that day (sprint/hurdle/jump kids), in that order
  const att = ((window.HUB_BYKEY||{}).attendance||{})[TT.d||iso(today)] || [];
  const order = att.filter(id => ttOK(A(id)));
  TT.draft = {d:TT.d||iso(today), test:TT.test, runin:+TT.runin||20, surface:TT.surface, pub:false, order, reps:{}, note:""};
}
const cur = () => { if (!TT.draft || TT.draft.d !== (TT.d||iso(today)) || TT.draft.test !== TT.test) load(); return TT.draft; };
TT.set = (k, v) => { if (k==="d") { TT.d = v || null; TT.draft = null; } else if (k==="test") { TT.test = v; TT.draft = null; } else { TT[k] = v; const S = cur(); S.runin = +TT.runin||20; S.surface = TT.surface; } TT.msg = {kind:"",text:""}; render(); };
TT.rep = (id, i, v) => { const S = cur(); const r = (S.reps[id] ||= []); r[i] = String(v).trim(); while (r.length && !r[r.length-1]) r.pop(); TT.dirty = true; };
TT.blur = () => render();
TT.add = id => { const S = cur(); if (!S.order.includes(id)) S.order.push(id); TT.q = ""; TT.dirty = true; render(); };
TT.drop = id => { const S = cur(); S.order = S.order.filter(x=>x!==id); delete S.reps[id]; TT.dirty = true; render(); };
TT.move = (id, dir) => { const S = cur(), i = S.order.indexOf(id), j = i + dir; if (i<0 || j<0 || j>=S.order.length) return; [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; TT.dirty = true; render(); };
TT.save = async (pub) => {
  const S = cur(); if (pub!==undefined) S.pub = pub;
  S.runin = +TT.runin||20; S.surface = TT.surface;
  Object.keys(S.reps).forEach(id => { if (!S.order.includes(id) || !(S.reps[id]||[]).some(x=>x)) delete S.reps[id]; });
  const next = JSON.parse(JSON.stringify(data()));
  if (S.order.length) next.sessions[sKey()] = JSON.parse(JSON.stringify(S)); else delete next.sessions[sKey()];
  TT.msg = {kind:"", text:"Saving…"}; render();
  try { await saveKey("timedthu", next); DATA = next; if (window.HUB_BYKEY) { window.HUB_BYKEY.timedthu = next; SRC = next; } TT.dirty = false;
    TT.msg = {kind:"ok", text: S.pub ? "Published. Athletes can see the board now." : "Saved (not published yet)."}; }
  catch(e){ TT.msg = {kind:"err", text: typeof saveErr==="function" ? saveErr(e) : "Couldn't save."}; }
  render();
};

TT.coachTab = function(){
  if (!canPost) return `<div class="panel"><p style="margin:0">Sign in as a coach to record Timed Thursday.</p></div>`;
  if (!TT.d) TT.d = new Date(today).getDay()===4 ? iso(today) : nextThu();
  const S = cur(), R = results(S, false), T = TESTS[TT.test], n = S.order.length;
  const q = TT.q.trim().toLowerCase();
  const hits = q.length>=2 ? ATHLETES.filter(a => (a.level==="HS" || a.level==="JH") && !S.order.includes(a.id) && (a.name.toLowerCase().includes(q) || (a.aka||[]).some(x=>x.toLowerCase().includes(q)))).slice(0,10) : [];
  const att = ((window.HUB_BYKEY||{}).attendance||{})[S.d] || [];
  const attMissing = att.filter(id => { const a = A(id); return a && !S.order.includes(id); });
  // round clock: about 20 s per athlete through the gates; everyone needs ~3 min between their own reps
  const per = n * 20, pause = Math.max(0, 180 - per), pr30 = Math.ceil(pause/30)*30, pTxt = pr30 >= 60 ? (pr30%60 ? `${Math.floor(pr30/60)}:${String(pr30%60).padStart(2,"0")} min` : `${pr30/60} min`) : `${pr30} s`;
  const clock = n ? `<div class="tt-clock">${n} athlete${n===1?"":"s"} · one at a time, same order all 3 rounds. ${pause ? `<b>Pause about ${pTxt} between rounds</b> so everyone gets ~3 min between reps.` : `A round takes about ${Math.round(per/60*2)/2} min, so the order itself gives everyone ~3 min. No extra pause needed.`}</div>` : "";
  const byId = Object.fromEntries(R.rows.map(r=>[r.id, r]));
  const rowHTML = (id, i) => { const a = A(id), r = byId[id] || {reps:[], v:[]}, reps = S.reps[id] || [];
    const need = Math.max(3, reps.length, 3 + reps.filter(isMis).length), nIn = Math.min(need + (reps.filter(x=>x).length >= need && r.v.length < 3 ? 1 : 0), 6);
    return `<tr class="${r.isPR?"tt-prrow":""}"><td class="mono">${i+1}</td><td class="nm"><b>${esc(a.name)}</b>${r.v.length<3 && reps.some(x=>x) ? ` <span class="tt-flag">${3-r.v.length} more valid rep${3-r.v.length===1?"":"s"} (rerun)</span>` : ""}</td>
      ${Array.from({length:nIn}, (_,k) => { const v = reps[k]||"", bad = v && !isFinite(num(v)); return `<td><input class="tt-in ${bad?"bad":""}" inputmode="decimal" aria-label="${esc(a.name)} rep ${k+1}" placeholder="${k<3?"rep "+(k+1):"rerun"}" value="${esc(v)}" oninput="TT.rep('${id}',${k},this.value)" onchange="TT.blur()"></td>`; }).join("")}
      ${Array.from({length:6-nIn}, () => `<td></td>`).join("")}
      <td class="tt-best">${fmtT(r.best)}</td><td class="tt-mph">${isFinite(r.mph)?r.mph.toFixed(1):""}</td>
      <td>${r.isPR ? `<span class="tt-pr">PR</span><span class="tt-drop">−${r.drop.toFixed(2)}</span>` : r.first && isFinite(r.best) ? `<span class="tt-base">Baseline</span>` : isFinite(r.pb) ? `<span class="mono muted">PR ${fmtT(r.pb)}</span>` : ""}</td>
      <td style="white-space:nowrap"><button type="button" class="tt-ord" aria-label="Remove" onclick="TT.drop('${id}')">✕</button></td></tr>`; };
  const sessions = Object.values(data().sessions).sort((x,y)=>y.d.localeCompare(x.d));
  return `<div class="panel"><div class="bar"><h2 style="margin:0">Timed Thursday</h2><span class="muted">Record · Rank · Publish</span></div>
      <div class="tt-ctl" style="margin-top:8px">
        <label>Day<input type="date" value="${esc(S.d)}" onchange="TT.set('d',this.value)"></label>
        <label>Test<select onchange="TT.set('test',this.value)">${Object.entries(TESTS).map(([k,t])=>`<option value="${k}" ${TT.test===k?"selected":""}>${esc(t.long)}${k==="fly10"?" (default)":""}</option>`).join("")}</select></label>
        ${TT.test==="fly10" ? `<label>Run-in (m)<input type="number" min="5" max="40" style="width:80px" value="${esc(TT.runin)}" onchange="TT.set('runin',this.value)"></label>` : ""}
        <label>Surface<select onchange="TT.set('surface',this.value)">${SURF.map(x=>`<option ${TT.surface===x?"selected":""}>${esc(x)}</option>`).join("")}</select></label>
      </div>
      <p class="note" style="margin:8px 0 0">SKLZ Speed Gates Pro. ${TT.test==="fly10" ? `Consistent ${+TT.runin||20}m run-in, measured 10m timed zone, clear runout.` : "40m gate to gate."} One coach runs the line, one records. Type each time in seconds (e.g. <span class="mono">1.18</span>). Gate misread: type <b>x</b>, and a rerun box appears for after their normal recovery. Changing the run-in or surface makes a separate setup; marks are only compared within a setup.</p>
      ${S.pub ? `<p style="margin:8px 0 0"><span class="tt-pr">PUBLISHED</span> <span class="muted">Athletes can see this on the <a href="#timed">Timed Thursday board</a>.</span></p>` : ""}</div>
    <div class="panel"><div class="bar"><h2 style="margin:0">Times</h2><span class="muted">${esc(fmtDay(S.d))} · ${esc(T.long)} · ${esc(setupTxt(S))}</span></div>
      ${attMissing.length ? `<p style="margin:6px 0"><span class="muted">At practice today:</span> ${attMissing.map(id=>`<button type="button" class="btn sm" onclick="TT.add('${id}')">＋ ${esc(A(id).name)}</button>`).join(" ")}</p>` : ""}
      ${n ? `<div class="tbl" style="margin-top:8px"><table class="tt-tbl"><thead><tr><th>#</th><th>Athlete</th><th colspan="6">Reps (s)</th><th>Best</th><th>MPH</th><th>PR</th><th></th></tr></thead><tbody>${S.order.map(rowHTML).join("")}</tbody></table></div>`
        : `<p class="note" style="margin:6px 0">No one added yet. Add athletes below${att.length?"":", or take attendance first and they'll show up here"}.</p>`}
      <div class="tt-ctl" style="margin-top:8px"><label style="flex:1;min-width:200px">Add an athlete<input id="tt-q" type="text" value="${esc(TT.q)}" placeholder="name" oninput="TT.q=this.value;render();const e=document.getElementById('tt-q');e.focus();e.setSelectionRange(e.value.length,e.value.length)"></label></div>
      ${hits.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${hits.map(a=>`<button type="button" class="btn sm" onclick="TT.add('${a.id}')">＋ ${esc(a.name)}</button>`).join("")}</div>` : ""}
      <div class="ed-save"><button type="button" class="btn" onclick="TT.save()" ${n?"":"disabled"}>Save</button>
        <button type="button" class="btn primary" onclick="TT.save(true)" ${R.ranked.length?"":"disabled"}>${S.pub?"Update published board":"Publish rankings"}</button>
        ${S.pub ? `<button type="button" class="btn" onclick="TT.save(false)">Unpublish</button>` : ""}
        <span class="ed-msg ${TT.msg.kind}" role="status">${esc(TT.msg.text)}</span></div></div>
    ${R.ranked.length ? `<div class="panel"><h2 style="margin:0 0 6px">Preview</h2>${boardTable(S, false)}</div>` : ""}
    ${sessions.length ? `<div class="panel"><h2 style="margin:0 0 6px">Saved sessions</h2><p style="margin:0">${sessions.map(x=>`<a href="#coaches" onclick="TT.d='${x.d}';TT.test='${x.test}';TT.draft=null;render();return false">${esc(fmtDay(x.d))} · ${esc(TESTS[x.test].n)}</a>${x.pub?"":` <span class="muted">(draft)</span>`}`).join(" · ")}</p></div>` : ""}`;
};

/* ---------- public board ---------- */
function boardTable(S, pubOnly){
  const R = results(S, pubOnly), T = TESTS[S.test];
  return `<div class="tbl"><table class="tt-tbl"><thead><tr><th></th><th>Athlete</th><th>Best</th>${T.k ? `<th>MPH${S.test==="g40"?" (avg)":""}</th>` : ""}<th>Reps</th><th>Season PR</th><th title="Predicted 100 from today's best rep">≈ 100</th></tr></thead><tbody>
    ${R.ranked.map(r=>`<tr class="${r.isPR?"tt-prrow":""}"><td class="tt-rank">${r.rank}</td><td class="nm">${r.a.guest ? `<b>${esc(r.a.name)}</b> <span class="muted">coach</span>` : `<a href="#a-${r.id}"><b>${esc(r.a.name)}</b></a>`}${r.a.level==="JH"?` <span class="muted">JH</span>`:""}${r.isPR?`<span class="tt-pr">PR</span><span class="tt-drop">−${r.drop.toFixed(2)} s</span>`:r.first?`<span class="tt-base">Baseline</span>`:""}</td>
      <td class="tt-best">${fmtT(r.best)}</td>${T.k ? `<td class="tt-mph">${mphTxt(r.mph)}</td>` : ""}
      <td class="tt-reps">${r.reps.filter(x=>isFinite(num(x))).map(x=>{ const t = num(x); return Math.abs(t-r.best)<1e-9 ? `<span class="b">${fmtT(t)}</span>` : fmtT(t); }).join(" · ")}</td>
      <td class="mono">${fmtT(r.pr)}</td><td class="mono muted">${S.test==="fly10" ? fmtT(predict(r.best)[100].t) : "—"}</td></tr>`).join("")}</tbody></table></div>
    <p class="note" style="margin:6px 0 0">${esc(T.long)} · ${esc(setupTxt(S))}. Ranked by fastest valid rep.${T.k ? ` MPH = ${T.k===22.3694?"22.3694":"89.4776"} ÷ time.` : ""} PRs only count on this same setup.${S.test==="fly10"?" ≈ 100 = the 100 m time today's best rep predicts.":""}${S.note?" "+esc(S.note):""}</p>`;
}
views.timed = function(){
  const all = Object.values(data().sessions).filter(x=>x.pub).sort((x,y)=>y.d.localeCompare(x.d) || (x.test==="fly10"?-1:1));
  const pick = TT.view && all.find(x=>x.d+"|"+x.test===TT.view) || all[0];
  const intro = `<div class="panel"><div class="eyebrow">Sprints · Hurdles · Jumps</div><h2 style="margin:2px 0 6px">Timed Thursday</h2>
    <p class="tt-lead">${esc(COPY)}</p>
    <p class="note" style="margin:8px 0 0">Record. Rank. Publish. Three timed 10m flies through the gates, about 3 minutes between reps, one athlete at a time. A gate misread gets a rerun. Your first Thursday sets your baseline.</p></div>`;
  if (!all.length) return intro + `<div class="panel"><p style="margin:0">No results posted yet. The first Timed Thursday is <b>Thu Dec 10</b>.</p></div>`;
  const R = results(pick, true), prs = R.ranked.filter(r=>r.isPR);
  const top = R.ranked[0];
  return intro + `<div class="panel"><div class="bar"><h2 style="margin:0">${esc(fmtDay(pick.d))} · ${esc(TESTS[pick.test].long)}</h2>
      ${all.length>1 ? `<select aria-label="Pick a Thursday" onchange="TT.view=this.value;render()">${all.map(x=>`<option value="${x.d}|${x.test}" ${x===pick?"selected":""}>${esc(fmtDay(x.d))} · ${esc(TESTS[x.test].n)}</option>`).join("")}</select>` : ""}</div>
    <div class="tt-cards" style="margin:8px 0 10px"><div class="tt-card"><span class="muted">Fastest</span><b>${fmtT(top.best)}</b><span class="muted">${esc(top.a.name)}</span></div>
      ${TESTS[pick.test].k ? `<div class="tt-card"><span class="muted">Top speed</span><b>${mphTxt(top.mph)}</b><span class="muted">mph</span></div>` : ""}
      <div class="tt-card"><span class="muted">${R.ranked.every(r=>r.first)?"Baselines set":"New PRs"}</span><b>${R.ranked.every(r=>r.first)?R.ranked.length:prs.length}</b><span class="muted">of ${R.ranked.length}</span></div></div>
    ${prs.length ? `<p style="margin:0 0 8px">🔥 <b>PRs:</b> ${prs.sort((x,y)=>y.drop-x.drop).map(r=>`${esc(r.a.name)} <span class="tt-drop">−${r.drop.toFixed(2)}</span>`).join(" · ")}</p>` : ""}
    ${boardTable(pick, true)}</div>`;
};
// Average MPH of a day's three valid reps (the first three, if a rerun made more)
const avgMph = (test, reps) => { const v = valid(reps).slice(0,3); return v.length ? v.reduce((a,t)=>a + mph(test,t), 0) / v.length : NaN; };
// One dot per Thursday (average MPH), joined over the season. Tap/hover a dot for the details.
function mphChart(test, pts, uid){
  if (!pts.length) return "";
  const W = 560, H = 190, L = 40, Rr = 14, T = 16, B = 26;
  const t0 = new Date(pts[0].d).getTime(), t1 = new Date(pts[pts.length-1].d).getTime(), span = Math.max(t1 - t0, 7*864e5);
  const ys = pts.map(p=>p.avg), lo0 = Math.min(...ys), hi0 = Math.max(...ys), pad = Math.max(0.3, (hi0-lo0)*0.25);
  const lo = Math.floor((lo0-pad)*2)/2, hi = Math.ceil((hi0+pad)*2)/2;
  const x = d => pts.length===1 ? L + (W-L-Rr)/2 : L + (new Date(d).getTime()-t0)/span*(W-L-Rr), y = v => T + (hi - v)/(hi-lo)*(H-T-B);
  const step = (hi-lo) <= 1.5 ? 0.5 : (hi-lo) <= 3 ? 1 : 2, ticks = []; for (let v = Math.ceil(lo/step)*step; v <= hi+1e-9; v += step) ticks.push(+v.toFixed(2));
  const md = d => { const [yy,mm,dd] = d.split("-").map(Number); return new Date(yy,mm-1,dd).toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
  const xt = pts.length <= 6 ? pts : [pts[0], pts[Math.floor(pts.length/2)], pts[pts.length-1]];
  const cap = p => `${md(p.d)}: ${p.avg.toFixed(1)} mph average of ${p.n} rep${p.n===1?"":"s"} · best rep ${fmtT(p.best)} s (${mph(test,p.best).toFixed(1)} mph)`;
  const last = pts[pts.length-1], first = pts[0];
  return `<svg class="tt-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Average 10m fly speed by Thursday, ${pts.map(p=>md(p.d)+" "+p.avg.toFixed(1)+" mph").join(", ")}">
      ${ticks.map(v=>`<line class="grid" x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L-6}" y="${y(v)+4}" text-anchor="end">${v.toFixed(1)}</text>`).join("")}
      ${xt.map(p=>`<text class="ax" x="${x(p.d)}" y="${H-6}" text-anchor="middle">${md(p.d)}</text>`).join("")}
      ${pts.length>1 ? `<polyline class="ln" points="${pts.map(p=>x(p.d)+","+y(p.avg)).join(" ")}"/>` : ""}
      ${pts.map((p,i)=>`<g><title>${esc(cap(p))}</title><circle class="hit" cx="${x(p.d)}" cy="${y(p.avg)}" r="14" onclick="document.getElementById('${uid}').textContent=${esc(JSON.stringify(cap(p)))}"/><circle class="dot" cx="${x(p.d)}" cy="${y(p.avg)}" r="5"/></g>`).join("")}
      <text class="lbl" x="${x(last.d)}" y="${y(last.avg)-10}" text-anchor="${pts.length>1?"end":"middle"}">${last.avg.toFixed(1)}</text>
      ${pts.length>1 ? `<text class="lbl" x="${x(first.d)}" y="${y(first.avg)-10}" text-anchor="start">${first.avg.toFixed(1)}</text>` : ""}
    </svg><p class="tt-cap" id="${uid}">Each dot = the average of that Thursday's 3 reps, in mph. Tap a dot for details.</p>`;
}

/* ---------- race predictions from the 10m fly ---------- */
// 100 ≈ 10 × fly + offset (start/acceleration cost + late fade). 200 = 100 × r2, 400 = 200 × r4.
// Defaults are general HS rules of thumb; each one switches to a fit from OUR kids once we have enough pairs.
const PDEF = {b:1.30, bBand:0.30, r2:2.10, r2Band:0.05, r4:2.32, r4Band:0.075};
const prSec = (a, k) => { const v = a.prs && a.prs[k]; if (!v) return NaN; const s = String(v).trim(), hand = /h$/i.test(s); const t = num(s.replace(/[hc]$/i,"")); return isFinite(t) ? t + (hand ? 0.24 : 0) : NaN; };
const median = v => { const s = [...v].sort((x,y)=>x-y), m = s.length>>1; return s.length%2 ? s[m] : (s[m-1]+s[m])/2; };
const spread = (v, m) => 1.4826 * median(v.map(x=>Math.abs(x-m)));
function flyBest(id){ const v = Object.values(data().sessions).filter(x=>x.test==="fly10").flatMap(x=>valid((x.reps||{})[id])); return v.length ? Math.min(...v) : NaN; }
let CAL = null, CAL_SRC = null;
function calib(){
  const bk = window.HUB_BYKEY || null, src = bk && bk.timedthu;
  if (CAL && CAL_SRC === src) return CAL; CAL_SRC = src;
  const hs = ATHLETES.filter(a => a.level==="HS");
  // 100 offset: kids with a fly AND a 100 PR (need 5+)
  const off = hs.map(a => { const f = flyBest(a.id), t = prSec(a,"100"); return isFinite(f) && isFinite(t) && t < 20 ? t - 10*f : NaN; }).filter(x => isFinite(x) && x > 0.3 && x < 3);
  // 200/100 and 400/200 ratios from our own PRs (need 6+)
  const r2 = hs.map(a => prSec(a,"200")/prSec(a,"100")).filter(x => isFinite(x) && x > 1.9 && x < 2.4);
  const r4 = hs.map(a => prSec(a,"400")/prSec(a,"200")).filter(x => isFinite(x) && x > 2.05 && x < 2.7);
  const fit = (v, n, d, db, lo) => { if (v.length < n) return {m:d, band:db, n:v.length, ours:false}; const m = median(v); return {m, band:Math.max(lo, Math.min(db*1.2, spread(v,m))), n:v.length, ours:true}; };
  CAL = {b:fit(off, 5, PDEF.b, PDEF.bBand, 0.15), r2:fit(r2, 6, PDEF.r2, PDEF.r2Band, 0.025), r4:fit(r4, 6, PDEF.r4, PDEF.r4Band, 0.04)};
  return CAL;
}
// {100:{t,lo,hi}, 200:{...}, 400:{...}} from a fly time
function predict(fly){
  if (!isFinite(fly)) return null; const C = calib();
  const t100 = 10*fly + C.b.m, t200 = t100*C.r2.m, t400 = t200*C.r4.m;
  // ranges: combine the uncertainty of each step (not worst-case stacked)
  const e1 = C.b.band/t100, e2 = Math.hypot(e1, C.r2.band/C.r2.m), e4 = Math.hypot(e2, C.r4.band/C.r4.m);
  const R = (t, e) => ({t, lo:t*(1-e), hi:t*(1+e)});
  return {100:R(t100, e1), 200:R(t200, e2), 400:R(t400, e4)};
}
const predFor = a => { const f = flyBest(a.id); return isFinite(f) ? {fly:f, p:predict(f)} : null; };
// Kind, short coaching read: PR vs what the fly says
function readGap(d, pr, P){
  if (!isFinite(pr)) return {k:"none", t:"No race mark yet. This is what your speed says you can run."};
  const gap = pr - P.t, band = (P.hi - P.lo)/2;
  if (pr > P.hi) return {k:"work", t: d===100 ? `Your speed is ahead of your race. Sharper starts and acceleration should close the ${gap.toFixed(1)} s gap.`
    : `Your speed is ahead of your race by ${gap.toFixed(1)} s. Speed endurance (holding it when tired) is your next step.`};
  if (pr < P.lo) return {k:"ahead", t:`You race faster than your fly shows. Keep chasing the fly; more top speed lifts everything.`};
  return {k:"on", t:`Right where your speed says. More top speed is what moves this.`};
}
function predHTML(a){
  const F = predFor(a); if (!F) return "";
  const C = calib(), rows = [100,200,400].map(d => { const P = F.p[d], pr = prSec(a, String(d)), R = readGap(d, pr, P);
    return `<tr><td><b>${d}</b></td><td class="mono">${fmtT(P.lo)}–${fmtT(P.hi)}</td><td class="mono">${isFinite(pr)?fmtT(pr):"—"}</td><td class="tt-read ${R.k}">${esc(R.t)}</td></tr>`; }).join("");
  const ours = C.b.ours || C.r2.ours || C.r4.ours;
  return `<p style="margin:12px 0 4px"><b>What your top speed predicts</b> <span class="muted">· from your best fly, ${fmtT(F.fly)} s</span></p>
    <div class="tbl"><table class="tt-pred"><thead><tr><th>Race</th><th>Predicted</th><th>Your PR</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="note" style="margin:4px 0 0">${ours ? "Fitted to Benton Central athletes" : "General high school estimate; it switches to a fit from our own athletes as more Thursdays come in"}. The 400 assumes your endurance matches your speed, so treat it as a ceiling. PRs are from last spring.</p>`;
}
// Athlete page card
window.ttAthleteHTML = function(a){
  const D = data(), mine = Object.values(D.sessions).filter(x => x.pub && valid((x.reps||{})[a.id]).length).sort((x,y)=>x.d.localeCompare(y.d));
  if (!mine.length) return "";
  const groups = {}; mine.forEach(x => (groups[setupKey(x)] ||= []).push(x));
  return `<section class="panel"><div class="bar"><div><div class="eyebrow">Timed Thursday</div><h2>Speed tests</h2></div><a href="#timed">Board →</a></div>
    ${Object.values(groups).map((L, gi) => { const S0 = L[L.length-1];
      const pts = L.map(x=>{ const v = valid(x.reps[a.id]); return {d:x.d, best:Math.min(...v), avg:avgMph(x.test, x.reps[a.id]), n:Math.min(3, v.length)}; });
      const pr = Math.min(...pts.map(p=>p.best)), gain = pts[pts.length-1].avg - pts[0].avg;
      if (!TESTS[S0.test].k) { const tp = pts.map(p => ({d:p.d, v:p.best, cap:`${p.d}: best ${fmtT(p.best)} s`})), ch = tp[tp.length-1].v - tp[0].v;
        return `<p style="margin:6px 0 4px"><b>${esc(TESTS[S0.test].long)}</b> <span class="muted">· times only</span></p>
        <div class="tt-cards"><div class="tt-card"><span class="muted">PR (best rep)</span><b>${fmtT(pr)}</b><span class="muted">seconds</span></div>
          <div class="tt-card"><span class="muted">Latest best</span><b>${fmtT(tp[tp.length-1].v)}</b><span class="muted">seconds</span></div>
          <div class="tt-card"><span class="muted">Since first try</span><b>${tp.length>1 ? (ch<=0?"−":"+")+Math.abs(ch).toFixed(2) : "—"}</b><span class="muted">${tp.length>1 ? "seconds" : "baseline set"}</span></div></div>
        ${window.HubLine ? HubLine(tp, {uid:"ttp-"+a.id+"-"+gi, fmt:v=>v.toFixed(2), low:true, note:"Each dot = your best rep that day, in seconds. Lower is faster."}) : ""}`; }
      return `<p style="margin:6px 0 4px"><b>${esc(TESTS[S0.test].long)}</b> <span class="muted">· ${esc(setupTxt(S0))}</span></p>
        <div class="tt-cards"><div class="tt-card"><span class="muted">PR (best rep)</span><b>${fmtT(pr)}</b><span class="muted">${mph(S0.test,pr).toFixed(1)} mph</span></div>
          <div class="tt-card"><span class="muted">Latest average</span><b>${pts[pts.length-1].avg.toFixed(1)}</b><span class="muted">mph</span></div>
          <div class="tt-card"><span class="muted">Since baseline</span><b>${pts.length>1 ? (gain>=0?"+":"−")+Math.abs(gain).toFixed(1) : "—"}</b><span class="muted">${pts.length>1 ? "mph average" : "baseline set"}</span></div></div>
        ${mphChart(S0.test, pts, "ttc-"+a.id+"-"+gi)}`; }).join("")}${predHTML(a)}</section>`;
};
// Generic one-line chart: pts = [{d:"YYYY-MM-DD", v:number, cap:string}], opts = {uid, fmt, low (lower is better), note}
window.HubLine = function(pts, o){
  if (!pts || !pts.length) return ""; o = o || {}; const fmt = o.fmt || (v => String(v));
  const W = 560, H = 190, L = 44, Rr = 14, T = 16, B = 26;
  const t0 = new Date(pts[0].d).getTime(), t1 = new Date(pts[pts.length-1].d).getTime(), span = Math.max(t1 - t0, 7*864e5);
  const ys = pts.map(p=>p.v), lo0 = Math.min(...ys), hi0 = Math.max(...ys), pad = Math.max(Math.abs(hi0)*0.08, (hi0-lo0)*0.25, 0.1);
  const lo = lo0 - pad, hi = hi0 + pad;
  const x = d => pts.length===1 ? L + (W-L-Rr)/2 : L + (new Date(d).getTime()-t0)/span*(W-L-Rr), y = v => T + (hi - v)/(hi-lo)*(H-T-B);
  const ticks = [lo + (hi-lo)*0.1, (lo+hi)/2, hi - (hi-lo)*0.1];
  const md = d => { const [yy,mm,dd] = d.split("-").map(Number); return new Date(yy,mm-1,dd).toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
  const xt = pts.length <= 6 ? pts : [pts[0], pts[Math.floor(pts.length/2)], pts[pts.length-1]];
  const last = pts[pts.length-1], first = pts[0], uid = o.uid || ("hl-" + Math.random().toString(36).slice(2));
  return `<svg class="tt-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(pts.map(p=>md(p.d)+" "+fmt(p.v)).join(", "))}">
      ${ticks.map(v=>`<line class="grid" x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L-6}" y="${y(v)+4}" text-anchor="end">${esc(fmt(v))}</text>`).join("")}
      ${xt.map(p=>`<text class="ax" x="${x(p.d)}" y="${H-6}" text-anchor="middle">${md(p.d)}</text>`).join("")}
      ${pts.length>1 ? `<polyline class="ln" points="${pts.map(p=>x(p.d)+","+y(p.v)).join(" ")}"/>` : ""}
      ${pts.map(p=>`<g><title>${esc(p.cap||"")}</title><circle class="hit" cx="${x(p.d)}" cy="${y(p.v)}" r="14" onclick="document.getElementById('${uid}').textContent=${esc(JSON.stringify(p.cap||""))}"/><circle class="dot" cx="${x(p.d)}" cy="${y(p.v)}" r="5"/></g>`).join("")}
      <text class="lbl" x="${x(last.d)}" y="${y(last.v)-10}" text-anchor="${pts.length>1?"end":"middle"}">${esc(fmt(last.v))}</text>
      ${pts.length>1 ? `<text class="lbl" x="${x(first.d)}" y="${y(first.v)-10}" text-anchor="start">${esc(fmt(first.v))}</text>` : ""}
    </svg><p class="tt-cap" id="${uid}">${esc(o.note || "Tap a dot for details.")}</p>`;
};
// Plan page panel (sprints philosophy)
window.ttPlanHTML = function(){
  return `<div class="panel"><h2>Timed Thursday · Record, Rank, Publish</h2>
    <p style="margin:0 0 8px"><b>Athletes:</b> “${esc(COPY)}”</p>
    <div class="tbl"><table><tbody>
      <tr><td><b>When</b></td><td>Every in-person Thursday (we meet Tue/Thu), starting Thu Dec 10. The first Thursday sets each athlete's baseline. The flies are Thursday's main sprint work; then the team lift for hurdlers/jumpers (pure sprinters lift Tuesday). Event technique is always Tuesday.</td></tr>
      <tr><td><b>Flow</b></td><td>Standard sprinter warm-up (ends with 4 strides) → 3 timed 10m flies each → team lift (hurdlers/jumpers + anyone who didn't lift Tuesday) → cool-down.</td></tr>
      <tr><td><b>Setup</b></td><td>SKLZ Speed Gates Pro. A consistent 20m run-in where space allows, a measured 10m timed zone, and a clear runout. One coach runs the line, another records when staffing allows.</td></tr>
      <tr><td><b>Reps</b></td><td>Three valid timed reps each. With 5–10 athletes, run three rounds in the same order, one at a time. About 3 min between each athlete's reps; with a smaller group, pause between rounds so everyone still gets that recovery. A gate misread gets a rerun after normal recovery.</td></tr>
      <tr><td><b>Record</b></td><td>All three valid times, the day's fastest rep, and the season PR. MPH = 22.3694 ÷ time (10m fly).</td></tr>
      <tr><td><b>Rank</b></td><td>By the fastest valid rep that day. Marks are only compared on the same setup (run-in and surface).</td></tr>
      <tr><td><b>Publish</b></td><td>Rankings go on the <a href="#timed">Timed Thursday board</a> after practice, with PRs highlighted and how much time each new PR dropped.</td></tr>
      <tr><td><b>Predictions</b></td><td>Each athlete page turns the best fly into predicted 100/200/400 ranges and compares them to race PRs. Racing slower than the prediction in the 100 points to starts/acceleration; in the 200/400, to speed endurance. It starts from general high school rules and refits to our own athletes once 5+ kids have both a fly and a 100 PR. The Relay Lab uses fly speed for kids with no race marks yet.</td></tr>
      <tr><td><b>40m test</b></td><td>Once we have the space, an occasional 40m gate-to-gate test can replace the flies. It has its own results and PRs. Default is always three 10m flies.</td></tr>
    </tbody></table></div></div>`;
};

/* ---------- Hub home: fastest Bison (top speed in mph) ---------- */
// Each athlete's best top-speed mark from published Timed Thursday 10m flies and coach Speed Tests (flying 20m).
// One leader per group: HS boys, HS girls, JH boys, JH girls.
const F20K = 44.7388;   // mph = 20 m ÷ time × 2.23694
function topSpeeds(){
  const best = {};
  const add = (id, v, src, d) => { if (!isFinite(v) || v <= 0 || v > 30 || !A(id)) return; if (!best[id] || v > best[id].mph) best[id] = {mph:v, src, d}; };
  Object.values(data().sessions).filter(x => x.pub && x.test==="fly10").forEach(x =>
    Object.entries(x.reps||{}).forEach(([id, r]) => { const v = valid(r); if (v.length) add(id, mph("fly10", Math.min(...v)), "10m fly", x.d); }));
  const spt = (typeof SPT !== "undefined" && SPT) || {};
  Object.entries(spt).forEach(([id, L]) => (L||[]).forEach(r => { const t = num(r.f20); if (isFinite(t)) add(id, F20K / t, "Flying 20m", r.d); }));
  return best;
}
window.ttFastestHTML = function(){
  const best = topSpeeds();
  const G = [["HS","B","High School Boys"],["HS","G","High School Girls"],["JH","B","Junior High Boys"],["JH","G","Junior High Girls"]];
  const md = d => { const [y,m,dd] = d.split("-").map(Number); return new Date(y,m-1,dd).toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
  const card = ([lv, g, label]) => {
    const top = Object.entries(best).map(([id, b]) => ({a:A(id), ...b})).filter(r => r.a.level===lv && r.a.g===g).sort((x,y)=>y.mph-x.mph)[0];
    if (!top) return `<div class="fb-card empty"><div class="fb-lbl">${label}</div><div class="fb-mph">--<span>mph</span></div>
      <div class="fb-nm muted">${lv==="HS" ? "First Timed Thursday Dec 10" : "Not tested yet"}</div></div>`;
    return `<a class="fb-card" href="#a-${esc(top.a.id)}"><div class="fb-lbl">${label}</div><div class="fb-mph">${top.mph.toFixed(1)}<span>mph</span></div>
      <div class="fb-nm">${esc(top.a.name)}</div><div class="fb-src">${esc(top.src)} · ${esc(md(top.d))}</div></a>`;
  };
  return `<section class="fb"><div class="bar"><div><div class="eyebrow">Top speed</div><h2>Fastest Bison</h2></div><a class="anet" href="#timed"><b>Timed Thursday</b> →</a></div>
    <div class="fb-grid">${G.map(card).join("")}</div>
    <p class="note" style="margin:6px 0 0">Fastest top speed measured on timing gates this season (10m fly or flying 20m).</p></section>`;
};
{ const s = document.createElement("style"); s.textContent = `
.fb{display:grid;gap:10px}
.fb-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
@media (max-width:760px){.fb-grid{grid-template-columns:repeat(2,1fr)}}
.fb-card{display:block;background:var(--accent);color:var(--accent-ink);border-radius:10px;padding:12px 14px;text-decoration:none;border-bottom:4px solid var(--gold)}
.fb-card.empty{background:var(--surface);color:var(--fg);border:1px solid var(--line);border-bottom:4px solid var(--line)}
.fb-lbl{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.fb-mph{font:800 38px/1.05 var(--mono);margin:6px 0 4px;color:var(--gold)}
.fb-card.empty .fb-mph{color:var(--muted)}
.fb-mph span{font-size:14px;font-weight:700;margin-left:4px;opacity:.9}
.fb-nm{font-weight:700;font-size:15px}
.fb-src{font-size:12px;opacity:.8;margin-top:2px}
:root[data-theme="dark"] .fb-card:not(.empty){background:#0d3b2a;color:#fff}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .fb-card:not(.empty){background:#0d3b2a;color:#fff}}
`; document.head.appendChild(s); }

/* ---------- register the page ---------- */
if (typeof SECTIONS!=="undefined" && !SECTIONS.some(s=>s.id==="timed")) { const i = SECTIONS.findIndex(s=>s.id==="records"); SECTIONS.splice(i<0 ? SECTIONS.length : i, 0, {id:"timed", g:"results", name:"Timed Thursday", blurb:"Weekly 10m fly rankings and PRs for sprints, hurdles and jumps"}); }
window.TimedThu = {results, data, num, mph, setupKey, TESTS, COPY, predict, predFor, flyBest, calib};
if (typeof render === "function") render();
})();
