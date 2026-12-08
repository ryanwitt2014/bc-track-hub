/* BC Track Hub · Search (Coach Witt, Dec 7 2026)
   🔍 button in the top bar (or press "/") opens one search box that finds pages, athletes, meets, drills, warm-ups,
   exercises and records. Coach-only pages show only to signed-in coaches.
   Uses globals from index.html: SECTIONS, ATHLETES, SCHEDULE, DRILLS, WARMUPS, LIFTS, navOK, esc, canPost. */
(function(){
"use strict";
const css = `
.srch-btn{margin-left:8px;flex:none;width:36px;height:36px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;display:grid;place-items:center;cursor:pointer;font-size:16px}
#srch{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.5);display:flex;justify-content:center;align-items:flex-start;padding:8vh 12px 12px}
#srch .s-box{width:100%;max-width:620px;background:var(--surface,#fff);color:var(--fg,#111);border-radius:14px;box-shadow:0 30px 80px -20px rgba(0,0,0,.6);display:flex;flex-direction:column;max-height:80vh;overflow:hidden}
#srch input{font:17px var(--body);border:0;border-bottom:1px solid var(--line,#ddd);padding:16px 18px;background:transparent;color:inherit;outline:none}
#srch .s-res{overflow:auto;padding:6px 0 10px}
#srch .s-h{font:700 11px var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#666);padding:10px 18px 4px}
#srch a.s-i{display:flex;gap:10px;align-items:baseline;padding:9px 18px;color:inherit;text-decoration:none}
#srch a.s-i:hover,#srch a.s-i.on{background:var(--chip,#f1f1f1)}
#srch .s-i b{font-weight:700}#srch .s-i span{font-size:13px;color:var(--muted,#666)}
#srch .s-none{padding:18px;color:var(--muted,#666)}
@media print{#srch,.srch-btn{display:none!important}}`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const fmtD = d => { try { return new Date(d + "T12:00:00").toLocaleDateString("en-US", {month:"short", day:"numeric"}); } catch(e) { return d; } };

function index(){
  const out = [], add = (g, t, sub, href, extra) => out.push({g, t, sub: sub || "", href, k: norm([t, sub, extra || ""].join(" "))});
  try { (typeof SECTIONS !== "undefined" ? SECTIONS : []).filter(x => typeof navOK !== "function" || navOK(x)).forEach(x => add("Pages", x.name, x.blurb, "#" + x.id)); } catch(e) {}
  add("Pages", "Hub home", "Today, your workout, next meet", "#hub");
  if (typeof canPost !== "undefined" && canPost) {
    [["Coach Tools · Today", "Attendance, locked out, 0.1% goals, practice sheets, recruiting list", "#coaches"],
     ["Hub Logins", "Who's opening the Hub, kid history", "#coaches"], ["Recruiting list", "Recruits, heat, contacts", "#coaches"],
     ["Practice sheets", "Day sheets, run sheets, master sheet, recruit list", "#coaches"]].forEach(([t, s, h]) => add("Coach tools", t, s, h));
  }
  try { add("Pages", "Bring a friend out for track", "Recruiting: tap I talked to them", "#recruiting", "recruit friend"); } catch(e) {}
  try { ATHLETES.forEach(a => add("Athletes", a.name, [a.level, a.grade ? a.grade + "th" : "", (a.cats || []).join(", ")].filter(Boolean).join(" · "), "#a-" + a.id, (a.aka || []).join(" ") + " " + (a.events || []).join(" "))); } catch(e) {}
  try { SCHEDULE.forEach(m => add("Meets", m.meet, [fmtD(m.date), m.level, m.home ? "Home" : m.loc || ""].filter(Boolean).join(" · "), "#schedule", m.date)); } catch(e) {}
  try { (DRILLS.lib || []).forEach(d => add("Drills", d.name, [d.group, d.note].filter(Boolean).join(" · "), "#warmups", "drill video")); } catch(e) {}
  try { const W = typeof WARMUPS !== "undefined" ? WARMUPS : {}, seen = new Set();
    [["sprint", "Sprinter warm-up"], ["distance", "Distance warm-up"], ["sprintjh", "JH sprint warm-up"]].forEach(([k, l]) => (W[k] || []).forEach(x => { const key = l + x.t; if (seen.has(key)) return; seen.add(key); add("Warm-ups", x.t, l + (x.d ? " · " + x.d : ""), "#warmups", "warm up"); })); } catch(e) {}
  try { const seen = new Set(); Object.values(typeof LIFTS !== "undefined" ? LIFTS : {}).forEach(L => (L.ex || L.rows || []).forEach(e => { const n = Array.isArray(e) ? e[0] : e; if (!n || seen.has(n)) return; seen.add(n); add("Exercises", n, "Weight room · " + (L.name || "").split(" · ")[0], "#workouts", "lift strength"); })); } catch(e) {}
  [["Timed Thursday", "10m fly rankings, PRs, MPH", "#timed"], ["Paces", "Your training paces (VDOT)", "#paces"], ["0.1% goals", "Your goals on your athlete page", "#athletes"],
   ["Records", "School records HS, JH, elementary", "#records"], ["Varsity letters", "30 points to letter", "#letters"], ["Team photo 2026", "JH track team photo + season video", "#results26"]].forEach(([t, s, h]) => add("Quick links", t, s, h));
  const seen = new Set(); return out.filter(x => { const k = norm(x.t) + "|" + x.href; if (seen.has(k)) return false; seen.add(k); return true; });
}
let IDX = null, sel = 0, hits = [];
function score(it, q, words){
  const t = norm(it.t); if (t === q) return 100; if (t.startsWith(q)) return 80; if (t.split(" ").some(w => w.startsWith(q))) return 60;
  if (words.every(w => it.k.includes(w))) return 40 - Math.min(20, it.k.length / 40); return 0;
}
function run(qRaw){
  const q = norm(qRaw), box = document.querySelector("#srch .s-res"); if (!box) return;
  if (!q) { box.innerHTML = `<div class="s-none">Search athletes, pages, meets, drills, warm-ups, exercises…</div>`; hits = []; return; }
  const words = q.split(" "), G = ["Pages", "Coach tools", "Athletes", "Meets", "Quick links", "Drills", "Warm-ups", "Exercises"];
  hits = IDX.map(it => ({it, s: score(it, q, words)})).filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.it.t.localeCompare(b.it.t)).slice(0, 40).map(x => x.it);
  hits.sort((a, b) => G.indexOf(a.g) - G.indexOf(b.g)); sel = 0;
  if (!hits.length) { box.innerHTML = `<div class="s-none">Nothing found for "${esc(qRaw)}".</div>`; return; }
  let html = "", last = "";
  hits.forEach((h, i) => { if (h.g !== last) { html += `<div class="s-h">${esc(h.g)}</div>`; last = h.g; }
    html += `<a class="s-i${i === sel ? " on" : ""}" href="${esc(h.href)}" data-i="${i}" onclick="SRCH.close()"><b>${esc(h.t)}</b>${h.sub ? `<span>${esc(h.sub)}</span>` : ""}</a>`; });
  box.innerHTML = html;
}
function mark(){ document.querySelectorAll("#srch a.s-i").forEach(a => a.classList.toggle("on", +a.dataset.i === sel)); const on = document.querySelector("#srch a.s-i.on"); if (on) on.scrollIntoView({block:"nearest"}); }
const SRCH = window.SRCH = {
  open(){
    if (document.getElementById("srch") || document.getElementById("hub-lock")) return;
    IDX = index();
    const el = document.createElement("div"); el.id = "srch";
    el.innerHTML = `<div class="s-box" role="dialog" aria-modal="true" aria-label="Search the Hub"><input type="search" placeholder="Search the Hub…" aria-label="Search the Hub" autocomplete="off"><div class="s-res"></div></div>`;
    document.body.appendChild(el);
    const inp = el.querySelector("input");
    el.addEventListener("click", e => { if (e.target === el) SRCH.close(); });
    inp.addEventListener("input", () => run(inp.value));
    inp.addEventListener("keydown", e => {
      if (e.key === "Escape") SRCH.close();
      else if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(hits.length - 1, sel + 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === "Enter" && hits[sel]) { location.hash = hits[sel].href; SRCH.close(); }
    });
    run(""); setTimeout(() => inp.focus(), 30);
  },
  close(){ const el = document.getElementById("srch"); if (el) el.remove(); }
};
function addBtn(){
  if (document.getElementById("srch-btn")) return;
  const thm = document.getElementById("thm"); if (!thm) return;
  const b = document.createElement("button"); b.type = "button"; b.id = "srch-btn"; b.className = "srch-btn"; b.setAttribute("aria-label", "Search the Hub"); b.title = "Search (/)";
  b.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>`;
  b.onclick = () => SRCH.open(); thm.parentNode.insertBefore(b, thm);
}
addBtn();
document.addEventListener("keydown", e => { if (e.key === "/" && !/input|textarea|select/i.test((document.activeElement || {}).tagName || "") && !document.activeElement.isContentEditable) { e.preventDefault(); SRCH.open(); } });
})();
