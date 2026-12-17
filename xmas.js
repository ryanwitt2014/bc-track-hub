/* ---- Christmas Break Challenge (Dec 14 · Coach Witt) ----
   Pop-up for athletes up to 2 times a day (at least 4 hours apart) through Jan 7, plus a card on the Hub home.
   The grade that gets the most new kids signed up wins cookies made by Coach Witt's wife after break.
   - Sign-ups are counted by the NEW kid's grade: a recruit counts once they're on the Hub roster
     (or marked "Joined" on Coaches > Recruiting list).
   - "Said they'll try a practice" checkboxes: kids tick names; each tick saves a row in hub_visits
     (page "try:<id>", un-tick = "untry:<id>"), so no new Supabase setup. Only coaches can read them.
   - Coaches > Today > Break Challenge shows the scoreboard and who agreed to try a practice. */
(function(){
const XM_ID = "xmas-2026";
const XM_UNTIL = new Date(2027, 0, 8);   // through Thu Jan 7 (no school Jan 5)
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
// Everyone already on the roster when the challenge started (Dec 14). They don't count as new sign-ups and
// don't show on the recruit list. Plus a copy saved to hub_data "xmas_base" the first time a coach opens the
// Hub during the challenge (catches kids added from the Hub that aren't in this file).
const BASE0 = new Set(["hs-dominic-dean", "hs-matthew-drake", "hs-sam-fleming", "hs-alex-glotzbach", "hs-matthew-mckinnis", "hs-parker-vanallen", "hs-bransen-jones", "hs-otoniel-padilla-aquino", "hs-kayden-wade", "hs-kian-yeary", "hs-carson-brost", "hs-ethan-hood", "hs-adler-payne", "hs-ezreall-roberson", "hs-matthew-vanderwall", "hs-beau-budreau", "hs-landon-dennis", "hs-gideon-fisher", "hs-gabe-holt", "hs-chris-ingram", "hs-gabe-ingram", "hs-elijah-justice", "hs-jacob-pitstick", "hs-olive-budreau", "hs-laurana-dillon", "hs-kendall-gephart", "hs-azlee-reynolds", "hs-zoe-butzke", "hs-veda-duttlinger", "hs-ava-hands", "hs-loralei-rayman", "hs-paige-renfrow", "hs-briseis-dean", "hs-cecelia-fisher", "hs-harlo-holder", "hs-cailey-jones", "hs-sarah-lambeck", "hs-brianna-mendoza", "hs-emily-mullendore", "hs-kenzie-oswald", "hs-maggie-rayman", "hs-riley-sowders", "hs-morgan-chapman", "hs-delilah-fuller", "hs-river-gobel", "hs-amari-miller", "hs-maya-morales", "hs-ella-sims", "hs-ella-stacy", "hs-laila-stewart", "hs-millie-stinson", "hs-lillian-weigle", "jh-noah-akins", "jh-gabe-devers", "jh-jorge-marcial", "jh-logan-pyke", "jh-luke-rayman", "jh-gavin-gobel", "jh-carter-norris", "jh-clark-tyson", "jh-wesley-weigle", "jh-wyatt-kelp", "jh-wyatt-weigle", "jh-tripp-johnson", "jh-noah-ellis", "jh-charlie-biddle", "jh-eli-jones", "jh-bode-rhoades", "jh-joey-etter", "jh-cale-yadon", "jh-destiny-barrera", "jh-celie-bush", "jh-olivia-crowder", "jh-jordan-hands", "jh-kaci-howard", "jh-adella-walker", "jh-claire-bauer", "jh-tynlee-becker", "jh-harlow-lynch", "jh-josie-adams", "jh-eva-morales", "jh-alyza-kelp", "jh-corinn-hughes", "jh-annabelle-thomas", "jh-graysson-freeman-rider", "hs-louie-pyke", "hs-cameron-glotzbach", "hs-dietrich-payne", "hs-case-bramer", "hs-bryce-floyd", "hs-grant-slaughter", "hs-katie-caliz", "hs-scarlet-duttlinger", "hs-celeste-fuentes", "hs-hailey-krug", "hs-carter-dalton", "hs-riley-gibson", "hs-jaylin-gonzalez", "hs-ethan-graden", "hs-malachi-hasser", "hs-bruce-trahan", "hs-kobe-wade", "hs-emmitt-wood", "jh-aiden-budreau", "jh-winston-budreau", "jh-maddux-ziembo", "jh-crew-deno", "jh-eli-connor", "jh-kage-gick", "jh-kamdyn-gick", "jh-preston-hoffman", "jh-liam-hughes", "jh-hunter-mikeworth", "jh-clayton-musser", "jh-aiden-neal", "jh-wilson-stewart", "jh-sophia-nunnally", "jh-fayth-plows", "jh-savannah-snow", "jh-mia-zimmerman", "jh-rocklyn-crisp", "jh-deklan-wisniewski", "jh-oakley-sparks", "jh-lexi-dennis", "jh-levis-juarez-fuentes", "hs-donald-adams", "hs-addison-hopkins", "hs-michael-williams", "hs-elizabeth-widmer", "hs-tristan-landis", "hs-gavin-ellis", "jh-kayden-siddens", "hs-aldrin-castro-montero", "hs-sydney-groves", "hs-ian-atkinson"]);
const REC_JOINED_BEFORE = ["aldrin-castro-montero", "sydney-groves", "ian-atkinson"];
function base(){ const b = new Set(BASE0); try { const x = window.HUB_BYKEY && HUB_BYKEY.xmas_base; if (x && Array.isArray(x.ids)) x.ids.forEach(i => b.add(i)); } catch(e) {} return b; }
let baseSaving = false;
function saveBase(){
  try { if (baseSaving || !canPost || !window.HUB_BYKEY || HUB_BYKEY.xmas_base || typeof saveKey !== "function") return;
    baseSaving = true; const v = {at: new Date().toISOString(), ids: ATHLETES.map(a => a.id)};
    saveKey("xmas_base", v).then(() => { HUB_BYKEY.xmas_base = v; }, () => { baseSaving = false; }); } catch(e) {}
}
setInterval(saveBase, 10000);
const norm = s => String(s||"").toLowerCase().replace(/[^a-z]/g, "");
const slug = s => String(s).toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
const KIDS = [];
GRADES.forEach(gr => ["B","G"].forEach(g => L[gr][g].forEach(n => { const names = n.split("|"); KIDS.push({id: slug(names[0]), name: names[0], keys: names.map(norm), gr, g}); })));
const ord = n => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLSd_9dQtdCg38LdS8KskGujGCeL2zVb_End81xCs48pV5_nUIw/viewform?usp=sharing&ouid=111691447812944234810";
const BLURB = "Come to Timed Thursday and see how fast you are! 🦬 Practice is only 30–40 minutes, and you can leave after that if you'd like. You don't have to join track to come out and try it. Here's the link to sign up though:";
const SHARE = BLURB + " ";

// Full list for the RECRUIT button: our priority kids first in each grade, then everyone else on the
// Hub's recruiting list (same look, no marker, so kids don't notice the order).
function allKids(){
  const out = KIDS.slice(), have = new Set(); KIDS.forEach(k => k.keys.forEach(x => have.add(x)));
  const list = (typeof REC !== "undefined" && REC && REC.list) || [];
  const B = base(), onB = key => ATHLETES.some(a => B.has(a.id) && (norm(a.name) === key || (a.aka||[]).some(x => norm(x) === key)));
  list.forEach(r => { if (!r || r.status === "closed" || !r.name || REC_JOINED_BEFORE.includes(r.id)) return; const key = norm(r.name); if (have.has(key) || onB(key)) return;
    const gr = +r.grade || 0; if (gr < 6 || gr > 12) return;   // no grade on file = left off until Coach Witt adds one
    have.add(key); out.push({id: r.id || slug(r.name), name: r.name, keys: [key], gr, g: r.g === "G" ? "G" : "B", extra: true}); });
  return out;
}
function joined(k){
  try {
    const B = base();
    if (ATHLETES.some(a => !B.has(a.id) && (k.keys.includes(norm(a.name)) || (a.aka||[]).some(x => k.keys.includes(norm(x)))))) return true;
    const list = (typeof REC !== "undefined" && REC && REC.list) || [];
    return list.some(r => r.status === "joined" && (r.id === k.id || k.keys.includes(norm(r.name))));
  } catch(e) { return false; }
}
function board(){
  const A = allKids();   // any recruit who signs up counts for their grade
  const b = GRADES.map(gr => { const ks = A.filter(k => k.gr === gr); return {gr, n: ks.filter(joined).length, of: ks.length}; });
  return b.slice().sort((x, y) => y.n - x.n || y.gr - x.gr);
}
const isOn = () => new Date() < XM_UNTIL;
const athlete = () => { try { return (typeof meA === "function" && meA()) || null; } catch(e) { return null; } };
const isCoachView = () => !!(canPost || coachOK() || /^(coach:|c:)/.test(me||""));

// What this phone has ticked (so the boxes stay ticked); the real record is in hub_visits.
let TRY = {}; try { TRY = JSON.parse(localStorage.getItem("hub-xm-try") || "{}") || {}; } catch(e) { TRY = {}; }
const S = {open: null, msg: "", all: false, more: {}, add: {}};
// Names a kid added on this phone (also sent to Coach Witt as hub_visits page "add:<grade>:<B|G>:<name>")
let ADDED = []; try { ADDED = JSON.parse(localStorage.getItem("hub-xm-add") || "[]") || []; } catch(e) { ADDED = []; }
function addName(gr){
  const a = athlete(); if (!a) { S.msg = "Pick your name on the Hub home first."; paint(); return; }
  const inp = document.getElementById("xm-an-" + gr), sel = document.getElementById("xm-ag-" + gr);
  const name = (inp && inp.value || "").replace(/\s+/g, " ").trim().replace(/[:<>]/g, ""); const g = sel && sel.value === "G" ? "G" : "B";
  if (name.length < 3 || !/\s/.test(name)) { S.msg = "Type their first and last name."; paint(); return; }
  if (allKids().some(k => k.gr === gr && k.keys.includes(norm(name)))) { S.msg = name + " is already on the list. Check the box if they'll try a practice!"; paint(); return; }
  const k = {id: ("add-" + slug(name)).slice(0, 34), name, gr, g}; ADDED.push(k);
  try { localStorage.setItem("hub-xm-add", JSON.stringify(ADDED)); } catch(e) {}
  try { if (SB) SB.from("hub_visits").insert({ath: a.id, page: ("add:" + gr + ":" + g + ":" + name).slice(0, 40)}).then(r => { if (r && r.error) console.warn("xmas add", r.error.message); }, () => {}); } catch(e) {}
  S.add[gr] = false; S.msg = "✓ Added " + name + ". Coach Witt will see it.";
  paint();
}

function tick(id, on){
  const a = athlete();
  if (!a) { S.msg = "Pick your name on the Hub home first, so Coach Witt knows who brought them."; paint(); return; }
  TRY[id] = !!on; try { localStorage.setItem("hub-xm-try", JSON.stringify(TRY)); } catch(e) {}
  try { if (SB) SB.from("hub_visits").insert({ath: a.id, page: ((on ? "try:" : "untry:") + id).slice(0, 40)}).then(r => { if (r && r.error) console.warn("xmas try", r.error.message); }, () => {}); } catch(e) {}
  const k = allKids().concat(ADDED).find(x => x.id === id);
  S.msg = on ? `✓ Saved: ${k ? k.name : ""} said they'll try a practice. Coach Witt will see it.` : `Unchecked ${k ? k.name : ""}.`;
  paint();
}
async function share(){
  const text = SHARE + FORM;
  try { if (navigator.share) { await navigator.share({text}); return; } } catch(e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); S.msg = "✓ Copied! Paste it in a text or Snapchat."; }
  catch(e) { S.msg = "Copy this: " + text; }
  paint();
}

function body(){
  const a = athlete(), mine = a && a.grade ? +a.grade : null, POOL = allKids();
  if (S.open === null) S.open = {[mine && L[mine] ? mine : 12]: true};
  const B = board(), top = B[0];
  const chips = B.map(x => `<span class="xm-chip${top.n > 0 && x.n === top.n ? " lead" : ""}${x.gr === mine ? " mine" : ""}">${ord(x.gr)} <b>${x.n}</b></span>`).join("");
  const grade = gr => {
    const open = !!S.open[gr], all = POOL.filter(k => k.gr === gr), done = all.filter(joined).length;
    const mineAdd = ADDED.filter(k => k.gr === gr && !all.some(x => x.keys.includes(norm(k.name)))).map(k => Object.assign({keys: [norm(k.name)]}, k));
    const more = S.all || !!S.more[gr], extra = all.filter(k => k.extra).length;
    const ks = (more ? all : all.filter(k => !k.extra)).concat(mineAdd);   // priority kids first; "See more" adds the rest
    const row = k => { const j = joined(k);
      return `<li class="${j ? "xm-in" : ""}"><span>${esc(k.name)}${j ? ` <b class="xm-ok">✓ Signed up</b>` : ""}</span>
        ${j || !a ? "" : `<label class="xm-try"><input type="checkbox" ${TRY[k.id] ? "checked" : ""} onchange="XM.tick('${k.id}',this.checked)"> Will try a practice</label>`}</li>`; };
    return `<div class="xm-gr${open ? " open" : ""}"><button type="button" class="xm-gh" aria-expanded="${open}" onclick="XM.tog(${gr})">
        <span><b>${ord(gr)} grade</b>${gr === mine ? " · your grade" : ""}</span><span class="muted">${done} of ${ks.length} signed up ${open ? "▴" : "▾"}</span></button>
      ${open ? `<div class="xm-cols"><div><div class="xm-h">Boys</div><ul>${ks.filter(k => k.g === "B").map(row).join("")}</ul></div>
        <div><div class="xm-h">Girls</div><ul>${ks.filter(k => k.g === "G").map(row).join("")}</ul></div></div>
        <div class="xm-more">${!S.all && extra ? `<button type="button" class="btn sm" onclick="XM.more(${gr})">${more ? "See less ▴" : `See more ${ord(gr)} graders ▾`}</button>` : ""}
          ${a ? (S.add[gr] ? `<div class="xm-add"><input id="xm-an-${gr}" placeholder="First and last name" maxlength="30" autocomplete="off">
              <select id="xm-ag-${gr}" aria-label="Boy or girl"><option value="B">Boy</option><option value="G">Girl</option></select>
              <button type="button" class="btn sm primary" onclick="XM.addName(${gr})">Add</button></div>`
            : `<button type="button" class="btn sm" onclick="XM.addOpen(${gr})">+ Add a name</button>`) : ""}</div>` : ""}</div>`; };
  return `${isOn() ? `<div class="eyebrow">Coach Witt · ends Thu, Jan 7</div>
    <h2 id="xm-t">🎄 Christmas Break Challenge</h2>` : `<div class="eyebrow">Coach Witt</div><h2 id="xm-t">🦬 Recruit</h2>`}
    ${isOn() ? `<p class="xm-prize">The grade that gets the <b>most new kids signed up</b> wins <b>cookies made by Coach Witt's wife</b> when we're back from break! 🍪</p>
    ${isOn() ? `<div class="xm-board">${chips}</div>
    <p class="note" style="margin:0 0 10px">Scores count by the new kid's grade, so get your own grade out here.</p>` : ""}
` : `<h2 id="xm-t" style="display:none"></h2>`}
    <ul class="xm-how"><li>🏃 Invite them to a practice</li><li>⏱️ Challenge them to a Timed Thursday</li><li>👍 <b>No commitment required.</b> Just come try it.</li></ul>
    <div class="xm-blurb"><p>${esc(BLURB)}</p></div>
    <div class="xm-btns"><a class="btn primary" href="${esc(FORM)}" target="_blank" rel="noopener">Sign-up form ↗</a><button type="button" class="btn" onclick="XM.share()">Share invite 📋</button></div>
    ${S.msg ? `<p class="xm-msg">${esc(S.msg)}</p>` : ""}
    <h3 style="margin:14px 0 4px">${S.all ? "Recruit list" : "Who can you bring?"}</h3>
    <p class="note" style="margin:0 0 8px">${a ? "Check the box when someone says they'll try a practice (even if they're not joining yet)." : isCoachView() ? "Coach view: athletes see a checkbox next to each name." : "Pick your name on the Hub home to check kids off."}</p>
    ${(mine && L[mine] ? [mine, ...GRADES.filter(g => g !== mine)] : GRADES).map(grade).join("")}`;
}
function paint(){
  const c = document.querySelector("#xmpop .xm-card"); if (c) { const st = c.scrollTop; c.innerHTML = body() + `<div class="ndg-btns" style="margin-top:12px"><button type="button" class="btn primary" onclick="XM.close()">Done</button></div>`; c.scrollTop = st; }
  if (location.hash === "" || location.hash === "#hub") { try { const h = document.querySelector(".xm-home"); if (h) h.outerHTML = XM.hubCard(); } catch(e) {} }
}
function show(all){
  if (document.getElementById("xmpop")) return;
  S.msg = ""; S.all = !!all; S.open = null;
  const el = document.createElement("div"); el.id = "xmpop";
  el.innerHTML = `<div class="ndg-card xm-card" role="dialog" aria-modal="true" aria-labelledby="xm-t"></div>`;
  document.body.appendChild(el);
  el.addEventListener("click", e => { if (e.target === el) XM.close(); });
  paint();
}
function maybe(){
  try {
    if (typeof popPaused==="function" && popPaused()) return;   // Dec 17: paused while the no-practice pop-up is live
    if (!isOn() || !isCoachView()) return;   // Dec 16 (Coach Witt): coaches only now; recruiting is off for kids
    if (typeof lockId === "function" && lockId()) return;
    if (document.getElementById("xmpop")) return;
    if (document.getElementById("nudge") || document.getElementById("filmpop") || document.querySelector("#hub-lock:not(:empty)")) { setTimeout(maybe, 15000); return; }
    const d = new Date(), day = d.getFullYear() + "-" + (d.getMonth()+1) + "-" + d.getDate();
    let st = {}; try { st = JSON.parse(localStorage.getItem("hub-xm") || "{}") || {}; } catch(e) {}
    if (st.id !== XM_ID || st.d !== day) st = {id: XM_ID, d: day, n: 0, t: 0};
    if (st.n >= 2 || (st.n && Date.now() - st.t < XM_GAP)) return;
    st.n++; st.t = Date.now(); try { localStorage.setItem("hub-xm", JSON.stringify(st)); } catch(e) {}
    show();
    try { if (SB && athlete()) SB.from("hub_visits").insert({ath: athlete().id, page: "xmas:shown"}).then(() => {}, () => {}); } catch(e) {}
  } catch(e) {}
}

// ---- Coaches > Today > Break Challenge ----
const C = {state: "idle", rows: [], err: "", at: 0};
async function load(){
  if (!SB || !canPost) return;
  C.state = "loading";
  try { const r = await withTimeout(SB.from("hub_visits").select("ath,page,at").or("page.like.try:%,page.like.untry:%,page.like.add:%").order("at", {ascending: true}).limit(5000), 15000);
    if (r.error) throw r.error; C.rows = r.data || []; C.state = "ok"; C.at = Date.now();
  } catch(e) { C.state = "err"; C.err = (e && e.message) || String(e); }
  if (location.hash === "#coaches") render();
}
function coachTab(){
  if (C.state === "idle" || (C.state === "ok" && Date.now() - C.at > 300000)) { setTimeout(load, 0); if (C.state === "idle") C.state = "loading"; }
  const nm = id => (ATHLETES.find(a => a.id === id) || {}).name || id;
  // latest tick/untick per (athlete, recruit)
  const adds = C.rows.filter(r => r.page.startsWith("add:")).map(r => { const [, gr, g, ...n] = r.page.split(":"); return {gr: +gr, g, name: n.join(":"), ath: r.ath, at: r.at}; });
  const last = {}; C.rows.filter(r => !r.page.startsWith("add:")).forEach(r => { const on = r.page.startsWith("try:"), rid = r.page.slice(on ? 4 : 6); last[r.ath + "|" + rid] = {ath: r.ath, rid, on, at: r.at}; });
  const by = {}; Object.values(last).filter(x => x.on).forEach(x => (by[x.rid] = by[x.rid] || []).push(x));
  const B = board();
  const tries = allKids().filter(k => by[k.id]);
  // Google Form sign-ups by grade (from the Hub's Sign-ups list)
  const sg = typeof SIGN !== "undefined" && SIGN ? SIGN : {};
  const G = GRADES.slice().reverse().map(gr => { const ro = ATHLETES.filter(a => +a.grade === gr && (gr >= 9 ? a.level === "HS" : a.level === "JH"));
    const f = ro.filter(a => (sg[a.id] || {}).gf); return {gr, b: f.filter(a => a.g === "B"), gl: f.filter(a => a.g === "G"), miss: ro.filter(a => !(sg[a.id] || {}).gf)}; });
  const tot = x => x.b.length + x.gl.length, mx = Math.max(1, ...G.map(tot));
  const lv = (lo, hi) => { const g = G.filter(x => x.gr >= lo && x.gr <= hi), m = g.reduce((s, x) => s + tot(x), 0) / g.length; return g.map(x => ({gr: x.gr, weak: tot(x) < m * 0.75, strong: tot(x) > m * 1.25})); };
  const W = {}; [...lv(9, 12), ...lv(6, 8)].forEach(x => W[x.gr] = x);
  const formHTML = `<h3 style="margin:16px 0 6px">Google Form sign-ups by grade</h3>
    <p class="note" style="margin:0 0 8px">Kids on the Hub roster who've done the track sign-up Google Form. 🔴 = well behind the other ${"HS/JH"} grades (hit hard) · 🟢 = strong.</p>
    ${G.map(x => { const t = tot(x), w = W[x.gr] || {};
      return `<details class="xm-gr" style="padding:0"><summary class="xm-gh" style="list-style:none"><span><b>${ord(x.gr)}</b> ${w.weak ? "🔴" : w.strong ? "🟢" : ""}</span>
        <span style="flex:1;margin:0 10px;align-self:center;height:10px;border-radius:5px;background:var(--line,#ddd);overflow:hidden"><span style="display:block;height:100%;width:${Math.round(t / mx * 100)}%;background:var(--gold)"></span></span>
        <span><b>${t}</b> <span class="muted">· ${x.b.length} B · ${x.gl.length} G</span></span></summary>
        <div class="xm-cols"><div><div class="xm-h">Boys (${x.b.length})</div><ul>${x.b.map(a => `<li>${esc(a.name)}</li>`).join("") || `<li class="muted">None yet</li>`}</ul></div>
          <div><div class="xm-h">Girls (${x.gl.length})</div><ul>${x.gl.map(a => `<li>${esc(a.name)}</li>`).join("") || `<li class="muted">None yet</li>`}</ul></div></div>
        ${x.miss.length ? `<p class="note" style="margin:0 12px 10px">On the roster, no Google Form yet: ${x.miss.map(a => esc(a.name)).join(", ")}</p>` : ""}</details>`; }).join("")}`;
  return `<p class="lede" style="margin:0 0 8px">Grade with the most new sign-ups wins cookies. Pop-up runs 2× a day for athletes through Jan 7.</p>
    <div class="tbl"><table><thead><tr><th>Place</th><th>Grade</th><th>Signed up</th><th>Will try a practice</th></tr></thead><tbody>
    ${B.map((x, i) => `<tr><td>${i + 1}</td><td>${ord(x.gr)}</td><td><b>${x.n}</b> of ${x.of}</td><td>${KIDS.filter(k => k.gr === x.gr && by[k.id] && !joined(k)).length}</td></tr>`).join("")}</tbody></table></div>
    ${formHTML}
    <h3 style="margin:14px 0 6px">Names kids added</h3>
    ${adds.length ? `<div class="tbl"><table><thead><tr><th>Name</th><th>Grade</th><th>Added by</th><th>Will try?</th></tr></thead><tbody>
      ${adds.sort((x, y) => y.gr - x.gr || x.name.localeCompare(y.name)).map(x => { const id = ("add-" + slug(x.name)).slice(0, 34);
        return `<tr><td><b>${esc(x.name)}</b></td><td>${ord(x.gr)} ${x.g === "G" ? "girls" : "boys"}</td><td>${esc(nm(x.ath))} <span class="muted">· ${esc(typeof visAgo === "function" ? visAgo(x.at) : "")}</span></td><td>${by[id] ? "✓" : ""}</td></tr>`; }).join("")}</tbody></table></div>
      <p class="note" style="margin:6px 0 0">Kids only see names they added themselves. Send these to Claude to put them on the recruiting list for everyone.</p>` : `<p class="note">None yet.</p>`}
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
  addName, more(gr){ S.more = Object.assign({}, S.more, {[gr]: !S.more[gr]}); paint(); },
  addOpen(gr){ S.add = Object.assign({}, S.add, {[gr]: true}); paint(); setTimeout(() => { const i = document.getElementById("xm-an-" + gr); if (i) i.focus(); }, 50); },
  tog(gr){ S.open = Object.assign({}, S.open, {[gr]: !S.open[gr]}); paint(); },
  close(){ const el = document.getElementById("xmpop"); if (el) el.remove(); },
  open(){ show(false); },
  all(){ show(true); },
  preview(){ show(); },
  hubCard(){
    if (!isCoachView()) return "";   // Dec 16 (Coach Witt): recruiting is coaches-only for now
    const big = `<button type="button" class="btn primary xm-big" onclick="XM.all()">🦬 RECRUIT</button>`;
    if (!isOn()) return `<section class="panel xm-home">${big}<p class="note" style="margin:6px 0 0;text-align:center">See the kids we want out for track and who's in.</p></section>`;
    const B = board(), top = B[0], a = athlete();
    return `<section class="panel xm-home">${big}<div class="bar"><div><div class="eyebrow">Ends Thu, Jan 7</div><h2 style="margin:0">🎄 Christmas Break Challenge</h2></div>
      <button type="button" class="btn primary sm" onclick="XM.open()">Open</button></div>
      <p style="margin:8px 0 6px">Most new kids signed up wins cookies from Coach Witt's wife. 🍪${a && a.grade ? ` Bring your ${ord(+a.grade)} graders!` : ""}</p>
      <div class="xm-board">${B.map(x => `<span class="xm-chip${top.n > 0 && x.n === top.n ? " lead" : ""}${a && x.gr === +a.grade ? " mine" : ""}">${ord(x.gr)} <b>${x.n}</b></span>`).join("")}</div></section>`;
  }
};
setTimeout(maybe, 8000);
window.addEventListener("hashchange", () => setTimeout(maybe, 1200));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(maybe, 1500); });
})();
