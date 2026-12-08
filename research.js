/* BC Track Hub · Research data export (coach only)
   Coach Witt, Dec 7 2026: presenting the Hub's effect on athletes at the IATCCC clinic next year.
   Usage (hub_visits, hub_active) is kept forever in Supabase (nothing deletes it). This adds downloads so a copy
   can be saved off the site each month, and a weekly per-athlete table that lines usage up with attendance and
   Timed Thursday speed. Shown under Coaches → Today → Hub engagement.
   Uses globals from index.html: SB, ATHLETES, engPull, iso, esc, render, canPost, HUB_BYKEY. */
(function(){
"use strict";
const R = window.RESEARCH = {msg:"", busy:false};
const TZ = "America/Indiana/Indianapolis";
const SINCE = "2026-11-01T00:00:00Z";   // before the Hub went live (Nov 2, 2026)
const A = id => ATHLETES.find(a => a.id === id) || {};
const local = t => { const d = new Date(t); return d.toLocaleString("sv-SE", {timeZone: TZ}).replace(" ", "T"); };   // 2026-12-07T19:25:00
const localDate = t => local(t).slice(0, 10);
const hourOf = t => +local(t).slice(11, 13);
const dowOf = ds => new Date(ds + "T12:00:00").getDay();   // 0 = Sun
const monday = ds => { const d = new Date(ds + "T12:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ownTime = t => { const ds = localDate(t), w = dowOf(ds), h = hourOf(t); return w === 0 || w === 6 || h < 15 || h >= 18; };
const cell = v => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (head, rows) => [head.join(","), ...rows.map(r => r.map(cell).join(","))].join("\n");
function save(name, text, type){
  const b = new Blob([text], {type: type || "text/csv"}), u = URL.createObjectURL(b), a = document.createElement("a");
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
const stamp = () => new Date().toISOString().slice(0, 10);
const who = id => { const a = A(id); return [id, a.name || "", a.level || "", a.grade == null ? "" : a.grade, a.g || "", (a.cats || []).join("/")]; };
const WHO = ["athlete_id", "name", "level", "grade", "sex", "event_groups"];

async function pull(){
  const [v, act] = await Promise.all([engPull("hub_visits", "ath,page,at", SINCE), engPull("hub_active", "ath,page,secs,at", SINCE)]);
  return {v: v.filter(x => x.ath && !/^coach/.test(x.ath)), act: act.filter(x => x.ath && !/^coach/.test(x.ath))};
}
// Timed Thursday: best 10m fly per athlete per date, and the average MPH of their first 3 valid reps
function flies(){
  const T = (window.HUB_BYKEY || {}).timedthu, out = {};
  Object.values((T && T.sessions) || {}).forEach(S => { if (!S || S.test !== "fly10") return;
    Object.entries(S.reps || {}).forEach(([id, reps]) => { const v = (reps || []).map(x => parseFloat(x)).filter(x => isFinite(x) && x > 0.5 && x < 5);
      if (!v.length) return; const f = v.slice(0, 3), mph = f.reduce((t, x) => t + 22.3694 / x, 0) / f.length;
      (out[id] = out[id] || []).push({d: S.d, best: Math.min(...v), mph, setup: [S.runin, S.surface].filter(Boolean).join(" ")}); }); });
  return out;
}
function attendance(){ const at = (window.HUB_BYKEY || {}).attendance || {}, by = {};
  Object.entries(at).forEach(([d, ids]) => (ids || []).forEach(id => { (by[id] = by[id] || []).push(d); })); return {by, dates: Object.keys(at).sort()}; }

R.weekly = async function(){
  const {v, act} = await pull(), F = flies(), AT = attendance(), rows = {};
  const key = (id, wk) => { const k = id + "|" + wk; return rows[k] = rows[k] || {id, wk, visits:0, days:new Set(), own:0, mine:0, secs:0, prac:0, fly:[], vv:{}}; };
  v.forEach(x => { const r = key(x.ath, monday(localDate(x.at))); r.visits++; (r.vv[localDate(x.at)] = r.vv[localDate(x.at)] || []).push(x); r.days.add(localDate(x.at)); if (ownTime(x.at)) r.own++; if (x.page === "my-page") r.mine++; });
  act.forEach(x => { key(x.ath, monday(localDate(x.at))).secs += x.secs || 0; });
  Object.entries(AT.by).forEach(([id, ds]) => ds.forEach(d => { key(id, monday(d)).prac++; }));
  Object.entries(F).forEach(([id, L]) => L.forEach(f => { key(id, monday(f.d)).fly.push(f); }));
  const list = Object.values(rows).filter(r => A(r.id).name).sort((a, b) => a.wk.localeCompare(b.wk) || (A(a.id).name || "").localeCompare(A(b.id).name || ""));
  const head = ["week_start_mon", ...WHO, "hub_visits", "days_opened", "own_time_visits", "own_page_visits", "active_minutes", "est_minutes", "practices_attended", "fly10_best_s", "fly10_avg_mph", "fly10_setup"];
  save(`hub-research-weekly-${stamp()}.csv`, csv(head, list.map(r => { const b = r.fly.length ? r.fly.reduce((m, f) => f.best < m.best ? f : m) : null;
    return [r.wk, ...who(r.id), r.visits, r.days.size, r.own, r.mine, (r.secs / 60).toFixed(1), (Object.values(typeof kidDaySecs==="function" ? kidDaySecs(Object.values(r.vv).flat(), act.filter(x => x.ath===r.id && monday(localDate(x.at))===r.wk)) : {}).reduce((s, x) => s + x, 0) / 60).toFixed(1), r.prac, b ? b.best.toFixed(2) : "", b ? b.mph.toFixed(2) : "", b ? b.setup : ""]; })));
  return list.length;
};
R.raw = async function(){
  const {v, act} = await pull();
  save(`hub-visits-raw-${stamp()}.csv`, csv(["time_local", ...WHO, "page", "own_time"], v.map(x => [local(x.at), ...who(x.ath), x.page, ownTime(x.at) ? 1 : 0])));
  setTimeout(() => save(`hub-active-time-raw-${stamp()}.csv`, csv(["time_local", ...WHO, "page", "active_seconds"], act.map(x => [local(x.at), ...who(x.ath), x.page, x.secs]))), 800);
  return v.length + act.length;
};
R.snapshot = function(){
  save(`hub-snapshot-${stamp()}.json`, JSON.stringify({saved: new Date().toISOString(), athletes: ATHLETES, hub: window.HUB_BYKEY || {}}, null, 1), "application/json");
  return 1;
};
R.go = async function(kind){
  if (R.busy) return; R.busy = true; R.msg = "Building the file…"; render();
  try { const n = await R[kind](); R.msg = kind === "snapshot" ? "✓ Snapshot downloaded." : `✓ Downloaded (${n.toLocaleString()} rows).`; }
  catch(e) { R.msg = "✗ " + ((e && e.message) || e); }
  R.busy = false; render();
};
R.html = function(){
  if (typeof canPost === "undefined" || !canPost) return "";
  return `<details style="margin-top:10px"><summary><b>Research data (IATCCC)</b> · downloads + the auto-updating Google Sheet</summary>
    <p class="note" style="margin:6px 0">Every visit and every active minute since the Hub launched is kept in the database; nothing deletes it. The Google Sheet sync (tools/research-sheet-sync.gs) copies it all into one Google Sheet every night, so there's nothing to remember. These downloads are for a quick look any time.</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px">
      <button type="button" class="btn sm primary" onclick="RESEARCH.go('weekly')" ${R.busy ? "disabled" : ""}>Weekly table per athlete</button>
      <button type="button" class="btn sm" onclick="RESEARCH.go('raw')" ${R.busy ? "disabled" : ""}>Raw visits + active time</button>
      <button type="button" class="btn sm" onclick="RESEARCH.go('snapshot')" ${R.busy ? "disabled" : ""}>Full Hub snapshot</button>
    </div>
    <p class="note" style="margin:6px 0 0">Weekly table: one row per athlete per week (Mon start) with visits, days opened, own-time visits, own-page visits, measured and estimated minutes, practices attended and that week's best 10m fly and average MPH. Snapshot: every saved Hub list (results, attendance, Timed Thursday, logs, goals) as of today.</p>
    ${R.msg ? `<p class="note" style="margin:6px 0 0" role="status">${esc(R.msg)}</p>` : ""}</details>`;
};
})();
