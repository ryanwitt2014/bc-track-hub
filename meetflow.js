/* BC Track Hub · Meet-day timeline ("meet flow")
   Every running event in meet order as a bubble, sized by roughly how long it takes (girls run first, then boys).
   An athlete's events light up, and the gaps between them show how much rest they get.
   Also used by the lineup tool to spot who's fresh for a relay or an extra event.
   Times are typical-meet estimates, not the official schedule. Loaded after index.html's main script. */
(function(){
"use strict";

/* ---------- styles ---------- */
const css = `
.mf{display:grid;gap:6px}
.mf-scroll{overflow-x:auto;padding-bottom:2px}
.mf-row{display:flex;gap:3px;min-width:480px;align-items:stretch}
.mf-ev{display:flex;flex-direction:column;min-width:30px;border-radius:999px;border:1px solid var(--line);background:var(--chip);overflow:hidden;position:relative}
.mf-ev .mf-in{display:flex;flex:1;min-height:30px}
.mf-ev .mf-in i{display:block;flex:1}
.mf-ev .mf-in i + i{border-left:1px dashed var(--line)}
.mf-ev .mf-lb{position:absolute;inset:0;display:grid;place-items:center;font:600 11px var(--body);color:var(--muted);white-space:nowrap;padding:0 4px;pointer-events:none}
.mf-ev.on{border-color:var(--gold);background:var(--gold)}
.mf-ev.on .mf-in i:not(.me){background:rgba(0,0,0,.28)}
.mf-ev.on .mf-lb{color:var(--gold-ink);font-weight:800}
.mf-axis{display:flex;justify-content:space-between;min-width:480px;font:11px var(--mono);color:var(--muted)}
.mf-field{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:12px}
.mf-field span.f{border:1px solid var(--line);border-radius:999px;padding:1px 9px;color:var(--muted)}
.mf-field span.f.on{background:var(--gold);border-color:var(--gold);color:var(--gold-ink);font-weight:700}
.mf-rest{display:flex;flex-wrap:wrap;gap:6px;font-size:13px}
.mf-tag{display:inline-flex;gap:5px;align-items:center;border-radius:4px;padding:2px 8px;border:1px solid var(--line)}
.mf-tag.ok{border-color:#3f9b5b}.mf-tag.tight{border-color:var(--gold);background:var(--gold-soft)}.mf-tag.bad{border-color:#b4472b;color:#b4472b;font-weight:700}
.mf-key{font-size:12px;color:var(--muted)}
.mf-kid{display:grid;gap:4px;padding:10px 0;border-top:1px solid var(--line)}
.mf-kid:first-child{border-top:0}
.mf-fresh td{vertical-align:top}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* ---------- the model ---------- */
// [code, short label, minutes per gender, meters raced]. Codes match the lineup tool (HURD = 100H girls / 110H boys).
const OUT_HS = [["4x800","4×8",12,800],["HURD","Hurdles",7,110],["100","100",7,100],["1600","1600",9,1600],["4x100","4×1",5,100],["400","400",7,400],
  ["300H","300H",6,300],["800","800",8,800],["200","200",7,200],["3200","3200",14,3200],["4x400","4×4",7,400]];
const OUT_JH = [["HURD","Hurdles",7,100],["100","100",7,100],["1600","1600",9,1600],["4x100","4×1",5,100],["400","400",7,400],["800","800",8,800],["200","200",7,200],["4x400","4×4",7,400]];
// Indoor meets are bigger (more heats, 55s run prelims and finals)
const IN_MIN = {"55H":[12,55],"55":[14,55],"200":[12,200],"400":[12,400],"800":[14,800],"1600":[14,1600],"3200":[18,3200],"4x800":[15,800],"4x200":[8,200],"DMR":[14,1600],"4x400":[10,400]};
const FIELD = ["HJ","LJ","PV","SP","DT"];
const FIELD_NAME = {HJ:"High Jump",LJ:"Long Jump",PV:"Pole Vault",SP:"Shot Put",DT:"Discus"};
const LONG = {"4x800":"4×800 Relay","HURD":"Hurdles","4x100":"4×100 Relay","4x200":"4×200 Relay","4x400":"4×400 Relay","DMR":"Distance Medley","300H":"300m Hurdles","55H":"55m Hurdles","55":"55m"};
const SHORT = {"4x800":"4×8","4x100":"4×1","4x200":"4×2","4x400":"4×4","DMR":"DMR","55H":"55H","HURD":"Hurdles"};
const longName = c => LONG[c] || (/^\d+$/.test(c) ? c+"m" : c);

// normalize event names/codes from anywhere in the Hub to a timeline code
function code(ev){
  const s = String(ev||"").trim(); if (!s) return "";
  if (/^(100H|110H)$/i.test(s) || /^1[01]0m? ?hurdles/i.test(s)) return "HURD";
  if (/^55H$/i.test(s) || /^55m? ?hurdles/i.test(s)) return "55H";
  if (/^300H$/i.test(s) || /^300m? ?hurdles/i.test(s)) return "300H";
  if (/distance medley|^dmr$/i.test(s)) return "DMR";
  const r = s.match(/^4\s*[x×]\s*(\d+)/i); if (r) return "4x"+r[1];
  for (const f of FIELD) if (s.toUpperCase()===f || new RegExp("^"+FIELD_NAME[f],"i").test(s)) return f;
  const d = s.match(/^(\d{2,4})\s*m?\b/); if (d) return d[1];
  return s;
}

// Build the meet: list of running blocks with start/end minutes for each gender
function build(opts){
  let evs;
  if (opts.indoor && typeof IND_MEETS!=="undefined" && IND_MEETS[opts.indoor]) {
    evs = IND_MEETS[opts.indoor].evs.map(e=>code(e[0])).filter(c=>IN_MIN[c]).map(c=>[c, SHORT[c]||c, IN_MIN[c][0], IN_MIN[c][1]]);
  } else evs = opts.level==="JH" ? OUT_JH : OUT_HS;
  const sched = opts.indoor && typeof IND_MEETS!=="undefined" && IND_MEETS[opts.indoor] && IND_MEETS[opts.indoor].sched;
  if (sched) {   // real schedule (minutes from the start), e.g. HSR Finals from last year's video
    const blocks = evs.filter(([c]) => sched[c]).map(([c, short, , m]) => ({c, short, m, min: sched[c].G[1]-sched[c].G[0], G: sched[c].G.slice(), B: sched[c].B.slice()}))
      .sort((x,y) => x.G[0]-y.G[0]);
    const field = IND_MEETS[opts.indoor].evs.map(e=>code(e[0])).filter(c=>FIELD.includes(c));
    return {blocks, field, total: Math.max(...blocks.map(b => b.B[1]))};
  }
  let t = 0; const blocks = evs.map(([c, short, min, m]) => { const b = {c, short, min, m, G:[t, t+min], B:[t+min, t+2*min]}; t += 2*min; return b; });
  const field = opts.indoor && typeof IND_MEETS!=="undefined" && IND_MEETS[opts.indoor] ? IND_MEETS[opts.indoor].evs.map(e=>code(e[0])).filter(c=>FIELD.includes(c)) : (opts.level==="JH" ? ["HJ","LJ","SP","DT"] : FIELD);
  return {blocks, field, total:t};
}

// rest needed after a race, by distance
const need = m => m>=1600 ? 45 : m>=800 ? 35 : m>=300 ? 25 : 15;
function rest(opts){
  const M = build(opts), g = opts.g==="B" ? "B" : "G", on = new Set((opts.events||[]).map(code));
  const runs = M.blocks.filter(b=>on.has(b.c)).map(b=>({c:b.c, m:b.m, start:b[g][0], end:b[g][1]}));
  const gaps = []; let meters = 0;
  runs.forEach((r,i) => { if (i) { const p = runs[i-1], gap = Math.max(0, r.start - p.end), n = need(p.m);
      gaps.push({from:p.c, to:r.c, gap, need:n, lvl: gap < n*0.6 ? "bad" : gap < n ? "tight" : "ok"}); }
    meters += r.m; });
  const field = M.field.filter(f=>on.has(f));
  return {M, g, on, runs, gaps, meters, field, worst: gaps.reduce((w,x)=>!w || x.gap - x.need < w.gap - w.need ? x : w, null)};
}
const lvlTxt = {ok:"✓ Rested", tight:"⚠ Tight", bad:"⛔ Back-to-back"};
const hm = min => `${Math.floor(min/60)}:${String(Math.round(min%60)).padStart(2,"0")}`;

/* ---------- the visual ---------- */
// opts: {level:"HS"|"JH", indoor:meetKey|null, g:"G"|"B", events:[...], legs:{code:"Leg 2"}, compact:bool, name}
function strip(opts){
  const R = rest(opts), {M, g, on} = R, e = s => (typeof esc==="function" ? esc(s) : String(s));
  const bub = b => { const hit = on.has(b.c), leg = opts.legs && opts.legs[b.c];
    const title = `${longName(b.c)}: about ${b.min} min per gender, ${g==="G"?"girls first":"boys after girls"}${hit?" · YOU'RE IN THIS"+(leg?` (${leg})`:""):""}`;
    return `<div class="mf-ev ${hit?"on":""}" style="flex:${b.min*2} 1 0" title="${e(title)}"><div class="mf-in"><i class="${g==="G"&&hit?"me":""}"></i><i class="${g==="B"&&hit?"me":""}"></i></div><span class="mf-lb">${e(b.short)}</span></div>`; };
  const marks = [0, .25, .5, .75, 1].map(f=>hm(M.total*f));
  const fieldRow = `<div class="mf-field"><span class="mf-key">Field events (run during the track events):</span>${M.field.map(f=>`<span class="f ${on.has(f)?"on":""}">${e(FIELD_NAME[f])}</span>`).join("")}</div>`;
  const restRow = R.gaps.length ? `<div class="mf-rest">${R.gaps.map(x=>`<span class="mf-tag ${x.lvl}" title="Want about ${x.need}+ min after the ${e(longName(x.from))}">${e(longName(x.from))} → ${e(longName(x.to))}: <b>~${x.gap} min</b> · ${lvlTxt[x.lvl]}</span>`).join("")}</div>`
    : R.runs.length===1 ? `<div class="mf-rest"><span class="mf-tag ok">One running event: plenty of rest</span></div>` : "";
  const fieldWarn = R.field.length && R.runs.some(r=>r.start < 120) ? `<p class="mf-key" style="margin:0">With a field event too: check in with the field official and let them know when you have to leave to run.</p>` : "";
  return `<div class="mf">${opts.name?`<div><b>${e(opts.name)}</b>${R.runs.length||R.field.length?` <span class="muted">· ${R.runs.length+R.field.length} event${R.runs.length+R.field.length===1?"":"s"}${R.meters?` · ${R.meters>=1000?(R.meters/1000).toFixed(1).replace(/\.0$/,"")+"K":R.meters+"m"} raced`:""}</span>`:""}</div>`:""}
    <div class="mf-scroll"><div class="mf-row">${M.blocks.map(bub).join("")}</div><div class="mf-axis">${marks.map(x=>`<span>${x}</span>`).join("")}</div></div>
    ${opts.compact ? "" : fieldRow}${restRow}${opts.compact ? "" : fieldWarn}
    ${opts.compact ? "" : `<p class="mf-key" style="margin:0">Each bubble is one event, sized by about how long it takes. Left half = girls, right half = boys. Your events are lit up. Times are estimates; the meet's real schedule can run faster or slower.</p>`}</div>`;
}

// Who's freshest going into a relay: minutes since their last race (and meters raced) at the relay's start
function fresh(opts){ // {level, indoor, g, relay, kids:[{who, id, events:[]}]}
  const M = build(opts), g = opts.g==="B" ? "B" : "G", rb = M.blocks.find(b=>b.c===code(opts.relay)); if (!rb) return [];
  const t0 = rb[g][0];
  return (opts.kids||[]).map(k => { const on = new Set((k.events||[]).map(code)).add(rb.c);
    const before = M.blocks.filter(b=>on.has(b.c) && b[g][1] <= t0 && b.c!==rb.c), after = M.blocks.filter(b=>on.has(b.c) && b[g][0] > t0 && b.c!==rb.c);
    const last = before[before.length-1], since = last ? t0 - last[g][1] : null, meters = before.reduce((a,b)=>a+b.m,0);
    const nxt = after[0], until = nxt ? nxt[g][0] - rb[g][1] : null;
    const lvl = last ? (since < need(last.m)*0.6 ? "bad" : since < need(last.m) ? "tight" : "ok") : "ok";
    const lvlN = nxt ? (until < need(rb.m)*0.6 ? "bad" : until < need(rb.m) ? "tight" : "ok") : "ok";
    return Object.assign({}, k, {last: last && last.c, since, meters, next: nxt && nxt.c, until, lvl, lvlN, score: (since===null ? 999 : since - need(last.m)) - meters/100 + (until===null ? 0 : Math.min(0, until - need(rb.m)))});
  }).sort((a,b)=>b.score-a.score);
}

window.MeetFlow = {code, build, rest, strip, fresh, longName, lvlTxt, need};
if (typeof render === "function") render();
})();
