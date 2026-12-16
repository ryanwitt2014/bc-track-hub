/* BC Track Hub · Attendance (coach only)
   Tap kids present at practice; see each kid's attendance over the winter/season.
   Hub key "attendance": {"YYYY-MM-DD": [athleteIds]}. A date counts as a session for a level when anyone at that level is marked.
   Loaded after index.html's main script and uses its globals (ATHLETES, WINTER, esc, render, canPost, saveKey, saveErr, iso, today). */
(function(){
"use strict";
const css = `
.at-chips{display:flex;flex-wrap:wrap;gap:6px}
.at-chip{font:14px var(--body);border:1px solid var(--line);background:var(--chip);color:var(--fg);border-radius:999px;padding:6px 12px;cursor:pointer;min-height:36px}
.at-chip.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:700}
.at-chip.on::before{content:"✓ "}
.at-chip .m{font-size:11px;opacity:.7;margin-left:4px}
.at-h{margin:14px 0 6px;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
.at-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
.at-bar label{display:grid;gap:2px;font-size:12px;color:var(--muted)}
.at-bar input{font:15px var(--body);padding:7px 10px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--fg)}
.at-pct{font-family:var(--mono)}
.at-low{color:#b4472b;font-weight:700}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const AT = window.AT = {d:null, lv:"HS", q:"", draft:null, msg:{kind:"",text:""}};
let SRC = null, DATA = {};
// Attendance Coach Witt sends in chat (clipboard / text). Merged in (never removes anyone) and saved to the database
// the first time a coach opens the Hub, so it shows everywhere (sheets, research, attendance %).
const ATT_ADD = {
  "2026-12-01": ["hs-harlo-holder","hs-elijah-justice","hs-donald-adams","hs-gavin-ellis","hs-chris-ingram","hs-gideon-fisher","hs-dietrich-payne",
    "hs-adler-payne","hs-landon-dennis","hs-matthew-mckinnis","hs-parker-vanallen"],
  "2026-12-03": ["hs-case-bramer","hs-landon-dennis","hs-chris-ingram","hs-gabe-holt","hs-gabe-ingram","hs-dietrich-payne","hs-matthew-mckinnis",
    "hs-lillian-weigle","hs-adler-payne","hs-ella-stacy","hs-morgan-chapman","hs-laila-stewart","hs-maya-morales","hs-harlo-holder",
    "hs-sam-fleming","hs-otoniel-padilla-aquino","hs-bentley-daunhauer-moore","hs-donald-adams","hs-gavin-ellis"],
  "2026-12-08": ["hs-maya-morales","hs-ella-stacy","hs-case-bramer","jh-claire-bauer","jh-eva-morales","jh-tynlee-becker","hs-dietrich-payne","hs-gabe-holt",
    "hs-elijah-justice","jh-wesley-weigle","jh-wyatt-kelp","jh-jorge-marcial","hs-lillian-weigle","jh-celie-bush","jh-mia-zimmerman","hs-landon-dennis",
    "hs-chris-ingram","hs-adler-payne","hs-gavin-ellis","jh-kaci-howard","hs-donald-adams","hs-amari-miller"],
  "2026-12-10": ["hs-donald-adams","jh-mia-zimmerman","jh-destiny-barrera","jh-logan-pyke","jh-kaci-howard","jh-jorge-marcial","hs-landon-dennis",
    "hs-gabe-holt","jh-wyatt-kelp","hs-chris-ingram","hs-gabe-ingram","jh-carter-norris","hs-lillian-weigle","jh-celie-bush","jh-jordan-hands",
    "jh-claire-bauer","hs-dietrich-payne","hs-elijah-justice","hs-gavin-ellis","hs-ella-stacy","hs-morgan-chapman","hs-maya-morales",
    "hs-amari-miller","hs-harlo-holder","hs-laila-stewart","hs-matthew-mckinnis","jh-eli-connor"],
  "2026-12-15": ["hs-case-bramer","jh-wyatt-kelp","hs-elijah-justice","jh-claire-bauer","jh-eva-morales","jh-tynlee-becker","hs-ella-stacy",
    "hs-harlo-holder","hs-lillian-weigle","hs-gideon-fisher","hs-adler-payne","hs-matthew-mckinnis","hs-donald-adams","hs-dietrich-payne","hs-gavin-ellis"],
};
// Notes on a day (shown with that day's attendance), e.g. why turnout was low
const DAY_NOTES = {"2026-12-15": "Finals week: many kids studying."};
function mergeAdd(v){
  const out = (v && typeof v === "object") ? JSON.parse(JSON.stringify(v)) : {}; let changed = false;
  Object.entries(ATT_ADD).forEach(([d, ids]) => { const s = new Set(out[d] || []); ids.forEach(id => { if (!s.has(id)) { s.add(id); changed = true; } }); out[d] = [...s].sort(); });
  return {out, changed};
}
let ADD_SAVED = false, ADD_PEND = false;
// As soon as the Hub data loads: put the added days in memory for every page (sheets, research), and save once if a coach is signed in
let ADD_TRIES = 0; const addTimer = setInterval(() => { const bk = window.HUB_BYKEY; if (++ADD_TRIES > 600) clearInterval(addTimer); if (!bk) return;
  const m = mergeAdd(bk.attendance); if (m.changed) { bk.attendance = m.out; ADD_PEND = true; }
  if (typeof canPost !== "undefined" && canPost) { clearInterval(addTimer); if (ADD_PEND && !ADD_SAVED) { ADD_SAVED = true; saveKey("attendance", bk.attendance).catch(e => { ADD_SAVED = false; console.warn("attendance add", e); }); } }
  else if (ADD_TRIES > 30) clearInterval(addTimer); }, 1000);
const data = () => { const bk = window.HUB_BYKEY || null, v = bk && bk.attendance;
  if (v !== SRC) { SRC = v; const m = mergeAdd(v); DATA = m.out;
    if (m.changed && bk && !ADD_SAVED && typeof canPost !== "undefined" && canPost) { ADD_SAVED = true;   // write it once so it's in the database for good
      saveKey("attendance", DATA).then(() => { bk.attendance = DATA; SRC = DATA; }, e => { ADD_SAVED = false; console.warn("attendance add", e); }); } }
  return DATA; };
const A = id => ATHLETES.find(a=>a.id===id);
const todayIso = () => iso(today);
const day = () => AT.d || todayIso();
const present = () => AT.draft ? AT.draft : new Set(data()[day()]||[]);
const lvOk = a => a && (AT.lv==="All" || a.level===AT.lv);
const W = () => (typeof WINTER!=="undefined" && WINTER) ? WINTER : {ids:[], maybe:{}, follow:{}};
const fmtDay = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d).toLocaleDateString("en-US", {weekday:"short", month:"short", day:"numeric"}); };

AT.setDay = v => { if (AT.draft && !confirmLeave()) return; AT.d = v || null; AT.draft = null; AT.msg = {kind:"",text:""}; render(); };
const confirmLeave = () => { AT.msg = {kind:"err", text:"Save or discard this day's changes first."}; render(); return false; };
AT.toggle = id => { const s = new Set(present()); s.has(id) ? s.delete(id) : s.add(id); AT.draft = s; AT.msg = {kind:"",text:""}; render(); };
AT.discard = () => { AT.draft = null; AT.msg = {kind:"",text:""}; render(); };
AT.save = async () => {
  if (!AT.draft) return;
  const next = JSON.parse(JSON.stringify(data())), ids = [...AT.draft].filter(id=>A(id)).sort();
  if (ids.length) next[day()] = ids; else delete next[day()];
  AT.msg = {kind:"", text:"Saving…"}; render();
  try { await saveKey("attendance", next); DATA = next; if (window.HUB_BYKEY) { window.HUB_BYKEY.attendance = next; SRC = next; } AT.draft = null;
    AT.msg = {kind:"ok", text:`Saved ${ids.length} present for ${fmtDay(day())}.`}; }
  catch(e){ AT.msg = {kind:"err", text: typeof saveErr==="function" ? saveErr(e) : "Couldn't save."}; }
  render();
};

// Season summary for a level since the first session
function summary(lv){
  const D = data(), days = Object.keys(D).sort().filter(d => D[d].some(id => { const a = A(id); return a && (lv==="All" || a.level===lv); }));
  const seen = {}; days.forEach(d => D[d].forEach(id => { (seen[id] ||= []).push(d); }));
  return {days, seen};
}

function chip(a, on, note){ return `<button type="button" class="at-chip ${on?"on":""}" aria-pressed="${on}" onclick="AT.toggle('${a.id}')" ${note?`title="${esc(note)}"`:""}>${esc(a.name)}${AT.lv==="All"?`<span class="m">${a.level}</span>`:""}</button>`; }

AT.data = () => data();   // {date: [ids]} incl. chat-added days (Development page uses it)
AT.coachTab = function(){
  if (!canPost) return `<div class="panel"><p style="margin:0">Sign in as a coach to take attendance.</p></div>`;
  const P = present(), w = W(), sorted = arr => arr.filter(lvOk).sort((x,y)=>x.name.localeCompare(y.name));
  const signed = sorted(w.ids.map(A).filter(Boolean)), maybe = sorted(Object.keys(w.maybe||{}).map(A).filter(Boolean));
  const listed = new Set([...signed, ...maybe].map(a=>a.id));
  const extra = sorted([...P].map(A).filter(a=>a && !listed.has(a.id)));
  const q = AT.q.trim().toLowerCase();
  const hits = q.length >= 2 ? ATHLETES.filter(a => lvOk(a) && !listed.has(a.id) && !P.has(a.id) && (a.name.toLowerCase().includes(q) || (a.aka||[]).some(x=>x.toLowerCase().includes(q)))).slice(0, 12) : [];
  const nP = [...P].filter(id=>lvOk(A(id))).length;
  const S = summary(AT.lv), n = S.days.length;
  // everyone who signed up or has come at least once
  const rowsIds = [...new Set([...signed.map(a=>a.id), ...Object.keys(S.seen).filter(id=>lvOk(A(id)))])];
  const rows = rowsIds.map(id => ({a:A(id), c:(S.seen[id]||[]).length, last:(S.seen[id]||[]).slice(-1)[0]||"", su: w.ids.includes(id)})).filter(r=>r.a)
    .sort((x,y)=>y.c-x.c || x.a.name.localeCompare(y.a.name));
  const never = rows.filter(r=>r.su && !r.c);
  const prev = S.days.filter(d=>d!==day()).slice(-1)[0];
  return `<div class="panel"><div class="bar"><h2 style="margin:0">Attendance</h2><span class="muted"><b>${nP}</b> present${AT.draft?" · not saved yet":""}</span></div>
      <div class="at-bar" style="margin-top:8px">
        <label>Day<input type="date" value="${esc(day())}" onchange="AT.setDay(this.value)"></label>
        <div>${segBtns(AT.lv, [["HS","High school"],["JH","Junior high"],["All","All"]], "(v=>{AT.lv=v;render()})")}</div>
        ${day()!==todayIso() ? `<button type="button" class="btn sm" onclick="AT.setDay('')">Today</button>` : ""}
      </div>
      <p class="note" style="margin:8px 0 0">${esc(fmtDay(day()))}.${DAY_NOTES[day()]?` <b>${esc(DAY_NOTES[day()])}</b>`:""} Tap a name to mark them here (tap again to undo), then <b>Save</b>.</p>
      <div class="at-h">Signed up for winter (${signed.length})</div><div class="at-chips">${signed.map(a=>chip(a, P.has(a.id))).join("") || `<span class="muted">No one at this level yet.</span>`}</div>
      ${maybe.length ? `<div class="at-h">Maybe (${maybe.length})</div><div class="at-chips">${maybe.map(a=>chip(a, P.has(a.id), w.maybe[a.id])).join("")}</div>` : ""}
      ${extra.length ? `<div class="at-h">Also here (not signed up)</div><div class="at-chips">${extra.map(a=>chip(a, true)).join("")}</div>` : ""}
      <div class="at-h">Someone else?</div>
      <div class="at-bar"><label style="flex:1;min-width:200px">Find on the roster<input id="at-q" type="text" value="${esc(AT.q)}" placeholder="name" oninput="AT.q=this.value;render();const e=document.getElementById('at-q');e.focus();e.setSelectionRange(e.value.length,e.value.length)"></label></div>
      ${hits.length ? `<div class="at-chips" style="margin-top:6px">${hits.map(a=>chip(a, false)).join("")}</div>` : ""}
      <div class="ed-save"><button type="button" class="btn primary" onclick="AT.save()" ${AT.draft?"":"disabled"}>Save</button>${AT.draft?`<button type="button" class="btn" onclick="AT.discard()">Discard</button>`:""}<span class="ed-msg ${AT.msg.kind}" role="status">${esc(AT.msg.text)}</span></div></div>
    <div class="panel"><div class="bar"><h2 style="margin:0">Season so far</h2><span class="muted">${n} session${n===1?"":"s"}${n?` · since ${esc(fmtDay(S.days[0]))}`:""}</span></div>
      ${!n ? `<p class="note" style="margin:6px 0 0">Nothing saved yet at this level.</p>` : `
      ${never.length ? `<p style="margin:8px 0"><b>Signed up but haven't come yet (${never.length}):</b> ${never.map(r=>esc(r.a.name)).join(", ")}</p>` : ""}
      <div class="tbl"><table><thead><tr><th>Athlete</th><th>Came</th><th>Last here</th></tr></thead><tbody>
        ${rows.filter(r=>r.c).map(r=>`<tr><td><a href="#a-${r.a.id}">${esc(r.a.name)}</a>${r.su?"":` <span class="muted">(not signed up)</span>`}${AT.lv==="All"?` <span class="muted">${r.a.level}</span>`:""}</td>
          <td class="at-pct ${n>=4 && r.c/n<0.5?"at-low":""}">${r.c} of ${n}</td><td>${esc(fmtDay(r.last))}</td></tr>`).join("")}</tbody></table></div>
      ${prev ? `<p class="note" style="margin:6px 0 0">Saved days: ${S.days.map(d=>`<a href="#coaches" onclick="AT.setDay('${d}');return false">${esc(fmtDay(d))}</a> (${data()[d].filter(id=>lvOk(A(id))).length}${DAY_NOTES[d]?`, ${esc(DAY_NOTES[d].split(":")[0].toLowerCase())}`:""})`).join(" · ")}</p>` : ""}`}</div>`;
};
if (typeof render === "function") render();
})();
