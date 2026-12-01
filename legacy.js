/* BC Track Hub · The Bison Legacy Program (mentorship): HS mentor → 1+ JH mentees + 1+ elementary mentees.
   Coaches → Bison Legacy: mentor interest (from the paper/Google form), pairings, elementary athletes, shared goals, Legacy moments.
   Athlete pages + the Hub home card show a mentor their mentees' progress (PRs, goals, recent work, next meet) and a mentee their mentor.
   Hub keys: "legacy" (public: pairs, elementary roster, shared goals, moments) and "legacy_private" (coach-only: form answers, status, coach notes;
   run supabase/legacy_private.sql once so only coaches can read it). */
(function(){
"use strict";
const css = `
.lg-card{border:1px solid var(--line);border-radius:8px;padding:10px 12px;display:grid;gap:6px}
.lg-card h3{margin:0;font-size:17px;display:flex;flex-wrap:wrap;gap:6px;align-items:baseline}
.lg-chips{display:flex;flex-wrap:wrap;gap:6px}
.lg-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:3px 4px 3px 10px;font-size:13.5px;background:var(--chip)}
.lg-chip.el{border-style:dashed}.lg-chip button{border:0;background:transparent;color:var(--muted);cursor:pointer;font-size:15px;line-height:1;padding:0 6px}
.lg-tag{display:inline-block;font:700 11px var(--body);letter-spacing:.04em;border-radius:3px;padding:1px 6px;background:var(--chip);white-space:nowrap}
.lg-tag.yes{background:var(--accent);color:var(--accent-ink)}.lg-tag.info{background:var(--gold);color:var(--gold-ink)}.lg-tag.jh{background:#2f4f8f;color:#fff}.lg-tag.el{background:#6b4fa3;color:#fff}
.lg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.lg-pg{display:grid;gap:8px}
.lg-pr{display:flex;flex-wrap:wrap;gap:6px}.lg-pr span{background:var(--chip);border-radius:4px;padding:3px 8px;font-size:13px}.lg-pr b{font-family:var(--mono)}
.lg-m{border-left:3px solid var(--gold);padding:2px 0 2px 10px;font-size:14px}
.lg-sug{font-size:12.5px;color:var(--muted)}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* ---- data ---- */
let LG_PUB = {pairs:{}, elem:{}, goals:{}, moments:[]};     // pairs: {hsId:{jh:[ids], el:[elIds]}} · goals: {"hsId>menteeKey": text}
let LG_PRIV = {mentors:{}};                                  // mentors: {hsId:{st:"yes"|"info"|"no", why, qual, wish, d, note}}
const LG = window.LG = {tab:"pairs", lv:"All", q:"", draft:null, msg:{kind:"",text:""}, elf:{}, mf:{}};
const clone = o => JSON.parse(JSON.stringify(o));
const D = () => LG.draft || (LG.draft = {pub:clone(LG_PUB), priv:clone(LG_PRIV)});
const A = id => ATHLETES.find(a => a.id===id);
const EL = (id, src) => ((src||LG_PUB).elem||{})[id];
const nm = id => { if (String(id).startsWith("el-")) { const e = EL(id, LG.draft ? LG.draft.pub : null) || EL(id); return e ? e.name : "Elementary athlete"; } const a = A(id); return a ? a.name : id; };
const first = n => String(n||"").split(" ")[0];
const ST = {yes:["Yes, I'm in","yes"], info:["Wants more info","info"], no:["Not this year",""]};
const ELEM_SC = (typeof ELEM_SCHOOLS!=="undefined" ? ELEM_SCHOOLS : []).concat(["Fowler","Boswell","Oxford","Other"]).filter((v,i,a)=>a.indexOf(v)===i);
const fmtD = s => { try { return parseD(s).toLocaleDateString("en-US",{month:"short",day:"numeric"}); } catch(e){ return s; } };
const todayIso = () => iso(today);

// who mentors whom (from saved data unless a draft is open)
const pub = () => LG.draft ? LG.draft.pub : LG_PUB;
const mentorsOf = id => Object.entries(pub().pairs||{}).filter(([,p]) => (p.jh||[]).includes(id) || (p.el||[]).includes(id)).map(([h]) => h);
const menteesOf = hs => { const p = (pub().pairs||{})[hs] || {}; return {jh:(p.jh||[]).filter(A), el:(p.el||[]).filter(x=>EL(x, pub()))}; };
const gKey = (hs, m) => hs + ">" + m;

/* ---- progress snapshot of one athlete (what a mentor/mentee sees) ---- */
function snapshot(a, opt){
  opt = opt || {};
  const evs = Object.keys(a.prs||{}).filter(e => !/^XC/.test(e) || !Object.keys(a.prs).some(k=>!/^XC/.test(k)));
  const prs = evs.slice(0, 4).map(e => `<span>${esc(typeof evn==="function" ? evn(e) : e)} <b>${esc(a.prs[e])}</b>${a.goals && a.goals[e] ? ` <span class="muted">→ goal ${esc(a.goals[e])}</span>` : ""}</span>`).join("");
  const log = (a.log||[]).slice(-2).reverse(), mt = (a.meets||[]).slice(-2).reverse();
  const next = (typeof SCHEDULE!=="undefined" ? SCHEDULE : []).filter(m => m.level===a.level && m.date >= todayIso()).sort((x,y)=>x.date.localeCompare(y.date))[0];
  return `${prs ? `<div class="lg-pr">${prs}</div>` : `<p class="note" style="margin:0">No marks yet${a.level==="JH" && a.grade<=6 ? " (first season)" : ""}.</p>`}
    ${mt.length ? `<div class="note" style="margin:0"><b>Latest meets:</b> ${mt.map(m=>`${esc(m.ev)} ${esc(m.mk)}${m.pl?" ("+esc(m.pl)+")":""} at ${esc(m.m)}`).join(" · ")}</div>` : ""}
    ${log.length && !opt.short ? `<div class="note" style="margin:0"><b>Recent workouts:</b> ${log.map(l=>`${esc(l.d)} ${esc(l.w)}`).join(" · ")}</div>` : ""}
    ${next ? `<div class="note" style="margin:0"><b>Next meet:</b> ${esc(next.meet)} · ${fmtD(next.date)}</div>` : ""}`;
}
function elSnapshot(e){
  return `<div class="lg-pr">${e.school?`<span>${esc(e.school)}</span>`:""}${e.grade?`<span>Grade ${esc(e.grade)}</span>`:""}${e.events?`<span>${esc(e.events)}</span>`:""}</div>
    ${e.goals ? `<div class="note" style="margin:0"><b>Goal:</b> ${esc(e.goals)}</div>` : ""}
    <div class="note" style="margin:0"><b>Big day:</b> Elementary Benton County Track &amp; Field Meet${e.meet?` · ${esc(e.meet)}`:""}</div>`;
}
const momentsFor = (ids) => (LG_PUB.moments||[]).filter(m => ids.includes(m.hs) || ids.includes(m.to)).sort((x,y)=>y.d.localeCompare(x.d));
const momentHTML = m => `<div class="lg-m"><span class="muted mono" style="font-size:12px">${fmtD(m.d)}</span> ${m.k?`<span class="lg-tag">${esc(KIND[m.k]||m.k)}</span> `:""}<b>${esc(first(nm(m.hs)))}</b>${m.to?` → <b>${esc(first(nm(m.to)))}</b>`:""}: ${esc(m.t)}</div>`;
const KIND = {note:"Letter / note", pr:"PR celebrated", meet:"Meet support", cross:"Crossover day", goal:"Goals set", drill:"Drill demo", other:"Moment"};

/* ---- athlete page panel + hub card ---- */
LG.panel = function(a, compact){
  if (!a) return "";
  const P = LG_PUB.pairs||{}, mine = a.level==="HS" && P[a.id] ? menteesOf(a.id) : null, mentors = mentorsOf(a.id).filter(A);
  if (!(mine && (mine.jh.length || mine.el.length)) && !mentors.length) return "";
  const goal = (hs, m) => (LG_PUB.goals||{})[gKey(hs, m)];
  let body = "";
  if (mine && (mine.jh.length || mine.el.length)) {
    body += `<p style="margin:0 0 6px">You're a <b>Bison Legacy mentor</b>. Check in, celebrate their progress, and show up for them.</p><div class="lg-grid">`
      + mine.jh.map(id => { const m = A(id); return `<div class="lg-card"><h3><a href="#a-${m.id}">${esc(m.name)}</a> <span class="lg-tag jh">JH · ${m.grade}th</span></h3>${goal(a.id, id)?`<div class="lg-m"><b>Goal you set together:</b> ${esc(goal(a.id, id))}</div>`:""}${snapshot(m, {short:compact})}</div>`; }).join("")
      + mine.el.map(id => { const e = EL(id); return `<div class="lg-card"><h3>${esc(e.name)} <span class="lg-tag el">Elementary</span></h3>${goal(a.id, id)?`<div class="lg-m"><b>Goal you set together:</b> ${esc(goal(a.id, id))}</div>`:""}${elSnapshot(e)}</div>`; }).join("") + `</div>`;
  }
  if (mentors.length) {
    body += mentors.map(h => { const m = A(h); return `<div class="lg-card"><h3><span class="muted" style="font-weight:400;font-size:14px">Your mentor</span> <a href="#a-${m.id}">${esc(m.name)}</a> <span class="lg-tag yes">HS · ${m.grade}th</span></h3>
      ${goal(h, a.id)?`<div class="lg-m"><b>Your goal together:</b> ${esc(goal(h, a.id))}</div>`:""}${snapshot(m, {short:true})}
      <p class="note" style="margin:0">Cheer for ${esc(first(m.name))} too. Mentors love hearing from you.</p></div>`; }).join("");
  }
  const ms = momentsFor([a.id]).slice(0, compact ? 2 : 6);
  return `<section class="panel"><div class="bar"><div><div class="eyebrow">The Bison Legacy Program</div><h2>${mine && (mine.jh.length || mine.el.length) ? "My mentees" : "My mentor"}</h2></div>${canPost?`<a class="btn sm" href="#coaches" onclick="ctab='legacy';LG.tab='pairs'">Edit pairings</a>`:""}</div>
    <div class="lg-pg">${body}${ms.length ? `<div><div class="mlabel">Legacy moments</div>${ms.map(momentHTML).join("")}</div>` : ""}</div></section>`;
};
LG.hubCard = a => LG.panel(a, true);

