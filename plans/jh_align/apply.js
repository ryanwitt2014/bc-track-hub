/* JH 6–12 alignment: apply patch.json to the posted plan (hub_data "workouts"). JH lines only.
   Run in the hub page as a signed-in coach:  window._RAW = <workouts array>; window._PATCH = <patch.json>; then eval this file.
   Leaves window._NEW (patched copy) and returns a JSON report. Saving is a separate, explicit step. */
(() => {
const P = window._PATCH, W = JSON.parse(JSON.stringify(window._RAW));
const DN = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const add = (s, n) => { const [y,m,d] = s.split("-").map(Number); const t = new Date(Date.UTC(y, m-1, d + n)); return t.toISOString().slice(0,10); };
const DAYS = {}; W.forEach(w => (w.days||[]).forEach(d => { (DAYS[add(w.start, DN.indexOf(d.day))] = DAYS[add(w.start, DN.indexOf(d.day))] || []).push(d); }));
const rep = {set:0, cleared:0, ops:0, opMiss:[], swaps:0, combo:0, focusFix:0, gfdel:0, missingDate:[], dupDate:[], hsSame:null};
const G = {D:"Distance", M:"Mid Distance"};
const one = date => { const a = DAYS[date]; if (!a) { rep.missingDate.push(date); return null; } if (a.length > 1) rep.dupDate.push(date); return a[0]; };
// fingerprint of everything that is NOT junior high (must not change)
const hsPrint = Ws => JSON.stringify(Ws.map(w => ({s:w.start, d:(w.days||[]).map(d => ({day:d.day,
  g:Object.fromEntries(Object.entries(d.groups||{}).map(([k,a]) => [k, a.filter(i => i.lv!=="JH")])),
  c:(d.combos||[]).map(c => ({g:c.groups, i:c.items.filter(i => i.lv!=="JH")})), a:(d.all||[]).filter(i => i.lv!=="JH"),
  f: typeof d.focus==="object" && d.focus ? d.focus.HS : d.focus, sh:(d.sess||{}).HS || null,
  gf:Object.fromEntries(Object.entries(d.gfocus||{}).filter(([k]) => !k.startsWith("JH "))) }))})));
const before = hsPrint(W);
const setFocus = (d, v) => { if (v == null) { if (d.focus && typeof d.focus==="object") delete d.focus.JH; return; }
  if (!d.focus || typeof d.focus!=="object") d.focus = {HS: typeof d.focus==="string" ? d.focus : "", JH: v}; else d.focus.JH = v; };
const setGf = (d, k, v) => { d.gfocus = d.gfocus || {}; if (v == null) delete d.gfocus[k]; else d.gfocus[k] = v; };
const jhOf = (d, g) => ((d.groups||{})[g]||[]).filter(i => i.lv==="JH");
const putJH = (d, g, lines) => { d.groups = d.groups || {}; d.groups[g] = (d.groups[g]||[]).filter(i => i.lv!=="JH").concat(lines.map(t => ({t, lv:"JH"}))); };

// 1. full replacements (winter)
P.set.forEach(s => { const d = one(s.date); if (!d) return;
  putJH(d, G.D, s.D); putJH(d, G.M, s.M);
  setFocus(d, s.focus); setGf(d, "JH Distance", s.D.length ? s.gfD : null); setGf(d, "JH Mid Distance", s.M.length ? s.gfM : null);
  d.sess = d.sess || {}; if (s.sess) d.sess.JH = s.sess; else delete d.sess.JH;
  if (s.D.length || s.M.length) rep.set++; else rep.cleared++; });
// 2. targeted line edits (on the original dates, before swaps)
P.ops.forEach(o => { const d = one(o.date); if (!d) return; const g = G[o.g]; const arr = (d.groups||{})[g] || [];
  const i = arr.findIndex(it => it.lv==="JH" && it.t.startsWith(o.match));
  if (i < 0) { rep.opMiss.push(o.date + " " + o.g + " " + o.op + " " + o.match.slice(0,30)); return; }
  if (o.op==="remove") arr.splice(i, 1); else if (o.op==="replace") arr[i] = {t:o.new, lv:"JH"}; else arr.splice(i+1, 0, {t:o.new, lv:"JH"});
  rep.ops++; });
// 3. swaps: JH lines, JH focus, JH group focus and session title travel together (the week label / objective stay with the date)
P.swap.forEach(([a, b]) => { const A = one(a), B = one(b); if (!A || !B) return;
  [G.D, G.M].forEach(g => { const la = jhOf(A, g).map(i => i.t), lb = jhOf(B, g).map(i => i.t); putJH(A, g, lb); putJH(B, g, la); });
  const fa = (A.focus||{}).JH, fb = (B.focus||{}).JH; setFocus(A, fb); setFocus(B, fa);
  ["JH Distance","JH Mid Distance"].forEach(k => { const x = (A.gfocus||{})[k], y = (B.gfocus||{})[k]; setGf(A, k, y); setGf(B, k, x); });
  const ta = ((A.sess||{}).JH||{}).title, tb = ((B.sess||{}).JH||{}).title; if (A.sess && A.sess.JH) A.sess.JH.title = tb; if (B.sess && B.sess.JH) B.sess.JH.title = ta;
  rep.swaps++; });
// 4. combined sprint workout: JH wording fixes
Object.values(DAYS).flat().forEach(d => (d.combos||[]).forEach(c => c.items.forEach(it => { if (it.lv!=="JH") return;
  P.combo.forEach(r => { if (it.t===r.from) { it.t = r.to; rep.combo++; } }); })));
// 5. JH day label must describe every JH group's work (e.g. May 19: distance "Easy or rest" but sprinters have a tune-up)
Object.entries(DAYS).forEach(([date, ds]) => ds.forEach(d => { const gf = d.gfocus||{}, f = (d.focus||{}).JH, sp = gf["JH Sprints"];
  P.gfdel.forEach(k => { if (k in gf) { delete gf[k]; rep.gfdel++; } });
  if (!f || !sp || date < "2027-02-15") return;
  const norm = s => String(s).toLowerCase().replace(/[^a-z]/g, "");
  if (norm(f)===norm(sp) || (/^meet/i.test(f) && /^meet/i.test(sp)) || / · /.test(f) && /\(distance\)/.test(f)) return;
  setFocus(d, `${f} (distance) · ${sp} (sprints/jumps)`); rep.focusFix++; }));
rep.hsSame = hsPrint(W) === before;
window._NEW = W; return JSON.stringify(rep);
})()
