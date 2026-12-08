/**
 * BC Track Hub → Google Sheet research log (Coach Witt, Dec 7 2026)
 *
 * One Google Sheet that fills itself every night with ALL Hub research data:
 *   Visits          every page a kid opened (time, athlete, page)
 *   Active time     every chunk of on-screen time (time, athlete, page, seconds)
 *   Attendance      every practice check-off (date, athlete)
 *   Timed Thursday  every 10m fly session (date, athlete, reps, best, avg MPH, setup)
 *   Athletes        roster lookup (id, name, level, grade, sex, event groups)
 *   Weekly          one row per athlete per week, rebuilt each night from the tabs above
 *
 * Visits and Active time only ADD new rows (nothing is ever deleted), so by May this is the whole season.
 *
 * SETUP (once, about 5 minutes):
 *  1. Make a new Google Sheet (name it "BC Track Hub Research 2026-27").
 *  2. Extensions → Apps Script. Delete what's there, paste this whole file, click Save.
 *  3. Project Settings (gear) → Script Properties → Add property:
 *        COACH_PASSWORD = the coaches password you use to sign in to the Hub
 *  4. Back in the editor, pick "setup" in the function dropdown and click Run. Approve the permissions.
 *     It pulls everything so far and turns on the nightly update (about 2 AM).
 *  Run "syncAll" any time you want it fresh right now.
 */
const HUB = {
  url: "https://bxtxgzwgtbkpikltishx.supabase.co",
  key: "sb_publishable_hiYT9wotOtNiuE2U4SYl3Q_3iP_2pvg",
  coach: "coaches@bctrackhub.com",
  site: "https://ryanwitt2014.github.io/bc-track-hub/index.html",
  tz: "America/Indiana/Indianapolis"
};

function setup() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === "syncAll") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("syncAll").timeBased().everyDays(1).atHour(2).inTimezone(HUB.tz).create();
  syncAll();
}

function syncAll() {
  const token = signIn_();
  const ath = athletes_(token);
  writeAthletes_(ath);
  appendRows_("Visits", ["time_local", "athlete_id", "name", "level", "grade", "page", "own_time", "row_id"], "hub_visits", "id,ath,page,at", token,
    r => [local_(r.at), r.ath, nm_(ath, r.ath), (ath[r.ath] || {}).level || "", (ath[r.ath] || {}).grade || "", pageName_(r.page, ath), ownTime_(r.at) ? 1 : 0, r.id]);
  appendRows_("Active time", ["time_local", "athlete_id", "name", "page", "seconds", "row_id"], "hub_active", "id,ath,page,secs,at", token,
    r => [local_(r.at), r.ath, nm_(ath, r.ath), pageName_(r.page, ath), r.secs, r.id]);
  const data = hubData_(token, ["attendance", "timedthu"]);
  writeAttendance_(data.attendance || {}, ath);
  writeTimed_(data.timedthu || {}, ath);
  writeWeekly_(ath);
  SpreadsheetApp.getActive().getSheetByName("Visits").getRange("J1").setValue("Last updated " + Utilities.formatDate(new Date(), HUB.tz, "MMM d, yyyy h:mm a"));
}

/* ---------- Supabase ---------- */
function signIn_() {
  const pw = PropertiesService.getScriptProperties().getProperty("COACH_PASSWORD");
  if (!pw) throw new Error("Add COACH_PASSWORD in Project Settings → Script Properties first.");
  const r = UrlFetchApp.fetch(HUB.url + "/auth/v1/token?grant_type=password", {method: "post", contentType: "application/json",
    headers: {apikey: HUB.key}, payload: JSON.stringify({email: HUB.coach, password: pw}), muteHttpExceptions: true});
  const j = JSON.parse(r.getContentText());
  if (!j.access_token) throw new Error("Couldn't sign in to the Hub: " + (j.error_description || j.msg || r.getResponseCode()));
  return j.access_token;
}
function get_(token, path) {
  const r = UrlFetchApp.fetch(HUB.url + "/rest/v1/" + path, {headers: {apikey: HUB.key, Authorization: "Bearer " + token}, muteHttpExceptions: true});
  if (r.getResponseCode() >= 300) throw new Error(path.split("?")[0] + ": " + r.getContentText().slice(0, 200));
  return JSON.parse(r.getContentText());
}
function hubData_(token, keys) {
  const rows = get_(token, "hub_data?select=key,value&key=in.(" + keys.join(",") + ")"), out = {};
  rows.forEach(r => out[r.key] = r.value); return out;
}

