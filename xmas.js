/* ---- Christmas Break Challenge (Dec 14 · Coach Witt) ----
   Pop-up for athletes up to 2 times a day (at least 4 hours apart) through Jan 5, plus a card on the Hub home.
   The grade that gets the most new kids signed up wins cookies made by Coach Witt's wife after break.
   - Sign-ups are counted by the NEW kid's grade: a recruit counts once they're on the Hub roster
     (or marked "Joined" on Coaches > Recruiting list).
   - "Said they'll try a practice" checkboxes: kids tick names; each tick saves a row in hub_visits
     (page "try:<id>", un-tick = "untry:<id>"), so no new Supabase setup. Only coaches can read them.
   - Coaches > Today > Break Challenge shows the scoreboard and who agreed to try a practice. */
(function(){
const XM_ID = "xmas-2026";
const XM_UNTIL = new Date(2027, 0, 6);   // through Tue Jan 5
const XM_GAP = 4 * 3600 * 1000;          // 2 pop-ups a day, at least 4 hours apart
// Grade lists. "Name|other name|other name" lets the Hub match a kid who signs up under another spelling.
const L = {
  12: {B:["Rowan Heim","Miles Cooley","Bradley Pitstick","Brennan Lukaszka","Aiden Wetli"],
       G:["Molly Bramer","Rhyan Deno","Abigail Wilson","Kate Cox","Olivia Hardebeck"]},
  11: {B:["DJ Dwenger","Alex Garcia","Logan Ratts","Kyle Schindler","Max Strawsma"],
       G:["Kimber Cruz","Tea Morales","Khloe Goodman","Alexis Butzke","Alexis Dalton","Katterin Muxnay-Coronado|Katterin Muxnay Coronado","Kaylee Garcia-Castellanos|Kaylee Garcia Castellanos"]},
  10: {B:["Aiden Zimmerman","Hudson Gretencord","Thatcher Heim","Kelhar Schoen","James Stahl"],
       G:["Sarah Barr","Monse Marcial|Monserrat Marcial","Adalynn Keller","Hannah Wetli","Letty Spurr"]},
  9:  {B:["Lucas Bauer","Matthew Beushausen","Kener Muxnay Coronado|Kener Muxnay-Coronado|Kener Coronado","Raylan Fultz","Tucker Gretencord","David Daugherty|David Daughertry","Cooper Krug","Haven Potter"],
       G:["Millie Heim","Leighton Heim","Leora Walter","Maggie Widmer|Margaret Widmer","Allie Gross","Kynlie Hesh","Haven Holscher"]},
  8:  {B:["Lucas Bowman","Kasen Goodman","Jaxson Johnson","Christian Terrell","Beckett Butler"],
       G:["Darby Reynolds","Darcy Farrar","Josie Elliot|Josie Elliott","Sienna Ziembo","Aubrey Munson","Sophia Carlile","Zurenity Walter"]},
  7:  {B:["Landon DeBlaso|Landon Deblaso","Easton Foster","Jackson Senesac","Javari McClelland","Brody Martin","Hank Muller","Abe Heim","Cole Nally"],
       G:["Willow Carson","Emma Goley","Kelisse Hardin","Brooklyn Ratts","Twyla Werkowski","Olivia Rogers","Paisley Burton"]},
  6:  {B:["Archer Anton","Tyler Graden","Jacob Bauer","Kyler Stillbower"],
       G:["Rylee Carlile","Nora Rogers","Ella Jessie","Keirsten Dolton","Emilee Walker"]}
};
const GRADES = [12, 11, 10, 9, 8, 7, 6];
const norm = s => String(s||"").toLowerCase().replace(/[^a-z]/g, "");
const slug = s => String(s).toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
const KIDS = [];
GRADES.forEach(gr => ["B","G"].forEach(g => L[gr][g].forEach(n => { const names = n.split("|"); KIDS.push({id: slug(names[0]), name: names[0], keys: names.map(norm), gr, g}); })));
const ord = n => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
const SHARE = "Come run track with me at Benton Central! 🦬 No commitment: come try a practice, or race me at Timed Thursday. Sign up here: ";

function joined(k){
  try {
    if (ATHLETES.some(a => k.keys.includes(norm(a.name)) || (a.aka||[]).some(x => k.keys.includes(norm(x))))) return true;
    const list = (typeof REC !== "undefined" && REC && REC.list) || [];
    return list.some(r => r.status === "joined" && (r.id === k.id || k.keys.includes(norm(r.name))));
  } catch(e) { return false; }
}
function board(){
  const b = GRADES.map(gr => { const ks = KIDS.filter(k => k.gr === gr); return {gr, n: ks.filter(joined).length, of: ks.length}; });
  return b.slice().sort((x, y) => y.n - x.n || y.gr - x.gr);
}
const isOn = () => new Date() < XM_UNTIL;
const athlete = () => { try { return (typeof meA === "function" && meA()) || null; } catch(e) { return null; } };
const isCoachView = () => !!(canPost || coachOK() || /^(coach:|c:)/.test(me||""));

// What this phone has ticked (so the boxes stay ticked); the real record is in hub_visits.
let TRY = {}; try { TRY = JSON.parse(localStorage.getItem("hub-xm-try") || "{}") || {}; } catch(e) { TRY = {}; }
const S = {open: null, msg: ""};

function tick(id, on){
  const a = athlete();
  if (!a) { S.msg = "Pick your name on the Hub home first, so Coach Witt knows who brought them."; paint(); return; }
  TRY[id] = !!on; try { localStorage.setItem("hub-xm-try", JSON.stringify(TRY)); } catch(e) {}
  try { if (SB) SB.from("hub_visits").insert({ath: a.id, page: ((on ? "try:" : "untry:") + id).slice(0, 40)}).then(r => { if (r && r.error) console.warn("xmas try", r.error.message); }, () => {}); } catch(e) {}
  const k = KIDS.find(x => x.id === id);
  S.msg = on ? `✓ Saved: ${k ? k.name : ""} said they'll try a practice. Coach Witt will see it.` : `Unchecked ${k ? k.name : ""}.`;
  paint();
}
async function share(){
  const text = SHARE + SIGNUP_FORM_URL;
  try { if (navigator.share) { await navigator.share({text}); return; } } catch(e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); S.msg = "✓ Copied! Paste it in a text or Snapchat."; }
  catch(e) { S.msg = "Copy this: " + text; }
  paint();
}

function body(){
  const a = athlete(), mine = a && a.grade ? +a.grade : null;
  if (S.open === null) S.open = {[mine && L[mine] ? mine : 12]: true};
  const B = board(), top = B[0];
  const chips = B.map(x => `<span class="xm-chip${top.n > 0 && x.n === top.n ? " lead" : ""}${x.gr === mine ? " mine" : ""}">${ord(x.gr)} <b>${x.n}</b></span>`).join("");
  const grade = gr => {
    const open = !!S.open[gr], ks = KIDS.filter(k => k.gr === gr), done = ks.filter(joined).length;
    const row = k => { const j = joined(k);
      return `<li class="${j ? "xm-in" : ""}"><span>${esc(k.name)}${j ? ` <b class="xm-ok">✓ Signed up</b>` : ""}</span>
        ${j ? "" : `<label class="xm-try"><input type="checkbox" ${TRY[k.id] ? "checked" : ""} onchange="XM.tick('${k.id}',this.checked)"> Will try a practice</label>`}</li>`; };
    return `<div class="xm-gr${open ? " open" : ""}"><button type="button" class="xm-gh" aria-expanded="${open}" onclick="XM.tog(${gr})">
        <span><b>${ord(gr)} grade</b>${gr === mine ? " · your grade" : ""}</span><span class="muted">${done} of ${ks.length} signed up ${open ? "▴" : "▾"}</span></button>
      ${open ? `<div class="xm-cols"><div><div class="xm-h">Boys</div><ul>${ks.filter(k => k.g === "B").map(row).join("")}</ul></div>
        <div><div class="xm-h">Girls</div><ul>${ks.filter(k => k.g === "G").map(row).join("")}</ul></div></div>` : ""}</div>`; };
  return `<div class="eyebrow">Coach Witt · ends Tue, Jan 5</div>
    <h2 id="xm-t">🎄 Christmas Break Challenge</h2>
    <p class="xm-prize">The grade that gets the <b>most new kids signed up</b> wins <b>cookies made by Coach Witt's wife</b> when we're back from break! 🍪</p>
    <div class="xm-board">${chips}</div>
    <p class="note" style="margin:0 0 10px">Scores count by the new kid's grade, so get your own grade out here.</p>
    <ul class="xm-how"><li>🏃 Invite them to a practice</li><li>⏱️ Challenge them to a Timed Thursday</li><li>👍 <b>No commitment required.</b> Just come try it.</li></ul>
    <div class="xm-btns"><a class="btn primary" href="${esc(SIGNUP_FORM_URL)}" target="_blank" rel="noopener">Sign-up form ↗</a><button type="button" class="btn" onclick="XM.share()">Share invite 📋</button></div>
    ${S.msg ? `<p class="xm-msg">${esc(S.msg)}</p>` : ""}
    <h3 style="margin:14px 0 4px">Who can you bring?</h3>
    <p class="note" style="margin:0 0 8px">Check the box when someone says they'll try a practice (even if they're not joining yet).${a ? "" : " Pick your name on the Hub home first."}</p>
    ${(mine && L[mine] ? [mine, ...GRADES.filter(g => g !== mine)] : GRADES).map(grade).join("")}`;
}
function paint(){
  const c = document.querySelector("#xmpop .xm-card"); if (c) { const st = c.scrollTop; c.innerHTML = body() + `<div class="ndg-btns" style="margin-top:12px"><button type="button" class="btn primary" onclick="XM.close()">Done</button></div>`; c.scrollTop = st; }
  if (location.hash === "" || location.hash === "#hub") { try { const h = document.querySelector(".xm-home"); if (h) h.outerHTML = XM.hubCard(); } catch(e) {} }
}
function show(){
  if (document.getElementById("xmpop")) return;
  S.msg = "";
  const el = document.createElement("div"); el.id = "xmpop";
  el.innerHTML = `<div class="ndg-card xm-card" role="dialog" aria-modal="true" aria-labelledby="xm-t"></div>`;
  document.body.appendChild(el);
  el.addEventListener("click", e => { if (e.target === el) XM.close(); });
  paint();
}
function maybe(){
  try {
    if (!isOn() || isCoachView() || !athlete()) return;
    if (typeof lockId === "function" && lockId()) return;
    if (document.getElementById("xmpop")) return;
    if (document.getElementById("nudge") || document.getElementById("filmpop") || document.querySelector("#hub-lock:not(:empty)")) { setTimeout(maybe, 15000); return; }
    const d = new Date(), day = d.getFullYear() + "-" + (d.getMonth()+1) + "-" + d.getDate();
    let st = {}; try { st = JSON.parse(localStorage.getItem("hub-xm") || "{}") || {}; } catch(e) {}
    if (st.id !== XM_ID || st.d !== day) st = {id: XM_ID, d: day, n: 0, t: 0};
    if (st.n >= 2 || (st.n && Date.now() - st.t < XM_GAP)) return;
    st.n++; st.t = Date.now(); try { localStorage.setItem("hub-xm", JSON.stringify(st)); } catch(e) {}
    show();
    try { if (SB) SB.from("hub_visits").insert({ath: athlete().id, page: "xmas:shown"}).then(() => {}, () => {}); } catch(e) {}
  } catch(e) {}
}

// ---- Coaches > Today > Break Challenge ----
const C = {state: "idle", rows: [], err: "", at: 0};
async function load(){
  if (!SB || !canPost) return;
  C.state = "loading";
  try { const r = await withTimeout(SB.from("hub_visits").select("ath,page,at").or("page.like.try:%,page.like.untry:%").order("at", {ascending: true}).limit(5000), 15000);
    if (r.error) throw r.error; C.rows = r.data || []; C.state = "ok"; C.at = Date.now();
  } catch(e) { C.state = "err"; C.err = (e && e.message) || String(e); }
  if (location.hash === "#coaches") render();
}
function coachTab(){
  if (C.state === "idle" || (C.state === "ok" && Date.now() - C.at > 300000)) { setTimeout(load, 0); if (C.state === "idle") C.state = "loading"; }
  const nm = id => (ATHLETES.find(a => a.id === id) || {}).name || id;
  // latest tick/untick per (athlete, recruit)
  const last = {}; C.rows.forEach(r => { const on = r.page.startsWith("try:"), rid = r.page.slice(on ? 4 : 6); last[r.ath + "|" + rid] = {ath: r.ath, rid, on, at: r.at}; });
  const by = {}; Object.values(last).filter(x => x.on).forEach(x => (by[x.rid] = by[x.rid] || []).push(x));
  const B = board();
  const tries = KIDS.filter(k => by[k.id]);
  return `<p class="lede" style="margin:0 0 8px">Grade with the most new sign-ups wins cookies. Pop-up runs 2× a day for athletes through Jan 5.</p>
    <div class="tbl"><table><thead><tr><th>Place</th><th>Grade</th><th>Signed up</th><th>Will try a practice</th></tr></thead><tbody>
    ${B.map((x, i) => `<tr><td>${i + 1}</td><td>${ord(x.gr)}</td><td><b>${x.n}</b> of ${x.of}</td><td>${KIDS.filter(k => k.gr === x.gr && by[k.id] && !joined(k)).length}</td></tr>`).join("")}</tbody></table></div>
    <h3 style="margin:14px 0 6px">Said they'll try a practice</h3>
    ${C.state === "err" ? `<p class="ed-msg err">Couldn't load: ${esc(C.err)}</p>` : C.state === "loading" && !C.at ? `<p class="note">Loading…</p>`
      : tries.length ? `<div class="tbl"><table><thead><tr><th>Kid</th><th>Grade</th><th>Checked by</th><th>Signed up?</th></tr></thead><tbody>
        ${tries.sort((x, y) => y.gr - x.gr || x.name.localeCompare(y.name)).map(k => `<tr><td><b>${esc(k.name)}</b></td><td>${ord(k.gr)} ${k.g === "B" ? "boys" : "girls"}</td>
          <td>${by[k.id].map(x => `${esc(nm(x.ath))} <span class="muted">· ${esc(typeof visAgo === "function" ? visAgo(x.at) : "")}</span>`).join("<br>")}</td><td>${joined(k) ? "✓" : ""}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="note">Nobody checked yet.</p>`}
    <p style="margin:10px 0 0"><button type="button" class="btn sm" onclick="XM.load()">${C.state === "loading" ? "Refreshing…" : "Refresh"}</button> <button type="button" class="btn sm" onclick="XM.preview()">Preview the pop-up</button></p>
    <p class="note" style="margin:8px 0 0">A recruit counts as signed up once they're on the Hub roster or marked "Joined" on the Recruiting list. Send new sign-ups to Claude to add them.</p>`;
}

window.XM = {
  tick, share, load, coachTab,
  tog(gr){ S.open = Object.assign({}, S.open, {[gr]: !S.open[gr]}); paint(); },
  close(){ const el = document.getElementById("xmpop"); if (el) el.remove(); },
  open(){ show(); },
  preview(){ show(); },
  hubCard(){
    if (!isOn()) return "";
    const B = board(), top = B[0], a = athlete();
    return `<section class="panel xm-home"><div class="bar"><div><div class="eyebrow">Ends Tue, Jan 5</div><h2 style="margin:0">🎄 Christmas Break Challenge</h2></div>
      <button type="button" class="btn primary sm" onclick="XM.open()">Open</button></div>
      <p style="margin:8px 0 6px">Most new kids signed up wins cookies from Coach Witt's wife. 🍪${a && a.grade ? ` Bring your ${ord(+a.grade)} graders!` : ""}</p>
      <div class="xm-board">${B.map(x => `<span class="xm-chip${top.n > 0 && x.n === top.n ? " lead" : ""}${a && x.gr === +a.grade ? " mine" : ""}">${ord(x.gr)} <b>${x.n}</b></span>`).join("")}</div></section>`;
  }
};
setTimeout(maybe, 8000);
window.addEventListener("hashchange", () => setTimeout(maybe, 1200));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(maybe, 1500); });
})();