/* ---- coach tab ---- */
function mentorsView(){
  const d = D(), M = d.priv.mentors;
  const q = LG.q.toLowerCase();
  const hs = ATHLETES.filter(a => a.level==="HS" && a.grade>=9 && (!q || a.name.toLowerCase().includes(q))).sort((x,y)=>(y.grade-x.grade) || x.name.localeCompare(y.name));
  const cnt = k => Object.values(M).filter(m=>m.st===k).length;
  const fld = (id, k, ph) => `<label class="ed-row"><span>${ph}</span><textarea rows="2" onchange="LG.mset('${id}','${k}',this.value)">${esc((M[id]||{})[k]||"")}</textarea></label>`;
  return `<div class="panel ed"><h2>Mentor interest</h2><p class="note" style="margin:0 0 6px">Enter what each high schooler put on the Mentor Interest Form. <b>${cnt("yes")}</b> in · <b>${cnt("info")}</b> want more info. Form answers and coach notes are coaches-only.</p>
      <div class="ed-row"><input type="search" placeholder="Find an athlete" value="${esc(LG.q)}" oninput="LG.q=this.value" onchange="render()"></div>
      <div class="tbl"><table><thead><tr><th>Athlete</th><th>Gr</th><th>Events</th><th>Form status</th><th>Form date</th><th>Answers &amp; notes</th></tr></thead><tbody>
      ${hs.map(a => { const m = M[a.id] || {}; return `<tr><td><a href="#a-${a.id}">${esc(a.name)}</a></td><td>${a.grade}</td><td class="note">${esc((a.cats||[]).slice(0,3).join(", "))}</td>
        <td><select aria-label="${esc(a.name)} form status" onchange="LG.mset('${a.id}','st',this.value)"><option value="">—</option>${Object.entries(ST).map(([k,[l]])=>`<option value="${k}" ${m.st===k?"selected":""}>${l}</option>`).join("")}</select></td>
        <td><input type="date" aria-label="Form date" value="${esc(m.d||"")}" onchange="LG.mset('${a.id}','d',this.value)"></td>
        <td><details><summary class="note">${m.why||m.qual||m.wish||m.note ? "View / edit" : "Add"}</summary>${fld(a.id,"why","Why mentor?")}${fld(a.id,"qual","Qualities")}${fld(a.id,"wish","Wish an older athlete had…")}${fld(a.id,"note","Coach note")}</details></td></tr>`; }).join("")}</tbody></table></div>
      ${saveBar()}</div>`;
}
function suggest(hs, d){
  const a = A(hs); if (!a) return [];
  const taken = new Set(Object.values(d.pub.pairs).flatMap(p => p.jh||[]));
  const grp = c => /Distance/.test(c) ? "run" : /Shot|Discus/.test(c) ? "throw" : /Jump|Vault/.test(c) ? "jump" : "sprint";
  const mine = new Set((a.cats||[]).map(grp));
  return ATHLETES.filter(x => x.level==="JH" && !taken.has(x.id) && (x.cats||[]).some(c => mine.has(grp(c))))
    .sort((x,y) => ((y.g===a.g)-(x.g===a.g)) || x.name.localeCompare(y.name)).slice(0, 4);
}
function pairsView(){
  const d = D(), P = d.pub.pairs, M = d.priv.mentors || {};
  const ids = [...new Set([...Object.keys(P), ...Object.entries(M).filter(([,m])=>m.st==="yes"||m.st==="info").map(([k])=>k)])].filter(A).sort((x,y)=>A(x).name.localeCompare(A(y).name));
  const jhAll = ATHLETES.filter(a=>a.level==="JH").sort((x,y)=>x.name.localeCompare(y.name));
  const pairedJH = new Set(Object.values(P).flatMap(p=>p.jh||[])), pairedEL = new Set(Object.values(P).flatMap(p=>p.el||[]));
  const unJH = jhAll.filter(a => !pairedJH.has(a.id)), elAll = Object.entries(d.pub.elem).sort((x,y)=>x[1].name.localeCompare(y[1].name));
  const owner = id => Object.keys(P).find(h => (P[h].jh||[]).includes(id) || (P[h].el||[]).includes(id));
  const others = ATHLETES.filter(a => a.level==="HS" && !ids.includes(a.id)).sort((x,y)=>x.name.localeCompare(y.name));
  const card = hs => { const a = A(hs), p = P[hs] || {jh:[], el:[]}, m = M[hs] || {}, sg = suggest(hs, d);
    const chip = (id, el) => `<span class="lg-chip ${el?"el":""}">${el ? "★ " : ""}${esc(nm(id))}${el ? "" : ` · ${(A(id)||{}).grade||""}th`}<button type="button" aria-label="Remove ${esc(nm(id))}" onclick="LG.unpair('${hs}','${id}')">×</button></span>`;
    return `<div class="lg-card"><h3>${esc(a.name)} <span class="muted" style="font-size:13px;font-weight:400">${a.grade}th · ${esc((a.cats||[]).slice(0,2).join(", "))}</span>${m.st?` <span class="lg-tag ${ST[m.st][1]}">${esc(ST[m.st][0])}</span>`:""}</h3>
      <div class="lg-chips">${(p.jh||[]).map(id=>chip(id)).join("")}${(p.el||[]).map(id=>chip(id, true)).join("")}${!(p.jh||[]).length && !(p.el||[]).length ? `<span class="note">No mentees yet.</span>` : ""}</div>
      <div class="ed-row" style="flex-wrap:wrap;gap:6px"><select aria-label="Add junior high mentee" onchange="if(this.value)LG.pair('${hs}',this.value)"><option value="">+ Junior high…</option>${jhAll.map(x=>{ const o = owner(x.id); return `<option value="${x.id}" ${(p.jh||[]).includes(x.id)?"disabled":""}>${esc(x.name)} (${x.grade}th)${o && o!==hs ? " · with " + esc(first(A(o).name)) : ""}</option>`; }).join("")}</select>
        <select aria-label="Add elementary mentee" onchange="if(this.value)LG.pair('${hs}',this.value)"><option value="">+ Elementary…</option>${elAll.map(([k,e])=>{ const o = owner(k); return `<option value="${k}" ${(p.el||[]).includes(k)?"disabled":""}>${esc(e.name)}${e.school?" · "+esc(e.school):""}${o && o!==hs ? " · with " + esc(first(A(o).name)) : ""}</option>`; }).join("")}</select></div>
      ${sg.length ? `<div class="lg-sug">Suggested (same event area, not paired yet): ${sg.map(x=>`<button type="button" class="pick" onclick="LG.pair('${hs}','${x.id}')">${esc(x.name)} (${x.grade}th)</button>`).join(" ")}</div>` : ""}
      ${[...(p.jh||[]), ...(p.el||[])].length ? `<details><summary class="note">Goals they set together</summary>${[...(p.jh||[]), ...(p.el||[])].map(id=>`<label class="ed-row"><span>${esc(first(nm(id)))}</span><input value="${esc(d.pub.goals[gKey(hs,id)]||"")}" placeholder="e.g. Break 6:00 in the 1600 by the conference meet" onchange="LG.gset('${hs}','${id}',this.value)"></label>`).join("")}</details>` : ""}</div>`; };
  return `<div class="panel"><h2>Pairings</h2><p class="note" style="margin:0">Each high school mentor gets one or more junior high athletes and at least one elementary athlete. Mentors and mentees see each other's progress and goals on their athlete pages and the Hub home. ${pairedJH.size} of ${jhAll.length} junior high athletes paired · ${pairedEL.size} of ${elAll.length} elementary athletes paired.</p></div>
    <div class="lg-grid">${ids.map(card).join("") || `<div class="panel"><p class="note" style="margin:0">No mentors yet. Mark form responses on the Mentor Interest tab, or add a mentor below.</p></div>`}</div>
    <div class="panel ed"><div class="ed-row" style="flex-wrap:wrap;gap:6px"><select id="lg-addm" style="min-width:240px;flex:0 1 auto"><option value="">Add a mentor…</option>${others.map(a=>`<option value="${a.id}">${esc(a.name)} (${a.grade}th)</option>`).join("")}</select><button type="button" class="btn sm" style="flex:0 0 auto" onclick="const v=document.getElementById('lg-addm').value;if(v)LG.addMentor(v)">Add mentor</button>
      <button type="button" class="btn sm" style="flex:0 0 auto;margin-left:auto" onclick="LG.print()">Print pairing list</button></div>
      ${unJH.length ? `<p class="note" style="margin:6px 0 0"><b>Junior high not paired yet (${unJH.length}):</b> ${unJH.map(a=>esc(shortName(a.name))).join(", ")}</p>` : ""}
      ${saveBar()}</div>`;
}
function elemView(){
  const d = D(), f = LG.elf, list = Object.entries(d.pub.elem).sort((x,y)=>x[1].name.localeCompare(y[1].name));
  const inp = (k, ph, w) => `<input aria-label="${ph}" placeholder="${ph}" value="${esc(f[k]||"")}" style="${w?"width:"+w:""}" oninput="LG.elf.${k}=this.value">`;
  return `<div class="panel ed"><h2>Elementary athletes</h2><p class="note" style="margin:0 0 6px">Kids competing in the Elementary Benton County Track &amp; Field Meet who'll get a mentor. They don't need to be on the roster.</p>
      <div class="ed-row" style="flex-wrap:wrap;gap:6px">${inp("name","Name","180px")}<select aria-label="School" onchange="LG.elf.school=this.value"><option value="">School</option>${ELEM_SC.map(s=>`<option ${f.school===s?"selected":""}>${esc(s)}</option>`).join("")}</select>
        <select aria-label="Grade" onchange="LG.elf.grade=this.value"><option value="">Grade</option>${["3","4","5","6"].map(g=>`<option ${f.grade===g?"selected":""}>${g}</option>`).join("")}</select>
        <select aria-label="Boy or girl" onchange="LG.elf.g=this.value"><option value="">B/G</option><option value="B" ${f.g==="B"?"selected":""}>Boy</option><option value="G" ${f.g==="G"?"selected":""}>Girl</option></select>
        ${inp("events","Events (e.g. 100m, softball throw)","220px")}${inp("goals","Goal","220px")}<button type="button" class="btn sm primary" onclick="LG.addEl()">Add</button></div>
      ${list.length ? `<div class="tbl"><table><thead><tr><th>Name</th><th>School</th><th>Gr</th><th>Events</th><th>Goal</th><th>Mentor</th><th></th></tr></thead><tbody>
        ${list.map(([k,e]) => { const o = Object.keys(d.pub.pairs).find(h => (d.pub.pairs[h].el||[]).includes(k)); return `<tr><td><input aria-label="Name" value="${esc(e.name)}" onchange="LG.eset('${k}','name',this.value)"></td><td>${esc(e.school||"")}</td><td>${esc(e.grade||"")}</td>
          <td><input aria-label="Events" value="${esc(e.events||"")}" onchange="LG.eset('${k}','events',this.value)"></td><td><input aria-label="Goal" value="${esc(e.goals||"")}" onchange="LG.eset('${k}','goals',this.value)"></td>
          <td>${o ? esc(A(o) ? A(o).name : o) : `<span class="note">—</span>`}</td><td><button type="button" class="btn sm" onclick="LG.rmEl('${k}')">Remove</button></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="note">None added yet.</p>`}
      ${saveBar()}</div>`;
}
function momentsView(){
  const d = D(), f = LG.mf, mentors = Object.keys(d.pub.pairs).filter(A).sort((x,y)=>A(x).name.localeCompare(A(y).name));
  const mm = f.hs ? (() => { const p = d.pub.pairs[f.hs]||{}; return [...(p.jh||[]), ...(p.el||[])]; })() : [];
  const list = [...(d.pub.moments||[])].sort((x,y)=>y.d.localeCompare(x.d));
  return `<div class="panel ed"><h2>Legacy moments</h2><p class="note" style="margin:0 0 6px">Log the good stuff: letters, a mentor at a JH meet, a crossover warm-up, goals set, a PR celebrated. Moments show on both athletes' pages.</p>
      <div class="ed-row" style="flex-wrap:wrap;gap:6px"><input type="date" aria-label="Date" value="${esc(f.d||todayIso())}" onchange="LG.mf.d=this.value">
        <select aria-label="Mentor" onchange="LG.mf.hs=this.value;LG.mf.to='';render()"><option value="">Mentor…</option>${mentors.map(h=>`<option value="${h}" ${f.hs===h?"selected":""}>${esc(A(h).name)}</option>`).join("")}</select>
        <select aria-label="Mentee" onchange="LG.mf.to=this.value"><option value="">All their mentees</option>${mm.map(id=>`<option value="${id}" ${f.to===id?"selected":""}>${esc(nm(id))}</option>`).join("")}</select>
        <select aria-label="Kind" onchange="LG.mf.k=this.value">${Object.entries(KIND).map(([k,l])=>`<option value="${k}" ${f.k===k?"selected":""}>${l}</option>`).join("")}</select>
        <input aria-label="What happened" placeholder="What happened" value="${esc(f.t||"")}" style="flex:1;min-width:220px" oninput="LG.mf.t=this.value"><button type="button" class="btn sm primary" onclick="LG.addMoment()">Add</button></div>
      ${list.length ? list.map((m,i)=>`<div style="display:flex;gap:8px;align-items:center">${momentHTML(m)}<button type="button" class="btn sm" aria-label="Delete" onclick="LG.rmMoment('${m.id}')">×</button></div>`).join("") : `<p class="note">Nothing logged yet.</p>`}
      ${saveBar()}</div>`;
}
const saveBar = () => `<div class="ed-save"><button type="button" class="btn primary" onclick="LG.save()" ${saving||!LG.draft?"disabled":""}>${saving?"Saving…":"Save Bison Legacy"}</button><span class="ed-msg ${LG.msg.kind}" role="status">${esc(LG.msg.text)}</span></div>`;
const TABS = [["pairs","Pairings"],["mentors","Mentor Interest"],["elem","Elementary Athletes"],["moments","Legacy Moments"]];
LG.coachTab = function(){
  const body = LG.tab==="mentors" ? mentorsView() : LG.tab==="elem" ? elemView() : LG.tab==="moments" ? momentsView() : pairsView();
  return `<div class="panel"><div class="eyebrow">Mentorship</div><h2>The Bison Legacy Program</h2><p style="margin:0">High school athletes lead, encourage and invest in the next generation: each mentor is paired with junior high athletes and at least one elementary athlete for the Elementary Benton County Meet.</p></div>
    <div class="seg mdtabs" role="group" aria-label="Bison Legacy">${TABS.map(([k,l])=>`<button type="button" aria-pressed="${LG.tab===k}" onclick="LG.tab='${k}';render()">${l}</button>`).join("")}</div>${body}`;
};

/* ---- actions ---- */
const dirty = t => { LG.msg = {kind:"", text: t || "Changed. Hit Save Bison Legacy."}; };
LG.mset = (id, k, v) => { const d = D(); d.priv.mentors[id] = Object.assign({}, d.priv.mentors[id], {[k]: String(v).trim()}); if (k==="st" && v && !d.priv.mentors[id].d) d.priv.mentors[id].d = todayIso(); dirty(); render(); };
LG.addMentor = id => { const d = D(); d.pub.pairs[id] = d.pub.pairs[id] || {jh:[], el:[]}; dirty(); render(); };
LG.pair = (hs, id) => { const d = D(), p = d.pub.pairs[hs] = d.pub.pairs[hs] || {jh:[], el:[]}, k = String(id).startsWith("el-") ? "el" : "jh"; p[k] = p[k] || []; if (!p[k].includes(id)) p[k].push(id); dirty(); render(); };
LG.unpair = (hs, id) => { const d = D(), p = d.pub.pairs[hs]; if (!p) return; p.jh = (p.jh||[]).filter(x=>x!==id); p.el = (p.el||[]).filter(x=>x!==id); delete d.pub.goals[gKey(hs,id)]; dirty(); render(); };
LG.gset = (hs, id, v) => { const d = D(); v = v.trim(); if (v) d.pub.goals[gKey(hs,id)] = v; else delete d.pub.goals[gKey(hs,id)]; dirty(); };
LG.addEl = () => { const f = LG.elf; if (!String(f.name||"").trim()) { LG.msg = {kind:"err", text:"Add a name first."}; render(); return; }
  const d = D(), id = "el-" + String(f.name).toLowerCase().replace(/[^a-z]+/g,"-").replace(/^-|-$/g,"") + "-" + Math.random().toString(36).slice(2,6);
  d.pub.elem[id] = {name:f.name.trim(), school:f.school||"", grade:f.grade||"", g:f.g||"", events:(f.events||"").trim(), goals:(f.goals||"").trim()}; LG.elf = {school:f.school, grade:f.grade}; dirty(); render(); };
LG.eset = (id, k, v) => { const d = D(); if (d.pub.elem[id]) d.pub.elem[id][k] = String(v).trim(); dirty(); };
LG.rmEl = id => { const d = D(); delete d.pub.elem[id]; Object.entries(d.pub.pairs).forEach(([h,p]) => { p.el = (p.el||[]).filter(x=>x!==id); delete d.pub.goals[gKey(h,id)]; }); dirty(); render(); };
LG.addMoment = () => { const f = LG.mf; if (!f.hs || !String(f.t||"").trim()) { LG.msg = {kind:"err", text:"Pick a mentor and write what happened."}; render(); return; }
  const d = D(); d.pub.moments = d.pub.moments || []; d.pub.moments.push({id: Math.random().toString(36).slice(2,9), d: f.d || todayIso(), hs: f.hs, to: f.to || "", k: f.k || "note", t: f.t.trim()}); LG.mf = {hs:f.hs, d:f.d, k:f.k}; dirty(); render(); };
LG.rmMoment = id => { const d = D(); d.pub.moments = (d.pub.moments||[]).filter(m=>m.id!==id); dirty(); render(); };
LG.save = async function(){
  if (!LG.draft) return;
  const P = LG.draft.pub; Object.keys(P.pairs).forEach(h => { if (!A(h)) delete P.pairs[h]; });
  const err = await publishFiles({"legacy.json": JSON.stringify(LG.draft.pub), "legacy_private.json": JSON.stringify(LG.draft.priv)});
  if (err) LG.msg = {kind:"err", text: err};
  else { LG_PUB = clone(LG.draft.pub); LG_PRIV = clone(LG.draft.priv); LG.draft = null; LG.msg = {kind:"ok", text:"Saved. Mentors and mentees now see each other on their pages."}; }
  render();
};
LG.print = function(){
  const P = pub().pairs, rows = Object.keys(P).filter(A).sort((x,y)=>A(x).name.localeCompare(A(y).name)).map(h => { const p = P[h];
    return `<tr><td><b>${esc(A(h).name)}</b> (${A(h).grade}th)</td><td>${(p.jh||[]).map(id=>esc(nm(id)) + " (" + ((A(id)||{}).grade||"") + "th)").join("<br>") || "—"}</td><td>${(p.el||[]).map(id=>{ const e = EL(id, pub()); return esc(e.name) + (e.school?" · "+esc(e.school):""); }).join("<br>") || "—"}</td></tr>`; }).join("");
  const w = window.open("", "_blank"); if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Bison Legacy pairings</title><style>body{font:14px/1.4 system-ui,sans-serif;margin:28px}h1{font-size:22px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:12px}td,th{border:1px solid #999;padding:6px 8px;text-align:left;vertical-align:top}th{background:#004631;color:#fff}</style></head><body>
    <h1>The Bison Legacy Program · Mentor pairings</h1><div>Benton Central Track &amp; Field · ${new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</div>
    <table><thead><tr><th>High school mentor</th><th>Junior high mentee(s)</th><th>Elementary mentee(s)</th></tr></thead><tbody>${rows || "<tr><td colspan=3>No pairings yet.</td></tr>"}</tbody></table>
    <script>window.onload=()=>window.print()<\/script></body></html>`); w.document.close();
};

/* ---- data hookup ---- */
LG.onData = function(byKey){
  if (!byKey) return;
  if (byKey.legacy && typeof byKey.legacy==="object") LG_PUB = Object.assign({pairs:{}, elem:{}, goals:{}, moments:[]}, byKey.legacy);
  if (byKey.legacy_private && typeof byKey.legacy_private==="object") LG_PRIV = Object.assign({mentors:{}}, byKey.legacy_private);
};
if (window.SP) { const prev = SP.onData; SP.onData = function(b){ if (prev) prev(b); LG.onData(b); }; }
if (window.HUB_BYKEY) LG.onData(window.HUB_BYKEY);
render();
})();
