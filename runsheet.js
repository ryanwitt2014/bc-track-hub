/* BC Track Hub · Run sheets (Coaches → Practice Sheets → Run sheets)
   One printed page per group for a practice day, start to finish, so an assistant can take a group and run it:
   clock-time timeline (warm-up → main work → strength → cool-down), exactly what to do with reps/rest/cues,
   the roster (who's here, or who's expected) with subgroups and paces, safety, and space for notes.
   Groups: Distance & Mid (posted workouts), Sprints/Hurdles/Jumps (SP.runBlocks), Throws (TH.runBlocks).
   Uses index.html globals: WORKOUTS, dayDate, groupItems, forLv, splitTags, linePaces, LIFTS, ATHLETES, WINTER, isWinter, winterOn, DTAGS, STAFF, esc, iso, parseD, today, segBtns, render, sh. */
(function(){
"use strict";
const css = `
.rs-ctl{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
.rs-ctl label{display:grid;gap:2px;font-size:12px;color:var(--muted)}
.rs-ctl input,.rs-ctl select{font:15px var(--body);padding:7px 10px;border:1px solid var(--line);border-radius:5px;background:var(--bg);color:var(--fg)}
.sheet.rs{font:12px/1.35 var(--body)}
.sheet.rs h1{font:800 18px var(--body);margin:0;text-transform:uppercase;letter-spacing:.02em}
.sheet.rs .rs-sub{font-size:12px;margin:2px 0 6px;color:#333}
.sheet.rs .rs-meta{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:12px;border-top:2px solid #111;border-bottom:1px solid #999;padding:4px 0;margin-bottom:8px}
.sheet.rs table{width:100%;border-collapse:collapse;margin:0 0 8px}
.sheet.rs td,.sheet.rs th{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}
.sheet.rs th{background:#eee;font-size:11px;text-transform:uppercase;letter-spacing:.03em}
.sheet.rs td.num{font:800 14px var(--body);width:26px;text-align:center}
.sheet.rs td.blk{width:28%}
.sheet.rs td.blk b{display:block}
.sheet.rs td.blk span{font-size:11px;color:#444}
.sheet.rs ul{margin:0;padding-left:16px}
.sheet.rs .tip{font-size:11px;color:#333;margin-top:3px;font-style:italic}
.sheet.rs .rs-h{font:800 12px var(--body);text-transform:uppercase;letter-spacing:.04em;margin:8px 0 3px}
.sheet.rs .rs-ros td{height:20px}
.sheet.rs .rs-ros td.ck{width:22px;text-align:center}
.sheet.rs .rs-box{border:1px solid #999;padding:5px 7px;font-size:11px;margin-bottom:6px}
.sheet.rs .rs-lines div{border-bottom:1px solid #999;height:20px}
.sheet.rs .rs-warn{color:#8a2a12;font-weight:700}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const RS = window.RS = {d:null, lv:"HS", start:"15:30", end:"17:15", env:"out", groups:["dist","spr","thr"]};
const AREAS = {
  dist:{n:"Distance & Mid Distance", cats:["Distance","Mid Distance"], coach:"Ryan Witt"},
  spr:{n:"Sprints · Hurdles · Jumps", cats:["Sprints","Hurdles","Long Jump","High Jump","Pole Vault"], coach:"Angela Hands"},
  thr:{n:"Throws", cats:["Shot Put","Discus"], coach:"Ed Robson"}};
const minOf = t => { const m = String(t||"").match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*min/); return m ? Math.round(((+m[1]) + (+(m[2]||m[1])))/2) : 0; };
const clock = (start, add) => { const [h,m] = start.split(":").map(Number), t = h*60 + m + add, hh = Math.floor(t/60), mm = t%60; return `${((hh+11)%12)+1}:${String(mm).padStart(2,"0")}`; };
const fmtDay = ds => parseD(ds).toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"});

/* ---------- Distance & Mid: posted workouts → timed blocks ---------- */
function dayOf(ds){ for (const w of (typeof WORKOUTS!=="undefined" ? WORKOUTS : [])) for (const d of (w.days||[])) { try { if (iso(dayDate(w, d.day))===ds) return {w, d}; } catch(e){} } return null; }
function distLines(d, g, lv){ let it = []; try { it = groupItems(d, g, lv); } catch(e) {} try { it = forLv(it, lv); } catch(e) { it = it.filter(x => !x.lv || x.lv===lv); } return it.map(x => { const T = splitTags(x.t), v = (T.tags||[]).find(t => /^[ABC]$/.test(t)); return T.text ? (v ? `[${v}] ` : "") + T.text : ""; }).filter(Boolean); }
function liftFor(text){ if (typeof LIFTS==="undefined") return null; const m = text.match(/Strength\s+([A-Z]\d|[A-Z]{1,3}\d?)\b/); const k = Object.keys(LIFTS).find(k => text.includes(LIFTS[k].name) || (m && k===m[1])); return k ? LIFTS[k] : null; }
function distBlocks(lines){
  const B = []; let cur = null;
  lines.forEach(t => {
    const v = t.match(/^\[([ABC])\]\s*(.*)$/);
    if (v) {
      const body = v[2], name = body.split(":")[0].trim();
      if (!cur || !cur.variants || cur.name !== name) { cur = {name, variants:[], rx:[], t:""}; B.push(cur); }
      cur.variants.push(`${v[1]}: ${body.slice(body.indexOf(":")+1).trim()}`); if (v[1]==="A") cur.t = (body.match(/\d+(?:\s*[–-]\s*\d+)?\s*min/)||[""])[0];
      return;
    }
    const dur = (t.match(/\d+(?:\s*[–-]\s*\d+)?\s*min/)||[""])[0];
    const hm = t.match(/^([^:(]+?)\s*(\(([^)]*)\))?\s*:\s*(.*)$/), head = (hm ? hm[1] : t.split(/[:(]/)[0]).trim();
    if (!dur && cur && !/^(Drills|Strides|Athletic development|Jump|Weight room|Core|Distance strength)/i.test(t)) { cur.tip = (cur.tip ? cur.tip + " " : "") + t; return; }
    cur = {name: head.length > 48 ? head.slice(0,48)+"…" : head, t: dur || "~5 min", rx: [hm ? hm[4] : t], tip: hm && hm[3] && !/\d+\s*min/.test(hm[3]) ? hm[3][0].toUpperCase() + hm[3].slice(1) + "." : ""};
    if (hm && hm[3] && /\d+\s*min/.test(hm[3]) && !dur) cur.t = hm[3];
    if (/weight room/i.test(t)) { const L = liftFor(t); if (L) { cur.rx = [L.name].concat(L.ex.map(e => e[0]+" "+e[1])); cur.rest = L.rest || ""; cur.tip = L.note || ""; } }
    B.push(cur);
  });
  B.forEach(b => { if (b.variants) b.rx = b.variants.concat(b.rx||[]); });
  return B;
}
function distPlan(ds, lv){
  const f = dayOf(ds); if (!f) return {none:"No workout posted for this date yet."};
  const dl = distLines(f.d, "Distance", lv), ml = distLines(f.d, "Mid Distance", lv);
  if (!dl.length && !ml.length) return {none:"No Distance workout posted for this date."};
  const B = distBlocks(dl.length ? dl : ml), M = dl.length && ml.length ? distBlocks(ml) : [];
  if (M.length) {
    if (M.length === B.length) B.forEach((b,i) => { const a = b.rx.join("|"), m = M[i].rx.join("|"); if (a !== m) b.rx = b.rx.map(x => "Distance " + x).concat(M[i].rx.map(x => "Mid " + x)); });
    else B.push({name:"Mid Distance version", t:"", rx: ml, tip:"Mid distance kids follow these lines instead."});
  }
  const focus = typeof f.d.focus==="string" ? f.d.focus : (f.d.focus||{})[lv] || "";
  const S = (f.d.sess||{})[lv] || {};
  return {title: S.title || focus || "Distance", sub: [S.cls, S.wk].filter(Boolean).join(" · "), obj: S.obj || "", blocks: B, main: dl.find(t => /pace|Easy/i.test(t) && !/^Warm|^Cool/i.test(t)) || "",
    safety: "Easy means conversational. Groups A/B/C run their own durations; nobody chases a faster group. Anyone hurting stops and tells a coach." + (S.flag ? " " + S.flag : "")};
}

/* ---------- roster ---------- */
function roster(area, ds, lv){
  const A = AREAS[area], pool = ATHLETES.filter(a => a.level===lv && (a.cats||[]).some(c => A.cats.includes(c)));
  const att = (((window.HUB_BYKEY||{}).attendance)||{})[ds];
  let kids, how;
  if (att && att.length) { kids = pool.filter(a => att.includes(a.id)); how = "Here today (from attendance)"; }
  else { let wOn = false; try { wOn = winterOn(parseD(ds)) && WINTER.ids.length; } catch(e) {}
    kids = wOn ? pool.filter(a => (typeof isWinter==="function" ? isWinter(a) : WINTER.ids.includes(a.id)) || (WINTER.maybe||{})[a.id]) : pool; how = wOn ? "Expected (winter sign-ups and maybes)" : "Everyone in this group"; }
  kids.sort((x,y) => x.g.localeCompare(y.g) || x.name.localeCompare(y.name));
  return {kids, how};
}
function kidGroup(area, a){
  if (area==="dist") { const t = (typeof DTAGS!=="undefined" && DTAGS[a.id]) || {}; return [t.lv ? "["+t.lv+"]" : "", (a.cats||[]).includes("Mid Distance") && !(a.cats||[]).includes("Distance") ? "Mid" : ""].filter(Boolean).join(" "); }
  if (area==="spr") { const g = window.SP && SP.groups && SP.groups[a.id]; return [g && g.p, (a.cats||[]).filter(c => c!=="Sprints" && AREAS.spr.cats.includes(c)).map(c => c.replace(" Jump","J").replace("Pole Vault","PV")).join("/")].filter(Boolean).join(" · "); }
  return (a.cats||[]).filter(c => AREAS.thr.cats.includes(c)).map(c => c==="Shot Put" ? "SP" : "DT").join("/");
}
function kidNote(area, a, plan){
  const other = Object.entries(AREAS).filter(([k,v]) => k!==area && (a.cats||[]).some(c => v.cats.includes(c))).map(([,v]) => v.n.split(" ")[0]);
  let pace = "";
  if (area==="dist") { try { const ps = linePaces(a, plan.main || "Easy"); pace = ps.map(([k,v]) => `${k} ${String(v).replace(/<[^>]+>/g,"")}`).join(" · "); } catch(e) {} }
  return [pace, other.length ? "Also: " + other.join(", ") : "", (WINTER.maybe||{})[a.id] ? "Maybe: " + WINTER.maybe[a.id] : ""].filter(Boolean).join(" · ");
}

/* ---------- the Hub's own warm-ups (Coaches → Edit Warm-ups), same lists as the Warm-up button athletes see ---------- */
const wuRx = L => (L||[]).map(x => x.t + (x.d ? " — " + x.d : ""));
function useHubWarmups(area, lv, P){
  if (!P || !P.blocks || typeof WARMUPS==="undefined" || area==="thr") return P;
  const L = area==="dist" ? WARMUPS.distance : (lv==="JH" && WARMUPS.sprintjh ? WARMUPS.sprintjh : WARMUPS.sprint);
  const wi = P.blocks.findIndex(b => /warm-?up/i.test(b.name));
  if (wi >= 0 && L && L.length) { const b = P.blocks[wi]; b.name = area==="dist" ? "Warm-up · Distance & Mid" : "Warm-up · Sprinters"; if (area==="dist") b.t = "15–20 min"; b.rx = wuRx(L); b.tip = [b.tip, area==="dist" ? "Same as the Warm-up button on their workout." : "Same as the Warm-up button on their workout."].filter(Boolean)[0]; }
  // a cool-down with no real content gets the Hub's cool-down
  P.blocks.forEach(b => { if (/^cool-?down$/i.test(b.name.trim()) && (!b.rx.length || b.rx.every(x => /^\s*[\d–-]+\s*min\s*$/i.test(x)))) b.rx = wuRx(WARMUPS.cooldown); });
  return P;
}

/* ---------- one page ---------- */
function page(area, ds, lv){
  const A = AREAS[area];
  const P = useHubWarmups(area, lv, area==="dist" ? distPlan(ds, lv) : area==="spr" ? (window.SP && SP.runBlocks ? SP.runBlocks(ds, lv, RS.env) : {none:"Sprint plan not loaded"}) : (window.TH && TH.runBlocks ? TH.runBlocks(ds, lv) : {none:"Throws plan not loaded"}));
  const lead = (STAFF.find(s => s.name===A.coach) || {}).name || "";
  const head = `<h1>BC ${lv==="JH" ? "Junior High" : "High School"} · ${esc(A.n)}</h1>
    <div class="rs-sub">${esc(fmtDay(ds))}${P.title ? " · <b>" + esc(P.title) + "</b>" : ""}${P.sub ? " · " + esc(P.sub) : ""}</div>
    <div class="rs-meta"><span><b>Run by:</b> ____________________ ${lead ? `<span style="color:#666">(lead: ${esc(lead)})</span>` : ""}</span></div>`;
  if (P.none) return `<section class="sheet rs">${head}<p><b>${esc(P.none)}.</b></p>${foot(P)}</section>`;
  let t = 0;
  const soft = x => { const v = String(x||"").replace(/^~/,""); return v ? "about " + v : ""; };
  const rows = P.blocks.map((b, i) => { t += minOf(b.t) || 5;
    return `<tr><td class="num">${i+1}</td><td class="blk"><b>${esc(b.name)}</b><span>${esc([soft(b.t), b.rest ? "rest " + b.rest : ""].filter(Boolean).join(" · "))}</span></td>
      <td>${(b.rx||[]).length > 1 ? `<ul>${b.rx.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : esc((b.rx||[])[0]||"")}${b.tip ? `<div class="tip">${esc(b.tip)}</div>` : ""}</td></tr>`; }).join("");
  return `<section class="sheet rs">${head}
    ${P.obj ? `<div class="rs-box"><b>Goal today:</b> ${esc(P.obj)}</div>` : ""}
    <div class="rs-h">The session</div>
    <table><thead><tr><th></th><th>Block</th><th>What to do</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="no-print note" style="margin:0 0 6px">For you (doesn't print): this plan adds up to about ${t} min${t < 90 ? `, about ${105 - t} min short of a 3:30–5:15 practice` : t > 110 ? `, longer than a 3:30–5:15 practice` : ""}.</p>
    ${foot(P)}</section>`;
}
function rosterHTML(area, R, P){
  if (!R.kids.length) return `<div class="rs-h">Athletes</div><p>No athletes listed for this group yet.</p>`;
  const blank = Math.min(4, Math.max(2, 18 - R.kids.length));
  return `<div class="rs-h">Athletes · ${esc(R.how)}</div>
    <table class="rs-ros"><thead><tr><th>✓</th><th>Name</th><th>Gr</th><th>Group</th><th>${area==="dist" ? "Pace / notes" : "Notes"}</th><th style="width:30%">Coach notes</th></tr></thead><tbody>
      ${R.kids.map(a => `<tr><td class="ck">☐</td><td><b>${esc(a.name)}</b></td><td>${a.grade ?? ""}</td><td>${esc(kidGroup(area, a))}</td><td style="font-size:11px">${esc(kidNote(area, a, P))}</td><td></td></tr>`).join("")}
      ${Array.from({length: blank}, () => `<tr><td class="ck">☐</td><td></td><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>`;
}
function foot(P){
  return `${P.safety ? `<div class="rs-box"><b>Safety:</b> ${esc(P.safety)}</div>` : ""}
    <div class="rs-h">Notes: injuries, who left early, anything Coach Witt should know</div><div class="rs-lines"><div></div><div></div><div></div></div>
    <p style="margin:6px 0 0;font-size:11px">Hand this back to Coach Witt after practice (or snap a photo) so times and notes get into the Hub.</p>`;
}

/* ---------- Practice Sheets mode ---------- */
RS.view = function(modeRow){
  if (!RS.d) { const d = new Date(today); while (![2,4].includes(d.getDay())) d.setDate(d.getDate()+1); RS.d = iso(d); }
  const G = [["dist","Distance & Mid"],["spr","Sprints · Hurdles · Jumps"],["thr","Throws"]];
  const controls = `<div class="panel ed no-print">${modeRow}
      <p style="margin:0">One page per group, start to finish: the blocks in order and exactly what to do in each (reps, rest, cues), plus room for notes. Hand one to each coach.</p>
      <div class="rs-ctl" style="margin-top:8px">
        <label>Day<input type="date" value="${esc(RS.d)}" onchange="RS.d=this.value;render()"></label>
        <div>${segBtns(RS.lv, [["HS","HS"],["JH","JH"]], "(v=>{RS.lv=v;render()})")}</div>
        <div>${segBtns(RS.env, [["out","Sprints outdoors"],["in","Sprints indoors"]], "(v=>{RS.env=v;render()})")}</div>
      </div>
      <div class="ed-row" style="align-items:start;margin-top:8px"><span>Groups</span><div class="combo-picks">${G.map(([k,l]) => `<button type="button" class="pick" aria-pressed="${RS.groups.includes(k)}" onclick="RS.groups=RS.groups.includes('${k}')?RS.groups.filter(x=>x!=='${k}'):['dist','spr','thr'].filter(x=>x==='${k}'||RS.groups.includes(x));render()">${l}</button>`).join("")}</div></div>
      <div class="ed-save"><button type="button" class="btn primary" onclick="window.print()" ${RS.groups.length ? "" : "disabled"}>Print run sheets</button><span class="note" style="margin:0">To save a PDF, choose <b>Save as PDF</b> as the printer.</span></div></div>`;
  const pages = RS.groups.map(g => page(g, RS.d, RS.lv)).join("");
  return controls + `<div class="sheets-wrap"><div class="no-print mlabel" style="margin:0">Preview · ${RS.groups.length} page${RS.groups.length===1?"":"s"}</div>${pages}</div>`;
};
RS._test = {distPlan, distBlocks, page};
if (typeof render === "function") render();
})();