/* ---------- tabs ---------- */
function sheet_(name, head) {
  const ss = SpreadsheetApp.getActive(); let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold"); sh.setFrozenRows(1); }
  return sh;
}
// Adds only rows newer than the last saved row_id: nothing already saved is touched
function appendRows_(name, head, table, cols, token, map) {
  const sh = sheet_(name, head), idCol = head.indexOf("row_id") + 1, last = sh.getLastRow();
  let maxId = 0; if (last > 1) maxId = Math.max.apply(null, sh.getRange(2, idCol, last - 1, 1).getValues().map(r => +r[0] || 0));
  let rows = [];
  for (let page = 0; page < 200; page++) {
    const got = get_(token, table + "?select=" + cols + "&id=gt." + maxId + "&order=id.asc&limit=1000");
    if (!got.length) break;
    got.filter(r => r.ath && !/^coach/.test(r.ath)).forEach(r => rows.push(map(r)));
    maxId = got[got.length - 1].id;
    if (got.length < 1000) break;
  }
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, head.length).setValues(rows);
}
function writeAthletes_(ath) {
  const head = ["athlete_id", "name", "level", "grade", "sex", "event_groups"], sh = sheet_("Athletes", head);
  const rows = Object.keys(ath).sort().map(id => { const a = ath[id]; return [id, a.name, a.level || "", a.grade == null ? "" : a.grade, a.g || "", (a.cats || []).join("/")]; });
  sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), head.length).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
}
function writeAttendance_(att, ath) {
  const head = ["date", "athlete_id", "name", "level", "grade"], sh = sheet_("Attendance", head), rows = [];
  Object.keys(att).sort().forEach(d => (att[d] || []).forEach(id => rows.push([d, id, nm_(ath, id), (ath[id] || {}).level || "", (ath[id] || {}).grade || ""])));
  sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), head.length).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
}
function writeTimed_(tt, ath) {
  const head = ["date", "test", "athlete_id", "name", "rep1", "rep2", "rep3", "rep4", "best_s", "avg_mph_first3", "run_in", "surface"], sh = sheet_("Timed Thursday", head), rows = [];
  const K = {fly10: 22.3694, g40: 89.4776};
  Object.values((tt && tt.sessions) || {}).sort((a, b) => String(a.d).localeCompare(String(b.d))).forEach(S => {
    Object.keys(S.reps || {}).forEach(id => {
      const reps = S.reps[id] || [], v = reps.map(parseFloat).filter(x => isFinite(x) && x > 0.5);
      if (!v.length) return; const f = v.slice(0, 3), mph = K[S.test] ? f.reduce((t, x) => t + K[S.test] / x, 0) / f.length : "";
      rows.push([S.d, S.test, id, nm_(ath, id), reps[0] || "", reps[1] || "", reps[2] || "", reps[3] || "", Math.min.apply(null, v), mph === "" ? "" : Math.round(mph * 100) / 100, S.runin || "", S.surface || ""]);
    });
  });
  sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), head.length).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
}
// One row per athlete per week (Monday start): visits, days opened, own-time visits, measured + estimated minutes, practices, best fly
function writeWeekly_(ath) {
  const ss = SpreadsheetApp.getActive(), W = {};
  const key = (id, d) => { const m = monday_(d), k = id + "|" + m; return W[k] = W[k] || {id: id, wk: m, v: 0, days: {}, own: 0, secs: 0, prac: 0, fly: null, mph: null, byDay: {}}; };
  rowsOf_(ss.getSheetByName("Visits")).forEach(r => { const d = String(r[0]).slice(0, 10), w = key(r[1], d); w.v++; w.days[d] = 1; if (+r[6]) w.own++; (w.byDay[d] = w.byDay[d] || []).push(new Date(String(r[0]))); });
  rowsOf_(ss.getSheetByName("Active time")).forEach(r => { const d = String(r[0]).slice(0, 10), w = key(r[1], d); w.secs += +r[4] || 0; w.mday = w.mday || {}; w.mday[d] = (w.mday[d] || 0) + (+r[4] || 0); });
  rowsOf_(ss.getSheetByName("Attendance")).forEach(r => { key(r[1], String(r[0]).slice(0, 10)).prac++; });
  rowsOf_(ss.getSheetByName("Timed Thursday")).forEach(r => { if (r[1] !== "fly10") return; const w = key(r[2], String(r[0]).slice(0, 10)); if (w.fly === null || r[8] < w.fly) { w.fly = r[8]; w.mph = r[9]; } });
  const head = ["week_start_mon", "athlete_id", "name", "level", "grade", "sex", "event_groups", "hub_visits", "days_opened", "own_time_visits", "measured_minutes", "est_minutes", "practices_attended", "fly10_best_s", "fly10_avg_mph"];
  const sh = sheet_("Weekly", head);
  const rows = Object.keys(W).map(k => W[k]).filter(w => ath[w.id]).sort((a, b) => a.wk.localeCompare(b.wk) || nm_(ath, a.id).localeCompare(nm_(ath, b.id))).map(w => {
    const md = w.mday || {}, ds = Object.keys(Object.assign({}, w.byDay, md)), est = ds.reduce((t, d) => t + Math.max(md[d] || 0, w.byDay[d] ? estSecs_(w.byDay[d]) : 0), 0), a = ath[w.id];
    return [w.wk, w.id, a.name, a.level || "", a.grade == null ? "" : a.grade, a.g || "", (a.cats || []).join("/"), w.v, Object.keys(w.days).length, w.own,
      Math.round(w.secs / 6) / 10, Math.round(est / 6) / 10, w.prac, w.fly === null ? "" : w.fly, w.mph === null ? "" : w.mph];
  });
  sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), head.length).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
}

