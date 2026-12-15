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
.sheet.rs .rs-fly td{height:26px}
.sheet.rs .rs-fly.big td{height:21px;padding-top:0;padding-bottom:0}
.sheet.rs td.mono{font-family:var(--mono);white-space:nowrap}
.sheet.rs .rs-warn{color:#8a2a12;font-weight:700}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const RS = window.RS = {d:null, lv:"HS", start:"15:30", end:"17:15", env:"out", groups:["dist","spr","thr"], fly:null, wr:null};
// Thursday flow (Dec 3, 2026 · Coach Witt): Sprinters warm up → 10m flys → weight room. Distance + Throws start in the weight room;
// Throws stay, Sprinters join them after flys; Distance leaves for warm-up + run. Both default ON for Thursdays, toggle per sheet.
const isThu = ds => { try { return parseD(ds).getDay()===4; } catch(e){ return false; } };
const flyOn = () => RS.fly==null ? isThu(RS.d) : RS.fly;
const wrOn = () => RS.wr==null ? isThu(RS.d) : RS.wr;
// Dec 10 (Coach Witt): no hurdle / LJ / HJ / PV technique; Sprints + Distance do the sprint warm-up → 10m flies → optional weights
const ALL_FLY = {"2026-12-10":true};
const allFly = () => !!ALL_FLY[RS.d];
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
    if (!dur && cur && !/^(Drills|Strides|Athletic development|Jump|Weight room|Team lift|Core|Distance strength)/i.test(t)) { cur.tip = (cur.tip ? cur.tip + " " : "") + t; return; }
    cur = {name: head.length > 48 ? head.slice(0,48)+"…" : head, t: dur || "~5 min", rx: [hm ? hm[4] : t], tip: hm && hm[3] && !/\d+\s*min/.test(hm[3]) ? hm[3][0].toUpperCase() + hm[3].slice(1) + "." : ""};
    if (hm && hm[3] && /\d+\s*min/.test(hm[3]) && !dur) cur.t = hm[3];
    if (/weight room|team lift/i.test(t)) { const L = liftFor(t) || (typeof liftCode==="function" && typeof LIFTS!=="undefined" && LIFTS[liftCode(t)]) || null; if (L) { cur.rx = [L.name].concat(L.ex.map(e => e[0]+" "+e[1])); cur.rest = L.rest || ""; cur.tip = L.note || ""; } }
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
  if (M.length && ds >= "2027-02-15") {   // Dec 7 (Coach Witt): no Mid Distance version on run sheets in winter (800s run the Distance workout)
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
  // Dec 4: HS 800 runners run Timed Thursday with the sprinters every Thursday; JH distance kids only on JH speed Thursdays.
  // Dec 9 (Coach Witt): anyone who runs an 800 (HS or JH, incl. 800/1600 kids) does Thursday flies; only 1600/3200-only kids (DIST_ONLY) run.
  const run800 = a => typeof planGroup==="function" && !!planGroup(a) && !(typeof DIST_ONLY!=="undefined" && DIST_ONLY.has(a.id));
  const thu800 = a => area==="spr" && isThu(ds) && run800(a);
  const flyKid = a => isThu(ds) && run800(a);   // Dec 9: 800-and-under kids are with the sprinters on Thursdays, not on the run list
  const A = AREAS[area], pool = ATHLETES.filter(a => a.level===lv && ((a.cats||[]).some(c => A.cats.includes(c)) || thu800(a)) && !(area==="dist" && flyKid(a)) && !(area==="dist" && typeof NOT_DIST!=="undefined" && NOT_DIST.has(a.id)));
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

/* ---------- Thursday flow + distance warm-up rules ---------- */
const noAnkle = x => String(x).replace(/,?\s*ankling[^,;.]*/ig, "").replace(/:\s*,\s*/, ": ").trim();
function teamLift(ds, lv){   // the weight-room lift Throws + Sprinters do that day (one menu for the room)
  try { const T = window.TH && TH.runBlocks && TH.runBlocks(ds, lv), b = T && T.blocks && T.blocks.find(x => /team lift|primary strength/i.test(x.name)); if (b) { const rx = b.rx.slice();
      // Dec 15 (Coach Witt): distance's own extra on the December B lift (shoulders), never the sprinters'/throwers' extras
      if (ds >= "2026-12-14" && ds <= "2026-12-20" && window.DECB_EXTRA && !rx.some(x => /^Shoulders/.test(x))) rx.push(DECB_EXTRA.dist.join(" "));
      return {name:"Weight room · same lift as Throws + Sprinters", t:"20–25 min", rest:b.rest || "", rx}; } } catch(e) {}
  return null;
}
function distFlow(P, ds, lv){
  if (!P || !P.blocks) return P;
  // Distance warm-up is ALWAYS the full distance warm-up (A-skips, B-skips…), never ankling
  P.blocks = P.blocks.filter(b => !(/^drills/i.test(b.name) && (b.rx||[]).some(x => /ankling/i.test(x))));
  P.blocks.forEach(b => { b.rx = (b.rx||[]).filter(x => !/^\s*ankling\b/i.test(x)).map(noAnkle).filter(Boolean); if (b.tip) b.tip = noAnkle(b.tip); });
  if (P.safety) P.safety = noAnkle(P.safety);
  if (!P.blocks.some(b => /warm-?up/i.test(b.name)) && typeof WARMUPS!=="undefined") P.blocks.unshift({name:"Warm-up · Distance & Mid", t:"15–20 min", rx:wuRx(WARMUPS.distance).filter(x => !/ankling/i.test(x))});
  // Dec 14 (Coach Witt): dated whole-team flow (lift first): real lift time, strides only after the plyos, no "· 8 min" tails
  if (typeof flowFor==="function" && flowFor(ds)) P.blocks.forEach(b => {
    if (/team lift|weight room/i.test(b.name)) { b.name = "Weight room · Team Lift with the Throwers"; b.t = "25–30 min"; }
    if (/warm-?up/i.test(b.name)) { b.rx = (b.rx||[]).filter(x => !/^strides/i.test(x)); b.name = "Warm-up · out of the weight room"; }
    b.rx = (b.rx||[]).map(x => String(x).replace(/\s*·\s*\d+(?:\s*[–-]\s*\d+)?\s*min\s*$/, "")); });
  // Simple run line, no A/B/C or Mid split (Coach Witt). Per-date wording; other days keep the posted groups.
  const RUN = {"2026-12-03":"25–40 min (based on current conditioning) at E pace"};
  if (RUN[ds]) { const isRun = b => b.variants || /\b(easy|aerobic|long)?\s*run\b/i.test(b.name) && !/warm|cool/i.test(b.name);
    const at = P.blocks.findIndex(isRun); if (at >= 0) { P.blocks = P.blocks.filter((b, k) => k===at || !isRun(b)); P.blocks[at] = {name:"Easy run", t:"25–40 min", rx:[RUN[ds]]}; } }
  // Dec 7 (Coach Witt): winter distance sheets always carry the lifts (the team lift if nothing else is posted)
  if (!wrOn() && ds < "2027-02-15" && !P.blocks.some(b => /weight room|team lift|strength|lift/i.test(b.name))) { const T = teamLift(ds, lv); if (T) { T.name = "Weight room · Team Lift"; P.blocks.push(T); } }
  if (wrOn()) {
    let i = P.blocks.findIndex(b => /weight room|team lift|strength/i.test(b.name)), wr = i >= 0 ? P.blocks.splice(i, 1)[0] : teamLift(ds, lv);
    const ad = P.blocks.findIndex(b => /^athletic development/i.test(b.name)); if (wr && ad >= 0) { const A = P.blocks.splice(ad, 1)[0]; wr.rx = wr.rx.concat((A.rx||[]).join(", ").replace(/^[^:]*:\s*/, "").split(/,\s*(?=[A-Z])/).filter(Boolean)); }   // weight-room work stays in the weight room
    if (wr) { wr.tip = ["Start here: weight room with the Throwers while the Sprinters run flys. Light, controlled reps; one easy warm-up set before each lift.", wr.tip].filter(Boolean).join(" ");
      P.blocks.unshift(wr); const w = P.blocks.findIndex(b => /warm-?up/i.test(b.name)); if (w > 1) P.blocks.splice(1, 0, P.blocks.splice(w, 1)[0]);
      if (P.blocks[1] && /warm-?up/i.test(P.blocks[1].name)) P.blocks[1].tip = "Then out of the weight room: full warm-up before the run. " + (P.blocks[1].tip || ""); }
  }
  return P;
}
// Dec 7 (Coach Witt): week of Dec 7 every lift is 3 sets on every run sheet (distance, sprints, throws; HS and JH)
function threeSetWeek(P, ds){
  if (!P || !P.blocks || !(ds >= "2026-12-07" && ds <= "2026-12-13")) return P;
  const lift = b => /weight room|team lift|strength|lift|core|athletic development|throws block/i.test(b.name || "");
  const to3 = x => String(x).replace(/(^|[\s:(·,])(?:1|2)(?:\s*[–-]\s*[23])?(\s*[×x]\s*\d)/g, "$13$2").replace(/(^|[\s:(·,])up to [234](\s*[×x])/ig, "$13$2");
  P.blocks.forEach(b => { if (lift(b)) b.rx = (b.rx||[]).map(to3); });
  return P;
}
function sprFlow(P){
  if (!P || !P.blocks) return P;
  let fi = P.blocks.findIndex(b => /fly|timed thursday/i.test(b.name));
  if (fi < 0 && flyOn()) {
    const w = P.blocks.findIndex(b => /warm-?up/i.test(b.name));
    P.blocks.splice(w + 1, 0, {name:"Timed Thursday: flying 10m", t:"15–20 min", rest:"~3 min between reps", rx:["3 timed reps each, straight from the warm-up","SKLZ Speed Gates Pro: 20m run-in, 10m timed zone, clear runout","Gate misread = rerun","Write all 3 times in the box below; best rep goes in the Hub"], tip:"Full recovery between reps. Every rep max effort."});
    fi = w + 1; P.safety = "Flys: dry surface, clear runout, full recovery between reps (~3 min), stop anyone who's hurting. Weight room: light, controlled reps, never to failure.";
  }
  if (fi >= 0) { P.flys = true; if (wrOn()) { const wr = P.blocks.findIndex((b, i) => i > fi && /weight room|strength/i.test(b.name)); if (wr >= 0) P.blocks[wr].tip = allFly() ? "Optional: weight room with the Throwers after the flys. Light, controlled reps. Not lifting? Done after the cool-down." : ["After flys: weight room with the Throwers if you didn't lift Tuesday. Lifted Tuesday? Optional light lift (2 sets, no soreness), hurdle / HJ / LJ / PV technique, or done.", P.blocks[wr].tip].filter(Boolean).join(" "); } }
  if (allFly()) P.blocks = P.blocks.filter(b => !/technique/i.test(b.name));
  return P;
}
function thrFlow(P){
  if (!P || !P.blocks || !wrOn()) return P;
  const w = P.blocks.find(b => /warm-?up/i.test(b.name)); if (w) w.tip = ["Start in the weight room with the Distance group (Sprinters are out running flys).", w.tip].filter(Boolean).join(" ");
  const x = P.blocks.find(b => /throws block/i.test(b.name)); if (x) x.tip = ["Your time alone in the room: get this done before the Sprinters come in.", x.tip].filter(Boolean).join(" ");
  const t = P.blocks.find(b => /team lift/i.test(b.name)); if (t) t.tip = ["Sprinters who didn't lift Tuesday (plus anyone doing the optional light lift) rejoin here after their flys: same lift, same menu.", t.tip].filter(Boolean).join(" ");
  return P;
}
function flowBox(){
  // Dec 14 (Coach Witt): a dated whole-team order (DAY_FLOW in index.html) wins on its day
  if (typeof flowFor==="function" && flowFor(RS.d)) return `<div class="rs-box"><b>Today's flow:</b> ${flowFor(RS.d).steps.map(([g, t]) => `<b>${esc(g)}:</b> ${esc(t)}`).join(" ")}</div>`;
  if (!wrOn() && !flyOn()) return "";
  if (allFly()) return `<div class="rs-box"><b>Today's flow:</b> <b>Throws</b> start in the weight room. <b>Sprinters + Distance (everyone)</b> do the sprint warm-up drills, then straight into 10m flys (3 reps), then the weight room is optional. No hurdle / LJ / HJ / PV work today.</div>`;
  const runners = typeof DIST_ONLY!=="undefined" && DIST_ONLY.size;   // Dec 9: everyone who runs an 800 does the flies; only 1600/3200-only kids run
  const parts = [wrOn() ? (runners ? "<b>Distance + Throws</b> start in the weight room." : "<b>Throws</b> start in the weight room.") : "", flyOn() ? "<b>Sprinters + every 800 runner</b> do the sprint warm-up, then 10m flys (3 reps)" + (wrOn() ? ", then join the Throws in the weight room." : ".") : "", wrOn() && runners ? "<b>1600/3200-only runners</b> leave the weight room for the full warm-up, then the run." : ""].filter(Boolean);
  return `<div class="rs-box"><b>Today's flow:</b> ${parts.join(" ")}</div>`;
}
function flyGrid(){
  const n = allFly() ? 32 : 12;   // Dec 10: Sprints + Distance on the gates together, so a full page of rows
  return `<div class="rs-h"${allFly() ? ' style="break-before:page;page-break-before:always"' : ""}>10m fly times · 3 trials (best goes in the Hub)${allFly() ? " · Sprints + Distance" : ""}</div>
    <table class="rs-ros rs-fly${allFly() ? " big" : ""}"><thead><tr><th style="width:22px">#</th><th style="width:34%">Name</th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th><th>Best</th></tr></thead><tbody>
      ${Array.from({length:n}, (_, i) => `<tr><td class="ck">${i+1}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>`;
}
function seenKids(ds, lv){   // distance kids who've already been to practice this winter (attendance, or a logged workout)
  const both = ds < "2027-02-15";   // Dec 7 (Coach Witt): HS + JH on one pace list until the Feb 15 split
  const pool = ATHLETES.filter(a => (both || a.level===lv) && (a.cats||[]).some(c => AREAS.dist.cats.includes(c))
    && !(isThu(ds) && typeof planGroup==="function" && !!planGroup(a) && !(typeof DIST_ONLY!=="undefined" && DIST_ONLY.has(a.id))) && !(typeof NOT_DIST!=="undefined" && NOT_DIST.has(a.id)));   // Dec 9: Thursday 800s are with the sprinters
  const att = ((window.HUB_BYKEY||{}).attendance) || {}, from = "2026-12-01", ids = new Set();
  Object.entries(att).forEach(([d, arr]) => { if (d >= from && d <= ds) (arr||[]).forEach(id => ids.add(id)); });
  pool.forEach(a => { if ((a.log||[]).some(l => (l.iso||"") >= from && (l.iso||"") <= ds)) ids.add(a.id); });
  try { Object.entries(SHEET_EXPECT).forEach(([id, until]) => { if (ds <= until) ids.add(id); }); } catch(e) {}   // expected this week (Coach Witt)
  const kids = pool.filter(a => ids.has(a.id));
  const vd = a => { try { const b = athleteVdot(a); return b && b.V ? b.V : 0; } catch(e){ return 0; } };   // higher VDOT = faster E pace
  return {kids: (kids.length ? kids : roster("dist", ds, lv).kids).slice().sort((x,y) => vd(y) - vd(x) || x.name.localeCompare(y.name)), seen: kids.length > 0};
}
function easyOf(a){ try { const e = linePaces(a, "Easy").find(x => x[0]==="Easy"); return e ? String(e[1]).replace(/<[^>]+>/g,"") : ""; } catch(e){ return ""; } }
function paceBox(ds, lv){
  const R = seenKids(ds, lv); if (!R.kids.length) return "";
  return `<div class="rs-h">Easy (E) pace · ${R.seen ? "kids who've been to practice" : "expected kids"}</div>
    <table class="rs-ros"><thead><tr><th>✓</th><th>Name</th><th>Gr</th><th>E pace (fastest → slowest)</th></tr></thead><tbody>
      ${R.kids.map(a => `<tr><td class="ck">☐</td><td><b>${esc(a.name)}</b></td><td>${a.grade ?? ""}</td><td class="mono">${esc(easyOf(a) || "—")}</td></tr>`).join("")}
      ${Array.from({length:3}, () => `<tr><td class="ck">☐</td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>`;
}

/* ---------- no "if limited contact approves" wording on the sheets (Coach Witt, Dec 3) ---------- */
const LC_RE = /limited contact|approv|ihsaa|sport-specific (drills|work|training)|no sprint-specific/i;
function noLC(x){
  let t = String(x||"").replace(/\s*\([^)]*(?:limited contact|approv|ihsaa)[^)]*\)/ig, "");
  const parts = t.split(/(?<=[.!?])\s+/), kept = parts.filter(p => !LC_RE.test(p));
  t = kept.join(" ").replace(/\s*·\s*$/,"").replace(/\s{2,}/g," ").trim();
  return t;
}
function scrubLC(P){
  if (!P) return P;
  ["title","sub","obj","safety"].forEach(k => { if (P[k]) P[k] = noLC(P[k]); });
  if (P.sub) P.sub = P.sub.split(/\s*·\s*/).filter(x => x && !LC_RE.test(x)).join(" · ");
  (P.blocks||[]).forEach(b => { b.name = noLC(b.name) || b.name; b.rx = (b.rx||[]).map(noLC).filter(Boolean); if (b.tip) b.tip = noLC(b.tip); });
  return P;
}

/* ---------- one page ---------- */
function page(area, ds, lv){
  const A = AREAS[area];
  let P = useHubWarmups(area, lv, area==="dist" ? distPlan(ds, lv) : area==="spr" ? (window.SP && SP.runBlocks ? SP.runBlocks(ds, lv, RS.env) : {none:"Sprint plan not loaded"}) : (window.TH && TH.runBlocks ? TH.runBlocks(ds, lv) : {none:"Throws plan not loaded"}));
  P = area==="dist" ? distFlow(P, ds, lv) : area==="spr" ? sprFlow(P) : thrFlow(P);
  P = scrubLC(P);
  P = threeSetWeek(P, ds);
  if (P && P.blocks) P.blocks.forEach(b => { if (/cool-?down/i.test(b.name)) { b.name = "Cool-down"; b.rx = ["General stretching / mobility"]; b.tip = ""; b.rest = ""; } });
  const head = `<h1>BC ${lv==="JH" ? "Junior High" : "High School"} · ${esc(A.n)}</h1>
    <div class="rs-sub">${esc(fmtDay(ds))}${P.title ? " · <b>" + esc(P.title) + "</b>" : ""}${P.sub ? " · " + esc(P.sub) : ""}</div>
    <div class="rs-meta"><span><b>Run by:</b> ____________________</span></div>`;
  if (P.none) return `<section class="sheet rs">${head}<p><b>${esc(P.none)}.</b></p>${foot(P)}</section>`;
  let t = 0;
  const soft = x => { const v = String(x||"").replace(/^~/,""); return v ? "about " + v : ""; };
  const rows = P.blocks.map((b, i) => { t += minOf(b.t) || 5;
    return `<tr><td class="num">${i+1}</td><td class="blk"><b>${esc(b.name)}</b><span>${esc([soft(b.t), b.rest ? "rest " + b.rest : ""].filter(Boolean).join(" · "))}</span></td>
      <td>${(b.rx||[]).length > 1 ? `<ul>${b.rx.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : esc((b.rx||[])[0]||"")}</td></tr>`; }).join("");
  return `<section class="sheet rs">${head}
    ${flowBox()}    ${P.obj ? `<div class="rs-box"><b>Goal today:</b> ${esc(P.obj)}</div>` : ""}
    <div class="rs-h">The session</div>
    <table><thead><tr><th></th><th>Block</th><th>What to do</th></tr></thead><tbody>${rows}</tbody></table>
    ${area==="spr" && P.flys ? flyGrid() : ""}${area==="dist" ? paceBox(ds, lv) : ""}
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
    <div class="rs-h">Notes</div><div class="rs-lines"><div></div><div></div><div></div></div>
`;
}

/* ---------- Practice Sheets mode ---------- */
RS.view = function(modeRow){
  if (!RS.d) { const d = new Date(today); while (![2,4].includes(d.getDay())) d.setDate(d.getDate()+1); RS.d = iso(d); }
  const G = [["dist","Distance & Mid"],["spr","Sprints · Hurdles · Jumps"],["thr","Throws"]];
  const controls = `<div class="panel ed no-print">${modeRow}
      <p style="margin:0">One page per group, start to finish: the blocks in order and exactly what to do in each (reps, rest, cues), plus room for notes. Hand one to each coach.</p>
      <div class="rs-ctl" style="margin-top:8px">
        <label>Day<input type="date" value="${esc(RS.d)}" onchange="RS.d=this.value;RS.fly=null;RS.wr=null;render()"></label>
        <div>${segBtns(RS.lv, [["HS","HS"],["JH","JH"]], "(v=>{RS.lv=v;render()})")}</div>
        <div>${segBtns(RS.env, [["out","Sprints outdoors"],["in","Sprints indoors"]], "(v=>{RS.env=v;render()})")}</div>
        <div>${segBtns(flyOn() ? "y" : "n", [["y","Sprinters: 10m flys first"],["n","No flys"]], "(v=>{RS.fly=v==='y';render()})")}</div>
        <div>${segBtns(wrOn() ? "y" : "n", [["y","Distance + Throws: weight room first"],["n","Normal order"]], "(v=>{RS.wr=v==='y';render()})")}</div>
      </div>
      <div class="ed-row" style="align-items:start;margin-top:8px"><span>Groups</span><div class="combo-picks">${G.map(([k,l]) => `<button type="button" class="pick" aria-pressed="${RS.groups.includes(k)}" onclick="RS.groups=RS.groups.includes('${k}')?RS.groups.filter(x=>x!=='${k}'):['dist','spr','thr'].filter(x=>x==='${k}'||RS.groups.includes(x));render()">${l}</button>`).join("")}</div></div>
      <div class="ed-save"><button type="button" class="btn primary" onclick="window.print()" ${RS.groups.length ? "" : "disabled"}>Print run sheets</button><span class="note" style="margin:0">To save a PDF, choose <b>Save as PDF</b> as the printer.</span></div></div>`;
  const pages = RS.groups.map(g => page(g, RS.d, RS.lv)).join("");
  return controls + `<div class="sheets-wrap"><div class="no-print mlabel" style="margin:0">Preview · ${RS.groups.length} page${RS.groups.length===1?"":"s"}</div>${pages}</div>`;
};
RS._test = {distPlan, distBlocks, page, distFlow};
if (typeof render === "function") render();
})();
