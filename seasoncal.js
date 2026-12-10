/* BC Track Hub · Sprint season calendar (Dec 10, 2026 · Coach Witt). Tony Holler / Feed the Cats traffic light:
   GREEN = rest / recovery / low day · YELLOW = speed (Timed Thursday, X-Factor / starts Tuesday) · RED = meet · DARK RED = lactate workout on a non-meet day.
   Sprinters only. Built from SCHEDULE (meets) and SP_LAC (Holler lactate days in sprint2.js), so date changes flow through.
   Shown in Coaches → Today → Sprint season calendar. Uses index.html globals (SCHEDULE, parseD, iso, esc). */
(function(){
"use strict";
const SC = window.SCAL = {lv: "HS"};
try { SC.lv = localStorage.getItem("hub-scal-lv") || "HS"; } catch(e) {}
const CFG = {
  HS: {start:"2026-12-01", end:"2027-05-31", label:"High school sprinters"},
  JH: {start:"2026-12-08", end:"2027-05-31", label:"Junior high sprinters (7th–8th from Dec 8, 6th from Jan 5)"}};
const BREAK = ["2026-12-21", "2027-01-03"];   // winter break: no team practices
const INSEASON = "2027-02-15";                // official start: sprinters + JH full time Mon–Fri
const add = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return iso(d); };
const short = m => String(m.meet).replace(/\s*\*[^*]*\*\s*/g, " ").replace(/\((Indoor|Boys\/Girls)\)/gi, "").replace(/\s+/g, " ").trim();

function build(lv){
  const C = CFG[lv], meets = {}, lac = {};
  (typeof SCHEDULE !== "undefined" ? SCHEDULE : []).filter(m => m.level === lv).forEach(m => (meets[m.date] = meets[m.date] || []).push(m));
  (window.SP_LAC || []).filter(x => x.lv === lv).forEach(x => { lac[x.d] = x; });
  const day = {};
  for (let s = C.start; s <= C.end; s = add(s, 1)) {
    const dow = parseD(s).getDay(), M = meets[s], L = lac[s], ins = s >= INSEASON;
    let c = "g", t = "", tip = "";
    if (M) { c = "r"; t = M.map(short).join(" + "); tip = "Meet (counts as lactate work): " + M.map(m => m.meet + (m.notes ? " · " + m.notes : "")).join(" + "); }
    else if (L) { c = "l"; t = "Lactate: " + L.t.replace(/\s*\(.*\)/, ""); tip = L.t + " · " + L.why; }
    else if (s >= BREAK[0] && s <= BREAK[1]) { t = dow === 1 ? "Break" : ""; tip = "Winter break: no team practices, athlete-led optional work only"; }
    else if (meets[add(s, -1)] || lac[add(s, -1)]) { t = "Recover"; tip = "Day after a " + (meets[add(s, -1)] ? "meet" : "lactate workout") + ": easy, warm-up, drills, mobility"; }
    // Dec 10 (Coach Witt, "as Holler as possible"): in Holler's two-meet week the day before a meet is a speed day
    // (Mon high · Tue meet · Wed recovery · Thu high · Fri meet · Sat rest). The day AFTER is the sprint holiday (above).
    else if (meets[add(s, 1)] && dow !== 0 && dow !== 6) { c = "y"; t = dow === 4 ? "Timed Thursday" : "Speed"; tip = (dow === 4 ? "Timed Thursday" : "Speed day") + " before a meet: low volume, full rest (Holler: the day before a meet is a speed day; the day after is the sprint holiday)"; }
    else if (meets[add(s, 1)]) { t = ""; tip = "Rest (meet tomorrow)"; }
    else if (dow === 4) { c = "y"; t = "Timed Thursday"; tip = "Timed Thursday: 10m flies on the gates. Record, Rank, Publish"; }
    else if (dow === 2) { c = "y"; t = "X-Factor"; tip = ins ? "X-Factor: plyos, hurdle mobility, new explosive drills" : "Starts + X-Factor + technique"; }
    // Dec 10 (Coach Witt: "get closer to Holler's %": alactic 39 · lactate 21 · off 40). In season, weeks without a meet:
    // Mon speed · Tue X-Factor · Wed off · Thu Timed Thursday · Fri X-Factor. Meet-week rules above win.
    else if (ins && dow === 1) { c = "y"; t = "Speed"; tip = "Speed day: starts, acceleration, max velocity"; }
    else if (ins && dow === 5) { c = "y"; t = "X-Factor"; tip = "X-Factor: plyos, hurdle mobility, new explosive drills"; }
    else if (dow === 0 || dow === 6) { t = ""; tip = "Rest"; }
    else { t = ins ? "Off" : ""; tip = ins ? "Off day (optional mobility)" : "Athlete-led home session (low)"; }
    day[s] = {c, t, tip};
  }
  return day;
}

function monthHTML(y, m, day, today){
  const first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;   // Monday first
  let cells = ""; for (let i = 0; i < lead; i++) cells += `<div class="sc-d sc-x"></div>`;
  for (let d = 1; d <= n; d++) { const s = iso(new Date(y, m, d)), o = day[s];
    cells += o ? `<div class="sc-d sc-c${o.c}${s === today ? " sc-now" : ""}" title="${esc(o.tip)}"><b>${d}</b><span>${esc(o.t)}</span></div>` : `<div class="sc-d sc-x"><b>${d}</b></div>`; }
  return `<div class="sc-m"><h3>${first.toLocaleDateString("en-US", {month:"long", year:"numeric"})}</h3>
    <div class="sc-g">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x => `<div class="sc-h">${x}</div>`).join("")}${cells}</div></div>`;
}

const CSS = `.sc-leg{display:flex;flex-wrap:wrap;gap:8px 14px;margin:6px 0 10px;font-size:13px}.sc-leg i{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:5px}
.sc-ms{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}.sc-m h3{margin:0 0 6px;font-size:15px}
.sc-g{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}.sc-h{font-size:11px;font-weight:700;text-align:center;color:var(--muted,#666)}
.sc-d{min-height:52px;border-radius:5px;padding:3px 4px;font-size:10px;line-height:1.2;overflow:hidden;border:1px solid transparent}.sc-d b{display:block;font-size:12px}
.sc-d.sc-cg{background:#d6efd8;color:#123d17}.sc-d.sc-cy{background:#ffe680;color:#4a3b00}.sc-d.sc-cl{background:#c62828;color:#fff}.sc-d.sc-cr{background:#f4a3a3;color:#5a0d0d}.sc-d.sc-x{background:transparent;color:var(--muted,#999)}
.sc-d.sc-now{border:2px solid #004631}.sc-tot{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 10px}.sc-tot div{padding:6px 10px;border-radius:6px;font-size:13px}
@media print{.sc-d{min-height:44px}.sc-ms{grid-template-columns:repeat(3,1fr)}}`;
const LEG = `<div class="sc-leg"><span><i style="background:#d6efd8"></i><b>Green</b> · rest / recovery / low day</span><span><i style="background:#ffe680"></i><b>Yellow</b> · speed (Timed Thursday, speed Monday, X-Factor)</span><span><i style="background:#f4a3a3"></i><b>Red</b> · meet</span><span><i style="background:#c62828"></i><b>Dark red</b> · lactate workout (no meet)</span></div>`;

function cal(lv){
  const day = build(lv), C = CFG[lv], today = iso(new Date()), cnt = {g:0, y:0, r:0, l:0};
  Object.values(day).forEach(o => cnt[o.c]++);
  const a = parseD(C.start), b = parseD(C.end); let months = "";
  for (let y = a.getFullYear(), m = a.getMonth(); y < b.getFullYear() || (y === b.getFullYear() && m <= b.getMonth()); m === 11 ? (y++, m = 0) : m++) months += monthHTML(y, m, day, today);
  return {months, cnt};
}

SC.set = v => { SC.lv = v; try { localStorage.setItem("hub-scal-lv", v); } catch(e) {} render(); };
SC.print = () => { const {months} = cal(SC.lv), w = window.open("", "_blank"); if (!w) return;
  w.document.write(`<!doctype html><html><head><title>BC ${SC.lv} sprint season calendar</title><style>body{font-family:system-ui,sans-serif;margin:16px;--muted:#666}${CSS}.sc-ms{grid-template-columns:repeat(3,1fr)}</style></head><body>
    <h1 style="margin:0;font-size:20px">Benton Central ${SC.lv} sprinters · 2026–27 season</h1>${LEG}<div class="sc-ms">${months}</div><script>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close(); };
SC.coachTab = function(){
  const {months, cnt} = cal(SC.lv);
  return `<style>${CSS}</style>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><div class="seg" role="group">${["HS","JH"].map(v => `<button type="button" aria-pressed="${SC.lv === v}" onclick="SCAL.set('${v}')">${v === "HS" ? "High School" : "Junior High"}</button>`).join("")}</div>
      <button type="button" class="btn sm" onclick="SCAL.print()">Print</button></div>
    ${LEG}
    <div class="sc-tot"><div style="background:#ffe680">${cnt.y} speed days</div><div style="background:#c62828;color:#fff">${cnt.l} lactate workouts</div><div style="background:#f4a3a3">${cnt.r} meet days</div><div style="background:#d6efd8">${cnt.g} green days</div></div>
    <div class="sc-ms">${months}</div>
    <p class="note" style="margin:8px 0 0">${esc(CFG[SC.lv].label)}. Meets come from the Schedule and lactate days from the Holler lactate plan, so changing a date there updates this calendar. The day after a meet or lactate workout is always green (Holler&#39;s sprint holiday). The day before a meet is a speed day, like Holler&#39;s two-meet week: Mon speed · Tue meet · Wed recovery · Thu speed · Fri meet · Sat rest. In-season weeks with no meet: Mon speed · Tue X-Factor · Wed off · Thu Timed Thursday · Fri X-Factor. Tap or hover a day for details.</p>`;
};
})();