/* ---------- helpers ---------- */
function athletes_(token) {   // roster from the Hub page itself, plus anyone added later in the Hub
  const out = {};
  try {
    const html = UrlFetchApp.fetch(HUB.site, {muteHttpExceptions: true}).getContentText();
    const i = html.indexOf("const ATHLETES = ["), j = html.indexOf("\n];", i);
    let txt = html.slice(i + "const ATHLETES = ".length, j + 2).split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n").replace(/,\s*\]/g, "]");
    JSON.parse(txt).forEach(a => out[a.id] = a);
  } catch (e) {}
  try { const add = hubData_(token, ["roster_add"]).roster_add; (Array.isArray(add) ? add : Object.values(add || {})).forEach(a => { if (a && a.id && !out[a.id]) out[a.id] = a; }); } catch (e) {}
  return out;
}
function nm_(ath, id) { if (ath[id] && ath[id].name) return ath[id].name; return String(id || "").replace(/^(hs|jh)-/, "").split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "); }
function pageName_(p, ath) {
  p = String(p || "");
  if (p === "hub") return "Home"; if (p === "my-page") return "Their own page"; if (p === "locked") return "Locked out (no sign-up form)";
  if (p.indexOf("a:") === 0) return "Looked at " + nm_(ath, p.slice(2)); if (p.indexOf("m:") === 0 || p === "meet") return "A meet";
  if (p.indexOf("goal:") === 0) return "Their 0.1% goals"; if (p === "athlete") return "Another athlete";
  return p;
}
function local_(t) { return Utilities.formatDate(new Date(t), HUB.tz, "yyyy-MM-dd HH:mm:ss"); }
function ownTime_(t) { const d = new Date(t), dow = +Utilities.formatDate(d, HUB.tz, "u"), h = +Utilities.formatDate(d, HUB.tz, "H"); return dow >= 6 || h < 15 || h >= 18; }
function monday_(ds) { const d = new Date(ds + "T12:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return Utilities.formatDate(d, HUB.tz, "yyyy-MM-dd"); }
function rowsOf_(sh) { if (!sh || sh.getLastRow() < 2) return []; return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().filter(r => r[0] !== ""); }
// Same estimate as the Hub: time until their next page (max 20 min a page); a 10+ min gap = they left, last page gets 1 min
function estSecs_(times) {
  const t = times.map(x => +x).sort((a, b) => a - b); let s = 0;
  t.forEach((x, i) => { const g = i + 1 < t.length ? (t[i + 1] - x) / 1000 : Infinity; s += g <= 600 ? Math.min(g, 1200) : 60; });
  return s;
}
